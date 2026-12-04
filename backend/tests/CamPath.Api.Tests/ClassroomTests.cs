using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using CamPath.Api.Contracts;

namespace CamPath.Api.Tests;

public class ClassroomTests(CamPathApiFactory factory) : IClassFixture<CamPathApiFactory>
{
    private async Task<HttpClient> SignUpAsync(string role, string name = "User")
    {
        var client = factory.CreateClient();
        var res = await client.PostAsJsonAsync("/api/auth/register",
            new RegisterRequest($"{role}-{Guid.NewGuid():N}@example.com", "correct-horse-1", name, role));
        res.EnsureSuccessStatusCode();
        var auth = await res.Content.ReadFromJsonAsync<AuthResponse>();
        Assert.Equal(role, auth!.User.Role);
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", auth.AccessToken);
        return client;
    }

    private static async Task<ClassSummaryDto> CreateClassAsync(HttpClient teacher, string name = "B2 Evening")
    {
        var res = await teacher.PostAsJsonAsync("/api/teacher/classes", new CreateClassRequest(name));
        Assert.Equal(HttpStatusCode.Created, res.StatusCode);
        return (await res.Content.ReadFromJsonAsync<ClassSummaryDto>())!;
    }

    private static async Task JoinAsync(HttpClient student, string code)
    {
        var res = await student.PostAsJsonAsync("/api/classes/join", new JoinClassRequest(code));
        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
    }

    private static Task SyncLessonAsync(HttpClient student, string lessonId) =>
        student.PutAsJsonAsync("/api/progress/sync", new SyncRequest
        {
            Progress = new ProgressStateDto
            {
                CurriculumCompletions = { [lessonId] = new LessonCompletionDto { CompletedAt = DateTime.UtcNow, MinutesSpent = 5, CorrectFirstTry = true } },
                StudyDates = [DateTime.UtcNow.ToString("yyyy-MM-dd")],
                MasteryOverrides = { ["grammar"] = 75 },
                MasteryUpdatedAt = { ["grammar"] = DateTime.UtcNow },
            },
        });

    [Fact]
    public async Task Registration_defaults_to_student_and_rejects_unknown_roles()
    {
        var client = factory.CreateClient();
        var plain = await client.PostAsJsonAsync("/api/auth/register",
            new RegisterRequest($"plain-{Guid.NewGuid():N}@example.com", "correct-horse-1", "Plain"));
        Assert.Equal("student", (await plain.Content.ReadFromJsonAsync<AuthResponse>())!.User.Role);

        var admin = await client.PostAsJsonAsync("/api/auth/register",
            new RegisterRequest($"admin-{Guid.NewGuid():N}@example.com", "correct-horse-1", "Sneaky", "admin"));
        Assert.Equal(HttpStatusCode.BadRequest, admin.StatusCode);
    }

    [Fact]
    public async Task Students_cannot_use_teacher_endpoints()
    {
        var student = await SignUpAsync("student");
        Assert.Equal(HttpStatusCode.Forbidden, (await student.GetAsync("/api/teacher/classes")).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden,
            (await student.PostAsJsonAsync("/api/teacher/classes", new CreateClassRequest("Hack"))).StatusCode);
    }

    [Fact]
    public async Task Invite_codes_are_six_unambiguous_characters_and_unique()
    {
        var teacher = await SignUpAsync("teacher");
        var codes = new HashSet<string>();
        for (var i = 0; i < 5; i++) codes.Add((await CreateClassAsync(teacher, $"Class {i}")).InviteCode);

        Assert.Equal(5, codes.Count);
        Assert.All(codes, c => Assert.Matches("^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{6}$", c));
    }

    [Fact]
    public async Task Teacher_sees_joined_students_progress_and_assignment_completion()
    {
        var teacher = await SignUpAsync("teacher", "Ms Teacher");
        var ayse = await SignUpAsync("student", "Ayşe");
        var mert = await SignUpAsync("student", "Mert");
        var cls = await CreateClassAsync(teacher);

        await JoinAsync(ayse, cls.InviteCode.ToLowerInvariant()); // codes are case-insensitive
        await JoinAsync(mert, cls.InviteCode);
        await JoinAsync(mert, cls.InviteCode);                      // joining twice is harmless

        var assignRes = await teacher.PostAsJsonAsync($"/api/teacher/classes/{cls.Id}/assignments",
            new CreateAssignmentRequest("lesson", "b2-grammar-1", "b2-pre-advanced", "The Passive Voice", new DateOnly(2026, 12, 20)));
        Assert.Equal(HttpStatusCode.Created, assignRes.StatusCode);

        await SyncLessonAsync(ayse, "b2-grammar-1"); // Ayşe does the assignment, Mert doesn't

        var detail = await teacher.GetFromJsonAsync<ClassDetailDto>($"/api/teacher/classes/{cls.Id}");
        Assert.Equal(2, detail!.Students.Count);
        var ayseRow = detail.Students.Single(s => s.DisplayName == "Ayşe");
        Assert.Equal(1, ayseRow.LessonsCompleted);
        Assert.Equal(1, ayseRow.AssignmentsCompleted);
        Assert.Equal(75, ayseRow.Mastery["grammar"]);
        Assert.NotNull(ayseRow.LastStudyDay);
        Assert.Equal(0, detail.Students.Single(s => s.DisplayName == "Mert").AssignmentsCompleted);

        var assignment = Assert.Single(detail.Assignments);
        Assert.Equal((1, 2), (assignment.CompletedCount, assignment.StudentCount));

        var studentView = await teacher.GetFromJsonAsync<StudentDetailDto>($"/api/teacher/classes/{cls.Id}/students/{ayseRow.Id}");
        Assert.Contains("b2-grammar-1", studentView!.Progress.Progress.CurriculumCompletions.Keys);

        // The student sees the same assignment, marked done.
        var mine = await ayse.GetFromJsonAsync<List<StudentClassDto>>("/api/classes/mine");
        var myAssignment = Assert.Single(Assert.Single(mine!).Assignments);
        Assert.True(myAssignment.Completed);
        Assert.Equal("Ms Teacher", mine![0].TeacherName);
    }

    [Fact]
    public async Task Teachers_cannot_see_each_others_classes_or_students()
    {
        var owner = await SignUpAsync("teacher");
        var other = await SignUpAsync("teacher");
        var student = await SignUpAsync("student");
        var cls = await CreateClassAsync(owner);
        await JoinAsync(student, cls.InviteCode);
        var studentId = (await owner.GetFromJsonAsync<ClassDetailDto>($"/api/teacher/classes/{cls.Id}"))!.Students[0].Id;

        Assert.Empty((await other.GetFromJsonAsync<List<ClassSummaryDto>>("/api/teacher/classes"))!);
        Assert.Equal(HttpStatusCode.NotFound, (await other.GetAsync($"/api/teacher/classes/{cls.Id}")).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await other.GetAsync($"/api/teacher/classes/{cls.Id}/students/{studentId}")).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await other.DeleteAsync($"/api/teacher/classes/{cls.Id}")).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await other.PostAsJsonAsync($"/api/teacher/classes/{cls.Id}/assignments",
            new CreateAssignmentRequest("lesson", "a1-grammar-1", "a1-elementary", "x", null))).StatusCode);
    }

    [Fact]
    public async Task Leaving_or_being_removed_ends_the_teachers_access()
    {
        var teacher = await SignUpAsync("teacher");
        var student = await SignUpAsync("student");
        var cls = await CreateClassAsync(teacher);
        await JoinAsync(student, cls.InviteCode);
        var studentId = (await teacher.GetFromJsonAsync<ClassDetailDto>($"/api/teacher/classes/{cls.Id}"))!.Students[0].Id;

        Assert.Equal(HttpStatusCode.NoContent, (await student.DeleteAsync($"/api/classes/{cls.Id}/membership")).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await teacher.GetAsync($"/api/teacher/classes/{cls.Id}/students/{studentId}")).StatusCode);

        await JoinAsync(student, cls.InviteCode);
        Assert.Equal(HttpStatusCode.NoContent, (await teacher.DeleteAsync($"/api/teacher/classes/{cls.Id}/students/{studentId}")).StatusCode);
        Assert.Empty((await student.GetFromJsonAsync<List<StudentClassDto>>("/api/classes/mine"))!);
    }

    [Fact]
    public async Task Join_rejects_unknown_codes_and_the_teachers_own_class()
    {
        var teacher = await SignUpAsync("teacher");
        var cls = await CreateClassAsync(teacher);
        var student = await SignUpAsync("student");

        Assert.Equal(HttpStatusCode.NotFound, (await student.PostAsJsonAsync("/api/classes/join", new JoinClassRequest("ZZZZZZ"))).StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, (await teacher.PostAsJsonAsync("/api/classes/join", new JoinClassRequest(cls.InviteCode))).StatusCode);
    }

    [Theory]
    [InlineData("homework", "b2-grammar-1", "b2-pre-advanced")]          // unknown type
    [InlineData("mixed_test", "c1-advanced:test-1", "b2-pre-advanced")]  // key from another level
    [InlineData("progress_check", "c1-advanced", "b2-pre-advanced")]     // key must equal level
    public async Task Assignment_targets_are_validated(string type, string key, string level)
    {
        var teacher = await SignUpAsync("teacher");
        var cls = await CreateClassAsync(teacher);
        var res = await teacher.PostAsJsonAsync($"/api/teacher/classes/{cls.Id}/assignments",
            new CreateAssignmentRequest(type, key, level, "Title", null));
        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
    }

    [Fact]
    public async Task Mixed_test_and_progress_check_assignments_complete_from_synced_results()
    {
        var teacher = await SignUpAsync("teacher");
        var student = await SignUpAsync("student");
        var cls = await CreateClassAsync(teacher);
        await JoinAsync(student, cls.InviteCode);
        foreach (var (type, key) in new[] { ("mixed_test", "c1-advanced:test-1"), ("progress_check", "c1-advanced") })
            (await teacher.PostAsJsonAsync($"/api/teacher/classes/{cls.Id}/assignments",
                new CreateAssignmentRequest(type, key, "c1-advanced", key, null))).EnsureSuccessStatusCode();

        await student.PutAsJsonAsync("/api/progress/sync", new SyncRequest
        {
            Progress = new ProgressStateDto
            {
                TestAttempts = { ["c1-advanced:test-1"] = new ScoreRecordDto { CompletedAt = DateTime.UtcNow, CorrectCount = 8, TotalCount = 10 } },
            },
        });

        var mine = await student.GetFromJsonAsync<List<StudentClassDto>>("/api/classes/mine");
        var byType = mine![0].Assignments.ToDictionary(a => a.TargetType, a => a.Completed);
        Assert.True(byType["mixed_test"]);
        Assert.False(byType["progress_check"]);
    }

    [Fact]
    public async Task Deleting_a_class_removes_its_memberships_and_assignments()
    {
        var teacher = await SignUpAsync("teacher");
        var student = await SignUpAsync("student");
        var cls = await CreateClassAsync(teacher);
        await JoinAsync(student, cls.InviteCode);

        Assert.Equal(HttpStatusCode.NoContent, (await teacher.DeleteAsync($"/api/teacher/classes/{cls.Id}")).StatusCode);
        Assert.Empty((await student.GetFromJsonAsync<List<StudentClassDto>>("/api/classes/mine"))!);
    }
}

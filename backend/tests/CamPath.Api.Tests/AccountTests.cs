using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using CamPath.Api.Contracts;

namespace CamPath.Api.Tests;

public class AccountTests(CamPathApiFactory factory) : IClassFixture<CamPathApiFactory>
{
    private const string Password = "correct-horse-1";

    private async Task<(HttpClient Client, string Email)> SignUpAsync(string role = "student", string name = "User")
    {
        var client = factory.CreateClient();
        var email = $"{role}-{Guid.NewGuid():N}@example.com";
        var res = await client.PostAsJsonAsync("/api/auth/register", new RegisterRequest(email, Password, name, role));
        res.EnsureSuccessStatusCode();
        var auth = await res.Content.ReadFromJsonAsync<AuthResponse>();
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", auth!.AccessToken);
        return (client, email);
    }

    private static HttpRequestMessage DeleteWith(string password) =>
        new(HttpMethod.Delete, "/api/account") { Content = JsonContent.Create(new DeleteAccountRequest(password)) };

    [Fact]
    public async Task Account_endpoints_require_sign_in()
    {
        var anon = factory.CreateClient();
        Assert.Equal(HttpStatusCode.Unauthorized, (await anon.GetAsync("/api/account/export")).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await anon.PatchAsJsonAsync("/api/account", new UpdateProfileRequest("X"))).StatusCode);
    }

    [Fact]
    public async Task Update_profile_trims_and_saves_name()
    {
        var (client, _) = await SignUpAsync(name: "Old");

        var res = await client.PatchAsJsonAsync("/api/account", new UpdateProfileRequest("  Ayça Boşnak "));

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        Assert.Equal("Ayça Boşnak", (await res.Content.ReadFromJsonAsync<UserDto>())!.DisplayName);
        Assert.Equal("Ayça Boşnak", (await client.GetFromJsonAsync<UserDto>("/api/auth/me"))!.DisplayName);
    }

    [Fact]
    public async Task Update_profile_rejects_blank_name()
    {
        var (client, _) = await SignUpAsync();
        var res = await client.PatchAsJsonAsync("/api/account", new UpdateProfileRequest("   "));
        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
    }

    [Fact]
    public async Task Change_password_requires_current_password_and_then_works()
    {
        var (client, email) = await SignUpAsync();

        var wrong = await client.PostAsJsonAsync("/api/account/password", new ChangePasswordRequest("wrong-pass-1", "brand-new-pass"));
        Assert.Equal(HttpStatusCode.BadRequest, wrong.StatusCode);

        var ok = await client.PostAsJsonAsync("/api/account/password", new ChangePasswordRequest(Password, "brand-new-pass"));
        Assert.Equal(HttpStatusCode.NoContent, ok.StatusCode);

        var anon = factory.CreateClient();
        Assert.Equal(HttpStatusCode.Unauthorized, (await anon.PostAsJsonAsync("/api/auth/login", new LoginRequest(email, Password))).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await anon.PostAsJsonAsync("/api/auth/login", new LoginRequest(email, "brand-new-pass"))).StatusCode);
    }

    [Fact]
    public async Task Change_password_validates_new_password_length()
    {
        var (client, _) = await SignUpAsync();
        var res = await client.PostAsJsonAsync("/api/account/password", new ChangePasswordRequest(Password, "short"));
        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
    }

    [Fact]
    public async Task Export_contains_account_progress_and_classes_as_a_download()
    {
        var (teacher, _) = await SignUpAsync("teacher", "Ms T");
        var created = await (await teacher.PostAsJsonAsync("/api/teacher/classes", new CreateClassRequest("B2 Evening")))
            .Content.ReadFromJsonAsync<ClassSummaryDto>();
        var (student, email) = await SignUpAsync("student", "Mert");
        (await student.PostAsJsonAsync("/api/classes/join", new JoinClassRequest(created!.InviteCode))).EnsureSuccessStatusCode();
        await student.PutAsJsonAsync("/api/progress/sync", new SyncRequest
        {
            Progress = new ProgressStateDto { StudyDates = ["2026-12-01"], StudyTimeMinutes = 10 },
        });

        var res = await student.GetAsync("/api/account/export");

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        Assert.Contains("campath-data.json", res.Content.Headers.ContentDisposition?.ToString() ?? res.Headers.ToString());
        var export = await res.Content.ReadFromJsonAsync<AccountExport>();
        Assert.Equal(email, export!.Account.Email);
        Assert.Single(export.Progress.Progress.StudyDates);
        Assert.Equal("B2 Evening", Assert.Single(export.ClassesYouJoined).Name);
        Assert.Empty(export.ClassesYouTeach);

        var teacherExport = await teacher.GetFromJsonAsync<AccountExport>("/api/account/export");
        Assert.Equal(1, Assert.Single(teacherExport!.ClassesYouTeach).StudentCount);
    }

    [Fact]
    public async Task Delete_requires_password()
    {
        var (client, _) = await SignUpAsync();
        var res = await client.SendAsync(DeleteWith("wrong-pass-1"));
        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await client.GetAsync("/api/auth/me")).StatusCode);
    }

    [Fact]
    public async Task Delete_removes_account_progress_and_memberships()
    {
        var (teacher, _) = await SignUpAsync("teacher");
        var created = await (await teacher.PostAsJsonAsync("/api/teacher/classes", new CreateClassRequest("A2")))
            .Content.ReadFromJsonAsync<ClassSummaryDto>();
        var (student, email) = await SignUpAsync("student");
        (await student.PostAsJsonAsync("/api/classes/join", new JoinClassRequest(created!.InviteCode))).EnsureSuccessStatusCode();
        await student.PutAsJsonAsync("/api/progress/sync", new SyncRequest
        {
            Progress = new ProgressStateDto { StudyDates = ["2026-12-01"] },
        });

        var res = await student.SendAsync(DeleteWith(Password));

        Assert.Equal(HttpStatusCode.NoContent, res.StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await student.GetAsync("/api/auth/me")).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized,
            (await factory.CreateClient().PostAsJsonAsync("/api/auth/login", new LoginRequest(email, Password))).StatusCode);
        var classes = await teacher.GetFromJsonAsync<List<ClassSummaryDto>>("/api/teacher/classes");
        Assert.Equal(0, classes!.Single(c => c.Id == created.Id).StudentCount);

        // The email can be used again for a fresh, empty account.
        var again = await factory.CreateClient().PostAsJsonAsync("/api/auth/register", new RegisterRequest(email, Password, "New"));
        Assert.Equal(HttpStatusCode.Created, again.StatusCode);
    }

    [Fact]
    public async Task Deleting_a_teacher_removes_their_classes_from_students()
    {
        var (teacher, _) = await SignUpAsync("teacher");
        var created = await (await teacher.PostAsJsonAsync("/api/teacher/classes", new CreateClassRequest("C1")))
            .Content.ReadFromJsonAsync<ClassSummaryDto>();
        var (student, _) = await SignUpAsync("student");
        (await student.PostAsJsonAsync("/api/classes/join", new JoinClassRequest(created!.InviteCode))).EnsureSuccessStatusCode();

        Assert.Equal(HttpStatusCode.NoContent, (await teacher.SendAsync(DeleteWith(Password))).StatusCode);

        Assert.Empty((await student.GetFromJsonAsync<List<StudentClassDto>>("/api/classes/mine"))!);
    }
}

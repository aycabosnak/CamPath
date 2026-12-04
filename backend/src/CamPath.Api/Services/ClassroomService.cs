using System.Security.Cryptography;
using System.Text.Json;
using CamPath.Api.Contracts;
using CamPath.Api.Data;
using CamPath.Api.Domain;
using Microsoft.EntityFrameworkCore;

namespace CamPath.Api.Services;

/// <summary>
/// Classes, memberships and assignments.
///
/// Privacy model: a teacher sees a student's progress only while that
/// student is a member of one of the teacher's classes — and a student
/// becomes a member only by entering the class's invite code themselves.
/// Every teacher-side method first proves the class belongs to the
/// calling teacher; otherwise it returns null and the controller answers
/// 404, so other teachers' classes can't even be probed for existence.
/// </summary>
public class ClassroomService(AppDbContext db, ProgressSyncService progress)
{
    // No 0/O, 1/I/L: codes get read aloud and copied from a whiteboard.
    private const string CodeAlphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
    private const int CodeLength = 6;
    public const int MaxClassesPerTeacher = 50;
    public const int MaxAssignmentsPerClass = 200;

    // =========================================================== teacher

    public async Task<ClassSummaryDto> CreateClassAsync(Guid teacherId, string name, CancellationToken ct)
    {
        if (await db.Classrooms.CountAsync(c => c.TeacherId == teacherId, ct) >= MaxClassesPerTeacher)
            throw new ClassroomException($"You can have at most {MaxClassesPerTeacher} classes.");

        var classroom = new Classroom { TeacherId = teacherId, Name = name.Trim(), InviteCode = await NewInviteCodeAsync(ct) };
        db.Classrooms.Add(classroom);
        await db.SaveChangesAsync(ct);
        return new ClassSummaryDto(classroom.Id, classroom.Name, classroom.InviteCode, 0, 0, classroom.CreatedAt);
    }

    public async Task<List<ClassSummaryDto>> ListTeacherClassesAsync(Guid teacherId, CancellationToken ct) =>
        await db.Classrooms.AsNoTracking()
            .Where(c => c.TeacherId == teacherId)
            .OrderByDescending(c => c.CreatedAt)
            .Select(c => new ClassSummaryDto(
                c.Id, c.Name, c.InviteCode,
                db.ClassMemberships.Count(m => m.ClassroomId == c.Id),
                db.Assignments.Count(a => a.ClassroomId == c.Id),
                c.CreatedAt))
            .ToListAsync(ct);

    public async Task<ClassDetailDto?> GetClassDetailAsync(Guid teacherId, Guid classId, CancellationToken ct)
    {
        var classroom = await OwnedClassAsync(teacherId, classId, ct);
        if (classroom is null) return null;

        var assignments = await db.Assignments.AsNoTracking()
            .Where(a => a.ClassroomId == classId).OrderBy(a => a.DueDate ?? DateOnly.MaxValue).ThenBy(a => a.CreatedAt)
            .ToListAsync(ct);
        var students = await LoadStudentsAsync(classId, ct);
        var progressByStudent = await LoadProgressSnapshotsAsync(students.Select(s => s.User.Id).ToList(), ct);

        var studentDtos = students
            .Select(s => ToStudentSummary(s.User, s.JoinedAt, progressByStudent[s.User.Id], assignments))
            .OrderBy(s => s.DisplayName)
            .ToList();
        var assignmentDtos = assignments
            .Select(a => ToAssignmentDto(a, progressByStudent.Values.Count(p => p.Completes(a)), students.Count))
            .ToList();

        return new ClassDetailDto(classroom.Id, classroom.Name, classroom.InviteCode, classroom.CreatedAt, studentDtos, assignmentDtos);
    }

    public async Task<StudentDetailDto?> GetStudentDetailAsync(Guid teacherId, Guid classId, Guid studentId, CancellationToken ct)
    {
        if (await OwnedClassAsync(teacherId, classId, ct) is null) return null;
        var membership = await db.ClassMemberships.AsNoTracking()
            .FirstOrDefaultAsync(m => m.ClassroomId == classId && m.StudentId == studentId, ct);
        if (membership is null) return null;

        var user = await db.Users.AsNoTracking().FirstAsync(u => u.Id == studentId, ct);
        var assignments = await db.Assignments.AsNoTracking().Where(a => a.ClassroomId == classId).ToListAsync(ct);
        var snapshot = (await LoadProgressSnapshotsAsync([studentId], ct))[studentId];

        return new StudentDetailDto(
            ToStudentSummary(user, membership.JoinedAt, snapshot, assignments),
            await progress.GetAsync(studentId, ct),
            assignments.Select(a => ToAssignmentDto(a, snapshot.Completes(a) ? 1 : 0, 1)).ToList());
    }

    public async Task<bool> RenameClassAsync(Guid teacherId, Guid classId, string name, CancellationToken ct)
    {
        var classroom = await db.Classrooms.FirstOrDefaultAsync(c => c.Id == classId && c.TeacherId == teacherId, ct);
        if (classroom is null) return false;
        classroom.Name = name.Trim();
        await db.SaveChangesAsync(ct);
        return true;
    }

    public async Task<bool> DeleteClassAsync(Guid teacherId, Guid classId, CancellationToken ct) =>
        await db.Classrooms.Where(c => c.Id == classId && c.TeacherId == teacherId).ExecuteDeleteAsync(ct) > 0;

    public async Task<bool> RemoveStudentAsync(Guid teacherId, Guid classId, Guid studentId, CancellationToken ct)
    {
        if (await OwnedClassAsync(teacherId, classId, ct) is null) return false;
        return await db.ClassMemberships
            .Where(m => m.ClassroomId == classId && m.StudentId == studentId)
            .ExecuteDeleteAsync(ct) > 0;
    }

    public async Task<AssignmentDto?> CreateAssignmentAsync(Guid teacherId, Guid classId, CreateAssignmentRequest r, CancellationToken ct)
    {
        if (await OwnedClassAsync(teacherId, classId, ct) is null) return null;
        if (!AssignmentTargetTypes.All.Contains(r.TargetType))
            throw new ClassroomException("targetType must be lesson, mixed_test or progress_check.");
        // The keys must line up with what progress sync stores, or the
        // assignment could never show as completed.
        var expectedKeyOk = r.TargetType switch
        {
            AssignmentTargetTypes.ProgressCheck => r.TargetKey == r.LevelSlug,
            AssignmentTargetTypes.MixedTest => r.TargetKey.StartsWith(r.LevelSlug + ":", StringComparison.Ordinal),
            _ => true,
        };
        if (!expectedKeyOk) throw new ClassroomException("targetKey doesn't match the level for this target type.");
        if (await db.Assignments.CountAsync(a => a.ClassroomId == classId, ct) >= MaxAssignmentsPerClass)
            throw new ClassroomException($"A class can have at most {MaxAssignmentsPerClass} assignments.");

        var a = new Assignment
        {
            ClassroomId = classId, TargetType = r.TargetType, TargetKey = r.TargetKey.Trim(),
            LevelSlug = r.LevelSlug.Trim(), Title = r.Title.Trim(), DueDate = r.DueDate,
        };
        db.Assignments.Add(a);
        await db.SaveChangesAsync(ct);

        var studentIds = await db.ClassMemberships.Where(m => m.ClassroomId == classId).Select(m => m.StudentId).ToListAsync(ct);
        var snapshots = await LoadProgressSnapshotsAsync(studentIds, ct);
        return ToAssignmentDto(a, snapshots.Values.Count(s => s.Completes(a)), studentIds.Count);
    }

    public async Task<bool> DeleteAssignmentAsync(Guid teacherId, Guid classId, Guid assignmentId, CancellationToken ct)
    {
        if (await OwnedClassAsync(teacherId, classId, ct) is null) return false;
        return await db.Assignments.Where(a => a.Id == assignmentId && a.ClassroomId == classId).ExecuteDeleteAsync(ct) > 0;
    }

    // =========================================================== student

    public async Task<StudentClassDto> JoinAsync(Guid studentId, string inviteCode, CancellationToken ct)
    {
        var code = inviteCode.Trim().ToUpperInvariant();
        var classroom = await db.Classrooms.AsNoTracking().FirstOrDefaultAsync(c => c.InviteCode == code, ct)
            ?? throw new ClassroomException("No class has that code. Check it with your teacher.", notFound: true);
        if (classroom.TeacherId == studentId)
            throw new ClassroomException("This is your own class — share the code with your students instead.");

        var already = await db.ClassMemberships.AnyAsync(m => m.ClassroomId == classroom.Id && m.StudentId == studentId, ct);
        if (!already)
        {
            db.ClassMemberships.Add(new ClassMembership { ClassroomId = classroom.Id, StudentId = studentId });
            await db.SaveChangesAsync(ct);
        }
        return (await ListStudentClassesAsync(studentId, ct)).First(c => c.Id == classroom.Id);
    }

    public async Task<List<StudentClassDto>> ListStudentClassesAsync(Guid studentId, CancellationToken ct)
    {
        var rows = await (
            from m in db.ClassMemberships.AsNoTracking()
            join c in db.Classrooms.AsNoTracking() on m.ClassroomId equals c.Id
            join t in db.Users.AsNoTracking() on c.TeacherId equals t.Id
            where m.StudentId == studentId
            orderby m.JoinedAt descending
            select new { c.Id, c.Name, TeacherName = t.DisplayName, m.JoinedAt }).ToListAsync(ct);
        if (rows.Count == 0) return [];

        var classIds = rows.Select(r => r.Id).ToList();
        var assignments = await db.Assignments.AsNoTracking().Where(a => classIds.Contains(a.ClassroomId)).ToListAsync(ct);
        var snapshot = (await LoadProgressSnapshotsAsync([studentId], ct))[studentId];

        return rows.Select(r => new StudentClassDto(
            r.Id, r.Name, r.TeacherName, r.JoinedAt,
            assignments.Where(a => a.ClassroomId == r.Id)
                .OrderBy(a => a.DueDate ?? DateOnly.MaxValue).ThenBy(a => a.CreatedAt)
                .Select(a => new StudentAssignmentDto(a.Id, a.TargetType, a.TargetKey, a.LevelSlug, a.Title, a.DueDate, snapshot.Completes(a)))
                .ToList())).ToList();
    }

    public async Task<bool> LeaveAsync(Guid studentId, Guid classId, CancellationToken ct) =>
        await db.ClassMemberships.Where(m => m.ClassroomId == classId && m.StudentId == studentId).ExecuteDeleteAsync(ct) > 0;

    // =========================================================== helpers

    private Task<Classroom?> OwnedClassAsync(Guid teacherId, Guid classId, CancellationToken ct) =>
        db.Classrooms.AsNoTracking().FirstOrDefaultAsync(c => c.Id == classId && c.TeacherId == teacherId, ct);

    private async Task<List<(User User, DateTime JoinedAt)>> LoadStudentsAsync(Guid classId, CancellationToken ct) =>
        (await (from m in db.ClassMemberships.AsNoTracking()
                join u in db.Users.AsNoTracking() on m.StudentId equals u.Id
                where m.ClassroomId == classId
                select new { u, m.JoinedAt }).ToListAsync(ct))
        .Select(x => (x.u, x.JoinedAt)).ToList();

    private async Task<string> NewInviteCodeAsync(CancellationToken ct)
    {
        for (var attempt = 0; attempt < 10; attempt++)
        {
            var code = new string(Enumerable.Range(0, CodeLength)
                .Select(_ => CodeAlphabet[RandomNumberGenerator.GetInt32(CodeAlphabet.Length)]).ToArray());
            if (!await db.Classrooms.AnyAsync(c => c.InviteCode == code, ct)) return code;
        }
        throw new InvalidOperationException("Could not generate a unique invite code.");
    }

    /// <summary>The slice of each student's synced progress the teacher views
    /// need, loaded in one query per table rather than per student.</summary>
    private async Task<Dictionary<Guid, ProgressSnapshot>> LoadProgressSnapshotsAsync(List<Guid> ids, CancellationToken ct)
    {
        var lessons = await db.LessonCompletions.AsNoTracking()
            .Where(l => ids.Contains(l.UserId) && l.Source == LessonSource.Curriculum)
            .Select(l => new { l.UserId, l.LessonKey }).ToListAsync(ct);
        var tests = await db.TestAttempts.AsNoTracking().Where(t => ids.Contains(t.UserId))
            .Select(t => new { t.UserId, t.TestKey }).ToListAsync(ct);
        var checks = await db.ProgressCheckResults.AsNoTracking().Where(c => ids.Contains(c.UserId))
            .Select(c => new { c.UserId, c.LevelSlug }).ToListAsync(ct);
        var lastDays = await db.StudyDays.AsNoTracking().Where(d => ids.Contains(d.UserId))
            .GroupBy(d => d.UserId).Select(g => new { UserId = g.Key, Last = g.Max(d => d.Date) }).ToListAsync(ct);
        var mastery = await db.SkillMasteries.AsNoTracking().Where(m => ids.Contains(m.UserId)).ToListAsync(ct);
        var placements = await db.PlacementResults.AsNoTracking().Where(p => ids.Contains(p.UserId)).ToListAsync(ct);

        return ids.ToDictionary(id => id, id => new ProgressSnapshot(
            lessons.Where(l => l.UserId == id).Select(l => l.LessonKey).ToHashSet(),
            tests.Where(t => t.UserId == id).Select(t => t.TestKey).ToHashSet(),
            checks.Where(c => c.UserId == id).Select(c => c.LevelSlug).ToHashSet(),
            lastDays.FirstOrDefault(d => d.UserId == id)?.Last,
            mastery.Where(m => m.UserId == id).ToDictionary(m => m.Skill, m => m.Percentage),
            ReadCefr(placements.FirstOrDefault(p => p.UserId == id)?.ResultJson)));
    }

    private static string? ReadCefr(string? json)
    {
        if (json is null) return null;
        try
        {
            using var doc = JsonDocument.Parse(json);
            return doc.RootElement.TryGetProperty("cefr", out var c) && c.ValueKind == JsonValueKind.String ? c.GetString() : null;
        }
        catch (JsonException)
        {
            return null;
        }
    }

    private static StudentSummaryDto ToStudentSummary(User u, DateTime joinedAt, ProgressSnapshot p, List<Assignment> assignments) =>
        new(u.Id, u.DisplayName, u.Email, joinedAt, p.PlacementCefr, p.Lessons.Count, p.LastStudyDay, p.Mastery,
            assignments.Count(p.Completes));

    private static AssignmentDto ToAssignmentDto(Assignment a, int completed, int students) =>
        new(a.Id, a.TargetType, a.TargetKey, a.LevelSlug, a.Title, a.DueDate, a.CreatedAt, completed, students);

    private sealed record ProgressSnapshot(
        HashSet<string> Lessons, HashSet<string> Tests, HashSet<string> Checks,
        DateOnly? LastStudyDay, Dictionary<string, int> Mastery, string? PlacementCefr)
    {
        public bool Completes(Assignment a) => a.TargetType switch
        {
            AssignmentTargetTypes.Lesson => Lessons.Contains(a.TargetKey),
            AssignmentTargetTypes.MixedTest => Tests.Contains(a.TargetKey),
            AssignmentTargetTypes.ProgressCheck => Checks.Contains(a.TargetKey),
            _ => false,
        };
    }
}

public class ClassroomException(string message, bool notFound = false) : Exception(message)
{
    public bool NotFound { get; } = notFound;
}

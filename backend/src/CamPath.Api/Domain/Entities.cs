namespace CamPath.Api.Domain;

/// <summary>A learner account. Email is stored lower-cased and is unique.</summary>
public class User
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public required string Email { get; set; }
    public required string DisplayName { get; set; }
    public string PasswordHash { get; set; } = string.Empty;
    public string Role { get; set; } = Roles.Student;

    /// <summary>
    /// Study time that isn't tied to a lesson (practice sessions). Kept as the
    /// largest value any device has reported, so repeated syncs never inflate
    /// it — at the cost of undercounting practice done on two devices.
    /// </summary>
    public int PracticeMinutes { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public static class Roles
{
    public const string Student = "student";
    public const string Teacher = "teacher";
    public static readonly string[] SelfAssignable = [Student, Teacher];
}

/// <summary>
/// Which lesson system a completion belongs to. The frontend keeps these
/// in two separate namespaces (legacy Study Path units vs. Level
/// Curriculum lessons), so the backend does too.
/// </summary>
public enum LessonSource
{
    StudyPath = 0,
    Curriculum = 1,
}

/// <summary>First completion of a lesson. Never overwritten by a later one.</summary>
public class LessonCompletion
{
    public int Id { get; set; }
    public Guid UserId { get; set; }
    public LessonSource Source { get; set; }
    public required string LessonKey { get; set; }
    public DateTime CompletedAt { get; set; }
    public bool CorrectFirstTry { get; set; }
    public int MinutesSpent { get; set; }
}

/// <summary>Latest attempt of a Mixed Test, keyed "levelSlug:testId".</summary>
public class TestAttempt
{
    public int Id { get; set; }
    public Guid UserId { get; set; }
    public required string TestKey { get; set; }
    public DateTime CompletedAt { get; set; }
    public int CorrectCount { get; set; }
    public int TotalCount { get; set; }
}

/// <summary>Latest Progress Check result for a level.</summary>
public class ProgressCheckResult
{
    public int Id { get; set; }
    public Guid UserId { get; set; }
    public required string LevelSlug { get; set; }
    public DateTime CompletedAt { get; set; }
    public int CorrectCount { get; set; }
    public int TotalCount { get; set; }
}

/// <summary>Level milestone — recorded once, at its earliest achievement.</summary>
public class Milestone
{
    public int Id { get; set; }
    public Guid UserId { get; set; }
    public required string LevelSlug { get; set; }
    public required string Label { get; set; }
    public DateTime AchievedAt { get; set; }
    public bool IsBridge { get; set; }
}

/// <summary>A calendar day (UTC) on which the learner studied.</summary>
public class StudyDay
{
    public int Id { get; set; }
    public Guid UserId { get; set; }
    public DateOnly Date { get; set; }
}

/// <summary>Measured or practised mastery for one skill; last write wins.</summary>
public class SkillMastery
{
    public int Id { get; set; }
    public Guid UserId { get; set; }
    public required string Skill { get; set; }
    public int Percentage { get; set; }
    public DateTime UpdatedAt { get; set; }
}

/// <summary>
/// The learner's most recent Placement Test result. Stored as the
/// frontend's JSON document: it's only ever read back whole, and its
/// shape belongs to the (still heuristic) placement engine.
/// </summary>
public class PlacementResult
{
    public Guid UserId { get; set; }
    public required string ResultJson { get; set; }
    public DateTime CompletedAt { get; set; }
}

/// <summary>A teacher's class. Students join with the invite code.</summary>
public class Classroom
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid TeacherId { get; set; }
    public required string Name { get; set; }
    public required string InviteCode { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

/// <summary>
/// A student's membership of a class. Joining is the student's consent
/// for the class teacher to see their CamPath progress.
/// </summary>
public class ClassMembership
{
    public int Id { get; set; }
    public Guid ClassroomId { get; set; }
    public Guid StudentId { get; set; }
    public DateTime JoinedAt { get; set; } = DateTime.UtcNow;
}

public static class AssignmentTargetTypes
{
    public const string Lesson = "lesson";
    public const string MixedTest = "mixed_test";
    public const string ProgressCheck = "progress_check";
    public static readonly string[] All = [Lesson, MixedTest, ProgressCheck];
}

/// <summary>
/// Work set for a whole class. Completion is never stored — it is
/// derived from each student's synced progress when read, so it can't
/// drift out of date.
/// </summary>
public class Assignment
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid ClassroomId { get; set; }
    /// <summary>lesson | mixed_test | progress_check</summary>
    public required string TargetType { get; set; }
    /// <summary>Lesson id ("b2-grammar-1"), test key ("b2-pre-advanced:test-1")
    /// or level slug for a Progress Check — the same keys the progress
    /// sync stores.</summary>
    public required string TargetKey { get; set; }
    public required string LevelSlug { get; set; }
    public required string Title { get; set; }
    public DateOnly? DueDate { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

/// <summary>
/// A one-time password reset link. Only a SHA-256 hash of the token is
/// stored, so a leaked database can't be used to reset anyone's password.
/// </summary>
public class PasswordResetToken
{
    public int Id { get; set; }
    public Guid UserId { get; set; }
    public required string TokenHash { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime ExpiresAt { get; set; }
    public DateTime? UsedAt { get; set; }
}

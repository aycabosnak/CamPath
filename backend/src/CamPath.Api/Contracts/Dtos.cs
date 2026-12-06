using System.ComponentModel.DataAnnotations;
using System.Text.Json;

namespace CamPath.Api.Contracts;

// ---------------------------------------------------------------- Auth

public record RegisterRequest(
    [Required(ErrorMessage = "Email is required."),
     EmailAddress(ErrorMessage = "Enter a valid email address."),
     MaxLength(254)] string Email,
    [Required(ErrorMessage = "Password is required."),
     MinLength(8, ErrorMessage = "Password must be at least 8 characters."),
     MaxLength(128, ErrorMessage = "Password must be at most 128 characters.")] string Password,
    [Required(ErrorMessage = "Name is required."),
     MaxLength(60, ErrorMessage = "Name must be at most 60 characters.")] string DisplayName,
    /// <summary>"student" (default) or "teacher".</summary>
    string? Role = null);

public record LoginRequest(
    [Required(ErrorMessage = "Email is required."),
     EmailAddress(ErrorMessage = "Enter a valid email address.")] string Email,
    [Required(ErrorMessage = "Password is required.")] string Password);

public record ForgotPasswordRequest(
    [Required(ErrorMessage = "Email is required."),
     EmailAddress(ErrorMessage = "Enter a valid email address."),
     MaxLength(254)] string Email,
    /// <summary>"tr" or "en": the language of the email. Defaults to Turkish.</summary>
    string? Language = null);

public record ResetPasswordRequest(
    [Required(ErrorMessage = "The reset link is missing its code."),
     MaxLength(100)] string Token,
    [Required(ErrorMessage = "Enter a new password."),
     MinLength(8, ErrorMessage = "Password must be at least 8 characters."),
     MaxLength(128, ErrorMessage = "Password must be at most 128 characters.")] string NewPassword);

public record UserDto(Guid Id, string Email, string DisplayName, string Role, DateTime CreatedAt);

public record AuthResponse(string AccessToken, DateTime ExpiresAt, UserDto User);

public record ErrorResponse(string Message);

// ------------------------------------------------------------ Progress
//
// These mirror the frontend's ProgressState (services/progressService.ts)
// field-for-field, so the client can send its localStorage state as-is
// and write the merged response straight back.

public class LessonCompletionDto
{
    public DateTime CompletedAt { get; set; }
    public bool CorrectFirstTry { get; set; }
    [Range(0, 600)] public int MinutesSpent { get; set; }
}

public class ScoreRecordDto
{
    public DateTime CompletedAt { get; set; }
    [Range(0, 1000)] public int CorrectCount { get; set; }
    [Range(0, 1000)] public int TotalCount { get; set; }
}

public class MilestoneDto
{
    [Required, MaxLength(100)] public string Id { get; set; } = string.Empty;
    [Required, MaxLength(200)] public string Label { get; set; } = string.Empty;
    public DateTime AchievedAt { get; set; }
    public bool IsBridge { get; set; }
}

public class ProgressStateDto
{
    public Dictionary<string, LessonCompletionDto> Completions { get; set; } = new();
    public Dictionary<string, LessonCompletionDto> CurriculumCompletions { get; set; } = new();
    public Dictionary<string, ScoreRecordDto> TestAttempts { get; set; } = new();
    public Dictionary<string, ScoreRecordDto> ProgressChecks { get; set; } = new();
    public List<MilestoneDto> Milestones { get; set; } = new();

    /// <summary>Lesson minutes are recomputed server-side; anything above the
    /// client's lesson minutes is treated as practice time (kept as a max), so
    /// two devices can never double-count study time.</summary>
    public int StudyTimeMinutes { get; set; }

    /// <summary>ISO dates (yyyy-MM-dd).</summary>
    public List<string> StudyDates { get; set; } = new();
    public Dictionary<string, int> MasteryOverrides { get; set; } = new();

    /// <summary>When each mastery value was last set — the tie-breaker for
    /// "last write wins" across devices.</summary>
    public Dictionary<string, DateTime> MasteryUpdatedAt { get; set; } = new();
}

public class PlacementDto
{
    public DateTime CompletedAt { get; set; }
    /// <summary>The frontend's PlacementResult document, stored verbatim.</summary>
    public JsonElement Result { get; set; }
}

public class SyncRequest
{
    [Required] public ProgressStateDto Progress { get; set; } = new();
    public PlacementDto? Placement { get; set; }
}

public class SyncResponse
{
    public ProgressStateDto Progress { get; set; } = new();
    public PlacementDto? Placement { get; set; }
    public DateTime SyncedAt { get; set; }
}

// ------------------------------------------------------------- Classes

public record CreateClassRequest(
    [Required(ErrorMessage = "Class name is required."),
     MaxLength(80, ErrorMessage = "Class name must be at most 80 characters.")] string Name);

public record JoinClassRequest(
    [Required(ErrorMessage = "Enter the class code."),
     MaxLength(12)] string InviteCode);

public record CreateAssignmentRequest(
    [Required] string TargetType,
    [Required, MaxLength(100)] string TargetKey,
    [Required, MaxLength(100)] string LevelSlug,
    [Required, MaxLength(160)] string Title,
    DateOnly? DueDate);

public record ClassSummaryDto(Guid Id, string Name, string InviteCode, int StudentCount, int AssignmentCount, DateTime CreatedAt);

public record AssignmentDto(
    Guid Id, string TargetType, string TargetKey, string LevelSlug, string Title,
    DateOnly? DueDate, DateTime CreatedAt, int CompletedCount, int StudentCount);

public record StudentSummaryDto(
    Guid Id,
    string DisplayName,
    string Email,
    DateTime JoinedAt,
    /// <summary>CEFR level from the student's latest Placement Test, if any.</summary>
    string? PlacementCefr,
    int LessonsCompleted,
    DateOnly? LastStudyDay,
    Dictionary<string, int> Mastery,
    int AssignmentsCompleted);

public record ClassDetailDto(
    Guid Id, string Name, string InviteCode, DateTime CreatedAt,
    List<StudentSummaryDto> Students, List<AssignmentDto> Assignments);

public record StudentDetailDto(StudentSummaryDto Student, SyncResponse Progress, List<AssignmentDto> Assignments);

/// <summary>A class as seen by a student who joined it.</summary>
public record StudentClassDto(Guid Id, string Name, string TeacherName, DateTime JoinedAt, List<StudentAssignmentDto> Assignments);

public record StudentAssignmentDto(
    Guid Id, string TargetType, string TargetKey, string LevelSlug, string Title,
    DateOnly? DueDate, bool Completed);

// ------------------------------------------------------------- Account

public record UpdateProfileRequest(
    [Required(ErrorMessage = "Name is required."),
     MaxLength(60, ErrorMessage = "Name must be at most 60 characters.")] string DisplayName);

public record ChangePasswordRequest(
    [Required(ErrorMessage = "Enter your current password.")] string CurrentPassword,
    [Required(ErrorMessage = "Enter a new password."),
     MinLength(8, ErrorMessage = "Password must be at least 8 characters."),
     MaxLength(128, ErrorMessage = "Password must be at most 128 characters.")] string NewPassword);

public record DeleteAccountRequest(
    [Required(ErrorMessage = "Enter your password to confirm.")] string Password);

/// <summary>Everything CamPath stores about one account, as one document.</summary>
public record AccountExport(
    DateTime ExportedAt,
    UserDto Account,
    SyncResponse Progress,
    List<ClassSummaryDto> ClassesYouTeach,
    List<StudentClassDto> ClassesYouJoined);

using CamPath.Api.Contracts;
using CamPath.Api.Data;
using CamPath.Api.Domain;
using CamPath.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;

namespace CamPath.Api.Controllers;

/// <summary>
/// Self-service account management: profile, password, a copy of your
/// data, and deleting the account. Everything here acts only on the
/// signed-in user.
/// </summary>
[ApiController]
[Authorize]
[Route("api/account")]
[Produces("application/json")]
public class AccountController(
    AppDbContext db,
    IPasswordHasher<User> hasher,
    ProgressSyncService progress,
    ClassroomService classrooms,
    TimeProvider clock) : ControllerBase
{
    /// <summary>Change the display name.</summary>
    [HttpPatch]
    [ProducesResponseType<UserDto>(StatusCodes.Status200OK)]
    public async Task<IActionResult> UpdateProfile(UpdateProfileRequest request, CancellationToken ct)
    {
        var user = await CurrentUserAsync(ct);
        if (user is null) return Unauthorized();

        var name = request.DisplayName.Trim();
        if (name.Length == 0) return BadRequest(new ErrorResponse("Name is required."));

        user.DisplayName = name;
        await db.SaveChangesAsync(ct);
        return Ok(ToDto(user));
    }

    /// <summary>Change the password. Requires the current one.</summary>
    [HttpPost("password")]
    [EnableRateLimiting(RateLimitPolicies.Auth)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType<ErrorResponse>(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> ChangePassword(ChangePasswordRequest request, CancellationToken ct)
    {
        var user = await CurrentUserAsync(ct);
        if (user is null) return Unauthorized();

        if (!PasswordMatches(user, request.CurrentPassword))
            return BadRequest(new ErrorResponse("Your current password is incorrect."));
        if (request.NewPassword == request.CurrentPassword)
            return BadRequest(new ErrorResponse("Choose a password different from your current one."));

        user.PasswordHash = hasher.HashPassword(user, request.NewPassword);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    /// <summary>Download everything CamPath stores about this account.</summary>
    [HttpGet("export")]
    [ProducesResponseType<AccountExport>(StatusCodes.Status200OK)]
    public async Task<IActionResult> Export(CancellationToken ct)
    {
        var user = await CurrentUserAsync(ct);
        if (user is null) return Unauthorized();

        var export = new AccountExport(
            clock.GetUtcNow().UtcDateTime,
            ToDto(user),
            await progress.GetAsync(user.Id, ct),
            await classrooms.ListTeacherClassesAsync(user.Id, ct),
            await classrooms.ListStudentClassesAsync(user.Id, ct));

        Response.Headers.ContentDisposition = "attachment; filename=\"campath-data.json\"";
        return Ok(export);
    }

    /// <summary>
    /// Permanently delete the account. Progress, class memberships and any
    /// classes this user teaches (with their assignments) go with it.
    /// </summary>
    [HttpDelete]
    [EnableRateLimiting(RateLimitPolicies.Auth)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType<ErrorResponse>(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Delete(DeleteAccountRequest request, CancellationToken ct)
    {
        var user = await CurrentUserAsync(ct);
        if (user is null) return Unauthorized();

        if (!PasswordMatches(user, request.Password))
            return BadRequest(new ErrorResponse("Your password is incorrect."));

        db.Users.Remove(user); // every related row is removed by cascade
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    private Task<User?> CurrentUserAsync(CancellationToken ct)
    {
        var id = User.GetUserId();
        return db.Users.FirstOrDefaultAsync(u => u.Id == id, ct);
    }

    private bool PasswordMatches(User user, string password) =>
        hasher.VerifyHashedPassword(user, user.PasswordHash, password) != PasswordVerificationResult.Failed;

    private static UserDto ToDto(User u) => new(u.Id, u.Email, u.DisplayName, u.Role, u.CreatedAt);
}

using CamPath.Api.Contracts;
using CamPath.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace CamPath.Api.Controllers;

/// <summary>Student side of classes: join with a code, see assignments, leave.</summary>
[ApiController]
[Authorize]
[Route("api/classes")]
[Produces("application/json")]
public class ClassesController(ClassroomService classes) : ControllerBase
{
    /// <summary>Classes the caller has joined, with their assignments and completion.</summary>
    [HttpGet("mine")]
    public Task<List<StudentClassDto>> Mine(CancellationToken ct) => classes.ListStudentClassesAsync(User.GetUserId(), ct);

    /// <summary>
    /// Join a class with its invite code. Joining shares the caller's
    /// CamPath progress with that class's teacher. Rate limited like
    /// sign-in, so codes can't be guessed by brute force.
    /// </summary>
    [HttpPost("join")]
    [EnableRateLimiting(RateLimitPolicies.Auth)]
    [ProducesResponseType<StudentClassDto>(StatusCodes.Status200OK)]
    [ProducesResponseType<ErrorResponse>(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Join(JoinClassRequest request, CancellationToken ct)
    {
        try
        {
            return Ok(await classes.JoinAsync(User.GetUserId(), request.InviteCode, ct));
        }
        catch (ClassroomException ex)
        {
            return ex.NotFound ? NotFound(new ErrorResponse(ex.Message)) : BadRequest(new ErrorResponse(ex.Message));
        }
    }

    /// <summary>Leave a class; the teacher stops seeing the caller's progress.</summary>
    [HttpDelete("{classId:guid}/membership")]
    public async Task<IActionResult> Leave(Guid classId, CancellationToken ct) =>
        await classes.LeaveAsync(User.GetUserId(), classId, ct) ? NoContent() : NotFound();
}

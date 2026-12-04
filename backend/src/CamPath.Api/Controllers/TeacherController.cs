using CamPath.Api.Contracts;
using CamPath.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CamPath.Api.Controllers;

/// <summary>Teacher-only: classes, rosters, student progress, assignments.</summary>
[ApiController]
[Authorize(Policy = AuthPolicies.Teacher)]
[Route("api/teacher/classes")]
[Produces("application/json")]
public class TeacherController(ClassroomService classes) : ControllerBase
{
    /// <summary>The calling teacher's classes.</summary>
    [HttpGet]
    public Task<List<ClassSummaryDto>> List(CancellationToken ct) => classes.ListTeacherClassesAsync(User.GetUserId(), ct);

    /// <summary>Create a class; the response carries its invite code.</summary>
    [HttpPost]
    [ProducesResponseType<ClassSummaryDto>(StatusCodes.Status201Created)]
    public async Task<IActionResult> Create(CreateClassRequest request, CancellationToken ct)
    {
        try
        {
            var created = await classes.CreateClassAsync(User.GetUserId(), request.Name, ct);
            return CreatedAtAction(nameof(Get), new { classId = created.Id }, created);
        }
        catch (ClassroomException ex)
        {
            return BadRequest(new ErrorResponse(ex.Message));
        }
    }

    /// <summary>Roster with each student's progress summary, plus assignments with completion counts.</summary>
    [HttpGet("{classId:guid}")]
    [ProducesResponseType<ClassDetailDto>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Get(Guid classId, CancellationToken ct) =>
        await classes.GetClassDetailAsync(User.GetUserId(), classId, ct) is { } detail ? Ok(detail) : NotFound();

    [HttpPatch("{classId:guid}")]
    public async Task<IActionResult> Rename(Guid classId, CreateClassRequest request, CancellationToken ct) =>
        await classes.RenameClassAsync(User.GetUserId(), classId, request.Name, ct) ? NoContent() : NotFound();

    [HttpDelete("{classId:guid}")]
    public async Task<IActionResult> Delete(Guid classId, CancellationToken ct) =>
        await classes.DeleteClassAsync(User.GetUserId(), classId, ct) ? NoContent() : NotFound();

    /// <summary>One student's full progress — only while they are in this class.</summary>
    [HttpGet("{classId:guid}/students/{studentId:guid}")]
    [ProducesResponseType<StudentDetailDto>(StatusCodes.Status200OK)]
    public async Task<IActionResult> GetStudent(Guid classId, Guid studentId, CancellationToken ct) =>
        await classes.GetStudentDetailAsync(User.GetUserId(), classId, studentId, ct) is { } s ? Ok(s) : NotFound();

    [HttpDelete("{classId:guid}/students/{studentId:guid}")]
    public async Task<IActionResult> RemoveStudent(Guid classId, Guid studentId, CancellationToken ct) =>
        await classes.RemoveStudentAsync(User.GetUserId(), classId, studentId, ct) ? NoContent() : NotFound();

    /// <summary>Assign a lesson, Mixed Test or Progress Check to the whole class.</summary>
    [HttpPost("{classId:guid}/assignments")]
    [ProducesResponseType<AssignmentDto>(StatusCodes.Status201Created)]
    public async Task<IActionResult> CreateAssignment(Guid classId, CreateAssignmentRequest request, CancellationToken ct)
    {
        try
        {
            var a = await classes.CreateAssignmentAsync(User.GetUserId(), classId, request, ct);
            return a is null ? NotFound() : StatusCode(StatusCodes.Status201Created, a);
        }
        catch (ClassroomException ex)
        {
            return BadRequest(new ErrorResponse(ex.Message));
        }
    }

    [HttpDelete("{classId:guid}/assignments/{assignmentId:guid}")]
    public async Task<IActionResult> DeleteAssignment(Guid classId, Guid assignmentId, CancellationToken ct) =>
        await classes.DeleteAssignmentAsync(User.GetUserId(), classId, assignmentId, ct) ? NoContent() : NotFound();
}

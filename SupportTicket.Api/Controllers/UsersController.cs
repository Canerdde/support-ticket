using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SupportTicket.Application.DTOs;
using SupportTicket.Application.Features.Users.Commands;
using SupportTicket.Application.Features.Users.Queries;
using System.Security.Claims;
using Microsoft.AspNetCore.Http;
using System.IO;
using Microsoft.AspNetCore.Hosting;

namespace SupportTicket.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class UsersController : ControllerBase
{
    private readonly IMediator _mediator;
    private readonly IWebHostEnvironment _env;

    public UsersController(IMediator mediator, IWebHostEnvironment env)
    {
        _mediator = mediator;
        _env = env;
    }

    [HttpGet]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetAll()
    {
        var result = await _mediator.Send(new GetUsersQuery());
        return Ok(result);
    }

    [HttpGet("roles")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetRoles()
    {
        var result = await _mediator.Send(new GetRolesQuery());
        return Ok(result);
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> UpdateUser(Guid id, UpdateUserRequest request)
    {
        var result = await _mediator.Send(new UpdateUserCommand(id, request));
        return result ? Ok() : NotFound();
    }

    [HttpPut("profile")]
    public async Task<IActionResult> UpdateProfile(UpdateProfileRequest request)
    {
        var userId = Guid.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? throw new Exception("User not found"));
        var result = await _mediator.Send(new UpdateProfileCommand(userId, request));
        return result ? Ok() : NotFound();
    }

    [HttpGet("staff")]
    public async Task<IActionResult> GetStaff()
    {
        var result = await _mediator.Send(new GetStaffQuery());
        return Ok(result);
    }

    [HttpGet("stats")]
    public async Task<IActionResult> GetProfileStats()
    {
        var userId = Guid.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? throw new Exception("User not found"));
        var role = User.FindFirst(ClaimTypes.Role)?.Value ?? "Employee";
        
        var result = await _mediator.Send(new GetProfileStatsQuery(userId, role));
        return Ok(result);
    }

    [HttpPost("upload-photo")]
    public async Task<IActionResult> UploadProfilePhoto(IFormFile file)
    {
        var userId = Guid.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? throw new Exception("User not found"));
        var webRootPath = _env.WebRootPath;
        
        using var stream = file.OpenReadStream();
        var result = await _mediator.Send(new UploadProfilePictureCommand(userId, stream, file.FileName, webRootPath));
        return Ok(new { path = result });
    }
}

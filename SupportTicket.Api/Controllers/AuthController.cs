using Microsoft.AspNetCore.Mvc;
using MediatR;
using SupportTicket.Application.DTOs;
using SupportTicket.Application.Features.Auth.Commands;
using SupportTicket.Application.Features.Auth.Queries;

namespace SupportTicket.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IMediator _mediator;

    public AuthController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpPost("register")]
    public async Task<ActionResult<AuthResponse>> Register(RegisterRequest request)
    {
        return Ok(await _mediator.Send(new RegisterCommand(request)));
    }

    [HttpPost("login")]
    public async Task<ActionResult<AuthResponse>> Login(LoginRequest request)
    {
        return Ok(await _mediator.Send(new LoginQuery(request)));
    }
}

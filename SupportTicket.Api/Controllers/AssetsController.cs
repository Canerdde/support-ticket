using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SupportTicket.Application.DTOs;
using SupportTicket.Application.Features.Assets.Commands;
using SupportTicket.Application.Features.Assets.Queries;

namespace SupportTicket.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class AssetsController : ControllerBase
{
    private readonly IMediator _mediator;

    public AssetsController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet]
    public async Task<ActionResult<List<AssetDto>>> GetAssets()
    {
        var result = await _mediator.Send(new GetAssetsQuery());
        return Ok(result);
    }

    [HttpPost]
    [Authorize(Roles = "Admin,ITPersonnel")]
    public async Task<ActionResult<Guid>> CreateAsset(CreateAssetRequest request)
    {
        var result = await _mediator.Send(new CreateAssetCommand(request));
        return Ok(result);
    }
}

using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SupportTicket.Application.Features.Reports.Queries;
using System.Threading.Tasks;

namespace SupportTicket.Api.Controllers;

[Authorize(Roles = "Admin,ITPersonnel")]
[ApiController]
[Route("api/[controller]")]
public class ReportsController : ControllerBase
{
    private readonly IMediator _mediator;

    public ReportsController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet("system-summary")]
    public async Task<IActionResult> GetSystemSummary()
    {
        var result = await _mediator.Send(new GetSystemReportQuery());
        return Ok(result);
    }
}

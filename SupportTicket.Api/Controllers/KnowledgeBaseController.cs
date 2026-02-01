using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SupportTicket.Application.DTOs;
using SupportTicket.Application.Features.KnowledgeBase.Commands;
using SupportTicket.Application.Features.KnowledgeBase.Queries;
using System.Security.Claims;

namespace SupportTicket.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class KnowledgeBaseController : ControllerBase
{
    private readonly IMediator _mediator;

    public KnowledgeBaseController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet]
    public async Task<ActionResult<List<ArticleDto>>> GetArticles([FromQuery] string? category)
    {
        var result = await _mediator.Send(new GetArticlesQuery(category));
        return Ok(result);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<ArticleDto>> GetArticle(Guid id)
    {
        var result = await _mediator.Send(new GetArticleQuery(id));
        if (result == null) return NotFound();
        return Ok(result);
    }

    [HttpPost]
    [Authorize(Roles = "Admin,ITPersonnel")]
    public async Task<ActionResult<Guid>> CreateArticle(CreateArticleRequest request)
    {
        var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var result = await _mediator.Send(new CreateArticleCommand(request, userId));
        return Ok(result);
    }
}

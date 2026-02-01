using Microsoft.AspNetCore.Mvc;
using SupportTicket.Application.Interfaces;
using SupportTicket.Domain.Entities;
using Microsoft.AspNetCore.Authorization;

namespace SupportTicket.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AiController : ControllerBase
{
    private readonly IAIService _aiService;

    public AiController(IAIService aiService)
    {
        _aiService = aiService;
    }

    [HttpPost("suggestions")]
    public async Task<ActionResult<List<Article>>> GetSuggestions([FromBody] SuggestionRequest request)
    {
        var suggestions = await _aiService.GetSuggestionsAsync(request.Text);
        return Ok(suggestions);
    }
}

public class SuggestionRequest
{
    public string Text { get; set; } = string.Empty;
}

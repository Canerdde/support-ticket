using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SupportTicket.Application.Interfaces;
using SupportTicket.Domain.Entities;

namespace SupportTicket.Api.Controllers;

[Authorize(Roles = "Admin,ITPersonnel,Employee")]
[ApiController]
[Route("api/[controller]")]
public class ChatController : ControllerBase
{
    private readonly IRepository<ChatMessage> _chatRepository;

    public ChatController(IRepository<ChatMessage> chatRepository)
    {
        _chatRepository = chatRepository;
    }

    [HttpGet("history")]
    public async Task<IActionResult> GetHistory([FromQuery] int count = 50)
    {
        var messages = await _chatRepository.Query()
            .Include(c => c.Sender)
            .OrderByDescending(c => c.SentAt)
            .Take(count)
            .Select(c => new
            {
                c.Id,
                c.Content,
                c.SentAt,
                SenderId = c.SenderId,
                SenderFullName = c.Sender.FullName
            })
            .ToListAsync();

        return Ok(messages.OrderBy(m => m.SentAt));
    }
}

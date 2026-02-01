using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SupportTicket.Infrastructure.Persistence;
using SupportTicket.Domain.Entities;
using Microsoft.AspNetCore.Authorization;

namespace SupportTicket.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin,ITPersonnel")]
public class AuditController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public AuditController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpGet("{tableName}/{entityId}")]
    public async Task<ActionResult<IEnumerable<AuditLog>>> GetEntityAuditTrail(string tableName, string entityId)
    {
        // Simple string matching in JSON for now, as KeyValues is serialized
        var logs = await _context.AuditLogs
            .Where(x => x.TableName == tableName && x.KeyValues.Contains(entityId))
            .OrderByDescending(x => x.CreatedAt)
            .ToListAsync();

        return Ok(logs);
    }
}

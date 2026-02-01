using MediatR;
using Microsoft.EntityFrameworkCore;
using SupportTicket.Application.DTOs;
using SupportTicket.Application.Interfaces;
using SupportTicket.Domain.Entities;
using SupportTicket.Domain.Enums;

namespace SupportTicket.Application.Features.Tickets.Queries;

public record GetTicketsQuery(string? Status = null, Guid? UserId = null, string? Role = null, Guid? AssignedToUserId = null) : IRequest<List<TicketDto>>;
public record GetTicketByIdQuery(Guid Id) : IRequest<TicketDetailDto?>;

public class TicketQueriesHandler : 
    IRequestHandler<GetTicketsQuery, List<TicketDto>>,
    IRequestHandler<GetTicketByIdQuery, TicketDetailDto?>
{
    private readonly IRepository<Ticket> _ticketRepository;

    public TicketQueriesHandler(IRepository<Ticket> ticketRepository)
    {
        _ticketRepository = ticketRepository;
    }

    public async Task<List<TicketDto>> Handle(GetTicketsQuery request, CancellationToken cancellationToken)
    {
        var query = _ticketRepository.Query()
            .Include(t => t.Creator)
            .Include(t => t.AssignedTo)
            .OrderByDescending(t => t.CreatedAt)
            .AsQueryable();

        // 1. Filter by Status
        if (!string.IsNullOrEmpty(request.Status) && request.Status != "All")
        {
            if (Enum.TryParse<TicketStatus>(request.Status, true, out var status))
            {
                query = query.Where(t => t.Status == status);
            }
        }

        // 2. Security / Role Based Filtering
        if (request.Role == "Employee")
        {
            // Standard users only see their own tickets
            query = query.Where(t => t.CreatorId == request.UserId);
        }
        
        // 3. Filter by Assignment (for IT "My Queue" vs "Pool")
        if (request.AssignedToUserId.HasValue)
        {
            query = query.Where(t => t.AssignedToId == request.AssignedToUserId.Value);
        }
        else if (request.Role != "Employee" && request.AssignedToUserId == null && request.Status == null) 
        {
            // If strictly looking for "Pool" (Unassigned), we might need an explicit flag or leverage AssignedToUserId being null in a specific way.
            // But typical "My Queue" passes ID, "All" passes null.
            // If we want "Unassigned Only", we should probably handle it via a specific value or flag?
            // Let's stick to: If AssignedToUserId has value -> Only those.
            // If AssignedToUserId is NULL -> It returns ALL (unless we want 'Unassigned').
            // Let's use a convention: If we want UNASSIGNED, maybe pass Guid.Empty? 
            // Or better: Let frontend handle "All" vs "Mine". 
            // BUT, for "Pool" (Unassigned), we need a way.
        }

        // Let's rely on flexible filtering. 
        // If frontend wants unassigned: It can't easily express "AssignedToId == NULL" with the current simple DTO if Guid? is null.
        // Let's modify the query record slightly if needed, but for now let's handle "Pool" logic in the Controller or here with a special convention?
        // Actually, simpler: Let's add `bool? IsUnassigned` to the query? 
        // No, let's keep it simple. If we need unassigned, we might need to update the query definition again or just filter in frontend (bad for pagination).
        // Let's update lines 32-38 to support "Unassigned" check.
        
        // Update: I'll stick to basic filtering first. 
        // IF AssignedToUserId is passed -> filter by it.
        // IF NOT passed -> return all matching other criteria.
        // Frontend "Pool" view will need to ask for specific filters. 
        // Wait, to get "Unassigned", I can't pass null because null means "Any".
        // I will add `bool UnassignedOnly = false` to the request record in a separate step or just use `AssignedToUserId` being Guid.Empty as a marker? 
        // Guid.Empty is cleaner for "Unassigned".
        
        if (request.AssignedToUserId.HasValue)
        {
            if (request.AssignedToUserId == Guid.Empty) 
            {
                 query = query.Where(t => t.AssignedToId == null);
            }
            else 
            {
                 query = query.Where(t => t.AssignedToId == request.AssignedToUserId.Value);
            }
        }

        return await query.Select(t => new TicketDto
        {
            Id = t.Id,
            TicketNumber = t.TicketNumber,
            Title = t.Title,
            Description = t.Description,
            Status = t.Status,
            Priority = t.Priority,
            CreatedAt = t.CreatedAt,
            CreatedByFullName = t.Creator != null ? t.Creator.FirstName + " " + t.Creator.LastName : "Unknown",
            AssignedToFullName = t.AssignedTo != null ? t.AssignedTo.FirstName + " " + t.AssignedTo.LastName : null,
            SLA_TargetDate = t.SLA_TargetDate,
            SLA_Status = t.SLA_Status
        }).ToListAsync(cancellationToken);
    }

    public async Task<TicketDetailDto?> Handle(GetTicketByIdQuery request, CancellationToken cancellationToken)
    {
        var ticket = await _ticketRepository.Query()
            .Include(t => t.Creator)
            .Include(t => t.AssignedTo)
            .Include(t => t.Comments).ThenInclude(c => c.User)
            .Include(t => t.Comments).ThenInclude(c => c.Attachments)
            .Include(t => t.Attachments)
            .FirstOrDefaultAsync(t => t.Id == request.Id, cancellationToken);

        if (ticket == null) return null;

        return new TicketDetailDto
        {
            Id = ticket.Id,
            TicketNumber = ticket.TicketNumber,
            Title = ticket.Title,
            Description = ticket.Description,
            Status = ticket.Status,
            Priority = ticket.Priority,
            CreatedAt = ticket.CreatedAt,
            CreatedByFullName = ticket.Creator.FirstName + " " + ticket.Creator.LastName,
            AssignedToFullName = ticket.AssignedTo != null ? ticket.AssignedTo.FirstName + " " + ticket.AssignedTo.LastName : null,
            SLA_TargetDate = ticket.SLA_TargetDate,
            SLA_Status = ticket.SLA_Status,
            Comments = ticket.Comments.Select(c => new TicketCommentDto
            {
                Id = c.Id,
                Content = c.Content,
                UserFullName = c.User.FirstName + " " + c.User.LastName,
                CreatedAt = c.CreatedAt,
                IsInternal = c.IsInternal,
                Attachments = c.Attachments.Select(a => new AttachmentDto
                {
                    Id = a.Id,
                    FileName = a.FileName,
                    ContentType = a.ContentType,
                    FileSize = a.FileSize,
                    FilePath = a.FilePath
                }).ToList()
            }).ToList(),
            Attachments = ticket.Attachments.Where(a => a.CommentId == null).Select(a => new AttachmentDto
            {
                Id = a.Id,
                FileName = a.FileName,
                ContentType = a.ContentType,
                FileSize = a.FileSize,
                FilePath = a.FilePath
            }).ToList()
        };
    }
}

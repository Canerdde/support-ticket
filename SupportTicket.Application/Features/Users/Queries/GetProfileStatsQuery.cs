using MediatR;
using SupportTicket.Application.DTOs;
using SupportTicket.Application.Interfaces;
using SupportTicket.Domain.Entities;
using SupportTicket.Domain.Enums;
using Microsoft.EntityFrameworkCore;

namespace SupportTicket.Application.Features.Users.Queries;

public record GetProfileStatsQuery(Guid UserId, string Role) : IRequest<ProfileStatsDto>;

public record ProfileStatsDto
{
    // Common
    public int TotalTickets { get; set; }
    public int OpenTickets { get; set; }
    public int ClosedTickets { get; set; }
    
    // User Specific
    public double SatisfactionScore { get; set; } // Placeholder
    
    // IT Specific
    public int AssignedTickets { get; set; }
    public int ResolvedTickets { get; set; } // Same as Closed generally but specifically ones they resolved
    public double AvgResolutionTimeHours { get; set; }
}

public class GetProfileStatsQueryHandler : IRequestHandler<GetProfileStatsQuery, ProfileStatsDto>
{
    private readonly IRepository<Ticket> _ticketRepository;

    public GetProfileStatsQueryHandler(IRepository<Ticket> ticketRepository)
    {
        _ticketRepository = ticketRepository;
    }

    public async Task<ProfileStatsDto> Handle(GetProfileStatsQuery request, CancellationToken cancellationToken)
    {
        var stats = new ProfileStatsDto();

        if (request.Role == "Admin" || request.Role == "ITPersonnel")
        {
            // IT / Stats
            var myTickets = _ticketRepository.Query().Where(t => t.AssignedToId == request.UserId);
            var resolved = await myTickets.Where(t => t.Status == TicketStatus.Closed).ToListAsync(cancellationToken);
            
            stats.AssignedTickets = await myTickets.CountAsync(cancellationToken);
            stats.ResolvedTickets = resolved.Count;
            
            // Calc avg resolution time if available
            if (stats.ResolvedTickets > 0)
            {
                var durations = resolved
                    .Where(t => t.ResolutionTime.HasValue)
                    .Select(t => (t.ResolutionTime!.Value - t.CreatedAt).TotalHours)
                    .ToList();

                if (durations.Any())
                    stats.AvgResolutionTimeHours = Math.Round(durations.Average(), 1);
            }
            
            // Also total system stats for Admin? No, keep it personal performance related.
        }
        else
        {
            // Regular User Stats
            var myTickets = _ticketRepository.Query().Where(t => t.CreatorId == request.UserId);
            
            stats.TotalTickets = await myTickets.CountAsync(cancellationToken);
            stats.OpenTickets = await myTickets.Where(t => t.Status != TicketStatus.Closed).CountAsync(cancellationToken);
            stats.ClosedTickets = await myTickets.Where(t => t.Status == TicketStatus.Closed).CountAsync(cancellationToken);
            
            stats.SatisfactionScore = 4.8; // Hardcoded placeholder for now
        }

        return stats;
    }
}

using MediatR;
using Microsoft.EntityFrameworkCore;
using SupportTicket.Application.Interfaces;
using SupportTicket.Domain.Entities;
using SupportTicket.Domain.Enums;

namespace SupportTicket.Application.Features.Dashboard.Queries;

public record DashboardStatsDto(
    int TotalTickets,
    int OpenTickets,
    int InProgressTickets,
    int WaitingTickets,
    int ClosedTickets,
    int CriticalTickets,
    double MTTRValuesHours, // Mean Time to Resolution
    double SLAComplianceRate, // % of tickets meeting SLA
    List<TicketVolumeDto> WeeklyVolume,
    List<DistributionDto> StatusDistribution,
    List<DistributionDto> PriorityDistribution,
    List<RecentActivityDto> RecentActivities
);

public record TicketVolumeDto(string Day, int Count);
public record DistributionDto(string Name, int Value, string Color);
public record RecentActivityDto(string FullName, string Action, string Detail, DateTime Time);
 public record GetDashboardStatsQuery : IRequest<DashboardStatsDto>;

public class GetDashboardStatsQueryHandler : IRequestHandler<GetDashboardStatsQuery, DashboardStatsDto>
{
    private readonly IRepository<Ticket> _ticketRepository;

    public GetDashboardStatsQueryHandler(IRepository<Ticket> ticketRepository)
    {
        _ticketRepository = ticketRepository;
    }

    public async Task<DashboardStatsDto> Handle(GetDashboardStatsQuery request, CancellationToken cancellationToken)
    {
        var allTickets = await _ticketRepository.Query().ToListAsync(cancellationToken);
        var closedTickets = allTickets.Where(t => t.Status == TicketStatus.Closed).ToList();

        // MTTR Calculation (Average hours to resolve)
        double mttr = 0;
        if (closedTickets.Any())
        {
            mttr = closedTickets
                .Where(t => t.ResolutionTime.HasValue)
                .Average(t => (t.ResolutionTime!.Value - t.CreatedAt).TotalHours);
        }

        // SLA Compliance Rate
        double slaCompliance = 0;
        if (closedTickets.Any())
        {
            var compliantCount = closedTickets.Count(t => t.SLA_Status != SLAStatus.Breached);
            slaCompliance = (double)compliantCount / closedTickets.Count * 100;
        }

        var stats = new DashboardStatsDto(
            allTickets.Count,
            allTickets.Count(t => t.Status == TicketStatus.Open),
            allTickets.Count(t => t.Status == TicketStatus.InProgress),
            allTickets.Count(t => t.Status == TicketStatus.Waiting),
            allTickets.Count(t => t.Status == TicketStatus.Closed),
            allTickets.Count(t => t.Priority == TicketPriority.Critical),
            Math.Round(mttr, 1),
            Math.Round(slaCompliance, 1),
            GetWeeklyVolume(allTickets),
            GetStatusDistribution(allTickets),
            GetPriorityDistribution(allTickets),
            await GetRecentActivities(cancellationToken)
        );

        return stats;
    }

    private List<DistributionDto> GetStatusDistribution(List<Ticket> tickets)
    {
        return new List<DistributionDto>
        {
            new("Açık", tickets.Count(t => t.Status == TicketStatus.Open), "#3b82f6"),
            new("İşlemde", tickets.Count(t => t.Status == TicketStatus.InProgress), "#f59e0b"),
            new("Beklemede", tickets.Count(t => t.Status == TicketStatus.Waiting), "#a855f7"),
            new("Kapalı", tickets.Count(t => t.Status == TicketStatus.Closed), "#64748b")
        };
    }

    private List<DistributionDto> GetPriorityDistribution(List<Ticket> tickets)
    {
        return new List<DistributionDto>
        {
            new("Düşük", tickets.Count(t => t.Priority == TicketPriority.Low), "#94a3b8"),
            new("Orta", tickets.Count(t => t.Priority == TicketPriority.Medium), "#60a5fa"),
            new("Yüksek", tickets.Count(t => t.Priority == TicketPriority.High), "#f59e0b"),
            new("Kritik", tickets.Count(t => t.Priority == TicketPriority.Critical), "#ef4444")
        };
    }

    private List<TicketVolumeDto> GetWeeklyVolume(List<Ticket> tickets)
    {
        var dayMappings = new (string Turkish, string EnglishAbbr)[] 
        { 
            ("Pzt", "Mon"), ("Sal", "Tue"), ("Çar", "Wed"), ("Per", "Thu"), ("Cum", "Fri"), ("Cmt", "Sat"), ("Paz", "Sun") 
        };
        var volume = new List<TicketVolumeDto>();
        
        foreach (var mapping in dayMappings)
        {
            volume.Add(new TicketVolumeDto(mapping.Turkish, tickets.Count(t => t.CreatedAt.DayOfWeek.ToString().StartsWith(mapping.EnglishAbbr))));
        }
        return volume;
    }

    private async Task<List<RecentActivityDto>> GetRecentActivities(CancellationToken cancellationToken)
    {
        // For now, return the last 5 tickets as activities
        return await _ticketRepository.Query()
            .Include(t => t.Creator)
            .OrderByDescending(t => t.CreatedAt)
            .Take(5)
            .Select(t => new RecentActivityDto(
                t.Creator != null ? (t.Creator.FirstName + " " + t.Creator.LastName) : "System",
                "Yeni talep oluşturdu",
                t.Title ?? "Untitled",
                t.CreatedAt
            )).ToListAsync(cancellationToken);
    }
}

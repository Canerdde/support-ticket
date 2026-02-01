using MediatR;
using Microsoft.EntityFrameworkCore;
using SupportTicket.Application.Interfaces;
using SupportTicket.Domain.Entities;
using SupportTicket.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace SupportTicket.Application.Features.Reports.Queries;

public record SystemReportDto(
    DateTime ReportDate,
    int TotalTickets,
    int ResolvedTickets,
    double SLAComplianceRate,
    double AverageResolutionTimeHours,
    List<CategoryBreakdownDto> CategoryBreakdown,
    List<StaffPerformanceDto> StaffPerformance,
    List<RecentResolutionDto> RecentResolutions
);

public record CategoryBreakdownDto(string Category, int Count, double SatisfactionRate);
public record StaffPerformanceDto(string Name, int ResolvedCount, double AvgResolutionTime);
public record RecentResolutionDto(string Title, string ResolvedBy, DateTime ResolvedAt, bool MetSLA);

public record GetSystemReportQuery : IRequest<SystemReportDto>;

public class GetSystemReportQueryHandler : IRequestHandler<GetSystemReportQuery, SystemReportDto>
{
    private readonly IRepository<Ticket> _ticketRepository;

    public GetSystemReportQueryHandler(IRepository<Ticket> ticketRepository)
    {
        _ticketRepository = ticketRepository;
    }

    public async Task<SystemReportDto> Handle(GetSystemReportQuery request, CancellationToken cancellationToken)
    {
        var allTickets = await _ticketRepository.Query()
            .Include(t => t.AssignedTo)
            .ToListAsync(cancellationToken);

        var resolvedTickets = allTickets.Where(t => t.Status == TicketStatus.Closed).ToList();
        
        // SLA Compliance
        double slaRate = 0;
        if (resolvedTickets.Any())
        {
            slaRate = (double)resolvedTickets.Count(t => t.SLA_Status != SLAStatus.Breached) / resolvedTickets.Count * 100;
        }

        // Avg Resolution Time
        double avgTime = 0;
        if (resolvedTickets.Any(t => t.ResolutionTime.HasValue))
        {
            avgTime = resolvedTickets.Where(t => t.ResolutionTime.HasValue)
                .Average(t => (t.ResolutionTime!.Value - t.CreatedAt).TotalHours);
        }

        return new SystemReportDto(
            DateTime.Now,
            allTickets.Count,
            resolvedTickets.Count,
            Math.Round(slaRate, 1),
            Math.Round(avgTime, 1),
            new List<CategoryBreakdownDto> { new("Genel", allTickets.Count, 95.0) }, // Placeholder for category logic if added later
            resolvedTickets
                .Where(t => t.AssignedTo != null)
                .GroupBy(t => t.AssignedTo!.FirstName + " " + t.AssignedTo!.LastName)
                .Select(g => new StaffPerformanceDto(
                    g.Key,
                    g.Count(),
                    g.Average(t => (t.ResolutionTime!.Value - t.CreatedAt).TotalHours)
                )).ToList(),
            resolvedTickets
                .OrderByDescending(t => t.ResolutionTime)
                .Take(10)
                .Select(t => new RecentResolutionDto(
                    t.Title,
                    t.AssignedTo?.FirstName + " " + t.AssignedTo?.LastName ?? "System",
                    t.ResolutionTime!.Value,
                    t.SLA_Status != SLAStatus.Breached
                )).ToList()
        );
    }
}

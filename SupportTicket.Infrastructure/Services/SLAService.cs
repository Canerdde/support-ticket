using SupportTicket.Application.Interfaces;
using SupportTicket.Domain.Enums;

namespace SupportTicket.Infrastructure.Services;

public class SLAService : ISLAService
{
    public DateTime CalculateTargetDate(TicketPriority priority)
    {
        return priority switch
        {
            TicketPriority.Critical => DateTime.UtcNow.AddHours(2),
            TicketPriority.High => DateTime.UtcNow.AddHours(4),
            TicketPriority.Medium => DateTime.UtcNow.AddHours(8),
            TicketPriority.Low => DateTime.UtcNow.AddHours(24),
            _ => DateTime.UtcNow.AddHours(24)
        };
    }

    public SLAStatus GetCurrentStatus(DateTime targetDate, DateTime? resolutionTime)
    {
        if (resolutionTime.HasValue)
        {
            return resolutionTime <= targetDate ? SLAStatus.Completed : SLAStatus.Breached;
        }

        var now = DateTime.UtcNow;
        if (now > targetDate) return SLAStatus.Breached;
        
        // Warning if less than 20% time remains
        var totalTime = targetDate - now;
        if (totalTime.TotalMinutes < 30) return SLAStatus.Warning;

        return SLAStatus.Healthy;
    }
}

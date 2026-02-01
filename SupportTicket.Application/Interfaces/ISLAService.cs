using SupportTicket.Domain.Enums;

namespace SupportTicket.Application.Interfaces;

public interface ISLAService
{
    DateTime CalculateTargetDate(TicketPriority priority);
    SLAStatus GetCurrentStatus(DateTime targetDate, DateTime? resolutionTime);
}

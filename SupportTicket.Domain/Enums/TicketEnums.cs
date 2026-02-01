namespace SupportTicket.Domain.Enums;

public enum TicketStatus
{
    Open = 1,
    InProgress = 2,
    Waiting = 3,
    Closed = 4
}

public enum TicketPriority
{
    Low = 1,
    Medium = 2,
    High = 3,
    Critical = 4
}

public enum SLAStatus
{
    Healthy = 1,
    Warning = 2, // Near breach
    Breached = 3,
    Completed = 4
}

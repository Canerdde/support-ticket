using SupportTicket.Domain.Enums;

namespace SupportTicket.Application.DTOs;

public record TicketDto
{
    public Guid Id { get; init; }
    public string TicketNumber { get; init; } = string.Empty;
    public string Title { get; init; } = string.Empty;
    public string Description { get; init; } = string.Empty;
    public TicketStatus Status { get; init; }
    public TicketPriority Priority { get; init; }
    public DateTime CreatedAt { get; init; }
    public string CreatedByFullName { get; init; } = string.Empty;
    public string? AssignedToFullName { get; init; }
    public DateTime? FirstResponseTime { get; init; }
    public DateTime? ResolutionTime { get; init; }
    public DateTime SLA_TargetDate { get; init; }
    public SLAStatus SLA_Status { get; init; }
}

public record TicketDetailDto : TicketDto
{
    public List<TicketCommentDto> Comments { get; init; } = new();
    public List<AttachmentDto> Attachments { get; init; } = new();
}

public record TicketCommentDto
{
    public Guid Id { get; init; }
    public string Content { get; init; } = string.Empty;
    public string UserFullName { get; init; } = string.Empty;
    public DateTime CreatedAt { get; init; }
    public bool IsInternal { get; init; }
    public List<AttachmentDto> Attachments { get; init; } = new();
}

public record AttachmentDto
{
    public Guid Id { get; init; }
    public string FileName { get; init; } = string.Empty;
    public string ContentType { get; init; } = string.Empty;
    public long FileSize { get; init; }
    public string FilePath { get; init; } = string.Empty;
}

public record CreateTicketRequest(string Title, string Description, TicketPriority Priority);
public record UpdateTicketStatusRequest(TicketStatus Status);
public record AddCommentRequest(string Content, bool IsInternal, List<Guid>? AttachmentIds = null);

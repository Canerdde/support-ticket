using SupportTicket.Domain.Common;
using SupportTicket.Domain.Enums;

namespace SupportTicket.Domain.Entities;

public class Ticket : BaseEntity
{
    public string TicketNumber { get; set; } = string.Empty; // e.g., TKT-2024-001
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public TicketStatus Status { get; set; } = TicketStatus.Open;
    public TicketPriority Priority { get; set; } = TicketPriority.Medium;
    public string Sentiment { get; set; } = "Neutral"; // Positive, Neutral, Negative, Angry

    public Guid CreatorId { get; set; }
    public User Creator { get; set; } = null!;

    public Guid? AssignedToId { get; set; }
    public User? AssignedTo { get; set; }

    // SLA properties
    public DateTime? FirstResponseTime { get; set; }
    public DateTime? ResolutionTime { get; set; }
    public DateTime SLA_TargetDate { get; set; }
    public SLAStatus SLA_Status { get; set; } = SLAStatus.Healthy;

    public ICollection<TicketComment> Comments { get; set; } = new List<TicketComment>();
    public ICollection<Attachment> Attachments { get; set; } = new List<Attachment>();
}

public class TicketComment : BaseEntity
{
    public Guid TicketId { get; set; }
    public Ticket Ticket { get; set; } = null!;

    public Guid UserId { get; set; }
    public User User { get; set; } = null!;

    public string Content { get; set; } = string.Empty;
    public bool IsInternal { get; set; } // Only visible to IT Personnel/Admin

    public ICollection<Attachment> Attachments { get; set; } = new List<Attachment>();
}

public class Attachment : BaseEntity
{
    public Guid TicketId { get; set; }
    public Ticket Ticket { get; set; } = null!;

    public Guid? CommentId { get; set; }
    public TicketComment? Comment { get; set; }

    public string FileName { get; set; } = string.Empty;
    public string FilePath { get; set; } = string.Empty;
    public string ContentType { get; set; } = string.Empty;
    public long FileSize { get; set; }
}

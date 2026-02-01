using SupportTicket.Domain.Common;

namespace SupportTicket.Domain.Entities;

public class ChatMessage : BaseEntity
{
    public Guid SenderId { get; set; }
    public User Sender { get; set; } = null!;
    
    public string Content { get; set; } = string.Empty;
    public DateTime SentAt { get; set; } = DateTime.UtcNow;
    
    // For now, simplicity: all staff messages go to one channel.
    // In future, could add ReceiverId or GroupId.
}

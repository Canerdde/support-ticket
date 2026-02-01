using SupportTicket.Domain.Common;

namespace SupportTicket.Domain.Entities;

public class Article : BaseEntity
{
    public string Title { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public string Tags { get; set; } = string.Empty; // Semicolon separated
    public int ViewCount { get; set; }
    
    public Guid AuthorId { get; set; }
    public User Author { get; set; } = null!;
}

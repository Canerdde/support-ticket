namespace SupportTicket.Application.DTOs;

public record ArticleDto
{
    public Guid Id { get; init; }
    public string Title { get; init; } = string.Empty;
    public string Content { get; init; } = string.Empty;
    public string Category { get; init; } = string.Empty;
    public string Tags { get; init; } = string.Empty;
    public int ViewCount { get; init; }
    public string AuthorFullName { get; init; } = string.Empty;
    public DateTime CreatedAt { get; init; }
}

public record CreateArticleRequest(string Title, string Content, string Category, string Tags);

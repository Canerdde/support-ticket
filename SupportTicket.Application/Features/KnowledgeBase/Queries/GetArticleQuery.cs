using MediatR;
using Microsoft.EntityFrameworkCore;
using SupportTicket.Application.DTOs;
using SupportTicket.Application.Interfaces;
using SupportTicket.Domain.Entities;

namespace SupportTicket.Application.Features.KnowledgeBase.Queries;

public record GetArticleQuery(Guid Id) : IRequest<ArticleDto?>;

public class GetArticleQueryHandler : IRequestHandler<GetArticleQuery, ArticleDto?>
{
    private readonly IRepository<Article> _articleRepository;

    public GetArticleQueryHandler(IRepository<Article> articleRepository)
    {
        _articleRepository = articleRepository;
    }

    public async Task<ArticleDto?> Handle(GetArticleQuery request, CancellationToken cancellationToken)
    {
        var article = await _articleRepository.Query()
            .Include(a => a.Author)
            .AsNoTracking()
            .FirstOrDefaultAsync(a => a.Id == request.Id, cancellationToken);

        if (article == null) return null;

        // Increment View Count
        // To do this properly without tracking issues in read-only query, we might need a separate command or direct context usage.
        // For query simplicity, let's skip view count increment here or do it in a separate fire-and-forget command.
        // Or if Repository supports attaching. 
        // Let's keep it simple: Read-only for now.

        return new ArticleDto
        {
            Id = article.Id,
            Title = article.Title,
            Content = article.Content,
            Category = article.Category,
            Tags = article.Tags,
            ViewCount = article.ViewCount,
            AuthorFullName = article.Author != null ? (article.Author.FirstName + " " + article.Author.LastName) : "System",
            CreatedAt = article.CreatedAt
        };
    }
}

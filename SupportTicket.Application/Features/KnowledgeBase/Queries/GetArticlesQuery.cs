using MediatR;
using Microsoft.EntityFrameworkCore;
using SupportTicket.Application.DTOs;
using SupportTicket.Application.Interfaces;
using SupportTicket.Domain.Entities;

namespace SupportTicket.Application.Features.KnowledgeBase.Queries;

public record GetArticlesQuery(string? Category = null) : IRequest<List<ArticleDto>>;

public class GetArticlesQueryHandler : IRequestHandler<GetArticlesQuery, List<ArticleDto>>
{
    private readonly IRepository<Article> _articleRepository;

    public GetArticlesQueryHandler(IRepository<Article> articleRepository)
    {
        _articleRepository = articleRepository;
    }

    public async Task<List<ArticleDto>> Handle(GetArticlesQuery request, CancellationToken cancellationToken)
    {
        var query = _articleRepository.Query()
            .Include(a => a.Author)
            .AsNoTracking();

        if (!string.IsNullOrEmpty(request.Category))
        {
            query = query.Where(a => a.Category == request.Category);
        }

        return await query
            .Select(a => new ArticleDto
            {
                Id = a.Id,
                Title = a.Title,
                Content = a.Content,
                Category = a.Category,
                Tags = a.Tags,
                ViewCount = a.ViewCount,
                AuthorFullName = a.Author != null ? (a.Author.FirstName + " " + a.Author.LastName) : "System",
                CreatedAt = a.CreatedAt
            })
            .ToListAsync(cancellationToken);
    }
}

using MediatR;
using SupportTicket.Application.DTOs;
using SupportTicket.Application.Interfaces;
using SupportTicket.Domain.Entities;

namespace SupportTicket.Application.Features.KnowledgeBase.Commands;

public record CreateArticleCommand(CreateArticleRequest Request, Guid AuthorId) : IRequest<Guid>;

public class CreateArticleCommandHandler : IRequestHandler<CreateArticleCommand, Guid>
{
    private readonly IRepository<Article> _articleRepository;

    public CreateArticleCommandHandler(IRepository<Article> articleRepository)
    {
        _articleRepository = articleRepository;
    }

    public async Task<Guid> Handle(CreateArticleCommand request, CancellationToken cancellationToken)
    {
        var article = new Article
        {
            Title = request.Request.Title,
            Content = request.Request.Content,
            Category = request.Request.Category,
            Tags = request.Request.Tags,
            AuthorId = request.AuthorId,
            ViewCount = 0
        };

        await _articleRepository.AddAsync(article);
        await _articleRepository.SaveChangesAsync();

        return article.Id;
    }
}

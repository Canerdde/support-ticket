using Microsoft.EntityFrameworkCore;
using SupportTicket.Application.Interfaces;
using SupportTicket.Domain.Entities;
using SupportTicket.Infrastructure.Persistence;

namespace SupportTicket.Infrastructure.Services;

public class AIService : IAIService
{
    private readonly ApplicationDbContext _context;

    public AIService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<List<Article>> GetSuggestionsAsync(string text)
    {
        if (string.IsNullOrWhiteSpace(text))
            return new List<Article>();

        // Normalize text
        var searchTerms = text.ToLower().Split(new[] { ' ', ',', '.', '!', '?' }, StringSplitOptions.RemoveEmptyEntries)
                              .Where(t => t.Length > 3) // Ignore short words
                              .Distinct()
                              .Take(5) // Limit to top 5 keywords for performance
                              .ToList();

        if (!searchTerms.Any())
            return new List<Article>();

        // This is a simple implementation. For production, use Full-Text Search (TsVector in Postgres)
        var query = _context.Articles.AsQueryable();
        
        // Fetch all candidates (LIMITATION: Loading into memory for small dataset is fine, but needs optimization for large DBs)
        // Since we can't easily do dynamic weighted scoring in LINQ-to-SQL without raw SQL or FTS
        var candidates = await _context.Articles
            .Where(a => !a.IsDeleted)
            .Select(a => new { a.Id, a.Title, a.Content })
            .ToListAsync();

        var scoredArticles = candidates.Select(a =>
        {
            int score = 0;
            string combined = (a.Title + " " + a.Content).ToLower();

            foreach (var term in searchTerms)
            {
                if (a.Title.ToLower().Contains(term)) score += 3; // Title match has higher weight
                else if (a.Content.ToLower().Contains(term)) score += 1;
            }

            return new { Article = a, Score = score };
        })
        .Where(x => x.Score > 0)
        .OrderByDescending(x => x.Score)
        .Take(3)
        .Select(x => x.Article.Id)
        .ToList();

        return await _context.Articles
            .Where(a => scoredArticles.Contains(a.Id))
            .ToListAsync();
    }

    public async Task<string> AnalyzeSentimentAsync(string text)
    {
        await Task.CompletedTask; // Async placeholder
        if (string.IsNullOrWhiteSpace(text)) return "Neutral";

        text = text.ToLower();
        int score = 0;

        var negativeWords = new[] { "bozuk", "çalışmıyor", "kötü", "hata", "rezalet", "yavaş", "sorun", "acil", "bekliyorum", "şikayet", "beceriksiz" };
        var positiveWords = new[] { "teşekkür", "harika", "iyi", "yardımcı", "başarılı", "süper", "kolay", "hızlı" };
        var angryWords = new[] { "lanet", "allah kahretsin", "geri zekalı", "aptal", "davacı", "yeter artık", "derhal", "paramı verin" };

        foreach (var word in angryWords) if (text.Contains(word)) return "Angry";
        foreach (var word in negativeWords) if (text.Contains(word)) score--;
        foreach (var word in positiveWords) if (text.Contains(word)) score++;

        if (score < -2) return "Negative";
        if (score > 1) return "Positive";
        
        return "Neutral";
    }
}

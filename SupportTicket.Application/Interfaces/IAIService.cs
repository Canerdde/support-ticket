using SupportTicket.Domain.Entities;

namespace SupportTicket.Application.Interfaces;

public interface IAIService
{
    Task<List<Article>> GetSuggestionsAsync(string query);
    Task<string> AnalyzeSentimentAsync(string text);
}

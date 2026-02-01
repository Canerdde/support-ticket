namespace SupportTicket.Application.Interfaces;

public class EmailMessage
{
    public string Subject { get; set; } = string.Empty;
    public string Body { get; set; } = string.Empty;
    public string Sender { get; set; } = string.Empty;
    public DateTime ReceivedAt { get; set; }
}

public interface IEmailService
{
    Task<List<EmailMessage>> FetchUnreadEmailsAsync();
}

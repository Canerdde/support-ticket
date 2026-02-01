using SupportTicket.Application.Interfaces;

namespace SupportTicket.Infrastructure.Services;

public class EmailService : IEmailService
{
    private static readonly Random _random = new Random();
    private static DateTime _lastCheck = DateTime.MinValue;

    public async Task<List<EmailMessage>> FetchUnreadEmailsAsync()
    {
        // Simulate network delay
        await Task.Delay(500);

        // Don't return emails too often (simulate receiving one every few minutes)
        if (DateTime.Now - _lastCheck < TimeSpan.FromSeconds(30))
            return new List<EmailMessage>();

        _lastCheck = DateTime.Now;

        // 30% chance to receive an email
        if (_random.NextDouble() > 0.3)
            return new List<EmailMessage>();

        var subjects = new[]
        {
            "Login Sorunu Yaşıyorum",
            "Fatura Neden Yüksek Geldi?",
            "Mobil Uygulama Açılmıyor",
            "Şifremi Unuttum Yardım Edin",
            "Yeni Lisans Talebi"
        };

        var senders = new[]
        {
            "ahmet@firma.com",
            "mehmet@musteri.com",
            "ayse@test.com",
            "fatma@holding.com"
        };

        var email = new EmailMessage
        {
            Subject = subjects[_random.Next(subjects.Length)],
            Body = $"Merhabalar,\n\n{subjects[_random.Next(subjects.Length)]} konusunda desteğinizi rica ederim.\n\nİyi çalışmalar.",
            Sender = senders[_random.Next(senders.Length)],
            ReceivedAt = DateTime.Now
        };

        return new List<EmailMessage> { email };
    }
}

using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using SupportTicket.Application.Interfaces;
using SupportTicket.Domain.Entities;
using SupportTicket.Domain.Enums;
using SupportTicket.Infrastructure.Persistence;

namespace SupportTicket.Infrastructure.BackgroundJobs;

public class EmailToTicketWorker : BackgroundService
{
    private readonly IServiceProvider _serviceProvider;
    private readonly ILogger<EmailToTicketWorker> _logger;

    public EmailToTicketWorker(IServiceProvider serviceProvider, ILogger<EmailToTicketWorker> logger)
    {
        _serviceProvider = serviceProvider;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                using (var scope = _serviceProvider.CreateScope())
                {
                    var emailService = scope.ServiceProvider.GetRequiredService<IEmailService>();
                    var context = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();

                    var emails = await emailService.FetchUnreadEmailsAsync();

                    if (emails.Any())
                    {
                        var botUser = context.Users.FirstOrDefault(u => u.Email == "system@support.com");
                        if (botUser != null)
                        {
                            foreach (var email in emails)
                            {
                                var ticket = new Ticket
                                {
                                    Title = email.Subject,
                                    Description = $"{email.Body}\n\n[Email Source: {email.Sender}]",
                                    Priority = TicketPriority.Medium,
                                    Status = TicketStatus.Open,
                                    CreatedBy = botUser.Id.ToString(), // Fix: Convert Guid to String
                                    CreatedAt = DateTime.UtcNow,
                                    TicketNumber = "EML-" + new Random().Next(1000, 9999)
                                };

                                context.Tickets.Add(ticket);
                                _logger.LogInformation($"Created ticket from email: {email.Subject}");
                            }
                            await context.SaveChangesAsync(stoppingToken);
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error processing emails to tickets.");
            }

            // check every 2 minutes
            await Task.Delay(TimeSpan.FromMinutes(2), stoppingToken);
        }
    }
}

using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using SupportTicket.Application.Interfaces;
using SupportTicket.Domain.Entities;
using SupportTicket.Domain.Enums;

namespace SupportTicket.Infrastructure.BackgroundJobs;

public class SLAWorker : BackgroundService
{
    private readonly IServiceProvider _serviceProvider;
    private readonly ILogger<SLAWorker> _logger;

    public SLAWorker(IServiceProvider serviceProvider, ILogger<SLAWorker> logger)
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
                    var ticketRepository = scope.ServiceProvider.GetRequiredService<IRepository<Ticket>>();
                    var slaService = scope.ServiceProvider.GetRequiredService<ISLAService>();
                    var notificationService = scope.ServiceProvider.GetRequiredService<INotificationService>();

                    var activeTickets = await ticketRepository.FindAsync(t => 
                        t.Status != TicketStatus.Closed && 
                        t.SLA_Status != SLAStatus.Breached);

                    foreach (var ticket in activeTickets)
                    {
                        var newStatus = slaService.GetCurrentStatus(ticket.SLA_TargetDate, ticket.ResolutionTime);
                        if (newStatus != ticket.SLA_Status)
                        {
                            ticket.SLA_Status = newStatus;
                            ticketRepository.Update(ticket);

                            if (newStatus == SLAStatus.Breached)
                            {
                                await notificationService.SendToRoleAsync("ITPersonnel", $"KRİTİK: {ticket.TicketNumber} numaralı talebin SLA süresi doldu!");
                                await notificationService.SendToRoleAsync("Admin", $"KRİTİK: {ticket.TicketNumber} numaralı talebin SLA süresi doldu!");
                            }
                            else if (newStatus == SLAStatus.Warning)
                            {
                                await notificationService.SendToRoleAsync("ITPersonnel", $"UYARI: {ticket.TicketNumber} numaralı talebin süresi dolmak üzere (son 30 dk).");
                            }
                        }
                    }

                    await ticketRepository.SaveChangesAsync();
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error occurred while processing SLA checks.");
            }

            await Task.Delay(TimeSpan.FromMinutes(5), stoppingToken);
        }
    }
}

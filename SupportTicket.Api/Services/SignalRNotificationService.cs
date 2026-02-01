using Microsoft.AspNetCore.SignalR;
using SupportTicket.Api.Hubs;
using SupportTicket.Application.Interfaces;

namespace SupportTicket.Api.Services;

public class SignalRNotificationService : INotificationService
{
    private readonly IHubContext<NotificationHub> _hubContext;

    public SignalRNotificationService(IHubContext<NotificationHub> hubContext)
    {
        _hubContext = hubContext;
    }

    public async Task SendToUserAsync(string userId, string message)
    {
        await _hubContext.Clients.User(userId).SendAsync("ReceiveNotification", message);
    }

    public async Task SendToAllAsync(string message)
    {
        await _hubContext.Clients.All.SendAsync("ReceiveNotification", message);
    }

    public async Task SendToRoleAsync(string roleName, string message)
    {
        // Note: SignalR Groups can be used for roles if users are added to groups on connection
        await _hubContext.Clients.Group(roleName).SendAsync("ReceiveNotification", message);
    }
}

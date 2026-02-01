namespace SupportTicket.Application.Interfaces;

public interface INotificationService
{
    Task SendToUserAsync(string userId, string message);
    Task SendToAllAsync(string message);
    Task SendToRoleAsync(string roleName, string message);
}

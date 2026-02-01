using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using SupportTicket.Application.Interfaces;
using SupportTicket.Domain.Entities;
using System.Security.Claims;

namespace SupportTicket.Api.Hubs;

[Authorize(Roles = "Admin,ITPersonnel,Employee")]
public class ChatHub : Hub
{
    // Static dictionary to track connected users. In a real scenario, use Redis.
    private static readonly System.Collections.Concurrent.ConcurrentDictionary<string, ConnectedUserInfo> _connectedUsers = new();

    public record ConnectedUserInfo(Guid UserId, string FullName, string Role);

    private readonly IRepository<ChatMessage> _chatRepository;
    private readonly IRepository<User> _userRepository;

    public ChatHub(IRepository<ChatMessage> chatRepository, IRepository<User> userRepository)
    {
        _chatRepository = chatRepository;
        _userRepository = userRepository;
    }

    public async Task SendMessage(string content)
    {
        var userIdStr = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userIdStr) || !Guid.TryParse(userIdStr, out var userId)) return;

        if (!_connectedUsers.Values.Any(u => u.UserId == userId))
        {
             // Fallback if not tracked (e.g. server restart)
             var dbUser = await _userRepository.GetByIdAsync(userId);
             if(dbUser != null) 
             {
                 var role = Context.User?.FindFirst(ClaimTypes.Role)?.Value ?? "Employee";
                 _connectedUsers.TryAdd(Context.ConnectionId, new ConnectedUserInfo(userId, dbUser.FullName, role));
             }
        }

        var senderInfo = _connectedUsers.Values.FirstOrDefault(u => u.UserId == userId);
        if (senderInfo == null) return; // Should not happen with fallback

        var message = new ChatMessage
        {
            SenderId = userId,
            Content = content,
            SentAt = DateTime.UtcNow
        };

        await _chatRepository.AddAsync(message);
        await _chatRepository.SaveChangesAsync();

        await Clients.All.SendAsync("ReceiveMessage", new
        {
            Id = message.Id,
            SenderFullName = senderInfo.FullName,
            SenderId = senderInfo.UserId,
            Content = message.Content,
            SentAt = message.SentAt,
            SenderRole = senderInfo.Role
        });
    }

    public override async Task OnConnectedAsync()
    {
        var userIdStr = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        var role = Context.User?.FindFirst(ClaimTypes.Role)?.Value ?? "Employee";
        
        if (!string.IsNullOrEmpty(userIdStr) && Guid.TryParse(userIdStr, out var userId))
        {
             var user = await _userRepository.GetByIdAsync(userId);
             if (user != null)
             {
                 var userInfo = new ConnectedUserInfo(userId, user.FullName, role);
                 _connectedUsers.TryAdd(Context.ConnectionId, userInfo);
                 
                 // If IT Personnel or Admin, broadcast presence
                 if (role == "ITPersonnel" || role == "Admin")
                 {
                     await Clients.All.SendAsync("ITUserConnected", new { UserId = userId, FullName = user.FullName });
                 }
             }
        }
        await base.OnConnectedAsync();
    }

    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        if (_connectedUsers.TryRemove(Context.ConnectionId, out var userInfo))
        {
            // If it was the last connection for this user (user might have multiple tabs), broadcast offline
            if (!_connectedUsers.Values.Any(u => u.UserId == userInfo.UserId))
            {
                 if (userInfo.Role == "ITPersonnel" || userInfo.Role == "Admin")
                 {
                     await Clients.All.SendAsync("ITUserDisconnected", new { UserId = userInfo.UserId });
                 }
            }
        }
        await base.OnDisconnectedAsync(exception);
    }

    // Call this to get initial list
    public Task<List<object>> GetOnlineITPersonnel()
    {
        var result = _connectedUsers.Values
            .Where(u => u.Role == "ITPersonnel" || u.Role == "Admin")
            .DistinctBy(u => u.UserId)
            .Select(u => new { u.UserId, u.FullName } as object)
            .ToList();

        return Task.FromResult(result);
    }
}

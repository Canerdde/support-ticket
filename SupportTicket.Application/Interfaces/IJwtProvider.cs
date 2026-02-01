using SupportTicket.Domain.Entities;
using SupportTicket.Application.DTOs;

namespace SupportTicket.Application.Interfaces;

public interface IJwtProvider
{
    AuthResponse GenerateToken(User user);
    string GenerateRefreshToken();
    System.Security.Claims.ClaimsPrincipal GetPrincipalFromExpiredToken(string token);
}

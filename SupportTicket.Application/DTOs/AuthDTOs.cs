namespace SupportTicket.Application.DTOs;

public record LoginRequest(string Email, string Password);
public record RegisterRequest(string FirstName, string LastName, string Email, string Password);
public record AuthResponse(string Token, string RefreshToken, DateTime ExpiryTime, string Role, string FullName);
public record TokenRequest(string Token, string RefreshToken);

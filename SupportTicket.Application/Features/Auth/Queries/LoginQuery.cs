using MediatR;
using SupportTicket.Application.DTOs;
using SupportTicket.Application.Interfaces;
using SupportTicket.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace SupportTicket.Application.Features.Auth.Queries;

public record LoginQuery(LoginRequest Request) : IRequest<AuthResponse>;

public class LoginQueryHandler : IRequestHandler<LoginQuery, AuthResponse>
{
    private readonly IRepository<User> _userRepository;
    private readonly IJwtProvider _jwtProvider;

    public LoginQueryHandler(IRepository<User> userRepository, IJwtProvider jwtProvider)
    {
        _userRepository = userRepository;
        _jwtProvider = jwtProvider;
    }

    public async Task<AuthResponse> Handle(LoginQuery request, CancellationToken cancellationToken)
    {
        var user = await _userRepository.Query()
            .Include(u => u.Role)
            .FirstOrDefaultAsync(u => u.Email == request.Request.Email, cancellationToken);

        if (user == null || !BCrypt.Net.BCrypt.Verify(request.Request.Password, user.PasswordHash))
        {
            throw new Exception("Invalid credentials");
        }

        var response = _jwtProvider.GenerateToken(user);
        user.RefreshToken = response.RefreshToken;
        user.RefreshTokenExpiryTime = DateTime.UtcNow.AddDays(7);
        
        await _userRepository.SaveChangesAsync();

        return response;
    }
}

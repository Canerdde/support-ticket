using MediatR;
using SupportTicket.Application.DTOs;
using SupportTicket.Application.Interfaces;
using SupportTicket.Domain.Entities;
using BCrypt.Net;

namespace SupportTicket.Application.Features.Auth.Commands;

public record RegisterCommand(RegisterRequest Request) : IRequest<AuthResponse>;

public class RegisterCommandHandler : IRequestHandler<RegisterCommand, AuthResponse>
{
    private readonly IRepository<User> _userRepository;
    private readonly IRepository<Role> _roleRepository;
    private readonly IJwtProvider _jwtProvider;

    public RegisterCommandHandler(IRepository<User> userRepository, IRepository<Role> roleRepository, IJwtProvider jwtProvider)
    {
        _userRepository = userRepository;
        _roleRepository = roleRepository;
        _jwtProvider = jwtProvider;
    }

    public async Task<AuthResponse> Handle(RegisterCommand request, CancellationToken cancellationToken)
    {
        var existingUser = (await _userRepository.FindAsync(u => u.Email == request.Request.Email)).FirstOrDefault();
        if (existingUser != null) throw new Exception("User already exists");

        var role = (await _roleRepository.FindAsync(r => r.Name == "Employee")).FirstOrDefault();
        if (role == null)
        {
            role = new Role { Name = "Employee" };
            await _roleRepository.AddAsync(role);
            await _roleRepository.SaveChangesAsync();
        }

        var user = new User
        {
            FirstName = request.Request.FirstName,
            LastName = request.Request.LastName,
            Email = request.Request.Email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Request.Password),
            RoleId = role.Id
        };

        await _userRepository.AddAsync(user);
        await _userRepository.SaveChangesAsync();

        var response = _jwtProvider.GenerateToken(user);
        user.RefreshToken = response.RefreshToken;
        user.RefreshTokenExpiryTime = DateTime.UtcNow.AddDays(7);
        
        await _userRepository.SaveChangesAsync();

        return response;
    }
}

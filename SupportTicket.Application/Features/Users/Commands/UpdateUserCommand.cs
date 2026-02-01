using MediatR;
using SupportTicket.Application.DTOs;
using SupportTicket.Application.Interfaces;
using SupportTicket.Domain.Entities;

namespace SupportTicket.Application.Features.Users.Commands;

public record UpdateUserCommand(Guid Id, UpdateUserRequest Request) : IRequest<bool>;
public record UpdateProfileCommand(Guid UserId, UpdateProfileRequest Request) : IRequest<bool>;

public class UserCommandsHandler : 
    IRequestHandler<UpdateUserCommand, bool>,
    IRequestHandler<UpdateProfileCommand, bool>
{
    private readonly IRepository<User> _userRepository;

    public UserCommandsHandler(IRepository<User> userRepository)
    {
        _userRepository = userRepository;
    }

    public async Task<bool> Handle(UpdateUserCommand request, CancellationToken cancellationToken)
    {
        var user = await _userRepository.GetByIdAsync(request.Id);
        if (user == null) return false;

        user.FirstName = request.Request.FirstName;
        user.LastName = request.Request.LastName;
        user.RoleId = request.Request.RoleId;

        _userRepository.Update(user);
        await _userRepository.SaveChangesAsync();
        return true;
    }

    public async Task<bool> Handle(UpdateProfileCommand request, CancellationToken cancellationToken)
    {
        var user = await _userRepository.GetByIdAsync(request.UserId);
        if (user == null) return false;

        user.FirstName = request.Request.FirstName;
        user.LastName = request.Request.LastName;

        if (!string.IsNullOrEmpty(request.Request.NewPassword))
        {
            if (string.IsNullOrEmpty(request.Request.CurrentPassword) || 
                !BCrypt.Net.BCrypt.Verify(request.Request.CurrentPassword, user.PasswordHash))
            {
                throw new Exception("Mevcut şifre hatalı.");
            }
            user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Request.NewPassword);
        }

        _userRepository.Update(user);
        await _userRepository.SaveChangesAsync();
        return true;
    }
}

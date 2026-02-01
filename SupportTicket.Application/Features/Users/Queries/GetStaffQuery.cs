using MediatR;
using Microsoft.EntityFrameworkCore;
using SupportTicket.Application.DTOs;
using SupportTicket.Application.Interfaces;
using SupportTicket.Domain.Entities;

namespace SupportTicket.Application.Features.Users.Queries;

public record GetStaffQuery : IRequest<List<UserDto>>;

public class GetStaffQueryHandler : IRequestHandler<GetStaffQuery, List<UserDto>>
{
    private readonly IRepository<User> _userRepository;

    public GetStaffQueryHandler(IRepository<User> userRepository)
    {
        _userRepository = userRepository;
    }

    public async Task<List<UserDto>> Handle(GetStaffQuery request, CancellationToken cancellationToken)
    {
        return await _userRepository.Query()
            .Include(u => u.Role)
            .Where(u => u.Role.Name == "Admin" || u.Role.Name == "ITPersonnel")
            .Select(u => new UserDto
            {
                Id = u.Id,
                FirstName = u.FirstName,
                LastName = u.LastName,
                Email = u.Email,
                Role = u.Role.Name,
                RoleId = u.RoleId,
                CreatedAt = u.CreatedAt
            }).ToListAsync(cancellationToken);
    }
}

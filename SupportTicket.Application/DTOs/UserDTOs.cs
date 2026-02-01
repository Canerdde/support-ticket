namespace SupportTicket.Application.DTOs;

public record UserDto
{
    public Guid Id { get; init; }
    public string FirstName { get; init; } = null!;
    public string LastName { get; init; } = null!;
    public string Email { get; init; } = null!;
    public string Role { get; init; } = null!;
    public Guid RoleId { get; init; }
    public string? ProfilePicturePath { get; init; }
    public DateTime CreatedAt { get; init; }
}

public record UpdateUserRequest(string FirstName, string LastName, Guid RoleId);
public record UpdateProfileRequest(string FirstName, string LastName, string? CurrentPassword, string? NewPassword);
public record RoleDto(Guid Id, string Name);

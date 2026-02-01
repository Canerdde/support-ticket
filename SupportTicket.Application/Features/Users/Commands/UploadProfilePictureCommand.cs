using MediatR;
using System.IO;
using SupportTicket.Application.Interfaces;
using SupportTicket.Domain.Entities;

namespace SupportTicket.Application.Features.Users.Commands;

public record UploadProfilePictureCommand(Guid UserId, Stream FileStream, string FileName, string WebRootPath) : IRequest<string>;

public class UploadProfilePictureCommandHandler : IRequestHandler<UploadProfilePictureCommand, string>
{
    private readonly IRepository<User> _userRepository;

    public UploadProfilePictureCommandHandler(IRepository<User> userRepository)
    {
        _userRepository = userRepository;
    }

    public async Task<string> Handle(UploadProfilePictureCommand request, CancellationToken cancellationToken)
    {
        var user = await _userRepository.GetByIdAsync(request.UserId);
        if (user == null) throw new Exception("User not found");

        var uploadsFolder = Path.Combine(request.WebRootPath, "uploads", "profiles");
        if (!Directory.Exists(uploadsFolder)) Directory.CreateDirectory(uploadsFolder);

        var ext = Path.GetExtension(request.FileName);
        var fileName = $"{user.Id}_{DateTime.Now.Ticks}{ext}";
        var filePath = Path.Combine(uploadsFolder, fileName);

        using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await request.FileStream.CopyToAsync(stream, cancellationToken);
        }

        var relativePath = $"/uploads/profiles/{fileName}";
        user.ProfilePicturePath = relativePath;
        
        // _userRepository.Update(user); // If needed, usually EF tracks changes
        await _userRepository.SaveChangesAsync();

        return relativePath;
    }
}

using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using SupportTicket.Application.DTOs;
using SupportTicket.Application.Interfaces;
using SupportTicket.Domain.Entities;
using System;
using System.IO;
using System.Threading.Tasks;

namespace SupportTicket.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class AttachmentsController : ControllerBase
{
    private readonly IRepository<Attachment> _attachmentRepository;
    private readonly IWebHostEnvironment _environment;

    public AttachmentsController(IRepository<Attachment> attachmentRepository, IWebHostEnvironment environment)
    {
        _attachmentRepository = attachmentRepository;
        _environment = environment;
    }

    [HttpPost("upload")]
    public async Task<ActionResult<AttachmentDto>> Upload(IFormFile file, [FromQuery] Guid ticketId)
    {
        if (file == null || file.Length == 0)
            return BadRequest("Dosya seçilmedi.");

        var uploadsPath = Path.Combine(_environment.ContentRootPath, "wwwroot", "uploads");
        if (!Directory.Exists(uploadsPath))
            Directory.CreateDirectory(uploadsPath);

        var fileExtension = Path.GetExtension(file.FileName);
        var uniqueFileName = $"{Guid.NewGuid()}{fileExtension}";
        var filePath = Path.Combine(uploadsPath, uniqueFileName);

        using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await file.CopyToAsync(stream);
        }

        var attachment = new Attachment
        {
            TicketId = ticketId,
            FileName = file.FileName,
            FilePath = $"/uploads/{uniqueFileName}",
            ContentType = file.ContentType,
            FileSize = file.Length
        };

        await _attachmentRepository.AddAsync(attachment);
        await _attachmentRepository.SaveChangesAsync();

        return Ok(new AttachmentDto
        {
            Id = attachment.Id,
            FileName = attachment.FileName,
            ContentType = attachment.ContentType,
            FileSize = attachment.FileSize,
            FilePath = attachment.FilePath
        });
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var attachment = await _attachmentRepository.GetByIdAsync(id);
        if (attachment == null) return NotFound();

        // Physical delete
        var physicalPath = Path.Combine(_environment.ContentRootPath, "wwwroot", attachment.FilePath.TrimStart('/'));
        if (System.IO.File.Exists(physicalPath))
        {
            System.IO.File.Delete(physicalPath);
        }

        _attachmentRepository.Delete(attachment);
        await _attachmentRepository.SaveChangesAsync();

        return Ok();
    }
}

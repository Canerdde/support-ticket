using MediatR;
using Microsoft.EntityFrameworkCore;
using SupportTicket.Application.DTOs;
using SupportTicket.Application.Interfaces;
using SupportTicket.Domain.Entities;
using SupportTicket.Domain.Enums;

namespace SupportTicket.Application.Features.Tickets.Commands;

public record UpdateTicketStatusCommand(Guid TicketId, TicketStatus Status) : IRequest<bool>;
public record AssignTicketCommand(Guid TicketId, Guid UserId) : IRequest<bool>;
public record AddCommentCommand(Guid TicketId, Guid UserId, AddCommentRequest Request) : IRequest<Guid>;
public record DeleteTicketCommand(Guid TicketId) : IRequest<bool>;

public class TicketOtherCommandsHandler : 
    IRequestHandler<UpdateTicketStatusCommand, bool>,
    IRequestHandler<AssignTicketCommand, bool>,
    IRequestHandler<AddCommentCommand, Guid>,
    IRequestHandler<DeleteTicketCommand, bool>
{
    private readonly IRepository<Ticket> _ticketRepository;
    private readonly IRepository<TicketComment> _commentRepository;
    private readonly IRepository<Attachment> _attachmentRepository;
    private readonly INotificationService _notificationService;
    private readonly ISLAService _slaService;

    public TicketOtherCommandsHandler(
        IRepository<Ticket> ticketRepository, 
        IRepository<TicketComment> commentRepository,
        IRepository<Attachment> attachmentRepository,
        INotificationService notificationService,
        ISLAService slaService)
    {
        _ticketRepository = ticketRepository;
        _commentRepository = commentRepository;
        _attachmentRepository = attachmentRepository;
        _notificationService = notificationService;
        _slaService = slaService;
    }

    public async Task<bool> Handle(UpdateTicketStatusCommand request, CancellationToken cancellationToken)
    {
        var ticket = await _ticketRepository.GetByIdAsync(request.TicketId);
        if (ticket == null) return false;

        ticket.Status = request.Status;
        if (request.Status == TicketStatus.Closed)
        {
            ticket.ResolutionTime = DateTime.UtcNow;
            ticket.SLA_Status = _slaService.GetCurrentStatus(ticket.SLA_TargetDate, ticket.ResolutionTime);
        }

        _ticketRepository.Update(ticket);
        await _ticketRepository.SaveChangesAsync();

        await _notificationService.SendToUserAsync(ticket.CreatorId.ToString(), $"Talep durumunuz güncellendi: {ticket.TicketNumber} -> {ticket.Status}");
        return true;
    }

    public async Task<bool> Handle(AssignTicketCommand request, CancellationToken cancellationToken)
    {
        var ticket = await _ticketRepository.GetByIdAsync(request.TicketId);
        if (ticket == null) return false;

        ticket.AssignedToId = request.UserId;
        if (ticket.Status == TicketStatus.Open)
        {
            ticket.Status = TicketStatus.InProgress;
        }

        _ticketRepository.Update(ticket);
        await _ticketRepository.SaveChangesAsync();

        if (ticket.AssignedToId.HasValue)
        {
            await _notificationService.SendToUserAsync(ticket.AssignedToId.Value.ToString(), $"Size yeni bir talep atandı: {ticket.TicketNumber}");
        }
        return true;
    }

    public async Task<Guid> Handle(AddCommentCommand request, CancellationToken cancellationToken)
    {
        var comment = new TicketComment
        {
            TicketId = request.TicketId,
            UserId = request.UserId,
            Content = request.Request.Content,
            IsInternal = request.Request.IsInternal
        };

        var ticket = await _ticketRepository.GetByIdAsync(request.TicketId);
        if (ticket != null && ticket.FirstResponseTime == null && !request.Request.IsInternal)
        {
            ticket.FirstResponseTime = DateTime.UtcNow;
            _ticketRepository.Update(ticket);
        }

        await _commentRepository.AddAsync(comment);
        await _commentRepository.SaveChangesAsync();

        // Link attachments
        if (request.Request.AttachmentIds != null && request.Request.AttachmentIds.Any())
        {
            var attachments = await _attachmentRepository.Query()
                .Where(a => request.Request.AttachmentIds.Contains(a.Id))
                .ToListAsync(cancellationToken);

            foreach (var attachment in attachments)
            {
                attachment.CommentId = comment.Id;
                _attachmentRepository.Update(attachment);
            }
            await _attachmentRepository.SaveChangesAsync();
        }

        // Notify creator if IT replied, or notify assigned person if creator replied
        if (ticket != null)
        {
            if (request.UserId == ticket.CreatorId && ticket.AssignedToId.HasValue)
            {
                await _notificationService.SendToUserAsync(ticket.AssignedToId.Value.ToString(), $"Talebe yeni yorum eklendi: {ticket.TicketNumber}");
            }
            else if (request.UserId != ticket.CreatorId)
            {
                await _notificationService.SendToUserAsync(ticket.CreatorId.ToString(), $"Talebinize yeni yanıt geldi: {ticket.TicketNumber}");
            }
        }

        return comment.Id;
    }

    public async Task<bool> Handle(DeleteTicketCommand request, CancellationToken cancellationToken)
    {
        var ticket = await _ticketRepository.GetByIdAsync(request.TicketId);
        if (ticket == null) return false;

        ticket.IsDeleted = true;
        _ticketRepository.Update(ticket);
        await _ticketRepository.SaveChangesAsync();

        return true;
    }
}

using MediatR;
using SupportTicket.Application.DTOs;
using SupportTicket.Application.Interfaces;
using SupportTicket.Domain.Entities;
using SupportTicket.Domain.Enums;

using Microsoft.EntityFrameworkCore;

namespace SupportTicket.Application.Features.Tickets.Commands;

public record CreateTicketCommand(string Title, string Description, TicketPriority Priority, Guid UserId) : IRequest<Guid>;

public class CreateTicketCommandHandler : IRequestHandler<CreateTicketCommand, Guid>
{
    private readonly IRepository<Ticket> _ticketRepository;
    private readonly INotificationService _notificationService;
    private readonly ISLAService _slaService;
    private readonly IAIService _aiService;
    private readonly IRepository<User> _userRepository;
    private readonly IRepository<Role> _roleRepository;

    public CreateTicketCommandHandler(
        IRepository<Ticket> ticketRepository, 
        INotificationService notificationService,
        ISLAService slaService,
        IAIService aiService,
        IRepository<User> userRepository,
        IRepository<Role> roleRepository)
    {
        _ticketRepository = ticketRepository;
        _notificationService = notificationService;
        _slaService = slaService;
        _aiService = aiService;
        _userRepository = userRepository;
        _roleRepository = roleRepository;
    }

    public async Task<Guid> Handle(CreateTicketCommand request, CancellationToken cancellationToken)
    {
        try
        {
            var sentiment = await _aiService.AnalyzeSentimentAsync(request.Title + " " + request.Description);

            // Auto-assign to first IT Personnel
            var itRole = await _roleRepository.Query().FirstOrDefaultAsync(r => r.Name == "ITPersonnel", cancellationToken);
            var assigneeId = (Guid?)null;
            
            if (itRole != null)
            {
                var itUser = await _userRepository.Query().FirstOrDefaultAsync(u => u.RoleId == itRole.Id, cancellationToken);
                assigneeId = itUser?.Id;
            }

            var ticket = new Ticket
            {
                Title = request.Title,
                Description = request.Description,
                Priority = request.Priority,
                Status = TicketStatus.Open,
                CreatorId = request.UserId,
                AssignedToId = assigneeId,
                TicketNumber = $"TKT-{DateTime.UtcNow:yyyyMMdd}-{Guid.NewGuid().ToString()[..4].ToUpper()}",
                SLA_TargetDate = _slaService.CalculateTargetDate(request.Priority),
                Sentiment = sentiment
            };

            await _ticketRepository.AddAsync(ticket);
            await _ticketRepository.SaveChangesAsync();

            var assignMsg = assigneeId.HasValue ? " (Atanan: Otomatik)" : "";
            await _notificationService.SendToRoleAsync("ITPersonnel", $"Yeni talep oluşturuldu: {ticket.TicketNumber} - {ticket.Title} ({sentiment}){assignMsg}");
            await _notificationService.SendToRoleAsync("Admin", $"Yeni talep oluşturuldu: {ticket.TicketNumber} - {ticket.Title}");

            return ticket.Id;
        }
        catch (Exception ex)
        {
            Console.WriteLine($"[ERROR] Ticket Creation Failed: {ex.Message}");
            Console.WriteLine(ex.StackTrace);
            throw;
        }
    }
}

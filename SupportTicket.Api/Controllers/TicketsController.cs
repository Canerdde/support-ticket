using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SupportTicket.Application.DTOs;
using SupportTicket.Application.Features.Tickets.Commands;
using SupportTicket.Application.Features.Tickets.Queries;
using System.Security.Claims;

namespace SupportTicket.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class TicketsController : ControllerBase
{
    private readonly IMediator _mediator;

    public TicketsController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? status, [FromQuery] Guid? assignedTo)
    {
        var userId = Guid.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value!);
        var role = User.FindFirst(ClaimTypes.Role)?.Value;

        var result = await _mediator.Send(new GetTicketsQuery(status, userId, role, assignedTo));
        return Ok(result);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var result = await _mediator.Send(new GetTicketByIdQuery(id));
        return result != null ? Ok(result) : NotFound();
    }

    [HttpPost]
    public async Task<IActionResult> Create(CreateTicketRequest request)
    {
        var userId = Guid.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value!);
        var result = await _mediator.Send(new CreateTicketCommand(request.Title, request.Description, request.Priority, userId));
        return Ok(result);
    }

    [HttpPut("{id}/status")]
    public async Task<IActionResult> UpdateStatus(Guid id, UpdateTicketStatusRequest request)
    {
        var result = await _mediator.Send(new UpdateTicketStatusCommand(id, request.Status));
        return result ? Ok() : NotFound();
    }

    [HttpPost("{id}/assign")]
    [Authorize(Roles = "Admin,ITPersonnel")]
    public async Task<IActionResult> Assign(Guid id, [FromBody] AssignTicketRequest request)
    {
        var result = await _mediator.Send(new AssignTicketCommand(id, request.UserId));
        return result ? Ok() : NotFound();
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var result = await _mediator.Send(new DeleteTicketCommand(id));
        return result ? Ok() : NotFound();
    }

    [HttpPost("{id}/comments")]
    public async Task<IActionResult> AddComment(Guid id, AddCommentRequest request)
    {
        var userId = Guid.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value!);
        var result = await _mediator.Send(new AddCommentCommand(id, userId, request));
        return Ok(result);
    }

    [HttpGet("export")]
    public async Task<IActionResult> Export([FromQuery] string? status, [FromQuery] Guid? assignedTo)
    {
        var userId = Guid.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value!);
        var role = User.FindFirst(ClaimTypes.Role)?.Value;

        // Fetch filtered tickets
        var tickets = await _mediator.Send(new GetTicketsQuery(status, userId, role, assignedTo));

        using (var workbook = new ClosedXML.Excel.XLWorkbook())
        {
            var worksheet = workbook.Worksheets.Add("Çözülen Talepler");

            // Headers
            var headers = new[] { "Talep No", "Başlık", "Durum", "Öncelik", "Oluşturan", "Atanan", "Tarih" };
            for (int i = 0; i < headers.Length; i++)
            {
                var cell = worksheet.Cell(1, i + 1);
                cell.Value = headers[i];
                cell.Style.Font.Bold = true;
                cell.Style.Fill.BackgroundColor = ClosedXML.Excel.XLColor.DarkBlue;
                cell.Style.Font.FontColor = ClosedXML.Excel.XLColor.White;
                cell.Style.Alignment.Horizontal = ClosedXML.Excel.XLAlignmentHorizontalValues.Center;
            }

            // Data
            int row = 2;
            foreach (var t in tickets)
            {
                worksheet.Cell(row, 1).Value = t.TicketNumber;
                worksheet.Cell(row, 2).Value = t.Title;
                
                // Status Styling
                var statusCell = worksheet.Cell(row, 3);
                statusCell.Value = t.Status.ToString();
                if (t.Status == Domain.Enums.TicketStatus.Closed) 
                {
                    statusCell.Style.Font.FontColor = ClosedXML.Excel.XLColor.Green;
                    statusCell.Style.Font.Bold = true;
                }
                else if (t.Priority == Domain.Enums.TicketPriority.High || t.Priority == Domain.Enums.TicketPriority.Critical)
                {
                     statusCell.Style.Font.FontColor = ClosedXML.Excel.XLColor.Red;
                }

                worksheet.Cell(row, 4).Value = t.Priority.ToString();
                worksheet.Cell(row, 5).Value = t.CreatedByFullName;
                worksheet.Cell(row, 6).Value = t.AssignedToFullName ?? "-";
                worksheet.Cell(row, 7).Value = t.CreatedAt.ToString("dd.MM.yyyy HH:mm");

                // Stripe Effect
                if (row % 2 == 0)
                {
                    worksheet.Range(row, 1, row, 7).Style.Fill.BackgroundColor = ClosedXML.Excel.XLColor.AliceBlue;
                }
                
                row++;
            }

            worksheet.Columns().AdjustToContents();

            using (var stream = new MemoryStream())
            {
                workbook.SaveAs(stream);
                var content = stream.ToArray();
                return File(content, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", $"CozulenTalepler_{DateTime.Now:yyyyMMdd}.xlsx");
            }
        }
    }
}

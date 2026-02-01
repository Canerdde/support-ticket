using AutoMapper;
using SupportTicket.Application.DTOs;
using SupportTicket.Domain.Entities;

namespace SupportTicket.Application.Mappings;

public class MappingProfile : Profile
{
    public MappingProfile()
    {
        CreateMap<Ticket, TicketDto>()
            .ForMember(dest => dest.CreatedByFullName, opt => opt.MapFrom(src => src.Creator.FullName))
            .ForMember(dest => dest.AssignedToFullName, opt => opt.MapFrom(src => src.AssignedTo != null ? src.AssignedTo.FullName : null));

        CreateMap<Ticket, TicketDetailDto>()
            .IncludeBase<Ticket, TicketDto>();

        CreateMap<TicketComment, TicketCommentDto>()
            .ForMember(dest => dest.UserFullName, opt => opt.MapFrom(src => src.User.FullName));

        CreateMap<Attachment, AttachmentDto>();
    }
}

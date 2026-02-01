using MediatR;
using Microsoft.EntityFrameworkCore;
using SupportTicket.Application.DTOs;
using SupportTicket.Application.Interfaces;
using SupportTicket.Domain.Entities;

namespace SupportTicket.Application.Features.Assets.Queries;

public record GetAssetsQuery() : IRequest<List<AssetDto>>;

public class GetAssetsQueryHandler : IRequestHandler<GetAssetsQuery, List<AssetDto>>
{
    private readonly IRepository<Asset> _assetRepository;

    public GetAssetsQueryHandler(IRepository<Asset> assetRepository)
    {
        _assetRepository = assetRepository;
    }

    public async Task<List<AssetDto>> Handle(GetAssetsQuery request, CancellationToken cancellationToken)
    {
        return await _assetRepository.Query()
            .AsNoTracking()
            .Select(a => new AssetDto
            {
                Id = a.Id,
                AssetTag = a.AssetTag,
                Name = a.Name,
                Type = a.Type,
                Model = a.Model,
                SerialNumber = a.SerialNumber,
                PurchaseDate = a.PurchaseDate,
                Location = a.Location,
                AssignedToName = a.AssignedToName,
                Status = (int)a.Status
            })
            .ToListAsync(cancellationToken);
    }
}

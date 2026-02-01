using MediatR;
using SupportTicket.Application.DTOs;
using SupportTicket.Application.Interfaces;
using SupportTicket.Domain.Entities;

namespace SupportTicket.Application.Features.Assets.Commands;

public record CreateAssetCommand(CreateAssetRequest Request) : IRequest<Guid>;

public class CreateAssetCommandHandler : IRequestHandler<CreateAssetCommand, Guid>
{
    private readonly IRepository<Asset> _assetRepository;

    public CreateAssetCommandHandler(IRepository<Asset> assetRepository)
    {
        _assetRepository = assetRepository;
    }

    public async Task<Guid> Handle(CreateAssetCommand request, CancellationToken cancellationToken)
    {
        var asset = new Asset
        {
            AssetTag = request.Request.AssetTag,
            Name = request.Request.Name,
            Type = request.Request.Type,
            Model = request.Request.Model,
            SerialNumber = request.Request.SerialNumber,
            PurchaseDate = request.Request.PurchaseDate,
            Location = request.Request.Location,
            AssignedToName = request.Request.AssignedToName,
            Status = (Domain.Enums.AssetStatus)request.Request.Status
        };

        await _assetRepository.AddAsync(asset);
        await _assetRepository.SaveChangesAsync();

        return asset.Id;
    }
}

namespace SupportTicket.Application.DTOs;

public record AssetDto
{
    public Guid Id { get; init; }
    public string AssetTag { get; init; } = string.Empty;
    public string Name { get; init; } = string.Empty;
    public string Type { get; init; } = string.Empty;
    public string Model { get; init; } = string.Empty;
    public string SerialNumber { get; init; } = string.Empty;
    public DateTime PurchaseDate { get; init; }
    
    public string Location { get; init; } = string.Empty;
    public string? AssignedToName { get; init; }
    public int Status { get; init; }
    public string StatusLabel => Status switch
    {
        0 => "Depoda",
        1 => "Kullanımda",
        2 => "Tamire Gitti",
        3 => "Hek",
        _ => "Bilinmiyor"
    };
}

public record CreateAssetRequest(
    string AssetTag, 
    string Name, 
    string Type, 
    string Model, 
    string SerialNumber, 
    DateTime PurchaseDate, 
    string Location,
    string? AssignedToName,
    int Status
);

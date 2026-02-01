using SupportTicket.Domain.Common;

namespace SupportTicket.Domain.Entities;

public class Asset : BaseEntity
{
    public string AssetTag { get; set; } = string.Empty; // e.g., CPU-2024-001
    public string Name { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty; // e.g., Laptop, Monitor, Software
    public string Model { get; set; } = string.Empty;
    public string SerialNumber { get; set; } = string.Empty;
    public DateTime PurchaseDate { get; set; }
    
    // New Fields
    public string Location { get; set; } = string.Empty; // e.g. "Ofis 2. Kat" or "Depo B Blok"
    public string? AssignedToName { get; set; } // Free text name
    public Enums.AssetStatus Status { get; set; } = Enums.AssetStatus.Warehouse;
}

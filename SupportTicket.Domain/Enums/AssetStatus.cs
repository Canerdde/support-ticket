namespace SupportTicket.Domain.Enums;

public enum AssetStatus
{
    Warehouse,      // Depoda
    Assigned,       // Kullanımda / Zimmetli
    UnderRepair,    // Tamire Gitti
    Retired         // Hek (Kullanım Dışı)
}

using Mt5Desktop.Domain.Enums;

namespace Mt5Desktop.Domain.Models;

public class Mt5Status
{
    public BridgeConnectionStatus Status { get; set; } = BridgeConnectionStatus.Disconnected;
    public bool IsProcessRunning { get; set; }
    public DateTime LastHeartbeat { get; set; }
    public string? ErrorMessage { get; set; }
    public Mt5ConnectionType ActiveConnectionType { get; set; }
}

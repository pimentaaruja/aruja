using Mt5Desktop.Domain.Models;

namespace Mt5Desktop.Infrastructure.Bridge;

public interface IMt5BridgeConnector
{
    Task ConnectAsync(CancellationToken cancellationToken = default);
    Task DisconnectAsync(CancellationToken cancellationToken = default);
    Task<bool> IsConnectedAsync(CancellationToken cancellationToken = default);
    Task<bool> IsProcessRunningAsync(CancellationToken cancellationToken = default);
    Task<DateTime> GetLastHeartbeatAsync(CancellationToken cancellationToken = default);
}

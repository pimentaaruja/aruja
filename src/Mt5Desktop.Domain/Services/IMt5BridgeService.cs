using Mt5Desktop.Domain.Models;

namespace Mt5Desktop.Domain.Services;

public interface IMt5BridgeService
{
    event EventHandler<Mt5Status>? StatusChanged;

    Task ConnectAsync(CancellationToken cancellationToken = default);
    Task DisconnectAsync(CancellationToken cancellationToken = default);
    Task<Mt5Status> GetStatusAsync(CancellationToken cancellationToken = default);
    Task<bool> IsConnectedAsync(CancellationToken cancellationToken = default);
}

using Microsoft.Extensions.Logging;
using Mt5Desktop.Domain.Enums;
using Mt5Desktop.Domain.Models;
using Mt5Desktop.Domain.Services;

namespace Mt5Desktop.Infrastructure.Bridge;

public class Mt5BridgeService : IMt5BridgeService
{
    private readonly Mt5ConnectionConfig _config;
    private readonly ILogger<Mt5BridgeService> _logger;
    private IMt5BridgeConnector? _connector;
    private Mt5Status _currentStatus;
    private CancellationTokenSource? _statusCheckCts;

    public event EventHandler<Mt5Status>? StatusChanged;

    public Mt5BridgeService(Mt5ConnectionConfig config, ILogger<Mt5BridgeService> logger)
    {
        _config = config;
        _logger = logger;
        _currentStatus = new Mt5Status
        {
            Status = BridgeConnectionStatus.Disconnected,
            ActiveConnectionType = _config.ConnectionType
        };
    }

    public async Task ConnectAsync(CancellationToken cancellationToken = default)
    {
        if (!_config.Enabled)
        {
            _logger.LogWarning("Bridge service is disabled");
            return;
        }

        try
        {
            UpdateStatus(BridgeConnectionStatus.Connecting);

            _connector = CreateConnector(_config.ConnectionType);
            await _connector.ConnectAsync(cancellationToken);

            UpdateStatus(BridgeConnectionStatus.Connected);
            
            // Start monitoring connection health
            _statusCheckCts = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
            _ = MonitorConnectionHealthAsync(_statusCheckCts.Token);

            _logger.LogInformation("MT5 bridge connected via {ConnectionType}", _config.ConnectionType);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to connect to MT5 bridge");
            UpdateStatus(BridgeConnectionStatus.Error, ex.Message);
            throw;
        }
    }

    public async Task DisconnectAsync(CancellationToken cancellationToken = default)
    {
        try
        {
            _statusCheckCts?.Cancel();
            _statusCheckCts?.Dispose();

            if (_connector != null)
            {
                await _connector.DisconnectAsync(cancellationToken);
            }

            UpdateStatus(BridgeConnectionStatus.Disconnected);
            _logger.LogInformation("MT5 bridge disconnected");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error during disconnection");
            UpdateStatus(BridgeConnectionStatus.Error, ex.Message);
            throw;
        }
    }

    public async Task<Mt5Status> GetStatusAsync(CancellationToken cancellationToken = default)
    {
        if (_connector == null)
        {
            return _currentStatus;
        }

        try
        {
            var isConnected = await _connector.IsConnectedAsync(cancellationToken);
            var isProcessRunning = await _connector.IsProcessRunningAsync(cancellationToken);
            var lastHeartbeat = await _connector.GetLastHeartbeatAsync(cancellationToken);

            _currentStatus.IsProcessRunning = isProcessRunning;
            _currentStatus.LastHeartbeat = lastHeartbeat;

            if (isConnected && isProcessRunning)
            {
                _currentStatus.Status = BridgeConnectionStatus.Connected;
                _currentStatus.ErrorMessage = null;
            }
            else if (!isProcessRunning)
            {
                _currentStatus.Status = BridgeConnectionStatus.Disconnected;
                _currentStatus.ErrorMessage = "MT5 process is not running";
            }

            return _currentStatus;
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Error getting bridge status");
            _currentStatus.Status = BridgeConnectionStatus.Error;
            _currentStatus.ErrorMessage = ex.Message;
            return _currentStatus;
        }
    }

    public async Task<bool> IsConnectedAsync(CancellationToken cancellationToken = default)
    {
        var status = await GetStatusAsync(cancellationToken);
        return status.Status == BridgeConnectionStatus.Connected;
    }

    private IMt5BridgeConnector CreateConnector(Mt5ConnectionType connectionType)
    {
        return connectionType switch
        {
            Mt5ConnectionType.ZeroMQ => new ZeroMqConnector(_config, _logger),
            Mt5ConnectionType.NamedPipe => new NamedPipeConnector(_config, _logger),
            Mt5ConnectionType.FileCsvPolling => new FileCsvPollingConnector(_config, _logger),
            _ => throw new InvalidOperationException($"Unknown connection type: {connectionType}")
        };
    }

    private void UpdateStatus(BridgeConnectionStatus status, string? errorMessage = null)
    {
        _currentStatus.Status = status;
        _currentStatus.ErrorMessage = errorMessage;
        _currentStatus.LastHeartbeat = DateTime.UtcNow;
        StatusChanged?.Invoke(this, _currentStatus);
    }

    private async Task MonitorConnectionHealthAsync(CancellationToken cancellationToken)
    {
        const int checkIntervalMs = 5000; // Check every 5 seconds
        const int heartbeatTimeoutMs = 15000; // 15 second timeout

        while (!cancellationToken.IsCancellationRequested)
        {
            try
            {
                await Task.Delay(checkIntervalMs, cancellationToken);

                if (_connector == null)
                    continue;

                var isConnected = await _connector.IsConnectedAsync(cancellationToken);
                var isProcessRunning = await _connector.IsProcessRunningAsync(cancellationToken);
                var lastHeartbeat = await _connector.GetLastHeartbeatAsync(cancellationToken);

                var timeSinceHeartbeat = DateTime.UtcNow - lastHeartbeat;

                if (!isConnected || !isProcessRunning || timeSinceHeartbeat.TotalMilliseconds > heartbeatTimeoutMs)
                {
                    if (_currentStatus.Status == BridgeConnectionStatus.Connected)
                    {
                        _logger.LogWarning("MT5 bridge connection lost");
                        UpdateStatus(BridgeConnectionStatus.Error, "Heartbeat timeout or process stopped");
                    }
                }
            }
            catch (OperationCanceledException)
            {
                break;
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Error during connection health check");
            }
        }
    }
}

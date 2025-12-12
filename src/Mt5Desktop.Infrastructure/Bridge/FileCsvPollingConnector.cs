using Microsoft.Extensions.Logging;
using Mt5Desktop.Domain.Models;

namespace Mt5Desktop.Infrastructure.Bridge;

public class FileCsvPollingConnector : IMt5BridgeConnector
{
    private readonly Mt5ConnectionConfig _config;
    private readonly ILogger<FileCsvPollingConnector> _logger;
    private volatile bool _isConnected;
    private DateTime _lastHeartbeat;
    private CancellationTokenSource? _pollingCts;

    public FileCsvPollingConnector(Mt5ConnectionConfig config, ILogger<FileCsvPollingConnector> logger)
    {
        _config = config;
        _logger = logger;
        _lastHeartbeat = DateTime.UtcNow;
    }

    public async Task ConnectAsync(CancellationToken cancellationToken = default)
    {
        try
        {
            _logger.LogInformation("Connecting via File/CSV polling: {Path}", _config.FilePollingPath);
            
            if (!Directory.Exists(_config.FilePollingPath))
            {
                throw new InvalidOperationException($"Polling path does not exist: {_config.FilePollingPath}");
            }

            _isConnected = true;
            _lastHeartbeat = DateTime.UtcNow;
            
            // Start polling task
            _pollingCts = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
            _ = PollForUpdatesAsync(_pollingCts.Token);
            
            _logger.LogInformation("File/CSV polling connection established");
            await Task.CompletedTask;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to establish File/CSV polling connection");
            _isConnected = false;
            throw;
        }
    }

    public async Task DisconnectAsync(CancellationToken cancellationToken = default)
    {
        try
        {
            _logger.LogInformation("Disconnecting File/CSV polling");
            
            _pollingCts?.Cancel();
            _pollingCts?.Dispose();
            _isConnected = false;
            
            _logger.LogInformation("File/CSV polling disconnected");
            await Task.CompletedTask;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error during File/CSV polling disconnection");
            throw;
        }
    }

    public Task<bool> IsConnectedAsync(CancellationToken cancellationToken = default)
    {
        return Task.FromResult(_isConnected);
    }

    public async Task<bool> IsProcessRunningAsync(CancellationToken cancellationToken = default)
    {
        try
        {
            var processes = System.Diagnostics.Process.GetProcessesByName("terminal");
            return processes.Length > 0;
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Error checking if MT5 process is running");
            return false;
        }
    }

    public Task<DateTime> GetLastHeartbeatAsync(CancellationToken cancellationToken = default)
    {
        return Task.FromResult(_lastHeartbeat);
    }

    private async Task PollForUpdatesAsync(CancellationToken cancellationToken)
    {
        while (!cancellationToken.IsCancellationRequested)
        {
            try
            {
                await Task.Delay(_config.PollingIntervalMs, cancellationToken);
                
                // Check for CSV files in the polling path
                var csvFiles = Directory.GetFiles(_config.FilePollingPath, "*.csv");
                if (csvFiles.Length > 0)
                {
                    _lastHeartbeat = DateTime.UtcNow;
                }
            }
            catch (OperationCanceledException)
            {
                break;
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Error during file polling");
            }
        }
    }
}

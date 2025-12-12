using Microsoft.Extensions.Logging;
using Mt5Desktop.Domain.Models;
using Mt5Desktop.Domain.Services;

namespace Mt5Desktop.Presentation.Services;

public class TrayIconService : ITrayIconService
{
    private readonly ILogger<TrayIconService> _logger;
    private bool _isVisible;

    public event EventHandler? ConnectClicked;
    public event EventHandler? DisconnectClicked;
    public event EventHandler? ShowWindowClicked;
    public event EventHandler? ExitClicked;

    public TrayIconService(ILogger<TrayIconService> logger)
    {
        _logger = logger;
        _logger.LogInformation("TrayIconService initialized");
    }

    public async Task UpdateStatusAsync(Mt5Status status)
    {
        try
        {
            var statusIcon = status.Status switch
            {
                Mt5Desktop.Domain.Enums.BridgeConnectionStatus.Connected => "🟢",
                Mt5Desktop.Domain.Enums.BridgeConnectionStatus.Connecting => "🟡",
                Mt5Desktop.Domain.Enums.BridgeConnectionStatus.Disconnected => "⭕",
                Mt5Desktop.Domain.Enums.BridgeConnectionStatus.Error => "🔴",
                _ => "❓"
            };

            _logger.LogInformation("Tray icon updated: {StatusIcon} - {Status}", statusIcon, status.Status);
            await Task.CompletedTask;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating tray icon");
        }
    }

    public async Task ShowAsync()
    {
        try
        {
            _isVisible = true;
            _logger.LogInformation("Tray icon shown");
            await Task.CompletedTask;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error showing tray icon");
        }
    }

    public async Task HideAsync()
    {
        try
        {
            _isVisible = false;
            _logger.LogInformation("Tray icon hidden");
            await Task.CompletedTask;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error hiding tray icon");
        }
    }

    public async Task ShowNotificationAsync(string title, string message, int durationMs = 5000)
    {
        try
        {
            _logger.LogInformation("Notification: {Title} - {Message}", title, message);
            await Task.CompletedTask;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error showing notification");
        }
    }

    public void OnConnectClicked()
    {
        ConnectClicked?.Invoke(this, EventArgs.Empty);
    }

    public void OnDisconnectClicked()
    {
        DisconnectClicked?.Invoke(this, EventArgs.Empty);
    }

    public void OnShowWindowClicked()
    {
        ShowWindowClicked?.Invoke(this, EventArgs.Empty);
    }

    public void OnExitClicked()
    {
        ExitClicked?.Invoke(this, EventArgs.Empty);
    }
}

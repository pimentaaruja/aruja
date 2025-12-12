using Mt5Desktop.Domain.Models;

namespace Mt5Desktop.Domain.Services;

public interface ITrayIconService
{
    event EventHandler? ConnectClicked;
    event EventHandler? DisconnectClicked;
    event EventHandler? ShowWindowClicked;
    event EventHandler? ExitClicked;

    Task UpdateStatusAsync(Mt5Status status);
    Task ShowAsync();
    Task HideAsync();
    Task ShowNotificationAsync(string title, string message, int durationMs = 5000);
}

using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;
using Mt5Desktop.Domain.Enums;
using Mt5Desktop.Domain.Models;

namespace Mt5Desktop.Presentation.ViewModels;

public partial class SettingsViewModel : ObservableObject
{
    private readonly Mt5ConnectionConfig _config;
    private readonly Action _onConfigChanged;

    [ObservableProperty]
    private Mt5ConnectionType selectedConnectionType;

    [ObservableProperty]
    private string zmqHost = string.Empty;

    [ObservableProperty]
    private int zmqPort;

    [ObservableProperty]
    private string namedPipeName = string.Empty;

    [ObservableProperty]
    private string filePollingPath = string.Empty;

    [ObservableProperty]
    private int pollingIntervalMs;

    [ObservableProperty]
    private bool bridgeEnabled;

    public SettingsViewModel(Mt5ConnectionConfig config, Action onConfigChanged)
    {
        _config = config;
        _onConfigChanged = onConfigChanged;

        // Load current config values
        SelectedConnectionType = config.ConnectionType;
        ZmqHost = config.Host;
        ZmqPort = config.Port;
        NamedPipeName = config.NamedPipeName;
        FilePollingPath = config.FilePollingPath;
        PollingIntervalMs = config.PollingIntervalMs;
        BridgeEnabled = config.Enabled;
    }

    [RelayCommand]
    public void SaveSettings()
    {
        _config.ConnectionType = SelectedConnectionType;
        _config.Host = ZmqHost;
        _config.Port = ZmqPort;
        _config.NamedPipeName = NamedPipeName;
        _config.FilePollingPath = FilePollingPath;
        _config.PollingIntervalMs = PollingIntervalMs;
        _config.Enabled = BridgeEnabled;

        _onConfigChanged?.Invoke();
    }
}

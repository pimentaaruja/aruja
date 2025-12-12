using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;
using Mt5Desktop.Domain.Enums;
using Mt5Desktop.Domain.Models;
using Mt5Desktop.Domain.Services;
using System.Collections.ObjectModel;

namespace Mt5Desktop.Presentation.ViewModels;

public partial class MainViewModel : ObservableObject
{
    private readonly IMt5BridgeService _bridgeService;
    private readonly IDataService _dataService;

    [ObservableProperty]
    private BridgeConnectionStatus connectionStatus = BridgeConnectionStatus.Disconnected;

    [ObservableProperty]
    private string statusText = "Disconnected";

    [ObservableProperty]
    private bool isConnected;

    [ObservableProperty]
    private DateTime lastHeartbeat = DateTime.UtcNow;

    [ObservableProperty]
    private bool isProcessRunning;

    [ObservableProperty]
    private ObservableCollection<PriceData> priceHistory = new();

    [ObservableProperty]
    private PriceData? latestPrice;

    public MainViewModel(IMt5BridgeService bridgeService, IDataService dataService)
    {
        _bridgeService = bridgeService;
        _dataService = dataService;
        
        _bridgeService.StatusChanged += OnBridgeStatusChanged;
    }

    [RelayCommand]
    public async Task Connect()
    {
        try
        {
            await _bridgeService.ConnectAsync();
        }
        catch (Exception ex)
        {
            StatusText = $"Connection error: {ex.Message}";
        }
    }

    [RelayCommand]
    public async Task Disconnect()
    {
        try
        {
            await _bridgeService.DisconnectAsync();
        }
        catch (Exception ex)
        {
            StatusText = $"Disconnection error: {ex.Message}";
        }
    }

    [RelayCommand]
    public async Task RefreshData()
    {
        try
        {
            LatestPrice = await _dataService.GetLatestPriceAsync();
            var history = await _dataService.GetPriceHistoryAsync(limit: 50);
            
            PriceHistory.Clear();
            foreach (var price in history)
            {
                PriceHistory.Add(price);
            }
        }
        catch (Exception ex)
        {
            StatusText = $"Error loading data: {ex.Message}";
        }
    }

    [RelayCommand]
    public async Task ExportData()
    {
        try
        {
            var json = await _dataService.BackupToJsonAsync();
            var exportPath = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Desktop), 
                $"mt5_backup_{DateTime.Now:yyyyMMdd_HHmmss}.json");
            await File.WriteAllTextAsync(exportPath, json);
            StatusText = $"Data exported to {exportPath}";
        }
        catch (Exception ex)
        {
            StatusText = $"Export error: {ex.Message}";
        }
    }

    private void OnBridgeStatusChanged(object? sender, Mt5Status status)
    {
        ConnectionStatus = status.Status;
        IsConnected = status.Status == BridgeConnectionStatus.Connected;
        LastHeartbeat = status.LastHeartbeat;
        IsProcessRunning = status.IsProcessRunning;

        StatusText = status.Status switch
        {
            BridgeConnectionStatus.Connected => "Connected",
            BridgeConnectionStatus.Connecting => "Connecting...",
            BridgeConnectionStatus.Disconnected => "Disconnected",
            BridgeConnectionStatus.Error => $"Error: {status.ErrorMessage}",
            _ => "Unknown"
        };
    }
}

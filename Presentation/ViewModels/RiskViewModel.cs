using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;
using TradingPlatform.Core.Services;
using TradingPlatform.Core.Models;
using System.ComponentModel.DataAnnotations;

namespace TradingPlatform.Presentation.ViewModels
{
    public partial class RiskViewModel : ObservableObject
    {
        private readonly IRiskManager _riskManager;
        private readonly IMarketDataService _marketDataService;

        [ObservableProperty]
        private RiskSettings settings = new();

        [ObservableProperty]
        private RiskStatistics statistics = new();

        [ObservableProperty]
        private PositionSize currentPositionSize = new();

        [ObservableProperty]
        private string selectedSymbol = "XAUUSD";

        [ObservableProperty]
        private decimal entryPrice = 2000m;

        [ObservableProperty]
        private decimal stopLoss = 1980m;

        [ObservableProperty]
        private decimal accountSize = 10000m;

        [ObservableProperty]
        private bool isEngineLocked;

        [ObservableProperty]
        private string statusMessage = string.Empty;

        [ObservableProperty]
        private decimal riskSliderValue = 1.0m;

        public List<string> Symbols { get; } = new() { "XAUUSD", "EURUSD", "GBPUSD", "USDJPY" };
        public List<decimal> RiskLevels { get; } = new() { 0.1m, 0.25m, 0.5m, 1.0m, 2.0m, 3.0m, 5.0m };

        public RiskViewModel(
            IRiskManager riskManager,
            IMarketDataService marketDataService)
        {
            _riskManager = riskManager;
            _marketDataService = marketDataService;

            // Subscribe to events
            _riskManager.SettingsChanged += OnSettingsChanged;
            _riskManager.StatisticsUpdated += OnStatisticsUpdated;
            _riskManager.RiskLimitBreached += OnRiskLimitBreached;

            LoadCurrentData();
        }

        [RelayCommand]
        private void UpdateRiskPercent(decimal value)
        {
            Settings.RiskPercent = value;
            RiskSliderValue = value;
            CalculatePositionSize();
            SaveSettings();
        }

        [RelayCommand]
        private async Task CalculatePositionSize()
        {
            var lotSize = _riskManager.CalculateLotSize(SelectedSymbol, EntryPrice, stopLoss, accountSize);
            CurrentPositionSize = new PositionSize
            {
                Symbol = SelectedSymbol,
                AccountSize = accountSize,
                RiskPercent = Settings.RiskPercent,
                EntryPrice = EntryPrice,
                StopLoss = stopLoss
            };

            OnPropertyChanged(nameof(CurrentPositionSize));
        }

        [RelayCommand]
        private async Task UpdateDailyLossLimit(decimal value)
        {
            Settings.DailyLossLimit = value;
            SaveSettings();
        }

        [RelayCommand]
        private async Task UpdateWeeklyLossLimit(decimal value)
        {
            Settings.WeeklyLossLimit = value;
            SaveSettings();
        }

        [RelayCommand]
        private async Task ToggleAutoStopSignals()
        {
            Settings.AutoStopSignals = !Settings.AutoStopSignals;
            SaveSettings();
        }

        [RelayCommand]
        private async Task ToggleMaxDailySignals(int value)
        {
            Settings.MaxDailySignals = value;
            SaveSettings();
        }

        [RelayCommand]
        private async Task TogglePositionSizing()
        {
            Settings.EnablePositionSizing = !Settings.EnablePositionSizing;
            SaveSettings();
        }

        [RelayCommand]
        private async Task ToggleLockEngineOnLoss()
        {
            Settings.LockEngineOnLoss = !Settings.LockEngineOnLoss;
            SaveSettings();
        }

        [RelayCommand]
        private async Task ResetDailyLimits()
        {
            _riskManager.ResetDailyLimits();
            StatusMessage = "Daily limits reset successfully";
            await Task.Delay(3000);
            StatusMessage = string.Empty;
        }

        [RelayCommand]
        private async Task ResetWeeklyLimits()
        {
            _riskManager.ResetWeeklyLimits();
            StatusMessage = "Weekly limits reset successfully";
            await Task.Delay(3000);
            StatusMessage = string.Empty;
        }

        [RelayCommand]
        private async Task LockEngine()
        {
            if (IsEngineLocked)
            {
                _riskManager.UnlockEngine();
                IsEngineLocked = false;
                StatusMessage = "Engine unlocked";
            }
            else
            {
                _riskManager.LockEngine();
                IsEngineLocked = true;
                StatusMessage = "Engine locked";
            }
            
            await Task.Delay(3000);
            StatusMessage = string.Empty;
        }

        [RelayCommand]
        private async Task LoadCurrentPrices()
        {
            var marketData = await _marketDataService.GetLatestMarketData(SelectedSymbol);
            if (marketData != null)
            {
                entryPrice = marketData.Mid;
                EntryPrice = entryPrice;
                CalculatePositionSizeCommand?.Execute(null);
            }
        }

        [RelayCommand]
        private void ApplyPresetRisk()
        {
            // Apply conservative risk settings
            Settings.RiskPercent = 0.5m;
            Settings.DailyLossLimit = accountSize * 0.05m; // 5% of account
            Settings.WeeklyLossLimit = accountSize * 0.15m; // 15% of account
            Settings.MaxDailySignals = 5;
            Settings.MinRiskReward = 2.0m;
            Settings.EnablePositionSizing = true;
            Settings.AutoStopSignals = true;
            Settings.LockEngineOnLoss = true;

            RiskSliderValue = Settings.RiskPercent;
            SaveSettings();
        }

        [RelayCommand]
        private void ApplyAggressiveRisk()
        {
            // Apply aggressive risk settings
            Settings.RiskPercent = 2.0m;
            Settings.DailyLossLimit = accountSize * 0.10m; // 10% of account
            Settings.WeeklyLossLimit = accountSize * 0.25m; // 25% of account
            Settings.MaxDailySignals = 15;
            Settings.MinRiskReward = 1.0m;
            Settings.EnablePositionSizing = true;
            Settings.AutoStopSignals = false;
            Settings.LockEngineOnLoss = false;

            RiskSliderValue = Settings.RiskPercent;
            SaveSettings();
        }

        private async Task LoadCurrentData()
        {
            // Load current market data
            var marketData = await _marketDataService.GetLatestMarketData(SelectedSymbol);
            if (marketData != null)
            {
                entryPrice = marketData.Mid;
                EntryPrice = entryPrice;
            }

            // Get account size
            accountSize = await _marketDataService.GetAccountBalance();
            AccountSize = accountSize;

            // Load settings and statistics
            Settings = _riskManager.Settings;
            Statistics = _riskManager.Statistics;
            IsEngineLocked = _riskManager.IsEngineLocked;

            RiskSliderValue = Settings.RiskPercent;

            CalculatePositionSize();
        }

        private void SaveSettings()
        {
            _riskManager.UpdateSettings(Settings);
        }

        private void OnSettingsChanged(object? sender, RiskSettings newSettings)
        {
            Settings = newSettings;
            RiskSliderValue = newSettings.RiskPercent;
            CalculatePositionSize();
        }

        private void OnStatisticsUpdated(object? sender, RiskStatistics newStatistics)
        {
            Statistics = newStatistics;
        }

        private void OnRiskLimitBreached(object? sender, string message)
        {
            StatusMessage = $"⚠️ {message}";
            IsEngineLocked = _riskManager.IsEngineLocked;
            
            // Clear message after 10 seconds
            Task.Delay(10000).ContinueWith(_ =>
            {
                StatusMessage = string.Empty;
            });
        }

        partial void OnSelectedSymbolChanged(string value)
        {
            LoadCurrentPricesCommand?.Execute(null);
        }

        partial void OnEntryPriceChanged(decimal value)
        {
            CalculatePositionSizeCommand?.Execute(null);
        }

        partial void OnStopLossChanged(decimal value)
        {
            CalculatePositionSizeCommand?.Execute(null);
        }

        partial void OnAccountSizeChanged(decimal value)
        {
            CalculatePositionSizeCommand?.Execute(null);
        }

        public string GetRiskLevelColor()
        {
            if (Statistics.TodayLoss >= Settings.DailyLossLimit * 0.8m) return "#DC3545"; // Red
            if (Statistics.TodayLoss >= Settings.DailyLossLimit * 0.6m) return "#FFC107"; // Yellow
            if (Statistics.TodayLoss >= Settings.DailyLossLimit * 0.4m) return "#17A2B8"; // Blue
            return "#28A745"; // Green
        }
    }
}
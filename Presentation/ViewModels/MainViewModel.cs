using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;
using TradingPlatform.Core.Services;
using TradingPlatform.Core.Models;

namespace TradingPlatform.Presentation.ViewModels
{
    public partial class MainViewModel : ObservableObject
    {
        private readonly ISignalsEngine _signalsEngine;
        private readonly IMarketDataService _marketDataService;
        private readonly IRiskManager _riskManager;

        [ObservableProperty]
        private bool isSignalsEngineRunning;

        [ObservableProperty]
        private TickerData? currentTicker;

        [ObservableProperty]
        private List<TradingSignal> activeSignals = new();

        [ObservableProperty]
        private RiskStatistics? riskStatistics;

        [ObservableProperty]
        private int selectedTabIndex;

        [ObservableProperty]
        private string appTitle = "Trading Platform";

        public MainViewModel(
            ISignalsEngine signalsEngine,
            IMarketDataService marketDataService,
            IRiskManager riskManager)
        {
            _signalsEngine = signalsEngine;
            _marketDataService = marketDataService;
            _riskManager = riskManager;

            // Subscribe to events
            _signalsEngine.SignalGenerated += OnSignalGenerated;
            _signalsEngine.SignalUpdated += OnSignalUpdated;
            _signalsEngine.SignalRemoved += OnSignalRemoved;
            _marketDataService.TickerUpdated += OnTickerUpdated;
            _riskManager.StatisticsUpdated += OnRiskStatisticsUpdated;
            _riskManager.RiskLimitBreached += OnRiskLimitBreached;

            LoadData();
        }

        [RelayCommand]
        private void ToggleSignalsEngine()
        {
            if (IsSignalsEngineRunning)
            {
                _signalsEngine.Stop();
                IsSignalsEngineRunning = false;
            }
            else
            {
                _signalsEngine.Start();
                IsSignalsEngineRunning = true;
            }
        }

        [RelayCommand]
        private void ToggleRiskLock()
        {
            if (_riskManager.IsEngineLocked)
            {
                _riskManager.UnlockEngine();
            }
            else
            {
                _riskManager.LockEngine();
            }
        }

        [RelayCommand]
        private async Task RefreshData()
        {
            await LoadData();
        }

        private async Task LoadData()
        {
            IsSignalsEngineRunning = _signalsEngine.IsRunning;
            
            ActiveSignals = _signalsEngine.ActiveSignals.OrderByDescending(s => s.Timestamp).ToList();
            
            var marketData = await _marketDataService.GetLatestMarketData("XAUUSD");
            if (marketData != null)
            {
                CurrentTicker = new TickerData
                {
                    Symbol = marketData.Symbol,
                    Bid = marketData.Bid,
                    Ask = marketData.Ask,
                    Spread = marketData.Spread,
                    ServerTime = marketData.Timestamp
                };
            }

            RiskStatistics = _riskManager.Statistics;
        }

        private void OnSignalGenerated(object? sender, TradingSignal signal)
        {
            ActiveSignals.Add(signal);
            OnPropertyChanged(nameof(ActiveSignals));
        }

        private void OnSignalUpdated(object? sender, TradingSignal signal)
        {
            var index = ActiveSignals.FindIndex(s => s.Id == signal.Id);
            if (index >= 0)
            {
                ActiveSignals[index] = signal;
                OnPropertyChanged(nameof(ActiveSignals));
            }
        }

        private void OnSignalRemoved(object? sender, TradingSignal signal)
        {
            var signalToRemove = ActiveSignals.FirstOrDefault(s => s.Id == signal.Id);
            if (signalToRemove != null)
            {
                ActiveSignals.Remove(signalToRemove);
                OnPropertyChanged(nameof(ActiveSignals));
            }
        }

        private void OnTickerUpdated(object? sender, TickerData tickerData)
        {
            CurrentTicker = tickerData;
        }

        private void OnRiskStatisticsUpdated(object? sender, RiskStatistics statistics)
        {
            RiskStatistics = statistics;
        }

        private void OnRiskLimitBreached(object? sender, string message)
        {
            // Handle risk limit breach (could show dialog, play sound, etc.)
            AppTitle = $"⚠️ Trading Platform - {message}";
            
            // Reset title after a delay
            Task.Delay(5000).ContinueWith(_ =>
            {
                AppTitle = "Trading Platform";
            });
        }
    }
}
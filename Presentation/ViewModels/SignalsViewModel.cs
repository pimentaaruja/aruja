using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;
using TradingPlatform.Core.Services;
using TradingPlatform.Core.Models;
using TradingPlatform.Core.Enums;

namespace TradingPlatform.Presentation.ViewModels
{
    public partial class SignalsViewModel : ObservableObject
    {
        private readonly ISignalsEngine _signalsEngine;
        private readonly IMarketDataService _marketDataService;

        [ObservableProperty]
        private List<TradingSignal> signals = new();

        [ObservableProperty]
        private TradingSignal? selectedSignal;

        [ObservableProperty]
        private bool showOnlyActive = true;

        [ObservableProperty]
        private string searchText = string.Empty;

        [ObservableProperty]
        private SignalType filterType = SignalType.None;

        [ObservableProperty]
        private string selectedSymbol = "XAUUSD";

        public List<string> Symbols { get; } = new() { "XAUUSD", "EURUSD", "GBPUSD", "USDJPY" };

        public SignalsViewModel(
            ISignalsEngine signalsEngine,
            IMarketDataService marketDataService)
        {
            _signalsEngine = signalsEngine;
            _marketDataService = marketDataService;

            // Subscribe to events
            _signalsEngine.SignalGenerated += OnSignalGenerated;
            _signalsEngine.SignalUpdated += OnSignalUpdated;
            _signalsEngine.SignalRemoved += OnSignalRemoved;

            LoadSignals();
        }

        [RelayCommand]
        private async Task CreateManualSignal()
        {
            var dialog = new ManualSignalDialog();
            if (await dialog.ShowAsync() == ContentDialogResult.Primary)
            {
                var signal = dialog.Signal;
                if (signal != null)
                {
                    _signalsEngine.CreateSignal(signal);
                }
            }
        }

        [RelayCommand]
        private void EditSelectedSignal()
        {
            if (SelectedSignal != null)
            {
                // Open edit dialog
                var dialog = new EditSignalDialog(SelectedSignal);
                dialog.ShowAsync();
            }
        }

        [RelayCommand]
        private void ToggleSignalActive()
        {
            if (SelectedSignal != null)
            {
                _signalsEngine.SetSignalActive(SelectedSignal.Id, !SelectedSignal.IsActive);
            }
        }

        [RelayCommand]
        private async Task BacktestSelectedSignal()
        {
            if (SelectedSignal != null)
            {
                var startDate = DateTime.Now.AddMonths(-6);
                var endDate = DateTime.Now;
                var result = await _signalsEngine.BacktestSignal(SelectedSignal, startDate, endDate);
                
                // Show backtest results
                var dialog = new BacktestResultsDialog(result);
                await dialog.ShowAsync();
            }
        }

        [RelayCommand]
        private async Task RefreshSignals()
        {
            await LoadSignals();
        }

        private async Task LoadSignals()
        {
            var allSignals = _signalsEngine.SignalHistory;
            Signals = FilterSignals(allSignals).OrderByDescending(s => s.Timestamp).ToList();
        }

        private IEnumerable<TradingSignal> FilterSignals(List<TradingSignal> signals)
        {
            var filtered = signals.AsEnumerable();

            if (ShowOnlyActive)
                filtered = filtered.Where(s => s.IsActive);

            if (!string.IsNullOrEmpty(SearchText))
                filtered = filtered.Where(s => s.Symbol.Contains(SearchText, StringComparison.OrdinalIgnoreCase) ||
                                              s.Strategy.Contains(SearchText, StringComparison.OrdinalIgnoreCase) ||
                                              s.Description.Contains(SearchText, StringComparison.OrdinalIgnoreCase));

            if (FilterType != SignalType.None)
                filtered = filtered.Where(s => s.SignalType == FilterType);

            if (SelectedSymbol != "All")
                filtered = filtered.Where(s => s.Symbol == SelectedSymbol);

            return filtered;
        }

        private void OnSignalGenerated(object? sender, TradingSignal signal)
        {
            RefreshSignalsCommand?.Execute(null);
        }

        private void OnSignalUpdated(object? sender, TradingSignal signal)
        {
            RefreshSignalsCommand?.Execute(null);
        }

        private void OnSignalRemoved(object? sender, TradingSignal signal)
        {
            RefreshSignalsCommand?.Execute(null);
        }

        partial void OnShowOnlyActiveChanged(bool value)
        {
            RefreshSignalsCommand?.Execute(null);
        }

        partial void OnSearchTextChanged(string value)
        {
            RefreshSignalsCommand?.Execute(null);
        }

        partial void OnFilterTypeChanged(SignalType value)
        {
            RefreshSignalsCommand?.Execute(null);
        }

        partial void OnSelectedSymbolChanged(string value)
        {
            RefreshSignalsCommand?.Execute(null);
        }
    }
}
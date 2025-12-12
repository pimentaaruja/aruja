using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;
using TradingPlatform.Core.Services;
using TradingPlatform.Core.Models;
using TradingPlatform.Core.Enums;
using System.Text.Json;

namespace TradingPlatform.Presentation.ViewModels
{
    public partial class StrategiesViewModel : ObservableObject
    {
        private readonly ISignalsEngine _signalsEngine;
        private readonly IBacktestService _backtestService;
        private readonly IDataContext _dataContext;

        [ObservableProperty]
        private List<TradingStrategy> strategies = new();

        [ObservableProperty]
        private TradingStrategy? selectedStrategy;

        [ObservableProperty]
        private BacktestResult? backtestResult;

        [ObservableProperty]
        private string searchText = string.Empty;

        [ObservableProperty]
        private StrategyType filterType = StrategyType.SmartMoneyConcept;

        [ObservableProperty]
        private bool showOnlyEnabled = true;

        public List<StrategyType> StrategyTypes { get; } = Enum.GetValues<StrategyType>().ToList();

        public StrategiesViewModel(
            ISignalsEngine signalsEngine,
            IBacktestService backtestService,
            IDataContext dataContext)
        {
            _signalsEngine = signalsEngine;
            _backtestService = backtestService;
            _dataContext = dataContext;

            LoadStrategies();
        }

        [RelayCommand]
        private async Task CreateStrategy()
        {
            var dialog = new StrategyEditorDialog();
            if (await dialog.ShowAsync() == ContentDialogResult.Primary)
            {
                var strategy = dialog.Strategy;
                if (strategy != null)
                {
                    _dataContext.Strategies.Insert(strategy);
                    await LoadStrategies();
                }
            }
        }

        [RelayCommand]
        private void EditSelectedStrategy()
        {
            if (SelectedStrategy != null)
            {
                var dialog = new StrategyEditorDialog(SelectedStrategy);
                dialog.ShowAsync();
            }
        }

        [RelayCommand]
        private async Task DeleteSelectedStrategy()
        {
            if (SelectedStrategy != null)
            {
                _dataContext.Strategies.Delete(SelectedStrategy.Id);
                await LoadStrategies();
            }
        }

        [RelayCommand]
        private async Task ToggleStrategyEnabled()
        {
            if (SelectedStrategy != null)
            {
                SelectedStrategy.IsEnabled = !SelectedStrategy.IsEnabled;
                _dataContext.Strategies.Update(SelectedStrategy);
                await LoadStrategies();
            }
        }

        [RelayCommand]
        private async Task RunBacktest()
        {
            if (SelectedStrategy != null)
            {
                var startDate = DateTime.Now.AddMonths(-12);
                var endDate = DateTime.Now;
                
                BacktestResult = await _backtestService.RunBacktestAsync(SelectedStrategy, startDate, endDate);
            }
        }

        [RelayCommand]
        private async Task LoadBundleStrategies()
        {
            await LoadEightXAUUSDStrategies();
            await LoadStrategies();
        }

        [RelayCommand]
        private async Task ExportStrategy()
        {
            if (SelectedStrategy != null)
            {
                var json = JsonSerializer.Serialize(SelectedStrategy, new JsonSerializerOptions { WriteIndented = true });
                var fileName = $"strategy_{SelectedStrategy.Name}_{DateTime.Now:yyyyMMdd_HHmmss}.json";
                
                // In a real app, this would show a save dialog
                var path = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Desktop), fileName);
                await File.WriteAllTextAsync(path, json);
            }
        }

        [RelayCommand]
        private async Task ImportStrategy()
        {
            // In a real app, this would show an open dialog
            // For now, just show a message
        }

        [RelayCommand]
        private async Task RefreshStrategies()
        {
            await LoadStrategies();
        }

        private async Task LoadStrategies()
        {
            var allStrategies = _dataContext.Strategies.GetAll();
            Strategies = FilterStrategies(allStrategies).ToList();
        }

        private IEnumerable<TradingStrategy> FilterStrategies(List<TradingStrategy> strategies)
        {
            var filtered = strategies.AsEnumerable();

            if (ShowOnlyEnabled)
                filtered = filtered.Where(s => s.IsEnabled);

            if (!string.IsNullOrEmpty(SearchText))
                filtered = filtered.Where(s => s.Name.Contains(SearchText, StringComparison.OrdinalIgnoreCase) ||
                                              s.Description.Contains(SearchText, StringComparison.OrdinalIgnoreCase));

            if (filterType != StrategyType.SmartMoneyConcept)
                filtered = filtered.Where(s => s.StrategyType == filterType);

            return filtered;
        }

        private async Task LoadEightXAUUSDStrategies()
        {
            var bundleStrategies = new[]
            {
                new TradingStrategy
                {
                    Name = "XAUUSD SMC Pro",
                    StrategyType = StrategyType.SmartMoneyConcept,
                    Description = "Advanced Smart Money Concepts for XAUUSD with liquidity sweeps and order blocks",
                    IsEnabled = true,
                    Parameters = new Dictionary<string, object>
                    {
                        { "MinStrength", 3 },
                        { "MaxSpread", 1.0 },
                        { "MinRR", 1.5 },
                        { "SessionFilter", "London+NY" }
                    }
                },
                new TradingStrategy
                {
                    Name = "XAUUSD Liquidity Hunter",
                    StrategyType = StrategyType.LiquiditySweep,
                    Description = "Specializes in liquidity sweeps and false breakouts",
                    IsEnabled = true,
                    Parameters = new Dictionary<string, object>
                    {
                        { "SweepThreshold", 10.0 },
                        { "RetestBars", 3 },
                        { "MinVolume", 1000.0 }
                    }
                },
                new TradingStrategy
                {
                    Name = "XAUUSD Fibonacci Master",
                    StrategyType = StrategyType.Fibonacci,
                    Description = "Fibonacci retracement and extension-based entries",
                    IsEnabled = true,
                    Parameters = new Dictionary<string, object>
                    {
                        { "FibLevels", "0.236,0.382,0.5,0.618,0.786" },
                        { "ConfirmationBars", 2 },
                        { "MinTouches", 2 }
                    }
                },
                new TradingStrategy
                {
                    Name = "XAUUSD Breakout Beast",
                    StrategyType = StrategyType.Breakout,
                    Description = "High probability breakouts with volume confirmation",
                    IsEnabled = true,
                    Parameters = new Dictionary<string, object>
                    {
                        { "BreakoutPeriod", 20 },
                        { "VolumeMultiplier", 1.5 },
                        { "StopBuffer", 5.0 }
                    }
                },
                new TradingStrategy
                {
                    Name = "XAUUSD Range Rider",
                    StrategyType = StrategyType.Range,
                    Description = "Range trading between support and resistance",
                    IsEnabled = true,
                    Parameters = new Dictionary<string, object>
                    {
                        { "RangePeriod", 50 },
                        { "OscillationMin", 3 },
                        { "MeanReversion", true }
                    }
                },
                new TradingStrategy
                {
                    Name = "XAUUSD Trend Follower",
                    StrategyType = StrategyType.Trend,
                    Description = "Multi-timeframe trend following system",
                    IsEnabled = true,
                    Parameters = new Dictionary<string, object>
                    {
                        { "FastMA", 21 },
                        { "SlowMA", 50 },
                        { "ConfirmationMA", 200 },
                        { "TrendStrength", 0.7 }
                    }
                },
                new TradingStrategy
                {
                    Name = "XAUUSD Scalp Ninja",
                    StrategyType = StrategyType.Scalping,
                    Description = "Quick scalping entries with tight stops",
                    IsEnabled = true,
                    Parameters = new Dictionary<string, object>
                    {
                        { "TimeFrame", "M1" },
                        { "MaxHolding", "5min" },
                        { "TargetPips", 5 },
                        { "StopPips", 3 }
                    }
                },
                new TradingStrategy
                {
                    Name = "XAUUSD Swing King",
                    StrategyType = StrategyType.Swing,
                    Description = "Multi-day swing trading system",
                    IsEnabled = true,
                    Parameters = new Dictionary<string, object>
                    {
                        { "EntryTimeFrame", "H4" },
                        { "ConfirmationTimeFrame", "D1" },
                        { "MinSwingSize", 50 },
                        { "R_Ratio", 3.0 }
                    }
                }
            };

            foreach (var strategy in bundleStrategies)
            {
                if (!_dataContext.Strategies.GetAll().Any(s => s.Name == strategy.Name))
                {
                    _dataContext.Strategies.Insert(strategy);
                }
            }
        }

        partial void OnFilterTypeChanged(StrategyType value)
        {
            RefreshStrategiesCommand?.Execute(null);
        }

        partial void OnSearchTextChanged(string value)
        {
            RefreshStrategiesCommand?.Execute(null);
        }

        partial void OnShowOnlyEnabledChanged(bool value)
        {
            RefreshStrategiesCommand?.Execute(null);
        }
    }
}

public enum TimeFrame
{
    M1, M5, M15, M30, H1, H4, D1
}
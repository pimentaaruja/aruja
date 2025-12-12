using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;
using TradingPlatform.Core.Services;
using TradingPlatform.Core.Models;
using OxyPlot;
using OxyPlot.Series;
using TradingPlatform.Core.Enums;

namespace TradingPlatform.Presentation.ViewModels
{
    public partial class LiveChartViewModel : ObservableObject
    {
        private readonly IMarketDataService _marketDataService;
        private readonly ISignalsEngine _signalsEngine;

        [ObservableProperty]
        private PlotModel? priceChartModel;

        [ObservableProperty]
        private PlotModel? volumeChartModel;

        [ObservableProperty]
        private MarketData? currentMarketData;

        [ObservableProperty]
        private string selectedSymbol = "XAUUSD";

        [ObservableProperty]
        private TimeFrame selectedTimeFrame = TimeFrame.H1;

        [ObservableProperty]
        private bool showVolume = true;

        [ObservableProperty]
        private bool showSignals = true;

        [ObservableProperty]
        private List<TradingSignal> currentSignals = new();

        public List<string> Symbols { get; } = new() { "XAUUSD", "EURUSD", "GBPUSD", "USDJPY" };
        public List<TimeFrame> TimeFrames { get; } = new() { TimeFrame.M1, TimeFrame.M5, TimeFrame.M15, TimeFrame.M30, TimeFrame.H1, TimeFrame.H4, TimeFrame.D1 };

        public LiveChartViewModel(
            IMarketDataService marketDataService,
            ISignalsEngine signalsEngine)
        {
            _marketDataService = marketDataService;
            _signalsEngine = signalsEngine;

            // Subscribe to events
            _marketDataService.MarketDataUpdated += OnMarketDataUpdated;
            _signalsEngine.SignalGenerated += OnSignalGenerated;
            _signalsEngine.SignalUpdated += OnSignalUpdated;
            _signalsEngine.SignalRemoved += OnSignalRemoved;

            InitializeChart();
            LoadCurrentData();
        }

        [RelayCommand]
        private async Task RefreshChart()
        {
            await LoadCurrentData();
            UpdateChart();
        }

        [RelayCommand]
        private async Task LoadHistoricalData()
        {
            var startDate = DateTime.Now.AddDays(-30);
            var historicalData = await _marketDataService.GetHistoricalData(SelectedSymbol, startDate, DateTime.Now);
            UpdateChartWithHistoricalData(historicalData);
        }

        private void InitializeChart()
        {
            PriceChartModel = new PlotModel
            {
                Title = $"{SelectedSymbol} - Live Price Chart",
                Background = OxyColors.DimGray
            };

            if (ShowVolume)
            {
                VolumeChartModel = new PlotModel
                {
                    Title = "Volume",
                    Background = OxyColors.DimGray
                };
            }
        }

        private async Task LoadCurrentData()
        {
            CurrentMarketData = await _marketDataService.GetLatestMarketData(SelectedSymbol);
            CurrentSignals = _signalsEngine.ActiveSignals.Where(s => s.Symbol == SelectedSymbol).ToList();
        }

        private void UpdateChart()
        {
            if (CurrentMarketData == null) return;

            // Clear existing series
            PriceChartModel!.Series.Clear();

            // Add price line series
            var lineSeries = new LineSeries
            {
                Title = "Price",
                Color = OxyColors.Gold,
                LineStyle = LineStyle.Solid,
                StrokeThickness = 2
            };

            // Add current price point
            lineSeries.Points.Add(new DataPoint(DateTimeAxis.ToDouble(DateTime.Now), (double)CurrentMarketData.Mid));

            PriceChartModel.Series.Add(lineSeries);

            // Add signal markers
            if (ShowSignals && CurrentSignals.Any())
            {
                var buySignals = new ScatterSeries
                {
                    Title = "Buy Signals",
                    MarkerType = MarkerType.Circle,
                    MarkerFill = OxyColors.Green,
                    MarkerSize = 8
                };

                var sellSignals = new ScatterSeries
                {
                    Title = "Sell Signals",
                    MarkerType = MarkerType.Square,
                    MarkerFill = OxyColors.Red,
                    MarkerSize = 8
                };

                foreach (var signal in CurrentSignals)
                {
                    var point = new DataPoint(DateTimeAxis.ToDouble(signal.Timestamp), (double)signal.EntryPrice);
                    
                    if (signal.SignalType == SignalType.Buy)
                        buySignals.Points.Add(point);
                    else
                        sellSignals.Points.Add(point);
                }

                PriceChartModel.Series.Add(buySignals);
                PriceChartModel.Series.Add(sellSignals);
            }

            // Add Fibonacci levels if any
            AddFibonacciLevels();

            PriceChartModel.InvalidatePlot(true);

            // Update volume chart if enabled
            if (ShowVolume && VolumeChartModel != null && CurrentMarketData.Volume > 0)
            {
                VolumeChartModel.Series.Clear();
                
                var barSeries = new ColumnSeries
                {
                    Title = "Volume",
                    FillColor = OxyColors.Blue
                };

                barSeries.Points.Add(new DataPoint(DateTimeAxis.ToDouble(DateTime.Now), (double)CurrentMarketData.Volume));
                VolumeChartModel.Series.Add(barSeries);
                VolumeChartModel.InvalidatePlot(true);
            }
        }

        private void UpdateChartWithHistoricalData(List<MarketData> historicalData)
        {
            if (!historicalData.Any()) return;

            PriceChartModel!.Series.Clear();

            var lineSeries = new LineSeries
            {
                Title = SelectedSymbol,
                Color = OxyColors.Gold,
                LineStyle = LineStyle.Solid,
                StrokeThickness = 2
            };

            foreach (var data in historicalData.OrderBy(d => d.Timestamp))
            {
                lineSeries.Points.Add(new DataPoint(DateTimeAxis.ToDouble(data.Timestamp), (double)data.Mid));
            }

            PriceChartModel.Series.Add(lineSeries);

            // Add signals from historical period
            var historicalSignals = _signalsEngine.SignalHistory
                .Where(s => s.Symbol == SelectedSymbol && 
                           s.Timestamp >= historicalData.Min(d => d.Timestamp) &&
                           s.Timestamp <= historicalData.Max(d => d.Timestamp))
                .ToList();

            if (ShowSignals && historicalSignals.Any())
            {
                var buySignals = new ScatterSeries
                {
                    Title = "Buy Signals",
                    MarkerType = MarkerType.Circle,
                    MarkerFill = OxyColors.Green,
                    MarkerSize = 6
                };

                var sellSignals = new ScatterSeries
                {
                    Title = "Sell Signals",
                    MarkerType = MarkerType.Square,
                    MarkerFill = OxyColors.Red,
                    MarkerSize = 6
                };

                foreach (var signal in historicalSignals)
                {
                    var point = new DataPoint(DateTimeAxis.ToDouble(signal.Timestamp), (double)signal.EntryPrice);
                    
                    if (signal.SignalType == SignalType.Buy)
                        buySignals.Points.Add(point);
                    else
                        sellSignals.Points.Add(point);
                }

                PriceChartModel.Series.Add(buySignals);
                PriceChartModel.Series.Add(sellSignals);
            }

            PriceChartModel.InvalidatePlot(true);
        }

        private void AddFibonacciLevels()
        {
            // Calculate Fibonacci retracement levels based on recent price action
            var recentData = new List<DataPoint>();
            
            // This is a simplified version - in reality you'd calculate from recent swing highs/lows
            if (CurrentMarketData != null && PriceChartModel!.Series.Any())
            {
                var priceLine = PriceChartModel.Series.FirstOrDefault(s => s is LineSeries) as LineSeries;
                if (priceLine != null && priceLine.Points.Count > 0)
                {
                    var recentPoints = priceLine.Points.TakeLast(100).ToList();
                    if (recentPoints.Any())
                    {
                        var high = recentPoints.Max(p => p.Y);
                        var low = recentPoints.Min(p => p.Y);
                        var diff = high - low;

                        var fibLevels = new[] { 0, 0.236, 0.382, 0.5, 0.618, 0.786, 1 };

                        foreach (var level in fibLevels)
                        {
                            var y = low + (diff * level);
                            var lineSeries = new LineSeries
                            {
                                Color = OxyColors.Gray,
                                LineStyle = LineStyle.Dash,
                                StrokeThickness = 1
                            };

                            var xStart = recentPoints.First().X;
                            var xEnd = recentPoints.Last().X;
                            
                            lineSeries.Points.Add(new DataPoint(xStart, y));
                            lineSeries.Points.Add(new DataPoint(xEnd, y));

                            PriceChartModel.Series.Add(lineSeries);
                        }
                    }
                }
            }
        }

        private void OnMarketDataUpdated(object? sender, MarketData marketData)
        {
            if (marketData.Symbol == SelectedSymbol)
            {
                CurrentMarketData = marketData;
                UpdateChart();
            }
        }

        private void OnSignalGenerated(object? sender, TradingSignal signal)
        {
            if (signal.Symbol == SelectedSymbol)
            {
                CurrentSignals.Add(signal);
                UpdateChart();
            }
        }

        private void OnSignalUpdated(object? sender, TradingSignal signal)
        {
            if (signal.Symbol == SelectedSymbol)
            {
                var existingSignal = CurrentSignals.FirstOrDefault(s => s.Id == signal.Id);
                if (existingSignal != null)
                {
                    var index = CurrentSignals.IndexOf(existingSignal);
                    CurrentSignals[index] = signal;
                    UpdateChart();
                }
            }
        }

        private void OnSignalRemoved(object? sender, TradingSignal signal)
        {
            if (signal.Symbol == SelectedSymbol)
            {
                CurrentSignals.RemoveAll(s => s.Id == signal.Id);
                UpdateChart();
            }
        }

        partial void OnSelectedSymbolChanged(string value)
        {
            LoadCurrentDataCommand?.Execute(null);
        }

        partial void OnSelectedTimeFrameChanged(TimeFrame value)
        {
            LoadCurrentDataCommand?.Execute(null);
        }

        partial void OnShowVolumeChanged(bool value)
        {
            InitializeChart();
            UpdateChart();
        }

        partial void OnShowSignalsChanged(bool value)
        {
            UpdateChart();
        }
    }
}
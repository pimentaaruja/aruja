using TradingPlatform.Core.Models;
using TradingPlatform.Core.Enums;
using System.Text.Json;

namespace TradingPlatform.Core.Services
{
    public interface IBacktestService
    {
        Task<BacktestResult> RunBacktestAsync(TradingStrategy strategy, DateTime startDate, DateTime endDate, decimal initialBalance = 10000m);
        Task<List<BacktestResult>> RunBatchBacktestAsync(List<TradingStrategy> strategies, DateTime startDate, DateTime endDate, decimal initialBalance = 10000m);
        Task<BacktestResult> RunSignalBacktestAsync(TradingSignal signal, DateTime startDate, DateTime endDate);
        Task<List<TradingSignal>> GetHistoricalSignalsAsync(DateTime startDate, DateTime endDate);
        Task SaveBacktestResultAsync(BacktestResult result);
        Task<List<BacktestResult>> GetBacktestHistoryAsync();
    }

    public class BacktestService : IBacktestService
    {
        private readonly ILogger<BacktestService> _logger;
        private readonly IMarketDataService _marketDataService;
        private readonly IDataContext _dataContext;
        private readonly Random _random = new();

        public BacktestService(
            ILogger<BacktestService> logger,
            IMarketDataService marketDataService,
            IDataContext dataContext)
        {
            _logger = logger;
            _marketDataService = marketDataService;
            _dataContext = dataContext;
        }

        public async Task<BacktestResult> RunBacktestAsync(TradingStrategy strategy, DateTime startDate, DateTime endDate, decimal initialBalance = 10000m)
        {
            _logger.LogInformation($"Starting backtest for strategy {strategy.Name} from {startDate} to {endDate}");

            try
            {
                // Get historical data
                var historicalData = await _marketDataService.GetHistoricalData("XAUUSD", startDate, endDate);
                
                var trades = new List<BacktestTrade>();
                var balance = initialBalance;
                var equity = initialBalance;
                var maxEquity = initialBalance;
                var maxDrawdown = 0m;

                var signalsGenerated = 0;
                var winningTrades = 0;

                foreach (var dataPoint in historicalData.Where(d => d.Symbol == "XAUUSD"))
                {
                    // Simulate signal generation based on strategy
                    if (ShouldGenerateSignal(strategy, dataPoint, historicalData))
                    {
                        var signal = GenerateSimulatedSignal(strategy, dataPoint);
                        var trade = ExecuteBacktestTrade(signal, dataPoint, balance);
                        
                        if (trade != null)
                        {
                            trades.Add(trade);
                            balance += trade.PnL;
                            equity += trade.PnL;
                            
                            if (trade.IsWin)
                                winningTrades++;

                            signalsGenerated++;

                            // Track max drawdown
                            if (equity > maxEquity)
                                maxEquity = equity;
                            
                            var currentDrawdown = (maxEquity - equity) / maxEquity;
                            if (currentDrawdown > maxDrawdown)
                                maxDrawdown = currentDrawdown;
                        }
                    }
                }

                var result = new BacktestResult
                {
                    SignalId = strategy.Id,
                    StartDate = startDate,
                    EndDate = endDate,
                    TotalSignals = signalsGenerated,
                    WinningSignals = winningTrades,
                    WinRate = signalsGenerated > 0 ? (double)winningTrades / signalsGenerated : 0,
                    TotalReturn = balance - initialBalance,
                    MaxDrawdown = maxDrawdown * initialBalance,
                    Trades = trades
                };

                await SaveBacktestResultAsync(result);
                
                _logger.LogInformation($"Backtest completed: {signalsGenerated} signals, {winningTrades} wins, {result.WinRate:P2} win rate");
                
                return result;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Error running backtest for strategy {strategy.Name}");
                throw;
            }
        }

        public async Task<List<BacktestResult>> RunBatchBacktestAsync(List<TradingStrategy> strategies, DateTime startDate, DateTime endDate, decimal initialBalance = 10000m)
        {
            var results = new List<BacktestResult>();
            
            foreach (var strategy in strategies)
            {
                try
                {
                    var result = await RunBacktestAsync(strategy, startDate, endDate, initialBalance);
                    results.Add(result);
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, $"Error running backtest for strategy {strategy.Name}");
                    // Continue with other strategies
                }
            }

            return results;
        }

        public async Task<BacktestResult> RunSignalBacktestAsync(TradingSignal signal, DateTime startDate, DateTime endDate)
        {
            // Create a temporary strategy for this signal
            var strategy = new TradingStrategy
            {
                Id = signal.Id,
                Name = signal.Strategy,
                StrategyType = StrategyType.SmartMoneyConcept,
                Parameters = signal.Parameters
            };

            return await RunBacktestAsync(strategy, startDate, endDate);
        }

        public async Task<List<TradingSignal>> GetHistoricalSignalsAsync(DateTime startDate, DateTime endDate)
        {
            // Return simulated historical signals
            var signals = new List<TradingSignal>();
            var currentDate = startDate;

            while (currentDate <= endDate)
            {
                if (_random.NextDouble() < 0.3) // 30% chance of signal per day
                {
                    var signal = new TradingSignal
                    {
                        Symbol = "XAUUSD",
                        SignalType = (SignalType)_random.Next(1, 3),
                        Strength = (SignalStrength)_random.Next(1, 5),
                        EntryPrice = 2000m + (decimal)(_random.NextDouble() - 0.5) * 100,
                        StopLoss = 1950m + (decimal)(_random.NextDouble() - 0.5) * 100,
                        TakeProfit = 2050m + (decimal)(_random.NextDouble() - 0.5) * 100,
                        Timestamp = currentDate,
                        Strategy = "Historical SMC",
                        Description = "Simulated historical signal"
                    };

                    signals.Add(signal);
                }

                currentDate = currentDate.AddDays(1);
            }

            return await Task.FromResult(signals);
        }

        public async Task SaveBacktestResultAsync(BacktestResult result)
        {
            try
            {
                var backtestJson = JsonSerializer.Serialize(result);
                await _dataContext.BacktestResults.InsertAsync(new BacktestResultEntity
                {
                    Id = Guid.NewGuid(),
                    StrategyId = result.SignalId,
                    Result = backtestJson,
                    CreatedAt = DateTime.UtcNow
                });

                _logger.LogInformation("Saved backtest result to database");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error saving backtest result");
            }
        }

        public async Task<List<BacktestResult>> GetBacktestHistoryAsync()
        {
            try
            {
                var entities = await _dataContext.BacktestResults.GetAllAsync();
                var results = new List<BacktestResult>();

                foreach (var entity in entities)
                {
                    try
                    {
                        var result = JsonSerializer.Deserialize<BacktestResult>(entity.Result);
                        if (result != null)
                            results.Add(result);
                    }
                    catch (Exception ex)
                    {
                        _logger.LogError(ex, $"Error deserializing backtest result {entity.Id}");
                    }
                }

                return results;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error loading backtest history");
                return new List<BacktestResult>();
            }
        }

        private bool ShouldGenerateSignal(TradingStrategy strategy, MarketData currentData, List<MarketData> historicalData)
        {
            // Simple simulation - generate signals based on random probability
            // In a real implementation, this would use the actual strategy logic
            
            var signalProbability = 0.1; // 10% chance per data point
            
            switch (strategy.StrategyType)
            {
                case StrategyType.SmartMoneyConcept:
                    signalProbability = 0.15;
                    break;
                case StrategyType.LiquiditySweep:
                    signalProbability = 0.12;
                    break;
                case StrategyType.Fibonacci:
                    signalProbability = 0.08;
                    break;
                case StrategyType.Breakout:
                    signalProbability = 0.20;
                    break;
            }

            return _random.NextDouble() < signalProbability;
        }

        private TradingSignal GenerateSimulatedSignal(TradingStrategy strategy, MarketData dataPoint)
        {
            var signalType = (SignalType)_random.Next(1, 3);
            var entryPrice = dataPoint.Mid;
            
            decimal stopLoss, takeProfit;
            var riskReward = 1.5m + (decimal)(_random.NextDouble() * 2); // 1.5 to 3.5 RR

            if (signalType == SignalType.Buy)
            {
                stopLoss = entryPrice - (50m + (decimal)(_random.NextDouble() * 50));
                takeProfit = entryPrice + (stopLoss - entryPrice) * riskReward;
            }
            else
            {
                stopLoss = entryPrice + (50m + (decimal)(_random.NextDouble() * 50));
                takeProfit = entryPrice + (entryPrice - stopLoss) * riskReward;
            }

            return new TradingSignal
            {
                Symbol = dataPoint.Symbol,
                SignalType = signalType,
                Strength = (SignalStrength)_random.Next(1, 5),
                EntryPrice = entryPrice,
                StopLoss = stopLoss,
                TakeProfit = takeProfit,
                Timestamp = dataPoint.Timestamp,
                Strategy = strategy.Name,
                Description = $"{strategy.StrategyType} signal"
            };
        }

        private BacktestTrade? ExecuteBacktestTrade(TradingSignal signal, MarketData dataPoint, decimal currentBalance)
        {
            // Simulate trade execution and closure
            var duration = TimeSpan.FromHours(_random.Next(1, 48)); // 1-48 hours
            
            var exitTime = dataPoint.Timestamp.Add(duration);
            var exitPrice = CalculateExitPrice(signal, dataPoint.Mid);
            
            var pnl = CalculatePnL(signal, dataPoint.Mid, exitPrice);
            var isWin = pnl > 0;

            return new BacktestTrade
            {
                EntryTime = dataPoint.Timestamp,
                ExitTime = exitTime,
                Type = signal.SignalType,
                EntryPrice = signal.EntryPrice,
                ExitPrice = exitPrice,
                PnL = pnl,
                IsWin = isWin
            };
        }

        private decimal CalculateExitPrice(TradingSignal signal, decimal currentPrice)
        {
            var random = new Random();
            
            // 60% chance to hit take profit, 40% to hit stop loss (simulating win rate)
            if (random.NextDouble() < 0.6)
            {
                return signal.TakeProfit ?? currentPrice;
            }
            else
            {
                return signal.StopLoss ?? currentPrice;
            }
        }

        private decimal CalculatePnL(TradingSignal signal, decimal entryPrice, decimal exitPrice)
        {
            var pips = Math.Abs(exitPrice - entryPrice);
            var pipValue = signal.SignalType == SignalType.Buy ? pipValue = exitPrice > entryPrice ? pips : -pips 
                                                          : exitPrice < entryPrice ? pips : -pips;
            
            // Convert to dollar PnL (simplified)
            return pipValue * 10; // For XAUUSD
        }
    }

    public class BacktestResultEntity
    {
        public Guid Id { get; set; }
        public Guid StrategyId { get; set; }
        public string Result { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }
}
using TradingPlatform.Core.Models;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace TradingPlatform.Core.Services
{
    public interface IMarketDataService
    {
        bool IsRunning { get; }
        event EventHandler<MarketData> MarketDataUpdated;
        event EventHandler<TickerData> TickerUpdated;

        void Start();
        void Stop();
        Task<MarketData?> GetLatestMarketData(string symbol);
        Task<List<MarketData>> GetHistoricalData(string symbol, DateTime startDate, DateTime endDate);
        Task<decimal> GetAccountBalance();
        Task<decimal> GetEquityBalance();
    }

    public class MarketDataService : IMarketDataService, IDisposable
    {
        private readonly ILogger<MarketDataService> _logger;
        private readonly Timer _marketDataTimer;
        private readonly object _lockObject = new object();
        private readonly Dictionary<string, MarketData> _marketDataCache = new();
        private readonly Random _random = new();

        public bool IsRunning { get; private set; }

        public event EventHandler<MarketData>? MarketDataUpdated;
        public event EventHandler<TickerData>? TickerUpdated;

        public MarketDataService(ILogger<MarketDataService> logger)
        {
            _logger = logger;
            _marketDataTimer = new Timer(UpdateMarketData, null, Timeout.Infinite, Timeout.Infinite);
        }

        public void Start()
        {
            if (IsRunning) return;

            IsRunning = true;
            _logger.LogInformation("Starting market data service");

            // Initialize with default data
            InitializeMarketData();

            // Start updating market data
            _marketDataTimer.Change(TimeSpan.Zero, TimeSpan.FromSeconds(1));

            _logger.LogInformation("Market data service started successfully");
        }

        public void Stop()
        {
            if (!IsRunning) return;

            IsRunning = false;
            _logger.LogInformation("Stopping market data service");

            _marketDataTimer.Change(Timeout.Infinite, Timeout.Infinite);

            _logger.LogInformation("Market data service stopped");
        }

        public async Task<MarketData?> GetLatestMarketData(string symbol)
        {
            lock (_lockObject)
            {
                return _marketDataCache.TryGetValue(symbol, out var data) ? data : null;
            }
        }

        public async Task<List<MarketData>> GetHistoricalData(string symbol, DateTime startDate, DateTime endDate)
        {
            var historicalData = new List<MarketData>();

            // Generate sample historical data
            var currentDate = startDate;
            var basePrice = 2000m;

            while (currentDate <= endDate)
            {
                var data = new MarketData
                {
                    Symbol = symbol,
                    Bid = basePrice + (decimal)(_random.NextDouble() - 0.5) * 50,
                    Ask = basePrice + (decimal)(_random.NextDouble() - 0.5) * 50 + 2m,
                    Volume = _random.Next(100, 10000),
                    DailyHigh = basePrice + 20m,
                    DailyLow = basePrice - 20m,
                    Open = basePrice,
                    Timestamp = currentDate
                };

                historicalData.Add(data);
                currentDate = currentDate.AddHours(1);
            }

            return await Task.FromResult(historicalData);
        }

        public async Task<decimal> GetAccountBalance()
        {
            // Return simulated account balance
            return await Task.FromResult(10000m);
        }

        public async Task<decimal> GetEquityBalance()
        {
            var balance = await GetAccountBalance();
            return await Task.FromResult(balance + _random.Next(-500, 1000));
        }

        private void InitializeMarketData()
        {
            var symbols = new[] { "XAUUSD", "EURUSD", "GBPUSD", "USDJPY" };
            var basePrices = new Dictionary<string, decimal>
            {
                { "XAUUSD", 2000m },
                { "EURUSD", 1.0850m },
                { "GBPUSD", 1.2650m },
                { "USDJPY", 148.50m }
            };

            foreach (var symbol in symbols)
            {
                var basePrice = basePrices[symbol];
                var spread = symbol == "XAUUSD" ? 0.5m : 0.0002m;

                _marketDataCache[symbol] = new MarketData
                {
                    Symbol = symbol,
                    Bid = basePrice - spread / 2,
                    Ask = basePrice + spread / 2,
                    Volume = _random.Next(100, 10000),
                    DailyHigh = basePrice + 50m,
                    DailyLow = basePrice - 50m,
                    Open = basePrice,
                    Timestamp = DateTime.UtcNow
                };
            }
        }

        private async void UpdateMarketData(object? state)
        {
            if (!IsRunning) return;

            try
            {
                var tickers = new List<TickerData>();

                foreach (var symbol in _marketDataCache.Keys.ToList())
                {
                    var data = _marketDataCache[symbol];
                    
                    // Simulate price movement
                    var priceChange = (decimal)(_random.NextDouble() - 0.5) * (data.Spread * 10);
                    data.Bid += priceChange;
                    data.Ask += priceChange;
                    data.Timestamp = DateTime.UtcNow;

                    // Update volume
                    data.Volume += _random.Next(1, 100);

                    // Create ticker data
                    var tickerData = new TickerData
                    {
                        Symbol = symbol,
                        Bid = data.Bid,
                        Ask = data.Ask,
                        Spread = data.Spread,
                        ServerTime = data.Timestamp
                    };

                    tickers.Add(tickerData);

                    // Fire event
                    MarketDataUpdated?.Invoke(this, data);
                    TickerUpdated?.Invoke(this, tickerData);
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error updating market data");
            }
        }

        public void Dispose()
        {
            _marketDataTimer?.Dispose();
        }
    }
}
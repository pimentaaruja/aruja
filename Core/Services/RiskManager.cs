using TradingPlatform.Core.Models;
using TradingPlatform.Core.Enums;

namespace TradingPlatform.Core.Services
{
    public interface IRiskManager
    {
        RiskSettings Settings { get; }
        RiskStatistics Statistics { get; }
        bool IsEngineLocked { get; }
        event EventHandler<RiskSettings> SettingsChanged;
        event EventHandler<RiskStatistics> StatisticsUpdated;
        event EventHandler<string> RiskLimitBreached;

        void UpdateSettings(RiskSettings settings);
        void UpdatePnL(decimal pnl);
        bool CanOpenPosition(decimal riskPercent);
        decimal CalculateLotSize(string symbol, decimal entryPrice, decimal stopLoss, decimal accountSize);
        void ResetDailyLimits();
        void ResetWeeklyLimits();
        void LockEngine();
        void UnlockEngine();
    }

    public class RiskManager : IRiskManager
    {
        private readonly ILogger<RiskManager> _logger;
        private readonly IDataContext _dataContext;
        private readonly object _lockObject = new object();
        private readonly Timer _resetTimer;

        public RiskSettings Settings { get; private set; } = new();
        public RiskStatistics Statistics { get; private set; } = new();
        public bool IsEngineLocked { get; private set; }

        public event EventHandler<RiskSettings>? SettingsChanged;
        public event EventHandler<RiskStatistics>? StatisticsUpdated;
        public event EventHandler<string>? RiskLimitBreached;

        public RiskManager(ILogger<RiskManager> logger, IDataContext dataContext)
        {
            _logger = logger;
            _dataContext = dataContext;
            
            _resetTimer = new Timer(ResetPeriodicLimits, null, TimeSpan.FromHours(1), TimeSpan.FromHours(1));
            
            LoadSettings();
            UpdateStatistics();
        }

        public void UpdateSettings(RiskSettings settings)
        {
            lock (_lockObject)
            {
                Settings = settings;
                Settings.PropertyChanged += OnSettingsPropertyChanged;
                
                // Save to database
                _dataContext.UserSettings.Upsert(new UserSetting { Key = "RiskSettings", Value = JsonSerializer.Serialize(settings) });
                
                _logger.LogInformation("Risk settings updated");
                SettingsChanged?.Invoke(this, settings);
                UpdateStatistics();
            }
        }

        public void UpdatePnL(decimal pnl)
        {
            lock (_lockObject)
            {
                Statistics.DailyPnL += pnl;
                Statistics.WeeklyPnL += pnl;
                Statistics.MonthlyPnL += pnl;

                if (pnl < 0)
                {
                    Statistics.TodayLoss += Math.Abs(pnl);
                    Statistics.WeekLoss += Math.Abs(pnl);
                }

                CheckRiskLimits();
                UpdateStatistics();
            }
        }

        public bool CanOpenPosition(decimal riskPercent)
        {
            lock (_lockObject)
            {
                if (IsEngineLocked || Statistics.IsLocked)
                    return false;

                if (Statistics.DailySignalCount >= Settings.MaxDailySignals)
                    return false;

                if (riskPercent > Settings.RiskPercent)
                    return false;

                if (riskPercent < 0.1m || riskPercent > 5.0m)
                    return false;

                return true;
            }
        }

        public decimal CalculateLotSize(string symbol, decimal entryPrice, decimal stopLoss, decimal accountSize)
        {
            if (!Settings.EnablePositionSizing)
                return Settings.MaxPositionSize;

            var riskAmount = accountSize * (Settings.RiskPercent / 100);
            var priceDifference = Math.Abs(entryPrice - stopLoss);
            
            // Different calculations for different symbols
            decimal lotSize;
            switch (symbol)
            {
                case "XAUUSD":
                    lotSize = riskAmount / (priceDifference * 10);
                    break;
                case "EURUSD":
                case "GBPUSD":
                    lotSize = riskAmount / (priceDifference * 100000);
                    break;
                default:
                    lotSize = riskAmount / (priceDifference * 10);
                    break;
            }

            return Math.Min(lotSize, Settings.MaxPositionSize);
        }

        public void ResetDailyLimits()
        {
            lock (_lockObject)
            {
                Statistics.DailyPnL = 0;
                Statistics.TodayLoss = 0;
                Statistics.DailySignalCount = 0;
                Statistics.CurrentRiskPercent = 0;
                
                CheckRiskLimits();
                UpdateStatistics();
                
                _logger.LogInformation("Daily limits reset");
            }
        }

        public void ResetWeeklyLimits()
        {
            lock (_lockObject)
            {
                Statistics.WeeklyPnL = 0;
                Statistics.WeekLoss = 0;
                
                CheckRiskLimits();
                UpdateStatistics();
                
                _logger.LogInformation("Weekly limits reset");
            }
        }

        public void LockEngine()
        {
            IsEngineLocked = true;
            _logger.LogWarning("Risk manager locked trading engine");
        }

        public void UnlockEngine()
        {
            IsEngineLocked = false;
            _logger.LogInformation("Risk manager unlocked trading engine");
        }

        private void LoadSettings()
        {
            try
            {
                var settingsJson = _dataContext.UserSettings.Get("RiskSettings");
                if (!string.IsNullOrEmpty(settingsJson))
                {
                    Settings = JsonSerializer.Deserialize<RiskSettings>(settingsJson) ?? new RiskSettings();
                }
                else
                {
                    // Save default settings
                    SaveSettings();
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error loading risk settings");
            }
        }

        private void SaveSettings()
        {
            try
            {
                _dataContext.UserSettings.Upsert(new UserSetting 
                { 
                    Key = "RiskSettings", 
                    Value = JsonSerializer.Serialize(Settings) 
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error saving risk settings");
            }
        }

        private void UpdateStatistics()
        {
            Statistics.RiskSettings = Settings;
            StatisticsUpdated?.Invoke(this, Statistics);
        }

        private void CheckRiskLimits()
        {
            if (Settings.LockEngineOnLoss && (Statistics.TodayLoss >= Settings.DailyLossLimit || 
                                              Statistics.WeekLoss >= Settings.WeeklyLossLimit))
            {
                LockEngine();
                RiskLimitBreached?.Invoke(this, "Risk limits breached - engine locked");
            }
            else if (Statistics.TodayLoss >= Settings.DailyLossLimit || 
                     Statistics.WeekLoss >= Settings.WeeklyLossLimit)
            {
                RiskLimitBreached?.Invoke(this, "Risk limits approaching - monitor closely");
            }
        }

        private void OnSettingsPropertyChanged(object? sender, PropertyChangedEventArgs e)
        {
            SaveSettings();
        }

        private async void ResetPeriodicLimits(object? state)
        {
            var now = DateTime.Now;
            
            // Reset daily at midnight
            if (now.Hour == 0 && now.Minute < 5)
            {
                ResetDailyLimits();
            }
            
            // Reset weekly on Monday at midnight
            if (now.DayOfWeek == DayOfWeek.Monday && now.Hour == 0 && now.Minute < 5)
            {
                ResetWeeklyLimits();
            }
        }

        public void Dispose()
        {
            _resetTimer?.Dispose();
        }
    }
}
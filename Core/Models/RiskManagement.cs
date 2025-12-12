using System.ComponentModel;
using TradingPlatform.Core.Enums;

namespace TradingPlatform.Core.Models
{
    public class RiskSettings : INotifyPropertyChanged
    {
        private decimal _riskPercent = 1.0m;
        private decimal _dailyLossLimit = 1000m;
        private decimal _weeklyLossLimit = 5000m;
        private bool _autoStopSignals = true;
        private int _maxDailySignals = 10;
        private decimal _minRiskReward = 1.5m;
        private bool _enablePositionSizing = true;
        private decimal _maxPositionSize = 1.0m;
        private bool _lockEngineOnLoss = false;

        public decimal RiskPercent
        {
            get => _riskPercent;
            set
            {
                _riskPercent = value;
                OnPropertyChanged(nameof(RiskPercent));
            }
        }

        public decimal DailyLossLimit
        {
            get => _dailyLossLimit;
            set
            {
                _dailyLossLimit = value;
                OnPropertyChanged(nameof(DailyLossLimit));
            }
        }

        public decimal WeeklyLossLimit
        {
            get => _weeklyLossLimit;
            set
            {
                _weeklyLossLimit = value;
                OnPropertyChanged(nameof(WeeklyLossLimit));
            }
        }

        public bool AutoStopSignals
        {
            get => _autoStopSignals;
            set
            {
                _autoStopSignals = value;
                OnPropertyChanged(nameof(AutoStopSignals));
            }
        }

        public int MaxDailySignals
        {
            get => _maxDailySignals;
            set
            {
                _maxDailySignals = value;
                OnPropertyChanged(nameof(MaxDailySignals));
            }
        }

        public decimal MinRiskReward
        {
            get => _minRiskReward;
            set
            {
                _minRiskReward = value;
                OnPropertyChanged(nameof(MinRiskReward));
            }
        }

        public bool EnablePositionSizing
        {
            get => _enablePositionSizing;
            set
            {
                _enablePositionSizing = value;
                OnPropertyChanged(nameof(EnablePositionSizing));
            }
        }

        public decimal MaxPositionSize
        {
            get => _maxPositionSize;
            set
            {
                _maxPositionSize = value;
                OnPropertyChanged(nameof(MaxPositionSize));
            }
        }

        public bool LockEngineOnLoss
        {
            get => _lockEngineOnLoss;
            set
            {
                _lockEngineOnLoss = value;
                OnPropertyChanged(nameof(LockEngineOnLoss));
            }
        }

        public event PropertyChangedEventHandler? PropertyChanged;
        protected virtual void OnPropertyChanged(string propertyName)
        {
            PropertyChanged?.Invoke(this, new PropertyChangedEventArgs(propertyName));
        }
    }

    public class PositionSize
    {
        public string Symbol { get; set; } = string.Empty;
        public decimal AccountSize { get; set; }
        public decimal RiskPercent { get; set; }
        public decimal EntryPrice { get; set; }
        public decimal StopLoss { get; set; }
        public decimal RiskAmount => AccountSize * (RiskPercent / 100);
        public decimal PriceDifference => Math.Abs(EntryPrice - StopLoss);
        public decimal LotSize => RiskAmount / (PriceDifference * 10); // For XAUUSD
        public bool IsValid => LotSize > 0 && LotSize <= MaxLotSize;
        public decimal MaxLotSize { get; set; } = 100;
        public string ValidationMessage => IsValid ? "Valid" : "Invalid lot size";
    }

    public class RiskStatistics
    {
        public decimal DailyPnL { get; set; }
        public decimal WeeklyPnL { get; set; }
        public decimal MonthlyPnL { get; set; }
        public decimal TodayLoss { get; set; }
        public decimal WeekLoss { get; set; }
        public int DailySignalCount { get; set; }
        public bool IsLocked => DailyLoss > RiskSettings?.DailyLossLimit || WeekLoss > RiskSettings?.WeeklyLossLimit;
        public RiskSettings? RiskSettings { get; set; }
        public decimal CurrentRiskPercent { get; set; }
        public decimal RemainingRisk => RiskSettings?.RiskPercent - CurrentRiskPercent ?? 0;
        public bool CanTrade => !IsLocked && DailySignalCount < (RiskSettings?.MaxDailySignals ?? 0);
    }
}
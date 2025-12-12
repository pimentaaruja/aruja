using System.ComponentModel;
using TradingPlatform.Core.Enums;

namespace TradingPlatform.Core.Models
{
    public class TradingSignal : INotifyPropertyChanged
    {
        private Guid _id = Guid.NewGuid();
        private SignalType _signalType;
        private SignalStrength _strength;
        private string _symbol = string.Empty;
        private decimal _entryPrice;
        private decimal? _stopLoss;
        private decimal? _takeProfit;
        private DateTime _timestamp = DateTime.UtcNow;
        private string _strategy = string.Empty;
        private string _description = string.Empty;
        private List<string> _confluences = new();
        private bool _isActive = true;
        private decimal _riskReward = 0;
        private Dictionary<string, object> _parameters = new();

        public Guid Id
        {
            get => _id;
            set
            {
                _id = value;
                OnPropertyChanged(nameof(Id));
            }
        }

        public SignalType SignalType
        {
            get => _signalType;
            set
            {
                _signalType = value;
                OnPropertyChanged(nameof(SignalType));
            }
        }

        public SignalStrength Strength
        {
            get => _strength;
            set
            {
                _strength = value;
                OnPropertyChanged(nameof(Strength));
            }
        }

        public string Symbol
        {
            get => _symbol;
            set
            {
                _symbol = value;
                OnPropertyChanged(nameof(Symbol));
            }
        }

        public decimal EntryPrice
        {
            get => _entryPrice;
            set
            {
                _entryPrice = value;
                OnPropertyChanged(nameof(EntryPrice));
                CalculateRiskReward();
            }
        }

        public decimal? StopLoss
        {
            get => _stopLoss;
            set
            {
                _stopLoss = value;
                OnPropertyChanged(nameof(StopLoss));
                CalculateRiskReward();
            }
        }

        public decimal? TakeProfit
        {
            get => _takeProfit;
            set
            {
                _takeProfit = value;
                OnPropertyChanged(nameof(TakeProfit));
                CalculateRiskReward();
            }
        }

        public DateTime Timestamp
        {
            get => _timestamp;
            set
            {
                _timestamp = value;
                OnPropertyChanged(nameof(Timestamp));
            }
        }

        public string Strategy
        {
            get => _strategy;
            set
            {
                _strategy = value;
                OnPropertyChanged(nameof(Strategy));
            }
        }

        public string Description
        {
            get => _description;
            set
            {
                _description = value;
                OnPropertyChanged(nameof(Description));
            }
        }

        public List<string> Confluences
        {
            get => _confluences;
            set
            {
                _confluences = value;
                OnPropertyChanged(nameof(Confluences));
            }
        }

        public bool IsActive
        {
            get => _isActive;
            set
            {
                _isActive = value;
                OnPropertyChanged(nameof(IsActive));
            }
        }

        public decimal RiskReward
        {
            get => _riskReward;
            private set
            {
                _riskReward = value;
                OnPropertyChanged(nameof(RiskReward));
            }
        }

        public Dictionary<string, object> Parameters
        {
            get => _parameters;
            set
            {
                _parameters = value;
                OnPropertyChanged(nameof(Parameters));
            }
        }

        public double WinRate { get; set; }
        public int TotalSignals { get; set; }
        public int WinningSignals { get; set; }

        private void CalculateRiskReward()
        {
            if (StopLoss.HasValue && TakeProfit.HasValue && EntryPrice > 0)
            {
                var risk = Math.Abs(EntryPrice - StopLoss.Value);
                var reward = Math.Abs(TakeProfit.Value - EntryPrice);
                
                if (risk > 0)
                    RiskReward = reward / risk;
            }
        }

        public event PropertyChangedEventHandler? PropertyChanged;
        protected virtual void OnPropertyChanged(string propertyName)
        {
            PropertyChanged?.Invoke(this, new PropertyChangedEventArgs(propertyName));
        }

        public TradingSignal Clone()
        {
            return new TradingSignal
            {
                Id = Guid.NewGuid(),
                SignalType = this.SignalType,
                Strength = this.Strength,
                Symbol = this.Symbol,
                EntryPrice = this.EntryPrice,
                StopLoss = this.StopLoss,
                TakeProfit = this.TakeProfit,
                Strategy = this.Strategy,
                Description = this.Description,
                Confluences = new List<string>(this.Confluences),
                Parameters = new Dictionary<string, object>(this.Parameters),
                WinRate = this.WinRate,
                TotalSignals = this.TotalSignals,
                WinningSignals = this.WinningSignals
            };
        }
    }
}
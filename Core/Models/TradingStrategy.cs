using System.ComponentModel;
using System.Text.Json.Serialization;
using TradingPlatform.Core.Enums;

namespace TradingPlatform.Core.Models
{
    public class TradingStrategy : INotifyPropertyChanged
    {
        private Guid _id = Guid.NewGuid();
        private string _name = string.Empty;
        private StrategyType _strategyType;
        private string _description = string.Empty;
        private bool _isEnabled = true;
        private Dictionary<string, object> _parameters = new();
        private List<StrategyRule> _rules = new();
        private double _winRate;
        private int _totalTrades;
        private int _winningTrades;
        private decimal _totalProfit;
        private decimal _maxDrawdown;

        public Guid Id
        {
            get => _id;
            set
            {
                _id = value;
                OnPropertyChanged(nameof(Id));
            }
        }

        public string Name
        {
            get => _name;
            set
            {
                _name = value;
                OnPropertyChanged(nameof(Name));
            }
        }

        public StrategyType StrategyType
        {
            get => _strategyType;
            set
            {
                _strategyType = value;
                OnPropertyChanged(nameof(StrategyType));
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

        public bool IsEnabled
        {
            get => _isEnabled;
            set
            {
                _isEnabled = value;
                OnPropertyChanged(nameof(IsEnabled));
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

        public List<StrategyRule> Rules
        {
            get => _rules;
            set
            {
                _rules = value;
                OnPropertyChanged(nameof(Rules));
            }
        }

        public double WinRate
        {
            get => _winRate;
            set
            {
                _winRate = value;
                OnPropertyChanged(nameof(WinRate));
            }
        }

        public int TotalTrades
        {
            get => _totalTrades;
            set
            {
                _totalTrades = value;
                OnPropertyChanged(nameof(TotalTrades));
            }
        }

        public int WinningTrades
        {
            get => _winningTrades;
            set
            {
                _winningTrades = value;
                OnPropertyChanged(nameof(WinningTrades));
            }
        }

        public decimal TotalProfit
        {
            get => _totalProfit;
            set
            {
                _totalProfit = value;
                OnPropertyChanged(nameof(TotalProfit));
            }
        }

        public decimal MaxDrawdown
        {
            get => _maxDrawdown;
            set
            {
                _maxDrawdown = value;
                OnPropertyChanged(nameof(MaxDrawdown));
            }
        }

        public event PropertyChangedEventHandler? PropertyChanged;
        protected virtual void OnPropertyChanged(string propertyName)
        {
            PropertyChanged?.Invoke(this, new PropertyChangedEventArgs(propertyName));
        }
    }

    public class StrategyRule
    {
        public string Name { get; set; } = string.Empty;
        public string Condition { get; set; } = string.Empty;
        public string Action { get; set; } = string.Empty;
        public bool IsEnabled { get; set; } = true;
        public double Priority { get; set; }
    }
}
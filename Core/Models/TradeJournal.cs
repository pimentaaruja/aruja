using System.ComponentModel;
using System.Text.Json.Serialization;
using TradingPlatform.Core.Enums;

namespace TradingPlatform.Core.Models
{
    public class TradeJournalEntry : INotifyPropertyChanged
    {
        private Guid _id = Guid.NewGuid();
        private JournalEntryType _entryType = JournalEntryType.Trade;
        private Guid? _signalId;
        private string _title = string.Empty;
        private string _content = string.Empty;
        private DateTime _timestamp = DateTime.UtcNow;
        private List<string> _emotions = new();
        private List<string> _tags = new();
        private List<byte[]> _screenshots = new();
        private string _symbol = string.Empty;
        private SignalType _signalType = SignalType.None;
        private decimal _entryPrice;
        private decimal? _exitPrice;
        private decimal _riskPercent;
        private decimal _rewardPercent;
        private decimal _pnl;
        private bool _isWin;
        private string _notes = string.Empty;

        public Guid Id
        {
            get => _id;
            set
            {
                _id = value;
                OnPropertyChanged(nameof(Id));
            }
        }

        public JournalEntryType EntryType
        {
            get => _entryType;
            set
            {
                _entryType = value;
                OnPropertyChanged(nameof(EntryType));
            }
        }

        public Guid? SignalId
        {
            get => _signalId;
            set
            {
                _signalId = value;
                OnPropertyChanged(nameof(SignalId));
            }
        }

        public string Title
        {
            get => _title;
            set
            {
                _title = value;
                OnPropertyChanged(nameof(Title));
            }
        }

        public string Content
        {
            get => _content;
            set
            {
                _content = value;
                OnPropertyChanged(nameof(Content));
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

        public List<string> Emotions
        {
            get => _emotions;
            set
            {
                _emotions = value;
                OnPropertyChanged(nameof(Emotions));
            }
        }

        public List<string> Tags
        {
            get => _tags;
            set
            {
                _tags = value;
                OnPropertyChanged(nameof(Tags));
            }
        }

        public List<byte[]> Screenshots
        {
            get => _screenshots;
            set
            {
                _screenshots = value;
                OnPropertyChanged(nameof(Screenshots));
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

        public SignalType SignalType
        {
            get => _signalType;
            set
            {
                _signalType = value;
                OnPropertyChanged(nameof(SignalType));
            }
        }

        public decimal EntryPrice
        {
            get => _entryPrice;
            set
            {
                _entryPrice = value;
                OnPropertyChanged(nameof(EntryPrice));
            }
        }

        public decimal? ExitPrice
        {
            get => _exitPrice;
            set
            {
                _exitPrice = value;
                OnPropertyChanged(nameof(ExitPrice));
            }
        }

        public decimal RiskPercent
        {
            get => _riskPercent;
            set
            {
                _riskPercent = value;
                OnPropertyChanged(nameof(RiskPercent));
            }
        }

        public decimal RewardPercent
        {
            get => _rewardPercent;
            set
            {
                _rewardPercent = value;
                OnPropertyChanged(nameof(RewardPercent));
            }
        }

        public decimal PnL
        {
            get => _pnl;
            set
            {
                _pnl = value;
                OnPropertyChanged(nameof(PnL));
            }
        }

        public bool IsWin
        {
            get => _isWin;
            set
            {
                _isWin = value;
                OnPropertyChanged(nameof(IsWin));
            }
        }

        public string Notes
        {
            get => _notes;
            set
            {
                _notes = value;
                OnPropertyChanged(nameof(Notes));
            }
        }

        public decimal RiskReward => RewardPercent > 0 ? RewardPercent / RiskPercent : 0;

        public event PropertyChangedEventHandler? PropertyChanged;
        protected virtual void OnPropertyChanged(string propertyName)
        {
            PropertyChanged?.Invoke(this, new PropertyChangedEventArgs(propertyName));
        }
    }

    public class JournalStatistics
    {
        public int TotalEntries { get; set; }
        public int TradeEntries { get; set; }
        public int WinningTrades { get; set; }
        public int LosingTrades { get; set; }
        public decimal WinRate => TotalTrades > 0 ? (decimal)WinningTrades / TotalTrades * 100 : 0;
        public int TotalTrades => TradeEntries;
        public decimal TotalPnL { get; set; }
        public decimal AverageWin { get; set; }
        public decimal AverageLoss { get; set; }
        public decimal ProfitFactor => AverageLoss > 0 ? Math.Abs(AverageWin / AverageLoss) : 0;
        public Dictionary<string, int> EmotionFrequency { get; set; } = new();
        public Dictionary<string, int> TagFrequency { get; set; } = new();
        public List<decimal> EquityCurve { get; set; } = new();
    }
}
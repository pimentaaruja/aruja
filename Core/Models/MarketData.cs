using System.ComponentModel;
using System.Text.Json.Serialization;

namespace TradingPlatform.Core.Models
{
    public class MarketData : INotifyPropertyChanged
    {
        private string _symbol = string.Empty;
        private decimal _bid;
        private decimal _ask;
        private decimal _spread;
        private DateTime _timestamp = DateTime.UtcNow;
        private decimal _volume;
        private decimal _dailyHigh;
        private decimal _dailyLow;
        private decimal _open;
        private decimal? _previousClose;

        public string Symbol
        {
            get => _symbol;
            set
            {
                _symbol = value;
                OnPropertyChanged(nameof(Symbol));
            }
        }

        public decimal Bid
        {
            get => _bid;
            set
            {
                _bid = value;
                OnPropertyChanged(nameof(Bid));
                CalculateSpread();
            }
        }

        public decimal Ask
        {
            get => _ask;
            set
            {
                _ask = value;
                OnPropertyChanged(nameof(Ask));
                CalculateSpread();
            }
        }

        public decimal Spread
        {
            get => _spread;
            set
            {
                _spread = value;
                OnPropertyChanged(nameof(Spread));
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

        public decimal Volume
        {
            get => _volume;
            set
            {
                _volume = value;
                OnPropertyChanged(nameof(Volume));
            }
        }

        public decimal DailyHigh
        {
            get => _dailyHigh;
            set
            {
                _dailyHigh = value;
                OnPropertyChanged(nameof(DailyHigh));
            }
        }

        public decimal DailyLow
        {
            get => _dailyLow;
            set
            {
                _dailyLow = value;
                OnPropertyChanged(nameof(DailyLow));
            }
        }

        public decimal Open
        {
            get => _open;
            set
            {
                _open = value;
                OnPropertyChanged(nameof(Open));
            }
        }

        public decimal? PreviousClose
        {
            get => _previousClose;
            set
            {
                _previousClose = value;
                OnPropertyChanged(nameof(PreviousClose));
            }
        }

        public decimal Mid => (Bid + Ask) / 2;

        public decimal SpreadPips => Spread * 10000; // For XAUUSD

        private void CalculateSpread()
        {
            Spread = Ask - Bid;
        }

        public event PropertyChangedEventHandler? PropertyChanged;
        protected virtual void OnPropertyChanged(string propertyName)
        {
            PropertyChanged?.Invoke(this, new PropertyChangedEventArgs(propertyName));
        }
    }

    public class TickerData
    {
        public string Symbol { get; set; } = string.Empty;
        public decimal Bid { get; set; }
        public decimal Ask { get; set; }
        public decimal Spread { get; set; }
        public DateTime ServerTime { get; set; } = DateTime.UtcNow;
        public string ServerTimeString => ServerTime.ToString("HH:mm:ss");
        public string SpreadString => Spread.ToString("F5");
    }
}
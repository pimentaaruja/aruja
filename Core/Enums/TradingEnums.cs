namespace TradingPlatform.Core.Enums
{
    public enum SignalType
    {
        Buy,
        Sell,
        None
    }

    public enum SignalStrength
    {
        Weak,
        Medium,
        Strong,
        VeryStrong
    }

    public enum SessionType
    {
        Asian,
        London,
        NewYork,
        Sydney,
        Tokyo
    }

    public enum KillZoneType
    {
        LondonOpen,
        LondonClose,
        NewYorkOpen,
        NewYorkClose
    }

    public enum StrategyType
    {
        SmartMoneyConcept,
        LiquiditySweep,
        Fibonacci,
        Breakout,
        Range,
        Trend,
        Scalping,
        Swing
    }

    public enum JournalEntryType
    {
        Trade,
        Analysis,
        Note
    }

    public enum RiskLevel
    {
        Low,
        Medium,
        High,
        Extreme
    }

    public enum ConfluenceType
    {
        Support,
        Resistance,
        Trendline,
        Fibonacci,
        Volume,
        Momentum,
        Pattern
    }

    public enum OrderStatus
    {
        Pending,
        Open,
        Closed,
        Cancelled
    }
}
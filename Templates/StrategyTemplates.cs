using TradingPlatform.Core.Models;
using TradingPlatform.Core.Enums;

namespace TradingPlatform.Templates
{
    public class StrategyTemplates
    {
        public static List<TradingStrategy> GetXAUUSDBundle()
        {
            return new List<TradingStrategy>
            {
                new TradingStrategy
                {
                    Name = "XAUUSD SMC Pro",
                    StrategyType = StrategyType.SmartMoneyConcept,
                    Description = "Advanced Smart Money Concepts for XAUUSD with liquidity sweeps and order blocks",
                    IsEnabled = true,
                    Parameters = new Dictionary<string, object>
                    {
                        { "MinStrength", 3 },
                        { "MaxSpread", 1.0 },
                        { "MinRR", 1.5 },
                        { "SessionFilter", "London+NY" },
                        { "OrderBlockConfirmation", true },
                        { "LiquiditySweepRequired", true },
                        { "StructureBreakRequired", true },
                        { "MinTouches", 2 },
                        { "MaxHoldingTime", "24h" }
                    },
                    Rules = new List<StrategyRule>
                    {
                        new StrategyRule { Name = "Market Structure", Condition = " BOS confirmed on M15+", Action = " Signal", Priority = 1 },
                        new StrategyRule { Name = "Order Block", Condition = " Fresh OB detected", Action = " Entry Zone", Priority = 2 },
                        new StrategyRule { Name = "Liquidity", Condition = " Sweep of highs/lows", Action = " Reversal", Priority = 3 }
                    }
                },
                new TradingStrategy
                {
                    Name = "XAUUSD Liquidity Hunter",
                    StrategyType = StrategyType.LiquiditySweep,
                    Description = "Specializes in liquidity sweeps and false breakouts",
                    IsEnabled = true,
                    Parameters = new Dictionary<string, object>
                    {
                        { "SweepThreshold", 10.0 },
                        { "RetestBars", 3 },
                        { "MinVolume", 1000.0 },
                        { "SweepConfirmation", true },
                        { "FalseBreakoutPattern", true },
                        { "ReEntryRequired", true }
                    },
                    Rules = new List<StrategyRule>
                    {
                        new StrategyRule { Name = "Liquidity Sweep", Condition = " Sweep above/below S/R", Action = " Wait for retest", Priority = 1 },
                        new StrategyRule { Name = "Rejection", Condition = " Strong wick rejection", Action = " Entry", Priority = 2 },
                        new StrategyRule { Name = "Volume", Condition = " Above average volume", Action = " Confirm signal", Priority = 3 }
                    }
                },
                new TradingStrategy
                {
                    Name = "XAUUSD Fibonacci Master",
                    StrategyType = StrategyType.Fibonacci,
                    Description = "Fibonacci retracement and extension-based entries",
                    IsEnabled = true,
                    Parameters = new Dictionary<string, object>
                    {
                        { "FibLevels", "0.236,0.382,0.5,0.618,0.786" },
                        { "ConfirmationBars", 2 },
                        { "MinTouches", 2 },
                        { "ExtensionTargets", "1.272,1.414,1.618" },
                        { "TrendConfirmation", true }
                    },
                    Rules = new List<StrategyRule>
                    {
                        new StrategyRule { Name = "Fib Level", Condition = " Price at Fib level", Action = " Watch for rejection", Priority = 1 },
                        new StrategyRule { Name = "Confluence", Condition = " Multiple Fib levels", Action = " Strong zone", Priority = 2 },
                        new StrategyRule { Name = "Entry", Condition = " Reversal pattern", Action = " Take position", Priority = 3 }
                    }
                },
                new TradingStrategy
                {
                    Name = "XAUUSD Breakout Beast",
                    StrategyType = StrategyType.Breakout,
                    Description = "High probability breakouts with volume confirmation",
                    IsEnabled = true,
                    Parameters = new Dictionary<string, object>
                    {
                        { "BreakoutPeriod", 20 },
                        { "VolumeMultiplier", 1.5 },
                        { "StopBuffer", 5.0 },
                        { "ConfirmationTime", "2h" },
                        { "MinRange", 50.0 }
                    },
                    Rules = new List<StrategyRule>
                    {
                        new StrategyRule { Name = "Range Bound", Condition = " Price consolidating", Action = " Watch for break", Priority = 1 },
                        new StrategyRule { Name = "Volume Break", Condition = " Volume above threshold", Action = " Confirm break", Priority = 2 },
                        new StrategyRule { Name = "Follow Through", Condition = " Sustained momentum", Action = " Enter trade", Priority = 3 }
                    }
                },
                new TradingStrategy
                {
                    Name = "XAUUSD Range Rider",
                    StrategyType = StrategyType.Range,
                    Description = "Range trading between support and resistance",
                    IsEnabled = true,
                    Parameters = new Dictionary<string, object>
                    {
                        { "RangePeriod", 50 },
                        { "OscillationMin", 3 },
                        { "MeanReversion", true },
                        { "BoundaryStrength", "Strong" },
                        { "BounceConfirmation", true }
                    },
                    Rules = new List<StrategyRule>
                    {
                        new StrategyRule { Name = "Range Identification", Condition = " Clear S/R levels", Action = " Mark boundaries", Priority = 1 },
                        new StrategyRule { Name = "Edge Test", Condition = " Price at range edge", Action = " Watch for reaction", Priority = 2 },
                        new StrategyRule { Name = "Mean Reversion", Condition = " Reversal signal", Action = " Enter opposite", Priority = 3 }
                    }
                },
                new TradingStrategy
                {
                    Name = "XAUUSD Trend Follower",
                    StrategyType = StrategyType.Trend,
                    Description = "Multi-timeframe trend following system",
                    IsEnabled = true,
                    Parameters = new Dictionary<string, object>
                    {
                        { "FastMA", 21 },
                        { "SlowMA", 50 },
                        { "ConfirmationMA", 200 },
                        { "TrendStrength", 0.7 },
                        { "HigherTimeframeTrend", true }
                    },
                    Rules = new List<StrategyRule>
                    {
                        new StrategyRule { Name = "Trend Alignment", Condition = " All MAs aligned", Action = " Trend direction", Priority = 1 },
                        new StrategyRule { Name = "HTF Confirmation", Condition = " Higher TF agrees", Action = " Strong signal", Priority = 2 },
                        new StrategyRule { Name = "Pullback Entry", Condition = " Price pulls back", Action = " Enter trend", Priority = 3 }
                    }
                },
                new TradingStrategy
                {
                    Name = "XAUUSD Scalp Ninja",
                    StrategyType = StrategyType.Scalping,
                    Description = "Quick scalping entries with tight stops",
                    IsEnabled = true,
                    Parameters = new Dictionary<string, object>
                    {
                        { "TimeFrame", "M1" },
                        { "MaxHolding", "5min" },
                        { "TargetPips", 5 },
                        { "StopPips", 3 },
                        { "FastExecution", true }
                    },
                    Rules = new List<StrategyRule>
                    {
                        new StrategyRule { Name = "Quick Setup", Condition = " Fast signal formation", Action = " Rapid entry", Priority = 1 },
                        new StrategyRule { Name = "Tight Stop", Condition = " Near entry level", Action = " Risk management", Priority = 2 },
                        new StrategyRule { Name = "Quick Exit", Condition = " Target reached", Action = " Take profit", Priority = 3 }
                    }
                },
                new TradingStrategy
                {
                    Name = "XAUUSD Swing King",
                    StrategyType = StrategyType.Swing,
                    Description = "Multi-day swing trading system",
                    IsEnabled = true,
                    Parameters = new Dictionary<string, object>
                    {
                        { "EntryTimeFrame", "H4" },
                        { "ConfirmationTimeFrame", "D1" },
                        { "MinSwingSize", 50 },
                        { "R_Ratio", 3.0 },
                        { "WeeklyBias", true }
                    },
                    Rules = new List<StrategyRule>
                    {
                        new StrategyRule { Name = "Weekly Bias", Condition = " Direction established", Action = " Trade with bias", Priority = 1 },
                        new StrategyRule { Name = "Setup Formation", Condition = " H4 setup triggers", Action = " Prepare entry", Priority = 2 },
                        new StrategyRule { Name = "Hold for Swing", Condition = " Major move expected", Action = " Extended hold", Priority = 3 }
                    }
                }
            };
        }
    }
}
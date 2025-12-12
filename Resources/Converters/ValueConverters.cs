using System.Globalization;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Data;
using TradingPlatform.Core.Enums;

namespace TradingPlatform.Resources.Converters
{
    public class BoolToToggleTextConverter : IValueConverter
    {
        public object Convert(object value, Type targetType, object parameter, string language)
        {
            if (value is bool isRunning)
                return isRunning ? "⏸️ Stop Engine" : "▶️ Start Engine";
            return "▶️ Start Engine";
        }

        public object ConvertBack(object value, Type targetType, object parameter, string language)
        {
            throw new NotImplementedException();
        }
    }

    public class DecimalToPriceStringConverter : IValueConverter
    {
        public object Convert(object value, Type targetType, object parameter, string language)
        {
            if (value is decimal price)
                return price.ToString("F2");
            return "0.00";
        }

        public object ConvertBack(object value, Type targetType, object parameter, string language)
        {
            if (decimal.TryParse(value?.ToString(), out var result))
                return result;
            return 0m;
        }
    }

    public class DecimalToSpreadStringConverter : IValueConverter
    {
        public object Convert(object value, Type targetType, object parameter, string language)
        {
            if (value is decimal spread)
                return $"Spread: {spread:F2}";
            return "Spread: 0.00";
        }

        public object ConvertBack(object value, Type targetType, object parameter, string language)
        {
            throw new NotImplementedException();
        }
    }

    public class IntToStringConverter : IValueConverter
    {
        public object Convert(object value, Type targetType, object parameter, string language)
        {
            if (value is int intValue)
                return intValue.ToString();
            return "0";
        }

        public object ConvertBack(object value, Type targetType, object parameter, string language)
        {
            if (int.TryParse(value?.ToString(), out var result))
                return result;
            return 0;
        }
    }

    public class DecimalToCurrencyStringConverter : IValueConverter
    {
        public object Convert(object value, Type targetType, object parameter, string language)
        {
            if (value is decimal currency)
                return currency.ToString("C2");
            return "$0.00";
        }

        public object ConvertBack(object value, Type targetType, object parameter, string language)
        {
            if (decimal.TryParse(value?.ToString().Replace("$", "").Replace(",", ""), out var result))
                return result;
            return 0m;
        }
    }

    public class NullToBoolConverter : IValueConverter
    {
        public object Convert(object value, Type targetType, object parameter, string language)
        {
            return value != null;
        }

        public object ConvertBack(object value, Type targetType, object parameter, string language)
        {
            throw new NotImplementedException();
        }
    }

    public class NullToVisibilityConverter : IValueConverter
    {
        public object Convert(object value, Type targetType, object parameter, string language)
        {
            return value != null ? Visibility.Visible : Visibility.Collapsed;
        }

        public object ConvertBack(object value, Type targetType, object parameter, string language)
        {
            throw new NotImplementedException();
        }
    }

    public class BoolToVisibilityConverter : IValueConverter
    {
        public object Convert(object value, Type targetType, object parameter, string language)
        {
            if (value is bool boolValue)
                return boolValue ? Visibility.Visible : Visibility.Collapsed;
            return Visibility.Collapsed;
        }

        public object ConvertBack(object value, Type targetType, object parameter, string language)
        {
            throw new NotImplementedException();
        }
    }

    public class BoolToResultConverter : IValueConverter
    {
        public object Convert(object value, Type targetType, object parameter, string language)
        {
            if (value is bool isWin)
                return isWin ? "WIN" : "LOSS";
            return "UNKNOWN";
        }

        public object ConvertBack(object value, Type targetType, object parameter, string language)
        {
            throw new NotImplementedException();
        }
    }

    public class BoolToEnabledColorConverter : IValueConverter
    {
        public object Convert(object value, Type targetType, object parameter, string language)
        {
            if (value is bool isEnabled)
                return isEnabled ? "#28A745" : "#6C757D"; // Green or Gray
            return "#6C757D";
        }

        public object ConvertBack(object value, Type targetType, object parameter, string language)
        {
            throw new NotImplementedException();
        }
    }

    public class BoolToEnabledTextConverter : IValueConverter
    {
        public object Convert(object value, Type targetType, object parameter, string language)
        {
            if (value is bool isEnabled)
                return isEnabled ? "ENABLED" : "DISABLED";
            return "DISABLED";
        }

        public object ConvertBack(object value, Type targetType, object parameter, string language)
        {
            throw new NotImplementedException();
        }
    }

    public class BoolToSuccessColorConverter : IValueConverter
    {
        public object Convert(object value, Type targetType, object parameter, string language)
        {
            if (value is bool isSuccess)
                return isSuccess ? "#28A745" : "#DC3545"; // Green or Red
            return "#DC3545";
        }

        public object ConvertBack(object value, Type targetType, object parameter, string language)
        {
            throw new NotImplementedException();
        }
    }

    public class BoolToYesNoConverter : IValueConverter
    {
        public object Convert(object value, Type targetType, object parameter, string language)
        {
            if (value is bool boolValue)
                return boolValue ? "YES" : "NO";
            return "NO";
        }

        public object ConvertBack(object value, Type targetType, object parameter, string language)
        {
            throw new NotImplementedException();
        }
    }

    public class DecimalToColorConverter : IValueConverter
    {
        public object Convert(object value, Type targetType, object parameter, string language)
        {
            if (value is decimal decimalValue)
            {
                if (decimalValue > 0) return "#28A745"; // Green for profit
                if (decimalValue < 0) return "#DC3545"; // Red for loss
                return "#6C757D"; // Gray for break-even
            }
            return "#6C757D";
        }

        public object ConvertBack(object value, Type targetType, object parameter, string language)
        {
            throw new NotImplementedException();
        }
    }

    public class DecimalToRiskColorConverter : IValueConverter
    {
        public object Convert(object value, Type targetType, object parameter, string language)
        {
            if (value is decimal riskPercent)
            {
                if (riskPercent >= 0.8m) return "#DC3545"; // Red for high risk
                if (riskPercent >= 0.6m) return "#FFC107"; // Yellow for medium risk
                if (riskPercent >= 0.4m) return "#17A2B8"; // Blue for low-medium risk
                return "#28A745"; // Green for low risk
            }
            return "#28A745";
        }

        public object ConvertBack(object value, Type targetType, object parameter, string language)
        {
            throw new NotImplementedException();
        }
    }

    public class SignalTypeToColorConverter : IValueConverter
    {
        public object Convert(object value, Type targetType, object parameter, string language)
        {
            if (value is SignalType signalType)
            {
                return signalType switch
                {
                    SignalType.Buy => "#28A745", // Green
                    SignalType.Sell => "#DC3545", // Red
                    _ => "#6C757D" // Gray
                };
            }
            return "#6C757D";
        }

        public object ConvertBack(object value, Type targetType, object parameter, string language)
        {
            throw new NotImplementedException();
        }
    }

    public class StrategyTypeToColorConverter : IValueConverter
    {
        public object Convert(object value, Type targetType, object parameter, string language)
        {
            if (value is StrategyType strategyType)
            {
                return strategyType switch
                {
                    StrategyType.SmartMoneyConcept => "#FFD700", // Gold
                    StrategyType.LiquiditySweep => "#17A2B8", // Blue
                    StrategyType.Fibonacci => "#6F42C1", // Purple
                    StrategyType.Breakout => "#FD7E14", // Orange
                    StrategyType.Range => "#20C997", // Teal
                    StrategyType.Trend => "#495057", // Dark gray
                    StrategyType.Scalping => "#E83E8C", // Pink
                    StrategyType.Swing => "#007BFF", // Blue
                    _ => "#6C757D"
                };
            }
            return "#6C757D";
        }

        public object ConvertBack(object value, Type targetType, object parameter, string language)
        {
            throw new NotImplementedException();
        }
    }

    public class JournalEntryTypeToColorConverter : IValueConverter
    {
        public object Convert(object value, Type targetType, object parameter, string language)
        {
            if (value is JournalEntryType entryType)
            {
                return entryType switch
                {
                    JournalEntryType.Trade => "#28A745", // Green
                    JournalEntryType.Analysis => "#17A2B8", // Blue
                    JournalEntryType.Note => "#6C757D", // Gray
                    _ => "#6C757D"
                };
            }
            return "#6C757D";
        }

        public object ConvertBack(object value, Type targetType, object parameter, string language)
        {
            throw new NotImplementedException();
        }
    }

    public class NullableToStringConverter : IValueConverter
    {
        public object Convert(object value, Type targetType, object parameter, string language)
        {
            return value?.ToString() ?? "";
        }

        public object ConvertBack(object value, Type targetType, object parameter, string language)
        {
            throw new NotImplementedException();
        }
    }

    public class BoolToLockTextConverter : IValueConverter
    {
        public object Convert(object value, Type targetType, object parameter, string language)
        {
            if (value is bool isLocked)
                return isLocked ? "🔓 Unlock Engine" : "🔒 Lock Engine";
            return "🔒 Lock Engine";
        }

        public object ConvertBack(object value, Type targetType, object parameter, string language)
        {
            throw new NotImplementedException();
        }
    }

    public class DateTimeToStringConverter : IValueConverter
    {
        public object Convert(object value, Type targetType, object parameter, string language)
        {
            if (value is DateTime dateTime)
                return dateTime.ToString("HH:mm:ss");
            return "";
        }

        public object ConvertBack(object value, Type targetType, object parameter, string language)
        {
            throw new NotImplementedException();
        }
    }

    public class StringToCalculatorVisibilityConverter : IValueConverter
    {
        public object Convert(object value, Type targetType, object parameter, string language)
        {
            if (value is string toolName)
                return toolName == "Calculator" ? Visibility.Visible : Visibility.Collapsed;
            return Visibility.Collapsed;
        }

        public object ConvertBack(object value, Type targetType, object parameter, string language)
        {
            throw new NotImplementedException();
        }
    }

    public class StringToConverterVisibilityConverter : IValueConverter
    {
        public object Convert(object value, Type targetType, object parameter, string language)
        {
            if (value is string toolName)
                return toolName == "Currency Converter" ? Visibility.Visible : Visibility.Collapsed;
            return Visibility.Collapsed;
        }

        public object ConvertBack(object value, Type targetType, object parameter, string language)
        {
            throw new NotImplementedException();
        }
    }

    public class StringToCalendarVisibilityConverter : IValueConverter
    {
        public object Convert(object value, Type targetType, object parameter, string language)
        {
            if (value is string toolName)
                return toolName == "Economic Calendar" ? Visibility.Visible : Visibility.Collapsed;
            return Visibility.Collapsed;
        }

        public object ConvertBack(object value, Type targetType, object parameter, string language)
        {
            throw new NotImplementedException();
        }
    }
}
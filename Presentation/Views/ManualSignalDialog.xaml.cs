using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using TradingPlatform.Core.Models;
using TradingPlatform.Core.Enums;
using System.Collections.Generic;

namespace TradingPlatform.Presentation.Views
{
    public sealed partial class ManualSignalDialog : ContentDialog
    {
        public TradingSignal? Signal { get; private set; }

        public ManualSignalDialog()
        {
            this.InitializeComponent();
            
            // Set default values
            SymbolComboBox.SelectedIndex = 0;
            SignalTypeComboBox.SelectedIndex = 0;
            StrengthComboBox.SelectedIndex = 1;
        }

        public ManualSignalDialog(TradingSignal signal)
        {
            this.InitializeComponent();
            
            // Populate with existing signal data
            SymbolComboBox.SelectedItem = signal.Symbol;
            SignalTypeComboBox.SelectedItem = signal.SignalType;
            StrengthComboBox.SelectedItem = signal.Strength;
            EntryPriceTextBox.Text = signal.EntryPrice.ToString();
            StopLossTextBox.Text = signal.StopLoss?.ToString() ?? "";
            TakeProfitTextBox.Text = signal.TakeProfit?.ToString() ?? "";
            StrategyTextBox.Text = signal.Strategy;
            DescriptionTextBox.Text = signal.Description;
        }

        public static List<string> GetAvailableSymbols()
        {
            return new List<string> { "XAUUSD", "EURUSD", "GBPUSD", "USDJPY" };
        }

        public static List<SignalType> GetSignalTypes()
        {
            return new List<SignalType> { SignalType.Buy, SignalType.Sell };
        }

        public static List<SignalStrength> GetSignalStrengths()
        {
            return new List<SignalStrength> 
            { 
                SignalStrength.Weak,
                SignalStrength.Medium,
                SignalStrength.Strong,
                SignalStrength.VeryStrong
            };
        }

        private void CreateButton_Click(ContentDialog sender, ContentDialogButtonClickEventArgs args)
        {
            if (ValidateInput())
            {
                Signal = new TradingSignal
                {
                    Symbol = SymbolComboBox.SelectedItem?.ToString() ?? "XAUUSD",
                    SignalType = (SignalType)SignalTypeComboBox.SelectedItem,
                    Strength = (SignalStrength)StrengthComboBox.SelectedItem,
                    EntryPrice = decimal.Parse(EntryPriceTextBox.Text),
                    StopLoss = decimal.TryParse(StopLossTextBox.Text, out var sl) ? sl : null,
                    TakeProfit = decimal.TryParse(TakeProfitTextBox.Text, out var tp) ? tp : null,
                    Strategy = StrategyTextBox.Text,
                    Description = DescriptionTextBox.Text,
                    Confluences = ParseConfluences(ConfluencesTextBox.Text)
                };
            }
            else
            {
                args.Cancel = true; // Prevent dialog closing if validation fails
            }
        }

        private bool ValidateInput()
        {
            if (!decimal.TryParse(EntryPriceTextBox.Text, out var entryPrice) || entryPrice <= 0)
            {
                ShowError("Please enter a valid entry price.");
                return false;
            }

            if (!string.IsNullOrEmpty(StopLossTextBox.Text) && !decimal.TryParse(StopLossTextBox.Text, out var stopLoss))
            {
                ShowError("Please enter a valid stop loss price or leave blank.");
                return false;
            }

            if (!string.IsNullOrEmpty(TakeProfitTextBox.Text) && !decimal.TryParse(TakeProfitTextBox.Text, out var takeProfit))
            {
                ShowError("Please enter a valid take profit price or leave blank.");
                return false;
            }

            if (string.IsNullOrEmpty(StrategyTextBox.Text))
            {
                ShowError("Please enter a strategy name.");
                return false;
            }

            return true;
        }

        private void ShowError(string message)
        {
            ErrorTextBlock.Text = message;
            ErrorTextBlock.Visibility = Visibility.Visible;
        }

        private List<string> ParseConfluences(string confluencesText)
        {
            if (string.IsNullOrEmpty(confluencesText))
                return new List<string>();

            return confluencesText.Split(',')
                .Select(s => s.Trim())
                .Where(s => !string.IsNullOrEmpty(s))
                .ToList();
        }

        private void EntryPriceTextBox_TextChanged(object sender, TextChangedEventArgs e)
        {
            CalculateRiskReward();
        }

        private void StopLossTextBox_TextChanged(object sender, TextChangedEventArgs e)
        {
            CalculateRiskReward();
        }

        private void TakeProfitTextBox_TextChanged(object sender, TextChangedEventArgs e)
        {
            CalculateRiskReward();
        }

        private void CalculateRiskReward()
        {
            if (decimal.TryParse(EntryPriceTextBox.Text, out var entry) &&
                decimal.TryParse(StopLossTextBox.Text, out var stopLoss) &&
                decimal.TryParse(TakeProfitTextBox.Text, out var takeProfit) &&
                stopLoss != 0 && takeProfit != 0)
            {
                var risk = Math.Abs(entry - stopLoss);
                var reward = Math.Abs(takeProfit - entry);
                
                if (risk > 0)
                {
                    var rr = reward / risk;
                    RiskRewardTextBlock.Text = $"R:R = {rr:F2}";
                    RiskRewardTextBlock.Visibility = Visibility.Visible;
                }
            }
            else
            {
                RiskRewardTextBlock.Visibility = Visibility.Collapsed;
            }
        }
    }
}
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using TradingPlatform.Presentation.ViewModels;

namespace TradingPlatform.Presentation.Views
{
    public sealed partial class RiskView : UserControl
    {
        public RiskViewModel ViewModel { get; }

        public RiskView(RiskViewModel viewModel)
        {
            this.InitializeComponent();
            ViewModel = viewModel;
            
            DataContext = ViewModel;
        }

        private void RiskSlider_ValueChanged(object sender, RangeBaseValueChangedEventArgs e)
        {
            if (sender is Slider slider)
            {
                ViewModel.UpdateRiskPercentCommand?.Execute(slider.Value);
            }
        }

        private void SymbolComboBox_SelectionChanged(object sender, SelectionChangedEventArgs e)
        {
            if (sender is ComboBox comboBox && comboBox.SelectedItem is string selectedSymbol)
            {
                ViewModel.SelectedSymbol = selectedSymbol;
            }
        }

        private void CalculatePositionButton_Click(object sender, RoutedEventArgs e)
        {
            ViewModel.CalculatePositionSizeCommand?.Execute(null);
        }

        private void LoadCurrentPricesButton_Click(object sender, RoutedEventArgs e)
        {
            ViewModel.LoadCurrentPricesCommand?.Execute(null);
        }

        private void ResetDailyButton_Click(object sender, RoutedEventArgs e)
        {
            ViewModel.ResetDailyLimitsCommand?.Execute(null);
        }

        private void ResetWeeklyButton_Click(object sender, RoutedEventArgs e)
        {
            ViewModel.ResetWeeklyLimitsCommand?.Execute(null);
        }

        private void LockEngineButton_Click(object sender, RoutedEventArgs e)
        {
            ViewModel.LockEngineCommand?.Execute(null);
        }

        private void ApplyConservativeButton_Click(object sender, RoutedEventArgs e)
        {
            ViewModel.ApplyPresetRiskCommand?.Execute(null);
        }

        private void ApplyAggressiveButton_Click(object sender, RoutedEventArgs e)
        {
            ViewModel.ApplyAggressiveRiskCommand?.Execute(null);
        }

        private void EntryPriceTextBox_TextChanged(object sender, TextChangedEventArgs e)
        {
            if (sender is TextBox textBox && decimal.TryParse(textBox.Text, out var price))
            {
                ViewModel.EntryPrice = price;
            }
        }

        private void StopLossTextBox_TextChanged(object sender, TextChangedEventArgs e)
        {
            if (sender is TextBox textBox && decimal.TryParse(textBox.Text, out var stopLoss))
            {
                ViewModel.StopLoss = stopLoss;
            }
        }

        private void AccountSizeTextBox_TextChanged(object sender, TextChangedEventArgs e)
        {
            if (sender is TextBox textBox && decimal.TryParse(textBox.Text, out var accountSize))
            {
                ViewModel.AccountSize = accountSize;
            }
        }
    }
}
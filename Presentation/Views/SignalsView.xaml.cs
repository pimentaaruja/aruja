using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Data;
using TradingPlatform.Presentation.ViewModels;
using TradingPlatform.Core.Enums;

namespace TradingPlatform.Presentation.Views
{
    public sealed partial class SignalsView : UserControl
    {
        public SignalsViewModel ViewModel { get; }

        public SignalsView(SignalsViewModel viewModel)
        {
            this.InitializeComponent();
            ViewModel = viewModel;
            
            // Set up data context
            DataContext = ViewModel;
        }

        private void CreateSignalButton_Click(object sender, RoutedEventArgs e)
        {
            ViewModel.CreateManualSignalCommand?.Execute(null);
        }

        private void EditSignalButton_Click(object sender, RoutedEventArgs e)
        {
            ViewModel.EditSelectedSignalCommand?.Execute(null);
        }

        private void BacktestButton_Click(object sender, RoutedEventArgs e)
        {
            ViewModel.BacktestSelectedSignalCommand?.Execute(null);
        }

        private void RefreshButton_Click(object sender, RoutedEventArgs e)
        {
            ViewModel.RefreshSignalsCommand?.Execute(null);
        }

        private void SignalsGrid_SelectionChanged(object sender, SelectionChangedEventArgs e)
        {
            if (sender is DataGrid dataGrid)
            {
                ViewModel.SelectedSignal = dataGrid.SelectedItem as TradingPlatform.Core.Models.TradingSignal;
            }
        }

        private void FilterTypeComboBox_SelectionChanged(object sender, SelectionChangedEventArgs e)
        {
            if (sender is ComboBox comboBox && comboBox.SelectedItem is SignalType selectedType)
            {
                ViewModel.FilterType = selectedType;
            }
        }

        private void SymbolComboBox_SelectionChanged(object sender, SelectionChangedEventArgs e)
        {
            if (sender is ComboBox comboBox && comboBox.SelectedItem is string selectedSymbol)
            {
                ViewModel.SelectedSymbol = selectedSymbol;
            }
        }
    }
}
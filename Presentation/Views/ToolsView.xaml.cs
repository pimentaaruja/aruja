using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using TradingPlatform.Presentation.ViewModels;

namespace TradingPlatform.Presentation.Views
{
    public sealed partial class ToolsView : UserControl
    {
        public ToolsViewModel ViewModel { get; }

        public ToolsView(ToolsViewModel viewModel)
        {
            this.InitializeComponent();
            ViewModel = viewModel;
            
            DataContext = ViewModel;
        }

        private void ToolsList_SelectionChanged(object sender, SelectionChangedEventArgs e)
        {
            if (sender is ListView listView && listView.SelectedItem is string selectedTool)
            {
                ViewModel.SelectToolCommand?.Execute(selectedTool);
            }
        }

        private void CalculatorButton_Click(object sender, RoutedEventArgs e)
        {
            if (sender is Button button && button.Tag is string input)
            {
                ViewModel.CalculatorInputCommand?.Execute(input);
            }
        }

        private void ConvertCurrencyButton_Click(object sender, RoutedEventArgs e)
        {
            ViewModel.ConvertCurrencyCommand?.Execute(null);
        }

        private void OpenEconomicCalendarButton_Click(object sender, RoutedEventArgs e)
        {
            ViewModel.OpenEconomicCalendarCommand?.Execute(null);
        }
    }
}
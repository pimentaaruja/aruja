using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using TradingPlatform.Presentation.ViewModels;

namespace TradingPlatform.Presentation.Views
{
    public sealed partial class StrategiesView : UserControl
    {
        public StrategiesViewModel ViewModel { get; }

        public StrategiesView(StrategiesViewModel viewModel)
        {
            this.InitializeComponent();
            ViewModel = viewModel;
            
            DataContext = ViewModel;
        }

        private void CreateStrategyButton_Click(object sender, RoutedEventArgs e)
        {
            ViewModel.CreateStrategyCommand?.Execute(null);
        }

        private void EditStrategyButton_Click(object sender, RoutedEventArgs e)
        {
            ViewModel.EditSelectedStrategyCommand?.Execute(null);
        }

        private void DeleteStrategyButton_Click(object sender, RoutedEventArgs e)
        {
            ViewModel.DeleteSelectedStrategyCommand?.Execute(null);
        }

        private void ToggleEnabledButton_Click(object sender, RoutedEventArgs e)
        {
            ViewModel.ToggleStrategyEnabledCommand?.Execute(null);
        }

        private void RunBacktestButton_Click(object sender, RoutedEventArgs e)
        {
            ViewModel.RunBacktestCommand?.Execute(null);
        }

        private void LoadBundleButton_Click(object sender, RoutedEventArgs e)
        {
            ViewModel.LoadBundleStrategiesCommand?.Execute(null);
        }

        private void ExportStrategyButton_Click(object sender, RoutedEventArgs e)
        {
            ViewModel.ExportStrategyCommand?.Execute(null);
        }

        private void StrategiesGrid_SelectionChanged(object sender, SelectionChangedEventArgs e)
        {
            if (sender is DataGrid dataGrid)
            {
                ViewModel.SelectedStrategy = dataGrid.SelectedItem as TradingPlatform.Core.Models.TradingStrategy;
            }
        }
    }
}
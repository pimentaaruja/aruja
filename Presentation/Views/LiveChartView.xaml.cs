using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Data;
using OxyPlot;
using TradingPlatform.Presentation.ViewModels;

namespace TradingPlatform.Presentation.Views
{
    public sealed partial class LiveChartView : UserControl
    {
        public LiveChartViewModel ViewModel { get; }

        public LiveChartView(LiveChartViewModel viewModel)
        {
            this.InitializeComponent();
            ViewModel = viewModel;
            
            DataContext = ViewModel;
            
            // Set up plot model binding
            PriceChart.SetBinding(PlotView.ModelProperty, 
                new Binding(nameof(ViewModel.PriceChartModel)) { Mode = BindingMode.OneWay });
            VolumeChart.SetBinding(PlotView.ModelProperty, 
                new Binding(nameof(ViewModel.VolumeChartModel)) { Mode = BindingMode.OneWay });
        }

        private void SymbolComboBox_SelectionChanged(object sender, SelectionChangedEventArgs e)
        {
            if (sender is ComboBox comboBox && comboBox.SelectedItem is string selectedSymbol)
            {
                ViewModel.SelectedSymbol = selectedSymbol;
            }
        }

        private void TimeFrameComboBox_SelectionChanged(object sender, SelectionChangedEventArgs e)
        {
            if (sender is ComboBox comboBox && comboBox.SelectedItem is TimeFrame selectedTimeFrame)
            {
                ViewModel.SelectedTimeFrame = selectedTimeFrame;
            }
        }

        private void RefreshChartButton_Click(object sender, RoutedEventArgs e)
        {
            ViewModel.RefreshChartCommand?.Execute(null);
        }

        private void LoadHistoricalButton_Click(object sender, RoutedEventArgs e)
        {
            ViewModel.LoadHistoricalDataCommand?.Execute(null);
        }

        private void VolumeToggle_Toggled(object sender, RoutedEventArgs e)
        {
            if (sender is ToggleSwitch toggleSwitch)
            {
                ViewModel.ShowVolume = toggleSwitch.IsOn;
            }
        }

        private void SignalsToggle_Toggled(object sender, RoutedEventArgs e)
        {
            if (sender is ToggleSwitch toggleSwitch)
            {
                ViewModel.ShowSignals = toggleSwitch.IsOn;
            }
        }
    }
}
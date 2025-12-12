using Microsoft.Extensions.DependencyInjection;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Input;
using Microsoft.UI.Xaml.Media;
using TradingPlatform.Core.Services;
using TradingPlatform.Presentation.ViewModels;
using Windows.Foundation;

namespace TradingPlatform.Presentation.Views
{
    public sealed partial class MainWindow : Window
    {
        public MainViewModel ViewModel { get; }

        private readonly Dictionary<string, FrameworkElement> _tabViews = new();

        public MainWindow(MainViewModel viewModel)
        {
            this.InitializeComponent();
            ViewModel = viewModel;
            
            // Set up window properties
            Title = ViewModel.AppTitle;
            ExtendsContentIntoTitleBar = true;
            SetTitleBar(AppTitleBar);
            
            // Create tab views
            CreateTabViews();
            
            // Subscribe to ViewModel events
            ViewModel.PropertyChanged += OnViewModelPropertyChanged;
            
            // Initial load
            LoadActiveTabView();
        }

        private void CreateTabViews()
        {
            // Create instances of view models and their corresponding views
            var services = ((App)Application.Current).Services;
            
            if (services != null)
            {
                // Signals Tab
                var signalsViewModel = services.GetRequiredService<SignalsViewModel>();
                var signalsView = new SignalsView(signalsViewModel);
                _tabViews["Signals"] = signalsView;
                
                // Live Chart Tab
                var chartViewModel = services.GetRequiredService<LiveChartViewModel>();
                var chartView = new LiveChartView(chartViewModel);
                _tabViews["Live Chart"] = chartView;
                
                // Strategies Tab
                var strategiesViewModel = services.GetRequiredService<StrategiesViewModel>();
                var strategiesView = new StrategiesView(strategiesViewModel);
                _tabViews["Strategies"] = strategiesView;
                
                // Journal Tab
                var journalViewModel = services.GetRequiredService<JournalViewModel>();
                var journalView = new JournalView(journalViewModel);
                _tabViews["Journal"] = journalView;
                
                // Risk Tab
                var riskViewModel = services.GetRequiredService<RiskViewModel>();
                var riskView = new RiskView(riskViewModel);
                _tabViews["Risk"] = riskView;
                
                // Tools Tab
                var toolsViewModel = services.GetRequiredService<ToolsViewModel>();
                var toolsView = new ToolsView(toolsViewModel);
                _tabViews["Tools"] = toolsView;
            }
        }

        private void OnViewModelPropertyChanged(object? sender, System.ComponentModel.PropertyChangedEventArgs e)
        {
            if (e.PropertyName == nameof(MainViewModel.AppTitle))
            {
                Title = ViewModel.AppTitle;
            }
            else if (e.PropertyName == nameof(MainViewModel.SelectedTabIndex))
            {
                LoadActiveTabView();
            }
        }

        private void LoadActiveTabView()
        {
            var tabNames = new[] { "Signals", "Live Chart", "Strategies", "Journal", "Risk", "Tools" };
            var tabName = tabNames.ElementAtOrDefault(ViewModel.SelectedTabIndex);
            
            if (tabName != null && _tabViews.TryGetValue(tabName, out var view))
            {
                TabContentFrame.Content = view;
            }
        }

        private void NavigationTabView_SelectionChanged(NavigationTabView sender, object args)
        {
            if (sender.SelectedItem is TabViewItem selectedItem && 
                selectedItem.Tag is string tabName &&
                _tabViews.TryGetValue(tabName, out var view))
            {
                TabContentFrame.Content = view;
            }
        }

        private void RefreshButton_Click(object sender, RoutedEventArgs e)
        {
            ViewModel.RefreshDataCommand?.Execute(null);
        }

        private void ToggleEngineButton_Click(object sender, RoutedEventArgs e)
        {
            ViewModel.ToggleSignalsEngineCommand?.Execute(null);
        }

        private void RiskLockButton_Click(object sender, RoutedEventArgs e)
        {
            ViewModel.ToggleRiskLockCommand?.Execute(null);
        }

        private void NavigationViewItem_Tapped(object sender, TappedRoutedEventArgs e)
        {
            if (sender is NavigationViewItem item && item.Tag is string tabName)
            {
                // Update selected tab index based on the tapped item
                var tabNames = new[] { "Signals", "Live Chart", "Strategies", "Journal", "Risk", "Tools" };
                var tabIndex = Array.IndexOf(tabNames, tabName);
                if (tabIndex >= 0)
                {
                    ViewModel.SelectedTabIndex = tabIndex;
                    LoadActiveTabView();
                }
            }
        }

        private void Window_SizeChanged(object sender, WindowSizeChangedEventArgs args)
        {
            AdjustLayoutForSize(args.Size);
        }

        private void AdjustLayoutForSize(Windows.Graphics.SizeInt32 size)
        {
            // Adjust ribbon/sidebar mode based on window size
            if (size.Width < 1000)
            {
                // Compact mode for smaller windows
                RibbonPanel.Visibility = Visibility.Collapsed;
                MainContentGrid.ColumnDefinitions[0].Width = new GridLength(200);
            }
            else
            {
                // Expanded mode for larger windows
                RibbonPanel.Visibility = Visibility.Visible;
                MainContentGrid.ColumnDefinitions[0].Width = new GridLength(250);
            }
        }
    }
}
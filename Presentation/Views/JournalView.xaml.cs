using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using TradingPlatform.Presentation.ViewModels;

namespace TradingPlatform.Presentation.Views
{
    public sealed partial class JournalView : UserControl
    {
        public JournalViewModel ViewModel { get; }

        public JournalView(JournalViewModel viewModel)
        {
            this.InitializeComponent();
            ViewModel = viewModel;
            
            DataContext = ViewModel;
        }

        private void CreateEntryButton_Click(object sender, RoutedEventArgs e)
        {
            ViewModel.CreateEntryCommand?.Execute(null);
        }

        private void EditEntryButton_Click(object sender, RoutedEventArgs e)
        {
            ViewModel.EditSelectedEntryCommand?.Execute(null);
        }

        private void DeleteEntryButton_Click(object sender, RoutedEventArgs e)
        {
            ViewModel.DeleteSelectedEntryCommand?.Execute(null);
        }

        private void AddScreenshotButton_Click(object sender, RoutedEventArgs e)
        {
            ViewModel.AddScreenshotCommand?.Execute(null);
        }

        private void CaptureScreenshotButton_Click(object sender, RoutedEventArgs e)
        {
            ViewModel.CaptureScreenshotCommand?.Execute(null);
        }

        private void LinkToSignalButton_Click(object sender, RoutedEventArgs e)
        {
            ViewModel.LinkToSignalCommand?.Execute(null);
        }

        private void ExportPdfButton_Click(object sender, RoutedEventArgs e)
        {
            ViewModel.ExportToPdfCommand?.Execute(null);
        }

        private void ExportExcelButton_Click(object sender, RoutedEventArgs e)
        {
            ViewModel.ExportToExcelCommand?.Execute(null);
        }

        private void ExportCsvButton_Click(object sender, RoutedEventArgs e)
        {
            ViewModel.ExportToCsvCommand?.Execute(null);
        }

        private void JournalEntriesGrid_SelectionChanged(object sender, SelectionChangedEventArgs e)
        {
            if (sender is DataGrid dataGrid)
            {
                ViewModel.SelectedEntry = dataGrid.SelectedItem as TradeJournalEntry;
            }
        }
    }
}
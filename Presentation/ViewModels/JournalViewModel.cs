using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;
using TradingPlatform.Core.Services;
using TradingPlatform.Core.Models;
using TradingPlatform.Core.Enums;
using System.Windows.Input;

namespace TradingPlatform.Presentation.ViewModels
{
    public partial class JournalViewModel : ObservableObject
    {
        private readonly IJournalService _journalService;
        private readonly ISignalsEngine _signalsEngine;
        private readonly IRiskManager _riskManager;

        [ObservableProperty]
        private List<TradeJournalEntry> journalEntries = new();

        [ObservableProperty]
        private TradeJournalEntry? selectedEntry;

        [ObservableProperty]
        private JournalStatistics? statistics;

        [ObservableProperty]
        private string searchText = string.Empty;

        [ObservableProperty]
        private JournalEntryType filterType = JournalEntryType.Trade;

        [ObservableProperty]
        private DateTime startDate = DateTime.Now.AddMonths(-1);

        [ObservableProperty]
        private DateTime endDate = DateTime.Now;

        [ObservableProperty]
        private bool showOnlyTrades = true;

        [ObservableProperty]
        private List<string> availableEmotions = new() 
        { 
            "Confident", "Nervous", "Excited", "Fearful", "Greedy", "Patient", "Anxious", "Euphoric", "Disappointed", "Calm" 
        };

        [ObservableProperty]
        private List<string> availableTags = new()
        {
            "SMC", "Liquidity", "Fibonacci", "Breakout", "Range", "Trend", "Scalp", "Swing",
            "Good Entry", "Bad Entry", "Patience Paid", "Rushed", "Followed Plan", "Deviated",
            "Big Win", "Big Loss", "Learning", "Review Needed"
        };

        public JournalViewModel(
            IJournalService journalService,
            ISignalsEngine signalsEngine,
            IRiskManager riskManager)
        {
            _journalService = journalService;
            _signalsEngine = signalsEngine;
            _riskManager = riskManager;

            LoadData();
        }

        [RelayCommand]
        private async Task CreateEntry()
        {
            var dialog = new JournalEntryDialog();
            if (await dialog.ShowAsync() == ContentDialogResult.Primary)
            {
                var entry = dialog.Entry;
                if (entry != null)
                {
                    await _journalService.CreateEntryAsync(entry);
                    await LoadData();
                }
            }
        }

        [RelayCommand]
        private void EditSelectedEntry()
        {
            if (SelectedEntry != null)
            {
                var dialog = new JournalEntryDialog(SelectedEntry);
                dialog.ShowAsync();
            }
        }

        [RelayCommand]
        private async Task DeleteSelectedEntry()
        {
            if (SelectedEntry != null)
            {
                await _journalService.DeleteEntryAsync(SelectedEntry.Id);
                await LoadData();
            }
        }

        [RelayCommand]
        private async Task AddScreenshot()
        {
            if (SelectedEntry == null) return;

            try
            {
                // In a real implementation, this would show a file dialog or capture from clipboard
                // For now, we'll simulate adding a screenshot
                var screenshots = new List<byte[]> { new byte[] { 1, 2, 3, 4, 5 } }; // Simulated screenshot data
                await _journalService.ImportScreenshotsAsync(SelectedEntry.Id, screenshots);
                await LoadData();
            }
            catch (Exception ex)
            {
                // Handle error
            }
        }

        [RelayCommand]
        private async Task ExportToPdf()
        {
            var entries = FilterEntries(_journalService.GetEntriesAsync().Result);
            var path = await _journalService.ExportToPdfAsync(entries);
            // Show success message with path
        }

        [RelayCommand]
        private async Task ExportToExcel()
        {
            var entries = FilterEntries(_journalService.GetEntriesAsync().Result);
            var path = await _journalService.ExportToExcelAsync(entries);
            // Show success message with path
        }

        [RelayCommand]
        private async Task ExportToCsv()
        {
            var entries = FilterEntries(_journalService.GetEntriesAsync().Result);
            var path = await _journalService.ExportToCsvAsync(entries);
            // Show success message with path
        }

        [RelayCommand]
        private async Task LinkToSignal()
        {
            if (SelectedEntry == null) return;

            var signals = _signalsEngine.ActiveSignals.ToList();
            var dialog = new SignalSelectorDialog(signals);
            
            if (await dialog.ShowAsync() == ContentDialogResult.Primary)
            {
                var signal = dialog.SelectedSignal;
                if (signal != null)
                {
                    SelectedEntry.SignalId = signal.Id;
                    await _journalService.UpdateEntryAsync(SelectedEntry);
                    await LoadData();
                }
            }
        }

        [RelayCommand]
        private async Task RefreshData()
        {
            await LoadData();
        }

        [RelayCommand]
        private void CaptureScreenshot()
        {
            // In a real implementation, this would capture the current screen/chart area
            // For now, we'll just add a placeholder
            if (SelectedEntry != null)
            {
                // Simulate screenshot capture
                var screenshots = new List<byte[]> { new byte[] { 1, 2, 3, 4, 5 } };
                _journalService.ImportScreenshotsAsync(SelectedEntry.Id, screenshots);
            }
        }

        private async Task LoadData()
        {
            var allEntries = await _journalService.GetEntriesAsync();
            journalEntries = FilterEntries(allEntries).OrderByDescending(e => e.Timestamp).ToList();
            statistics = await _journalService.GetStatisticsAsync();
        }

        private IEnumerable<TradeJournalEntry> FilterEntries(List<TradeJournalEntry> entries)
        {
            var filtered = entries.AsEnumerable();

            if (StartDate != default && EndDate != default)
                filtered = filtered.Where(e => e.Timestamp >= StartDate && e.Timestamp <= EndDate);

            if (ShowOnlyTrades)
                filtered = filtered.Where(e => e.EntryType == JournalEntryType.Trade);

            if (!string.IsNullOrEmpty(SearchText))
                filtered = filtered.Where(e => e.Title.Contains(SearchText, StringComparison.OrdinalIgnoreCase) ||
                                              e.Content.Contains(SearchText, StringComparison.OrdinalIgnoreCase) ||
                                              e.Notes.Contains(SearchText, StringComparison.OrdinalIgnoreCase));

            if (filterType != JournalEntryType.Trade)
                filtered = filtered.Where(e => e.EntryType == filterType);

            return filtered;
        }

        partial void OnStartDateChanged(DateTime value)
        {
            RefreshDataCommand?.Execute(null);
        }

        partial void OnEndDateChanged(DateTime value)
        {
            RefreshDataCommand?.Execute(null);
        }

        partial void OnShowOnlyTradesChanged(bool value)
        {
            RefreshDataCommand?.Execute(null);
        }

        partial void OnSearchTextChanged(string value)
        {
            RefreshDataCommand?.Execute(null);
        }

        partial void OnFilterTypeChanged(JournalEntryType value)
        {
            RefreshDataCommand?.Execute(null);
        }
    }
}
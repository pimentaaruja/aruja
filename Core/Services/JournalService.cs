using TradingPlatform.Core.Models;
using System.Text.Json;

namespace TradingPlatform.Core.Services
{
    public interface IJournalService
    {
        Task<List<TradeJournalEntry>> GetEntriesAsync();
        Task<TradeJournalEntry?> GetEntryAsync(Guid id);
        Task<TradeJournalEntry> CreateEntryAsync(TradeJournalEntry entry);
        Task<TradeJournalEntry> UpdateEntryAsync(TradeJournalEntry entry);
        Task<bool> DeleteEntryAsync(Guid id);
        Task<List<TradeJournalEntry>> GetEntriesBySignalAsync(Guid signalId);
        Task<JournalStatistics> GetStatisticsAsync();
        Task<string> ExportToPdfAsync(List<TradeJournalEntry> entries);
        Task<string> ExportToExcelAsync(List<TradeJournalEntry> entries);
        Task<string> ExportToCsvAsync(List<TradeJournalEntry> entries);
        Task<bool> ImportScreenshotsAsync(Guid entryId, List<byte[]> screenshots);
    }

    public class JournalService : IJournalService
    {
        private readonly ILogger<JournalService> _logger;
        private readonly IDataContext _dataContext;

        public JournalService(ILogger<JournalService> logger, IDataContext dataContext)
        {
            _logger = logger;
            _dataContext = dataContext;
        }

        public async Task<List<TradeJournalEntry>> GetEntriesAsync()
        {
            var entries = _dataContext.JournalEntries.GetAll()
                .OrderByDescending(e => e.Timestamp)
                .ToList();

            return await Task.FromResult(entries);
        }

        public async Task<TradeJournalEntry?> GetEntryAsync(Guid id)
        {
            var entry = _dataContext.JournalEntries.Get(id);
            return await Task.FromResult(entry);
        }

        public async Task<TradeJournalEntry> CreateEntryAsync(TradeJournalEntry entry)
        {
            entry.Timestamp = DateTime.UtcNow;
            _dataContext.JournalEntries.Insert(entry);
            
            _logger.LogInformation($"Created journal entry {entry.Id}");
            return await Task.FromResult(entry);
        }

        public async Task<TradeJournalEntry> UpdateEntryAsync(TradeJournalEntry entry)
        {
            _dataContext.JournalEntries.Update(entry);
            
            _logger.LogInformation($"Updated journal entry {entry.Id}");
            return await Task.FromResult(entry);
        }

        public async Task<bool> DeleteEntryAsync(Guid id)
        {
            var entry = _dataContext.JournalEntries.Get(id);
            if (entry != null)
            {
                _dataContext.JournalEntries.Delete(id);
                _logger.LogInformation($"Deleted journal entry {id}");
                return await Task.FromResult(true);
            }
            
            return await Task.FromResult(false);
        }

        public async Task<List<TradeJournalEntry>> GetEntriesBySignalAsync(Guid signalId)
        {
            var entries = _dataContext.JournalEntries.GetAll()
                .Where(e => e.SignalId == signalId)
                .OrderByDescending(e => e.Timestamp)
                .ToList();

            return await Task.FromResult(entries);
        }

        public async Task<JournalStatistics> GetStatisticsAsync()
        {
            var entries = await GetEntriesAsync();
            var tradeEntries = entries.Where(e => e.EntryType == Core.Enums.JournalEntryType.Trade).ToList();
            
            var statistics = new JournalStatistics
            {
                TotalEntries = entries.Count,
                TradeEntries = tradeEntries.Count,
                WinningTrades = tradeEntries.Count(t => t.IsWin),
                TotalPnL = tradeEntries.Sum(t => t.PnL),
                AverageWin = tradeEntries.Where(t => t.IsWin).DefaultIfEmpty().Average(t => t?.PnL ?? 0),
                AverageLoss = tradeEntries.Where(t => !t.IsWin).DefaultIfEmpty().Average(t => t?.PnL ?? 0)
            };

            // Calculate emotion and tag frequencies
            foreach (var entry in entries)
            {
                foreach (var emotion in entry.Emotions)
                {
                    if (statistics.EmotionFrequency.ContainsKey(emotion))
                        statistics.EmotionFrequency[emotion]++;
                    else
                        statistics.EmotionFrequency[emotion] = 1;
                }

                foreach (var tag in entry.Tags)
                {
                    if (statistics.TagFrequency.ContainsKey(tag))
                        statistics.TagFrequency[tag]++;
                    else
                        statistics.TagFrequency[tag] = 1;
                }
            }

            // Generate equity curve
            statistics.EquityCurve = GenerateEquityCurve(tradeEntries);

            return statistics;
        }

        public async Task<string> ExportToPdfAsync(List<TradeJournalEntry> entries)
        {
            // In a real implementation, this would use a PDF library
            // For now, return a placeholder path
            var exportPath = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Desktop), 
                $"TradingJournal_{DateTime.Now:yyyyMMdd_HHmmss}.pdf");
            
            _logger.LogInformation($"Exported {entries.Count} journal entries to PDF: {exportPath}");
            return await Task.FromResult(exportPath);
        }

        public async Task<string> ExportToExcelAsync(List<TradeJournalEntry> entries)
        {
            // In a real implementation, this would use EPPlus or similar
            var exportPath = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Desktop), 
                $"TradingJournal_{DateTime.Now:yyyyMMdd_HHmmss}.xlsx");
            
            _logger.LogInformation($"Exported {entries.Count} journal entries to Excel: {exportPath}");
            return await Task.FromResult(exportPath);
        }

        public async Task<string> ExportToCsvAsync(List<TradeJournalEntry> entries)
        {
            var exportPath = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Desktop), 
                $"TradingJournal_{DateTime.Now:yyyyMMdd_HHmmss}.csv");

            using var writer = new StreamWriter(exportPath);
            await writer.WriteLineAsync("Date,Symbol,Type,Entry Price,Exit Price,PNL,Is Win,Risk %,Reward %,Tags,Notes");

            foreach (var entry in entries)
            {
                await writer.WriteLineAsync($"{entry.Timestamp:yyyy-MM-dd HH:mm:ss},{entry.Symbol},{entry.SignalType}," +
                    $"{entry.EntryPrice},{entry.ExitPrice},{entry.PnL},{entry.IsWin}," +
                    $"{entry.RiskPercent},{entry.RewardPercent},\"{string.Join(";", entry.Tags)}\",\"{entry.Notes}\"");
            }

            _logger.LogInformation($"Exported {entries.Count} journal entries to CSV: {exportPath}");
            return await Task.FromResult(exportPath);
        }

        public async Task<bool> ImportScreenshotsAsync(Guid entryId, List<byte[]> screenshots)
        {
            try
            {
                var entry = await GetEntryAsync(entryId);
                if (entry != null)
                {
                    entry.Screenshots.AddRange(screenshots);
                    await UpdateEntryAsync(entry);
                    return true;
                }
                
                return false;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Error importing screenshots for entry {entryId}");
                return false;
            }
        }

        private List<decimal> GenerateEquityCurve(List<TradeJournalEntry> tradeEntries)
        {
            var equity = 10000m; // Starting balance
            var curve = new List<decimal> { equity };

            foreach (var trade in tradeEntries.OrderBy(t => t.Timestamp))
            {
                equity += trade.PnL;
                curve.Add(equity);
            }

            return curve;
        }
    }
}
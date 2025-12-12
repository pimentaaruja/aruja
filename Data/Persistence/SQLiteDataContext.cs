using LiteDB;
using TradingPlatform.Core.Models;
using TradingPlatform.Core.Enums;

namespace TradingPlatform.Data.Persistence
{
    public class SQLiteDataContext : IDataContext
    {
        private readonly string _connectionString;
        private readonly object _lockObject = new object();

        public ISignalsRepository Signals { get; }
        public IStrategiesRepository Strategies { get; }
        public IJournalEntriesRepository JournalEntries { get; }
        public IUserSettingsRepository UserSettings { get; }
        public IBacktestResultsRepository BacktestResults { get; }

        public SQLiteDataContext()
        {
            var appDataPath = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                "TradingPlatform");
            
            Directory.CreateDirectory(appDataPath);
            _connectionString = Path.Combine(appDataPath, "trading.db");

            Signals = new SignalsRepository(_connectionString);
            Strategies = new StrategiesRepository(_connectionString);
            JournalEntries = new JournalEntriesRepository(_connectionString);
            UserSettings = new UserSettingsRepository(_connectionString);
            BacktestResults = new BacktestResultsRepository(_connectionString);
        }

        public async Task Initialize()
        {
            await Task.Run(() =>
            {
                lock (_lockObject)
                {
                    using var db = new LiteDatabase(_connectionString);
                    
                    // Ensure collections exist
                    var signals = db.GetCollection<TradingSignal>("signals");
                    signals.EnsureIndex(s => s.Symbol);
                    signals.EnsureIndex(s => s.Timestamp);
                    
                    var strategies = db.GetCollection<TradingStrategy>("strategies");
                    strategies.EnsureIndex(s => s.Name);
                    strategies.EnsureIndex(s => s.StrategyType);
                    
                    var journalEntries = db.GetCollection<TradeJournalEntry>("journal_entries");
                    journalEntries.EnsureIndex(j => j.Timestamp);
                    journalEntries.EnsureIndex(j => j.SignalId);
                    journalEntries.EnsureIndex(j => j.Symbol);
                    
                    var userSettings = db.GetCollection<UserSetting>("user_settings");
                    userSettings.EnsureIndex(u => u.Key);
                    
                    var backtestResults = db.GetCollection<BacktestResultEntity>("backtest_results");
                    backtestResults.EnsureIndex(b => b.StrategyId);
                }
            });
        }
    }

    public class SignalsRepository : ISignalsRepository
    {
        private readonly string _connectionString;
        
        public SignalsRepository(string connectionString)
        {
            _connectionString = connectionString;
        }

        public TradingSignal? Get(Guid id)
        {
            lock (this)
            {
                using var db = new LiteDatabase(_connectionString);
                return db.GetCollection<TradingSignal>("signals").FindById(id);
            }
        }

        public List<TradingSignal> GetAll()
        {
            lock (this)
            {
                using var db = new LiteDatabase(_connectionString);
                return db.GetCollection<TradingSignal>("signals").FindAll().ToList();
            }
        }

        public void Insert(TradingSignal entity)
        {
            lock (this)
            {
                using var db = new LiteDatabase(_connectionString);
                db.GetCollection<TradingSignal>("signals").Insert(entity);
            }
        }

        public void Update(TradingSignal entity)
        {
            lock (this)
            {
                using var db = new LiteDatabase(_connectionString);
                db.GetCollection<TradingSignal>("signals").Update(entity);
            }
        }

        public void Delete(Guid id)
        {
            lock (this)
            {
                using var db = new LiteDatabase(_connectionString);
                db.GetCollection<TradingSignal>("signals").Delete(id);
            }
        }

        public bool Exists(Guid id)
        {
            lock (this)
            {
                using var db = new LiteDatabase(_connectionString);
                return db.GetCollection<TradingSignal>("signals").Exists(s => s.Id == id);
            }
        }

        public Task<List<TradingSignal>> GetBySymbolAsync(string symbol)
        {
            lock (this)
            {
                using var db = new LiteDatabase(_connectionString);
                var signals = db.GetCollection<TradingSignal>("signals")
                    .Find(s => s.Symbol == symbol)
                    .ToList();
                return Task.FromResult(signals);
            }
        }

        public Task<List<TradingSignal>> GetActiveAsync()
        {
            lock (this)
            {
                using var db = new LiteDatabase(_connectionString);
                var signals = db.GetCollection<TradingSignal>("signals")
                    .Find(s => s.IsActive)
                    .ToList();
                return Task.FromResult(signals);
            }
        }

        public Task<List<TradingSignal>> GetByDateRangeAsync(DateTime startDate, DateTime endDate)
        {
            lock (this)
            {
                using var db = new LiteDatabase(_connectionString);
                var signals = db.GetCollection<TradingSignal>("signals")
                    .Find(s => s.Timestamp >= startDate && s.Timestamp <= endDate)
                    .ToList();
                return Task.FromResult(signals);
            }
        }

        public Task<List<TradingSignal>> GetByStrategyAsync(string strategy)
        {
            lock (this)
            {
                using var db = new LiteDatabase(_connectionString);
                var signals = db.GetCollection<TradingSignal>("signals")
                    .Find(s => s.Strategy.Contains(strategy))
                    .ToList();
                return Task.FromResult(signals);
            }
        }
    }

    public class StrategiesRepository : IStrategiesRepository
    {
        private readonly string _connectionString;

        public StrategiesRepository(string connectionString)
        {
            _connectionString = connectionString;
        }

        public TradingStrategy? Get(Guid id)
        {
            lock (this)
            {
                using var db = new LiteDatabase(_connectionString);
                return db.GetCollection<TradingStrategy>("strategies").FindById(id);
            }
        }

        public List<TradingStrategy> GetAll()
        {
            lock (this)
            {
                using var db = new LiteDatabase(_connectionString);
                return db.GetCollection<TradingStrategy>("strategies").FindAll().ToList();
            }
        }

        public void Insert(TradingStrategy entity)
        {
            lock (this)
            {
                using var db = new LiteDatabase(_connectionString);
                db.GetCollection<TradingStrategy>("strategies").Insert(entity);
            }
        }

        public void Update(TradingStrategy entity)
        {
            lock (this)
            {
                using var db = new LiteDatabase(_connectionString);
                db.GetCollection<TradingStrategy>("strategies").Update(entity);
            }
        }

        public void Delete(Guid id)
        {
            lock (this)
            {
                using var db = new LiteDatabase(_connectionString);
                db.GetCollection<TradingStrategy>("strategies").Delete(id);
            }
        }

        public bool Exists(Guid id)
        {
            lock (this)
            {
                using var db = new LiteDatabase(_connectionString);
                return db.GetCollection<TradingStrategy>("strategies").Exists(s => s.Id == id);
            }
        }

        public Task<List<TradingStrategy>> GetEnabledAsync()
        {
            lock (this)
            {
                using var db = new LiteDatabase(_connectionString);
                var strategies = db.GetCollection<TradingStrategy>("strategies")
                    .Find(s => s.IsEnabled)
                    .ToList();
                return Task.FromResult(strategies);
            }
        }

        public Task<TradingStrategy?> GetByNameAsync(string name)
        {
            lock (this)
            {
                using var db = new LiteDatabase(_connectionString);
                var strategy = db.GetCollection<TradingStrategy>("strategies")
                    .FindOne(s => s.Name == name);
                return Task.FromResult(strategy);
            }
        }

        public Task<List<TradingStrategy>> GetByTypeAsync(StrategyType strategyType)
        {
            lock (this)
            {
                using var db = new LiteDatabase(_connectionString);
                var strategies = db.GetCollection<TradingStrategy>("strategies")
                    .Find(s => s.StrategyType == strategyType)
                    .ToList();
                return Task.FromResult(strategies);
            }
        }
    }

    public class JournalEntriesRepository : IJournalEntriesRepository
    {
        private readonly string _connectionString;

        public JournalEntriesRepository(string connectionString)
        {
            _connectionString = connectionString;
        }

        public TradeJournalEntry? Get(Guid id)
        {
            lock (this)
            {
                using var db = new LiteDatabase(_connectionString);
                return db.GetCollection<TradeJournalEntry>("journal_entries").FindById(id);
            }
        }

        public List<TradeJournalEntry> GetAll()
        {
            lock (this)
            {
                using var db = new LiteDatabase(_connectionString);
                return db.GetCollection<TradeJournalEntry>("journal_entries").FindAll().ToList();
            }
        }

        public void Insert(TradeJournalEntry entity)
        {
            lock (this)
            {
                using var db = new LiteDatabase(_connectionString);
                db.GetCollection<TradeJournalEntry>("journal_entries").Insert(entity);
            }
        }

        public void Update(TradeJournalEntry entity)
        {
            lock (this)
            {
                using var db = new LiteDatabase(_connectionString);
                db.GetCollection<TradeJournalEntry>("journal_entries").Update(entity);
            }
        }

        public void Delete(Guid id)
        {
            lock (this)
            {
                using var db = new LiteDatabase(_connectionString);
                db.GetCollection<TradeJournalEntry>("journal_entries").Delete(id);
            }
        }

        public bool Exists(Guid id)
        {
            lock (this)
            {
                using var db = new LiteDatabase(_connectionString);
                return db.GetCollection<TradeJournalEntry>("journal_entries").Exists(e => e.Id == id);
            }
        }

        public Task<List<TradeJournalEntry>> GetByDateRangeAsync(DateTime startDate, DateTime endDate)
        {
            lock (this)
            {
                using var db = new LiteDatabase(_connectionString);
                var entries = db.GetCollection<TradeJournalEntry>("journal_entries")
                    .Find(e => e.Timestamp >= startDate && e.Timestamp <= endDate)
                    .ToList();
                return Task.FromResult(entries);
            }
        }

        public Task<List<TradeJournalEntry>> GetBySignalIdAsync(Guid signalId)
        {
            lock (this)
            {
                using var db = new LiteDatabase(_connectionString);
                var entries = db.GetCollection<TradeJournalEntry>("journal_entries")
                    .Find(e => e.SignalId == signalId)
                    .ToList();
                return Task.FromResult(entries);
            }
        }

        public Task<List<TradeJournalEntry>> GetBySymbolAsync(string symbol)
        {
            lock (this)
            {
                using var db = new LiteDatabase(_connectionString);
                var entries = db.GetCollection<TradeJournalEntry>("journal_entries")
                    .Find(e => e.Symbol == symbol)
                    .ToList();
                return Task.FromResult(entries);
            }
        }

        public Task<List<TradeJournalEntry>> GetByTypeAsync(JournalEntryType entryType)
        {
            lock (this)
            {
                using var db = new LiteDatabase(_connectionString);
                var entries = db.GetCollection<TradeJournalEntry>("journal_entries")
                    .Find(e => e.EntryType == entryType)
                    .ToList();
                return Task.FromResult(entries);
            }
        }
    }

    public class UserSettingsRepository : IUserSettingsRepository
    {
        private readonly string _connectionString;

        public UserSettingsRepository(string connectionString)
        {
            _connectionString = connectionString;
        }

        public Task<string?> Get(string key)
        {
            lock (this)
            {
                using var db = new LiteDatabase(_connectionString);
                var setting = db.GetCollection<UserSetting>("user_settings")
                    .FindOne(s => s.Key == key);
                return Task.FromResult(setting?.Value);
            }
        }

        public async Task Upsert(UserSetting setting)
        {
            setting.UpdatedAt = DateTime.UtcNow;
            
            lock (this)
            {
                using var db = new LiteDatabase(_connectionString);
                var collection = db.GetCollection<UserSetting>("user_settings");
                
                if (collection.Exists(s => s.Key == setting.Key))
                {
                    collection.Update(setting);
                }
                else
                {
                    setting.CreatedAt = DateTime.UtcNow;
                    collection.Insert(setting);
                }
            }
            
            await Task.CompletedTask;
        }

        public Task Delete(string key)
        {
            lock (this)
            {
                using var db = new LiteDatabase(_connectionString);
                db.GetCollection<UserSetting>("user_settings").DeleteMany(s => s.Key == key);
            }
            return Task.CompletedTask;
        }

        public Task<List<UserSetting>> GetAll()
        {
            lock (this)
            {
                using var db = new LiteDatabase(_connectionString);
                var settings = db.GetCollection<UserSetting>("user_settings").FindAll().ToList();
                return Task.FromResult(settings);
            }
        }
    }

    public class BacktestResultsRepository : IBacktestResultsRepository
    {
        private readonly string _connectionString;

        public BacktestResultsRepository(string connectionString)
        {
            _connectionString = connectionString;
        }

        public async Task<List<BacktestResultEntity>> GetAllAsync()
        {
            lock (this)
            {
                using var db = new LiteDatabase(_connectionString);
                var results = db.GetCollection<BacktestResultEntity>("backtest_results").FindAll().ToList();
                return Task.FromResult(results).Result;
            }
        }

        public async Task<BacktestResultEntity?> GetAsync(Guid id)
        {
            lock (this)
            {
                using var db = new LiteDatabase(_connectionString);
                var result = db.GetCollection<BacktestResultEntity>("backtest_results").FindById(id);
                return await Task.FromResult(result);
            }
        }

        public async Task InsertAsync(BacktestResultEntity entity)
        {
            lock (this)
            {
                using var db = new LiteDatabase(_connectionString);
                db.GetCollection<BacktestResultEntity>("backtest_results").Insert(entity);
            }
            await Task.CompletedTask;
        }

        public async Task UpdateAsync(BacktestResultEntity entity)
        {
            lock (this)
            {
                using var db = new LiteDatabase(_connectionString);
                db.GetCollection<BacktestResultEntity>("backtest_results").Update(entity);
            }
            await Task.CompletedTask;
        }

        public async Task DeleteAsync(Guid id)
        {
            lock (this)
            {
                using var db = new LiteDatabase(_connectionString);
                db.GetCollection<BacktestResultEntity>("backtest_results").Delete(id);
            }
            await Task.CompletedTask;
        }
    }
}
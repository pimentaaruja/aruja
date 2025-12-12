namespace TradingPlatform.Data.Persistence
{
    public interface IDataContext
    {
        ISignalsRepository Signals { get; }
        IStrategiesRepository Strategies { get; }
        IJournalEntriesRepository JournalEntries { get; }
        IUserSettingsRepository UserSettings { get; }
        IBacktestResultsRepository BacktestResults { get; }
        
        Task Initialize();
    }

    public interface ISignalsRepository : IRepository<Core.Models.TradingSignal>
    {
        Task<List<Core.Models.TradingSignal>> GetBySymbolAsync(string symbol);
        Task<List<Core.Models.TradingSignal>> GetActiveAsync();
        Task<List<Core.Models.TradingSignal>> GetByDateRangeAsync(DateTime startDate, DateTime endDate);
        Task<List<Core.Models.TradingSignal>> GetByStrategyAsync(string strategy);
    }

    public interface IStrategiesRepository : IRepository<Core.Models.TradingStrategy>
    {
        Task<List<Core.Models.TradingStrategy>> GetEnabledAsync();
        Task<Core.Models.TradingStrategy?> GetByNameAsync(string name);
        Task<List<Core.Models.TradingStrategy>> GetByTypeAsync(Core.Enums.StrategyType strategyType);
    }

    public interface IJournalEntriesRepository : IRepository<Core.Models.TradeJournalEntry>
    {
        Task<List<Core.Models.TradeJournalEntry>> GetByDateRangeAsync(DateTime startDate, DateTime endDate);
        Task<List<Core.Models.TradeJournalEntry>> GetBySignalIdAsync(Guid signalId);
        Task<List<Core.Models.TradeJournalEntry>> GetBySymbolAsync(string symbol);
        Task<List<Core.Models.TradeJournalEntry>> GetByTypeAsync(Core.Enums.JournalEntryType entryType);
    }

    public interface IUserSettingsRepository
    {
        Task<string?> Get(string key);
        Task Upsert(UserSetting setting);
        Task Delete(string key);
        Task<List<UserSetting>> GetAll();
    }

    public interface IBacktestResultsRepository
    {
        Task<List<BacktestResultEntity>> GetAllAsync();
        Task<BacktestResultEntity?> GetAsync(Guid id);
        Task InsertAsync(BacktestResultEntity entity);
        Task UpdateAsync(BacktestResultEntity entity);
        Task DeleteAsync(Guid id);
    }

    public interface IRepository<T> where T : class
    {
        T? Get(Guid id);
        List<T> GetAll();
        void Insert(T entity);
        void Update(T entity);
        void Delete(Guid id);
        bool Exists(Guid id);
    }

    public class UserSetting
    {
        public string Key { get; set; } = string.Empty;
        public string Value { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    }
}
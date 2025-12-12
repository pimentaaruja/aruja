using Mt5Desktop.Domain.Models;

namespace Mt5Desktop.Domain.Services;

public interface IDataService
{
    Task<PriceData?> GetLatestPriceAsync(string symbol = "XAUUSD", CancellationToken cancellationToken = default);
    Task<IEnumerable<PriceData>> GetPriceHistoryAsync(string symbol = "XAUUSD", int limit = 100, CancellationToken cancellationToken = default);
    Task SavePriceAsync(PriceData priceData, CancellationToken cancellationToken = default);
    Task<string> BackupToJsonAsync(CancellationToken cancellationToken = default);
    Task RestoreFromJsonAsync(string jsonContent, CancellationToken cancellationToken = default);
    Task InitializeDatabaseAsync(CancellationToken cancellationToken = default);
}

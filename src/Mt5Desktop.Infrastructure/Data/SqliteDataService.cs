using Microsoft.Data.Sqlite;
using Microsoft.Extensions.Logging;
using Mt5Desktop.Domain.Models;
using Mt5Desktop.Domain.Services;
using System.Text.Json;

namespace Mt5Desktop.Infrastructure.Data;

public class SqliteDataService : IDataService
{
    private readonly string _connectionString;
    private readonly ILogger<SqliteDataService> _logger;

    public SqliteDataService(string databasePath, ILogger<SqliteDataService> logger)
    {
        _connectionString = $"Data Source={databasePath}";
        _logger = logger;
    }

    public async Task InitializeDatabaseAsync(CancellationToken cancellationToken = default)
    {
        try
        {
            using var connection = new SqliteConnection(_connectionString);
            await connection.OpenAsync(cancellationToken);

            var createTableCommand = connection.CreateCommand();
            createTableCommand.CommandText = @"
                CREATE TABLE IF NOT EXISTS PriceData (
                    Id INTEGER PRIMARY KEY AUTOINCREMENT,
                    Symbol TEXT NOT NULL,
                    Bid REAL NOT NULL,
                    Ask REAL NOT NULL,
                    Timestamp DATETIME NOT NULL,
                    Source TEXT
                );
                
                CREATE INDEX IF NOT EXISTS idx_symbol_timestamp ON PriceData(Symbol, Timestamp DESC);
            ";

            await createTableCommand.ExecuteNonQueryAsync(cancellationToken);
            _logger.LogInformation("Database initialized successfully");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to initialize database");
            throw;
        }
    }

    public async Task<PriceData?> GetLatestPriceAsync(string symbol = "XAUUSD", CancellationToken cancellationToken = default)
    {
        try
        {
            using var connection = new SqliteConnection(_connectionString);
            await connection.OpenAsync(cancellationToken);

            var command = connection.CreateCommand();
            command.CommandText = @"
                SELECT Id, Symbol, Bid, Ask, Timestamp, Source 
                FROM PriceData 
                WHERE Symbol = @symbol 
                ORDER BY Timestamp DESC 
                LIMIT 1;
            ";
            command.Parameters.AddWithValue("@symbol", symbol);

            using var reader = await command.ExecuteReaderAsync(cancellationToken);
            if (await reader.ReadAsync(cancellationToken))
            {
                return new PriceData
                {
                    Id = reader.GetInt32(0),
                    Symbol = reader.GetString(1),
                    Bid = Convert.ToDecimal(reader.GetDouble(2)),
                    Ask = Convert.ToDecimal(reader.GetDouble(3)),
                    Timestamp = reader.GetDateTime(4),
                    Source = reader.IsDBNull(5) ? null : reader.GetString(5)
                };
            }

            return null;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to get latest price");
            throw;
        }
    }

    public async Task<IEnumerable<PriceData>> GetPriceHistoryAsync(string symbol = "XAUUSD", int limit = 100, CancellationToken cancellationToken = default)
    {
        try
        {
            using var connection = new SqliteConnection(_connectionString);
            await connection.OpenAsync(cancellationToken);

            var command = connection.CreateCommand();
            command.CommandText = @"
                SELECT Id, Symbol, Bid, Ask, Timestamp, Source 
                FROM PriceData 
                WHERE Symbol = @symbol 
                ORDER BY Timestamp DESC 
                LIMIT @limit;
            ";
            command.Parameters.AddWithValue("@symbol", symbol);
            command.Parameters.AddWithValue("@limit", limit);

            var prices = new List<PriceData>();
            using var reader = await command.ExecuteReaderAsync(cancellationToken);
            while (await reader.ReadAsync(cancellationToken))
            {
                prices.Add(new PriceData
                {
                    Id = reader.GetInt32(0),
                    Symbol = reader.GetString(1),
                    Bid = Convert.ToDecimal(reader.GetDouble(2)),
                    Ask = Convert.ToDecimal(reader.GetDouble(3)),
                    Timestamp = reader.GetDateTime(4),
                    Source = reader.IsDBNull(5) ? null : reader.GetString(5)
                });
            }

            return prices;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to get price history");
            throw;
        }
    }

    public async Task SavePriceAsync(PriceData priceData, CancellationToken cancellationToken = default)
    {
        try
        {
            using var connection = new SqliteConnection(_connectionString);
            await connection.OpenAsync(cancellationToken);

            var command = connection.CreateCommand();
            command.CommandText = @"
                INSERT INTO PriceData (Symbol, Bid, Ask, Timestamp, Source)
                VALUES (@symbol, @bid, @ask, @timestamp, @source);
            ";
            command.Parameters.AddWithValue("@symbol", priceData.Symbol);
            command.Parameters.AddWithValue("@bid", priceData.Bid);
            command.Parameters.AddWithValue("@ask", priceData.Ask);
            command.Parameters.AddWithValue("@timestamp", priceData.Timestamp);
            command.Parameters.AddWithValue("@source", priceData.Source ?? (object)DBNull.Value);

            await command.ExecuteNonQueryAsync(cancellationToken);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to save price");
            throw;
        }
    }

    public async Task<string> BackupToJsonAsync(CancellationToken cancellationToken = default)
    {
        try
        {
            var prices = await GetPriceHistoryAsync("XAUUSD", int.MaxValue, cancellationToken);
            var backup = new
            {
                BackupDate = DateTime.UtcNow,
                Symbol = "XAUUSD",
                Prices = prices
            };

            return JsonSerializer.Serialize(backup, new JsonSerializerOptions { WriteIndented = true });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to create backup");
            throw;
        }
    }

    public async Task RestoreFromJsonAsync(string jsonContent, CancellationToken cancellationToken = default)
    {
        try
        {
            var backup = JsonSerializer.Deserialize<dynamic>(jsonContent);
            if (backup is null)
            {
                throw new InvalidOperationException("Invalid backup format");
            }

            _logger.LogInformation("Restore from JSON not fully implemented - data validation needed");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to restore from JSON");
            throw;
        }
    }
}

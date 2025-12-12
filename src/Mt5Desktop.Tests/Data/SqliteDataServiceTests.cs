using Microsoft.Extensions.Logging;
using Moq;
using Mt5Desktop.Domain.Models;
using Mt5Desktop.Infrastructure.Data;
using Xunit;

namespace Mt5Desktop.Tests.Data;

public class SqliteDataServiceTests : IDisposable
{
    private readonly string _testDbPath;
    private readonly Mock<ILogger<SqliteDataService>> _loggerMock;

    public SqliteDataServiceTests()
    {
        _testDbPath = Path.Combine(Path.GetTempPath(), $"test_{Guid.NewGuid()}.db");
        _loggerMock = new Mock<ILogger<SqliteDataService>>();
    }

    public void Dispose()
    {
        if (File.Exists(_testDbPath))
        {
            File.Delete(_testDbPath);
        }
    }

    private SqliteDataService CreateService()
    {
        return new SqliteDataService(_testDbPath, _loggerMock.Object);
    }

    [Fact]
    public async Task InitializeDatabase_ShouldCreateDatabase()
    {
        var service = CreateService();
        
        await service.InitializeDatabaseAsync();

        Assert.True(File.Exists(_testDbPath));
    }

    [Fact]
    public async Task SavePrice_ShouldSavePriceData()
    {
        var service = CreateService();
        await service.InitializeDatabaseAsync();

        var price = new PriceData
        {
            Symbol = "XAUUSD",
            Bid = 1950.50m,
            Ask = 1950.60m,
            Timestamp = DateTime.UtcNow,
            Source = "Test"
        };

        await service.SavePriceAsync(price);
        var retrieved = await service.GetLatestPriceAsync();

        Assert.NotNull(retrieved);
        Assert.Equal("XAUUSD", retrieved.Symbol);
        Assert.Equal(1950.50m, retrieved.Bid);
    }

    [Fact]
    public async Task GetLatestPrice_WhenEmpty_ShouldReturnNull()
    {
        var service = CreateService();
        await service.InitializeDatabaseAsync();

        var price = await service.GetLatestPriceAsync();

        Assert.Null(price);
    }

    [Fact]
    public async Task GetPriceHistory_ShouldReturnMultiplePrices()
    {
        var service = CreateService();
        await service.InitializeDatabaseAsync();

        for (int i = 0; i < 5; i++)
        {
            await service.SavePriceAsync(new PriceData
            {
                Symbol = "XAUUSD",
                Bid = 1950m + i,
                Ask = 1950.1m + i,
                Timestamp = DateTime.UtcNow.AddHours(-i),
                Source = "Test"
            });
        }

        var history = await service.GetPriceHistoryAsync(limit: 10);

        Assert.Equal(5, history.Count());
    }

    [Fact]
    public async Task BackupToJson_ShouldCreateValidJson()
    {
        var service = CreateService();
        await service.InitializeDatabaseAsync();

        await service.SavePriceAsync(new PriceData
        {
            Symbol = "XAUUSD",
            Bid = 1950.50m,
            Ask = 1950.60m,
            Timestamp = DateTime.UtcNow,
            Source = "Test"
        });

        var json = await service.BackupToJsonAsync();

        Assert.NotEmpty(json);
        Assert.Contains("XAUUSD", json);
        Assert.Contains("BackupDate", json);
    }
}

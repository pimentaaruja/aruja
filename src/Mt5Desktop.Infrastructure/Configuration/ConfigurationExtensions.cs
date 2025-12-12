using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Mt5Desktop.Domain.Models;
using Mt5Desktop.Domain.Services;
using Mt5Desktop.Infrastructure.Bridge;
using Mt5Desktop.Infrastructure.Data;

namespace Mt5Desktop.Infrastructure.Configuration;

public static class ConfigurationExtensions
{
    public static IServiceCollection AddMt5Infrastructure(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        var mt5Config = configuration.GetSection("Mt5Connection").Get<Mt5ConnectionConfig>() 
            ?? new Mt5ConnectionConfig();

        services.AddSingleton(mt5Config);

        services.AddSingleton<IMt5BridgeService>(sp =>
            new Mt5BridgeService(mt5Config, sp.GetRequiredService<Microsoft.Extensions.Logging.ILogger<Mt5BridgeService>>()));

        services.AddSingleton<IDataService>(sp =>
        {
            var dbPath = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData),
                "Mt5Desktop",
                "mt5data.db");

            Directory.CreateDirectory(Path.GetDirectoryName(dbPath)!);

            return new SqliteDataService(dbPath, sp.GetRequiredService<Microsoft.Extensions.Logging.ILogger<SqliteDataService>>());
        });

        return services;
    }
}

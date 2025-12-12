using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Mt5Desktop.Domain.Models;
using Mt5Desktop.Domain.Services;
using Mt5Desktop.Infrastructure.Bridge;
using Mt5Desktop.Infrastructure.Data;
using Mt5Desktop.Presentation.Services;
using Mt5Desktop.Presentation.ViewModels;

namespace Mt5Desktop.App;

public static class Program
{
    public static void Main(string[] args)
    {
        var host = CreateHostBuilder(args).Build();
        
        // Initialize database on startup
        var dataService = host.Services.GetRequiredService<IDataService>();
        dataService.InitializeDatabaseAsync().Wait();
        
        host.Run();
    }

    public static IHostBuilder CreateHostBuilder(string[] args) =>
        Host.CreateDefaultBuilder(args)
            .ConfigureAppConfiguration((context, config) =>
            {
                config
                    .SetBasePath(Directory.GetCurrentDirectory())
                    .AddJsonFile("appsettings.json", optional: true, reloadOnChange: true)
                    .AddJsonFile($"appsettings.{context.HostingEnvironment.EnvironmentName}.json", optional: true, reloadOnChange: true)
                    .AddEnvironmentVariables();
            })
            .ConfigureServices((context, services) =>
            {
                // Configuration
                var mt5Config = context.Configuration.GetSection("Mt5Connection").Get<Mt5ConnectionConfig>() 
                    ?? new Mt5ConnectionConfig();
                
                services.AddSingleton(mt5Config);

                // Core services
                services.AddSingleton<IMt5BridgeService>(sp => 
                    new Mt5BridgeService(mt5Config, sp.GetRequiredService<ILogger<Mt5BridgeService>>()));
                
                services.AddSingleton<IDataService>(sp =>
                {
                    var dbPath = Path.Combine(
                        Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData),
                        "Mt5Desktop",
                        "mt5data.db");
                    
                    Directory.CreateDirectory(Path.GetDirectoryName(dbPath)!);
                    
                    return new SqliteDataService(dbPath, sp.GetRequiredService<ILogger<SqliteDataService>>());
                });

                services.AddSingleton<ITrayIconService>(sp =>
                    new TrayIconService(sp.GetRequiredService<ILogger<TrayIconService>>()));

                // View models
                services.AddSingleton<MainViewModel>();
                services.AddSingleton<SettingsViewModel>(sp =>
                    new SettingsViewModel(mt5Config, () =>
                    {
                        // Configuration changed callback
                    }));

                // Logging
                services.AddLogging(config =>
                {
                    config.ClearProviders();
                    config.AddConsole();
                    config.AddDebug();
                    config.SetMinimumLevel(LogLevel.Information);
                });
            });
}

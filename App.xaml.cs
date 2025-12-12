using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using TradingPlatform.Core.Services;
using TradingPlatform.Data.Persistence;
using TradingPlatform.Presentation.ViewModels;
using TradingPlatform.Presentation.Views;
using Microsoft.UI.Xaml;

namespace TradingPlatform.App
{
    public partial class App : Application
    {
        private IHost? _host;
        public IServiceProvider? Services { get; private set; }

        public App()
        {
            this.InitializeComponent();
            ConfigureServices();
        }

        private void ConfigureServices()
        {
            var builder = Host.CreateApplicationBuilder();
            
            // Add services
            builder.Services.AddTransient<MainWindow>();
            builder.Services.AddSingleton<MainViewModel>();
            
            // Core services
            builder.Services.AddSingleton<ISignalsEngine, SignalsEngine>();
            builder.Services.AddSingleton<IMarketDataService, MarketDataService>();
            builder.Services.AddSingleton<IRiskManager, RiskManager>();
            builder.Services.AddSingleton<IJournalService, JournalService>();
            builder.Services.AddSingleton<IBacktestService, BacktestService>();
            
            // Data services
            builder.Services.AddSingleton<IDataContext, SQLiteDataContext>();
            builder.Services.AddSingleton<IUserProfileService, UserProfileService>();
            
            // Tab ViewModels
            builder.Services.AddTransient<SignalsViewModel>();
            builder.Services.AddTransient<LiveChartViewModel>();
            builder.Services.AddTransient<StrategiesViewModel>();
            builder.Services.AddTransient<JournalViewModel>();
            builder.Services.AddTransient<RiskViewModel>();
            builder.Services.AddTransient<ToolsViewModel>();

            _host = builder.Build();
            Services = _host.Services;
        }

        protected override Window CreateWindow()
        {
            var window = _host!.Services.GetRequiredService<MainWindow>();
            
            return window;
        }

        protected override void OnLaunched(LaunchActivatedEventArgs args)
        {
            base.OnLaunched(args);
            
            // Initialize database
            var dataContext = _host!.Services.GetRequiredService<IDataContext>();
            dataContext.Initialize();
            
            // Start background services
            var signalsEngine = _host!.Services.GetRequiredService<ISignalsEngine>();
            signalsEngine.Start();
            
            var marketDataService = _host!.Services.GetRequiredService<IMarketDataService>();
            marketDataService.Start();
        }

        protected override void OnSuspending(object? sender, SuspendingEventArgs e)
        {
            base.OnSuspending(sender, e);
            
            // Stop services gracefully
            if (_host != null)
            {
                var signalsEngine = _host.Services.GetRequiredService<ISignalsEngine>();
                signalsEngine.Stop();
                
                var marketDataService = _host.Services.GetRequiredService<IMarketDataService>();
                marketDataService.Stop();
            }
        }
    }
}
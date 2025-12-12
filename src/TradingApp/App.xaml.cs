using System;
using System.Windows;
using TradingApp.Services;

namespace TradingApp
{
    public partial class App : Application
    {
        private SystemTrayManager _trayManager;
        private UpdateManager _updateManager;

        protected override void OnStartup(StartupEventArgs e)
        {
            base.OnStartup(e);

            DiagnosticsService.Initialize();
            DiagnosticsService.LogInfo("Application starting...");
            DiagnosticsService.LogInfo(DiagnosticsService.GetSystemInfo());

            try
            {
                _trayManager = new SystemTrayManager();
                _trayManager.Initialize();

                _updateManager = new UpdateManager();
                _updateManager.Initialize();

                if (Settings.UserSettings.Instance.CheckUpdatesOnStartup)
                {
                    _updateManager.CheckForUpdatesAsync();
                }

                DiagnosticsService.LogInfo("Application started successfully");
            }
            catch (Exception ex)
            {
                DiagnosticsService.LogError("Failed to start application", ex);
                MessageBox.Show($"Failed to start application: {ex.Message}", "Error", MessageBoxButton.OK, MessageBoxImage.Error);
                Shutdown(1);
            }
        }

        protected override void OnExit(ExitEventArgs e)
        {
            DiagnosticsService.LogInfo("Application shutting down...");
            _trayManager?.Dispose();
            _updateManager?.Dispose();
            base.OnExit(e);
        }
    }
}

using System;
using System.Threading.Tasks;
using System.Windows;
using Squirrel;

namespace TradingApp.Services
{
    public class UpdateManager : IDisposable
    {
        private Squirrel.UpdateManager _updateManager;
        private const string UpdateUrl = "https://example.com/updates";

        public void Initialize()
        {
            try
            {
                _updateManager = new Squirrel.UpdateManager(UpdateUrl);
            }
            catch (Exception ex)
            {
                System.Diagnostics.Debug.WriteLine($"Failed to initialize update manager: {ex.Message}");
            }
        }

        public async Task CheckForUpdatesAsync(bool showNoUpdateMessage = false)
        {
            try
            {
                if (_updateManager == null)
                {
                    Initialize();
                }

                if (_updateManager == null)
                {
                    if (showNoUpdateMessage)
                    {
                        MessageBox.Show(
                            "Update check is not configured. This is a development build.",
                            "Updates",
                            MessageBoxButton.OK,
                            MessageBoxImage.Information);
                    }
                    return;
                }

                var updateInfo = await _updateManager.CheckForUpdate();

                if (updateInfo.ReleasesToApply.Count > 0)
                {
                    var result = MessageBox.Show(
                        $"A new version is available: {updateInfo.FutureReleaseEntry.Version}\n\n" +
                        "Would you like to download and install it now?",
                        "Update Available",
                        MessageBoxButton.YesNo,
                        MessageBoxImage.Information);

                    if (result == MessageBoxResult.Yes)
                    {
                        await DownloadAndApplyUpdates();
                    }
                }
                else if (showNoUpdateMessage)
                {
                    MessageBox.Show(
                        "You are running the latest version.",
                        "No Updates Available",
                        MessageBoxButton.OK,
                        MessageBoxImage.Information);
                }
            }
            catch (Exception ex)
            {
                if (showNoUpdateMessage)
                {
                    MessageBox.Show(
                        $"Failed to check for updates: {ex.Message}\n\n" +
                        "This may be normal if you are running a development build or if the update server is not configured.",
                        "Update Check Failed",
                        MessageBoxButton.OK,
                        MessageBoxImage.Warning);
                }
                System.Diagnostics.Debug.WriteLine($"Update check failed: {ex.Message}");
            }
        }

        private async Task DownloadAndApplyUpdates()
        {
            try
            {
                var progressWindow = new UpdateProgressWindow();
                progressWindow.Show();

                await _updateManager.UpdateApp((progress) =>
                {
                    progressWindow.UpdateProgress(progress);
                });

                progressWindow.Close();

                var result = MessageBox.Show(
                    "Update has been downloaded and installed.\n\n" +
                    "The application needs to restart to apply the update.\n\n" +
                    "Restart now?",
                    "Update Ready",
                    MessageBoxButton.YesNo,
                    MessageBoxImage.Question);

                if (result == MessageBoxResult.Yes)
                {
                    Squirrel.UpdateManager.RestartApp();
                }
            }
            catch (Exception ex)
            {
                MessageBox.Show(
                    $"Failed to download or install updates: {ex.Message}",
                    "Update Failed",
                    MessageBoxButton.OK,
                    MessageBoxImage.Error);
            }
        }

        public void Dispose()
        {
            _updateManager?.Dispose();
        }
    }

    public class UpdateProgressWindow : Window
    {
        private System.Windows.Controls.ProgressBar _progressBar;
        private System.Windows.Controls.TextBlock _statusText;

        public UpdateProgressWindow()
        {
            Title = "Downloading Update";
            Width = 400;
            Height = 150;
            WindowStartupLocation = WindowStartupLocation.CenterScreen;
            ResizeMode = ResizeMode.NoResize;

            var stackPanel = new System.Windows.Controls.StackPanel
            {
                Margin = new Thickness(20)
            };

            _statusText = new System.Windows.Controls.TextBlock
            {
                Text = "Downloading update...",
                Margin = new Thickness(0, 0, 0, 10)
            };

            _progressBar = new System.Windows.Controls.ProgressBar
            {
                Height = 30,
                Minimum = 0,
                Maximum = 100
            };

            stackPanel.Children.Add(_statusText);
            stackPanel.Children.Add(_progressBar);

            Content = stackPanel;
        }

        public void UpdateProgress(int percentage)
        {
            Dispatcher.Invoke(() =>
            {
                _progressBar.Value = percentage;
                _statusText.Text = $"Downloading update... {percentage}%";
            });
        }
    }
}

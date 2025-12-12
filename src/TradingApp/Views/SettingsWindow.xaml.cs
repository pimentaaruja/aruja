using System;
using System.Windows;
using System.Windows.Media;
using Microsoft.Win32;
using TradingApp.Settings;
using TradingApp.Services;

namespace TradingApp.Views
{
    public partial class SettingsWindow : Window
    {
        private readonly UpdateManager _updateManager;

        public SettingsWindow()
        {
            InitializeComponent();
            _updateManager = new UpdateManager();
            LoadSettings();
        }

        private void LoadSettings()
        {
            var settings = UserSettings.Instance;

            AutoStartCheckBox.IsChecked = settings.AutoStart;
            MinimizeToTrayCheckBox.IsChecked = settings.MinimizeToTray;
            CheckUpdatesOnStartupCheckBox.IsChecked = settings.CheckUpdatesOnStartup;
            PlaySoundsCheckBox.IsChecked = settings.PlaySounds;

            TestModeRadio.IsChecked = settings.TradingMode == TradingMode.Test;
            PaperModeRadio.IsChecked = settings.TradingMode == TradingMode.Paper;
            LiveModeRadio.IsChecked = settings.TradingMode == TradingMode.Live;

            TelegramUrlTextBox.Text = settings.TelegramChannelUrl;
            ZeroMQConnectionTextBox.Text = settings.MT5ConnectionString;

            PrimaryColorTextBox.Text = settings.PrimaryColor;
            AccentColorTextBox.Text = settings.AccentColor;
            UseGradientsCheckBox.IsChecked = settings.UseGradients;
            GradientStartTextBox.Text = settings.GradientStartColor;
            GradientEndTextBox.Text = settings.GradientEndColor;

            EnableSoundsCheckBox.IsChecked = settings.EnableNotificationSounds;
            EnableConfettiCheckBox.IsChecked = settings.EnableConfetti;

            AutoBackupCheckBox.IsChecked = settings.AutoBackup;
            BackupLocationTextBox.Text = settings.BackupLocation;

            AutoCheckUpdatesCheckBox.IsChecked = settings.CheckUpdatesOnStartup;
            
            UpdatePreview();
        }

        private void Save_Click(object sender, RoutedEventArgs e)
        {
            try
            {
                var settings = UserSettings.Instance;

                settings.AutoStart = AutoStartCheckBox.IsChecked == true;
                settings.MinimizeToTray = MinimizeToTrayCheckBox.IsChecked == true;
                settings.CheckUpdatesOnStartup = CheckUpdatesOnStartupCheckBox.IsChecked == true;
                settings.PlaySounds = PlaySoundsCheckBox.IsChecked == true;

                if (TestModeRadio.IsChecked == true)
                    settings.TradingMode = TradingMode.Test;
                else if (PaperModeRadio.IsChecked == true)
                    settings.TradingMode = TradingMode.Paper;
                else if (LiveModeRadio.IsChecked == true)
                {
                    var result = MessageBox.Show(
                        "WARNING: You are about to enable LIVE trading mode.\n\n" +
                        "This will execute real trades with real money.\n\n" +
                        "Are you absolutely sure you want to continue?",
                        "Live Trading Warning",
                        MessageBoxButton.YesNo,
                        MessageBoxImage.Warning);

                    if (result == MessageBoxResult.No)
                        return;

                    settings.TradingMode = TradingMode.Live;
                }

                settings.TelegramChannelUrl = TelegramUrlTextBox.Text;
                settings.MT5ConnectionString = ZeroMQConnectionTextBox.Text;

                settings.PrimaryColor = PrimaryColorTextBox.Text;
                settings.AccentColor = AccentColorTextBox.Text;
                settings.UseGradients = UseGradientsCheckBox.IsChecked == true;
                settings.GradientStartColor = GradientStartTextBox.Text;
                settings.GradientEndColor = GradientEndTextBox.Text;

                settings.EnableNotificationSounds = EnableSoundsCheckBox.IsChecked == true;
                settings.EnableConfetti = EnableConfettiCheckBox.IsChecked == true;

                settings.AutoBackup = AutoBackupCheckBox.IsChecked == true;
                settings.BackupLocation = BackupLocationTextBox.Text;

                if (AutoStartCheckBox.IsChecked == true)
                {
                    AutoStartManager.EnableAutoStart();
                }
                else
                {
                    AutoStartManager.DisableAutoStart();
                }

                settings.Save();

                DialogResult = true;
                Close();
            }
            catch (Exception ex)
            {
                MessageBox.Show($"Error saving settings: {ex.Message}", "Error", MessageBoxButton.OK, MessageBoxImage.Error);
            }
        }

        private void Cancel_Click(object sender, RoutedEventArgs e)
        {
            DialogResult = false;
            Close();
        }

        private void JoinTelegram_Click(object sender, RoutedEventArgs e)
        {
            var url = TelegramUrlTextBox.Text;
            if (!string.IsNullOrEmpty(url))
            {
                System.Diagnostics.Process.Start(new System.Diagnostics.ProcessStartInfo
                {
                    FileName = url,
                    UseShellExecute = true
                });
            }
        }

        private void TestConnection_Click(object sender, RoutedEventArgs e)
        {
            try
            {
                ConnectionStatusText.Text = "Testing connection...";
                ConnectionStatusText.Foreground = Brushes.Orange;

                var connector = new MT5Connector();
                bool connected = connector.TestConnection(ZeroMQConnectionTextBox.Text);

                if (connected)
                {
                    ConnectionStatusText.Text = "Connected successfully!";
                    ConnectionStatusText.Foreground = Brushes.Green;
                }
                else
                {
                    ConnectionStatusText.Text = "Connection failed";
                    ConnectionStatusText.Foreground = Brushes.Red;
                }
            }
            catch (Exception ex)
            {
                ConnectionStatusText.Text = $"Error: {ex.Message}";
                ConnectionStatusText.Foreground = Brushes.Red;
            }
        }

        private void OpenBridgeFolder_Click(object sender, RoutedEventArgs e)
        {
            var bridgePath = System.IO.Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "MT5Bridge");
            if (System.IO.Directory.Exists(bridgePath))
            {
                System.Diagnostics.Process.Start("explorer.exe", bridgePath);
            }
        }

        private void ViewMT5Guide_Click(object sender, RoutedEventArgs e)
        {
            var guideWindow = new MT5GuideWindow();
            guideWindow.Owner = this;
            guideWindow.ShowDialog();
        }

        private void Theme_SelectionChanged(object sender, System.Windows.Controls.SelectionChangedEventArgs e)
        {
            UpdatePreview();
        }

        private void PickPrimaryColor_Click(object sender, RoutedEventArgs e)
        {
            var color = PickColor();
            if (color.HasValue)
            {
                PrimaryColorTextBox.Text = color.Value;
                UpdatePreview();
            }
        }

        private void PickAccentColor_Click(object sender, RoutedEventArgs e)
        {
            var color = PickColor();
            if (color.HasValue)
            {
                AccentColorTextBox.Text = color.Value;
                UpdatePreview();
            }
        }

        private void PickGradientStart_Click(object sender, RoutedEventArgs e)
        {
            var color = PickColor();
            if (color.HasValue)
            {
                GradientStartTextBox.Text = color.Value;
                UpdatePreview();
            }
        }

        private void PickGradientEnd_Click(object sender, RoutedEventArgs e)
        {
            var color = PickColor();
            if (color.HasValue)
            {
                GradientEndTextBox.Text = color.Value;
                UpdatePreview();
            }
        }

        private string? PickColor()
        {
            var dialog = new System.Windows.Forms.ColorDialog();
            if (dialog.ShowDialog() == System.Windows.Forms.DialogResult.OK)
            {
                return $"#{dialog.Color.R:X2}{dialog.Color.G:X2}{dialog.Color.B:X2}";
            }
            return null;
        }

        private void UpdatePreview()
        {
            try
            {
                if (UseGradientsCheckBox.IsChecked == true)
                {
                    var startColor = (Color)ColorConverter.ConvertFromString(GradientStartTextBox.Text);
                    var endColor = (Color)ColorConverter.ConvertFromString(GradientEndTextBox.Text);
                    
                    PreviewBorder.Background = new LinearGradientBrush(startColor, endColor, 45);
                }
                else
                {
                    var primaryColor = (Color)ColorConverter.ConvertFromString(PrimaryColorTextBox.Text);
                    PreviewBorder.Background = new SolidColorBrush(primaryColor);
                }
            }
            catch
            {
            }
        }

        private void TestSound_Click(object sender, RoutedEventArgs e)
        {
            SoundManager.PlayNotificationSound();
        }

        private void TestConfetti_Click(object sender, RoutedEventArgs e)
        {
            MessageBox.Show("Confetti effect would appear here!", "Test", MessageBoxButton.OK, MessageBoxImage.Information);
        }

        private void CreateBackup_Click(object sender, RoutedEventArgs e)
        {
            var dialog = new SaveFileDialog
            {
                Filter = "Backup files (*.bak)|*.bak|All files (*.*)|*.*",
                DefaultExt = ".bak",
                FileName = $"TradingApp_Backup_{DateTime.Now:yyyyMMdd_HHmmss}.bak"
            };

            if (dialog.ShowDialog() == true)
            {
                try
                {
                    BackupManager.CreateBackup(dialog.FileName);
                    MessageBox.Show("Backup created successfully!", "Success", MessageBoxButton.OK, MessageBoxImage.Information);
                }
                catch (Exception ex)
                {
                    MessageBox.Show($"Error creating backup: {ex.Message}", "Error", MessageBoxButton.OK, MessageBoxImage.Error);
                }
            }
        }

        private void RestoreBackup_Click(object sender, RoutedEventArgs e)
        {
            var dialog = new OpenFileDialog
            {
                Filter = "Backup files (*.bak)|*.bak|All files (*.*)|*.*"
            };

            if (dialog.ShowDialog() == true)
            {
                var result = MessageBox.Show(
                    "Restoring from backup will overwrite all current settings.\n\nContinue?",
                    "Confirm Restore",
                    MessageBoxButton.YesNo,
                    MessageBoxImage.Warning);

                if (result == MessageBoxResult.Yes)
                {
                    try
                    {
                        BackupManager.RestoreBackup(dialog.FileName);
                        LoadSettings();
                        MessageBox.Show("Backup restored successfully!", "Success", MessageBoxButton.OK, MessageBoxImage.Information);
                    }
                    catch (Exception ex)
                    {
                        MessageBox.Show($"Error restoring backup: {ex.Message}", "Error", MessageBoxButton.OK, MessageBoxImage.Error);
                    }
                }
            }
        }

        private void BrowseBackupLocation_Click(object sender, RoutedEventArgs e)
        {
            var dialog = new System.Windows.Forms.FolderBrowserDialog();
            if (dialog.ShowDialog() == System.Windows.Forms.DialogResult.OK)
            {
                BackupLocationTextBox.Text = dialog.SelectedPath;
            }
        }

        private async void CheckUpdatesNow_Click(object sender, RoutedEventArgs e)
        {
            UpdateStatusText.Text = "Checking for updates...";
            await _updateManager.CheckForUpdatesAsync(showNoUpdateMessage: true);
        }
    }
}

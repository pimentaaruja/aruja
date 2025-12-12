using System;
using System.Windows;
using TradingApp.Settings;
using TradingApp.Views;

namespace TradingApp
{
    public partial class MainWindow : Window
    {
        public MainWindow()
        {
            InitializeComponent();
            LoadTradingMode();
        }

        private void LoadTradingMode()
        {
            var mode = UserSettings.Instance.TradingMode;
            TestModeMenu.IsChecked = mode == TradingMode.Test;
            PaperModeMenu.IsChecked = mode == TradingMode.Paper;
            LiveModeMenu.IsChecked = mode == TradingMode.Live;
            ModeText.Text = mode.ToString();
        }

        private void Window_StateChanged(object sender, EventArgs e)
        {
            if (WindowState == WindowState.Minimized && UserSettings.Instance.MinimizeToTray)
            {
                Hide();
            }
        }

        private void Settings_Click(object sender, RoutedEventArgs e)
        {
            var settingsWindow = new SettingsWindow();
            settingsWindow.Owner = this;
            if (settingsWindow.ShowDialog() == true)
            {
                LoadTradingMode();
            }
        }

        private void Exit_Click(object sender, RoutedEventArgs e)
        {
            Application.Current.Shutdown();
        }

        private void QuickSignal_Click(object sender, RoutedEventArgs e)
        {
            var quickSignalWindow = new QuickSignalWindow();
            quickSignalWindow.Owner = this;
            quickSignalWindow.ShowDialog();
        }

        private void CheckUpdates_Click(object sender, RoutedEventArgs e)
        {
            var updateManager = new Services.UpdateManager();
            updateManager.CheckForUpdatesAsync(showNoUpdateMessage: true);
        }

        private void JoinTelegram_Click(object sender, RoutedEventArgs e)
        {
            var telegramUrl = UserSettings.Instance.TelegramChannelUrl;
            if (!string.IsNullOrEmpty(telegramUrl))
            {
                System.Diagnostics.Process.Start(new System.Diagnostics.ProcessStartInfo
                {
                    FileName = telegramUrl,
                    UseShellExecute = true
                });
            }
            else
            {
                MessageBox.Show("Telegram channel URL not configured.", "Information", MessageBoxButton.OK, MessageBoxImage.Information);
            }
        }

        private void MT5Guide_Click(object sender, RoutedEventArgs e)
        {
            var guideWindow = new MT5GuideWindow();
            guideWindow.Owner = this;
            guideWindow.ShowDialog();
        }

        private void About_Click(object sender, RoutedEventArgs e)
        {
            MessageBox.Show($"Trading Application v{System.Reflection.Assembly.GetExecutingAssembly().GetName().Version}\n\n" +
                          "Professional trading application with MT5 integration.\n" +
                          "Telemetry-free and privacy-focused.",
                          "About", MessageBoxButton.OK, MessageBoxImage.Information);
        }

        private void AddRule_Click(object sender, RoutedEventArgs e)
        {
            var ruleEditor = new RuleEditorWindow();
            ruleEditor.Owner = this;
            ruleEditor.ShowDialog();
        }

        private void EditRule_Click(object sender, RoutedEventArgs e)
        {
            if (RulesListBox.SelectedItem != null)
            {
                var ruleEditor = new RuleEditorWindow(RulesListBox.SelectedItem);
                ruleEditor.Owner = this;
                ruleEditor.ShowDialog();
            }
        }

        private void DeleteRule_Click(object sender, RoutedEventArgs e)
        {
            if (RulesListBox.SelectedItem != null)
            {
                var result = MessageBox.Show("Delete selected rule?", "Confirm", MessageBoxButton.YesNo, MessageBoxImage.Question);
                if (result == MessageBoxResult.Yes)
                {
                }
            }
        }

        private void AddSession_Click(object sender, RoutedEventArgs e)
        {
            var sessionEditor = new SessionEditorWindow();
            sessionEditor.Owner = this;
            sessionEditor.ShowDialog();
        }

        private void EditSession_Click(object sender, RoutedEventArgs e)
        {
            if (SessionsListBox.SelectedItem != null)
            {
                var sessionEditor = new SessionEditorWindow(SessionsListBox.SelectedItem);
                sessionEditor.Owner = this;
                sessionEditor.ShowDialog();
            }
        }

        private void DeleteSession_Click(object sender, RoutedEventArgs e)
        {
            if (SessionsListBox.SelectedItem != null)
            {
                var result = MessageBox.Show("Delete selected session?", "Confirm", MessageBoxButton.YesNo, MessageBoxImage.Question);
                if (result == MessageBoxResult.Yes)
                {
                }
            }
        }
    }
}

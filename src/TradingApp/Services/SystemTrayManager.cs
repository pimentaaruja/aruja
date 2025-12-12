using System;
using System.Windows;
using Hardcodet.Wpf.TaskbarNotification;
using TradingApp.Views;

namespace TradingApp.Services
{
    public class SystemTrayManager : IDisposable
    {
        private TaskbarIcon _notifyIcon;
        private bool _isMuted = false;

        public void Initialize()
        {
            _notifyIcon = new TaskbarIcon
            {
                IconSource = new System.Windows.Media.Imaging.BitmapImage(
                    new Uri("pack://application:,,,/Assets/Icons/tray-icon.ico")),
                ToolTipText = "Trading Application"
            };

            _notifyIcon.TrayLeftMouseDown += (s, e) => ShowMainWindow();
            _notifyIcon.TrayRightMouseDown += (s, e) => ShowContextMenu();
        }

        private void ShowMainWindow()
        {
            var mainWindow = Application.Current.MainWindow;
            if (mainWindow != null)
            {
                mainWindow.Show();
                mainWindow.WindowState = WindowState.Normal;
                mainWindow.Activate();
            }
        }

        private void ShowContextMenu()
        {
            var contextMenu = new System.Windows.Controls.ContextMenu();

            var quickSignalItem = new System.Windows.Controls.MenuItem
            {
                Header = "Quick Signal Entry..."
            };
            quickSignalItem.Click += (s, e) =>
            {
                var quickSignalWindow = new QuickSignalWindow();
                quickSignalWindow.Show();
            };
            contextMenu.Items.Add(quickSignalItem);

            contextMenu.Items.Add(new System.Windows.Controls.Separator());

            var muteItem = new System.Windows.Controls.MenuItem
            {
                Header = _isMuted ? "Unmute Notifications" : "Mute Notifications",
                IsCheckable = true,
                IsChecked = _isMuted
            };
            muteItem.Click += (s, e) =>
            {
                _isMuted = !_isMuted;
                muteItem.Header = _isMuted ? "Unmute Notifications" : "Mute Notifications";
                muteItem.IsChecked = _isMuted;
            };
            contextMenu.Items.Add(muteItem);

            contextMenu.Items.Add(new System.Windows.Controls.Separator());

            var settingsItem = new System.Windows.Controls.MenuItem
            {
                Header = "Settings"
            };
            settingsItem.Click += (s, e) =>
            {
                var settingsWindow = new SettingsWindow();
                settingsWindow.Show();
            };
            contextMenu.Items.Add(settingsItem);

            contextMenu.Items.Add(new System.Windows.Controls.Separator());

            var exitItem = new System.Windows.Controls.MenuItem
            {
                Header = "Exit"
            };
            exitItem.Click += (s, e) => Application.Current.Shutdown();
            contextMenu.Items.Add(exitItem);

            contextMenu.IsOpen = true;
        }

        public void ShowNotification(string title, string message)
        {
            if (!_isMuted)
            {
                _notifyIcon?.ShowBalloonTip(title, message, Hardcodet.Wpf.TaskbarNotification.BalloonIcon.Info);
            }
        }

        public void Dispose()
        {
            _notifyIcon?.Dispose();
        }
    }
}

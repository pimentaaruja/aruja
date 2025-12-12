using System;
using System.IO;
using Newtonsoft.Json;

namespace TradingApp.Settings
{
    public enum TradingMode
    {
        Test,
        Paper,
        Live
    }

    public class UserSettings
    {
        private static UserSettings _instance;
        private static readonly string SettingsPath = Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData),
            "TradingApp",
            "settings.json");

        public static UserSettings Instance
        {
            get
            {
                if (_instance == null)
                {
                    _instance = Load();
                }
                return _instance;
            }
        }

        public bool AutoStart { get; set; } = false;
        public bool MinimizeToTray { get; set; } = true;
        public bool CheckUpdatesOnStartup { get; set; } = true;
        public bool PlaySounds { get; set; } = true;
        public TradingMode TradingMode { get; set; } = TradingMode.Test;
        public string TelegramChannelUrl { get; set; } = "https://t.me/your_channel";
        public string MT5ConnectionString { get; set; } = "tcp://localhost:5555";
        public int SelectedMT5Connector { get; set; } = 0;

        public string PrimaryColor { get; set; } = "#0078D4";
        public string AccentColor { get; set; } = "#106EBE";
        public bool UseGradients { get; set; } = false;
        public string GradientStartColor { get; set; } = "#0078D4";
        public string GradientEndColor { get; set; } = "#00BCF2";
        public string ThemeName { get; set; } = "Light";

        public bool EnableNotificationSounds { get; set; } = true;
        public string SignalSoundFile { get; set; } = "chime.wav";
        public bool EnableConfetti { get; set; } = true;

        public bool AutoBackup { get; set; } = true;
        public string BackupLocation { get; set; } = Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments),
            "TradingApp", "Backups");

        public string UpdateChannel { get; set; } = "Stable";
        public string UpdateFrequency { get; set; } = "OnStartup";

        private static UserSettings Load()
        {
            try
            {
                if (File.Exists(SettingsPath))
                {
                    var json = File.ReadAllText(SettingsPath);
                    return JsonConvert.DeserializeObject<UserSettings>(json);
                }
            }
            catch (Exception ex)
            {
                System.Diagnostics.Debug.WriteLine($"Failed to load settings: {ex.Message}");
            }

            return new UserSettings();
        }

        public void Save()
        {
            try
            {
                var directory = Path.GetDirectoryName(SettingsPath);
                if (!Directory.Exists(directory))
                {
                    Directory.CreateDirectory(directory);
                }

                var json = JsonConvert.SerializeObject(this, Formatting.Indented);
                File.WriteAllText(SettingsPath, json);
            }
            catch (Exception ex)
            {
                System.Diagnostics.Debug.WriteLine($"Failed to save settings: {ex.Message}");
                throw;
            }
        }
    }
}

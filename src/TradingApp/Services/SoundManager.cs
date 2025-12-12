using System;
using System.IO;
using System.Media;

namespace TradingApp.Services
{
    public static class SoundManager
    {
        public static void PlayNotificationSound()
        {
            try
            {
                var settings = Settings.UserSettings.Instance;
                if (!settings.EnableNotificationSounds)
                    return;

                var soundFile = Path.Combine(
                    AppDomain.CurrentDomain.BaseDirectory,
                    "Assets",
                    "Sounds",
                    settings.SignalSoundFile);

                if (File.Exists(soundFile))
                {
                    using (var player = new SoundPlayer(soundFile))
                    {
                        player.Play();
                    }
                }
                else
                {
                    SystemSounds.Beep.Play();
                }
            }
            catch (Exception ex)
            {
                System.Diagnostics.Debug.WriteLine($"Failed to play sound: {ex.Message}");
            }
        }

        public static void PlayTradeSuccessSound()
        {
            PlayNotificationSound();
        }
    }
}

using System;
using System.IO;
using Microsoft.Win32;

namespace TradingApp.Services
{
    public static class AutoStartManager
    {
        private const string AppName = "TradingApp";
        private const string RunKey = @"SOFTWARE\Microsoft\Windows\CurrentVersion\Run";

        public static void EnableAutoStart()
        {
            try
            {
                using (var key = Registry.CurrentUser.OpenSubKey(RunKey, true))
                {
                    var exePath = System.Diagnostics.Process.GetCurrentProcess().MainModule.FileName;
                    key?.SetValue(AppName, $"\"{exePath}\"");
                }
            }
            catch (Exception ex)
            {
                System.Diagnostics.Debug.WriteLine($"Failed to enable auto-start: {ex.Message}");
                throw;
            }
        }

        public static void DisableAutoStart()
        {
            try
            {
                using (var key = Registry.CurrentUser.OpenSubKey(RunKey, true))
                {
                    key?.DeleteValue(AppName, false);
                }
            }
            catch (Exception ex)
            {
                System.Diagnostics.Debug.WriteLine($"Failed to disable auto-start: {ex.Message}");
                throw;
            }
        }

        public static bool IsAutoStartEnabled()
        {
            try
            {
                using (var key = Registry.CurrentUser.OpenSubKey(RunKey, false))
                {
                    var value = key?.GetValue(AppName);
                    return value != null;
                }
            }
            catch
            {
                return false;
            }
        }
    }
}

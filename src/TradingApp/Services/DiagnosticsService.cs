using System;
using System.Diagnostics;
using System.IO;
using System.Text;

namespace TradingApp.Services
{
    public static class DiagnosticsService
    {
        private static readonly string LogPath = Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData),
            "TradingApp",
            "Logs");

        public static void Initialize()
        {
            if (!Directory.Exists(LogPath))
            {
                Directory.CreateDirectory(LogPath);
            }
        }

        public static void LogInfo(string message)
        {
            Log("INFO", message);
        }

        public static void LogWarning(string message)
        {
            Log("WARN", message);
        }

        public static void LogError(string message, Exception ex = null)
        {
            var fullMessage = message;
            if (ex != null)
            {
                fullMessage += $"\nException: {ex.GetType().Name}: {ex.Message}\nStack Trace: {ex.StackTrace}";
            }
            Log("ERROR", fullMessage);
        }

        public static void LogDebug(string message)
        {
#if DEBUG
            Log("DEBUG", message);
#endif
        }

        private static void Log(string level, string message)
        {
            try
            {
                var timestamp = DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss.fff");
                var logEntry = $"[{timestamp}] [{level}] {message}";

                Debug.WriteLine(logEntry);

                var logFile = Path.Combine(LogPath, $"app_{DateTime.Now:yyyyMMdd}.log");
                File.AppendAllText(logFile, logEntry + Environment.NewLine);

                CleanOldLogs();
            }
            catch (Exception ex)
            {
                Debug.WriteLine($"Failed to write log: {ex.Message}");
            }
        }

        private static void CleanOldLogs()
        {
            try
            {
                var files = Directory.GetFiles(LogPath, "app_*.log");
                foreach (var file in files)
                {
                    var fileInfo = new FileInfo(file);
                    if (fileInfo.CreationTime < DateTime.Now.AddDays(-30))
                    {
                        File.Delete(file);
                    }
                }
            }
            catch (Exception ex)
            {
                Debug.WriteLine($"Failed to clean old logs: {ex.Message}");
            }
        }

        public static string GetSystemInfo()
        {
            var sb = new StringBuilder();
            sb.AppendLine("=== System Information ===");
            sb.AppendLine($"Application Version: {System.Reflection.Assembly.GetExecutingAssembly().GetName().Version}");
            sb.AppendLine($"Operating System: {Environment.OSVersion}");
            sb.AppendLine($".NET Version: {Environment.Version}");
            sb.AppendLine($"64-bit OS: {Environment.Is64BitOperatingSystem}");
            sb.AppendLine($"64-bit Process: {Environment.Is64BitProcess}");
            sb.AppendLine($"Processor Count: {Environment.ProcessorCount}");
            sb.AppendLine($"Working Set: {Environment.WorkingSet / 1024 / 1024} MB");
            sb.AppendLine($"Machine Name: {Environment.MachineName}");
            sb.AppendLine($"User Name: {Environment.UserName}");
            sb.AppendLine($"Current Directory: {Environment.CurrentDirectory}");
            sb.AppendLine($"Log Path: {LogPath}");
            return sb.ToString();
        }

        public static void CreateDiagnosticReport(string outputPath)
        {
            try
            {
                var sb = new StringBuilder();
                sb.AppendLine("=== Trading Application Diagnostic Report ===");
                sb.AppendLine($"Generated: {DateTime.Now:yyyy-MM-dd HH:mm:ss}");
                sb.AppendLine();
                sb.AppendLine(GetSystemInfo());
                sb.AppendLine();
                sb.AppendLine("=== Settings ===");
                sb.AppendLine($"Trading Mode: {Settings.UserSettings.Instance.TradingMode}");
                sb.AppendLine($"MT5 Connection: {Settings.UserSettings.Instance.MT5ConnectionString}");
                sb.AppendLine($"Auto Start: {Settings.UserSettings.Instance.AutoStart}");
                sb.AppendLine();
                sb.AppendLine("=== Recent Log Entries ===");

                var logFiles = Directory.GetFiles(LogPath, "app_*.log");
                Array.Sort(logFiles);
                
                if (logFiles.Length > 0)
                {
                    var latestLog = logFiles[^1];
                    var logLines = File.ReadAllLines(latestLog);
                    var recentLines = logLines.Length > 100 ? logLines[^100..] : logLines;
                    foreach (var line in recentLines)
                    {
                        sb.AppendLine(line);
                    }
                }
                else
                {
                    sb.AppendLine("No log files found.");
                }

                File.WriteAllText(outputPath, sb.ToString());
                LogInfo($"Diagnostic report created: {outputPath}");
            }
            catch (Exception ex)
            {
                LogError("Failed to create diagnostic report", ex);
                throw;
            }
        }
    }
}

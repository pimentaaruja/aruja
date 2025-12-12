using System;
using System.IO;
using System.IO.Compression;

namespace TradingApp.Services
{
    public static class BackupManager
    {
        public static void CreateBackup(string backupFilePath)
        {
            try
            {
                var appDataPath = Path.Combine(
                    Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData),
                    "TradingApp");

                if (Directory.Exists(appDataPath))
                {
                    var tempPath = Path.Combine(Path.GetTempPath(), "TradingAppBackup_" + Guid.NewGuid());
                    Directory.CreateDirectory(tempPath);

                    CopyDirectory(appDataPath, tempPath);

                    if (File.Exists(backupFilePath))
                    {
                        File.Delete(backupFilePath);
                    }

                    ZipFile.CreateFromDirectory(tempPath, backupFilePath);

                    Directory.Delete(tempPath, true);
                }
            }
            catch (Exception ex)
            {
                System.Diagnostics.Debug.WriteLine($"Failed to create backup: {ex.Message}");
                throw;
            }
        }

        public static void RestoreBackup(string backupFilePath)
        {
            try
            {
                var appDataPath = Path.Combine(
                    Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData),
                    "TradingApp");

                var tempPath = Path.Combine(Path.GetTempPath(), "TradingAppRestore_" + Guid.NewGuid());

                ZipFile.ExtractToDirectory(backupFilePath, tempPath);

                if (Directory.Exists(appDataPath))
                {
                    Directory.Delete(appDataPath, true);
                }

                Directory.CreateDirectory(appDataPath);
                CopyDirectory(tempPath, appDataPath);

                Directory.Delete(tempPath, true);

                Settings.UserSettings._instance = null;
            }
            catch (Exception ex)
            {
                System.Diagnostics.Debug.WriteLine($"Failed to restore backup: {ex.Message}");
                throw;
            }
        }

        private static void CopyDirectory(string sourceDir, string targetDir)
        {
            Directory.CreateDirectory(targetDir);

            foreach (var file in Directory.GetFiles(sourceDir))
            {
                var fileName = Path.GetFileName(file);
                var destFile = Path.Combine(targetDir, fileName);
                File.Copy(file, destFile, true);
            }

            foreach (var directory in Directory.GetDirectories(sourceDir))
            {
                var dirName = Path.GetFileName(directory);
                var destDir = Path.Combine(targetDir, dirName);
                CopyDirectory(directory, destDir);
            }
        }
    }
}

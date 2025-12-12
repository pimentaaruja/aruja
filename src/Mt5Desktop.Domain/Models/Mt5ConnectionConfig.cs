using Mt5Desktop.Domain.Enums;

namespace Mt5Desktop.Domain.Models;

public class Mt5ConnectionConfig
{
    public Mt5ConnectionType ConnectionType { get; set; } = Mt5ConnectionType.ZeroMQ;
    public string Host { get; set; } = "localhost";
    public int Port { get; set; } = 5555;
    public string NamedPipeName { get; set; } = "Mt5Bridge";
    public string FilePollingPath { get; set; } = string.Empty;
    public int PollingIntervalMs { get; set; } = 1000;
    public bool Enabled { get; set; } = true;
}

# MT5 Bridge Assets

This directory contains bridge components and configuration files for connecting MT5 to the Desktop application via ZeroMQ, Named Pipes, or file polling.

## Structure

- `zeromq/` - ZeroMQ setup scripts and configuration
- `templates/` - MT5 EA and DLL template files
- `config/` - Configuration samples for different connection methods

## ZeroMQ Setup

### Prerequisites

- MetaTrader 5 (MT5) installed
- ZeroMQ library installed on the host machine
- PowerShell (for Windows setup scripts)

### Installation

1. Run the ZeroMQ setup script:

```powershell
.\zeromq\setup.ps1
```

2. Configure MT5 connection in the application settings:
   - Connection Type: ZeroMQ
   - Host: localhost (or remote IP)
   - Port: 5555

3. Deploy the MT5 EA script to MT5's MQL5 folder

### Configuration

See `config/zmq.config.json` for detailed ZeroMQ settings.

## Named Pipe Setup

The Named Pipe connector is compatible with MetaApi bridge. 

Configuration steps:
1. Set connection type to "NamedPipe" in settings
2. Configure pipe name (default: "Mt5Bridge")
3. Ensure MT5 process has appropriate permissions

## File/CSV Polling Setup

For environments where direct connections aren't possible:

1. Set connection type to "FileCsvPolling"
2. Configure the polling directory path
3. MT5 EA writes CSV files with price data
4. Application polls directory for updates

## Templates

### MT5 Expert Advisor (EA)

Location: `templates/Mt5Bridge.mq5`

This EA handles communication with the bridge service and publishes price data.

### DLL Bridge (optional)

Location: `templates/Mt5Bridge.dll`

C++ implementation for high-performance data transmission.

## Running Tests

Test the bridge connection:

```powershell
# Test ZeroMQ connectivity
Get-Process terminal | ForEach-Object { "MT5 Process Found: $($_.ProcessName)" }

# Verify configuration
Test-Path "config/zmq.config.json"
```

## Troubleshooting

### Connection Issues

1. Check MT5 process is running: `Get-Process terminal`
2. Verify firewall allows connection on configured port
3. Check logs in %APPDATA%\Mt5Desktop\logs\

### ZeroMQ Port Already in Use

Change port in `appsettings.json`:

```json
{
  "Mt5Connection": {
    "Port": 5556
  }
}
```

### Named Pipe Connection Fails

Ensure pipe name matches MT5 EA configuration and check user permissions.

## Security Notes

- Zero login/telemetry: Application does not send any data outside the local machine
- XAUUSD-only: Only gold (XAUUSD) price data is processed
- All data stored locally in SQLite database
- Configuration files stored in user's AppData folder

## Reference Documentation

- [ZeroMQ Guide](https://zeromq.org/socket-api/)
- [MT5 MQL5 Documentation](https://www.mql5.com/en/docs)
- [MetaApi Bridge](https://metaapi.cloud/)

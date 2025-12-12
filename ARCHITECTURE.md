# MT5 Desktop Application - Architecture

## Overview

MT5 Desktop is a Windows desktop application built with C# 12, .NET 8, and WinUI 3. It provides a modern, responsive interface for monitoring and trading with MetaTrader 5, with offline-first data persistence and multiple bridge connection options.

## Technology Stack

- **Language**: C# 12
- **Framework**: .NET 8
- **UI Framework**: WinUI 3 (Windows App SDK)
- **Database**: SQLite with Microsoft.Data.Sqlite
- **MVVM Framework**: CommunityToolkit.Mvvm
- **DI/IoC**: Microsoft.Extensions.DependencyInjection
- **Logging**: Microsoft.Extensions.Logging
- **Testing**: xUnit with Moq
- **Target**: Windows 11 Native

## Project Structure

```
Mt5Desktop.sln
├── src/
│   ├── Mt5Desktop.App/              # Main executable (WinUI 3 host)
│   ├── Mt5Desktop.Presentation/     # UI layer (ViewModels, Tray service)
│   ├── Mt5Desktop.Domain/           # Business logic & interfaces
│   ├── Mt5Desktop.Infrastructure/   # Data & bridge implementations
│   └── Mt5Desktop.Tests/            # Unit tests
└── bridge/                          # MT5 bridge assets & config
```

## Layered Architecture

### 1. Domain Layer (`Mt5Desktop.Domain`)

**Responsibility**: Core business logic and contracts

- **Models**:
  - `Mt5Status`: Connection status with health indicators
  - `Mt5ConnectionConfig`: Connection configuration
  - `PriceData`: XAUUSD price information
  
- **Enums**:
  - `BridgeConnectionStatus`: Connected/Disconnected/Connecting/Error
  - `Mt5ConnectionType`: ZeroMQ/NamedPipe/FileCsvPolling
  
- **Services (Interfaces)**:
  - `IMt5BridgeService`: Core bridge communication
  - `IDataService`: Data persistence operations
  - `ITrayIconService`: System tray integration

**Key Principles**:
- No external dependencies (except System)
- Contains pure business logic
- Database/UI agnostic

### 2. Infrastructure Layer (`Mt5Desktop.Infrastructure`)

**Responsibility**: Data access, bridge connectors, external services

- **Data**:
  - `SqliteDataService`: SQLite persistence for XAUUSD prices
  - Database initialization on first run
  - JSON backup/restore functionality
  
- **Bridge Connectors** (Pluggable):
  - `IMt5BridgeConnector`: Common interface
  - `ZeroMqConnector`: Primary - configurable host/port (requires NetMQ)
  - `NamedPipeConnector`: Fallback - MetaApi compatible
  - `FileCsvPollingConnector`: Fallback - file system polling

- **Core Service**:
  - `Mt5BridgeService`: Orchestrates connectors, monitors health, manages lifecycle

**Features**:
- MT5 process detection via Windows API
- Heartbeat monitoring (5s check interval, 15s timeout)
- Automatic fallback between connection types
- Status propagation via events

### 3. Presentation Layer (`Mt5Desktop.Presentation`)

**Responsibility**: UI logic and user interactions

- **ViewModels** (MVVM):
  - `MainViewModel`: Status, price history, connect/disconnect actions
  - `SettingsViewModel`: Configuration management
  
- **Services**:
  - `TrayIconService`: Windows tray integration
    - Status indicators (🟢 Connected, 🔴 Error, ⭕ Disconnected)
    - Quick actions (Connect/Disconnect/Exit)
    - Notifications

**Features**:
- Reactive data binding via MVVM Toolkit
- Async/await pattern throughout
- Separation of concerns

### 4. App Layer (`Mt5Desktop.App`)

**Responsibility**: Application entry point and DI setup

- **Program.cs**: 
  - Host configuration
  - Service registration
  - Dependency injection setup
  - Database initialization
  
- **Configuration** (appsettings.json):
  - MT5 connection defaults
  - Logging configuration
  - Environment-specific overrides

## Data Flow

### Startup Sequence

```
Program.Main()
  ↓
HostBuilder.Build()
  ↓
Configure Services (DI)
  ↓
Initialize SQLite Database
  ↓
Launch MainWindow
  ↓
Create/Bind ViewModels
  ↓
Show Tray Icon
```

### Connection Sequence

```
User Clicks Connect
  ↓
MainViewModel.ConnectCommand
  ↓
IMt5BridgeService.ConnectAsync()
  ↓
Create Connector (ZMQ → NamedPipe → FileCSV)
  ↓
IMt5BridgeConnector.ConnectAsync()
  ↓
StatusChanged Event
  ↓
ViewModel Updates
  ↓
TrayIcon Updates
  ↓
UI Refreshes
```

### Data Persistence

```
MT5 Price Update
  ↓
Bridge Receives (ZMQ/NamedPipe/File)
  ↓
IMt5BridgeService receives
  ↓
IDataService.SavePriceAsync()
  ↓
SQLite INSERT (XAUUSD only)
  ↓
UI Binds to ViewModel
  ↓
Display Updates
```

## Configuration

### appsettings.json

```json
{
  "Mt5Connection": {
    "ConnectionType": "ZeroMQ",      // Primary
    "Host": "localhost",
    "Port": 5555,
    "NamedPipeName": "Mt5Bridge",    // Fallback
    "FilePollingPath": "",            // Fallback
    "PollingIntervalMs": 1000,
    "Enabled": true
  }
}
```

## Bridge Service Abstraction

The `IMt5BridgeService` provides a unified interface for multiple connection methods:

```
IMt5BridgeService
├── ZeroMQ (Primary)
│   ├── TCP/IP socket
│   ├── Configurable host:port
│   └── High performance
├── NamedPipe (Fallback)
│   ├── Windows IPC
│   ├── MetaApi compatible
│   └── Local connections
└── FileCsvPolling (Fallback)
    ├── Filesystem polling
    ├── CSV parsing
    └── No external deps
```

## MT5 Health Monitoring

```
While Connected:
  Every 5 seconds:
    ├── Check IsConnected()
    ├── Check IsProcessRunning()
    ├── Check LastHeartbeat < 15s
    └── Update Status (green/yellow/red)
```

## Database Schema

### PriceData Table

```sql
CREATE TABLE PriceData (
    Id INTEGER PRIMARY KEY AUTOINCREMENT,
    Symbol TEXT NOT NULL,
    Bid REAL NOT NULL,
    Ask REAL NOT NULL,
    Timestamp DATETIME NOT NULL,
    Source TEXT
);

CREATE INDEX idx_symbol_timestamp ON PriceData(Symbol, Timestamp DESC);
```

**Constraints**:
- Symbol: Always "XAUUSD" (gold only)
- No login/telemetry data stored
- Automatic expiration can be configured

## Security & Privacy

- **Zero-Login**: No username/password authentication
- **No Telemetry**: All data remains local
- **XAUUSD-Only**: Only gold price data processed
- **Local Storage**: SQLite file in %APPDATA%\Mt5Desktop\
- **Network**: All connections localhost-only by default

## Deployment

### Prerequisites
- Windows 11 or later
- .NET 8 Runtime
- MT5 installed
- ZeroMQ library (optional, for primary method)

### Steps
1. Build solution: `dotnet build`
2. Publish: `dotnet publish -c Release`
3. Run setup: `bridge\zeromq\setup.ps1` (optional)
4. Deploy MT5 EA: Copy `bridge\templates\Mt5Bridge.mq5` to MT5
5. Run executable

## Testing

### Unit Tests
- Bridge service behavior
- Connector lifecycle
- Data persistence
- Configuration management

Run: `dotnet test`

## Future Enhancements

- Real ZeroMQ/NetMQ integration
- Named Pipe client implementation
- Live price charting
- Trade execution
- Multi-symbol support
- Database backup scheduling
- Application updates

## Class Diagram

```
Domain Layer:
├── Mt5Status
├── Mt5ConnectionConfig
├── PriceData
└── Services (interfaces)

Infrastructure Layer:
├── SqliteDataService (implements IDataService)
├── Mt5BridgeService (implements IMt5BridgeService)
├── ZeroMqConnector (implements IMt5BridgeConnector)
├── NamedPipeConnector (implements IMt5BridgeConnector)
└── FileCsvPollingConnector (implements IMt5BridgeConnector)

Presentation Layer:
├── MainViewModel
├── SettingsViewModel
└── TrayIconService (implements ITrayIconService)

App Layer:
└── Program (DI & Startup)
```

## References

- [.NET 8 Documentation](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-8)
- [WinUI 3 Documentation](https://learn.microsoft.com/en-us/windows/apps/winui/)
- [MVVM Toolkit](https://learn.microsoft.com/en-us/community/content/mvvm-toolkit)
- [ZeroMQ Guide](https://zeromq.org/)
- [MT5 MQL5 Docs](https://www.mql5.com/en/docs)

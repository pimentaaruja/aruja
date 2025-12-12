# Trading Application

A professional, privacy-focused desktop trading application with MetaTrader 5 integration. Built with WPF and .NET 6, featuring advanced automation, customizable UI, and telemetry-free operation.

## Features

### Core Functionality
- **MT5 Integration**: Seamless connection to MetaTrader 5 via ZeroMQ
- **Multiple Trading Modes**: Test, Paper, and Live trading modes
- **Signal Management**: Quick signal entry and automated rule-based trading
- **Session Control**: Time-based trading sessions with custom schedules
- **System Tray Integration**: Quick access menu with mute/unmute and signal entry

### User Interface
- **Customizable Appearance**: Full color palette and gradient customization
- **Multiple Themes**: Light, Dark, and specialty themes
- **Visual Feedback**: Confetti animations for successful trades
- **Custom Sounds**: Notification sounds for different events
- **Premium Icons**: High-quality icon pack for professional look

### Settings & Configuration
- **Trading Modes**: Switch between Test, Paper, and Live modes
- **MT5 Connector Selection**: Support for multiple MT5 terminals
- **Auto-Start**: Optional Windows startup integration
- **Backup & Restore**: Full configuration backup and restoration
- **Update Management**: Automatic update checks with Squirrel

### Privacy & Security
- **Telemetry-Free**: No data collection or external tracking
- **Local Storage**: All settings stored locally on your machine
- **Secure Communication**: ZeroMQ over localhost for MT5 communication
- **Open Source**: Full transparency in code and operations

## Requirements

### System Requirements
- Windows 10 or later (64-bit)
- .NET 6.0 Runtime or later
- 4 GB RAM minimum (8 GB recommended)
- 500 MB free disk space

### For MT5 Integration
- MetaTrader 5 terminal installed
- ZeroMQ library for MT5
- Active broker account (demo or live)

## Installation

### Quick Install

1. Download the latest installer from the [Releases](https://github.com/your-repo/releases) page
2. Run `TradingAppSetup.msi`
3. Follow the installation wizard
4. The .NET 6.0 runtime will be automatically detected (install if prompted)
5. Launch the application from the Start Menu or Desktop shortcut

### MT5 Bridge Setup

After installing the application, you need to set up the MT5 bridge:

1. **Install ZeroMQ Library**
   - Download from: https://github.com/dingmaotu/mql-zmq
   - Copy files to your MT5 installation:
     - `Zmq.mqh` → `MT5/MQL5/Include/Zmq/`
     - `libzmq.dll` and `libsodium.dll` → `MT5/MQL5/Libraries/`

2. **Install Trading Bridge Expert Advisor**
   - Navigate to the application installation folder
   - Open the `MT5Bridge` folder
   - Copy `TradingBridge.mq5` to `MT5/MQL5/Experts/`
   - Open MT5 MetaEditor and compile the file (F7)

3. **Configure MT5**
   - In MT5, go to Tools → Options → Expert Advisors
   - Enable "Allow automated trading"
   - Enable "Allow DLL imports"
   - Click OK

4. **Load the Expert Advisor**
   - In MT5, open Navigator (Ctrl+N)
   - Drag "TradingBridge" onto any chart
   - Configure the ZeroMQ port if needed (default: 5555)
   - Click OK

5. **Test Connection**
   - In the Trading Application, go to Settings → MT5 Connection
   - Click "Test Connection"
   - You should see "Connected successfully!"

For detailed instructions, see [MT5_SETUP.md](docs/MT5_SETUP.md)

## Building from Source

### Prerequisites
- Visual Studio 2022 or later
- .NET 6.0 SDK
- WiX Toolset v3.11 or later (for building installer)

### Build Steps

1. **Clone the Repository**
   ```bash
   git clone https://github.com/your-repo/trading-app.git
   cd trading-app
   ```

2. **Restore NuGet Packages**
   ```bash
   dotnet restore TradingApp.sln
   ```

3. **Build the Application**
   ```bash
   dotnet build TradingApp.sln -c Release
   ```

4. **Run the Application**
   ```bash
   dotnet run --project src/TradingApp/TradingApp.csproj
   ```

### Building the Installer

1. **Prerequisites**
   - Install WiX Toolset from https://wixtoolset.org/
   - Build the main application in Release mode first

2. **Build Installer**
   ```bash
   msbuild installer/TradingApp.Installer.wixproj /p:Configuration=Release /p:Platform=x64
   ```

3. **Sign the Installer** (Optional but recommended)
   ```bash
   signtool sign /f YourCertificate.pfx /p YourPassword /t http://timestamp.digicert.com installer/bin/x64/Release/TradingAppSetup.msi
   ```

For more details, see [BUILD.md](docs/BUILD.md)

## Usage

### First Launch

1. Launch the application
2. Go to File → Settings
3. Configure your preferences:
   - Set your trading mode (start with Test mode)
   - Configure MT5 connection string
   - Set up Telegram channel URL (optional)
   - Customize appearance

### Quick Signal Entry

From the system tray:
1. Right-click the tray icon
2. Select "Quick Signal Entry..."
3. Enter symbol, signal type, and lot size
4. Click "Send Signal"

### Creating Trading Rules

1. Navigate to the Rules tab
2. Click "Add Rule"
3. Define your rule conditions
4. Save the rule
5. The application will automatically execute matching signals

### Managing Sessions

1. Navigate to the Sessions tab
2. Click "Add Session"
3. Set session name, start time, and end time
4. Enable the session
5. The application will only trade during active sessions

### Backup and Restore

To backup your settings:
1. Go to Settings → Backup & Restore
2. Click "Create Backup..."
3. Choose a location and save

To restore:
1. Go to Settings → Backup & Restore
2. Click "Restore from Backup..."
3. Select your backup file
4. Confirm the restoration

## Auto-Update

The application includes automatic update functionality:

- **Automatic Checks**: Optionally check for updates on startup
- **Manual Checks**: Use Help → Check for Updates
- **Update Channels**: Choose between Stable and Beta releases
- **One-Click Install**: Download and install updates with one click

### Setting Up Update Server

For developers/distributors setting up the update feed:

1. Create a releases folder on your web server
2. Use Squirrel to create release packages:
   ```bash
   Squirrel --releasify TradingApp.1.0.0.nupkg
   ```
3. Update the `UpdateUrl` in `UpdateManager.cs`
4. Publish the `Releases` folder to your server

## Configuration

### Settings File Location

User settings are stored at:
```
%APPDATA%\TradingApp\settings.json
```

### Default Configuration

The default configuration is located at:
```
<InstallDir>\Config\default-settings.json
```

### MT5 Connection

Default ZeroMQ connection:
- **Protocol**: TCP
- **Host**: localhost
- **Port**: 5555

## Privacy

This application is completely telemetry-free:

- **No Data Collection**: We don't collect any usage data
- **No External Calls**: Except for update checks (optional) and Telegram links
- **Local Storage**: All data stored on your machine
- **Open Source**: Code is fully auditable

## Troubleshooting

### Application Won't Start
- Verify .NET 6.0 Runtime is installed
- Check Windows Event Viewer for errors
- Try running as Administrator

### MT5 Connection Failed
- Ensure MT5 is running
- Verify the Expert Advisor is loaded (green smiley icon)
- Check firewall settings
- Try a different port number
- Review MT5 Experts tab for errors

### Updates Not Working
- Check your internet connection
- Verify the update server is accessible
- Disable antivirus temporarily to test
- Check application logs

### Audio Issues
- Verify sound files exist in `Assets/Sounds/`
- Check Windows sound settings
- Try different sound files

For more troubleshooting, see [TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md)

## Development

### Project Structure
```
trading-app/
├── src/
│   └── TradingApp/           # Main WPF application
│       ├── Assets/           # Icons, sounds, confetti
│       ├── Config/           # Configuration templates
│       ├── MT5Bridge/        # MT5 integration files
│       ├── Services/         # Core services
│       ├── Settings/         # Settings management
│       ├── Styles/           # XAML styles
│       └── Views/            # Window views
├── installer/                # WiX installer project
├── docs/                     # Documentation
└── tests/                    # Unit tests
```

### Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Write tests for new functionality
5. Submit a pull request

See [CONTRIBUTING.md](docs/CONTRIBUTING.md) for details.

## Certificate Signing

For production releases, the installer should be signed with a code signing certificate:

1. **Obtain a Certificate**
   - Purchase from a trusted CA (DigiCert, Sectigo, etc.)
   - Or use a self-signed certificate for internal use

2. **Sign the MSI**
   ```bash
   signtool sign /f certificate.pfx /p password /t http://timestamp.digicert.com /d "Trading Application" TradingAppSetup.msi
   ```

3. **Verify Signature**
   ```bash
   signtool verify /pa TradingAppSetup.msi
   ```

See [SIGNING.md](docs/SIGNING.md) for detailed instructions and certificate placeholders.

## License

[Your License Here]

## Support

- **Documentation**: [docs/](docs/)
- **Issues**: [GitHub Issues](https://github.com/your-repo/issues)
- **Telegram**: [Join our channel](https://t.me/your_channel)

## Acknowledgments

- ZeroMQ library for MT5 by dingmaotu
- Hardcodet.NotifyIcon.Wpf for system tray integration
- Squirrel.Windows for auto-update functionality
- NetMQ for ZeroMQ .NET implementation

## Changelog

See [CHANGELOG.md](docs/CHANGELOG.md) for version history.

---

**Disclaimer**: Trading involves risk. This software is provided as-is without any warranty. Always test thoroughly with demo accounts before using with real money.

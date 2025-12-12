# Changelog

All notable changes to the Trading Application will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Planned
- Enhanced rule editor with visual builder
- Strategy backtesting support
- Trade history and analytics dashboard
- Multi-account support

## [1.0.0] - TBD

### Added
- Initial release of Trading Application
- MT5 integration via ZeroMQ
- Three trading modes: Test, Paper, and Live
- Quick signal entry from system tray and menu
- Rule-based trading automation
- Session-based trading schedules
- Comprehensive settings window with tabs:
  - General settings
  - MT5 connection configuration
  - Appearance customization
  - Notification settings
  - Backup & restore
  - Update management
- Visual customization:
  - Multiple themes (Light, Dark, Professional Blue, Forest Green, Midnight Purple)
  - Custom color palettes
  - Gradient effects
- System tray integration:
  - Quick access menu
  - Mute/unmute notifications
  - Quick signal entry
  - Exit option
- Premium icon pack support (placeholders included)
- Custom sound notifications
- Confetti celebration effects
- Auto-start on Windows boot option
- Backup and restore functionality
- Automatic update mechanism using Squirrel
- Update channel selection (Stable/Beta)
- MT5 Bridge Expert Advisor (TradingBridge.mq5)
- MSI installer using WiX Toolset
- Comprehensive documentation:
  - README with installation and usage
  - MT5 setup guide
  - Build instructions
  - Code signing guide
  - Release notes
  - QA checklist
- Privacy-focused: 100% telemetry-free
- Local data storage only
- Support for multiple MT5 terminals
- Connection testing tools
- Rule and session editors
- Telegram integration for community

### Technical
- Built with .NET 6.0 and WPF
- ZeroMQ for MT5 communication
- Hardcodet.NotifyIcon.Wpf for system tray
- NetMQ for ZeroMQ .NET implementation
- Squirrel.Windows for auto-updates
- Newtonsoft.Json for configuration
- WiX Toolset for installer

### Documentation
- Complete README.md
- MT5_SETUP.md with detailed integration guide
- BUILD.md with build instructions
- SIGNING.md with code signing guide
- RELEASE_NOTES.md
- QA_CHECKLIST.md
- CHANGELOG.md (this file)

---

## Version History Format

### [Version] - YYYY-MM-DD

#### Added
- New features

#### Changed
- Changes in existing functionality

#### Deprecated
- Soon-to-be removed features

#### Removed
- Removed features

#### Fixed
- Bug fixes

#### Security
- Security vulnerability fixes

---

**Legend:**
- `[Unreleased]` - Changes not yet in a released version
- `[X.Y.Z]` - Released version number with date

**Links:**
- [Keep a Changelog](https://keepachangelog.com/)
- [Semantic Versioning](https://semver.org/)

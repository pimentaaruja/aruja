# Build Instructions

Complete guide for building the Trading Application from source.

## Prerequisites

### Required Software

1. **Visual Studio 2022** (or later)
   - Download: https://visualstudio.microsoft.com/
   - Workloads required:
     - .NET desktop development
     - Desktop development with C++
   - Individual components:
     - .NET 6.0 SDK
     - Windows 10/11 SDK

2. **WiX Toolset 3.11** (or later)
   - Download: https://wixtoolset.org/releases/
   - Required for building the MSI installer
   - Install the Visual Studio extension for WiX

3. **Git** (for cloning the repository)
   - Download: https://git-scm.com/

4. **MetaTrader 5** (for building MT5 bridge)
   - Download from your broker
   - MetaEditor is included with MT5

### Optional Software

- **NuGet CLI** (usually included with Visual Studio)
- **signtool** (for code signing, included with Windows SDK)
- **Squirrel** (for creating update packages)

## Getting the Source Code

### Clone the Repository

```bash
git clone https://github.com/your-repo/trading-app.git
cd trading-app
```

### Branch Information

- `main` - Stable release branch
- `develop` - Development branch
- `feature/*` - Feature branches
- `hotfix/*` - Hotfix branches

## Building the Application

### Method 1: Using Visual Studio

1. **Open the Solution**
   - Launch Visual Studio 2022
   - Open `TradingApp.sln`

2. **Restore NuGet Packages**
   - Right-click solution → Restore NuGet Packages
   - Or: Tools → NuGet Package Manager → Restore

3. **Select Configuration**
   - Configuration: Release
   - Platform: x64 or Any CPU

4. **Build the Solution**
   - Build → Build Solution (Ctrl+Shift+B)
   - Wait for build to complete
   - Check Output window for any errors

5. **Verify Build**
   - Output location: `src/TradingApp/bin/Release/net6.0-windows/`
   - Check that `TradingApp.exe` exists

### Method 2: Using Command Line

```bash
# Navigate to project directory
cd /path/to/trading-app

# Restore NuGet packages
dotnet restore TradingApp.sln

# Build in Release mode
dotnet build TradingApp.sln -c Release

# Or build specific project
dotnet build src/TradingApp/TradingApp.csproj -c Release
```

### Method 3: Using MSBuild

```bash
# Locate MSBuild (usually in Visual Studio folder)
# Example path: C:\Program Files\Microsoft Visual Studio\2022\Community\MSBuild\Current\Bin\MSBuild.exe

MSBuild.exe TradingApp.sln /p:Configuration=Release /p:Platform="Any CPU"
```

## Building the MT5 Bridge

### Using MetaEditor

1. **Open MetaEditor**
   - In MT5, press F4 or Tools → MetaQuotes Language Editor

2. **Open Bridge File**
   - File → Open
   - Navigate to `src/TradingApp/MT5Bridge/TradingBridge.mq5`

3. **Compile**
   - Press F7 or Compile → Compile
   - Check Errors tab for any issues
   - Output: `TradingBridge.ex5` in the same directory

4. **Verify Compilation**
   - 0 errors, 0 warnings = success
   - The .ex5 file should be created

### Command Line Compilation (Advanced)

```bash
# Locate MetaEditor compiler (metaeditor64.exe)
# Example path: C:\Program Files\MetaTrader 5\metaeditor64.exe

metaeditor64.exe /compile:"path\to\TradingBridge.mq5" /log
```

## Building the Installer

### Prerequisites

1. **Build Application First**
   - Complete application must be built in Release mode
   - All dependencies must be in bin/Release folder

2. **WiX Toolset Installed**
   - Verify: `candle.exe` and `light.exe` in PATH
   - Or use WiX extension in Visual Studio

### Method 1: Using Visual Studio

1. **Set Configuration**
   - Configuration: Release
   - Platform: x64

2. **Build Installer Project**
   - Right-click `TradingApp.Installer` project
   - Select "Build"
   - Wait for completion

3. **Locate Output**
   - Path: `installer/bin/x64/Release/TradingAppSetup.msi`

### Method 2: Using Command Line

```bash
# Build the installer
msbuild installer/TradingApp.Installer.wixproj /p:Configuration=Release /p:Platform=x64
```

### Method 3: Using WiX Directly

```bash
# Navigate to installer directory
cd installer

# Compile .wxs files
candle.exe Product.wxs -ext WixUIExtension -ext WixNetFxExtension

# Link to create MSI
light.exe Product.wixobj -ext WixUIExtension -ext WixNetFxExtension -out TradingAppSetup.msi
```

## Creating Update Packages (Squirrel)

### Install Squirrel CLI

```bash
# Using NuGet
nuget install squirrel.windows -OutputDirectory packages
```

### Create NuGet Package

1. **Create .nuspec file** (if not exists)

```xml
<?xml version="1.0"?>
<package>
  <metadata>
    <id>TradingApp</id>
    <version>1.0.0</version>
    <authors>Trading Company</authors>
    <description>Professional Trading Application</description>
  </metadata>
  <files>
    <file src="src\TradingApp\bin\Release\net6.0-windows\**" target="lib\net6.0-windows" />
  </files>
</package>
```

2. **Build NuGet Package**

```bash
nuget pack TradingApp.nuspec -OutputDirectory releases
```

3. **Create Squirrel Release**

```bash
packages\squirrel.windows.2.0.1\tools\Squirrel.exe --releasify releases\TradingApp.1.0.0.nupkg
```

4. **Output**
   - Releases folder contains Setup.exe and update files
   - Upload Releases folder to your update server

## Code Signing

### Prerequisites

- Code signing certificate (.pfx file)
- Password for certificate
- signtool.exe (from Windows SDK)

### Sign the Application Executable

```bash
signtool sign /f certificate.pfx /p password /t http://timestamp.digicert.com /d "Trading Application" src/TradingApp/bin/Release/net6.0-windows/TradingApp.exe
```

### Sign the MSI Installer

```bash
signtool sign /f certificate.pfx /p password /t http://timestamp.digicert.com /d "Trading Application Setup" installer/bin/x64/Release/TradingAppSetup.msi
```

### Verify Signature

```bash
signtool verify /pa TradingAppSetup.msi
```

For more details, see [SIGNING.md](SIGNING.md)

## Running Tests

### Unit Tests (when implemented)

```bash
dotnet test TradingApp.sln
```

### Integration Tests

```bash
dotnet test tests/TradingApp.IntegrationTests/
```

## Troubleshooting Build Issues

### NuGet Package Restore Failed

**Solution:**
```bash
# Clear NuGet cache
dotnet nuget locals all --clear

# Restore again
dotnet restore TradingApp.sln
```

### Build Error: SDK not found

**Solution:**
- Verify .NET 6.0 SDK is installed
- Run: `dotnet --list-sdks`
- Install from: https://dotnet.microsoft.com/download

### WiX Build Failed

**Solution:**
- Verify WiX Toolset is installed
- Check PATH includes WiX bin directory
- Reinstall WiX Toolset if needed

### MT5 Bridge Compilation Failed

**Solution:**
- Check for ZeroMQ include files
- Verify `#include <Zmq/Zmq.mqh>` path
- Install ZeroMQ library (see MT5_SETUP.md)

### Missing Dependencies

**Solution:**
```bash
# Install missing workload
vs_installer.exe modify --installPath "C:\Program Files\Microsoft Visual Studio\2022\Community" --add Microsoft.VisualStudio.Workload.ManagedDesktop
```

## Build Configuration Options

### Debug vs Release

**Debug:**
- Includes debug symbols
- No optimizations
- Larger file size
- Easier to debug

**Release:**
- Optimized code
- Smaller file size
- No debug symbols
- Production-ready

### Platform Targets

- **Any CPU**: Works on both x86 and x64
- **x64**: 64-bit only (recommended)
- **x86**: 32-bit only (not recommended)

## Continuous Integration

### GitHub Actions Example

```yaml
name: Build

on: [push, pull_request]

jobs:
  build:
    runs-on: windows-latest
    
    steps:
    - uses: actions/checkout@v2
    
    - name: Setup .NET
      uses: actions/setup-dotnet@v1
      with:
        dotnet-version: 6.0.x
    
    - name: Restore dependencies
      run: dotnet restore
    
    - name: Build
      run: dotnet build --no-restore -c Release
    
    - name: Test
      run: dotnet test --no-build -c Release
```

## Build Performance Tips

1. **Use SSD**: Build on SSD for faster I/O
2. **Parallel Builds**: MSBuild uses parallel builds by default
3. **Incremental Builds**: Only changed files are recompiled
4. **Build Cache**: Use NuGet package cache
5. **Exclude Antivirus**: Exclude build folders from antivirus scanning

## Clean Build

Sometimes a clean build is necessary:

```bash
# Clean solution
dotnet clean TradingApp.sln

# Delete bin and obj folders
Remove-Item -Recurse -Force src\TradingApp\bin, src\TradingApp\obj

# Rebuild
dotnet build TradingApp.sln -c Release
```

## Build Output Structure

After successful build:

```
src/TradingApp/bin/Release/net6.0-windows/
├── TradingApp.exe
├── TradingApp.dll
├── TradingApp.deps.json
├── TradingApp.runtimeconfig.json
├── Assets/
│   ├── Icons/
│   ├── Sounds/
│   └── Confetti/
├── Config/
│   └── default-settings.json
├── MT5Bridge/
│   ├── TradingBridge.mq5
│   └── README.md
└── [NuGet dependencies]
```

## Version Management

### Update Version Number

1. **In Project File** (`TradingApp.csproj`):
   ```xml
   <Version>1.0.0</Version>
   ```

2. **In WiX** (`Product.wxs`):
   ```xml
   <?define ProductVersion = "1.0.0" ?>
   ```

3. **In Assembly Info** (if used):
   ```csharp
   [assembly: AssemblyVersion("1.0.0.0")]
   ```

### Semantic Versioning

Follow semantic versioning: MAJOR.MINOR.PATCH

- **MAJOR**: Breaking changes
- **MINOR**: New features, backward compatible
- **PATCH**: Bug fixes

## Release Checklist

Before creating a release:

- [ ] Update version numbers
- [ ] Update CHANGELOG.md
- [ ] Update RELEASE_NOTES.md
- [ ] Run all tests
- [ ] Build in Release mode
- [ ] Test installer
- [ ] Sign executables
- [ ] Create update packages
- [ ] Tag release in Git
- [ ] Push to repository

## Additional Resources

- [.NET Build Documentation](https://docs.microsoft.com/en-us/dotnet/core/tools/dotnet-build)
- [WiX Toolset Documentation](https://wixtoolset.org/documentation/)
- [Squirrel Documentation](https://github.com/Squirrel/Squirrel.Windows)
- [MSBuild Reference](https://docs.microsoft.com/en-us/visualstudio/msbuild/)

---

**Last Updated**: 2024
**Version**: 1.0.0

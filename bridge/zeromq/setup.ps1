# MT5 Desktop - ZeroMQ Bridge Setup Script
# This script configures ZeroMQ for MT5 bridge communication
# Run as Administrator

param(
    [string]$Version = "4.3.4",
    [string]$InstallPath = "C:\ZeroMQ"
)

Write-Host "MT5 Desktop - ZeroMQ Setup" -ForegroundColor Green
Write-Host "=============================" -ForegroundColor Green
Write-Host ""

# Check if running as Administrator
if (-not ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
    Write-Host "ERROR: This script must be run as Administrator!" -ForegroundColor Red
    exit 1
}

# Create installation directory
if (-not (Test-Path $InstallPath)) {
    Write-Host "Creating ZeroMQ installation directory: $InstallPath"
    New-Item -ItemType Directory -Path $InstallPath -Force | Out-Null
}

Write-Host "ZeroMQ Setup Configuration:" -ForegroundColor Cyan
Write-Host "  Version: $Version"
Write-Host "  Install Path: $InstallPath"
Write-Host ""

# Download ZeroMQ (optional - can be pre-installed)
$zmqUrl = "https://github.com/zeromq/libzmq/releases/download/v$Version/libzmq-v$Version-static-x64-Release.zip"
Write-Host "ZeroMQ can be downloaded from: $zmqUrl" -ForegroundColor Yellow

# Check for existing installation
$zmqLibPath = Join-Path $InstallPath "bin"
if (Test-Path $zmqLibPath) {
    Write-Host "ZeroMQ appears to already be installed." -ForegroundColor Green
} else {
    Write-Host "ZeroMQ not found. Please download and extract to: $InstallPath" -ForegroundColor Yellow
}

# Create configuration file
$configPath = Split-Path -Parent $PSScriptRoot
$configFile = Join-Path $configPath "zmq.config.json"

if (-not (Test-Path $configFile)) {
    Write-Host "Creating ZeroMQ configuration file..."
    
    $config = @{
        zmq = @{
            version = $Version
            installPath = $InstallPath
            binPath = Join-Path $InstallPath "bin"
            libPath = Join-Path $InstallPath "lib"
            includePath = Join-Path $InstallPath "include"
        }
    } | ConvertTo-Json

    Set-Content -Path $configFile -Value $config -Encoding UTF8
    Write-Host "Configuration saved to: $configFile" -ForegroundColor Green
}

# Verify environment
Write-Host ""
Write-Host "Environment Check:" -ForegroundColor Cyan

# Check if MT5 is installed
$mt5Paths = @(
    "C:\Program Files\MetaTrader 5",
    "C:\Program Files (x86)\MetaTrader 5"
)

$mt5Found = $false
foreach ($path in $mt5Paths) {
    if (Test-Path $path) {
        Write-Host "  ✓ MT5 found at: $path" -ForegroundColor Green
        $mt5Found = $true
        break
    }
}

if (-not $mt5Found) {
    Write-Host "  ✗ MT5 not found. Please install MetaTrader 5." -ForegroundColor Yellow
}

# Check if .NET 8 is installed
$dotnetVersion = dotnet --version 2>$null
if ($dotnetVersion) {
    Write-Host "  ✓ .NET SDK found: $dotnetVersion" -ForegroundColor Green
} else {
    Write-Host "  ✗ .NET 8 SDK not found. Please install .NET 8 SDK." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Setup Instructions:" -ForegroundColor Cyan
Write-Host "1. If ZeroMQ is not installed, download from: $zmqUrl"
Write-Host "2. Extract ZeroMQ to: $InstallPath"
Write-Host "3. Add ZeroMQ bin directory to PATH environment variable"
Write-Host "4. Restart the application"
Write-Host ""

Write-Host "Next Steps:" -ForegroundColor Cyan
Write-Host "1. Deploy the MT5 EA script (Mt5Bridge.mq5) to MT5's MQL5 folder"
Write-Host "2. Compile and run the EA in MT5"
Write-Host "3. Configure connection settings in Mt5Desktop application"
Write-Host "4. Connect via ZeroMQ from the application"
Write-Host ""

Write-Host "Setup completed!" -ForegroundColor Green

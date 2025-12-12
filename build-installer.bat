@echo off
REM Build installer script for Trading Application

echo ========================================
echo   Trading Application Installer Build
echo ========================================
echo.

REM Check if application is built first
if not exist "src\TradingApp\bin\Release\net6.0-windows\TradingApp.exe" (
    echo ERROR: Application not built yet
    echo Please run build.bat first
    exit /b 1
)

REM Check if MSBuild is available
where msbuild >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: MSBuild not found in PATH
    echo Please run this from Visual Studio Developer Command Prompt
    echo Or install Visual Studio Build Tools
    exit /b 1
)

echo [1/2] Building WiX installer project...
msbuild installer\TradingApp.Installer.wixproj /p:Configuration=Release /p:Platform=x64
if %errorlevel% neq 0 (
    echo ERROR: Installer build failed
    echo Make sure WiX Toolset is installed
    exit /b 1
)

echo.
echo [2/2] Installer built successfully!
echo.
echo Output location: installer\bin\x64\Release\TradingAppSetup.msi
echo.
echo To sign the installer, see docs\SIGNING.md
echo.

pause

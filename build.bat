@echo off
REM Build script for Trading Application

echo ========================================
echo   Trading Application Build Script
echo ========================================
echo.

REM Check if dotnet is installed
dotnet --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: .NET SDK is not installed or not in PATH
    echo Please install .NET 6.0 SDK from https://dotnet.microsoft.com/download
    exit /b 1
)

echo [1/4] Cleaning previous build...
dotnet clean TradingApp.sln -c Release
if %errorlevel% neq 0 (
    echo ERROR: Clean failed
    exit /b 1
)

echo.
echo [2/4] Restoring NuGet packages...
dotnet restore TradingApp.sln
if %errorlevel% neq 0 (
    echo ERROR: NuGet restore failed
    exit /b 1
)

echo.
echo [3/4] Building solution...
dotnet build TradingApp.sln -c Release --no-restore
if %errorlevel% neq 0 (
    echo ERROR: Build failed
    exit /b 1
)

echo.
echo [4/4] Build completed successfully!
echo.
echo Output location: src\TradingApp\bin\Release\net6.0-windows\
echo.
echo To build the installer, run: build-installer.bat
echo.

pause

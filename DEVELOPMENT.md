# MT5 Desktop - Development Guide

## Environment Setup

### Prerequisites

- **Visual Studio 2022** (Community edition or higher) with:
  - .NET 8 SDK
  - Windows App SDK development tools
  - C# language pack
  - OR **Visual Studio Code** with C# Dev Kit

- **Required Software**:
  - .NET 8 Runtime
  - Windows 11 Build 19041+
  - MetaTrader 5 (for testing bridge)
  - Git

### Installation Steps

1. **Install .NET 8 SDK**:
   ```bash
   # Check current version
   dotnet --version
   
   # If not 8.x.x, download from https://dotnet.microsoft.com/download/dotnet/8.0
   ```

2. **Install Windows App SDK** (required for WinUI 3):
   ```bash
   # Via winget
   winget install Microsoft.WindowsAppSDK
   
   # Or download from Microsoft Store: Windows App SDK
   ```

3. **Clone Repository**:
   ```bash
   git clone <repository>
   cd Mt5Desktop
   ```

4. **Restore Packages**:
   ```bash
   dotnet restore
   ```

## Project Structure

```
src/
├── Mt5Desktop.App/
│   ├── Program.cs           # Entry point, DI setup
│   ├── appsettings.json     # Configuration
│   └── Properties/
├── Mt5Desktop.Presentation/
│   ├── ViewModels/          # MVVM ViewModels
│   ├── Views/               # XAML Windows/Pages
│   └── Services/            # UI services (Tray, etc.)
├── Mt5Desktop.Domain/
│   ├── Models/              # Data models
│   ├── Services/            # Service interfaces
│   └── Enums/               # Enumerations
├── Mt5Desktop.Infrastructure/
│   ├── Bridge/              # MT5 connector implementations
│   ├── Data/                # Database service
│   └── Configuration/       # Extension methods
└── Mt5Desktop.Tests/
    ├── Bridge/              # Bridge service tests
    └── Data/                # Data service tests
```

## Building & Running

### Command Line

```bash
# Build solution
dotnet build

# Run application
cd src/Mt5Desktop.App
dotnet run

# Build release version
dotnet build -c Release

# Publish
dotnet publish -c Release -o ./publish
```

### Visual Studio

1. Open `Mt5Desktop.sln`
2. Set `Mt5Desktop.App` as startup project
3. Press F5 or click Run button

### Visual Studio Code

1. Install C# Dev Kit extension
2. Open folder: `code .`
3. Press F5 to debug

## Development Workflow

### Adding a New Feature

1. **Start with Domain**:
   - Define interface in `Mt5Desktop.Domain/Services/`
   - Define models if needed in `Mt5Desktop.Domain/Models/`

2. **Implement in Infrastructure**:
   - Create implementation in `Mt5Desktop.Infrastructure/`
   - Register in DI container

3. **Wire in Presentation**:
   - Add ViewModel property bindings
   - Update UI (XAML)

4. **Add Tests**:
   - Create test class in `Mt5Desktop.Tests/`
   - Implement unit tests

5. **Verify**:
   - Run `dotnet build`
   - Run `dotnet test`
   - Test manually via UI

### Example: Adding Database Cleanup Feature

1. **Domain** (Mt5Desktop.Domain/Services/IDataService.cs):
   ```csharp
   Task ClearOldDataAsync(int daysToKeep, CancellationToken cancellationToken = default);
   ```

2. **Infrastructure** (Mt5Desktop.Infrastructure/Data/SqliteDataService.cs):
   ```csharp
   public async Task ClearOldDataAsync(int daysToKeep, CancellationToken cancellationToken = default)
   {
       var cutoffDate = DateTime.UtcNow.AddDays(-daysToKeep);
       using var connection = new SqliteConnection(_connectionString);
       await connection.OpenAsync(cancellationToken);
       
       var command = connection.CreateCommand();
       command.CommandText = "DELETE FROM PriceData WHERE Timestamp < @cutoff";
       command.Parameters.AddWithValue("@cutoff", cutoffDate);
       await command.ExecuteNonQueryAsync(cancellationToken);
   }
   ```

3. **Presentation** (Mt5Desktop.Presentation/ViewModels/SettingsViewModel.cs):
   ```csharp
   [RelayCommand]
   public async Task ClearOldData(int days = 30)
   {
       await _dataService.ClearOldDataAsync(days);
   }
   ```

4. **Test** (Mt5Desktop.Tests/Data/SqliteDataServiceTests.cs):
   ```csharp
   [Fact]
   public async Task ClearOldData_ShouldRemoveOldRecords()
   {
       // Arrange, Act, Assert
   }
   ```

## Debugging

### Visual Studio Debugging

1. Set breakpoints (click in gutter or F9)
2. Debug > Start Debugging (F5)
3. Step through code (F10/F11)
4. View locals, watch variables
5. View output window for logging

### Logging

The application uses `ILogger<T>` for logging. Configure level in `appsettings.json`:

```json
{
  "Logging": {
    "LogLevel": {
      "Default": "Debug",
      "Microsoft": "Warning"
    }
  }
}
```

Output visible in:
- Console window (when running from terminal)
- Debug output window (Visual Studio)
- Log files (optional, can be configured)

### Common Issues

**Issue**: NullReferenceException in XAML binding
```
Solution: 
- Check DataContext is set correctly
- Verify binding paths match property names
- Check property raises PropertyChanged event (MVVM Toolkit)
```

**Issue**: "The name ... does not exist in the current context"
```
Solution:
- Rebuild solution (Ctrl+Shift+B)
- Clean bin/obj folders
- Restart IDE
```

**Issue**: Port already in use (ZeroMQ)
```
Solution:
- Change port in appsettings.json
- Or kill process: netstat -ano | findstr :5555
```

## Testing

### Running Tests

```bash
# Run all tests
dotnet test

# Run with verbose output
dotnet test --verbosity detailed

# Run specific test class
dotnet test --filter "ClassName=Mt5BridgeServiceTests"

# Run with code coverage
dotnet test /p:CollectCoverageMetrics=true
```

### Writing Tests

Use xUnit and Moq:

```csharp
public class MyServiceTests
{
    private readonly Mock<ILogger<MyService>> _loggerMock;
    private readonly MyService _service;

    public MyServiceTests()
    {
        _loggerMock = new Mock<ILogger<MyService>>();
        _service = new MyService(_loggerMock.Object);
    }

    [Fact]
    public async Task MyMethod_WhenCondition_ShouldBehavior()
    {
        // Arrange
        var input = "test";

        // Act
        var result = await _service.MyMethodAsync(input);

        // Assert
        Assert.NotNull(result);
        Assert.Equal("expected", result);
    }
}
```

## Code Style & Standards

### Naming Conventions

- **Classes/Methods**: `PascalCase`
- **Fields/Properties**: `PascalCase` (public), `_camelCase` (private)
- **Local Variables**: `camelCase`
- **Constants**: `PascalCase` or `UPPER_CASE`
- **Interfaces**: `IPascalCase`

### C# 12 Features to Use

- Record types for data models
- File-scoped namespaces
- Nullable reference types (enabled)
- Init-only properties
- Records with positional parameters
- Inline array initializers

```csharp
// File-scoped namespace
namespace Mt5Desktop.Domain.Models;

// Record with init-only properties
public record PriceData
{
    public int Id { get; init; }
    public string Symbol { get; init; } = "XAUUSD";
    public decimal Bid { get; init; }
    public decimal Ask { get; init; }
    public DateTime Timestamp { get; init; }
}
```

### Best Practices

1. **Use dependency injection** - Don't create instances with `new`
2. **Async/await** - Use `async Task` for async methods
3. **Nullable reference types** - Enable and use `?` for optional
4. **MVVM Toolkit** - Use `[ObservableProperty]` and `[RelayCommand]`
5. **Immutability** - Use `readonly`, `record`, `init`
6. **Unit tests** - Write tests alongside features
7. **Logging** - Log important operations and errors
8. **Error handling** - Use try/catch, provide meaningful messages

## Performance Considerations

### Database

```csharp
// GOOD: Use parameterized queries
command.CommandText = "SELECT * FROM PriceData WHERE Symbol = @symbol";
command.Parameters.AddWithValue("@symbol", symbol);

// BAD: String concatenation (SQL injection risk)
command.CommandText = $"SELECT * FROM PriceData WHERE Symbol = '{symbol}'";
```

### UI Updates

```csharp
// GOOD: Batch updates
foreach (var item in largeList)
{
    items.Add(item);  // Raises change event each time
}

// BETTER: Clear and replace
items.Clear();
foreach (var item in largeList)
{
    items.Add(item);
}
```

### Async Operations

```csharp
// GOOD: Don't block async
var data = await GetDataAsync();

// BAD: Blocking async (deadlock risk)
var data = GetDataAsync().Result;
```

## Git Workflow

### Branch Naming

- Feature: `feat/feature-name`
- Bug fix: `fix/bug-description`
- Improvement: `refactor/improvement-name`
- Documentation: `docs/documentation`

### Commit Messages

```
<type>: <subject>

<body>

Fixes #<issue-number>
```

Examples:
```
feat: add ZeroMQ connection support
fix: resolve database locking issue
refactor: extract bridge connector interface
docs: update architecture documentation
test: add integration tests for data service
```

## Release Process

1. **Version Update**:
   ```xml
   <!-- In Mt5Desktop.App.csproj -->
   <Version>1.0.0</Version>
   <AssemblyVersion>1.0.0</AssemblyVersion>
   <FileVersion>1.0.0</FileVersion>
   ```

2. **Build Release**:
   ```bash
   dotnet publish -c Release -o ./release
   ```

3. **Test**:
   ```bash
   dotnet test --configuration Release
   ```

4. **Create Release Notes**

5. **Tag Release**:
   ```bash
   git tag -a v1.0.0 -m "Release 1.0.0"
   git push origin v1.0.0
   ```

## Useful Commands

```bash
# Clean build
rm -r bin obj
dotnet build

# Format code
dotnet format

# Find and list nuget updates
dotnet outdated

# Add new NuGet package
dotnet add package PackageName --version 1.0.0

# Update solution
dotnet sln list
dotnet sln Mt5Desktop.sln add src/NewProject/NewProject.csproj

# List available project templates
dotnet new --list

# Create database backup
cp %APPDATA%\Mt5Desktop\mt5data.db mt5data.backup.db

# View application logs
type %APPDATA%\Mt5Desktop\logs\app.log
```

## IDE Tips

### Visual Studio

- Use **Solution Explorer** to navigate projects
- Use **Output** window to see build and debug messages
- Use **Error List** to see compilation errors
- Use **Locals** window during debugging
- Use **Immediate Window** to execute code during debugging (Ctrl+Alt+I)
- Use **Go to Definition** (F12) to jump to source

### VS Code

- Use **Explorer** sidebar for file navigation
- Use **Search** (Ctrl+Shift+F) to find in codebase
- Use **Problems** panel for errors
- Use **Debug Console** for output
- Use **Run and Debug** (Ctrl+Shift+D) for debugging

## Resources

- [Microsoft Learn - .NET 8](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-8)
- [WinUI 3 Documentation](https://learn.microsoft.com/en-us/windows/apps/winui/)
- [MVVM Toolkit Guide](https://learn.microsoft.com/en-us/community/content/mvvm-toolkit)
- [Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)
- [Dependency Injection](https://learn.microsoft.com/en-us/dotnet/core/extensions/dependency-injection)

## Support & Questions

- Check existing issues in GitHub
- Review test cases for usage examples
- Read ARCHITECTURE.md for design patterns
- Check bridge/README.md for bridge setup
- Review inline code comments

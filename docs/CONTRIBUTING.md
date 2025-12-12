# Contributing to Trading Application

Thank you for your interest in contributing to the Trading Application! This document provides guidelines and instructions for contributing.

## Table of Contents

1. [Code of Conduct](#code-of-conduct)
2. [Getting Started](#getting-started)
3. [Development Process](#development-process)
4. [Coding Standards](#coding-standards)
5. [Testing](#testing)
6. [Documentation](#documentation)
7. [Submitting Changes](#submitting-changes)

## Code of Conduct

### Our Pledge

We are committed to providing a welcoming and inclusive environment for all contributors.

### Our Standards

- Be respectful and constructive in discussions
- Accept constructive criticism gracefully
- Focus on what is best for the community and project
- Show empathy towards other community members

### Unacceptable Behavior

- Harassment or discriminatory comments
- Personal attacks or trolling
- Public or private harassment
- Publishing others' private information without permission

## Getting Started

### Prerequisites

Before contributing, ensure you have:

1. Visual Studio 2022 or later
2. .NET 6.0 SDK
3. Git
4. WiX Toolset (for installer work)
5. MetaTrader 5 (for testing MT5 integration)

### Setting Up Development Environment

1. **Fork the Repository**
   ```bash
   # Fork on GitHub, then clone your fork
   git clone https://github.com/your-username/trading-app.git
   cd trading-app
   ```

2. **Add Upstream Remote**
   ```bash
   git remote add upstream https://github.com/original-repo/trading-app.git
   ```

3. **Create a Branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

4. **Build the Project**
   ```bash
   dotnet restore
   dotnet build
   ```

## Development Process

### Branching Strategy

We use Git Flow:

- `main` - Production-ready code
- `develop` - Integration branch for features
- `feature/*` - New features
- `bugfix/*` - Bug fixes
- `hotfix/*` - Urgent production fixes
- `release/*` - Release preparation

### Workflow

1. **Create an Issue** (for bugs or features)
2. **Create a Branch** from `develop`
3. **Write Code** following our standards
4. **Write Tests** for your changes
5. **Update Documentation** as needed
6. **Submit Pull Request** to `develop` branch

### Commit Messages

Follow conventional commits format:

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types:**
- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation changes
- `style:` - Code style changes (formatting, etc.)
- `refactor:` - Code refactoring
- `test:` - Adding or updating tests
- `chore:` - Build process or auxiliary tool changes

**Example:**
```
feat(settings): add dark mode theme

- Implement dark mode color scheme
- Add theme selector to settings
- Update all views to support dark mode

Closes #123
```

## Coding Standards

### C# Guidelines

Follow Microsoft's C# Coding Conventions:

**Naming:**
```csharp
// PascalCase for classes, methods, properties
public class TradingManager { }
public void ExecuteTrade() { }
public string Symbol { get; set; }

// camelCase for local variables, parameters
var tradingSession = new TradingSession();
public void ProcessOrder(string symbol, double lotSize) { }

// _camelCase for private fields
private readonly ITradeExecutor _executor;

// PascalCase for constants
public const int MaxRetries = 3;
```

**Formatting:**
```csharp
// Braces on new line
if (condition)
{
    DoSomething();
}

// Use var when type is obvious
var settings = UserSettings.Instance;

// Use explicit types when not obvious
TradingMode mode = GetTradingMode();

// Line length: aim for 120 characters max
```

**XAML Guidelines:**
```xaml
<!-- Use proper indentation -->
<Window>
    <Grid>
        <Button Content="Click Me" 
                Click="Button_Click" 
                Margin="10"/>
    </Grid>
</Window>

<!-- Use x:Name for code-behind references -->
<TextBox x:Name="SymbolTextBox" />

<!-- Group related properties -->
<Button Content="Submit"
        Width="100"
        Height="30"
        Margin="10,5,10,5"
        Click="Submit_Click"/>
```

### Code Quality

**Do:**
- ✅ Keep methods short and focused (< 50 lines)
- ✅ Use meaningful variable and method names
- ✅ Add XML comments for public APIs
- ✅ Handle exceptions appropriately
- ✅ Use async/await for I/O operations
- ✅ Dispose resources properly
- ✅ Follow SOLID principles

**Don't:**
- ❌ Use magic numbers (use constants)
- ❌ Have empty catch blocks
- ❌ Use nested if statements (> 3 levels)
- ❌ Create god classes
- ❌ Leave commented-out code
- ❌ Use abbreviations in names

**Example - Good:**
```csharp
public async Task<TradeResult> ExecuteTradeAsync(TradeOrder order)
{
    ValidateOrder(order);
    
    try
    {
        DiagnosticsService.LogInfo($"Executing trade: {order.Symbol}");
        var result = await _connector.SendOrderAsync(order);
        return result;
    }
    catch (ConnectionException ex)
    {
        DiagnosticsService.LogError("Trade execution failed", ex);
        throw new TradeExecutionException("Failed to execute trade", ex);
    }
}
```

**Example - Bad:**
```csharp
public TradeResult DoIt(object o)  // Bad names
{
    try
    {
        var r = SendOrder((TradeOrder)o);  // Unnecessary cast
        return r;
    }
    catch
    {
        // Empty catch - swallows errors
    }
    return null;
}
```

### XML Documentation

Add XML comments for public APIs:

```csharp
/// <summary>
/// Executes a trade order on the connected MT5 terminal.
/// </summary>
/// <param name="order">The trade order to execute.</param>
/// <returns>A <see cref="TradeResult"/> containing the execution details.</returns>
/// <exception cref="ArgumentNullException">Thrown when order is null.</exception>
/// <exception cref="TradeExecutionException">Thrown when trade execution fails.</exception>
public async Task<TradeResult> ExecuteTradeAsync(TradeOrder order)
{
    // Implementation
}
```

## Testing

### Unit Tests

Write unit tests for new functionality:

```csharp
[TestClass]
public class TradeExecutorTests
{
    [TestMethod]
    public void ExecuteTrade_WithValidOrder_ReturnsSuccess()
    {
        // Arrange
        var executor = new TradeExecutor();
        var order = CreateValidOrder();
        
        // Act
        var result = executor.ExecuteTrade(order);
        
        // Assert
        Assert.IsTrue(result.IsSuccess);
    }
}
```

### Integration Tests

Test MT5 integration with demo account:

```csharp
[TestClass]
public class MT5IntegrationTests
{
    [TestMethod]
    [TestCategory("Integration")]
    public async Task MT5Connector_Connect_Succeeds()
    {
        var connector = new MT5Connector();
        var connected = await connector.ConnectAsync("tcp://localhost:5555");
        Assert.IsTrue(connected);
    }
}
```

### Manual Testing

Before submitting:
1. Test on clean Windows installation (VM recommended)
2. Test with demo MT5 account
3. Test all settings changes persist
4. Test installer installation and uninstallation
5. Verify no errors in diagnostic logs

## Documentation

### Code Comments

Use comments for:
- Complex algorithms
- Business logic explanations
- Workarounds or non-obvious solutions
- TODOs for future improvements

```csharp
// Calculate position size based on account risk
// Risk = (Account Balance * Risk Percentage) / Stop Loss in pips
var positionSize = (balance * riskPercent) / stopLossPips;

// TODO: Add support for different account currencies
```

### README Updates

Update README.md when:
- Adding new features
- Changing installation steps
- Modifying configuration
- Adding dependencies

### Changelog

Update CHANGELOG.md with:
- All user-facing changes
- Breaking changes
- Deprecations
- New features
- Bug fixes

## Submitting Changes

### Pull Request Process

1. **Update Documentation**
   - Update README if needed
   - Add to CHANGELOG.md
   - Include XML comments

2. **Test Thoroughly**
   - Run all tests
   - Test manually
   - Test installer (if applicable)

3. **Create Pull Request**
   - Use clear, descriptive title
   - Reference related issues
   - Describe changes in detail
   - Include screenshots if UI changes

4. **Code Review**
   - Address reviewer feedback
   - Update as requested
   - Keep discussion constructive

5. **Merge**
   - Squash commits if requested
   - Maintainer will merge when approved

### Pull Request Template

```markdown
## Description
Brief description of changes

## Related Issues
Closes #123

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Unit tests added/updated
- [ ] Integration tests added/updated
- [ ] Manual testing completed
- [ ] Tested on clean installation

## Screenshots (if applicable)
[Add screenshots here]

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Comments added for complex code
- [ ] Documentation updated
- [ ] No new warnings
- [ ] Tests pass locally
```

## Review Process

### What We Look For

**Code Quality:**
- Follows coding standards
- Well-structured and readable
- Properly tested
- No code smells

**Functionality:**
- Works as intended
- Handles edge cases
- Error handling in place
- No regressions

**Performance:**
- No performance degradation
- Efficient algorithms
- Proper resource management

**Security:**
- No security vulnerabilities
- Input validation
- No sensitive data exposure

### Review Timeline

- Initial review: Within 2-3 business days
- Follow-up reviews: Within 1-2 business days
- Urgent fixes: Within 24 hours

## Getting Help

### Communication Channels

- **GitHub Issues**: Bug reports and feature requests
- **GitHub Discussions**: General questions and ideas
- **Telegram**: Real-time chat with community

### Questions?

If you have questions:
1. Check existing documentation
2. Search GitHub Issues
3. Ask in GitHub Discussions
4. Join our Telegram channel

## Recognition

Contributors will be:
- Listed in CHANGELOG.md
- Mentioned in release notes
- Added to contributors list (if significant contributions)

## License

By contributing, you agree that your contributions will be licensed under the same license as the project (MIT License).

---

Thank you for contributing to Trading Application! 🎉

**Last Updated**: 2024

using Microsoft.Extensions.Logging;
using Moq;
using Mt5Desktop.Domain.Enums;
using Mt5Desktop.Domain.Models;
using Mt5Desktop.Infrastructure.Bridge;
using Xunit;

namespace Mt5Desktop.Tests.Bridge;

public class Mt5BridgeServiceTests
{
    private readonly Mock<ILogger<Mt5BridgeService>> _loggerMock;
    private readonly Mt5ConnectionConfig _config;

    public Mt5BridgeServiceTests()
    {
        _loggerMock = new Mock<ILogger<Mt5BridgeService>>();
        _config = new Mt5ConnectionConfig
        {
            ConnectionType = Mt5ConnectionType.ZeroMQ,
            Host = "localhost",
            Port = 5555,
            Enabled = true
        };
    }

    [Fact]
    public async Task Connect_WhenConfigEnabled_ShouldUpdateStatus()
    {
        var service = new Mt5BridgeService(_config, _loggerMock.Object);
        var statusChangedFired = false;

        service.StatusChanged += (sender, status) =>
        {
            statusChangedFired = true;
            Assert.NotNull(status);
        };

        await service.ConnectAsync();

        Assert.True(statusChangedFired);
    }

    [Fact]
    public async Task Disconnect_WhenConnected_ShouldUpdateStatus()
    {
        var service = new Mt5BridgeService(_config, _loggerMock.Object);
        await service.ConnectAsync();

        var statusBeforeDisconnect = await service.GetStatusAsync();
        Assert.NotNull(statusBeforeDisconnect);

        await service.DisconnectAsync();

        var statusAfterDisconnect = await service.GetStatusAsync();
        Assert.Equal(BridgeConnectionStatus.Disconnected, statusAfterDisconnect.Status);
    }

    [Fact]
    public async Task GetStatus_ShouldReturnCurrentStatus()
    {
        var service = new Mt5BridgeService(_config, _loggerMock.Object);
        var status = await service.GetStatusAsync();

        Assert.NotNull(status);
        Assert.Equal(BridgeConnectionStatus.Disconnected, status.Status);
    }

    [Fact]
    public async Task IsConnected_WhenDisconnected_ShouldReturnFalse()
    {
        var service = new Mt5BridgeService(_config, _loggerMock.Object);
        var isConnected = await service.IsConnectedAsync();

        Assert.False(isConnected);
    }

    [Fact]
    public async Task Connect_WhenConfigDisabled_ShouldNotConnect()
    {
        _config.Enabled = false;
        var service = new Mt5BridgeService(_config, _loggerMock.Object);

        await service.ConnectAsync();

        var status = await service.GetStatusAsync();
        Assert.Equal(BridgeConnectionStatus.Disconnected, status.Status);
    }
}

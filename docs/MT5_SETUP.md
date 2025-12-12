# MT5 Setup Guide

Complete guide for setting up MetaTrader 5 integration with the Trading Application.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [ZeroMQ Installation](#zeromq-installation)
3. [Bridge Installation](#bridge-installation)
4. [MT5 Configuration](#mt5-configuration)
5. [Testing Connection](#testing-connection)
6. [Troubleshooting](#troubleshooting)
7. [Advanced Configuration](#advanced-configuration)

## Prerequisites

Before starting, ensure you have:

- MetaTrader 5 installed (download from your broker)
- Trading Application installed
- Administrator access to your computer
- Active internet connection

## ZeroMQ Installation

ZeroMQ is a messaging library that enables communication between the Trading Application and MT5.

### Step 1: Download ZeroMQ for MT5

1. Visit: https://github.com/dingmaotu/mql-zmq
2. Click "Code" → "Download ZIP"
3. Extract the ZIP file to a temporary location

### Step 2: Locate Your MT5 Installation

Common MT5 installation paths:
- `C:\Program Files\MetaTrader 5\`
- `C:\Program Files (x86)\[Broker Name] MetaTrader 5\`
- `C:\Users\[Username]\AppData\Roaming\MetaQuotes\Terminal\[ID]\`

To find your exact path:
1. Open MT5
2. Go to File → Open Data Folder
3. Note the path in Windows Explorer

### Step 3: Install ZeroMQ Files

Copy the following files from the extracted ZeroMQ package:

#### Include Files
From `Include/Mql/` → To `MT5/MQL5/Include/Zmq/`:
- `Zmq.mqh`
- `Common.mqh`
- All other .mqh files

#### Library Files
From `Library/` → To `MT5/MQL5/Libraries/`:
- `libzmq.dll`
- `libsodium.dll`

**Note**: Make sure to copy the correct architecture (x64 for 64-bit MT5, which is standard).

### Step 4: Verify Installation

1. Open MT5
2. Open MetaEditor (F4 or Tools → MetaQuotes Language Editor)
3. Create a new script
4. Type: `#include <Zmq/Zmq.mqh>`
5. Try to compile (F7)
6. If no errors appear, ZeroMQ is installed correctly

## Bridge Installation

The Trading Bridge Expert Advisor enables communication between your Trading Application and MT5.

### Step 1: Locate Bridge Files

Navigate to your Trading Application installation folder (usually `C:\Program Files\Trading Application\`) and open the `MT5Bridge` folder.

### Step 2: Copy Bridge to MT5

Copy `TradingBridge.mq5` from the MT5Bridge folder to:
```
MT5/MQL5/Experts/TradingBridge.mq5
```

### Step 3: Compile the Expert Advisor

1. Open MT5
2. Press F4 to open MetaEditor
3. In Navigator, navigate to Experts folder
4. Double-click `TradingBridge.mq5` to open it
5. Press F7 to compile
6. Check the Toolbox → Errors tab
7. If successful, you'll see "0 error(s), 0 warning(s)"
8. The compiled file `TradingBridge.ex5` will be created automatically

### Step 4: Verify Compilation

In MT5:
1. Press Ctrl+N to open Navigator
2. Expand "Expert Advisors"
3. You should see "TradingBridge" in the list

## MT5 Configuration

Configure MT5 to allow automated trading and DLL imports.

### Step 1: Enable Automated Trading

1. In MT5, go to Tools → Options
2. Navigate to the "Expert Advisors" tab
3. Check the following options:
   - ✅ Allow automated trading
   - ✅ Allow DLL imports
   - ✅ Allow WebRequest for listed URL

### Step 2: Add Allowed URLs (Optional)

If you plan to use web-based features:

1. In the Expert Advisors options tab
2. Add URLs to the WebRequest list:
   ```
   https://api.telegram.org
   https://your-update-server.com
   ```

### Step 3: Disable Sleep Mode (Optional)

To prevent connection drops:

1. Go to Tools → Options → Server
2. Set "Enable news" as needed
3. Ensure stable connection to your broker

### Step 4: Apply and Restart

1. Click OK to save settings
2. Restart MT5 to ensure all settings take effect

## Loading the Expert Advisor

### Step 1: Open a Chart

1. In MT5, open any chart (e.g., EURUSD)
2. Any timeframe is fine (M1, M5, H1, etc.)

### Step 2: Attach the Expert Advisor

1. In Navigator (Ctrl+N), expand "Expert Advisors"
2. Find "TradingBridge"
3. Drag and drop it onto the chart

### Step 3: Configure Settings

A settings dialog will appear:

**Inputs Tab:**
- ZMQ_PROTOCOL: tcp (default)
- ZMQ_HOST: * (binds to all interfaces on localhost)
- ZMQ_PORT: 5555 (default - change if needed)

**Common Tab:**
- Allow DLL imports: ✅ (must be checked)
- Allow live trading: ✅ (must be checked for paper/live modes)

Click OK to apply.

### Step 4: Verify Expert Advisor is Running

Check the top-right corner of the chart:
- ✅ Green smiley face = Expert Advisor is active
- ❌ Red cross = Expert Advisor has errors (check Experts tab)
- Gray icon = Automated trading disabled

If you see a red cross:
1. Check the Experts tab at the bottom of MT5
2. Look for error messages
3. Common issues:
   - DLL imports not allowed
   - Automated trading not enabled
   - ZeroMQ libraries not found

## Testing Connection

### From Trading Application

1. Launch the Trading Application
2. Go to File → Settings
3. Navigate to "MT5 Connection" tab
4. Verify the connection string: `tcp://localhost:5555`
5. Click "Test Connection"

**Expected Result**: "Connected successfully!" in green text

### From MT5

Check the Experts tab in MT5:
```
Trading Bridge initialized successfully
Binding to tcp://*:5555
```

If you see these messages, the bridge is working correctly.

### Manual Test (Advanced)

You can test the connection manually using a ZeroMQ client:

```python
import zmq
context = zmq.Context()
socket = context.socket(zmq.REQ)
socket.connect("tcp://localhost:5555")
socket.send_string("PING")
response = socket.recv_string()
print(response)  # Should print "PONG"
```

## Troubleshooting

### Issue: "Failed to bind socket" in MT5

**Causes:**
- Port 5555 is already in use
- Another instance of the bridge is running
- Firewall blocking the port

**Solutions:**
1. Change the port number in bridge settings and Trading Application
2. Close other MT5 instances
3. Run `netstat -ano | findstr :5555` to check port usage
4. Add firewall exception for MT5

### Issue: "Connection failed" in Trading Application

**Causes:**
- MT5 not running
- Bridge not loaded on any chart
- Wrong port number
- Firewall blocking connection

**Solutions:**
1. Ensure MT5 is running
2. Check that bridge is loaded (green smiley face)
3. Verify port numbers match in both applications
4. Temporarily disable firewall to test
5. Check MT5 Experts tab for errors

### Issue: "DLL import not allowed"

**Solution:**
1. Remove the Expert Advisor from the chart
2. Go to Tools → Options → Expert Advisors
3. Check "Allow DLL imports"
4. Click OK
5. Restart MT5
6. Re-attach the Expert Advisor

### Issue: Expert Advisor immediately stops

**Causes:**
- ZeroMQ DLLs not found
- Wrong DLL architecture (32-bit vs 64-bit)
- Corrupted ZeroMQ installation

**Solutions:**
1. Verify libzmq.dll and libsodium.dll are in MT5/MQL5/Libraries/
2. Ensure you're using 64-bit DLLs for 64-bit MT5
3. Re-download and reinstall ZeroMQ
4. Check Windows Event Viewer for DLL load errors

### Issue: Connection works but orders fail

**Causes:**
- Insufficient margin
- Market closed
- Symbol not available
- Automated trading disabled for specific EA

**Solutions:**
1. Check account balance and margin
2. Verify market hours for the symbol
3. Ensure the symbol is available in Market Watch
4. Check "Allow live trading" in EA settings

### Issue: Connection drops frequently

**Causes:**
- Unstable internet connection
- MT5 going to sleep
- Computer sleep/hibernate
- Broker connection issues

**Solutions:**
1. Ensure stable internet connection
2. Keep MT5 and Trading Application running
3. Disable computer sleep mode
4. Check broker connection status
5. Consider using a VPS for 24/7 operation

## Advanced Configuration

### Using Multiple MT5 Terminals

To connect to multiple MT5 terminals:

1. **Terminal 1**: Use port 5555 (default)
2. **Terminal 2**: Change to port 5556
   - In bridge settings, set ZMQ_PORT to 5556
   - In Trading Application, configure second connector as `tcp://localhost:5556`

3. In Trading Application settings, select the desired terminal from the dropdown.

### Custom Port Configuration

If port 5555 conflicts with other software:

1. Choose an unused port (e.g., 7777, 8888, 9999)
2. Update in MT5 bridge: ZMQ_PORT = 7777
3. Update in Trading Application: `tcp://localhost:7777`
4. Restart both applications

### Remote Connection (Advanced)

**Warning**: Only for advanced users. Security risks involved.

To connect from another computer:

1. In MT5 bridge, change ZMQ_HOST from `*` to specific IP or keep as `*`
2. In Trading Application, change `localhost` to MT5 computer's IP
3. Configure firewall to allow incoming connections on the port
4. Consider using VPN for security

### Connection Security

To enhance security:

1. **Use localhost only**: Keep ZMQ_HOST as `*` and connect via localhost
2. **Firewall rules**: Block external access to ZeroMQ port
3. **Non-standard port**: Use uncommon port numbers
4. **VPN**: If remote access needed, use VPN tunnel
5. **Authentication**: Consider implementing custom authentication in bridge code

## Fallback Instructions

If you cannot get ZeroMQ working, alternative connection methods:

### File-Based Communication (Simple but slower)

1. Modify the bridge to write orders to files
2. Have Trading Application monitor the files
3. Works but has latency and file I/O overhead

### HTTP/REST API (Moderate difficulty)

1. Use MT5's WebRequest to communicate via HTTP
2. Set up a local web server in Trading Application
3. Bridge sends HTTP requests with order data

### Named Pipes (Windows-specific)

1. Use Windows Named Pipes for IPC
2. Modify bridge to use Named Pipes instead of ZeroMQ
3. Lower latency but more complex implementation

## Testing Checklist

Before going live, verify:

- [ ] ZeroMQ libraries installed correctly
- [ ] Bridge compiled without errors
- [ ] MT5 configured with correct permissions
- [ ] Expert Advisor running (green smiley face)
- [ ] Connection test succeeds
- [ ] PING/PONG test works
- [ ] Account info retrieval works
- [ ] Test order on demo account succeeds
- [ ] Position tracking works
- [ ] Order closing works
- [ ] No errors in MT5 Experts tab
- [ ] No errors in Trading Application logs

## Support Resources

- **MT5 Documentation**: https://www.mql5.com/en/docs
- **ZeroMQ MQL Library**: https://github.com/dingmaotu/mql-zmq
- **Trading Application**: File → Settings → View MT5 Guide
- **Community**: [Join our Telegram channel]

## Best Practices

1. **Always test on demo first**: Never test new setups with real money
2. **Keep backups**: Backup your MT5 settings and EA configurations
3. **Monitor logs**: Regularly check both MT5 and application logs
4. **Update regularly**: Keep MT5, bridge, and application updated
5. **Use stable versions**: Avoid beta/experimental versions for live trading
6. **Have a fallback**: Keep manual trading skills sharp
7. **Risk management**: Never risk more than you can afford to lose

---

**Last Updated**: 2024
**Version**: 1.0.0

For additional help, consult the main [README.md](../README.md) or reach out to support.

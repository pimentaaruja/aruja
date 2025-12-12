# GoldSignal Pro ZeroMQ EA - Quick Start Guide

**Get up and running in 5 minutes**

## Prerequisites

- MetaTrader 5 (build 3000+) installed and running
- Administrator access to your computer
- Active trading account (live or demo)

## Installation (5 Minutes)

### Step 1: Copy Expert Advisor File (1 min)

1. Locate your MT5 installation folder
   - Default: `C:\Program Files\MetaTrader 5\`
2. Copy `GoldSignalPro_ZeroMQ.ex5` to:
   ```
   [MT5 Folder]\MQL5\Experts\
   ```

### Step 2: Copy DLL Files (1 min)

1. Copy both DLL files to MT5 root:
   ```
   libzmq.dll      → [MT5 Folder]\libzmq.dll
   libsodium.dll   → [MT5 Folder]\libsodium.dll
   ```

### Step 3: Restart MetaTrader 5 (1 min)

1. Close MetaTrader 5 completely (right-click system tray → Close)
2. Wait 10 seconds
3. Reopen MetaTrader 5

### Step 4: Attach EA to Chart (1 min)

1. Open XAUUSD chart (or any timeframe)
2. Press **Ctrl+N** to open Navigator
3. Expand **Expert Advisors** folder
4. Right-click **GoldSignalPro_ZeroMQ** → **Attach to Chart**
5. Click **OK**

### Step 5: Enable Trading (1 min)

1. Press **Ctrl+O** to open Options
2. Go to **Advisors** tab
3. Enable:
   - ✓ Allow automated trading
   - ✓ Allow DLL imports
4. Click **OK**

**Done!** Your EA is now running.

---

## Verify Setup

Check the **Experts** tab in MT5 terminal for these messages:

✅ Good - You should see:
```
GoldSignalPro_ZeroMQ - EA loaded successfully
GoldSignalPro_ZeroMQ - Connected to ZeroMQ
GoldSignalPro_ZeroMQ - Publishing price updates
```

❌ Problem - If you see:
```
Failed to initialize ZeroMQ
DLL import error
Connection failed
```

See **Troubleshooting** section below.

---

## What's Happening Now

Once attached successfully:

1. **EA is listening** to every tick in XAUUSD
2. **Price data is being published** to `tcp://127.0.0.1:5555`
3. **Messages include:** Bid, Ask, Spread, Timestamp
4. **Update rate:** 100ms by default (10 messages/sec)
5. **CPU usage:** <1% (minimal impact)

Real-time message format:
```json
{
  "symbol": "XAUUSD",
  "bid": 2291.45,
  "ask": 2291.55,
  "spread": 0.1,
  "time": 1702469400,
  "server_time": 1702469400,
  "timestamp_ms": 1702469400123,
  "status": "connected"
}
```

---

## Configuration

### Default Settings (No Config Needed)

These defaults work out-of-the-box:
- **Socket:** tcp://127.0.0.1:5555
- **Update Freq:** 100ms
- **Symbol:** XAUUSD
- **Logging:** Enabled

### Change Settings (Optional)

1. Right-click EA on chart → **Inputs**
2. Modify any of these:

| Parameter | Default | Purpose |
|-----------|---------|---------|
| ZeroMQ Server | tcp://127.0.0.1:5555 | Socket address |
| UpdateFrequency | 100 | Update interval (ms) |
| EnableLogging | Yes | Log to file |
| Symbol | XAUUSD | Ticker (read-only) |
| LogFilePath | Logs/ | Log directory |

3. Click **OK** to apply

### Common Configurations

**Real-time (tick-based):**
- Set UpdateFrequency to `0`
- Publishes on every price movement

**Ultra-low latency:**
- Set UpdateFrequency to `10`
- Publishes every 10ms

**Quiet production:**
- Set EnableLogging to `No`
- No log file output

---

## Monitor Status

### View Logs

Logs are saved to: `[MT5]\MQL5\Logs\GoldSignalPro_ZeroMQ_*.log`

**View in Windows:**
```bash
type "C:\Program Files\MetaTrader 5\MQL5\Logs\GoldSignalPro_ZeroMQ_2024.12.15.log"
```

**Monitor live (PowerShell):**
```powershell
Get-Content "C:\Program Files\MetaTrader 5\MQL5\Logs\GoldSignalPro_ZeroMQ_*.log" -Wait
```

### Check Experts Tab

Open **Experts** tab in MT5 for real-time status:
- Green icon = Connected
- Red icon = Error
- Status messages show connection state

---

## Troubleshooting

### EA Doesn't Appear in Navigator

**Problem:** Can't find GoldSignalPro_ZeroMQ in Experts list

**Solution:**
1. Check file location: `[MT5]\MQL5\Experts\GoldSignalPro_ZeroMQ.ex5`
2. Verify file extension is `.ex5` (not `.mq5`)
3. Restart MT5 completely
4. Check Experts tab for error messages

### "DLL Not Found" Error

**Problem:** EA shows "Failed to initialize ZeroMQ"

**Solution:**
1. Verify DLL files copied correctly:
   - `[MT5]\libzmq.dll` ✓
   - `[MT5]\libsodium.dll` ✓
2. Check permissions (read/execute for all users)
3. Try copying to `C:\Windows\System32\` as backup
4. Restart MT5

### "Allow DLL imports" Warning

**Problem:** MT5 won't let EA load DLL files

**Solution:**
1. Tools → Options → Advisors tab
2. Enable ✓ Allow DLL imports
3. Restart MT5

### No Price Updates

**Problem:** EA connected but no messages published

**Solution:**
1. Verify socket address correct (default: tcp://127.0.0.1:5555)
2. Check if GoldSignal Pro receiver is listening
3. Verify network connectivity
4. Check UpdateFrequency (should be 0-5000)
5. Look for errors in Experts tab

### High CPU Usage

**Problem:** EA consuming >5% CPU

**Solution:**
1. Increase UpdateFrequency (e.g., 500ms instead of 100ms)
2. Disable logging (set EnableLogging to No)
3. Check if terminal is under high load
4. Reduce other EA/indicator count

---

## Testing Connection

### Using Python to Test

If GoldSignal Pro isn't installed yet, test the socket with Python:

```python
import zmq

# Connect to the EA's socket
context = zmq.Context()
socket = context.socket(zmq.SUB)
socket.connect("tcp://127.0.0.1:5555")
socket.setsockopt_string(zmq.SUBSCRIBE, "")

print("Listening for messages...")

while True:
    message = socket.recv_string()
    print(message)
```

Expected output (every 100ms):
```json
{"symbol":"XAUUSD","bid":2291.45,"ask":2291.55,...}
```

---

## Common Issues Checklist

Before contacting support, verify:

- [ ] EA file copied to `[MT5]\MQL5\Experts\`
- [ ] DLL files copied to `[MT5]\` root folder
- [ ] MT5 restarted after copying files
- [ ] EA attached to XAUUSD chart
- [ ] AutoTrading enabled (checkbox on)
- [ ] Allow DLL imports enabled (Options → Advisors)
- [ ] No error messages in Experts tab
- [ ] Socket address is reachable

---

## Next Steps

1. **Verify Connection:** Check logs confirm "EA Initialized Successfully"
2. **Monitor Data:** Watch Experts tab for price updates
3. **Test Integration:** Send messages from your receiver app
4. **Optimize:** Adjust UpdateFrequency for your needs
5. **Deploy:** Use in production once verified

---

## Performance Expectations

| Metric | Value |
|--------|-------|
| **Startup Time** | <5 seconds |
| **Message Latency** | <1ms |
| **CPU Usage** | <2% typical |
| **Memory** | ~5-10 MB |
| **Max Frequency** | 1000+ msg/sec |
| **Uptime** | 24/7 stable |

---

## Important Notes

⚠️ **Hardcoded to XAUUSD Only**
- Symbol parameter cannot be changed
- By design for security and standardization
- Future versions may support additional symbols

⚠️ **Windows x64 Only**
- Requires 64-bit Windows (10, 11)
- x86/32-bit not supported
- macOS/Linux not supported in v1.0

⚠️ **Requires Active Chart**
- EA must be attached to an active XAUUSD chart
- Closing chart unloads the EA
- Reattach EA if chart is closed

---

## Support Resources

- **Full Documentation:** See README_EA.md
- **Configuration Examples:** GoldSignalPro_Config.json/xml
- **Library Info:** DLL_INFO.md
- **Version History:** VERSION_CHANGELOG.md
- **Logs Directory:** [MT5]\MQL5\Logs\

---

## Advanced Setup

For advanced configuration with custom presets, see:
- GoldSignalPro_Config.json (JSON format)
- GoldSignalPro_Config.xml (XML format)

These provide production, development, high-frequency, and low-latency presets.

---

**Version:** 1.0  
**Updated:** 2024  
**Status:** Production Ready

Ready to trade? **You're all set!** 🚀

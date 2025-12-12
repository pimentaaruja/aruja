# MT5 Bridge Files

This folder contains the MetaTrader 5 bridge files that enable communication between the Trading Application and MT5.

## Files

- `TradingBridge.mq5` - Main Expert Advisor for MT5 that handles ZeroMQ communication
- `Zmq/` - ZeroMQ library files for MT5 (to be added)

## Installation Instructions

### Prerequisites

1. Download and install MetaTrader 5 from your broker
2. Download the ZeroMQ library for MT5 from: https://github.com/dingmaotu/mql-zmq

### Installation Steps

1. **Install ZeroMQ Library**
   - Extract the ZeroMQ library files
   - Copy `Zmq.mqh` and related files to `MT5/MQL5/Include/Zmq/`
   - Copy `libzmq.dll` and `libsodium.dll` to `MT5/MQL5/Libraries/`

2. **Install Trading Bridge**
   - Copy `TradingBridge.mq5` to `MT5/MQL5/Experts/`
   - Open MT5 MetaEditor
   - Open `TradingBridge.mq5` and compile it (F7)
   - If compilation is successful, `TradingBridge.ex5` will be created

3. **Configure MT5**
   - In MT5, go to Tools → Options → Expert Advisors
   - Check "Allow automated trading"
   - Check "Allow DLL imports"
   - Click OK

4. **Load the Expert Advisor**
   - In MT5, press Ctrl+N to open Navigator
   - Expand "Expert Advisors"
   - Drag "TradingBridge" onto any chart
   - In the settings dialog, configure the ZeroMQ port if needed (default: 5555)
   - Click OK

5. **Verify Connection**
   - The Expert Advisor should show in the Experts tab
   - Open the Trading Application
   - Go to Settings → MT5 Connection
   - Click "Test Connection"
   - You should see "Connected successfully!"

## ZeroMQ Configuration

The bridge uses ZeroMQ for communication with the following default settings:

- **Protocol**: TCP
- **Host**: localhost (*)
- **Port**: 5555

You can change these settings in the Expert Advisor input parameters.

## Supported Commands

The bridge supports the following commands:

- `PING` - Test connectivity (returns "PONG")
- `GET_ACCOUNT_INFO` - Get account balance, equity, margin, etc.
- `OPEN_ORDER:SYMBOL:TYPE:VOLUME:PRICE` - Open a new order
- `CLOSE_ORDER:TICKET` - Close an existing position
- `GET_POSITIONS` - Get all open positions

## Troubleshooting

### Bridge doesn't appear in MT5
- Make sure you compiled the EA in MetaEditor
- Check for compilation errors
- Restart MT5

### Connection fails
- Verify that the Expert Advisor is running (green smiley face icon)
- Check that "Allow DLL imports" is enabled
- Make sure your firewall isn't blocking the connection
- Try changing the port number

### Orders not executing
- Verify that "Allow automated trading" is enabled
- Check that you're connected to a broker account
- Review the Experts tab for error messages
- Make sure you have sufficient margin

## Security Notes

- The bridge binds to localhost by default for security
- Do not expose the ZeroMQ port to the internet
- Always test with a demo account first
- Use appropriate risk management

## License

This bridge code is provided as part of the Trading Application.
Refer to the main application license for terms of use.

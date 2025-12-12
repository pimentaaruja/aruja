//+------------------------------------------------------------------+
//|                                                TradingBridge.mq5 |
//|                                      Trading Application Bridge |
//+------------------------------------------------------------------+
#property copyright "Trading Application"
#property link      "https://github.com/your-repo"
#property version   "1.00"
#property strict

#include <Zmq/Zmq.mqh>

input string ZMQ_PROTOCOL = "tcp";
input string ZMQ_HOST = "*";
input int ZMQ_PORT = 5555;

Context context;
Socket socket(context, ZMQ_REP);

//+------------------------------------------------------------------+
//| Expert initialization function                                   |
//+------------------------------------------------------------------+
int OnInit()
{
    EventSetTimer(1);
    
    string bind_address = StringFormat("%s://%s:%d", ZMQ_PROTOCOL, ZMQ_HOST, ZMQ_PORT);
    
    Print("Binding to ", bind_address);
    socket.bind(bind_address);
    
    if(socket.handle() == NULL) {
        Print("Failed to bind socket");
        return INIT_FAILED;
    }
    
    Print("Trading Bridge initialized successfully");
    return INIT_SUCCEEDED;
}

//+------------------------------------------------------------------+
//| Expert deinitialization function                                 |
//+------------------------------------------------------------------+
void OnDeinit(const int reason)
{
    socket.unbind(StringFormat("%s://%s:%d", ZMQ_PROTOCOL, ZMQ_HOST, ZMQ_PORT));
    EventKillTimer();
}

//+------------------------------------------------------------------+
//| Timer function                                                    |
//+------------------------------------------------------------------+
void OnTimer()
{
    string received = "";
    
    if(socket.recv(received, true) > 0) {
        Print("Received: ", received);
        
        string response = ProcessCommand(received);
        
        ZmqMsg reply(response);
        socket.send(reply, true);
    }
}

//+------------------------------------------------------------------+
//| Process incoming command                                          |
//+------------------------------------------------------------------+
string ProcessCommand(string command)
{
    if(command == "PING") {
        return "PONG";
    }
    else if(command == "GET_ACCOUNT_INFO") {
        return GetAccountInfo();
    }
    else if(StringFind(command, "OPEN_ORDER:") == 0) {
        return ProcessOrderOpen(command);
    }
    else if(StringFind(command, "CLOSE_ORDER:") == 0) {
        return ProcessOrderClose(command);
    }
    else if(command == "GET_POSITIONS") {
        return GetPositions();
    }
    else {
        return "ERROR:Unknown command";
    }
}

//+------------------------------------------------------------------+
//| Get account information                                           |
//+------------------------------------------------------------------+
string GetAccountInfo()
{
    string info = "";
    info += "BALANCE:" + DoubleToString(AccountInfoDouble(ACCOUNT_BALANCE), 2) + ";";
    info += "EQUITY:" + DoubleToString(AccountInfoDouble(ACCOUNT_EQUITY), 2) + ";";
    info += "MARGIN:" + DoubleToString(AccountInfoDouble(ACCOUNT_MARGIN), 2) + ";";
    info += "FREE_MARGIN:" + DoubleToString(AccountInfoDouble(ACCOUNT_MARGIN_FREE), 2) + ";";
    info += "LEVERAGE:" + IntegerToString(AccountInfoInteger(ACCOUNT_LEVERAGE));
    
    return info;
}

//+------------------------------------------------------------------+
//| Process order opening                                             |
//+------------------------------------------------------------------+
string ProcessOrderOpen(string command)
{
    string parts[];
    StringSplit(command, ':', parts);
    
    if(ArraySize(parts) < 5) {
        return "ERROR:Invalid order format";
    }
    
    string symbol = parts[1];
    int order_type = (int)StringToInteger(parts[2]);
    double volume = StringToDouble(parts[3]);
    double price = StringToDouble(parts[4]);
    
    MqlTradeRequest request = {};
    MqlTradeResult result = {};
    
    request.action = TRADE_ACTION_DEAL;
    request.symbol = symbol;
    request.volume = volume;
    request.type = (ENUM_ORDER_TYPE)order_type;
    request.price = price == 0 ? (order_type == ORDER_TYPE_BUY ? SymbolInfoDouble(symbol, SYMBOL_ASK) : SymbolInfoDouble(symbol, SYMBOL_BID)) : price;
    request.deviation = 10;
    request.magic = 12345;
    
    if(OrderSend(request, result)) {
        return "SUCCESS:Order opened, ticket=" + IntegerToString(result.order);
    }
    else {
        return "ERROR:" + IntegerToString(result.retcode) + " - " + result.comment;
    }
}

//+------------------------------------------------------------------+
//| Process order closing                                             |
//+------------------------------------------------------------------+
string ProcessOrderClose(string command)
{
    string parts[];
    StringSplit(command, ':', parts);
    
    if(ArraySize(parts) < 2) {
        return "ERROR:Invalid close format";
    }
    
    ulong ticket = StringToInteger(parts[1]);
    
    MqlTradeRequest request = {};
    MqlTradeResult result = {};
    
    if(PositionSelectByTicket(ticket)) {
        request.action = TRADE_ACTION_DEAL;
        request.position = ticket;
        request.symbol = PositionGetString(POSITION_SYMBOL);
        request.volume = PositionGetDouble(POSITION_VOLUME);
        request.type = (PositionGetInteger(POSITION_TYPE) == POSITION_TYPE_BUY) ? ORDER_TYPE_SELL : ORDER_TYPE_BUY;
        request.price = (request.type == ORDER_TYPE_SELL) ? SymbolInfoDouble(request.symbol, SYMBOL_BID) : SymbolInfoDouble(request.symbol, SYMBOL_ASK);
        request.deviation = 10;
        request.magic = 12345;
        
        if(OrderSend(request, result)) {
            return "SUCCESS:Position closed";
        }
        else {
            return "ERROR:" + IntegerToString(result.retcode) + " - " + result.comment;
        }
    }
    
    return "ERROR:Position not found";
}

//+------------------------------------------------------------------+
//| Get open positions                                                |
//+------------------------------------------------------------------+
string GetPositions()
{
    string positions = "";
    int total = PositionsTotal();
    
    for(int i = 0; i < total; i++) {
        ulong ticket = PositionGetTicket(i);
        if(ticket > 0) {
            if(i > 0) positions += "|";
            
            positions += IntegerToString(ticket) + ",";
            positions += PositionGetString(POSITION_SYMBOL) + ",";
            positions += IntegerToString(PositionGetInteger(POSITION_TYPE)) + ",";
            positions += DoubleToString(PositionGetDouble(POSITION_VOLUME), 2) + ",";
            positions += DoubleToString(PositionGetDouble(POSITION_PRICE_OPEN), 5) + ",";
            positions += DoubleToString(PositionGetDouble(POSITION_PROFIT), 2);
        }
    }
    
    return positions == "" ? "NONE" : positions;
}
//+------------------------------------------------------------------+

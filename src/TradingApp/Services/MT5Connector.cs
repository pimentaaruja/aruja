using System;
using System.Text;
using NetMQ;
using NetMQ.Sockets;

namespace TradingApp.Services
{
    public class MT5Connector : IDisposable
    {
        private RequestSocket _socket;
        private bool _isConnected = false;

        public bool Connect(string connectionString)
        {
            try
            {
                _socket = new RequestSocket();
                _socket.Connect(connectionString);
                _socket.Options.SendTimeout = TimeSpan.FromSeconds(5);
                _socket.Options.ReceiveTimeout = TimeSpan.FromSeconds(5);
                _isConnected = true;
                return true;
            }
            catch (Exception ex)
            {
                System.Diagnostics.Debug.WriteLine($"Failed to connect to MT5: {ex.Message}");
                return false;
            }
        }

        public bool TestConnection(string connectionString)
        {
            try
            {
                using (var testSocket = new RequestSocket())
                {
                    testSocket.Connect(connectionString);
                    testSocket.Options.SendTimeout = TimeSpan.FromSeconds(5);
                    testSocket.Options.ReceiveTimeout = TimeSpan.FromSeconds(5);

                    testSocket.SendFrame("PING");
                    
                    if (testSocket.TryReceiveFrameString(TimeSpan.FromSeconds(5), out var response))
                    {
                        return response == "PONG";
                    }
                }
            }
            catch (Exception ex)
            {
                System.Diagnostics.Debug.WriteLine($"Connection test failed: {ex.Message}");
            }
            return false;
        }

        public string SendCommand(string command)
        {
            if (!_isConnected || _socket == null)
            {
                throw new InvalidOperationException("Not connected to MT5");
            }

            try
            {
                _socket.SendFrame(command);
                
                if (_socket.TryReceiveFrameString(TimeSpan.FromSeconds(10), out var response))
                {
                    return response;
                }
                
                return null;
            }
            catch (Exception ex)
            {
                System.Diagnostics.Debug.WriteLine($"Failed to send command: {ex.Message}");
                throw;
            }
        }

        public void Dispose()
        {
            _socket?.Dispose();
            _isConnected = false;
        }
    }
}

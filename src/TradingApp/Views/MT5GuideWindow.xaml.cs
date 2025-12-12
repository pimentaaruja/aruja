using System.Windows;

namespace TradingApp.Views
{
    public partial class MT5GuideWindow : Window
    {
        public MT5GuideWindow()
        {
            InitializeComponent();
        }

        private void Close_Click(object sender, RoutedEventArgs e)
        {
            Close();
        }
    }
}

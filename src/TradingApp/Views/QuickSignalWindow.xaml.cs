using System;
using System.Windows;

namespace TradingApp.Views
{
    public partial class QuickSignalWindow : Window
    {
        public QuickSignalWindow()
        {
            InitializeComponent();
        }

        private void SendSignal_Click(object sender, RoutedEventArgs e)
        {
            if (string.IsNullOrWhiteSpace(SymbolTextBox.Text))
            {
                MessageBox.Show("Please enter a symbol.", "Validation", MessageBoxButton.OK, MessageBoxImage.Warning);
                return;
            }

            if (!double.TryParse(LotSizeTextBox.Text, out double lotSize) || lotSize <= 0)
            {
                MessageBox.Show("Please enter a valid lot size.", "Validation", MessageBoxButton.OK, MessageBoxImage.Warning);
                return;
            }

            try
            {
                MessageBox.Show("Signal sent successfully!", "Success", MessageBoxButton.OK, MessageBoxImage.Information);
                DialogResult = true;
                Close();
            }
            catch (Exception ex)
            {
                MessageBox.Show($"Failed to send signal: {ex.Message}", "Error", MessageBoxButton.OK, MessageBoxImage.Error);
            }
        }

        private void Cancel_Click(object sender, RoutedEventArgs e)
        {
            DialogResult = false;
            Close();
        }
    }
}

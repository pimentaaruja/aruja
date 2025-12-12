using System;
using System.Windows;

namespace TradingApp.Views
{
    public partial class SessionEditorWindow : Window
    {
        private object _existingSession;

        public SessionEditorWindow(object existingSession = null)
        {
            InitializeComponent();
            _existingSession = existingSession;

            if (_existingSession != null)
            {
                Title = "Edit Session";
            }
        }

        private void Save_Click(object sender, RoutedEventArgs e)
        {
            if (string.IsNullOrWhiteSpace(SessionNameTextBox.Text))
            {
                MessageBox.Show("Please enter a session name.", "Validation", MessageBoxButton.OK, MessageBoxImage.Warning);
                return;
            }

            DialogResult = true;
            Close();
        }

        private void Cancel_Click(object sender, RoutedEventArgs e)
        {
            DialogResult = false;
            Close();
        }
    }
}

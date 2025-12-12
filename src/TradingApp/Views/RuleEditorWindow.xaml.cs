using System;
using System.Windows;

namespace TradingApp.Views
{
    public partial class RuleEditorWindow : Window
    {
        private object _existingRule;

        public RuleEditorWindow(object existingRule = null)
        {
            InitializeComponent();
            _existingRule = existingRule;

            if (_existingRule != null)
            {
                Title = "Edit Rule";
            }
        }

        private void Save_Click(object sender, RoutedEventArgs e)
        {
            if (string.IsNullOrWhiteSpace(RuleNameTextBox.Text))
            {
                MessageBox.Show("Please enter a rule name.", "Validation", MessageBoxButton.OK, MessageBoxImage.Warning);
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

using Microsoft.UI.Xaml;
using Mt5Desktop.Presentation.ViewModels;

namespace Mt5Desktop.Presentation.Views;

public sealed partial class MainWindow : Window
{
    public MainViewModel ViewModel { get; }

    public MainWindow(MainViewModel viewModel)
    {
        this.InitializeComponent();
        ViewModel = viewModel;
        this.DataContext = ViewModel;
    }

    private void Window_Closed(object sender, WindowEventArgs args)
    {
        // Cleanup if needed
    }
}

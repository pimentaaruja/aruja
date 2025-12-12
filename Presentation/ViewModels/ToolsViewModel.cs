using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;
using TradingPlatform.Core.Services;

namespace TradingPlatform.Presentation.ViewModels
{
    public partial class ToolsViewModel : ObservableObject
    {
        private readonly IMarketDataService _marketDataService;

        [ObservableProperty]
        private string selectedTool = "Calculator";

        [ObservableProperty]
        private decimal calculatorResult = 0;

        [ObservableProperty]
        private string calculatorInput = string.Empty;

        [ObservableProperty]
        private List<string> availableTools = new()
        {
            "Calculator", "Currency Converter", "Economic Calendar", "Position Sizing",
            "Risk Calculator", "Pip Calculator", "Margin Calculator", "Correlation Matrix",
            "Volatility Calculator", "Fibonacci Calculator"
        };

        public ToolsViewModel(IMarketDataService marketDataService)
        {
            _marketDataService = marketDataService;
        }

        [RelayCommand]
        private void SelectTool(string toolName)
        {
            SelectedTool = toolName;
        }

        [RelayCommand]
        private void CalculatorInput(string input)
        {
            if (input == "=")
            {
                try
                {
                    CalculatorResult = EvaluateExpression(CalculatorInput);
                }
                catch
                {
                    CalculatorResult = 0;
                }
            }
            else if (input == "C")
            {
                CalculatorInput = string.Empty;
            }
            else
            {
                CalculatorInput += input;
            }
        }

        [RelayCommand]
        private async Task ConvertCurrency()
        {
            // Mock currency conversion
            var marketData = await _marketDataService.GetLatestMarketData("EURUSD");
            if (marketData != null)
            {
                // Simple conversion logic
            }
        }

        [RelayCommand]
        private async Task OpenEconomicCalendar()
        {
            // Would open economic calendar (mock implementation)
        }

        private decimal EvaluateExpression(string expression)
        {
            // Very basic expression evaluator - in production would use proper math parser
            try
            {
                var result = new System.Data.DataTable().Compute(expression, null);
                return Convert.ToDecimal(result);
            }
            catch
            {
                return 0;
            }
        }
    }
}
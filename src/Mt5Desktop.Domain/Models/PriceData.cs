namespace Mt5Desktop.Domain.Models;

public class PriceData
{
    public int Id { get; set; }
    public string Symbol { get; set; } = "XAUUSD";
    public decimal Bid { get; set; }
    public decimal Ask { get; set; }
    public DateTime Timestamp { get; set; }
    public string? Source { get; set; }
}

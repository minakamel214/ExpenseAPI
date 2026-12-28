namespace WebApplication1.DTOs.ReportDTOs
{
    public class ReportSummaryDto
    {
        public DateTime From { get; set; }
        public DateTime To { get; set; }
        public decimal TotalAmount { get; set; }
        public int ExpenseCount { get; set; }
        public decimal AverageAmount { get; set; }
        public decimal HighestAmount { get; set; }
        public string? HighestTitle { get; set; }
        public string? TopCategoryName { get; set; }
        public decimal PreviousPeriodAmount { get; set; }
        public decimal? ChangePercent { get; set; }
        public List<MonthlyReportDto> Monthly { get; set; } = new();
        public List<CategoryReportDto> Categories { get; set; } = new();
        public List<DailyReportDto> Daily { get; set; } = new();
    }

    public class MonthlyReportDto
    {
        public int Year { get; set; }
        public int Month { get; set; }
        public string Label { get; set; } = string.Empty;
        public decimal Amount { get; set; }
        public int Count { get; set; }
    }

    public class CategoryReportDto
    {
        public int CategoryId { get; set; }
        public string CategoryName { get; set; } = string.Empty;
        public string? Color { get; set; }
        public decimal Amount { get; set; }
        public int Count { get; set; }
        public decimal Percentage { get; set; }
    }

    public class DailyReportDto
    {
        public DateTime Date { get; set; }
        public decimal Amount { get; set; }
        public int Count { get; set; }
    }
}

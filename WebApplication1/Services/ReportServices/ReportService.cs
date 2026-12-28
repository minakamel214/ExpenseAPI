using Microsoft.EntityFrameworkCore;
using WebApplication1.Data;
using WebApplication1.DTOs.ReportDTOs;
using WebApplication1.Helpers;

namespace WebApplication1.Services.ReportServices
{
    public class ReportService : IReportService
    {
        private readonly ApplicationDbContext _context;

        public ReportService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<ReportSummaryDto> GetSummary(string userId, DateTime? from = null, DateTime? to = null, int? categoryId = null)
        {
            var (fromDate, toExclusive) = DateRange.Normalize(from, to);

            var expensesQuery = _context.Expenses
                .Where(e => e.UserId == userId && e.Date >= fromDate && e.Date < toExclusive);

            if (categoryId.HasValue)
                expensesQuery = expensesQuery.Where(e => e.CategoryId == categoryId.Value);

            var expenses = await expensesQuery
                .Select(e => new
                {
                    e.Title,
                    e.Amount,
                    e.Date,
                    e.CategoryId,
                    CategoryName = e.Category != null ? e.Category.Name : "",
                    CategoryColor = e.Category != null ? e.Category.Color : null
                })
                .ToListAsync();

            var total = Math.Round(expenses.Sum(e => e.Amount), 2);
            var highest = expenses.OrderByDescending(e => e.Amount).FirstOrDefault();

            // الفترة السابقة بنفس الطول لمقارنة التغير
            var periodDays = Math.Max(1, (toExclusive - fromDate).Days);
            var previousFrom = fromDate.AddDays(-periodDays);
            var previousQuery = _context.Expenses
                .Where(e => e.UserId == userId && e.Date >= previousFrom && e.Date < fromDate);
            if (categoryId.HasValue)
                previousQuery = previousQuery.Where(e => e.CategoryId == categoryId.Value);
            var previousTotal = Math.Round(await previousQuery.SumAsync(e => (decimal?)e.Amount) ?? 0m, 2);
            decimal? changePercent = previousTotal == 0
                ? null
                : Math.Round((total - previousTotal) / previousTotal * 100, 1);

            var categories = expenses
                .GroupBy(e => new { e.CategoryId, e.CategoryName, e.CategoryColor })
                .Select(g => new CategoryReportDto
                {
                    CategoryId = g.Key.CategoryId,
                    CategoryName = string.IsNullOrWhiteSpace(g.Key.CategoryName) ? "بدون تصنيف" : g.Key.CategoryName,
                    Color = g.Key.CategoryColor,
                    Amount = Math.Round(g.Sum(x => x.Amount), 2),
                    Count = g.Count(),
                    Percentage = total == 0 ? 0 : Math.Round(g.Sum(x => x.Amount) / total * 100, 1)
                })
                .OrderByDescending(c => c.Amount)
                .ToList();

            var monthly = new List<MonthlyReportDto>();
            var cursor = new DateTime(fromDate.Year, fromDate.Month, 1);
            var lastMonth = new DateTime(toExclusive.AddDays(-1).Year, toExclusive.AddDays(-1).Month, 1);
            var guard = 0;
            while (cursor <= lastMonth && guard++ < 18)
            {
                var year = cursor.Year;
                var month = cursor.Month;
                var bucket = expenses.Where(e => e.Date.Year == year && e.Date.Month == month).ToList();
                monthly.Add(new MonthlyReportDto
                {
                    Year = year,
                    Month = month,
                    Label = DateRange.MonthLabel(year, month),
                    Amount = Math.Round(bucket.Sum(e => e.Amount), 2),
                    Count = bucket.Count
                });
                cursor = cursor.AddMonths(1);
            }

            var dailyStart = toExclusive.AddDays(-30);
            if (dailyStart < fromDate) dailyStart = fromDate;
            var daily = new List<DailyReportDto>();
            for (var day = dailyStart; day < toExclusive; day = day.AddDays(1))
            {
                var current = day;
                var bucket = expenses.Where(e => e.Date.Date == current).ToList();
                daily.Add(new DailyReportDto
                {
                    Date = current,
                    Amount = Math.Round(bucket.Sum(e => e.Amount), 2),
                    Count = bucket.Count
                });
            }

            return new ReportSummaryDto
            {
                From = fromDate,
                To = toExclusive.AddDays(-1),
                TotalAmount = total,
                ExpenseCount = expenses.Count,
                AverageAmount = expenses.Count == 0 ? 0 : Math.Round(total / expenses.Count, 2),
                HighestAmount = highest?.Amount ?? 0,
                HighestTitle = highest?.Title,
                TopCategoryName = categories.FirstOrDefault()?.CategoryName,
                PreviousPeriodAmount = previousTotal,
                ChangePercent = changePercent,
                Monthly = monthly,
                Categories = categories,
                Daily = daily
            };
        }
    }
}

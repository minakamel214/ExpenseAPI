namespace WebApplication1.Helpers
{
    public static class DateRange
    {
        /// <summary>يحوّل تاريخ النهاية بدون وقت إلى نهاية اليوم علشان الفلتر يكون شامل.</summary>
        public static (DateTime From, DateTime To) Normalize(DateTime? from, DateTime? to, int defaultMonths = 6)
        {
            var now = DateTime.UtcNow.Date;
            var toDate = to?.Date ?? new DateTime(now.Year, now.Month, 1).AddMonths(1).AddDays(-1);
            var fromDate = from?.Date ?? new DateTime(now.Year, now.Month, 1).AddMonths(-(defaultMonths - 1));

            var toExclusive = toDate.AddDays(1);
            if (fromDate > toDate)
                throw new AppException("تاريخ البداية لازم يكون قبل تاريخ النهاية");

            return (fromDate, toExclusive);
        }

        public static string MonthLabel(int year, int month)
        {
            var arabic = new[]
            {
                "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
                "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"
            };
            return $"{arabic[month - 1]} {year}";
        }
    }
}

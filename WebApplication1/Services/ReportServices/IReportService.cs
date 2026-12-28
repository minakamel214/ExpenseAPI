using WebApplication1.DTOs.ReportDTOs;

namespace WebApplication1.Services.ReportServices
{
    public interface IReportService
    {
        Task<ReportSummaryDto> GetSummary(string userId, DateTime? from = null, DateTime? to = null, int? categoryId = null);
    }
}

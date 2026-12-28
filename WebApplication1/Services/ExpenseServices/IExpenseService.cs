using WebApplication1.DTOs.ExpenseDTOs;

namespace WebApplication1.Services.ExpenseServices
{
    public interface IExpenseService
    {
        Task<List<ExpenseDto>> GetAll(string userId, int? categoryId = null, DateTime? from = null, DateTime? to = null, string? search = null);
        Task<ExpenseDto?> GetById(int id, string userId);
        Task<ExpenseDto> Create(CreateExpenseDto dto, string userId);
        Task<ExpenseDto?> Update(int id, CreateExpenseDto dto, string userId);
        Task<bool> Delete(int id, string userId);
    }
}

using Microsoft.EntityFrameworkCore;
using WebApplication1.Data;
using WebApplication1.DTOs.ExpenseDTOs;
using WebApplication1.Helpers;
using WebApplication1.Models;

namespace WebApplication1.Services.ExpenseServices
{
    public class ExpenseService : IExpenseService
    {
        private readonly ApplicationDbContext _context;

        public ExpenseService(ApplicationDbContext context)
        {
            _context = context;
        }

        private IQueryable<ExpenseDto> Project(string userId) =>
            _context.Expenses
                .Where(e => e.UserId == userId)
                .Select(e => new ExpenseDto
                {
                    Id = e.Id,
                    Title = e.Title,
                    Amount = e.Amount,
                    Date = e.Date,
                    Note = e.Note,
                    CategoryId = e.CategoryId,
                    CategoryName = e.Category != null ? e.Category.Name : "",
                    CategoryColor = e.Category != null ? e.Category.Color : null
                });

        public async Task<List<ExpenseDto>> GetAll(string userId, int? categoryId = null, DateTime? from = null, DateTime? to = null, string? search = null)
        {
            var query = Project(userId);

            if (categoryId.HasValue)
                query = query.Where(e => e.CategoryId == categoryId.Value);

            if (from.HasValue)
                query = query.Where(e => e.Date >= from.Value.Date);

            if (to.HasValue)
                query = query.Where(e => e.Date < to.Value.Date.AddDays(1));

            if (!string.IsNullOrWhiteSpace(search))
            {
                var term = search.Trim().ToLower();
                query = query.Where(e =>
                    e.Title.ToLower().Contains(term) ||
                    e.CategoryName.ToLower().Contains(term) ||
                    (e.Note != null && e.Note.ToLower().Contains(term)));
            }

            return await query.OrderByDescending(e => e.Date).ThenByDescending(e => e.Id).ToListAsync();
        }

        public Task<ExpenseDto?> GetById(int id, string userId) =>
            Project(userId).FirstOrDefaultAsync(e => e.Id == id);

        public async Task<ExpenseDto> Create(CreateExpenseDto dto, string userId)
        {
            await ValidateInput(dto, userId);
            var expense = new Expense
            {
                Title = dto.Title.Trim(),
                Amount = Math.Round(dto.Amount, 2),
                Date = dto.Date.Date,
                Note = string.IsNullOrWhiteSpace(dto.Note) ? null : dto.Note.Trim(),
                CategoryId = dto.CategoryId,
                UserId = userId
            };

            _context.Expenses.Add(expense);
            await _context.SaveChangesAsync();
            return (await GetById(expense.Id, userId))!;
        }

        public async Task<ExpenseDto?> Update(int id, CreateExpenseDto dto, string userId)
        {
            var expense = await _context.Expenses.FirstOrDefaultAsync(e => e.Id == id && e.UserId == userId);
            if (expense is null) return null;

            await ValidateInput(dto, userId);
            expense.Title = dto.Title.Trim();
            expense.Amount = Math.Round(dto.Amount, 2);
            expense.Date = dto.Date.Date;
            expense.Note = string.IsNullOrWhiteSpace(dto.Note) ? null : dto.Note.Trim();
            expense.CategoryId = dto.CategoryId;
            await _context.SaveChangesAsync();
            return await GetById(id, userId);
        }

        public async Task<bool> Delete(int id, string userId)
        {
            var expense = await _context.Expenses.FirstOrDefaultAsync(e => e.Id == id && e.UserId == userId);
            if (expense is null) return false;

            _context.Expenses.Remove(expense);
            await _context.SaveChangesAsync();
            return true;
        }

        private async Task ValidateInput(CreateExpenseDto dto, string userId)
        {
            if (string.IsNullOrWhiteSpace(dto.Title))
                throw new AppException("وصف المصروف مطلوب");
            if (dto.Amount <= 0)
                throw new AppException("المبلغ لازم يكون أكبر من صفر");
            if (!await _context.Categories.AnyAsync(c => c.Id == dto.CategoryId && c.UserId == userId))
                throw new AppException("التصنيف غير موجود أو لا يخص حسابك", 400);
        }
    }
}

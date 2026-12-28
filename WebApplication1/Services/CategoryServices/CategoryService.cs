using Microsoft.EntityFrameworkCore;
using WebApplication1.Data;
using WebApplication1.DTOs.CategoryDTOs;
using WebApplication1.Helpers;
using WebApplication1.Models;

namespace WebApplication1.Services.CategoryServices
{
    public class CategoryService : ICategoryService
    {
        private readonly ApplicationDbContext _context;

        public CategoryService(ApplicationDbContext context)
        {
            _context = context;
        }

        public Task<List<CategoryDto>> GetAllCategories(string userId) =>
            _context.Categories
                .Where(c => c.UserId == userId)
                .OrderBy(c => c.Name)
                .Select(c => new CategoryDto
                {
                    Id = c.Id,
                    Name = c.Name,
                    Type = c.Type,
                    Icon = c.Icon,
                    Color = c.Color,
                    ExpenseCount = _context.Expenses.Count(e => e.UserId == userId && e.CategoryId == c.Id),
                    TotalAmount = _context.Expenses
                        .Where(e => e.UserId == userId && e.CategoryId == c.Id)
                        .Sum(e => (decimal?)e.Amount) ?? 0m
                })
                .ToListAsync();

        public async Task<CategoryDto> Create(CreateCategoryDto categoryDto, string userId)
        {
            var name = categoryDto.Name.Trim();
            if (string.IsNullOrWhiteSpace(name))
                throw new AppException("اسم التصنيف مطلوب");

            if (await _context.Categories.AnyAsync(c => c.UserId == userId && c.Name.ToLower() == name.ToLower()))
                throw new AppException("فيه تصنيف بنفس الاسم موجود قبل كده", 409);

            var category = new Category
            {
                Name = name,
                Type = categoryDto.Type?.Trim(),
                Icon = categoryDto.Icon?.Trim(),
                Color = categoryDto.Color?.Trim(),
                UserId = userId
            };

            _context.Categories.Add(category);
            await _context.SaveChangesAsync();

            return new CategoryDto
            {
                Id = category.Id,
                Name = category.Name,
                Type = category.Type,
                Icon = category.Icon,
                Color = category.Color,
                ExpenseCount = 0,
                TotalAmount = 0
            };
        }

        public async Task<bool> Update(int categoryId, CreateCategoryDto categoryDto, string userId)
        {
            var cat = await _context.Categories
                .FirstOrDefaultAsync(c => c.Id == categoryId && c.UserId == userId);
            if (cat is null) return false;

            var name = categoryDto.Name.Trim();
            if (string.IsNullOrWhiteSpace(name))
                throw new AppException("اسم التصنيف مطلوب");

            if (await _context.Categories.AnyAsync(c => c.UserId == userId && c.Id != categoryId && c.Name.ToLower() == name.ToLower()))
                throw new AppException("فيه تصنيف بنفس الاسم موجود قبل كده", 409);

            cat.Name = name;
            cat.Type = categoryDto.Type?.Trim();
            cat.Icon = categoryDto.Icon?.Trim();
            cat.Color = categoryDto.Color?.Trim();
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> Delete(int categoryId, string userId)
        {
            var cat = await _context.Categories
                .FirstOrDefaultAsync(c => c.Id == categoryId && c.UserId == userId);
            if (cat is null) return false;

            _context.Categories.Remove(cat);
            await _context.SaveChangesAsync();
            return true;
        }

        public Task<bool> BelongsToUser(int categoryId, string userId) =>
            _context.Categories.AnyAsync(c => c.Id == categoryId && c.UserId == userId);
    }
}

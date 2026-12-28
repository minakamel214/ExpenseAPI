using WebApplication1.DTOs.CategoryDTOs;

namespace WebApplication1.Services.CategoryServices
{
    public interface ICategoryService
    {
        Task<List<CategoryDto>> GetAllCategories(string userId);
        Task<CategoryDto> Create(CreateCategoryDto categoryDto, string userId);
        Task<bool> Update(int categoryId, CreateCategoryDto categoryDto, string userId);
        Task<bool> Delete(int categoryId, string userId);
        Task<bool> BelongsToUser(int categoryId, string userId);
    }
}

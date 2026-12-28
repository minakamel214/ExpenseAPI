using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using WebApplication1.DTOs.CategoryDTOs;
using WebApplication1.Helpers;
using WebApplication1.Services.CategoryServices;

namespace WebApplication1.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class CategoriesController : ControllerBase
    {
        private readonly ICategoryService _categoryService;

        public CategoriesController(ICategoryService categoryService)
        {
            _categoryService = categoryService;
        }

        [HttpGet]
        public async Task<ActionResult<List<CategoryDto>>> GetAllCategories()
        {
            var categories = await _categoryService.GetAllCategories(ApiUser.GetUserId(User));
            return Ok(categories);
        }

        [HttpPost]
        public async Task<ActionResult<CategoryDto>> CreateCategory(CreateCategoryDto categoryDto)
        {
            var category = await _categoryService.Create(categoryDto, ApiUser.GetUserId(User));
            return CreatedAtAction(nameof(GetAllCategories), new { id = category.Id }, category);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateCategory(int id, CreateCategoryDto categoryDto)
        {
            var updated = await _categoryService.Update(id, categoryDto, ApiUser.GetUserId(User));
            if (!updated) return NotFound(new { message = "التصنيف غير موجود أو لا تملك صلاحية تعديله" });
            return Ok(new { message = "تم تحديث التصنيف" });
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteCategory(int id)
        {
            var deleted = await _categoryService.Delete(id, ApiUser.GetUserId(User));
            if (!deleted) return NotFound(new { message = "التصنيف غير موجود أو لا تملك صلاحية حذفه" });
            return NoContent();
        }
    }
}

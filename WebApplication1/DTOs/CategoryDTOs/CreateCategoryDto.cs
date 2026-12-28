using System.ComponentModel.DataAnnotations;

namespace WebApplication1.DTOs.CategoryDTOs
{
    public class CreateCategoryDto
    {
        [Required(ErrorMessage = "اسم التصنيف مطلوب")]
        [MaxLength(100, ErrorMessage = "اسم التصنيف طويل جدًا")]
        public string Name { get; set; } = string.Empty;

        [MaxLength(20)]
        public string? Type { get; set; }

        [MaxLength(30)]
        public string? Icon { get; set; }

        [MaxLength(10)]
        public string? Color { get; set; }
    }
}

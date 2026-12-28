using System.ComponentModel.DataAnnotations;

namespace WebApplication1.DTOs.ExpenseDTOs
{
    public class CreateExpenseDto
    {
        [Required(ErrorMessage = "وصف المصروف مطلوب")]
        [MaxLength(120, ErrorMessage = "الوصف طويل جدًا")]
        public string Title { get; set; } = string.Empty;

        [Range(0.01, 100000000, ErrorMessage = "المبلغ لازم يكون أكبر من صفر")]
        public decimal Amount { get; set; }

        public DateTime Date { get; set; }

        [Range(1, int.MaxValue, ErrorMessage = "اختار تصنيف للمصروف")]
        public int CategoryId { get; set; }

        [MaxLength(500, ErrorMessage = "الملاحظة طويلة جدًا")]
        public string? Note { get; set; }
    }
}

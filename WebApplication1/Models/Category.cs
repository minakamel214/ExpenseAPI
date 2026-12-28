using System.ComponentModel.DataAnnotations;

namespace WebApplication1.Models
{
    public class Category
    {
        public int Id { get; set; }

        [Required]
        [MaxLength(100)]
        public string Name { get; set; } = string.Empty;

        [MaxLength(20)]
        public string? Type { get; set; } 

        [MaxLength(30)]
        public string? Icon { get; set; } 

        [MaxLength(10)]
        public string? Color { get; set; }

        public ICollection<Expense> Expenses { get; set; } = new List<Expense>();

        public string UserId { get; set; } = string.Empty;

    }
}

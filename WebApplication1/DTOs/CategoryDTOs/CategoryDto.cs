namespace WebApplication1.DTOs.CategoryDTOs
{
    public class CategoryDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string? Type { get; set; }
        public string? Icon { get; set; }
        public string? Color { get; set; }
        public int ExpenseCount { get; set; }
        public decimal TotalAmount { get; set; }
    }
}

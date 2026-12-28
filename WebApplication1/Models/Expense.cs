namespace WebApplication1.Models
{
    public class Expense
    {
        public int Id { get; set; }
        public string Title { get; set; } = "";
        public decimal Amount { get; set; }
        public DateTime Date { get; set; }
        public string? Note { get; set; }

        public int CategoryId { get; set; }
        public Category? Category { get; set; }

        public string UserId { get; set; } = "";
    }
}

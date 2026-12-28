using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using WebApplication1.DTOs.ExpenseDTOs;
using WebApplication1.Helpers;
using WebApplication1.Services.ExpenseServices;

namespace WebApplication1.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class ExpenseController : ControllerBase
    {
        private readonly IExpenseService _expenseService;

        public ExpenseController(IExpenseService expenseService)
        {
            _expenseService = expenseService;
        }

        [HttpGet]
        public async Task<ActionResult<List<ExpenseDto>>> GetAllExpenses(
            [FromQuery] int? categoryId = null,
            [FromQuery] DateTime? from = null,
            [FromQuery] DateTime? to = null,
            [FromQuery] string? search = null)
        {
            var expenses = await _expenseService.GetAll(ApiUser.GetUserId(User), categoryId, from, to, search);
            return Ok(expenses);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<ExpenseDto>> GetExpense(int id)
        {
            var expense = await _expenseService.GetById(id, ApiUser.GetUserId(User));
            if (expense is null) return NotFound(new { message = "المصروف غير موجود أو لا يخص حسابك" });
            return Ok(expense);
        }

        [HttpPost]
        public async Task<ActionResult<ExpenseDto>> CreateExpense(CreateExpenseDto dto)
        {
            var expense = await _expenseService.Create(dto, ApiUser.GetUserId(User));
            return CreatedAtAction(nameof(GetExpense), new { id = expense.Id }, expense);
        }

        [HttpPut("{id}")]
        public async Task<ActionResult<ExpenseDto>> UpdateExpense(int id, CreateExpenseDto dto)
        {
            var expense = await _expenseService.Update(id, dto, ApiUser.GetUserId(User));
            if (expense is null) return NotFound(new { message = "المصروف غير موجود أو لا يخص حسابك" });
            return Ok(expense);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteExpense(int id)
        {
            var deleted = await _expenseService.Delete(id, ApiUser.GetUserId(User));
            if (!deleted) return NotFound(new { message = "المصروف غير موجود أو لا يخص حسابك" });
            return NoContent();
        }
    }
}

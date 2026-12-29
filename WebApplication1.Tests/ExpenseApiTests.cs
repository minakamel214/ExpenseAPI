using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;

namespace WebApplication1.Tests;

public sealed class ExpenseApiFactory : WebApplicationFactory<Program>
{
    private readonly string _dbPath =
        Path.Combine(Path.GetTempPath(), $"expense-tests-{Guid.NewGuid():N}.db");

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Testing");
        builder.UseSetting("ConnectionStrings:DefaultConnection", $"Data Source={_dbPath}");
        builder.UseSetting("Jwt:Key", "ExpenseAPI-Tests-SigningKey-2026-LongEnoughForHmacSha256!");
        builder.UseSetting("Jwt:Issuer", "ExpenseAPI");
        builder.UseSetting("Jwt:Audience", "ExpenseAPIUsers");
        builder.UseSetting("Cors:AllowedOrigins", "");
    }

    protected override void Dispose(bool disposing)
    {
        base.Dispose(disposing);
        try
        {
            if (File.Exists(_dbPath)) File.Delete(_dbPath);
        }
        catch
        {
            // ملف قاعدة البيانات المؤقت قد يكون ما زال مقفولاً على ويندوز
        }
    }
}

public class ExpenseApiTests : IClassFixture<ExpenseApiFactory>
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);
    private readonly ExpenseApiFactory _factory;

    public ExpenseApiTests(ExpenseApiFactory factory) => _factory = factory;

    private static string UniqueEmail(string prefix) => $"{prefix}-{Guid.NewGuid():N}@test.local";

    private HttpClient CreateClient(string? token = null)
    {
        var client = _factory.CreateClient();
        if (token is not null)
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);
        return client;
    }

    private static async Task<AuthResponse> RegisterAsync(HttpClient client, string email)
    {
        var response = await client.PostAsJsonAsync("/api/Auth/register", new
        {
            email,
            password = "Test@1234"
        });
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return (await response.Content.ReadFromJsonAsync<AuthResponse>(JsonOptions))!;
    }

    private static async Task<AuthResponse> RegisterAndLoginAsync(HttpClient client, string email)
    {
        await RegisterAsync(client, email);
        var response = await client.PostAsJsonAsync("/api/Auth/login", new
        {
            email,
            password = "Test@1234"
        });
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return (await response.Content.ReadFromJsonAsync<AuthResponse>(JsonOptions))!;
    }

    [Fact]
    public async Task Protected_endpoints_require_authentication()
    {
        var client = CreateClient();

        Assert.Equal(HttpStatusCode.Unauthorized, (await client.GetAsync("/api/Auth/me")).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await client.GetAsync("/api/Categories")).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await client.GetAsync("/api/Expense")).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await client.GetAsync("/api/Reports/summary")).StatusCode);
    }

    [Fact]
    public async Task OpenApi_document_is_publicly_available()
    {
        var client = CreateClient();

        var response = await client.GetAsync("/openapi/v1.json");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var json = await response.Content.ReadAsStringAsync();
        Assert.Contains("/api/Auth/login", json, StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public async Task Register_login_and_me_return_the_same_user()
    {
        var client = CreateClient();
        var email = UniqueEmail("auth");

        var registered = await RegisterAndLoginAsync(client, email);
        Assert.False(string.IsNullOrWhiteSpace(registered.Token));

        var meClient = CreateClient(registered.Token);
        var me = await meClient.GetFromJsonAsync<MeResponse>("/api/Auth/me", JsonOptions);

        Assert.NotNull(me);
        Assert.Equal(email, me!.Email);
        Assert.Equal(registered.UserId, me.UserId);
    }

    [Fact]
    public async Task Users_cannot_read_or_modify_each_others_categories_and_expenses()
    {
        var anonymous = CreateClient();
        var alice = await RegisterAndLoginAsync(anonymous, UniqueEmail("alice"));
        var bob = await RegisterAndLoginAsync(anonymous, UniqueEmail("bob"));

        var aliceClient = CreateClient(alice.Token);
        var bobClient = CreateClient(bob.Token);

        // Alice تنشئ تصنيفًا ومصروفًا
        var categoryResponse = await aliceClient.PostAsJsonAsync("/api/Categories", new
        {
            name = "Food",
            icon = "utensils",
            color = "#e07a5f"
        });
        Assert.Equal(HttpStatusCode.Created, categoryResponse.StatusCode);
        var category = (await categoryResponse.Content.ReadFromJsonAsync<CategoryResponse>(JsonOptions))!;

        var expenseResponse = await aliceClient.PostAsJsonAsync("/api/Expense", new
        {
            title = "Lunch",
            amount = 125.5m,
            date = "2026-06-15",
            categoryId = category.Id,
            note = "Team meal"
        });
        Assert.Equal(HttpStatusCode.Created, expenseResponse.StatusCode);
        var expense = (await expenseResponse.Content.ReadFromJsonAsync<ExpenseResponse>(JsonOptions))!;

        // Bob لا يرى بيانات Alice
        var bobCategories = await bobClient.GetFromJsonAsync<List<CategoryResponse>>("/api/Categories", JsonOptions);
        Assert.Empty(bobCategories!);
        var bobExpenses = await bobClient.GetFromJsonAsync<List<ExpenseResponse>>("/api/Expense", JsonOptions);
        Assert.Empty(bobExpenses!);

        // Bob لا يستطيع قراءة أو تعديل أو حذف مصروف Alice
        Assert.Equal(HttpStatusCode.NotFound, (await bobClient.GetAsync($"/api/Expense/{expense.Id}")).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await bobClient.PutAsJsonAsync($"/api/Expense/{expense.Id}", new
        {
            title = "Hacked",
            amount = 1m,
            date = "2026-06-15",
            categoryId = category.Id
        })).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await bobClient.DeleteAsync($"/api/Expense/{expense.Id}")).StatusCode);

        // Bob لا يستطيع تعديل أو حذف تصنيف Alice
        Assert.Equal(HttpStatusCode.NotFound, (await bobClient.PutAsJsonAsync($"/api/Categories/{category.Id}", new
        {
            name = "Hacked"
        })).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await bobClient.DeleteAsync($"/api/Categories/{category.Id}")).StatusCode);

        // Bob لا يستطيع إنشاء مصروف على تصنيف يملكه غيره
        var crossUserExpense = await bobClient.PostAsJsonAsync("/api/Expense", new
        {
            title = "Cross user",
            amount = 50m,
            date = "2026-06-15",
            categoryId = category.Id
        });
        Assert.Equal(HttpStatusCode.BadRequest, crossUserExpense.StatusCode);

        // التقارير معزولة لكل مستخدم
        var aliceReport = await aliceClient.GetFromJsonAsync<ReportResponse>(
            "/api/Reports/summary?from=2026-06-01&to=2026-06-30", JsonOptions);
        var bobReport = await bobClient.GetFromJsonAsync<ReportResponse>(
            "/api/Reports/summary?from=2026-06-01&to=2026-06-30", JsonOptions);

        Assert.Equal(125.5m, aliceReport!.TotalAmount);
        Assert.Equal(1, aliceReport.ExpenseCount);
        Assert.Equal(0m, bobReport!.TotalAmount);
        Assert.Equal(0, bobReport.ExpenseCount);

        // بيانات Alice الأصلية ما زالت موجودة
        var aliceExpense = await aliceClient.GetFromJsonAsync<ExpenseResponse>($"/api/Expense/{expense.Id}", JsonOptions);
        Assert.NotNull(aliceExpense);
        Assert.Equal("Lunch", aliceExpense!.Title);
        Assert.Equal(125.5m, aliceExpense.Amount);
    }

    private sealed record AuthResponse(string Token, string UserId, string Email);
    private sealed record MeResponse(string UserId, string Email);
    private sealed record CategoryResponse(int Id, string Name);
    private sealed record ExpenseResponse(int Id, string Title, decimal Amount);
    private sealed record ReportResponse(decimal TotalAmount, int ExpenseCount);
}

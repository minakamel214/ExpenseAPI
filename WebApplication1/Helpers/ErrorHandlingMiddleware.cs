using System.Net;
using System.Text.Json;

namespace WebApplication1.Helpers
{
    public class ErrorHandlingMiddleware
    {
        private readonly RequestDelegate _next;
        private readonly ILogger<ErrorHandlingMiddleware> _logger;

        public ErrorHandlingMiddleware(RequestDelegate next, ILogger<ErrorHandlingMiddleware> logger)
        {
            _next = next;
            _logger = logger;
        }

        public async Task InvokeAsync(HttpContext context)
        {
            try
            {
                await _next(context);
            }
            catch (AppException ex)
            {
                context.Response.StatusCode = ex.StatusCode;
                await WriteAsync(context, ex.Message);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Unhandled error on {Path}", context.Request.Path);
                context.Response.StatusCode = (int)HttpStatusCode.InternalServerError;
                await WriteAsync(context, "حصلت مشكلة غير متوقعة في السيرفر، حاول تاني بعد شوية");
            }
        }

        private static Task WriteAsync(HttpContext context, string message)
        {
            context.Response.ContentType = "application/json; charset=utf-8";
            return context.Response.WriteAsync(
                JsonSerializer.Serialize(new { message }, new JsonSerializerOptions
                {
                    PropertyNamingPolicy = JsonNamingPolicy.CamelCase
                }));
        }
    }
}

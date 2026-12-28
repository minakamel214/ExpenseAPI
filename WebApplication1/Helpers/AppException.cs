using Microsoft.AspNetCore.Identity;

namespace WebApplication1.Helpers
{
    public class AppException : Exception
    {
        public int StatusCode { get; }

        public AppException(string message, int statusCode = 400) : base(message)
        {
            StatusCode = statusCode;
        }
    }

    public static class ApiUser
    {
        /// <summary>المعرّف الثابت للمستخدم المسجّل دخوله (Identity UserId).</summary>
        public static string GetUserId(System.Security.Claims.ClaimsPrincipal user)
        {
            var id = user.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrWhiteSpace(id))
                throw new AppException("جلسة الدخول غير صالحة، سجّل الدخول من جديد", 401);
            return id;
        }
    }

    public static class IdentityErrors
    {
        public static string ToArabic(IEnumerable<IdentityError> errors)
        {
            var messages = errors.Select(e => e.Code switch
            {
                "PasswordRequiresUpper" => "الباسورد لازم يحتوي على حرف كبير",
                "PasswordRequiresLower" => "الباسورد لازم يحتوي على حرف صغير",
                "PasswordRequiresDigit" => "الباسورد لازم يحتوي على رقم",
                "PasswordRequiresNonAlphanumeric" => "الباسورد لازم يحتوي على رمز خاص (!@#$)",
                "PasswordTooShort" => "الباسورد لازم يكون ٦ حروف على الأقل",
                "DuplicateUserName" or "DuplicateEmail" => "الإيميل ده مسجّل قبل كده",
                "InvalidEmail" => "صيغة الإيميل غير صحيحة",
                _ => "بيانات التسجيل غير صحيحة، راجع الإيميل والباسورد"
            });
            return string.Join(" • ", messages.Distinct());
        }
    }
}

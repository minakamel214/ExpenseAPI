using System.ComponentModel.DataAnnotations;

namespace WebApplication1.DTOs.IdentityDTOs
{
    public class RegisterDto
    {
        [Required(ErrorMessage = "الإيميل مطلوب")]
        [EmailAddress(ErrorMessage = "صيغة الإيميل غير صحيحة")]
        public string Email { get; set; } = string.Empty;

        [Required(ErrorMessage = "الباسورد مطلوب")]
        [MinLength(6, ErrorMessage = "الباسورد لازم يكون ٦ حروف على الأقل")]
        public string Password { get; set; } = string.Empty;

        // اختياري للتوافق مع العملاء القدامى؛ اسم المستخدم بيكون الإيميل دائمًا
        public string? UserName { get; set; }
    }
}

using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using WebApplication1.DTOs.IdentityDTOs;
using WebApplication1.Helpers;
using WebApplication1.Models;
using WebApplication1.Services.TokenServices;

namespace WebApplication1.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class AuthController : ControllerBase
    {
        private readonly UserManager<ApplicationUser> _users;
        private readonly ITokenService _tokens;

        public AuthController(UserManager<ApplicationUser> users, ITokenService tokens)
        {
            _users = users;
            _tokens = tokens;
        }

        [HttpPost("register")]
        [AllowAnonymous]
        public async Task<IActionResult> Register(RegisterDto input)
        {
            var email = input.Email.Trim().ToLowerInvariant();
            var user = new ApplicationUser
            {
                UserName = email,
                Email = email
            };

            var result = await _users.CreateAsync(user, input.Password);
            if (!result.Succeeded)
            {
                return BadRequest(new
                {
                    message = IdentityErrors.ToArabic(result.Errors),
                    errors = result.Errors.Select(e => e.Description)
                });
            }

            var token = _tokens.CreateToken(user, new List<string>());
            return Ok(new AuthResponseDto(token, user.Id, email));
        }

        [HttpPost("login")]
        [AllowAnonymous]
        public async Task<IActionResult> Login(LoginDto input)
        {
            var email = input.Email.Trim().ToLowerInvariant();
            var user = await _users.FindByEmailAsync(email);
            if (user is null || !await _users.CheckPasswordAsync(user, input.Password))
                return Unauthorized(new { message = "إيميل أو باسورد غلط" });

            var token = _tokens.CreateToken(user, new List<string>());
            return Ok(new AuthResponseDto(token, user.Id, user.Email ?? email));
        }

        [HttpGet("me")]
        public IActionResult Me() => Ok(new
        {
            userId = ApiUser.GetUserId(User),
            email = User.FindFirst(System.Security.Claims.ClaimTypes.Email)?.Value
        });
    }
}

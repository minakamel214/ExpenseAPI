using WebApplication1.Models;

namespace WebApplication1.Services.TokenServices
{
    public interface ITokenService
    {
        string CreateToken(ApplicationUser user, IList<string> roles);
    }
}

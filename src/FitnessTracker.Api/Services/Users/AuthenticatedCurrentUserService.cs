using System.Security.Claims;

namespace FitnessTracker.Api.Services.Users;

public sealed class AuthenticatedCurrentUserService :
    ICurrentUserService
{
    private readonly IHttpContextAccessor
        _httpContextAccessor;

    public AuthenticatedCurrentUserService(
        IHttpContextAccessor httpContextAccessor)
    {
        _httpContextAccessor =
            httpContextAccessor;
    }

    public Guid CurrentUserId
    {
        get
        {
            var user =
                _httpContextAccessor
                    .HttpContext?
                    .User;

            if (
                user?.Identity?.IsAuthenticated !=
                true)
            {
                throw new InvalidOperationException(
                    "An authenticated user is required.");
            }

            var userIdValue =
                user.FindFirst(
                    ClaimTypes.NameIdentifier)
                    ?.Value;

            if (
                !Guid.TryParse(
                    userIdValue,
                    out var userId))
            {
                throw new InvalidOperationException(
                    "The authenticated user does not contain a valid user identifier.");
            }

            return userId;
        }
    }
}
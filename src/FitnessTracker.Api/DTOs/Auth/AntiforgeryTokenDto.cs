namespace FitnessTracker.Api.DTOs.Auth;

public sealed class AntiforgeryTokenDto
{
    public string Token { get; init; } =
        string.Empty;
}
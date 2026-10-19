using FitnessTracker.Api.DTOs.Profile;
using FitnessTracker.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;

namespace FitnessTracker.Api.Controllers;

[ApiController]
[Route("api/profile")]
[Authorize]
public sealed class ProfileController : ControllerBase
{
    private readonly UserManager<ApplicationUser> _userManager;

    public ProfileController(
        UserManager<ApplicationUser> userManager)
    {
        _userManager = userManager;
    }

    [HttpGet]
    [ProducesResponseType(
        typeof(ProfileResponseDto),
        StatusCodes.Status200OK)]
    [ProducesResponseType(
        StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<ProfileResponseDto>> GetProfile()
    {
        var user =
            await _userManager.GetUserAsync(User);

        if (user is null)
        {
            return Unauthorized();
        }

        return Ok(MapUser(user));
    }

    [HttpPut]
    [ProducesResponseType(
        typeof(ProfileResponseDto),
        StatusCodes.Status200OK)]
    [ProducesResponseType(
        StatusCodes.Status400BadRequest)]
    [ProducesResponseType(
        StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<ProfileResponseDto>> UpdateProfile(
        UpdateProfileRequestDto request)
    {
        var user =
            await _userManager.GetUserAsync(User);

        if (user is null)
        {
            return Unauthorized();
        }

        var displayName =
            request.DisplayName.Trim();

        if (string.IsNullOrWhiteSpace(displayName))
        {
            ModelState.AddModelError(
                nameof(request.DisplayName),
                "Display name is required.");

            return ValidationProblem(ModelState);
        }

        if (!request.PreferredWeightUnit.HasValue)
        {
            ModelState.AddModelError(
                nameof(request.PreferredWeightUnit),
                "Preferred weight unit is required.");

            return ValidationProblem(ModelState);
        }

        if (!request.PreferredDistanceUnit.HasValue)
        {
            ModelState.AddModelError(
                nameof(request.PreferredDistanceUnit),
                "Preferred distance unit is required.");

            return ValidationProblem(ModelState);
        }

        user.DisplayName =
            displayName;

        user.PreferredWeightUnit =
            request.PreferredWeightUnit.Value;

        user.PreferredDistanceUnit =
            request.PreferredDistanceUnit.Value;

        var result =
            await _userManager.UpdateAsync(user);

        if (!result.Succeeded)
        {
            foreach (var error in result.Errors)
            {
                ModelState.AddModelError(
                    error.Code,
                    error.Description);
            }

            return ValidationProblem(ModelState);
        }

        return Ok(MapUser(user));
    }

    private static ProfileResponseDto MapUser(
        ApplicationUser user)
    {
        return new ProfileResponseDto
        {
            Id = user.Id,
            DisplayName = user.DisplayName,
            Email = user.Email ?? string.Empty,
            PreferredWeightUnit = user.PreferredWeightUnit,
            PreferredDistanceUnit = user.PreferredDistanceUnit,
            CreatedAtUtc = user.CreatedAtUtc,
        };
    }
}
using System.ComponentModel.DataAnnotations;
using FitnessTracker.Api.Models.Enums;

namespace FitnessTracker.Api.DTOs.Profile;

public sealed class UpdateProfileRequestDto
{
	[Required]
	[StringLength(
		100,
		MinimumLength = 2,
		ErrorMessage = "Display name must be between 2 and 100 characters.")]
	public string DisplayName { get; set; } = string.Empty;

	[Required]
	public WeightUnit? PreferredWeightUnit { get; set; }

	[Required]
	public DistanceUnit? PreferredDistanceUnit { get; set; }
}
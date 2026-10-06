namespace FitnessTracker.Api.DTOs.Development;

public sealed class AdoptDevelopmentDataResponseDto
{
    public Guid PreviousOwnerUserId { get; init; }

    public Guid NewOwnerUserId { get; init; }

    public int WorkoutsTransferred { get; init; }

    public int BodyMeasurementsTransferred { get; init; }

    public int CustomExercisesTransferred { get; init; }

    public int TotalTransferred =>
        WorkoutsTransferred +
        BodyMeasurementsTransferred +
        CustomExercisesTransferred;
}
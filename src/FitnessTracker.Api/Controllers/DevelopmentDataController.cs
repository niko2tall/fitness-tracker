using FitnessTracker.Api.Data;
using FitnessTracker.Api.Development;
using FitnessTracker.Api.DTOs.Development;
using FitnessTracker.Api.Services.Users;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace FitnessTracker.Api.Controllers;

[ApiController]
[Route("api/development")]
[Authorize]
public sealed class DevelopmentDataController :
    ControllerBase
{
    private readonly FitnessTrackerDbContext
        _dbContext;

    private readonly ICurrentUserService
        _currentUserService;

    private readonly IWebHostEnvironment
        _environment;

    public DevelopmentDataController(
        FitnessTrackerDbContext dbContext,
        ICurrentUserService currentUserService,
        IWebHostEnvironment environment)
    {
        _dbContext =
            dbContext;

        _currentUserService =
            currentUserService;

        _environment =
            environment;
    }

    [HttpPost("adopt-development-data")]
    [ProducesResponseType(
        typeof(
            AdoptDevelopmentDataResponseDto),
        StatusCodes.Status200OK)]
    [ProducesResponseType(
        StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(
        typeof(ProblemDetails),
        StatusCodes.Status404NotFound)]
    [ProducesResponseType(
        typeof(ProblemDetails),
        StatusCodes.Status409Conflict)]
    public async Task<
        ActionResult<
            AdoptDevelopmentDataResponseDto>>
        AdoptDevelopmentData(
            CancellationToken cancellationToken)
    {
        if (!_environment.IsDevelopment())
        {
            return NotFound();
        }

        var newOwnerUserId =
            _currentUserService
                .CurrentUserId;

        if (
            newOwnerUserId ==
            DevelopmentUser.Id)
        {
            return Problem(
                statusCode:
                    StatusCodes
                        .Status409Conflict,
                title:
                    "Development data is already owned by this account.",
                detail:
                    "The authenticated account is the original development user, so no ownership transfer is required.");
        }

        var authenticatedUserExists =
            await _dbContext.Users
                .AsNoTracking()
                .AnyAsync(
                    user =>
                        user.Id ==
                        newOwnerUserId,
                    cancellationToken);

        if (!authenticatedUserExists)
        {
            return Unauthorized();
        }

        await using var transaction =
            await _dbContext.Database
                .BeginTransactionAsync(
                    cancellationToken);

        try
        {
            var workoutsTransferred =
                await _dbContext.Workouts
                    .Where(
                        workout =>
                            workout.UserId ==
                            DevelopmentUser.Id)
                    .ExecuteUpdateAsync(
                        setters =>
                            setters.SetProperty(
                                workout =>
                                    workout.UserId,
                                newOwnerUserId),
                        cancellationToken);

            var bodyMeasurementsTransferred =
                await _dbContext
                    .BodyMeasurements
                    .Where(
                        measurement =>
                            measurement.UserId ==
                            DevelopmentUser.Id)
                    .ExecuteUpdateAsync(
                        setters =>
                            setters.SetProperty(
                                measurement =>
                                    measurement.UserId,
                                newOwnerUserId),
                        cancellationToken);

            var customExercisesTransferred =
                await _dbContext.Exercises
                    .Where(
                        exercise =>
                            exercise.IsCustom &&
                            (
                                exercise.CreatedByUserId ==
                                    DevelopmentUser.Id ||
                                exercise.CreatedByUserId ==
                                    null
                            ))
                    .ExecuteUpdateAsync(
                        setters =>
                            setters.SetProperty(
                                exercise =>
                                    exercise.CreatedByUserId,
                                (Guid?)
                                    newOwnerUserId),
                        cancellationToken);

            await transaction.CommitAsync(
                cancellationToken);

            return Ok(
                new AdoptDevelopmentDataResponseDto
                {
                    PreviousOwnerUserId =
                        DevelopmentUser.Id,

                    NewOwnerUserId =
                        newOwnerUserId,

                    WorkoutsTransferred =
                        workoutsTransferred,

                    BodyMeasurementsTransferred =
                        bodyMeasurementsTransferred,

                    CustomExercisesTransferred =
                        customExercisesTransferred,
                });
        }
        catch
        {
            await transaction.RollbackAsync(
                cancellationToken);

            throw;
        }
    }
}

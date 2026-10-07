using System.Text.Json.Serialization;
using FitnessTracker.Api.Data;
using FitnessTracker.Api.Models;
using FitnessTracker.Api.Services.BodyMeasurements;
using FitnessTracker.Api.Services.Exercises;
using FitnessTracker.Api.Services.Progress;
using FitnessTracker.Api.Services.Users;
using FitnessTracker.Api.Services.Workouts;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Scalar.AspNetCore;

var builder =
    WebApplication.CreateBuilder(args);

const string FrontendCorsPolicy =
    "FrontendCorsPolicy";

builder.Services
    .AddControllersWithViews(options =>
    {
        options.Filters.Add(
            new AutoValidateAntiforgeryTokenAttribute());
    })
    .AddJsonOptions(options =>
    {
        options
            .JsonSerializerOptions
            .Converters
            .Add(
                new JsonStringEnumConverter(
                    allowIntegerValues:
                        false));
    });

builder.Services.AddOpenApi();

var connectionString =
    builder.Configuration
        .GetConnectionString(
            "FitnessTrackerDatabase")
    ?? throw new InvalidOperationException(
        "Connection string 'FitnessTrackerDatabase' was not found.");

builder.Services.AddDbContext<FitnessTrackerDbContext>(
    options =>
    {
        options.UseSqlite(
            connectionString);
    });

builder.Services
    .AddIdentity<ApplicationUser, IdentityRole<Guid>>(
        options =>
        {
            options.User.RequireUniqueEmail =
                true;

            options.Password.RequiredLength =
                8;

            options.Password.RequireDigit =
                true;

            options.Password.RequireLowercase =
                true;

            options.Password.RequireUppercase =
                true;

            options.Password.RequireNonAlphanumeric =
                true;

            options.SignIn.RequireConfirmedEmail =
                false;

            options.Lockout.AllowedForNewUsers =
                true;

            options.Lockout.MaxFailedAccessAttempts =
                5;

            options.Lockout.DefaultLockoutTimeSpan =
                TimeSpan.FromMinutes(5);
        })
    .AddEntityFrameworkStores<
        FitnessTrackerDbContext>()
    .AddDefaultTokenProviders();

builder.Services.ConfigureApplicationCookie(
    options =>
    {
        options.Cookie.Name =
            "FitnessTracker.Auth";

        options.Cookie.HttpOnly =
            true;

        options.Cookie.SecurePolicy =
            CookieSecurePolicy.Always;

        options.Cookie.SameSite =
            SameSiteMode.None;

        options.Cookie.Path =
            "/";

        options.ExpireTimeSpan =
            TimeSpan.FromDays(7);

        options.SlidingExpiration =
            true;

        options.Events.OnRedirectToLogin =
            context =>
            {
                context.Response.StatusCode =
                    StatusCodes.Status401Unauthorized;

                return Task.CompletedTask;
            };

        options.Events.OnRedirectToAccessDenied =
            context =>
            {
                context.Response.StatusCode =
                    StatusCodes.Status403Forbidden;

                return Task.CompletedTask;
            };
    });

builder.Services.AddAntiforgery(
    options =>
    {
        options.HeaderName =
            "X-CSRF-TOKEN";

        options.Cookie.Name =
            "FitnessTracker.Antiforgery";

        options.Cookie.HttpOnly =
            true;

        options.Cookie.SecurePolicy =
            CookieSecurePolicy.Always;

        options.Cookie.SameSite =
            SameSiteMode.None;

        options.Cookie.Path =
            "/";
    });

builder.Services.AddAuthorization(
    options =>
    {
        options.FallbackPolicy =
            new AuthorizationPolicyBuilder()
                .RequireAuthenticatedUser()
                .Build();
    });

builder.Services.AddHttpContextAccessor();

builder.Services.AddScoped<
    IExerciseService,
    ExerciseService>();

builder.Services.AddScoped<
    ICurrentUserService,
    AuthenticatedCurrentUserService>();

builder.Services.AddScoped<
    IWorkoutService,
    WorkoutService>();

builder.Services.AddScoped<
    IProgressService,
    ProgressService>();

builder.Services.AddScoped<
    IStrengthVolumeService,
    StrengthVolumeService>();

builder.Services.AddScoped<
    ICardioSummaryService,
    CardioSummaryService>();

builder.Services.AddScoped<
    IBodyMeasurementService,
    BodyMeasurementService>();

builder.Services.AddCors(
    options =>
    {
        options.AddPolicy(
            FrontendCorsPolicy,
            policy =>
            {
                policy
                    .WithOrigins(
                        "http://localhost:5173")
                    .AllowAnyHeader()
                    .AllowAnyMethod()
                    .AllowCredentials();
            });
    });

var app =
    builder.Build();

if (
    app.Environment
        .IsDevelopment()
)
{
    app.MapOpenApi()
        .AllowAnonymous();

    app.MapScalarApiReference()
        .AllowAnonymous();
}
else
{
    app.UseHsts();
}

app.UseHttpsRedirection();

app.UseRouting();

app.UseCors(
    FrontendCorsPolicy);

app.UseAuthentication();

app.UseAuthorization();

app.MapControllers();

app.Run();
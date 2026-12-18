# Fitness Tracker

A full-stack fitness tracking application for logging strength and cardio workouts, managing reusable exercises, recording workout performance, and reviewing training history.

The project is being built as a portfolio application with a separate ASP.NET Core Web API and React frontend so the backend can support multiple clients over time, including the current web application and a future PWA or native client.

## Current Status

Exercise Management, Workout Logging, Workout History, Phase 8 — Progress Tracking, and Phase 9 — Authentication are complete for the current project scope. Profile/Settings now acts as the single source of truth for preferred weight and distance units across active logging, historical Exercise Progress, Personal Records, Performance Trends, Strength Volume, cardio analytics, and Body Measurements.

The API/database continue storing canonical kilograms, metres, seconds, and seconds-per-kilometre. React converts values at input/display boundaries according to the authenticated user's preferences, so changing Settings updates presentation without rewriting historical records.

### Current Development Focus

Part 82 — **Global Unit Preference Propagation** — is complete for the current scope:

- Kilograms / Pounds preference propagated through active Workout logging and historical Exercise Progress
- Kilometers / Miles preference propagated through cardio history and analytics
- Personal Records use preferred weight, distance, volume, and pace units
- Exercise Performance Trends use preferred units in summaries, axes, tooltips, tables, and change values
- Strength Volume displays `kg·reps` or `lb·reps`
- Cardio Summary displays kilometres/miles and `/km` or `/mi` pace
- Body Measurements use the Profile weight preference for entry, cards, summaries, and charts
- Canonical persistence remains unchanged
- No Part 82 database migration was required

The next major project focus is the Mobile/PWA and deployment path, with additional Progress features intentionally deferred until after the MVP deployment workflow.

---

## Technology Stack

### Backend

- C#
- .NET 10
- ASP.NET Core Web API
- Controller-based REST endpoints
- Entity Framework Core
- ASP.NET Core Identity / Entity Framework Core Identity stores
- SQLite
- OpenAPI
- Scalar

### Frontend

- React
- TypeScript
- Vite
- React Router
- HTML
- CSS
- Fetch API

### Development Tools

- Visual Studio 2026
- Visual Studio Code
- EF Core CLI
- Git
- GitHub
- Node.js
- npm

---

## Architecture

```text
React / TypeScript
        |
        | HTTPS / JSON
        v
ASP.NET Core Web API
        |
        | EF Core
        v
      SQLite
```

The API owns:

- Validation
- Business rules
- Ownership enforcement
- Lifecycle state
- Persistence
- Resource identifiers
- Server-controlled ordering
- Server-controlled timestamps

React owns:

- Presentation
- User interaction
- Local UI state
- Search and filtering
- History aggregation
- User-friendly measurement entry
- Typed API communication

The frontend never accesses the database directly.

---

## Project Structure

```text
fitness-tracker
├── FitnessTracker.slnx
│
├── src
│   ├── FitnessTracker.Api
│   │   ├── Controllers
│   │   │   ├── AuthController.cs
│   │   │   ├── BodyMeasurementsController.cs
│   │   │   ├── ExercisesController.cs
│   │   │   ├── HealthController.cs
│   │   │   ├── CardioSummaryController.cs
│   │   │   ├── ProgressController.cs
│   │   │   ├── StrengthVolumeController.cs
│   │   │   └── WorkoutsController.cs
│   │   │
│   │   ├── Data
│   │   │   ├── Seed
│   │   │   │   └── ExerciseSeedData.cs
│   │   │   ├── DevelopmentDataInitializer.cs
│   │   │   ├── FitnessTrackerDbContext.cs
│   │   │   └── FitnessTracker.db
│   │   │
│   │   ├── Development
│   │   │   └── DevelopmentUser.cs
│   │   │
│   │   ├── DTOs
│   │   │   ├── Auth
│   │   │   │   ├── AuthUserDto.cs
│   │   │   │   ├── LoginRequestDto.cs
│   │   │   │   └── RegisterRequestDto.cs
│   │   │   ├── BodyMeasurements
│   │   │   │   ├── BodyMeasurementResponseDto.cs
│   │   │   │   ├── CreateBodyMeasurementDto.cs
│   │   │   │   └── UpdateBodyMeasurementDto.cs
│   │   │   │
│   │   │   ├── Exercises
│   │   │   │   ├── CreateExerciseDto.cs
│   │   │   │   ├── ExerciseResponseDto.cs
│   │   │   │   └── UpdateExerciseDto.cs
│   │   │   │
│   │   │   ├── Progress
│   │   │   │   ├── ExerciseHistoryResponseDto.cs
│   │   │   │   ├── ExerciseHistorySetDto.cs
│   │   │   │   ├── ExerciseHistoryWorkoutDto.cs
│   │   │   │   ├── CardioSummaryExerciseDto.cs
│   │   │   │   ├── CardioSummaryResponseDto.cs
│   │   │   │   ├── CardioSummaryWorkoutDto.cs
│   │   │   │   ├── StrengthVolumeExerciseDto.cs
│   │   │   │   ├── StrengthVolumeResponseDto.cs
│   │   │   │   └── StrengthVolumeWorkoutDto.cs
│   │   │   │
│   │   │   └── Workouts
│   │   │       ├── AddWorkoutExerciseDto.cs
│   │   │       ├── CreateWorkoutDto.cs
│   │   │       ├── CreateWorkoutSetDto.cs
│   │   │       ├── UpdateWorkoutDto.cs
│   │   │       ├── UpdateWorkoutSetDto.cs
│   │   │       ├── WorkoutExerciseResponseDto.cs
│   │   │       ├── WorkoutResponseDto.cs
│   │   │       ├── WorkoutSetResponseDto.cs
│   │   │       └── WorkoutSummaryDto.cs
│   │   │
│   │   ├── Migrations
│   │   │   ├── <timestamp>_InitialCreate.cs
│   │   │   ├── <timestamp>_SeedBuiltInExercises.cs
│   │   │   └── FitnessTrackerDbContextModelSnapshot.cs
│   │   │
│   │   ├── Models
│   │   │   ├── Enums
│   │   │   │   ├── DistanceUnit.cs
│   │   │   │   ├── ExerciseTrackingType.cs
│   │   │   │   ├── ExerciseType.cs
│   │   │   │   ├── SetType.cs
│   │   │   │   ├── WeightUnit.cs
│   │   │   │   └── WorkoutType.cs
│   │   │   │
│   │   │   ├── ApplicationUser.cs
│   │   │   ├── BodyMeasurement.cs
│   │   │   ├── Exercise.cs
│   │   │   ├── Workout.cs
│   │   │   ├── WorkoutExercise.cs
│   │   │   └── WorkoutSet.cs
│   │   │
│   │   ├── Services
│   │   │   ├── BodyMeasurements
│   │   │   │   ├── BodyMeasurementService.cs
│   │   │   │   └── IBodyMeasurementService.cs
│   │   │   ├── Exercises
│   │   │   │   ├── ExerciseService.cs
│   │   │   │   └── IExerciseService.cs
│   │   │   ├── Progress
│   │   │   │   ├── ICardioSummaryService.cs
│   │   │   │   ├── IProgressService.cs
│   │   │   │   ├── IStrengthVolumeService.cs
│   │   │   │   ├── CardioSummaryService.cs
│   │   │   │   ├── ProgressService.cs
│   │   │   │   └── StrengthVolumeService.cs
│   │   │   ├── Users
│   │   │   │   ├── DevelopmentCurrentUserService.cs
│   │   │   │   └── ICurrentUserService.cs
│   │   │   └── Workouts
│   │   │       ├── IWorkoutService.cs
│   │   │       └── WorkoutService.cs
│   │   │
│   │   ├── Properties
│   │   │   └── launchSettings.json
│   │   ├── appsettings.json
│   │   ├── FitnessTracker.Api.csproj
│   │   └── Program.cs
│   │
│   └── fitness-tracker-web
│       ├── src
│       │   ├── components
│       │   │   ├── auth
│       │   │   │   ├── ProtectedRoute.tsx
│       │   │   │   └── PublicOnlyRoute.tsx
│       │   │   ├── bodyMeasurements
│       │   │   │   ├── BodyMeasurementCard.tsx
│       │   │   │   ├── BodyMeasurementDialog.tsx
│       │   │   │   ├── BodyCompositionTrend.tsx
│       │   │   │   └── DeleteBodyMeasurementDialog.tsx
│       │   │   │
│       │   │   ├── exercises
│       │   │   │   ├── ArchiveExerciseDialog.tsx
│       │   │   │   ├── CreateExerciseDialog.tsx
│       │   │   │   ├── EditExerciseDialog.tsx
│       │   │   │   ├── ExerciseCard.tsx
│       │   │   │   ├── ExerciseDetailsDialog.tsx
│       │   │   │   ├── ExerciseFilters.tsx
│       │   │   │   └── ExerciseList.tsx
│       │   │   │
│       │   │   ├── layout
│       │   │   │   └── AppLayout.tsx
│       │   │   │
│       │   │   ├── progress
│       │   │   │   ├── ExerciseHistoryWorkoutCard.tsx
│       │   │   │   ├── CardioSummaryPanel.tsx
│       │   │   │   ├── ProgressAnalyticsControls.tsx
│       │   │   │   ├── ProgressExercisePicker.tsx
│       │   │   │   ├── StrengthVolumePanel.tsx
│       │   │   │   ├── WorkoutFrequencyPanel.tsx
│       │   │   │   ├── ExercisePersonalRecords.tsx
│       │   │   │   └── ExercisePerformanceTrend.tsx
│       │   │   │
│       │   │   └── workouts
│       │   │       ├── AddWorkoutExerciseDialog.tsx
│       │   │       ├── AddWorkoutSetDialog.tsx
│       │   │       ├── CompleteWorkoutDialog.tsx
│       │   │       ├── CompletedWorkoutNotice.tsx
│       │   │       ├── CreateWorkoutDialog.tsx
│       │   │       ├── EditWorkoutDialog.tsx
│       │   │       ├── EditWorkoutSetDialog.tsx
│       │   │       ├── RemoveWorkoutExerciseDialog.tsx
│       │   │       ├── RemoveWorkoutSetDialog.tsx
│       │   │       ├── WorkoutExerciseCard.tsx
│       │   │       ├── WorkoutHistoryCard.tsx
│       │   │       ├── WorkoutHistoryFilters.tsx
│       │   │       ├── WorkoutHistoryMetrics.tsx
│       │   │       └── WorkoutSummaryCard.tsx
│       │   │
│       │   ├── contexts
│       │   │   └── AuthContext.tsx
│       │   │
│       │   ├── pages
│       │   │   ├── BodyMeasurementsPage.tsx
│       │   │   ├── DashboardPage.tsx
│       │   │   ├── LoginPage.tsx
│       │   │   ├── ExerciseHistoryPage.tsx
│       │   │   ├── ProgressPage.tsx
│       │   │   ├── RegisterPage.tsx
│       │   │   ├── ExercisesPage.tsx
│       │   │   ├── NotFoundPage.tsx
│       │   │   ├── WorkoutHistoryPage.tsx
│       │   │   ├── WorkoutsPage.tsx
│       │   │   └── WorkoutSessionPage.tsx
│       │   │
│       │   ├── services
│       │   │   ├── api.ts
│       │   │   ├── authApi.ts
│       │   │   ├── apiClient.ts
│       │   │   ├── bodyMeasurementsApi.ts
│       │   │   ├── exercisesApi.ts
│       │   │   ├── healthApi.ts
│       │   │   ├── progressApi.ts
│       │   │   ├── cardioSummaryApi.ts
│       │   │   ├── progressHubApi.ts
│       │   │   ├── strengthVolumeApi.ts
│       │   │   ├── workoutFrequencyApi.ts
│       │   │   └── workoutsApi.ts
│       │   │
│       │   ├── styles
│       │   │   ├── auth.css
│       │   │   ├── bodyMeasurements.css
│       │   │   ├── completedWorkout.css
│       │   │   ├── dashboard.css
│       │   │   ├── exerciseHistory.css
│       │   │   ├── cardioSummary.css
│       │   │   ├── progressDashboard.css
│       │   │   ├── progressHub.css
│       │   │   ├── strengthVolume.css
│       │   │   ├── workoutFrequency.css
│       │   │   ├── workoutHistory.css
│       │   │   ├── workoutLogging.css
│       │   │   └── workouts.css
│       │   │
│       │   ├── types
│       │   │   ├── auth.ts
│       │   │   ├── bodyMeasurement.ts
│       │   │   ├── exercise.ts
│       │   │   ├── progress.ts
│       │   │   ├── cardioSummary.ts
│       │   │   ├── progressDashboard.ts
│       │   │   ├── progressHub.ts
│       │   │   ├── strengthVolume.ts
│       │   │   ├── workoutFrequency.ts
│       │   │   └── workout.ts
│       │   │
│       │   ├── utils
│       │   │   ├── bodyMeasurementTrends.ts
│       │   │   ├── cardioSummary.ts
│       │   │   ├── strengthVolume.ts
│       │   │   ├── workoutFrequency.ts
│       │   │   ├── bodyMeasurementUnits.ts
│       │   │   ├── dateTime.ts
│       │   │   ├── exerciseTrends.ts
│       │   │   ├── personalRecords.ts
│       │   │   └── workoutMetrics.ts
│       │   │
│       │   ├── App.css
│       │   ├── App.tsx
│       │   ├── index.css
│       │   └── main.tsx
│       │
│       ├── .env.development
│       ├── index.html
│       ├── package.json
│       ├── package-lock.json
│       ├── tsconfig.json
│       └── vite.config.ts
│
├── .gitignore
└── README.md
```

`FitnessTracker.db` is a local development artifact and is ignored by Git.

---

## Domain Model

### ApplicationUser

Owns:

- Workouts
- BodyMeasurements
- Custom Exercises

Authentication is implemented with ASP.NET Core Identity. User-owned resources are scoped to the authenticated Identity user.

### Exercise

A reusable Exercise definition.

Exercises can be:

- Built-in
- Custom
- Strength
- Cardio
- Active
- Archived

Archived Exercises remain available to historical Workouts but cannot be selected for new logging.

### Workout

Represents one training session.

Stores:

- User relationship
- Name
- WorkoutType
- StartedAtUtc
- EndedAtUtc
- Notes
- CreatedAtUtc
- UpdatedAtUtc
- Ordered WorkoutExercises

### WorkoutExercise

Explicit join entity between Workout and Exercise.

Stores:

- WorkoutId
- ExerciseId
- OrderIndex
- Optional notes
- WorkoutSets

### WorkoutSet

Represents one recorded performance entry.

Depending on Exercise TrackingType, a Set may contain:

- Repetitions
- Weight
- Duration
- Distance
- RPE
- SetType
- Notes

### BodyMeasurement

Represents body measurements recorded over time.

Body-measurement API and frontend functionality are planned for a later phase.

---

## Exercise Tracking Types

```text
WeightAndReps
RepsOnly
Duration
DistanceAndDuration
```

### WeightAndReps

Requires:

- WeightKg
- Reps

Supports:

- SetType
- RPE
- Notes

### RepsOnly

Requires:

- Reps

Supports:

- SetType
- RPE
- Notes

### Duration

Requires:

- DurationSeconds

React presents minutes/seconds and converts to canonical seconds.

### DistanceAndDuration

Requires:

- DistanceMeters
- DurationSeconds

React presents kilometres plus minutes/seconds and converts to canonical metres/seconds.

---

## Workout Types

```text
Strength
Cardio
Mixed
```

Rules:

- Strength Workouts accept Strength Exercises
- Cardio Workouts accept Cardio Exercises
- Mixed Workouts accept either
- Existing Exercise compatibility is checked before WorkoutType changes
- React disables known-incompatible choices
- The API remains authoritative

---

## Set Types

```text
Warmup
Working
Drop
Failure
```

Current Cardio performance records use `Working`.

---

## Workout Lifecycle

```text
Create Workout
      ↓
Active
      ↓
Add / remove Exercises
      ↓
Add / edit / remove Sets
      ↓
Edit Workout metadata
      ↓
Complete Workout
      ↓
Completed / read-only
      ↓
Workout History
```

The API controls:

- Workout ownership
- StartedAtUtc
- EndedAtUtc
- CreatedAtUtc
- UpdatedAtUtc
- WorkoutExercise.OrderIndex
- WorkoutSet.SetNumber

A Workout must contain at least one completed Set before completion.

Completed Workouts reject normal logging mutations.

---

## Historical Workout Policy

Completed Workouts are treated as **read-only historical records**.

This is an intentional application policy rather than only a UI limitation.

After a Workout is completed:

- Workout metadata cannot be edited through normal logging operations
- Exercises cannot be added or removed
- Sets cannot be added, edited, or removed
- Historical Exercise, Set, performance, RPE, and notes data remain visible
- The Workout remains retrievable through Workout History
- Completed session navigation returns to `/history` rather than the active Workout list

The React UI explains the read-only state and hides mutation controls.

The API independently enforces the same lifecycle restrictions with conflict responses, so manually crafted client requests cannot bypass the policy.

If historical correction is ever required in the future, it should be introduced as an explicit correction/audit workflow rather than silently reopening completed Workouts for normal editing.

---


## Authentication Foundation

ASP.NET Core Identity is integrated across persistence, authentication, and application ownership.

`ApplicationUser` now derives from:

```text
IdentityUser<Guid>
```

and retains the application's existing profile fields:

```text
DisplayName
PreferredWeightUnit
PreferredDistanceUnit
CreatedAtUtc
```

along with its existing relationships to:

- Workouts
- BodyMeasurements
- Custom Exercises

The existing `Users` table is intentionally preserved instead of creating a second `AspNetUsers` table. The Identity migration adds the standard Identity user columns to `Users` and creates the supporting Identity tables for roles, claims, logins, tokens, and user-role relationships.

Identity services are registered with:

- `ApplicationUser`
- `IdentityRole<Guid>`
- Entity Framework Core stores
- Sign-in manager
- Default token providers

`ICurrentUserService` now resolves the current user through `AuthenticatedCurrentUserService`, which reads the authenticated Identity user's `NameIdentifier` claim. The original `DevelopmentCurrentUserService` is no longer registered for application ownership.

The authentication API now provides:

```text
POST /api/auth/register
POST /api/auth/login
POST /api/auth/logout
GET  /api/auth/me
```

Registration creates a real `ApplicationUser` through ASP.NET Core Identity and signs the new account in with the Identity application cookie. Login uses email/password credentials and can optionally issue a persistent cookie. Logout clears the Identity application cookie. `/api/auth/me` returns the currently authenticated Identity account.

The cookie is:

- HTTP-only
- Secure
- `SameSite=None` for the current split-origin development setup
- Configured for API-style `401 Unauthorized` / `403 Forbidden` responses instead of HTML redirects

The React development origin is allowed to send credentialed requests through CORS.

Application data ownership now uses the authenticated Identity user's GUID. API controller routes require authentication by default; registration and login remain anonymous, as do the health endpoint and development OpenAPI/Scalar documentation.

Existing local data created before authentication can be transferred once through the Development-only `POST /api/development/adopt-development-data` endpoint. The endpoint requires authentication and transactionally moves Workouts, Body Measurements, and custom-Exercise ownership from the original fixed development-user GUID to the currently authenticated Identity account. The original user row is left intact for safe cleanup later.




## Custom Exercise Ownership

Exercise visibility is scoped as:

```text
Built-in Exercise
→ visible to every authenticated user

Custom Exercise
→ visible only to CreatedByUserId
```

Creating a custom Exercise sets `CreatedByUserId` to the authenticated user's `CurrentUserId`.

For a custom Exercise owned by another user:

```text
GET    /api/exercises/{id} → 404
PUT    /api/exercises/{id} → 404
DELETE /api/exercises/{id} → 404
```

Returning `404` rather than exposing ownership details avoids disclosing whether another user's private custom Exercise exists.

Exercise-list name uniqueness is evaluated against the current user's visible active library:

- built-in names remain reserved
- a user's own active custom names must be unique
- different users may independently create custom Exercises with the same name

Workout logging validates Exercise visibility before adding an Exercise to a Workout, so another user's custom Exercise ID cannot be attached directly through the API.

Exercise Progress applies the same visibility rule before returning Exercise metadata/history.

Legacy pre-authentication custom Exercises may have `CreatedByUserId = null`. In Development, re-running the authenticated ownership-transfer endpoint adopts those legacy unowned custom Exercises into the current owner account.


## Development Ownership Migration

The temporary Development-only ownership-transfer endpoint used while moving from the fixed development user to Identity-based ownership has now been removed.

Existing Workout, Body Measurement, and custom Exercise ownership remains attached to the authenticated Identity account established during the migration. No production endpoint remains for reassigning those records.


## Profile and Unit Preferences

Authenticated users manage:

```text
DisplayName
PreferredWeightUnit
PreferredDistanceUnit
```

through:

```http
GET /api/profile
PUT /api/profile
```

The email address is displayed in Settings but is not editable in this profile workflow because changing an Identity email has separate account-security implications.

Supported preferences:

```text
Weight:
- Kilograms
- Pounds

Distance:
- Kilometers
- Miles
```

The database and API remain canonical:

```text
WorkoutSet.WeightKg            → kilograms
BodyMeasurement.WeightKg       → kilograms
DistanceMeters                  → metres
DurationSeconds                 → seconds
AveragePaceSecondsPerKilometer  → seconds per kilometre
```

Reusable conversion/formatting logic lives primarily in:

```text
src/fitness-tracker-web/src/utils/units.ts
```

The frontend applies preferences at the UI boundary. Examples:

```text
Stored 100 kg
→ 100 kg when Kilograms is selected
→ approximately 220.46 lb when Pounds is selected

Stored 5000 metres
→ 5 km when Kilometers is selected
→ approximately 3.11 mi when Miles is selected

Stored 300 seconds/km
→ 5:00 /km when Kilometers is selected
→ approximately 8:03 /mi when Miles is selected
```

Unit preferences now propagate through:

- Add Set and Edit Set dialogs
- Current Workout set summaries
- Exercise History Set summaries
- Exercise Personal Records
- Exercise Performance Trend summaries
- Exercise Performance Trend y-axis values
- Exercise Performance Trend point tooltips
- Exercise Performance Trend data tables
- Strength Volume summary cards, bars, accessible labels, and tables
- Cardio Summary distance cards, chart bars, longest-session values, and tables
- Cardio average pace
- Body Measurement entry/edit dialogs
- Body Measurement cards and summary metrics
- Body Composition trend weight axis, tooltips, and table

Changing a preference never rewrites existing Workout, Progress, or Body Measurement records. The same canonical source data is reformatted immediately using the authenticated user's current Settings.

## Authentication Security Hardening

Cookie-authenticated state-changing API requests are protected with ASP.NET Core antiforgery validation.

The API exposes:

```http
GET /api/auth/csrf
```

This endpoint issues the antiforgery cookie and returns the corresponding request token. The React API client automatically obtains and caches that request token before unsafe methods:

```text
POST
PUT
PATCH
DELETE
```

The token is sent through:

```http
X-CSRF-TOKEN
```

The authentication cookie and antiforgery cookie remain Secure. The authentication cookie remains HTTP-only.

After login, registration, logout, or an unauthorized response, the cached request token is discarded so the next state-changing request obtains a token for the correct authentication state.

React also listens for unauthorized API responses. If an authenticated session expires or otherwise becomes invalid while the application is open, the frontend clears its in-memory user state and the protected-route layer returns the user to the login screen.

Identity login failures continue using a generic credential error so the login endpoint does not disclose whether a supplied email exists. Account lockout remains enabled after five failed password attempts for five minutes.

Production requests use HSTS in addition to HTTPS redirection.

The temporary development-data adoption controller used during the authentication migration has been removed after ownership migration was completed.

## Password Requirements

New Identity passwords must satisfy all of the following:

```text
Minimum length: 8 characters
Uppercase letter: required
Lowercase letter: required
Digit: required
Special / non-alphanumeric character: required
```

The server-side ASP.NET Core Identity policy is authoritative. The React registration screen communicates the same requirements. Existing accounts are not invalidated by a later password-policy change; the stricter policy applies when Identity validates newly created or changed passwords.


## React Authentication Experience

The React application now has a persistent authentication context around the router.

`AuthProvider` restores the current session through:

```http
GET /api/auth/me
```

and represents four session states:

```text
loading
authenticated
anonymous
error
```

Anonymous users who request protected application routes are redirected to `/login`. The requested React Router location is retained so successful login or registration can return the user to the original destination.

Public authentication routes:

```text
/login
/register
```

Authenticated users visiting those routes are redirected back to the Dashboard.

The shared frontend API client sends:

```text
credentials: 'include'
```

for every API request so the HTTP-only Identity cookie can authenticate the request.

The main application navigation displays the authenticated user's display name and email and exposes Sign Out. Successful logout clears the server-side Identity cookie, resets React authentication state, and returns the browser to `/login`.

Authentication credentials are never stored in React state, local storage, or session storage. React stores only the user profile returned by `/api/auth/me`; the actual session credential remains in the HTTP-only cookie.


## Database

### Provider

SQLite

### Connection String

```text
Data Source=Data/FitnessTracker.db
```

### Tables

```text
Users
AspNetRoles
AspNetRoleClaims
AspNetUserClaims
AspNetUserLogins
AspNetUserRoles
AspNetUserTokens
Exercises
Workouts
WorkoutExercises
WorkoutSets
BodyMeasurements
__EFMigrationsHistory
```

### Important Relationships

```text
ApplicationUser
├── Workouts
├── BodyMeasurements
└── CustomExercises

Workout
└── WorkoutExercises
    ├── Exercise
    └── WorkoutSets
```

### Delete Behaviors

- User → Workouts: Cascade
- User → BodyMeasurements: Cascade
- User → CustomExercises: SetNull
- Workout → WorkoutExercises: Cascade
- WorkoutExercise → WorkoutSets: Cascade
- Exercise → WorkoutExercises: Restrict

### Important Indexes

- Workout `(UserId, StartedAtUtc)`
- WorkoutExercise unique `(WorkoutId, OrderIndex)`
- WorkoutSet unique `(WorkoutExerciseId, SetNumber)`
- BodyMeasurement `(UserId, RecordedAtUtc)`
- Exercise `CreatedByUserId`
- Exercise `(Name, IsArchived)`

---

## Database Migrations

Current migrations:

```text
InitialCreate
SeedBuiltInExercises
AddIdentityFoundation
```

Part 82 changes only frontend presentation/conversion behavior and required no additional database migration.

---

## Built-In Exercise Library

The application currently seeds 42 built-in Strength and Cardio Exercises.

Built-in Exercises:

- Use stable IDs
- Are inserted through EF Core migration data
- Cannot be edited
- Cannot be archived
- Can be used in Workouts

Custom Exercises can be created, edited, and archived.

---

## Exercise API

Base route:

```http
/api/exercises
```

Supported operations:

```http
GET    /api/exercises
GET    /api/exercises/{id}
POST   /api/exercises
PUT    /api/exercises/{id}
DELETE /api/exercises/{id}
```

Exercise rules include:

- Case-insensitive active-name uniqueness
- Built-in protection
- Archive protection
- Strength/Cardio TrackingType validation
- Server-owned fields cannot be controlled by the client

---

## Workout API

Base route:

```http
/api/workouts
```

Supported operations:

```http
GET    /api/workouts
GET    /api/workouts/{id}
POST   /api/workouts
PUT    /api/workouts/{workoutId}

POST   /api/workouts/{workoutId}/exercises
DELETE /api/workouts/{workoutId}/exercises/{workoutExerciseId}

POST   /api/workouts/{workoutId}/exercises/{workoutExerciseId}/sets
PUT    /api/workouts/{workoutId}/exercises/{workoutExerciseId}/sets/{setId}
DELETE /api/workouts/{workoutId}/exercises/{workoutExerciseId}/sets/{setId}

POST   /api/workouts/{workoutId}/complete
```

### Workout Business Rules

- UserId is server-controlled
- StartedAtUtc/EndedAtUtc are server-controlled
- Only active Workouts can be normally edited
- Archived Exercises cannot be newly added
- Duplicate Exercises are prevented within a Workout
- Exercise/Workout type compatibility is enforced
- OrderIndex is server-assigned
- SetNumber is server-assigned
- Remaining order/set numbers are normalized after deletion
- Set payloads must match Exercise TrackingType
- Cardio performance currently uses SetType Working
- Completion requires at least one completed Set
- Completed Workouts remain retrievable as history
- Completed Workouts reject normal mutation operations

---

## Body Measurement API

Base route:

```http
/api/body-measurements
```

Supported operations:

```http
GET    /api/body-measurements
GET    /api/body-measurements/{id}
POST   /api/body-measurements
PUT    /api/body-measurements/{id}
DELETE /api/body-measurements/{id}
```

Body Measurement records are scoped to the current server-controlled user.

The current model stores:

- RecordedAtUtc
- WeightKg
- Optional BodyFatPercentage
- Optional Notes

Weight is stored canonically in kilograms. Body-fat percentage is optional and constrained to 0–100. Notes are limited to the existing 1000-character database limit.

The API:

- Returns measurements newest-first
- Assigns IDs and UserId server-side
- Never accepts an arbitrary UserId from the client
- Supports create, read, update, and delete operations
- Returns `404 Not Found` for missing or non-owned records
- Keeps timestamps in UTC

The BodyMeasurements table and `(UserId, RecordedAtUtc)` index were already created by the initial migration, so this feature does not require a new migration.

---

## Progress API

Base route:

```http
/api/progress
```

Current operation:

```http
GET /api/progress/exercises/{exerciseId}/history
```

The Exercise History endpoint:

- Returns metadata for the requested Exercise
- Scopes historical Workout data to the current server-controlled user
- Includes completed Workouts only
- Includes only WorkoutExercise records with at least one completed Set
- Returns completed Sets ordered by SetNumber
- Keeps archived Exercises available for historical analysis
- Returns an empty `entries` collection when the Exercise exists but has no completed history
- Returns `404 Not Found` when the Exercise itself does not exist

The response includes enough canonical performance data to support future:

- Exercise History UI
- Personal-record detection
- Strength progress charts
- Cardio duration/distance trends
- Exercise-specific analytics

No new database columns are required because the endpoint reads existing finalized Workout data.


---

## API Error Handling

Typical status codes include:

```text
200 OK
201 Created
204 No Content
400 Bad Request
404 Not Found
409 Conflict
```

React parses ASP.NET Core Problem Details and validation responses so API failures can be surfaced to the user.

---

## Frontend API Layer

```text
apiClient.ts
├── API base URL
├── fetch wrapper
├── HTTP status handling
└── ProblemDetails parsing

healthApi.ts
└── Health endpoint

exercisesApi.ts
└── Exercise endpoints

workoutsApi.ts
└── Workout endpoints

progressApi.ts
└── Exercise History / progress endpoints

bodyMeasurementsApi.ts
└── Body Measurement CRUD endpoints
```

`api.ts` provides barrel exports for feature consumers.

---

## Frontend Routes

```text
/
Dashboard

/exercises
Exercise Library

/workouts
Active Workout management and Workout creation

/workouts/{workoutId}
Workout session details and logging / read-only completed detail

/history
Completed Workout history

/progress
Progress Hub for exercise analytics, body composition, and Workout History

/progress/exercises/{exerciseId}
Exercise-specific completed performance history

/progress/body
Body Measurement history and management

/settings
Authenticated profile and unit preferences
```

The shared Workout detail route is lifecycle-aware:

- Active Workout → back navigation returns to `/workouts`
- Completed Workout → back navigation returns to `/history`

---

## Current React Features

### Dashboard

Provides access to:

- Exercise Library
- Active Workouts
- Workout History
- Progress Hub

### Progress Hub

Provides one discoverable entry point for the application's analytics and historical tracking features.

Supports:

- Dedicated `/progress` route
- Direct Exercise Progress search and selection
- Strength/Cardio Exercise filtering
- Tracking-type labels for Exercise results
- Archived Exercise history access when archived Exercises are returned by the Exercise API
- Direct navigation to `/progress/exercises/{exerciseId}`
- Body Composition entry point
- Workout History entry point
- Exercise Library management link
- Clear explanation of available strength, repetition, duration, cardio, weight, and body-fat analytics
- Loading, error, retry, and no-match states for the Exercise selector
- Completed-Workout frequency analytics
- Current-week and current-month Workout counts
- Current-month training-day count
- Eight-week average Workout frequency
- Weekly and monthly frequency chart views
- Per-period Strength/Cardio/Mixed counts
- Expandable accessible frequency data table
- Strength volume-load analytics from completed positive-weight `WeightAndReps` Sets
- Current-week and current-month volume load
- Current-month volume-bearing Set count
- Eight-week average strength volume load
- Weekly and monthly volume-load chart views
- Per-period top Exercise by volume load
- Expandable accessible strength-volume data table
- Aggregate cardio analytics from completed Cardio Exercise Sets
- Current-week and current-month distance
- Current-month cardio duration and session count
- Distance-weighted average pace for distance-bearing cardio
- Longest-distance completed cardio session
- Weekly/monthly distance and duration chart modes
- Expandable accessible cardio aggregate data table
- One shared aggregate analytics period control for 8-week and 6-month views
- Synchronized period selection across Workout Frequency, Strength Volume, and Cardio Progress
- Shared analysis timestamp so aggregate bucket boundaries stay aligned across panels
- Quick-jump navigation for aggregate analytics and Exercise Progress
- Period switching without additional API requests
- Responsive feature cards, selector results, aggregate controls, and charts

### Exercise Library

Supports:

- Built-in/custom Exercises
- Search
- Filtering
- Exercise details
- Custom Exercise creation
- Custom Exercise editing
- Custom Exercise archiving
- API validation feedback
- Responsive layouts

### Workout Logging

Supports:

- Workout creation
- Active Workout summaries
- Dedicated session route
- Workout name/type/notes editing
- Exercise assignment/removal
- Exercise compatibility filtering
- Optional WorkoutExercise notes
- Tracking-specific Set creation
- Tracking-specific Set editing
- Set removal with confirmation
- Weight + Reps
- Reps Only
- Duration
- Distance + Duration
- Strength SetType selection
- Cardio Working-only behavior
- RPE
- Set notes
- Canonical unit conversion
- Workout completion
- Immediate Active → Completed transition
- Responsive layouts

### Body Measurements

Supports:

- Dedicated `/progress/body` route
- Current-user-scoped Body Measurement history
- Newest-first measurement list
- Create Body Measurement workflow
- Edit Body Measurement workflow
- Delete confirmation workflow
- Optional body-fat percentage
- Optional notes
- Local date/time input converted to UTC for the API
- Profile-driven Kilograms/Pounds display and entry conversion
- Canonical kilogram API/database persistence
- Settings link for changing the global weight preference
- Latest weight summary
- Change from earliest recorded weight
- Latest body-fat summary when available
- Empty-state guidance
- Loading/error states
- Combined Body Composition trend chart
- Body-weight series using every valid measurement
- Optional body-fat percentage series using recorded values only
- Shared timestamp-based horizontal axis
- Separate weight and body-fat y-axes
- Weight change/range summaries
- Body-fat percentage-point change/range summaries
- No interpolation of missing body-fat values
- Unit-aware weight axis, tooltip, and table rendering
- Accessible/focusable SVG chart points
- One expandable combined chart data table
- Responsive cards, dialogs, and chart layout

### Exercise Progress History

Supports:

- Dedicated `/progress/exercises/{exerciseId}` route
- Exercise metadata and tracking type display
- Completed Workout occurrences only
- Historical Sets grouped by Workout
- Tracking-specific Set summaries
- Profile-driven kg/lb and km/mi historical display
- SetType, RPE, and notes display
- Exercise-specific Workout notes
- Links back to the originating completed Workout
- Session count and total historical Set count
- Most-recent and first-logged timestamps
- Tracking-type-specific personal-record cards
- Unit-aware record display for weight, volume, distance, and pace
- Source Workout and Set references for each record
- Generalized progress trend chart for every ExerciseTrackingType
- WeightAndReps metrics: heaviest weight, most reps, highest set volume
- RepsOnly metric: most reps
- Duration metric: longest duration
- DistanceAndDuration metrics: longest distance, longest duration, fastest pace
- Per-session best-value aggregation
- Metric-aware higher-is-better / lower-is-better selection
- Earliest/latest/best/change trend summaries
- Preferred-unit trend axes, tooltips, tables, and summary values
- Accessible SVG point labels and data table
- Archived Exercise history remains viewable
- Empty-history state
- API error/loading states
- Responsive historical Set, record, and trend layouts
- Direct Exercise History links from Workout Exercise cards

### Shared Aggregate Progress Controls

The Progress Hub owns one shared aggregate period selection instead of separate weekly/monthly toggles inside each analytics panel.

Supported views:

```text
8 Weeks
6 Months
```

The selected period is passed into:

- Workout Frequency
- Strength Volume Load
- Cardio Progress

All three panels also receive the same `Date` snapshot from the Progress page. This keeps week/month boundaries aligned even if the page happens to render near a calendar boundary.

Changing the shared period:

- Rebuilds all three aggregate views together
- Does not refetch Workout Frequency data
- Does not refetch Strength Volume data
- Does not refetch Cardio Summary data
- Preserves Cardio's independent Distance/Duration metric toggle

The Progress Hub also provides quick-jump links to:

- Workout Frequency
- Strength Volume
- Cardio Progress
- Exercise Progress

This reduces repeated controls, improves scanability, and establishes one consistent dashboard-level analytics period.


### Cardio Aggregate Analytics

The Progress Hub includes aggregate cardio analytics backed by a dedicated current-user-scoped progress endpoint.

Eligible cardio Sets:

- Workout must be completed
- Set must be completed
- Exercise type must be `Cardio`
- `Duration` tracking requires positive duration
- `DistanceAndDuration` tracking requires positive distance and positive duration
- Active Workouts do not contribute until completion

Duration-only Cardio Exercises contribute to total cardio duration and session count, but not to distance or pace. Distance-and-duration Exercises contribute to distance, duration, and pace.

Average pace is calculated canonically as:

```text
distance-bearing duration seconds
÷
distance kilometres
=
seconds per kilometre
```

This avoids averaging individual pace values equally when the underlying distances differ.

React derives:

- Current-week cardio distance
- Current-month cardio distance
- Current-month cardio duration
- Current-month cardio session count
- Current-month distance-weighted average pace
- Longest-distance completed cardio session
- Eight weekly buckets
- Six monthly buckets
- Distance and duration chart modes
- Sessions, distance, duration, average pace, and longest-session data per period

The API remains canonical in metres, seconds, and seconds-per-kilometre. React presents distance as kilometres or miles and pace as `/km` or `/mi` according to the authenticated user's Profile preference. Chart proportions and aggregate calculations remain based on canonical values.

### Strength Volume Load

The Progress Hub includes aggregate strength volume-load analytics backed by a dedicated current-user-scoped progress endpoint.

Volume load is defined canonically as:

```text
WeightKg × Reps
```

and summed across eligible Sets.

Eligibility rules:

- Workout must be completed
- Set must be completed
- Exercise tracking type must be `WeightAndReps`
- Repetitions must be greater than zero
- Weight must be greater than zero
- Warmup, Working, Drop, and Failure Set types are all included
- `RepsOnly`, `Duration`, and `DistanceAndDuration` Sets do not contribute to volume load
- Active Workouts do not contribute until completion

The API returns completed-Workout volume data in canonical kilogram-based volume with per-Exercise contribution totals. React derives:

- Current-week volume load
- Current-month volume load
- Current-month eligible Set count
- Eight-week average volume load
- Eight weekly buckets
- Six monthly buckets
- Workout and Set counts per period
- Top Exercise by volume load per period
- One expandable table for the selected period view

Display follows the user's Profile weight preference:

```text
Kilograms → kg·reps
Pounds    → lb·reps
```

Bar heights and aggregation remain canonical, while labels, accessible descriptions, summary cards, and tables are converted only for presentation.

### Workout Frequency

The Progress Hub derives training-frequency analytics from the existing current-user-scoped Workout summary endpoint.

Frequency analytics:

- Include completed Workouts only
- Use `StartedAtUtc` as the training-session date
- Interpret calendar days, weeks, and months in the browser's local timezone
- Treat Monday as the start of the week
- Count multiple completed Workouts on the same day as multiple sessions but one training day
- Show current-week Workout count
- Show current-month Workout count
- Show current-month distinct training days
- Show average Workouts per week across the eight displayed weekly buckets
- Provide an eight-week frequency view
- Provide a six-month frequency view
- Break each period down by Strength, Cardio, and Mixed Workout types
- Provide one expandable data table for the currently selected frequency view
- Make no additional requests when switching between weekly and monthly views

The current week and current month are partial calendar periods and are displayed as such rather than extrapolated.


### Workout History

Supports:

- Dedicated `/history` route
- Completed Workouts only
- Workout-name search
- Workout Type filtering
- All-history view
- Month view
- Previous-month navigation
- Next-month navigation up to the current month
- Clear-filter behavior
- Result counts
- Duration-aware completed Workout cards
- Total filtered training time
- Average filtered Workout duration
- Average filtered Exercises per Workout
- Filter-aware summary metrics
- Read-only completed-session details
- History-aware back navigation
- Read-only historical-record notice
- Empty-history state
- No-filter-match state
- Responsive controls and card layout

---

## Workout History Metrics

The current History metrics are calculated from `WorkoutSummary` data already returned by the API.

For the currently filtered result set, React derives:

- Matching Workout count
- Total training time
- Average Workout duration
- Average Exercises per Workout

Workout duration is calculated from:

```text
EndedAtUtc - StartedAtUtc
```

No additional database field is stored for duration.

Invalid or incomplete timestamps are excluded from duration aggregation rather than producing misleading values.

---

## Exercise Progress Trends

The Exercise History page supports session-level trend charts for every current `ExerciseTrackingType`.

### WeightAndReps

- Heaviest Weight
- Most Reps
- Highest Set Volume (`WeightKg × Reps`)

### RepsOnly

- Most Reps

### Duration

- Longest Duration

### DistanceAndDuration

- Longest Distance
- Longest Duration
- Fastest Average Pace

Each completed Workout contributes at most one point per selected metric. The point represents the best eligible finalized Set for that metric in that session.

Most metrics treat a larger value as the record/best value. `Fastest Pace` is intentionally lower-is-better because the canonical metric is seconds per kilometre.

Historical Exercise entries arrive newest-first from the API, while chart points are intentionally sorted oldest-to-newest for left-to-right trend visualization.

The chart is rendered with native React/SVG rather than an external charting dependency.

Canonical trend point values are preserved while the presentation layer applies the authenticated user's current preferences. Unit-aware rendering includes:

- Weight: kg or lb
- Set volume: kg·reps or lb·reps
- Distance: km or mi
- Pace: /km or /mi
- Earliest/latest/best values
- Absolute change values
- Y-axis labels
- Point tooltips
- Expanded chart-data table

The trend view also includes tracking-type-specific metric controls, percentage change, pace-aware faster/slower wording, accessible/focusable SVG point labels, and source Workout links.

No progress values are persisted separately; trends are derived from finalized completed-Workout history.

---

## Personal Record Detection

Personal records are derived on the frontend from finalized Exercise History data. They are not stored as separate database rows.

Current records depend on `ExerciseTrackingType`.

### WeightAndReps

- Heaviest Weight
- Most Reps in a Set
- Highest Set Volume (`WeightKg × Reps`)

### RepsOnly

- Most Reps in a Set

### Duration

- Longest Duration

### DistanceAndDuration

- Longest Distance
- Longest Duration
- Fastest Average Pace

Fastest pace is calculated only when both distance and duration are greater than zero.

Each record retains its source:

- Workout ID
- Workout name
- completion timestamp
- Set number
- Set type
- source Set details

Record selection remains based on canonical values. Display formatting then applies Profile preferences:

```text
Heaviest Weight    → kg or lb
Highest Set Volume → kg·reps or lb·reps
Longest Distance   → km or mi
Fastest Pace       → /km or /mi
```

The canonical `metricValue` is kept separate from the formatted `displayValue`, so changing Settings cannot alter which historical Set owns the record.

When two performances have the same record value, the most recent one is retained because Exercise History arrives newest-first and record replacement occurs only for a strictly better value.

The implementation uses finalized completed-Workout data only, so active-session corrections cannot temporarily alter Progress records.

---

## Body Composition Progress Trend

The Body Measurements page includes one combined native React/SVG trend chart for body weight and optional body-fat percentage, derived from the already-loaded Body Measurement dataset.

The combined trend:

- Uses every valid Body Measurement for the weight series
- Uses only measurements with recorded body-fat percentage for the body-fat series
- Sorts points oldest-to-newest for visualization
- Preserves actual timestamp spacing on the horizontal axis
- Uses a left y-axis for weight and a right y-axis for body-fat percentage
- Keeps weight calculations in canonical kilograms
- Formats weight using the authenticated user's global Kilograms/Pounds preference
- Does not invent or interpolate missing body-fat measurements
- Shows weight and body-fat change summaries without assigning a positive or negative judgment
- Keeps SVG points keyboard-focusable
- Provides one expandable HTML data table for Date, Weight, Body Fat, and Notes
- Requires no additional API request when the weight preference changes

The two y-axes allow weight and body-fat percentage to share one timeline without pretending that weight and percentages use the same numeric scale.

---

## Design Decisions

### Separate API and Frontend

The backend is independent from the current React client.

### DTO Separation

API contracts are separate from EF Core entities.

### Service Layer

Controllers remain thin while services enforce business rules.

### Server-Controlled Ownership

React never submits arbitrary Workout ownership IDs.

### Canonical Units

Persistence uses:

- Kilograms
- Metres
- Seconds
- Seconds per kilometre for canonical pace metrics

### Global Unit Preferences

The authenticated Profile preference changes presentation and input units, not stored historical values. React converts at the UI boundary so one canonical dataset can be displayed consistently as kg/lb, km/mi, kg·reps/lb·reps, and /km or /mi pace.

### UTC Timestamps

Persistent timestamps use UTC. React converts them to browser-local time for display and History month filtering.

### Calculated Values

Values such as pace and Workout duration are derived rather than duplicated in persistence.

### Soft Exercise Archiving

Historical Workout references remain intact.

### Completed Workouts Are Read-Only

Normal logging operations are restricted to active Workouts. Completed Workouts are treated as historical records.

### Explicit Historical Correction Policy

The application does not reopen completed Workouts for ordinary editing.

If correction support is needed later, it should be implemented as a distinct auditable workflow.

### Server-Assigned Ordering

The API controls WorkoutExercise `OrderIndex` and WorkoutSet `SetNumber`.

### Backend Validation Remains Authoritative

React prevents obvious invalid choices, but API rules remain the source of truth.

### Tracking-Specific Forms

The UI displays only fields relevant to an Exercise's TrackingType.

### Round-Trip Unit Conversion

Friendly UI values are converted to canonical API values and back.

### Dedicated History Experience

Active Workout management and completed Workout review are separate frontend concerns.

### Lifecycle-Aware Shared Detail Page

The same Workout Session route renders both active and completed sessions, but navigation and controls adapt to lifecycle state.

### Client-Side History Filtering

The current dataset is small enough to load Workout summaries once and apply search/type/month filters in React.

If history grows substantially, the same UI can later be backed by server-side filtering and pagination.

### Client-Side History Metrics

Current History metrics are derived from the same lightweight filtered Workout summaries already loaded for the page.

This avoids extra API calls and redundant aggregate storage.

### Derived Personal Records

Exercise personal records are calculated from finalized Exercise History responses rather than persisted separately.

This keeps the completed Workout/Set data as the source of truth and avoids stale record rows when historical data changes through a future explicit correction workflow.

### Derived Exercise Trends

Trend points for every ExerciseTrackingType are calculated from the same finalized Exercise History response.

The chart keeps the API/database model unchanged and avoids storing redundant per-session progress aggregates. The utility layer converts completed Sets into chronological, tracking-type-aware chart points, while the React component owns metric selection and visualization.

The trend model explicitly supports metric direction so `Fastest Pace` can treat a lower seconds-per-kilometre value as better while weight, reps, volume, duration, and distance use higher values.

---

## Local Development URLs

### React

```text
http://localhost:5173
```

### API HTTPS

```text
https://localhost:7081
```

### API HTTP

```text
http://localhost:5081
```

### Health

```text
https://localhost:7081/api/health
```

### Exercise API

```text
https://localhost:7081/api/exercises
```

### Workout API

```text
https://localhost:7081/api/workouts
```

### OpenAPI JSON

```text
https://localhost:7081/openapi/v1.json
```

### Scalar

```text
https://localhost:7081/scalar
```

---

## Quick PowerShell Startup

Use two PowerShell windows during local testing.

### PowerShell 1 — Backend API

```powershell
cd C:\Dev\fitness-tracker\src\FitnessTracker.Api
dotnet run --launch-profile https
```

Backend URL:

```text
https://localhost:7081
```

Scalar:

```text
https://localhost:7081/scalar
```

### PowerShell 2 — React Frontend

```powershell
cd C:\Dev\fitness-tracker\src\fitness-tracker-web
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

Keep both processes running while testing frontend/backend integration.

---

## Getting Started

### Prerequisites

Install:

- .NET 10 SDK
- Node.js
- npm
- Git

The project is currently developed with .NET SDK 10.0.400.

### 1. Clone

```powershell
git clone https://github.com/niko2tall/fitness-tracker.git
cd fitness-tracker
```

### 2. Restore Backend Packages

```powershell
dotnet restore
```

### 3. Trust the Development Certificate

```powershell
dotnet dev-certs https --trust
```

### 4. Apply Database Migrations

```powershell
cd src/FitnessTracker.Api
dotnet ef database update
```

### 5. Run the API

```powershell
dotnet run --launch-profile https
```

### 6. Install Frontend Packages

In another terminal:

```powershell
cd src/fitness-tracker-web
npm install
```

### 7. Configure the Development API URL

`src/fitness-tracker-web/.env.development`:

```text
VITE_API_BASE_URL=https://localhost:7081
```

### 8. Run React

```powershell
npm run dev
```

Open:

```text
http://localhost:5173
```

---

## Quick Start for Testing

Start the backend in one PowerShell window:

```powershell
cd C:\Dev\fitness-tracker\src\FitnessTracker.Api
dotnet run --launch-profile https
```

Start the frontend in a second PowerShell window:

```powershell
cd C:\Dev\fitness-tracker\src\fitness-tracker-web
npm run dev
```

Then open:

```text
http://localhost:5173
```

API reference:

```text
https://localhost:7081/scalar
```

---

## Building

### Backend

```powershell
dotnet build .\FitnessTracker.slnx
```

### Frontend

```powershell
cd src/fitness-tracker-web
npm run build
```

---

## EF Core Commands

Run from:

```text
src/FitnessTracker.Api
```

Apply migrations:

```powershell
dotnet ef database update
```

Create a migration only after an intentional EF model change:

```powershell
dotnet ef migrations add MigrationName
```

View migrations:

```powershell
dotnet ef migrations list
```

---

## Roadmap

### Phase 1 — Project Foundation

- [x] Create GitHub repository
- [x] Create solution
- [x] Create ASP.NET Core API
- [x] Create React + TypeScript + Vite frontend
- [x] Configure HTTPS
- [x] Configure development ports
- [x] Configure CORS
- [x] Create health endpoint
- [x] Configure OpenAPI
- [x] Configure Scalar
- [x] Add project README

### Phase 2 — Domain and Database

- [x] Design core domain model
- [x] Add domain enums
- [x] Add EF Core
- [x] Add SQLite
- [x] Create DbContext
- [x] Configure relationships
- [x] Configure delete behaviors
- [x] Configure indexes
- [x] Configure enum storage
- [x] Create initial migration
- [x] Create local database
- [x] Verify migration history
- [x] Seed built-in Exercise library

### Phase 3 — Exercise Management API

- [x] Create Exercise DTOs
- [x] Create Exercise service
- [x] Add Exercise read endpoints
- [x] Add Exercise create endpoint
- [x] Add Exercise update endpoint
- [x] Add Exercise archive endpoint
- [x] Add Exercise validation
- [x] Protect built-in Exercises
- [x] Test Exercise API through Scalar

### Phase 4 — Exercise Frontend

- [x] Create Exercise TypeScript contracts
- [x] Connect React to Exercise API
- [x] Build Exercise Library
- [x] Add search
- [x] Add filtering
- [x] Add Exercise details
- [x] Add custom Exercise creation
- [x] Add custom Exercise editing
- [x] Add custom Exercise archiving
- [x] Surface API validation messages
- [x] Verify responsive layout
- [x] Verify Exercise CRUD end-to-end

### Phase 5 — Application Structure

- [x] Add React Router
- [x] Add shared application layout
- [x] Add Dashboard
- [x] Add Exercise route
- [x] Add Workout route
- [x] Add Workout Session route
- [x] Add Not Found route
- [x] Add responsive navigation

### Phase 6 — Workout Logging

- [x] Create Workout DTOs
- [x] Add development current-user abstraction
- [x] Create Workout service
- [x] Create Workout API
- [x] Create frontend Workout API contracts and client
- [x] Create Workout creation workflow
- [x] Add Exercises to Workouts in the API
- [x] Add Sets to Exercises in the API
- [x] Record weight and repetitions
- [x] Record duration
- [x] Record distance
- [x] Record RPE
- [x] Add Workout notes
- [x] Complete Workouts in the API
- [x] Build Workout list and session routing
- [x] Add active Workout Exercise selection UI
- [x] Add active Workout Exercise removal UI
- [x] Add tracking-specific Set entry UI
- [x] Add Set editing/removal UI
- [x] Add Workout editing/completion UI
- [x] Complete initial React Workout logging interface

### Phase 7 — Workout History

- [x] Build dedicated Workout History page
- [x] Separate active and completed Workout experiences
- [x] Add Workout-name search
- [x] Add Workout Type filtering
- [x] Add all-history/month view controls
- [x] Add previous/next month navigation
- [x] Add useful Workout summary metrics
- [x] Add Workout-duration display
- [x] Define completed Workouts as read-only historical records
- [x] Add lifecycle-aware completed-session navigation
- [x] Add completed-session read-only guidance
- [ ] Consider server-side filtering/pagination when dataset size warrants it

### Phase 8 — Progress Tracking

- [x] Add Exercise History API foundation
- [x] Add Exercise History TypeScript contracts/client
- [x] Build Exercise History UI
- [x] Add Exercise History links from Workout sessions
- [x] Add tracking-type-specific personal-record detection
- [x] Add WeightAndReps strength progress charts
- [x] Add RepsOnly/Duration/Cardio trend charts
- [x] Add Body Measurement CRUD API
- [x] Add Body Measurement TypeScript contracts/client
- [x] Build Body Measurement create/edit/delete UI
- [x] Add kilogram/pound entry and display conversion
- [x] Add combined body-composition progress chart
- [x] Add dedicated Progress Hub and Dashboard entry point
- [x] Add direct Exercise Progress search and selection
- [x] Add Workout frequency analytics
- [x] Add strength volume-load analytics
- [x] Add running/cardio aggregate analytics
- [x] Consolidate Progress Dashboard time-range controls
- [x] Complete Phase 8 Progress dashboard polish


### Future Progress Enhancements

These are intentionally deferred until after the MVP authentication/deployment path:

- Additional body-composition metrics
- Longer/custom analytics ranges
- Goal tracking
- More advanced running analytics
- Training-load/recovery modeling
- Additional aggregate Exercise/category analytics


### Phase 9 — Authentication

- [x] Add ASP.NET Core Identity persistence foundation
- [x] Extend `ApplicationUser` with `IdentityUser<Guid>`
- [x] Preserve the existing `Users` table while adding Identity schema
- [x] Add registration and login
- [x] Add logout and current authenticated-user endpoint
- [x] Configure Identity application cookie for API usage
- [x] Replace development current-user registration with claims-based current-user resolution
- [x] Associate custom Exercises with authenticated users
- [x] Scope Workout, Body Measurement, and Progress ownership to authenticated identity
- [x] Complete custom Exercise visibility/edit/archive ownership rules
- [x] Add antiforgery protection for cookie-authenticated state changes
- [x] Add stale-session handling in React
- [x] Verify generic login failures and account lockout behavior
- [x] Remove temporary development ownership-transfer API
- [x] Add production HSTS

### Profile & Preferences

- [x] Add authenticated Profile/Settings API
- [x] Add React Settings page
- [x] Add editable display name
- [x] Add preferred weight unit
- [x] Add preferred distance unit
- [x] Add reusable weight/distance conversion helpers
- [x] Make active Workout set entry unit-aware
- [x] Make active Workout set display unit-aware
- [x] Propagate preferences across Exercise History, Personal Records, and Exercise Performance Trends
- [x] Propagate preferences across Strength Volume and cardio analytics
- [x] Propagate preferences across Body Measurements

### Phase 10 — Mobile / PWA

- [ ] Add web app manifest
- [ ] Add installable PWA behavior
- [ ] Review touch interactions
- [ ] Improve offline/error handling
- [ ] Optimize active Workout logging for mobile use

### Phase 11 — Deployment

- [ ] Select production hosting
- [ ] Select production database strategy
- [ ] Configure production environment
- [ ] Configure SPA route fallback
- [ ] Deploy API
- [ ] Deploy frontend
- [ ] Add production configuration
- [ ] Add live project URL

---

## Development Milestones

The milestone history is intentionally preserved because it documents how the project evolved from initial setup into a complete full-stack feature set.

```text
Set up ASP.NET Core API and React frontend
Add core fitness tracker domain models
Add comprehensive project README
Add EF Core database context and model configuration
Configure SQLite database integration
Add initial database migration
Update database development progress
Seed built-in exercise library
Add exercise API DTOs
Add exercise service layer
Add exercise read API endpoints
Add exercise write API endpoints
Document completed exercise API
Add React exercise library
Add exercise search and filtering
Add exercise detail view
Add custom exercise creation UI
Complete exercise management frontend
Add application routing and navigation
Add workout API DTOs
Add workout service foundation
Add initial workout API endpoints
Add workout exercise assignment
Add workout set logging
Add workout completion workflow
Add active workout correction operations
Add frontend workout API client
Add workout list and creation UI
Add active workout exercise management
Add tracking-specific workout set entry
Add workout set correction controls
Add workout editing and completion UI
Add dedicated workout history
Add workout history filtering and date navigation
Add workout history metrics and duration
Finalize historical workout read-only experience
Add exercise progress history API foundation
Add exercise history React experience
Add exercise personal record detection
Add weight and reps progress trend charts
Generalize exercise progress trends across tracking types
Add body measurement API and frontend contracts
Add body measurement React management UI
Add body weight progress trend chart
Combine body weight and body fat progress visualization
Add progress hub and dashboard navigation
Add direct exercise progress selection
Add workout frequency progress analytics
Add strength volume load progress analytics
Add cardio aggregate progress analytics
Consolidate progress analytics controls
Add ASP.NET Core Identity foundation
Add authentication API and cookie sessions
Add claims-based authenticated ownership and custom Exercise scoping
Harden cookie authentication with antiforgery and stale-session handling
Add Profile and Settings preferences
Make active Workout logging unit-aware
Propagate unit preferences through Exercise History and Personal Records
Make Exercise Performance Trends unit-aware
Make Strength Volume and Cardio Progress unit-aware
Make Body Measurements use global Profile weight preference
Complete global unit preference propagation
```


---

## Portfolio Status

The project currently demonstrates:

- Full-stack architecture
- C# and ASP.NET Core API development
- REST API design
- Entity Framework Core
- ASP.NET Core Identity with GUID keys
- Cookie authentication and antiforgery protection
- Claims-based resource ownership
- Relational database modeling
- SQLite persistence
- Database migrations and seed data
- DTO-based API contracts
- Service-layer architecture
- Server-controlled resource ownership
- Validation and business-rule enforcement
- Nested-resource design
- TypeScript API modeling
- React component development
- React Router
- Responsive UI design
- Frontend/backend integration
- ProblemDetails error handling
- Tracking-specific form design
- Canonical-unit conversion
- Global authenticated unit preferences
- Unit-aware analytics and historical views
- Lifecycle-aware UI behavior
- Active-resource mutation and synchronization
- Destructive-action confirmation workflows
- Client-side search and filtering
- Date-based history navigation
- Derived duration, pace, volume, PR, and trend calculations
- Filter-aware aggregate metrics
- Explicit immutable-history design
- Current-user-scoped Body Measurement CRUD API
- Canonical kilogram/metre persistence with kg/lb and km/mi presentation
- Git-based incremental development

Exercise Management, the initial Workout Logging workflow, Workout History, and the current Progress Tracking scope are complete end-to-end. Users can manage Exercises, create and complete Workouts, review immutable completed sessions, inspect Exercise-specific history and records, analyze performance trends, review strength/cardio aggregates, and track body composition.

Authentication is complete for the current project scope. ASP.NET Core Identity provides registration, login, logout, session restoration, claims-based ownership, custom Exercise scoping, antiforgery protection, stale-session handling, lockout behavior, and production HSTS configuration.

Profile/Settings now provides a single authenticated source of truth for preferred weight and distance units. Active Workout logging converts friendly input to canonical kilograms/metres before API submission, while historical Exercise Progress, Personal Records, Performance Trends, Strength Volume, Cardio Progress, pace, and Body Measurements all render using the current Profile preferences. The underlying database remains canonical, so switching between kg/lb or km/mi never rewrites historical data.

Part 82 required no schema migration. Both the React frontend build and the full .NET solution build were verified successfully after global unit propagation.

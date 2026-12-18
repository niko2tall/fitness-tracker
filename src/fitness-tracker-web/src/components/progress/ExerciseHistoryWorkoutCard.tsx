import { createElement } from 'react';
import { Link } from 'react-router-dom';

import { useAuth } from '../../contexts/AuthContext';

import type {
    DistanceUnit,
    WeightUnit,
} from '../../types/auth';

import type { ExerciseTrackingType } from '../../types/exercise';

import type {
    ExerciseHistorySet,
    ExerciseHistoryWorkout,
} from '../../types/progress';

import { formatDateTime } from '../../utils/dateTime';

import {
    formatDistance,
    formatWeight,
} from '../../utils/units';

interface ExerciseHistoryWorkoutCardProps {
    entry: ExerciseHistoryWorkout;
    trackingType: ExerciseTrackingType;
}

function ExerciseHistoryWorkoutCard({
    entry,
    trackingType,
}: ExerciseHistoryWorkoutCardProps) {
    const { user } = useAuth();

    const weightUnit: WeightUnit =
        user?.preferredWeightUnit ?? 'Kilograms';

    const distanceUnit: DistanceUnit =
        user?.preferredDistanceUnit ?? 'Kilometers';

    const setElements = entry.sets.map((set) =>
        createElement(
            'div',
            {
                key: set.id,
                className: 'exercise-history-set',
            },
            createElement(
                'div',
                {
                    className: 'exercise-history-set__number',
                },
                createElement(
                    'strong',
                    null,
                    `Set ${set.setNumber}`
                ),
                createElement(
                    'span',
                    {
                        className: 'workout-set-type-badge',
                    },
                    set.setType
                )
            ),
            createElement(
                'div',
                {
                    className: 'exercise-history-set__performance',
                },
                formatSetSummary(
                    trackingType,
                    set,
                    weightUnit,
                    distanceUnit
                )
            ),
            createElement(
                'div',
                {
                    className: 'exercise-history-set__meta',
                },
                set.rpe !== null
                    ? createElement(
                        'span',
                        null,
                        `RPE ${set.rpe}`
                    )
                    : null
            ),
            set.notes
                ? createElement(
                    'p',
                    {
                        className: 'exercise-history-set__notes',
                    },
                    set.notes
                )
                : null
        )
    );

    return createElement(
        'article',
        {
            className: 'exercise-history-workout',
        },

        createElement(
            'header',
            {
                className: 'exercise-history-workout__header',
            },

            createElement(
                'div',
                null,

                createElement(
                    'div',
                    {
                        className:
                            'exercise-history-workout__badges',
                    },

                    createElement(
                        'span',
                        {
                            className:
                                'workout-status workout-status--completed',
                        },
                        'Completed'
                    ),

                    createElement(
                        'span',
                        {
                            className: 'workout-type-badge',
                        },
                        entry.workoutType
                    )
                ),

                createElement(
                    'h3',
                    null,
                    entry.workoutName
                ),

                createElement(
                    'p',
                    {
                        className:
                            'exercise-history-workout__date',
                    },
                    formatDateTime(
                        entry.endedAtUtc ??
                        entry.startedAtUtc
                    )
                )
            ),

            createElement(
                Link,
                {
                    to: `/workouts/${entry.workoutId}`,
                    className:
                        'exercise-history-workout__link',
                },
                'View Workout'
            )
        ),

        entry.exerciseNotes
            ? createElement(
                'div',
                {
                    className:
                        'exercise-history-workout__notes',
                },

                createElement(
                    'span',
                    null,
                    'Exercise Notes'
                ),

                createElement(
                    'p',
                    null,
                    entry.exerciseNotes
                )
            )
            : null,

        createElement(
            'div',
            {
                className:
                    'exercise-history-workout__sets-header',
            },

            createElement(
                'h4',
                null,
                'Recorded Sets'
            ),

            createElement(
                'span',
                null,
                entry.sets.length === 1
                    ? '1 set'
                    : `${entry.sets.length} sets`
            )
        ),

        createElement(
            'div',
            {
                className:
                    'exercise-history-set-list',
            },
            ...setElements
        )
    );
}

function formatSetSummary(
    trackingType: ExerciseTrackingType,
    set: ExerciseHistorySet,
    weightUnit: WeightUnit,
    distanceUnit: DistanceUnit
): string {
    switch (trackingType) {
        case 'WeightAndReps': {
            const weightText =
                set.weightKg !== null
                    ? formatWeight(
                        set.weightKg,
                        weightUnit,
                        2
                    )
                    : '—';

            const repsText =
                set.reps !== null
                    ? String(set.reps)
                    : '—';

            return `${weightText} × ${repsText}`;
        }

        case 'RepsOnly':
            return set.reps !== null
                ? `${set.reps} reps`
                : '—';

        case 'Duration':
            return formatDuration(
                set.durationSeconds
            );

        case 'DistanceAndDuration': {
            const distanceText =
                set.distanceMeters !== null
                    ? formatDistance(
                        set.distanceMeters,
                        distanceUnit,
                        2
                    )
                    : '—';

            const durationText =
                formatDuration(
                    set.durationSeconds
                );

            return `${distanceText} · ${durationText}`;
        }

        default:
            return 'Recorded performance';
    }
}

function formatDuration(
    durationSeconds: number | null
): string {
    if (durationSeconds === null) {
        return '—';
    }

    const hours =
        Math.floor(
            durationSeconds / 3600
        );

    const minutes =
        Math.floor(
            (durationSeconds % 3600) / 60
        );

    const seconds =
        durationSeconds % 60;

    if (hours > 0) {
        const parts = [`${hours}h`];

        if (minutes > 0) {
            parts.push(`${minutes}m`);
        }

        if (seconds > 0) {
            parts.push(`${seconds}s`);
        }

        return parts.join(' ');
    }

    if (minutes > 0) {
        const parts = [`${minutes}m`];

        if (seconds > 0) {
            parts.push(`${seconds}s`);
        }

        return parts.join(' ');
    }

    return `${seconds}s`;
}

export default ExerciseHistoryWorkoutCard;
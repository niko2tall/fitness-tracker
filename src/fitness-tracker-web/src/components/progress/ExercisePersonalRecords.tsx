import {
    createElement,
    useMemo,
} from 'react';

import { Link } from 'react-router-dom';

import { useAuth } from '../../contexts/AuthContext';

import type {
    DistanceUnit,
    WeightUnit,
} from '../../types/auth';

import type {
    ExerciseHistoryResponse,
} from '../../types/progress';

import {
    calculateExercisePersonalRecords,
} from '../../utils/personalRecords';

import {
    formatDateTime,
} from '../../utils/dateTime';

interface ExercisePersonalRecordsProps {
    history: ExerciseHistoryResponse;
}

function ExercisePersonalRecords({
    history,
}: ExercisePersonalRecordsProps) {
    const { user } =
        useAuth();

    const weightUnit: WeightUnit =
        user?.preferredWeightUnit ??
        'Kilograms';

    const distanceUnit: DistanceUnit =
        user?.preferredDistanceUnit ??
        'Kilometers';

    const records =
        useMemo(
            () =>
                calculateExercisePersonalRecords(
                    history,
                    weightUnit,
                    distanceUnit
                ),
            [
                history,
                weightUnit,
                distanceUnit,
            ]
        );

    if (records.length === 0) {
        return null;
    }

    const recordCards =
        records.map(
            (record) =>
                createElement(
                    'article',
                    {
                        key:
                            record.kind,
                        className:
                            'exercise-pr-card',
                    },

                    createElement(
                        'p',
                        {
                            className:
                                'exercise-pr-card__label',
                        },
                        record.label
                    ),

                    createElement(
                        'strong',
                        {
                            className:
                                'exercise-pr-card__value',
                        },
                        record.displayValue
                    ),

                    record.detail
                        ? createElement(
                            'p',
                            {
                                className:
                                    'exercise-pr-card__detail',
                            },
                            record.detail
                        )
                        : null,

                    createElement(
                        'dl',
                        {
                            className:
                                'exercise-pr-card__source',
                        },

                        createElement(
                            'div',
                            null,

                            createElement(
                                'dt',
                                null,
                                'Workout'
                            ),

                            createElement(
                                'dd',
                                null,
                                record.workoutName
                            )
                        ),

                        createElement(
                            'div',
                            null,

                            createElement(
                                'dt',
                                null,
                                'Achieved'
                            ),

                            createElement(
                                'dd',
                                null,
                                formatDateTime(
                                    record.achievedAtUtc
                                )
                            )
                        ),

                        createElement(
                            'div',
                            null,

                            createElement(
                                'dt',
                                null,
                                'Set'
                            ),

                            createElement(
                                'dd',
                                null,
                                `Set ${record.setNumber} · ${record.setType}`
                            )
                        )
                    ),

                    createElement(
                        Link,
                        {
                            to:
                                `/workouts/${record.workoutId}`,

                            className:
                                'exercise-pr-card__link',
                        },
                        'View Source Workout'
                    )
                )
        );

    return createElement(
        'section',
        {
            className:
                'exercise-pr-section',

            'aria-labelledby':
                'exercise-pr-title',
        },

        createElement(
            'header',
            {
                className:
                    'workout-section__header',
            },

            createElement(
                'div',
                null,

                createElement(
                    'p',
                    {
                        className:
                            'workout-section__eyebrow',
                    },
                    'Personal Records'
                ),

                createElement(
                    'h2',
                    {
                        id:
                            'exercise-pr-title',
                    },
                    'Current Records'
                )
            ),

            createElement(
                'span',
                {
                    className:
                        'workout-section__count',
                },
                String(
                    records.length
                )
            )
        ),

        createElement(
            'p',
            {
                className:
                    'exercise-pr-section__description',
            },
            'Records are calculated from finalized Sets in completed Workouts.'
        ),

        createElement(
            'div',
            {
                className:
                    'exercise-pr-grid',
            },
            ...recordCards
        )
    );
}

export default ExercisePersonalRecords;
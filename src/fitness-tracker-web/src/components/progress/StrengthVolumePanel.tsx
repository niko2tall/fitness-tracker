import {
    createElement,
    useEffect,
    useMemo,
    useState,
} from 'react';

import { useAuth } from '../../contexts/AuthContext';

import {
    getStrengthVolume,
} from '../../services/api';

import type {
    WeightUnit,
} from '../../types/auth';

import type {
    ProgressAggregateView,
} from '../../types/progressDashboard';

import type {
    StrengthVolumeBucket,
    StrengthVolumeResponse,
} from '../../types/strengthVolume';

import {
    buildStrengthVolumeAnalytics,
    formatVolumeLoad,
} from '../../utils/strengthVolume';

import {
    strengthVolumeFromKilograms,
} from '../../utils/units';

import '../../styles/strengthVolume.css';

interface StrengthVolumePanelProps {
    view: ProgressAggregateView;
    now: Date;
}

interface VolumeBarProps {
    bucket: StrengthVolumeBucket;
    maximumVolume: number;
    weightUnit: WeightUnit;
}

const h = createElement;

function StrengthVolumePanel({
    view,
    now,
}: StrengthVolumePanelProps) {
    const { user } =
        useAuth();

    const weightUnit: WeightUnit =
        user?.preferredWeightUnit ??
        'Kilograms';

    const [
        response,
        setResponse,
    ] =
        useState<
            StrengthVolumeResponse | null
        >(null);

    const [
        isLoading,
        setIsLoading,
    ] =
        useState(true);

    const [
        error,
        setError,
    ] =
        useState<string | null>(
            null
        );

    const [
        reloadVersion,
        setReloadVersion,
    ] =
        useState(0);

    useEffect(() => {
        const controller =
            new AbortController();

        async function loadVolume() {
            try {
                setIsLoading(true);
                setError(null);

                const result =
                    await getStrengthVolume(
                        controller.signal
                    );

                setResponse(
                    result
                );
            } catch (error) {
                if (
                    error instanceof
                    DOMException &&
                    error.name ===
                    'AbortError'
                ) {
                    return;
                }

                setError(
                    getErrorMessage(
                        error,
                        'Unable to load strength volume.'
                    )
                );
            } finally {
                if (
                    !controller.signal
                        .aborted
                ) {
                    setIsLoading(
                        false
                    );
                }
            }
        }

        void loadVolume();

        return () => {
            controller.abort();
        };
    }, [reloadVersion]);

    const analytics =
        useMemo(
            () =>
                buildStrengthVolumeAnalytics(
                    response?.workouts ??
                    [],
                    now
                ),
            [
                response,
                now,
            ]
        );

    const selectedBuckets =
        view === 'Weeks'
            ? analytics.weeklyBuckets
            : analytics.monthlyBuckets;

    const selectedVolume =
        selectedBuckets.reduce(
            (
                total,
                bucket
            ) =>
                total +
                bucket.volumeLoadKg,
            0
        );

    const maximumVolume =
        Math.max(
            1,
            ...selectedBuckets.map(
                (bucket) =>
                    bucket.volumeLoadKg
            )
        );

    function handleRetry() {
        setReloadVersion(
            (value) =>
                value + 1
        );
    }

    const workoutCountBadge =
        !isLoading &&
            !error &&
            response
            ? h(
                'span',
                {
                    className:
                        'strength-volume__workout-count',
                },
                `${response.workouts.length} volume ${response.workouts.length ===
                    1
                    ? 'Workout'
                    : 'Workouts'
                }`
            )
            : null;

    const header =
        h(
            'header',
            {
                className:
                    'strength-volume__header',
            },

            h(
                'div',
                null,

                h(
                    'p',
                    {
                        className:
                            'progress-hub-card__eyebrow',
                    },
                    'Strength Workload'
                ),

                h(
                    'h2',
                    {
                        id:
                            'strength-volume-title',
                    },
                    'Strength Volume Load'
                ),

                h(
                    'p',
                    null,
                    'Track completed external load across weighted strength Sets using weight × repetitions.'
                )
            ),

            workoutCountBadge
        );

    const loadingState =
        isLoading
            ? h(
                'div',
                {
                    className:
                        'strength-volume__state',

                    'aria-live':
                        'polite',
                },

                h(
                    'strong',
                    null,
                    'Loading strength volume...'
                ),

                h(
                    'span',
                    null,
                    'Calculating finalized weighted Set history.'
                )
            )
            : null;

    const errorState =
        !isLoading &&
            error
            ? h(
                'div',
                {
                    className:
                        'strength-volume__state strength-volume__state--error',

                    role:
                        'alert',
                },

                h(
                    'strong',
                    null,
                    "Strength volume couldn't be loaded"
                ),

                h(
                    'span',
                    null,
                    error
                ),

                h(
                    'button',
                    {
                        type:
                            'button',

                        className:
                            'progress-hub-secondary-action',

                        onClick:
                            handleRetry,
                    },
                    'Try Again'
                )
            )
            : null;

    const emptyState =
        !isLoading &&
            !error &&
            response &&
            response.workouts.length ===
            0
            ? h(
                'div',
                {
                    className:
                        'strength-volume__empty',
                },

                h(
                    'strong',
                    null,
                    'No weighted strength volume yet'
                ),

                h(
                    'p',
                    null,
                    'Complete a Workout containing positive-weight Weight + Reps Sets to begin building volume-load history.'
                )
            )
            : null;

    const content =
        !isLoading &&
            !error &&
            response &&
            response.workouts.length >
            0
            ? createVolumeContent(
                view,
                analytics,
                selectedBuckets,
                selectedVolume,
                maximumVolume,
                weightUnit
            )
            : null;

    return h(
        'section',
        {
            id:
                'strength-volume',

            className:
                'strength-volume',

            'aria-labelledby':
                'strength-volume-title',
        },

        header,

        loadingState,

        errorState,

        emptyState,

        content
    );
}

function createVolumeContent(
    view: ProgressAggregateView,
    analytics: ReturnType<
        typeof buildStrengthVolumeAnalytics
    >,
    selectedBuckets:
        StrengthVolumeBucket[],
    selectedVolume: number,
    maximumVolume: number,
    weightUnit: WeightUnit
) {
    const summary =
        h(
            'div',
            {
                className:
                    'strength-volume-summary',
            },

            createSummaryCard(
                'This Week',
                formatVolumeLoad(
                    analytics
                        .currentWeekVolumeLoadKg,
                    weightUnit
                ),
                'Completed volume load'
            ),

            createSummaryCard(
                'This Month',
                formatVolumeLoad(
                    analytics
                        .currentMonthVolumeLoadKg,
                    weightUnit
                ),
                'Completed volume load'
            ),

            createSummaryCard(
                'Volume Sets',
                String(
                    analytics
                        .currentMonthVolumeSetCount
                ),
                'Eligible Sets this month'
            ),

            createSummaryCard(
                '8-Week Average',
                formatVolumeLoad(
                    analytics
                        .averageWeeklyVolumeLoadKg,
                    weightUnit
                ),
                'Volume load per week'
            )
        );

    const chartBars =
        selectedBuckets.map(
            (bucket) =>
                h(
                    VolumeBar,
                    {
                        key:
                            bucket.key,

                        bucket,

                        maximumVolume,

                        weightUnit,
                    }
                )
        );

    const chartContent =
        selectedVolume > 0
            ? h(
                'div',
                {
                    className:
                        'strength-volume-chart-scroll',
                },

                h(
                    'div',
                    {
                        className:
                            'strength-volume-chart',

                        style: {
                            gridTemplateColumns:
                                `repeat(${selectedBuckets.length}, minmax(64px, 1fr))`,
                        },

                        role:
                            'img',

                        'aria-label':
                            view ===
                                'Weeks'
                                ? 'Strength volume load across the last eight weeks'
                                : 'Strength volume load across the last six months',
                    },

                    ...chartBars
                )
            )
            : h(
                'div',
                {
                    className:
                        'strength-volume-chart__empty',
                },

                h(
                    'strong',
                    null,
                    'No strength volume in this period'
                ),

                h(
                    'span',
                    null,
                    'Older volume history outside this range remains unchanged.'
                )
            );

    const chart =
        h(
            'div',
            {
                className:
                    'strength-volume-chart-shell',
            },

            h(
                'div',
                {
                    className:
                        'strength-volume-chart__header',
                },

                h(
                    'div',
                    null,

                    h(
                        'strong',
                        null,
                        view ===
                            'Weeks'
                            ? 'Weekly Volume Load'
                            : 'Monthly Volume Load'
                    ),

                    h(
                        'span',
                        null,
                        view ===
                            'Weeks'
                            ? 'Last 8 weeks'
                            : 'Last 6 months'
                    )
                ),

                h(
                    'span',
                    null,
                    'Shared Progress period'
                )
            ),

            chartContent,

            h(
                'p',
                {
                    className:
                        'strength-volume-chart__hint',
                },
                view === 'Weeks'
                    ? 'Weeks start Monday. The current week is a partial period.'
                    : 'The current month is a partial period.'
            )
        );

    const tableRows =
        selectedBuckets.map(
            (bucket) =>
                createVolumeTableRow(
                    bucket,
                    weightUnit
                )
        );

    const dataTable =
        h(
            'details',
            {
                className:
                    'strength-volume-data',
            },

            h(
                'summary',
                null,
                'View volume data'
            ),

            h(
                'div',
                {
                    className:
                        'strength-volume-table-scroll',
                },

                h(
                    'table',
                    {
                        className:
                            'strength-volume-table',
                    },

                    h(
                        'thead',
                        null,

                        h(
                            'tr',
                            null,

                            createTableHeader(
                                'Period'
                            ),

                            createTableHeader(
                                'Volume Load'
                            ),

                            createTableHeader(
                                'Workouts'
                            ),

                            createTableHeader(
                                'Volume Sets'
                            ),

                            createTableHeader(
                                'Top Exercise'
                            )
                        )
                    ),

                    h(
                        'tbody',
                        null,
                        ...tableRows
                    )
                )
            )
        );

    return h(
        'div',
        null,

        summary,

        chart,

        dataTable
    );
}

function createSummaryCard(
    label: string,
    value: string,
    detail: string
) {
    return h(
        'article',
        {
            className:
                'strength-volume-summary-card',
        },

        h(
            'span',
            null,
            label
        ),

        h(
            'strong',
            null,
            value
        ),

        h(
            'small',
            null,
            detail
        )
    );
}

function createTableHeader(
    label: string
) {
    return h(
        'th',
        {
            scope:
                'col',
        },
        label
    );
}

function createVolumeTableRow(
    bucket:
        StrengthVolumeBucket,
    weightUnit:
        WeightUnit
) {
    const topExercise =
        bucket.topExerciseName
            ? (
                `${bucket.topExerciseName} — ` +
                formatVolumeLoad(
                    bucket
                        .topExerciseVolumeLoadKg,
                    weightUnit
                )
            )
            : '—';

    return h(
        'tr',
        {
            key:
                `table-${bucket.key}`,
        },

        h(
            'td',
            null,
            bucket.label
        ),

        h(
            'td',
            null,
            formatVolumeLoad(
                bucket.volumeLoadKg,
                weightUnit
            )
        ),

        h(
            'td',
            null,
            bucket.workoutCount
        ),

        h(
            'td',
            null,
            bucket.volumeSetCount
        ),

        h(
            'td',
            null,
            topExercise
        )
    );
}

function VolumeBar({
    bucket,
    maximumVolume,
    weightUnit,
}: VolumeBarProps) {
    const heightPercentage =
        (
            bucket.volumeLoadKg /
            maximumVolume
        ) * 100;

    const label =
        `${bucket.label}: ` +
        `${formatVolumeLoad(
            bucket.volumeLoadKg,
            weightUnit
        )} across ` +
        `${bucket.workoutCount} ` +
        `${bucket.workoutCount ===
            1
            ? 'Workout'
            : 'Workouts'
        } and ` +
        `${bucket.volumeSetCount} ` +
        `${bucket.volumeSetCount ===
            1
            ? 'Set'
            : 'Sets'
        }.`;

    const bar =
        bucket.volumeLoadKg > 0
            ? h(
                'div',
                {
                    className:
                        'strength-volume-bar',

                    style: {
                        height:
                            `${heightPercentage}%`,

                        minHeight:
                            '8px',
                    },

                    'aria-hidden':
                        true,
                }
            )
            : h(
                'div',
                {
                    className:
                        'strength-volume-bar__zero',

                    'aria-hidden':
                        true,
                }
            );

    return h(
        'div',
        {
            className:
                'strength-volume-bar-column',

            'aria-label':
                label,
        },

        h(
            'div',
            {
                className:
                    'strength-volume-bar-area',
            },

            h(
                'span',
                {
                    className:
                        'strength-volume-bar__count',
                },
                formatCompactVolume(
                    bucket.volumeLoadKg,
                    weightUnit
                )
            ),

            bar
        ),

        h(
            'span',
            {
                className:
                    'strength-volume-bar__label',
            },
            bucket.shortLabel
        )
    );
}

function formatCompactVolume(
    value: number,
    weightUnit: WeightUnit
): string {
    const converted =
        strengthVolumeFromKilograms(
            value,
            weightUnit
        );

    if (
        converted >=
        1000000
    ) {
        return (
            `${formatCompactNumber(
                converted /
                1000000
            )}M`
        );
    }

    if (
        converted >=
        1000
    ) {
        return (
            `${formatCompactNumber(
                converted /
                1000
            )}k`
        );
    }

    return new Intl.NumberFormat(
        undefined,
        {
            maximumFractionDigits:
                0,
        }
    ).format(
        converted
    );
}

function formatCompactNumber(
    value: number
): string {
    return new Intl.NumberFormat(
        undefined,
        {
            maximumFractionDigits:
                1,
        }
    ).format(value);
}

function getErrorMessage(
    error: unknown,
    fallback: string
): string {
    return (
        error instanceof Error &&
            error.message
                .trim()
                .length > 0
            ? error.message
            : fallback
    );
}

export default StrengthVolumePanel;
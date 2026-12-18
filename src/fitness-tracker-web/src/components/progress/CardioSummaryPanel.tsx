import {
    createElement,
    useEffect,
    useMemo,
    useState,
} from 'react';

import { useAuth } from '../../contexts/AuthContext';

import {
    getCardioSummary,
} from '../../services/api';

import type {
    DistanceUnit,
} from '../../types/auth';

import type {
    CardioSummaryBucket,
    CardioSummaryMetric,
    CardioSummaryResponse,
} from '../../types/cardioSummary';

import type {
    ProgressAggregateView,
} from '../../types/progressDashboard';

import {
    buildCardioSummaryAnalytics,
    formatCardioDuration,
} from '../../utils/cardioSummary';

import {
    formatDistance,
    formatPace,
} from '../../utils/units';

import '../../styles/cardioSummary.css';

interface CardioSummaryPanelProps {
    view: ProgressAggregateView;
    now: Date;
}

interface CardioBarProps {
    bucket: CardioSummaryBucket;
    metric: CardioSummaryMetric;
    maximumValue: number;
    distanceUnit: DistanceUnit;
}

const h = createElement;

function CardioSummaryPanel({
    view,
    now,
}: CardioSummaryPanelProps) {
    const { user } =
        useAuth();

    const distanceUnit: DistanceUnit =
        user?.preferredDistanceUnit ??
        'Kilometers';

    const [
        response,
        setResponse,
    ] =
        useState<
            CardioSummaryResponse | null
        >(null);

    const [
        metric,
        setMetric,
    ] =
        useState<CardioSummaryMetric>(
            'Distance'
        );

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

        async function loadCardio() {
            try {
                setIsLoading(true);
                setError(null);

                const result =
                    await getCardioSummary(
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
                        'Unable to load cardio progress.'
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

        void loadCardio();

        return () => {
            controller.abort();
        };
    }, [reloadVersion]);

    const analytics =
        useMemo(
            () =>
                buildCardioSummaryAnalytics(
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

    const selectedMaximum =
        Math.max(
            1,
            ...selectedBuckets.map(
                (bucket) =>
                    getMetricValue(
                        bucket,
                        metric
                    )
            )
        );

    const selectedTotal =
        selectedBuckets.reduce(
            (
                total,
                bucket
            ) =>
                total +
                getMetricValue(
                    bucket,
                    metric
                ),
            0
        );

    function handleRetry() {
        setReloadVersion(
            (value) =>
                value + 1
        );
    }

    const sessionCount =
        !isLoading &&
            !error &&
            response
            ? h(
                'span',
                {
                    className:
                        'cardio-summary__session-count',
                },
                `${response.workouts.length} cardio ${response.workouts.length ===
                    1
                    ? 'session'
                    : 'sessions'
                }`
            )
            : null;

    const header =
        h(
            'header',
            {
                className:
                    'cardio-summary__header',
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
                    'Cardio Training'
                ),

                h(
                    'h2',
                    {
                        id:
                            'cardio-summary-title',
                    },
                    'Cardio Progress'
                ),

                h(
                    'p',
                    null,
                    'Review completed cardio distance, duration, session frequency, average pace, and longest-distance sessions.'
                )
            ),

            sessionCount
        );

    const loadingState =
        isLoading
            ? h(
                'div',
                {
                    className:
                        'cardio-summary__state',

                    'aria-live':
                        'polite',
                },

                h(
                    'strong',
                    null,
                    'Loading cardio progress...'
                ),

                h(
                    'span',
                    null,
                    'Reviewing completed cardio training history.'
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
                        'cardio-summary__state cardio-summary__state--error',

                    role:
                        'alert',
                },

                h(
                    'strong',
                    null,
                    "Cardio progress couldn't be loaded"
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
                        'cardio-summary__empty',
                },

                h(
                    'strong',
                    null,
                    'No completed cardio training yet'
                ),

                h(
                    'p',
                    null,
                    'Complete a Workout with a Cardio Exercise to begin building cardio progress analytics.'
                )
            )
            : null;

    const content =
        !isLoading &&
            !error &&
            response &&
            response.workouts.length >
            0
            ? createCardioContent(
                view,
                metric,
                setMetric,
                analytics,
                selectedBuckets,
                selectedMaximum,
                selectedTotal,
                distanceUnit
            )
            : null;

    return h(
        'section',
        {
            id:
                'cardio-progress',

            className:
                'cardio-summary',

            'aria-labelledby':
                'cardio-summary-title',
        },

        header,

        loadingState,

        errorState,

        emptyState,

        content
    );
}

function createCardioContent(
    view: ProgressAggregateView,
    metric: CardioSummaryMetric,
    setMetric: (
        value:
            CardioSummaryMetric
    ) => void,
    analytics: ReturnType<
        typeof buildCardioSummaryAnalytics
    >,
    selectedBuckets:
        CardioSummaryBucket[],
    selectedMaximum: number,
    selectedTotal: number,
    distanceUnit: DistanceUnit
) {
    const cards =
        h(
            'div',
            {
                className:
                    'cardio-summary-cards',
            },

            createSummaryCard(
                'This Week Distance',
                formatDistance(
                    analytics
                        .currentWeekDistanceMeters,
                    distanceUnit,
                    2
                ),
                'Completed cardio'
            ),

            createSummaryCard(
                'This Month Distance',
                formatDistance(
                    analytics
                        .currentMonthDistanceMeters,
                    distanceUnit,
                    2
                ),
                'Completed cardio'
            ),

            createSummaryCard(
                'This Month Duration',
                formatCardioDuration(
                    analytics
                        .currentMonthDurationSeconds
                ),
                'Total cardio time'
            ),

            createSummaryCard(
                'Cardio Sessions',
                String(
                    analytics
                        .currentMonthSessionCount
                ),
                'This month'
            ),

            createSummaryCard(
                'Average Pace',
                formatAveragePace(
                    analytics
                        .currentMonthAveragePaceSecondsPerKilometer,
                    distanceUnit
                ),
                'Distance-bearing cardio this month'
            ),

            createSummaryCard(
                'Longest Session',
                analytics
                    .longestDistanceSession
                    ? formatDistance(
                        analytics
                            .longestDistanceSession
                            .distanceMeters,
                        distanceUnit,
                        2
                    )
                    : '—',
                analytics
                    .longestDistanceSession
                    ?.workoutName ??
                'No distance history'
            )
        );

    const metricControls =
        h(
            'div',
            {
                className:
                    'cardio-summary-toggle',

                role:
                    'group',

                'aria-label':
                    'Cardio metric',
            },

            h(
                'button',
                {
                    type:
                        'button',

                    className:
                        metric ===
                            'Distance'
                            ? 'cardio-summary-toggle__button cardio-summary-toggle__button--active'
                            : 'cardio-summary-toggle__button',

                    'aria-pressed':
                        metric ===
                        'Distance',

                    onClick:
                        () =>
                            setMetric(
                                'Distance'
                            ),
                },
                'Distance'
            ),

            h(
                'button',
                {
                    type:
                        'button',

                    className:
                        metric ===
                            'Duration'
                            ? 'cardio-summary-toggle__button cardio-summary-toggle__button--active'
                            : 'cardio-summary-toggle__button',

                    'aria-pressed':
                        metric ===
                        'Duration',

                    onClick:
                        () =>
                            setMetric(
                                'Duration'
                            ),
                },
                'Duration'
            )
        );

    const chartBars =
        selectedBuckets.map(
            (bucket) =>
                h(
                    CardioBar,
                    {
                        key:
                            bucket.key,

                        bucket,

                        metric,

                        maximumValue:
                            selectedMaximum,

                        distanceUnit,
                    }
                )
        );

    const chartBody =
        selectedTotal > 0
            ? h(
                'div',
                {
                    className:
                        'cardio-summary-chart-scroll',
                },

                h(
                    'div',
                    {
                        className:
                            'cardio-summary-chart',

                        style: {
                            gridTemplateColumns:
                                `repeat(${selectedBuckets.length}, minmax(64px, 1fr))`,
                        },

                        role:
                            'img',

                        'aria-label':
                            `${metric} across ${view ===
                                'Weeks'
                                ? 'the last eight weeks'
                                : 'the last six months'
                            }`,
                    },

                    ...chartBars
                )
            )
            : h(
                'div',
                {
                    className:
                        'cardio-summary-chart__empty',
                },

                h(
                    'strong',
                    null,
                    `No ${metric.toLowerCase()} data in this period`
                ),

                h(
                    'span',
                    null,
                    'Try the other metric or shared Progress period.'
                )
            );

    const chart =
        h(
            'div',
            {
                className:
                    'cardio-summary-chart-shell',
            },

            h(
                'div',
                {
                    className:
                        'cardio-summary-chart__header',
                },

                h(
                    'div',
                    null,

                    h(
                        'strong',
                        null,
                        metric ===
                            'Distance'
                            ? 'Cardio Distance'
                            : 'Cardio Duration'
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
                    'div',
                    {
                        className:
                            'cardio-summary-chart__controls',
                    },
                    metricControls
                )
            ),

            chartBody,

            h(
                'p',
                {
                    className:
                        'cardio-summary-chart__hint',
                },
                view === 'Weeks'
                    ? 'Weeks start Monday. The current week is a partial period.'
                    : 'The current month is a partial period.'
            )
        );

    const tableRows =
        selectedBuckets.map(
            (bucket) =>
                createCardioTableRow(
                    bucket,
                    distanceUnit
                )
        );

    const table =
        h(
            'details',
            {
                className:
                    'cardio-summary-data',
            },

            h(
                'summary',
                null,
                'View cardio data'
            ),

            h(
                'div',
                {
                    className:
                        'cardio-summary-table-scroll',
                },

                h(
                    'table',
                    {
                        className:
                            'cardio-summary-table',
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
                                'Distance'
                            ),

                            createTableHeader(
                                'Duration'
                            ),

                            createTableHeader(
                                'Sessions'
                            ),

                            createTableHeader(
                                'Avg Pace'
                            ),

                            createTableHeader(
                                'Longest Session'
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

        cards,

        chart,

        table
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
                'cardio-summary-card',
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

function createCardioTableRow(
    bucket: CardioSummaryBucket,
    distanceUnit: DistanceUnit
) {
    const longestSession =
        bucket.longestSessionName
            ? (
                `${bucket.longestSessionName} — ` +
                formatDistance(
                    bucket
                        .longestSessionDistanceMeters,
                    distanceUnit,
                    2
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
            formatDistance(
                bucket.distanceMeters,
                distanceUnit,
                2
            )
        ),

        h(
            'td',
            null,
            formatCardioDuration(
                bucket.durationSeconds
            )
        ),

        h(
            'td',
            null,
            bucket.sessionCount
        ),

        h(
            'td',
            null,
            formatAveragePace(
                bucket
                    .averagePaceSecondsPerKilometer,
                distanceUnit
            )
        ),

        h(
            'td',
            null,
            longestSession
        )
    );
}

function CardioBar({
    bucket,
    metric,
    maximumValue,
    distanceUnit,
}: CardioBarProps) {
    const value =
        getMetricValue(
            bucket,
            metric
        );

    const heightPercentage =
        (
            value /
            maximumValue
        ) * 100;

    const displayValue =
        metric ===
            'Distance'
            ? formatDistance(
                value,
                distanceUnit,
                1
            )
            : formatCardioDuration(
                value
            );

    const bar =
        value > 0
            ? h(
                'div',
                {
                    className:
                        'cardio-summary-bar',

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
                        'cardio-summary-bar__zero',

                    'aria-hidden':
                        true,
                }
            );

    return h(
        'div',
        {
            className:
                'cardio-summary-bar-column',

            'aria-label':
                `${bucket.label}: ${displayValue}`,
        },

        h(
            'div',
            {
                className:
                    'cardio-summary-bar-area',
            },

            h(
                'span',
                {
                    className:
                        'cardio-summary-bar__count',
                },
                displayValue
            ),

            bar
        ),

        h(
            'span',
            {
                className:
                    'cardio-summary-bar__label',
            },
            bucket.shortLabel
        )
    );
}

function getMetricValue(
    bucket: CardioSummaryBucket,
    metric: CardioSummaryMetric
): number {
    return metric ===
        'Distance'
        ? bucket.distanceMeters
        : bucket.durationSeconds;
}

function formatAveragePace(
    secondsPerKilometer:
        number | null,
    distanceUnit: DistanceUnit
): string {
    if (
        secondsPerKilometer ===
        null ||
        !Number.isFinite(
            secondsPerKilometer
        ) ||
        secondsPerKilometer <=
        0
    ) {
        return '—';
    }

    return formatPace(
        secondsPerKilometer,
        distanceUnit
    );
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

export default CardioSummaryPanel;
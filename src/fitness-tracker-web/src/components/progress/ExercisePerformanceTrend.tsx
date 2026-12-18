import {
    createElement,
    useMemo,
    useState,
} from 'react';

import { Link } from 'react-router-dom';

import { useAuth } from '../../contexts/AuthContext';

import type {
    ExerciseHistoryResponse,
} from '../../types/progress';

import {
    buildExerciseTrendSeries,
    formatExerciseTrendAxisValue,
    formatExerciseTrendChange,
    formatExerciseTrendValue,
    getAvailableExerciseTrendMetrics,
    getExerciseTrendMetricLabel,
    type ExerciseTrendDirection,
    type ExerciseTrendMetric,
    type ExerciseTrendPoint,
} from '../../utils/exerciseTrends';

interface ExercisePerformanceTrendProps {
    history: ExerciseHistoryResponse;
}

interface ChartPoint
    extends ExerciseTrendPoint {
    x: number;
    y: number;
}

const h = createElement;

function ExercisePerformanceTrend({
    history,
}: ExercisePerformanceTrendProps) {
    const { user } = useAuth();

    const weightUnit =
        user?.preferredWeightUnit ??
        'Kilograms';

    const distanceUnit =
        user?.preferredDistanceUnit ??
        'Kilometers';

    const availableMetrics =
        useMemo(
            () =>
                getAvailableExerciseTrendMetrics(
                    history.trackingType
                ),
            [history.trackingType]
        );

    const [
        requestedMetric,
        setRequestedMetric,
    ] =
        useState<ExerciseTrendMetric>(
            () =>
                availableMetrics[0] ??
                'MostReps'
        );

    const selectedMetric =
        availableMetrics.includes(
            requestedMetric
        )
            ? requestedMetric
            : availableMetrics[0];

    const series =
        useMemo(
            () =>
                selectedMetric
                    ? buildExerciseTrendSeries(
                        history,
                        selectedMetric,
                        weightUnit,
                        distanceUnit
                    )
                    : null,
            [
                history,
                selectedMetric,
                weightUnit,
                distanceUnit,
            ]
        );

    if (
        !selectedMetric ||
        !series
    ) {
        return null;
    }

    const chart =
        createChartGeometry(
            series.points,
            series.direction
        );

    const metricSelector =
        availableMetrics.length > 1
            ? h(
                'div',
                {
                    className:
                        'exercise-trend-metric-selector',
                    'aria-label':
                        'Progress trend metric',
                },
                ...availableMetrics.map(
                    (metric) =>
                        h(
                            'button',
                            {
                                key: metric,
                                type: 'button',
                                className:
                                    selectedMetric ===
                                        metric
                                        ? 'exercise-trend-metric-button exercise-trend-metric-button--active'
                                        : 'exercise-trend-metric-button',
                                'aria-pressed':
                                    selectedMetric ===
                                    metric,
                                onClick: () =>
                                    setRequestedMetric(
                                        metric
                                    ),
                            },
                            getExerciseTrendMetricLabel(
                                metric
                            )
                        )
                )
            )
            : null;

    const summary =
        h(
            'div',
            {
                className:
                    'exercise-trend-summary',
            },

            createSummaryCard(
                'Earliest',
                formatExerciseTrendValue(
                    series.metric,
                    series.earliestPoint.value,
                    weightUnit,
                    distanceUnit
                ),
                formatShortDate(
                    series.earliestPoint
                        .achievedAtUtc
                )
            ),

            createSummaryCard(
                'Latest',
                formatExerciseTrendValue(
                    series.metric,
                    series.latestPoint.value,
                    weightUnit,
                    distanceUnit
                ),
                formatShortDate(
                    series.latestPoint
                        .achievedAtUtc
                )
            ),

            createSummaryCard(
                'Best',
                formatExerciseTrendValue(
                    series.metric,
                    series.bestPoint.value,
                    weightUnit,
                    distanceUnit
                ),
                series.bestPoint.workoutName
            ),

            createSummaryCard(
                'Change',
                formatExerciseTrendChange(
                    series.metric,
                    series.absoluteChange,
                    weightUnit,
                    distanceUnit
                ),
                formatPercentageChange(
                    series.percentageChange,
                    series.direction
                )
            )
        );

    const yTickElements =
        chart.yTicks.map(
            (
                tick,
                index
            ) =>
                h(
                    'g',
                    {
                        key:
                            `${tick.value}-${index}`,
                    },

                    h(
                        'line',
                        {
                            className:
                                'exercise-trend-chart__grid-line',
                            x1:
                                chart.plotLeft,
                            y1:
                                tick.y,
                            x2:
                                chart.plotRight,
                            y2:
                                tick.y,
                        }
                    ),

                    h(
                        'text',
                        {
                            className:
                                'exercise-trend-chart__axis-label',
                            x:
                                chart.plotLeft -
                                10,
                            y:
                                tick.y +
                                4,
                            textAnchor:
                                'end',
                        },
                        formatExerciseTrendAxisValue(
                            series.metric,
                            tick.value,
                            weightUnit,
                            distanceUnit
                        )
                    )
                )
        );

    const pointElements =
        chart.points.map(
            (point) =>
                h(
                    'circle',
                    {
                        key:
                            `${point.workoutId}-${point.setNumber}`,
                        className:
                            'exercise-trend-chart__point',
                        cx:
                            point.x,
                        cy:
                            point.y,
                        r:
                            5,
                        tabIndex:
                            0,
                    },

                    h(
                        'title',
                        null,
                        [
                            point.workoutName,

                            formatShortDate(
                                point.achievedAtUtc
                            ),

                            formatExerciseTrendValue(
                                series.metric,
                                point.value,
                                weightUnit,
                                distanceUnit
                            ),

                            `Set ${point.setNumber} · ${point.setType}`,
                        ].join(
                            ' — '
                        )
                    )
                )
        );

    const chartElement =
        h(
            'div',
            {
                className:
                    'exercise-trend-chart-shell',
            },

            h(
                'div',
                {
                    className:
                        'exercise-trend-chart__header',
                },

                h(
                    'div',
                    null,

                    h(
                        'strong',
                        null,
                        series.label
                    ),

                    h(
                        'span',
                        null,
                        series.points.length ===
                            1
                            ? '1 completed session'
                            : `${series.points.length} completed sessions`
                    )
                ),

                h(
                    'span',
                    null,
                    series.unit
                )
            ),

            h(
                'div',
                {
                    className:
                        'exercise-trend-chart-scroll',
                },

                h(
                    'svg',
                    {
                        className:
                            'exercise-trend-chart',
                        viewBox:
                            '0 0 760 320',
                        role:
                            'img',
                        'aria-label':
                            `${series.label} progress chart for ${history.exerciseName}`,
                    },

                    ...yTickElements,

                    h(
                        'line',
                        {
                            className:
                                'exercise-trend-chart__axis',
                            x1:
                                chart.plotLeft,
                            y1:
                                chart.plotBottom,
                            x2:
                                chart.plotRight,
                            y2:
                                chart.plotBottom,
                        }
                    ),

                    h(
                        'line',
                        {
                            className:
                                'exercise-trend-chart__axis',
                            x1:
                                chart.plotLeft,
                            y1:
                                chart.plotTop,
                            x2:
                                chart.plotLeft,
                            y2:
                                chart.plotBottom,
                        }
                    ),

                    chart.points.length > 1
                        ? h(
                            'polyline',
                            {
                                className:
                                    'exercise-trend-chart__line',
                                points:
                                    chart.points
                                        .map(
                                            (
                                                point
                                            ) =>
                                                `${point.x},${point.y}`
                                        )
                                        .join(
                                            ' '
                                        ),
                            }
                        )
                        : null,

                    ...pointElements,

                    chart.firstDate
                        ? h(
                            'text',
                            {
                                className:
                                    'exercise-trend-chart__date-label',
                                x:
                                    chart.plotLeft,
                                y:
                                    302,
                                textAnchor:
                                    'start',
                            },
                            chart.firstDate
                        )
                        : null,

                    chart.lastDate
                        ? h(
                            'text',
                            {
                                className:
                                    'exercise-trend-chart__date-label',
                                x:
                                    chart.plotRight,
                                y:
                                    302,
                                textAnchor:
                                    'end',
                            },
                            chart.lastDate
                        )
                        : null
                )
            ),

            h(
                'p',
                {
                    className:
                        'exercise-trend-chart__hint',
                },
                'Hover over or focus on chart points to inspect the source session. The table below contains the same values.'
            )
        );

    const tableRows =
        series.points.map(
            (point) =>
                h(
                    'tr',
                    {
                        key:
                            `table-${point.workoutId}-${point.setNumber}`,
                    },

                    h(
                        'td',
                        null,
                        formatShortDate(
                            point.achievedAtUtc
                        )
                    ),

                    h(
                        'td',
                        null,

                        h(
                            Link,
                            {
                                to:
                                    `/workouts/${point.workoutId}`,
                                className:
                                    'exercise-trend-table__link',
                            },
                            point.workoutName
                        )
                    ),

                    h(
                        'td',
                        null,
                        `Set ${point.setNumber} · ${point.setType}`
                    ),

                    h(
                        'td',
                        null,
                        formatExerciseTrendValue(
                            series.metric,
                            point.value,
                            weightUnit,
                            distanceUnit
                        )
                    )
                )
        );

    const dataTable =
        h(
            'details',
            {
                className:
                    'exercise-trend-data',
            },

            h(
                'summary',
                null,
                'View chart data'
            ),

            h(
                'div',
                {
                    className:
                        'exercise-trend-table-scroll',
                },

                h(
                    'table',
                    {
                        className:
                            'exercise-trend-table',
                    },

                    h(
                        'thead',
                        null,

                        h(
                            'tr',
                            null,

                            h(
                                'th',
                                {
                                    scope:
                                        'col',
                                },
                                'Date'
                            ),

                            h(
                                'th',
                                {
                                    scope:
                                        'col',
                                },
                                'Workout'
                            ),

                            h(
                                'th',
                                {
                                    scope:
                                        'col',
                                },
                                'Set'
                            ),

                            h(
                                'th',
                                {
                                    scope:
                                        'col',
                                },
                                series.label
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
        'section',
        {
            className:
                'exercise-trend-section',
            'aria-labelledby':
                'exercise-trend-title',
        },

        h(
            'header',
            {
                className:
                    'workout-section__header',
            },

            h(
                'div',
                null,

                h(
                    'p',
                    {
                        className:
                            'workout-section__eyebrow',
                    },
                    getProgressEyebrow(
                        history.trackingType
                    )
                ),

                h(
                    'h2',
                    {
                        id:
                            'exercise-trend-title',
                    },
                    'Performance Trend'
                )
            ),

            h(
                'span',
                {
                    className:
                        'workout-section__count',
                },
                String(
                    series.points.length
                )
            )
        ),

        h(
            'p',
            {
                className:
                    'exercise-trend-section__description',
            },
            'Each point represents the best finalized Set for the selected metric in one completed Workout.'
        ),

        metricSelector,

        summary,

        chartElement,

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
                'exercise-trend-summary-card',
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

function createChartGeometry(
    points: ExerciseTrendPoint[],
    direction: ExerciseTrendDirection
) {
    const plotLeft =
        70;

    const plotRight =
        735;

    const plotTop =
        24;

    const plotBottom =
        270;

    const plotWidth =
        plotRight -
        plotLeft;

    const plotHeight =
        plotBottom -
        plotTop;

    const values =
        points.map(
            (point) =>
                point.value
        );

    const rawMinimum =
        Math.min(
            ...values
        );

    const rawMaximum =
        Math.max(
            ...values
        );

    const rawRange =
        rawMaximum -
        rawMinimum;

    const padding =
        rawRange > 0
            ? rawRange *
            0.12
            : Math.max(
                rawMaximum *
                0.1,
                1
            );

    const minimum =
        Math.max(
            0,
            rawMinimum -
            padding
        );

    const maximum =
        rawMaximum +
        padding;

    const range =
        Math.max(
            maximum -
            minimum,
            1
        );

    const timestamps =
        points.map(
            (point) =>
                getTimestamp(
                    point.achievedAtUtc
                )
        );

    const firstTimestamp =
        Math.min(
            ...timestamps
        );

    const lastTimestamp =
        Math.max(
            ...timestamps
        );

    const timeRange =
        lastTimestamp -
        firstTimestamp;

    const chartPoints:
        ChartPoint[] =
        points.map(
            (
                point,
                index
            ) => {
                const timestamp =
                    getTimestamp(
                        point.achievedAtUtc
                    );

                const x =
                    points.length === 1
                        ? plotLeft +
                        plotWidth /
                        2
                        : timeRange > 0
                            ? plotLeft +
                            (
                                (
                                    timestamp -
                                    firstTimestamp
                                ) /
                                timeRange
                            ) *
                            plotWidth
                            : plotLeft +
                            (
                                index /
                                Math.max(
                                    points.length -
                                    1,
                                    1
                                )
                            ) *
                            plotWidth;

                const normalizedValue =
                    (
                        point.value -
                        minimum
                    ) /
                    range;

                const y =
                    direction ===
                        'higher'
                        ? plotBottom -
                        normalizedValue *
                        plotHeight
                        : plotTop +
                        normalizedValue *
                        plotHeight;

                return {
                    ...point,
                    x,
                    y,
                };
            }
        );

    const yTickCount =
        5;

    const yTicks =
        Array.from(
            {
                length:
                    yTickCount,
            },
            (
                _,
                index
            ) => {
                const ratio =
                    index /
                    (
                        yTickCount -
                        1
                    );

                const value =
                    direction ===
                        'higher'
                        ? maximum -
                        ratio *
                        range
                        : minimum +
                        ratio *
                        range;

                const y =
                    plotTop +
                    ratio *
                    plotHeight;

                return {
                    value,
                    y,
                };
            }
        );

    return {
        plotLeft,
        plotRight,
        plotTop,
        plotBottom,

        points:
            chartPoints,

        yTicks,

        firstDate:
            points.length > 0
                ? formatAxisDate(
                    points[0]
                        .achievedAtUtc
                )
                : null,

        lastDate:
            points.length > 0
                ? formatAxisDate(
                    points[
                        points.length -
                        1
                    ].achievedAtUtc
                )
                : null,
    };
}

function getProgressEyebrow(
    trackingType:
        ExerciseHistoryResponse['trackingType']
): string {
    switch (
    trackingType
    ) {
        case 'WeightAndReps':
            return 'Strength Progress';

        case 'RepsOnly':
            return 'Repetition Progress';

        case 'Duration':
            return 'Duration Progress';

        case 'DistanceAndDuration':
            return 'Cardio Progress';

        default:
            return 'Exercise Progress';
    }
}

function formatPercentageChange(
    value: number | null,
    direction: ExerciseTrendDirection
): string {
    if (
        value ===
        null
    ) {
        return 'Percentage unavailable';
    }

    if (
        Math.abs(
            value
        ) <
        0.0001
    ) {
        return 'No change from earliest';
    }

    const formatted =
        new Intl.NumberFormat(
            undefined,
            {
                maximumFractionDigits:
                    1,
            }
        ).format(
            Math.abs(
                value
            )
        );

    if (
        direction ===
        'lower'
    ) {
        return value < 0
            ? `${formatted}% faster`
            : `${formatted}% slower`;
    }

    const prefix =
        value > 0
            ? '+'
            : '-';

    return (
        `${prefix}${formatted}%` +
        ' from earliest'
    );
}

function formatShortDate(
    value: string
): string {
    const date =
        new Date(
            value
        );

    if (
        Number.isNaN(
            date.getTime()
        )
    ) {
        return value;
    }

    return new Intl.DateTimeFormat(
        undefined,
        {
            year:
                'numeric',
            month:
                'short',
            day:
                'numeric',
        }
    ).format(
        date
    );
}

function formatAxisDate(
    value: string
): string {
    const date =
        new Date(
            value
        );

    if (
        Number.isNaN(
            date.getTime()
        )
    ) {
        return '';
    }

    return new Intl.DateTimeFormat(
        undefined,
        {
            month:
                'short',
            day:
                'numeric',
        }
    ).format(
        date
    );
}

function getTimestamp(
    value: string
): number {
    const timestamp =
        Date.parse(
            value
        );

    return Number.isFinite(
        timestamp
    )
        ? timestamp
        : 0;
}

export default ExercisePerformanceTrend;
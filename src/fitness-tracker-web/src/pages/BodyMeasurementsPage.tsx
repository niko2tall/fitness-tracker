import {
    createElement,
    Fragment,
    useEffect,
    useMemo,
    useState,
} from 'react';

import {
    Link,
} from 'react-router-dom';

import BodyCompositionTrend
    from '../components/bodyMeasurements/BodyCompositionTrend';

import BodyMeasurementCard
    from '../components/bodyMeasurements/BodyMeasurementCard';

import BodyMeasurementDialog
    from '../components/bodyMeasurements/BodyMeasurementDialog';

import DeleteBodyMeasurementDialog
    from '../components/bodyMeasurements/DeleteBodyMeasurementDialog';

import {
    useAuth,
} from '../contexts/AuthContext';

import {
    createBodyMeasurement,
    deleteBodyMeasurement,
    getBodyMeasurements,
    updateBodyMeasurement,
} from '../services/api';

import type {
    WeightUnit,
} from '../types/auth';

import type {
    BodyMeasurement,
    CreateBodyMeasurementRequest,
} from '../types/bodyMeasurement';

import {
    formatDateTime,
} from '../utils/dateTime';

import {
    formatBodyWeight,
    formatBodyWeightChange,
    getBodyWeightUnitAbbreviation,
} from '../utils/bodyMeasurementUnits';

import '../styles/workouts.css';
import '../styles/bodyMeasurements.css';

const h = createElement;

function BodyMeasurementsPage() {
    const { user } =
        useAuth();

    const weightUnit: WeightUnit =
        user?.preferredWeightUnit ??
        'Kilograms';

    const [
        measurements,
        setMeasurements,
    ] =
        useState<
            BodyMeasurement[]
        >([]);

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
        isCreateOpen,
        setIsCreateOpen,
    ] =
        useState(false);

    const [
        isCreating,
        setIsCreating,
    ] =
        useState(false);

    const [
        createError,
        setCreateError,
    ] =
        useState<string | null>(
            null
        );

    const [
        measurementToEdit,
        setMeasurementToEdit,
    ] =
        useState<
            BodyMeasurement | null
        >(null);

    const [
        isEditing,
        setIsEditing,
    ] =
        useState(false);

    const [
        editError,
        setEditError,
    ] =
        useState<string | null>(
            null
        );

    const [
        measurementToDelete,
        setMeasurementToDelete,
    ] =
        useState<
            BodyMeasurement | null
        >(null);

    const [
        isDeleting,
        setIsDeleting,
    ] =
        useState(false);

    const [
        deleteError,
        setDeleteError,
    ] =
        useState<string | null>(
            null
        );

    useEffect(() => {
        const controller =
            new AbortController();

        async function loadMeasurements() {
            try {
                setIsLoading(true);
                setError(null);

                const response =
                    await getBodyMeasurements(
                        controller.signal
                    );

                setMeasurements(
                    sortMeasurements(
                        response
                    )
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
                        'Unable to load body measurements.'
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

        void loadMeasurements();

        return () => {
            controller.abort();
        };
    }, []);

    const latestMeasurement =
        measurements[0] ??
        null;

    const earliestMeasurement =
        measurements.length > 0
            ? measurements[
            measurements.length -
            1
            ]
            : null;

    const latestBodyFatMeasurement =
        useMemo(
            () =>
                measurements.find(
                    (measurement) =>
                        measurement
                            .bodyFatPercentage !==
                        null
                ) ?? null,
            [measurements]
        );

    const weightChangeKg =
        latestMeasurement &&
            earliestMeasurement
            ? latestMeasurement
                .weightKg -
            earliestMeasurement
                .weightKg
            : null;

    async function refreshMeasurements() {
        const response =
            await getBodyMeasurements();

        setMeasurements(
            sortMeasurements(
                response
            )
        );
    }

    function openCreateDialog() {
        setCreateError(null);
        setIsCreateOpen(true);
    }

    function closeCreateDialog() {
        if (isCreating) {
            return;
        }

        setCreateError(null);
        setIsCreateOpen(false);
    }

    async function handleCreate(
        request:
            CreateBodyMeasurementRequest
    ) {
        try {
            setIsCreating(true);
            setCreateError(null);

            await createBodyMeasurement(
                request
            );

            await refreshMeasurements();

            setIsCreateOpen(false);
        } catch (error) {
            setCreateError(
                getErrorMessage(
                    error,
                    'Unable to create the measurement.'
                )
            );
        } finally {
            setIsCreating(false);
        }
    }

    function openEditDialog(
        measurement:
            BodyMeasurement
    ) {
        setEditError(null);

        setMeasurementToEdit(
            measurement
        );
    }

    function closeEditDialog() {
        if (isEditing) {
            return;
        }

        setEditError(null);

        setMeasurementToEdit(
            null
        );
    }

    async function handleEdit(
        request:
            CreateBodyMeasurementRequest
    ) {
        if (
            !measurementToEdit
        ) {
            return;
        }

        try {
            setIsEditing(true);
            setEditError(null);

            await updateBodyMeasurement(
                measurementToEdit.id,
                request
            );

            await refreshMeasurements();

            setMeasurementToEdit(
                null
            );
        } catch (error) {
            setEditError(
                getErrorMessage(
                    error,
                    'Unable to update the measurement.'
                )
            );
        } finally {
            setIsEditing(false);
        }
    }

    function openDeleteDialog(
        measurement:
            BodyMeasurement
    ) {
        setDeleteError(null);

        setMeasurementToDelete(
            measurement
        );
    }

    function closeDeleteDialog() {
        if (isDeleting) {
            return;
        }

        setDeleteError(null);

        setMeasurementToDelete(
            null
        );
    }

    async function handleDelete() {
        if (
            !measurementToDelete
        ) {
            return;
        }

        try {
            setIsDeleting(true);
            setDeleteError(null);

            await deleteBodyMeasurement(
                measurementToDelete.id
            );

            await refreshMeasurements();

            setMeasurementToDelete(
                null
            );
        } catch (error) {
            setDeleteError(
                getErrorMessage(
                    error,
                    'Unable to delete the measurement.'
                )
            );
        } finally {
            setIsDeleting(false);
        }
    }

    const summary =
        !isLoading &&
            !error &&
            measurements.length >
            0
            ? createSummary(
                measurements,
                latestMeasurement,
                latestBodyFatMeasurement,
                weightChangeKg,
                weightUnit
            )
            : null;

    const trend =
        !isLoading &&
            !error &&
            measurements.length >
            0
            ? h(
                BodyCompositionTrend,
                {
                    measurements,

                    weightUnit,
                }
            )
            : null;

    const loadingState =
        isLoading
            ? h(
                'section',
                {
                    className:
                        'workout-state-panel',

                    'aria-live':
                        'polite',
                },

                h(
                    'h2',
                    null,
                    'Loading measurements...'
                ),

                h(
                    'p',
                    null,
                    'Retrieving your body measurement history.'
                )
            )
            : null;

    const errorState =
        !isLoading &&
            error
            ? h(
                'section',
                {
                    className:
                        'workout-state-panel workout-state-panel--error',

                    role:
                        'alert',
                },

                h(
                    'h2',
                    null,
                    "Measurements couldn't be loaded"
                ),

                h(
                    'p',
                    null,
                    error
                )
            )
            : null;

    const emptyState =
        !isLoading &&
            !error &&
            measurements.length ===
            0
            ? h(
                'section',
                {
                    className:
                        'body-measurement-empty',
                },

                h(
                    'p',
                    {
                        className:
                            'workout-empty-state__eyebrow',
                    },
                    'No measurements yet'
                ),

                h(
                    'h2',
                    null,
                    'Start your body composition history'
                ),

                h(
                    'p',
                    null,
                    'Add your first measurement to begin building body-weight and body-composition progress data.'
                ),

                h(
                    'button',
                    {
                        type:
                            'button',

                        className:
                            'workout-button workout-button--primary',

                        onClick:
                            openCreateDialog,
                    },
                    'Add First Measurement'
                )
            )
            : null;

    const history =
        !isLoading &&
            !error &&
            measurements.length >
            0
            ? createHistory(
                measurements,
                weightUnit,
                openEditDialog,
                openDeleteDialog
            )
            : null;

    const page =
        h(
            'main',
            {
                className:
                    'app-shell body-measurements-page',
            },

            h(
                Link,
                {
                    to:
                        '/',

                    className:
                        'workout-back-link',
                },
                '← Dashboard'
            ),

            h(
                'header',
                {
                    className:
                        'body-measurements-header',
                },

                h(
                    'div',
                    null,

                    h(
                        'p',
                        {
                            className:
                                'page-header__eyebrow',
                        },
                        'Progress Tracking'
                    ),

                    h(
                        'h1',
                        null,
                        'Body Measurements'
                    ),

                    h(
                        'p',
                        {
                            className:
                                'page-header__description',
                        },
                        'Record body weight and optional body-fat measurements over time.'
                    )
                ),

                h(
                    'button',
                    {
                        type:
                            'button',

                        className:
                            'workout-button workout-button--primary',

                        onClick:
                            openCreateDialog,
                    },
                    'Add Measurement'
                )
            ),

            createUnitPreferenceNotice(
                weightUnit
            ),

            summary,

            trend,

            loadingState,

            errorState,

            emptyState,

            history
        );

    const createDialog =
        h(
            BodyMeasurementDialog,
            {
                isOpen:
                    isCreateOpen,

                mode:
                    'create',

                measurement:
                    null,

                weightUnit,

                isSubmitting:
                    isCreating,

                error:
                    createError,

                onClose:
                    closeCreateDialog,

                onSubmit:
                    handleCreate,
            }
        );

    const editDialog =
        h(
            BodyMeasurementDialog,
            {
                isOpen:
                    measurementToEdit !==
                    null,

                mode:
                    'edit',

                measurement:
                    measurementToEdit,

                weightUnit,

                isSubmitting:
                    isEditing,

                error:
                    editError,

                onClose:
                    closeEditDialog,

                onSubmit:
                    handleEdit,
            }
        );

    const deleteDialog =
        h(
            DeleteBodyMeasurementDialog,
            {
                isOpen:
                    measurementToDelete !==
                    null,

                measurement:
                    measurementToDelete,

                weightUnit,

                isSubmitting:
                    isDeleting,

                error:
                    deleteError,

                onClose:
                    closeDeleteDialog,

                onConfirm:
                    handleDelete,
            }
        );

    return h(
        Fragment,
        null,

        page,

        createDialog,

        editDialog,

        deleteDialog
    );
}

function createUnitPreferenceNotice(
    weightUnit: WeightUnit
) {
    return h(
        'section',
        {
            className:
                'body-measurement-unit-control',
        },

        h(
            'div',
            null,

            h(
                'strong',
                null,
                'Weight Display'
            ),

            h(
                'span',
                null,
                `Using ${getBodyWeightUnitAbbreviation(
                    weightUnit
                )} from your profile settings. Measurements remain stored in kilograms.`
            )
        ),

        h(
            Link,
            {
                to:
                    '/settings',

                className:
                    'workout-back-link',
            },
            'Change in Settings'
        )
    );
}

function createSummary(
    measurements:
        BodyMeasurement[],
    latestMeasurement:
        BodyMeasurement | null,
    latestBodyFatMeasurement:
        BodyMeasurement | null,
    weightChangeKg:
        number | null,
    weightUnit:
        WeightUnit
) {
    return h(
        'section',
        {
            className:
                'body-measurement-summary',

            'aria-label':
                'Body measurement summary',
        },

        createSummaryCard(
            'Entries',
            String(
                measurements.length
            ),
            'Recorded measurements'
        ),

        createSummaryCard(
            'Latest Weight',
            latestMeasurement
                ? formatBodyWeight(
                    latestMeasurement
                        .weightKg,
                    weightUnit
                )
                : '—',
            latestMeasurement
                ? formatDateTime(
                    latestMeasurement
                        .recordedAtUtc
                )
                : 'No measurements'
        ),

        createSummaryCard(
            'Change Since First',
            weightChangeKg !==
                null
                ? formatBodyWeightChange(
                    weightChangeKg,
                    weightUnit
                )
                : '—',
            'Latest minus earliest'
        ),

        createSummaryCard(
            'Latest Body Fat',
            latestBodyFatMeasurement
                ?.bodyFatPercentage !==
                null &&
                latestBodyFatMeasurement
                    ?.bodyFatPercentage !==
                undefined
                ? `${latestBodyFatMeasurement.bodyFatPercentage}%`
                : '—',
            latestBodyFatMeasurement
                ? formatDateTime(
                    latestBodyFatMeasurement
                        .recordedAtUtc
                )
                : 'Not recorded'
        )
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
                'body-measurement-summary-card',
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

function createHistory(
    measurements:
        BodyMeasurement[],
    weightUnit:
        WeightUnit,
    onEdit: (
        measurement:
            BodyMeasurement
    ) => void,
    onDelete: (
        measurement:
            BodyMeasurement
    ) => void
) {
    const cards =
        measurements.map(
            (measurement) =>
                h(
                    BodyMeasurementCard,
                    {
                        key:
                            measurement.id,

                        measurement,

                        weightUnit,

                        onEdit,

                        onDelete,
                    }
                )
        );

    return h(
        'section',
        {
            className:
                'body-measurement-history',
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
                    'Measurement History'
                ),

                h(
                    'h2',
                    null,
                    'Recorded Measurements'
                )
            ),

            h(
                'span',
                {
                    className:
                        'workout-section__count',
                },
                String(
                    measurements.length
                )
            )
        ),

        h(
            'div',
            {
                className:
                    'body-measurement-list',
            },
            ...cards
        )
    );
}

function sortMeasurements(
    measurements:
        BodyMeasurement[]
): BodyMeasurement[] {
    return [
        ...measurements,
    ].sort(
        (
            left,
            right
        ) =>
            getTimestamp(
                right.recordedAtUtc
            ) -
            getTimestamp(
                left.recordedAtUtc
            )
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

export default BodyMeasurementsPage;
import type {
    DistanceUnit,
    WeightUnit,
} from '../types/auth';

const POUNDS_PER_KILOGRAM =
    2.2046226218487757;

const METERS_PER_KILOMETER =
    1000;

const METERS_PER_MILE =
    1609.344;

const KILOMETERS_PER_MILE =
    METERS_PER_MILE /
    METERS_PER_KILOMETER;

export function kilogramsToPounds(
    kilograms: number
): number {
    return (
        kilograms *
        POUNDS_PER_KILOGRAM
    );
}

export function poundsToKilograms(
    pounds: number
): number {
    return (
        pounds /
        POUNDS_PER_KILOGRAM
    );
}

export function weightFromKilograms(
    weightKg: number,
    unit: WeightUnit
): number {
    if (
        unit ===
        'Pounds'
    ) {
        return kilogramsToPounds(
            weightKg
        );
    }

    return weightKg;
}

export function weightToKilograms(
    weight: number,
    unit: WeightUnit
): number {
    const kilograms =
        unit ===
            'Pounds'
            ? poundsToKilograms(
                weight
            )
            : weight;

    return roundTo(
        kilograms,
        6
    );
}

export function weightForInput(
    weightKg: number,
    unit: WeightUnit
): number {
    return roundTo(
        weightFromKilograms(
            weightKg,
            unit
        ),
        4
    );
}

export function formatWeight(
    weightKg: number,
    unit: WeightUnit,
    maximumFractionDigits =
        2
): string {
    const value =
        weightFromKilograms(
            weightKg,
            unit
        );

    return (
        `${formatNumber(
            value,
            maximumFractionDigits
        )} ` +
        getWeightUnitLabel(
            unit
        )
    );
}

export function getWeightUnitLabel(
    unit: WeightUnit
): string {
    return unit ===
        'Pounds'
        ? 'lb'
        : 'kg';
}

export function distanceFromMeters(
    distanceMeters: number,
    unit: DistanceUnit
): number {
    if (
        unit ===
        'Miles'
    ) {
        return (
            distanceMeters /
            METERS_PER_MILE
        );
    }

    return (
        distanceMeters /
        METERS_PER_KILOMETER
    );
}

export function distanceToMeters(
    distance: number,
    unit: DistanceUnit
): number {
    const meters =
        unit ===
            'Miles'
            ? distance *
            METERS_PER_MILE
            : distance *
            METERS_PER_KILOMETER;

    return roundTo(
        meters,
        3
    );
}

export function formatDistance(
    distanceMeters: number,
    unit: DistanceUnit,
    maximumFractionDigits =
        2
): string {
    const value =
        distanceFromMeters(
            distanceMeters,
            unit
        );

    return (
        `${formatNumber(
            value,
            maximumFractionDigits
        )} ` +
        getDistanceUnitLabel(
            unit
        )
    );
}

export function getDistanceUnitLabel(
    unit: DistanceUnit
): string {
    return unit ===
        'Miles'
        ? 'mi'
        : 'km';
}

export function strengthVolumeFromKilograms(
    volumeLoadKg: number,
    unit: WeightUnit
): number {
    return weightFromKilograms(
        volumeLoadKg,
        unit
    );
}

export function formatStrengthVolume(
    volumeLoadKg: number,
    unit: WeightUnit,
    maximumFractionDigits =
        0
): string {
    const value =
        strengthVolumeFromKilograms(
            volumeLoadKg,
            unit
        );

    return (
        `${formatNumber(
            value,
            maximumFractionDigits
        )} ` +
        `${getWeightUnitLabel(
            unit
        )}·reps`
    );
}

export function paceFromSecondsPerKilometer(
    secondsPerKilometer: number,
    unit: DistanceUnit
): number {
    if (
        unit ===
        'Miles'
    ) {
        return (
            secondsPerKilometer *
            KILOMETERS_PER_MILE
        );
    }

    return secondsPerKilometer;
}

export function formatPace(
    secondsPerKilometer: number,
    unit: DistanceUnit
): string {
    const convertedSeconds =
        paceFromSecondsPerKilometer(
            secondsPerKilometer,
            unit
        );

    return (
        `${formatPaceTime(
            convertedSeconds
        )} ` +
        getPaceUnitLabel(
            unit
        )
    );
}

export function getPaceUnitLabel(
    unit: DistanceUnit
): string {
    return unit ===
        'Miles'
        ? '/mi'
        : '/km';
}

function formatPaceTime(
    seconds: number
): string {
    const roundedSeconds =
        Math.round(
            seconds
        );

    const minutes =
        Math.floor(
            roundedSeconds /
            60
        );

    const remainingSeconds =
        roundedSeconds %
        60;

    return (
        `${minutes}:` +
        remainingSeconds
            .toString()
            .padStart(
                2,
                '0'
            )
    );
}

function formatNumber(
    value: number,
    maximumFractionDigits: number
): string {
    return new Intl.NumberFormat(
        undefined,
        {
            maximumFractionDigits,
        }
    ).format(
        value
    );
}

function roundTo(
    value: number,
    decimalPlaces: number
): number {
    const multiplier =
        10 **
        decimalPlaces;

    return (
        Math.round(
            (
                value +
                Number.EPSILON
            ) *
            multiplier
        ) /
        multiplier
    );
}
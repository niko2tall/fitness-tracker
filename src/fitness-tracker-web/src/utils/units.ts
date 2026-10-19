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

export function kilogramsToPounds(
    kilograms: number
): number {
    return kilograms * POUNDS_PER_KILOGRAM;
}

export function poundsToKilograms(
    pounds: number
): number {
    return pounds / POUNDS_PER_KILOGRAM;
}

export function weightFromKilograms(
    weightKg: number,
    unit: WeightUnit
): number {
    return unit === 'Pounds'
        ? kilogramsToPounds(weightKg)
        : weightKg;
}

export function weightToKilograms(
    weight: number,
    unit: WeightUnit
): number {
    const kilograms =
        unit === 'Pounds'
            ? poundsToKilograms(weight)
            : weight;

    return roundTo(kilograms, 6);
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
    maximumFractionDigits = 2
): string {
    const value =
        weightFromKilograms(
            weightKg,
            unit
        );

    const formatted =
        new Intl.NumberFormat(
            undefined,
            {
                maximumFractionDigits,
            }
        ).format(value);

    return `${formatted} ${getWeightUnitLabel(unit)}`;
}

export function getWeightUnitLabel(
    unit: WeightUnit
): string {
    return unit === 'Pounds'
        ? 'lb'
        : 'kg';
}

export function distanceFromMeters(
    distanceMeters: number,
    unit: DistanceUnit
): number {
    return unit === 'Miles'
        ? distanceMeters /
        METERS_PER_MILE
        : distanceMeters /
        METERS_PER_KILOMETER;
}

export function distanceToMeters(
    distance: number,
    unit: DistanceUnit
): number {
    const meters =
        unit === 'Miles'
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
    maximumFractionDigits = 2
): string {
    const value =
        distanceFromMeters(
            distanceMeters,
            unit
        );

    const formatted =
        new Intl.NumberFormat(
            undefined,
            {
                maximumFractionDigits,
            }
        ).format(value);

    return `${formatted} ${getDistanceUnitLabel(unit)}`;
}

export function getDistanceUnitLabel(
    unit: DistanceUnit
): string {
    return unit === 'Miles'
        ? 'mi'
        : 'km';
}

export function formatStrengthVolume(
    volumeKg: number,
    unit: WeightUnit,
    maximumFractionDigits = 0
): string {
    return formatWeight(
        volumeKg,
        unit,
        maximumFractionDigits
    );
}

function roundTo(
    value: number,
    decimalPlaces: number
): number {
    const multiplier =
        10 ** decimalPlaces;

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
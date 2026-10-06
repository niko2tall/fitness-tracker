export type WeightUnit =
    | 'Kilograms'
    | 'Pounds';

export type DistanceUnit =
    | 'Kilometers'
    | 'Miles';

export interface AuthUser {
    id: string;
    displayName: string;
    email: string;
    preferredWeightUnit: WeightUnit;
    preferredDistanceUnit: DistanceUnit;
    createdAtUtc: string;
}

export interface LoginRequest {
    email: string;
    password: string;
    rememberMe: boolean;
}

export interface RegisterRequest {
    displayName: string;
    email: string;
    password: string;
}
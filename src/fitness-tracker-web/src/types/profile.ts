import type { DistanceUnit, WeightUnit } from './auth';

export interface UserProfile {
    id: string;
    displayName: string;
    email: string;
    preferredWeightUnit: WeightUnit;
    preferredDistanceUnit: DistanceUnit;
    createdAtUtc: string;
}

export interface UpdateProfileRequest {
    displayName: string;
    preferredWeightUnit: WeightUnit;
    preferredDistanceUnit: DistanceUnit;
}
import { apiRequest } from './apiClient';
import type {
    UpdateProfileRequest,
    UserProfile,
} from '../types/profile';

export async function getProfile(
    signal?: AbortSignal
): Promise<UserProfile> {
    return apiRequest<UserProfile>(
        '/api/profile',
        {
            signal,
        }
    );
}

export async function updateProfile(
    request: UpdateProfileRequest,
    signal?: AbortSignal
): Promise<UserProfile> {
    return apiRequest<UserProfile>(
        '/api/profile',
        {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(request),
            signal,
        }
    );
}
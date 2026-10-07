import {
    apiRequest,
    resetAntiforgeryToken,
} from './apiClient';

import type {
    AuthUser,
    LoginRequest,
    RegisterRequest,
} from '../types/auth';

export async function getCurrentUser(
    signal?: AbortSignal
): Promise<AuthUser> {
    return apiRequest<AuthUser>(
        '/api/auth/me',
        {
            signal,
        }
    );
}

export async function login(
    request: LoginRequest,
    signal?: AbortSignal
): Promise<AuthUser> {
    const user =
        await apiRequest<AuthUser>(
            '/api/auth/login',
            {
                method:
                    'POST',

                headers: {
                    'Content-Type':
                        'application/json',
                },

                body:
                    JSON.stringify(
                        request
                    ),

                signal,
            }
        );

    resetAntiforgeryToken();

    return user;
}

export async function register(
    request: RegisterRequest,
    signal?: AbortSignal
): Promise<AuthUser> {
    const user =
        await apiRequest<AuthUser>(
            '/api/auth/register',
            {
                method:
                    'POST',

                headers: {
                    'Content-Type':
                        'application/json',
                },

                body:
                    JSON.stringify(
                        request
                    ),

                signal,
            }
        );

    resetAntiforgeryToken();

    return user;
}

export async function logout(
    signal?: AbortSignal
): Promise<void> {
    try {
        await apiRequest<void>(
            '/api/auth/logout',
            {
                method:
                    'POST',

                signal,
            }
        );
    } finally {
        resetAntiforgeryToken();
    }
}
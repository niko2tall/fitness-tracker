import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
} from 'react';

import type {
    ReactNode,
} from 'react';

import {
    ApiError,
    AUTH_UNAUTHORIZED_EVENT,
} from '../services/apiClient';

import {
    getCurrentUser,
    login as loginRequest,
    logout as logoutRequest,
    register as registerRequest,
} from '../services/authApi';

import type {
    AuthUser,
    LoginRequest,
    RegisterRequest,
} from '../types/auth';

export type AuthStatus =
    | 'loading'
    | 'authenticated'
    | 'anonymous'
    | 'error';

interface AuthContextValue {
    user: AuthUser | null;

    status: AuthStatus;

    error: string | null;

    login: (
        request: LoginRequest
    ) => Promise<AuthUser>;

    register: (
        request: RegisterRequest
    ) => Promise<AuthUser>;

    logout: () => Promise<void>;

    refreshSession:
    () => Promise<void>;
}

interface AuthProviderProps {
    children: ReactNode;
}

const AuthContext =
    createContext<
        AuthContextValue | null
    >(
        null
    );

export function AuthProvider({
    children,
}: AuthProviderProps) {
    const [
        user,
        setUser,
    ] =
        useState<AuthUser | null>(
            null
        );

    const [
        status,
        setStatus,
    ] =
        useState<AuthStatus>(
            'loading'
        );

    const [
        error,
        setError,
    ] =
        useState<string | null>(
            null
        );

    const restoreSession =
        useCallback(
            async (
                signal?: AbortSignal
            ) => {
                setStatus(
                    'loading'
                );

                setError(
                    null
                );

                try {
                    const currentUser =
                        await getCurrentUser(
                            signal
                        );

                    setUser(
                        currentUser
                    );

                    setStatus(
                        'authenticated'
                    );
                } catch (
                caughtError
                ) {
                    if (
                        isAbortError(
                            caughtError
                        )
                    ) {
                        return;
                    }

                    if (
                        caughtError instanceof
                        ApiError &&
                        caughtError.status ===
                        401
                    ) {
                        setUser(
                            null
                        );

                        setStatus(
                            'anonymous'
                        );

                        return;
                    }

                    setUser(
                        null
                    );

                    setError(
                        getErrorMessage(
                            caughtError,
                            'Unable to check your sign-in status.'
                        )
                    );

                    setStatus(
                        'error'
                    );
                }
            },
            []
        );

    useEffect(
        () => {
            const controller =
                new AbortController();

            void restoreSession(
                controller.signal
            );

            return () => {
                controller.abort();
            };
        },
        [
            restoreSession,
        ]
    );

    /*
     * apiClient emits this event whenever any API
     * request returns 401.
     *
     * This covers sessions that expire while the
     * application is already open.
     */
    useEffect(
        () => {
            function handleUnauthorized() {
                setUser(
                    null
                );

                setError(
                    null
                );

                setStatus(
                    'anonymous'
                );
            }

            window.addEventListener(
                AUTH_UNAUTHORIZED_EVENT,
                handleUnauthorized
            );

            return () => {
                window.removeEventListener(
                    AUTH_UNAUTHORIZED_EVENT,
                    handleUnauthorized
                );
            };
        },
        []
    );

    const login =
        useCallback(
            async (
                request:
                    LoginRequest
            ) => {
                const authenticatedUser =
                    await loginRequest(
                        request
                    );

                setUser(
                    authenticatedUser
                );

                setError(
                    null
                );

                setStatus(
                    'authenticated'
                );

                return authenticatedUser;
            },
            []
        );

    const register =
        useCallback(
            async (
                request:
                    RegisterRequest
            ) => {
                const authenticatedUser =
                    await registerRequest(
                        request
                    );

                setUser(
                    authenticatedUser
                );

                setError(
                    null
                );

                setStatus(
                    'authenticated'
                );

                return authenticatedUser;
            },
            []
        );

    const logout =
        useCallback(
            async () => {
                try {
                    await logoutRequest();
                } catch (
                caughtError
                ) {
                    if (
                        !(
                            caughtError instanceof
                            ApiError &&
                            caughtError.status ===
                            401
                        )
                    ) {
                        throw caughtError;
                    }
                }

                setUser(
                    null
                );

                setError(
                    null
                );

                setStatus(
                    'anonymous'
                );
            },
            []
        );

    const refreshSession =
        useCallback(
            async () => {
                await restoreSession();
            },
            [
                restoreSession,
            ]
        );

    const value =
        useMemo<
            AuthContextValue
        >(
            () => ({
                user,
                status,
                error,
                login,
                register,
                logout,
                refreshSession,
            }),
            [
                user,
                status,
                error,
                login,
                register,
                logout,
                refreshSession,
            ]
        );

    return (
        <AuthContext.Provider
            value= {
            value
        }
        >
        { children }
        </AuthContext.Provider>
    );
}

export function useAuth():
    AuthContextValue {
    const context =
        useContext(
            AuthContext
        );

    if (!context) {
        throw new Error(
            'useAuth must be used inside AuthProvider.'
        );
    }

    return context;
}

function isAbortError(
    error: unknown
): boolean {
    return (
        error instanceof
        DOMException &&
        error.name ===
        'AbortError'
    );
}

function getErrorMessage(
    error: unknown,
    fallback: string
): string {
    if (
        error instanceof
        Error &&
        error.message
            .trim()
            .length >
        0
    ) {
        return error.message;
    }

    return fallback;
}
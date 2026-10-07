const configuredApiBaseUrl =
    import.meta.env.VITE_API_BASE_URL;

if (!configuredApiBaseUrl) {
    throw new Error(
        'VITE_API_BASE_URL is not configured. Check .env.development.'
    );
}

const API_BASE_URL =
    configuredApiBaseUrl.replace(
        /\/+$/,
        ''
    );

export const AUTH_UNAUTHORIZED_EVENT =
    'fitness-tracker:unauthorized';

interface ApiProblemDetails {
    title?: string;
    detail?: string;
    status?: number;
    errors?: Record<
        string,
        string[]
    >;
}

interface AntiforgeryTokenResponse {
    token: string;
}

export class ApiError
    extends Error {
    readonly status: number;

    constructor(
        message: string,
        status: number
    ) {
        super(
            message
        );

        this.name =
            'ApiError';

        this.status =
            status;
    }
}

let antiforgeryToken:
    string | null =
    null;

let antiforgeryRequest:
    Promise<string> | null =
    null;

export async function apiRequest<T>(
    path: string,
    options: RequestInit = {}
): Promise<T> {
    const method =
        (
            options.method ??
            'GET'
        ).toUpperCase();

    const headers =
        new Headers(
            options.headers
        );

    const requiresAntiforgery =
        isUnsafeMethod(
            method
        );

    if (requiresAntiforgery) {
        const token =
            await getAntiforgeryToken();

        headers.set(
            'X-CSRF-TOKEN',
            token
        );
    }

    const response =
        await fetch(
            `${API_BASE_URL}${normalizePath(path)}`,
            {
                ...options,
                method,
                headers,
                credentials:
                    'include',
            }
        );

    if (
        response.status ===
        401
    ) {
        resetAntiforgeryToken();

        notifyUnauthorized();
    }

    if (
        requiresAntiforgery &&
        response.status ===
        400
    ) {
        resetAntiforgeryToken();
    }

    if (!response.ok) {
        const message =
            await getApiErrorMessage(
                response
            );

        throw new ApiError(
            message,
            response.status
        );
    }

    if (
        response.status ===
        204
    ) {
        return undefined as T;
    }

    return (
        await response.json()
    ) as T;
}

export function resetAntiforgeryToken():
    void {
    antiforgeryToken =
        null;

    antiforgeryRequest =
        null;
}

function isUnsafeMethod(
    method: string
): boolean {
    return (
        method ===
        'POST' ||
        method ===
        'PUT' ||
        method ===
        'PATCH' ||
        method ===
        'DELETE'
    );
}

async function getAntiforgeryToken():
    Promise<string> {
    if (antiforgeryToken) {
        return antiforgeryToken;
    }

    if (antiforgeryRequest) {
        return antiforgeryRequest;
    }

    antiforgeryRequest =
        requestAntiforgeryToken();

    try {
        antiforgeryToken =
            await antiforgeryRequest;

        return antiforgeryToken;
    } finally {
        antiforgeryRequest =
            null;
    }
}

async function requestAntiforgeryToken():
    Promise<string> {
    const response =
        await fetch(
            `${API_BASE_URL}/api/auth/csrf`,
            {
                method:
                    'GET',

                credentials:
                    'include',
            }
        );

    if (!response.ok) {
        const message =
            await getApiErrorMessage(
                response
            );

        throw new ApiError(
            message,
            response.status
        );
    }

    const result =
        (
            await response.json()
        ) as AntiforgeryTokenResponse;

    if (
        !result.token ||
        result.token
            .trim()
            .length ===
        0
    ) {
        throw new Error(
            'The API did not return an antiforgery token.'
        );
    }

    return result.token;
}

function notifyUnauthorized():
    void {
    if (
        typeof window ===
        'undefined'
    ) {
        return;
    }

    window.dispatchEvent(
        new Event(
            AUTH_UNAUTHORIZED_EVENT
        )
    );
}

function normalizePath(
    path: string
): string {
    return path.startsWith(
        '/'
    )
        ? path
        : `/${path}`;
}

async function getApiErrorMessage(
    response: Response
): Promise<string> {
    const fallbackMessage =
        `Request failed with status ${response.status}` +
        `${response.statusText
            ? ` (${response.statusText})`
            : ''
        }.`;

    try {
        const problem =
            (
                await response.json()
            ) as ApiProblemDetails;

        if (problem.detail) {
            return problem.detail;
        }

        if (problem.errors) {
            const validationMessages =
                Object.values(
                    problem.errors
                )
                    .flat()
                    .filter(
                        (
                            message
                        ) =>
                            message
                                .trim()
                                .length >
                            0
                    );

            if (
                validationMessages
                    .length >
                0
            ) {
                return validationMessages
                    .join(
                        ' '
                    );
            }
        }

        if (problem.title) {
            return problem.title;
        }
    } catch {
        // The API response did not contain
        // a JSON problem-details body.
    }

    return fallbackMessage;
}
import {
    useState,
} from 'react';

import type {
    FormEvent,
} from 'react';

import {
    Link,
    useLocation,
    useNavigate,
} from 'react-router-dom';

import {
    useAuth,
} from '../contexts/AuthContext';

import '../styles/auth.css';

interface AuthLocationState {
    from?: {
        pathname: string;
        search: string;
        hash: string;
    };
}

function LoginPage() {
    const {
        login,
    } =
        useAuth();

    const navigate =
        useNavigate();

    const location =
        useLocation();

    const [
        email,
        setEmail,
    ] =
        useState('');

    const [
        password,
        setPassword,
    ] =
        useState('');

    const [
        rememberMe,
        setRememberMe,
    ] =
        useState(false);

    const [
        isSubmitting,
        setIsSubmitting,
    ] =
        useState(false);

    const [
        error,
        setError,
    ] =
        useState<string | null>(
            null
        );

    const destination =
        getDestination(
            location.state
        );

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        setError(
            null
        );

        setIsSubmitting(
            true
        );

        try {
            await login({
                email:
                    email.trim(),

                password,

                rememberMe,
            });

            navigate(
                destination,
                {
                    replace:
                        true,
                }
            );
        } catch (caughtError) {
            setError(
                getErrorMessage(
                    caughtError,
                    'Unable to sign in.'
                )
            );
        } finally {
            setIsSubmitting(
                false
            );
        }
    }

    return (
        <main className="auth-page">
            <section className="auth-card">
                <div className="auth-card__header">
                    <p className="auth-eyebrow">
                        Fitness Tracker
                    </p>

                    <h1>
                        Sign in
                    </h1>

                    <p>
                        Continue to your Workouts,
                        history, and Progress.
                    </p>
                </div>

                <form
                    className="auth-form"
                    onSubmit={
                        handleSubmit
                    }
                >
                    {error && (
                        <div
                            className="auth-error"
                            role="alert"
                        >
                            {error}
                        </div>
                    )}

                    <div className="auth-field">
                        <label htmlFor="login-email">
                            Email
                        </label>

                        <input
                            id="login-email"
                            type="email"
                            autoComplete="email"
                            required
                            value={
                                email
                            }
                            onChange={(
                                event
                            ) =>
                                setEmail(
                                    event
                                        .target
                                        .value
                                )
                            }
                            disabled={
                                isSubmitting
                            }
                        />
                    </div>

                    <div className="auth-field">
                        <label htmlFor="login-password">
                            Password
                        </label>

                        <input
                            id="login-password"
                            type="password"
                            autoComplete="current-password"
                            required
                            value={
                                password
                            }
                            onChange={(
                                event
                            ) =>
                                setPassword(
                                    event
                                        .target
                                        .value
                                )
                            }
                            disabled={
                                isSubmitting
                            }
                        />
                    </div>

                    <label className="auth-checkbox">
                        <input
                            type="checkbox"
                            checked={
                                rememberMe
                            }
                            onChange={(
                                event
                            ) =>
                                setRememberMe(
                                    event
                                        .target
                                        .checked
                                )
                            }
                            disabled={
                                isSubmitting
                            }
                        />

                        <span>
                            Keep me signed in
                        </span>
                    </label>

                    <button
                        type="submit"
                        className="auth-button auth-button--primary"
                        disabled={
                            isSubmitting
                        }
                    >
                        {isSubmitting
                            ? 'Signing in…'
                            : 'Sign In'}
                    </button>
                </form>

                <p className="auth-card__footer">
                    Need an account?{' '}
                    <Link
                        to="/register"
                        state={
                            location.state
                        }
                    >
                        Create one
                    </Link>
                </p>
            </section>
        </main>
    );
}

function getDestination(
    state: unknown
): string {
    const authState =
        state as
        | AuthLocationState
        | null;

    const from =
        authState?.from;

    if (!from) {
        return '/';
    }

    return (
        from.pathname +
        from.search +
        from.hash
    );
}

function getErrorMessage(
    error: unknown,
    fallback: string
): string {
    if (
        error instanceof Error &&
        error.message.trim()
            .length > 0
    ) {
        return error.message;
    }

    return fallback;
}

export default LoginPage;
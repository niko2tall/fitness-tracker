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

function RegisterPage() {
    const {
        register,
    } =
        useAuth();

    const navigate =
        useNavigate();

    const location =
        useLocation();

    const [
        displayName,
        setDisplayName,
    ] =
        useState('');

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
        confirmPassword,
        setConfirmPassword,
    ] =
        useState('');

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

        if (
            password !==
            confirmPassword
        ) {
            setError(
                'Passwords do not match.'
            );

            return;
        }

        setIsSubmitting(
            true
        );

        try {
            await register({
                displayName:
                    displayName.trim(),
                email:
                    email.trim(),
                password,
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
                    'Unable to create your account.'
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
                        Create an account
                    </h1>

                    <p>
                        Your training data will be
                        scoped to your own account.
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
                        <label htmlFor="register-name">
                            Display name
                        </label>

                        <input
                            id="register-name"
                            type="text"
                            autoComplete="name"
                            minLength={
                                2
                            }
                            maxLength={
                                100
                            }
                            required
                            value={
                                displayName
                            }
                            onChange={(
                                event
                            ) =>
                                setDisplayName(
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
                        <label htmlFor="register-email">
                            Email
                        </label>

                        <input
                            id="register-email"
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
                        <label htmlFor="register-password">
                            Password
                        </label>

                        <input
                            id="register-password"
                            type="password"
                            autoComplete="new-password"
                            minLength={
                                8
                            }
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

                        <p className="auth-field__hint">
                            At least 8 characters with
                            an uppercase letter,
                            lowercase letter, number,
                            and special character.
                        </p>
                    </div>

                    <div className="auth-field">
                        <label htmlFor="register-confirm-password">
                            Confirm password
                        </label>

                        <input
                            id="register-confirm-password"
                            type="password"
                            autoComplete="new-password"
                            minLength={
                                8
                            }
                            required
                            value={
                                confirmPassword
                            }
                            onChange={(
                                event
                            ) =>
                                setConfirmPassword(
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

                    <button
                        type="submit"
                        className="auth-button auth-button--primary"
                        disabled={
                            isSubmitting
                        }
                    >
                        {isSubmitting
                            ? 'Creating account…'
                            : 'Create Account'}
                    </button>
                </form>

                <p className="auth-card__footer">
                    Already have an account?{' '}
                    <Link
                        to="/login"
                        state={
                            location.state
                        }
                    >
                        Sign in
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

export default RegisterPage;

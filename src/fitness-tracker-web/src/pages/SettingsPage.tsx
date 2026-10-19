import {
    type FormEvent,
    useEffect,
    useState,
} from 'react';

import {
    useAuth,
} from '../contexts/AuthContext';

import {
    getProfile,
    updateProfile,
} from '../services/profileApi';

import type {
    DistanceUnit,
    WeightUnit,
} from '../types/auth';

import type {
    UserProfile,
} from '../types/profile';

import '../styles/settings.css';

function SettingsPage() {
    const {
        refreshSession,
    } =
        useAuth();

    const [
        profile,
        setProfile,
    ] =
        useState<UserProfile | null>(
            null
        );

    const [
        displayName,
        setDisplayName,
    ] =
        useState('');

    const [
        preferredWeightUnit,
        setPreferredWeightUnit,
    ] =
        useState<WeightUnit>(
            'Kilograms'
        );

    const [
        preferredDistanceUnit,
        setPreferredDistanceUnit,
    ] =
        useState<DistanceUnit>(
            'Kilometers'
        );

    const [
        isLoading,
        setIsLoading,
    ] =
        useState(true);

    const [
        isSaving,
        setIsSaving,
    ] =
        useState(false);

    const [
        error,
        setError,
    ] =
        useState<string | null>(
            null
        );

    const [
        successMessage,
        setSuccessMessage,
    ] =
        useState<string | null>(
            null
        );

    useEffect(() => {
        const controller =
            new AbortController();

        async function loadProfile() {
            setIsLoading(true);
            setError(null);

            try {
                const result =
                    await getProfile(
                        controller.signal
                    );

                setProfile(result);
                setDisplayName(
                    result.displayName
                );

                setPreferredWeightUnit(
                    result.preferredWeightUnit
                );

                setPreferredDistanceUnit(
                    result.preferredDistanceUnit
                );
            } catch (caughtError) {
                if (
                    caughtError instanceof
                    DOMException &&
                    caughtError.name ===
                    'AbortError'
                ) {
                    return;
                }

                setError(
                    getErrorMessage(
                        caughtError,
                        'Unable to load your profile.'
                    )
                );
            } finally {
                if (
                    !controller.signal.aborted
                ) {
                    setIsLoading(false);
                }
            }
        }

        void loadProfile();

        return () => {
            controller.abort();
        };
    }, []);

    async function handleSubmit(
        event:
            FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        setError(null);
        setSuccessMessage(null);

        const normalizedName =
            displayName.trim();

        if (
            normalizedName.length <
            2
        ) {
            setError(
                'Display name must contain at least 2 characters.'
            );

            return;
        }

        setIsSaving(true);

        try {
            const updatedProfile =
                await updateProfile({
                    displayName:
                        normalizedName,

                    preferredWeightUnit,

                    preferredDistanceUnit,
                });

            setProfile(
                updatedProfile
            );

            setDisplayName(
                updatedProfile.displayName
            );

            setPreferredWeightUnit(
                updatedProfile
                    .preferredWeightUnit
            );

            setPreferredDistanceUnit(
                updatedProfile
                    .preferredDistanceUnit
            );

            await refreshSession();

            setSuccessMessage(
                'Settings saved.'
            );
        } catch (caughtError) {
            setError(
                getErrorMessage(
                    caughtError,
                    'Unable to save your settings.'
                )
            );
        } finally {
            setIsSaving(false);
        }
    }

    if (isLoading) {
        return (
            <main className= "settings-page" >
            <section className="settings-card" >
                <p className="settings-eyebrow" >
                    Account
                    </p>

                    <h1>
        Settings
            </h1>

            <p>
                        Loading your preferences…
        </p>
            </section>
            </main>
        );
    }

    if (
        !profile &&
        error
    ) {
        return (
            <main className= "settings-page" >
            <section className="settings-card" >
                <p className="settings-eyebrow" >
                    Account
                    </p>

                    <h1>
        Settings
            </h1>

            < div
        className = "settings-message settings-message--error"
        role = "alert"
            >
        { error }
            </div>
            </section>
            </main>
        );
    }

    return (
        <main className= "settings-page" >
        <div className="settings-page__inner" >
            <header className="settings-page__header" >
                <p className="settings-eyebrow" >
                    Account
                    </p>

                    <h1>
    Settings
        </h1>

        <p>
                        Manage your profile and choose
                        how training data is entered
                        and displayed.
                    </p>
        </header>

        < form
    className = "settings-form"
    onSubmit = {
        handleSubmit
    }
        >
        <section className="settings-card" >
            <div className="settings-card__header" >
                <h2>
                Profile
                </h2>

                <p>
                                Basic information for
                                your Fitness Tracker
                                account.
                            </p>
            </div>

            < div className = "settings-field" >
                <label htmlFor="settings-display-name" >
                    Display name
                        </label>

                        < input
    id = "settings-display-name"
    type = "text"
    minLength = {
        2
                                }
    maxLength = {
        100
                                }
    autoComplete = "name"
    required
    value = {
        displayName
    }
    disabled = {
        isSaving
    }
    onChange = {(
        event
    ) =>
    setDisplayName(
        event
            .target
            .value
    )
}
                            />
    </div>

    < div className = "settings-field" >
        <label htmlFor="settings-email" >
            Email
            </label>

            < input
id = "settings-email"
type = "email"
value = {
    profile?.email ??
    ''
                                }
disabled
readOnly
    />

    <small>
    Email changes are
                                handled separately
                                from profile
preferences.
                            </small>
    </div>
    </section>

    < section className = "settings-card" >
        <div className="settings-card__header" >
            <h2>
            Units
            </h2>

            <p>
                                Choose how weights
                                and distances appear
while using the app.
                            </p>
    </div>

    < fieldset className = "settings-choice-group" >
        <legend>
        Preferred weight unit
            </legend>

            < label className = "settings-choice" >
                <input
                                    type="radio"
name = "weight-unit"
value = "Kilograms"
checked = {
    preferredWeightUnit ===
    'Kilograms'
                                    }
disabled = {
    isSaving
}
onChange = {() =>
setPreferredWeightUnit(
    'Kilograms'
)
                                    }
                                />

    < span >
    <strong>
    Kilograms
    </strong>

    <small>
                                        Display and enter
weights in kg.
                                    </small>
    </span>
    </label>

    < label className = "settings-choice" >
        <input
                                    type="radio"
name = "weight-unit"
value = "Pounds"
checked = {
    preferredWeightUnit ===
    'Pounds'
                                    }
disabled = {
    isSaving
}
onChange = {() =>
setPreferredWeightUnit(
    'Pounds'
)
                                    }
                                />

    < span >
    <strong>
    Pounds
    </strong>

    <small>
                                        Display and enter
weights in lb.
                                    </small>
    </span>
    </label>
    </fieldset>

    < fieldset className = "settings-choice-group" >
        <legend>
        Preferred distance unit
            </legend>

            < label className = "settings-choice" >
                <input
                                    type="radio"
name = "distance-unit"
value = "Kilometers"
checked = {
    preferredDistanceUnit ===
    'Kilometers'
                                    }
disabled = {
    isSaving
}
onChange = {() =>
setPreferredDistanceUnit(
    'Kilometers'
)
                                    }
                                />

    < span >
    <strong>
    Kilometers
    </strong>

    <small>
                                        Display and enter
distance in km.
                                    </small>
    </span>
    </label>

    < label className = "settings-choice" >
        <input
                                    type="radio"
name = "distance-unit"
value = "Miles"
checked = {
    preferredDistanceUnit ===
    'Miles'
                                    }
disabled = {
    isSaving
}
onChange = {() =>
setPreferredDistanceUnit(
    'Miles'
)
                                    }
                                />

    < span >
    <strong>
    Miles
    </strong>

    <small>
                                        Display and enter
distance in mi.
                                    </small>
    </span>
    </label>
    </fieldset>
    </section>

{
    error && (
        <div
                            className="settings-message settings-message--error"
    role = "alert"
        >
    { error }
        </div>
                    )
}

{
    successMessage && (
        <div
                            className="settings-message settings-message--success"
    role = "status"
        >
    { successMessage }
        </div>
                    )
}

<div className="settings-actions" >
    <button
                            type="submit"
className = "settings-save-button"
disabled = {
    isSaving
}
    >
{
    isSaving
    ? 'Saving…'
        : 'Save Changes'
}
    </button>
    </div>
    </form>
    </div>
    </main>
    );
}

function getErrorMessage(
    error: unknown,
    fallback: string
): string {
    if (
        error instanceof Error &&
        error.message
            .trim()
            .length >
        0
    ) {
        return error.message;
    }

    return fallback;
}

export default SettingsPage;
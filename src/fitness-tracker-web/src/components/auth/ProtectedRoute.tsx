import {
    Navigate,
    Outlet,
    useLocation,
} from 'react-router-dom';

import {
    useAuth,
} from '../../contexts/AuthContext';

function ProtectedRoute() {
    const {
        status,
        error,
        refreshSession,
    } =
        useAuth();

    const location =
        useLocation();

    if (
        status ===
        'loading'
    ) {
        return (
            <main className="auth-status-page">
                <section className="auth-status-card">
                    <p className="auth-eyebrow">
                        Fitness Tracker
                    </p>

                    <h1>
                        Checking your session
                    </h1>

                    <p>
                        Confirming that you are
                        signed in.
                    </p>
                </section>
            </main>
        );
    }

    if (
        status ===
        'error'
    ) {
        return (
            <main className="auth-status-page">
                <section className="auth-status-card">
                    <p className="auth-eyebrow">
                        Fitness Tracker
                    </p>

                    <h1>
                        Unable to check your session
                    </h1>

                    <p>
                        {error ??
                            'The authentication service could not be reached.'}
                    </p>

                    <button
                        type="button"
                        className="auth-button auth-button--primary"
                        onClick={() =>
                            void refreshSession()
                        }
                    >
                        Try Again
                    </button>
                </section>
            </main>
        );
    }

    if (
        status ===
        'anonymous'
    ) {
        return (
            <Navigate
                to="/login"
                replace
                state={{
                    from:
                        location,
                }}
            />
        );
    }

    return <Outlet />;
}

export default ProtectedRoute;
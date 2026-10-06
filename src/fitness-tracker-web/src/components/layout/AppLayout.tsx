import {
    useState,
} from 'react';

import {
    NavLink,
    Outlet,
    useNavigate,
} from 'react-router-dom';

import {
    useAuth,
} from '../../contexts/AuthContext';

import '../../styles/auth.css';

function AppLayout() {
    const {
        user,
        logout,
    } =
        useAuth();

    const navigate =
        useNavigate();

    const [
        isLoggingOut,
        setIsLoggingOut,
    ] =
        useState(false);

    const [
        logoutError,
        setLogoutError,
    ] =
        useState<string | null>(
            null
        );

    async function handleLogout() {
        setLogoutError(
            null
        );

        setIsLoggingOut(
            true
        );

        try {
            await logout();

            navigate(
                '/login',
                {
                    replace:
                        true,
                }
            );
        } catch (caughtError) {
            setLogoutError(
                caughtError instanceof Error
                    ? caughtError.message
                    : 'Unable to sign out.'
            );
        } finally {
            setIsLoggingOut(
                false
            );
        }
    }

    return (
        <>
            <header className="app-navigation">
                <div className="app-navigation__inner">
                    <NavLink
                        to="/"
                        className="app-navigation__brand"
                    >
                        Fitness Tracker
                    </NavLink>

                    <div className="app-navigation__right">
                        <nav
                            className="app-navigation__links"
                            aria-label="Main navigation"
                        >
                            <NavLink
                                to="/"
                                end
                                className={({ isActive }) =>
                                    isActive
                                        ? 'app-navigation__link app-navigation__link--active'
                                        : 'app-navigation__link'
                                }
                            >
                                Dashboard
                            </NavLink>

                            <NavLink
                                to="/exercises"
                                className={({ isActive }) =>
                                    isActive
                                        ? 'app-navigation__link app-navigation__link--active'
                                        : 'app-navigation__link'
                                }
                            >
                                Exercises
                            </NavLink>

                            <NavLink
                                to="/workouts"
                                className={({ isActive }) =>
                                    isActive
                                        ? 'app-navigation__link app-navigation__link--active'
                                        : 'app-navigation__link'
                                }
                            >
                                Workouts
                            </NavLink>
                        </nav>

                        <div className="app-navigation__account">
                            <div className="app-navigation__identity">
                                <strong>
                                    {user?.displayName ??
                                        'Account'}
                                </strong>

                                <span>
                                    {user?.email ??
                                        ''}
                                </span>
                            </div>

                            <button
                                type="button"
                                className="app-navigation__logout"
                                onClick={() =>
                                    void handleLogout()
                                }
                                disabled={
                                    isLoggingOut
                                }
                            >
                                {isLoggingOut
                                    ? 'Signing out…'
                                    : 'Sign Out'}
                            </button>
                        </div>
                    </div>
                </div>

                {logoutError && (
                    <div
                        className="app-navigation__error"
                        role="alert"
                    >
                        {logoutError}
                    </div>
                )}
            </header>

            <Outlet />
        </>
    );
}

export default AppLayout;
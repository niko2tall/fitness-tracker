import {
    Route,
    Routes,
} from 'react-router-dom';

import './App.css';
import './styles/auth.css';

import ProtectedRoute
    from './components/auth/ProtectedRoute';

import PublicOnlyRoute
    from './components/auth/PublicOnlyRoute';

import AppLayout
    from './components/layout/AppLayout';

import BodyMeasurementsPage
    from './pages/BodyMeasurementsPage';

import DashboardPage
    from './pages/DashboardPage';

import ExerciseHistoryPage
    from './pages/ExerciseHistoryPage';

import ExercisesPage
    from './pages/ExercisesPage';

import LoginPage
    from './pages/LoginPage';

import NotFoundPage
    from './pages/NotFoundPage';

import ProgressPage
    from './pages/ProgressPage';

import RegisterPage
    from './pages/RegisterPage';

import WorkoutHistoryPage
    from './pages/WorkoutHistoryPage';

import WorkoutsPage
    from './pages/WorkoutsPage';

import WorkoutSessionPage
    from './pages/WorkoutSessionPage';

function App() {
    return (
        <Routes>
            <Route
                element={
                    <PublicOnlyRoute />
                }
            >
                <Route
                    path="/login"
                    element={
                        <LoginPage />
                    }
                />

                <Route
                    path="/register"
                    element={
                        <RegisterPage />
                    }
                />
            </Route>

            <Route
                element={
                    <ProtectedRoute />
                }
            >
                <Route
                    element={
                        <AppLayout />
                    }
                >
                    <Route
                        path="/"
                        element={
                            <DashboardPage />
                        }
                    />

                    <Route
                        path="/exercises"
                        element={
                            <ExercisesPage />
                        }
                    />

                    <Route
                        path="/workouts"
                        element={
                            <WorkoutsPage />
                        }
                    />

                    <Route
                        path="/workouts/:workoutId"
                        element={
                            <WorkoutSessionPage />
                        }
                    />

                    <Route
                        path="/history"
                        element={
                            <WorkoutHistoryPage />
                        }
                    />

                    <Route
                        path="/progress"
                        element={
                            <ProgressPage />
                        }
                    />

                    <Route
                        path="/progress/exercises/:exerciseId"
                        element={
                            <ExerciseHistoryPage />
                        }
                    />

                    <Route
                        path="/progress/body"
                        element={
                            <BodyMeasurementsPage />
                        }
                    />

                    <Route
                        path="*"
                        element={
                            <NotFoundPage />
                        }
                    />
                </Route>
            </Route>
        </Routes>
    );
}

export default App;
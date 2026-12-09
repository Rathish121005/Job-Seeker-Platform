
import { useEffect, useState } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';

import { AuthProvider, DASHBOARD_ROUTE, useAuth } from './context/AuthContext';

import Landing from './pages/Landing';
import Signup from './pages/Signup';
import Login from './pages/Login';
import VerifyOTP from './pages/VerifyOTP';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';

import Onboarding from './pages/Onboarding';
import Profile from './pages/Profile';
import EditProfile from './pages/EditProfile';

import JobDashboard from './pages/JobDashboard';
import JobDetails from './pages/JobDetails';
import SavedJobs from './pages/SavedJobs';
import MyApplications from './pages/MyApplications';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Loader from './components/Loader';
import Button from './components/Button';
import Alert from './components/Alert';
import { MotionProvider } from './components/motion/MotionPrimitives';

import { getProfile } from './services/profileService';
import { extractApiError } from './services/api';

/**
 * Protects private routes using live session state.
 */
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <Loader fullScreen message="Verifying your session..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

/**
 * Redirects authenticated users away from guest-only pages.
 */
const GuestOnlyRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <Loader fullScreen message="Checking session..." />;
  }

  if (isAuthenticated) {
    return <Navigate to={DASHBOARD_ROUTE} replace />;
  }

  return children;
};

/**
 * Checks whether the user has completed their profile.
 */
const ProfileCompletionGate = ({ children }) => {
  const [status, setStatus] = useState('checking');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let active = true;

    getProfile()
      .then((response) => {
        const profile = response?.data?.profile;

        if (!profile) {
          throw new Error('The profile response did not contain a profile.');
        }

        if (active) {
          setStatus(profile.isProfileComplete ? 'complete' : 'incomplete');
        }
      })
      .catch((error) => {
        const apiError = extractApiError(error);

        if (!active) return;

        if (apiError.status === 404) {
          setStatus('incomplete');
        } else {
          setErrorMessage(apiError.message);
          setStatus('error');
        }
      });

    return () => {
      active = false;
    };
  }, []);

  if (status === 'checking') {
    return <Loader fullScreen message="Checking your profile..." />;
  }

  if (status === 'incomplete') {
    return <Navigate to="/onboarding" replace />;
  }

  if (status === 'error') {
    return (
      <div className="min-h-screen flex flex-col bg-[#FDFBF7]">
        <Navbar />

        <main className="flex-1 flex items-center justify-center px-4 py-12">
          <div className="auth-card max-w-lg w-full space-y-4">
            <Alert
              type="error"
              message={`Unable to verify your profile: ${errorMessage}`}
            />

            <Button
              type="button"
              variant="secondary"
              onClick={() => window.location.reload()}
            >
              Retry
            </Button>
          </div>
        </main>

        <Footer />
      </div>
    );
  }

  return children;
};

const App = () => {
  return (
    <MotionProvider>
      <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Landing />} />

          <Route
            path="/signup"
            element={
              <GuestOnlyRoute>
                <Signup />
              </GuestOnlyRoute>
            }
          />

          <Route
            path="/login"
            element={
              <GuestOnlyRoute>
                <Login />
              </GuestOnlyRoute>
            }
          />

          <Route path="/verify-otp" element={<VerifyOTP />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          {/* Public Job Search Routes */}
          <Route path="/jobs" element={<JobDashboard />} />
          <Route path="/jobs/:id" element={<JobDetails />} />

          {/* Protected Profile Routes */}
          <Route
            path="/onboarding"
            element={
              <ProtectedRoute>
                <Onboarding />
              </ProtectedRoute>
            }
          />

          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />

          <Route
            path="/profile/edit"
            element={
              <ProtectedRoute>
                <EditProfile />
              </ProtectedRoute>
            }
          />

          {/* Protected Main Dashboard */}
          <Route
            path={DASHBOARD_ROUTE}
            element={
              <ProtectedRoute>
                <ProfileCompletionGate>
                  <JobDashboard />
                </ProfileCompletionGate>
              </ProtectedRoute>
            }
          />

          {/* Protected Job Management Routes */}
          <Route
            path="/saved-jobs"
            element={
              <ProtectedRoute>
                <SavedJobs />
              </ProtectedRoute>
            }
          />

          <Route
            path="/applications"
            element={
              <ProtectedRoute>
                <MyApplications />
              </ProtectedRoute>
            }
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
    </MotionProvider>
  );
};

export default App;

import { useEffect, useState } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { CheckCircle2, LogOut } from 'lucide-react';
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
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Loader from './components/Loader';
import Button from './components/Button';
import Alert from './components/Alert';
import { getProfile } from './services/profileService';
import { extractApiError } from './services/api';

/**
 * Protects private routes using live session state verified by GET /api/auth/me.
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
 * Redirects already-authenticated users away from guest-only auth forms.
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
 * Sends authenticated users without a complete profile to onboarding before
 * they enter the dashboard. Profile API failures remain visible instead of
 * silently treating a server error as a missing profile.
 */
const ProfileCompletionGate = ({ children }) => {
  const [status, setStatus] = useState('checking');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let active = true;
    getProfile()
      .then((response) => {
        const profile = response?.data?.profile;
        if (!profile) throw new Error('The profile response did not contain a profile.');
        if (active) setStatus(profile.isProfileComplete ? 'complete' : 'incomplete');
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
      <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
        <Navbar />
        <main className="flex-1 flex items-center justify-center px-4 py-12">
          <div className="auth-card max-w-lg w-full space-y-4">
            <Alert type="error" message={`Unable to verify your profile: ${errorMessage}`} />
            <Button type="button" variant="secondary" onClick={() => window.location.reload()}>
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

/**
 * TEAM INTEGRATION PLACEHOLDER:
 * Replace this component with Member 2 / Member 3's Dashboard component when integrating.
 * Kept minimal so Member 1's authentication & /api/auth/me flow can be tested independently.
 */
const DashboardIntegrationHandoff = () => {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="auth-card max-w-lg w-full space-y-5 text-center">
          <div className="w-12 h-12 rounded-[12px] bg-[#F0FDF4] border border-[#BBF7D0] text-[#16A34A] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h1 className="text-[24px] font-bold text-[#0F172A]">
            Authentication Verified
          </h1>
          <p className="text-[14px] text-[#64748B] leading-relaxed">
            Welcome, <strong className="text-[#0F172A]">{user?.name}</strong> ({user?.email}).
            Your JWT session is active via <code className="text-[#2563EB]">/api/auth/me</code>.
            This route (<code className="text-[#2563EB]">{DASHBOARD_ROUTE}</code>) is reserved
            for the team&apos;s Dashboard module.
          </p>
          <div className="pt-2">
            <Link to="/profile" className="inline-flex">
              <Button variant="outline">View Profile Details</Button>
            </Link>
            <Button variant="secondary" onClick={logout}>
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </Button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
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
          <Route
            path={DASHBOARD_ROUTE}
            element={
              <ProtectedRoute>
                <ProfileCompletionGate>
                  <DashboardIntegrationHandoff />
                </ProfileCompletionGate>
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;

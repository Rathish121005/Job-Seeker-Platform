import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { CheckCircle2, LogOut } from 'lucide-react';
import { AuthProvider, DASHBOARD_ROUTE, useAuth } from './context/AuthContext';
import Landing from './pages/Landing';
import Signup from './pages/Signup';
import Login from './pages/Login';
import VerifyOTP from './pages/VerifyOTP';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Loader from './components/Loader';
import Button from './components/Button';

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
            path={DASHBOARD_ROUTE}
            element={
              <ProtectedRoute>
                <DashboardIntegrationHandoff />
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

import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Lock, Mail, Sparkles } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Button from '../components/Button';
import Input from '../components/Input';
import Alert from '../components/Alert';
import { MilestoneOrbBadge } from '../components/illustrations/CareerIllustrations';
import { PageTransition } from '../components/motion/MotionPrimitives';
import authService, { EMAIL_REGEX } from '../services/authService';
import { extractApiError } from '../services/api';
import { DASHBOARD_ROUTE, useAuth } from '../context/AuthContext';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { setAuthenticatedUser } = useAuth();

  const [formData, setFormData] = useState({
    email: location.state?.email || '',
    password: '',
    rememberMe: false,
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [alert, setAlert] = useState(
    location.state?.successMessage
      ? { type: 'success', message: location.state.successMessage }
      : null
  );
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const errors = {};
    const trimmedEmail = formData.email.trim();
    if (!trimmedEmail) {
      errors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!formData.password) {
      errors.password = 'Password is required.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    setAlert(null);
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAlert(null);

    if (!validate()) return;

    setLoading(true);
    try {
      const normalizedEmail = formData.email.trim().toLowerCase();
      const response = await authService.login({
        email: normalizedEmail,
        password: formData.password,
        rememberMe: formData.rememberMe,
      });

      if (response?.success && response?.user) {
        setAuthenticatedUser(response.user);
        const redirectTarget = location.state?.from?.pathname || DASHBOARD_ROUTE;
        navigate(redirectTarget, { replace: true });
      }
    } catch (error) {
      const parsed = extractApiError(error);
      if (parsed.data?.requiresVerification && parsed.data?.email) {
        sessionStorage.setItem('jsp_pending_verify_email', parsed.data.email);
      }

      setAlert({
        type: 'error',
        message: parsed.message,
        requiresVerification: Boolean(parsed.data?.requiresVerification),
        email: parsed.data?.email || formData.email.trim().toLowerCase(),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#FDFBF7] via-[#F5F3FF] to-[#FFF1F2]/70 relative overflow-x-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-20 -left-24 w-80 h-80 rounded-full bg-[#A78BFA]/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-10 -right-24 w-80 h-80 rounded-full bg-[#FDBA74]/25 blur-3xl"
      />
      <Navbar />

      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-10 sm:py-14">
        <PageTransition className="w-full max-w-md space-y-6">
          <div className="text-center space-y-2.5">
            <MilestoneOrbBadge icon={Sparkles} />
            <h1 className="font-display text-[28px] sm:text-[34px] font-extrabold text-[#1A103D] tracking-tight pt-1">
              Welcome Back
            </h1>
            <p className="text-[14px] sm:text-[15px] text-[#5E547A]">
              Your next opportunity is waiting — sign in to continue your journey.
            </p>
          </div>

          <div className="auth-card space-y-5">
            {alert && (
              <Alert
                type={alert.type}
                message={alert.message}
                onClose={() => setAlert(null)}
                action={
                  alert.requiresVerification && (
                    <Link
                      to="/verify-otp"
                      state={{ email: alert.email }}
                      className="inline-flex items-center text-[13px] font-semibold text-[#7C3AED] hover:underline"
                    >
                      Verify Email Now &rarr;
                    </Link>
                  )
                }
              />
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <Input
                name="email"
                label="Email Address"
                type="email"
                icon={Mail}
                placeholder="john@example.com"
                value={formData.email}
                onChange={handleChange}
                error={fieldErrors.email}
                autoComplete="email"
                required
              />

              <Input
                name="password"
                label="Password"
                type="password"
                icon={Lock}
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                error={fieldErrors.password}
                autoComplete="current-password"
                required
              />

              <div className="flex items-center justify-between pt-1">
                <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    name="rememberMe"
                    checked={formData.rememberMe}
                    onChange={handleChange}
                    className="w-4 h-4 rounded border-[#E7E0F5] text-[#7C3AED] focus:ring-[#7C3AED]"
                  />
                  <span className="text-[14px] text-[#5E547A]">
                    Remember me for 7 days
                  </span>
                </label>

                <Link
                  to="/forgot-password"
                  className="text-[14px] font-semibold text-[#7C3AED] hover:text-[#6D28D9] hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  fullWidth
                  loading={loading}
                >
                  Login
                </Button>
              </div>
            </form>

            <div className="pt-4 border-t border-[#E7E0F5] text-center text-[14px] text-[#5E547A]">
              Don&apos;t have an account?{' '}
              <Link
                to="/signup"
                className="font-semibold text-[#7C3AED] hover:text-[#6D28D9] hover:underline"
              >
                Sign Up
              </Link>
            </div>
          </div>
        </PageTransition>
      </main>

      <Footer />
    </div>
  );
};

export default Login;

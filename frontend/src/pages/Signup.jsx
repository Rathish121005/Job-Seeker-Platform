import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, Lock, Mail, User, UserPlus } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Button from '../components/Button';
import Input from '../components/Input';
import Alert from '../components/Alert';
import { MilestoneOrbBadge } from '../components/illustrations/CareerIllustrations';
import { PageTransition } from '../components/motion/MotionPrimitives';
import authService, {
  EMAIL_REGEX,
  PASSWORD_CHECKS,
  validatePassword,
} from '../services/authService';
import { extractApiError } from '../services/api';

const Signup = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiAlert, setApiAlert] = useState(null);
  const [loading, setLoading] = useState(false);

  const validateField = (name, value, currentValues = formData) => {
    switch (name) {
      case 'name': {
        const trimmed = value.trim();
        if (!trimmed) return 'Full name is required.';
        if (trimmed.length < 2) return 'Full name must be at least 2 characters.';
        if (trimmed.length > 100) return 'Full name cannot exceed 100 characters.';
        return '';
      }
      case 'email': {
        const trimmed = value.trim();
        if (!trimmed) return 'Email address is required.';
        if (!EMAIL_REGEX.test(trimmed)) return 'Please enter a valid email address.';
        return '';
      }
      case 'password': {
        if (!value) return 'Password is required.';
        const { isValid, firstError } = validatePassword(value);
        return isValid ? '' : firstError;
      }
      case 'confirmPassword': {
        if (!value) return 'Please confirm your password.';
        if (value !== currentValues.password) return 'Passwords do not match.';
        return '';
      }
      default:
        return '';
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const updated = { ...formData, [name]: value };
    setFormData(updated);
    setApiAlert(null);

    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({
        ...prev,
        [name]: validateField(name, value, updated),
      }));
    }

    if (name === 'password' && updated.confirmPassword) {
      setFieldErrors((prev) => ({
        ...prev,
        confirmPassword:
          updated.confirmPassword !== value ? 'Passwords do not match.' : '',
      }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setFieldErrors((prev) => ({
      ...prev,
      [name]: validateField(name, value),
    }));
  };

  const validateAll = () => {
    const errors = {
      name: validateField('name', formData.name),
      email: validateField('email', formData.email),
      password: validateField('password', formData.password),
      confirmPassword: validateField('confirmPassword', formData.confirmPassword),
    };
    setFieldErrors(errors);
    return !Object.values(errors).some(Boolean);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiAlert(null);

    if (!validateAll()) {
      return;
    }

    setLoading(true);
    try {
      const normalizedEmail = formData.email.trim().toLowerCase();
      const response = await authService.signup({
        name: formData.name.trim(),
        email: normalizedEmail,
        password: formData.password,
      });

      sessionStorage.setItem('jsp_pending_verify_email', normalizedEmail);

      setApiAlert({
        type: 'success',
        message:
          response.message ||
          'Account created! Redirecting to email verification...',
      });

      setTimeout(() => {
        navigate('/verify-otp', {
          state: {
            email: normalizedEmail,
            message: response.message,
            cooldownSeconds: response.cooldownSeconds || 60,
          },
        });
      }, 600);
    } catch (error) {
      const parsed = extractApiError(error);
      if (parsed.data?.requiresVerification && parsed.data?.email) {
        sessionStorage.setItem('jsp_pending_verify_email', parsed.data.email);
      }
      setApiAlert({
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
            <MilestoneOrbBadge icon={UserPlus} />
            <h1 className="font-display text-[28px] sm:text-[34px] font-extrabold text-[#1A103D] tracking-tight pt-1">
              Create Your Account
            </h1>
            <p className="text-[14px] sm:text-[15px] text-[#5E547A]">
              Take the first step toward your dream career today.
            </p>
          </div>

          <div className="auth-card space-y-5">
            {apiAlert && (
              <Alert
                type={apiAlert.type}
                message={apiAlert.message}
                onClose={() => setApiAlert(null)}
                action={
                  apiAlert.requiresVerification && (
                    <Link
                      to="/verify-otp"
                      state={{ email: apiAlert.email }}
                      className="inline-flex items-center text-[13px] font-semibold text-[#7C3AED] hover:underline"
                    >
                      Go to OTP Verification &rarr;
                    </Link>
                  )
                }
              />
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <Input
                name="name"
                label="Full Name"
                type="text"
                icon={User}
                placeholder="John Doe"
                value={formData.name}
                onChange={handleChange}
                onBlur={handleBlur}
                error={fieldErrors.name}
                autoComplete="name"
                required
              />

              <Input
                name="email"
                label="Email Address"
                type="email"
                icon={Mail}
                placeholder="john@example.com"
                value={formData.email}
                onChange={handleChange}
                onBlur={handleBlur}
                error={fieldErrors.email}
                autoComplete="email"
                required
              />

              <div>
                <Input
                  name="password"
                  label="Password"
                  type="password"
                  icon={Lock}
                  placeholder="Create a strong password"
                  value={formData.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={fieldErrors.password}
                  autoComplete="new-password"
                  required
                />

                {/* Live Password Strength Checklist */}
                <div className="mt-2.5 p-3.5 rounded-[12px] bg-[#FBF9FF] border border-[#E7E0F5] space-y-1.5">
                  <p className="text-[12px] font-bold text-[#5E547A]">
                    Password requirements:
                  </p>
                  <ul className="space-y-1">
                    {PASSWORD_CHECKS.map((rule) => {
                      const passed = rule.test(formData.password);
                      return (
                        <li
                          key={rule.id}
                          className={`flex items-center gap-2 text-[12px] transition-colors ${
                            passed ? 'text-[#10B981] font-semibold' : 'text-[#5E547A]'
                          }`}
                        >
                          <Check
                            className={`w-3.5 h-3.5 shrink-0 ${
                              passed ? 'text-[#10B981]' : 'text-[#C4B5FD]'
                            }`}
                          />
                          <span>{rule.label}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>

              <Input
                name="confirmPassword"
                label="Confirm Password"
                type="password"
                icon={Lock}
                placeholder="Re-enter your password"
                value={formData.confirmPassword}
                onChange={handleChange}
                onBlur={handleBlur}
                error={fieldErrors.confirmPassword}
                autoComplete="new-password"
                required
              />

              <div className="pt-2 space-y-3">
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  fullWidth
                  loading={loading}
                >
                  Create Account
                </Button>

                <Link to="/" className="block">
                  <Button
                    type="button"
                    variant="secondary"
                    size="md"
                    fullWidth
                    disabled={loading}
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back to Home</span>
                  </Button>
                </Link>
              </div>
            </form>

            <div className="pt-4 border-t border-[#E7E0F5] text-center text-[14px] text-[#5E547A]">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-semibold text-[#7C3AED] hover:text-[#6D28D9] hover:underline"
              >
                Login
              </Link>
            </div>
          </div>
        </PageTransition>
      </main>

      <Footer />
    </div>
  );
};

export default Signup;

import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, Lock, ShieldCheck } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Button from '../components/Button';
import Input from '../components/Input';
import Alert from '../components/Alert';
import { MilestoneOrbBadge } from '../components/illustrations/CareerIllustrations';
import { PageTransition } from '../components/motion/MotionPrimitives';
import authService, {
  PASSWORD_CHECKS,
  validatePassword,
} from '../services/authService';
import { extractApiError } from '../services/api';

const ResetPassword = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const resetToken = location.state?.resetToken || '';
  const email = location.state?.email || '';

  const [formData, setFormData] = useState({
    newPassword: '',
    confirmPassword: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [alert, setAlert] = useState(null);
  const [loading, setLoading] = useState(false);

  const validateField = (name, value, currentValues = formData) => {
    if (name === 'newPassword') {
      if (!value) return 'New password is required.';
      const { isValid, firstError } = validatePassword(value);
      return isValid ? '' : firstError;
    }
    if (name === 'confirmPassword') {
      if (!value) return 'Please confirm your new password.';
      if (value !== currentValues.newPassword) return 'Passwords do not match.';
      return '';
    }
    return '';
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const updated = { ...formData, [name]: value };
    setFormData(updated);
    setAlert(null);

    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({
        ...prev,
        [name]: validateField(name, value, updated),
      }));
    }

    if (name === 'newPassword' && updated.confirmPassword) {
      setFieldErrors((prev) => ({
        ...prev,
        confirmPassword:
          updated.confirmPassword !== value ? 'Passwords do not match.' : '',
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAlert(null);

    const errors = {
      newPassword: validateField('newPassword', formData.newPassword),
      confirmPassword: validateField('confirmPassword', formData.confirmPassword),
    };
    setFieldErrors(errors);

    if (Object.values(errors).some(Boolean)) return;

    setLoading(true);
    try {
      const response = await authService.resetPassword({
        resetToken,
        newPassword: formData.newPassword,
      });

      setAlert({
        type: 'success',
        message:
          response.message ||
          'Password reset successfully! Redirecting to login...',
      });

      setTimeout(() => {
        navigate('/login', {
          replace: true,
          state: {
            email,
            successMessage:
              'Your password has been updated. Please log in with your new password.',
          },
        });
      }, 900);
    } catch (error) {
      const parsed = extractApiError(error);
      setAlert({ type: 'error', message: parsed.message });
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
            <MilestoneOrbBadge icon={ShieldCheck} />
            <h1 className="font-display text-[28px] sm:text-[32px] font-extrabold text-[#1A103D] tracking-tight pt-1">
              Set New Password
            </h1>
            <p className="text-[14px] sm:text-[15px] text-[#5E547A]">
              Create a strong new password to secure your Job Seeker Platform account.
            </p>
          </div>

          <div className="flex items-center justify-center gap-2 text-[12px] font-semibold">
            <span className="px-3 py-1 rounded-full bg-[#EDE9FE] text-[#6D28D9]">
              1. Email
            </span>
            <span className="w-6 h-[1px] bg-[#E7E0F5]" />
            <span className="px-3 py-1 rounded-full bg-[#EDE9FE] text-[#6D28D9]">
              2. Verify OTP
            </span>
            <span className="w-6 h-[1px] bg-[#E7E0F5]" />
            <span className="px-3 py-1 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#9333EA] text-[#FFFFFF]">
              3. New Password
            </span>
          </div>

          <div className="auth-card space-y-5">
            {!resetToken ? (
              <div className="space-y-4 text-center">
                <Alert
                  type="error"
                  message="Password reset authorization is missing or has expired. Please verify your email via OTP first."
                />
                <Link to="/forgot-password" className="block">
                  <Button variant="primary" fullWidth>
                    Start Password Reset
                  </Button>
                </Link>
              </div>
            ) : (
              <>
                {alert && (
                  <Alert
                    type={alert.type}
                    message={alert.message}
                    onClose={() => setAlert(null)}
                  />
                )}

                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <div>
                    <Input
                      name="newPassword"
                      label="New Password"
                      type="password"
                      icon={Lock}
                      placeholder="Enter new strong password"
                      value={formData.newPassword}
                      onChange={handleChange}
                      error={fieldErrors.newPassword}
                      autoComplete="new-password"
                      required
                    />

                    <div className="mt-2.5 p-3.5 rounded-[12px] bg-[#FBF9FF] border border-[#E7E0F5] space-y-1.5">
                      <p className="text-[12px] font-bold text-[#5E547A]">
                        Password requirements:
                      </p>
                      <ul className="space-y-1">
                        {PASSWORD_CHECKS.map((rule) => {
                          const passed = rule.test(formData.newPassword);
                          return (
                            <li
                              key={rule.id}
                              className={`flex items-center gap-2 text-[12px] ${
                                passed
                                  ? 'text-[#10B981] font-semibold'
                                  : 'text-[#5E547A]'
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
                    label="Confirm New Password"
                    type="password"
                    icon={Lock}
                    placeholder="Re-enter your new password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    error={fieldErrors.confirmPassword}
                    autoComplete="new-password"
                    required
                  />

                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    fullWidth
                    loading={loading}
                  >
                    Reset Password
                  </Button>
                </form>
              </>
            )}

            <div className="pt-4 border-t border-[#E7E0F5] text-center">
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#5E547A] hover:text-[#1A103D]"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Login</span>
              </Link>
            </div>
          </div>
        </PageTransition>
      </main>

      <Footer />
    </div>
  );
};

export default ResetPassword;

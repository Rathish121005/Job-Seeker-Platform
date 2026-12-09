import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, KeyRound, Mail, RefreshCw } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Button from '../components/Button';
import Input from '../components/Input';
import Alert from '../components/Alert';
import { MilestoneOrbBadge } from '../components/illustrations/CareerIllustrations';
import { PageTransition } from '../components/motion/MotionPrimitives';
import authService, { EMAIL_REGEX } from '../services/authService';
import { extractApiError } from '../services/api';

const OTP_LENGTH = 6;
const DEFAULT_COOLDOWN = 60;

const ForgotPassword = () => {
  const navigate = useNavigate();

  // Step 1: Enter Email | Step 2: Verify Reset OTP
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [otpDigits, setOtpDigits] = useState(Array(OTP_LENGTH).fill(''));
  const [countdown, setCountdown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [alert, setAlert] = useState(null);

  const inputRefs = useRef([]);

  useEffect(() => {
    if (countdown <= 0) return undefined;
    const timer = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  useEffect(() => {
    if (step === 2 && inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, [step]);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setAlert(null);

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) {
      setEmailError('Registered email address is required.');
      return;
    }
    if (!EMAIL_REGEX.test(normalizedEmail)) {
      setEmailError('Please enter a valid email address.');
      return;
    }

    setEmailError('');
    setLoading(true);
    try {
      const response = await authService.forgotPassword({ email: normalizedEmail });
      setEmail(normalizedEmail);
      setCountdown(response.cooldownSeconds || DEFAULT_COOLDOWN);
      setOtpDigits(Array(OTP_LENGTH).fill(''));
      setStep(2);
      setAlert({
        type: 'info',
        message:
          response.message ||
          'If an account with that email exists, a password reset code has been sent.',
      });
    } catch (error) {
      const parsed = extractApiError(error);
      setAlert({ type: 'error', message: parsed.message });
    } finally {
      setLoading(false);
    }
  };

  const handleDigitChange = (index, value) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    const updated = [...otpDigits];
    updated[index] = digit;
    setOtpDigits(updated);
    setAlert(null);

    if (digit && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace') {
      if (otpDigits[index]) {
        const updated = [...otpDigits];
        updated[index] = '';
        setOtpDigits(updated);
      } else if (index > 0) {
        const updated = [...otpDigits];
        updated[index - 1] = '';
        setOtpDigits(updated);
        inputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedDigits = e.clipboardData
      .getData('text')
      .replace(/\D/g, '')
      .slice(0, OTP_LENGTH);
    if (!pastedDigits) return;

    const updated = Array(OTP_LENGTH).fill('');
    pastedDigits.split('').forEach((char, idx) => {
      updated[idx] = char;
    });
    setOtpDigits(updated);
    setAlert(null);

    const focusIndex = Math.min(pastedDigits.length, OTP_LENGTH - 1);
    inputRefs.current[focusIndex]?.focus();
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setAlert(null);

    const otpCode = otpDigits.join('');
    if (otpCode.length !== OTP_LENGTH) {
      setAlert({
        type: 'error',
        message: 'Please enter the complete 6-digit verification code.',
      });
      return;
    }

    setLoading(true);
    try {
      const response = await authService.verifyResetOTP({
        email,
        otp: otpCode,
      });

      if (response?.resetToken) {
        navigate('/reset-password', {
          state: {
            resetToken: response.resetToken,
            email,
          },
        });
      }
    } catch (error) {
      const parsed = extractApiError(error);
      setAlert({ type: 'error', message: parsed.message });
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setAlert(null);
    setResending(true);
    try {
      const response = await authService.forgotPassword({ email });
      setOtpDigits(Array(OTP_LENGTH).fill(''));
      setCountdown(response.cooldownSeconds || DEFAULT_COOLDOWN);
      setAlert({
        type: 'success',
        message: 'A new password reset code has been sent if the account exists.',
      });
      inputRefs.current[0]?.focus();
    } catch (error) {
      const parsed = extractApiError(error);
      setAlert({ type: 'error', message: parsed.message });
    } finally {
      setResending(false);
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
            <MilestoneOrbBadge icon={KeyRound} />
            <h1 className="font-display text-[28px] sm:text-[32px] font-extrabold text-[#1A103D] tracking-tight pt-1">
              {step === 1 ? 'Forgot Password?' : 'Verify Reset Code'}
            </h1>
            <p className="text-[14px] sm:text-[15px] text-[#5E547A]">
              {step === 1
                ? 'Enter your registered email address and we will send you a 6-digit verification code.'
                : `Enter the 6-digit reset code sent to ${email}.`}
            </p>
          </div>

          {/* Step Indicator */}
          <div className="flex items-center justify-center gap-2 text-[12px] font-semibold">
            <span
              className={`px-3 py-1 rounded-full ${
                step === 1
                  ? 'bg-gradient-to-r from-[#7C3AED] to-[#9333EA] text-[#FFFFFF]'
                  : 'bg-[#EDE9FE] text-[#6D28D9]'
              }`}
            >
              1. Email
            </span>
            <span className="w-6 h-[1px] bg-[#E7E0F5]" />
            <span
              className={`px-3 py-1 rounded-full ${
                step === 2
                  ? 'bg-gradient-to-r from-[#7C3AED] to-[#9333EA] text-[#FFFFFF]'
                  : 'bg-[#FFFFFF] border border-[#E7E0F5] text-[#5E547A]'
              }`}
            >
              2. Verify OTP
            </span>
            <span className="w-6 h-[1px] bg-[#E7E0F5]" />
            <span className="px-3 py-1 rounded-full bg-[#FFFFFF] border border-[#E7E0F5] text-[#5E547A]">
              3. New Password
            </span>
          </div>

          <div className="auth-card space-y-5">
            {alert && (
              <Alert
                type={alert.type}
                message={alert.message}
                onClose={() => setAlert(null)}
              />
            )}

            {step === 1 ? (
              <form onSubmit={handleSendOtp} noValidate className="space-y-4">
                <Input
                  name="email"
                  label="Registered Email Address"
                  type="email"
                  icon={Mail}
                  placeholder="john@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setEmailError('');
                    setAlert(null);
                  }}
                  error={emailError}
                  autoComplete="email"
                  required
                />

                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  fullWidth
                  loading={loading}
                >
                  Send OTP
                </Button>
              </form>
            ) : (
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-[12px] bg-[#FBF9FF] border border-[#E7E0F5]">
                  <div className="min-w-0">
                    <p className="text-[12px] text-[#5E547A]">Resetting password for</p>
                    <p className="text-[14px] font-semibold text-[#1A103D] truncate">
                      {email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setStep(1);
                      setAlert(null);
                    }}
                    className="text-[13px] font-semibold text-[#7C3AED] hover:underline shrink-0"
                  >
                    Change
                  </button>
                </div>

                <form onSubmit={handleVerifyOtp} className="space-y-5">
                  <div>
                    <label className="block text-[14px] font-semibold text-[#1A103D] mb-2.5 text-center">
                      Enter 6-Digit Reset Code
                    </label>
                    <div
                      className="grid grid-cols-6 gap-2 sm:gap-3"
                      onPaste={handlePaste}
                    >
                      {otpDigits.map((digit, index) => (
                        <input
                          key={index}
                          ref={(el) => {
                            inputRefs.current[index] = el;
                          }}
                          type="text"
                          inputMode="numeric"
                          maxLength={1}
                          value={digit}
                          onChange={(e) => handleDigitChange(index, e.target.value)}
                          onKeyDown={(e) => handleKeyDown(index, e)}
                          aria-label={`Reset OTP digit ${index + 1}`}
                          className="h-12 sm:h-14 w-full text-center text-[20px] font-bold text-[#1A103D] bg-[#FFFFFF] border border-[#E7E0F5] rounded-[12px] focus:outline-none focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/20 transition-all"
                        />
                      ))}
                    </div>
                  </div>

                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    fullWidth
                    loading={loading}
                  >
                    Verify
                  </Button>
                </form>

                <div className="pt-1 flex flex-col items-center gap-2.5">
                  <p className="text-[13px] text-[#5E547A]">
                    {countdown > 0 ? (
                      <>
                        Resend code in{' '}
                        <strong className="text-[#1A103D] tabular-nums">
                          00:{String(countdown).padStart(2, '0')}
                        </strong>
                      </>
                    ) : (
                      'Need a new reset code?'
                    )}
                  </p>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    fullWidth
                    loading={resending}
                    disabled={countdown > 0 || loading}
                    onClick={handleResendOtp}
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>
                      {countdown > 0 ? `Resend OTP (${countdown}s)` : 'Resend OTP'}
                    </span>
                  </Button>
                </div>
              </div>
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

export default ForgotPassword;

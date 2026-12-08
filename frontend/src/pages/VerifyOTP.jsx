import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, MailCheck, RefreshCw } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Button from '../components/Button';
import Input from '../components/Input';
import Alert from '../components/Alert';
import authService, { EMAIL_REGEX } from '../services/authService';
import { extractApiError } from '../services/api';

const OTP_LENGTH = 6;
const DEFAULT_COOLDOWN = 60;

const VerifyOTP = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const initialEmail =
    location.state?.email ||
    sessionStorage.getItem('jsp_pending_verify_email') ||
    '';

  const [email, setEmail] = useState(initialEmail);
  const [editingEmail, setEditingEmail] = useState(!initialEmail);
  const [otpDigits, setOtpDigits] = useState(Array(OTP_LENGTH).fill(''));
  const [countdown, setCountdown] = useState(
    initialEmail ? location.state?.cooldownSeconds || DEFAULT_COOLDOWN : 0
  );
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [alert, setAlert] = useState(
    location.state?.message
      ? { type: 'info', message: location.state.message }
      : null
  );
  const [isAlreadyVerified, setIsAlreadyVerified] = useState(false);

  const inputRefs = useRef([]);

  useEffect(() => {
    if (countdown <= 0) return undefined;
    const timer = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  useEffect(() => {
    if (!editingEmail && inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, [editingEmail]);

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

  const handleVerifySubmit = async (e) => {
    e.preventDefault();
    setAlert(null);

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !EMAIL_REGEX.test(normalizedEmail)) {
      setAlert({
        type: 'error',
        message: 'Please provide a valid registered email address.',
      });
      setEditingEmail(true);
      return;
    }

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
      const response = await authService.verifyEmailOTP({
        email: normalizedEmail,
        otp: otpCode,
      });

      sessionStorage.removeItem('jsp_pending_verify_email');

      setAlert({
        type: 'success',
        message:
          response.message || 'Email verified successfully! Redirecting to login...',
      });

      setTimeout(() => {
        navigate('/login', {
          state: {
            email: normalizedEmail,
            successMessage:
              'Your email has been verified. You can now log in to your account.',
          },
        });
      }, 900);
    } catch (error) {
      const parsed = extractApiError(error);
      const alreadyVerifiedMsg = parsed.message
        ?.toLowerCase()
        .includes('already verified');
      setIsAlreadyVerified(Boolean(alreadyVerifiedMsg));
      setAlert({
        type: 'error',
        message: parsed.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setAlert(null);
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !EMAIL_REGEX.test(normalizedEmail)) {
      setAlert({
        type: 'error',
        message: 'Please enter a valid email address before requesting a code.',
      });
      setEditingEmail(true);
      return;
    }

    setResending(true);
    try {
      const response = await authService.resendOTP({ email: normalizedEmail });
      sessionStorage.setItem('jsp_pending_verify_email', normalizedEmail);
      setOtpDigits(Array(OTP_LENGTH).fill(''));
      setCountdown(response.cooldownSeconds || DEFAULT_COOLDOWN);
      setAlert({
        type: 'success',
        message:
          response.message || 'A new 6-digit verification code has been sent.',
      });
      inputRefs.current[0]?.focus();
    } catch (error) {
      const parsed = extractApiError(error);
      if (parsed.data?.retryAfterSeconds) {
        setCountdown(parsed.data.retryAfterSeconds);
      }
      const alreadyVerifiedMsg = parsed.message
        ?.toLowerCase()
        .includes('already verified');
      setIsAlreadyVerified(Boolean(alreadyVerifiedMsg));
      setAlert({
        type: 'error',
        message: parsed.message,
      });
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 py-10 sm:py-14">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-[12px] bg-[#EFF6FF] border border-[#BFDBFE] text-[#2563EB] flex items-center justify-center mx-auto mb-3">
              <MailCheck className="w-6 h-6" />
            </div>
            <h1 className="text-[28px] sm:text-[32px] font-bold text-[#0F172A] tracking-tight">
              Verify Your Email Address
            </h1>
            <p className="text-[14px] sm:text-[15px] text-[#64748B]">
              We have sent a verification code to your registered email address.
            </p>
          </div>

          <div className="auth-card space-y-5">
            {alert && (
              <Alert
                type={alert.type}
                message={alert.message}
                onClose={() => setAlert(null)}
                action={
                  isAlreadyVerified && (
                    <Link
                      to="/login"
                      className="inline-flex items-center text-[13px] font-semibold text-[#2563EB] hover:underline"
                    >
                      Proceed to Login &rarr;
                    </Link>
                  )
                }
              />
            )}

            {/* Email Display / Edit Toggle */}
            {editingEmail ? (
              <div className="space-y-2">
                <Input
                  name="email"
                  label="Registered Email Address"
                  type="email"
                  placeholder="john@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                {EMAIL_REGEX.test(email.trim()) && (
                  <button
                    type="button"
                    onClick={() => setEditingEmail(false)}
                    className="text-[13px] font-semibold text-[#2563EB] hover:underline"
                  >
                    Done editing email
                  </button>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-[8px] bg-[#F8FAFC] border border-[#E2E8F0]">
                <div className="min-w-0">
                  <p className="text-[12px] text-[#64748B]">Verifying email</p>
                  <p className="text-[14px] font-semibold text-[#0F172A] truncate">
                    {email}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingEmail(true)}
                  className="text-[13px] font-semibold text-[#2563EB] hover:underline shrink-0"
                >
                  Change
                </button>
              </div>
            )}

            <form onSubmit={handleVerifySubmit} className="space-y-5">
              <div>
                <label className="block text-[14px] font-medium text-[#0F172A] mb-2.5 text-center">
                  Enter 6-Digit Verification Code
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
                      autoComplete={index === 0 ? 'one-time-code' : 'off'}
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleDigitChange(index, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(index, e)}
                      aria-label={`OTP digit ${index + 1}`}
                      className="h-12 sm:h-14 w-full text-center text-[20px] font-bold text-[#0F172A] bg-[#FFFFFF] border border-[#E2E8F0] rounded-[8px] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 transition-all"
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
                Verify OTP
              </Button>
            </form>

            {/* Resend OTP + Countdown */}
            <div className="pt-2 flex flex-col items-center gap-3">
              <div className="text-[14px] text-[#64748B]">
                {countdown > 0 ? (
                  <span>
                    Resend code available in{' '}
                    <strong className="text-[#0F172A] tabular-nums">
                      00:{String(countdown).padStart(2, '0')}
                    </strong>
                  </span>
                ) : (
                  <span>Didn&apos;t receive the verification code?</span>
                )}
              </div>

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

            <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-between text-[13px]">
              <Link
                to="/signup"
                className="inline-flex items-center gap-1.5 font-medium text-[#64748B] hover:text-[#0F172A]"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Sign Up</span>
              </Link>
              <Link
                to="/login"
                className="font-semibold text-[#2563EB] hover:underline"
              >
                Go to Login
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default VerifyOTP;

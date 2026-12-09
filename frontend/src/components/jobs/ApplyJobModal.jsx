import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, FileText, Mail, Sparkles, User, X } from 'lucide-react';
import Button from '../Button';
import Input from '../Input';
import Alert from '../Alert';
import applicationService from '../../services/applicationService';
import jobService from '../../services/jobService';
import { extractApiError } from '../../services/api';

/**
 * Job application modal displaying user's authenticated profile details,
 * compatible resume reference, cover letter validation, and real-time backend submission.
 */
const ApplyJobModal = ({ job, user, isOpen, onClose, onSuccess }) => {
  const [coverLetter, setCoverLetter] = useState('');
  const [phone, setPhone] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [resumeRef, setResumeRef] = useState('');
  const [profileResumeAvailable, setProfileResumeAvailable] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [alert, setAlert] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setCoverLetter('');
    setPhone(user?.phone || '');
    setPortfolioUrl('');
    setFieldErrors({});
    setAlert(null);

    let mounted = true;
    const loadProfileDefaults = async () => {
      try {
        const res = await jobService.getPreferences();
        if (mounted && res?.preferences?.resumeRef) {
          setProfileResumeAvailable(res.preferences.resumeRef);
          setResumeRef(res.preferences.resumeRef);
        } else if (mounted && (user?.resumeUrl || user?.resumeName)) {
          const ref = user.resumeUrl || user.resumeName;
          setProfileResumeAvailable(ref);
          setResumeRef(ref);
        }
      } catch {
        // Optional enhancement; ignore if preferences not loaded
      }
    };
    loadProfileDefaults();
    return () => {
      mounted = false;
    };
  }, [isOpen, user]);

  const jobId = job?.id || job?._id;

  const validate = () => {
    const errors = {};
    const trimmed = coverLetter.trim();
    if (!trimmed) {
      errors.coverLetter = 'Please enter a cover letter or application message.';
    } else if (trimmed.length < 20) {
      errors.coverLetter = 'Cover letter must be at least 20 characters.';
    } else if (trimmed.length > 2000) {
      errors.coverLetter = 'Cover letter cannot exceed 2000 characters.';
    }

    if (portfolioUrl.trim() && !/^https?:\/\/.+/i.test(portfolioUrl.trim())) {
      errors.portfolioUrl = 'Portfolio URL must start with http:// or https://';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAlert(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      const response = await applicationService.applyToJob(jobId, {
        coverLetter: coverLetter.trim(),
        phone: phone.trim(),
        portfolioUrl: portfolioUrl.trim(),
        resumeRef: resumeRef.trim(),
      });

      if (response?.success) {
        onSuccess?.(jobId, response.application);
        onClose();
      }
    } catch (error) {
      const parsed = extractApiError(error);
      setAlert({ type: 'error', message: parsed.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && job && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1A103D]/55 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="apply-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="w-full max-w-lg bg-[#FFFFFF] border border-[#E7E0F5] rounded-[24px] shadow-glow overflow-hidden max-h-[90vh] flex flex-col"
          >
            {/* Modal Header */}
            <div className="px-6 py-4 bg-gradient-to-r from-[#1A103D] to-[#2D1B69] text-white flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#FDBA74] mb-0.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Take Your Next Step</span>
                </div>
                <h2
                  id="apply-modal-title"
                  className="text-[18px] font-bold text-[#FFFFFF] truncate"
                >
                  Apply for {job.title}
                </h2>
                <p className="text-[13px] text-[#DDD6FE] truncate">
                  {job.company} &middot; {job.location}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close application modal"
                className="p-2 rounded-[10px] text-[#DDD6FE] hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
              {alert && (
                <Alert
                  type={alert.type}
                  message={alert.message}
                  onClose={() => setAlert(null)}
                />
              )}

              {/* Applicant Profile Summary */}
              <div className="p-4 rounded-[14px] bg-[#FBF9FF] border border-[#E7E0F5] space-y-2">
                <p className="text-[11.5px] font-bold uppercase tracking-wider text-[#7C3AED]">
                  Applicant Profile
                </p>
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-5 text-[14px] text-[#1A103D]">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <User className="w-4 h-4 text-[#7C3AED]" />
                    {user?.name}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[#5E547A]">
                    <Mail className="w-4 h-4 text-[#FB7185]" />
                    {user?.email}
                  </span>
                </div>

                {profileResumeAvailable ? (
                  <div className="pt-1 flex items-center gap-1.5 text-[13px] text-[#059669] font-semibold">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Profile resume attached: {profileResumeAvailable}</span>
                  </div>
                ) : (
                  <div className="pt-1 flex items-center gap-1.5 text-[12px] text-[#5E547A]">
                    <FileText className="w-4 h-4 shrink-0 text-[#7C3AED]" />
                    <span>
                      No uploaded profile resume found yet — you may include an optional resume link below.
                    </span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <Input
                  name="phone"
                  label="Phone Number (Optional)"
                  placeholder="+1 (555) 123-4567"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
                <Input
                  name="portfolioUrl"
                  label="Portfolio / LinkedIn (Optional)"
                  placeholder="https://github.com/username"
                  value={portfolioUrl}
                  onChange={(e) => {
                    setPortfolioUrl(e.target.value);
                    if (fieldErrors.portfolioUrl) {
                      setFieldErrors((p) => ({ ...p, portfolioUrl: '' }));
                    }
                  }}
                  error={fieldErrors.portfolioUrl}
                />
              </div>

              {!profileResumeAvailable && (
                <Input
                  name="resumeRef"
                  label="Resume Link / Reference (Optional)"
                  placeholder="https://drive.google.com/..."
                  value={resumeRef}
                  onChange={(e) => setResumeRef(e.target.value)}
                />
              )}

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="apply-cover-letter"
                    className="block text-[13.5px] font-semibold text-[#1A103D]"
                  >
                    Cover Letter / Application Message{' '}
                    <span className="text-[#FB7185]">*</span>
                  </label>
                  <span className="text-[12px] text-[#5E547A] font-medium">
                    {coverLetter.length}/2000
                  </span>
                </div>
                <textarea
                  id="apply-cover-letter"
                  rows={5}
                  value={coverLetter}
                  onChange={(e) => {
                    setCoverLetter(e.target.value);
                    if (fieldErrors.coverLetter) {
                      setFieldErrors((p) => ({ ...p, coverLetter: '' }));
                    }
                  }}
                  placeholder="Briefly explain why your skills and experience make you a strong fit for this role..."
                  className={`w-full p-3.5 rounded-[12px] border bg-[#FFFFFF] text-[14px] text-[#1A103D] placeholder-[#5E547A]/55 focus:outline-none focus:ring-2 ${
                    fieldErrors.coverLetter
                      ? 'border-[#E11D48] focus:ring-[#E11D48]/20'
                      : 'border-[#E7E0F5] focus:border-[#7C3AED] focus:ring-[#7C3AED]/20'
                  }`}
                />
                {fieldErrors.coverLetter && (
                  <p className="mt-1.5 text-[13px] font-medium text-[#E11D48]">
                    {fieldErrors.coverLetter}
                  </p>
                )}
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-[#E7E0F5]">
                <Button variant="outline" onClick={onClose} disabled={submitting}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" loading={submitting}>
                  Submit Application
                </Button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ApplyJobModal;

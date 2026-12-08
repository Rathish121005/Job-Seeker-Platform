import { useEffect, useState } from 'react';
import { CheckCircle2, FileText, Mail, User, X } from 'lucide-react';
import Button from '../Button';
import Input from '../Input';
import Alert from '../Alert';
import applicationService from '../../services/applicationService';
import jobService from '../../services/jobService';
import { extractApiError } from '../../services/api';

/**
 * Job application modal displaying user's authenticated profile details,
 * compatible resume reference (without creating a duplicate upload system),
 * cover letter validation, and real-time backend submission.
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

  if (!isOpen || !job) return null;

  const jobId = job.id || job._id;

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
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="apply-modal-title"
    >
      <div className="w-full max-w-lg bg-[#FFFFFF] border border-[#E2E8F0] rounded-[12px] shadow-card-hover overflow-hidden max-h-[90vh] flex flex-col">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h2
              id="apply-modal-title"
              className="text-[18px] font-bold text-[#0F172A] truncate"
            >
              Apply for {job.title}
            </h2>
            <p className="text-[13px] text-[#64748B] truncate">
              {job.company} &middot; {job.location}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close application modal"
            className="p-1.5 rounded-[8px] text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]"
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
          <div className="p-4 rounded-[8px] bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
            <p className="text-[12px] font-semibold uppercase tracking-wider text-[#64748B]">
              Applicant Profile
            </p>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-5 text-[14px] text-[#0F172A]">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <User className="w-4 h-4 text-[#2563EB]" />
                {user?.name}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#64748B]">
                <Mail className="w-4 h-4 text-[#2563EB]" />
                {user?.email}
              </span>
            </div>

            {profileResumeAvailable ? (
              <div className="pt-1 flex items-center gap-1.5 text-[13px] text-[#16A34A] font-medium">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Profile resume attached: {profileResumeAvailable}</span>
              </div>
            ) : (
              <div className="pt-1 flex items-center gap-1.5 text-[12px] text-[#64748B]">
                <FileText className="w-4 h-4 shrink-0 text-[#2563EB]" />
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
                className="block text-[14px] font-medium text-[#0F172A]"
              >
                Cover Letter / Application Message{' '}
                <span className="text-[#DC2626]">*</span>
              </label>
              <span className="text-[12px] text-[#64748B]">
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
              className={`w-full p-3.5 rounded-[8px] border bg-[#FFFFFF] text-[14px] text-[#0F172A] placeholder-[#64748B]/70 focus:outline-none focus:ring-2 ${
                fieldErrors.coverLetter
                  ? 'border-[#DC2626] focus:ring-[#DC2626]/20'
                  : 'border-[#E2E8F0] focus:border-[#2563EB] focus:ring-[#2563EB]/20'
              }`}
            />
            {fieldErrors.coverLetter && (
              <p className="mt-1.5 text-[13px] font-medium text-[#DC2626]">
                {fieldErrors.coverLetter}
              </p>
            )}
          </div>

          <div className="pt-2 flex items-center justify-end gap-3 border-t border-[#E2E8F0]">
            <Button variant="outline" onClick={onClose} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={submitting}>
              Submit Application
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ApplyJobModal;

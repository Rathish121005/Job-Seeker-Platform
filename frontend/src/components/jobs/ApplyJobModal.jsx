import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  Mail,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Upload,
  User,
  X,
} from 'lucide-react';
import Button from '../Button';
import Input from '../Input';
import Alert from '../Alert';
import Badge from '../Badge';
import ResumeViewerModal from '../ResumeViewerModal';
import { AnimatedProgressBar } from '../motion/MotionPrimitives';
import applicationService from '../../services/applicationService';
import {
  downloadResume,
  getProfile,
  getResume,
  previewResume,
} from '../../services/profileService';
import { extractApiError } from '../../services/api';
import {
  formatDate,
  formatFileSize,
  formatResumeFileType,
  triggerBlobDownload,
} from '../../utils/jobFormatters';

const MAX_RESUME_SIZE = 5 * 1024 * 1024;
const PDF_MIME = 'application/pdf';
const DOCX_MIME =
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

const resolveMimeFromFile = (file) => {
  if (file.type === PDF_MIME || file.type === DOCX_MIME) return file.type;
  const lower = file.name.toLowerCase();
  if (!file.type && lower.endsWith('.pdf')) return PDF_MIME;
  if (!file.type && lower.endsWith('.docx')) return DOCX_MIME;
  return file.type || '';
};

const isValidResumeFile = (file) => {
  if (!file) return 'Please choose a resume file.';
  const lowerName = file.name.toLowerCase();
  const hasValidExt = lowerName.endsWith('.pdf') || lowerName.endsWith('.docx');
  const resolvedMime = resolveMimeFromFile(file);
  const hasValidMime =
    (lowerName.endsWith('.pdf') && resolvedMime === PDF_MIME) ||
    (lowerName.endsWith('.docx') && resolvedMime === DOCX_MIME);

  if (!hasValidExt || !hasValidMime) {
    return 'Only PDF and DOCX files are supported.';
  }
  if (file.size <= 0) {
    return 'The selected resume file appears to be empty.';
  }
  if (file.size > MAX_RESUME_SIZE) {
    return 'Resume must be 5 MB or smaller.';
  }
  return null;
};

/**
 * Job application modal with automatic profile resume selection,
 * inline PDF/DOCX preview, per-application resume replacement, and explicit confirmation.
 */
const ApplyJobModal = ({ job, user, isOpen, onClose, onSuccess }) => {
  const fileInputRef = useRef(null);

  const [coverLetter, setCoverLetter] = useState('');
  const [phone, setPhone] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');

  const [loadingResume, setLoadingResume] = useState(false);
  const [profileResume, setProfileResume] = useState(null);
  const [customFile, setCustomFile] = useState(null);
  const [resumeConfirmed, setResumeConfirmed] = useState(false);

  const [fieldErrors, setFieldErrors] = useState({});
  const [alert, setAlert] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerLoading, setViewerLoading] = useState(false);
  const [viewerError, setViewerError] = useState('');
  const [viewerData, setViewerData] = useState(null);
  const [downloadingResume, setDownloadingResume] = useState(false);

  const revokePreviewUrl = (data) => {
    if (data?.previewType === 'pdf' && data?.url) {
      window.URL.revokeObjectURL(data.url);
    }
  };

  useEffect(() => {
    if (!isOpen) return;

    setCoverLetter('');
    setPhone(user?.phone || '');
    setPortfolioUrl('');
    setProfileResume(null);
    setCustomFile(null);
    setResumeConfirmed(false);
    setFieldErrors({});
    setAlert(null);
    setUploadProgress(0);
    setViewerOpen(false);
    setViewerError('');
    setViewerData((prev) => {
      revokePreviewUrl(prev);
      return null;
    });

    let mounted = true;
    const loadProfileAndResume = async () => {
      setLoadingResume(true);
      try {
        try {
          const profileRes = await getProfile();
          if (!mounted) return;
          const profile = profileRes?.data?.profile;
          if (profile?.phone) {
            setPhone((prev) => prev || profile.phone);
          }
          if (profile?.resume) {
            setProfileResume(profile.resume);
            return;
          }
        } catch (profileErr) {
          if (!mounted) return;
          if (extractApiError(profileErr).status !== 404) {
            // Non-blocking; fallback to direct resume check below
          }
        }

        try {
          const resumeRes = await getResume();
          if (mounted && resumeRes?.data?.resume) {
            setProfileResume(resumeRes.data.resume);
          }
        } catch (resumeErr) {
          if (!mounted) return;
          const parsed = extractApiError(resumeErr);
          if (parsed.status && parsed.status !== 404) {
            setAlert({ type: 'error', message: parsed.message });
          }
        }
      } finally {
        if (mounted) setLoadingResume(false);
      }
    };

    loadProfileAndResume();
    return () => {
      mounted = false;
    };
  }, [isOpen, user]);

  useEffect(() => {
    return () => {
      revokePreviewUrl(viewerData);
    };
  }, [viewerData]);

  const activeResume = customFile
    ? {
        originalName: customFile.name,
        mimeType: resolveMimeFromFile(customFile),
        size: customFile.size,
        isCustom: true,
      }
    : profileResume
      ? { ...profileResume, isCustom: false }
      : null;

  const jobId = job?.id || job?._id;

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (!file) return;

    const validationError = isValidResumeFile(file);
    if (validationError) {
      setFieldErrors((prev) => ({ ...prev, resume: validationError }));
      setAlert({ type: 'error', message: validationError });
      return;
    }

    setCustomFile(file);
    setResumeConfirmed(false);
    setFieldErrors((prev) => ({ ...prev, resume: '', resumeConfirmed: '' }));
    setAlert({
      type: 'success',
      message: `Selected "${file.name}" for this application. Your profile resume remains unchanged.`,
    });
  };

  const handleRevertToProfileResume = () => {
    setCustomFile(null);
    setResumeConfirmed(false);
    setFieldErrors((prev) => ({ ...prev, resume: '', resumeConfirmed: '' }));
    setAlert(null);
  };

  const handlePreviewResume = async () => {
    if (!activeResume) return;
    setViewerOpen(true);
    setViewerLoading(true);
    setViewerError('');
    setViewerData((prev) => {
      revokePreviewUrl(prev);
      return null;
    });

    try {
      if (customFile) {
        if (activeResume.mimeType === PDF_MIME) {
          const url = window.URL.createObjectURL(customFile);
          setViewerData({ previewType: 'pdf', url });
        } else {
          const data = await applicationService.previewTemporaryResume(customFile);
          setViewerData(data);
        }
      } else {
        const result = await previewResume(activeResume.mimeType);
        if (result?.previewType === 'pdf' && result?.blob) {
          const url = window.URL.createObjectURL(result.blob);
          setViewerData({ previewType: 'pdf', url });
        } else {
          setViewerData(result);
        }
      }
    } catch (error) {
      setViewerError(extractApiError(error).message);
    } finally {
      setViewerLoading(false);
    }
  };

  const handleDownloadSelectedResume = async () => {
    if (!activeResume) return;
    setDownloadingResume(true);
    try {
      if (customFile) {
        triggerBlobDownload(customFile, customFile.name);
      } else {
        const blob = await downloadResume();
        triggerBlobDownload(blob, activeResume.originalName || 'resume');
      }
    } catch (error) {
      setAlert({ type: 'error', message: extractApiError(error).message });
    } finally {
      setDownloadingResume(false);
    }
  };

  const handleCloseViewer = () => {
    setViewerOpen(false);
    setViewerError('');
    setViewerData((prev) => {
      revokePreviewUrl(prev);
      return null;
    });
  };

  const validate = () => {
    const errors = {};
    if (!activeResume) {
      errors.resume = 'Please upload a resume before submitting your application.';
    } else if (!resumeConfirmed) {
      errors.resumeConfirmed =
        'Please confirm the selected resume before submitting your application.';
    }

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
    if (submitting) return;
    setAlert(null);
    if (!validate()) return;

    setSubmitting(true);
    setUploadProgress(0);
    try {
      const response = await applicationService.applyToJob(
        jobId,
        {
          coverLetter: coverLetter.trim(),
          phone: phone.trim(),
          portfolioUrl: portfolioUrl.trim(),
        },
        customFile,
        (event) => {
          if (event.total) {
            setUploadProgress(Math.round((event.loaded * 100) / event.total));
          }
        }
      );

      if (response?.success) {
        onSuccess?.(jobId, response.application);
        onClose();
      }
    } catch (error) {
      const parsed = extractApiError(error);
      setAlert({ type: 'error', message: parsed.message });
    } finally {
      setSubmitting(false);
      setUploadProgress(0);
    }
  };

  return (
    <>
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
              className="w-full max-w-xl bg-[#FFFFFF] border border-[#E7E0F5] rounded-[24px] shadow-glow overflow-hidden max-h-[90vh] flex flex-col"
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
                  disabled={submitting}
                  aria-label="Close application modal"
                  className="p-2 rounded-[10px] text-[#DDD6FE] hover:text-white hover:bg-white/10 transition-colors disabled:opacity-50"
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
                <div className="p-4 rounded-[14px] bg-[#FBF9FF] border border-[#E7E0F5] space-y-1.5">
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
                </div>

                {/* Application Resume Selection & Preview */}
                <div className="p-4 rounded-[16px] bg-[#FBF9FF] border border-[#E7E0F5] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[11.5px] font-bold uppercase tracking-wider text-[#7C3AED]">
                      Application Resume <span className="text-[#FB7185]">*</span>
                    </p>
                    {activeResume && (
                      <Badge variant={activeResume.isCustom ? 'peach' : 'success'}>
                        {activeResume.isCustom
                          ? 'Selected for This Application'
                          : 'Profile Resume'}
                      </Badge>
                    )}
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    className="hidden"
                    onChange={handleFileChange}
                  />

                  {loadingResume ? (
                    <div className="py-3 flex items-center gap-2.5 text-[13.5px] text-[#5E547A]">
                      <span className="w-4 h-4 rounded-full border-2 border-[#7C3AED] border-t-transparent animate-spin" />
                      <span>Checking your uploaded profile resume...</span>
                    </div>
                  ) : activeResume ? (
                    <div className="space-y-3">
                      <div className="flex items-start gap-3 p-3.5 rounded-[12px] bg-[#FFFFFF] border border-[#E7E0F5]">
                        <div className="w-10 h-10 rounded-[10px] bg-gradient-to-br from-[#7C3AED] to-[#A855F7] text-[#FFFFFF] flex items-center justify-center shrink-0">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[14px] font-bold text-[#1A103D] break-words">
                            {activeResume.originalName}
                          </p>
                          <p className="text-[12.5px] text-[#5E547A] mt-0.5">
                            {formatResumeFileType(
                              activeResume.mimeType,
                              activeResume.originalName
                            )}{' '}
                            &middot; {formatFileSize(activeResume.size)}
                            {activeResume.uploadedAt
                              ? ` · Uploaded ${formatDate(activeResume.uploadedAt)}`
                              : ' · Ready to submit'}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={handlePreviewResume}
                          disabled={submitting}
                        >
                          <Eye className="w-4 h-4" />
                          <span>Preview Resume</span>
                        </Button>

                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={handleDownloadSelectedResume}
                          loading={downloadingResume}
                          disabled={submitting}
                        >
                          <Download className="w-4 h-4" />
                          <span>Download</span>
                        </Button>

                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={submitting}
                        >
                          <RefreshCw className="w-4 h-4" />
                          <span>Change Resume</span>
                        </Button>

                        {customFile && profileResume && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={handleRevertToProfileResume}
                            disabled={submitting}
                          >
                            <RotateCcw className="w-4 h-4" />
                            <span>Use Profile Resume</span>
                          </Button>
                        )}
                      </div>

                      {/* Explicit Resume Confirmation */}
                      <label className="flex items-start gap-2.5 pt-2 border-t border-[#E7E0F5] cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={resumeConfirmed}
                          disabled={submitting}
                          onChange={(e) => {
                            setResumeConfirmed(e.target.checked);
                            if (fieldErrors.resumeConfirmed) {
                              setFieldErrors((p) => ({ ...p, resumeConfirmed: '' }));
                            }
                          }}
                          className="mt-0.5 w-4 h-4 rounded border-[#E7E0F5] text-[#7C3AED] focus:ring-[#7C3AED]"
                        />
                        <span className="text-[13px] font-medium text-[#1A103D]">
                          I confirm I want to submit{' '}
                          <strong className="text-[#7C3AED]">
                            {activeResume.originalName}
                          </strong>{' '}
                          with this job application.
                        </span>
                      </label>
                      {fieldErrors.resumeConfirmed && (
                        <p className="text-[12.5px] font-medium text-[#E11D48]">
                          {fieldErrors.resumeConfirmed}
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="p-4 rounded-[12px] bg-[#FFFFFF] border border-dashed border-[#A78BFA] space-y-3">
                      <div className="flex items-start gap-2.5 text-[13.5px] text-[#5E547A]">
                        <AlertCircle className="w-4 h-4 text-[#FB7185] shrink-0 mt-0.5" />
                        <span>
                          No uploaded resume found in your profile. Upload a PDF or DOCX
                          resume (max 5 MB) to submit your application.
                        </span>
                      </div>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={submitting}
                      >
                        <Upload className="w-4 h-4" />
                        <span>Upload Resume</span>
                      </Button>
                    </div>
                  )}

                  {fieldErrors.resume && (
                    <p className="text-[12.5px] font-medium text-[#E11D48]">
                      {fieldErrors.resume}
                    </p>
                  )}

                  {submitting && customFile && (
                    <div className="space-y-1.5 pt-1">
                      <p className="text-[12.5px] font-medium text-[#5E547A]">
                        Uploading resume &amp; submitting application: {uploadProgress}%
                      </p>
                      <AnimatedProgressBar percentage={uploadProgress} heightClass="h-2" />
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
                    rows={4}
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
                  <Button
                    type="button"
                    variant="outline"
                    onClick={onClose}
                    disabled={submitting}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    loading={submitting}
                    disabled={loadingResume || !activeResume || submitting}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Submit Application</span>
                  </Button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ResumeViewerModal
        isOpen={viewerOpen}
        onClose={handleCloseViewer}
        resume={activeResume}
        previewData={viewerData}
        loading={viewerLoading}
        error={viewerError}
        onDownload={handleDownloadSelectedResume}
        downloading={downloadingResume}
      />
    </>
  );
};

export default ApplyJobModal;

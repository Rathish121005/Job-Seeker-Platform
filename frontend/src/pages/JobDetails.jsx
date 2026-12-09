import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  DollarSign,
  MapPin,
  Share2,
  Sparkles,
} from 'lucide-react';
import PageContainer from '../components/PageContainer';
import Card from '../components/Card';
import Button from '../components/Button';
import Badge from '../components/Badge';
import Alert from '../components/Alert';
import Loader from '../components/Loader';
import CompanyAvatar from '../components/jobs/CompanyAvatar';
import JobCard from '../components/jobs/JobCard';
import SkillMatchCard from '../components/jobs/SkillMatchCard';
import ApplyJobModal from '../components/jobs/ApplyJobModal';
import PreferencesModal from '../components/jobs/PreferencesModal';
import {
  ScrollReveal,
  StaggerContainer,
  StaggerItem,
} from '../components/motion/MotionPrimitives';
import { DASHBOARD_ROUTE, useAuth } from '../context/AuthContext';
import jobService from '../services/jobService';
import savedJobService from '../services/savedJobService';
import { extractApiError } from '../services/api';
import {
  formatDate,
  formatRelativeDate,
  formatSalaryRange,
} from '../utils/jobFormatters';

const JobDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated } = useAuth();

  const [job, setJob] = useState(null);
  const [relatedJobs, setRelatedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFoundError, setNotFoundError] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [saving, setSaving] = useState(false);
  const [savingRelatedId, setSavingRelatedId] = useState(null);
  const [applyTarget, setApplyTarget] = useState(null);
  const [prefModalOpen, setPrefModalOpen] = useState(false);
  const [preferences, setPreferences] = useState(null);

  const loadJob = useCallback(async () => {
    setLoading(true);
    setNotFoundError('');
    try {
      const [jobRes, relatedRes] = await Promise.all([
        jobService.getJobById(id),
        jobService.getRelatedJobs(id).catch(() => ({ jobs: [] })),
      ]);

      if (jobRes?.success && jobRes?.job) {
        setJob(jobRes.job);
        setRelatedJobs(relatedRes?.jobs || []);
      } else {
        setNotFoundError('This job listing could not be found.');
      }
    } catch (error) {
      const parsed = extractApiError(error);
      setNotFoundError(parsed.message || 'Job listing not found.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadJob();
  }, [loadJob]);

  useEffect(() => {
    if (!isAuthenticated) return;
    jobService
      .getPreferences()
      .then((res) => {
        if (res?.success) setPreferences(res.preferences);
      })
      .catch(() => {});
  }, [isAuthenticated]);

  const handleSaveToggle = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location } });
      return;
    }
    if (!job) return;

    const jobId = job.id || job._id;
    setSaving(true);
    setFeedback(null);
    try {
      if (job.isSaved) {
        await savedJobService.unsaveJob(jobId);
        setJob((prev) => ({ ...prev, isSaved: false }));
        setFeedback({ type: 'info', message: 'Removed from your saved jobs.' });
      } else {
        await savedJobService.saveJob(jobId);
        setJob((prev) => ({ ...prev, isSaved: true }));
        setFeedback({ type: 'success', message: 'Job saved to your list.' });
      }
    } catch (error) {
      setFeedback({ type: 'error', message: extractApiError(error).message });
    } finally {
      setSaving(false);
    }
  };

  const handleRelatedSaveToggle = async (targetJob) => {
    const jobId = targetJob.id || targetJob._id;
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location } });
      return;
    }
    setSavingRelatedId(jobId);
    try {
      if (targetJob.isSaved) {
        await savedJobService.unsaveJob(jobId);
        setRelatedJobs((prev) =>
          prev.map((j) => ((j.id || j._id) === jobId ? { ...j, isSaved: false } : j))
        );
      } else {
        await savedJobService.saveJob(jobId);
        setRelatedJobs((prev) =>
          prev.map((j) => ((j.id || j._id) === jobId ? { ...j, isSaved: true } : j))
        );
      }
    } catch (error) {
      setFeedback({ type: 'error', message: extractApiError(error).message });
    } finally {
      setSavingRelatedId(null);
    }
  };

  const handleApplyClick = (targetJob) => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location } });
      return;
    }
    setApplyTarget(targetJob);
  };

  const handleApplySuccess = (jobId, application) => {
    const currentId = job?.id || job?._id;
    if (currentId === jobId) {
      setJob((prev) => ({
        ...prev,
        hasApplied: true,
        applicationInfo: {
          applicationId: application?._id,
          status: application?.status || 'Applied',
          appliedAt: application?.appliedAt,
          resume: application?.resume || null,
        },
      }));
    }
    setRelatedJobs((prev) =>
      prev.map((j) =>
        (j.id || j._id) === jobId ? { ...j, hasApplied: true } : j
      )
    );
    setFeedback({
      type: 'success',
      message: 'Your application was submitted successfully!',
    });
  };

  const handleShareJob = async () => {
    const shareUrl = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${job.title} at ${job.company}`,
          text: `Check out this ${job.title} opportunity at ${job.company}`,
          url: shareUrl,
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
        setFeedback({ type: 'success', message: 'Job link copied to clipboard.' });
      }
    } catch {
      setFeedback({ type: 'info', message: `Shareable link: ${shareUrl}` });
    }
  };

  if (loading) {
    return (
      <PageContainer>
        <div className="py-20 flex justify-center">
          <Loader message="Loading job details..." />
        </div>
      </PageContainer>
    );
  }

  if (notFoundError || !job) {
    return (
      <PageContainer>
        <Card glass className="max-w-lg mx-auto text-center py-12 space-y-4">
          <div className="w-12 h-12 rounded-[14px] bg-[#FFF1F2] text-[#E11D48] border border-[#FECDD3] flex items-center justify-center mx-auto">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h1 className="font-display text-[22px] font-bold text-[#1A103D]">
            Job Not Found
          </h1>
          <p className="text-[14px] text-[#5E547A]">
            {notFoundError ||
              'This job listing may have been removed or the link is invalid.'}
          </p>
          <div className="pt-2">
            <Link to={isAuthenticated ? DASHBOARD_ROUTE : '/jobs'}>
              <Button variant="primary">Back to Jobs</Button>
            </Link>
          </div>
        </Card>
      </PageContainer>
    );
  }

  const salaryText = formatSalaryRange(
    job.salaryMin,
    job.salaryMax,
    job.salaryCurrency
  );
  const backPath = isAuthenticated ? DASHBOARD_ROUTE : '/jobs';

  return (
    <PageContainer className="space-y-8">
      {/* Back Breadcrumb */}
      <div>
        <Link
          to={backPath}
          className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#5E547A] hover:text-[#7C3AED] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Jobs</span>
        </Link>
      </div>

      {feedback && (
        <Alert
          type={feedback.type}
          message={feedback.message}
          onClose={() => setFeedback(null)}
        />
      )}

      {job.isExpired && (
        <Alert
          type="error"
          message="This position is closed or has passed its application deadline. New applications are no longer accepted."
        />
      )}

      {/* Main Details Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Primary Column */}
        <div className="lg:col-span-8 space-y-6">
          <Card className="space-y-6 relative overflow-hidden">
            <span
              aria-hidden="true"
              className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#7C3AED] via-[#A855F7] to-[#FB7185]"
            />

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pt-1">
              <div className="flex items-start gap-4">
                <CompanyAvatar
                  company={job.company}
                  logoUrl={job.companyLogo}
                  size="lg"
                />
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    {job.isFeatured && (
                      <Badge variant="peach">
                        <Sparkles className="w-3 h-3" />
                        Featured
                      </Badge>
                    )}
                    <Badge variant={job.workMode === 'Remote' ? 'success' : 'neutral'}>
                      {job.workMode}
                    </Badge>
                    {job.isExpired && <Badge variant="error">Closed / Expired</Badge>}
                  </div>
                  <h1 className="font-display text-[24px] sm:text-[30px] font-extrabold text-[#1A103D] leading-tight">
                    {job.title}
                  </h1>
                  <p className="text-[15px] font-semibold text-[#5E547A]">
                    {job.company} &middot; {job.location}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleShareJob}
                  aria-label="Share job"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Share</span>
                </Button>
                <Button
                  variant={job.isSaved ? 'secondary' : 'outline'}
                  size="sm"
                  onClick={handleSaveToggle}
                  loading={saving}
                >
                  <Bookmark
                    className={`w-4 h-4 ${job.isSaved ? 'text-[#FB7185]' : ''}`}
                    fill={job.isSaved ? 'currentColor' : 'none'}
                  />
                  <span>{job.isSaved ? 'Saved' : 'Save Job'}</span>
                </Button>
              </div>
            </div>

            {/* Key Facts Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-[#E7E0F5]">
              <div className="p-3.5 rounded-[14px] bg-[#FBF9FF] border border-[#E7E0F5]">
                <p className="text-[11.5px] font-bold uppercase tracking-wider text-[#7C3AED]">
                  Job Type
                </p>
                <p className="text-[14px] font-bold text-[#1A103D] mt-1 flex items-center gap-1.5">
                  <Briefcase className="w-4 h-4 text-[#7C3AED] shrink-0" />
                  <span className="truncate">{job.jobType}</span>
                </p>
              </div>

              <div className="p-3.5 rounded-[14px] bg-[#FBF9FF] border border-[#E7E0F5]">
                <p className="text-[11.5px] font-bold uppercase tracking-wider text-[#7C3AED]">
                  Experience
                </p>
                <p className="text-[14px] font-bold text-[#1A103D] mt-1 truncate">
                  {job.experienceLevel}
                </p>
              </div>

              <div className="p-3.5 rounded-[14px] bg-[#FBF9FF] border border-[#E7E0F5]">
                <p className="text-[11.5px] font-bold uppercase tracking-wider text-[#7C3AED]">
                  Compensation
                </p>
                <p className="text-[14px] font-bold text-[#1A103D] mt-1 flex items-center gap-1 truncate">
                  <DollarSign className="w-4 h-4 text-[#10B981] shrink-0" />
                  <span className="truncate">{salaryText || 'Competitive'}</span>
                </p>
              </div>

              <div className="p-3.5 rounded-[14px] bg-[#FBF9FF] border border-[#E7E0F5]">
                <p className="text-[11.5px] font-bold uppercase tracking-wider text-[#7C3AED]">
                  Posted
                </p>
                <p className="text-[14px] font-bold text-[#1A103D] mt-1 flex items-center gap-1.5 truncate">
                  <Clock className="w-4 h-4 text-[#FB7185] shrink-0" />
                  <span className="truncate">{formatRelativeDate(job.postedAt)}</span>
                </p>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2.5">
              <h2 className="font-display text-[18px] font-bold text-[#1A103D]">
                About the Role
              </h2>
              <p className="text-[15px] text-[#1A103D]/90 leading-relaxed whitespace-pre-line">
                {job.description}
              </p>
            </div>

            {/* Responsibilities */}
            {Array.isArray(job.responsibilities) && job.responsibilities.length > 0 && (
              <div className="space-y-2.5">
                <h2 className="font-display text-[18px] font-bold text-[#1A103D]">
                  Key Responsibilities
                </h2>
                <ul className="space-y-2 text-[14px] sm:text-[15px] text-[#1A103D]/90">
                  {job.responsibilities.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="w-2 h-2 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#FB7185] mt-2 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Qualifications */}
            {Array.isArray(job.qualifications) && job.qualifications.length > 0 && (
              <div className="space-y-2.5">
                <h2 className="font-display text-[18px] font-bold text-[#1A103D]">
                  Qualifications
                </h2>
                <ul className="space-y-2 text-[14px] sm:text-[15px] text-[#1A103D]/90">
                  {job.qualifications.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#10B981] mt-0.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Required Skills */}
            {Array.isArray(job.skills) && job.skills.length > 0 && (
              <div className="space-y-2.5">
                <h2 className="font-display text-[18px] font-bold text-[#1A103D]">
                  Required Skills
                </h2>
                <div className="flex flex-wrap gap-2">
                  {job.skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-3 py-1 rounded-full bg-[#EDE9FE] border border-[#DDD6FE] text-[#6D28D9] text-[13px] font-semibold"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Benefits */}
            {Array.isArray(job.benefits) && job.benefits.length > 0 && (
              <div className="space-y-2.5">
                <h2 className="font-display text-[18px] font-bold text-[#1A103D]">
                  Benefits &amp; Perks
                </h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[14px] text-[#1A103D]/90">
                  {job.benefits.map((benefit, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 p-3.5 rounded-[14px] bg-[#FBF9FF] border border-[#E7E0F5]"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#10B981] mt-0.5 shrink-0" />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Card>

          {/* Skill Match Indicator */}
          <SkillMatchCard
            skillMatch={job.skillMatch}
            isAuthenticated={isAuthenticated}
            onConfigureSkills={() => setPrefModalOpen(true)}
          />
        </div>

        {/* Right Sticky Action Sidebar */}
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
          <Card glass className="space-y-4">
            <div className="inline-flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-wider text-[#7C3AED]">
              <Sparkles className="w-3.5 h-3.5 text-[#FB7185]" />
              <span>Your Next Step</span>
            </div>
            <h2 className="font-display text-[19px] font-extrabold text-[#1A103D]">
              Ready to Apply?
            </h2>

            <div className="space-y-2 text-[14px] text-[#5E547A]">
              <p className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#7C3AED] shrink-0" />
                <span>
                  {job.location} ({job.workMode})
                </span>
              </p>
              {job.applicationDeadline && (
                <p className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#FB7185] shrink-0" />
                  <span>
                    Deadline:{' '}
                    <strong className="text-[#1A103D]">
                      {formatDate(job.applicationDeadline)}
                    </strong>
                  </span>
                </p>
              )}
            </div>

            {job.hasApplied ? (
              <div className="space-y-3">
                <div className="p-3.5 rounded-[14px] bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857] text-[14px] font-semibold space-y-1">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-[#10B981] shrink-0" />
                    <span>
                      Applied ({job.applicationInfo?.status || 'Applied'})
                    </span>
                  </div>
                  {job.applicationInfo?.resume?.originalName && (
                    <p className="text-[12.5px] font-medium text-[#065F46] pl-7 truncate">
                      Resume: {job.applicationInfo.resume.originalName}
                    </p>
                  )}
                </div>
                <Link to="/applications" className="block">
                  <Button variant="secondary" fullWidth>
                    Track My Application
                  </Button>
                </Link>
              </div>
            ) : (
              <Button
                variant="primary"
                size="lg"
                fullWidth
                disabled={job.isExpired}
                onClick={() => handleApplyClick(job)}
              >
                {job.isExpired ? 'Applications Closed' : 'Apply Now'}
              </Button>
            )}

            <Button
              variant="outline"
              fullWidth
              onClick={handleSaveToggle}
              loading={saving}
            >
              <Bookmark
                className={`w-4 h-4 ${job.isSaved ? 'text-[#FB7185]' : ''}`}
                fill={job.isSaved ? 'currentColor' : 'none'}
              />
              <span>{job.isSaved ? 'Remove Saved Job' : 'Save for Later'}</span>
            </Button>
          </Card>

          <Card className="bg-gradient-to-br from-[#1A103D] to-[#2D1B69] text-white border-[#A78BFA]/25 space-y-2.5">
            <h3 className="font-display text-[15.5px] font-bold text-[#FFFFFF]">
              Company Overview
            </h3>
            <p className="text-[14px] font-bold text-[#FDBA74]">{job.company}</p>
            <p className="text-[13px] text-[#DDD6FE] leading-relaxed">
              Hiring for {job.category || 'Technology'} roles in {job.location}. Review the required skills and qualifications before submitting your application.
            </p>
          </Card>
        </aside>
      </div>

      {/* Similar / Related Jobs */}
      {relatedJobs.length > 0 && (
        <ScrollReveal className="space-y-4 pt-6 border-t border-[#E7E0F5]">
          <h2 className="font-display text-[20px] sm:text-[22px] font-bold text-[#1A103D]">
            Similar Opportunities
          </h2>
          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {relatedJobs.slice(0, 3).map((rel) => (
              <StaggerItem key={rel.id || rel._id}>
                <JobCard
                  job={rel}
                  onToggleSave={handleRelatedSaveToggle}
                  onApply={handleApplyClick}
                  savingId={savingRelatedId}
                />
              </StaggerItem>
            ))}
          </StaggerContainer>
        </ScrollReveal>
      )}

      <ApplyJobModal
        job={applyTarget}
        user={user}
        isOpen={Boolean(applyTarget)}
        onClose={() => setApplyTarget(null)}
        onSuccess={handleApplySuccess}
      />

      <PreferencesModal
        isOpen={prefModalOpen}
        initialPreferences={preferences}
        onClose={() => setPrefModalOpen(false)}
        onSaved={() => {
          loadJob();
          jobService
            .getPreferences()
            .then((res) => res?.success && setPreferences(res.preferences))
            .catch(() => {});
        }}
      />
    </PageContainer>
  );
};

export default JobDetails;

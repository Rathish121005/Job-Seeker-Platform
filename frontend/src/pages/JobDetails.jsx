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
        <Card className="max-w-lg mx-auto text-center py-12 space-y-4">
          <div className="w-12 h-12 rounded-[12px] bg-[#FEF2F2] text-[#DC2626] flex items-center justify-center mx-auto">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h1 className="text-[22px] font-bold text-[#0F172A]">Job Not Found</h1>
          <p className="text-[14px] text-[#64748B]">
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
          className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#64748B] hover:text-[#2563EB] transition-colors"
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
          <Card className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <CompanyAvatar
                  company={job.company}
                  logoUrl={job.companyLogo}
                  size="lg"
                />
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    {job.isFeatured && (
                      <Badge variant="primary">
                        <Sparkles className="w-3 h-3" />
                        Featured
                      </Badge>
                    )}
                    <Badge variant={job.workMode === 'Remote' ? 'success' : 'neutral'}>
                      {job.workMode}
                    </Badge>
                    {job.isExpired && <Badge variant="error">Closed / Expired</Badge>}
                  </div>
                  <h1 className="text-[24px] sm:text-[28px] font-bold text-[#0F172A] leading-tight">
                    {job.title}
                  </h1>
                  <p className="text-[15px] font-medium text-[#64748B]">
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
                    className="w-4 h-4"
                    fill={job.isSaved ? 'currentColor' : 'none'}
                  />
                  <span>{job.isSaved ? 'Saved' : 'Save Job'}</span>
                </Button>
              </div>
            </div>

            {/* Key Facts Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-[#E2E8F0]">
              <div className="p-3 rounded-[8px] bg-[#F8FAFC] border border-[#E2E8F0]">
                <p className="text-[12px] text-[#64748B]">Job Type</p>
                <p className="text-[14px] font-semibold text-[#0F172A] mt-0.5 flex items-center gap-1.5">
                  <Briefcase className="w-4 h-4 text-[#2563EB]" />
                  {job.jobType}
                </p>
              </div>

              <div className="p-3 rounded-[8px] bg-[#F8FAFC] border border-[#E2E8F0]">
                <p className="text-[12px] text-[#64748B]">Experience</p>
                <p className="text-[14px] font-semibold text-[#0F172A] mt-0.5">
                  {job.experienceLevel}
                </p>
              </div>

              <div className="p-3 rounded-[8px] bg-[#F8FAFC] border border-[#E2E8F0]">
                <p className="text-[12px] text-[#64748B]">Compensation</p>
                <p className="text-[14px] font-semibold text-[#0F172A] mt-0.5 flex items-center gap-1">
                  <DollarSign className="w-4 h-4 text-[#16A34A]" />
                  {salaryText || 'Competitive'}
                </p>
              </div>

              <div className="p-3 rounded-[8px] bg-[#F8FAFC] border border-[#E2E8F0]">
                <p className="text-[12px] text-[#64748B]">Posted</p>
                <p className="text-[14px] font-semibold text-[#0F172A] mt-0.5 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#64748B]" />
                  {formatRelativeDate(job.postedAt)}
                </p>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2.5">
              <h2 className="text-[18px] font-semibold text-[#0F172A]">
                About the Role
              </h2>
              <p className="text-[15px] text-[#0F172A]/90 leading-relaxed whitespace-pre-line">
                {job.description}
              </p>
            </div>

            {/* Responsibilities */}
            {Array.isArray(job.responsibilities) && job.responsibilities.length > 0 && (
              <div className="space-y-2.5">
                <h2 className="text-[18px] font-semibold text-[#0F172A]">
                  Key Responsibilities
                </h2>
                <ul className="space-y-2 text-[14px] sm:text-[15px] text-[#0F172A]/90">
                  {job.responsibilities.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] mt-2 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Qualifications */}
            {Array.isArray(job.qualifications) && job.qualifications.length > 0 && (
              <div className="space-y-2.5">
                <h2 className="text-[18px] font-semibold text-[#0F172A]">
                  Qualifications
                </h2>
                <ul className="space-y-2 text-[14px] sm:text-[15px] text-[#0F172A]/90">
                  {job.qualifications.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#16A34A] mt-0.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Required Skills */}
            {Array.isArray(job.skills) && job.skills.length > 0 && (
              <div className="space-y-2.5">
                <h2 className="text-[18px] font-semibold text-[#0F172A]">
                  Required Skills
                </h2>
                <div className="flex flex-wrap gap-2">
                  {job.skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-3 py-1 rounded-[8px] bg-[#EFF6FF] border border-[#BFDBFE] text-[#2563EB] text-[13px] font-medium"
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
                <h2 className="text-[18px] font-semibold text-[#0F172A]">
                  Benefits &amp; Perks
                </h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[14px] text-[#0F172A]/90">
                  {job.benefits.map((benefit, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 p-3 rounded-[8px] bg-[#F8FAFC] border border-[#E2E8F0]"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#16A34A] mt-0.5 shrink-0" />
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
          <Card className="space-y-4">
            <h2 className="text-[18px] font-semibold text-[#0F172A]">
              Ready to Apply?
            </h2>

            <div className="space-y-2 text-[14px] text-[#64748B]">
              <p className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#2563EB] shrink-0" />
                <span>
                  {job.location} ({job.workMode})
                </span>
              </p>
              {job.applicationDeadline && (
                <p className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#2563EB] shrink-0" />
                  <span>
                    Deadline: <strong className="text-[#0F172A]">{formatDate(job.applicationDeadline)}</strong>
                  </span>
                </p>
              )}
            </div>

            {job.hasApplied ? (
              <div className="space-y-3">
                <div className="p-3.5 rounded-[8px] bg-[#F0FDF4] border border-[#BBF7D0] text-[#15803D] text-[14px] font-medium flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0" />
                  <span>
                    Applied ({job.applicationInfo?.status || 'Applied'})
                  </span>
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
                className="w-4 h-4"
                fill={job.isSaved ? 'currentColor' : 'none'}
              />
              <span>{job.isSaved ? 'Remove Saved Job' : 'Save for Later'}</span>
            </Button>
          </Card>

          <Card padding="p-5" className="space-y-2">
            <h3 className="text-[15px] font-semibold text-[#0F172A]">
              Company Overview
            </h3>
            <p className="text-[14px] font-medium text-[#2563EB]">{job.company}</p>
            <p className="text-[13px] text-[#64748B] leading-relaxed">
              Hiring for {job.category || 'Technology'} roles in {job.location}. Review the required skills and qualifications before submitting your application.
            </p>
          </Card>
        </aside>
      </div>

      {/* Similar / Related Jobs */}
      {relatedJobs.length > 0 && (
        <section className="space-y-4 pt-6 border-t border-[#E2E8F0]">
          <h2 className="text-[20px] sm:text-[22px] font-semibold text-[#0F172A]">
            Similar Opportunities
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {relatedJobs.slice(0, 3).map((rel) => (
              <JobCard
                key={rel.id || rel._id}
                job={rel}
                onToggleSave={handleRelatedSaveToggle}
                onApply={handleApplyClick}
                savingId={savingRelatedId}
              />
            ))}
          </div>
        </section>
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

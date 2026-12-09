import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Bookmark, Search, Sparkles } from 'lucide-react';
import PageContainer from '../components/PageContainer';
import Card from '../components/Card';
import Button from '../components/Button';
import Alert from '../components/Alert';
import Badge from '../components/Badge';
import JobCard from '../components/jobs/JobCard';
import ApplyJobModal from '../components/jobs/ApplyJobModal';
import {
  AnimatedCounter,
  JobCardSkeleton,
  StaggerContainer,
  StaggerItem,
} from '../components/motion/MotionPrimitives';
import { DASHBOARD_ROUTE, useAuth } from '../context/AuthContext';
import savedJobService from '../services/savedJobService';
import { extractApiError } from '../services/api';

const SavedJobs = () => {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [applyModalJob, setApplyModalJob] = useState(null);

  const loadSavedJobs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await savedJobService.getSavedJobs();
      if (res?.success) {
        setJobs(res.jobs || []);
      }
    } catch (error) {
      setFeedback({ type: 'error', message: extractApiError(error).message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSavedJobs();
  }, [loadSavedJobs]);

  const handleRemoveSaved = async (job) => {
    const jobId = job.id || job._id;
    setSavingId(jobId);
    setFeedback(null);
    try {
      await savedJobService.unsaveJob(jobId);
      setJobs((prev) => prev.filter((item) => (item.id || item._id) !== jobId));
      setFeedback({
        type: 'info',
        message: `Removed "${job.title}" from your saved jobs.`,
      });
    } catch (error) {
      setFeedback({ type: 'error', message: extractApiError(error).message });
    } finally {
      setSavingId(null);
    }
  };

  const handleApplySuccess = (jobId, application) => {
    setJobs((prev) =>
      prev.map((j) =>
        (j.id || j._id) === jobId
          ? {
              ...j,
              hasApplied: true,
              applicationInfo: {
                applicationId: application?._id,
                status: application?.status || 'Applied',
                appliedAt: application?.appliedAt,
              },
            }
          : j
      )
    );
    setFeedback({
      type: 'success',
      message: 'Application submitted! Track its progress in My Applications.',
    });
  };

  return (
    <PageContainer className="space-y-6">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#140B2E] via-[#261659] to-[#4C1D95] text-white p-6 sm:p-8 shadow-glow border border-[#A78BFA]/25">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -right-16 w-60 h-60 rounded-full bg-[#FB7185]/25 blur-3xl"
        />
        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <Link
              to={DASHBOARD_ROUTE}
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#DDD6FE] hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Job Dashboard</span>
            </Link>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-display text-[28px] sm:text-[32px] font-extrabold tracking-tight text-white">
                Saved Jobs
              </h1>
              {!loading && (
                <Badge variant="peach">
                  <Bookmark className="w-3.5 h-3.5" />
                  <AnimatedCounter value={jobs.length} /> saved
                </Badge>
              )}
            </div>
            <p className="text-[14px] text-[#DDD6FE] max-w-xl">
              Your curated shortlist of promising opportunities. Compare roles and apply whenever you feel ready.
            </p>
          </div>

          <Link to={DASHBOARD_ROUTE} className="shrink-0">
            <Button variant="coral" size="sm">
              <Search className="w-4 h-4" />
              <span>Browse More Jobs</span>
            </Button>
          </Link>
        </div>
      </div>

      {feedback && (
        <Alert
          type={feedback.type}
          message={feedback.message}
          onClose={() => setFeedback(null)}
        />
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5" aria-label="Loading saved jobs">
          <JobCardSkeleton />
          <JobCardSkeleton />
          <JobCardSkeleton />
        </div>
      ) : jobs.length === 0 ? (
        <Card glass className="text-center py-14 space-y-4">
          <div className="w-14 h-14 rounded-[18px] bg-gradient-to-br from-[#EDE9FE] to-[#FFEDD5] text-[#7C3AED] flex items-center justify-center mx-auto shadow-sm">
            <Bookmark className="w-6 h-6" />
          </div>
          <div className="inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-wider text-[#7C3AED]">
            <Sparkles className="w-3.5 h-3.5 text-[#FB7185]" />
            <span>Build Your Shortlist</span>
          </div>
          <h2 className="font-display text-[21px] font-bold text-[#1A103D]">
            No Saved Jobs Yet
          </h2>
          <p className="text-[14px] text-[#5E547A] max-w-md mx-auto leading-relaxed">
            Bookmark interesting positions while browsing so you can compare requirements and apply with confidence later.
          </p>
          <div className="pt-1">
            <Link to={DASHBOARD_ROUTE}>
              <Button variant="primary">Explore Jobs</Button>
            </Link>
          </div>
        </Card>
      ) : (
        <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {jobs.map((job) => (
            <StaggerItem key={job.id || job._id}>
              <JobCard
                job={job}
                onToggleSave={handleRemoveSaved}
                onApply={(target) => setApplyModalJob(target)}
                savingId={savingId}
              />
            </StaggerItem>
          ))}
        </StaggerContainer>
      )}

      <ApplyJobModal
        job={applyModalJob}
        user={user}
        isOpen={Boolean(applyModalJob)}
        onClose={() => setApplyModalJob(null)}
        onSuccess={handleApplySuccess}
      />
    </PageContainer>
  );
};

export default SavedJobs;

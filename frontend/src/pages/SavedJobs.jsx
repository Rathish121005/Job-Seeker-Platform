import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Bookmark, Search } from 'lucide-react';
import PageContainer from '../components/PageContainer';
import Card from '../components/Card';
import Button from '../components/Button';
import Alert from '../components/Alert';
import Loader from '../components/Loader';
import Badge from '../components/Badge';
import JobCard from '../components/jobs/JobCard';
import ApplyJobModal from '../components/jobs/ApplyJobModal';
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            to={DASHBOARD_ROUTE}
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#64748B] hover:text-[#2563EB] mb-1"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Job Dashboard</span>
          </Link>
          <div className="flex items-center gap-2.5">
            <h1 className="text-[28px] sm:text-[32px] font-bold text-[#0F172A] tracking-tight">
              Saved Jobs
            </h1>
            {!loading && <Badge variant="primary">{jobs.length} saved</Badge>}
          </div>
          <p className="text-[14px] text-[#64748B]">
            Review roles you bookmarked and apply whenever you are ready.
          </p>
        </div>

        <Link to={DASHBOARD_ROUTE}>
          <Button variant="secondary" size="sm">
            <Search className="w-4 h-4" />
            <span>Browse More Jobs</span>
          </Button>
        </Link>
      </div>

      {feedback && (
        <Alert
          type={feedback.type}
          message={feedback.message}
          onClose={() => setFeedback(null)}
        />
      )}

      {loading ? (
        <div className="py-16 flex justify-center">
          <Loader message="Loading your saved jobs..." />
        </div>
      ) : jobs.length === 0 ? (
        <Card className="text-center py-14 space-y-4">
          <div className="w-12 h-12 rounded-[12px] bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center mx-auto">
            <Bookmark className="w-6 h-6" />
          </div>
          <h2 className="text-[20px] font-semibold text-[#0F172A]">
            No Saved Jobs Yet
          </h2>
          <p className="text-[14px] text-[#64748B] max-w-md mx-auto">
            Bookmark interesting positions while browsing so you can compare requirements and apply later.
          </p>
          <div className="pt-1">
            <Link to={DASHBOARD_ROUTE}>
              <Button variant="primary">Explore Jobs</Button>
            </Link>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {jobs.map((job) => (
            <JobCard
              key={job.id || job._id}
              job={job}
              onToggleSave={handleRemoveSaved}
              onApply={(target) => setApplyModalJob(target)}
              savingId={savingId}
            />
          ))}
        </div>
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

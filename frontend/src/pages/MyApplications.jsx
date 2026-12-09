import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  Calendar,
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  Eye,
  FileCheck2,
  FileText,
  MapPin,
  Search,
  Sparkles,
} from 'lucide-react';
import PageContainer from '../components/PageContainer';
import Card from '../components/Card';
import Button from '../components/Button';
import Alert from '../components/Alert';
import Badge from '../components/Badge';
import ResumeViewerModal from '../components/ResumeViewerModal';
import CompanyAvatar from '../components/jobs/CompanyAvatar';
import ApplicationStatusTimeline from '../components/jobs/ApplicationStatusTimeline';
import { CelebrationMilestoneIllustration } from '../components/illustrations/CareerIllustrations';
import {
  AnimatedCounter,
  CelebrationBurst,
  StaggerContainer,
  StaggerItem,
} from '../components/motion/MotionPrimitives';
import useDebounce from '../hooks/useDebounce';
import { DASHBOARD_ROUTE } from '../context/AuthContext';
import applicationService from '../services/applicationService';
import { extractApiError } from '../services/api';
import {
  APPLICATION_STATUSES,
  STATUS_BADGE_MAP,
  formatDateTime,
  formatFileSize,
  formatResumeFileType,
  triggerBlobDownload,
} from '../utils/jobFormatters';

const POSITIVE_STATUSES = new Set(['Shortlisted', 'Interview', 'Accepted']);

const MyApplications = () => {
  const shouldReduceMotion = useReducedMotion();
  const [applications, setApplications] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery, 300);

  const [expandedId, setExpandedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [downloadingId, setDownloadingId] = useState(null);

  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerApp, setViewerApp] = useState(null);
  const [viewerLoading, setViewerLoading] = useState(false);
  const [viewerError, setViewerError] = useState('');
  const [viewerData, setViewerData] = useState(null);

  const revokePreviewUrl = (data) => {
    if (data?.previewType === 'pdf' && data?.url) {
      window.URL.revokeObjectURL(data.url);
    }
  };

  useEffect(() => {
    return () => {
      revokePreviewUrl(viewerData);
    };
  }, [viewerData]);

  const handlePreviewResume = async (app) => {
    const appId = app.id || app._id;
    if (!app.resume?.originalName) return;

    setViewerApp(app);
    setViewerOpen(true);
    setViewerLoading(true);
    setViewerError('');
    setViewerData((prev) => {
      revokePreviewUrl(prev);
      return null;
    });

    try {
      const result = await applicationService.previewApplicationResume(
        appId,
        app.resume.mimeType
      );
      if (result?.previewType === 'pdf' && result?.blob) {
        const url = window.URL.createObjectURL(result.blob);
        setViewerData({ previewType: 'pdf', url });
      } else {
        setViewerData(result);
      }
    } catch (error) {
      setViewerError(extractApiError(error).message);
    } finally {
      setViewerLoading(false);
    }
  };

  const handleDownloadResume = async (app) => {
    const appId = app.id || app._id;
    if (!app.resume?.originalName) return;

    setDownloadingId(appId);
    setErrorMsg('');
    try {
      const blob = await applicationService.downloadApplicationResume(appId);
      triggerBlobDownload(blob, app.resume.originalName);
    } catch (error) {
      setErrorMsg(extractApiError(error).message);
    } finally {
      setDownloadingId(null);
    }
  };

  const handleCloseViewer = () => {
    setViewerOpen(false);
    setViewerError('');
    setViewerApp(null);
    setViewerData((prev) => {
      revokePreviewUrl(prev);
      return null;
    });
  };

  const loadApplications = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await applicationService.getMyApplications({
        status: statusFilter,
        q: debouncedSearch.trim(),
      });
      if (res?.success) {
        setApplications(res.applications || []);
      }
    } catch (error) {
      setErrorMsg(extractApiError(error).message);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, debouncedSearch]);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  const positiveCount = useMemo(
    () => applications.filter((app) => POSITIVE_STATUSES.has(app.status)).length,
    [applications]
  );

  return (
    <PageContainer className="space-y-6">
      {/* Midnight Purple Journey Header */}
      <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#140B2E] via-[#261659] to-[#4C1D95] text-white p-6 sm:p-8 shadow-glow border border-[#A78BFA]/25">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 w-64 h-64 rounded-full bg-[#FB7185]/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 left-10 w-64 h-64 rounded-full bg-[#7C3AED]/30 blur-3xl"
        />

        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-5">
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
                My Applications
              </h1>
              {!loading && (
                <Badge variant="peach">
                  <AnimatedCounter value={applications.length} /> total
                </Badge>
              )}
            </div>
            <p className="text-[14px] text-[#DDD6FE] max-w-xl">
              {positiveCount > 0
                ? `You have ${positiveCount} positive milestone${
                    positiveCount > 1 ? 's' : ''
                  } in progress! Celebrate every step forward.`
                : 'Follow every application stage from submission to selection in one calm, uplifting timeline.'}
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            {positiveCount > 0 && (
              <CelebrationMilestoneIllustration className="hidden sm:inline-flex w-24 h-24" />
            )}
            <Link to={DASHBOARD_ROUTE}>
              <Button variant="coral" size="sm">
                <Sparkles className="w-4 h-4" />
                <span>Find More Jobs</span>
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Search & Status Filter Controls */}
      <Card glass padding="p-4 sm:p-5" className="space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-[#7C3AED] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search applications by job title, company, or location..."
            aria-label="Search applications"
            className="w-full h-11 pl-10 pr-3.5 rounded-[12px] border border-[#E7E0F5] bg-[#FFFFFF] text-[14px] text-[#1A103D] placeholder-[#5E547A]/60 focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/20 focus:border-[#7C3AED] transition-all"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setStatusFilter('')}
            className={`px-3.5 py-1.5 rounded-full text-[13px] font-semibold border transition-all ${
              statusFilter === ''
                ? 'bg-gradient-to-r from-[#7C3AED] to-[#9333EA] text-[#FFFFFF] border-transparent shadow-sm'
                : 'bg-[#F6F2FC] text-[#5E547A] border-[#E7E0F5] hover:border-[#A78BFA] hover:text-[#1A103D]'
            }`}
          >
            All Statuses
          </button>
          {APPLICATION_STATUSES.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3.5 py-1.5 rounded-full text-[13px] font-semibold border transition-all ${
                statusFilter === status
                  ? 'bg-gradient-to-r from-[#7C3AED] to-[#9333EA] text-[#FFFFFF] border-transparent shadow-sm'
                  : 'bg-[#F6F2FC] text-[#5E547A] border-[#E7E0F5] hover:border-[#A78BFA] hover:text-[#1A103D]'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </Card>

      {errorMsg && (
        <Alert type="error" message={errorMsg} onClose={() => setErrorMsg('')} />
      )}

      {/* Applications List */}
      {loading ? (
        <div className="space-y-4" aria-label="Loading applications">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="bg-[#FFFFFF] border border-[#E7E0F5] rounded-[20px] p-6 shadow-card space-y-3"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-[14px] bg-[#EDE9FE]/80 animate-shimmer shrink-0" />
                <div className="space-y-2 flex-1">
                  <div className="h-4 w-56 rounded-full bg-[#EDE9FE]/80 animate-shimmer" />
                  <div className="h-3.5 w-36 rounded-full bg-[#F5F3FF] animate-shimmer" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : applications.length === 0 ? (
        <Card glass className="text-center py-14 space-y-4">
          <div className="w-14 h-14 rounded-[18px] bg-gradient-to-br from-[#EDE9FE] to-[#FFEDD5] text-[#7C3AED] flex items-center justify-center mx-auto shadow-sm">
            <FileCheck2 className="w-6 h-6" />
          </div>
          <h2 className="font-display text-[21px] font-bold text-[#1A103D]">
            {statusFilter || searchQuery.trim()
              ? 'No matching applications found'
              : 'No Applications Submitted Yet'}
          </h2>
          <p className="text-[14px] text-[#5E547A] max-w-md mx-auto leading-relaxed">
            {statusFilter || searchQuery.trim()
              ? 'Try clearing your search or status filter to see all of your applications.'
              : 'Start exploring open positions and submit your first application directly from the Job Dashboard.'}
          </p>
          <div className="pt-1 flex justify-center gap-3">
            {(statusFilter || searchQuery.trim()) && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setStatusFilter('');
                  setSearchQuery('');
                }}
              >
                Reset Filters
              </Button>
            )}
            <Link to={DASHBOARD_ROUTE}>
              <Button variant="primary" size="sm">
                Browse Open Jobs
              </Button>
            </Link>
          </div>
        </Card>
      ) : (
        <StaggerContainer className="space-y-4">
          {applications.map((app) => {
            const appId = app.id || app._id;
            const job = app.job;
            const jobId = job?.id || job?._id;
            const badgeCfg = STATUS_BADGE_MAP[app.status] || {
              variant: 'neutral',
              label: app.status,
            };
            const isExpanded = expandedId === appId;
            const isPositive = POSITIVE_STATUSES.has(app.status);

            return (
              <StaggerItem key={appId}>
                <Card
                  hoverable
                  padding="p-5 sm:p-6"
                  className={`space-y-4 relative overflow-hidden ${
                    isPositive ? 'ring-1 ring-[#10B981]/25 bg-gradient-to-br from-[#FFFFFF] to-[#FBF9FF]' : ''
                  }`}
                >
                  {isPositive && (
                    <span
                      aria-hidden="true"
                      className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#7C3AED] via-[#FB7185] to-[#10B981]"
                    />
                  )}

                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-start gap-3.5 min-w-0">
                      <CompanyAvatar
                        company={job?.company || 'Company'}
                        logoUrl={job?.companyLogo}
                      />
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          {jobId ? (
                            <Link
                              to={`/jobs/${jobId}`}
                              className="text-[17px] font-bold text-[#1A103D] hover:text-[#7C3AED] transition-colors"
                            >
                              {job.title}
                            </Link>
                          ) : (
                            <span className="text-[17px] font-bold text-[#1A103D]">
                              Position Unavailable
                            </span>
                          )}
                          <span className="relative inline-flex">
                            {isPositive && <CelebrationBurst active />}
                            <Badge variant={badgeCfg.variant}>{badgeCfg.label}</Badge>
                          </span>
                        </div>

                        <p className="text-[14px] font-semibold text-[#5E547A]">
                          {job?.company || 'Unknown Company'}
                        </p>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-[#5E547A]">
                          {job?.location && (
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-[#7C3AED]" />
                              {job.location}
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-[#FB7185]" />
                            Applied {formatDateTime(app.appliedAt || app.createdAt)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      <Button
                        variant={isExpanded ? 'secondary' : 'outline'}
                        size="sm"
                        onClick={() =>
                          setExpandedId((prev) => (prev === appId ? null : appId))
                        }
                      >
                        <span>{isExpanded ? 'Hide Details' : 'Status & Timeline'}</span>
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </Button>

                      {jobId && (
                        <Link to={`/jobs/${jobId}`}>
                          <Button variant="secondary" size="sm">
                            <span>View Job</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Button>
                        </Link>
                      )}
                    </div>
                  </div>

                  {/* Submitted Resume Snapshot Section */}
                  <div className="p-3.5 sm:p-4 rounded-[14px] bg-[#FBF9FF] border border-[#E7E0F5] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    {app.resume?.originalName ? (
                      <>
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-9 h-9 rounded-[10px] bg-gradient-to-br from-[#7C3AED] to-[#A855F7] text-[#FFFFFF] flex items-center justify-center shrink-0">
                            <FileText className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-[#7C3AED]">
                              Submitted Resume
                            </p>
                            <p className="text-[14px] font-semibold text-[#1A103D] truncate">
                              {app.resume.originalName}
                            </p>
                            <p className="text-[12px] text-[#5E547A]">
                              {formatResumeFileType(
                                app.resume.mimeType,
                                app.resume.originalName
                              )}
                              {app.resume.size ? ` · ${formatFileSize(app.resume.size)}` : ''}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            onClick={() => handlePreviewResume(app)}
                          >
                            <Eye className="w-4 h-4" />
                            <span>Preview Resume</span>
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            loading={downloadingId === appId}
                            onClick={() => handleDownloadResume(app)}
                          >
                            <Download className="w-4 h-4" />
                            <span>Download Resume</span>
                          </Button>
                        </div>
                      </>
                    ) : (
                      <div className="flex items-center gap-2.5 text-[13.5px] text-[#5E547A]">
                        <FileText className="w-4 h-4 text-[#A78BFA] shrink-0" />
                        <span>No resume attached</span>
                      </div>
                    )}
                  </div>

                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        initial={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={shouldReduceMotion ? undefined : { opacity: 0, height: 0 }}
                        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="space-y-4 pt-2">
                          {app.coverLetter && (
                            <div className="p-4 rounded-[14px] bg-[#FBF9FF] border border-[#E7E0F5] space-y-1.5">
                              <p className="text-[12px] font-bold uppercase tracking-wider text-[#7C3AED]">
                                Submitted Cover Letter
                              </p>
                              <p className="text-[14px] text-[#1A103D] leading-relaxed whitespace-pre-line">
                                {app.coverLetter}
                              </p>
                            </div>
                          )}

                          <ApplicationStatusTimeline
                            status={app.status}
                            statusHistory={app.statusHistory}
                            appliedAt={app.appliedAt || app.createdAt}
                          />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </Card>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      )}

      <ResumeViewerModal
        isOpen={viewerOpen}
        onClose={handleCloseViewer}
        resume={viewerApp?.resume}
        previewData={viewerData}
        loading={viewerLoading}
        error={viewerError}
        onDownload={viewerApp ? () => handleDownloadResume(viewerApp) : undefined}
        downloading={Boolean(viewerApp && downloadingId === (viewerApp.id || viewerApp._id))}
      />
    </PageContainer>
  );
};

export default MyApplications;

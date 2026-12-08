import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FileCheck2,
  MapPin,
  Search,
} from 'lucide-react';
import PageContainer from '../components/PageContainer';
import Card from '../components/Card';
import Button from '../components/Button';
import Alert from '../components/Alert';
import Loader from '../components/Loader';
import Badge from '../components/Badge';
import CompanyAvatar from '../components/jobs/CompanyAvatar';
import ApplicationStatusTimeline from '../components/jobs/ApplicationStatusTimeline';
import useDebounce from '../hooks/useDebounce';
import { DASHBOARD_ROUTE } from '../context/AuthContext';
import applicationService from '../services/applicationService';
import { extractApiError } from '../services/api';
import {
  APPLICATION_STATUSES,
  STATUS_BADGE_MAP,
  formatDate,
} from '../utils/jobFormatters';

const MyApplications = () => {
  const [applications, setApplications] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery, 300);

  const [expandedId, setExpandedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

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

  return (
    <PageContainer className="space-y-6">
      {/* Page Header */}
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
              My Applications
            </h1>
            {!loading && (
              <Badge variant="primary">{applications.length} total</Badge>
            )}
          </div>
          <p className="text-[14px] text-[#64748B]">
            Track every submitted application, review status updates, and view job details.
          </p>
        </div>

        <Link to={DASHBOARD_ROUTE}>
          <Button variant="secondary" size="sm">
            Find More Jobs
          </Button>
        </Link>
      </div>

      {/* Search & Status Filter Controls */}
      <Card padding="p-4 sm:p-5" className="space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search applications by job title, company, or location..."
            aria-label="Search applications"
            className="w-full h-11 pl-10 pr-3.5 rounded-[8px] border border-[#E2E8F0] bg-[#FFFFFF] text-[14px] text-[#0F172A] placeholder-[#64748B]/70 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setStatusFilter('')}
            className={`px-3 py-1.5 rounded-full text-[13px] font-medium border transition-colors ${
              statusFilter === ''
                ? 'bg-[#2563EB] text-[#FFFFFF] border-[#2563EB]'
                : 'bg-[#F8FAFC] text-[#64748B] border-[#E2E8F0] hover:text-[#0F172A]'
            }`}
          >
            All Statuses
          </button>
          {APPLICATION_STATUSES.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-full text-[13px] font-medium border transition-colors ${
                statusFilter === status
                  ? 'bg-[#2563EB] text-[#FFFFFF] border-[#2563EB]'
                  : 'bg-[#F8FAFC] text-[#64748B] border-[#E2E8F0] hover:text-[#0F172A]'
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
        <div className="py-16 flex justify-center">
          <Loader message="Loading your applications..." />
        </div>
      ) : applications.length === 0 ? (
        <Card className="text-center py-14 space-y-4">
          <div className="w-12 h-12 rounded-[12px] bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center mx-auto">
            <FileCheck2 className="w-6 h-6" />
          </div>
          <h2 className="text-[20px] font-semibold text-[#0F172A]">
            {statusFilter || searchQuery.trim()
              ? 'No matching applications found'
              : 'No Applications Submitted Yet'}
          </h2>
          <p className="text-[14px] text-[#64748B] max-w-md mx-auto">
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
        <div className="space-y-4">
          {applications.map((app) => {
            const appId = app.id || app._id;
            const job = app.job;
            const jobId = job?.id || job?._id;
            const badgeCfg = STATUS_BADGE_MAP[app.status] || {
              variant: 'neutral',
              label: app.status,
            };
            const isExpanded = expandedId === appId;

            return (
              <Card key={appId} padding="p-5 sm:p-6" className="space-y-4">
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
                            className="text-[17px] font-semibold text-[#0F172A] hover:text-[#2563EB] transition-colors"
                          >
                            {job.title}
                          </Link>
                        ) : (
                          <span className="text-[17px] font-semibold text-[#0F172A]">
                            Position Unavailable
                          </span>
                        )}
                        <Badge variant={badgeCfg.variant}>{badgeCfg.label}</Badge>
                      </div>

                      <p className="text-[14px] font-medium text-[#64748B]">
                        {job?.company || 'Unknown Company'}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-[#64748B]">
                        {job?.location && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5" />
                            {job.location}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          Applied {formatDate(app.appliedAt || app.createdAt)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <Button
                      variant="outline"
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

                {isExpanded && (
                  <div className="space-y-4 pt-2">
                    {app.coverLetter && (
                      <div className="p-3.5 rounded-[8px] bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
                        <p className="text-[12px] font-semibold uppercase tracking-wider text-[#64748B]">
                          Submitted Cover Letter
                        </p>
                        <p className="text-[14px] text-[#0F172A] leading-relaxed whitespace-pre-line">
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
                )}
              </Card>
            );
          })}
        </div>
      )}
    </PageContainer>
  );
};

export default MyApplications;

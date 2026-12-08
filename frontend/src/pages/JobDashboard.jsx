import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Bookmark,
  Briefcase,
  ChevronDown,
  ChevronUp,
  Clock,
  FileCheck2,
  MapPin,
  Search,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import PageContainer from '../components/PageContainer';
import Card from '../components/Card';
import Button from '../components/Button';
import Alert from '../components/Alert';
import Loader from '../components/Loader';
import Badge from '../components/Badge';
import JobCard from '../components/jobs/JobCard';
import JobFilters from '../components/jobs/JobFilters';
import ApplyJobModal from '../components/jobs/ApplyJobModal';
import PreferencesModal from '../components/jobs/PreferencesModal';
import useDebounce from '../hooks/useDebounce';
import { useAuth } from '../context/AuthContext';
import jobService from '../services/jobService';
import savedJobService from '../services/savedJobService';
import { extractApiError } from '../services/api';

const CATEGORY_SHORTCUTS = [
  { label: 'All Roles', value: '' },
  { label: 'Frontend', value: 'Frontend' },
  { label: 'Backend', value: 'Backend' },
  { label: 'Full Stack', value: 'Full Stack' },
  { label: 'Software Engineering', value: 'Software Engineering' },
  { label: 'Data & Analytics', value: 'Data & Analytics' },
  { label: 'Design', value: 'Design' },
  { label: 'DevOps', value: 'DevOps' },
  { label: 'QA & Testing', value: 'QA & Testing' },
  { label: 'Internship', value: 'Internship' },
];

const JobDashboard = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  // Initialize filter state from URL query params
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [locationQuery, setLocationQuery] = useState(
    searchParams.get('location') || ''
  );
  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '',
    jobType: (searchParams.get('jobType') || '').split(',').filter(Boolean),
    experienceLevel: (searchParams.get('experienceLevel') || '')
      .split(',')
      .filter(Boolean),
    workMode: (searchParams.get('workMode') || '').split(',').filter(Boolean),
    skills: searchParams.get('skills') || '',
    salaryMin: searchParams.get('salaryMin') || '',
    salaryMax: searchParams.get('salaryMax') || '',
    postedWithin: searchParams.get('postedWithin') || '',
    sort: searchParams.get('sort') || 'latest',
  });

  const debouncedSearch = useDebounce(searchQuery, 350);
  const debouncedLocation = useDebounce(locationQuery, 350);
  const debouncedSkills = useDebounce(filters.skills, 350);

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Data states
  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 8,
    totalPages: 1,
    hasMore: false,
  });
  const [totalActiveJobs, setTotalActiveJobs] = useState(0);
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [hasProfileData, setHasProfileData] = useState(false);
  const [preferences, setPreferences] = useState(null);
  const [recentlyViewed, setRecentlyViewed] = useState([]);

  const [loadingJobs, setLoadingJobs] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadingDiscovery, setLoadingDiscovery] = useState(true);
  const [feedback, setFeedback] = useState(null);
  const [savingId, setSavingId] = useState(null);

  const [applyModalJob, setApplyModalJob] = useState(null);
  const [prefModalOpen, setPrefModalOpen] = useState(false);

  const hasActiveFilters = useMemo(() => {
    return Boolean(
      searchQuery.trim() ||
        locationQuery.trim() ||
        filters.category ||
        filters.jobType.length > 0 ||
        filters.experienceLevel.length > 0 ||
        filters.workMode.length > 0 ||
        filters.skills.trim() ||
        filters.salaryMin ||
        filters.salaryMax ||
        filters.postedWithin
    );
  }, [searchQuery, locationQuery, filters]);

  // Keep URL query parameters synchronized with current filters
  useEffect(() => {
    const nextParams = new URLSearchParams();
    if (debouncedSearch.trim()) nextParams.set('q', debouncedSearch.trim());
    if (debouncedLocation.trim()) {
      nextParams.set('location', debouncedLocation.trim());
    }
    if (filters.category) nextParams.set('category', filters.category);
    if (filters.jobType.length > 0) {
      nextParams.set('jobType', filters.jobType.join(','));
    }
    if (filters.experienceLevel.length > 0) {
      nextParams.set('experienceLevel', filters.experienceLevel.join(','));
    }
    if (filters.workMode.length > 0) {
      nextParams.set('workMode', filters.workMode.join(','));
    }
    if (debouncedSkills.trim()) nextParams.set('skills', debouncedSkills.trim());
    if (filters.salaryMin) nextParams.set('salaryMin', filters.salaryMin);
    if (filters.salaryMax) nextParams.set('salaryMax', filters.salaryMax);
    if (filters.postedWithin) nextParams.set('postedWithin', filters.postedWithin);
    if (filters.sort && filters.sort !== 'latest') nextParams.set('sort', filters.sort);

    setSearchParams(nextParams, { replace: true });
  }, [
    debouncedSearch,
    debouncedLocation,
    debouncedSkills,
    filters.category,
    filters.jobType,
    filters.experienceLevel,
    filters.workMode,
    filters.salaryMin,
    filters.salaryMax,
    filters.postedWithin,
    filters.sort,
    setSearchParams,
  ]);

  const buildJobQueryParams = useCallback(
    (pageNum = 1) => ({
      q: debouncedSearch.trim(),
      location: debouncedLocation.trim(),
      category: filters.category,
      jobType: filters.jobType.join(','),
      experienceLevel: filters.experienceLevel.join(','),
      workMode: filters.workMode.join(','),
      skills: debouncedSkills.trim(),
      salaryMin: filters.salaryMin,
      salaryMax: filters.salaryMax,
      postedWithin: filters.postedWithin,
      sort: filters.sort,
      page: pageNum,
      limit: 8,
    }),
    [debouncedSearch, debouncedLocation, debouncedSkills, filters]
  );

  // Fetch filtered job listings
  const fetchJobs = useCallback(
    async (pageNum = 1, append = false) => {
      if (append) {
        setLoadingMore(true);
      } else {
        setLoadingJobs(true);
      }

      try {
        const res = await jobService.getJobs(buildJobQueryParams(pageNum));
        if (res?.success) {
          setJobs((prev) => (append ? [...prev, ...(res.jobs || [])] : res.jobs || []));
          if (res.pagination) setPagination(res.pagination);
          if (typeof res.stats?.totalActive === 'number') {
            setTotalActiveJobs(res.stats.totalActive);
          }
        }
      } catch (error) {
        setFeedback({ type: 'error', message: extractApiError(error).message });
      } finally {
        setLoadingJobs(false);
        setLoadingMore(false);
      }
    },
    [buildJobQueryParams]
  );

  useEffect(() => {
    fetchJobs(1, false);
  }, [fetchJobs]);

  // Fetch featured, recommended, and recently viewed sections
  const fetchDiscoverySections = useCallback(async () => {
    setLoadingDiscovery(true);
    try {
      const requests = [
        jobService.getFeaturedJobs(),
        jobService.getRecommendedJobs(),
      ];
      if (isAuthenticated) {
        requests.push(jobService.getRecentlyViewedJobs());
      }

      const [featuredRes, recRes, recentRes] = await Promise.all(requests);
      if (featuredRes?.success) setFeaturedJobs(featuredRes.jobs || []);
      if (recRes?.success) {
        setRecommendedJobs(recRes.jobs || []);
        setHasProfileData(Boolean(recRes.hasProfileData));
        setPreferences(recRes.preferences || null);
      }
      if (recentRes?.success) setRecentlyViewed(recentRes.jobs || []);
    } catch {
      // Non-blocking secondary sections
    } finally {
      setLoadingDiscovery(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchDiscoverySections();
  }, [fetchDiscoverySections]);

  const handleToggleMultiFilter = (key, value) => {
    setFilters((prev) => {
      const exists = prev[key].includes(value);
      return {
        ...prev,
        [key]: exists
          ? prev[key].filter((item) => item !== value)
          : [...prev[key], value],
      };
    });
  };

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleClearAllFilters = () => {
    setSearchQuery('');
    setLocationQuery('');
    setFilters({
      category: '',
      jobType: [],
      experienceLevel: [],
      workMode: [],
      skills: '',
      salaryMin: '',
      salaryMax: '',
      postedWithin: '',
      sort: 'latest',
    });
  };

  const updateJobStateEverywhere = (jobId, patch) => {
    const applyPatch = (list) =>
      list.map((item) => ((item.id || item._id) === jobId ? { ...item, ...patch } : item));
    setJobs(applyPatch);
    setFeaturedJobs(applyPatch);
    setRecommendedJobs(applyPatch);
    setRecentlyViewed(applyPatch);
  };

  const handleToggleSave = async (job) => {
    const jobId = job.id || job._id;
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location } });
      return;
    }

    setSavingId(jobId);
    setFeedback(null);
    try {
      if (job.isSaved) {
        await savedJobService.unsaveJob(jobId);
        updateJobStateEverywhere(jobId, { isSaved: false });
        setFeedback({ type: 'info', message: `Removed "${job.title}" from saved jobs.` });
      } else {
        await savedJobService.saveJob(jobId);
        updateJobStateEverywhere(jobId, { isSaved: true });
        setFeedback({ type: 'success', message: `Saved "${job.title}" to your saved jobs.` });
      }
    } catch (error) {
      setFeedback({ type: 'error', message: extractApiError(error).message });
    } finally {
      setSavingId(null);
    }
  };

  const handleApplyClick = (job) => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location } });
      return;
    }
    setApplyModalJob(job);
  };

  const handleApplySuccess = (jobId, application) => {
    updateJobStateEverywhere(jobId, {
      hasApplied: true,
      applicationInfo: {
        applicationId: application?._id,
        status: application?.status || 'Applied',
        appliedAt: application?.appliedAt,
      },
    });
    setFeedback({
      type: 'success',
      message: 'Application submitted! You can track its progress in My Applications.',
    });
  };

  const handlePreferencesSaved = () => {
    setFeedback({
      type: 'success',
      message: 'Skills and preferences updated. Recommendations refreshed.',
    });
    fetchJobs(1, false);
    fetchDiscoverySections();
  };

  return (
    <PageContainer className="space-y-8">
      {/* Top Personalized Header & Quick Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#2563EB]">
            <Briefcase className="w-4 h-4" />
            <span>
              {totalActiveJobs > 0
                ? `${totalActiveJobs} Active Opportunities Available`
                : 'Explore Career Opportunities'}
            </span>
          </div>
          <h1 className="text-[28px] sm:text-[32px] font-bold text-[#0F172A] tracking-tight">
            {isAuthenticated && user?.name
              ? `Welcome back, ${user.name}`
              : 'Discover Your Next Career Role'}
          </h1>
          <p className="text-[14px] sm:text-[15px] text-[#64748B]">
            Search curated opportunities, check your skill match, and track applications in one place.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isAuthenticated && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPrefModalOpen(true)}
            >
              <Sparkles className="w-4 h-4 text-[#2563EB]" />
              <span>My Skills &amp; Match</span>
            </Button>
          )}
          <Link to="/saved-jobs">
            <Button variant="outline" size="sm">
              <Bookmark className="w-4 h-4 text-[#2563EB]" />
              <span>Saved Jobs</span>
            </Button>
          </Link>
          <Link to="/applications">
            <Button variant="secondary" size="sm">
              <FileCheck2 className="w-4 h-4" />
              <span>My Applications</span>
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

      {/* Search Bar & Location Bar */}
      <Card padding="p-4 sm:p-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search job title, company, or keywords..."
              aria-label="Search job title, company, or keywords"
              className="w-full h-11 pl-10 pr-3.5 rounded-[8px] border border-[#E2E8F0] bg-[#FFFFFF] text-[14px] sm:text-[15px] text-[#0F172A] placeholder-[#64748B]/70 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
            />
          </div>

          <div className="md:col-span-4 relative">
            <MapPin className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={locationQuery}
              onChange={(e) => setLocationQuery(e.target.value)}
              placeholder="City, state, or Remote..."
              aria-label="Filter by location"
              className="w-full h-11 pl-10 pr-3.5 rounded-[8px] border border-[#E2E8F0] bg-[#FFFFFF] text-[14px] sm:text-[15px] text-[#0F172A] placeholder-[#64748B]/70 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
            />
          </div>

          <div className="md:col-span-2 flex gap-2">
            <select
              value={filters.sort}
              onChange={(e) => handleFilterChange('sort', e.target.value)}
              aria-label="Sort jobs"
              className="w-full h-11 px-3 rounded-[8px] border border-[#E2E8F0] bg-[#FFFFFF] text-[14px] font-medium text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
            >
              <option value="latest">Latest</option>
              <option value="salary_high">Highest Salary</option>
              <option value="salary_low">Lowest Salary</option>
            </select>
          </div>
        </div>

        {/* Job Category Shortcuts */}
        <div className="mt-4 pt-4 border-t border-[#E2E8F0] flex items-center gap-2 overflow-x-auto pb-1">
          {CATEGORY_SHORTCUTS.map((cat) => {
            const active = filters.category === cat.value;
            return (
              <button
                key={cat.label}
                type="button"
                onClick={() => handleFilterChange('category', cat.value)}
                className={`px-3.5 py-1.5 rounded-full text-[13px] font-medium whitespace-nowrap border transition-colors ${
                  active
                    ? 'bg-[#2563EB] text-[#FFFFFF] border-[#2563EB]'
                    : 'bg-[#F8FAFC] text-[#64748B] border-[#E2E8F0] hover:border-[#2563EB]/50 hover:text-[#0F172A]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </Card>

      {/* Main Content Grid: Sidebar Filters + Job Results */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Mobile Filter Toggle */}
        <div className="lg:hidden">
          <Button
            variant="outline"
            fullWidth
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
          >
            <SlidersHorizontal className="w-4 h-4 text-[#2563EB]" />
            <span>{mobileFiltersOpen ? 'Hide Filters' : 'Show Filters'}</span>
            {mobileFiltersOpen ? (
              <ChevronUp className="w-4 h-4 ml-auto" />
            ) : (
              <ChevronDown className="w-4 h-4 ml-auto" />
            )}
          </Button>
        </div>

        {/* Left Filter Panel */}
        <aside
          className={`lg:col-span-4 xl:col-span-3 ${
            mobileFiltersOpen ? 'block' : 'hidden lg:block'
          }`}
        >
          <JobFilters
            filters={filters}
            onFilterChange={handleFilterChange}
            onToggleMultiFilter={handleToggleMultiFilter}
            onClearAll={handleClearAllFilters}
            hasActiveFilters={hasActiveFilters}
          />
        </aside>

        {/* Right Job Listing Column */}
        <div className="lg:col-span-8 xl:col-span-9 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h2 className="text-[20px] sm:text-[22px] font-semibold text-[#0F172A]">
                {hasActiveFilters ? 'Matching Jobs' : 'Latest Job Openings'}
              </h2>
              <Badge variant="primary">{pagination.total} found</Badge>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearAllFilters}
                className="text-[13px] font-semibold text-[#2563EB] hover:underline"
              >
                Clear all filters
              </button>
            )}
          </div>

          {loadingJobs ? (
            <div className="py-14 flex justify-center">
              <Loader message="Loading matching jobs..." />
            </div>
          ) : jobs.length === 0 ? (
            <Card className="text-center py-12 space-y-3">
              <div className="w-12 h-12 rounded-[12px] bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center mx-auto">
                <Search className="w-6 h-6" />
              </div>
              <h3 className="text-[18px] font-semibold text-[#0F172A]">
                No jobs matched your criteria
              </h3>
              <p className="text-[14px] text-[#64748B] max-w-md mx-auto">
                Try broadening your keywords, removing location restrictions, or resetting your active filters.
              </p>
              <div className="pt-2">
                <Button variant="secondary" size="sm" onClick={handleClearAllFilters}>
                  Clear All Filters
                </Button>
              </div>
            </Card>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {jobs.map((job) => (
                  <JobCard
                    key={job.id || job._id}
                    job={job}
                    onToggleSave={handleToggleSave}
                    onApply={handleApplyClick}
                    savingId={savingId}
                  />
                ))}
              </div>

              {pagination.hasMore && (
                <div className="pt-2 flex justify-center">
                  <Button
                    variant="outline"
                    onClick={() => fetchJobs(pagination.page + 1, true)}
                    loading={loadingMore}
                  >
                    Load More Jobs ({pagination.total - jobs.length} remaining)
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Discovery Sections (shown cleanly below when browsing) */}
      {!loadingDiscovery && (
        <div className="space-y-8 pt-4 border-t border-[#E2E8F0]">
          {/* Smart Job Recommendations */}
          {recommendedJobs.length > 0 && (
            <section className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-[#2563EB]" />
                    <h2 className="text-[20px] sm:text-[22px] font-semibold text-[#0F172A]">
                      Recommended for You
                    </h2>
                  </div>
                  <p className="text-[13px] text-[#64748B] mt-0.5">
                    {hasProfileData
                      ? 'Ranked using our transparent rule-based match score from your skills and preferences.'
                      : 'Add your skills and experience level to see personalized match percentages.'}
                  </p>
                </div>

                {isAuthenticated && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPrefModalOpen(true)}
                  >
                    {hasProfileData ? 'Update Skills & Match' : 'Set My Skills'}
                  </Button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {recommendedJobs.slice(0, 3).map((job) => (
                  <JobCard
                    key={`rec-${job.id || job._id}`}
                    job={job}
                    onToggleSave={handleToggleSave}
                    onApply={handleApplyClick}
                    savingId={savingId}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Featured Jobs */}
          {featuredJobs.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#2563EB]" />
                <h2 className="text-[20px] sm:text-[22px] font-semibold text-[#0F172A]">
                  Featured Opportunities
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {featuredJobs.slice(0, 3).map((job) => (
                  <JobCard
                    key={`feat-${job.id || job._id}`}
                    job={job}
                    onToggleSave={handleToggleSave}
                    onApply={handleApplyClick}
                    savingId={savingId}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Recently Viewed Jobs */}
          {isAuthenticated && recentlyViewed.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-[#2563EB]" />
                <h2 className="text-[20px] sm:text-[22px] font-semibold text-[#0F172A]">
                  Recently Viewed
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {recentlyViewed.slice(0, 3).map((job) => (
                  <JobCard
                    key={`recent-${job.id || job._id}`}
                    job={job}
                    onToggleSave={handleToggleSave}
                    onApply={handleApplyClick}
                    savingId={savingId}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Modals */}
      <ApplyJobModal
        job={applyModalJob}
        user={user}
        isOpen={Boolean(applyModalJob)}
        onClose={() => setApplyModalJob(null)}
        onSuccess={handleApplySuccess}
      />

      <PreferencesModal
        isOpen={prefModalOpen}
        initialPreferences={preferences}
        onClose={() => setPrefModalOpen(false)}
        onSaved={handlePreferencesSaved}
      />
    </PageContainer>
  );
};

export default JobDashboard;

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ChevronDown,
  ChevronUp,
  Clock,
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
import Badge from '../components/Badge';
import JobCard from '../components/jobs/JobCard';
import JobFilters from '../components/jobs/JobFilters';
import ApplyJobModal from '../components/jobs/ApplyJobModal';
import PreferencesModal from '../components/jobs/PreferencesModal';
import DashboardOverview from '../components/jobs/DashboardOverview';
import {
  JobCardSkeleton,
  ScrollReveal,
  StaggerContainer,
  StaggerItem,
} from '../components/motion/MotionPrimitives';
import useDebounce from '../hooks/useDebounce';
import { useAuth } from '../context/AuthContext';
import jobService from '../services/jobService';
import savedJobService from '../services/savedJobService';
import applicationService from '../services/applicationService';
import { getProfile, getProfilePicture } from '../services/profileService';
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
  const shouldReduceMotion = useReducedMotion();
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

  // Authenticated Dashboard Overview states (real API data)
  const [profile, setProfile] = useState(null);
  const [pictureUrl, setPictureUrl] = useState('');
  const [applications, setApplications] = useState([]);
  const [savedJobsList, setSavedJobsList] = useState([]);
  const [loadingOverview, setLoadingOverview] = useState(false);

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

  // Fetch authenticated dashboard summary data (profile, applications, saved jobs)
  useEffect(() => {
    if (!isAuthenticated) {
      setProfile(null);
      setApplications([]);
      setSavedJobsList([]);
      return;
    }

    let active = true;
    setLoadingOverview(true);

    Promise.allSettled([
      getProfile(),
      applicationService.getMyApplications(),
      savedJobService.getSavedJobs(),
    ])
      .then(([profileRes, appsRes, savedRes]) => {
        if (!active) return;
        if (profileRes.status === 'fulfilled') {
          setProfile(profileRes.value?.data?.profile || null);
        }
        if (appsRes.status === 'fulfilled' && appsRes.value?.success) {
          setApplications(appsRes.value.applications || []);
        }
        if (savedRes.status === 'fulfilled' && savedRes.value?.success) {
          setSavedJobsList(savedRes.value.jobs || []);
        }
      })
      .finally(() => {
        if (active) setLoadingOverview(false);
      });

    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  // Load user's profile picture when present
  useEffect(() => {
    let active = true;
    let objectUrl;
    if (!isAuthenticated || !profile?.profilePicture) {
      setPictureUrl('');
      return undefined;
    }
    getProfilePicture()
      .then((blob) => {
        objectUrl = URL.createObjectURL(blob);
        if (active) setPictureUrl(objectUrl);
        else URL.revokeObjectURL(objectUrl);
      })
      .catch(() => {
        // Non-blocking fallback to initial monogram
      });
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [isAuthenticated, profile?.profilePicture?.uploadedAt]);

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
        setSavedJobsList((prev) =>
          prev.filter((item) => (item.id || item._id) !== jobId)
        );
        setFeedback({ type: 'info', message: `Removed "${job.title}" from saved jobs.` });
      } else {
        await savedJobService.saveJob(jobId);
        updateJobStateEverywhere(jobId, { isSaved: true });
        setSavedJobsList((prev) => [job, ...prev.filter((i) => (i.id || i._id) !== jobId)]);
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
    if (application) {
      setApplications((prev) => [application, ...prev]);
    }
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
      {/* Creative Personalized Welcome & Career Dashboard Overview */}
      <DashboardOverview
        user={user}
        isAuthenticated={isAuthenticated}
        totalActiveJobs={totalActiveJobs}
        profile={profile}
        pictureUrl={pictureUrl}
        applications={applications}
        savedJobs={savedJobsList}
        recentlyViewed={recentlyViewed}
        loadingOverview={loadingOverview}
        onOpenPreferences={() => setPrefModalOpen(true)}
      />

      {feedback && (
        <Alert
          type={feedback.type}
          message={feedback.message}
          onClose={() => setFeedback(null)}
        />
      )}

      {/* Modern Glassmorphic Search Bar & Category Shortcuts */}
      <Card glass padding="p-4 sm:p-5" className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 text-[#7C3AED] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search job title, company, or keywords..."
              aria-label="Search job title, company, or keywords"
              className="w-full h-11 pl-10 pr-3.5 rounded-[12px] border border-[#E7E0F5] bg-[#FFFFFF] text-[14px] sm:text-[15px] text-[#1A103D] placeholder-[#5E547A]/60 focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/20 focus:border-[#7C3AED] transition-all"
            />
          </div>

          <div className="md:col-span-4 relative">
            <MapPin className="w-4 h-4 text-[#FB7185] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={locationQuery}
              onChange={(e) => setLocationQuery(e.target.value)}
              placeholder="City, state, or Remote..."
              aria-label="Filter by location"
              className="w-full h-11 pl-10 pr-3.5 rounded-[12px] border border-[#E7E0F5] bg-[#FFFFFF] text-[14px] sm:text-[15px] text-[#1A103D] placeholder-[#5E547A]/60 focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/20 focus:border-[#7C3AED] transition-all"
            />
          </div>

          <div className="md:col-span-2 flex gap-2">
            <select
              value={filters.sort}
              onChange={(e) => handleFilterChange('sort', e.target.value)}
              aria-label="Sort jobs"
              className="w-full h-11 px-3 rounded-[12px] border border-[#E7E0F5] bg-[#FFFFFF] text-[14px] font-semibold text-[#1A103D] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/20 focus:border-[#7C3AED] transition-all"
            >
              <option value="latest">Latest</option>
              <option value="salary_high">Highest Salary</option>
              <option value="salary_low">Lowest Salary</option>
            </select>
          </div>
        </div>

        {/* Job Category Shortcuts */}
        <div className="pt-4 border-t border-[#E7E0F5] flex items-center gap-2 overflow-x-auto pb-1">
          {CATEGORY_SHORTCUTS.map((cat) => {
            const active = filters.category === cat.value;
            return (
              <button
                key={cat.label}
                type="button"
                onClick={() => handleFilterChange('category', cat.value)}
                className={`relative px-3.5 py-1.5 rounded-full text-[13px] font-semibold whitespace-nowrap border transition-all duration-200 ${
                  active
                    ? 'bg-gradient-to-r from-[#7C3AED] to-[#9333EA] text-[#FFFFFF] border-transparent shadow-sm'
                    : 'bg-[#F6F2FC] text-[#5E547A] border-[#E7E0F5] hover:border-[#A78BFA] hover:text-[#1A103D] hover:bg-[#FFFFFF]'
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
        {/* Mobile Filter Toggle & Animated Drawer */}
        <div className="lg:hidden space-y-3">
          <Button
            variant="outline"
            fullWidth
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
          >
            <SlidersHorizontal className="w-4 h-4 text-[#7C3AED]" />
            <span>{mobileFiltersOpen ? 'Hide Filters' : 'Show Filters'}</span>
            {mobileFiltersOpen ? (
              <ChevronUp className="w-4 h-4 ml-auto" />
            ) : (
              <ChevronDown className="w-4 h-4 ml-auto" />
            )}
          </Button>

          <AnimatePresence initial={false}>
            {mobileFiltersOpen && (
              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, height: 0 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <JobFilters
                  filters={filters}
                  onFilterChange={handleFilterChange}
                  onToggleMultiFilter={handleToggleMultiFilter}
                  onClearAll={handleClearAllFilters}
                  hasActiveFilters={hasActiveFilters}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Left Filter Panel (Desktop) */}
        <aside className="hidden lg:block lg:col-span-4 xl:col-span-3 lg:sticky lg:top-20">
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
            <div className="flex items-center gap-2.5">
              <h2 className="font-display text-[20px] sm:text-[22px] font-bold text-[#1A103D]">
                {hasActiveFilters ? 'Matching Jobs' : 'Latest Job Openings'}
              </h2>
              <Badge variant="primary">{pagination.total} found</Badge>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearAllFilters}
                className="text-[13px] font-semibold text-[#7C3AED] hover:underline"
              >
                Clear all filters
              </button>
            )}
          </div>

          {loadingJobs ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5" aria-label="Loading jobs">
              <JobCardSkeleton />
              <JobCardSkeleton />
              <JobCardSkeleton />
              <JobCardSkeleton />
            </div>
          ) : jobs.length === 0 ? (
            <Card glass className="text-center py-14 space-y-3.5">
              <div className="w-14 h-14 rounded-[16px] bg-gradient-to-br from-[#EDE9FE] to-[#FFEDD5] text-[#7C3AED] flex items-center justify-center mx-auto shadow-sm">
                <Search className="w-6 h-6" />
              </div>
              <h3 className="font-display text-[19px] font-bold text-[#1A103D]">
                No jobs matched your criteria
              </h3>
              <p className="text-[14px] text-[#5E547A] max-w-md mx-auto leading-relaxed">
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
              <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {jobs.map((job) => (
                  <StaggerItem key={job.id || job._id}>
                    <JobCard
                      job={job}
                      onToggleSave={handleToggleSave}
                      onApply={handleApplyClick}
                      savingId={savingId}
                    />
                  </StaggerItem>
                ))}
              </StaggerContainer>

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

      {/* Discovery Sections (Recommended, Featured, Recently Viewed) */}
      {!loadingDiscovery && (
        <div className="space-y-10 pt-6 border-t border-[#E7E0F5]">
          {/* Smart Job Recommendations */}
          {recommendedJobs.length > 0 && (
            <ScrollReveal className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-[10px] bg-gradient-to-br from-[#7C3AED] to-[#A855F7] text-white flex items-center justify-center shadow-sm">
                      <TrendingUp className="w-4 h-4" />
                    </div>
                    <h2 className="font-display text-[20px] sm:text-[22px] font-bold text-[#1A103D]">
                      Recommended for You
                    </h2>
                  </div>
                  <p className="text-[13px] text-[#5E547A] mt-1">
                    {hasProfileData
                      ? 'Ranked using our transparent rule-based match score from your skills and preferences.'
                      : 'Add your skills and experience level to see personalized match percentages.'}
                  </p>
                </div>

                {isAuthenticated && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setPrefModalOpen(true)}
                  >
                    {hasProfileData ? 'Update Skills & Match' : 'Set My Skills'}
                  </Button>
                )}
              </div>

              <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {recommendedJobs.slice(0, 3).map((job) => (
                  <StaggerItem key={`rec-${job.id || job._id}`}>
                    <JobCard
                      job={job}
                      onToggleSave={handleToggleSave}
                      onApply={handleApplyClick}
                      savingId={savingId}
                    />
                  </StaggerItem>
                ))}
              </StaggerContainer>
            </ScrollReveal>
          )}

          {/* Featured Jobs */}
          {featuredJobs.length > 0 && (
            <ScrollReveal className="space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-[10px] bg-gradient-to-br from-[#FB7185] to-[#FDBA74] text-white flex items-center justify-center shadow-sm">
                  <Sparkles className="w-4 h-4" />
                </div>
                <h2 className="font-display text-[20px] sm:text-[22px] font-bold text-[#1A103D]">
                  Featured Opportunities
                </h2>
              </div>
              <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {featuredJobs.slice(0, 3).map((job) => (
                  <StaggerItem key={`feat-${job.id || job._id}`}>
                    <JobCard
                      job={job}
                      onToggleSave={handleToggleSave}
                      onApply={handleApplyClick}
                      savingId={savingId}
                    />
                  </StaggerItem>
                ))}
              </StaggerContainer>
            </ScrollReveal>
          )}

          {/* Recently Viewed Jobs */}
          {isAuthenticated && recentlyViewed.length > 0 && (
            <ScrollReveal className="space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-[10px] bg-[#EDE9FE] text-[#7C3AED] flex items-center justify-center">
                  <Clock className="w-4 h-4" />
                </div>
                <h2 className="font-display text-[20px] sm:text-[22px] font-bold text-[#1A103D]">
                  Recently Viewed
                </h2>
              </div>
              <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {recentlyViewed.slice(0, 3).map((job) => (
                  <StaggerItem key={`recent-${job.id || job._id}`}>
                    <JobCard
                      job={job}
                      onToggleSave={handleToggleSave}
                      onApply={handleApplyClick}
                      savingId={savingId}
                    />
                  </StaggerItem>
                ))}
              </StaggerContainer>
            </ScrollReveal>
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

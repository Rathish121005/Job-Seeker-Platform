import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  Bookmark,
  Briefcase,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  FileCheck2,
  Send,
  Sparkles,
  TrendingUp,
  UserCheck,
} from 'lucide-react';
import Card from '../Card';
import Button from '../Button';
import Badge from '../Badge';
import {
  AnimatedCounter,
  AnimatedProgressBar,
  CelebrationBurst,
  FloatingElement,
  StaggerContainer,
  StaggerItem,
} from '../motion/MotionPrimitives';
import { STATUS_BADGE_MAP, formatRelativeDate } from '../../utils/jobFormatters';

const MOTIVATIONAL_QUOTES = [
  'Every application is one step closer to a team that values your craft.',
  'Your journey matters. Stay curious, stay consistent, and trust your growth.',
  'Great careers are built one thoughtful opportunity at a time.',
];

/**
 * Computes profile completion percentage directly from real Profile fields.
 */
const computeProfileCompletion = (profile) => {
  if (!profile) return { percentage: 0, missing: ['Complete onboarding profile'] };

  const checks = [
    { label: 'Phone number', done: Boolean(profile.phone) },
    { label: 'Location', done: Boolean(profile.location) },
    { label: 'Education details', done: Boolean(profile.degree && profile.college) },
    {
      label: 'Technical skills',
      done:
        (Array.isArray(profile.manualSkills) && profile.manualSkills.length > 0) ||
        (Array.isArray(profile.extractedSkills) && profile.extractedSkills.length > 0),
    },
    { label: 'Resume uploaded', done: Boolean(profile.resume?.originalName) },
    {
      label: 'Experience or projects',
      done:
        (Array.isArray(profile.workExperience) && profile.workExperience.length > 0) ||
        (Array.isArray(profile.projects) && profile.projects.length > 0),
    },
  ];

  const completed = checks.filter((c) => c.done).length;
  const percentage = Math.round((completed / checks.length) * 100);
  const missing = checks.filter((c) => !c.done).map((c) => c.label);
  return { percentage, missing };
};

/**
 * Creative Job Seeker Dashboard overview inspired by modern glassmorphic SaaS design.
 * Uses 100% real project data from jobs, applications, saved jobs, and user profile.
 */
const DashboardOverview = ({
  user,
  isAuthenticated,
  totalActiveJobs = 0,
  profile = null,
  pictureUrl = '',
  applications = [],
  savedJobs = [],
  recentlyViewed = [],
  loadingOverview = false,
  onOpenPreferences,
}) => {
  const shouldReduceMotion = useReducedMotion();

  const userInitial = user?.name?.trim()?.[0]?.toUpperCase() || 'U';

  const { percentage: profileCompletion, missing: missingProfileItems } = useMemo(
    () => computeProfileCompletion(profile),
    [profile]
  );

  const stageCounts = useMemo(() => {
    const counts = {
      Applied: 0,
      'Under Review': 0,
      Shortlisted: 0,
      Interview: 0,
      Accepted: 0,
    };
    applications.forEach((app) => {
      if (Object.prototype.hasOwnProperty.call(counts, app.status)) {
        counts[app.status] += 1;
      }
    });
    return counts;
  }, [applications]);

  const positiveMilestones = useMemo(
    () =>
      applications.filter((app) =>
        ['Interview', 'Shortlisted', 'Accepted'].includes(app.status)
      ),
    [applications]
  );

  const interviewApplications = useMemo(
    () => applications.filter((app) => app.status === 'Interview'),
    [applications]
  );

  const recentActivity = useMemo(() => {
    const items = [];
    applications.slice(0, 3).forEach((app) => {
      items.push({
        id: `app-${app.id || app._id}`,
        title: app.job?.title || 'Job Application',
        subtitle: `${app.job?.company || 'Company'} · ${app.status}`,
        time: formatRelativeDate(app.appliedAt || app.createdAt),
        to: '/applications',
        badge: STATUS_BADGE_MAP[app.status] || { variant: 'primary', label: app.status },
      });
    });

    if (items.length < 4 && Array.isArray(recentlyViewed)) {
      recentlyViewed.slice(0, 4 - items.length).forEach((job) => {
        const jobId = job.id || job._id;
        items.push({
          id: `view-${jobId}`,
          title: job.title,
          subtitle: `${job.company} · Viewed role`,
          time: formatRelativeDate(job.viewedAt || job.postedAt),
          to: `/jobs/${jobId}`,
          badge: { variant: 'neutral', label: 'Viewed' },
        });
      });
    }

    return items;
  }, [applications, recentlyViewed]);

  const motivationalMessage = useMemo(() => {
    if (!isAuthenticated) {
      return 'Your journey matters. Your next opportunity is waiting — explore curated roles tailored to your goals.';
    }
    if (positiveMilestones.length > 0) {
      return `Amazing momentum! You have ${positiveMilestones.length} active milestone${
        positiveMilestones.length > 1 ? 's' : ''
      } moving forward.`;
    }
    if (applications.length > 0) {
      return MOTIVATIONAL_QUOTES[applications.length % MOTIVATIONAL_QUOTES.length];
    }
    return MOTIVATIONAL_QUOTES[0];
  }, [isAuthenticated, positiveMilestones.length, applications.length]);

  const statCards = isAuthenticated
    ? [
        {
          label: 'Open Opportunities',
          value: totalActiveJobs,
          icon: Briefcase,
          iconBg: 'from-[#7C3AED] to-[#A855F7]',
          subtext: 'Active roles ready to explore',
        },
        {
          label: 'Applications Sent',
          value: applications.length,
          icon: Send,
          iconBg: 'from-[#FB7185] to-[#F97316]',
          subtext: 'Tracked in your journey',
        },
        {
          label: 'Saved Opportunities',
          value: savedJobs.length,
          icon: Bookmark,
          iconBg: 'from-[#6D28D9] to-[#EC4899]',
          subtext: 'Bookmarked for later',
        },
        {
          label: 'Positive Milestones',
          value: positiveMilestones.length,
          icon: CalendarCheck2,
          iconBg: 'from-[#10B981] to-[#059669]',
          subtext: 'Shortlisted, Interview & Selected',
        },
      ]
    : [
        {
          label: 'Open Opportunities',
          value: totalActiveJobs,
          icon: Briefcase,
          iconBg: 'from-[#7C3AED] to-[#A855F7]',
          subtext: 'Curated active positions',
        },
      ];

  return (
    <section className="space-y-6">
      {/* Swirling Lavender / Midnight Welcome Banner */}
      <div className="relative overflow-hidden rounded-[26px] bg-gradient-to-br from-[#140B2E] via-[#261659] to-[#4C1D95] text-white p-6 sm:p-8 shadow-glow border border-[#A78BFA]/25">
        {/* Ambient Decorative Glows & Floating Spheres */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-16 w-72 h-72 rounded-full bg-[#FB7185]/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-12 w-72 h-72 rounded-full bg-[#7C3AED]/35 blur-3xl"
        />
        <FloatingElement
          distance={8}
          duration={5.5}
          className="hidden md:block pointer-events-none absolute right-10 top-6 w-12 h-12 rounded-full bg-gradient-to-br from-[#FDBA74] to-[#FB7185] opacity-35 blur-[1px]"
        />
        <FloatingElement
          distance={6}
          duration={4.6}
          delay={0.4}
          className="hidden lg:flex pointer-events-none absolute right-48 bottom-6 w-9 h-9 rounded-full bg-gradient-to-br from-[#DDD6FE] to-[#7C3AED] opacity-40"
        />

        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4">
            {isAuthenticated && (
              pictureUrl ? (
                <img
                  src={pictureUrl}
                  alt={user?.name || 'User avatar'}
                  className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover ring-4 ring-[#A78BFA]/35 shrink-0"
                />
              ) : (
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-[#FB7185] to-[#FDBA74] text-white font-display text-[22px] font-extrabold flex items-center justify-center ring-4 ring-white/20 shadow-glow-coral shrink-0">
                  {userInitial}
                </div>
              )
            )}

            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-[#FDBA74]/30 text-[#FDBA74] text-[12px] font-bold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>
                  {totalActiveJobs > 0
                    ? `${totalActiveJobs} Active Opportunities Waiting`
                    : 'Your Career Journey Hub'}
                </span>
              </div>

              <h1 className="font-display text-[26px] sm:text-[34px] font-extrabold tracking-tight leading-tight text-white">
                {isAuthenticated && user?.name
                  ? `Welcome back, ${user.name}!`
                  : 'Discover Your Next Career Role'}
              </h1>

              <p className="text-[14px] sm:text-[15px] text-[#DDD6FE] max-w-2xl leading-relaxed">
                {motivationalMessage}
              </p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {isAuthenticated && (
              <Button
                variant="coral"
                size="sm"
                onClick={onOpenPreferences}
              >
                <Sparkles className="w-4 h-4" />
                <span>My Skills &amp; Match</span>
              </Button>
            )}
            <Link to="/profile#saved-jobs">
              <Button
                variant="secondary"
                size="sm"
                className="!bg-white/15 !text-white !border-white/25 hover:!bg-white/25"
              >
                <Bookmark className="w-4 h-4" />
                <span>Saved Jobs</span>
              </Button>
            </Link>
            <Link to="/applications">
              <Button
                variant="secondary"
                size="sm"
                className="!bg-white/15 !text-white !border-white/25 hover:!bg-white/25"
              >
                <FileCheck2 className="w-4 h-4" />
                <span>My Applications</span>
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Authenticated Creative Dashboard Bento Grid */}
      {isAuthenticated && (
        <>
          {/* KPI Metric Cards */}
          <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {statCards.map((stat) => {
              const Icon = stat.icon;
              return (
                <StaggerItem key={stat.label}>
                  <motion.div
                    whileHover={shouldReduceMotion ? undefined : { y: -4 }}
                    transition={{ duration: 0.2 }}
                    className="h-full"
                  >
                    <Card glass padding="p-5" className="h-full flex items-center gap-4 hover:shadow-card-hover hover:border-[#A78BFA]/70 transition-all">
                      <div
                        className={`w-12 h-12 rounded-[15px] bg-gradient-to-br ${stat.iconBg} text-white flex items-center justify-center shrink-0 shadow-sm`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[12.5px] font-semibold text-[#5E547A] truncate">
                          {stat.label}
                        </p>
                        <p className="font-display text-[26px] font-extrabold text-[#1A103D] leading-tight">
                          {loadingOverview && stat.label !== 'Open Opportunities' ? (
                            '—'
                          ) : (
                            <AnimatedCounter value={stat.value} />
                          )}
                        </p>
                        <p className="text-[11.5px] text-[#5E547A]/80 truncate">
                          {stat.subtext}
                        </p>
                      </div>
                    </Card>
                  </motion.div>
                </StaggerItem>
              );
            })}
          </StaggerContainer>

          {/* Bento Row: Profile Completion + Application Journey & Milestones + Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left: Profile Completion & Readiness */}
            <Card glass padding="p-5" className="lg:col-span-4 space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-[12px] bg-[#EDE9FE] text-[#7C3AED] flex items-center justify-center">
                      <UserCheck className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="text-[15.5px] font-bold text-[#1A103D]">
                        Profile Readiness
                      </h2>
                      <p className="text-[12px] text-[#5E547A]">
                        Boosts your skill match accuracy
                      </p>
                    </div>
                  </div>
                  <span className="font-display text-[20px] font-extrabold text-[#7C3AED]">
                    <AnimatedCounter value={profileCompletion} suffix="%" />
                  </span>
                </div>

                <AnimatedProgressBar
                  percentage={profileCompletion}
                  ariaLabel="Profile completion readiness"
                />

                {missingProfileItems.length > 0 ? (
                  <div className="p-3 rounded-[12px] bg-[#FBF9FF] border border-[#E7E0F5] space-y-1">
                    <p className="text-[12px] font-bold text-[#6D28D9]">
                      Next step to reach 100%:
                    </p>
                    <p className="text-[12.5px] text-[#5E547A]">
                      Add {missingProfileItems.slice(0, 2).join(' & ').toLowerCase()} to stand out.
                    </p>
                  </div>
                ) : (
                  <div className="p-3 rounded-[12px] bg-[#ECFDF5] border border-[#A7F3D0] flex items-center gap-2 text-[12.5px] font-semibold text-[#047857]">
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-[#10B981]" />
                    <span>Your career profile is complete and ready!</span>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-[#E7E0F5]">
                <Link to="/profile" className="flex-1">
                  <Button variant="secondary" size="sm" fullWidth>
                    View Profile
                  </Button>
                </Link>
                <Link to="/profile/edit" className="flex-1">
                  <Button variant="outline" size="sm" fullWidth>
                    Update
                  </Button>
                </Link>
              </div>
            </Card>

            {/* Middle: Application Journey & Upcoming Interviews */}
            <Card glass padding="p-5" className="lg:col-span-4 space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-[12px] bg-[#FFEDD5] text-[#EA580C] flex items-center justify-center">
                      <TrendingUp className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="text-[15.5px] font-bold text-[#1A103D]">
                        Application Journey
                      </h2>
                      <p className="text-[12px] text-[#5E547A]">
                        Live pipeline &amp; interviews
                      </p>
                    </div>
                  </div>
                  {positiveMilestones.length > 0 && (
                    <span className="relative px-2.5 py-0.5 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[#059669] text-[11.5px] font-bold">
                      <CelebrationBurst active />
                      {positiveMilestones.length} Milestone{positiveMilestones.length > 1 ? 's' : ''}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-5 gap-1.5 text-center">
                  {[
                    { key: 'Applied', short: 'Applied' },
                    { key: 'Under Review', short: 'Review' },
                    { key: 'Shortlisted', short: 'Shortlist' },
                    { key: 'Interview', short: 'Interview' },
                    { key: 'Accepted', short: 'Selected' },
                  ].map((stage) => {
                    const count = stageCounts[stage.key] || 0;
                    const highlighted = count > 0;
                    return (
                      <div
                        key={stage.key}
                        className={`rounded-[12px] py-2 px-1 border ${
                          highlighted
                            ? 'bg-[#F5F3FF] border-[#C4B5FD] text-[#6D28D9]'
                            : 'bg-[#FBF9FF] border-[#E7E0F5] text-[#5E547A]'
                        }`}
                      >
                        <p className="font-display text-[16px] font-extrabold leading-none">
                          {count}
                        </p>
                        <p className="text-[10.5px] font-semibold mt-1 truncate">
                          {stage.short}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {interviewApplications.length > 0 ? (
                  <div className="p-3 rounded-[12px] bg-gradient-to-r from-[#EDE9FE]/80 to-[#FFEDD5]/70 border border-[#DDD6FE] space-y-1">
                    <p className="text-[12px] font-bold text-[#1A103D] flex items-center gap-1.5">
                      <CalendarCheck2 className="w-3.5 h-3.5 text-[#7C3AED]" />
                      <span>Upcoming Interview Stage</span>
                    </p>
                    <p className="text-[12.5px] text-[#5E547A] truncate">
                      {interviewApplications[0].job?.title} at{' '}
                      <strong className="text-[#1A103D]">
                        {interviewApplications[0].job?.company}
                      </strong>
                    </p>
                  </div>
                ) : (
                  <p className="text-[12.5px] text-[#5E547A] leading-relaxed">
                    {applications.length > 0
                      ? 'Your applications are active! Track real-time stage updates anytime.'
                      : 'No active interviews yet — explore matching roles below and apply with confidence.'}
                  </p>
                )}
              </div>

              <Link to="/applications" className="block pt-2 border-t border-[#E7E0F5]">
                <Button variant="secondary" size="sm" fullWidth>
                  <span>Open Application Tracker</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Button>
              </Link>
            </Card>

            {/* Right: Recent Activity Feed */}
            <Card glass padding="p-5" className="lg:col-span-4 space-y-3 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-[12px] bg-[#FFF1F2] text-[#FB7185] flex items-center justify-center">
                      <Clock className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="text-[15.5px] font-bold text-[#1A103D]">
                        Recent Activity
                      </h2>
                      <p className="text-[12px] text-[#5E547A]">
                        Your latest applications &amp; views
                      </p>
                    </div>
                  </div>
                </div>

                {recentActivity.length > 0 ? (
                  <ul className="space-y-2">
                    {recentActivity.map((item) => (
                      <li key={item.id}>
                        <Link
                          to={item.to}
                          className="flex items-center justify-between gap-2.5 p-2.5 rounded-[12px] bg-[#FBF9FF] border border-[#E7E0F5]/80 hover:border-[#A78BFA] hover:bg-[#FFFFFF] transition-all group"
                        >
                          <div className="min-w-0">
                            <p className="text-[13px] font-bold text-[#1A103D] truncate group-hover:text-[#7C3AED]">
                              {item.title}
                            </p>
                            <p className="text-[11.5px] text-[#5E547A] truncate">
                              {item.subtitle} · {item.time}
                            </p>
                          </div>
                          <Badge variant={item.badge.variant} className="!text-[10.5px] !px-2 !py-0.5 shrink-0">
                            {item.badge.label}
                          </Badge>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="p-4 rounded-[14px] bg-[#FBF9FF] border border-[#E7E0F5] text-center space-y-1.5">
                    <p className="text-[13px] font-semibold text-[#1A103D]">
                      Ready when you are
                    </p>
                    <p className="text-[12px] text-[#5E547A]">
                      Jobs you view or apply to will appear right here as your journey unfolds.
                    </p>
                  </div>
                )}
              </div>

              {savedJobs.length > 0 && (
                <Link
                  to="/profile#saved-jobs"
                  className="pt-2 border-t border-[#E7E0F5] flex items-center justify-between text-[12.5px] font-semibold text-[#7C3AED] hover:underline"
                >
                  <span>
                    {savedJobs.length} saved role{savedJobs.length > 1 ? 's' : ''} waiting
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              )}
            </Card>
          </div>
        </>
      )}
    </section>
  );
};

export default DashboardOverview;

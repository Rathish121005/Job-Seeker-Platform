export const JOB_TYPES = ['Full-time', 'Part-time', 'Internship', 'Contract'];
export const WORK_MODES = ['On-site', 'Hybrid', 'Remote'];
export const EXPERIENCE_LEVELS = [
  'Fresher',
  'Entry Level',
  'Mid Level',
  'Senior Level',
];
export const POSTED_WITHIN_OPTIONS = [
  { value: '', label: 'Any time' },
  { value: '24h', label: 'Last 24 hours' },
  { value: '7d', label: 'Last 7 days' },
  { value: '14d', label: 'Last 14 days' },
  { value: '30d', label: 'Last 30 days' },
];

export const APPLICATION_STATUSES = [
  'Applied',
  'Under Review',
  'Shortlisted',
  'Interview',
  'Rejected',
  'Accepted',
];

export const STATUS_BADGE_MAP = {
  Applied: { variant: 'primary', label: 'Applied' },
  'Under Review': { variant: 'warning', label: 'Under Review' },
  Shortlisted: { variant: 'primary', label: 'Shortlisted' },
  Interview: { variant: 'dark', label: 'Interview' },
  Rejected: { variant: 'error', label: 'Rejected' },
  Accepted: { variant: 'success', label: 'Accepted' },
};

export const formatSalaryRange = (salaryMin, salaryMax, currency = 'USD') => {
  const hasMin = typeof salaryMin === 'number' && !Number.isNaN(salaryMin);
  const hasMax = typeof salaryMax === 'number' && !Number.isNaN(salaryMax);
  if (!hasMin && !hasMax) return null;

  const symbol = currency === 'INR' ? '₹' : '$';
  const formatNum = (val) => {
    if (val >= 1000) {
      const k = val / 1000;
      return `${symbol}${Number.isInteger(k) ? k : k.toFixed(1)}k`;
    }
    return `${symbol}${val.toLocaleString()}`;
  };

  if (hasMin && hasMax) {
    return `${formatNum(salaryMin)} – ${formatNum(salaryMax)}/yr`;
  }
  if (hasMin) return `From ${formatNum(salaryMin)}/yr`;
  return `Up to ${formatNum(salaryMax)}/yr`;
};

export const formatRelativeDate = (dateValue) => {
  if (!dateValue) return 'Recently';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return 'Recently';

  const diffMs = Date.now() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays <= 0) return 'Today';
  if (diffDays === 1) return '1 day ago';
  if (diffDays < 30) return `${diffDays} days ago`;

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

export const formatDate = (dateValue) => {
  if (!dateValue) return '—';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

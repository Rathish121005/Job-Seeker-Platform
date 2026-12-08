import { Link } from 'react-router-dom';
import {
  Bookmark,
  Briefcase,
  CheckCircle2,
  Clock,
  DollarSign,
  MapPin,
  Sparkles,
} from 'lucide-react';
import Card from '../Card';
import Badge from '../Badge';
import Button from '../Button';
import CompanyAvatar from './CompanyAvatar';
import { formatRelativeDate, formatSalaryRange } from '../../utils/jobFormatters';

/**
 * Reusable JobCard displaying key job metadata, skill chips, match indicator,
 * bookmark toggle, View Details link, and Apply Now action.
 */
const JobCard = ({
  job,
  onToggleSave,
  onApply,
  savingId = null,
}) => {
  const jobId = job.id || job._id;
  const salaryText = formatSalaryRange(
    job.salaryMin,
    job.salaryMax,
    job.salaryCurrency
  );
  const isExpired = Boolean(job.isExpired);
  const isSaved = Boolean(job.isSaved);
  const hasApplied = Boolean(job.hasApplied);
  const matchPercent = job.skillMatch?.matchPercentage;
  const displayedSkills = Array.isArray(job.skills) ? job.skills.slice(0, 4) : [];
  const extraSkillsCount =
    Array.isArray(job.skills) && job.skills.length > 4
      ? job.skills.length - 4
      : 0;

  return (
    <Card hoverable className="flex flex-col justify-between h-full">
      <div className="space-y-4">
        {/* Header: Company Avatar + Title + Save Button */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <CompanyAvatar company={job.company} logoUrl={job.companyLogo} />
            <div className="min-w-0">
              <Link
                to={`/jobs/${jobId}`}
                className="block text-[17px] font-semibold text-[#0F172A] hover:text-[#2563EB] transition-colors leading-snug truncate"
                title={job.title}
              >
                {job.title}
              </Link>
              <p className="text-[14px] font-medium text-[#64748B] truncate mt-0.5">
                {job.company}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onToggleSave?.(job)}
            disabled={savingId === jobId}
            aria-label={isSaved ? 'Remove from saved jobs' : 'Save job'}
            title={isSaved ? 'Remove from saved jobs' : 'Save job'}
            className={`p-2 rounded-[8px] border transition-colors shrink-0 ${
              isSaved
                ? 'bg-[#EFF6FF] border-[#BFDBFE] text-[#2563EB]'
                : 'bg-[#FFFFFF] border-[#E2E8F0] text-[#64748B] hover:text-[#2563EB] hover:border-[#BFDBFE]'
            } disabled:opacity-50`}
          >
            <Bookmark
              className="w-4 h-4"
              fill={isSaved ? 'currentColor' : 'none'}
            />
          </button>
        </div>

        {/* Status / Mode Badges */}
        <div className="flex flex-wrap items-center gap-1.5">
          {job.isFeatured && (
            <Badge variant="primary">
              <Sparkles className="w-3 h-3" />
              Featured
            </Badge>
          )}
          {job.workMode === 'Remote' && <Badge variant="success">Remote</Badge>}
          {job.workMode && job.workMode !== 'Remote' && (
            <Badge variant="neutral">{job.workMode}</Badge>
          )}
          {isExpired && <Badge variant="error">Closed / Expired</Badge>}
          {typeof matchPercent === 'number' && (
            <Badge variant={matchPercent >= 60 ? 'success' : 'primary'}>
              {matchPercent}% Match
            </Badge>
          )}
        </div>

        {/* Metadata */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[13px] text-[#64748B]">
          <span className="inline-flex items-center gap-1.5 truncate">
            <MapPin className="w-4 h-4 text-[#64748B] shrink-0" />
            <span className="truncate">{job.location}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 truncate">
            <Briefcase className="w-4 h-4 text-[#64748B] shrink-0" />
            <span className="truncate">
              {job.jobType} &middot; {job.experienceLevel}
            </span>
          </span>
          {salaryText && (
            <span className="inline-flex items-center gap-1.5 text-[#0F172A] font-medium truncate">
              <DollarSign className="w-4 h-4 text-[#16A34A] shrink-0" />
              <span className="truncate">{salaryText}</span>
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 truncate">
            <Clock className="w-4 h-4 text-[#64748B] shrink-0" />
            <span>Posted {formatRelativeDate(job.postedAt)}</span>
          </span>
        </div>

        {/* Skills */}
        {displayedSkills.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {displayedSkills.map((skill) => (
              <span
                key={skill}
                className="px-2.5 py-0.5 rounded-[6px] bg-[#F8FAFC] border border-[#E2E8F0] text-[12px] font-medium text-[#0F172A]"
              >
                {skill}
              </span>
            ))}
            {extraSkillsCount > 0 && (
              <span className="px-2 py-0.5 text-[12px] font-medium text-[#64748B]">
                +{extraSkillsCount} more
              </span>
            )}
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="mt-5 pt-4 border-t border-[#E2E8F0] flex items-center gap-2.5">
        <Link to={`/jobs/${jobId}`} className="flex-1">
          <Button variant="outline" size="sm" fullWidth>
            View Details
          </Button>
        </Link>

        {hasApplied ? (
          <Button
            variant="secondary"
            size="sm"
            disabled
            className="flex-1 !border-[#BBF7D0] !bg-[#F0FDF4] !text-[#16A34A] !opacity-100"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Applied</span>
          </Button>
        ) : (
          <Button
            variant="primary"
            size="sm"
            disabled={isExpired}
            onClick={() => onApply?.(job)}
            className="flex-1"
          >
            {isExpired ? 'Expired' : 'Apply Now'}
          </Button>
        )}
      </div>
    </Card>
  );
};

export default JobCard;

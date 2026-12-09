import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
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
  const shouldReduceMotion = useReducedMotion();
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
    <motion.div
      whileHover={shouldReduceMotion ? undefined : { y: -4 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className="h-full"
    >
      <Card
        className={`flex flex-col justify-between h-full group relative overflow-hidden transition-all duration-300 hover:shadow-card-hover hover:border-[#A78BFA]/70 ${
          job.isFeatured
            ? 'ring-1 ring-[#7C3AED]/15 bg-gradient-to-br from-[#FFFFFF] via-[#FFFFFF] to-[#FBF9FF]'
            : ''
        }`}
      >
        {/* Subtle top accent line on hover */}
        <span
          aria-hidden="true"
          className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#7C3AED] via-[#A855F7] to-[#FB7185] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        />

        <div className="space-y-4">
          {/* Header: Company Avatar + Title + Save Button */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3.5 min-w-0">
              <CompanyAvatar company={job.company} logoUrl={job.companyLogo} />
              <div className="min-w-0">
                <Link
                  to={`/jobs/${jobId}`}
                  className="inline-flex items-center gap-1 max-w-full text-[17px] font-bold text-[#1A103D] group-hover:text-[#7C3AED] transition-colors leading-snug"
                  title={job.title}
                >
                  <span className="truncate">{job.title}</span>
                  <ArrowUpRight className="w-4 h-4 shrink-0 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                </Link>
                <p className="text-[14px] font-semibold text-[#5E547A] truncate mt-0.5">
                  {job.company}
                </p>
              </div>
            </div>

            <motion.button
              type="button"
              whileTap={shouldReduceMotion ? undefined : { scale: 0.85 }}
              onClick={() => onToggleSave?.(job)}
              disabled={savingId === jobId}
              aria-label={isSaved ? 'Remove from saved jobs' : 'Save job'}
              title={isSaved ? 'Remove from saved jobs' : 'Save job'}
              className={`p-2.5 rounded-[12px] border transition-all duration-200 shrink-0 ${
                isSaved
                  ? 'bg-[#FFF1F2] border-[#FECDD3] text-[#FB7185] shadow-sm'
                  : 'bg-[#FFFFFF] border-[#E7E0F5] text-[#5E547A] hover:text-[#7C3AED] hover:border-[#C4B5FD] hover:bg-[#F5F3FF]'
              } disabled:opacity-50`}
            >
              <Bookmark
                className="w-4 h-4"
                fill={isSaved ? 'currentColor' : 'none'}
              />
            </motion.button>
          </div>

          {/* Status / Mode Badges */}
          <div className="flex flex-wrap items-center gap-1.5">
            {job.isFeatured && (
              <Badge variant="peach">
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[13px] text-[#5E547A]">
            <span className="inline-flex items-center gap-1.5 truncate">
              <MapPin className="w-4 h-4 text-[#7C3AED]/70 shrink-0" />
              <span className="truncate">{job.location}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 truncate">
              <Briefcase className="w-4 h-4 text-[#7C3AED]/70 shrink-0" />
              <span className="truncate">
                {job.jobType} &middot; {job.experienceLevel}
              </span>
            </span>
            {salaryText && (
              <span className="inline-flex items-center gap-1.5 text-[#1A103D] font-semibold truncate">
                <DollarSign className="w-4 h-4 text-[#10B981] shrink-0" />
                <span className="truncate">{salaryText}</span>
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 truncate">
              <Clock className="w-4 h-4 text-[#FB7185]/80 shrink-0" />
              <span>Posted {formatRelativeDate(job.postedAt)}</span>
            </span>
          </div>

          {/* Skills */}
          {displayedSkills.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {displayedSkills.map((skill) => (
                <span
                  key={skill}
                  className="px-2.5 py-1 rounded-[8px] bg-[#F6F2FC] border border-[#E7E0F5] text-[12px] font-semibold text-[#2D1B69]"
                >
                  {skill}
                </span>
              ))}
              {extraSkillsCount > 0 && (
                <span className="px-2 py-1 text-[12px] font-semibold text-[#7C3AED]">
                  +{extraSkillsCount} more
                </span>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="mt-5 pt-4 border-t border-[#E7E0F5] flex items-center gap-2.5">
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
              className="flex-1 !border-[#A7F3D0] !bg-[#ECFDF5] !text-[#059669] !opacity-100"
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
    </motion.div>
  );
};

export default JobCard;

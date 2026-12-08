import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import Button from '../Button';
import Card from '../Card';
import {
  EXPERIENCE_LEVELS,
  JOB_TYPES,
  POSTED_WITHIN_OPTIONS,
  WORK_MODES,
} from '../../utils/jobFormatters';

/**
 * Multi-criteria job filter controls (job type, experience, work mode,
 * salary range, skills, date posted, and Clear All Filters).
 */
const JobFilters = ({
  filters,
  onFilterChange,
  onToggleMultiFilter,
  onClearAll,
  hasActiveFilters,
}) => {
  return (
    <Card padding="p-5" className="space-y-5">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-[#2563EB]" />
          <h2 className="text-[16px] font-semibold text-[#0F172A]">Filters</h2>
        </div>

        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearAll}
            className="!h-8 !px-2.5 text-[13px] text-[#2563EB]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear All</span>
          </Button>
        )}
      </div>

      {/* Job Type */}
      <div className="space-y-2">
        <p className="text-[13px] font-semibold text-[#0F172A]">Job Type</p>
        <div className="flex flex-wrap gap-2">
          {JOB_TYPES.map((type) => {
            const active = filters.jobType.includes(type);
            return (
              <button
                key={type}
                type="button"
                onClick={() => onToggleMultiFilter('jobType', type)}
                className={`px-3 py-1.5 rounded-[8px] text-[13px] font-medium border transition-colors ${
                  active
                    ? 'bg-[#2563EB] text-[#FFFFFF] border-[#2563EB]'
                    : 'bg-[#FFFFFF] text-[#64748B] border-[#E2E8F0] hover:border-[#2563EB]/50 hover:text-[#0F172A]'
                }`}
              >
                {type}
              </button>
            );
          })}
        </div>
      </div>

      {/* Experience Level */}
      <div className="space-y-2">
        <p className="text-[13px] font-semibold text-[#0F172A]">Experience Level</p>
        <div className="flex flex-wrap gap-2">
          {EXPERIENCE_LEVELS.map((level) => {
            const active = filters.experienceLevel.includes(level);
            return (
              <button
                key={level}
                type="button"
                onClick={() => onToggleMultiFilter('experienceLevel', level)}
                className={`px-3 py-1.5 rounded-[8px] text-[13px] font-medium border transition-colors ${
                  active
                    ? 'bg-[#2563EB] text-[#FFFFFF] border-[#2563EB]'
                    : 'bg-[#FFFFFF] text-[#64748B] border-[#E2E8F0] hover:border-[#2563EB]/50 hover:text-[#0F172A]'
                }`}
              >
                {level}
              </button>
            );
          })}
        </div>
      </div>

      {/* Work Mode */}
      <div className="space-y-2">
        <p className="text-[13px] font-semibold text-[#0F172A]">Work Mode</p>
        <div className="flex flex-wrap gap-2">
          {WORK_MODES.map((mode) => {
            const active = filters.workMode.includes(mode);
            return (
              <button
                key={mode}
                type="button"
                onClick={() => onToggleMultiFilter('workMode', mode)}
                className={`px-3 py-1.5 rounded-[8px] text-[13px] font-medium border transition-colors ${
                  active
                    ? 'bg-[#2563EB] text-[#FFFFFF] border-[#2563EB]'
                    : 'bg-[#FFFFFF] text-[#64748B] border-[#E2E8F0] hover:border-[#2563EB]/50 hover:text-[#0F172A]'
                }`}
              >
                {mode}
              </button>
            );
          })}
        </div>
      </div>

      {/* Skills */}
      <div className="space-y-1.5">
        <label
          htmlFor="filter-skills"
          className="block text-[13px] font-semibold text-[#0F172A]"
        >
          Skills (comma-separated)
        </label>
        <input
          id="filter-skills"
          type="text"
          value={filters.skills}
          onChange={(e) => onFilterChange('skills', e.target.value)}
          placeholder="e.g. React, Node.js, Python"
          className="w-full h-10 px-3 rounded-[8px] border border-[#E2E8F0] bg-[#FFFFFF] text-[14px] text-[#0F172A] placeholder-[#64748B]/70 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
        />
      </div>

      {/* Salary Range */}
      <div className="space-y-1.5">
        <p className="text-[13px] font-semibold text-[#0F172A]">
          Annual Salary Range (USD)
        </p>
        <div className="grid grid-cols-2 gap-2.5">
          <input
            type="number"
            min="0"
            step="5000"
            value={filters.salaryMin}
            onChange={(e) => onFilterChange('salaryMin', e.target.value)}
            placeholder="Min ($)"
            aria-label="Minimum annual salary"
            className="w-full h-10 px-3 rounded-[8px] border border-[#E2E8F0] bg-[#FFFFFF] text-[14px] text-[#0F172A] placeholder-[#64748B]/70 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
          />
          <input
            type="number"
            min="0"
            step="5000"
            value={filters.salaryMax}
            onChange={(e) => onFilterChange('salaryMax', e.target.value)}
            placeholder="Max ($)"
            aria-label="Maximum annual salary"
            className="w-full h-10 px-3 rounded-[8px] border border-[#E2E8F0] bg-[#FFFFFF] text-[14px] text-[#0F172A] placeholder-[#64748B]/70 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
          />
        </div>
      </div>

      {/* Date Posted */}
      <div className="space-y-1.5">
        <label
          htmlFor="filter-posted"
          className="block text-[13px] font-semibold text-[#0F172A]"
        >
          Date Posted
        </label>
        <select
          id="filter-posted"
          value={filters.postedWithin}
          onChange={(e) => onFilterChange('postedWithin', e.target.value)}
          className="w-full h-10 px-3 rounded-[8px] border border-[#E2E8F0] bg-[#FFFFFF] text-[14px] text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
        >
          {POSTED_WITHIN_OPTIONS.map((opt) => (
            <option key={opt.value || 'any'} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    </Card>
  );
};

export default JobFilters;

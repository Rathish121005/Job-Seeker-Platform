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
    <Card glass padding="p-5" className="space-y-5">
      <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-[#E7E0F5]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-[10px] bg-[#EDE9FE] text-[#7C3AED] flex items-center justify-center">
            <SlidersHorizontal className="w-4 h-4" />
          </div>
          <h2 className="text-[16px] font-bold text-[#1A103D]">Filters</h2>
        </div>

        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearAll}
            className="!h-8 !px-2.5 text-[13px] text-[#7C3AED]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear All</span>
          </Button>
        )}
      </div>

      {/* Job Type */}
      <div className="space-y-2.5">
        <p className="text-[13px] font-bold text-[#1A103D]">Job Type</p>
        <div className="flex flex-wrap gap-2">
          {JOB_TYPES.map((type) => {
            const active = filters.jobType.includes(type);
            return (
              <button
                key={type}
                type="button"
                onClick={() => onToggleMultiFilter('jobType', type)}
                className={`px-3 py-1.5 rounded-[10px] text-[13px] font-semibold border transition-all duration-150 ${
                  active
                    ? 'bg-gradient-to-r from-[#7C3AED] to-[#9333EA] text-[#FFFFFF] border-transparent shadow-sm'
                    : 'bg-[#FFFFFF] text-[#5E547A] border-[#E7E0F5] hover:border-[#A78BFA] hover:text-[#1A103D]'
                }`}
              >
                {type}
              </button>
            );
          })}
        </div>
      </div>

      {/* Experience Level */}
      <div className="space-y-2.5">
        <p className="text-[13px] font-bold text-[#1A103D]">Experience Level</p>
        <div className="flex flex-wrap gap-2">
          {EXPERIENCE_LEVELS.map((level) => {
            const active = filters.experienceLevel.includes(level);
            return (
              <button
                key={level}
                type="button"
                onClick={() => onToggleMultiFilter('experienceLevel', level)}
                className={`px-3 py-1.5 rounded-[10px] text-[13px] font-semibold border transition-all duration-150 ${
                  active
                    ? 'bg-gradient-to-r from-[#7C3AED] to-[#9333EA] text-[#FFFFFF] border-transparent shadow-sm'
                    : 'bg-[#FFFFFF] text-[#5E547A] border-[#E7E0F5] hover:border-[#A78BFA] hover:text-[#1A103D]'
                }`}
              >
                {level}
              </button>
            );
          })}
        </div>
      </div>

      {/* Work Mode */}
      <div className="space-y-2.5">
        <p className="text-[13px] font-bold text-[#1A103D]">Work Mode</p>
        <div className="flex flex-wrap gap-2">
          {WORK_MODES.map((mode) => {
            const active = filters.workMode.includes(mode);
            return (
              <button
                key={mode}
                type="button"
                onClick={() => onToggleMultiFilter('workMode', mode)}
                className={`px-3 py-1.5 rounded-[10px] text-[13px] font-semibold border transition-all duration-150 ${
                  active
                    ? 'bg-gradient-to-r from-[#FB7185] to-[#F97316] text-[#FFFFFF] border-transparent shadow-sm'
                    : 'bg-[#FFFFFF] text-[#5E547A] border-[#E7E0F5] hover:border-[#FB7185]/60 hover:text-[#1A103D]'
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
          className="block text-[13px] font-bold text-[#1A103D]"
        >
          Skills (comma-separated)
        </label>
        <input
          id="filter-skills"
          type="text"
          value={filters.skills}
          onChange={(e) => onFilterChange('skills', e.target.value)}
          placeholder="e.g. React, Node.js, Python"
          className="w-full h-10 px-3.5 rounded-[12px] border border-[#E7E0F5] bg-[#FFFFFF] text-[14px] text-[#1A103D] placeholder-[#5E547A]/55 focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/20 focus:border-[#7C3AED]"
        />
      </div>

      {/* Salary Range */}
      <div className="space-y-1.5">
        <p className="text-[13px] font-bold text-[#1A103D]">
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
            className="w-full h-10 px-3 rounded-[12px] border border-[#E7E0F5] bg-[#FFFFFF] text-[14px] text-[#1A103D] placeholder-[#5E547A]/55 focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/20 focus:border-[#7C3AED]"
          />
          <input
            type="number"
            min="0"
            step="5000"
            value={filters.salaryMax}
            onChange={(e) => onFilterChange('salaryMax', e.target.value)}
            placeholder="Max ($)"
            aria-label="Maximum annual salary"
            className="w-full h-10 px-3 rounded-[12px] border border-[#E7E0F5] bg-[#FFFFFF] text-[14px] text-[#1A103D] placeholder-[#5E547A]/55 focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/20 focus:border-[#7C3AED]"
          />
        </div>
      </div>

      {/* Date Posted */}
      <div className="space-y-1.5">
        <label
          htmlFor="filter-posted"
          className="block text-[13px] font-bold text-[#1A103D]"
        >
          Date Posted
        </label>
        <select
          id="filter-posted"
          value={filters.postedWithin}
          onChange={(e) => onFilterChange('postedWithin', e.target.value)}
          className="w-full h-10 px-3 rounded-[12px] border border-[#E7E0F5] bg-[#FFFFFF] text-[14px] text-[#1A103D] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/20 focus:border-[#7C3AED]"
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

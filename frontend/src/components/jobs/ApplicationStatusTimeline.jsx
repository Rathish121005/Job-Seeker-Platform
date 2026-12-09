import { CheckCircle2, Clock, PartyPopper, Sparkles, XCircle } from 'lucide-react';
import { formatDate } from '../../utils/jobFormatters';
import { CelebrationBurst } from '../motion/MotionPrimitives';

const JOURNEY_STAGES = [
  { key: 'Applied', label: 'Applied' },
  { key: 'Under Review', label: 'Under Review' },
  { key: 'Shortlisted', label: 'Shortlisted' },
  { key: 'Interview', label: 'Interview' },
  { key: 'Accepted', label: 'Selected' },
];

const POSITIVE_MILESTONES = new Set(['Shortlisted', 'Interview', 'Accepted']);

/**
 * Displays a visual application journey stepper plus actual persisted
 * MongoDB status history entries without fabricating historical changes.
 */
const ApplicationStatusTimeline = ({ status, statusHistory = [], appliedAt }) => {
  const currentStatus = status || 'Applied';
  const isRejected = currentStatus === 'Rejected';
  const isCelebratory = POSITIVE_MILESTONES.has(currentStatus);

  const stageIndex = JOURNEY_STAGES.findIndex((s) => s.key === currentStatus);
  const completedIndex = stageIndex >= 0 ? stageIndex : 0;

  const entries =
    Array.isArray(statusHistory) && statusHistory.length > 0
      ? statusHistory
      : [
          {
            status: currentStatus,
            changedAt: appliedAt,
            note: 'Application recorded',
          },
        ];

  return (
    <div className="space-y-5 pt-4 border-t border-[#E7E0F5]">
      {/* Visual 5-Stage Journey Tracker */}
      <div className="rounded-[16px] bg-[#FBF9FF] border border-[#E7E0F5] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[12px] font-bold uppercase tracking-wider text-[#7C3AED]">
            Application Journey
          </p>

          {isCelebratory && (
            <span className="relative inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-[#ECFDF5] to-[#FFEDD5] border border-[#A7F3D0] text-[#047857] text-[12px] font-bold">
              <CelebrationBurst active />
              <PartyPopper className="w-3.5 h-3.5 text-[#FB7185]" />
              <span>
                {currentStatus === 'Accepted'
                  ? 'Congratulations! Selected for the role'
                  : currentStatus === 'Interview'
                  ? 'Interview Stage Unlocked!'
                  : 'Shortlisted! Great momentum'}
              </span>
            </span>
          )}

          {isRejected && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF1F2] border border-[#FECDD3] text-[#E11D48] text-[12px] font-semibold">
              <XCircle className="w-3.5 h-3.5" />
              <span>Not selected this time — keep going!</span>
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {JOURNEY_STAGES.map((stage, idx) => {
            const reached = !isRejected && idx <= completedIndex;
            const isCurrent = !isRejected && idx === completedIndex;

            return (
              <div
                key={stage.key}
                className={`relative rounded-[12px] px-3 py-2.5 border transition-all ${
                  isCurrent
                    ? 'bg-gradient-to-br from-[#7C3AED] to-[#9333EA] text-white border-transparent shadow-sm'
                    : reached
                    ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                    : 'bg-[#FFFFFF] border-[#E7E0F5] text-[#5E547A]/70'
                }`}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span className="text-[11px] font-bold opacity-80">
                    0{idx + 1}
                  </span>
                  {isCurrent && isCelebratory ? (
                    <Sparkles className="w-3.5 h-3.5 text-[#FDBA74]" />
                  ) : reached ? (
                    <CheckCircle2
                      className={`w-3.5 h-3.5 ${
                        isCurrent ? 'text-[#FDBA74]' : 'text-[#10B981]'
                      }`}
                    />
                  ) : (
                    <span className="w-2 h-2 rounded-full bg-[#DDD6FE]" />
                  )}
                </div>
                <p className="text-[12.5px] font-bold mt-1 truncate">
                  {stage.label}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Persisted Status History Timeline */}
      <div className="space-y-3">
        <p className="text-[12px] font-bold uppercase tracking-wider text-[#5E547A]">
          Recorded Updates
        </p>
        <ol className="space-y-2.5">
          {entries.map((entry, idx) => {
            const isLatest = idx === entries.length - 1;
            return (
              <li key={`${entry.status}-${idx}`} className="flex items-start gap-3">
                <div
                  className={`mt-0.5 w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                    isLatest
                      ? 'bg-[#EDE9FE] text-[#7C3AED]'
                      : 'bg-[#ECFDF5] text-[#10B981]'
                  }`}
                >
                  {isLatest ? (
                    <Clock className="w-3.5 h-3.5" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[13.5px] font-bold text-[#1A103D]">
                      {entry.status}
                    </span>
                    <span className="text-[12px] font-medium text-[#5E547A]">
                      {formatDate(entry.changedAt)}
                    </span>
                  </div>
                  {entry.note && (
                    <p className="text-[12.5px] text-[#5E547A]">{entry.note}</p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
};

export default ApplicationStatusTimeline;

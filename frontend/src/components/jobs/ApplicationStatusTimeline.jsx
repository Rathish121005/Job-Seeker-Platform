import { CheckCircle2, Clock } from 'lucide-react';
import { formatDate } from '../../utils/jobFormatters';

/**
 * Displays actual persisted application status history entries from MongoDB
 * without fabricating historical status changes.
 */
const ApplicationStatusTimeline = ({ status, statusHistory = [], appliedAt }) => {
  const entries =
    Array.isArray(statusHistory) && statusHistory.length > 0
      ? statusHistory
      : [
          {
            status: status || 'Applied',
            changedAt: appliedAt,
            note: 'Application recorded',
          },
        ];

  return (
    <div className="space-y-3 pt-3 border-t border-[#E2E8F0]">
      <p className="text-[12px] font-semibold uppercase tracking-wider text-[#64748B]">
        Application Timeline
      </p>
      <ol className="space-y-2.5">
        {entries.map((entry, idx) => {
          const isLatest = idx === entries.length - 1;
          return (
            <li key={`${entry.status}-${idx}`} className="flex items-start gap-3">
              <div
                className={`mt-0.5 w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                  isLatest
                    ? 'bg-[#EFF6FF] text-[#2563EB]'
                    : 'bg-[#F0FDF4] text-[#16A34A]'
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
                  <span className="text-[13px] font-semibold text-[#0F172A]">
                    {entry.status}
                  </span>
                  <span className="text-[12px] text-[#64748B]">
                    {formatDate(entry.changedAt)}
                  </span>
                </div>
                {entry.note && (
                  <p className="text-[12px] text-[#64748B]">{entry.note}</p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
};

export default ApplicationStatusTimeline;

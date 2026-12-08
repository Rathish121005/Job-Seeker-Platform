import { CheckCircle2, Info, Sparkles, XCircle } from 'lucide-react';
import Card from '../Card';
import Button from '../Button';

/**
 * Displays transparent rule-based Skill Match Indicator:
 * matching skills, missing skills, and weighted match percentage.
 */
const SkillMatchCard = ({ skillMatch, isAuthenticated, onConfigureSkills }) => {
  if (!isAuthenticated) {
    return (
      <Card padding="p-5" className="bg-[#F8FAFC]">
        <div className="flex items-start gap-3">
          <Sparkles className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
          <div className="space-y-1.5">
            <h3 className="text-[15px] font-semibold text-[#0F172A]">
              Skill Match Indicator
            </h3>
            <p className="text-[13px] text-[#64748B]">
              Sign in and add your skills to see how closely your profile matches this role.
            </p>
          </div>
        </div>
      </Card>
    );
  }

  if (!skillMatch?.hasProfileData || skillMatch?.matchPercentage === null) {
    return (
      <Card padding="p-5" className="bg-[#EFF6FF]/50 border-[#BFDBFE]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-[15px] font-semibold text-[#0F172A]">
                See Your Skill Match Score
              </h3>
              <p className="text-[13px] text-[#64748B]">
                Add your skills and experience preferences to calculate matching and missing skills.
              </p>
            </div>
          </div>
          {onConfigureSkills && (
            <Button variant="secondary" size="sm" onClick={onConfigureSkills}>
              Add My Skills
            </Button>
          )}
        </div>
      </Card>
    );
  }

  const { matchPercentage, matchingSkills = [], missingSkills = [] } = skillMatch;

  return (
    <Card padding="p-5" className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-[16px] font-semibold text-[#0F172A]">
            Skill &amp; Profile Match
          </h3>
          <p className="text-[12px] text-[#64748B]">
            Rule-based score (60% skills, 20% experience, 10% location/remote, 10% job type)
          </p>
        </div>
        <div
          className={`px-3.5 py-1.5 rounded-[10px] text-[18px] font-bold ${
            matchPercentage >= 70
              ? 'bg-[#F0FDF4] text-[#16A34A] border border-[#BBF7D0]'
              : matchPercentage >= 40
              ? 'bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]'
              : 'bg-[#F8FAFC] text-[#0F172A] border border-[#E2E8F0]'
          }`}
        >
          {matchPercentage}%
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-full h-2 rounded-full bg-[#E2E8F0] overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            matchPercentage >= 70 ? 'bg-[#16A34A]' : 'bg-[#2563EB]'
          }`}
          style={{ width: `${Math.min(100, Math.max(0, matchPercentage))}%` }}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
        <div className="space-y-2">
          <p className="text-[13px] font-semibold text-[#16A34A] flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            Matching Skills ({matchingSkills.length})
          </p>
          {matchingSkills.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {matchingSkills.map((skill) => (
                <span
                  key={skill}
                  className="px-2.5 py-1 rounded-[6px] bg-[#F0FDF4] border border-[#BBF7D0] text-[#15803D] text-[12px] font-medium"
                >
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-[12px] text-[#64748B]">No overlapping skills listed yet.</p>
          )}
        </div>

        <div className="space-y-2">
          <p className="text-[13px] font-semibold text-[#64748B] flex items-center gap-1.5">
            <XCircle className="w-4 h-4 text-[#64748B]" />
            Missing Skills ({missingSkills.length})
          </p>
          {missingSkills.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {missingSkills.map((skill) => (
                <span
                  key={skill}
                  className="px-2.5 py-1 rounded-[6px] bg-[#F8FAFC] border border-[#E2E8F0] text-[#64748B] text-[12px] font-medium"
                >
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-[12px] text-[#16A34A]">You match all listed skills!</p>
          )}
        </div>
      </div>
    </Card>
  );
};

export default SkillMatchCard;

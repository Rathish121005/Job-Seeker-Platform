import { CheckCircle2, Info, Sparkles, XCircle } from 'lucide-react';
import Card from '../Card';
import Button from '../Button';
import { AnimatedCounter, AnimatedProgressBar } from '../motion/MotionPrimitives';

/**
 * Displays transparent rule-based Skill Match Indicator:
 * matching skills, missing skills, and weighted match percentage.
 */
const SkillMatchCard = ({ skillMatch, isAuthenticated, onConfigureSkills }) => {
  if (!isAuthenticated) {
    return (
      <Card padding="p-5" className="bg-gradient-to-br from-[#F5F3FF] to-[#FFF1F2]/60 border-[#DDD6FE]">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-[12px] bg-gradient-to-br from-[#7C3AED] to-[#FB7185] text-white flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h3 className="text-[16px] font-bold text-[#1A103D]">
              Skill Match Indicator
            </h3>
            <p className="text-[13.5px] text-[#5E547A]">
              Sign in and add your skills to see how closely your profile matches this role.
            </p>
          </div>
        </div>
      </Card>
    );
  }

  if (!skillMatch?.hasProfileData || skillMatch?.matchPercentage === null) {
    return (
      <Card padding="p-5" className="bg-gradient-to-br from-[#F5F3FF] to-[#FFEDD5]/50 border-[#DDD6FE]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-[12px] bg-[#EDE9FE] text-[#7C3AED] flex items-center justify-center shrink-0">
              <Info className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-[15.5px] font-bold text-[#1A103D]">
                See Your Skill Match Score
              </h3>
              <p className="text-[13px] text-[#5E547A]">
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
    <Card padding="p-6" className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-[17px] font-bold text-[#1A103D]">
            Skill &amp; Profile Match
          </h3>
          <p className="text-[12.5px] text-[#5E547A]">
            Rule-based score (60% skills, 20% experience, 10% location/remote, 10% job type)
          </p>
        </div>
        <div
          className={`px-4 py-1.5 rounded-[14px] text-[19px] font-extrabold font-display ${
            matchPercentage >= 70
              ? 'bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0]'
              : matchPercentage >= 40
              ? 'bg-[#EDE9FE] text-[#6D28D9] border border-[#DDD6FE]'
              : 'bg-[#FFF1F2] text-[#E11D48] border border-[#FECDD3]'
          }`}
        >
          <AnimatedCounter value={matchPercentage} suffix="%" />
        </div>
      </div>

      {/* Animated Progress bar */}
      <AnimatedProgressBar
        percentage={matchPercentage}
        colorClass={
          matchPercentage >= 70
            ? 'from-[#10B981] to-[#34D399]'
            : 'from-[#7C3AED] via-[#A855F7] to-[#FB7185]'
        }
        ariaLabel="Skill match score"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
        <div className="space-y-2">
          <p className="text-[13px] font-bold text-[#059669] flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            Matching Skills ({matchingSkills.length})
          </p>
          {matchingSkills.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {matchingSkills.map((skill) => (
                <span
                  key={skill}
                  className="px-2.5 py-1 rounded-[8px] bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857] text-[12px] font-semibold"
                >
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-[12px] text-[#5E547A]">No overlapping skills listed yet.</p>
          )}
        </div>

        <div className="space-y-2">
          <p className="text-[13px] font-bold text-[#5E547A] flex items-center gap-1.5">
            <XCircle className="w-4 h-4 text-[#FB7185]" />
            Missing Skills ({missingSkills.length})
          </p>
          {missingSkills.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {missingSkills.map((skill) => (
                <span
                  key={skill}
                  className="px-2.5 py-1 rounded-[8px] bg-[#F6F2FC] border border-[#E7E0F5] text-[#5E547A] text-[12px] font-medium"
                >
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-[12px] font-semibold text-[#059669]">You match all listed skills!</p>
          )}
        </div>
      </div>
    </Card>
  );
};

export default SkillMatchCard;

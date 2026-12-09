import { motion, useReducedMotion } from 'framer-motion';
import { Award, Briefcase, CheckCircle2, Compass, Sparkles, Star, TrendingUp } from 'lucide-react';
import { FloatingElement } from '../motion/MotionPrimitives';

/**
 * 3D-inspired Hero Illustration:
 * Depicts a hopeful job seeker ascending luminous violet & coral steps
 * toward their dream career horizon, surrounded by floating stars,
 * glassmorphic milestone badges, and warm ambient spheres.
 */
export const DreamCareerHeroIllustration = () => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="relative w-full max-w-[540px] mx-auto select-none">
      {/* Ambient background glow */}
      <div
        aria-hidden="true"
        className="absolute -inset-6 rounded-[36px] bg-gradient-to-br from-[#7C3AED]/30 via-[#FB7185]/20 to-[#FDBA74]/25 blur-3xl opacity-80"
      />

      {/* Main 3D-style Glass Canvas */}
      <div className="relative rounded-[28px] bg-gradient-to-br from-[#1A103D] via-[#261659] to-[#3B1E7A] border border-[#A78BFA]/25 p-5 sm:p-6 shadow-glow overflow-hidden">
        {/* Soft cloud & cosmic gradient overlay */}
        <svg
          viewBox="0 0 460 360"
          className="w-full h-auto block"
          role="img"
          aria-label="Illustration of a job seeker climbing glowing steps toward their dream career"
        >
          <defs>
            <linearGradient id="skyGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#140B2E" />
              <stop offset="55%" stopColor="#2D1B69" />
              <stop offset="100%" stopColor="#4C1D95" />
            </linearGradient>
            <radialGradient id="dreamSun" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFF1F2" />
              <stop offset="35%" stopColor="#FDBA74" />
              <stop offset="70%" stopColor="#FB7185" />
              <stop offset="100%" stopColor="#7C3AED" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="stepTop" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#C4B5FD" />
              <stop offset="100%" stopColor="#8B5CF6" />
            </linearGradient>
            <linearGradient id="stepFront" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5B21B6" />
              <stop offset="100%" stopColor="#1E1145" />
            </linearGradient>
            <linearGradient id="sphereCoral" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FDBA74" />
              <stop offset="100%" stopColor="#FB7185" />
            </linearGradient>
            <linearGradient id="sphereViolet" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#DDD6FE" />
              <stop offset="100%" stopColor="#7C3AED" />
            </linearGradient>
          </defs>

          {/* Night-to-dawn sky backdrop */}
          <rect x="0" y="0" width="460" height="360" rx="22" fill="url(#skyGrad)" />

          {/* Glowing Horizon Orb */}
          <circle cx="355" cy="96" r="88" fill="url(#dreamSun)" opacity="0.88" />
          <circle cx="355" cy="96" r="46" fill="#FFE4E6" opacity="0.95" />

          {/* Twinkling Stars */}
          <g fill="#FDE68A" opacity="0.9">
            <circle cx="52" cy="48" r="2" />
            <circle cx="110" cy="36" r="1.5" />
            <circle cx="164" cy="72" r="2.2" />
            <circle cx="228" cy="42" r="1.6" />
            <circle cx="84" cy="118" r="1.5" />
            <circle cx="272" cy="126" r="2" />
            <circle cx="418" cy="52" r="1.8" />
            <circle cx="404" cy="166" r="1.5" />
            <circle cx="310" cy="46" r="2.1" />
            <circle cx="144" cy="182" r="1.7" />
          </g>

          {/* Subtle Paper Plane Accent (Momentum) */}
          <g transform="translate(86, 132) rotate(-14)" opacity="0.92">
            <polygon points="0,12 34,0 24,22 15,15" fill="#F5F3FF" />
            <polygon points="15,15 34,0 19,20" fill="#C4B5FD" />
          </g>

          {/* Soft 3D Clouds */}
          <g opacity="0.28" fill="#A78BFA">
            <ellipse cx="75" cy="272" rx="70" ry="26" />
            <ellipse cx="120" cy="260" rx="50" ry="24" />
            <ellipse cx="42" cy="285" rx="54" ry="22" />
          </g>
          <g opacity="0.22" fill="#FB7185">
            <ellipse cx="386" cy="295" rx="76" ry="28" />
            <ellipse cx="342" cy="306" rx="54" ry="22" />
          </g>

          {/* 3D Floating Spheres */}
          <circle cx="64" cy="176" r="18" fill="url(#sphereViolet)" opacity="0.85" />
          <circle cx="412" cy="208" r="13" fill="url(#sphereCoral)" opacity="0.9" />
          <circle cx="136" cy="72" r="9" fill="url(#sphereCoral)" opacity="0.75" />

          {/* Ascending 3D Career Staircase */}
          {[0, 1, 2, 3, 4, 5, 6].map((idx) => {
            const x = 44 + idx * 48;
            const y = 296 - idx * 28;
            const width = 460 - x;
            return (
              <g key={idx}>
                {/* Step top glow */}
                <polygon
                  points={`${x},${y} ${x + 56},${y} ${x + 70},${y - 10} ${x + 14},${y - 10}`}
                  fill="url(#stepTop)"
                />
                {/* Step riser */}
                <rect
                  x={x}
                  y={y}
                  width={width}
                  height={360 - y}
                  fill="url(#stepFront)"
                  opacity={0.92}
                />
                {/* Crisp highlight edge */}
                <line
                  x1={x}
                  y1={y}
                  x2={x + 56}
                  y2={y}
                  stroke="#F5F3FF"
                  strokeOpacity="0.45"
                  strokeWidth="1.5"
                />
              </g>
            );
          })}

          {/* Stylized Career Climber Character (Step 3 -> 4) */}
          <g transform="translate(198, 134)">
            {/* Soft shadow on step */}
            <ellipse cx="24" cy="78" rx="18" ry="4.5" fill="#140B2E" opacity="0.45" />
            {/* Legs */}
            <path
              d="M19 46 L12 75 M27 46 L36 68 L41 72"
              stroke="#1E1B4B"
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            {/* Shoes */}
            <ellipse cx="11" cy="76" rx="5.5" ry="2.8" fill="#FB7185" />
            <ellipse cx="42" cy="73" rx="5.5" ry="2.8" fill="#FB7185" />
            {/* Backpack */}
            <rect x="6" y="20" width="13" height="22" rx="6" fill="#7C3AED" />
            {/* Torso */}
            <rect x="14" y="18" width="18" height="30" rx="8" fill="#FDBA74" />
            {/* Arm holding glowing tablet/compass */}
            <path
              d="M27 25 L41 34"
              stroke="#FB7185"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            <rect
              x="39"
              y="27"
              width="10"
              height="13"
              rx="2.5"
              transform="rotate(-15 39 27)"
              fill="#EDE9FE"
            />
            {/* Head */}
            <circle cx="24" cy="9" r="9.5" fill="#FED7AA" />
            <path
              d="M15 8 C16 0, 31 -1, 33 7 C29 4, 20 4, 15 8 Z"
              fill="#1E1B4B"
            />
          </g>

          {/* Summit Flag / Dream Goal Star */}
          <g transform="translate(360, 82)">
            <line x1="0" y1="0" x2="0" y2="38" stroke="#FDE68A" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M0 0 L26 9 L0 18 Z" fill="#FB7185" />
          </g>
        </svg>

        {/* Floating Glassmorphic Card 1: Top Left */}
        <FloatingElement
          distance={8}
          duration={5.2}
          className="hidden sm:flex items-center gap-2.5 absolute top-5 left-5 px-3.5 py-2.5 rounded-[14px] bg-[#FFFFFF]/90 backdrop-blur-md shadow-card border border-[#E7E0F5]"
        >
          <div className="w-8 h-8 rounded-[10px] bg-gradient-to-br from-[#7C3AED] to-[#A855F7] text-white flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[12px] font-bold text-[#1A103D] leading-tight">
              Smart Skill Match
            </p>
            <p className="text-[11px] font-medium text-[#5E547A]">
              Tailored to your strengths
            </p>
          </div>
        </FloatingElement>

        {/* Floating Glassmorphic Card 2: Bottom Right */}
        <FloatingElement
          distance={10}
          duration={6}
          delay={0.6}
          className="hidden sm:flex items-center gap-2.5 absolute bottom-5 right-5 px-3.5 py-2.5 rounded-[14px] bg-[#FFFFFF]/92 backdrop-blur-md shadow-card border border-[#FFEDD5]"
        >
          <div className="w-8 h-8 rounded-[10px] bg-gradient-to-br from-[#FB7185] to-[#FDBA74] text-white flex items-center justify-center shrink-0">
            <Award className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[12px] font-bold text-[#1A103D] leading-tight">
              Application Journey
            </p>
            <p className="text-[11px] font-medium text-[#10B981] flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" />
              <span>Track every milestone</span>
            </p>
          </div>
        </FloatingElement>

        {/* Floating Star Badge */}
        {!shouldReduceMotion && (
          <motion.div
            animate={{ scale: [1, 1.16, 1], rotate: [0, 8, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-6 right-7 w-9 h-9 rounded-full bg-[#FFFFFF]/15 backdrop-blur-md border border-[#FDBA74]/40 flex items-center justify-center text-[#FDBA74]"
          >
            <Star className="w-4 h-4 fill-current" />
          </motion.div>
        )}
      </div>

      {/* Decorative Floating Career Pills below on mobile / overlapping corner on desktop */}
      <FloatingElement
        distance={7}
        duration={5.8}
        delay={0.3}
        className="hidden md:flex items-center gap-2 absolute -left-6 bottom-14 px-3.5 py-2 rounded-full bg-[#1A103D] text-white text-[12px] font-semibold border border-[#A78BFA]/30 shadow-glow"
      >
        <TrendingUp className="w-3.5 h-3.5 text-[#FDBA74]" />
        <span>One Step Closer Every Day</span>
      </FloatingElement>

      <FloatingElement
        distance={6}
        duration={4.8}
        delay={0.9}
        className="hidden md:flex items-center gap-1.5 absolute -right-4 top-1/2 px-3 py-1.5 rounded-full bg-gradient-to-r from-[#FB7185] to-[#F97316] text-white text-[12px] font-semibold shadow-glow-coral"
      >
        <Compass className="w-3.5 h-3.5" />
        <span>Curated Roles</span>
      </FloatingElement>
    </div>
  );
};

/**
 * Compact celebratory badge illustration for auth & milestone banners.
 */
export const MilestoneOrbBadge = ({ icon: Icon = Briefcase }) => (
  <div className="relative inline-flex items-center justify-center w-14 h-14 rounded-[18px] bg-gradient-to-br from-[#7C3AED] via-[#9333EA] to-[#FB7185] text-white shadow-glow mx-auto">
    <Icon className="w-7 h-7" />
    <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#FDBA74] text-[#1A103D] flex items-center justify-center shadow-sm">
      <Sparkles className="w-3 h-3" />
    </span>
  </div>
);

/**
 * Celebratory 3D-inspired career milestone illustration (for positive application
 * updates like Shortlisted, Interview, and Selected, or welcome celebration).
 */
export const CelebrationMilestoneIllustration = ({ className = 'w-28 h-28' }) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className={`relative inline-flex items-center justify-center select-none ${className}`}>
      <div
        aria-hidden="true"
        className="absolute inset-0 rounded-full bg-gradient-to-br from-[#7C3AED]/30 via-[#FB7185]/30 to-[#FDBA74]/35 blur-xl"
      />
      <motion.svg
        viewBox="0 0 140 140"
        className="relative w-full h-full drop-shadow-md"
        animate={shouldReduceMotion ? undefined : { y: [-3, 3, -3] }}
        transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
        role="img"
        aria-label="Celebratory career milestone illustration"
      >
        <defs>
          <linearGradient id="celebBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2D1B69" />
            <stop offset="55%" stopColor="#7C3AED" />
            <stop offset="100%" stopColor="#FB7185" />
          </linearGradient>
          <linearGradient id="celebSuit" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="100%" stopColor="#4F46E5" />
          </linearGradient>
        </defs>

        <circle cx="70" cy="70" r="62" fill="url(#celebBg)" />

        {/* Confetti ribbons & stars */}
        <circle cx="28" cy="40" r="3" fill="#FDBA74" />
        <circle cx="114" cy="46" r="3.2" fill="#A7F3D0" />
        <circle cx="108" cy="96" r="2.5" fill="#FDE68A" />
        <path d="M26 76 Q32 68 38 76" stroke="#FB7185" strokeWidth="3" strokeLinecap="round" fill="none" />
        <path d="M104 66 Q112 58 118 66" stroke="#FDBA74" strokeWidth="3" strokeLinecap="round" fill="none" />
        <polygon points="36,24 38,29 43,29 39,32 41,37 36,34 31,37 33,32 29,29 34,29" fill="#FDE68A" />
        <polygon points="104,24 106,28 110,28 107,31 108,35 104,33 100,35 101,31 98,28 102,28" fill="#FDE68A" />

        {/* Raised arms */}
        <path
          d="M52 78 L34 48 M88 78 L106 48"
          stroke="url(#celebSuit)"
          strokeWidth="10"
          strokeLinecap="round"
        />
        {/* Hands */}
        <circle cx="33" cy="46" r="5" fill="#FED7AA" />
        <circle cx="107" cy="46" r="5" fill="#FED7AA" />

        {/* Glowing Milestone Card in left hand */}
        <g transform="translate(18, 22) rotate(-12)">
          <rect x="0" y="0" width="22" height="30" rx="5" fill="#FFFFFF" stroke="#FDBA74" strokeWidth="2" />
          <rect x="4" y="6" width="14" height="5" rx="2" fill="#7C3AED" />
          <path d="M5 20 L10 15 L13 18 L18 13" stroke="#10B981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>

        {/* Torso */}
        <rect x="52" y="72" width="36" height="44" rx="14" fill="url(#celebSuit)" />
        {/* Lightning Spark */}
        <polygon points="72,82 65,94 71,94 68,106 78,91 71,91" fill="#FDE047" />

        {/* Head & joyful smile */}
        <path d="M52 54 C52 38, 88 38, 88 54 L90 66 C90 70, 50 70, 50 66 Z" fill="#5B3A29" />
        <circle cx="70" cy="56" r="14" fill="#FED7AA" />
        <path d="M56 53 C58 41, 82 41, 84 53 C79 47, 61 47, 56 53 Z" fill="#5B3A29" />
        <circle cx="65" cy="55" r="2" fill="#1A103D" />
        <circle cx="75" cy="55" r="2" fill="#1A103D" />
        <path d="M64 61 Q70 67 76 61" stroke="#1A103D" strokeWidth="2" strokeLinecap="round" fill="none" />
      </motion.svg>
    </div>
  );
};

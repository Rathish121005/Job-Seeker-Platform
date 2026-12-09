import { useEffect, useState } from 'react';
import {
  MotionConfig,
  animate,
  motion,
  useReducedMotion,
} from 'framer-motion';

/**
 * Global Framer Motion wrapper respecting user's OS reduced-motion preference.
 */
export const MotionProvider = ({ children }) => (
  <MotionConfig reducedMotion="user">{children}</MotionConfig>
);

/**
 * Smooth page entrance transition.
 */
export const PageTransition = ({ children, className = '' }) => {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/**
 * Scroll-triggered reveal container.
 */
export const ScrollReveal = ({
  children,
  delay = 0,
  y = 22,
  className = '',
}) => {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/**
 * Staggered list/grid wrapper.
 */
export const StaggerContainer = ({
  children,
  className = '',
  staggerDelay = 0.06,
}) => {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.05 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: staggerDelay,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/**
 * Child item inside a StaggerContainer.
 */
export const StaggerItem = ({ children, className = '' }) => {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 16, scale: 0.98 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: 0.38, ease: [0.22, 1, 0.36, 1] },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/**
 * Subtle floating wrapper for decorative orbs, stars, and 3D badges.
 */
export const FloatingElement = ({
  children,
  distance = 10,
  duration = 5,
  delay = 0,
  rotate = 0,
  className = '',
}) => {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      animate={{
        y: [-distance / 2, distance / 2, -distance / 2],
        rotate: rotate ? [-rotate, rotate, -rotate] : 0,
      }}
      transition={{
        duration,
        delay,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/**
 * Smoothly counts from 0 up to the numeric target value.
 */
export const AnimatedCounter = ({ value = 0, suffix = '', duration = 0.9 }) => {
  const shouldReduceMotion = useReducedMotion();
  const numericValue = Number.isFinite(Number(value)) ? Number(value) : 0;
  const [displayValue, setDisplayValue] = useState(
    shouldReduceMotion ? numericValue : 0
  );

  useEffect(() => {
    if (shouldReduceMotion) {
      setDisplayValue(numericValue);
      return undefined;
    }
    const controls = animate(0, numericValue, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplayValue(Math.round(latest)),
    });
    return () => controls.stop();
  }, [numericValue, duration, shouldReduceMotion]);

  return (
    <span className="tabular-nums">
      {displayValue.toLocaleString()}
      {suffix}
    </span>
  );
};

/**
 * Animated gradient progress bar with subtle glowing lead edge.
 */
export const AnimatedProgressBar = ({
  percentage = 0,
  colorClass = 'from-[#7C3AED] via-[#A855F7] to-[#FB7185]',
  heightClass = 'h-2.5',
  trackClass = 'bg-[#EDE9FE]',
  ariaLabel = 'Progress',
}) => {
  const clamped = Math.min(100, Math.max(0, Number(percentage) || 0));
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      className={`w-full ${heightClass} rounded-full ${trackClass} overflow-hidden relative`}
      role="progressbar"
      aria-label={ariaLabel}
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <motion.div
        initial={shouldReduceMotion ? { width: `${clamped}%` } : { width: 0 }}
        animate={{ width: `${clamped}%` }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        className={`h-full rounded-full bg-gradient-to-r ${colorClass} relative`}
      >
        <span className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-white/80 blur-[1px]" />
      </motion.div>
    </div>
  );
};

/**
 * Shimmer skeleton loader for job cards while data loads.
 */
export const JobCardSkeleton = () => (
  <div className="bg-[#FFFFFF] border border-[#E7E0F5] rounded-[20px] p-6 shadow-card space-y-4">
    <div className="flex items-start justify-between gap-3">
      <div className="flex items-start gap-3">
        <div className="w-12 h-12 rounded-[14px] bg-[#EDE9FE]/70 animate-shimmer shrink-0" />
        <div className="space-y-2">
          <div className="h-4 w-40 rounded-full bg-[#EDE9FE]/70 animate-shimmer" />
          <div className="h-3 w-24 rounded-full bg-[#F5F3FF] animate-shimmer" />
        </div>
      </div>
      <div className="w-9 h-9 rounded-[10px] bg-[#F5F3FF] animate-shimmer" />
    </div>
    <div className="flex gap-2">
      <div className="h-5 w-16 rounded-full bg-[#EDE9FE]/60 animate-shimmer" />
      <div className="h-5 w-20 rounded-full bg-[#FFEDD5]/70 animate-shimmer" />
    </div>
    <div className="grid grid-cols-2 gap-2">
      <div className="h-3.5 w-28 rounded-full bg-[#F5F3FF] animate-shimmer" />
      <div className="h-3.5 w-24 rounded-full bg-[#F5F3FF] animate-shimmer" />
    </div>
    <div className="flex gap-2 pt-2 border-t border-[#E7E0F5]">
      <div className="h-9 flex-1 rounded-[12px] bg-[#F5F3FF] animate-shimmer" />
      <div className="h-9 flex-1 rounded-[12px] bg-[#EDE9FE]/80 animate-shimmer" />
    </div>
  </div>
);

const CONFETTI_PARTICLES = [
  { x: -32, y: -26, color: '#7C3AED', size: 6, delay: 0 },
  { x: 34, y: -22, color: '#FB7185', size: 7, delay: 0.08 },
  { x: -20, y: -38, color: '#FDBA74', size: 5, delay: 0.14 },
  { x: 18, y: -36, color: '#10B981', size: 6, delay: 0.05 },
  { x: 42, y: -4, color: '#A78BFA', size: 5, delay: 0.12 },
  { x: -40, y: -6, color: '#FB7185', size: 5, delay: 0.1 },
];

/**
 * Subtle celebratory sparkle burst for positive application milestones
 * (Shortlisted, Interview, Accepted).
 */
export const CelebrationBurst = ({ active = false }) => {
  const shouldReduceMotion = useReducedMotion();
  if (!active || shouldReduceMotion) return null;

  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-visible flex items-center justify-center"
    >
      {CONFETTI_PARTICLES.map((p, idx) => (
        <motion.span
          key={idx}
          initial={{ opacity: 0, scale: 0, x: 0, y: 0 }}
          animate={{
            opacity: [0, 1, 0],
            scale: [0.3, 1.15, 0.5],
            x: [0, p.x],
            y: [0, p.y],
          }}
          transition={{
            duration: 1.5,
            delay: p.delay,
            repeat: Infinity,
            repeatDelay: 2.8,
            ease: 'easeOut',
          }}
          style={{
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
          }}
          className="absolute rounded-full"
        />
      ))}
    </span>
  );
};

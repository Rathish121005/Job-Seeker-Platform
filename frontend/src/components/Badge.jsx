/**
 * Shared Badge component for job tags, work modes, featured flags, and application statuses.
 */
const Badge = ({ children, variant = 'neutral', className = '' }) => {
  const variants = {
    neutral: 'bg-[#F6F2FC] text-[#5E547A] border-[#E7E0F5]',
    primary: 'bg-[#EDE9FE] text-[#6D28D9] border-[#DDD6FE]',
    coral: 'bg-[#FFF1F2] text-[#E11D48] border-[#FECDD3]',
    peach: 'bg-[#FFEDD5] text-[#C2410C] border-[#FED7AA]',
    success: 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]',
    error: 'bg-[#FFF1F2] text-[#E11D48] border-[#FECDD3]',
    warning: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
    dark: 'bg-[#1A103D] text-[#FFFFFF] border-[#2D1B69]',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[12px] font-semibold whitespace-nowrap ${
        variants[variant] || variants.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
};

export default Badge;

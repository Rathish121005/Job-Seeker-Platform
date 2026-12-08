/**
 * Shared Badge component for job tags, work modes, featured flags, and application statuses.
 */
const Badge = ({ children, variant = 'neutral', className = '' }) => {
  const variants = {
    neutral: 'bg-[#F8FAFC] text-[#64748B] border-[#E2E8F0]',
    primary: 'bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]',
    success: 'bg-[#F0FDF4] text-[#16A34A] border-[#BBF7D0]',
    error: 'bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]',
    warning: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
    dark: 'bg-[#0F172A] text-[#FFFFFF] border-[#0F172A]',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[12px] font-semibold whitespace-nowrap ${
        variants[variant] || variants.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
};

export default Badge;

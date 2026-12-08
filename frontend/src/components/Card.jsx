/**
 * Shared Card component matching the global Job Seeker Platform design system
 * (12px border radius, subtle shadow, #FFFFFF surface, #E2E8F0 border).
 */
const Card = ({
  children,
  hoverable = false,
  padding = 'p-6',
  className = '',
  ...props
}) => {
  return (
    <div
      className={`bg-[#FFFFFF] border border-[#E2E8F0] rounded-[12px] shadow-card ${
        hoverable
          ? 'hover:shadow-card-hover hover:border-[#2563EB]/40 transition-all duration-200'
          : ''
      } ${padding} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;

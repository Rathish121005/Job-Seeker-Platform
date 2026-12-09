/**
 * Shared Card component with rounded modern geometry, subtle lavender-tinted borders,
 * optional glassmorphism, and smooth hover lift.
 */
const Card = ({
  children,
  hoverable = false,
  glass = false,
  padding = 'p-6',
  className = '',
  ...props
}) => {
  return (
    <div
      className={`${
        glass
          ? 'bg-[#FFFFFF]/82 backdrop-blur-xl border border-[#E7E0F5]/90'
          : 'bg-[#FFFFFF] border border-[#E7E0F5]'
      } rounded-[20px] shadow-card ${
        hoverable
          ? 'hover:shadow-card-hover hover:border-[#A78BFA]/70 hover:-translate-y-1 transition-all duration-300'
          : ''
      } ${padding} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;

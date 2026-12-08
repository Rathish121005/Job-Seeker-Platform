import { Loader2 } from 'lucide-react';

/**
 * Shared Button component following the global Job Seeker Platform design system.
 */
const Button = ({
  children,
  type = 'button',
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  className = '',
  onClick,
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center justify-center gap-2 font-medium rounded-[8px] transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed disabled:active:scale-100 select-none';

  const variantStyles = {
    primary:
      'bg-[#2563EB] text-[#FFFFFF] hover:bg-[#1D4ED8] shadow-sm hover:shadow',
    secondary:
      'bg-[#FFFFFF] text-[#2563EB] border border-[#2563EB] hover:bg-[#EFF6FF]',
    outline:
      'bg-[#FFFFFF] text-[#0F172A] border border-[#E2E8F0] hover:bg-[#F8FAFC] hover:border-[#CBD5E1]',
    ghost: 'bg-transparent text-[#0F172A] hover:bg-[#F1F5F9]',
  };

  const sizeStyles = {
    sm: 'h-9 px-3.5 text-[14px]',
    md: 'h-11 px-5 text-[14px] sm:text-[15px]',
    lg: 'h-12 px-6 text-[15px] sm:text-[16px]',
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`${baseStyles} ${variantStyles[variant] || variantStyles.primary} ${
        sizeStyles[size] || sizeStyles.md
      } ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
      <span>{children}</span>
    </button>
  );
};

export default Button;

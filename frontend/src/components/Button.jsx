import { useState } from 'react';
import { Loader2 } from 'lucide-react';

/**
 * Shared Button component with midnight-violet / warm-coral styling
 * and subtle click ripple micro-interaction.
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
  const [ripples, setRipples] = useState([]);

  const handleClick = (event) => {
    if (!disabled && !loading) {
      const rect = event.currentTarget.getBoundingClientRect();
      const sizePx = Math.max(rect.width, rect.height);
      const x = event.clientX ? event.clientX - rect.left - sizePx / 2 : rect.width / 2 - sizePx / 2;
      const y = event.clientY ? event.clientY - rect.top - sizePx / 2 : rect.height / 2 - sizePx / 2;
      const id = Date.now() + Math.random();
      setRipples((prev) => [...prev.slice(-2), { id, x, y, size: sizePx }]);
      setTimeout(() => {
        setRipples((prev) => prev.filter((item) => item.id !== id));
      }, 600);
    }
    onClick?.(event);
  };

  const baseStyles =
    'relative overflow-hidden inline-flex items-center justify-center gap-2 font-semibold rounded-[12px] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/35 active:scale-[0.985] disabled:opacity-60 disabled:cursor-not-allowed disabled:active:scale-100 select-none';

  const variantStyles = {
    primary:
      'bg-gradient-to-r from-[#7C3AED] via-[#6D28D9] to-[#9333EA] text-[#FFFFFF] hover:from-[#6D28D9] hover:to-[#7C3AED] shadow-[0_6px_18px_rgba(124,58,237,0.28)] hover:shadow-[0_10px_26px_rgba(124,58,237,0.36)] hover:-translate-y-0.5',
    coral:
      'bg-gradient-to-r from-[#FB7185] to-[#F97316] text-[#FFFFFF] hover:from-[#F43F5E] hover:to-[#EA580C] shadow-glow-coral hover:-translate-y-0.5',
    secondary:
      'bg-[#F5F3FF] text-[#6D28D9] border border-[#DDD6FE] hover:bg-[#EDE9FE] hover:border-[#C4B5FD]',
    outline:
      'bg-[#FFFFFF] text-[#1A103D] border border-[#E7E0F5] hover:bg-[#FBF9FF] hover:border-[#A78BFA]/70',
    ghost:
      'bg-transparent text-[#5E547A] hover:text-[#1A103D] hover:bg-[#EDE9FE]/55',
  };

  const sizeStyles = {
    sm: 'h-9 px-3.5 text-[13.5px]',
    md: 'h-11 px-5 text-[14px] sm:text-[15px]',
    lg: 'h-12 px-6 text-[15px] sm:text-[16px]',
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={handleClick}
      className={`${baseStyles} ${variantStyles[variant] || variantStyles.primary} ${
        sizeStyles[size] || sizeStyles.md
      } ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {ripples.map((r) => (
        <span
          key={r.id}
          aria-hidden="true"
          className="btn-ripple-circle"
          style={{
            width: r.size,
            height: r.size,
            left: r.x,
            top: r.y,
          }}
        />
      ))}
      {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0 relative z-10" />}
      <span className="relative z-10 inline-flex items-center justify-center gap-2">
        {children}
      </span>
    </button>
  );
};

export default Button;

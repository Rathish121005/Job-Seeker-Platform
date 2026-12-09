import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

/**
 * Shared Input component with label, soft lavender focus glow,
 * password visibility toggle, and accessible error display.
 */
const Input = ({
  id,
  name,
  label,
  type = 'text',
  value,
  onChange,
  onBlur,
  placeholder,
  error,
  icon: Icon,
  required = false,
  disabled = false,
  autoComplete,
  className = '',
  ...props
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;
  const inputId = id || name;

  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-[13.5px] font-semibold text-[#1A103D] mb-1.5"
        >
          {label}
          {required && <span className="text-[#FB7185] ml-0.5">*</span>}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
            <Icon
              className={`w-4 h-4 ${
                error ? 'text-[#E11D48]' : 'text-[#7C3AED]/70'
              }`}
            />
          </div>
        )}
        <input
          id={inputId}
          name={name}
          type={inputType}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          disabled={disabled}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : undefined}
          className={`w-full h-11 rounded-[12px] border bg-[#FFFFFF] text-[14px] sm:text-[15px] text-[#1A103D] placeholder-[#5E547A]/55 transition-all duration-200 focus:outline-none focus:ring-3 disabled:bg-[#F6F2FC] disabled:text-[#5E547A] disabled:cursor-not-allowed ${
            Icon ? 'pl-10' : 'pl-3.5'
          } ${isPassword ? 'pr-11' : 'pr-3.5'} ${
            error
              ? 'border-[#E11D48] focus:border-[#E11D48] focus:ring-[#E11D48]/15'
              : 'border-[#E7E0F5] hover:border-[#C4B5FD] focus:border-[#7C3AED] focus:ring-[#7C3AED]/15 focus:shadow-[0_0_0_3px_rgba(124,58,237,0.12)]'
          }`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            tabIndex={-1}
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#5E547A] hover:text-[#7C3AED] transition-colors"
          >
            {showPassword ? (
              <EyeOff className="w-4 h-4" />
            ) : (
              <Eye className="w-4 h-4" />
            )}
          </button>
        )}
      </div>
      {error && (
        <p
          id={`${inputId}-error`}
          role="alert"
          className="mt-1.5 text-[13px] font-medium text-[#E11D48]"
        >
          {error}
        </p>
      )}
    </div>
  );
};

export default Input;

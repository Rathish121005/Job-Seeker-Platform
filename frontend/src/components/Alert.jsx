import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

/**
 * Shared Alert banner component for feedback, validation errors, and confirmations.
 */
const Alert = ({
  type = 'info',
  message,
  onClose,
  action = null,
  className = '',
}) => {
  if (!message) return null;

  const variants = {
    success: {
      container: 'bg-[#F0FDF4] border-[#BBF7D0] text-[#15803D]',
      iconColor: 'text-[#16A34A]',
      Icon: CheckCircle2,
    },
    error: {
      container: 'bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]',
      iconColor: 'text-[#DC2626]',
      Icon: AlertCircle,
    },
    info: {
      container: 'bg-[#EFF6FF] border-[#BFDBFE] text-[#1D4ED8]',
      iconColor: 'text-[#2563EB]',
      Icon: Info,
    },
  };

  const config = variants[type] || variants.info;
  const { Icon } = config;

  return (
    <div
      role="alert"
      className={`flex items-start gap-3 p-3.5 rounded-[8px] border text-[14px] ${config.container} ${className}`}
    >
      <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${config.iconColor}`} />
      <div className="flex-1 leading-relaxed">
        <p className="font-medium">{message}</p>
        {action && <div className="mt-2">{action}</div>}
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss notification"
          className="text-current opacity-70 hover:opacity-100 transition-opacity p-0.5"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};

export default Alert;

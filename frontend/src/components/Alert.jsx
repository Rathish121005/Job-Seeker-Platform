import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { motion } from 'framer-motion';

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
      container: 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]',
      iconColor: 'text-[#10B981]',
      Icon: CheckCircle2,
    },
    error: {
      container: 'bg-[#FFF1F2] border-[#FECDD3] text-[#9F1239]',
      iconColor: 'text-[#E11D48]',
      Icon: AlertCircle,
    },
    info: {
      container: 'bg-[#F5F3FF] border-[#DDD6FE] text-[#5B21B6]',
      iconColor: 'text-[#7C3AED]',
      Icon: Info,
    },
  };

  const config = variants[type] || variants.info;
  const { Icon } = config;

  return (
    <motion.div
      initial={{ opacity: 0, y: -6, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      role="alert"
      className={`flex items-start gap-3 p-4 rounded-[14px] border text-[14px] shadow-sm ${config.container} ${className}`}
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
          className="text-current opacity-70 hover:opacity-100 transition-opacity p-0.5 rounded-full hover:bg-black/5"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </motion.div>
  );
};

export default Alert;

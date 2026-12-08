import { Loader2 } from 'lucide-react';

/**
 * Shared Loader component supporting full-page and inline states.
 */
const Loader = ({ fullScreen = false, message = 'Loading...' }) => {
  if (fullScreen) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center px-4">
        <div className="flex flex-col items-center gap-3 bg-[#FFFFFF] border border-[#E2E8F0] rounded-[12px] px-8 py-6 shadow-card">
          <Loader2 className="w-8 h-8 text-[#2563EB] animate-spin" />
          <p className="text-[14px] font-medium text-[#64748B]">{message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-2 text-[#64748B]">
      <Loader2 className="w-5 h-5 text-[#2563EB] animate-spin" />
      {message && <span className="text-[14px] font-medium">{message}</span>}
    </div>
  );
};

export default Loader;

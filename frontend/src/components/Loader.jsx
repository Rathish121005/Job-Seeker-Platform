import { Sparkles } from 'lucide-react';

/**
 * Shared Loader component supporting full-page and inline states.
 */
const Loader = ({ fullScreen = false, message = 'Loading...' }) => {
  if (fullScreen) {
    return (
      <div className="min-h-screen bg-[#FDFBF7] flex flex-col items-center justify-center px-4 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="w-80 h-80 rounded-full bg-[#A78BFA]/20 blur-3xl absolute -top-20 -left-20"
        />
        <div
          aria-hidden="true"
          className="w-80 h-80 rounded-full bg-[#FDBA74]/25 blur-3xl absolute -bottom-20 -right-20"
        />
        <div className="relative flex flex-col items-center gap-4 bg-[#FFFFFF]/90 backdrop-blur-xl border border-[#E7E0F5] rounded-[24px] px-10 py-8 shadow-card">
          <div className="relative w-12 h-12 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border-2 border-[#EDE9FE]" />
            <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#7C3AED] border-r-[#FB7185] animate-spin" />
            <Sparkles className="w-5 h-5 text-[#7C3AED]" />
          </div>
          <p className="text-[14px] font-semibold text-[#5E547A]">{message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-2.5 text-[#5E547A]">
      <div className="relative w-5 h-5">
        <div className="absolute inset-0 rounded-full border-2 border-[#EDE9FE]" />
        <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#7C3AED] border-r-[#FB7185] animate-spin" />
      </div>
      {message && <span className="text-[14px] font-medium">{message}</span>}
    </div>
  );
};

export default Loader;

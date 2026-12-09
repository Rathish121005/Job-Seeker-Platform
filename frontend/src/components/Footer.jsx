import { Link, useLocation } from 'react-router-dom';
import { Briefcase, Mail, ShieldCheck, Sparkles } from 'lucide-react';

/**
 * Shared Footer component in deep midnight purple with warm lavender & coral accents.
 * Renders the full footer on the landing page (`/`) and a compact copyright-only footer on all other routes.
 */
const Footer = () => {
  const { pathname } = useLocation();
  const currentYear = new Date().getFullYear();

  if (pathname !== '/') {
    return (
      <footer className="relative z-10 bg-gradient-to-br from-[#140B2E] via-[#1A103D] to-[#261659] text-[#C4B5FD] border-t border-[#A78BFA]/20">
        <div className="section-container py-4 text-center text-[13px]">
          <p>&copy; 2026 Job Seeker Platform. All rights reserved.</p>
        </div>
      </footer>
    );
  }

  return (
    <footer className="relative overflow-hidden bg-gradient-to-br from-[#140B2E] via-[#1A103D] to-[#261659] text-[#FFFFFF] border-t border-[#A78BFA]/20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#7C3AED]/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#FB7185]/15 blur-3xl"
      />

      <div className="relative section-container py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Column */}
          <div className="md:col-span-2 space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-[12px] bg-gradient-to-br from-[#7C3AED] to-[#FB7185] flex items-center justify-center shadow-glow">
                <Briefcase className="w-5 h-5 text-[#FFFFFF]" />
              </div>
              <span className="font-display text-[19px] font-bold tracking-tight text-[#FFFFFF]">
                Job Seeker Platform
              </span>
            </Link>
            <p className="text-[14px] text-[#DDD6FE]/80 max-w-md leading-relaxed">
              Your journey matters. Your next opportunity is waiting. Discover curated roles,
              showcase your strengths, and move toward your dream career with confidence.
            </p>
            <div className="inline-flex items-center gap-2 text-[13px] text-[#EDE9FE] bg-[#FFFFFF]/10 backdrop-blur-md border border-[#A78BFA]/25 px-3.5 py-2 rounded-full">
              <ShieldCheck className="w-4 h-4 text-[#FDBA74]" />
              <span>OTP-Verified Accounts &amp; Encrypted Authentication</span>
            </div>
          </div>

          {/* Platform Links */}
          <div>
            <h3 className="text-[13px] font-bold uppercase tracking-wider text-[#FDBA74] mb-4">
              Platform
            </h3>
            <ul className="space-y-2.5 text-[14px] text-[#DDD6FE]/80">
              <li>
                <a href="/#home" className="hover:text-[#FFFFFF] transition-colors">
                  Home
                </a>
              </li>
              <li>
                <a href="/#about" className="hover:text-[#FFFFFF] transition-colors">
                  About the Platform
                </a>
              </li>
              <li>
                <a href="/#features" className="hover:text-[#FFFFFF] transition-colors">
                  Features
                </a>
              </li>
              <li>
                <a href="/#how-it-works" className="hover:text-[#FFFFFF] transition-colors">
                  How It Works
                </a>
              </li>
              <li>
                <Link to="/jobs" className="hover:text-[#FFFFFF] transition-colors">
                  Explore Jobs
                </Link>
              </li>
            </ul>
          </div>

          {/* Account Links */}
          <div>
            <h3 className="text-[13px] font-bold uppercase tracking-wider text-[#FDBA74] mb-4">
              Account
            </h3>
            <ul className="space-y-2.5 text-[14px] text-[#DDD6FE]/80">
              <li>
                <Link to="/signup" className="hover:text-[#FFFFFF] transition-colors">
                  Create Account
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-[#FFFFFF] transition-colors">
                  Sign In
                </Link>
              </li>
              <li>
                <Link
                  to="/forgot-password"
                  className="hover:text-[#FFFFFF] transition-colors"
                >
                  Reset Password
                </Link>
              </li>
              <li className="flex items-center gap-2 pt-1 text-[#EDE9FE]">
                <Mail className="w-4 h-4 text-[#FB7185] shrink-0" />
                <span className="truncate">support@jobseekerplatform.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#A78BFA]/20 flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px] text-[#C4B5FD]">
          <p>
            &copy; {currentYear} Job Seeker Platform — Quantum Pulse Technologies Buildathon.
          </p>
          <p className="inline-flex items-center gap-1.5 text-[#FDBA74]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Your journey matters. Your next opportunity is waiting.</span>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

import { Link } from 'react-router-dom';
import { Briefcase, Mail, ShieldCheck } from 'lucide-react';

/**
 * Shared Footer component consistent with the Job Seeker Platform design system.
 */
const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#0F172A] text-[#FFFFFF] border-t border-[#1E293B]">
      <div className="section-container py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Column */}
          <div className="md:col-span-2 space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-[8px] bg-[#2563EB] flex items-center justify-center">
                <Briefcase className="w-5 h-5 text-[#FFFFFF]" />
              </div>
              <span className="text-[18px] font-bold tracking-tight text-[#FFFFFF]">
                Job Seeker Platform
              </span>
            </Link>
            <p className="text-[14px] text-[#94A3B8] max-w-md leading-relaxed">
              Connecting talented professionals with meaningful career opportunities.
              Built with enterprise-grade security, verified profiles, and an effortless
              job discovery experience.
            </p>
            <div className="inline-flex items-center gap-2 text-[13px] text-[#94A3B8] bg-[#1E293B] px-3 py-1.5 rounded-[8px]">
              <ShieldCheck className="w-4 h-4 text-[#16A34A]" />
              <span>OTP-Verified Accounts &amp; Encrypted Authentication</span>
            </div>
          </div>

          {/* Platform Links */}
          <div>
            <h3 className="text-[14px] font-semibold uppercase tracking-wider text-[#FFFFFF] mb-4">
              Platform
            </h3>
            <ul className="space-y-2.5 text-[14px] text-[#94A3B8]">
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
            </ul>
          </div>

          {/* Account Links */}
          <div>
            <h3 className="text-[14px] font-semibold uppercase tracking-wider text-[#FFFFFF] mb-4">
              Account
            </h3>
            <ul className="space-y-2.5 text-[14px] text-[#94A3B8]">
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
              <li className="flex items-center gap-1.5 pt-1 text-[#CBD5E1]">
                <Mail className="w-4 h-4 text-[#2563EB]" />
                <span>support@jobseekerplatform.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#1E293B] flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px] text-[#94A3B8]">
          <p>
            &copy; {currentYear} Job Seeker Platform — Quantum Pulse Technologies Buildathon.
          </p>
          <p>Member 1 Module: Landing Page &amp; Authentication</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

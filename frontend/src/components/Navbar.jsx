import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Briefcase, LogOut, Menu, Sparkles, User, X } from 'lucide-react';
import Button from './Button';
import { DASHBOARD_ROUTE, useAuth } from '../context/AuthContext';

/**
 * Shared glassmorphic Navbar component across all platform routes.
 */
const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleSectionNav = (sectionId) => {
    setMobileOpen(false);
    if (location.pathname === '/') {
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    navigate(`/#${sectionId}`);
  };

  const handleLogout = async () => {
    setMobileOpen(false);
    await logout();
    navigate('/login');
  };

  const navLinks = [
    { label: 'Home', sectionId: 'home' },
    { label: 'About', sectionId: 'about' },
    { label: 'Features', sectionId: 'features' },
  ];

  const isActivePath = (path) =>
    location.pathname === path ||
    (path === '/jobs' && location.pathname.startsWith('/jobs/'));

  const userInitial = user?.name?.trim()?.[0]?.toUpperCase() || 'U';

  return (
    <header className="sticky top-0 z-40 bg-[#FDFBF7]/85 backdrop-blur-xl border-b border-[#E7E0F5]/80">
      <nav className="section-container h-16 flex items-center justify-between gap-4">
        {/* Left: Brand Logo */}
        <Link
          to="/"
          className="flex items-center gap-2.5 group focus:outline-none"
          onClick={() => setMobileOpen(false)}
        >
          <div className="w-10 h-10 rounded-[12px] bg-gradient-to-br from-[#7C3AED] via-[#9333EA] to-[#FB7185] group-hover:scale-105 transition-transform duration-200 flex items-center justify-center shadow-[0_6px_16px_rgba(124,58,237,0.28)] relative">
            <Briefcase className="w-5 h-5 text-[#FFFFFF]" />
            <Sparkles className="w-2.5 h-2.5 text-[#FDBA74] absolute top-1 right-1" />
          </div>
          <div className="flex flex-col leading-tight">
            <span className="font-display text-[17px] font-bold tracking-tight text-[#1A103D]">
              Job Seeker
            </span>
            <span className="text-[10.5px] font-bold uppercase tracking-widest bg-gradient-to-r from-[#7C3AED] to-[#FB7185] bg-clip-text text-transparent">
              Platform
            </span>
          </div>
        </Link>

        {/* Desktop Navigation & Actions */}
        <div className="hidden md:flex items-center gap-5">
          <div className="flex items-center gap-1.5 bg-[#F6F2FC]/80 border border-[#E7E0F5] rounded-full p-1">
            {isAuthenticated ? (
              <>
                {[
                  { to: DASHBOARD_ROUTE, label: 'Find Jobs' },
                  { to: '/saved-jobs', label: 'Saved Jobs' },
                  { to: '/applications', label: 'My Applications' },
                  { to: '/profile', label: 'Profile' },
                ].map((item) => {
                  const active = isActivePath(item.to);
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      className={`relative px-3.5 py-1.5 rounded-full text-[13.5px] font-semibold transition-colors ${
                        active
                          ? 'text-[#6D28D9]'
                          : 'text-[#5E547A] hover:text-[#1A103D]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="nav-active-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-full bg-[#FFFFFF] shadow-sm border border-[#DDD6FE]/70 -z-0"
                        />
                      )}
                      <span className="relative z-10">{item.label}</span>
                    </Link>
                  );
                })}
              </>
            ) : (
              <>
                {navLinks.map((item) => (
                  <button
                    key={item.sectionId}
                    type="button"
                    onClick={() => handleSectionNav(item.sectionId)}
                    className="px-3.5 py-1.5 rounded-full text-[13.5px] font-semibold text-[#5E547A] hover:text-[#1A103D] hover:bg-[#FFFFFF]/70 transition-colors"
                  >
                    {item.label}
                  </button>
                ))}
                <Link
                  to="/jobs"
                  className={`relative px-3.5 py-1.5 rounded-full text-[13.5px] font-semibold transition-colors ${
                    isActivePath('/jobs')
                      ? 'text-[#6D28D9] bg-[#FFFFFF] shadow-sm'
                      : 'text-[#5E547A] hover:text-[#1A103D]'
                  }`}
                >
                  Browse Jobs
                </Link>
              </>
            )}
          </div>

          <div className="flex items-center gap-2.5 pl-4 border-l border-[#E7E0F5]">
            {isAuthenticated ? (
              <>
                <Link
                  to="/profile"
                  title="View your profile"
                  className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full hover:bg-[#F5F3FF] transition-colors max-w-[170px]"
                >
                  <span className="w-7 h-7 rounded-full bg-gradient-to-br from-[#7C3AED] to-[#FB7185] text-white text-[12px] font-bold flex items-center justify-center shrink-0">
                    {userInitial}
                  </span>
                  <span className="text-[13.5px] font-semibold text-[#1A103D] truncate">
                    {user?.name}
                  </span>
                </Link>
                <Link to={DASHBOARD_ROUTE}>
                  <Button variant="primary" size="sm">
                    Dashboard
                  </Button>
                </Link>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleLogout}
                  aria-label="Logout"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </Button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="secondary" size="sm">
                    Login
                  </Button>
                </Link>
                <Link to="/signup">
                  <Button variant="primary" size="sm">
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="md:hidden p-2 rounded-[12px] text-[#1A103D] bg-[#FFFFFF] border border-[#E7E0F5] hover:border-[#A78BFA] transition-colors"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="md:hidden overflow-hidden bg-[#FFFFFF]/95 backdrop-blur-xl border-t border-[#E7E0F5] shadow-card"
          >
            <div className="px-4 py-4 space-y-3">
              <div className="flex flex-col space-y-1">
                {isAuthenticated ? (
                  <>
                    <Link
                      to={DASHBOARD_ROUTE}
                      onClick={() => setMobileOpen(false)}
                      className="px-3.5 py-2.5 rounded-[12px] text-[15px] font-semibold text-[#1A103D] hover:bg-[#F5F3FF] hover:text-[#7C3AED]"
                    >
                      Find Jobs
                    </Link>
                    <Link
                      to="/saved-jobs"
                      onClick={() => setMobileOpen(false)}
                      className="px-3.5 py-2.5 rounded-[12px] text-[15px] font-semibold text-[#1A103D] hover:bg-[#F5F3FF] hover:text-[#7C3AED]"
                    >
                      Saved Jobs
                    </Link>
                    <Link
                      to="/applications"
                      onClick={() => setMobileOpen(false)}
                      className="px-3.5 py-2.5 rounded-[12px] text-[15px] font-semibold text-[#1A103D] hover:bg-[#F5F3FF] hover:text-[#7C3AED]"
                    >
                      My Applications
                    </Link>
                    <Link
                      to="/profile"
                      onClick={() => setMobileOpen(false)}
                      className="px-3.5 py-2.5 rounded-[12px] text-[15px] font-semibold text-[#1A103D] hover:bg-[#F5F3FF] hover:text-[#7C3AED] inline-flex items-center gap-2"
                    >
                      <User className="w-4 h-4 text-[#7C3AED]" />
                      <span>My Profile</span>
                    </Link>
                  </>
                ) : (
                  <>
                    {navLinks.map((item) => (
                      <button
                        key={item.sectionId}
                        type="button"
                        onClick={() => handleSectionNav(item.sectionId)}
                        className="text-left px-3.5 py-2.5 rounded-[12px] text-[15px] font-semibold text-[#1A103D] hover:bg-[#F5F3FF] hover:text-[#7C3AED] transition-colors"
                      >
                        {item.label}
                      </button>
                    ))}
                    <Link
                      to="/jobs"
                      onClick={() => setMobileOpen(false)}
                      className="px-3.5 py-2.5 rounded-[12px] text-[15px] font-semibold text-[#1A103D] hover:bg-[#F5F3FF] hover:text-[#7C3AED]"
                    >
                      Browse Jobs
                    </Link>
                  </>
                )}
              </div>

              <div className="pt-3 border-t border-[#E7E0F5] flex flex-col gap-2.5">
                {isAuthenticated ? (
                  <>
                    <Link to={DASHBOARD_ROUTE} onClick={() => setMobileOpen(false)}>
                      <Button variant="primary" fullWidth>
                        Go to Dashboard
                      </Button>
                    </Link>
                    <Button variant="outline" fullWidth onClick={handleLogout}>
                      Logout
                    </Button>
                  </>
                ) : (
                  <>
                    <Link to="/login" onClick={() => setMobileOpen(false)}>
                      <Button variant="secondary" fullWidth>
                        Login
                      </Button>
                    </Link>
                    <Link to="/signup" onClick={() => setMobileOpen(false)}>
                      <Button variant="primary" fullWidth>
                        Get Started
                      </Button>
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;

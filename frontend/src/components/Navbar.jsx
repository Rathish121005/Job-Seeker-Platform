import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Briefcase, LogOut, Menu, X } from 'lucide-react';
import Button from './Button';
import { DASHBOARD_ROUTE, useAuth } from '../context/AuthContext';

/**
 * Shared Navbar component used across Landing and Authentication pages.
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

  return (
    <header className="sticky top-0 z-40 bg-[#FFFFFF]/95 backdrop-blur-md border-b border-[#E2E8F0]">
      <nav className="section-container h-16 flex items-center justify-between">
        {/* Left: Brand Logo */}
        <Link
          to="/"
          className="flex items-center gap-2.5 group focus:outline-none"
          onClick={() => setMobileOpen(false)}
        >
          <div className="w-9 h-9 rounded-[8px] bg-[#2563EB] group-hover:bg-[#1D4ED8] transition-colors flex items-center justify-center shadow-sm">
            <Briefcase className="w-5 h-5 text-[#FFFFFF]" />
          </div>
          <div className="flex flex-col leading-tight">
            <span className="text-[17px] font-bold tracking-tight text-[#0F172A]">
              Job Seeker
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#2563EB]">
              Platform
            </span>
          </div>
        </Link>

        {/* Desktop Navigation & Actions */}
        <div className="hidden md:flex items-center gap-6">
          <div className="flex items-center gap-5">
            {isAuthenticated ? (
              <>
                <Link
                  to={DASHBOARD_ROUTE}
                  className={`text-[14px] font-medium transition-colors ${
                    isActivePath(DASHBOARD_ROUTE)
                      ? 'text-[#2563EB] font-semibold'
                      : 'text-[#64748B] hover:text-[#2563EB]'
                  }`}
                >
                  Find Jobs
                </Link>
                <Link
                  to="/saved-jobs"
                  className={`text-[14px] font-medium transition-colors ${
                    isActivePath('/saved-jobs')
                      ? 'text-[#2563EB] font-semibold'
                      : 'text-[#64748B] hover:text-[#2563EB]'
                  }`}
                >
                  Saved Jobs
                </Link>
                <Link
                  to="/applications"
                  className={`text-[14px] font-medium transition-colors ${
                    isActivePath('/applications')
                      ? 'text-[#2563EB] font-semibold'
                      : 'text-[#64748B] hover:text-[#2563EB]'
                  }`}
                >
                  My Applications
                </Link>
              </>
            ) : (
              <>
                {navLinks.map((item) => (
                  <button
                    key={item.sectionId}
                    type="button"
                    onClick={() => handleSectionNav(item.sectionId)}
                    className="text-[14px] font-medium text-[#64748B] hover:text-[#2563EB] transition-colors"
                  >
                    {item.label}
                  </button>
                ))}
                <Link
                  to="/jobs"
                  className={`text-[14px] font-medium transition-colors ${
                    isActivePath('/jobs')
                      ? 'text-[#2563EB] font-semibold'
                      : 'text-[#64748B] hover:text-[#2563EB]'
                  }`}
                >
                  Browse Jobs
                </Link>
              </>
            )}
          </div>

          <div className="flex items-center gap-3 pl-4 border-l border-[#E2E8F0]">
            {isAuthenticated ? (
              <>
                <span className="text-[14px] font-medium text-[#64748B] max-w-[140px] truncate">
                  {user?.name}
                </span>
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
          className="md:hidden p-2 rounded-[8px] text-[#0F172A] hover:bg-[#F8FAFC] border border-transparent hover:border-[#E2E8F0] transition-colors"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#FFFFFF] border-t border-[#E2E8F0] px-4 py-4 space-y-3 shadow-card">
          <div className="flex flex-col space-y-1">
            {isAuthenticated ? (
              <>
                <Link
                  to={DASHBOARD_ROUTE}
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2.5 rounded-[8px] text-[15px] font-medium text-[#0F172A] hover:bg-[#F8FAFC] hover:text-[#2563EB]"
                >
                  Find Jobs
                </Link>
                <Link
                  to="/saved-jobs"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2.5 rounded-[8px] text-[15px] font-medium text-[#0F172A] hover:bg-[#F8FAFC] hover:text-[#2563EB]"
                >
                  Saved Jobs
                </Link>
                <Link
                  to="/applications"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2.5 rounded-[8px] text-[15px] font-medium text-[#0F172A] hover:bg-[#F8FAFC] hover:text-[#2563EB]"
                >
                  My Applications
                </Link>
              </>
            ) : (
              <>
                {navLinks.map((item) => (
                  <button
                    key={item.sectionId}
                    type="button"
                    onClick={() => handleSectionNav(item.sectionId)}
                    className="text-left px-3 py-2.5 rounded-[8px] text-[15px] font-medium text-[#0F172A] hover:bg-[#F8FAFC] hover:text-[#2563EB] transition-colors"
                  >
                    {item.label}
                  </button>
                ))}
                <Link
                  to="/jobs"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2.5 rounded-[8px] text-[15px] font-medium text-[#0F172A] hover:bg-[#F8FAFC] hover:text-[#2563EB]"
                >
                  Browse Jobs
                </Link>
              </>
            )}
          </div>

          <div className="pt-3 border-t border-[#E2E8F0] flex flex-col gap-2.5">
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
      )}
    </header>
  );
};

export default Navbar;

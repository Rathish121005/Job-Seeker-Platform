import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  Compass,
  Lock,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserCheck,
  UserPlus,
  Zap,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Button from '../components/Button';

const FEATURE_CARDS = [
  {
    icon: UserPlus,
    title: 'Easy Registration',
    description:
      'Create your job seeker account in under a minute with guided validation and instant email OTP verification.',
  },
  {
    icon: UserCheck,
    title: 'Personalized Profile',
    description:
      'Highlight your skills, experience, and career preferences in a clean profile built for modern hiring teams.',
  },
  {
    icon: Search,
    title: 'Job Search',
    description:
      'Filter relevant roles by domain, location, and skill match without noisy clutter or repetitive forms.',
  },
  {
    icon: TrendingUp,
    title: 'Career Opportunities',
    description:
      'Connect directly with curated startups and established enterprises actively seeking verified talent.',
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Create & Verify Your Account',
    description:
      'Sign up with your name and email, then confirm your identity using a secure 6-digit OTP code.',
  },
  {
    step: '02',
    title: 'Showcase Your Skills',
    description:
      'Sign in to your workspace to organize your qualifications, career goals, and portfolio highlights.',
  },
  {
    step: '03',
    title: 'Discover & Apply',
    description:
      'Explore tailored roles, apply with confidence, and take the next meaningful step in your career.',
  },
];

const WHY_CHOOSE_ITEMS = [
  {
    icon: ShieldCheck,
    title: 'Verified & Secure Identity',
    description:
      'Every account is protected with bcrypt password hashing, OTP verification, and HttpOnly JWT sessions.',
  },
  {
    icon: Zap,
    title: 'Streamlined Experience',
    description:
      'A fast, distraction-free interface inspired by modern SaaS tools so you stay focused on your search.',
  },
  {
    icon: Compass,
    title: 'Built for Career Clarity',
    description:
      'Structured workflows guide you cleanly from onboarding through application tracking.',
  },
  {
    icon: Lock,
    title: 'Privacy First',
    description:
      'Your credentials and personal details stay protected with strict rate limiting and validation.',
  },
];

const Landing = () => {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.replace('#', '');
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [location.hash]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section
          id="home"
          className="relative overflow-hidden bg-[#FFFFFF] border-b border-[#E2E8F0]"
        >
          <div className="section-container py-16 sm:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[#2563EB] text-[13px] font-semibold">
                  <Sparkles className="w-4 h-4" />
                  <span>Modern Career Discovery Platform</span>
                </div>

                <h1 className="text-[32px] sm:text-[44px] lg:text-[50px] font-extrabold text-[#0F172A] tracking-tight leading-[1.15]">
                  Find Your Dream Job.{' '}
                  <span className="text-[#2563EB]">Build Your Future.</span>
                </h1>

                <p className="text-[16px] sm:text-[18px] text-[#64748B] max-w-2xl leading-relaxed">
                  Discover opportunities, showcase your skills, and take the next step in
                  your career with one simple job seeker platform.
                </p>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
                  <Link to="/signup">
                    <Button variant="primary" size="lg" className="w-full sm:w-auto">
                      <span>Get Started</span>
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                  <Link to="/login">
                    <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                      <span>Login</span>
                    </Button>
                  </Link>
                </div>

                <div className="pt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-[14px] text-[#64748B]">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
                    OTP-Verified Accounts
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
                    Quick 60-Second Onboarding
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
                    Free for Job Seekers
                  </span>
                </div>
              </div>

              {/* Hero Illustration / SaaS Visual Card */}
              <div className="lg:col-span-5">
                <div className="relative bg-[#F8FAFC] border border-[#E2E8F0] rounded-[16px] p-6 shadow-card">
                  <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-[12px] p-5 space-y-5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-[10px] bg-[#2563EB]/10 flex items-center justify-center">
                          <Briefcase className="w-6 h-6 text-[#2563EB]" />
                        </div>
                        <div>
                          <p className="text-[15px] font-semibold text-[#0F172A]">
                            Candidate Workspace
                          </p>
                          <p className="text-[13px] text-[#64748B]">
                            Verified Career Profile
                          </p>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F0FDF4] text-[#16A34A] text-[12px] font-semibold">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Verified
                      </span>
                    </div>

                    <div className="space-y-3">
                      <div className="p-3.5 rounded-[8px] bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Award className="w-5 h-5 text-[#2563EB]" />
                          <div>
                            <p className="text-[14px] font-semibold text-[#0F172A]">
                              Full-Stack MERN Developer
                            </p>
                            <p className="text-[12px] text-[#64748B]">
                              Curated Match • Remote &amp; Hybrid
                            </p>
                          </div>
                        </div>
                        <span className="text-[12px] font-semibold text-[#2563EB]">
                          Active
                        </span>
                      </div>

                      <div className="p-3.5 rounded-[8px] bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <TrendingUp className="w-5 h-5 text-[#16A34A]" />
                          <div>
                            <p className="text-[14px] font-semibold text-[#0F172A]">
                              Product Engineering Roles
                            </p>
                            <p className="text-[12px] text-[#64748B]">
                              Skills &amp; Portfolio Ready
                            </p>
                          </div>
                        </div>
                        <span className="text-[12px] font-semibold text-[#16A34A]">
                          Ready
                        </span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-between text-[13px]">
                      <span className="text-[#64748B]">Security Standard</span>
                      <span className="font-semibold text-[#0F172A]">
                        JWT + Gmail OTP Protected
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* About the Platform */}
        <section id="about" className="py-16 sm:py-20 bg-[#F8FAFC]">
          <div className="section-container">
            <div className="max-w-3xl mx-auto text-center space-y-4">
              <span className="text-[13px] font-semibold uppercase tracking-wider text-[#2563EB]">
                About the Platform
              </span>
              <h2 className="text-[24px] sm:text-[30px] font-bold text-[#0F172A] tracking-tight">
                Built to Simplify Every Step of Your Job Search
              </h2>
              <p className="text-[15px] sm:text-[16px] text-[#64748B] leading-relaxed">
                Job Seeker Platform brings clarity, speed, and trust to modern hiring.
                Whether you are launching your career or targeting your next senior role,
                our platform gives you a secure, unified space to verify your identity,
                present your strengths, and pursue opportunities that align with your goals.
              </p>
            </div>
          </div>
        </section>

        {/* Platform Features */}
        <section id="features" className="py-16 sm:py-20 bg-[#FFFFFF] border-y border-[#E2E8F0]">
          <div className="section-container">
            <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
              <span className="text-[13px] font-semibold uppercase tracking-wider text-[#2563EB]">
                Platform Features
              </span>
              <h2 className="text-[24px] sm:text-[30px] font-bold text-[#0F172A] tracking-tight">
                Everything You Need to Move Forward
              </h2>
              <p className="text-[15px] text-[#64748B]">
                Thoughtfully designed tools that keep your job search organized and effective.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {FEATURE_CARDS.map((feature) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.title}
                    className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-[12px] p-6 shadow-card hover:shadow-card-hover hover:border-[#2563EB]/40 transition-all duration-200 flex flex-col"
                  >
                    <div className="w-11 h-11 rounded-[8px] bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center mb-4">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-[18px] font-semibold text-[#0F172A] mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-[14px] text-[#64748B] leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="py-16 sm:py-20 bg-[#F8FAFC]">
          <div className="section-container">
            <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
              <span className="text-[13px] font-semibold uppercase tracking-wider text-[#2563EB]">
                How It Works
              </span>
              <h2 className="text-[24px] sm:text-[30px] font-bold text-[#0F172A] tracking-tight">
                From Sign Up to Your Next Offer in Three Steps
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {HOW_IT_WORKS_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-[12px] p-6 shadow-card relative"
                >
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-[8px] bg-[#2563EB] text-[#FFFFFF] text-[14px] font-bold mb-4">
                    {item.step}
                  </span>
                  <h3 className="text-[18px] font-semibold text-[#0F172A] mb-2">
                    {item.title}
                  </h3>
                  <p className="text-[14px] text-[#64748B] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Why Choose Us */}
        <section id="why-choose-us" className="py-16 sm:py-20 bg-[#FFFFFF] border-t border-[#E2E8F0]">
          <div className="section-container">
            <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
              <span className="text-[13px] font-semibold uppercase tracking-wider text-[#2563EB]">
                Why Choose Us
              </span>
              <h2 className="text-[24px] sm:text-[30px] font-bold text-[#0F172A] tracking-tight">
                Designed Around Trust, Speed, and Reliability
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-4xl mx-auto">
              {WHY_CHOOSE_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex items-start gap-4 p-5 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0]"
                  >
                    <div className="w-10 h-10 rounded-[8px] bg-[#FFFFFF] border border-[#E2E8F0] text-[#2563EB] flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-[16px] font-semibold text-[#0F172A] mb-1">
                        {item.title}
                      </h3>
                      <p className="text-[14px] text-[#64748B] leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom Call to Action */}
            <div className="mt-14 bg-[#0F172A] rounded-[16px] p-8 sm:p-10 text-center text-[#FFFFFF] shadow-card">
              <h3 className="text-[22px] sm:text-[26px] font-bold mb-3">
                Ready to Take the Next Step in Your Career?
              </h3>
              <p className="text-[15px] text-[#94A3B8] max-w-xl mx-auto mb-6">
                Create your verified job seeker account today and unlock your personalized
                career journey.
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-3">
                <Link to="/signup">
                  <Button variant="primary" size="lg" className="w-full sm:w-auto">
                    <span>Get Started Free</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link to="/login">
                  <Button
                    variant="secondary"
                    size="lg"
                    className="w-full sm:w-auto"
                  >
                    Login to Account
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Landing;

import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Compass,
  Lock,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  UserCheck,
  UserPlus,
  Zap,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Button from '../components/Button';
import { DreamCareerHeroIllustration } from '../components/illustrations/CareerIllustrations';
import {
  FloatingElement,
  ScrollReveal,
  StaggerContainer,
  StaggerItem,
} from '../components/motion/MotionPrimitives';

const FEATURE_CARDS = [
  {
    icon: UserPlus,
    accent: 'from-[#7C3AED] to-[#A855F7]',
    title: 'Easy Registration',
    description:
      'Create your job seeker account in under a minute with guided validation and instant email OTP verification.',
  },
  {
    icon: UserCheck,
    accent: 'from-[#FB7185] to-[#F97316]',
    title: 'Personalized Profile',
    description:
      'Highlight your skills, experience, and career preferences in a clean profile built for modern hiring teams.',
  },
  {
    icon: Search,
    accent: 'from-[#6D28D9] to-[#EC4899]',
    title: 'Smart Job Discovery',
    description:
      'Filter relevant roles by domain, location, and skill match without noisy clutter or repetitive forms.',
  },
  {
    icon: TrendingUp,
    accent: 'from-[#10B981] to-[#7C3AED]',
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
    title: 'Showcase Your Strengths',
    description:
      'Build your career profile, upload your resume, and set preferences to unlock tailored match scores.',
  },
  {
    step: '03',
    title: 'Discover, Apply & Grow',
    description:
      'Explore meaningful roles, submit applications with confidence, and celebrate every milestone.',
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
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const heroRef = useRef(null);

  const [heroKeyword, setHeroKeyword] = useState('');
  const [heroLocation, setHeroLocation] = useState('');

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const illustrationY = useTransform(scrollYProgress, [0, 1], [0, 36]);

  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.replace('#', '');
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [location.hash]);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (heroKeyword.trim()) params.set('q', heroKeyword.trim());
    if (heroLocation.trim()) params.set('location', heroLocation.trim());
    const qs = params.toString();
    navigate(qs ? `/jobs?${qs}` : '/jobs');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FDFBF7] overflow-x-hidden">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section
          ref={heroRef}
          id="home"
          className="relative overflow-hidden border-b border-[#E7E0F5] bg-gradient-to-br from-[#FDFBF7] via-[#F5F3FF] to-[#FFF1F2]/75 animate-gradient-slow"
        >
          {/* Ambient Decorative Blobs & Floating Stars */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-28 -left-28 w-[420px] h-[420px] rounded-full bg-[#A78BFA]/25 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 right-0 w-[440px] h-[440px] rounded-full bg-[#FDBA74]/30 blur-3xl"
          />

          <FloatingElement
            distance={14}
            duration={6}
            rotate={12}
            className="hidden lg:flex pointer-events-none absolute top-16 left-[46%] text-[#FDBA74]"
          >
            <Star className="w-5 h-5 fill-current opacity-80" />
          </FloatingElement>
          <FloatingElement
            distance={10}
            duration={5}
            delay={0.7}
            className="hidden lg:flex pointer-events-none absolute bottom-16 left-12 w-10 h-10 rounded-[12px] bg-[#FFFFFF]/80 border border-[#E7E0F5] shadow-card items-center justify-center text-[#7C3AED]"
          >
            <Briefcase className="w-5 h-5" />
          </FloatingElement>

          <div className="relative section-container py-14 sm:py-20 lg:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              {/* Left Column: Motivational Headline + Animated Search + CTAs */}
              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-7 space-y-6"
              >
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFFFFF]/85 backdrop-blur-md border border-[#DDD6FE] text-[#6D28D9] text-[13px] font-bold shadow-sm">
                  <Sparkles className="w-4 h-4 text-[#FB7185]" />
                  <span>Your Journey Matters. Your Next Opportunity Is Waiting.</span>
                </div>

                <h1 className="font-display text-[36px] sm:text-[48px] lg:text-[54px] font-extrabold text-[#1A103D] tracking-tight leading-[1.1]">
                  Your Dream Career Starts{' '}
                  <span className="gradient-text">With One Step.</span>
                </h1>

                <p className="text-[16px] sm:text-[18px] text-[#5E547A] max-w-2xl leading-relaxed">
                  Every application is momentum toward a role where your talent thrives.
                  Discover curated opportunities, measure your skill match, and follow your
                  path forward with clarity and confidence.
                </p>

                {/* Prominent Animated Job Search Bar */}
                <motion.form
                  onSubmit={handleHeroSearch}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.12 }}
                  className="p-2 rounded-[20px] bg-[#FFFFFF]/92 backdrop-blur-xl border border-[#E7E0F5] shadow-card-hover flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
                >
                  <div className="flex-1 relative flex items-center">
                    <Search className="w-4 h-4 text-[#7C3AED] absolute left-3.5 pointer-events-none" />
                    <input
                      type="text"
                      value={heroKeyword}
                      onChange={(e) => setHeroKeyword(e.target.value)}
                      placeholder="Job title, skill, or company..."
                      aria-label="Search jobs by title, skill, or company"
                      className="w-full h-11 pl-10 pr-3 rounded-[14px] bg-transparent text-[14.5px] text-[#1A103D] placeholder-[#5E547A]/60 focus:outline-none focus:bg-[#FBF9FF]"
                    />
                  </div>
                  <div className="hidden sm:block w-[1px] h-7 bg-[#E7E0F5]" />
                  <div className="sm:w-44 relative flex items-center">
                    <MapPin className="w-4 h-4 text-[#FB7185] absolute left-3.5 pointer-events-none" />
                    <input
                      type="text"
                      value={heroLocation}
                      onChange={(e) => setHeroLocation(e.target.value)}
                      placeholder="City or Remote"
                      aria-label="Filter jobs by location"
                      className="w-full h-11 pl-9 pr-3 rounded-[14px] bg-transparent text-[14.5px] text-[#1A103D] placeholder-[#5E547A]/60 focus:outline-none focus:bg-[#FBF9FF]"
                    />
                  </div>
                  <Button type="submit" variant="primary" size="md" className="sm:shrink-0">
                    <span>Search Jobs</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </motion.form>

                {/* Primary CTA Buttons */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-1">
                  <Link to="/jobs">
                    <Button variant="coral" size="lg" className="w-full sm:w-auto">
                      <Compass className="w-4 h-4" />
                      <span>Explore Jobs</span>
                    </Button>
                  </Link>
                  <Link to="/signup">
                    <Button variant="primary" size="lg" className="w-full sm:w-auto">
                      <span>Get Started</span>
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                  <Link to="/login">
                    <Button variant="outline" size="lg" className="w-full sm:w-auto">
                      <span>Login</span>
                    </Button>
                  </Link>
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-[14px] font-medium text-[#5E547A]">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                    OTP-Verified Accounts
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                    Transparent Skill Match
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                    Free for Job Seekers
                  </span>
                </div>
              </motion.div>

              {/* Right Column: 3D Career Journey Illustration with Parallax */}
              <motion.div
                style={shouldReduceMotion ? undefined : { y: illustrationY }}
                initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-5"
              >
                <DreamCareerHeroIllustration />
              </motion.div>
            </div>
          </div>
        </section>

        {/* About the Platform */}
        <section id="about" className="py-16 sm:py-20 bg-[#FDFBF7]">
          <div className="section-container">
            <ScrollReveal className="max-w-3xl mx-auto text-center space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#EDE9FE] text-[#6D28D9] text-[12px] font-bold uppercase tracking-wider">
                About the Platform
              </span>
              <h2 className="font-display text-[26px] sm:text-[34px] font-extrabold text-[#1A103D] tracking-tight">
                Built to Make Every Step Toward Your Dream Role Feel Clear
              </h2>
              <p className="text-[15.5px] sm:text-[17px] text-[#5E547A] leading-relaxed">
                Searching for the right opportunity shouldn&apos;t feel overwhelming. Whether
                you are launching your first chapter or aiming for your next big leap, our
                platform gives you an uplifting, secure space to showcase your skills and
                track every milestone along the way.
              </p>
            </ScrollReveal>
          </div>
        </section>

        {/* Platform Features */}
        <section
          id="features"
          className="py-16 sm:py-20 bg-gradient-to-b from-[#FFFFFF] to-[#F6F2FC] border-y border-[#E7E0F5]"
        >
          <div className="section-container">
            <ScrollReveal className="text-center max-w-2xl mx-auto mb-12 space-y-3">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FFEDD5] text-[#C2410C] text-[12px] font-bold uppercase tracking-wider">
                Platform Features
              </span>
              <h2 className="font-display text-[26px] sm:text-[34px] font-extrabold text-[#1A103D] tracking-tight">
                Everything You Need to Move Forward
              </h2>
              <p className="text-[15.5px] text-[#5E547A]">
                Thoughtfully crafted tools that keep your job search hopeful, organized, and effective.
              </p>
            </ScrollReveal>

            <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {FEATURE_CARDS.map((feature) => {
                const Icon = feature.icon;
                return (
                  <StaggerItem key={feature.title}>
                    <div className="h-full bg-[#FFFFFF] border border-[#E7E0F5] rounded-[20px] p-6 shadow-card hover:shadow-card-hover hover:border-[#A78BFA]/70 hover:-translate-y-1.5 transition-all duration-300 flex flex-col">
                      <div
                        className={`w-12 h-12 rounded-[14px] bg-gradient-to-br ${feature.accent} text-[#FFFFFF] flex items-center justify-center mb-5 shadow-sm`}
                      >
                        <Icon className="w-6 h-6" />
                      </div>
                      <h3 className="text-[18px] font-bold text-[#1A103D] mb-2">
                        {feature.title}
                      </h3>
                      <p className="text-[14px] text-[#5E547A] leading-relaxed">
                        {feature.description}
                      </p>
                    </div>
                  </StaggerItem>
                );
              })}
            </StaggerContainer>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="py-16 sm:py-20 bg-[#FDFBF7]">
          <div className="section-container">
            <ScrollReveal className="text-center max-w-2xl mx-auto mb-12 space-y-3">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#EDE9FE] text-[#6D28D9] text-[12px] font-bold uppercase tracking-wider">
                How It Works
              </span>
              <h2 className="font-display text-[26px] sm:text-[34px] font-extrabold text-[#1A103D] tracking-tight">
                From First Step to Your Next Offer in Three Stages
              </h2>
            </ScrollReveal>

            <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {HOW_IT_WORKS_STEPS.map((item) => (
                <StaggerItem key={item.step}>
                  <div className="h-full bg-[#FFFFFF] border border-[#E7E0F5] rounded-[20px] p-7 shadow-card hover:shadow-card-hover hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
                    <span
                      aria-hidden="true"
                      className="absolute -right-4 -top-4 font-display text-[88px] font-extrabold text-[#EDE9FE]/50 select-none pointer-events-none"
                    >
                      {item.step}
                    </span>
                    <span className="relative inline-flex items-center justify-center w-11 h-11 rounded-[14px] bg-gradient-to-br from-[#7C3AED] to-[#FB7185] text-[#FFFFFF] text-[14px] font-bold mb-5 shadow-sm">
                      {item.step}
                    </span>
                    <h3 className="relative text-[18px] font-bold text-[#1A103D] mb-2">
                      {item.title}
                    </h3>
                    <p className="relative text-[14px] text-[#5E547A] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        </section>

        {/* Why Choose Us & Midnight Purple CTA */}
        <section
          id="why-choose-us"
          className="py-16 sm:py-20 bg-[#FFFFFF] border-t border-[#E7E0F5]"
        >
          <div className="section-container">
            <ScrollReveal className="text-center max-w-2xl mx-auto mb-12 space-y-3">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FFF1F2] text-[#E11D48] text-[12px] font-bold uppercase tracking-wider">
                Why Choose Us
              </span>
              <h2 className="font-display text-[26px] sm:text-[34px] font-extrabold text-[#1A103D] tracking-tight">
                Designed Around Trust, Momentum, and Clarity
              </h2>
            </ScrollReveal>

            <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-4xl mx-auto">
              {WHY_CHOOSE_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <StaggerItem key={item.title}>
                    <div className="h-full flex items-start gap-4 p-6 rounded-[20px] bg-[#FBF9FF] border border-[#E7E0F5] hover:border-[#A78BFA] hover:shadow-card transition-all duration-200">
                      <div className="w-11 h-11 rounded-[14px] bg-[#FFFFFF] border border-[#E7E0F5] text-[#7C3AED] flex items-center justify-center shrink-0 shadow-sm">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-[16.5px] font-bold text-[#1A103D] mb-1">
                          {item.title}
                        </h3>
                        <p className="text-[14px] text-[#5E547A] leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  </StaggerItem>
                );
              })}
            </StaggerContainer>

            {/* Bottom Midnight Purple Call to Action */}
            <ScrollReveal className="mt-16">
              <div className="relative overflow-hidden bg-gradient-to-br from-[#140B2E] via-[#261659] to-[#4C1D95] rounded-[28px] p-8 sm:p-12 text-center text-[#FFFFFF] shadow-glow border border-[#A78BFA]/25">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-20 -right-20 w-72 h-72 rounded-full bg-[#FB7185]/25 blur-3xl"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-20 -left-20 w-72 h-72 rounded-full bg-[#7C3AED]/30 blur-3xl"
                />

                <div className="relative max-w-2xl mx-auto space-y-5">
                  <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/10 border border-[#FDBA74]/30 text-[#FDBA74] text-[12.5px] font-semibold">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Your Next Opportunity Is Waiting</span>
                  </div>
                  <h3 className="font-display text-[26px] sm:text-[34px] font-extrabold leading-tight">
                    Ready to Take the Next Step in Your Career?
                  </h3>
                  <p className="text-[15.5px] text-[#DDD6FE]/90 max-w-xl mx-auto">
                    Create your verified job seeker account today and unlock a calmer,
                    more empowering way to discover your dream role.
                  </p>
                  <div className="flex flex-col sm:flex-row justify-center gap-3.5 pt-2">
                    <Link to="/signup">
                      <Button variant="coral" size="lg" className="w-full sm:w-auto">
                        <span>Get Started Free</span>
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </Link>
                    <Link to="/jobs">
                      <Button
                        variant="secondary"
                        size="lg"
                        className="w-full sm:w-auto !bg-white/10 !text-white !border-white/25 hover:!bg-white/20"
                      >
                        Explore Open Roles
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Landing;

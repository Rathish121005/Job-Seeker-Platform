import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Alert from '../components/Alert';
import ProfileForm from '../components/ProfileForm';
import { PageTransition } from '../components/motion/MotionPrimitives';
import { createProfile } from '../services/profileService';
import { extractApiError } from '../services/api';
import { DASHBOARD_ROUTE, useAuth } from '../context/AuthContext';

const Onboarding = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert] = useState(null);

  const handleSubmit = async (payload, assets) => {
    setSubmitting(true);
    setAlert(null);
    try {
      const result = await createProfile(payload, assets);
      const extraction = result.data?.extraction;
      setAlert({
        type: extraction?.successful === false ? 'info' : 'success',
        message: extraction?.successful === false
          ? 'Profile saved. Resume text extraction was unsuccessful; you can review or upload a resume later.'
          : 'Profile completed successfully.',
      });
      setTimeout(() => navigate(DASHBOARD_ROUTE, { replace: true }), 700);
    } catch (error) {
      setAlert({ type: 'error', message: extractApiError(error).message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FDFBF7] relative overflow-x-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-20 -left-24 w-80 h-80 rounded-full bg-[#EDE9FE]/70 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-20 -right-24 w-80 h-80 rounded-full bg-[#FFEDD5]/70 blur-3xl"
      />
      <Navbar />
      <main className="relative z-10 flex-1 px-4 py-10">
        <PageTransition className="mx-auto max-w-3xl space-y-6">
          <div className="rounded-[24px] bg-gradient-to-br from-[#1A103D] via-[#2D1B69] to-[#4C1D95] text-white p-6 sm:p-8 shadow-glow">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-[#FDBA74]/30 text-[#FDBA74] text-[12px] font-bold mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Welcome to Your Career Workspace</span>
            </div>
            <h1 className="font-display text-[26px] sm:text-[32px] font-extrabold tracking-tight">
              Complete your profile
            </h1>
            <p className="mt-2 text-[14.5px] text-[#DDD6FE]">
              {user?.name ? `Welcome, ${user.name}. ` : ''}Share your education, skills, and story so the right opportunities can find you.
            </p>
          </div>
          {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}
          <div className="rounded-[24px] border border-[#E7E0F5] bg-white p-5 sm:p-8 shadow-card">
            <ProfileForm user={user} onSubmit={handleSubmit} submitting={submitting} submitLabel="Complete Profile" />
          </div>
        </PageTransition>
      </main>
      <Footer />
    </div>
  );
};

export default Onboarding;
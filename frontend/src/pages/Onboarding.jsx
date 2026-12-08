import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Alert from '../components/Alert';
import Loader from '../components/Loader';
import ProfileForm from '../components/ProfileForm';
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
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />
      <main className="flex-1 px-4 py-10">
        <div className="mx-auto max-w-3xl space-y-6">
          <div>
            <h1 className="text-[28px] font-bold text-[#0F172A]">Complete your profile</h1>
            <p className="mt-2 text-[14px] text-[#64748B]">
              {user?.name ? `Welcome, ${user.name}. ` : ''}Add your details so recruiters can understand your background.
            </p>
          </div>
          {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}
          <div className="rounded-[12px] border border-[#E2E8F0] bg-white p-5 sm:p-7">
            <ProfileForm user={user} onSubmit={handleSubmit} submitting={submitting} submitLabel="Complete Profile" />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Onboarding;
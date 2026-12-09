import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Alert from '../components/Alert';
import Loader from '../components/Loader';
import ProfileForm from '../components/ProfileForm';
import { PageTransition } from '../components/motion/MotionPrimitives';
import { getProfile, getProfilePicture, updateProfile } from '../services/profileService';
import { extractApiError } from '../services/api';
import { useAuth } from '../context/AuthContext';

const EditProfile = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [pictureUrl, setPictureUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const result = await getProfile();
        setProfile(result.data.profile);
      } catch (error) {
        setAlert({ type: 'error', message: extractApiError(error).message });
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    let active = true;
    let objectUrl;
    if (!profile?.profilePicture) {
      setPictureUrl('');
      return undefined;
    }
    getProfilePicture()
      .then((blob) => {
        objectUrl = URL.createObjectURL(blob);
        if (active) setPictureUrl(objectUrl);
        else URL.revokeObjectURL(objectUrl);
      })
      .catch((error) => {
        if (extractApiError(error).status !== 404) {
          setAlert({ type: 'error', message: extractApiError(error).message });
        }
      });
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [profile?.profilePicture?.uploadedAt]);

  const handleSubmit = async (payload, assets) => {
    setSubmitting(true);
    setAlert(null);
    try {
      const result = await updateProfile(payload, assets);
      setAlert({
        type: result.data?.extraction?.successful === false ? 'info' : 'success',
        message: result.data?.extraction?.successful === false
          ? 'Profile updated. Resume was saved, but text extraction was unsuccessful.'
          : 'Profile updated successfully.',
      });
      setTimeout(() => navigate('/profile'), 500);
    } catch (error) {
      setAlert({ type: 'error', message: extractApiError(error).message });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader fullScreen message="Loading profile..." />;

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
          <div className="space-y-1.5">
            <Link
              to="/profile"
              className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#5E547A] hover:text-[#7C3AED]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Profile</span>
            </Link>
            <h1 className="font-display text-[28px] font-extrabold text-[#1A103D]">Edit profile</h1>
          </div>
          {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}
          {profile ? (
            <div className="rounded-[24px] border border-[#E7E0F5] bg-white p-5 sm:p-8 shadow-card">
              <ProfileForm
                initialValues={profile}
                user={user}
                currentPictureUrl={pictureUrl}
                onSubmit={handleSubmit}
                submitting={submitting}
                submitLabel="Update Profile"
              />
            </div>
          ) : (
            <Alert type="info" message="No profile exists yet." />
          )}
        </PageTransition>
      </main>
      <Footer />
    </div>
  );
};

export default EditProfile;
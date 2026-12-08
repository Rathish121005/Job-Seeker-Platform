import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Alert from '../components/Alert';
import Loader from '../components/Loader';
import ProfileForm from '../components/ProfileForm';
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
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />
      <main className="flex-1 px-4 py-10">
        <div className="mx-auto max-w-3xl space-y-6">
          <h1 className="text-[28px] font-bold text-[#0F172A]">Edit profile</h1>
          {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}
          {profile ? (
            <div className="rounded-[12px] border border-[#E2E8F0] bg-white p-5 sm:p-7">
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
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default EditProfile;
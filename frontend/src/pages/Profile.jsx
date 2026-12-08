import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Loader from '../components/Loader';
import Alert from '../components/Alert';
import Button from '../components/Button';
import ResumeUpload from '../components/ResumeUpload';
import ResumePreview from '../components/ResumePreview';
import {
  getProfile,
  getResume,
  getProfilePicture,
  downloadResume,
  deleteResume,
} from '../services/profileService';
import { extractApiError } from '../services/api';
import { useAuth } from '../context/AuthContext';

const InfoItem = ({ label, value }) => (
  value ? (
    <div>
      <p className="text-[12px] uppercase tracking-wide text-[#64748B]">{label}</p>
      <p className="mt-1 text-[14px] text-[#0F172A] whitespace-pre-wrap">{value}</p>
    </div>
  ) : null
);

const Profile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [pictureUrl, setPictureUrl] = useState('');
  const [resumeData, setResumeData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [alert, setAlert] = useState(null);

  const refreshResume = async () => {
    try {
      const result = await getResume();
      setResumeData(result.data);
    } catch (error) {
      if (extractApiError(error).status !== 404) throw error;
      setResumeData(null);
    }
  };

  useEffect(() => {
    (async () => {
      try {
        const result = await getProfile();
        setProfile(result.data.profile);
        await refreshResume();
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

  const handleDownload = async () => {
    try {
      const blob = await downloadResume();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = resumeData.resume.originalName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      setAlert({ type: 'error', message: extractApiError(error).message });
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteResume();
      setResumeData(null);
      setAlert({ type: 'success', message: 'Resume deleted successfully.' });
    } catch (error) {
      setAlert({ type: 'error', message: extractApiError(error).message });
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <Loader fullScreen message="Loading profile..." />;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />
      <main className="flex-1 px-4 py-10">
        <div className="mx-auto max-w-4xl space-y-6">
          <div className="flex items-center justify-between gap-4">
            <h1 className="text-[28px] font-bold text-[#0F172A]">My profile</h1>
            {profile && <Link to="/profile/edit"><Button type="button" variant="secondary">Edit profile</Button></Link>}
          </div>
          {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}
          {!profile ? (
            <div className="rounded-[12px] border border-[#E2E8F0] bg-white p-6 text-center space-y-4">
              <p className="text-[#64748B]">You have not completed your profile yet.</p>
              <Link to="/onboarding"><Button type="button">Complete profile</Button></Link>
            </div>
          ) : (
            <>
              <section className="rounded-[12px] border border-[#E2E8F0] bg-white p-5 sm:p-6">
                <h2 className="text-[16px] font-semibold text-[#0F172A] mb-4">Personal information</h2>
                {pictureUrl && <img src={pictureUrl} alt="Profile" className="mb-4 h-20 w-20 rounded-full object-cover" />}
                <div className="grid gap-4 sm:grid-cols-2">
                  <InfoItem label="Full name" value={user?.name} />
                  <InfoItem label="Email" value={user?.email} />
                  <InfoItem label="Phone" value={profile.phone} />
                  <InfoItem label="Location" value={profile.location} />
                </div>
              </section>
              <section className="rounded-[12px] border border-[#E2E8F0] bg-white p-5 sm:p-6">
                <h2 className="text-[16px] font-semibold text-[#0F172A] mb-4">Education</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <InfoItem label="Degree" value={profile.degree} />
                  <InfoItem label="Department" value={profile.department} />
                  <InfoItem label="College" value={profile.college} />
                  <InfoItem label="Graduation year" value={profile.graduationYear?.toString()} />
                  <InfoItem label={profile.academicScoreType || 'Academic score'} value={profile.academicScore?.toString()} />
                </div>
              </section>
              <section className="rounded-[12px] border border-[#E2E8F0] bg-white p-5 sm:p-6 space-y-4">
                <h2 className="text-[16px] font-semibold text-[#0F172A]">Technical skills</h2>
                <InfoItem label="Manual skills" value={profile.manualSkills?.join(', ')} />
                <InfoItem label="Extracted skills" value={resumeData?.extractedSkills?.join(', ')} />
              </section>
              {profile.workExperience?.length > 0 && (
                <section className="rounded-[12px] border border-[#E2E8F0] bg-white p-5 sm:p-6">
                  <h2 className="text-[16px] font-semibold text-[#0F172A] mb-4">Work experience</h2>
                  <div className="space-y-4">
                    {profile.workExperience.map((item, index) => (
                      <div key={index} className="border-l-2 border-[#2563EB] pl-3">
                        <p className="font-medium text-[#0F172A]">{item.role} · {item.companyName}</p>
                        <p className="text-[13px] text-[#64748B]">{item.employmentType} · {new Date(item.startDate).toLocaleDateString()} – {item.endDate ? new Date(item.endDate).toLocaleDateString() : 'Present'}</p>
                        {item.description && <p className="mt-1 whitespace-pre-wrap text-[14px] text-[#64748B]">{item.description}</p>}
                      </div>
                    ))}
                  </div>
                </section>
              )}
              {profile.projects?.length > 0 && (
                <section className="rounded-[12px] border border-[#E2E8F0] bg-white p-5 sm:p-6">
                  <h2 className="text-[16px] font-semibold text-[#0F172A] mb-4">Projects</h2>
                  <div className="space-y-4">
                    {profile.projects.map((project, index) => (
                      <div key={index} className="border-l-2 border-[#2563EB] pl-3">
                        <p className="font-medium text-[#0F172A]">{project.title || 'Untitled project'}</p>
                        {project.description && <p className="text-[14px] text-[#64748B] mt-1">{project.description}</p>}
                        {project.technologiesUsed?.length > 0 && <p className="text-[13px] text-[#64748B] mt-1">Technologies: {project.technologiesUsed.join(', ')}</p>}
                        {project.githubUrl && <a className="mr-3 text-[13px] text-[#2563EB] hover:underline" href={project.githubUrl} target="_blank" rel="noreferrer">GitHub</a>}
                        {project.liveUrl && <a className="text-[13px] text-[#2563EB] hover:underline" href={project.liveUrl} target="_blank" rel="noreferrer">Live project</a>}
                      </div>
                    ))}
                  </div>
                </section>
              )}
              {profile.certifications?.length > 0 && (
                <section className="rounded-[12px] border border-[#E2E8F0] bg-white p-5 sm:p-6">
                  <h2 className="text-[16px] font-semibold text-[#0F172A] mb-3">Certifications</h2>
                  <div className="space-y-3 text-[14px] text-[#0F172A]">
                    {profile.certifications.map((item, index) => (
                      <div key={index}>
                        <p className="font-medium">{item.name}</p>
                        <p className="text-[#64748B]">{item.issuingOrganization}{item.issueDate ? ` · ${new Date(item.issueDate).toLocaleDateString()}` : ''}</p>
                        {item.credentialUrl && <a className="text-[13px] text-[#2563EB] hover:underline" href={item.credentialUrl} target="_blank" rel="noreferrer">View credential</a>}
                      </div>
                    ))}
                  </div>
                </section>
              )}
              <section className="rounded-[12px] border border-[#E2E8F0] bg-white p-5 sm:p-6 space-y-4">
                <h2 className="text-[16px] font-semibold text-[#0F172A]">Resume</h2>
                {resumeData?.resume ? <ResumePreview resume={resumeData.resume} onDownload={handleDownload} onDelete={handleDelete} deleting={deleting} /> : <p className="text-[14px] text-[#64748B]">No resume uploaded.</p>}
                <ResumeUpload hasResume={Boolean(resumeData?.resume)} onUploaded={refreshResume} />
              </section>
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Profile;
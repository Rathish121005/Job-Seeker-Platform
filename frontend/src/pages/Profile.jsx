import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Award,
  Bookmark,
  Briefcase,
  Edit3,
  FolderGit2,
  GraduationCap,
  MapPin,
  Search,
  Sparkles,
  User,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Loader from '../components/Loader';
import Alert from '../components/Alert';
import Badge from '../components/Badge';
import Button from '../components/Button';
import ResumeUpload from '../components/ResumeUpload';
import ResumePreview from '../components/ResumePreview';
import JobCard from '../components/jobs/JobCard';
import ApplyJobModal from '../components/jobs/ApplyJobModal';
import {
  JobCardSkeleton,
  PageTransition,
} from '../components/motion/MotionPrimitives';
import {
  getProfile,
  getResume,
  getProfilePicture,
  downloadResume,
  deleteResume,
} from '../services/profileService';
import savedJobService from '../services/savedJobService';
import { extractApiError } from '../services/api';
import { DASHBOARD_ROUTE, useAuth } from '../context/AuthContext';

const InfoItem = ({ label, value }) => (
  value ? (
    <div className="p-3.5 rounded-[12px] bg-[#FBF9FF] border border-[#E7E0F5]/80">
      <p className="text-[11.5px] font-bold uppercase tracking-wider text-[#7C3AED]">{label}</p>
      <p className="mt-1 text-[14.5px] font-medium text-[#1A103D] whitespace-pre-wrap">{value}</p>
    </div>
  ) : null
);

const Profile = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [profile, setProfile] = useState(null);
  const [pictureUrl, setPictureUrl] = useState('');
  const [resumeData, setResumeData] = useState(null);
  const [savedJobs, setSavedJobs] = useState([]);
  const [loadingSavedJobs, setLoadingSavedJobs] = useState(true);
  const [unsavingId, setUnsavingId] = useState(null);
  const [applyModalJob, setApplyModalJob] = useState(null);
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
        if (extractApiError(error).status !== 404) {
          setAlert({ type: 'error', message: extractApiError(error).message });
        }
      } finally {
        setLoading(false);
      }
    })();

    (async () => {
      setLoadingSavedJobs(true);
      try {
        const res = await savedJobService.getSavedJobs();
        if (res?.success) {
          setSavedJobs(res.jobs || []);
        }
      } catch (error) {
        setAlert({ type: 'error', message: extractApiError(error).message });
      } finally {
        setLoadingSavedJobs(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (!loading && location.hash === '#saved-jobs') {
      const target = document.getElementById('saved-jobs');
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    }
  }, [loading, location.hash]);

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

  const handleRemoveSavedJob = async (job) => {
    const jobId = job.id || job._id;
    setUnsavingId(jobId);
    setAlert(null);
    try {
      await savedJobService.unsaveJob(jobId);
      setSavedJobs((prev) => prev.filter((item) => (item.id || item._id) !== jobId));
      setAlert({
        type: 'info',
        message: `Removed "${job.title}" from your saved jobs.`,
      });
    } catch (error) {
      setAlert({ type: 'error', message: extractApiError(error).message });
    } finally {
      setUnsavingId(null);
    }
  };

  const handleSavedJobApplySuccess = (jobId, application) => {
    setSavedJobs((prev) =>
      prev.map((j) =>
        (j.id || j._id) === jobId
          ? {
              ...j,
              hasApplied: true,
              applicationInfo: {
                applicationId: application?._id,
                status: application?.status || 'Applied',
                appliedAt: application?.appliedAt,
                resume: application?.resume || null,
              },
            }
          : j
      )
    );
    setAlert({
      type: 'success',
      message: 'Application submitted! Track its progress in My Applications.',
    });
  };

  if (loading) return <Loader fullScreen message="Loading profile..." />;

  const userInitial = user?.name?.trim()?.[0]?.toUpperCase() || 'U';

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
        <PageTransition className="mx-auto max-w-4xl space-y-6">
          {/* Profile Hero Banner */}
          <div className="rounded-[24px] bg-gradient-to-br from-[#1A103D] via-[#2D1B69] to-[#4C1D95] text-white p-6 sm:p-8 shadow-glow flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              {pictureUrl ? (
                <img
                  src={pictureUrl}
                  alt="Profile"
                  className="h-20 w-20 rounded-full object-cover ring-4 ring-[#A78BFA]/40 shrink-0"
                />
              ) : (
                <div className="h-20 w-20 rounded-full bg-gradient-to-br from-[#7C3AED] to-[#FB7185] text-white font-display text-[28px] font-bold flex items-center justify-center ring-4 ring-white/20 shrink-0">
                  {userInitial}
                </div>
              )}
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-wider text-[#FDBA74]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Career Profile</span>
                </div>
                <h1 className="font-display text-[26px] sm:text-[30px] font-extrabold leading-tight">
                  {user?.name || 'My profile'}
                </h1>
                {profile?.location && (
                  <p className="text-[14px] text-[#DDD6FE] inline-flex items-center gap-1.5 mt-1">
                    <MapPin className="w-4 h-4 text-[#FB7185]" />
                    <span>{profile.location}</span>
                  </p>
                )}
              </div>
            </div>
            {profile && (
              <Link to="/profile/edit">
                <Button type="button" variant="coral" size="md">
                  <Edit3 className="w-4 h-4" />
                  <span>Edit profile</span>
                </Button>
              </Link>
            )}
          </div>

          {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}

          {!profile ? (
            <div className="rounded-[20px] border border-[#E7E0F5] bg-white p-8 text-center space-y-4 shadow-card">
              <p className="text-[#5E547A]">You have not completed your profile yet.</p>
              <Link to="/onboarding"><Button type="button">Complete profile</Button></Link>
            </div>
          ) : (
            <>
              <section className="rounded-[20px] border border-[#E7E0F5] bg-white p-5 sm:p-6 shadow-card">
                <h2 className="text-[17px] font-bold text-[#1A103D] mb-4 flex items-center gap-2">
                  <User className="w-5 h-5 text-[#7C3AED]" />
                  <span>Personal information</span>
                </h2>
                <div className="grid gap-3.5 sm:grid-cols-2">
                  <InfoItem label="Full name" value={user?.name} />
                  <InfoItem label="Email" value={user?.email} />
                  <InfoItem label="Phone" value={profile.phone} />
                  <InfoItem label="Location" value={profile.location} />
                </div>
              </section>

              <section className="rounded-[20px] border border-[#E7E0F5] bg-white p-5 sm:p-6 shadow-card">
                <h2 className="text-[17px] font-bold text-[#1A103D] mb-4 flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-[#7C3AED]" />
                  <span>Education</span>
                </h2>
                <div className="grid gap-3.5 sm:grid-cols-2">
                  <InfoItem label="Degree" value={profile.degree} />
                  <InfoItem label="Department" value={profile.department} />
                  <InfoItem label="College" value={profile.college} />
                  <InfoItem label="Graduation year" value={profile.graduationYear?.toString()} />
                  <InfoItem label={profile.academicScoreType || 'Academic score'} value={profile.academicScore?.toString()} />
                </div>
              </section>

              <section className="rounded-[20px] border border-[#E7E0F5] bg-white p-5 sm:p-6 shadow-card space-y-4">
                <h2 className="text-[17px] font-bold text-[#1A103D] flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[#FB7185]" />
                  <span>Technical skills</span>
                </h2>
                {profile.manualSkills?.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-[12px] font-bold uppercase tracking-wider text-[#5E547A]">Manual skills</p>
                    <div className="flex flex-wrap gap-2">
                      {profile.manualSkills.map((skill, idx) => (
                        <span key={`${skill}-${idx}`} className="px-3 py-1 rounded-full bg-[#EDE9FE] border border-[#DDD6FE] text-[13px] font-semibold text-[#6D28D9]">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {resumeData?.extractedSkills?.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-[12px] font-bold uppercase tracking-wider text-[#5E547A]">Extracted from resume</p>
                    <div className="flex flex-wrap gap-2">
                      {resumeData.extractedSkills.map((skill, idx) => (
                        <span key={`${skill}-${idx}`} className="px-3 py-1 rounded-full bg-[#FFEDD5] border border-[#FED7AA] text-[13px] font-semibold text-[#C2410C]">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {!profile.manualSkills?.length && !resumeData?.extractedSkills?.length && (
                  <p className="text-[14px] text-[#5E547A]">No technical skills added yet.</p>
                )}
              </section>

              {profile.workExperience?.length > 0 && (
                <section className="rounded-[20px] border border-[#E7E0F5] bg-white p-5 sm:p-6 shadow-card">
                  <h2 className="text-[17px] font-bold text-[#1A103D] mb-4 flex items-center gap-2">
                    <Briefcase className="w-5 h-5 text-[#7C3AED]" />
                    <span>Work experience</span>
                  </h2>
                  <div className="space-y-4">
                    {profile.workExperience.map((item, index) => (
                      <div key={index} className="border-l-2 border-[#7C3AED] pl-4 py-0.5">
                        <p className="font-bold text-[#1A103D]">{item.role} · {item.companyName}</p>
                        <p className="text-[13px] font-medium text-[#5E547A]">{item.employmentType} · {new Date(item.startDate).toLocaleDateString()} – {item.endDate ? new Date(item.endDate).toLocaleDateString() : 'Present'}</p>
                        {item.description && <p className="mt-1.5 whitespace-pre-wrap text-[14px] text-[#5E547A]">{item.description}</p>}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {profile.projects?.length > 0 && (
                <section className="rounded-[20px] border border-[#E7E0F5] bg-white p-5 sm:p-6 shadow-card">
                  <h2 className="text-[17px] font-bold text-[#1A103D] mb-4 flex items-center gap-2">
                    <FolderGit2 className="w-5 h-5 text-[#FB7185]" />
                    <span>Projects</span>
                  </h2>
                  <div className="space-y-4">
                    {profile.projects.map((project, index) => (
                      <div key={index} className="border-l-2 border-[#FB7185] pl-4 py-0.5">
                        <p className="font-bold text-[#1A103D]">{project.title || 'Untitled project'}</p>
                        {project.description && <p className="text-[14px] text-[#5E547A] mt-1">{project.description}</p>}
                        {project.technologiesUsed?.length > 0 && <p className="text-[13px] font-medium text-[#5E547A] mt-1">Technologies: {project.technologiesUsed.join(', ')}</p>}
                        <div className="mt-1.5 flex gap-3">
                          {project.githubUrl && <a className="text-[13px] font-semibold text-[#7C3AED] hover:underline" href={project.githubUrl} target="_blank" rel="noreferrer">GitHub</a>}
                          {project.liveUrl && <a className="text-[13px] font-semibold text-[#7C3AED] hover:underline" href={project.liveUrl} target="_blank" rel="noreferrer">Live project</a>}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {profile.certifications?.length > 0 && (
                <section className="rounded-[20px] border border-[#E7E0F5] bg-white p-5 sm:p-6 shadow-card">
                  <h2 className="text-[17px] font-bold text-[#1A103D] mb-3 flex items-center gap-2">
                    <Award className="w-5 h-5 text-[#10B981]" />
                    <span>Certifications</span>
                  </h2>
                  <div className="space-y-3 text-[14px] text-[#1A103D]">
                    {profile.certifications.map((item, index) => (
                      <div key={index} className="p-3.5 rounded-[12px] bg-[#FBF9FF] border border-[#E7E0F5]">
                        <p className="font-bold">{item.name}</p>
                        <p className="text-[#5E547A]">{item.issuingOrganization}{item.issueDate ? ` · ${new Date(item.issueDate).toLocaleDateString()}` : ''}</p>
                        {item.credentialUrl && <a className="text-[13px] font-semibold text-[#7C3AED] hover:underline" href={item.credentialUrl} target="_blank" rel="noreferrer">View credential</a>}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              <section className="rounded-[20px] border border-[#E7E0F5] bg-white p-5 sm:p-6 shadow-card space-y-4">
                <h2 className="text-[17px] font-bold text-[#1A103D]">Resume</h2>
                {resumeData?.resume ? <ResumePreview resume={resumeData.resume} onDownload={handleDownload} onDelete={handleDelete} deleting={deleting} /> : <p className="text-[14px] text-[#5E547A]">No resume uploaded.</p>}
                <ResumeUpload hasResume={Boolean(resumeData?.resume)} onUploaded={refreshResume} />
              </section>
            </>
          )}

          {/* Saved Jobs Section */}
          <section
            id="saved-jobs"
            className="rounded-[20px] border border-[#E7E0F5] bg-white p-5 sm:p-6 shadow-card space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <h2 className="text-[17px] font-bold text-[#1A103D] flex items-center gap-2">
                  <Bookmark className="w-5 h-5 text-[#7C3AED]" />
                  <span>Saved Jobs</span>
                </h2>
                {!loadingSavedJobs && (
                  <Badge variant="peach">{savedJobs.length} saved</Badge>
                )}
              </div>
              <Link to={DASHBOARD_ROUTE}>
                <Button type="button" variant="outline" size="sm">
                  <Search className="w-4 h-4" />
                  <span>Browse More Jobs</span>
                </Button>
              </Link>
            </div>

            {loadingSavedJobs ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4" aria-label="Loading saved jobs">
                <JobCardSkeleton />
                <JobCardSkeleton />
              </div>
            ) : savedJobs.length === 0 ? (
              <div className="rounded-[16px] border border-dashed border-[#DDD6FE] bg-[#FBF9FF] p-6 text-center space-y-3">
                <div className="w-11 h-11 rounded-[14px] bg-[#EDE9FE] text-[#7C3AED] flex items-center justify-center mx-auto">
                  <Bookmark className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <p className="text-[15px] font-bold text-[#1A103D]">No Saved Jobs Yet</p>
                  <p className="text-[13.5px] text-[#5E547A] max-w-md mx-auto">
                    Bookmark interesting roles while browsing so you can compare requirements and apply from your profile.
                  </p>
                </div>
                <Link to={DASHBOARD_ROUTE} className="inline-block">
                  <Button type="button" variant="primary" size="sm">
                    Explore Jobs
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {savedJobs.map((job) => (
                  <JobCard
                    key={job.id || job._id}
                    job={job}
                    onToggleSave={handleRemoveSavedJob}
                    onApply={(target) => setApplyModalJob(target)}
                    savingId={unsavingId}
                  />
                ))}
              </div>
            )}
          </section>
        </PageTransition>
      </main>
      <ApplyJobModal
        job={applyModalJob}
        user={user}
        isOpen={Boolean(applyModalJob)}
        onClose={() => setApplyModalJob(null)}
        onSuccess={handleSavedJobApplySuccess}
      />
      <Footer />
    </div>
  );
};

export default Profile;
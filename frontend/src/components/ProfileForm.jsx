import { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import Input from './Input';
import Button from './Button';

const emptyProfile = {
  phone: '',
  location: '',
  degree: '',
  department: '',
  college: '',
  graduationYear: '',
  academicScore: '',
  academicScoreType: '',
  manualSkills: [],
  workExperience: [],
  projects: [],
  certifications: [],
};

const dateValue = (value) => value ? new Date(value).toISOString().slice(0, 10) : '';

const ProfileForm = ({
  initialValues,
  user,
  currentPictureUrl,
  onSubmit,
  submitting = false,
  submitLabel = 'Save Profile',
}) => {
  const [values, setValues] = useState(emptyProfile);
  const [errors, setErrors] = useState({});
  const [skillDraft, setSkillDraft] = useState('');
  const [pictureFile, setPictureFile] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);
  const [removeProfilePicture, setRemoveProfilePicture] = useState(false);
  const [picturePreview, setPicturePreview] = useState('');

  useEffect(() => {
    if (!initialValues) return;
    setValues({
      ...emptyProfile,
      ...initialValues,
      graduationYear: initialValues.graduationYear || '',
      academicScore: initialValues.academicScore ?? '',
      manualSkills: initialValues.manualSkills || [],
      workExperience: (initialValues.workExperience || []).map((item) => ({
        ...item,
        startDate: dateValue(item.startDate),
        endDate: dateValue(item.endDate),
      })),
      projects: initialValues.projects || [],
      certifications: (initialValues.certifications || []).map((item) => ({
        ...item,
        issueDate: dateValue(item.issueDate),
      })),
    });
  }, [initialValues]);

  useEffect(() => {
    if (!pictureFile) {
      setPicturePreview(removeProfilePicture ? '' : currentPictureUrl || '');
      return undefined;
    }
    const objectUrl = URL.createObjectURL(pictureFile);
    setPicturePreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [pictureFile, currentPictureUrl, removeProfilePicture]);

  const setField = (name, value) => setValues((current) => ({ ...current, [name]: value }));
  const setEntry = (field, index, name, value) => {
    const next = [...values[field]];
    next[index] = { ...next[index], [name]: value };
    setField(field, next);
  };

  const requiredComplete = useMemo(() => {
    const phoneValid = /^[+()?0-9\s-]{7,30}$/.test(values.phone);
    const year = Number(values.graduationYear);
    const yearValid = Number.isInteger(year) && year >= 1950 && year <= 2100;
    return [
      phoneValid,
      values.location.trim().length >= 2,
      Boolean(values.degree.trim()),
      Boolean(values.department.trim()),
      Boolean(values.college.trim()),
      yearValid,
    ].filter(Boolean).length;
  }, [values]);
  const progress = Math.round((requiredComplete / 6) * 100);

  const addSkill = () => {
    const skill = skillDraft.trim();
    if (!skill) return;
    if (!values.manualSkills.some((item) => item.toLowerCase() === skill.toLowerCase())) {
      setField('manualSkills', [...values.manualSkills, skill.slice(0, 80)]);
    }
    setSkillDraft('');
  };

  const validate = () => {
    const next = {};
    if (errors.profilePicture) next.profilePicture = errors.profilePicture;
    if (errors.resume) next.resume = errors.resume;
    if (!/^[+()?0-9\s-]{7,30}$/.test(values.phone)) next.phone = 'A valid phone number is required.';
    if (values.location.trim().length < 2) next.location = 'Location is required.';
    if (!values.degree.trim()) next.degree = 'Degree is required.';
    if (!values.department.trim()) next.department = 'Department or specialization is required.';
    if (!values.college.trim()) next.college = 'College or university is required.';
    const year = Number(values.graduationYear);
    if (!Number.isInteger(year) || year < 1950 || year > 2100) next.graduationYear = 'Enter a valid graduation year.';
    if (values.academicScore !== '') {
      const score = Number(values.academicScore);
      const maximum = values.academicScoreType === 'CGPA' ? 10 : values.academicScoreType === 'Percentage' ? 100 : 0;
      if (!Number.isFinite(score) || !maximum || score < 0 || score > maximum) {
        next.academicScore = 'Enter a valid score for the selected type.';
      }
    }
    values.workExperience.forEach((item, index) => {
      if (!item.companyName?.trim() || !item.role?.trim() || !item.employmentType?.trim() || !item.startDate) {
        next.workExperience = `Work experience ${index + 1} needs company, role, employment type, and start date.`;
      } else if (item.endDate && item.endDate < item.startDate) {
        next.workExperience = `Work experience ${index + 1} end date must be after its start date.`;
      }
    });
    values.projects.forEach((item, index) => {
      if (!item.title?.trim()) next.projects = `Project ${index + 1} needs a title.`;
    });
    values.certifications.forEach((item, index) => {
      if (!item.name?.trim() || !item.issuingOrganization?.trim()) {
        next.certifications = `Certification ${index + 1} needs a name and issuing organization.`;
      }
    });
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) return;
    onSubmit(
      {
        ...values,
        graduationYear: Number(values.graduationYear),
        academicScore: values.academicScore === '' ? undefined : Number(values.academicScore),
        manualSkills: values.manualSkills,
        removeProfilePicture,
      },
      { profilePicture: pictureFile, resume: resumeFile }
    );
  };

  const textClass = 'w-full min-h-[92px] rounded-[8px] border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-[14px] text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]';
  const fileLabelClass = 'block text-[14px] font-medium text-[#0F172A] mb-1.5';
  const addButton = (label, onClick) => (
    <Button type="button" variant="outline" onClick={onClick}>{label}</Button>
  );
  const removeButton = (onClick) => (
    <Button type="button" variant="ghost" size="sm" onClick={onClick}>
      <X className="w-4 h-4" />Remove
    </Button>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="space-y-2">
        <div className="flex justify-between text-[13px] text-[#64748B]">
          <span>Required profile details</span><span>{progress}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-[#E2E8F0]" role="progressbar" aria-valuenow={progress} aria-valuemin="0" aria-valuemax="100">
          <div className="h-full rounded-full bg-[#2563EB] transition-all" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <section className="space-y-4">
        <h2 className="text-[16px] font-semibold text-[#0F172A]">Personal information</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input id="accountName" label="Full name" value={user?.name || ''} disabled />
          <Input id="accountEmail" label="Email" type="email" value={user?.email || ''} disabled />
          <Input id="phone" name="phone" label="Phone number" required value={values.phone} error={errors.phone} onChange={(event) => setField('phone', event.target.value)} />
          <Input id="location" name="location" label="Location" required value={values.location} error={errors.location} onChange={(event) => setField('location', event.target.value)} />
        </div>
        <div>
          <label className={fileLabelClass} htmlFor="profilePicture">Profile picture (optional, JPG/PNG/WebP up to 2 MB)</label>
          <input id="profilePicture" type="file" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" onChange={(event) => {
            const file = event.target.files?.[0] || null;
            if (file && (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 2 * 1024 * 1024)) {
              setErrors((current) => ({ ...current, profilePicture: 'Choose a JPG, PNG, or WebP image up to 2 MB.' }));
              event.target.value = '';
              return;
            }
            setErrors((current) => ({ ...current, profilePicture: '' }));
            setPictureFile(file);
            setRemoveProfilePicture(false);
          }} className="block w-full text-[14px] text-[#64748B] file:mr-3 file:rounded-[8px] file:border file:border-[#E2E8F0] file:bg-white file:px-3 file:py-2 file:text-[#0F172A]" />
          {errors.profilePicture && <p className="mt-1 text-[13px] text-[#DC2626]">{errors.profilePicture}</p>}
          {picturePreview && <img src={picturePreview} alt="Profile preview" className="mt-3 h-20 w-20 rounded-full object-cover" />}
          {currentPictureUrl && !removeProfilePicture && !pictureFile && removeButton(() => setRemoveProfilePicture(true))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-[16px] font-semibold text-[#0F172A]">Education</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input id="degree" label="Degree" required value={values.degree} error={errors.degree} onChange={(event) => setField('degree', event.target.value)} />
          <Input id="department" label="Department / specialization" required value={values.department} error={errors.department} onChange={(event) => setField('department', event.target.value)} />
          <Input id="college" label="College / university" required value={values.college} error={errors.college} onChange={(event) => setField('college', event.target.value)} />
          <Input id="graduationYear" label="Graduation year" type="number" required value={values.graduationYear} error={errors.graduationYear} onChange={(event) => setField('graduationYear', event.target.value)} />
          <div className="flex gap-2">
            <div className="flex-1">
              <Input id="academicScore" label="CGPA / percentage (optional)" type="number" step="0.01" value={values.academicScore} error={errors.academicScore} onChange={(event) => setField('academicScore', event.target.value)} />
            </div>
            <select aria-label="Score type" value={values.academicScoreType} onChange={(event) => setField('academicScoreType', event.target.value)} className="mt-7 h-11 rounded-[8px] border border-[#E2E8F0] bg-white px-2 text-[14px]">
              <option value="">Type</option><option value="CGPA">CGPA</option><option value="Percentage">%</option>
            </select>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-[16px] font-semibold text-[#0F172A]">Technical skills</h2>
        <div className="flex gap-2">
          <Input id="skillDraft" label="Add a skill" value={skillDraft} onChange={(event) => setSkillDraft(event.target.value)} onKeyDown={(event) => {
            if (event.key === 'Enter') { event.preventDefault(); addSkill(); }
          }} />
          <div className="pt-7"><Button type="button" variant="outline" onClick={addSkill}>Add</Button></div>
        </div>
        <div className="flex flex-wrap gap-2">
          {values.manualSkills.map((skill, index) => (
            <span key={`${skill}-${index}`} className="inline-flex items-center gap-1 rounded-full bg-[#EFF6FF] px-3 py-1 text-[13px] text-[#1D4ED8]">
              {skill}<button type="button" aria-label={`Remove ${skill}`} onClick={() => setField('manualSkills', values.manualSkills.filter((_, itemIndex) => itemIndex !== index))}><X className="h-3.5 w-3.5" /></button>
            </span>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between"><h2 className="text-[16px] font-semibold text-[#0F172A]">Work experience (optional)</h2>{addButton('Add experience', () => setField('workExperience', [...values.workExperience, { companyName: '', role: '', employmentType: '', startDate: '', endDate: '', description: '' }]))}</div>
        {errors.workExperience && <p className="text-[13px] text-[#DC2626]">{errors.workExperience}</p>}
        {values.workExperience.map((item, index) => (
          <div key={index} className="grid gap-3 rounded-[8px] border border-[#E2E8F0] p-4 sm:grid-cols-2">
            <Input label="Company name" value={item.companyName} onChange={(event) => setEntry('workExperience', index, 'companyName', event.target.value)} />
            <Input label="Role" value={item.role} onChange={(event) => setEntry('workExperience', index, 'role', event.target.value)} />
            <Input label="Employment type" placeholder="Full-time, contract, internship..." value={item.employmentType} onChange={(event) => setEntry('workExperience', index, 'employmentType', event.target.value)} />
            <Input label="Start date" type="date" value={item.startDate} onChange={(event) => setEntry('workExperience', index, 'startDate', event.target.value)} />
            <Input label="End date (optional)" type="date" value={item.endDate} onChange={(event) => setEntry('workExperience', index, 'endDate', event.target.value)} />
            <div className="sm:col-span-2"><label className={fileLabelClass}>Description</label><textarea className={textClass} value={item.description} onChange={(event) => setEntry('workExperience', index, 'description', event.target.value)} /></div>
            {removeButton(() => setField('workExperience', values.workExperience.filter((_, itemIndex) => itemIndex !== index)))}
          </div>
        ))}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between"><h2 className="text-[16px] font-semibold text-[#0F172A]">Projects (optional)</h2>{addButton('Add project', () => setField('projects', [...values.projects, { title: '', description: '', technologiesUsed: [], githubUrl: '', liveUrl: '' }]))}</div>
        {errors.projects && <p className="text-[13px] text-[#DC2626]">{errors.projects}</p>}
        {values.projects.map((item, index) => (
          <div key={index} className="grid gap-3 rounded-[8px] border border-[#E2E8F0] p-4 sm:grid-cols-2">
            <Input label="Project title" value={item.title || ''} onChange={(event) => setEntry('projects', index, 'title', event.target.value)} />
            <Input label="Technologies used (comma separated)" value={(item.technologiesUsed || []).join(', ')} onChange={(event) => setEntry('projects', index, 'technologiesUsed', event.target.value.split(',').map((entry) => entry.trim()).filter(Boolean))} />
            <Input label="GitHub URL" type="url" value={item.githubUrl || ''} onChange={(event) => setEntry('projects', index, 'githubUrl', event.target.value)} />
            <Input label="Live URL" type="url" value={item.liveUrl || ''} onChange={(event) => setEntry('projects', index, 'liveUrl', event.target.value)} />
            <div className="sm:col-span-2"><label className={fileLabelClass}>Description</label><textarea className={textClass} value={item.description || ''} onChange={(event) => setEntry('projects', index, 'description', event.target.value)} /></div>
            {removeButton(() => setField('projects', values.projects.filter((_, itemIndex) => itemIndex !== index)))}
          </div>
        ))}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between"><h2 className="text-[16px] font-semibold text-[#0F172A]">Certifications (optional)</h2>{addButton('Add certification', () => setField('certifications', [...values.certifications, { name: '', issuingOrganization: '', issueDate: '', credentialUrl: '' }]))}</div>
        {errors.certifications && <p className="text-[13px] text-[#DC2626]">{errors.certifications}</p>}
        {values.certifications.map((item, index) => (
          <div key={index} className="grid gap-3 rounded-[8px] border border-[#E2E8F0] p-4 sm:grid-cols-2">
            <Input label="Certification name" value={item.name || ''} onChange={(event) => setEntry('certifications', index, 'name', event.target.value)} />
            <Input label="Issuing organization" value={item.issuingOrganization || ''} onChange={(event) => setEntry('certifications', index, 'issuingOrganization', event.target.value)} />
            <Input label="Issue date" type="date" value={item.issueDate || ''} onChange={(event) => setEntry('certifications', index, 'issueDate', event.target.value)} />
            <Input label="Credential URL" type="url" value={item.credentialUrl || ''} onChange={(event) => setEntry('certifications', index, 'credentialUrl', event.target.value)} />
            {removeButton(() => setField('certifications', values.certifications.filter((_, itemIndex) => itemIndex !== index)))}
          </div>
        ))}
      </section>

      <section className="space-y-2">
        <h2 className="text-[16px] font-semibold text-[#0F172A]">Resume (optional)</h2>
        <label className={fileLabelClass} htmlFor="resume">PDF or DOCX, up to 5 MB</label>
        <input id="resume" type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={(event) => {
          const file = event.target.files?.[0] || null;
          if (file && (!['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'].includes(file.type) || file.size > 5 * 1024 * 1024)) {
            setErrors((current) => ({ ...current, resume: 'Choose a PDF or DOCX file up to 5 MB.' }));
            event.target.value = '';
            return;
          }
          setErrors((current) => ({ ...current, resume: '' }));
          setResumeFile(file);
        }} className="block w-full text-[14px] text-[#64748B] file:mr-3 file:rounded-[8px] file:border file:border-[#E2E8F0] file:bg-white file:px-3 file:py-2 file:text-[#0F172A]" />
        {resumeFile && <p className="text-[13px] text-[#64748B]">{resumeFile.name}</p>}
        {errors.resume && <p className="text-[13px] text-[#DC2626]">{errors.resume}</p>}
      </section>

      <div className="flex justify-end"><Button type="submit" loading={submitting}>{submitLabel}</Button></div>
    </form>
  );
};

export default ProfileForm;

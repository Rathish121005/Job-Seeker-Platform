import { useEffect, useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import Button from '../Button';
import Input from '../Input';
import Alert from '../Alert';
import jobService from '../../services/jobService';
import { extractApiError } from '../../services/api';
import { EXPERIENCE_LEVELS, JOB_TYPES, WORK_MODES } from '../../utils/jobFormatters';

/**
 * Allows the authenticated user to configure skills and job preferences
 * used for transparent rule-based recommendations and skill match scoring.
 */
const PreferencesModal = ({ isOpen, initialPreferences, onClose, onSaved }) => {
  const [skillsText, setSkillsText] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('');
  const [preferredLocation, setPreferredLocation] = useState('');
  const [preferredJobType, setPreferredJobType] = useState('');
  const [preferredWorkMode, setPreferredWorkMode] = useState('');
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    setSkillsText((initialPreferences?.skills || []).join(', '));
    setExperienceLevel(initialPreferences?.experienceLevel || '');
    setPreferredLocation(initialPreferences?.preferredLocation || '');
    setPreferredJobType(initialPreferences?.preferredJobType || '');
    setPreferredWorkMode(initialPreferences?.preferredWorkMode || '');
    setAlert(null);
  }, [isOpen, initialPreferences]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAlert(null);
    setSaving(true);

    const parsedSkills = skillsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      const response = await jobService.updatePreferences({
        skills: parsedSkills,
        experienceLevel,
        preferredLocation: preferredLocation.trim(),
        preferredJobType,
        preferredWorkMode,
      });

      if (response?.success) {
        onSaved?.(response.preferences);
        onClose();
      }
    } catch (error) {
      setAlert({ type: 'error', message: extractApiError(error).message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pref-modal-title"
    >
      <div className="w-full max-w-lg bg-[#FFFFFF] border border-[#E2E8F0] rounded-[12px] shadow-card-hover overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#2563EB]" />
            <h2 id="pref-modal-title" className="text-[18px] font-bold text-[#0F172A]">
              Skills &amp; Career Preferences
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preferences modal"
            className="p-1.5 rounded-[8px] text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {alert && (
            <Alert
              type={alert.type}
              message={alert.message}
              onClose={() => setAlert(null)}
            />
          )}

          <Input
            name="skills"
            label="Your Skills (comma-separated)"
            placeholder="e.g. React, JavaScript, Node.js, MongoDB, Tailwind CSS"
            value={skillsText}
            onChange={(e) => setSkillsText(e.target.value)}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="pref-exp"
                className="block text-[14px] font-medium text-[#0F172A] mb-1.5"
              >
                Experience Level
              </label>
              <select
                id="pref-exp"
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value)}
                className="w-full h-11 px-3 rounded-[8px] border border-[#E2E8F0] bg-[#FFFFFF] text-[14px] text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
              >
                <option value="">Any</option>
                {EXPERIENCE_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="pref-type"
                className="block text-[14px] font-medium text-[#0F172A] mb-1.5"
              >
                Preferred Job Type
              </label>
              <select
                id="pref-type"
                value={preferredJobType}
                onChange={(e) => setPreferredJobType(e.target.value)}
                className="w-full h-11 px-3 rounded-[8px] border border-[#E2E8F0] bg-[#FFFFFF] text-[14px] text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
              >
                <option value="">Any</option>
                {JOB_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Input
              name="preferredLocation"
              label="Preferred Location"
              placeholder="e.g. Austin, New York, Remote"
              value={preferredLocation}
              onChange={(e) => setPreferredLocation(e.target.value)}
            />

            <div>
              <label
                htmlFor="pref-mode"
                className="block text-[14px] font-medium text-[#0F172A] mb-1.5"
              >
                Preferred Work Mode
              </label>
              <select
                id="pref-mode"
                value={preferredWorkMode}
                onChange={(e) => setPreferredWorkMode(e.target.value)}
                className="w-full h-11 px-3 rounded-[8px] border border-[#E2E8F0] bg-[#FFFFFF] text-[14px] text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
              >
                <option value="">Any</option>
                {WORK_MODES.map((mode) => (
                  <option key={mode} value={mode}>
                    {mode}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-3 flex items-center justify-end gap-3 border-t border-[#E2E8F0]">
            <Button variant="outline" onClick={onClose} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={saving}>
              Save Preferences
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PreferencesModal;

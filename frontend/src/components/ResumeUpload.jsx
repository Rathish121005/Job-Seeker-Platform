import { useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import Button from './Button';
import Alert from './Alert';
import { uploadResume } from '../services/profileService';
import { AnimatedProgressBar } from './motion/MotionPrimitives';

const ResumeUpload = ({ hasResume = false, onUploaded }) => {
  const inputRef = useRef(null);
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleFile = async (file) => {
    setFeedback(null);
    if (!file) return;
    const allowed = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowed.includes(file.type)) {
      setFeedback({ type: 'error', message: 'Only PDF and DOCX files are supported.' });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFeedback({ type: 'error', message: 'Resume must be 5 MB or smaller.' });
      return;
    }
    setLoading(true);
    setProgress(0);
    try {
      const result = await uploadResume(file, (event) => {
        if (event.total) setProgress(Math.round((event.loaded * 100) / event.total));
      });
      setFeedback({ type: 'success', message: result.data?.extraction?.successful ? 'Resume uploaded and skills extracted.' : 'Resume uploaded. Text extraction was unsuccessful.' });
      try {
        await onUploaded?.(result);
      } catch (_error) {
        setFeedback({ type: 'error', message: 'Resume was uploaded, but the profile view could not be refreshed.' });
      }
    } catch (error) {
      setFeedback({ type: 'error', message: error.response?.data?.message || 'Unable to upload resume.' });
    } finally {
      setLoading(false);
      setProgress(0);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-3">
      {feedback && <Alert type={feedback.type} message={feedback.message} onClose={() => setFeedback(null)} />}
      <input ref={inputRef} type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" className="hidden" onChange={(event) => handleFile(event.target.files?.[0])} />
      <Button type="button" variant="secondary" loading={loading} onClick={() => inputRef.current?.click()}>
        <Upload className="w-4 h-4" />
        {hasResume ? 'Replace resume' : 'Upload resume'}
      </Button>
      {loading && (
        <div className="space-y-1.5 max-w-xs">
          <p className="text-[13px] font-medium text-[#5E547A]">Uploading: {progress}%</p>
          <AnimatedProgressBar percentage={progress} heightClass="h-2" />
        </div>
      )}
    </div>
  );
};

export default ResumeUpload;
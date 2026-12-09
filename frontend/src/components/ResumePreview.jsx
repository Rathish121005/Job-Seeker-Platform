import { Download, Trash2, FileText } from 'lucide-react';
import Button from './Button';

const formatSize = (size) => size < 1024 * 1024 ? `${Math.max(1, Math.round(size / 1024))} KB` : `${(size / (1024 * 1024)).toFixed(2)} MB`;

const ResumePreview = ({ resume, onDownload, onDelete, deleting = false }) => {
  if (!resume) return null;
  return (
    <div className="rounded-[16px] border border-[#E7E0F5] bg-[#FBF9FF] p-4 sm:p-5">
      <div className="flex items-start gap-3.5">
        <div className="w-11 h-11 rounded-[12px] bg-gradient-to-br from-[#7C3AED] to-[#A855F7] text-[#FFFFFF] flex items-center justify-center shrink-0 shadow-sm">
          <FileText className="w-5 h-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-[#1A103D] break-words">{resume.originalName}</p>
          <p className="text-[13px] text-[#5E547A] mt-1">{resume.mimeType} · {formatSize(resume.size)} · Uploaded {new Date(resume.uploadedAt).toLocaleDateString()}</p>
        </div>
      </div>
      <div className="flex gap-2 mt-4">
        <Button type="button" variant="outline" size="sm" onClick={onDownload}><Download className="w-4 h-4" />Download</Button>
        <Button type="button" variant="ghost" size="sm" loading={deleting} onClick={onDelete}><Trash2 className="w-4 h-4" />Delete</Button>
      </div>
    </div>
  );
};

export default ResumePreview;
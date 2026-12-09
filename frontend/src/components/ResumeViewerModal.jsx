import { useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, FileText, AlertCircle, X } from 'lucide-react';
import Button from './Button';
import Loader from './Loader';
import { formatFileSize, formatResumeFileType } from '../utils/jobFormatters';

const ALLOWED_DOCX_TAGS = new Set([
  'P',
  'BR',
  'H1',
  'H2',
  'H3',
  'H4',
  'H5',
  'H6',
  'UL',
  'OL',
  'LI',
  'STRONG',
  'B',
  'EM',
  'I',
  'U',
  'BLOCKQUOTE',
  'TABLE',
  'THEAD',
  'TBODY',
  'TR',
  'TH',
  'TD',
  'SUP',
  'SUB',
  'HR',
]);

const sanitizeHtmlInBrowser = (rawHtml) => {
  if (!rawHtml || typeof window === 'undefined' || !window.DOMParser) return '';
  const doc = new DOMParser().parseFromString(rawHtml, 'text/html');
  const walk = (node) => {
    const children = Array.from(node.childNodes);
    children.forEach((child) => {
      if (child.nodeType === Node.ELEMENT_NODE) {
        if (!ALLOWED_DOCX_TAGS.has(child.tagName)) {
          const textNode = doc.createTextNode(child.textContent || '');
          node.replaceChild(textNode, child);
          return;
        }
        Array.from(child.attributes).forEach((attr) => {
          child.removeAttribute(attr.name);
        });
        walk(child);
      } else if (child.nodeType !== Node.TEXT_NODE) {
        node.removeChild(child);
      }
    });
  };
  walk(doc.body);
  return doc.body.innerHTML;
};

/**
 * Modal viewer for PDF (embedded iframe) and DOCX (formatted document preview) resumes.
 */
const ResumeViewerModal = ({
  isOpen,
  onClose,
  resume,
  previewData,
  loading = false,
  error = '',
  onDownload,
  downloading = false,
}) => {
  const safeDocxHtml = useMemo(
    () =>
      previewData?.previewType === 'docx' && previewData?.html
        ? sanitizeHtmlInBrowser(previewData.html)
        : '',
    [previewData]
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-[#1A103D]/65 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="resume-viewer-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="w-full max-w-4xl bg-[#FFFFFF] border border-[#E7E0F5] rounded-[24px] shadow-glow overflow-hidden max-h-[90vh] flex flex-col"
          >
            {/* Header */}
            <div className="px-5 sm:px-6 py-4 bg-gradient-to-r from-[#1A103D] to-[#2D1B69] text-white flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-[12px] bg-[#FFFFFF]/10 border border-[#A78BFA]/25 flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5 text-[#FDBA74]" />
                </div>
                <div className="min-w-0">
                  <h2
                    id="resume-viewer-title"
                    className="text-[16px] sm:text-[17px] font-bold text-white truncate"
                  >
                    {resume?.originalName || 'Resume Preview'}
                  </h2>
                  <p className="text-[12.5px] text-[#DDD6FE] truncate">
                    {formatResumeFileType(resume?.mimeType, resume?.originalName)}
                    {resume?.size ? ` · ${formatFileSize(resume.size)}` : ''}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {onDownload && (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={onDownload}
                    loading={downloading}
                  >
                    <Download className="w-4 h-4" />
                    <span className="hidden sm:inline">Download</span>
                  </Button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close resume preview"
                  className="p-2 rounded-[10px] text-[#DDD6FE] hover:text-white hover:bg-white/10 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="p-4 sm:p-6 bg-[#FDFBF7] flex-1 overflow-y-auto">
              {loading ? (
                <div className="py-16 flex justify-center">
                  <Loader message="Loading resume preview..." />
                </div>
              ) : error ? (
                <div className="py-12 px-4 text-center space-y-4 max-w-md mx-auto">
                  <div className="w-12 h-12 rounded-[14px] bg-[#FFF1F2] text-[#E11D48] border border-[#FECDD3] flex items-center justify-center mx-auto">
                    <AlertCircle className="w-6 h-6" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-display text-[17px] font-bold text-[#1A103D]">
                      Preview Unavailable
                    </h3>
                    <p className="text-[14px] text-[#5E547A]">{error}</p>
                  </div>
                  {onDownload && (
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={onDownload}
                      loading={downloading}
                    >
                      <Download className="w-4 h-4" />
                      <span>Download Resume Instead</span>
                    </Button>
                  )}
                </div>
              ) : previewData?.previewType === 'pdf' && previewData?.url ? (
                <div className="space-y-3">
                  <iframe
                    src={previewData.url}
                    title={`Preview of ${resume?.originalName || 'Resume'}`}
                    className="w-full h-[64vh] min-h-[380px] rounded-[14px] border border-[#E7E0F5] bg-white shadow-sm"
                  />
                  {onDownload && (
                    <p className="text-[12.5px] text-[#5E547A] text-center">
                      If the embedded PDF does not display in your browser,{' '}
                      <button
                        type="button"
                        onClick={onDownload}
                        className="font-semibold text-[#7C3AED] hover:underline"
                      >
                        download the file here
                      </button>
                      .
                    </p>
                  )}
                </div>
              ) : previewData?.previewType === 'docx' &&
                (safeDocxHtml || previewData?.text) ? (
                <div className="bg-white border border-[#E7E0F5] rounded-[16px] p-5 sm:p-8 shadow-card max-h-[64vh] overflow-y-auto">
                  {safeDocxHtml ? (
                    <div
                      className="text-[14.5px] text-[#1A103D] leading-relaxed space-y-3 [&_h1]:text-[20px] [&_h1]:font-bold [&_h1]:text-[#1A103D] [&_h1]:mt-4 [&_h2]:text-[17px] [&_h2]:font-bold [&_h2]:text-[#1A103D] [&_h2]:mt-3 [&_h3]:text-[15.5px] [&_h3]:font-semibold [&_h3]:text-[#1A103D] [&_h3]:mt-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:my-1 [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:border-[#E7E0F5] [&_td]:p-2 [&_th]:border [&_th]:border-[#E7E0F5] [&_th]:p-2 [&_th]:bg-[#FBF9FF]"
                      dangerouslySetInnerHTML={{ __html: safeDocxHtml }}
                    />
                  ) : (
                    <pre className="whitespace-pre-wrap font-sans text-[14px] text-[#1A103D] leading-relaxed">
                      {previewData.text}
                    </pre>
                  )}
                </div>
              ) : (
                <div className="py-12 px-4 text-center space-y-4 max-w-md mx-auto">
                  <div className="w-12 h-12 rounded-[14px] bg-[#EDE9FE] text-[#7C3AED] flex items-center justify-center mx-auto">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-display text-[17px] font-bold text-[#1A103D]">
                      Preview Not Available
                    </h3>
                    <p className="text-[14px] text-[#5E547A]">
                      Inline preview is unavailable for this file. You can download it to view it locally.
                    </p>
                  </div>
                  {onDownload && (
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={onDownload}
                      loading={downloading}
                    >
                      <Download className="w-4 h-4" />
                      <span>Download Resume</span>
                    </Button>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ResumeViewerModal;

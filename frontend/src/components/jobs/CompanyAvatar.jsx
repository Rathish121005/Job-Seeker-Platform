import { useState } from 'react';

/**
 * Displays company logo image when provided and valid, or a clean monogram avatar.
 */
const CompanyAvatar = ({ company = 'Company', logoUrl = '', size = 'md' }) => {
  const [imgError, setImgError] = useState(false);

  const initials = String(company)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() || '')
    .join('') || 'CO';

  const sizeClasses = {
    sm: 'w-9 h-9 text-[13px] rounded-[8px]',
    md: 'w-11 h-11 text-[14px] rounded-[10px]',
    lg: 'w-14 h-14 text-[18px] rounded-[12px]',
  };

  if (logoUrl && !imgError) {
    return (
      <img
        src={logoUrl}
        alt={`${company} logo`}
        onError={() => setImgError(true)}
        className={`${sizeClasses[size] || sizeClasses.md} object-cover border border-[#E2E8F0] bg-[#FFFFFF] shrink-0`}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`${
        sizeClasses[size] || sizeClasses.md
      } bg-[#EFF6FF] border border-[#BFDBFE] text-[#2563EB] font-bold flex items-center justify-center shrink-0 select-none`}
    >
      {initials}
    </div>
  );
};

export default CompanyAvatar;

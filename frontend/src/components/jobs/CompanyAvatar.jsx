import { useState } from 'react';

const AVATAR_GRADIENTS = [
  'from-[#7C3AED] to-[#A855F7]',
  'from-[#FB7185] to-[#F97316]',
  'from-[#2D1B69] to-[#7C3AED]',
  'from-[#EC4899] to-[#8B5CF6]',
  'from-[#0EA5E9] to-[#7C3AED]',
];

/**
 * Displays company logo image when provided and valid, or a gradient monogram avatar.
 */
const CompanyAvatar = ({ company = 'Company', logoUrl = '', size = 'md' }) => {
  const [imgError, setImgError] = useState(false);

  const cleanName = String(company).trim();
  const initials =
    cleanName
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word[0]?.toUpperCase() || '')
      .join('') || 'CO';

  const gradientIndex =
    cleanName.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) %
    AVATAR_GRADIENTS.length;

  const sizeClasses = {
    sm: 'w-9 h-9 text-[13px] rounded-[10px]',
    md: 'w-12 h-12 text-[15px] rounded-[14px]',
    lg: 'w-16 h-16 text-[20px] rounded-[18px]',
  };

  if (logoUrl && !imgError) {
    return (
      <img
        src={logoUrl}
        alt={`${company} logo`}
        onError={() => setImgError(true)}
        className={`${sizeClasses[size] || sizeClasses.md} object-cover border border-[#E7E0F5] bg-[#FFFFFF] shadow-sm shrink-0`}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`${
        sizeClasses[size] || sizeClasses.md
      } bg-gradient-to-br ${AVATAR_GRADIENTS[gradientIndex]} text-[#FFFFFF] font-display font-bold flex items-center justify-center shrink-0 select-none shadow-sm`}
    >
      {initials}
    </div>
  );
};

export default CompanyAvatar;

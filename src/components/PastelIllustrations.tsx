import React from 'react';

export const FloralCornerIllustration: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <svg
    viewBox="0 0 180 180"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <path
      d="M28 148C56 124 88 94 128 42"
      stroke="#E6B2C0"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <ellipse
      cx="96"
      cy="74"
      rx="22"
      ry="11"
      transform="rotate(-32 96 74)"
      fill="#FBE4EB"
    />
    <ellipse
      cx="66"
      cy="104"
      rx="24"
      ry="12"
      transform="rotate(-18 66 104)"
      fill="#F7DCE5"
    />
    <ellipse
      cx="128"
      cy="44"
      rx="18"
      ry="9"
      transform="rotate(-48 128 44)"
      fill="#FCE9DF"
    />
    <circle cx="122" cy="52" r="5" fill="#E39BAE" />
    <circle cx="88" cy="86" r="4" fill="#E9BAC7" />
    <path
      d="M142 96C146 86 154 80 164 78C154 76 146 70 142 60C138 70 130 76 120 78C130 80 138 86 142 96Z"
      fill="#F4D3DE"
    />
  </svg>
);

export const MakeupBrushIllustration: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <svg
    viewBox="0 0 120 120"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <circle cx="60" cy="60" r="52" fill="#FDF1F4" />
    {/* Soft blush brush */}
    <g transform="rotate(-28 60 60)">
      <rect x="55" y="54" width="10" height="44" rx="5" fill="#F2C6D2" />
      <rect x="54" y="44" width="12" height="12" rx="2" fill="#E6B89C" />
      <path
        d="M46 44C46 28 52 18 60 18C68 18 74 28 74 44H46Z"
        fill="#E58FA4"
      />
      <path
        d="M52 44C52 32 56 24 60 22"
        stroke="#FCE8EE"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </g>
    {/* Delicate petal spark */}
    <path
      d="M90 36C92 31 95 28 100 26C95 24 92 21 90 16C88 21 85 24 80 26C85 28 88 31 90 36Z"
      fill="#E9A8B8"
    />
  </svg>
);

export const RibbonSealIllustration: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <svg
    viewBox="0 0 96 96"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <circle cx="48" cy="42" r="28" fill="#FDECF0" stroke="#E59EB0" strokeWidth="1.8" />
    <circle
      cx="48"
      cy="42"
      r="21"
      stroke="#E8B7C4"
      strokeWidth="1.2"
      strokeDasharray="3 3"
    />
    <path
      d="M36 66L31 86L42 80L48 87V69"
      fill="#F5C7D4"
    />
    <path
      d="M60 66L65 86L54 80L48 87V69"
      fill="#EBA8BA"
    />
    <path
      d="M40 42L45.5 47.5L57 36"
      stroke="#B9546F"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const LipstickIllustration: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <svg
    viewBox="0 0 96 96"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <circle cx="48" cy="48" r="42" fill="#FFF2F6" stroke="#F4D3DE" strokeWidth="1.5" />
    <g transform="rotate(18 48 48)">
      {/* Lipstick bullet */}
      <path
        d="M41 37V23C41 19 46 15 54 18C56 18.8 55 23 55 37H41Z"
        fill="#D96B88"
      />
      <path
        d="M45 21C47.5 19.5 51 20 52 22.5"
        stroke="#FADAE3"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Rose-gold collar */}
      <rect x="39" y="37" width="18" height="12" rx="2.5" fill="#EAC1A9" />
      <line x1="42" y1="40" x2="54" y2="40" stroke="#F9E5D8" strokeWidth="1.3" strokeLinecap="round" />
      {/* Pastel blush base tube */}
      <rect x="37" y="49" width="22" height="26" rx="5" fill="#F2B8C8" />
      <rect x="40" y="53" width="4" height="18" rx="2" fill="#FCE5EC" opacity="0.7" />
    </g>
    {/* Tiny sparkle */}
    <path
      d="M24 30C25.5 26 27.5 24 31 22.5C27.5 21 25.5 19 24 15C22.5 19 20.5 21 17 22.5C20.5 24 22.5 26 24 30Z"
      fill="#E59EB0"
    />
  </svg>
);

export const CreamJarIllustration: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <svg
    viewBox="0 0 96 96"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <circle cx="48" cy="48" r="42" fill="#FFF4EE" stroke="#F5D9CB" strokeWidth="1.5" />
    {/* Cream jar body */}
    <rect x="24" y="43" width="48" height="28" rx="11" fill="#FBE5EA" stroke="#E9B8C6" strokeWidth="1.5" />
    {/* Inner label */}
    <rect x="31" y="50" width="34" height="14" rx="5" fill="#FFFFFF" opacity="0.85" />
    <path
      d="M42 57C43.5 54.5 46 53.5 48 55.5C50 53.5 52.5 54.5 54 57C54 59.5 48 62 48 62C48 62 42 59.5 42 57Z"
      fill="#E58FA4"
    />
    {/* Pastel lid */}
    <rect x="22" y="33" width="52" height="12" rx="6" fill="#F1B7C7" />
    <rect x="27" y="36" width="22" height="3.2" rx="1.6" fill="#FDECF0" opacity="0.85" />
    {/* Little botanical leaf on top */}
    <ellipse cx="64" cy="26" rx="7" ry="3.5" transform="rotate(-24 64 26)" fill="#F7D5E0" />
    <circle cx="57" cy="29" r="3" fill="#E89CB0" />
  </svg>
);

export const PowderCompactIllustration: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <svg
    viewBox="0 0 96 96"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <circle cx="48" cy="48" r="42" fill="#FAF2FC" stroke="#EAD7F0" strokeWidth="1.5" />
    {/* Open compact base */}
    <ellipse cx="48" cy="60" rx="23" ry="13" fill="#F5C7D4" stroke="#E29DB0" strokeWidth="1.4" />
    <ellipse cx="48" cy="59" rx="17" ry="9" fill="#FADCE5" />
    {/* Mirror lid */}
    <ellipse cx="48" cy="34" rx="21" ry="14" fill="#FBEAF0" stroke="#E29DB0" strokeWidth="1.4" />
    <ellipse cx="48" cy="34" rx="16" ry="10" fill="#FFFFFF" opacity="0.9" />
    <path d="M40 31L46 27M41 37L52 30" stroke="#F4D3DE" strokeWidth="1.8" strokeLinecap="round" />
    {/* Soft bow accent */}
    <path d="M68 48C72 44 77 45 75 50C73 53 69 51 68 48Z" fill="#E89CB0" />
    <path d="M68 48C64 44 59 45 61 50C63 53 67 51 68 48Z" fill="#F2B8C8" />
  </svg>
);

export const BlossomAccent: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <ellipse cx="32" cy="17" rx="7" ry="11" fill="#F9DCE5" />
    <ellipse cx="46" cy="28" rx="11" ry="7" transform="rotate(-18 46 28)" fill="#FCE5EC" />
    <ellipse cx="40" cy="44" rx="7" ry="11" transform="rotate(-35 40 44)" fill="#F7D4DF" />
    <ellipse cx="23" cy="44" rx="7" ry="11" transform="rotate(35 23 44)" fill="#FCE5EC" />
    <ellipse cx="18" cy="28" rx="11" ry="7" transform="rotate(18 18 28)" fill="#F9DCE5" />
    <circle cx="32" cy="32" r="6" fill="#F4C7A9" />
    <circle cx="32" cy="32" r="3" fill="#FFF7F0" />
  </svg>
);

export const FloralDivider: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <div
    aria-hidden="true"
    className={`mx-auto flex max-w-4xl items-center justify-center gap-3 px-6 ${className}`}
  >
    <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#F0CAD5] to-[#E6B1C1]" />
    <BlossomAccent className="h-6 w-6 opacity-90" />
    <LipstickIllustration className="h-7 w-7 opacity-95" />
    <CreamJarIllustration className="h-7 w-7 opacity-95" />
    <BlossomAccent className="h-6 w-6 opacity-90" />
    <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#F0CAD5] to-[#E6B1C1]" />
  </div>
);

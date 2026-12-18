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

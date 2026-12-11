import React from 'react';

interface DhanifyLogoProps {
  size?: number;
  showText?: boolean;
  inverted?: boolean;
}

export const DhanifyLogo: React.FC<DhanifyLogoProps> = ({
  size = 32,
  showText = true,
  inverted = false,
}) => {
  return (
    <div className="inline-flex items-center gap-2.5 shrink-0 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="dhanifyBadgeGrad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={inverted ? '#7558F5' : '#101426'} />
            <stop offset="100%" stopColor={inverted ? '#5A3CE0' : '#252B52'} />
          </linearGradient>
        </defs>
        <rect width="36" height="36" rx="10" fill="url(#dhanifyBadgeGrad)" />
        {/* Sculpted D monogram */}
        <path
          d="M11 10.5H17.4C21.8735 10.5 25.5 13.8579 25.5 18C25.5 22.1421 21.8735 25.5 17.4 25.5H11V10.5Z"
          stroke="#FFFFFF"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Rupee-inspired double prosperity bars in mint */}
        <path
          d="M14.8 16.2H20.3M14.8 19.8H19.1"
          stroke="#38D9A9"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
      {showText && (
        <span
          className={`text-lg font-bold tracking-tight whitespace-nowrap ${
            inverted ? 'text-white' : 'text-[#101426] dark:text-white'
          }`}
        >
          DHAN<span className={inverted ? 'text-[#38D9A9]' : 'text-[#7558F5]'}>IFY</span>
        </span>
      )}
    </div>
  );
};

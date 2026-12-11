import React, { useState } from 'react';

interface UserAvatarProps {
  src?: string;
  name: string;
  initials: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  accentColor?: string;
}

const SIZE_MAP = {
  xs: 'w-7 h-7 text-[11px]',
  sm: 'w-9 h-9 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
  xl: 'w-16 h-16 text-lg',
};

export const UserAvatar: React.FC<UserAvatarProps> = ({
  src,
  name,
  initials,
  size = 'md',
  accentColor = '#7558F5',
}) => {
  const [imgError, setImgError] = useState(false);

  if (src && !imgError) {
    return (
      <img
        src={src}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${SIZE_MAP[size]} rounded-full object-cover shrink-0 border border-black/5 dark:border-white/10 bg-slate-100 dark:bg-slate-800`}
      />
    );
  }

  return (
    <div
      aria-label={name}
      style={{ backgroundColor: `${accentColor}18`, color: accentColor }}
      className={`${SIZE_MAP[size]} rounded-full shrink-0 flex items-center justify-center font-semibold tracking-tight border border-black/5 dark:border-white/10`}
    >
      {initials}
    </div>
  );
};

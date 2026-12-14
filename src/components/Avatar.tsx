import { useState } from 'react';

interface AvatarProps {
  src?: string;
  alt: string;
  initials: string;
  size?: 'sm' | 'md' | 'lg';
  tone?: 'neutral' | 'danger' | 'warning' | 'success';
  dark?: boolean;
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  sm: 'w-7 h-7 text-[11px]',
  md: 'w-9 h-9 text-[12px]',
  lg: 'w-12 h-12 text-[15px]',
};

const TONE_CLASSES: Record<NonNullable<AvatarProps['tone']>, string> = {
  neutral: 'bg-primary-95 text-primary-navy',
  danger: 'bg-danger-tint text-on-danger-tint',
  warning: 'bg-warning-tint text-on-warning-tint',
  success: 'bg-success-tint text-on-success-tint',
};

export function Avatar({
  src,
  alt,
  initials,
  size = 'sm',
  tone = 'neutral',
  dark = false,
}: AvatarProps) {
  const [hasError, setHasError] = useState(false);

  if (src && !hasError) {
    return (
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={`${SIZE_CLASSES[size]} rounded-full object-cover shrink-0 ${
          dark ? 'border border-dark-outline' : 'border border-light-outline'
        }`}
      />
    );
  }

  return (
    <span
      aria-label={alt}
      className={`${SIZE_CLASSES[size]} ${
        dark ? 'bg-dark-surface-elevated text-dark-on-surface border border-dark-outline-strong' : TONE_CLASSES[tone]
      } rounded-full inline-flex items-center justify-center font-semibold shrink-0 select-none`}
    >
      {initials}
    </span>
  );
}

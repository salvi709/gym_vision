import { useState } from 'react';
import { VideoOff } from 'lucide-react';

interface CameraFeedImageProps {
  src: string;
  alt: string;
  offline?: boolean;
  className?: string;
}

export function CameraFeedImage({
  src,
  alt,
  offline = false,
  className = '',
}: CameraFeedImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-dark-surface to-dark-background text-dark-on-surface-muted ${className}`}
      >
        <VideoOff className="w-6 h-6 opacity-70" aria-hidden="true" />
        <span className="text-[11px] font-medium opacity-80">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`w-full h-full object-cover ${offline ? 'opacity-30 grayscale' : ''} ${className}`}
    />
  );
}

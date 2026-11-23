import { useState } from 'react';
import { BookOpen } from 'lucide-react';

interface StudioImageProps {
  src: string;
  alt: string;
  title?: string;
  className?: string;
  loading?: 'eager' | 'lazy';
}

export function StudioImage({
  src,
  alt,
  title,
  className = 'w-full h-full object-cover',
  loading = 'eager',
}: StudioImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full min-h-[220px] bg-gradient-to-br from-[#EAEAE4] to-[#DCDCD4] flex flex-col items-center justify-center p-6 text-center text-[#52525B]"
      >
        <BookOpen className="w-6 h-6 mb-2 text-[#71717A]" strokeWidth={1.5} aria-hidden="true" />
        <span className="text-xs font-medium tracking-wide text-[#3F3F46] max-w-[22ch]">
          {title || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}

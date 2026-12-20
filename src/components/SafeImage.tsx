import { useEffect, useState } from 'react';
import { Building2, Home } from 'lucide-react';
import { resolveAssetUrl } from '../data/imageAssets';
import type { AudienceMode } from '../types';

interface SafeImageProps {
  src: string;
  alt: string;
  mode: AudienceMode;
  className?: string;
  loading?: 'eager' | 'lazy';
  fetchPriority?: 'high' | 'low' | 'auto';
}

export function SafeImage({
  src,
  alt,
  mode,
  className = '',
  loading = 'eager',
  fetchPriority = 'auto',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#EEF2F7] via-[#F7F9FC] to-[#E2E8F0] text-[#525866] p-8 text-center ${className}`}
      >
        {mode === 'business' ? (
          <Building2 className="w-8 h-8 opacity-60" strokeWidth={1.5} />
        ) : (
          <Home className="w-8 h-8 opacity-60" strokeWidth={1.5} />
        )}
        <span className="text-sm font-medium max-w-xs">{alt}</span>
      </div>
    );
  }

  const resolvedSrc = resolveAssetUrl(src);

  return (
    <img
      key={resolvedSrc}
      src={resolvedSrc}
      alt={alt}
      loading={loading}
      decoding="async"
      fetchPriority={fetchPriority}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover transition-opacity duration-300 ${className}`}
    />
  );
}

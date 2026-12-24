import { useState, useEffect } from 'react';
import { Image as ImageIcon } from 'lucide-react';

interface ProductThumbnailProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
}

export function ProductThumbnail({
  src,
  alt,
  className = '',
  imgClassName = 'object-cover',
}: ProductThumbnailProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-slate-100 text-slate-400 ${className}`}
        aria-label={alt}
      >
        <ImageIcon className="h-6 w-6" />
      </div>
    );
  }

  return (
    <div className={`overflow-hidden bg-slate-100 ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`h-full w-full ${imgClassName}`}
      />
    </div>
  );
}

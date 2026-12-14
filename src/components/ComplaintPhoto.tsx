import { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';
import { loadComplaintPhotoUrl } from '../services/storageService';

interface ComplaintPhotoProps {
  storageKey: string;
  photoUrl: string;
  alt: string;
  className?: string;
}

export function ComplaintPhoto({ storageKey, photoUrl, alt, className = '' }: ComplaintPhotoProps) {
  const [resolvedUrl, setResolvedUrl] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [failed, setFailed] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setFailed(false);

    loadComplaintPhotoUrl(storageKey, photoUrl)
      .then((url) => {
        if (!active) return;
        setResolvedUrl(url);
        setLoading(false);
        if (!url) setFailed(true);
      })
      .catch(() => {
        if (!active) return;
        setFailed(true);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [storageKey, photoUrl]);

  if (loading) {
    return (
      <div
        className={`bg-slate-100 animate-pulse flex items-center justify-center text-xs text-slate-400 ${className}`}
        aria-label="Loading complaint photo"
      >
        Loading photo...
      </div>
    );
  }

  if (failed || !resolvedUrl) {
    return (
      <div
        className={`bg-slate-50 border border-slate-200 flex flex-col items-center justify-center gap-1.5 p-4 text-center text-slate-500 ${className}`}
      >
        <ImageOff className="w-5 h-5 text-slate-400" aria-hidden="true" />
        <span className="text-xs font-medium">Photo unavailable</span>
      </div>
    );
  }

  return (
    <img
      src={resolvedUrl}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}

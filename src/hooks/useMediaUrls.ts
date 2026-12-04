import { useEffect, useState } from 'react';
import { mediaPaths, resolveMediaUrls } from '../lib/media';
import type { SiteContent } from '../lib/types';

/** Resolve signed URLs for every media file referenced by `content`. */
export function useMediaUrls(content: SiteContent | null, bump = 0) {
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const key = content ? mediaPaths(content).sort().join('|') : '';

  useEffect(() => {
    if (!content || !key) return;
    let alive = true;
    resolveMediaUrls(key.split('|'))
      .then((u) => {
        if (!alive) return;
        setUrls((prev) => ({ ...prev, ...u }));
        setError(null);
      })
      .catch((e: Error) => alive && setError(e.message));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, bump]);

  return { urls, error };
}

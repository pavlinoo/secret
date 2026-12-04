import { supabase, MEDIA_BUCKET, SUPABASE_URL, SUPABASE_ANON_KEY } from './supabase';
import type { SiteContent } from './types';

/* ------------------------------------------------------------------ */
/*  Signed URL cache — the bucket is private, so every file is served  */
/*  through a short-lived signed URL (RLS decides who may get one).    */
/* ------------------------------------------------------------------ */

const TTL_SECONDS = 60 * 60 * 12;
const cache = new Map<string, { url: string; expires: number }>();

export function mediaPaths(c: SiteContent): string[] {
  const paths = c.photos.map((p) => p.path);
  if (c.question.heroImagePath) paths.push(c.question.heroImagePath);
  if (c.music.path) paths.push(c.music.path);
  return paths.filter(Boolean);
}

export async function resolveMediaUrls(paths: string[]): Promise<Record<string, string>> {
  const now = Date.now();
  const out: Record<string, string> = {};
  const missing: string[] = [];
  for (const p of new Set(paths)) {
    const hit = cache.get(p);
    if (hit && hit.expires > now + 60_000) out[p] = hit.url;
    else missing.push(p);
  }
  if (missing.length) {
    const { data, error } = await supabase.storage.from(MEDIA_BUCKET).createSignedUrls(missing, TTL_SECONDS);
    if (error) throw new Error(`Could not load photos: ${error.message}`);
    (data ?? []).forEach((d) => {
      if (d.signedUrl && d.path) {
        cache.set(d.path, { url: d.signedUrl, expires: now + TTL_SECONDS * 1000 });
        out[d.path] = d.signedUrl;
      }
    });
  }
  return out;
}

export function primeMediaUrl(path: string, url: string): void {
  cache.set(path, { url, expires: Date.now() + TTL_SECONDS * 1000 });
}

/* ------------------------------------------------------------------ */
/*  Upload with progress (XHR so we can report upload percentage)      */
/* ------------------------------------------------------------------ */

export async function uploadWithProgress(
  path: string,
  blob: Blob,
  onProgress: (pct: number) => void,
): Promise<void> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error('Your session expired. Please log in again.');

  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const encoded = path.split('/').map(encodeURIComponent).join('/');
    xhr.open('POST', `${SUPABASE_URL}/storage/v1/object/${MEDIA_BUCKET}/${encoded}`);
    xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    xhr.setRequestHeader('apikey', SUPABASE_ANON_KEY);
    xhr.setRequestHeader('x-upsert', 'true');
    xhr.setRequestHeader('cache-control', 'max-age=31536000');
    xhr.setRequestHeader('Content-Type', blob.type || 'application/octet-stream');
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress(100);
        resolve();
      } else {
        let msg = `Upload failed (${xhr.status})`;
        try {
          const body = JSON.parse(xhr.responseText);
          msg = body.message || body.error || msg;
        } catch {
          /* ignore */
        }
        reject(new Error(msg));
      }
    };
    xhr.onerror = () => reject(new Error('Network error while uploading'));
    xhr.send(blob);
  });
}

export function newId(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

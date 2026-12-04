export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
export const ACCEPTED_AUDIO_TYPES = [
  'audio/mpeg', 'audio/mp3', 'audio/mp4', 'audio/x-m4a', 'audio/aac',
  'audio/ogg', 'audio/wav', 'audio/x-wav', 'audio/webm',
];

export interface CompressedImage {
  blob: Blob;
  ext: 'webp' | 'jpg' | 'png';
  width: number;
  height: number;
}

function loadImage(file: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('This image could not be read. Try a JPG, PNG or WEBP file.'));
    };
    img.src = url;
  });
}

function toBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

/**
 * Resize to a sensible max edge and re-encode (WEBP, falling back to JPEG),
 * keeping good quality. Small files are kept as-is.
 */
export async function compressImage(file: File, maxEdge = 2000, quality = 0.86): Promise<CompressedImage> {
  const type = file.type === 'image/jpg' ? 'image/jpeg' : file.type;
  if (!ACCEPTED_IMAGE_TYPES.includes(type)) {
    throw new Error('Unsupported format. Please use JPG, JPEG, PNG or WEBP.');
  }
  const img = await loadImage(file);
  const w0 = img.naturalWidth;
  const h0 = img.naturalHeight;
  const scale = Math.min(1, maxEdge / Math.max(w0, h0));
  const width = Math.round(w0 * scale);
  const height = Math.round(h0 * scale);

  // Already small enough → upload the original untouched
  if (scale === 1 && file.size < 700 * 1024) {
    const ext = type === 'image/png' ? 'png' : type === 'image/webp' ? 'webp' : 'jpg';
    return { blob: file, ext, width, height };
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Your browser could not process this image.');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, width, height);

  const webp = await toBlob(canvas, 'image/webp', quality);
  if (webp && webp.type === 'image/webp' && webp.size < file.size) {
    return { blob: webp, ext: 'webp', width, height };
  }
  const jpg = await toBlob(canvas, 'image/jpeg', quality);
  if (jpg && jpg.size < file.size) return { blob: jpg, ext: 'jpg', width, height };
  const ext = type === 'image/png' ? 'png' : type === 'image/webp' ? 'webp' : 'jpg';
  return { blob: file, ext, width, height };
}

export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

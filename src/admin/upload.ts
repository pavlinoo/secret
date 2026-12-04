import { compressImage, ACCEPTED_AUDIO_TYPES, ACCEPTED_IMAGE_TYPES } from '../lib/image';
import { newId, primeMediaUrl, uploadWithProgress } from '../lib/media';

const MAX_IMAGE_INPUT = 40 * 1024 * 1024;
const MAX_AUDIO = 20 * 1024 * 1024;

export interface UploadedImage {
  path: string;
  width: number;
  height: number;
  localUrl: string;
}

export async function uploadImage(
  file: File,
  folder: 'photos' | 'hero',
  onStage: (stage: 'compressing' | 'uploading', pct: number) => void,
): Promise<UploadedImage> {
  const type = file.type === 'image/jpg' ? 'image/jpeg' : file.type;
  if (!ACCEPTED_IMAGE_TYPES.includes(type) && !/\.(jpe?g|png|webp)$/i.test(file.name)) {
    throw new Error(`“${file.name}” isn’t a JPG, JPEG, PNG or WEBP image.`);
  }
  if (file.size > MAX_IMAGE_INPUT) throw new Error(`“${file.name}” is larger than 40 MB.`);
  onStage('compressing', 0);
  const img = await compressImage(file);
  const path = `${folder}/${newId()}.${img.ext}`;
  onStage('uploading', 0);
  await uploadWithProgress(path, img.blob, (p) => onStage('uploading', p));
  const localUrl = URL.createObjectURL(img.blob);
  primeMediaUrl(path, localUrl);
  return { path, width: img.width, height: img.height, localUrl };
}

export async function uploadAudio(file: File, onProgress: (pct: number) => void): Promise<{ path: string; localUrl: string }> {
  const okType = ACCEPTED_AUDIO_TYPES.includes(file.type) || /\.(mp3|m4a|aac|ogg|wav|webm)$/i.test(file.name);
  if (!okType) throw new Error('Please choose an MP3, M4A, AAC, OGG or WAV audio file.');
  if (file.size > MAX_AUDIO) throw new Error('Audio files must be 20 MB or smaller.');
  const ext = (file.name.split('.').pop() || 'mp3').toLowerCase();
  const path = `music/${newId()}.${ext}`;
  await uploadWithProgress(path, file, onProgress);
  const localUrl = URL.createObjectURL(file);
  primeMediaUrl(path, localUrl);
  return { path, localUrl };
}

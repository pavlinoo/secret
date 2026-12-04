import { useRef, useState } from 'react';
import type { Photo } from '../../lib/types';
import { DEFAULT_PHOTO_TEXTS } from '../../lib/defaults';
import { newId } from '../../lib/media';
import { uploadImage } from '../upload';
import { Btn, Card, NAME_HINT } from '../ui';
import { ArrowDown, ArrowUp, Camera, Grip, Refresh, Trash, Upload } from '../../components/Icons';
import type { EditorProps } from './TextEditors';

interface Pending {
  id: string;
  name: string;
  preview: string;
  stage: 'compressing' | 'uploading' | 'error';
  pct: number;
  error?: string;
}

const ACCEPT = 'image/jpeg,image/jpg,image/png,image/webp,.jpg,.jpeg,.png,.webp';

export function PhotoManager({
  c,
  set,
  media,
  onMedia,
}: EditorProps & { media: Record<string, string>; onMedia: (path: string, url: string) => void }) {
  const [pending, setPending] = useState<Pending[]>([]);
  const [dragFrom, setDragFrom] = useState<number | null>(null);
  const [dragOver, setDragOver] = useState<number | null>(null);
  const [dropActive, setDropActive] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const replaceRef = useRef<HTMLInputElement>(null);
  const replaceTarget = useRef<string | null>(null);
  const [replacing, setReplacing] = useState<{ id: string; pct: number } | null>(null);

  const patchPhoto = (id: string, p: Partial<Photo>) =>
    set((x) => ({ ...x, photos: x.photos.map((ph) => (ph.id === id ? { ...ph, ...p } : ph)) }));

  const updatePending = (id: string, p: Partial<Pending>) =>
    setPending((list) => list.map((it) => (it.id === id ? { ...it, ...p } : it)));

  const addFiles = (files: FileList | File[]) => {
    Array.from(files).forEach((file) => {
      const id = newId();
      const preview = URL.createObjectURL(file);
      setPending((l) => [...l, { id, name: file.name, preview, stage: 'compressing', pct: 0 }]);
      uploadImage(file, 'photos', (stage, pct) => updatePending(id, { stage, pct }))
        .then((up) => {
          onMedia(up.path, up.localUrl);
          set((x) => {
            const d = DEFAULT_PHOTO_TEXTS[x.photos.length] ?? { title: 'A little moment', caption: '' };
            const photo: Photo = {
              id,
              path: up.path,
              title: d.title,
              caption: d.caption,
              date: '',
              location: '',
              width: up.width,
              height: up.height,
            };
            return { ...x, photos: [...x.photos, photo] };
          });
          setPending((l) => l.filter((it) => it.id !== id));
          URL.revokeObjectURL(preview);
        })
        .catch((e: Error) => updatePending(id, { stage: 'error', error: e.message }));
    });
  };

  const replace = (file: File) => {
    const target = replaceTarget.current;
    if (!target) return;
    setReplacing({ id: target, pct: 0 });
    uploadImage(file, 'photos', (_s, pct) => setReplacing({ id: target, pct }))
      .then((up) => {
        onMedia(up.path, up.localUrl);
        patchPhoto(target, { path: up.path, width: up.width, height: up.height });
      })
      .catch((e: Error) => window.alert(e.message))
      .finally(() => setReplacing(null));
  };

  const move = (from: number, to: number) => {
    if (from === to || to < 0 || to >= c.photos.length) return;
    set((x) => {
      const list = [...x.photos];
      const [it] = list.splice(from, 1);
      list.splice(to, 0, it);
      return { ...x, photos: list };
    });
  };

  return (
    <div className="space-y-5">
      <Card
        title="Your memories"
        description={
          <>
            Upload your own photos (JPG, PNG, WEBP). 5 is the classic number, but you can add more. Large photos are compressed
            automatically. {NAME_HINT}
          </>
        }
      >
        <div
          onDragOver={(e) => {
            if (dragFrom !== null) return;
            e.preventDefault();
            setDropActive(true);
          }}
          onDragLeave={() => setDropActive(false)}
          onDrop={(e) => {
            if (dragFrom !== null) return;
            e.preventDefault();
            setDropActive(false);
            if (e.dataTransfer.files?.length) addFiles(e.dataTransfer.files);
          }}
          onClick={() => fileRef.current?.click()}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-9 text-center transition ${
            dropActive ? 'border-rose-400 bg-rose-50' : 'border-rose-200 bg-rose-50/40 hover:bg-rose-50'
          }`}
        >
          <div className="grid h-12 w-12 place-items-center rounded-full bg-white text-rose-500 shadow-sm">
            <Upload size={22} />
          </div>
          <p className="mt-3 font-semibold text-stone-700">Drop photos here or tap to choose</p>
          <p className="mt-1 text-xs text-stone-400">From your computer or phone · {c.photos.length} uploaded</p>
          <input
            ref={fileRef}
            type="file"
            accept={ACCEPT}
            multiple
            hidden
            onChange={(e) => {
              if (e.target.files?.length) addFiles(e.target.files);
              e.target.value = '';
            }}
          />
        </div>

        {pending.length > 0 && (
          <ul className="space-y-2">
            {pending.map((p) => (
              <li key={p.id} className="flex items-center gap-3 rounded-xl border border-rose-100 p-2">
                <img src={p.preview} alt="" className="h-12 w-12 rounded-lg object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-stone-700">{p.name}</p>
                  {p.stage === 'error' ? (
                    <p className="text-xs text-red-500">{p.error}</p>
                  ) : (
                    <>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-rose-100">
                        <div
                          className="h-full rounded-full bg-rose-500 transition-all"
                          style={{ width: `${p.stage === 'compressing' ? 8 : Math.max(8, p.pct)}%` }}
                        />
                      </div>
                      <p className="mt-1 text-[11px] text-stone-400">
                        {p.stage === 'compressing' ? 'Optimizing…' : `Uploading ${p.pct}%`}
                      </p>
                    </>
                  )}
                </div>
                {p.stage === 'error' && (
                  <Btn variant="ghost" onClick={() => setPending((l) => l.filter((x) => x.id !== p.id))}>
                    Dismiss
                  </Btn>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>

      <input
        ref={replaceRef}
        type="file"
        accept={ACCEPT}
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) replace(f);
          e.target.value = '';
        }}
      />

      {c.photos.length === 0 && pending.length === 0 && (
        <div className="rounded-2xl border border-dashed border-rose-200 bg-white px-6 py-10 text-center text-stone-400">
          <Camera size={28} className="mx-auto text-rose-300" />
          <p className="mt-2 text-sm">No photos yet. Your first five will get the default captions — you can edit them all.</p>
        </div>
      )}

      <ol className="space-y-3">
        {c.photos.map((p, i) => (
          <li
            key={p.id}
            draggable
            onDragStart={(e) => {
              setDragFrom(i);
              e.dataTransfer.effectAllowed = 'move';
            }}
            onDragOver={(e) => {
              if (dragFrom === null) return;
              e.preventDefault();
              setDragOver(i);
            }}
            onDrop={(e) => {
              e.preventDefault();
              if (dragFrom !== null) move(dragFrom, i);
              setDragFrom(null);
              setDragOver(null);
            }}
            onDragEnd={() => {
              setDragFrom(null);
              setDragOver(null);
            }}
            className={`rounded-2xl border bg-white p-3 shadow-sm transition sm:p-4 ${
              dragOver === i && dragFrom !== i ? 'border-rose-400 ring-2 ring-rose-200' : 'border-rose-100'
            } ${dragFrom === i ? 'opacity-50' : ''}`}
          >
            <div className="flex gap-3 sm:gap-4">
              <div className="flex shrink-0 flex-col items-center gap-1">
                <span className="cursor-grab rounded p-1 text-stone-300 hover:text-stone-500 active:cursor-grabbing" title="Drag to reorder">
                  <Grip size={18} />
                </span>
                <span className="text-xs font-bold text-rose-400">{i + 1}</span>
                <button type="button" aria-label="Move up" disabled={i === 0} onClick={() => move(i, i - 1)} className="rounded p-1 text-stone-400 hover:bg-rose-50 disabled:opacity-30">
                  <ArrowUp size={14} />
                </button>
                <button type="button" aria-label="Move down" disabled={i === c.photos.length - 1} onClick={() => move(i, i + 1)} className="rounded p-1 text-stone-400 hover:bg-rose-50 disabled:opacity-30">
                  <ArrowDown size={14} />
                </button>
              </div>

              <div className="relative h-32 w-24 shrink-0 overflow-hidden rounded-xl bg-rose-50 sm:h-40 sm:w-32">
                {media[p.path] && <img src={media[p.path]} alt="" className="h-full w-full object-cover" />}
                {replacing?.id === p.id && (
                  <div className="absolute inset-0 grid place-items-center bg-white/80 text-xs font-semibold text-rose-600">
                    {replacing.pct}%
                  </div>
                )}
              </div>

              <div className="grid min-w-0 flex-1 gap-2.5">
                <input className="admin-input font-semibold" placeholder="Title" value={p.title} onChange={(e) => patchPhoto(p.id, { title: e.target.value })} />
                <textarea className="admin-input resize-y" rows={2} placeholder="Caption" value={p.caption} onChange={(e) => patchPhoto(p.id, { caption: e.target.value })} />
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <input className="admin-input" placeholder="Date (e.g. 14 Feb 2026)" value={p.date} onChange={(e) => patchPhoto(p.id, { date: e.target.value })} />
                  <input className="admin-input" placeholder="Location" value={p.location} onChange={(e) => patchPhoto(p.id, { location: e.target.value })} />
                </div>
                <div className="flex flex-wrap gap-2">
                  <Btn
                    variant="soft"
                    disabled={!!replacing}
                    onClick={() => {
                      replaceTarget.current = p.id;
                      replaceRef.current?.click();
                    }}
                  >
                    <Refresh size={15} /> Replace
                  </Btn>
                  <Btn
                    variant="danger"
                    onClick={() => {
                      if (window.confirm('Remove this photo from the website?')) {
                        set((x) => ({ ...x, photos: x.photos.filter((ph) => ph.id !== p.id) }));
                      }
                    }}
                  >
                    <Trash size={15} /> Delete
                  </Btn>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

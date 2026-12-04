import { useEffect, useRef, useState } from 'react';
import type { SiteContent } from '../lib/types';
import { fill } from '../lib/defaults';
import { Calendar, ChevronLeft, ChevronRight, Close, Pin } from '../components/Icons';

export function Lightbox({
  c,
  media,
  index,
  onIndex,
  onClose,
}: {
  c: SiteContent;
  media: Record<string, string>;
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const n = c.photos.length;
  const [dir, setDir] = useState<'left' | 'right'>('right');
  const touchX = useRef<number | null>(null);
  const p = c.photos[index];

  const go = (delta: number) => {
    if (n < 2) return;
    setDir(delta > 0 ? 'right' : 'left');
    onIndex((index + delta + n) % n);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!p) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={p.title}
      className="lb-in absolute inset-0 z-[60] flex flex-col items-center justify-center px-4 py-6 backdrop-blur-md"
      style={{ background: 'color-mix(in srgb, var(--c-accent) 72%, black 20%)' }}
      onClick={onClose}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        touchX.current = null;
      }}
    >
      <div className="absolute top-4 left-5 text-sm font-medium tracking-widest text-white/70">
        {index + 1} / {n}
      </div>
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute top-3 right-3 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
      >
        <Close size={22} />
      </button>

      <figure
        key={p.id}
        className={`${dir === 'right' ? 'photo-in-right' : 'photo-in-left'} flex max-h-full w-full max-w-3xl flex-col items-center`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="rounded-sm bg-white p-2.5 pb-3 shadow-2xl @xl:p-3">
          <img
            src={media[p.path]}
            alt={p.title}
            className="max-h-[62vh] w-auto max-w-full object-contain"
            style={{ maxHeight: 'min(62vh, 640px)' }}
          />
        </div>
        <figcaption className="mt-5 max-w-xl text-center text-white">
          <p className="font-letter text-3xl">{fill(p.title, c)}</p>
          {p.caption && <p className="mt-1.5 text-[0.95rem] text-white/85">{fill(p.caption, c)}</p>}
          {(p.date || p.location) && (
            <div className="mt-3 flex flex-wrap justify-center gap-4 text-xs text-white/65">
              {p.date && (
                <span className="inline-flex items-center gap-1">
                  <Calendar size={13} /> {p.date}
                </span>
              )}
              {p.location && (
                <span className="inline-flex items-center gap-1">
                  <Pin size={13} /> {p.location}
                </span>
              )}
            </div>
          )}
        </figcaption>
      </figure>

      {n > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous photo"
            onClick={(e) => {
              e.stopPropagation();
              go(-1);
            }}
            className="absolute top-1/2 left-2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/25 @xl:left-5"
          >
            <ChevronLeft size={26} />
          </button>
          <button
            type="button"
            aria-label="Next photo"
            onClick={(e) => {
              e.stopPropagation();
              go(1);
            }}
            className="absolute top-1/2 right-2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/25 @xl:right-5"
          >
            <ChevronRight size={26} />
          </button>
        </>
      )}
    </div>
  );
}

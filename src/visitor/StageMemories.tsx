import { useState } from 'react';
import type { Photo, SiteContent } from '../lib/types';
import { fill } from '../lib/defaults';
import { Calendar, Camera, HeartShape, Pin } from '../components/Icons';

const TILTS = [-3, 2.2, -1.6, 2.8, -2.4, 1.4, -2, 3];

function Meta({ p }: { p: Photo }) {
  if (!p.date && !p.location) return null;
  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.72rem] text-accent/60">
      {p.date && (
        <span className="inline-flex items-center gap-1">
          <Calendar size={12} /> {p.date}
        </span>
      )}
      {p.location && (
        <span className="inline-flex items-center gap-1">
          <Pin size={12} /> {p.location}
        </span>
      )}
    </div>
  );
}

function Img({ src, alt, className, style }: { src?: string; alt: string; className: string; style?: React.CSSProperties }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className={`relative overflow-hidden bg-secondary/25 ${className}`} style={style}>
      {!loaded && <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-white/40 to-secondary/30" />}
      {src && (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          className={`h-full w-full object-cover transition duration-700 ${loaded ? 'scale-100 opacity-100' : 'scale-105 opacity-0'}`}
        />
      )}
    </div>
  );
}

function Gallery({
  c,
  media,
  onOpen,
}: {
  c: SiteContent;
  media: Record<string, string>;
  onOpen: (i: number) => void;
}) {
  const layout = c.design.galleryLayout;

  if (layout === 'grid') {
    return (
      <div className="grid grid-cols-1 gap-5 @xl:grid-cols-2 @5xl:grid-cols-3">
        {c.photos.map((p, i) => (
          <button
            key={p.id}
            type="button"
            onClick={() => onOpen(i)}
            className="fade-in-up group relative overflow-hidden rounded-3xl text-left shadow-[0_20px_40px_-22px_var(--c-accent)]"
            style={{ animationDelay: `${0.1 + i * 0.1}s` }}
          >
            <Img src={media[p.path]} alt={p.title} className="aspect-[4/5] transition duration-500 group-hover:scale-[1.03]" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 via-black/25 to-transparent p-5 pt-16 text-white">
              <p className="font-heading text-xl">{fill(p.title, c)}</p>
              {p.caption && <p className="mt-1 text-sm text-white/85">{fill(p.caption, c)}</p>}
              {(p.date || p.location) && (
                <p className="mt-2 text-xs text-white/70">{[p.date, p.location].filter(Boolean).join(' · ')}</p>
              )}
            </div>
          </button>
        ))}
      </div>
    );
  }

  if (layout === 'scrapbook') {
    return (
      <div className="columns-1 gap-8 @xl:columns-2 @5xl:columns-3">
        {c.photos.map((p, i) => (
          <button
            key={p.id}
            type="button"
            onClick={() => onOpen(i)}
            className="fade-in-up polaroid relative mb-10 block w-full break-inside-avoid rounded-sm text-left"
            style={{ transform: `rotate(${TILTS[i % TILTS.length] * 0.6}deg)`, animationDelay: `${0.1 + i * 0.1}s` }}
          >
            <span className="washi" />
            <Img
              src={media[p.path]}
              alt={p.title}
              className="w-full"
              style={{ aspectRatio: p.width && p.height ? `${p.width} / ${p.height}` : '4 / 5' }}
            />
            <div className="px-1 pt-3">
              <p className="font-letter text-2xl leading-tight text-accent">{fill(p.title, c)}</p>
              {p.caption && <p className="mt-1 text-sm leading-relaxed text-accent/75">{fill(p.caption, c)}</p>}
              <Meta p={p} />
            </div>
          </button>
        ))}
      </div>
    );
  }

  // polaroid (default)
  return (
    <div className="flex flex-wrap justify-center gap-x-8 gap-y-12">
      {c.photos.map((p, i) => (
        <button
          key={p.id}
          type="button"
          onClick={() => onOpen(i)}
          className="fade-in-up polaroid relative w-[min(290px,82cqw)] text-left"
          style={{ transform: `rotate(${TILTS[i % TILTS.length]}deg)`, animationDelay: `${0.1 + i * 0.12}s` }}
        >
          <Img src={media[p.path]} alt={p.title} className="aspect-[4/5] w-full" />
          <div className="px-1 pt-3">
            <p className="font-letter text-[1.6rem] leading-tight text-accent">{fill(p.title, c)}</p>
            {p.caption && <p className="mt-1 text-sm leading-relaxed text-accent/75">{fill(p.caption, c)}</p>}
            <Meta p={p} />
          </div>
        </button>
      ))}
    </div>
  );
}

function EmptyState({ c, isPreview }: { c: SiteContent; isPreview: boolean }) {
  if (isPreview) {
    return (
      <div className="flex flex-wrap justify-center gap-8">
        {Array.from({ length: 5 }, (_, i) => (
          <div
            key={i}
            className="polaroid flex w-[min(240px,80cqw)] flex-col"
            style={{ transform: `rotate(${TILTS[i]}deg)` }}
          >
            <div className="grid aspect-[4/5] place-items-center rounded-sm border-2 border-dashed border-secondary bg-secondary/10 text-primary/70">
              <div className="flex flex-col items-center gap-2 px-4 text-center">
                <Camera size={30} />
                <span className="text-sm font-semibold">Photo {i + 1}</span>
                <span className="text-xs text-accent/60">Upload it in Admin → Photos</span>
              </div>
            </div>
            <div className="h-10" />
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="glass-card mx-auto flex max-w-lg flex-col items-center rounded-3xl px-8 py-12 text-center">
      <div className="relative mb-6 h-28 w-40">
        {[-8, 6].map((r, i) => (
          <div
            key={i}
            className="polaroid absolute top-0 left-1/2 h-28 w-24"
            style={{ transform: `translateX(${i ? '-10%' : '-90%'}) rotate(${r}deg)` }}
          >
            <div className="grid h-full place-items-center bg-secondary/20">
              <HeartShape size={26} className="text-primary/60" />
            </div>
          </div>
        ))}
      </div>
      <p className="font-letter text-2xl leading-snug text-accent">{fill(c.memories.emptyStateText, c)}</p>
    </div>
  );
}

export function StageMemories({
  c,
  media,
  isPreview,
  onOpen,
  onNext,
}: {
  c: SiteContent;
  media: Record<string, string>;
  isPreview: boolean;
  onOpen: (i: number) => void;
  onNext: () => void;
}) {
  return (
    <section className="mx-auto w-full max-w-6xl px-5 py-14 @xl:py-20">
      <header className="mb-12 text-center @xl:mb-16">
        <h2 className="fade-in-up font-heading text-4xl text-accent @xl:text-5xl">{fill(c.memories.heading, c)}</h2>
        <p className="fade-in-up mt-3 text-base text-accent/70 @xl:text-lg" style={{ animationDelay: '0.15s' }}>
          {fill(c.memories.subtitle, c)}
        </p>
      </header>

      {c.photos.length ? <Gallery c={c} media={media} onOpen={onOpen} /> : <EmptyState c={c} isPreview={isPreview} />}

      <div className="mt-16 flex flex-col items-center text-center">
        <p className="fade-in-up font-letter text-3xl text-primary @xl:text-4xl">{fill(c.memories.closingLine, c)}</p>
        <button type="button" onClick={onNext} className="btn-love mt-8 rounded-full px-9 py-3.5 text-base font-semibold @xl:text-lg">
          {fill(c.memories.nextLabel, c)}
        </button>
      </div>
    </section>
  );
}

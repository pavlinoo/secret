import { useState } from 'react';
import type { SiteContent } from '../lib/types';
import { fill } from '../lib/defaults';
import { HeartShape } from '../components/Icons';

export function StagePromises({ c, onNext }: { c: SiteContent; onNext: () => void }) {
  const items = c.promises.items.filter((s) => s.trim());
  const [revealed, setRevealed] = useState(0);
  const done = revealed >= items.length;

  return (
    <section className="mx-auto flex min-h-full w-full max-w-2xl flex-col items-center px-5 py-14 @xl:py-20">
      <header className="mb-10 text-center">
        <HeartShape size={30} className="fade-in-up mx-auto mb-3 text-primary" />
        <h2 className="fade-in-up font-heading text-4xl text-accent @xl:text-5xl">{fill(c.promises.heading, c)}</h2>
        {c.promises.subtitle && (
          <p className="fade-in-up mt-3 text-accent/70" style={{ animationDelay: '0.15s' }}>
            {fill(c.promises.subtitle, c)}
          </p>
        )}
      </header>

      <ol className="flex w-full flex-col gap-4">
        {items.slice(0, revealed).map((text, i) => (
          <li
            key={i}
            className="card-reveal glass-card relative flex items-center gap-5 overflow-hidden rounded-3xl px-5 py-5 @xl:px-7"
          >
            <HeartShape size={110} className="pointer-events-none absolute -right-6 -bottom-8 rotate-12 text-secondary/25" />
            <span className="relative grid h-12 w-12 shrink-0 place-items-center">
              <HeartShape size={48} className="absolute text-primary" />
              <span className="relative -mt-1 font-heading text-base font-bold text-white">{i + 1}</span>
            </span>
            <p className="relative font-heading text-lg leading-snug text-accent italic @xl:text-xl">{fill(text, c)}</p>
          </li>
        ))}

        {!done && (
          <li key={`sealed-${revealed}`} className="fade-in-up">
            <button
              type="button"
              onClick={() => setRevealed((r) => r + 1)}
              className="group flex w-full items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-secondary bg-white/40 px-6 py-6 text-primary transition hover:bg-white/70"
            >
              <HeartShape size={22} className="heartbeat" />
              <span className="font-semibold">{fill(c.promises.revealLabel, c)}</span>
              <span className="text-sm text-accent/50">
                {revealed + 1} / {items.length}
              </span>
            </button>
          </li>
        )}
      </ol>

      {done && (
        <button
          type="button"
          onClick={onNext}
          className="fade-in-up btn-love mt-12 rounded-full px-9 py-3.5 text-base font-semibold @xl:text-lg"
          style={{ animationDelay: '0.5s' }}
        >
          {fill(c.promises.buttonLabel, c)}
        </button>
      )}
    </section>
  );
}

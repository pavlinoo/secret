import { useEffect, useState } from 'react';
import type { SiteContent } from '../lib/types';
import { fill } from '../lib/defaults';
import { HeartShape } from '../components/Icons';

export function StageLetter({ c, onRestart }: { c: SiteContent; onRestart: () => void }) {
  const [opened, setOpened] = useState(false);
  const [showLetter, setShowLetter] = useState(false);

  useEffect(() => {
    if (!opened) return;
    const t = setTimeout(() => setShowLetter(true), 1500);
    return () => clearTimeout(t);
  }, [opened]);

  return (
    <section className="mx-auto flex min-h-full w-full max-w-3xl flex-col items-center px-5 py-14 @xl:py-20">
      <h2 className="fade-in-up mb-10 text-center font-heading text-4xl text-accent @xl:text-5xl">{fill(c.letter.heading, c)}</h2>

      {!showLetter ? (
        <div className="fade-in-up flex flex-col items-center pt-10" style={{ animationDelay: '0.2s' }}>
          <div
            role="button"
            tabIndex={0}
            aria-label="Open the envelope"
            onClick={() => setOpened(true)}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setOpened(true)}
            className={`envelope ${opened ? 'open' : 'gentle-bob'}`}
          >
            <div className="envelope-back" />
            <div className="envelope-letter">
              <div className="mx-auto mt-5 h-1.5 w-1/2 rounded bg-secondary/50" />
              <div className="mx-auto mt-3 h-1.5 w-2/3 rounded bg-secondary/40" />
              <div className="mx-auto mt-3 h-1.5 w-3/5 rounded bg-secondary/30" />
            </div>
            <div className="envelope-pocket" />
            <div className="envelope-flap" />
            <div className="envelope-seal">
              <div className="grid h-14 w-14 place-items-center rounded-full bg-primary shadow-[0_6px_14px_-4px_var(--c-accent)] ring-4 ring-primary/30">
                <HeartShape size={26} className="text-white/95" />
              </div>
            </div>
          </div>
          <p className={`mt-10 text-sm text-accent/70 transition ${opened ? 'opacity-0' : 'opacity-100'}`}>
            {fill(c.letter.envelopeHint, c)}
          </p>
        </div>
      ) : (
        <>
          <article className="fade-in-up letter-paper relative w-full rounded-md px-7 pt-[72px] pb-[36px] @xl:px-14">
            <HeartShape size={22} className="absolute top-5 right-6 rotate-12 text-primary/70" />
            <p className="font-letter text-[1.55rem] leading-[36px] whitespace-pre-line text-accent @xl:text-[1.75rem]">
              {fill(c.letter.body, c)}
            </p>
          </article>

          <div className="relative mt-14 flex flex-col items-center text-center">
            {[-90, -50, 50, 90].map((x, i) => (
              <HeartShape
                key={i}
                size={14 + (i % 2) * 6}
                className="gentle-bob absolute -top-9 text-secondary"
                style={{ left: `calc(50% + ${x}px)`, animationDelay: `${i * 0.6}s` }}
              />
            ))}
            <p className="fade-in-up font-heading text-3xl text-primary @xl:text-4xl" style={{ animationDelay: '0.6s' }}>
              {fill(c.letter.closingLine, c)}
            </p>
            <button
              type="button"
              onClick={onRestart}
              className="fade-in-up btn-soft mt-10 rounded-full px-6 py-2.5 text-sm font-semibold"
              style={{ animationDelay: '1s' }}
            >
              {fill(c.letter.restartLabel, c)}
            </button>
          </div>
        </>
      )}
    </section>
  );
}

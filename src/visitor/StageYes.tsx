import type { SiteContent } from '../lib/types';
import { fill } from '../lib/defaults';
import { HeartShape } from '../components/Icons';

export function StageYes({ c, onNext }: { c: SiteContent; onNext: () => void }) {
  const ring = Array.from({ length: 10 }, (_, i) => i);
  return (
    <section className="flex min-h-full flex-col items-center justify-center px-6 py-16 text-center">
      <div className="fade-in-up relative mb-8 grid h-44 w-44 place-items-center">
        {ring.map((i) => {
          const a = (i / ring.length) * Math.PI * 2;
          return (
            <span
              key={i}
              className="gentle-bob absolute"
              style={{
                left: `calc(50% + ${Math.cos(a) * 78}px - 9px)`,
                top: `calc(50% + ${Math.sin(a) * 78}px - 9px)`,
                animationDelay: `${i * 0.25}s`,
                color: i % 2 ? 'var(--c-secondary)' : 'var(--c-primary)',
              }}
            >
              <HeartShape size={18} />
            </span>
          );
        })}
        <HeartShape size={110} className="heartbeat text-primary drop-shadow-[0_16px_30px_var(--c-secondary)]" />
      </div>

      <h1 className="fade-in-up font-heading text-4xl text-primary @xl:text-6xl" style={{ animationDelay: '0.15s' }}>
        {fill(c.yes.heading, c)}
      </h1>
      <p className="fade-in-up mt-4 max-w-lg text-lg text-accent/80 @xl:text-xl" style={{ animationDelay: '0.3s' }}>
        {fill(c.yes.subtext, c)}
      </p>

      <div
        className="fade-in-up glass-card relative mt-9 max-w-xl rounded-3xl px-7 py-8 text-left @xl:px-10"
        style={{ animationDelay: '0.5s' }}
      >
        <HeartShape size={26} className="absolute -top-3 -left-3 rotate-[-12deg] text-secondary" />
        <p className="font-letter text-[1.6rem] leading-snug whitespace-pre-line text-accent @xl:text-[1.8rem]">
          {fill(c.yes.message, c)}
        </p>
      </div>

      <button
        type="button"
        onClick={onNext}
        className="fade-in-up btn-love mt-10 rounded-full px-9 py-3.5 text-base font-semibold @xl:text-lg"
        style={{ animationDelay: '0.75s' }}
      >
        {fill(c.yes.continueLabel, c)}
      </button>
    </section>
  );
}

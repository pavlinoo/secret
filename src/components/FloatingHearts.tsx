import { useMemo } from 'react';
import type { HeartIntensity } from '../lib/types';
import { HeartShape, Sparkle } from './Icons';

const COUNTS: Record<HeartIntensity, number> = { off: 0, subtle: 9, normal: 18, lots: 32 };

// Deterministic pseudo-random so hearts don't jump around on re-render
function rand(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

export function FloatingHearts({
  intensity,
  sparkles,
}: {
  intensity: HeartIntensity;
  sparkles: boolean;
}) {
  const hearts = useMemo(
    () =>
      Array.from({ length: COUNTS[intensity] }, (_, i) => {
        const r = (k: number) => rand(i * 7 + k);
        return {
          left: `${r(1) * 100}%`,
          size: 10 + r(2) * 22,
          dur: `${11 + r(3) * 12}s`,
          delay: `${-r(4) * 22}s`,
          drift: `${(r(5) - 0.5) * 120}px`,
          opacity: 0.25 + r(6) * 0.45,
          color: r(7) > 0.55 ? 'var(--c-primary)' : 'var(--c-secondary)',
        };
      }),
    [intensity],
  );

  const stars = useMemo(
    () =>
      sparkles
        ? Array.from({ length: 14 }, (_, i) => {
            const r = (k: number) => rand(i * 13 + k + 100);
            return {
              left: `${r(1) * 100}%`,
              top: `${r(2) * 100}%`,
              size: 8 + r(3) * 10,
              dur: `${2.5 + r(4) * 3}s`,
              delay: `${-r(5) * 5}s`,
            };
          })
        : [],
    [sparkles],
  );

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {stars.map((s, i) => (
        <span
          key={`s${i}`}
          className="sparkle"
          style={{ left: s.left, top: s.top, color: 'white', ['--dur' as string]: s.dur, ['--delay' as string]: s.delay }}
        >
          <Sparkle size={s.size} />
        </span>
      ))}
      {hearts.map((h, i) => (
        <span
          key={i}
          className="floating-heart"
          style={{
            left: h.left,
            color: h.color,
            ['--dur' as string]: h.dur,
            ['--delay' as string]: h.delay,
            ['--drift' as string]: h.drift,
            ['--o' as string]: h.opacity,
          }}
        >
          <HeartShape size={h.size} />
        </span>
      ))}
    </div>
  );
}

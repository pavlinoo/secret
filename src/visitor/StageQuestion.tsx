import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { SiteContent } from '../lib/types';
import { fill } from '../lib/defaults';
import { HeartShape, Sparkle } from '../components/Icons';

const ESCAPE_RADIUS = 120;

interface Pos {
  x: number;
  y: number;
}

export function DefaultIllustration() {
  return (
    <div className="gentle-bob relative grid h-36 w-36 place-items-center rounded-full bg-white/70 shadow-[0_20px_50px_-20px_var(--c-primary)] ring-8 ring-white/60 @xl:h-40 @xl:w-40">
      <HeartShape size={78} className="text-primary heartbeat" />
      <HeartShape size={30} className="absolute top-6 right-5 rotate-12 text-secondary" />
      <Sparkle size={16} className="absolute top-5 left-7 text-secondary" />
      <Sparkle size={11} className="absolute bottom-7 left-6 text-primary/70" />
      <Sparkle size={13} className="absolute right-7 bottom-6 text-secondary" />
    </div>
  );
}

export function StageQuestion({
  c,
  heroUrl,
  onYes,
}: {
  c: SiteContent;
  heroUrl?: string;
  onYes: () => void;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const noRef = useRef<HTMLButtonElement>(null);
  const yesRef = useRef<HTMLButtonElement>(null);
  const slotRef = useRef<HTMLSpanElement>(null);

  const [pos, setPos] = useState<Pos | null>(null);
  const [moved, setMoved] = useState(false);
  const [bubble, setBubble] = useState<{ text: string; key: number } | null>(null);
  const lastMsg = useRef(-1);
  const lastTouchMove = useRef(0);
  const q = c.question;

  // Park the NO button in its slot next to YES until it starts escaping
  const placeInSlot = useCallback(() => {
    const box = boxRef.current;
    const slot = slotRef.current;
    if (!box || !slot) return;
    // offsetLeft/Top ignore CSS transforms (entrance animations, preview scaling)
    let x = 0;
    let y = 0;
    let el: HTMLElement | null = slot;
    while (el && el !== box) {
      x += el.offsetLeft;
      y += el.offsetTop;
      el = el.offsetParent as HTMLElement | null;
    }
    setPos({ x, y });
  }, []);

  useLayoutEffect(() => {
    if (moved) return;
    placeInSlot();
    const ro = new ResizeObserver(() => placeInSlot());
    if (boxRef.current) ro.observe(boxRef.current);
    // fonts can shift the layout after load
    document.fonts?.ready.then(() => placeInSlot()).catch(() => undefined);
    return () => ro.disconnect();
  }, [moved, placeInSlot, q.noLabel, q.yesLabel, q.headline, q.subtext, heroUrl]);

  // If the container shrinks (rotation / resize), keep NO inside it
  useEffect(() => {
    if (!moved) return;
    const box = boxRef.current;
    if (!box) return;
    const ro = new ResizeObserver(() => {
      const no = noRef.current;
      if (!no) return;
      setPos((p) =>
        p
          ? {
              x: Math.min(p.x, Math.max(12, box.offsetWidth - no.offsetWidth - 12)),
              y: Math.min(p.y, Math.max(12, box.offsetHeight - no.offsetHeight - 12)),
            }
          : p,
      );
    });
    ro.observe(box);
    return () => ro.disconnect();
  }, [moved]);

  const showMessage = useCallback(() => {
    const list = q.noMessages.filter((m) => m.trim());
    if (!list.length) return;
    let i = Math.floor(Math.random() * list.length);
    if (list.length > 1 && i === lastMsg.current) i = (i + 1) % list.length;
    lastMsg.current = i;
    setBubble({ text: fill(list[i], c), key: Date.now() });
  }, [q.noMessages, c]);

  const escape = useCallback(
    (clientX?: number, clientY?: number) => {
      const box = boxRef.current;
      const no = noRef.current;
      if (!box || !no) return;
      // Work in the box's own (unscaled) pixel space
      const b = box.getBoundingClientRect();
      const k = b.width / box.offsetWidth || 1;
      const toLocal = (r: DOMRect) => ({
        left: (r.left - b.left) / k,
        top: (r.top - b.top) / k,
        width: r.width / k,
        height: r.height / k,
      });
      const n = toLocal(no.getBoundingClientRect());
      const yr = yesRef.current?.getBoundingClientRect();
      const y = yr ? toLocal(yr) : null;
      // Prefer empty space: avoid covering the picture & text when possible
      const avoid = Array.from(box.querySelectorAll<HTMLElement>('[data-avoid]')).map((e) => toLocal(e.getBoundingClientRect()));
      const hits = (cand: Pos, r: { left: number; top: number; width: number; height: number }, m = 8) =>
        cand.x < r.left + r.width + m && cand.x + n.width > r.left - m && cand.y < r.top + r.height + m && cand.y + n.height > r.top - m;
      const pad = 12;
      const maxX = Math.max(pad, box.offsetWidth - n.width - pad);
      const maxY = Math.max(pad, box.offsetHeight - n.height - pad);
      const px = clientX !== undefined ? (clientX - b.left) / k : n.left + n.width / 2;
      const py = clientY !== undefined ? (clientY - b.top) / k : n.top + n.height / 2;

      const good: Pos[] = [];
      const okay: Pos[] = [];
      let far: Pos = { x: pad, y: pad };
      let farD = -1;
      for (let i = 0; i < 80; i++) {
        const cand = { x: pad + Math.random() * (maxX - pad), y: pad + Math.random() * (maxY - pad) };
        if (y) {
          const yx = y.left;
          const yy = y.top;
          const m = 14;
          const overlapsYes =
            cand.x < yx + y.width + m && cand.x + n.width > yx - m && cand.y < yy + y.height + m && cand.y + n.height > yy - m;
          if (overlapsYes) continue;
        }
        const d = Math.hypot(cand.x + n.width / 2 - px, cand.y + n.height / 2 - py);
        if (d > farD) {
          farD = d;
          far = cand;
        }
        if (d > ESCAPE_RADIUS + 60) {
          if (avoid.some((r) => hits(cand, r))) okay.push(cand);
          else good.push(cand);
        }
      }
      const pool = good.length ? good : okay;
      const next = pool.length ? pool[Math.floor(Math.random() * pool.length)] : far;
      setMoved(true);
      setPos(next);
      showMessage();
    },
    [showMessage],
  );

  // Desktop: run away when the cursor gets within ~120px
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const no = noRef.current;
      if (!no) return;
      const r = no.getBoundingClientRect();
      const dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right);
      const dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom);
      if (Math.hypot(dx, dy) < ESCAPE_RADIUS) escape(e.clientX, e.clientY);
    };
    window.addEventListener('pointermove', onMove);
    return () => window.removeEventListener('pointermove', onMove);
  }, [escape]);

  return (
    <section className="flex min-h-full items-center justify-center px-4 py-10 @xl:py-16">
      <div
        ref={boxRef}
        className="glass-card relative flex min-h-[560px] w-full max-w-xl flex-col items-center rounded-[2rem] px-6 pt-10 pb-28 text-center @xl:min-h-[600px] @xl:px-12"
      >
        <div data-avoid className="fade-in-up">
          {heroUrl ? (
            <img
              src={heroUrl}
              alt=""
              className="gentle-bob h-36 w-36 rounded-full object-cover shadow-[0_20px_50px_-20px_var(--c-primary)] ring-8 ring-white/70 @xl:h-40 @xl:w-40"
            />
          ) : (
            <DefaultIllustration />
          )}
        </div>

        {c.settings.greeting.trim() && (
          <p className="fade-in-up mt-6 font-letter text-2xl text-primary" style={{ animationDelay: '0.1s' }}>
            {fill(c.settings.greeting, c)}
          </p>
        )}
        <p
          data-avoid
          className="fade-in-up mt-6 text-[0.72rem] font-semibold tracking-[0.32em] text-primary/80 uppercase"
          style={{ animationDelay: '0.15s' }}
        >
          {fill(q.eyebrow, c)}
        </p>
        <h1
          data-avoid
          className="fade-in-up mt-3 font-heading text-[2.35rem] leading-[1.1] text-accent @xl:text-5xl"
          style={{ animationDelay: '0.3s' }}
        >
          {fill(q.headline, c)}
        </h1>
        <p data-avoid className="fade-in-up mt-4 max-w-sm text-base text-accent/75 @xl:text-lg" style={{ animationDelay: '0.45s' }}>
          {fill(q.subtext, c)}
        </p>

        <div className="fade-in-up mt-9 flex items-center justify-center gap-4" style={{ animationDelay: '0.6s' }}>
          <button
            ref={yesRef}
            type="button"
            onClick={onYes}
            className="btn-love relative z-20 rounded-full px-9 py-3.5 text-lg font-semibold"
          >
            {fill(q.yesLabel, c)}
          </button>
          {/* invisible twin that reserves NO's starting spot */}
          <span ref={slotRef} aria-hidden className="invisible inline-block rounded-full px-8 py-3.5 text-lg font-semibold">
            {fill(q.noLabel, c)}
          </span>
        </div>

        <button
          ref={noRef}
          type="button"
          onPointerDown={(e) => {
            if (e.pointerType !== 'mouse') {
              e.preventDefault();
              lastTouchMove.current = Date.now();
              escape(e.clientX, e.clientY);
            }
          }}
          onClick={(e) => {
            e.preventDefault();
            if (Date.now() - lastTouchMove.current < 500) return;
            escape();
          }}
          className="btn-soft absolute z-10 rounded-full px-8 py-3.5 text-lg font-semibold whitespace-nowrap select-none"
          style={{
            left: pos?.x ?? 0,
            top: pos?.y ?? 0,
            opacity: pos ? 1 : 0,
            touchAction: 'none',
            transition: moved ? 'left 0.38s cubic-bezier(.3,1.4,.5,1), top 0.38s cubic-bezier(.3,1.4,.5,1)' : 'none',
          }}
        >
          {fill(q.noLabel, c)}
        </button>

        {bubble && (
          <div
            key={bubble.key}
            role="status"
            className="bubble-pop absolute bottom-7 left-1/2 z-30 rounded-full bg-white px-5 py-2.5 text-sm font-semibold whitespace-nowrap text-primary shadow-lg"
          >
            {bubble.text}
          </div>
        )}
      </div>
    </section>
  );
}

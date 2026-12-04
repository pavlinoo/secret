import { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  size: number;
  color: string;
  shape: 'heart' | 'rect' | 'circle';
  life: number;
}

function drawHeart(ctx: CanvasRenderingContext2D, s: number) {
  ctx.beginPath();
  ctx.moveTo(0, s * 0.3);
  ctx.bezierCurveTo(-s * 0.9, -s * 0.35, -s * 0.45, -s * 1, 0, -s * 0.45);
  ctx.bezierCurveTo(s * 0.45, -s * 1, s * 0.9, -s * 0.35, 0, s * 0.3);
  ctx.fill();
}

/**
 * Canvas confetti made of hearts, ribbons and dots. Change `fireKey`
 * to launch a new burst. Covers its positioned parent.
 */
export function Confetti({ fireKey, colors }: { fireKey: number; colors: string[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!fireKey) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      canvas.width = r.width * dpr;
      canvas.height = r.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const { width: W, height: H } = canvas.getBoundingClientRect();

    const parts: Particle[] = [];
    const count = reduce ? 40 : W < 500 ? 110 : 180;
    const shapes: Particle['shape'][] = ['heart', 'heart', 'rect', 'circle'];
    for (let i = 0; i < count; i++) {
      const fromLeft = i % 2 === 0;
      const burstCenter = i % 5 === 0;
      parts.push({
        x: burstCenter ? W / 2 : fromLeft ? -10 : W + 10,
        y: burstCenter ? H * 0.45 : H * (0.55 + Math.random() * 0.3),
        vx: burstCenter ? (Math.random() - 0.5) * 12 : (fromLeft ? 1 : -1) * (4 + Math.random() * 9),
        vy: burstCenter ? -Math.random() * 12 - 2 : -(9 + Math.random() * 10),
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.25,
        size: 6 + Math.random() * 9,
        color: colors[i % colors.length],
        shape: shapes[i % shapes.length],
        life: 0,
      });
    }

    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      ctx.clearRect(0, 0, W, H);
      let alive = 0;
      for (const p of parts) {
        p.life++;
        p.vy += 0.22;
        p.vx *= 0.99;
        p.vy *= 0.99;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        if (p.y < H + 40) alive++;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, 1 - (t - start) / 6000);
        if (p.shape === 'heart') drawHeart(ctx, p.size);
        else if (p.shape === 'rect') ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      if (alive > 0 && t - start < 6000) raf = requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, W, H);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [fireKey, colors]);

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 z-40 h-full w-full" />;
}

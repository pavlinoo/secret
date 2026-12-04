import { useLayoutEffect, useRef, useState } from 'react';
import type { SiteContent, Stage } from '../lib/types';
import { STAGES } from '../lib/types';
import { Experience } from '../visitor/Experience';
import { Monitor, Phone } from '../components/Icons';

const DEVICES = {
  phone: { w: 390, h: 800 },
  desktop: { w: 1280, h: 820 },
};
const STAGE_LABEL: Record<Stage, string> = {
  question: '1 Question',
  yes: '2 Yes!',
  memories: '3 Memories',
  promises: '4 Promises',
  letter: '5 Letter',
};

/** Live, scaled preview of the draft — updates as you type. */
export function PreviewPane({
  content,
  media,
  stage,
  onStage,
}: {
  content: SiteContent;
  media: Record<string, string>;
  stage: Stage;
  onStage: (s: Stage) => void;
}) {
  const [device, setDevice] = useState<keyof typeof DEVICES>('phone');
  const wrapRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const dim = DEVICES[device];

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const fit = () => {
      const r = el.getBoundingClientRect();
      setScale(Math.min(1, (r.width - 24) / dim.w, (r.height - 24) / dim.h));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [dim.w, dim.h]);

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rose-100 px-4 py-2.5">
        <div className="flex flex-wrap gap-1">
          {STAGES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onStage(s)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                stage === s ? 'bg-rose-500 text-white' : 'text-stone-500 hover:bg-rose-50'
              }`}
            >
              {STAGE_LABEL[s]}
            </button>
          ))}
        </div>
        <div className="flex gap-1 rounded-lg bg-rose-50 p-0.5">
          {(['phone', 'desktop'] as const).map((d) => (
            <button
              key={d}
              type="button"
              aria-label={d}
              onClick={() => setDevice(d)}
              className={`rounded-md p-1.5 ${device === d ? 'bg-white text-rose-600 shadow-sm' : 'text-stone-400'}`}
            >
              {d === 'phone' ? <Phone size={16} /> : <Monitor size={16} />}
            </button>
          ))}
        </div>
      </div>
      <div ref={wrapRef} className="relative min-h-0 flex-1 overflow-hidden bg-[radial-gradient(circle_at_center,#fff1f4,#f5e8eb)]">
        <div
          className="absolute top-1/2 left-1/2 overflow-hidden rounded-[28px] border-[6px] border-stone-800 bg-white shadow-2xl"
          style={{
            width: dim.w,
            height: dim.h,
            transform: `translate(-50%, -50%) scale(${scale})`,
            borderRadius: device === 'phone' ? 36 : 14,
          }}
        >
          <Experience content={content} media={media} mode="preview" stage={stage} onStageChange={onStage} />
        </div>
      </div>
    </div>
  );
}

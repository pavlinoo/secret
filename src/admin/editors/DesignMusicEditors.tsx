import { useRef, useState } from 'react';
import type { GalleryLayout, HeartIntensity } from '../../lib/types';
import { BODY_FONTS, DEFAULT_CONTENT, HEADING_FONTS, LETTER_FONTS } from '../../lib/defaults';
import { THEME_PRESETS } from '../../lib/theme';
import { uploadAudio, uploadImage } from '../upload';
import { Btn, Card, ColorField, Segmented, Spinner, Toggle } from '../ui';
import { MusicOn, Trash, Upload } from '../../components/Icons';
import type { EditorProps } from './TextEditors';

type MediaProps = EditorProps & { media: Record<string, string>; onMedia: (path: string, url: string) => void };

function FontSelect({ label, value, options, onChange, sample }: {
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
  sample: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[0.8rem] font-semibold text-stone-600">{label}</span>
      <select className="admin-input" value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((f) => (
          <option key={f} value={f}>
            {f}
          </option>
        ))}
      </select>
      <span className="mt-2 block truncate text-2xl text-stone-700" style={{ fontFamily: `'${value}'` }}>
        {sample}
      </span>
    </label>
  );
}

export function DesignEditor({ c, set, media, onMedia }: MediaProps) {
  const d = c.design;
  const patch = (p: Partial<typeof d>) => set((x) => ({ ...x, design: { ...x.design, ...p } }));
  const heroInput = useRef<HTMLInputElement>(null);
  const [heroPct, setHeroPct] = useState<number | null>(null);
  const [heroErr, setHeroErr] = useState('');

  return (
    <div className="space-y-5">
      <Card title="Color theme" description="Pick a preset or fine-tune every color.">
        <div className="flex flex-wrap gap-2">
          {THEME_PRESETS.map((p) => (
            <button
              key={p.name}
              type="button"
              onClick={() => patch(p.colors)}
              className="flex items-center gap-2 rounded-xl border border-rose-100 bg-white px-3 py-2 text-sm font-medium text-stone-600 hover:border-rose-300"
            >
              <span className="flex -space-x-1">
                {[p.colors.primary, p.colors.secondary, p.colors.bgFrom].map((col) => (
                  <span key={col} className="h-4 w-4 rounded-full ring-2 ring-white" style={{ background: col }} />
                ))}
              </span>
              {p.name}
            </button>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <ColorField label="Primary (buttons, hearts)" value={d.primary} onChange={(v) => patch({ primary: v })} />
          <ColorField label="Secondary (soft pink)" value={d.secondary} onChange={(v) => patch({ secondary: v })} />
          <ColorField label="Text / burgundy" value={d.accent} onChange={(v) => patch({ accent: v })} />
          <ColorField label="Letter paper (cream)" value={d.cream} onChange={(v) => patch({ cream: v })} />
        </div>
        <p className="pt-1 text-[0.8rem] font-semibold text-stone-600">Background gradient</p>
        <div className="h-10 rounded-xl" style={{ background: `linear-gradient(90deg, ${d.bgFrom}, ${d.bgVia}, ${d.bgTo})` }} />
        <div className="grid gap-4 sm:grid-cols-3">
          <ColorField label="Start" value={d.bgFrom} onChange={(v) => patch({ bgFrom: v })} />
          <ColorField label="Middle" value={d.bgVia} onChange={(v) => patch({ bgVia: v })} />
          <ColorField label="End" value={d.bgTo} onChange={(v) => patch({ bgTo: v })} />
        </div>
      </Card>

      <Card title="Fonts">
        <div className="grid gap-5 sm:grid-cols-3">
          <FontSelect label="Headlines" value={d.headingFont} options={HEADING_FONTS} onChange={(v) => patch({ headingFont: v })} sample="Would u be mine?" />
          <FontSelect label="Body text" value={d.bodyFont} options={BODY_FONTS} onChange={(v) => patch({ bodyFont: v })} sample="Every little story" />
          <FontSelect label="Handwriting (letter)" value={d.letterFont} options={LETTER_FONTS} onChange={(v) => patch({ letterFont: v })} sample="With love, yours" />
        </div>
      </Card>

      <Card title="Hero image" description="Shown above the question. Without one, a little heart illustration is used.">
        <div className="flex flex-wrap items-center gap-4">
          <div className="grid h-24 w-24 place-items-center overflow-hidden rounded-full bg-rose-50 ring-4 ring-rose-100">
            {c.question.heroImagePath && media[c.question.heroImagePath] ? (
              <img src={media[c.question.heroImagePath]} alt="" className="h-full w-full object-cover" />
            ) : (
              <span className="text-xs text-stone-400">Default</span>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <Btn disabled={heroPct !== null} onClick={() => heroInput.current?.click()}>
              {heroPct !== null ? <><Spinner /> {heroPct}%</> : <><Upload size={15} /> Upload image</>}
            </Btn>
            {c.question.heroImagePath && (
              <Btn variant="danger" onClick={() => set((x) => ({ ...x, question: { ...x.question, heroImagePath: null } }))}>
                <Trash size={15} /> Use default
              </Btn>
            )}
          </div>
          <input
            ref={heroInput}
            type="file"
            hidden
            accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (!f) return;
              setHeroErr('');
              setHeroPct(0);
              uploadImage(f, 'hero', (_s, p) => setHeroPct(p))
                .then((up) => {
                  onMedia(up.path, up.localUrl);
                  set((x) => ({ ...x, question: { ...x.question, heroImagePath: up.path } }));
                })
                .catch((err: Error) => setHeroErr(err.message))
                .finally(() => setHeroPct(null));
            }}
          />
        </div>
        {heroErr && <p className="text-sm text-red-500">{heroErr}</p>}
      </Card>

      <Card title="Layout & animation">
        <Segmented<HeartIntensity>
          label="Floating hearts"
          value={d.heartIntensity}
          onChange={(v) => patch({ heartIntensity: v })}
          options={[
            { value: 'off', label: 'Off' },
            { value: 'subtle', label: 'Subtle' },
            { value: 'normal', label: 'Normal' },
            { value: 'lots', label: 'Lots ♡' },
          ]}
        />
        <Segmented<GalleryLayout>
          label="Gallery layout"
          value={d.galleryLayout}
          onChange={(v) => patch({ galleryLayout: v })}
          options={[
            { value: 'polaroid', label: 'Polaroid' },
            { value: 'scrapbook', label: 'Scrapbook' },
            { value: 'grid', label: 'Clean grid' },
          ]}
        />
        <Toggle label="Confetti when they say YES" checked={d.confetti} onChange={(v) => patch({ confetti: v })} />
        <Toggle label="Smooth page transitions" checked={d.pageTransitions} onChange={(v) => patch({ pageTransitions: v })} />
        <Toggle label="Sparkles in the background" checked={d.sparkles} onChange={(v) => patch({ sparkles: v })} />
      </Card>

      <div className="flex justify-end">
        <Btn
          variant="ghost"
          onClick={() => window.confirm('Reset colors, fonts and animations to the original romantic template?') && patch(DEFAULT_CONTENT.design)}
        >
          Reset design to default
        </Btn>
      </div>
    </div>
  );
}

export function MusicEditor({ c, set, media, onMedia }: MediaProps) {
  const m = c.music;
  const patch = (p: Partial<typeof m>) => set((x) => ({ ...x, music: { ...x.music, ...p } }));
  const input = useRef<HTMLInputElement>(null);
  const [pct, setPct] = useState<number | null>(null);
  const [err, setErr] = useState('');
  const url = m.path ? media[m.path] : undefined;

  return (
    <div className="space-y-5">
      <Card
        title="Background music"
        description="Optional. Only upload music you have the rights to use. Music never autoplays before the visitor interacts, and they always get a play/pause button."
      >
        <Toggle label="Enable background music" checked={m.enabled} onChange={(v) => patch({ enabled: v })} />

        <div className="rounded-xl border border-rose-100 bg-rose-50/40 p-4">
          {m.path ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-medium text-stone-700">
                <MusicOn size={16} className="text-rose-500" /> {m.fileName || 'Uploaded track'}
              </div>
              {url && <audio controls src={url} className="w-full" />}
            </div>
          ) : (
            <p className="text-sm text-stone-500">No audio uploaded yet.</p>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            <Btn disabled={pct !== null} onClick={() => input.current?.click()}>
              {pct !== null ? <><Spinner /> Uploading {pct}%</> : <><Upload size={15} /> {m.path ? 'Replace audio' : 'Upload audio'}</>}
            </Btn>
            {m.path && (
              <Btn variant="danger" onClick={() => patch({ path: null, fileName: '', enabled: false })}>
                <Trash size={15} /> Remove
              </Btn>
            )}
          </div>
          <input
            ref={input}
            type="file"
            hidden
            accept="audio/*,.mp3,.m4a,.aac,.ogg,.wav"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (!f) return;
              setErr('');
              setPct(0);
              uploadAudio(f, setPct)
                .then((up) => {
                  onMedia(up.path, up.localUrl);
                  patch({ path: up.path, fileName: f.name, enabled: true });
                })
                .catch((er: Error) => setErr(er.message))
                .finally(() => setPct(null));
            }}
          />
          {err && <p className="mt-2 text-sm text-red-500">{err}</p>}
        </div>

        <label className="block">
          <span className="mb-1.5 flex justify-between text-[0.8rem] font-semibold text-stone-600">
            Volume <span className="text-stone-400">{Math.round(m.volume * 100)}%</span>
          </span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={m.volume}
            onChange={(e) => patch({ volume: Number(e.target.value) })}
            className="w-full accent-rose-500"
          />
        </label>
        <Segmented<'tap' | 'button'>
          label="When should it start?"
          value={m.startOnInteraction ? 'tap' : 'button'}
          onChange={(v) => patch({ startOnInteraction: v === 'tap' })}
          options={[
            { value: 'tap', label: 'After their first tap / click' },
            { value: 'button', label: 'Only when they press ♪' },
          ]}
        />
        <Toggle label="Loop the song" checked={m.loop} onChange={(v) => patch({ loop: v })} />
      </Card>
    </div>
  );
}

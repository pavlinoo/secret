import type { ReactNode } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash } from '../components/Icons';

export function Card({ title, description, children, actions }: {
  title?: string;
  description?: ReactNode;
  children: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-rose-100 bg-white p-5 shadow-sm sm:p-6">
      {(title || actions) && (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            {title && <h3 className="text-base font-semibold text-stone-800">{title}</h3>}
            {description && <p className="mt-0.5 text-sm text-stone-500">{description}</p>}
          </div>
          {actions}
        </div>
      )}
      <div className="space-y-4">{children}</div>
    </section>
  );
}

export function Field({
  label,
  value,
  onChange,
  multiline,
  rows = 3,
  hint,
  placeholder,
  maxLength,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  multiline?: boolean;
  rows?: number;
  hint?: ReactNode;
  placeholder?: string;
  maxLength?: number;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[0.8rem] font-semibold text-stone-600">{label}</span>
      {multiline ? (
        <textarea
          className="admin-input resize-y leading-relaxed"
          rows={rows}
          value={value}
          placeholder={placeholder}
          maxLength={maxLength}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input
          className="admin-input"
          value={value}
          placeholder={placeholder}
          maxLength={maxLength}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
      {hint && <span className="mt-1 block text-xs text-stone-400">{hint}</span>}
    </label>
  );
}

export function Toggle({ label, checked, onChange, hint }: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  hint?: string;
}) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4">
      <span>
        <span className="block text-sm font-semibold text-stone-700">{label}</span>
        {hint && <span className="block text-xs text-stone-400">{hint}</span>}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition ${checked ? 'bg-rose-500' : 'bg-stone-300'}`}
      >
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? 'left-[22px]' : 'left-0.5'}`} />
      </button>
    </label>
  );
}

export function Segmented<T extends string>({ label, value, options, onChange }: {
  label: string;
  value: T;
  options: Array<{ value: T; label: string }>;
  onChange: (v: T) => void;
}) {
  return (
    <div>
      <span className="mb-1.5 block text-[0.8rem] font-semibold text-stone-600">{label}</span>
      <div className="inline-flex flex-wrap gap-1 rounded-xl bg-rose-50 p-1">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition ${
              value === o.value ? 'bg-white text-rose-600 shadow-sm' : 'text-stone-500 hover:text-stone-700'
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="flex items-center gap-3">
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 w-12 shrink-0 cursor-pointer rounded-lg border border-rose-100 bg-white p-1"
      />
      <span className="min-w-0">
        <span className="block text-[0.8rem] font-semibold text-stone-600">{label}</span>
        <input
          className="w-24 rounded border-none bg-transparent p-0 font-mono text-xs text-stone-400 uppercase outline-none"
          value={value}
          onChange={(e) => /^#[0-9a-f]{0,6}$/i.test(e.target.value) && onChange(e.target.value)}
        />
      </span>
    </label>
  );
}

export function Btn({
  children,
  onClick,
  variant = 'soft',
  disabled,
  type = 'button',
  className = '',
  title,
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'soft' | 'ghost' | 'danger';
  disabled?: boolean;
  type?: 'button' | 'submit';
  className?: string;
  title?: string;
}) {
  const styles = {
    primary: 'bg-rose-600 text-white hover:bg-rose-700 shadow-sm shadow-rose-200',
    soft: 'bg-white text-stone-700 border border-rose-100 hover:border-rose-200 hover:bg-rose-50',
    ghost: 'text-stone-500 hover:bg-rose-50 hover:text-stone-700',
    danger: 'bg-white text-red-600 border border-red-100 hover:bg-red-50',
  }[variant];
  return (
    <button
      type={type}
      title={title}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${styles} ${className}`}
    >
      {children}
    </button>
  );
}

/** Editable list of strings (NO messages, promises). */
export function ListEditor({
  label,
  items,
  onChange,
  addLabel,
  multiline,
  min = 1,
  max = 20,
  itemLabel,
}: {
  label: string;
  items: string[];
  onChange: (items: string[]) => void;
  addLabel: string;
  multiline?: boolean;
  min?: number;
  max?: number;
  itemLabel?: (i: number) => string;
}) {
  const set = (i: number, v: string) => onChange(items.map((x, j) => (j === i ? v : x)));
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  return (
    <div>
      <span className="mb-2 block text-[0.8rem] font-semibold text-stone-600">{label}</span>
      <div className="space-y-2">
        {items.map((it, i) => (
          <div key={i} className="flex items-start gap-2">
            <span className="mt-2.5 w-6 shrink-0 text-right text-xs font-semibold text-rose-300">{itemLabel ? itemLabel(i) : i + 1}</span>
            {multiline ? (
              <textarea className="admin-input resize-y" rows={2} value={it} onChange={(e) => set(i, e.target.value)} />
            ) : (
              <input className="admin-input" value={it} onChange={(e) => set(i, e.target.value)} />
            )}
            <div className="flex shrink-0 flex-col">
              <button type="button" aria-label="Move up" onClick={() => move(i, -1)} className="rounded p-1 text-stone-400 hover:bg-rose-50 hover:text-stone-700">
                <ArrowUp size={14} />
              </button>
              <button type="button" aria-label="Move down" onClick={() => move(i, 1)} className="rounded p-1 text-stone-400 hover:bg-rose-50 hover:text-stone-700">
                <ArrowDown size={14} />
              </button>
            </div>
            <button
              type="button"
              aria-label="Remove"
              disabled={items.length <= min}
              onClick={() => onChange(items.filter((_, j) => j !== i))}
              className="mt-1.5 rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-500 disabled:opacity-30"
            >
              <Trash size={16} />
            </button>
          </div>
        ))}
      </div>
      {items.length < max && (
        <Btn variant="ghost" className="mt-2 ml-6" onClick={() => onChange([...items, ''])}>
          <Plus size={16} /> {addLabel}
        </Btn>
      )}
    </div>
  );
}

export const NAME_HINT = (
  <>
    Tip: type <code className="rounded bg-rose-50 px-1 text-rose-500">{'{name}'}</code> to insert the recipient’s nickname.
  </>
);

export function Spinner({ className = '' }: { className?: string }) {
  return <span className={`inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent ${className}`} />;
}

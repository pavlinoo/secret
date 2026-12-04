import { useState } from 'react';
import type { SiteContent } from '../../lib/types';
import { supabase } from '../../lib/supabase';
import { cleanupUnusedMedia } from '../../lib/api';
import { Btn, Card, Field, ListEditor, NAME_HINT, Spinner } from '../ui';
import { Check, Link } from '../../components/Icons';

export interface EditorProps {
  c: SiteContent;
  set: (fn: (c: SiteContent) => SiteContent) => void;
}

function section<K extends keyof SiteContent>(set: EditorProps['set'], key: K) {
  return (p: Partial<SiteContent[K]>) =>
    set((c) => ({ ...c, [key]: { ...(c[key] as object), ...p } }) as SiteContent);
}

export function publicUrl() {
  return `${window.location.origin}/`;
}

export function CopyLink({ className = '' }: { className?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Btn
      className={className}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(publicUrl());
        } catch {
          window.prompt('Copy this link:', publicUrl());
        }
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      }}
    >
      {copied ? <Check size={16} /> : <Link size={16} />} {copied ? 'Copied!' : 'Copy public link'}
    </Btn>
  );
}

/* ---------------------------------------------------------------- */

export function SettingsEditor({ c, set, email }: EditorProps & { email: string }) {
  const s = section(set, 'settings');
  const [pw, setPw] = useState('');
  const [pwMsg, setPwMsg] = useState('');
  const [cleaning, setCleaning] = useState(false);
  const [cleanMsg, setCleanMsg] = useState('');

  return (
    <div className="space-y-5">
      <Card title="Website" description="The basics of your little website.">
        <Field label="Website title (browser tab)" value={c.settings.siteTitle} onChange={(v) => s({ siteTitle: v })} />
        <Field
          label="Recipient nickname"
          value={c.settings.recipientName}
          onChange={(v) => s({ recipientName: v })}
          placeholder="e.g. Sayang, Bubu, Nadia"
          hint={NAME_HINT}
        />
        <Field
          label="Opening greeting (above the question — leave empty to hide)"
          value={c.settings.greeting}
          onChange={(v) => s({ greeting: v })}
          placeholder="Hey {name},"
        />
        <Field label="Opening message (supporting text)" value={c.question.subtext} multiline rows={2}
          onChange={(v) => set((x) => ({ ...x, question: { ...x.question, subtext: v } }))} />
        <Field label="Footer text" value={c.settings.footerText} onChange={(v) => s({ footerText: v })} hint="Leave empty to hide the footer." />
      </Card>

      <Card title="Share" description="Send this link to the recipient. It only shows the PUBLISHED version — never your drafts.">
        <div className="flex flex-wrap items-center gap-3">
          <code className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{publicUrl()}</code>
          <CopyLink />
        </div>
      </Card>

      <Card title="Account" description={<>Signed in as <b>{email}</b></>}>
        <div className="flex flex-wrap items-end gap-3">
          <label className="min-w-[220px] flex-1">
            <span className="mb-1.5 block text-[0.8rem] font-semibold text-stone-600">New password</span>
            <input className="admin-input" type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} />
          </label>
          <Btn
            disabled={pw.length < 8}
            onClick={async () => {
              const { error } = await supabase.auth.updateUser({ password: pw });
              setPwMsg(error ? error.message : 'Password updated ✓');
              if (!error) setPw('');
            }}
          >
            Change password
          </Btn>
        </div>
        {pwMsg && <p className="text-sm text-stone-500">{pwMsg}</p>}
        <p className="text-xs text-stone-400">At least 8 characters.</p>
      </Card>

      <Card title="Storage clean-up" description="Deletes uploaded files that neither your draft nor the published site uses anymore. (Older history versions may lose those photos.)">
        <div className="flex items-center gap-3">
          <Btn
            disabled={cleaning}
            onClick={async () => {
              if (!window.confirm('Delete all unused uploaded files? This cannot be undone.')) return;
              setCleaning(true);
              setCleanMsg('');
              try {
                const n = await cleanupUnusedMedia(c);
                setCleanMsg(n ? `Deleted ${n} unused file${n > 1 ? 's' : ''}.` : 'Nothing to clean up — all tidy ✓');
              } catch (e) {
                setCleanMsg((e as Error).message);
              } finally {
                setCleaning(false);
              }
            }}
          >
            {cleaning && <Spinner />} Clean up unused files
          </Btn>
          {cleanMsg && <span className="text-sm text-stone-500">{cleanMsg}</span>}
        </div>
      </Card>
    </div>
  );
}

export function QuestionEditor({ c, set }: EditorProps) {
  const q = section(set, 'question');
  return (
    <div className="space-y-5">
      <Card title="Stage 1 · The question" description={NAME_HINT}>
        <Field label="Small heading" value={c.question.eyebrow} onChange={(v) => q({ eyebrow: v })} />
        <Field label="Main headline" value={c.question.headline} onChange={(v) => q({ headline: v })} />
        <Field label="Supporting text" value={c.question.subtext} multiline rows={2} onChange={(v) => q({ subtext: v })} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="YES button" value={c.question.yesLabel} onChange={(v) => q({ yesLabel: v })} />
          <Field label="NO button" value={c.question.noLabel} onChange={(v) => q({ noLabel: v })} />
        </div>
        <p className="text-xs text-stone-400">The hero image is in the <b>Design</b> tab.</p>
      </Card>
      <Card title="NO button messages" description="One of these pops up (randomly) every time the NO button runs away.">
        <ListEditor
          label="Playful messages"
          items={c.question.noMessages}
          onChange={(items) => q({ noMessages: items })}
          addLabel="Add message"
        />
      </Card>
    </div>
  );
}

export function YesEditor({ c, set }: EditorProps) {
  const y = section(set, 'yes');
  return (
    <Card title="Stage 2 · The YES surprise" description={NAME_HINT}>
      <Field label="Main heading" value={c.yes.heading} onChange={(v) => y({ heading: v })} />
      <Field label="Supporting text" value={c.yes.subtext} onChange={(v) => y({ subtext: v })} />
      <Field label="Romantic message" value={c.yes.message} multiline rows={6} onChange={(v) => y({ message: v })} />
      <Field label="Continue button" value={c.yes.continueLabel} onChange={(v) => y({ continueLabel: v })} />
    </Card>
  );
}

export function MemoriesTextEditor({ c, set }: EditorProps) {
  const m = section(set, 'memories');
  return (
    <Card title="Stage 3 · Memories section text" description="Photos, captions, dates and places are managed in the Photos tab.">
      <Field label="Heading" value={c.memories.heading} onChange={(v) => m({ heading: v })} />
      <Field label="Subtitle" value={c.memories.subtitle} onChange={(v) => m({ subtitle: v })} />
      <Field label="Closing line (after the photos)" value={c.memories.closingLine} onChange={(v) => m({ closingLine: v })} />
      <Field label="Next button" value={c.memories.nextLabel} onChange={(v) => m({ nextLabel: v })} />
      <Field
        label="Message shown when there are no photos yet"
        value={c.memories.emptyStateText}
        multiline
        rows={2}
        onChange={(v) => m({ emptyStateText: v })}
      />
    </Card>
  );
}

export function PromisesEditor({ c, set }: EditorProps) {
  const p = section(set, 'promises');
  return (
    <div className="space-y-5">
      <Card title="Stage 4 · My little promises" description={NAME_HINT}>
        <Field label="Heading" value={c.promises.heading} onChange={(v) => p({ heading: v })} />
        <Field label="Subtitle" value={c.promises.subtitle} onChange={(v) => p({ subtitle: v })} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Reveal button" value={c.promises.revealLabel} onChange={(v) => p({ revealLabel: v })} />
          <Field label="Final button" value={c.promises.buttonLabel} onChange={(v) => p({ buttonLabel: v })} />
        </div>
      </Card>
      <Card title="The promises" description="They are revealed one at a time, in this order.">
        <ListEditor label="Promises" items={c.promises.items} onChange={(items) => p({ items })} addLabel="Add a promise" multiline max={12} />
      </Card>
    </div>
  );
}

export function LetterEditor({ c, set }: EditorProps) {
  const l = section(set, 'letter');
  return (
    <Card title="Stage 5 · The final love letter" description={NAME_HINT}>
      <Field label="Heading" value={c.letter.heading} onChange={(v) => l({ heading: v })} />
      <Field label="Envelope hint" value={c.letter.envelopeHint} onChange={(v) => l({ envelopeHint: v })} />
      <Field
        label="Your letter"
        value={c.letter.body}
        multiline
        rows={14}
        onChange={(v) => l({ body: v })}
        hint="Line breaks are kept exactly as you type them."
      />
      <Field label="Closing line" value={c.letter.closingLine} onChange={(v) => l({ closingLine: v })} />
      <Field label="Restart button" value={c.letter.restartLabel} onChange={(v) => l({ restartLabel: v })} />
    </Card>
  );
}

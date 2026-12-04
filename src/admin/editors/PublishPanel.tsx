import { useEffect, useState } from 'react';
import type { Revision, SiteContent } from '../../lib/types';
import { fetchRevisions } from '../../lib/api';
import { Btn, Card, Spinner } from '../ui';
import { Eye, Rocket } from '../../components/Icons';
import { CopyLink, publicUrl } from './TextEditors';

function when(iso: string) {
  return new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

export function PublishPanel({
  publishedAt,
  hasUnpublished,
  busy,
  refreshKey,
  onPublish,
  onUnpublish,
  onRestore,
  onDiscard,
  onPreview,
  onSnapshot,
}: {
  publishedAt: string | null;
  hasUnpublished: boolean;
  busy: boolean;
  refreshKey: number;
  onPublish: () => void;
  onUnpublish: () => void;
  onRestore: (c: SiteContent) => void;
  onDiscard: () => void;
  onPreview: () => void;
  onSnapshot: () => void;
}) {
  const [revs, setRevs] = useState<Revision[] | null>(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    setRevs(null);
    fetchRevisions()
      .then(setRevs)
      .catch((e: Error) => setErr(e.message));
  }, [refreshKey]);

  return (
    <div className="space-y-5">
      <Card title="Publish">
        <div className="flex flex-wrap items-center gap-3">
          <span
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-medium ${
              publishedAt ? 'bg-emerald-50 text-emerald-700' : 'bg-stone-100 text-stone-500'
            }`}
          >
            <span className={`h-2 w-2 rounded-full ${publishedAt ? 'bg-emerald-500' : 'bg-stone-400'}`} />
            {publishedAt ? `Live since ${when(publishedAt)}` : 'Not published yet'}
          </span>
          {hasUnpublished && publishedAt && (
            <span className="rounded-full bg-amber-50 px-3 py-1 text-sm font-medium text-amber-700">Draft has unpublished changes</span>
          )}
        </div>
        <ol className="list-decimal space-y-1 pl-5 text-sm text-stone-500">
          <li>Preview the whole experience in Visitor Mode.</li>
          <li>Publish — the public link instantly shows the new version.</li>
          <li>Copy the link and send it to them ♡</li>
        </ol>
        <div className="flex flex-wrap gap-2">
          <Btn onClick={onPreview}>
            <Eye size={16} /> Preview
          </Btn>
          <Btn variant="primary" disabled={busy} onClick={onPublish}>
            {busy ? <Spinner /> : <Rocket size={16} />} {publishedAt ? 'Publish changes' : 'Publish website'}
          </Btn>
          {publishedAt && <CopyLink />}
        </div>
        {publishedAt && (
          <p className="text-xs text-stone-400">
            Public link: <span className="font-mono">{publicUrl()}</span>
          </p>
        )}
      </Card>

      <Card
        title="History"
        description="Every publish (and every manual “Save draft”) is kept. Restoring loads that version into your draft — publish afterwards to make it live."
        actions={<Btn variant="ghost" onClick={onSnapshot}>Save a snapshot now</Btn>}
      >
        {publishedAt && hasUnpublished && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-rose-50/60 px-4 py-3">
            <span className="text-sm text-stone-600">Throw away draft edits and go back to what’s live?</span>
            <Btn variant="soft" onClick={onDiscard}>
              Revert draft to published
            </Btn>
          </div>
        )}
        {err && <p className="text-sm text-red-500">{err}</p>}
        {!revs && !err && (
          <p className="flex items-center gap-2 text-sm text-stone-400">
            <Spinner /> Loading history…
          </p>
        )}
        {revs && revs.length === 0 && <p className="text-sm text-stone-400">No history yet.</p>}
        {revs && revs.length > 0 && (
          <ul className="divide-y divide-rose-50">
            {revs.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-md px-2 py-0.5 text-[11px] font-semibold uppercase ${
                      r.kind === 'publish' ? 'bg-emerald-50 text-emerald-600' : 'bg-sky-50 text-sky-600'
                    }`}
                  >
                    {r.kind === 'publish' ? 'Published' : 'Draft'}
                  </span>
                  <span className="text-sm text-stone-600">{when(r.created_at)}</span>
                  <span className="text-xs text-stone-400">· {r.content.photos.length} photos</span>
                </div>
                <Btn
                  variant="ghost"
                  onClick={() => window.confirm('Load this version into your draft? Your current draft will be replaced.') && onRestore(r.content)}
                >
                  Restore
                </Btn>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {publishedAt && (
        <Card title="Take the website offline" description="Visitors will see a “coming soon” screen. Your draft stays safe.">
          <Btn variant="danger" onClick={() => window.confirm('Unpublish the website?') && onUnpublish()}>
            Unpublish
          </Btn>
        </Card>
      )}
    </div>
  );
}

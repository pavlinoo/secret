import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { SiteContent, Stage } from '../lib/types';
import { fetchDraft, fetchPublished, publish, saveDraft, unpublish } from '../lib/api';
import { supabase } from '../lib/supabase';
import { useMediaUrls } from '../hooks/useMediaUrls';
import { Experience } from '../visitor/Experience';
import { PreviewPane } from './PreviewPane';
import { Btn, Spinner } from './ui';
import {
  LetterEditor,
  MemoriesTextEditor,
  PromisesEditor,
  QuestionEditor,
  SettingsEditor,
  YesEditor,
  CopyLink,
} from './editors/TextEditors';
import { PhotoManager } from './editors/PhotoManager';
import { DesignEditor, MusicEditor } from './editors/DesignMusicEditors';
import { PublishPanel } from './editors/PublishPanel';
import { Check, Eye, HeartShape, Logout, Pencil, Rocket } from '../components/Icons';

type Tab = 'settings' | 'question' | 'yes' | 'memories' | 'photos' | 'promises' | 'letter' | 'design' | 'music' | 'publish';

const TABS: Array<{ id: Tab; label: string; stage?: Stage }> = [
  { id: 'settings', label: 'Settings', stage: 'question' },
  { id: 'question', label: '1 · Question', stage: 'question' },
  { id: 'yes', label: '2 · Yes surprise', stage: 'yes' },
  { id: 'memories', label: '3 · Memories text', stage: 'memories' },
  { id: 'photos', label: '📷 Photos', stage: 'memories' },
  { id: 'promises', label: '4 · Promises', stage: 'promises' },
  { id: 'letter', label: '5 · Love letter', stage: 'letter' },
  { id: 'design', label: '🎨 Design' },
  { id: 'music', label: '♪ Music' },
  { id: 'publish', label: '🚀 Publish & history' },
];

type SaveState = 'saved' | 'dirty' | 'saving' | 'error';

export function Dashboard({ email }: { email: string }) {
  const [draft, setDraft] = useState<SiteContent | null>(null);
  const [loadError, setLoadError] = useState('');
  const [savedJson, setSavedJson] = useState('');
  const [publishedJson, setPublishedJson] = useState<string | null>(null);
  const [publishedAt, setPublishedAt] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<SaveState>('saved');
  const [saveError, setSaveError] = useState('');
  const [tab, setTab] = useState<Tab>('settings');
  const [mode, setMode] = useState<'admin' | 'visitor'>('admin');
  const [stage, setStage] = useState<Stage>('question');
  const [publishing, setPublishing] = useState(false);
  const [published, setPublished] = useState(false);
  const [toast, setToast] = useState('');
  const [historyKey, setHistoryKey] = useState(0);
  const [visitorKey, setVisitorKey] = useState(0);
  const [extraMedia, setExtraMedia] = useState<Record<string, string>>({});
  const { urls, error: mediaError } = useMediaUrls(draft);
  const media = useMemo(() => ({ ...urls, ...extraMedia }), [urls, extraMedia]);

  const draftJson = useMemo(() => (draft ? JSON.stringify(draft) : ''), [draft]);
  const dirty = draftJson !== savedJson;
  const hasUnpublished = publishedJson === null || draftJson !== publishedJson;

  const flash = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 2600);
  };

  // ---------- load ----------
  const load = useCallback(async () => {
    setLoadError('');
    try {
      const [d, p] = await Promise.all([fetchDraft(), fetchPublished()]);
      setDraft(d.content);
      setSavedJson(d.updatedAt ? JSON.stringify(d.content) : '');
      setPublishedJson(p ? JSON.stringify(p.content) : null);
      setPublishedAt(p?.publishedAt ?? null);
    } catch (e) {
      setLoadError((e as Error).message);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  // ---------- autosave (debounced) ----------
  const saving = useRef(false);
  const doSave = useCallback(
    async (snapshot = false) => {
      if (!draft) return false;
      const json = JSON.stringify(draft);
      saving.current = true;
      setSaveState('saving');
      try {
        await saveDraft(draft, snapshot);
        setSavedJson(json);
        setSaveState('saved');
        setSaveError('');
        return true;
      } catch (e) {
        setSaveState('error');
        setSaveError((e as Error).message);
        return false;
      } finally {
        saving.current = false;
      }
    },
    [draft],
  );

  useEffect(() => {
    if (!draft || !dirty) return;
    setSaveState('dirty');
    const t = window.setTimeout(() => {
      if (!saving.current) doSave(false);
    }, 1500);
    return () => window.clearTimeout(t);
  }, [draftJson, dirty, draft, doSave]);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const set = useCallback((fn: (c: SiteContent) => SiteContent) => setDraft((d) => (d ? fn(d) : d)), []);
  const onMedia = useCallback((path: string, url: string) => setExtraMedia((m) => ({ ...m, [path]: url })), []);

  const doPublish = async () => {
    if (!draft) return;
    setPublishing(true);
    try {
      if (dirty && !(await doSave(false))) throw new Error(saveError || 'Could not save before publishing');
      const at = await publish();
      setPublishedAt(at);
      setPublishedJson(JSON.stringify(draft));
      setHistoryKey((k) => k + 1);
      setPublished(true);
    } catch (e) {
      window.alert((e as Error).message);
    } finally {
      setPublishing(false);
    }
  };

  const goTab = (t: Tab) => {
    setTab(t);
    const s = TABS.find((x) => x.id === t)?.stage;
    if (s) setStage(s);
  };

  // ---------- render ----------
  if (loadError) {
    return (
      <div className="grid h-full place-items-center bg-rose-50 px-6 text-center">
        <div>
          <p className="font-semibold text-stone-700">Couldn’t load your website</p>
          <p className="mt-1 text-sm text-stone-500">{loadError}</p>
          <Btn variant="primary" className="mt-4" onClick={load}>
            Try again
          </Btn>
        </div>
      </div>
    );
  }
  if (!draft) {
    return (
      <div className="grid h-full place-items-center bg-rose-50">
        <HeartShape size={40} className="heartbeat text-rose-400" />
      </div>
    );
  }

  const editorProps = { c: draft, set };

  if (mode === 'visitor') {
    return (
      <div className="relative h-full">
        <Experience key={visitorKey} content={draft} media={media} mode="visitor" />
        <div className="absolute top-3 left-1/2 z-[70] flex -translate-x-1/2 items-center gap-1 rounded-full bg-stone-900/85 p-1 pl-4 text-xs text-white shadow-xl backdrop-blur">
          <span className="mr-2 hidden sm:inline">Visitor Mode · previewing your draft</span>
          <button type="button" onClick={() => setVisitorKey((k) => k + 1)} className="rounded-full px-3 py-1.5 hover:bg-white/15">
            Restart
          </button>
          <button
            type="button"
            onClick={() => setMode('admin')}
            className="flex items-center gap-1 rounded-full bg-white px-3 py-1.5 font-semibold text-stone-800"
          >
            <Pencil size={13} /> Back to Admin
          </button>
        </div>
      </div>
    );
  }

  const status = {
    saved: { text: 'All changes saved', cls: 'text-emerald-600', icon: <Check size={14} /> },
    dirty: { text: 'Unsaved changes…', cls: 'text-amber-600', icon: null },
    saving: { text: 'Saving…', cls: 'text-stone-500', icon: <Spinner className="h-3 w-3" /> },
    error: { text: 'Save failed', cls: 'text-red-600', icon: null },
  }[saveState];

  return (
    <div className="flex h-full flex-col bg-[#fdf7f8] text-stone-800">
      {/* Top bar */}
      <header className="flex flex-wrap items-center gap-3 border-b border-rose-100 bg-white px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-rose-100">
            <HeartShape size={18} className="text-rose-500" />
          </span>
          <div className="leading-tight">
            <p className="text-sm font-semibold">Admin Dashboard</p>
            <p className={`flex items-center gap-1 text-xs ${status.cls}`} title={saveError}>
              {status.icon} {status.text}
              {publishedAt && !hasUnpublished && saveState === 'saved' && <span className="text-stone-400"> · live is up to date</span>}
              {hasUnpublished && saveState === 'saved' && <span className="text-amber-600"> · not published yet</span>}
            </p>
          </div>
        </div>

        <div className="mx-auto flex rounded-xl bg-rose-50 p-1">
          <button type="button" className="flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-rose-600 shadow-sm">
            <Pencil size={14} /> Admin Mode
          </button>
          <button
            type="button"
            onClick={() => {
              setVisitorKey((k) => k + 1);
              setMode('visitor');
            }}
            className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-stone-500 hover:text-stone-700"
          >
            <Eye size={14} /> Visitor Mode
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Btn
            onClick={async () => {
              if (await doSave(true)) {
                setHistoryKey((k) => k + 1);
                flash('Draft saved ✓');
              }
            }}
            disabled={saveState === 'saving'}
          >
            Save draft
          </Btn>
          <Btn variant="primary" onClick={doPublish} disabled={publishing}>
            {publishing ? <Spinner /> : <Rocket size={15} />} Publish
          </Btn>
          <Btn variant="ghost" title="Sign out" onClick={() => supabase.auth.signOut()}>
            <Logout size={16} />
          </Btn>
        </div>
      </header>

      {saveState === 'error' && (
        <div className="bg-red-50 px-6 py-2 text-sm text-red-700">
          {saveError} —{' '}
          <button type="button" className="font-semibold underline" onClick={() => doSave(false)}>
            retry
          </button>
        </div>
      )}
      {mediaError && <div className="bg-amber-50 px-6 py-2 text-sm text-amber-800">{mediaError}</div>}

      <div className="flex min-h-0 flex-1">
        {/* Sidebar */}
        <nav className="hidden w-52 shrink-0 overflow-y-auto border-r border-rose-100 bg-white p-3 md:block">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => goTab(t.id)}
              className={`mb-0.5 block w-full rounded-xl px-3 py-2 text-left text-sm transition ${
                tab === t.id ? 'bg-rose-50 font-semibold text-rose-600' : 'text-stone-600 hover:bg-stone-50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        {/* Editor */}
        <main className="scrollbar-thin min-w-0 flex-1 overflow-y-auto">
          <div className="sticky top-0 z-10 border-b border-rose-100 bg-white/95 px-4 py-2 backdrop-blur md:hidden">
            <select className="admin-input" value={tab} onChange={(e) => goTab(e.target.value as Tab)}>
              {TABS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
          <div className="mx-auto max-w-2xl p-4 sm:p-6">
            {tab === 'settings' && <SettingsEditor {...editorProps} email={email} />}
            {tab === 'question' && <QuestionEditor {...editorProps} />}
            {tab === 'yes' && <YesEditor {...editorProps} />}
            {tab === 'memories' && <MemoriesTextEditor {...editorProps} />}
            {tab === 'photos' && <PhotoManager {...editorProps} media={media} onMedia={onMedia} />}
            {tab === 'promises' && <PromisesEditor {...editorProps} />}
            {tab === 'letter' && <LetterEditor {...editorProps} />}
            {tab === 'design' && <DesignEditor {...editorProps} media={media} onMedia={onMedia} />}
            {tab === 'music' && <MusicEditor {...editorProps} media={media} onMedia={onMedia} />}
            {tab === 'publish' && (
              <PublishPanel
                publishedAt={publishedAt}
                hasUnpublished={hasUnpublished}
                busy={publishing}
                refreshKey={historyKey}
                onPublish={doPublish}
                onPreview={() => {
                  setVisitorKey((k) => k + 1);
                  setMode('visitor');
                }}
                onSnapshot={async () => {
                  if (await doSave(true)) {
                    setHistoryKey((k) => k + 1);
                    flash('Snapshot saved ✓');
                  }
                }}
                onRestore={(c) => {
                  setDraft(c);
                  flash('Version restored into your draft');
                }}
                onDiscard={async () => {
                  const p = await fetchPublished();
                  if (p) {
                    setDraft(p.content);
                    flash('Draft reverted to the published version');
                  }
                }}
                onUnpublish={async () => {
                  try {
                    await unpublish();
                    setPublishedAt(null);
                    setPublishedJson(null);
                    flash('Website is offline');
                  } catch (e) {
                    window.alert((e as Error).message);
                  }
                }}
              />
            )}
          </div>
        </main>

        {/* Live preview */}
        <aside className="hidden w-[42%] max-w-[720px] min-w-[380px] shrink-0 border-l border-rose-100 bg-white lg:block">
          <PreviewPane content={draft} media={media} stage={stage} onStage={setStage} />
        </aside>
      </div>

      {/* Mobile preview button */}
      <button
        type="button"
        onClick={() => {
          setVisitorKey((k) => k + 1);
          setMode('visitor');
        }}
        className="fixed right-4 bottom-4 z-40 flex items-center gap-2 rounded-full bg-rose-600 px-4 py-3 text-sm font-semibold text-white shadow-xl lg:hidden"
      >
        <Eye size={16} /> Preview
      </button>

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-stone-900 px-5 py-2.5 text-sm text-white shadow-xl">
          {toast}
        </div>
      )}

      {published && (
        <div className="fixed inset-0 z-[80] grid place-items-center bg-stone-900/40 px-5 backdrop-blur-sm" onClick={() => setPublished(false)}>
          <div className="w-full max-w-md rounded-3xl bg-white p-7 text-center shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-rose-100">
              <HeartShape size={28} className="heartbeat text-rose-500" />
            </div>
            <h2 className="mt-4 text-xl font-semibold">Your website is live!</h2>
            <p className="mt-1 text-sm text-stone-500">Copy the link and send it to {draft.settings.recipientName || 'them'}. Good luck ♡</p>
            <p className="mt-4 rounded-xl bg-rose-50 px-3 py-2 font-mono text-sm break-all text-rose-700">{window.location.origin}/</p>
            <div className="mt-5 flex justify-center gap-2">
              <CopyLink />
              <Btn variant="ghost" onClick={() => window.open('/', '_blank')}>
                Open
              </Btn>
              <Btn variant="primary" onClick={() => setPublished(false)}>
                Done
              </Btn>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

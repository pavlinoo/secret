import { supabase, MEDIA_BUCKET } from './supabase';
import { DEFAULT_CONTENT, normalizeContent } from './defaults';
import type { Revision, SiteContent } from './types';

function fail(error: { message: string } | null, context: string): void {
  if (error) throw new Error(`${context}: ${error.message}`);
}

/** Public: the published version (null = not published yet). */
export async function fetchPublished(): Promise<{ content: SiteContent; publishedAt: string } | null> {
  const { data, error } = await supabase
    .from('site_published')
    .select('content, published_at')
    .eq('id', 'main')
    .maybeSingle();
  fail(error, 'Could not load the website');
  if (!data) return null;
  return { content: normalizeContent(data.content), publishedAt: data.published_at as string };
}

/** Owner: claim ownership (first login) or verify it. */
export async function claimOwnership(): Promise<boolean> {
  const { data, error } = await supabase.rpc('claim_ownership');
  fail(error, 'Could not verify owner access');
  return data === true;
}

/** Owner: the draft. Falls back to published, then defaults. */
export async function fetchDraft(): Promise<{ content: SiteContent; updatedAt: string | null }> {
  const { data, error } = await supabase
    .from('site_draft')
    .select('content, updated_at')
    .eq('id', 'main')
    .maybeSingle();
  fail(error, 'Could not load the draft');
  if (data) return { content: normalizeContent(data.content), updatedAt: data.updated_at as string };
  const pub = await fetchPublished();
  return { content: pub ? pub.content : structuredClone(DEFAULT_CONTENT), updatedAt: null };
}

export async function saveDraft(content: SiteContent, snapshot = false): Promise<string> {
  const updatedAt = new Date().toISOString();
  const { error } = await supabase
    .from('site_draft')
    .upsert({ id: 'main', content, updated_at: updatedAt }, { onConflict: 'id' });
  fail(error, 'Could not save the draft');
  if (snapshot) {
    const { error: e2 } = await supabase
      .from('site_revisions')
      .insert({ kind: 'draft', label: 'Saved draft', content });
    fail(e2, 'Draft saved, but the history snapshot failed');
  }
  return updatedAt;
}

export async function publish(label?: string): Promise<string> {
  const { data, error } = await supabase.rpc('publish_site', { p_label: label ?? null });
  fail(error, 'Could not publish');
  return data as string;
}

export async function unpublish(): Promise<void> {
  const { error } = await supabase.rpc('unpublish_site');
  fail(error, 'Could not unpublish');
}

export async function fetchRevisions(): Promise<Revision[]> {
  const { data, error } = await supabase
    .from('site_revisions')
    .select('id, kind, label, created_at, content')
    .order('id', { ascending: false })
    .limit(40);
  fail(error, 'Could not load history');
  return (data ?? []).map((r) => ({ ...(r as Revision), content: normalizeContent(r.content) }));
}

export async function fetchPublishedMeta(): Promise<string | null> {
  const { data, error } = await supabase.from('site_published').select('published_at').eq('id', 'main').maybeSingle();
  fail(error, 'Could not load publish status');
  return (data?.published_at as string | undefined) ?? null;
}

/** Delete files in storage that neither the draft nor the published version uses. */
export async function cleanupUnusedMedia(draft: SiteContent): Promise<number> {
  const pub = await fetchPublished();
  const used = new Set<string>();
  for (const c of [draft, pub?.content]) {
    if (!c) continue;
    c.photos.forEach((p) => used.add(p.path));
    if (c.question.heroImagePath) used.add(c.question.heroImagePath);
    if (c.music.path) used.add(c.music.path);
  }
  const toDelete: string[] = [];
  for (const folder of ['photos', 'hero', 'music']) {
    const { data, error } = await supabase.storage.from(MEDIA_BUCKET).list(folder, { limit: 1000 });
    fail(error, 'Could not list files');
    (data ?? []).forEach((f) => {
      const path = `${folder}/${f.name}`;
      if (f.id && !used.has(path)) toDelete.push(path);
    });
  }
  if (toDelete.length) {
    const { error } = await supabase.storage.from(MEDIA_BUCKET).remove(toDelete);
    fail(error, 'Could not delete files');
  }
  return toDelete.length;
}

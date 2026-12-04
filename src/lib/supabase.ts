import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/$/, '') ?? '';
export const SUPABASE_ANON_KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ?? '';

export const isConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

/**
 * Only the public anon key is used in the browser. Every write is protected
 * by Row Level Security + owner checks inside Postgres (see supabase/migrations).
 */
export const supabase: SupabaseClient = createClient(
  SUPABASE_URL || 'https://placeholder.supabase.co',
  SUPABASE_ANON_KEY || 'placeholder',
  { auth: { persistSession: true, autoRefreshToken: true } },
);

export const MEDIA_BUCKET = 'media';

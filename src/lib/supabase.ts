import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

// Public project values (safe in the browser: access is guarded by Row Level Security).
// Environment variables override them, e.g. for a staging project.
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://klliblkipgeotxnyohjb.supabase.co";
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_d7-2goa_k2dIkNQrzuQEbQ_LS4DR0Ed";
const url = SUPABASE_URL;
const key = SUPABASE_KEY;

export const supabaseConfigured = Boolean(url && key);

let client: SupabaseClient | null = null;
export function supabase(): SupabaseClient | null {
  if (!supabaseConfigured) return null;
  if (!client) client = createBrowserClient(url!, key!);
  return client;
}

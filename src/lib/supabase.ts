import { createClient, SupabaseClient } from '@supabase/supabase-js';

function stripSurroundingQuotes(value: string): string {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function isPlaceholder(value: string): boolean {
  if (!value) return true;
  const lower = value.toLowerCase();
  return (
    lower.includes('my_supabase') ||
    lower.includes('your_supabase') ||
    lower.includes('your-project') ||
    lower === 'undefined' ||
    lower === 'null'
  );
}

function normalizeSupabaseUrl(raw: string): string {
  const cleaned = stripSurroundingQuotes(raw);
  if (isPlaceholder(cleaned) || cleaned.startsWith('sb_')) return '';

  let candidate = cleaned;
  // Support bare project ref (e.g. "kzbbrgjrnxasxkdvvcui") or domain without scheme
  if (/^[a-z0-9]{16,32}$/i.test(candidate)) {
    candidate = `https://${candidate}.supabase.co`;
  } else if (/^[a-z0-9-]+\.supabase\.co(\/.*)?$/i.test(candidate)) {
    candidate = `https://${candidate}`;
  }

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.origin;
    }
    return '';
  } catch {
    return '';
  }
}

const DEFAULT_PROJECT_URL = 'https://kzbbrgjrnxasxkdvvcui.supabase.co';
const rawUrl = import.meta.env.VITE_SUPABASE_URL || DEFAULT_PROJECT_URL;
const rawPublishableKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  '';

const cleanedKey = stripSurroundingQuotes(rawPublishableKey);

export const SUPABASE_URL = normalizeSupabaseUrl(rawUrl) || DEFAULT_PROJECT_URL;
export const SUPABASE_PUBLISHABLE_KEY =
  !isPlaceholder(cleanedKey) && !cleanedKey.startsWith('sb_secret_')
    ? cleanedKey
    : '';

let clientInstance: SupabaseClient | null = null;

if (SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY) {
  try {
    clientInstance = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  } catch {
    clientInstance = null;
  }
}

export const isSupabaseConfigured = Boolean(clientInstance);

/**
 * Reusable browser-safe Supabase client.
 * Uses only the public Project URL and Publishable/Anon key.
 * Never pass a secret key or service_role key to frontend code.
 */
export const supabase: SupabaseClient | null = clientInstance;

export function getSupabaseClient(): SupabaseClient {
  if (!supabase) {
    throw new Error(
      'Supabase is not configured cleanly. Please set a valid https://... VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in your environment.'
    );
  }
  return supabase;
}


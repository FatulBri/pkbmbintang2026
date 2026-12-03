interface ReadinessCacheEntry {
  ready: boolean;
  checkedAt: number;
}

const CACHE_TTL_READY_MS = 60_000;
const CACHE_TTL_UNREADY_MS = 30_000;

const globalReadiness = globalThis as typeof globalThis & {
  __pkbmSupabaseReadiness?: ReadinessCacheEntry;
};

export function hasSupabaseEnvConfig(): boolean {
  if (process.env.FORCE_PREVIEW_STORE === 'true') return false;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey) return false;
  if (url.includes('your-project-ref') || anonKey.includes('your-supabase')) return false;
  return url.startsWith('https://') || url.startsWith('http://');
}

export async function isSupabaseSchemaReady(): Promise<boolean> {
  if (!hasSupabaseEnvConfig()) return false;

  const now = Date.now();
  const cached = globalReadiness.__pkbmSupabaseReadiness;
  if (cached) {
    const ttl = cached.ready ? CACHE_TTL_READY_MS : CACHE_TTL_UNREADY_MS;
    if (now - cached.checkedAt < ttl) {
      return cached.ready;
    }
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!.trim().replace(/\/+$/, '');
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!.trim();

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3000);
    const res = await fetch(`${url}/rest/v1/profiles?select=id&limit=1`, {
      method: 'GET',
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
      },
      cache: 'no-store',
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (res.status === 404) {
      const bodyText = await res.text().catch(() => '');
      if (
        bodyText.includes('PGRST205') ||
        bodyText.includes('42P01') ||
        bodyText.includes('Could not find the table')
      ) {
        globalReadiness.__pkbmSupabaseReadiness = { ready: false, checkedAt: Date.now() };
        return false;
      }
    }

    const ready = res.ok || res.status === 401 || res.status === 403;
    globalReadiness.__pkbmSupabaseReadiness = { ready, checkedAt: Date.now() };
    return ready;
  } catch {
    globalReadiness.__pkbmSupabaseReadiness = {
      ready: false,
      checkedAt: Date.now() - (CACHE_TTL_UNREADY_MS - 10_000),
    };
    return false;
  }
}

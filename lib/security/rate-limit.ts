export interface RateLimitBucket {
  count: number;
  resetAt: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

const MAX_BUCKET_ENTRIES = 5000;

export function getClientIpFromHeaders(headers: Headers): string {
  const forwardedFor = headers.get('x-forwarded-for');
  if (forwardedFor) {
    const first = forwardedFor.split(',')[0]?.trim();
    if (first) return first.slice(0, 128);
  }
  const realIp = headers.get('x-real-ip')?.trim();
  if (realIp) return realIp.slice(0, 128);
  return 'unknown';
}

export function checkRateLimit(
  bucketMap: Map<string, RateLimitBucket>,
  key: string,
  maxRequests: number,
  windowMs: number,
  now = Date.now()
): RateLimitResult {
  if (bucketMap.size >= MAX_BUCKET_ENTRIES) {
    for (const [entryKey, bucket] of bucketMap.entries()) {
      if (bucket.resetAt <= now) {
        bucketMap.delete(entryKey);
      }
    }
    if (bucketMap.size >= MAX_BUCKET_ENTRIES) {
      const oldestKey = bucketMap.keys().next().value;
      if (oldestKey) bucketMap.delete(oldestKey);
    }
  }

  const existing = bucketMap.get(key);
  if (!existing || existing.resetAt <= now) {
    bucketMap.set(key, { count: 1, resetAt: now + windowMs });
    return {
      allowed: true,
      remaining: Math.max(0, maxRequests - 1),
      retryAfterSeconds: Math.ceil(windowMs / 1000),
    };
  }

  if (existing.count >= maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - existing.count),
    retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
  };
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PREVIEW_ID_REGEX =
  /^(?:news|act|prog|reg|kb|preview-admin|preview-tutor)-[a-zA-Z0-9-]{2,80}$/;

export function isValidRecordId(id: string): boolean {
  const trimmed = id.trim();
  return UUID_REGEX.test(trimmed) || PREVIEW_ID_REGEX.test(trimmed);
}

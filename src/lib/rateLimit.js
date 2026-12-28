/**
 * Lightweight in-memory sliding-window IP rate limiter.
 * Protects public forms and login endpoint from brute-force and spam bursts.
 */
const buckets = new Map();

export function getClientIp(req) {
  const fwd = req.headers.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0].trim();
  const real = req.headers.get('x-real-ip');
  if (real) return real.trim();
  return 'local';
}

export function checkRateLimit(req, key, { limit = 10, windowMs = 60_000 } = {}) {
  const now = Date.now();
  const ip = getClientIp(req);
  const bucketKey = `${key}:${ip}`;

  let hits = buckets.get(bucketKey) || [];
  hits = hits.filter((ts) => now - ts < windowMs);

  if (hits.length >= limit) {
    const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - hits[0])) / 1000));
    buckets.set(bucketKey, hits);
    return { allowed: false, retryAfterSec, remaining: 0 };
  }

  hits.push(now);
  buckets.set(bucketKey, hits);

  // Periodic light cleanup so map stays bounded
  if (buckets.size > 2000) {
    for (const [k, list] of buckets.entries()) {
      const alive = list.filter((ts) => now - ts < windowMs * 2);
      if (alive.length === 0) buckets.delete(k);
      else buckets.set(k, alive);
    }
  }

  return { allowed: true, retryAfterSec: 0, remaining: limit - hits.length };
}

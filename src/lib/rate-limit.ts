const bucket = new Map<string, number[]>();

export function checkRateLimit(
  key: string,
  limit = 20,
  windowMs = 60_000
): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const timestamps = (bucket.get(key) ?? []).filter((t) => now - t < windowMs);

  if (timestamps.length >= limit) {
    bucket.set(key, timestamps);
    return { allowed: false, remaining: 0 };
  }

  timestamps.push(now);
  bucket.set(key, timestamps);
  return { allowed: true, remaining: limit - timestamps.length };
}

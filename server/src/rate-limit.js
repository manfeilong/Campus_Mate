export function createMemoryRateLimiter({ windowMs, max }) {
  const eventsByKey = new Map();

  function cleanup(now) {
    for (const [key, stamps] of eventsByKey.entries()) {
      const kept = stamps.filter((stamp) => now - stamp < windowMs);
      if (kept.length === 0) {
        eventsByKey.delete(key);
      } else if (kept.length !== stamps.length) {
        eventsByKey.set(key, kept);
      }
    }
  }

  function check(key) {
    const now = Date.now();
    cleanup(now);
    const stamps = eventsByKey.get(key) ?? [];
    const validStamps = stamps.filter((stamp) => now - stamp < windowMs);
    if (validStamps.length >= max) {
      const retryAfterMs = windowMs - (now - validStamps[0]);
      return {
        allowed: false,
        retryAfterMs: Math.max(1, retryAfterMs)
      };
    }
    validStamps.push(now);
    eventsByKey.set(key, validStamps);
    return {
      allowed: true,
      retryAfterMs: 0
    };
  }

  return {
    check
  };
}

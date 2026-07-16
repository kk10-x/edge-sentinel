/**
 * Shared sliding-window rate-limit / bot-score engine.
 *
 * Dependency-free by design: this module runs unmodified inside an Akamai
 * EdgeWorker (V8 isolate, no Node APIs) and inside the local Node simulator.
 * All state access goes through an injected `store` so each environment can
 * plug in its own backend (EdgeKV in production, an in-memory Map locally).
 */

const WINDOW_MS = 60_000;
const BLOCK_THRESHOLD = 20;

/**
 * @param {string} fingerprint - key derived from IP + User-Agent
 * @param {{get: (k: string) => Promise<object|null>, put: (k: string, v: object) => Promise<void>}} store
 * @param {number} now - epoch ms, injectable for tests
 * @returns {Promise<{allowed: boolean, count: number, remaining: number}>}
 */
async function checkAndRecord(fingerprint, store, now = Date.now()) {
  const existing = (await store.get(fingerprint)) || { hits: [] };

  const windowStart = now - WINDOW_MS;
  const hits = existing.hits.filter((t) => t > windowStart);
  hits.push(now);

  await store.put(fingerprint, { hits });

  const count = hits.length;
  const allowed = count <= BLOCK_THRESHOLD;

  return {
    allowed,
    count,
    remaining: Math.max(0, BLOCK_THRESHOLD - count),
  };
}

function fingerprintFor(ip, userAgent) {
  return `${ip}::${userAgent || "unknown"}`;
}

module.exports = { checkAndRecord, fingerprintFor, WINDOW_MS, BLOCK_THRESHOLD };

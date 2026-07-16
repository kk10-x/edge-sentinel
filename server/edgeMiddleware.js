const { checkAndRecord, fingerprintFor } = require("../shared/rateLimitEngine");

/**
 * Local stand-in for the EdgeWorker's onClientRequest hook. Runs the same
 * rate-limit engine against an in-memory store instead of EdgeKV, and emits
 * allow/block events for the dashboard.
 */
function edgeMiddleware(store, onEvent) {
  return async (req, res, next) => {
    const ip = req.ip;
    const userAgent = req.headers["user-agent"] || "unknown";
    const fingerprint = fingerprintFor(ip, userAgent);

    const result = await checkAndRecord(fingerprint, store);

    const event = {
      fingerprint,
      ip,
      userAgent,
      allowed: result.allowed,
      count: result.count,
      timestamp: Date.now(),
    };
    onEvent(event);

    if (!result.allowed) {
      res.set("X-RateLimit-Remaining", "0");
      return res.status(429).json({ error: "rate_limited", count: result.count });
    }

    res.set("X-RateLimit-Remaining", String(result.remaining));
    next();
  };
}

module.exports = { edgeMiddleware };

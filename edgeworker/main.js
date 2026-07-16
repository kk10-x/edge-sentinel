/**
 * Akamai EdgeWorker entry point.
 *
 * Deploy target: Akamai EdgeWorkers runtime (V8 isolate).
 * Requires an EdgeKV namespace ("rate_limit_state") provisioned on the
 * property this EdgeWorker is attached to. See ../DEPLOY.md for setup.
 */

import { EdgeKV } from "./edgekv.js";
import { checkAndRecord, fingerprintFor } from "../shared/rateLimitEngine.js";

const edgeKv = new EdgeKV({ namespace: "rate_limit_state", group: "default" });

// Adapts EdgeKV's get/put signature to the {get, put} shape rateLimitEngine expects.
const edgeKvStore = {
  get: (key) => edgeKv.getJson({ item: key }).catch(() => null),
  put: (key, value) => edgeKv.putJson({ item: key, value }),
};

export async function onClientRequest(request) {
  const ip = request.userLocation?.ip || request.getVariable("PMUSER_CLIENT_IP") || "unknown";
  const userAgent = request.getHeader("User-Agent")?.[0] || "unknown";
  const fingerprint = fingerprintFor(ip, userAgent);

  const result = await checkAndRecord(fingerprint, edgeKvStore);

  if (!result.allowed) {
    request.respondWith(
      429,
      { "Content-Type": ["application/json"] },
      JSON.stringify({ error: "rate_limited", count: result.count })
    );
    return;
  }

  request.setHeader("X-RateLimit-Remaining", String(result.remaining));
}

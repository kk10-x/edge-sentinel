/**
 * Minimal EdgeKV client wrapper for this project's needs (getJson/putJson).
 *
 * This is a trimmed-down stand-in for Akamai's official edgekv.js helper
 * library, which must be vendored into the EdgeWorker bundle at deploy time:
 * https://github.com/akamai/edgeworkers-examples/tree/master/edgekv/lib
 * Swap this file for the official one before deploying — it handles auth,
 * retries, and the full EdgeKV API surface that this stub omits.
 */

export class EdgeKV {
  constructor({ namespace, group }) {
    this.namespace = namespace;
    this.group = group;
  }

  async getJson({ item }) {
    // Delegates to the EdgeKV runtime binding injected by the EdgeWorkers platform.
    return await eKV.getJson({ item, namespace: this.namespace, group: this.group });
  }

  async putJson({ item, value }) {
    return await eKV.putJson({ item, value, namespace: this.namespace, group: this.group });
  }
}

/** In-memory stand-in for EdgeKV, used by the local simulator/demo. */
class MemoryStore {
  constructor() {
    this.data = new Map();
  }

  async get(key) {
    return this.data.get(key) || null;
  }

  async put(key, value) {
    this.data.set(key, value);
  }
}

module.exports = { MemoryStore };

// Small in-memory "show the old answer now, refresh it in the background" cache. It lives only as long as the
// page does, holds a handful of entries, and never stores anything the server marked private beyond this tab.
export function createSwrCache({ ttlMs = 60000, max = 50, now = () => Date.now() } = {}) {
  const map = new Map();
  return {
    /** { data, fresh } or null. A stale entry is still returned: the caller shows it and refreshes. */
    get(key) {
      const e = map.get(key);
      if (!e) return null;
      map.delete(key); map.set(key, e); // most recently used goes last
      return { data: e.data, fresh: now() - e.at < ttlMs };
    },
    set(key, data) {
      map.delete(key);
      map.set(key, { data, at: now() });
      while (map.size > max) map.delete(map.keys().next().value); // drop the least recently used
    },
    clear: () => map.clear(),
    get size() { return map.size; },
  };
}

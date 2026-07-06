// This app was originally built as a Claude.ai artifact, where `window.storage`
// is provided automatically (backed by Anthropic's infrastructure). Outside
// that environment there's no such thing, so this shim recreates the same
// get/set/delete/list API using the browser's localStorage instead. Nothing
// in App.jsx needs to change — it just calls window.storage as before.
//
// Note: unlike the real Claude.ai storage, localStorage is per-browser and
// per-device only (no "shared" cross-user data, no server-side persistence).
// If you need real shared/multi-user storage, swap this shim for calls to
// your own backend or a service like Supabase/Firebase.

if (typeof window !== "undefined" && !window.storage) {
  const prefix = "coursework_app:";

  window.storage = {
    async get(key, _shared = false) {
      const raw = localStorage.getItem(prefix + key);
      if (raw === null) {
        throw new Error(`Key not found: ${key}`);
      }
      return { key, value: raw, shared: !!_shared };
    },

    async set(key, value, _shared = false) {
      localStorage.setItem(prefix + key, value);
      return { key, value, shared: !!_shared };
    },

    async delete(key, _shared = false) {
      localStorage.removeItem(prefix + key);
      return { key, deleted: true, shared: !!_shared };
    },

    async list(keyPrefix = "", _shared = false) {
      const keys = Object.keys(localStorage)
        .filter((k) => k.startsWith(prefix))
        .map((k) => k.slice(prefix.length))
        .filter((k) => k.startsWith(keyPrefix));
      return { keys, prefix: keyPrefix, shared: !!_shared };
    },
  };
}

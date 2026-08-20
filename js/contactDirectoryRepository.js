(function () {
  const CACHE_KEY = "smartquote:contact-directory:v1";
  const preview = () => window.ContactDirectoryPreview;

  function currentEnough(payload) {
    return payload?.schema_version === 1
      && Array.isArray(payload.organizations)
      && Array.isArray(payload.contacts)
      && Array.isArray(payload.contact_methods)
      && payload.contacts.length >= preview().contacts.length
      && new Date(payload.snapshot_at || 0) >= new Date(preview().snapshot_at);
  }

  async function fetchLive() {
    const response = await fetch("/api/contact-directory", {
      method: "GET",
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(15000)
    });
    if (!response.ok) throw new Error(`Contact Directory API returned ${response.status}`);
    const payload = await response.json();
    if (!currentEnough(payload)) throw new Error("The live directory is older than the confirmed Contacts and Vendors new snapshot.");
    return payload;
  }

  function readCache() {
    try {
      const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
      return cached && currentEnough(cached.payload) ? cached : null;
    } catch {
      return null;
    }
  }

  function writeCache(payload) {
    try { localStorage.setItem(CACHE_KEY, JSON.stringify({ payload, cached_at: new Date().toISOString() })); }
    catch {}
  }

  async function load() {
    const forcedPreview = new URLSearchParams(window.location.search).get("contact_directory_source") === "preview";
    if (!forcedPreview) {
      try {
        const payload = await fetchLive();
        writeCache(payload);
        return { payload, source: "remote", reason: "" };
      } catch (error) {
        const cached = readCache();
        if (cached) return { payload: cached.payload, source: "cache", cachedAt: cached.cached_at, reason: error.message };
        return { payload: preview(), source: "bundled", reason: error.message };
      }
    }
    return { payload: preview(), source: "bundled", reason: "Preview mode requested for QA." };
  }

  window.ContactDirectoryRepository = { load, currentEnough };
})();

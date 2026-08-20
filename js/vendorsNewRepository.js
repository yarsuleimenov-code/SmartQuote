(function () {
  const endpoint = "/api/vendors-directory";
  const cacheKey = "zaberman-vendors-new-confirmed-cache-v1";
  const clone = (value) => JSON.parse(JSON.stringify(value));

  function valid(directory) {
    return directory && ["catalog_items", "vendors", "offerings", "contacts", "lists"].every((key) => Array.isArray(directory[key]));
  }

  function currentEnough(directory) {
    if (!valid(directory) || Number(directory.schema_version || 0) < 2) return false;
    const minimumSnapshot = new Date(window.VendorsNewPreview.snapshot_at).getTime();
    const candidateSnapshot = new Date(directory.snapshot_at || "").getTime();
    return Number.isFinite(candidateSnapshot) && candidateSnapshot >= minimumSnapshot;
  }

  function readCache() {
    try {
      const cached = JSON.parse(localStorage.getItem(cacheKey) || "null");
      return cached?.cached_at && currentEnough(cached.directory) ? cached : null;
    } catch {
      return null;
    }
  }

  function writeCache(directory) {
    const cached = { cached_at: new Date().toISOString(), directory };
    try { localStorage.setItem(cacheKey, JSON.stringify(cached)); } catch {}
    return cached;
  }

  async function parse(response) {
    const payload = await response.json().catch(() => null);
    if (!response.ok || payload?.success === false) {
      const error = new Error(payload?.error || "Directory request failed.");
      error.code = payload?.code || `HTTP_${response.status}`;
      throw error;
    }
    if (!currentEnough(payload)) throw new Error("The live directory is older than the confirmed Vendor Directory v2 snapshot.");
    return payload;
  }

  async function load() {
    const params = new URLSearchParams(location.search);
    const forcedSource = params.get("vendors_new_source");
    if (forcedSource === "preview") {
      return { directory: clone(window.VendorsNewPreview), source: "preview", readOnly: true, reason: "Preview mode requested for QA." };
    }
    if (forcedSource === "cache") {
      return {
        directory: clone(window.VendorsNewPreview),
        source: "cache",
        readOnly: true,
        cachedAt: window.VendorsNewPreview.snapshot_at,
        reason: "Cached fallback requested for QA."
      };
    }
    try {
      const directory = await parse(await fetch(endpoint, {
        headers: { Accept: "application/json" },
        cache: "no-store",
        signal: AbortSignal.timeout(15000)
      }));
      const cached = writeCache(directory);
      return { directory, source: "remote", readOnly: true, cachedAt: cached.cached_at };
    } catch (error) {
      const cached = readCache();
      if (cached) return { directory: cached.directory, source: "cache", readOnly: true, cachedAt: cached.cached_at, reason: error.message, error };
      return { directory: clone(window.VendorsNewPreview), source: "preview", readOnly: true, cachedAt: window.VendorsNewPreview.snapshot_at, reason: error.message, error };
    }
  }

  window.VendorsNewRepository = { endpoint, cacheKey, load };
})();

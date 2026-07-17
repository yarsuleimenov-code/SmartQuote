(function () {
  const endpoint = "/api/item-catalog";
  const cacheKey = "zaberman-item-catalog-confirmed-cache-v1";
  const maxSupportedSchemaVersion = 2;

  function isSupportedCatalog(catalog) {
    const schemaVersion = Number(catalog?.schema_version);
    return Number.isInteger(schemaVersion) && schemaVersion >= 1 && schemaVersion <= maxSupportedSchemaVersion
      && typeof catalog.catalog_version === "string"
      && ["categories", "item_types", "item_variants", "packaging_profiles"].every((key) => Array.isArray(catalog[key]));
  }

  function requireSupportedCatalog(catalog) {
    if (!isSupportedCatalog(catalog)) throw Object.assign(new Error("Item Catalog API returned an unsupported catalog schema."), { code: "UNSUPPORTED_SCHEMA" });
    return catalog;
  }

  function readCache() {
    try {
      const value = JSON.parse(window.localStorage.getItem(cacheKey) || "null");
      return value?.cached_at && isSupportedCatalog(value.catalog) ? value : null;
    } catch { return null; }
  }

  function writeCache(catalog) {
    const confirmed = { cached_at: new Date().toISOString(), catalog };
    try { window.localStorage.setItem(cacheKey, JSON.stringify(confirmed)); } catch {}
    return confirmed;
  }

  async function parseResponse(response) {
    const text = await response.text();
    let data;
    try { data = JSON.parse(text); }
    catch { throw Object.assign(new Error("Item Catalog API returned invalid JSON."), { code: "INVALID_RESPONSE" }); }
    if (!response.ok || data?.success === false) {
      const error = new Error(data?.error || "Item Catalog API rejected the request.");
      Object.assign(error, data, { status: response.status });
      throw error;
    }
    return data;
  }

  async function load() {
    try {
      const catalog = requireSupportedCatalog(await parseResponse(await fetch(endpoint, { headers: { Accept: "application/json" }, cache: "no-store" })));
      writeCache(catalog);
      return { catalog, source: "remote", readOnly: false, cachedAt: null };
    } catch (error) {
      const cached = readCache();
      if (!cached) throw error;
      return { catalog: cached.catalog, source: "cache", readOnly: true, cachedAt: cached.cached_at, error };
    }
  }

  async function mutate(action, payload, catalogVersion, requestId) {
    const body = {
      action,
      request_id: requestId || `catalog-request-${Date.now()}-${Math.floor(Math.random() * 100000)}`,
      expected_catalog_version: catalogVersion,
      payload,
    };
    const result = await parseResponse(await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
    }));
    const refreshed = requireSupportedCatalog(await parseResponse(await fetch(endpoint, { headers: { Accept: "application/json" }, cache: "no-store" })));
    writeCache(refreshed);
    return { result, catalog: refreshed };
  }

  window.ItemCatalogRepository = { endpoint, cacheKey, load, mutate, readCache };
})();

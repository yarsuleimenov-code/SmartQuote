const fs = require("fs");
const vm = require("vm");

function assert(condition, message) { if (!condition) throw new Error(message); }
function storage(seed = {}) {
  const map = new Map(Object.entries(seed));
  return { getItem:key=>map.has(key)?map.get(key):null, setItem:(key,value)=>map.set(key,String(value)), removeItem:key=>map.delete(key), dump:()=>Object.fromEntries(map) };
}

async function loadRepository({ localStorage, fetch }) {
  const context = { window:{ localStorage }, fetch, console, Date, Math };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync("js/itemCatalogRepository.js", "utf8"), context);
  return context.window.ItemCatalogRepository;
}

(async () => {
  const catalog = { success:true, schema_version:1, catalog_version:"catalog-v1", categories:[], item_types:[], item_variants:[], packaging_profiles:[] };
  const onlineStorage = storage();
  const online = await loadRepository({ localStorage:onlineStorage, fetch:async()=>({ ok:true, status:200, text:async()=>JSON.stringify(catalog) }) });
  const loaded = await online.load();
  assert(loaded.source === "remote" && loaded.readOnly === false, "Remote catalog must be authoritative and writable for an authorized caller.");
  assert(JSON.parse(onlineStorage.getItem(online.cacheKey)).catalog.catalog_version === "catalog-v1", "Successful remote read must update confirmed cache.");

  const offlineStorage = storage(onlineStorage.dump());
  const offline = await loadRepository({ localStorage:offlineStorage, fetch:async()=>{ throw new Error("offline"); } });
  const cached = await offline.load();
  assert(cached.source === "cache" && cached.readOnly === true, "Offline fallback must be cached and read-only.");
  assert(cached.catalog.catalog_version === "catalog-v1", "Offline fallback must preserve the last confirmed version.");

  const beforeConflict = offlineStorage.getItem(offline.cacheKey);
  const conflict = await loadRepository({ localStorage:offlineStorage, fetch:async()=>({ ok:false, status:409, text:async()=>JSON.stringify({ success:false, conflict:true, code:"VERSION_CONFLICT" }) }) });
  let rejected = false;
  try { await conflict.mutate("save_item_variant", {}, "catalog-v1"); } catch (error) { rejected = error.conflict === true; }
  assert(rejected, "Version conflict must reject the mutation.");
  assert(offlineStorage.getItem(offline.cacheKey) === beforeConflict, "Rejected writes must not modify confirmed cache.");
  assert(!fs.readFileSync("js/storageBackup.js", "utf8").includes("zaberman-item-catalog-confirmed-cache-v1"), "Browser backup must not include centralized catalog cache.");

  console.log(JSON.stringify({ status:"passed", remoteSource:loaded.source, fallbackSource:cached.source, fallbackReadOnly:cached.readOnly, conflictRejected:rejected }, null, 2));
})().catch((error) => { console.error(error); process.exit(1); });

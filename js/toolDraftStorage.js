(function () {
  const keys = Object.freeze({
    crate: "smartquote-crate-drafts-v1",
    moving: "smartquote-moving-drafts-v1",
  });

  function storageKey(type) {
    if (!Object.hasOwn(keys, type)) throw new Error("Unknown draft type.");
    return keys[type];
  }

  function readRecords(key) {
    const records = JSON.parse(localStorage.getItem(key) ?? "[]");
    if (!Array.isArray(records) || records.some((record) => !record || typeof record.id !== "string" || typeof record.updatedAt !== "string" || !record.fields || typeof record.fields !== "object")) {
      throw new Error("Invalid draft data.");
    }
    return records.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  function list(type) {
    return readRecords(storageKey(type));
  }

  function estimateKey(type) {
    if (!Object.hasOwn(keys, type)) throw new Error("Unknown estimate type.");
    return "smartquote-" + type + "-estimates-v1";
  }

  function generate(type, draft, lines) {
    const key = estimateKey(type);
    const records = readRecords(key);
    const estimate = {
      id: crypto.randomUUID(), draftId: draft.id, updatedAt: new Date().toISOString(),
      fields: draft.fields, summary: draft.summary, lines,
    };
    localStorage.setItem(key, JSON.stringify([estimate, ...records]));
    return estimate;
  }

  function load(type, id) {
    return list(type).find((record) => record.id === id) ?? null;
  }

  function save(type, id, fields, summary) {
    const records = list(type);
    const index = id ? records.findIndex((record) => record.id === id) : -1;
    if (id && index < 0) throw new Error("This draft no longer exists.");
    const record = { id: id || crypto.randomUUID(), fields, summary, updatedAt: new Date().toISOString() };
    if (index < 0) records.unshift(record);
    else records[index] = record;
    localStorage.setItem(storageKey(type), JSON.stringify(records));
    return record;
  }

  function remove(type, id) {
    localStorage.setItem(storageKey(type), JSON.stringify(list(type).filter((record) => record.id !== id)));
  }

  window.ToolDraftStorage = { list, load, save, remove };
  window.ToolEstimateStorage = { generate, list: (type) => readRecords(estimateKey(type)) };
})();

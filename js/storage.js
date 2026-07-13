(function () {
  const key = "zaberman-calculator-draft";
  const estimateSnapshotKey = "zaberman-estimate-snapshot";
  const draftsKey = "zaberman-calculator-drafts";
  const currentDraftKey = "zaberman-current-draft-id";
  const estimateSnapshotsKey = "zaberman-estimate-snapshots";
  const currentEstimateKey = "zaberman-current-estimate-id";

  function readJson(storageKey, fallback) {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return fallback;
    try {
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  }

  function writeJson(storageKey, value) {
    localStorage.setItem(storageKey, JSON.stringify(value));
  }

  function createId(prefix) {
    return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  }

  function isSafeId(value) {
    return typeof value === "string" && /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(value);
  }

  function uniqueId(candidate, prefix, used) {
    if (isSafeId(candidate) && !used.has(candidate)) {
      used.add(candidate);
      return candidate;
    }
    let replacement;
    do {
      replacement = createId(prefix);
    } while (used.has(replacement));
    used.add(replacement);
    return replacement;
  }

  function normalizeItems(items, preferredIds = []) {
    if (!Array.isArray(items)) return [];
    const used = new Set();
    return items.map((item, index) => ({
      ...(item && typeof item === "object" ? item : {}),
      id: uniqueId(preferredIds[index] || item?.id, "item", used),
    }));
  }

  function normalizeDraftRecord(draft, usedDraftIds = new Set()) {
    const normalized = draft && typeof draft === "object" ? { ...draft } : {};
    normalized.localId = uniqueId(normalized.localId, "draft", usedDraftIds);
    normalized.items = normalizeItems(normalized.items);
    return normalized;
  }

  function normalizeEstimateRecord(snapshot, usedSnapshotIds = new Set()) {
    const normalized = snapshot && typeof snapshot === "object" ? { ...snapshot } : {};
    normalized.snapshotId = uniqueId(normalized.snapshotId, "estimate", usedSnapshotIds);
    const quote = normalized.quote && typeof normalized.quote === "object" ? { ...normalized.quote } : normalized.quote;
    const quoteItems = normalizeItems(quote?.items);
    if (quote) quote.items = quoteItems;
    const result = normalized.result && typeof normalized.result === "object" ? { ...normalized.result } : normalized.result;
    if (result) result.items = normalizeItems(result.items, quoteItems.map((item) => item.id));
    normalized.quote = quote;
    normalized.result = result;
    return normalized;
  }

  function normalizeList(storageKey, records, normalizer, persist = true) {
    const source = Array.isArray(records) ? records : [];
    const used = new Set();
    const normalized = source.map((record) => normalizer(record, used));
    if (persist && JSON.stringify(source) !== JSON.stringify(normalized)) writeJson(storageKey, normalized);
    return normalized;
  }

  function createDisplayId(prefix) {
    const shortPrefix = prefix === "EST" ? "ES" : "DF";
    const timePart = Date.now().toString(36).slice(-4).toUpperCase();
    const randomPart = Math.floor(Math.random() * 1296).toString(36).padStart(2, "0").toUpperCase();
    return `${shortPrefix}-${timePart}${randomPart}`;
  }

  function isPlaceholderId(value) {
    return !value || ["QQ-NEW", "EST-NEW", "EST-291"].includes(value);
  }

  function normalizeDrafts() {
    const drafts = normalizeList(draftsKey, readJson(draftsKey, []), normalizeDraftRecord);
    if (drafts.length) return drafts;
    const legacy = readJson(key, null);
    if (!legacy) return [];
    const migrated = normalizeDraftRecord(legacy);
    writeJson(draftsKey, [migrated]);
    localStorage.setItem(currentDraftKey, migrated.localId);
    localStorage.setItem(key, JSON.stringify(migrated));
    return [migrated];
  }

  function normalizeEstimates() {
    const snapshots = normalizeList(estimateSnapshotsKey, readJson(estimateSnapshotsKey, []), normalizeEstimateRecord);
    if (snapshots.length) return snapshots;
    const legacy = readJson(estimateSnapshotKey, null);
    if (!legacy) return [];
    const migrated = normalizeEstimateRecord(legacy);
    writeJson(estimateSnapshotsKey, [migrated]);
    localStorage.setItem(currentEstimateKey, migrated.snapshotId);
    localStorage.setItem(estimateSnapshotKey, JSON.stringify(migrated));
    return [migrated];
  }

  window.CalculatorStorage = {
    save(draft) {
      const normalizedDraft = normalizeDraftRecord(draft);
      const estimateId = isPlaceholderId(draft.estimateId) ? createDisplayId("DRAFT") : draft.estimateId;
      const snapshot = {
        ...normalizedDraft,
        estimateId,
        updatedAt: new Date().toISOString(),
      };
      draft.localId = snapshot.localId;
      draft.estimateId = snapshot.estimateId;

      const drafts = normalizeDrafts();
      const index = drafts.findIndex((entry) => entry.localId === snapshot.localId);
      if (index >= 0) {
        drafts[index] = snapshot;
      } else {
        drafts.unshift(snapshot);
      }

      writeJson(draftsKey, drafts);
      localStorage.setItem(currentDraftKey, snapshot.localId);
      localStorage.setItem(key, JSON.stringify(snapshot));
      return true;
    },
    load(id) {
      const drafts = normalizeDrafts();
      const targetId = id || localStorage.getItem(currentDraftKey);
      return drafts.find((draft) => draft.localId === targetId) || drafts[0] || null;
    },
    listDrafts() {
      return normalizeDrafts().sort((a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")));
    },
    selectDraft(id) {
      const draft = this.load(id);
      if (!draft) return null;
      localStorage.setItem(currentDraftKey, draft.localId);
      localStorage.setItem(key, JSON.stringify(draft));
      return draft;
    },
    clear() {
      localStorage.removeItem(key);
      localStorage.removeItem(currentDraftKey);
    },
    deleteDraft(id) {
      const drafts = normalizeDrafts().filter((draft) => draft.localId !== id);
      writeJson(draftsKey, drafts);
      if (localStorage.getItem(currentDraftKey) !== id) return;
      const next = drafts[0] || null;
      if (next) {
        localStorage.setItem(currentDraftKey, next.localId);
        localStorage.setItem(key, JSON.stringify(next));
      } else {
        this.clear();
      }
    },
    saveEstimateSnapshot(snapshot) {
      snapshot = normalizeEstimateRecord(snapshot);
      const variablesSnapshot = snapshot.variablesSnapshot || window.PricingConfig?.snapshot?.() || null;
      const calculationTimestamp = snapshot.calculationTimestamp || snapshot.createdAt || new Date().toISOString();
      const estimateId = isPlaceholderId(snapshot.estimateId || snapshot.quote?.estimateId)
        ? createDisplayId("EST")
        : snapshot.estimateId || snapshot.quote?.estimateId;
      const saved = {
        ...snapshot,
        estimateId,
        formulaVersion: snapshot.formulaVersion || window.CalculatorVariables?.formulaVersion || "unknown",
        variablesVersion: snapshot.variablesVersion || variablesSnapshot?.variablesVersion || "unknown",
        variablesSnapshot,
        calculationContract: snapshot.calculationContract || snapshot.result?.calculationContract || null,
        calculationTimestamp,
        sourceDraftId: snapshot.sourceDraftId || snapshot.quote?.localId || localStorage.getItem(currentDraftKey) || null,
        fuelPricesUsed: snapshot.fuelPricesUsed || variablesSnapshot?.fuelPrices || null,
        vehicleUsed: snapshot.vehicleUsed || snapshot.result?.vehicle || null,
        totalPrice: snapshot.totalPrice ?? snapshot.result?.totals?.finalPrice ?? 0,
        extraLaborPeople: snapshot.extraLaborPeople ?? snapshot.result?.totals?.extraLaborPeople ?? snapshot.quote?.options?.extraLaborPeople ?? 0,
        extraLaborHours: snapshot.extraLaborHours ?? snapshot.result?.totals?.extraLaborHours ?? snapshot.quote?.options?.extraLaborHours ?? 0,
        extraLaborRate: snapshot.extraLaborRate ?? snapshot.result?.totals?.extraLaborRate ?? snapshot.quote?.options?.extraLaborRate ?? 50,
        extraLaborCost: snapshot.extraLaborCost ?? snapshot.result?.totals?.extraLaborCost ?? 0,
        effectiveCostPerCuFt: snapshot.effectiveCostPerCuFt ?? snapshot.result?.totals?.effectiveCostPerCuFt ?? 0,
        quote: snapshot.quote ? { ...snapshot.quote, estimateId } : snapshot.quote,
        snapshotId: snapshot.snapshotId || createId("estimate"),
      };

      const snapshots = normalizeEstimates();
      const index = snapshots.findIndex((entry) => entry.snapshotId === saved.snapshotId);
      if (index >= 0) {
        snapshots[index] = saved;
      } else {
        snapshots.unshift(saved);
      }

      writeJson(estimateSnapshotsKey, snapshots);
      localStorage.setItem(currentEstimateKey, saved.snapshotId);
      localStorage.setItem(estimateSnapshotKey, JSON.stringify(saved));
      return true;
    },
    loadEstimateSnapshot(id) {
      const snapshots = normalizeEstimates();
      const targetId = id || localStorage.getItem(currentEstimateKey);
      return snapshots.find((snapshot) => snapshot.snapshotId === targetId) || snapshots[0] || null;
    },
    listEstimateSnapshots() {
      return normalizeEstimates().sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
    },
    selectEstimateSnapshot(id) {
      const snapshot = this.loadEstimateSnapshot(id);
      if (!snapshot) return null;
      localStorage.setItem(currentEstimateKey, snapshot.snapshotId);
      localStorage.setItem(estimateSnapshotKey, JSON.stringify(snapshot));
      return snapshot;
    },
    updateEstimateSnapshot(id, patch) {
      const snapshots = normalizeEstimates();
      const index = snapshots.findIndex((snapshot) => snapshot.snapshotId === id);
      if (index < 0) return null;
      const updated = {
        ...snapshots[index],
        ...patch,
        statusUpdatedAt: patch.status && !patch.statusUpdatedAt ? new Date().toISOString() : patch.statusUpdatedAt || snapshots[index].statusUpdatedAt,
        updatedAt: new Date().toISOString(),
      };
      snapshots[index] = updated;
      writeJson(estimateSnapshotsKey, snapshots);
      if (localStorage.getItem(currentEstimateKey) === id) {
        localStorage.setItem(estimateSnapshotKey, JSON.stringify(updated));
      }
      return updated;
    },
    clearEstimateSnapshot() {
      localStorage.removeItem(estimateSnapshotKey);
      localStorage.removeItem(currentEstimateKey);
    },
    deleteEstimateSnapshot(id) {
      const snapshots = normalizeEstimates().filter((snapshot) => snapshot.snapshotId !== id);
      writeJson(estimateSnapshotsKey, snapshots);
      if (localStorage.getItem(currentEstimateKey) !== id) return;
      const next = snapshots[0] || null;
      if (next) {
        localStorage.setItem(currentEstimateKey, next.snapshotId);
        localStorage.setItem(estimateSnapshotKey, JSON.stringify(next));
      } else {
        this.clearEstimateSnapshot();
      }
    },
    isSafeId,
    normalizeItemIds(items) {
      return normalizeItems(items);
    },
    sanitizeStoredJson(storageKey, raw) {
      if (typeof raw !== "string" || !raw) return raw;
      let value;
      try {
        value = JSON.parse(raw);
      } catch {
        return raw;
      }
      if (storageKey === draftsKey) return JSON.stringify(normalizeList(storageKey, value, normalizeDraftRecord, false));
      if (storageKey === key) return JSON.stringify(normalizeDraftRecord(value));
      if (storageKey === estimateSnapshotsKey) return JSON.stringify(normalizeList(storageKey, value, normalizeEstimateRecord, false));
      if (storageKey === estimateSnapshotKey) return JSON.stringify(normalizeEstimateRecord(value));
      return raw;
    },
  };
})();

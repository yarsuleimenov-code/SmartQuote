(function () {
  const storageKey = "zaberman-pricing-config";
  const storageKeys = {
    currentVariables: "currentVariables",
    variablesVersions: "variablesVersions",
    vehicles: "vehicles",
    vehiclesSeedVersion: "vehiclesSeedVersion",
    routeEconomics: "routeEconomics",
    routeEconomicsSeedVersion: "routeEconomicsSeedVersion",
    fuelPrices: "fuelPrices",
    drafts: "drafts",
    estimates: "estimates",
    calculationLogs: "calculationLogs",
  };
  const baseline = cloneData(window.CalculatorVariables || {});
  const legacyVariablesVersions = new Set(["baseline-2026-06-02"]);
  const vehiclesSeedVersion = "business-seed-2026-06-29-v4";
  const routeEconomicsSeedVersion = "route-economics-seed-2026-07-06-v1";

  function cloneData(value) {
    return JSON.parse(JSON.stringify(value || {}));
  }

  function canUseLocalStorage() {
    try {
      return Boolean(window.localStorage);
    } catch {
      return false;
    }
  }

  function readSavedConfig() {
    if (!canUseLocalStorage()) return {};
    try {
      return JSON.parse(window.localStorage.getItem(storageKey) || "{}");
    } catch {
      return {};
    }
  }

  function writeSavedConfig(config) {
    if (!canUseLocalStorage()) return false;
    window.localStorage.setItem(storageKey, JSON.stringify(config || {}));
    return true;
  }

  function readJson(storageName, fallback) {
    if (!canUseLocalStorage()) return fallback;
    try {
      const raw = window.localStorage.getItem(storageName);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeJsonIfMissing(storageName, value) {
    if (!canUseLocalStorage() || window.localStorage.getItem(storageName)) return false;
    window.localStorage.setItem(storageName, JSON.stringify(value));
    return true;
  }

  function migrateSavedBaselineConfigIfNeeded() {
    const saved = readSavedConfig();
    if (!legacyVariablesVersions.has(saved.variablesVersion)) return false;
    if (Number(saved.settings?.marginRate) !== 0.3) return false;
    saved.variablesVersion = baseline.variablesVersion;
    saved.updatedAt = baseline.updatedAt;
    saved.updatedBy = baseline.updatedBy;
    saved.changeNotes = baseline.changeNotes;
    saved.settings.marginRate = baseline.settings?.marginRate;
    return writeSavedConfig(saved);
  }

  function vehicleIdFromName(name) {
    return String(name || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || `vehicle-${Date.now()}`;
  }

  function normalizeVehicle(vehicle) {
    const raw = vehicle || {};
    const vehicleName = raw.vehicleName || raw.name || "";
    const capacityCuFt = Number(raw.capacityCuFt ?? raw.volume ?? 0);
    const maxWeightLb = Number(raw.maxWeightLb ?? raw.payload ?? 0);
    const maintenanceCostPerMile = Number(raw.maintenanceCostPerMile ?? raw.maintenancePerMile ?? raw.costPerMile ?? 0);
    const depreciationPerMile = Number(raw.depreciationPerMile ?? 0);
    const fuelPerMile = Number(raw.fuelPerMile || 0);
    const volume = capacityCuFt;
    const payload = maxWeightLb;
    const calculationMpg = Number(raw.calculationMpg || 0);
    const normalized = {
      ...cloneData(raw),
      vehicleId: raw.vehicleId || vehicleIdFromName(vehicleName),
      vehicleName,
      name: vehicleName,
      category: raw.category || "Vehicle",
      capacityCuFt,
      volume,
      maxWeightLb,
      payload,
      fuelType: raw.fuelType === "Regular" ? "Regular" : "Diesel",
      mpg: Number(raw.mpg || 0),
      calculationMpg: calculationMpg || Number(raw.mpg || 0),
      passengerCapacity: Math.max(Number(raw.passengerCapacity || 1), 1),
      cargoInteriorLengthIn: Number(raw.cargoInteriorLengthIn || 0),
      cargoInteriorWidthIn: Number(raw.cargoInteriorWidthIn || 0),
      cargoInteriorHeightIn: Number(raw.cargoInteriorHeightIn || 0),
      doorOpeningWidthIn: Number(raw.doorOpeningWidthIn || 0),
      doorOpeningHeightIn: Number(raw.doorOpeningHeightIn || 0),
      rampFlag: raw.rampFlag === true,
      liftGateFlag: raw.liftGateFlag === true,
      bodySpecsStatus: raw.bodySpecsStatus || "Not configured",
      maintenanceCostPerMile,
      maintenancePerMile: maintenanceCostPerMile,
      depreciationPerMile,
      active: raw.active !== false,
    };

    normalized.fuelPerMile = fuelPerMile;
    normalized.fuelPerMilePerCuFt = Number(raw.fuelPerMilePerCuFt || (volume > 0 ? fuelPerMile / volume : 0));
    normalized.fuelPerMilePerLb = Number(raw.fuelPerMilePerLb || (payload > 0 ? fuelPerMile / payload : 0));
    normalized.maintenancePerMilePerCuFt = Number(raw.maintenancePerMilePerCuFt || (volume > 0 ? maintenanceCostPerMile / volume : 0));
    normalized.maintenancePerMilePerLb = Number(raw.maintenancePerMilePerLb || (payload > 0 ? maintenanceCostPerMile / payload : 0));
    return normalized;
  }

  function normalizeVehicles(vehicles) {
    return (Array.isArray(vehicles) ? vehicles : []).map(normalizeVehicle);
  }

  function normalizeRouteDirection(direction, routePairId = "") {
    const raw = direction || {};
    return {
      ...cloneData(raw),
      id: raw.id || `${routePairId || "route"}-${String(raw.originMarket || "origin").toLowerCase()}-${String(raw.destinationMarket || "destination").toLowerCase()}`,
      routePairId: raw.routePairId || routePairId,
      originMarket: String(raw.originMarket || "").trim(),
      destinationMarket: String(raw.destinationMarket || "").trim(),
      distanceMiles: Number(raw.distanceMiles || 0),
      plannedUtilization: raw.plannedUtilization === "" || raw.plannedUtilization === null || raw.plannedUtilization === undefined
        ? null
        : Number(raw.plannedUtilization),
      revenueAllocationShare: raw.revenueAllocationShare === "" || raw.revenueAllocationShare === null || raw.revenueAllocationShare === undefined
        ? null
        : Number(raw.revenueAllocationShare),
      active: raw.active !== false,
      updatedAt: raw.updatedAt || new Date().toISOString(),
      updatedBy: raw.updatedBy || "System",
      changeNotes: raw.changeNotes || "",
    };
  }

  function normalizeRoutePair(routePair) {
    const raw = routePair || {};
    const id = raw.id || `${String(raw.originMarket || "origin").toLowerCase()}-${String(raw.destinationMarket || "destination").toLowerCase()}`;
    return {
      ...cloneData(raw),
      id,
      name: raw.name || id,
      originMarket: String(raw.originMarket || "").trim(),
      destinationMarket: String(raw.destinationMarket || "").trim(),
      targetMarginRate: raw.targetMarginRate === "" || raw.targetMarginRate === null || raw.targetMarginRate === undefined
        ? null
        : Number(raw.targetMarginRate),
      roundTripManagerFee: Number(raw.roundTripManagerFee || 0),
      oneWayManagerFee: Number(raw.oneWayManagerFee || 0),
      active: raw.active !== false,
      updatedAt: raw.updatedAt || new Date().toISOString(),
      updatedBy: raw.updatedBy || "System",
      changeNotes: raw.changeNotes || "",
      directions: (Array.isArray(raw.directions) ? raw.directions : []).map((routeDirection) => normalizeRouteDirection(routeDirection, id)),
    };
  }

  function normalizeRouteEconomics(config) {
    const raw = config || {};
    return {
      routeEconomicsConfigVersion: raw.routeEconomicsConfigVersion || routeEconomicsSeedVersion,
      routeEconomicsMode: raw.routeEconomicsMode || "ROUTE_PAIR_REVENUE_ALLOCATION",
      routeEconomicsActivationMode: ["OFF", "SHADOW", "ACTIVE"].includes(raw.routeEconomicsActivationMode)
        ? raw.routeEconomicsActivationMode
        : "SHADOW",
      routeEconomicsCandidateFormulaVersionV2: raw.routeEconomicsCandidateFormulaVersionV2 || "route-pair-floor-protected-allocation-v2",
      sharedCostAllocationMethod: raw.sharedCostAllocationMethod || "PLANNED_CAPACITY_SHARE",
      fallbackPlannedUtilization: raw.fallbackPlannedUtilization === "" || raw.fallbackPlannedUtilization === null || raw.fallbackPlannedUtilization === undefined
        ? 0.75
        : Number(raw.fallbackPlannedUtilization),
      priceImpactThresholds: {
        informationalMaxDeltaPercent: Number(raw.priceImpactThresholds?.informationalMaxDeltaPercent ?? 0.1),
        reviewRequiredMaxDeltaPercent: Number(raw.priceImpactThresholds?.reviewRequiredMaxDeltaPercent ?? 0.2),
      },
      updatedAt: raw.updatedAt || new Date().toISOString(),
      updatedBy: raw.updatedBy || "System",
      changeNotes: raw.changeNotes || "",
      routePairs: (Array.isArray(raw.routePairs) ? raw.routePairs : []).map(normalizeRoutePair),
    };
  }

  function defaultRouteEconomics() {
    return normalizeRouteEconomics(baseline.routeEconomics || {});
  }

  function validateRouteEconomics(config) {
    const normalized = normalizeRouteEconomics(config);
    const errors = [];
    const fallback = Number(normalized.fallbackPlannedUtilization);
    if (!(fallback > 0 && fallback <= 1)) {
      errors.push("Fallback planned utilization must be greater than 0% and less than or equal to 100%.");
    }
    if (!["OFF", "SHADOW", "ACTIVE"].includes(normalized.routeEconomicsActivationMode)) {
      errors.push("Route Economics activation mode must be OFF, SHADOW, or ACTIVE.");
    }
    if (!["PLANNED_CAPACITY_SHARE"].includes(normalized.sharedCostAllocationMethod)) {
      errors.push("Shared cost allocation method must be PLANNED_CAPACITY_SHARE.");
    }
    const informationalThreshold = Number(normalized.priceImpactThresholds?.informationalMaxDeltaPercent);
    const reviewThreshold = Number(normalized.priceImpactThresholds?.reviewRequiredMaxDeltaPercent);
    if (!(informationalThreshold >= 0 && reviewThreshold >= informationalThreshold)) {
      errors.push("Price impact thresholds must be non-negative and ordered informational <= review.");
    }

    const activeDirectionKeys = new Map();

    normalized.routePairs.forEach((routePair) => {
      if (!routePair.active) return;
      const activeDirections = routePair.directions.filter((direction) => direction.active !== false);
      if (activeDirections.length === 0) {
        errors.push(`${routePair.name}: at least one active route direction is required.`);
        return;
      }
      activeDirections.forEach((direction) => {
        const utilization = Number(direction.plannedUtilization);
        if (!(utilization > 0 && utilization <= 1)) {
          errors.push(`${direction.id}: planned utilization must be greater than 0% and less than or equal to 100%.`);
        }
        const allocation = Number(direction.revenueAllocationShare);
        if (!(allocation >= 0 && allocation <= 1)) {
          errors.push(`${direction.id}: revenue allocation must be between 0% and 100%.`);
        }
        const directionKey = `${direction.originMarket}->${direction.destinationMarket}`;
        if (!activeDirectionKeys.has(directionKey)) activeDirectionKeys.set(directionKey, []);
        activeDirectionKeys.get(directionKey).push(`${routePair.id}/${direction.id}`);
      });
      if (activeDirections.length === 2) {
        const allocationTotal = activeDirections.reduce((sum, direction) => sum + Number(direction.revenueAllocationShare || 0), 0);
        if (Math.abs(allocationTotal - 1) > 0.0001) {
          errors.push(`${routePair.name}: active direction revenue allocations must total 100%.`);
        }
      }
    });
    activeDirectionKeys.forEach((matches, directionKey) => {
      if (matches.length > 1) {
        errors.push(`${directionKey}: ambiguous active Route Direction match across ${matches.join(", ")}.`);
      }
    });

    return {
      valid: errors.length === 0,
      errors,
      normalized,
    };
  }

  function seedVehicleById() {
    return new Map(normalizeVehicles(baseline.vehicleTypes || []).map((vehicle) => [vehicle.vehicleId, vehicle]));
  }

  function seedVehicleByName() {
    return new Map(normalizeVehicles(baseline.vehicleTypes || []).map((vehicle) => [vehicle.vehicleName, vehicle]));
  }

  function mergeSeedVehicleBusinessFields(vehicle) {
    const normalized = normalizeVehicle(vehicle);
    const seed = seedVehicleById().get(normalized.vehicleId) || seedVehicleByName().get(normalized.vehicleName);
    if (!seed) return normalized;

    return normalizeVehicle({
      ...normalized,
      vehicleId: seed.vehicleId,
      vehicleName: seed.vehicleName,
      name: seed.vehicleName,
      category: seed.category,
      capacityCuFt: seed.capacityCuFt,
      maxWeightLb: seed.maxWeightLb,
      fuelType: seed.fuelType,
      mpg: seed.mpg,
      calculationMpg: seed.calculationMpg,
      passengerCapacity: seed.passengerCapacity,
      cargoInteriorLengthIn: seed.cargoInteriorLengthIn,
      cargoInteriorWidthIn: seed.cargoInteriorWidthIn,
      cargoInteriorHeightIn: seed.cargoInteriorHeightIn,
      doorOpeningWidthIn: seed.doorOpeningWidthIn,
      doorOpeningHeightIn: seed.doorOpeningHeightIn,
      rampFlag: seed.rampFlag,
      liftGateFlag: seed.liftGateFlag,
      bodySpecsStatus: seed.bodySpecsStatus,
      maintenanceCostPerMile: seed.maintenanceCostPerMile,
      depreciationPerMile: seed.depreciationPerMile,
      totalPriceReference: seed.totalPriceReference,
      milesLastReference: seed.milesLastReference,
      active: normalized.active !== false,
    });
  }

  function migrateVehiclesSeedIfNeeded() {
    if (!canUseLocalStorage()) return false;
    const currentSeedVersion = window.localStorage.getItem(storageKeys.vehiclesSeedVersion);
    const existingVehicles = readJson(storageKeys.vehicles, null);
    const needsSeed = !Array.isArray(existingVehicles) || existingVehicles.length === 0 || existingVehicles.some((vehicle) => !vehicle.vehicleId);
    if (needsSeed) {
      window.localStorage.setItem(storageKeys.vehicles, JSON.stringify(normalizeVehicles(window.CalculatorVariables?.vehicleTypes || [])));
      window.localStorage.setItem(storageKeys.vehiclesSeedVersion, vehiclesSeedVersion);
      return true;
    }
    if (currentSeedVersion !== vehiclesSeedVersion) {
      window.localStorage.setItem(storageKeys.vehicles, JSON.stringify(existingVehicles.map(mergeSeedVehicleBusinessFields)));
      window.localStorage.setItem(storageKeys.vehiclesSeedVersion, vehiclesSeedVersion);
      return true;
    }
    return false;
  }

  function mergeSeedRouteEconomics(existingConfig) {
    const seed = defaultRouteEconomics();
    const existing = normalizeRouteEconomics(existingConfig);
    const existingPairsById = new Map(existing.routePairs.map((routePair) => [routePair.id, routePair]));
    const routePairs = existing.routePairs.slice();

    seed.routePairs.forEach((seedPair) => {
      const existingPair = existingPairsById.get(seedPair.id);
      if (!existingPair) {
        routePairs.push(seedPair);
        return;
      }

      const existingDirectionsById = new Map(existingPair.directions.map((direction) => [direction.id, direction]));
      seedPair.directions.forEach((seedDirection) => {
        if (!existingDirectionsById.has(seedDirection.id)) existingPair.directions.push(seedDirection);
      });

      ["roundTripManagerFee", "oneWayManagerFee", "targetMarginRate", "originMarket", "destinationMarket", "name"].forEach((field) => {
        if (existingPair[field] === undefined || existingPair[field] === null || existingPair[field] === "") {
          existingPair[field] = seedPair[field];
        }
      });
    });

    return normalizeRouteEconomics({
      ...seed,
      ...existing,
      routePairs,
    });
  }

  function migrateRouteEconomicsSeedIfNeeded() {
    if (!canUseLocalStorage()) return false;
    const currentSeedVersion = window.localStorage.getItem(storageKeys.routeEconomicsSeedVersion);
    const existingConfig = readJson(storageKeys.routeEconomics, null);
    if (!existingConfig || !Array.isArray(existingConfig.routePairs)) {
      window.localStorage.setItem(storageKeys.routeEconomics, JSON.stringify(defaultRouteEconomics()));
      window.localStorage.setItem(storageKeys.routeEconomicsSeedVersion, routeEconomicsSeedVersion);
      return true;
    }
    if (currentSeedVersion !== routeEconomicsSeedVersion) {
      window.localStorage.setItem(storageKeys.routeEconomics, JSON.stringify(mergeSeedRouteEconomics(existingConfig)));
      window.localStorage.setItem(storageKeys.routeEconomicsSeedVersion, routeEconomicsSeedVersion);
      return true;
    }
    return false;
  }

  function isPlainObject(value) {
    return Boolean(value) && typeof value === "object" && !Array.isArray(value);
  }

  function mergeInto(target, source) {
    Object.entries(source || {}).forEach(([key, value]) => {
      if (typeof target[key] === "function") return;
      if (Array.isArray(value)) {
        target[key] = cloneData(value);
      } else if (isPlainObject(value) && isPlainObject(target[key])) {
        mergeInto(target[key], value);
      } else if (value !== undefined) {
        target[key] = value;
      }
    });
    return target;
  }

  function snapshot() {
    const current = window.CalculatorVariables || {};
    const vehicles = readVehicles();
    return {
      formulaVersion: current.formulaVersion || "unknown",
      variablesVersion: current.variablesVersion || "unknown",
      updatedAt: current.updatedAt || "",
      updatedBy: current.updatedBy || "",
      changeNotes: current.changeNotes || "",
      settings: cloneData(current.settings),
      warningRules: cloneData(current.warningRules),
      packagingRates: cloneData(current.packagingRates),
      protectionPlans: cloneData(current.protectionPlans),
      fuelPrices: cloneData(readJson(storageKeys.fuelPrices, current.fuelPrices || [])),
      vehicleTypes: cloneData(vehicles),
      routeEconomics: cloneData(readRouteEconomics()),
      distanceMatrix: cloneData(current.distanceMatrix),
      itemHandlingMultipliers: cloneData(current.itemHandlingMultipliers),
    };
  }

  function baselineRecord() {
    const currentSnapshot = snapshot();
    return {
      variablesVersion: currentSnapshot.variablesVersion,
      formulaVersion: currentSnapshot.formulaVersion,
      status: "baseline",
      updatedAt: currentSnapshot.updatedAt,
      updatedBy: currentSnapshot.updatedBy,
      changeNotes: currentSnapshot.changeNotes,
      variablesSnapshot: currentSnapshot,
    };
  }

  function defaultFuelPrices() {
    const timestamp = baseline.updatedAt || new Date().toISOString();
    const defaultPrices = baseline.fuelPrices || [
      {
        fuelType: "Regular",
        currentAvg: 4.555,
        fuelSurchargePct: 10,
        internalFuelPrice: 5.0105,
      },
      {
        fuelType: "Diesel",
        currentAvg: 5.652,
        fuelSurchargePct: 10,
        internalFuelPrice: 6.2172,
      },
    ];
    return defaultPrices.map((fuel) => ({
      variablesVersion: baseline.variablesVersion || "baseline",
      updatedAt: timestamp,
      updatedBy: baseline.updatedBy || "System",
      ...fuel,
    }));
  }

  function initializeStorageStructure() {
    if (!canUseLocalStorage()) return false;
    migrateVehiclesSeedIfNeeded();
    applyVehiclesToRuntime();
    migrateRouteEconomicsSeedIfNeeded();
    applyRouteEconomicsToRuntime();
    const currentSnapshot = snapshot();
    const storedSnapshot = readJson(storageKeys.currentVariables, null);
    if (legacyVariablesVersions.has(storedSnapshot?.variablesVersion)) {
      window.localStorage.setItem(storageKeys.currentVariables, JSON.stringify(currentSnapshot));
      const versions = readJson(storageKeys.variablesVersions, []);
      if (Array.isArray(versions) && !versions.some((record) => record?.variablesVersion === currentSnapshot.variablesVersion)) {
        window.localStorage.setItem(storageKeys.variablesVersions, JSON.stringify([baselineRecord(), ...versions]));
      }
    }
    writeJsonIfMissing(storageKeys.currentVariables, currentSnapshot);
    writeJsonIfMissing(storageKeys.variablesVersions, [baselineRecord()]);
    writeJsonIfMissing(storageKeys.fuelPrices, defaultFuelPrices());
    writeJsonIfMissing(storageKeys.drafts, []);
    writeJsonIfMissing(storageKeys.estimates, []);
    writeJsonIfMissing(storageKeys.calculationLogs, []);
    return true;
  }

  function readVehicles() {
    const stored = readJson(storageKeys.vehicles, null);
    const source = Array.isArray(stored) && stored.length ? stored : window.CalculatorVariables?.vehicleTypes || [];
    return normalizeVehicles(source);
  }

  function getActiveVehicles() {
    const active = readVehicles().filter((vehicle) => vehicle.active !== false);
    return active.length ? active : readVehicles();
  }

  function saveVehicles(vehicles) {
    const normalized = normalizeVehicles(vehicles);
    if (canUseLocalStorage()) window.localStorage.setItem(storageKeys.vehicles, JSON.stringify(normalized));
    window.CalculatorVariables.vehicleTypes = normalized;
    return normalized;
  }

  function applyVehiclesToRuntime() {
    window.CalculatorVariables.vehicleTypes = readVehicles();
    return window.CalculatorVariables.vehicleTypes;
  }

  function readRouteEconomics() {
    const stored = readJson(storageKeys.routeEconomics, null);
    const source = stored || window.CalculatorVariables?.routeEconomics || defaultRouteEconomics();
    return normalizeRouteEconomics(source);
  }

  function routeEconomicsVersionPayload(config) {
    const cloned = cloneData(normalizeRouteEconomics(config));
    delete cloned.routeEconomicsConfigVersion;
    delete cloned.updatedAt;
    return JSON.stringify(cloned);
  }

  function nextRouteEconomicsConfigVersion(previousVersion) {
    const current = String(previousVersion || routeEconomicsSeedVersion);
    const match = current.match(/^(.*-v)(\d+)$/);
    if (match) return `${match[1]}${Number(match[2]) + 1}`;
    return `${current}-v2`;
  }

  function saveRouteEconomics(config) {
    const validation = validateRouteEconomics(config);
    if (!validation.valid) {
      const error = new Error(validation.errors.join(" "));
      error.validationErrors = validation.errors;
      throw error;
    }
    const current = readRouteEconomics();
    const changed = routeEconomicsVersionPayload(current) !== routeEconomicsVersionPayload(validation.normalized);
    const normalized = {
      ...validation.normalized,
      routeEconomicsConfigVersion: changed
        ? nextRouteEconomicsConfigVersion(current.routeEconomicsConfigVersion)
        : current.routeEconomicsConfigVersion,
      updatedAt: new Date().toISOString(),
    };
    if (canUseLocalStorage()) {
      window.localStorage.setItem(storageKeys.routeEconomics, JSON.stringify(normalized));
      window.localStorage.setItem(storageKeys.routeEconomicsSeedVersion, routeEconomicsSeedVersion);
    }
    window.CalculatorVariables.routeEconomics = normalized;
    return normalized;
  }

  function applyRouteEconomicsToRuntime() {
    window.CalculatorVariables.routeEconomics = readRouteEconomics();
    return window.CalculatorVariables.routeEconomics;
  }

  function applySavedConfig() {
    mergeInto(window.CalculatorVariables, readSavedConfig());
    // Formula version is owned by the deployed calculation contract, not by a legacy local value override.
    window.CalculatorVariables.formulaVersion = baseline.formulaVersion;
    applyVehiclesToRuntime();
    applyRouteEconomicsToRuntime();
    return window.CalculatorVariables;
  }

  window.PricingConfig = {
    storageKey,
    storageKeys,
    baseline,
    applySavedConfig,
    readSavedConfig,
    initializeStorageStructure,
    readStorageBucket(name, fallback = null) {
      return readJson(storageKeys[name] || name, fallback);
    },
    normalizeVehicle,
    normalizeRouteEconomics,
    validateRouteEconomics,
    readVehicles,
    getActiveVehicles,
    saveVehicles,
    readRouteEconomics,
    saveRouteEconomics,
    saveAdminConfig(config) {
      writeSavedConfig(config);
      const applied = applySavedConfig();
      initializeStorageStructure();
      return applied;
    },
    resetAdminConfig() {
      if (canUseLocalStorage()) window.localStorage.removeItem(storageKey);
      window.CalculatorVariables = mergeInto(window.CalculatorVariables, baseline);
      initializeStorageStructure();
      return window.CalculatorVariables;
    },
    snapshot,
  };

  migrateSavedBaselineConfigIfNeeded();
  applySavedConfig();
  initializeStorageStructure();
  applyVehiclesToRuntime();
  applyRouteEconomicsToRuntime();
})();

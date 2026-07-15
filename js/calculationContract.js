(function () {
  const contractVersion = "smartquote-calculation-v1";
  const traceVersion = "normalized-formula-trace-v1";

  function clone(value) {
    return JSON.parse(JSON.stringify(value ?? null));
  }

  function number(value, fallback = 0) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }

  function money(value) {
    return Math.round(number(value) * 100) / 100;
  }

  function ratio(numerator, denominator) {
    const parsedDenominator = number(denominator);
    return parsedDenominator ? number(numerator) / parsedDenominator : 0;
  }

  function financialFloorStatus(revenue, hardCostFloor, fullyAllocatedCostFloor) {
    const parsedRevenue = number(revenue);
    const hardFloor = number(hardCostFloor);
    const fullyAllocatedFloor = number(fullyAllocatedCostFloor);
    if (parsedRevenue >= fullyAllocatedFloor) return "STANDARD";
    if (parsedRevenue >= hardFloor) return "APPROVAL_REQUIRED";
    return "BLOCK";
  }

  function normalizeItem(item, index) {
    const source = item || {};
    return {
      ...clone(source),
      id: source.id || `item-${index + 1}`,
      name: String(source.name || ""),
      length: number(source.length),
      width: number(source.width),
      height: number(source.height),
      weight: number(source.weight),
      qty: Math.max(number(source.qty, 1), 0),
      declaredValue: Math.max(number(source.declaredValue), 0),
      storageDays: Math.max(number(source.storageDays), 0),
      fragile: Boolean(source.fragile),
      nonStackable: Boolean(source.nonStackable),
      crated: Boolean(source.crated),
    };
  }

  function normalizeAccessSide(side) {
    const source = side || {};
    return {
      ...clone(source),
      addressType: String(source.addressType || "House"),
      floor: Math.max(number(source.floor, 1), 0),
      elevatorAvailable: Boolean(source.elevatorAvailable),
      stairs: Boolean(source.stairs),
      coi: Boolean(source.coi),
      direct: Boolean(source.direct),
      directDate: source.directDate || "",
    };
  }

  function normalizeInput(quote) {
    const source = quote || {};
    return {
      ...clone(source),
      route: {
        ...clone(source.route || {}),
        pickupZip: String(source.route?.pickupZip || "").trim(),
        deliveryZip: String(source.route?.deliveryZip || "").trim(),
      },
      items: (Array.isArray(source.items) ? source.items : []).map(normalizeItem),
      access: {
        ...clone(source.access || {}),
        pickup: normalizeAccessSide(source.access?.pickup),
        delivery: normalizeAccessSide(source.access?.delivery),
      },
      options: {
        ...clone(source.options || {}),
        deliveryType: source.options?.deliveryType || "Consolidated Route",
        requestedDate: source.options?.requestedDate || "",
        pickupDirect: Boolean(source.options?.pickupDirect),
        pickupDirectDate: source.options?.pickupDirectDate || "",
        deliveryDirect: Boolean(source.options?.deliveryDirect),
        deliveryDirectDate: source.options?.deliveryDirectDate || "",
        extraLaborPeople: Math.max(number(source.options?.extraLaborPeople), 0),
        extraLaborHours: Math.max(number(source.options?.extraLaborHours), 0),
        extraLaborRate: Math.max(number(source.options?.extraLaborRate, 50), 0),
      },
    };
  }

  function zipCoverage(zip, fallback) {
    const normalizedZip = String(zip || "").replace(/\D/g, "").slice(0, 5);
    if (window.ZipCoverage?.get) return window.ZipCoverage.get(normalizedZip);
    return {
      zip: normalizedZip,
      region: fallback?.region || "",
      zone: fallback?.zone || "",
      inCoverageDataset: Boolean(fallback?.inCoverageDataset),
      coverageStatus: fallback?.coverageStatus || "unknown",
      priceCoefficient: number(fallback?.priceCoefficient, 1),
    };
  }

  function coverageReadiness(coverage) {
    if (!coverage?.zip) return "missing_zip";
    if (!coverage.inCoverageDataset) return "out_of_coverage_dataset";
    if (coverage.coverageStatus === "disabled") return "excluded";
    if (coverage.coverageStatus === "approval_required") return "review_required";
    return "covered";
  }

  function routeType(input) {
    if (input.options.pickupDirect || input.options.deliveryDirect) return "direct";
    if (input.options.requestedDate || input.options.pickupDirectDate || input.options.deliveryDirectDate) {
      return "specific_date";
    }
    return "consolidated";
  }

  function normalizedOrderInputs(input) {
    const billableItems = input.items.filter((item) => item.name || item.length || item.width || item.height || item.weight);
    return {
      recordId: input.localId || input.estimateId || null,
      status: input.status || "draft",
      customer: {
        leadName: input.customer?.leadName || "",
        namePresent: Boolean(input.customer?.name),
      },
      route: {
        pickupZip: input.route.pickupZip,
        deliveryZip: input.route.deliveryZip,
        pickupAddressPresent: Boolean(input.route.pickupAddress),
        deliveryAddressPresent: Boolean(input.route.deliveryAddress),
      },
      service: {
        deliveryType: input.options.deliveryType,
        requestedDate: input.options.requestedDate,
        pickupDirect: input.options.pickupDirect,
        pickupDirectDate: input.options.pickupDirectDate,
        deliveryDirect: input.options.deliveryDirect,
        deliveryDirectDate: input.options.deliveryDirectDate,
      },
      access: {
        pickup: input.access.pickup,
        delivery: input.access.delivery,
      },
      items: {
        totalRows: input.items.length,
        billableRows: billableItems.length,
        rows: input.items.map((item) => ({
          id: item.id,
          namePresent: Boolean(item.name),
          length: item.length,
          width: item.width,
          height: item.height,
          weight: item.weight,
          qty: item.qty,
          packaging: item.packaging || "None",
          protectionPlan: item.protectionPlan || "RV",
          fragile: item.fragile,
          nonStackable: item.nonStackable,
        })),
      },
    };
  }

  function routeClassification(input, result) {
    const pickupCoverage = zipCoverage(input.route.pickupZip, input.route.pickupCoverage);
    const deliveryCoverage = zipCoverage(input.route.deliveryZip, input.route.deliveryCoverage);
    const pickupReadiness = coverageReadiness(pickupCoverage);
    const deliveryReadiness = coverageReadiness(deliveryCoverage);
    const directRequested = input.options.pickupDirect || input.options.deliveryDirect;
    const specificDateRequested = Boolean(
      input.options.requestedDate || input.options.pickupDirectDate || input.options.deliveryDirectDate,
    );

    return {
      routeType: routeType(input),
      routeSupported: Boolean(result?.routeSupported),
      pickup: {
        zip: input.route.pickupZip,
        zone: result?.pickupZone || "",
        coverage: pickupCoverage,
        readiness: pickupReadiness,
      },
      delivery: {
        zip: input.route.deliveryZip,
        zone: result?.deliveryZone || "",
        coverage: deliveryCoverage,
        readiness: deliveryReadiness,
      },
      distance: {
        interstateMiles: number(result?.distance),
        source: directRequested || specificDateRequested ? "approved_average_pending_direct_mileage" : "approved_average_matrix",
        priceImpactActive: false,
      },
      serviceFlags: {
        directRequested,
        specificDateRequested,
      },
      routeCoefficient: {
        pickup: pickupCoverage.priceCoefficient,
        delivery: deliveryCoverage.priceCoefficient,
        priceImpactActive: false,
      },
    };
  }

  function itemWeightClass(unitWeight) {
    if (unitWeight >= 200) return "two_person_required";
    if (unitWeight >= 100) return "heavy";
    if (unitWeight > 40) return "standard";
    return "light";
  }

  function handlingComplexity(item) {
    const factors = [];
    if (item.fragile) factors.push("fragile");
    if (item.nonStackable) factors.push("non_stackable");
    if (item.crated) factors.push("custom_crate");
    if (number(item.effectiveVolume) >= 80) factors.push("bulky_volume");
    if (number(item.weight) >= 100) factors.push("heavy_unit_weight");

    return {
      factors,
      score: factors.length,
      classification: factors.length >= 2 ? "complex" : factors.length === 1 ? "attention_required" : "standard",
    };
  }

  function accessConstraint(accessSide) {
    const side = accessSide || {};
    return Boolean(
      (side.stairs && number(side.floor, 1) > 1) ||
      (!side.elevatorAvailable && number(side.floor, 1) > 1) ||
      side.coi
    );
  }

  function itemHandlingFeasibility(input, result) {
    const resultItems = Array.isArray(result?.items) ? result.items : [];
    const sourceById = new Map(input.items.map((item) => [item.id, item]));
    const rows = resultItems.map((item, index) => {
      const source = sourceById.get(item.id) || input.items[index] || {};
      const unitWeight = number(source.weight);
      const qty = Math.max(number(source.qty, 1), 0);
      const complexity = handlingComplexity({ ...source, ...item });
      return {
        id: item.id || source.id || `item-${index + 1}`,
        name: item.name || source.name || "",
        unitWeight,
        quantity: qty,
        totalWeight: number(item.totalWeight, unitWeight * qty),
        physicalVolume: number(item.volume),
        effectiveVolume: number(item.effectiveVolume),
        weightClass: itemWeightClass(unitWeight),
        handlingComplexity: complexity,
        warning: item.warning || "OK",
        baselineCrewNeed: number(item.crewNeed, 0),
        onePersonEligibleByWeight: unitWeight > 0 && unitWeight <= 100,
      };
    });

    const maxSingleItemWeight = rows.reduce((max, item) => Math.max(max, item.unitWeight), 0);
    const totalPieces = rows.reduce((sum, item) => sum + item.quantity, 0);
    const heavyPieceCount = rows.reduce((sum, item) => sum + (item.unitWeight >= 100 ? item.quantity : 0), 0);
    const pickupHardAccess = accessConstraint(input.access?.pickup);
    const deliveryHardAccess = accessConstraint(input.access?.delivery);
    const requiredCrewFromItems = rows.length ? Math.max(...rows.map((item) => item.baselineCrewNeed || 1)) : 0;
    const hardAccessCrewReview = (pickupHardAccess || deliveryHardAccess) && maxSingleItemWeight >= 100;

    return {
      priceImpactActive: false,
      maxSingleItemWeight,
      heaviestItemWeightClass: itemWeightClass(maxSingleItemWeight),
      totalPieces,
      heavyPieceCount,
      onePersonEligible: rows.length > 0 && maxSingleItemWeight > 0 && maxSingleItemWeight <= 100 && !hardAccessCrewReview,
      requiredCrewFromItems,
      crewReviewRequired: requiredCrewFromItems > 2 || hardAccessCrewReview || maxSingleItemWeight >= 200,
      hardAccessConstraint: {
        pickup: pickupHardAccess,
        delivery: deliveryHardAccess,
        combined: pickupHardAccess || deliveryHardAccess,
      },
      rows,
    };
  }

  function protectionPricing(result) {
    const totals = result?.totals || {};
    return {
      priceImpactActive: true,
      fvpItemCount: number(totals.fvpItemCount),
      declaredValue: number(totals.fvpDeclaredValue),
      rate: number(totals.fvpRate),
      fixedFee: number(totals.fvpFixedFee),
      variableCost: number(totals.fvpVariableCost),
      totalCost: number(totals.fvpProtectionCost),
    };
  }

  function vehicleSnapshot(vehicle) {
    if (!vehicle) return null;
    return {
      vehicleId: vehicle.vehicleId || null,
      name: vehicle.vehicleName || vehicle.name || "",
      category: vehicle.category || "",
      capacityCuFt: number(vehicle.capacityCuFt ?? vehicle.volume),
      payloadLb: number(vehicle.maxWeightLb ?? vehicle.payload),
      fuelType: vehicle.fuelType || "",
      mpg: number(vehicle.mpg),
      calculationMpg: number(vehicle.calculationMpg),
      passengerCapacity: number(vehicle.passengerCapacity),
      active: vehicle.active !== false,
    };
  }

  function activeVehicles() {
    const vehicles = window.PricingConfig?.getActiveVehicles?.() || window.CalculatorVariables?.vehicleTypes || [];
    return Array.isArray(vehicles) ? vehicles.map(vehicleSnapshot).filter(Boolean) : [];
  }

  function recommendationByCapacity(effectiveVolume, totalWeight) {
    return activeVehicles()
      .filter((vehicle) => effectiveVolume <= vehicle.capacityCuFt && totalWeight <= vehicle.payloadLb)
      .sort((a, b) => a.capacityCuFt - b.capacityCuFt || a.payloadLb - b.payloadLb)[0] || null;
  }

  function capacityVehicleFit(input, result) {
    const totals = result?.totals || {};
    const selectedVehicle = vehicleSnapshot(result?.vehicle);
    const totalEffectiveVolume = number(totals.effectiveVolume);
    const totalPhysicalVolume = number(totals.totalVolume);
    const totalWeight = number(totals.totalWeight);
    const vehicleCapacity = selectedVehicle?.capacityCuFt || 0;
    const vehiclePayload = selectedVehicle?.payloadLb || 0;
    const vehicleUtilization = vehicleCapacity > 0 ? totalEffectiveVolume / vehicleCapacity : 0;
    const payloadUtilization = vehiclePayload > 0 ? totalWeight / vehiclePayload : 0;
    const volumeFit = vehicleCapacity > 0 ? totalEffectiveVolume <= vehicleCapacity : null;
    const weightFit = vehiclePayload > 0 ? totalWeight <= vehiclePayload : null;
    const limitingCapacityFactor = Math.max(vehicleUtilization, payloadUtilization);
    const capacityConstraintType = payloadUtilization > vehicleUtilization ? "weight_limited" : "volume_limited";
    const shipmentDensityLbPerCuFt = totalEffectiveVolume > 0 ? totalWeight / totalEffectiveVolume : 0;
    const vehicleDensityCapacityLbPerCuFt = vehicleCapacity > 0 ? vehiclePayload / vehicleCapacity : 0;
    const recommendedVehicle = recommendationByCapacity(totalEffectiveVolume, totalWeight);
    const capacityOverflowFlag = volumeFit === false || weightFit === false;

    return {
      priceImpactActive: false,
      selectedVehicle,
      recommendedVehicle,
      totals: {
        totalPhysicalVolume,
        totalEffectiveVolume,
        totalWeight,
      },
      utilization: {
        vehicleUtilization,
        payloadUtilization,
        limitingCapacityFactor,
        capacityConstraintType,
        shipmentDensityLbPerCuFt,
        vehicleDensityCapacityLbPerCuFt,
      },
      fit: {
        volumeFit,
        weightFit,
        dimensionalFit: "not_available",
        doorOpeningFit: "not_available",
        equipmentFit: "not_available",
        finalVehicleEligibility: volumeFit !== false && weightFit !== false ? "capacity_fit_only" : "capacity_fail",
        capacityOverflowFlag,
      },
      warnings: {
        vehicleFitWarning: capacityOverflowFlag,
        itemDoesNotFitVehicle: capacityOverflowFlag,
        recommendedVehicleChange: capacityOverflowFlag && recommendedVehicle
          ? recommendedVehicle.name
          : "",
      },
    };
  }

  function referenceVersions(variablesSnapshot) {
    let vehicleSeedVersion = "runtime-unversioned";
    try {
      vehicleSeedVersion = window.localStorage?.getItem("vehiclesSeedVersion") || vehicleSeedVersion;
    } catch {
      // Storage is optional in isolated calculation tests.
    }

    const fuelVersion = variablesSnapshot?.fuelPrices?.find((entry) => entry?.variablesVersion)?.variablesVersion;
    return {
      vehicles: vehicleSeedVersion,
      fuelPrices: fuelVersion || variablesSnapshot?.variablesVersion || "runtime-unversioned",
      distanceMatrix: variablesSnapshot?.variablesVersion || "runtime-unversioned",
      routeEconomics: variablesSnapshot?.routeEconomics?.routeEconomicsConfigVersion || "runtime-unversioned",
      zipCoverage: window.CoverageZipDataVersion || "runtime-unversioned",
    };
  }

  function stageFinancialOutput(stageKey, stageSource, revenue, extra = {}) {
    const components = stageSource?.components || {};
    const laborCost = number(components.labor);
    const operationalCost = number(stageSource?.operationalCost);
    const sellRevenue = stageSource?.sellRevenue === null || stageSource?.sellRevenue === undefined
      ? null
      : number(stageSource.sellRevenue);
    const fixedCostAllocation = number(components.managementDispatch) + number(extra.fixedCostAllocation);
    const sharedCostAllocation = number(components.managerFee) + number(extra.sharedCostAllocation);
    const variableCost = Math.max(0, operationalCost - fixedCostAllocation - sharedCostAllocation);
    const hardCostFloor = variableCost;
    const fullyAllocatedCostFloor = variableCost + fixedCostAllocation + sharedCostAllocation;
    const grossProfitAmount = number(revenue) - fullyAllocatedCostFloor;
    const markupAmount = number(revenue) - operationalCost;
    const handlingLaborMinutes = stageSource?.laborMinutes === null || stageSource?.laborMinutes === undefined
      ? null
      : number(stageSource.laborMinutes);
    const handlingLaborHours = handlingLaborMinutes === null ? null : handlingLaborMinutes / 60;
    const drivingLaborCost = null;
    const drivingLaborMinutes = null;
    const totalLaborMinutes = null;
    const totalLaborHours = null;
    const laborTimeStatus = handlingLaborMinutes > 0 ? "PARTIAL_HANDLING_ONLY" : "NOT_AVAILABLE";
    return {
      stage: stageKey,
      operationalCost: money(operationalCost),
      sellRevenue: sellRevenue === null ? null : money(sellRevenue),
      variableCost: money(variableCost),
      fixedCostAllocation: money(fixedCostAllocation),
      sharedCostAllocation: money(sharedCostAllocation),
      hardCostFloor: money(hardCostFloor),
      fullyAllocatedCostFloor: money(fullyAllocatedCostFloor),
      revenue: money(revenue),
      markupAmount: money(markupAmount),
      markupPercent: ratio(markupAmount, operationalCost),
      grossProfitAmount: money(grossProfitAmount),
      grossMarginPercent: ratio(grossProfitAmount, revenue),
      laborCost: money(laborCost),
      handlingLaborMinutes: handlingLaborMinutes === null ? null : money(handlingLaborMinutes),
      handlingLaborHours: handlingLaborHours === null ? null : money(handlingLaborHours),
      drivingLaborCost,
      drivingLaborMinutes,
      totalLaborMinutes,
      totalLaborHours,
      laborTimeStatus,
      laborCostPercent: ratio(laborCost, revenue),
      financialFloorStatus: financialFloorStatus(revenue, hardCostFloor, fullyAllocatedCostFloor),
    };
  }

  function orderLevelComponent(amount, type, pricingAllocation, reportingAllocation, allocationStatus, priceImpact = true) {
    return {
      amount: money(amount),
      type,
      pricingAllocation,
      reportingAllocation,
      allocationStatus,
      priceImpact: Boolean(priceImpact && number(amount) !== 0),
    };
  }

  function routePairFinancialOutput(result) {
    const audit = result?.routeEconomicsAudit || null;
    const active = result?.routeEconomics || null;
    const candidate = audit?.candidateRouteEconomics || audit?.routeEconomicsV1 || null;
    const v2 = audit?.routeEconomicsV2 || null;
    const primary = active || candidate || v2;
    if (!primary) return null;
    return {
      ...clone(primary || {}),
      activationMode: audit?.activationMode || result?.totals?.routeEconomicsActivationMode || null,
      active: clone(active),
      candidate: clone(candidate),
      routeEconomicsV1: clone(audit?.routeEconomicsV1 || candidate),
      routeEconomicsV2: clone(v2),
      shadowComparison: audit ? {
        activationMode: audit.activationMode,
        currentFormulaVersion: audit.currentFormulaVersion,
        candidateFormulaVersion: audit.candidateFormulaVersion,
        productionPrice: money(audit.currentPrice),
        currentPrice: money(audit.currentPrice),
        routeEconomicsV1Price: money(audit.routeEconomicsV1Price ?? audit.candidatePrice),
        routeEconomicsV2Price: money(audit.routeEconomicsV2Price),
        v1Delta: money(audit.v1Delta ?? audit.priceDelta),
        v1DeltaPercent: audit.v1DeltaPercent ?? audit.priceDeltaPercent ?? null,
        v2Delta: money(audit.v2Delta),
        v2DeltaPercent: audit.v2DeltaPercent ?? null,
      } : null,
    };
  }

  function actualsPlaceholder() {
    return {
      status: "NOT_AVAILABLE",
      pickupCost: null,
      interstateCost: null,
      deliveryCost: null,
      routePairCost: null,
      revenue: null,
      grossProfit: null,
      grossMarginPercent: null,
    };
  }

  function variancePlaceholder() {
    return {
      pickupCost: null,
      interstateCost: null,
      deliveryCost: null,
      routePairCost: null,
      revenue: null,
      grossProfit: null,
      grossMarginPercent: null,
    };
  }

  function nullableNumber(value) {
    if (value === null || value === undefined || value === "") return null;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }

  function warning(code, level = "warning", details = {}) {
    return { code, level, ...details };
  }

  function sumNullable(values) {
    const available = values.filter((value) => value !== null && value !== undefined);
    if (!available.length) return null;
    return money(available.reduce((sum, value) => sum + number(value), 0));
  }

  function actualStage(rawStage = {}, required = false) {
    const costFields = [
      "operationalCost",
      "laborCost",
      "fuelCost",
      "vehicleCost",
      "driverCost",
      "handlingCost",
      "managementCost",
      "tolls",
      "parking",
      "otherCost",
    ];
    const normalized = {};
    const warnings = [];
    costFields.forEach((field) => {
      const value = nullableNumber(rawStage?.[field]);
      normalized[field] = value === null ? null : money(value);
      if (value !== null && value < 0) {
        warnings.push(warning("NEGATIVE_ACTUAL_COST", "critical", { field }));
      }
    });

    const explicitTotal = nullableNumber(rawStage?.totalCost);
    if (explicitTotal !== null && explicitTotal < 0) {
      warnings.push(warning("NEGATIVE_ACTUAL_COST", "critical", { field: "totalCost" }));
    }
    const componentTotal = sumNullable(costFields.map((field) => normalized[field]));
    const totalCost = explicitTotal === null ? componentTotal : money(explicitTotal);
    const complete = totalCost !== null && (!required || ["laborCost", "fuelCost", "vehicleCost", "driverCost"].some((field) => normalized[field] !== null));

    return {
      stage: {
        ...normalized,
        totalCost,
        sourceStatus: complete ? "COMPLETE" : (totalCost === null ? "NOT_AVAILABLE" : "PARTIAL"),
      },
      warnings,
    };
  }

  function actualOrderLevel(rawOrderLevel = {}) {
    const fields = [
      "protectionPlanCost",
      "storageCost",
      "accessCost",
      "damageCost",
      "claimCost",
      "manualAdjustment",
      "otherCost",
    ];
    const normalized = {};
    const warnings = [];
    fields.forEach((field) => {
      const value = nullableNumber(rawOrderLevel?.[field]);
      normalized[field] = value === null ? null : money(value);
      if (value !== null && value < 0) {
        warnings.push(warning("NEGATIVE_ACTUAL_COST", "critical", { field }));
      }
    });
    const explicitTotal = nullableNumber(rawOrderLevel?.totalCost);
    if (explicitTotal !== null && explicitTotal < 0) {
      warnings.push(warning("NEGATIVE_ACTUAL_COST", "critical", { field: "orderLevel.totalCost" }));
    }
    return {
      orderLevel: {
        ...normalized,
        totalCost: explicitTotal === null ? sumNullable(fields.map((field) => normalized[field])) : money(explicitTotal),
      },
      warnings,
    };
  }

  function actualRevenue(rawRevenue = {}) {
    const fields = ["invoicedRevenue", "collectedRevenue", "refunds", "discounts", "chargebacks", "brokerFee", "netActualRevenue"];
    const normalized = {};
    const warnings = [];
    fields.forEach((field) => {
      const value = nullableNumber(rawRevenue?.[field]);
      normalized[field] = value === null ? null : money(value);
      if (value !== null && value < 0) {
        warnings.push(warning("ACTUAL_REVENUE_RECONCILIATION_FAILURE", "critical", { field }));
      }
    });
    const calculatedNetRevenue = normalized.collectedRevenue === null
      ? null
      : money(normalized.collectedRevenue - number(normalized.refunds) - number(normalized.chargebacks) - number(normalized.brokerFee));
    if (normalized.netActualRevenue === null) normalized.netActualRevenue = calculatedNetRevenue;
    const revenueStatus = normalized.collectedRevenue === null ? "NOT_AVAILABLE" : "COMPLETE";
    if (revenueStatus === "NOT_AVAILABLE") {
      warnings.push(warning("ACTUAL_REVENUE_NOT_COLLECTED", "warning"));
    }
    return {
      revenue: {
        ...normalized,
        calculatedNetRevenue,
        revenueStatus,
      },
      warnings,
    };
  }

  function normalizeActualFinancialRecord(rawActualRecord) {
    if (!rawActualRecord) {
      return {
        contractVersion: "actual-financial-record-v1",
        status: "NOT_AVAILABLE",
        stages: null,
        orderLevel: null,
        revenue: null,
        validationWarnings: [],
      };
    }

    const validationWarnings = [];
    const stageInputs = rawActualRecord.stages || {};
    const stages = {};
    ["PICKUP", "INTERSTATE", "DELIVERY", "SHARED"].forEach((stageKey) => {
      const { stage, warnings } = actualStage(stageInputs[stageKey] || stageInputs[stageKey.toLowerCase()] || {}, stageKey !== "SHARED");
      stages[stageKey] = stage;
      validationWarnings.push(...warnings.map((entry) => ({ ...entry, stage: stageKey })));
    });
    const orderLevelResult = actualOrderLevel(rawActualRecord.orderLevel || {});
    const revenueResult = actualRevenue(rawActualRecord.revenue || {});
    validationWarnings.push(...orderLevelResult.warnings, ...revenueResult.warnings);

    const currency = String(rawActualRecord.currency || "USD").toUpperCase();
    if (!rawActualRecord.tripId) validationWarnings.push(warning("MISSING_TRIP_ID", "warning"));
    if (!rawActualRecord.completedAt) validationWarnings.push(warning("MISSING_COMPLETION_DATE", "warning"));

    const requiredStageMissing = ["PICKUP", "INTERSTATE", "DELIVERY"].some((stageKey) => stages[stageKey].sourceStatus !== "COMPLETE");
    if (requiredStageMissing) {
      validationWarnings.push(warning("ACTUAL_STAGE_DATA_PARTIAL", "warning"));
    }

    const stageTotalCost = sumNullable(Object.values(stages).map((stage) => stage.totalCost));
    const orderLevelTotalCost = orderLevelResult.orderLevel.totalCost;
    const derivedTotalCost = sumNullable([stageTotalCost, orderLevelTotalCost]);
    const reportedTotalCost = nullableNumber(rawActualRecord.totalCost ?? rawActualRecord.actualTotalCost);
    const costReconciliationDelta = reportedTotalCost === null || derivedTotalCost === null
      ? null
      : money(reportedTotalCost - derivedTotalCost);
    if (costReconciliationDelta !== null && Math.abs(costReconciliationDelta) > 0.01) {
      validationWarnings.push(warning("ACTUAL_COST_RECONCILIATION_FAILURE", "critical", { delta: costReconciliationDelta }));
    }

    const netRevenue = revenueResult.revenue.netActualRevenue;
    const calculatedNetRevenue = revenueResult.revenue.calculatedNetRevenue;
    const revenueReconciliationDelta = netRevenue === null || calculatedNetRevenue === null
      ? null
      : money(netRevenue - calculatedNetRevenue);
    if (revenueReconciliationDelta !== null && Math.abs(revenueReconciliationDelta) > 0.01) {
      validationWarnings.push(warning("ACTUAL_REVENUE_RECONCILIATION_FAILURE", "critical", { delta: revenueReconciliationDelta }));
    }

    let status = "COMPLETE";
    if (validationWarnings.some((entry) => entry.level === "critical")) status = "INVALID";
    else if (requiredStageMissing || revenueResult.revenue.revenueStatus !== "COMPLETE") status = "PARTIAL";

    return {
      contractVersion: "actual-financial-record-v1",
      recordId: rawActualRecord.recordId || null,
      orderId: rawActualRecord.orderId || null,
      estimateId: rawActualRecord.estimateId || null,
      tripId: rawActualRecord.tripId || null,
      source: rawActualRecord.source || "CONTROLLED_FIXTURE",
      sourceRecordId: rawActualRecord.sourceRecordId || null,
      sourceVersion: rawActualRecord.sourceVersion || null,
      importedAt: rawActualRecord.importedAt || new Date().toISOString(),
      completedAt: rawActualRecord.completedAt || null,
      currency,
      status,
      stages,
      orderLevel: orderLevelResult.orderLevel,
      revenue: revenueResult.revenue,
      totalCost: derivedTotalCost,
      reportedTotalCost: reportedTotalCost === null ? null : money(reportedTotalCost),
      reconciliation: {
        cost: {
          stageTotalCost,
          orderLevelTotalCost,
          derivedTotalCost,
          reportedTotalCost: reportedTotalCost === null ? null : money(reportedTotalCost),
          delta: costReconciliationDelta,
        },
        revenue: {
          collectedRevenue: revenueResult.revenue.collectedRevenue,
          refunds: revenueResult.revenue.refunds,
          chargebacks: revenueResult.revenue.chargebacks,
          brokerFee: revenueResult.revenue.brokerFee,
          calculatedNetRevenue,
          netActualRevenue: netRevenue,
          delta: revenueReconciliationDelta,
        },
      },
      validationWarnings,
    };
  }

  function varianceRow(quotedValue, actualValue, favorableDirection, tolerance = 1) {
    if (quotedValue === null || quotedValue === undefined || actualValue === null || actualValue === undefined) {
      return {
        quotedValue: quotedValue ?? null,
        actualValue: actualValue ?? null,
        absoluteVariance: null,
        variancePercent: null,
        status: "NOT_AVAILABLE",
      };
    }
    const absoluteVariance = money(number(actualValue) - number(quotedValue));
    const variancePercent = number(quotedValue) === 0 ? null : absoluteVariance / Math.abs(number(quotedValue));
    let status = "ON_TARGET";
    if (Math.abs(absoluteVariance) > tolerance) {
      const favorable = favorableDirection === "higher"
        ? absoluteVariance > 0
        : absoluteVariance < 0;
      status = favorable ? "FAVORABLE" : "UNFAVORABLE";
    }
    return {
      quotedValue: money(quotedValue),
      actualValue: money(actualValue),
      absoluteVariance,
      variancePercent,
      status,
    };
  }

  function buildQuotedVsActualVariance(financialOutputContract, actualFinancialRecord, options = {}) {
    const quoted = clone(financialOutputContract);
    const actual = actualFinancialRecord?.contractVersion === "actual-financial-record-v1"
      ? clone(actualFinancialRecord)
      : normalizeActualFinancialRecord(actualFinancialRecord);
    const validationWarnings = [...(actual.validationWarnings || [])];
    if (!financialOutputContract) {
      validationWarnings.push(warning("QUOTED_ACTUAL_VERSION_MISMATCH", "critical", { message: "Quoted Financial Output Contract is unavailable." }));
    }
    const quotedCurrency = financialOutputContract?.currency || "USD";
    if (actual.currency && actual.currency !== quotedCurrency) {
      validationWarnings.push(warning("ACTUAL_CURRENCY_MISMATCH", "critical", { quotedCurrency, actualCurrency: actual.currency }));
      actual.status = "INVALID";
    }
    if (actual.estimateId && financialOutputContract?.estimateId && actual.estimateId !== financialOutputContract.estimateId) {
      validationWarnings.push(warning("ACTUAL_IDENTIFIER_MISMATCH", "critical", { actualEstimateId: actual.estimateId, quotedEstimateId: financialOutputContract.estimateId }));
      actual.status = "INVALID";
    }
    if (!actualFinancialRecord) {
      return {
        status: "NOT_AVAILABLE",
        quoted: quoted ? {
          totalCost: quoted.order?.buySide?.directOperationalCost ?? null,
          netRevenue: quoted.brokerFee?.netOrderRevenueAfterBrokerFee ?? null,
          grossProfit: quoted.order?.profitability?.grossProfitAmount ?? null,
          grossMargin: quoted.order?.profitability?.grossMarginPercent ?? null,
        } : null,
        actual,
        variance: null,
        reconciliation: null,
        validationWarnings,
      };
    }

    const monetaryTolerance = number(options.monetaryTolerance, 1);
    const quotedOperationalCost = financialOutputContract?.order?.buySide?.directOperationalCost ?? null;
    const quotedTotalCost = sumNullable([quotedOperationalCost, financialOutputContract?.orderLevel?.operationalCost]);
    const actualTotalCost = actual.totalCost;
    const actualNetRevenue = actual.revenue?.netActualRevenue ?? null;
    const actualGrossProfit = actualNetRevenue === null || actualTotalCost === null
      ? null
      : money(actualNetRevenue - actualTotalCost);
    const actualGrossMargin = actualNetRevenue === null || actualNetRevenue === 0 || actualGrossProfit === null
      ? null
      : actualGrossProfit / actualNetRevenue;
    const quotedGrossMargin = financialOutputContract?.order?.profitability?.grossMarginPercent ?? null;

    const variance = {
      stages: {
        pickupCost: varianceRow(financialOutputContract?.stages?.PICKUP?.operationalCost, actual.stages?.PICKUP?.totalCost, "lower", monetaryTolerance),
        interstateCost: varianceRow(financialOutputContract?.stages?.INTERSTATE?.operationalCost, actual.stages?.INTERSTATE?.totalCost, "lower", monetaryTolerance),
        deliveryCost: varianceRow(financialOutputContract?.stages?.DELIVERY?.operationalCost, actual.stages?.DELIVERY?.totalCost, "lower", monetaryTolerance),
        sharedCost: varianceRow(financialOutputContract?.stages?.SHARED?.operationalCost, actual.stages?.SHARED?.totalCost, "lower", monetaryTolerance),
      },
      orderLevel: {
        totalCost: varianceRow(financialOutputContract?.orderLevel?.operationalCost, actual.orderLevel?.totalCost, "lower", monetaryTolerance),
        damageCost: varianceRow(financialOutputContract?.orderLevel?.components?.damageReserve?.amount, actual.orderLevel?.damageCost, "lower", monetaryTolerance),
        storageCost: varianceRow(financialOutputContract?.orderLevel?.components?.storage?.amount, actual.orderLevel?.storageCost, "lower", monetaryTolerance),
        accessCost: varianceRow(financialOutputContract?.orderLevel?.components?.accessFees?.amount, actual.orderLevel?.accessCost, "lower", monetaryTolerance),
      },
      totals: {
        operationalCost: varianceRow(quotedOperationalCost, actualTotalCost, "lower", monetaryTolerance),
        totalCost: varianceRow(quotedTotalCost, actualTotalCost, "lower", monetaryTolerance),
        netRevenue: varianceRow(financialOutputContract?.brokerFee?.netOrderRevenueAfterBrokerFee, actualNetRevenue, "higher", monetaryTolerance),
        grossProfit: varianceRow(financialOutputContract?.order?.profitability?.grossProfitAmount, actualGrossProfit, "higher", monetaryTolerance),
        grossMargin: varianceRow(quotedGrossMargin, actualGrossMargin, "higher", number(options.percentageTolerance, 0.005)),
      },
    };

    return {
      status: actual.status,
      quoted: {
        totalCost: quotedTotalCost,
        operationalCost: quotedOperationalCost,
        netRevenue: financialOutputContract?.brokerFee?.netOrderRevenueAfterBrokerFee ?? null,
        grossProfit: financialOutputContract?.order?.profitability?.grossProfitAmount ?? null,
        grossMargin: quotedGrossMargin,
      },
      actual: {
        totalCost: actualTotalCost,
        netRevenue: actualNetRevenue,
        grossProfit: actualGrossProfit,
        grossMargin: actualGrossMargin,
      },
      variance,
      reconciliation: clone(actual.reconciliation),
      validationWarnings,
    };
  }

  function buildFinancialReview(financialOutputContract, rawActualRecord) {
    const actualFinancialRecord = normalizeActualFinancialRecord(rawActualRecord);
    return {
      quotedFinancialOutput: clone(financialOutputContract),
      actualFinancialRecord,
      quotedVsActual: buildQuotedVsActualVariance(financialOutputContract, actualFinancialRecord),
    };
  }

  function financialOutput(result, variablesSnapshot) {
    const totals = result?.totals || {};
    const stages = result?.stageBreakdown || {};
    const settings = variablesSnapshot?.settings || window.CalculatorVariables?.settings || {};
    const brokerFeeRate = number(settings.brokerFeeRate);
    const customerPriceBeforeRounding = number(totals.rawPrice);
    const additionalCharges = number(totals.additionalCharges);
    const quoteAdjustment = number(totals.manualAdjustment) + number(totals.extraLaborCost);
    const brokerGrossedServicePrice = Math.max(0, customerPriceBeforeRounding - additionalCharges - quoteAdjustment);
    const brokerFeeBase = brokerGrossedServicePrice;
    const brokerFeeAmount = brokerFeeBase * brokerFeeRate;
    const netServiceRevenueAfterBrokerFee = brokerGrossedServicePrice - brokerFeeAmount;
    const netOrderRevenueAfterBrokerFee = customerPriceBeforeRounding - brokerFeeAmount;
    const operationalCost = number(totals.operationalCost);
    const damageReserve = number(totals.damageReserve);
    const protectionPlan = number(totals.fvpProtectionCost ?? totals.insurance);
    const exclusiveDeliveryUplift = number(totals.exclusiveDeliveryUplift);
    const orderLevelComponents = {
      damageReserve: orderLevelComponent(damageReserve, "RESERVE", "ORDER_LEVEL", "PICKUP", "REPORTING_ONLY"),
      protectionPlan: orderLevelComponent(protectionPlan, "PROTECTION", "ORDER_LEVEL", "ORDER_LEVEL", "UNRESOLVED"),
      storage: orderLevelComponent(totals.storage, "ADDITIONAL_CHARGE", "OUTSIDE_BROKER_FEE_BASE", "ORDER_LEVEL", "UNRESOLVED"),
      accessFees: orderLevelComponent(totals.accessFees, "ADDITIONAL_CHARGE", "OUTSIDE_BROKER_FEE_BASE", "ORDER_LEVEL", "UNRESOLVED"),
      optionFees: orderLevelComponent(totals.optionFees, "ADDITIONAL_CHARGE", "OUTSIDE_BROKER_FEE_BASE", "ORDER_LEVEL", "UNRESOLVED"),
      manualAdjustment: orderLevelComponent(totals.manualAdjustment, "ADJUSTMENT", "ORDER_LEVEL", "ORDER_LEVEL", "UNRESOLVED"),
      extraLabor: orderLevelComponent(totals.extraLaborCost, "LABOR_ADJUSTMENT", "ORDER_LEVEL", "ORDER_LEVEL", "UNRESOLVED"),
      exclusiveDeliveryUplift: orderLevelComponent(exclusiveDeliveryUplift, "SERVICE_UPLIFT", "ORDER_LEVEL", "ORDER_LEVEL", "PROVISIONAL"),
      rounding: orderLevelComponent(totals.roundingDelta, "ROUNDING", "ORDER_LEVEL", "ORDER_LEVEL", "APPROVED"),
    };
    const orderLevelOperationalCost = damageReserve + protectionPlan + exclusiveDeliveryUplift;
    const pickupOperationalCost = number(stages.pickup?.operationalCost);
    const interstateOperationalCost = number(stages.interstate?.operationalCost);
    const deliveryOperationalCost = number(stages.delivery?.operationalCost);
    const sharedOperationalCost = number(stages.shared?.operationalCost);
    const allocationBase = pickupOperationalCost + interstateOperationalCost + deliveryOperationalCost + sharedOperationalCost + orderLevelOperationalCost || 1;
    const allocateRevenue = (cost) => netOrderRevenueAfterBrokerFee * (number(cost) / allocationBase);
    const pickupRevenue = allocateRevenue(pickupOperationalCost);
    const interstateRevenue = allocateRevenue(interstateOperationalCost);
    const deliveryRevenue = allocateRevenue(deliveryOperationalCost);
    const sharedRevenue = allocateRevenue(sharedOperationalCost);
    const orderLevelRevenue = netOrderRevenueAfterBrokerFee - pickupRevenue - interstateRevenue - deliveryRevenue - sharedRevenue;

    const stageOutputs = {
      PICKUP: stageFinancialOutput("PICKUP", stages.pickup, pickupRevenue),
      INTERSTATE: stageFinancialOutput("INTERSTATE", stages.interstate, interstateRevenue),
      DELIVERY: stageFinancialOutput("DELIVERY", stages.delivery, deliveryRevenue),
      SHARED: stageFinancialOutput("SHARED", stages.shared, sharedRevenue),
    };

    const variableCost = Object.values(stageOutputs).reduce((sum, stage) => sum + number(stage.variableCost), 0);
    const fixedCostAllocation = Object.values(stageOutputs).reduce((sum, stage) => sum + number(stage.fixedCostAllocation), 0);
    const sharedCostAllocation = Object.values(stageOutputs).reduce((sum, stage) => sum + number(stage.sharedCostAllocation), 0) + orderLevelOperationalCost;
    const hardCostFloor = variableCost;
    const fullyAllocatedCostFloor = variableCost + fixedCostAllocation + sharedCostAllocation;
    const contributionAmount = netOrderRevenueAfterBrokerFee - variableCost;
    const grossProfitAmount = netOrderRevenueAfterBrokerFee - fullyAllocatedCostFloor;
    const markupAmount = netOrderRevenueAfterBrokerFee - operationalCost;
    const stageOperationalTotal = Object.values(stageOutputs).reduce((sum, stage) => sum + number(stage.operationalCost), 0);
    const stageRevenueTotal = Object.values(stageOutputs).reduce((sum, stage) => sum + number(stage.revenue), 0);
    const costReconciliationDelta = (stageOperationalTotal + orderLevelOperationalCost) - operationalCost;
    const revenueReconciliationDelta = (stageRevenueTotal + orderLevelRevenue) - netOrderRevenueAfterBrokerFee;
    const brokerReconciliationDelta = netOrderRevenueAfterBrokerFee - (customerPriceBeforeRounding - brokerFeeAmount);
    const validationWarnings = [{
      code: "PROVISIONAL_STAGE_REVENUE_ALLOCATION",
      level: "reporting_only",
      message: "Stage revenue is allocated proportionally to fully allocated cost and is not owner-approved branch revenue.",
    }];
    const unresolvedComponents = Object.entries(orderLevelComponents)
      .filter(([, component]) => component.amount !== 0 && component.allocationStatus === "UNRESOLVED")
      .map(([component]) => component);
    if (unresolvedComponents.length) {
      validationWarnings.push({
        code: "UNRESOLVED_ORDER_LEVEL_ALLOCATION",
        level: "reporting_only",
        message: "One or more order-level components do not have owner-approved stage allocation policy.",
        components: unresolvedComponents,
      });
    }
    const partialLaborStages = Object.values(stageOutputs)
      .filter((stage) => stage.laborTimeStatus === "PARTIAL_HANDLING_ONLY")
      .map((stage) => stage.stage);
    if (partialLaborStages.length) {
      validationWarnings.push({
        code: "PARTIAL_LABOR_TIME_DATA",
        level: "reporting_only",
        message: "Handling time is available, but driving labor time is not derived from an approved source.",
        stages: partialLaborStages,
      });
    }
    if (Math.abs(number(stages.interstate?.sellRevenue) - number(stages.interstate?.operationalCost)) > 0.01) {
      validationWarnings.push({
        code: "INTERSTATE_SELL_REVENUE_DIFFERS_FROM_OPERATIONAL_COST",
        level: "reporting_only",
        message: "Legacy Interstate total/sell revenue differs from operational cost; financialOutput uses explicit operationalCost.",
      });
    }
    if (Math.abs(costReconciliationDelta) > 0.01) {
      validationWarnings.push({ code: "STAGE_ORDER_COST_RECONCILIATION_FAILURE", level: "reporting_only", delta: money(costReconciliationDelta) });
    }
    if (Math.abs(revenueReconciliationDelta) > 0.01) {
      validationWarnings.push({ code: "STAGE_ORDER_REVENUE_RECONCILIATION_FAILURE", level: "reporting_only", delta: money(revenueReconciliationDelta) });
    }
    if (Math.abs(brokerReconciliationDelta) > 0.01) {
      validationWarnings.push({ code: "BROKER_FEE_RECONCILIATION_FAILURE", level: "reporting_only", delta: money(brokerReconciliationDelta) });
    }
    if (totals.damageReserve === undefined || totals.damageReserve === null) {
      validationWarnings.push({
        code: "DAMAGE_RESERVE_RESIDUAL_INFERENCE_ATTEMPT",
        level: "reporting_only",
        message: "Damage Reserve must be sourced explicitly from the pricing engine.",
      });
    }

    return {
      contractVersion: "financial-output-v3",
      formulaVersion: window.CalculatorVariables?.formulaVersion || "unknown",
      configurationVersion: variablesSnapshot?.variablesVersion || window.CalculatorVariables?.variablesVersion || "unknown",
      selectedBasis: totals.selectedCostBasis || "none",
      stageRevenueAllocationMethod: "PROPORTIONAL_TO_FULLY_ALLOCATED_COST",
      stageRevenueAllocationStatus: "PROVISIONAL_NOT_OWNER_APPROVED",
      order: {
        financialFloorStatus: financialFloorStatus(netOrderRevenueAfterBrokerFee, hardCostFloor, fullyAllocatedCostFloor),
        damageReserve: {
          amount: money(damageReserve),
          originalPricingAllocation: "ORDER_LEVEL",
          reportingAllocation: "PICKUP",
        },
        buySide: {
          variableCost: money(variableCost),
          fixedCostAllocation: money(fixedCostAllocation),
          sharedCostAllocation: money(sharedCostAllocation),
          directOperationalCost: money(operationalCost),
          hardCostFloor: money(hardCostFloor),
          fullyAllocatedCostFloor: money(fullyAllocatedCostFloor),
        },
        sellSide: {
          brokerFeeBase: money(brokerFeeBase),
          brokerGrossedServicePrice: money(brokerGrossedServicePrice),
          brokerFeeAmount: money(brokerFeeAmount),
          netServiceRevenueAfterBrokerFee: money(netServiceRevenueAfterBrokerFee),
          netOrderRevenueAfterBrokerFee: money(netOrderRevenueAfterBrokerFee),
          finalCustomerPrice: number(totals.finalPrice),
          customerPriceBeforeRounding: money(customerPriceBeforeRounding),
          additionalChargesOutsideBrokerFeeBase: money(additionalCharges),
          quoteAdjustmentsOutsideBrokerFeeBase: money(quoteAdjustment),
        },
        profitability: {
          contributionAmount: money(contributionAmount),
          contributionMarginPercent: ratio(contributionAmount, netOrderRevenueAfterBrokerFee),
          grossProfitAmount: money(grossProfitAmount),
          grossMarginPercent: ratio(grossProfitAmount, netOrderRevenueAfterBrokerFee),
          markupAmount: money(markupAmount),
          markupPercent: ratio(markupAmount, operationalCost),
        },
      },
      stages: stageOutputs,
      orderLevel: {
        operationalCost: money(orderLevelOperationalCost),
        revenue: money(orderLevelRevenue),
        components: orderLevelComponents,
      },
      routePair: routePairFinancialOutput(result),
      brokerFee: {
        brokerFeeBase: money(brokerFeeBase),
        brokerGrossedServicePrice: money(brokerGrossedServicePrice),
        brokerFeeRate,
        brokerFeeAmount: money(brokerFeeAmount),
        netServiceRevenueAfterBrokerFee: money(netServiceRevenueAfterBrokerFee),
        netOrderRevenueAfterBrokerFee: money(netOrderRevenueAfterBrokerFee),
        customerPriceBeforeRounding: money(customerPriceBeforeRounding),
        effectiveMarkupAfterBrokerFee: money(markupAmount),
        effectiveMarkupPercentAfterBrokerFee: ratio(markupAmount, operationalCost),
        effectiveGrossMarginAfterBrokerFee: ratio(grossProfitAmount, netOrderRevenueAfterBrokerFee),
        additionalChargesOutsideBrokerFeeBase: money(additionalCharges),
        quoteAdjustmentsOutsideBrokerFeeBase: money(quoteAdjustment),
        reconciliation: {
          netOrderRevenueAfterBrokerFee: money(customerPriceBeforeRounding - brokerFeeAmount),
          delta: money(brokerReconciliationDelta),
        },
      },
      reconciliation: {
        cost: {
          stageOperationalCost: money(stageOperationalTotal),
          orderLevelOperationalCost: money(orderLevelOperationalCost),
          orderDirectOperationalCost: money(operationalCost),
          delta: money(costReconciliationDelta),
        },
        revenue: {
          stageRevenue: money(stageRevenueTotal),
          orderLevelRevenue: money(orderLevelRevenue),
          netOrderRevenueAfterBrokerFee: money(netOrderRevenueAfterBrokerFee),
          delta: money(revenueReconciliationDelta),
        },
        brokerFee: {
          delta: money(brokerReconciliationDelta),
        },
      },
      actuals: actualsPlaceholder(),
      variance: variancePlaceholder(),
      validationWarnings,
    };
  }

  function traceRows(input, result, normalizedInputs, classification, handling, capacityFit, protection) {
    const totals = result?.totals || {};
    const stages = result?.stageBreakdown || {};
    const routeEconomics = result?.routeEconomics || result?.routeEconomicsAudit?.candidateRouteEconomics || null;
    const routeEconomicsAudit = result?.routeEconomicsAudit || null;
    const baselineRows = [
      { formulaId: "RTE-001", outputPath: "pickupZone", value: result?.pickupZone },
      { formulaId: "RTE-002", outputPath: "deliveryZone", value: result?.deliveryZone },
      { formulaId: "RTE-003", outputPath: "distance", value: result?.distance },
      { formulaId: "PICK-007", outputPath: "stageBreakdown.pickup.total", value: stages.pickup?.total },
      { formulaId: "INT-004", outputPath: "stageBreakdown.interstate.total", value: stages.interstate?.total },
      { formulaId: "DEL-007", outputPath: "stageBreakdown.delivery.total", value: stages.delivery?.total },
      { formulaId: "FINAL-009", outputPath: "totals.routeCost", value: totals.routeCost },
      { formulaId: "FINAL-012", outputPath: "totals.rawPrice", value: totals.rawPrice },
      { formulaId: "FINAL-014", outputPath: "totals.finalPrice", value: totals.finalPrice },
    ].map((row) => ({
      ...row,
      status: "Implemented / Baseline",
      inputRecordId: input.localId || input.estimateId || null,
    }));

    const routeEconomicsRows = routeEconomics ? [
      { formulaId: "RE-001", outputPath: "routeEconomics.routePairId", value: routeEconomics.routePairId },
      { formulaId: "RE-002", outputPath: "routeEconomics.routeDirectionId", value: routeEconomics.routeDirectionId },
      { formulaId: "RE-003", outputPath: "routeEconomics.plannedUtilization", value: routeEconomics.plannedUtilization },
      { formulaId: "RE-004", outputPath: "routeEconomics.calculatedCapacity", value: routeEconomics.calculatedCapacity },
      { formulaId: "RE-005", outputPath: "routeEconomics.plannedCommercialCapacity", value: routeEconomics.plannedCommercialCapacity },
      { formulaId: "RE-006", outputPath: "routeEconomics.revenueAllocationShare", value: routeEconomics.revenueAllocationShare },
      { formulaId: "RE-007", outputPath: "routeEconomics.routePairOperationalCost", value: routeEconomics.routePairOperationalCost },
      { formulaId: "RE-008", outputPath: "routeEconomics.routePairRequiredRevenue", value: routeEconomics.routePairRequiredRevenue },
      { formulaId: "RE-009", outputPath: "routeEconomics.directionRequiredRevenue", value: routeEconomics.directionRequiredRevenue },
      { formulaId: "RE-010", outputPath: "routeEconomics.directionUnitRevenue", value: routeEconomics.directionUnitRevenue },
      { formulaId: "RE-011", outputPath: "routeEconomics.orderInterstateRevenue", value: routeEconomics.orderInterstateRevenue },
      { formulaId: "RE-012", outputPath: "routeEconomics.source", value: routeEconomics.source },
      { formulaId: "RE-013", outputPath: "routeEconomics.routeEconomicsConfigVersion", value: routeEconomics.routeEconomicsConfigVersion },
    ].map((row) => ({
      ...row,
      status: result?.routeEconomics ? "Implemented / Route Pair Revenue Allocation" : "Shadow / Route Pair Revenue Allocation",
      inputRecordId: input.localId || input.estimateId || null,
    })) : [];

    const routeEconomicsShadowRows = routeEconomicsAudit ? [
      { formulaId: "RE-SHADOW-001", outputPath: "routeEconomicsAudit.activationMode", value: routeEconomicsAudit.activationMode },
      { formulaId: "RE-SHADOW-002", outputPath: "routeEconomicsAudit.currentPrice", value: routeEconomicsAudit.currentPrice },
      { formulaId: "RE-SHADOW-003", outputPath: "routeEconomicsAudit.candidatePrice", value: routeEconomicsAudit.candidatePrice },
      { formulaId: "RE-SHADOW-004", outputPath: "routeEconomicsAudit.priceDelta", value: routeEconomicsAudit.priceDelta },
      { formulaId: "RE-SHADOW-005", outputPath: "routeEconomicsAudit.priceDeltaPercent", value: routeEconomicsAudit.priceDeltaPercent },
      { formulaId: "RE-SHADOW-006", outputPath: "routeEconomicsAudit.warnings", value: routeEconomicsAudit.warnings },
      { formulaId: "RE-SHADOW-007", outputPath: "routeEconomicsAudit.routeEconomicsV1Price", value: routeEconomicsAudit.routeEconomicsV1Price },
      { formulaId: "RE-SHADOW-008", outputPath: "routeEconomicsAudit.routeEconomicsV2Price", value: routeEconomicsAudit.routeEconomicsV2Price },
      { formulaId: "RE-SHADOW-009", outputPath: "routeEconomicsAudit.v2Delta", value: routeEconomicsAudit.v2Delta },
    ].map((row) => ({
      ...row,
      status: "Shadow / No customer price impact",
      inputRecordId: input.localId || input.estimateId || null,
    })) : [];

    const routeEconomicsV2 = routeEconomicsAudit?.routeEconomicsV2 || null;
    const routeEconomicsV2Rows = routeEconomicsV2 ? [
      { formulaId: "RE-V2-001", outputPath: "routeEconomicsAudit.routeEconomicsV2.formulaVersion", value: routeEconomicsV2.formulaVersion },
      { formulaId: "RE-V2-002", outputPath: "routeEconomicsAudit.routeEconomicsV2.routeEconomicsConfigVersion", value: routeEconomicsV2.routeEconomicsConfigVersion },
      { formulaId: "RE-V2-003", outputPath: "routeEconomicsAudit.routeEconomicsV2.routePairId", value: routeEconomicsV2.routePairId },
      { formulaId: "RE-V2-004", outputPath: "routeEconomicsAudit.routeEconomicsV2.routeDirectionId", value: routeEconomicsV2.routeDirectionId },
      { formulaId: "RE-V2-005", outputPath: "routeEconomicsAudit.routeEconomicsV2.measure", value: routeEconomicsV2.measure },
      { formulaId: "RE-V2-006", outputPath: "routeEconomicsAudit.routeEconomicsV2.calculatedCapacity", value: routeEconomicsV2.calculatedCapacity },
      { formulaId: "RE-V2-007", outputPath: "routeEconomicsAudit.routeEconomicsV2.plannedUtilization", value: routeEconomicsV2.plannedUtilization },
      { formulaId: "RE-V2-008", outputPath: "routeEconomicsAudit.routeEconomicsV2.plannedCommercialCapacity", value: routeEconomicsV2.plannedCommercialCapacity },
      { formulaId: "RE-V2-009", outputPath: "routeEconomicsAudit.routeEconomicsV2.directionDirectOperationalCost", value: routeEconomicsV2.directionDirectOperationalCost },
      { formulaId: "RE-V2-010", outputPath: "routeEconomicsAudit.routeEconomicsV2.sharedCostAllocationMethod", value: routeEconomicsV2.sharedCostAllocationMethod },
      { formulaId: "RE-V2-011", outputPath: "routeEconomicsAudit.routeEconomicsV2.directionAllocatedSharedCost", value: routeEconomicsV2.directionAllocatedSharedCost },
      { formulaId: "RE-V2-012", outputPath: "routeEconomicsAudit.routeEconomicsV2.directionCostFloor", value: routeEconomicsV2.directionCostFloor },
      { formulaId: "RE-V2-013", outputPath: "routeEconomicsAudit.routeEconomicsV2.routePairOperationalCost", value: routeEconomicsV2.routePairOperationalCost },
      { formulaId: "RE-V2-014", outputPath: "routeEconomicsAudit.routeEconomicsV2.markupRate", value: routeEconomicsV2.markupRate },
      { formulaId: "RE-V2-015", outputPath: "routeEconomicsAudit.routeEconomicsV2.routePairRequiredRevenue", value: routeEconomicsV2.routePairRequiredRevenue },
      { formulaId: "RE-V2-016", outputPath: "routeEconomicsAudit.routeEconomicsV2.routePairCostFloor", value: routeEconomicsV2.routePairCostFloor },
      { formulaId: "RE-V2-017", outputPath: "routeEconomicsAudit.routeEconomicsV2.residualRevenue", value: routeEconomicsV2.residualRevenue },
      { formulaId: "RE-V2-018", outputPath: "routeEconomicsAudit.routeEconomicsV2.revenueAllocationShare", value: routeEconomicsV2.revenueAllocationShare },
      { formulaId: "RE-V2-019", outputPath: "routeEconomicsAudit.routeEconomicsV2.allocatedResidualRevenue", value: routeEconomicsV2.allocatedResidualRevenue },
      { formulaId: "RE-V2-020", outputPath: "routeEconomicsAudit.routeEconomicsV2.directionRequiredRevenueV2", value: routeEconomicsV2.directionRequiredRevenueV2 },
      { formulaId: "RE-V2-021", outputPath: "routeEconomicsAudit.routeEconomicsV2.directionUnitRevenue", value: routeEconomicsV2.directionUnitRevenue },
      { formulaId: "RE-V2-022", outputPath: "routeEconomicsAudit.routeEconomicsV2.orderInterstateRevenue", value: routeEconomicsV2.orderInterstateRevenue },
      { formulaId: "RE-V2-023", outputPath: "routeEconomicsAudit.routeEconomicsV2.costFloorDeltaV2", value: routeEconomicsV2.costFloorDeltaV2 },
      { formulaId: "RE-V2-024", outputPath: "routeEconomicsAudit.routeEconomicsV2.financialValidationError", value: routeEconomicsV2.financialValidationError },
    ].map((row) => ({
      ...row,
      status: "Shadow candidate / Floor-protected allocation v2",
      inputRecordId: input.localId || input.estimateId || null,
    })) : [];

    const formulaSprintRows = [
      { formulaId: "TBE-FEE-002", outputPath: "calculationContract.protectionPricing", value: protection },
    ].map((row) => ({
      ...row,
      status: "Implemented / Formula Sprint",
      inputRecordId: input.localId || input.estimateId || null,
    }));

    const contractOnlyRows = [
      { formulaId: "TBE-RTE-001", outputPath: "calculationContract.routeClassification.routeType", value: classification.routeType },
      { formulaId: "TBE-RTE-002", outputPath: "calculationContract.routeClassification.pickup.coverage", value: classification.pickup.coverage },
      { formulaId: "TBE-RTE-002", outputPath: "calculationContract.routeClassification.delivery.coverage", value: classification.delivery.coverage },
      { formulaId: "TBE-RTE-003", outputPath: "calculationContract.routeClassification.distance.source", value: classification.distance.source },
      { formulaId: "WARN-005-OUT-OF-ZONE", outputPath: "calculationContract.routeClassification.pickup.readiness", value: classification.pickup.readiness },
      { formulaId: "WARN-005-OUT-OF-ZONE", outputPath: "calculationContract.routeClassification.delivery.readiness", value: classification.delivery.readiness },
      { formulaId: "WARN-006-DIRECT-SERVICE-REVIEW", outputPath: "calculationContract.routeClassification.serviceFlags", value: classification.serviceFlags },
      { formulaId: "SYS-001", outputPath: "calculationContract.normalizedOrderInputs", value: normalizedInputs },
      { formulaId: "TBE-HND-001", outputPath: "calculationContract.itemHandlingFeasibility.maxSingleItemWeight", value: handling.maxSingleItemWeight },
      { formulaId: "TBE-HND-002", outputPath: "calculationContract.itemHandlingFeasibility.heaviestItemWeightClass", value: handling.heaviestItemWeightClass },
      { formulaId: "TBE-HND-003", outputPath: "calculationContract.itemHandlingFeasibility.onePersonEligible", value: handling.onePersonEligible },
      { formulaId: "TBE-HND-006", outputPath: "calculationContract.itemHandlingFeasibility.rows", value: handling.rows },
      { formulaId: "TBE-HND-007", outputPath: "calculationContract.itemHandlingFeasibility.requiredCrewFromItems", value: handling.requiredCrewFromItems },
      { formulaId: "TBE-HND-017", outputPath: "calculationContract.itemHandlingFeasibility.hardAccessConstraint", value: handling.hardAccessConstraint },
      { formulaId: "TBE-WARN-003", outputPath: "calculationContract.itemHandlingFeasibility.crewReviewRequired", value: handling.crewReviewRequired },
      { formulaId: "TBE-VEH-001", outputPath: "calculationContract.capacityVehicleFit.selectedVehicle", value: capacityFit.selectedVehicle },
      { formulaId: "TBE-CAP-001", outputPath: "calculationContract.capacityVehicleFit.utilization.vehicleUtilization", value: capacityFit.utilization.vehicleUtilization },
      { formulaId: "TBE-CAP-002", outputPath: "calculationContract.capacityVehicleFit.utilization.payloadUtilization", value: capacityFit.utilization.payloadUtilization },
      { formulaId: "FIT-002-CAPACITY-FIT-BY-VOLUME", outputPath: "calculationContract.capacityVehicleFit.fit.volumeFit", value: capacityFit.fit.volumeFit },
      { formulaId: "FIT-003-CAPACITY-FIT-BY-WEIGHT", outputPath: "calculationContract.capacityVehicleFit.fit.weightFit", value: capacityFit.fit.weightFit },
      { formulaId: "TBE-CAP-005", outputPath: "calculationContract.capacityVehicleFit.utilization.shipmentDensityLbPerCuFt", value: capacityFit.utilization.shipmentDensityLbPerCuFt },
      { formulaId: "TBE-CAP-006", outputPath: "calculationContract.capacityVehicleFit.utilization.vehicleDensityCapacityLbPerCuFt", value: capacityFit.utilization.vehicleDensityCapacityLbPerCuFt },
      { formulaId: "TBE-CAP-007", outputPath: "calculationContract.capacityVehicleFit.utilization.capacityConstraintType", value: capacityFit.utilization.capacityConstraintType },
      { formulaId: "TBE-CAP-008", outputPath: "calculationContract.capacityVehicleFit.utilization.limitingCapacityFactor", value: capacityFit.utilization.limitingCapacityFactor },
      { formulaId: "TBE-CAP-011", outputPath: "calculationContract.capacityVehicleFit.fit.capacityOverflowFlag", value: capacityFit.fit.capacityOverflowFlag },
      { formulaId: "FIT-001-DIMENSIONAL-FIT", outputPath: "calculationContract.capacityVehicleFit.fit.dimensionalFit", value: capacityFit.fit.dimensionalFit },
      { formulaId: "FIT-004-FIT-FAILURE-WARNING", outputPath: "calculationContract.capacityVehicleFit.warnings.vehicleFitWarning", value: capacityFit.warnings.vehicleFitWarning },
      { formulaId: "FIT-005-RECOMMENDED-VEHICLE-CHANGE", outputPath: "calculationContract.capacityVehicleFit.recommendedVehicle", value: capacityFit.recommendedVehicle },
      { formulaId: "WARN-003-ITEM-DOES-NOT-FIT-VEHICLE", outputPath: "calculationContract.capacityVehicleFit.warnings.itemDoesNotFitVehicle", value: capacityFit.warnings.itemDoesNotFitVehicle },
    ].map((row) => ({
      ...row,
      status: "Contract only / No price impact",
      inputRecordId: input.localId || input.estimateId || null,
    }));

    return baselineRows.concat(routeEconomicsRows, routeEconomicsShadowRows, routeEconomicsV2Rows, formulaSprintRows, contractOnlyRows);
  }

  function finalize(input, result) {
    const variablesSnapshot = window.PricingConfig?.snapshot?.() || null;
    const calculatedAt = new Date().toISOString();
    const normalizedInputs = normalizedOrderInputs(input);
    const classification = routeClassification(input, result);
    const handling = itemHandlingFeasibility(input, result);
    const capacityFit = capacityVehicleFit(input, result);
    const protection = protectionPricing(result);
    const financial = financialOutput(result, variablesSnapshot);
    return {
      ...result,
      calculationContract: {
        contractVersion,
        traceVersion,
        calculatedAt,
        formulaVersion: window.CalculatorVariables?.formulaVersion || "unknown",
        variablesVersion: variablesSnapshot?.variablesVersion || window.CalculatorVariables?.variablesVersion || "unknown",
        referenceVersions: referenceVersions(variablesSnapshot),
        normalizedInput: clone(input),
        normalizedOrderInputs: normalizedInputs,
        routeClassification: classification,
        itemHandlingFeasibility: handling,
        capacityVehicleFit: capacityFit,
        protectionPricing: protection,
        financialOutput: financial,
        routeEconomics: clone(result?.routeEconomics || null),
        routeEconomicsAudit: clone(result?.routeEconomicsAudit || null),
        trace: traceRows(input, result, normalizedInputs, classification, handling, capacityFit, protection),
        formulaTrace: window.FormulaTrace?.build?.({
          input,
          result,
          variablesSnapshot,
          formulaVersion: window.CalculatorVariables?.formulaVersion || "unknown",
          calculatedAt,
        }) || null,
      },
    };
  }

  const baselineCalculate = window.PricingCalculator?.calculateQuote;
  if (typeof baselineCalculate === "function") {
    window.PricingCalculator.calculateQuoteBaseline = baselineCalculate;
    window.PricingCalculator.calculateQuote = function calculateQuoteWithContract(quote) {
      const input = normalizeInput(quote);
      return finalize(input, baselineCalculate(input));
    };
  }

  window.CalculationContract = {
    contractVersion,
    traceVersion,
    normalizeInput,
    normalizedOrderInputs,
    routeClassification,
    itemHandlingFeasibility,
    capacityVehicleFit,
    financialFloorStatus,
    financialOutput,
    normalizeActualFinancialRecord,
    buildQuotedVsActualVariance,
    buildFinancialReview,
    referenceVersions,
    traceRows,
    finalize,
  };
})();

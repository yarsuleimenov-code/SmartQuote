(function () {
  function number(value, fallback = 0) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }

  function money(value) {
    return Math.round(number(value) * 100) / 100;
  }

  function roundUp(value, increment) {
    if (!increment) return Math.ceil(value);
    return Math.ceil(value / increment) * increment;
  }

  function getCanonicalZone(zip) {
    const rawZone = window.CalculatorZoneZipMap?.[String(zip || "").trim()];
    return window.CalculatorVariables.normalizeZoneName(rawZone);
  }

  function getDistance(pickupZone, deliveryZone) {
    return window.CalculatorVariables.distanceMatrix[pickupZone]?.[deliveryZone] || null;
  }

  function itemVolume(item) {
    return (number(item.length) / 12) * (number(item.width) / 12) * (number(item.height) / 12) * number(item.qty, 1);
  }

  function hasBillableItemShape(item) {
    return number(item.qty, 1) > 0 && (itemVolume(item) > 0 || number(item.weight) * number(item.qty, 1) > 0);
  }

  function itemEffectiveVolume(item, baseVolume) {
    let multiplier = 1;
    if (item.fragile) multiplier += 0.1;
    if (item.nonStackable) multiplier += 0.25;
    if (item.crated) multiplier += 0.15;
    return Math.ceil(baseVolume * multiplier);
  }

  function getVehicle(effectiveVolume, totalWeight) {
    const vehicles = window.PricingConfig?.getActiveVehicles?.() || window.CalculatorVariables.vehicleTypes.filter((vehicle) => vehicle.active !== false);
    return vehicles.find((vehicle) => effectiveVolume <= vehicle.volume && totalWeight <= vehicle.payload) || vehicles[vehicles.length - 1];
  }

  function getVehicleByName(name, fallback) {
    const vehicles = window.PricingConfig?.getActiveVehicles?.() || window.CalculatorVariables.vehicleTypes.filter((vehicle) => vehicle.active !== false);
    return vehicles.find((vehicle) => vehicle.name === name || vehicle.vehicleName === name) || fallback;
  }

  function readFuelPrices() {
    const fallback = window.CalculatorVariables.fuelPrices || [];
    return window.PricingConfig?.readStorageBucket?.("fuelPrices", fallback) || fallback;
  }

  function getFuelPrice(vehicle) {
    const fuelType = vehicle.fuelType || "Diesel";
    return readFuelPrices().find((fuel) => fuel.fuelType === fuelType) || null;
  }

  function internalFuelPrice(vehicle) {
    const fuel = getFuelPrice(vehicle);
    if (!fuel) return null;
    const currentAvg = number(fuel.currentAvg);
    const fuelSurchargePct = number(fuel.fuelSurchargePct);
    return currentAvg * (1 + fuelSurchargePct / 100);
  }

  function fuelCostPerMile(vehicle) {
    const calculatedInternalFuelPrice = internalFuelPrice(vehicle);
    const mpg = number(vehicle.calculationMpg || vehicle.mpg);
    if (calculatedInternalFuelPrice && mpg > 0) return calculatedInternalFuelPrice / mpg;
    return number(vehicle.fuelPerMile);
  }

  function fuelCostPerUnitMile(vehicle, isVolume) {
    const denominator = isVolume ? number(vehicle.volume) : number(vehicle.payload);
    if (denominator > 0) return fuelCostPerMile(vehicle) / denominator;
    return number(isVolume ? vehicle.fuelPerMilePerCuFt : vehicle.fuelPerMilePerLb);
  }

  function readRouteEconomics() {
    return window.PricingConfig?.readRouteEconomics?.() || window.CalculatorVariables.routeEconomics || null;
  }

  function marketFromZone(zoneName) {
    const zone = String(zoneName || "");
    if (zone === "NY Area") return "NY";
    if (zone === "CA North" || zone === "CA South") return "CA";
    return "";
  }

  function findRouteEconomicsContext(pickupZone, deliveryZone) {
    const routeEconomics = readRouteEconomics();
    if (routeEconomics?.routeEconomicsMode !== "ROUTE_PAIR_REVENUE_ALLOCATION") return null;

    const originMarket = marketFromZone(pickupZone);
    const destinationMarket = marketFromZone(deliveryZone);
    if (!originMarket || !destinationMarket) return null;

    const routePairs = Array.isArray(routeEconomics.routePairs) ? routeEconomics.routePairs : [];
    const matches = [];
    for (const routePair of routePairs.filter((pair) => pair.active !== false)) {
      const directions = Array.isArray(routePair.directions) ? routePair.directions.filter((direction) => direction.active !== false) : [];
      const direction = directions.find((entry) => entry.originMarket === originMarket && entry.destinationMarket === destinationMarket);
      if (direction) {
        matches.push({
          routeEconomics,
          routePair,
          direction,
          activeDirections: directions,
        });
      }
    }
    if (matches.length > 1) {
      throw new Error(`Ambiguous Route Economics match for ${originMarket} -> ${destinationMarket}.`);
    }
    return matches[0] || null;
  }

  function tripCostForDirection(direction, interstateVehicle, isVolume, interstateTeam, settings, fallbackDistance) {
    const distanceMiles = number(direction?.distanceMiles, fallbackDistance);
    const capacityBasis = isVolume ? number(interstateVehicle.volume) : number(interstateVehicle.payload);
    const vehicleCost = capacityBasis * distanceMiles * number(isVolume ? interstateVehicle.maintenancePerMilePerCuFt : interstateVehicle.maintenancePerMilePerLb);
    const fuel = capacityBasis * distanceMiles * fuelCostPerUnitMile(interstateVehicle, isVolume);
    const driver = settings.interstateDriverCostPerMile * distanceMiles * interstateTeam;
    return {
      directionId: direction?.id || "",
      distanceMiles,
      capacityBasis,
      vehicleCost,
      fuel,
      driver,
      total: vehicleCost + fuel + driver,
    };
  }

  function routeEconomicsInterstateRevenue({ measure, amount, interstateDistance, interstateVehicle, interstateTeam, routeContext, settings }) {
    if (!routeContext) return null;

    const isVolume = measure === "volume";
    const fallbackUtilization = number(routeContext.routeEconomics.fallbackPlannedUtilization, 1);
    const directionUtilization = number(routeContext.direction.plannedUtilization, fallbackUtilization);
    const plannedUtilization = directionUtilization > 0 && directionUtilization <= 1 ? directionUtilization : fallbackUtilization;
    const activeDirections = routeContext.activeDirections.length ? routeContext.activeDirections : [routeContext.direction];
    const managerFee = activeDirections.length > 1
      ? number(routeContext.routePair.roundTripManagerFee)
      : number(routeContext.routePair.oneWayManagerFee);
    const tripCosts = activeDirections.map((direction) => tripCostForDirection(direction, interstateVehicle, isVolume, interstateTeam, settings, interstateDistance));
    const routePairOperationalCost = tripCosts.reduce((sum, cost) => sum + cost.total, 0) + managerFee;
    const hasRouteMarginOverride = routeContext.routePair.targetMarginRate !== null
      && routeContext.routePair.targetMarginRate !== undefined
      && routeContext.routePair.targetMarginRate !== "";
    const marginRate = hasRouteMarginOverride && Number.isFinite(Number(routeContext.routePair.targetMarginRate))
      ? number(routeContext.routePair.targetMarginRate)
      : settings.marginRate;
    const routePairMargin = routePairOperationalCost * marginRate;
    const routePairRequiredRevenue = routePairOperationalCost + routePairMargin;
    const revenueAllocationShare = number(routeContext.direction.revenueAllocationShare);
    const directionRequiredRevenue = routePairRequiredRevenue * revenueAllocationShare;
    const capacityBasis = isVolume ? number(interstateVehicle.volume) : number(interstateVehicle.payload);
    const plannedCommercialCapacity = capacityBasis * plannedUtilization;
    if (!(plannedCommercialCapacity > 0)) return null;

    const directionUnitRevenue = directionRequiredRevenue / plannedCommercialCapacity;
    const orderInterstateRevenue = directionUnitRevenue * amount;
    const selectedTripCost = tripCosts.find((cost) => cost.directionId === routeContext.direction.id) || tripCosts[0];
    const orderOperationalFuel = (selectedTripCost.fuel / plannedCommercialCapacity) * amount;
    const orderOperationalVehicleCost = (selectedTripCost.vehicleCost / plannedCommercialCapacity) * amount;
    const orderOperationalDriver = (selectedTripCost.driver / plannedCommercialCapacity) * amount;
    const orderManagerFeeShare = ((managerFee * revenueAllocationShare) / plannedCommercialCapacity) * amount;
    const orderRouteShare = orderInterstateRevenue - orderOperationalFuel - orderOperationalVehicleCost - orderOperationalDriver - orderManagerFeeShare;

    return {
      mode: routeContext.routeEconomics.routeEconomicsMode,
      measure,
      source: "PricingConfig.routeEconomics",
      routeEconomicsConfigVersion: routeContext.routeEconomics.routeEconomicsConfigVersion,
      routePairId: routeContext.routePair.id,
      routePairName: routeContext.routePair.name,
      routeDirectionId: routeContext.direction.id,
      originMarket: routeContext.direction.originMarket,
      destinationMarket: routeContext.direction.destinationMarket,
      formulaVersion: window.CalculatorVariables?.formulaVersion || "unknown",
      plannedUtilization,
      fallbackPlannedUtilization: fallbackUtilization,
      revenueAllocationShare,
      calculatedCapacity: capacityBasis,
      capacityUnit: isVolume ? "cu ft" : "lb",
      plannedCommercialCapacity,
      routePairOperationalCost,
      routePairMargin,
      routePairRequiredRevenue,
      directionRequiredRevenue,
      directionUnitRevenue,
      orderInterstateRevenue,
      managerFee,
      managerFeeApplication: activeDirections.length > 1 ? "roundTrip" : "oneWay",
      tripCosts,
      orderOperationalComponents: {
        fuel: orderOperationalFuel,
        vehicleCost: orderOperationalVehicleCost,
        driver: orderOperationalDriver,
        managerFee: orderManagerFeeShare,
        routeMarginAndBalancing: orderRouteShare,
      },
    };
  }

  function itemWarning(item, volume, totalWeight) {
    const rules = window.CalculatorVariables.warningRules;
    const dimensionSumFt = (number(item.length) + number(item.width) + number(item.height)) / 12;
    if (volume > 0 && totalWeight === 0) return "Fill up the weight";
    if (number(item.weight) >= rules.unacceptableWeightLb) return "Extremely heavy";
    if (number(item.weight) >= rules.onePersonMaxWeightLb) return "Heavy. 2 people needed";
    if (dimensionSumFt >= rules.onePersonMaxDimensionSumFt) return "Bulky. 2 people needed";
    return "OK";
  }

  function legacyInsuranceType(item) {
    if (item.insurance === "Basic Liability" || item.insurance === "Full Coverage") return item.insurance;
    if (item.protectionPlan === "FVP") return "Full Coverage";
    return "Basic Liability";
  }

  function calculateItem(item) {
    const settings = window.CalculatorVariables.settings;
    const packagingRates = window.CalculatorVariables.packagingRates;
    const protectionPlans = window.CalculatorVariables.protectionPlans;
    const volume = itemVolume(item);
    const effectiveVolume = itemEffectiveVolume(item, volume);
    const totalWeight = number(item.weight) * number(item.qty, 1);
    const legacyInsurance = legacyInsuranceType(item);
    const protection = protectionPlans[legacyInsurance] || protectionPlans["Basic Liability"];
    const packaging = (packagingRates[item.packaging] || 0) * number(item.qty, 1);
    const insurance = legacyInsurance === "Full Coverage" && protection.rate > 0
      ? number(item.declaredValue) * protection.rate
      : 0;
    const storage = effectiveVolume * number(item.storageDays) * settings.storagePerCuFtPerDay;
    const warning = itemWarning(item, volume, totalWeight);
    const crewNeed = warning.includes("2 people") || warning.toLowerCase().includes("heavy") ? 2 : 1;

    return {
      ...item,
      insurance: legacyInsurance,
      protectionPlan: item.protectionPlan || (legacyInsurance === "Full Coverage" ? "FVP" : "RV"),
      protectionLegacyType: legacyInsurance,
      volume: money(volume),
      effectiveVolume: money(effectiveVolume),
      totalWeight: money(totalWeight),
      packagingCost: money(packaging),
      insuranceCost: money(insurance),
      storageCost: money(storage),
      warning,
      crewNeed,
    };
  }

  function fvpProtectionSummary(items) {
    const fullCoverage = window.CalculatorVariables.protectionPlans["Full Coverage"] || { rate: 0, fixedFee: 0 };
    const fvpItems = items.filter((item) => item.insurance === "Full Coverage");
    const declaredValue = fvpItems.reduce((sum, item) => sum + number(item.declaredValue), 0);
    const rate = number(fullCoverage.rate);
    const fixedFee = fvpItems.length ? number(fullCoverage.fixedFee) : 0;
    const variableCost = declaredValue * rate;

    return {
      itemCount: fvpItems.length,
      declaredValue: money(declaredValue),
      rate,
      fixedFee: money(fixedFee),
      variableCost: money(variableCost),
      totalCost: money(variableCost + fixedFee),
    };
  }

  function accessCost(access) {
    const settings = window.CalculatorVariables.settings;
    const points = [access.pickup, access.delivery];
    return points.reduce((total, point) => {
      let cost = 0;
      if (point.coi) cost += settings.coiFee;
      if (point.stairs) cost += settings.stairsFeePerFloor * Math.max(number(point.floor), 1);
      if (point.narrowAccess || point.elevatorUnavailable) cost += settings.narrowAccessFee;
      cost += Math.ceil(number(point.longCarryFt) / 50) * settings.longCarryFeePer50Ft;
      return total + cost;
    }, 0);
  }

  function crewOverride(value) {
    const crew = number(value);
    return crew > 0 ? crew : null;
  }

  function specialLaborAdjustment(options = {}) {
    const extraLaborPeople = Math.max(0, number(options.extraLaborPeople));
    const extraLaborHours = Math.max(0, number(options.extraLaborHours));
    const extraLaborRate = Math.max(0, options.extraLaborRate === undefined || options.extraLaborRate === "" ? 50 : number(options.extraLaborRate));
    const extraLaborCost = extraLaborPeople > 0 && extraLaborHours > 0
      ? extraLaborPeople * extraLaborHours * extraLaborRate
      : 0;
    return {
      extraLaborPeople,
      extraLaborHours,
      extraLaborRate,
      extraLaborCost,
      legacyManualAdjustment: Math.max(0, number(options.manualAdjustment)),
    };
  }

  function pickupLoadingMinutes(volume) {
    const settings = window.CalculatorVariables.settings;
    if (volume < settings.loadingVolumeThresholdCuFt) {
      return (settings.loadingFormulaA * volume) / (settings.loadingFormulaB + volume);
    }
    return settings.loadingThresholdMinutes + 0.5 * (volume - settings.loadingVolumeThresholdCuFt);
  }

  function calculateExcelStageCosts({ measure, amount, pickupDistance, deliveryDistance, interstateDistance, pickupVehicle, deliveryVehicle, interstateVehicle, pickupTeam, deliveryTeam, interstateTeam, insurance, routeContext }) {
    const settings = window.CalculatorVariables.settings;
    const isVolume = measure === "volume";
    const pickupLoadMinutes = isVolume ? pickupLoadingMinutes(amount) : amount * settings.packagingLoadingUnloadingPerLbMinute;
    const deliveryUnloadMinutes = isVolume ? amount * settings.unloadingPerCuFtMinute : amount * settings.packagingLoadingUnloadingPerLbMinute;
    const pickupWarehouse = amount * (isVolume ? settings.warehouseHandlingPerCuFtMinute : settings.warehouseHandlingPerLbMinute);
    const pickupTruck = amount * (isVolume ? settings.truckLoadingPerCuFtMinute : settings.truckLoadingPerLbMinute);
    const deliveryWarehouse = pickupWarehouse;
    const deliveryTruck = amount * (isVolume ? settings.truckLoadingPerCuFtMinute / 2 : settings.truckLoadingPerLbMinute / 2);
    const interstateMaintenance = amount * interstateDistance * (isVolume ? interstateVehicle.maintenancePerMilePerCuFt : interstateVehicle.maintenancePerMilePerLb);
    const interstateFuel = amount * interstateDistance * fuelCostPerUnitMile(interstateVehicle, isVolume);
    const interstateDriverDenominator = isVolume ? interstateVehicle.volume : interstateVehicle.payload;
    const interstateDriver = (settings.interstateDriverCostPerMile / interstateDriverDenominator) * interstateDistance * amount * interstateTeam;
    const damageSurcharge = amount * (isVolume ? settings.repairCostPerCuFt : settings.repairCostPerLb);

    const pickupCost =
      pickupDistance * pickupVehicle.maintenancePerMile +
      pickupDistance * fuelCostPerMile(pickupVehicle) +
      Math.max(pickupLoadMinutes, settings.minLoadingMinutes) * settings.wagePerMinute * pickupTeam +
      settings.pickupWagePerMile * pickupDistance * pickupTeam +
      settings.dispatchFee +
      settings.managementFee +
      pickupWarehouse +
      pickupTruck +
      settings.packagingPerShipment;

    const deliveryCost =
      deliveryDistance * deliveryVehicle.maintenancePerMile +
      deliveryDistance * fuelCostPerMile(deliveryVehicle) +
      Math.max(deliveryUnloadMinutes, settings.minLoadingMinutes - 10) * settings.wagePerMinute * deliveryTeam +
      settings.pickupWagePerMile * deliveryDistance * deliveryTeam +
      settings.dispatchFee +
      settings.managementFee +
      deliveryWarehouse +
      deliveryTruck;

    const routeEconomics = routeEconomicsInterstateRevenue({
      measure,
      amount,
      pickupDistance,
      deliveryDistance,
      interstateDistance,
      interstateVehicle,
      interstateTeam,
      routeContext,
      settings,
    });
    const interstateCost = routeEconomics ? routeEconomics.orderInterstateRevenue : interstateMaintenance + interstateFuel + interstateDriver;
    const serviceCost = pickupCost + deliveryCost + interstateCost + damageSurcharge + insurance;
    const stageMargin = (pickupCost + deliveryCost + (routeEconomics ? 0 : interstateCost)) * settings.marginRate;
    const priceExcludingBrokerFee = serviceCost + stageMargin;
    const pickupLabor =
      Math.max(pickupLoadMinutes, settings.minLoadingMinutes) * settings.wagePerMinute * pickupTeam +
      settings.pickupWagePerMile * pickupDistance * pickupTeam;
    const deliveryLabor =
      Math.max(deliveryUnloadMinutes, settings.minLoadingMinutes - 10) * settings.wagePerMinute * deliveryTeam +
      settings.pickupWagePerMile * deliveryDistance * deliveryTeam;

    return {
      pickupCost,
      deliveryCost,
      interstateCost,
      stageBreakdown: {
        pickup: {
          total: money(pickupCost),
          components: {
            labor: money(pickupLabor),
            mileage: money(pickupDistance * pickupVehicle.maintenancePerMile + pickupDistance * fuelCostPerMile(pickupVehicle)),
            handling: money(pickupWarehouse + pickupTruck + settings.packagingPerShipment),
            managementDispatch: money(settings.managementFee + settings.dispatchFee),
          },
        },
        interstate: {
          total: money(interstateCost),
          components: {
            fuel: money(routeEconomics?.orderOperationalComponents?.fuel ?? interstateFuel),
            vehicleCost: money(routeEconomics?.orderOperationalComponents?.vehicleCost ?? interstateMaintenance),
            driver: money(routeEconomics?.orderOperationalComponents?.driver ?? interstateDriver),
            managerFee: money(routeEconomics?.orderOperationalComponents?.managerFee ?? 0),
            routeShare: money(routeEconomics?.orderOperationalComponents?.routeMarginAndBalancing ?? 0),
          },
          routeEconomics: routeEconomics ? {
            mode: routeEconomics.mode,
            routePairId: routeEconomics.routePairId,
            routeDirectionId: routeEconomics.routeDirectionId,
            routeEconomicsConfigVersion: routeEconomics.routeEconomicsConfigVersion,
          } : null,
        },
        delivery: {
          total: money(deliveryCost),
          components: {
            labor: money(deliveryLabor),
            mileage: money(deliveryDistance * deliveryVehicle.maintenancePerMile + deliveryDistance * fuelCostPerMile(deliveryVehicle)),
            handling: money(deliveryWarehouse + deliveryTruck),
            managementDispatch: money(settings.managementFee + settings.dispatchFee),
          },
        },
      },
      damageSurcharge,
      serviceCost,
      stageMargin,
      priceExcludingBrokerFee,
      measure,
      routeEconomics,
    };
  }

  function selectedCostsPricing({ selectedCosts, hasBillableItems, quote, settings, storage, accessFees, optionFees, quoteAdjustment }) {
    const excelServiceCost = selectedCosts ? selectedCosts.serviceCost : 0;
    const brokeredPrice = selectedCosts ? selectedCosts.priceExcludingBrokerFee / (1 - settings.brokerFeeRate) : 0;
    const operationalCost = quote.options.exclusiveDelivery ? excelServiceCost * settings.exclusiveDeliveryMultiplier : excelServiceCost;
    const additionalCharges = storage + accessFees + optionFees;
    const rawPrice = hasBillableItems ? brokeredPrice + additionalCharges + quoteAdjustment : 0;
    const finalPrice = hasBillableItems ? roundUp(rawPrice, settings.rounding) : 0;
    return {
      excelServiceCost,
      brokeredPrice,
      operationalCost,
      additionalCharges,
      rawPrice,
      finalPrice,
      roundingDelta: finalPrice - rawPrice,
    };
  }

  function routeEconomicsActivationMode(routeContext) {
    const mode = routeContext?.routeEconomics?.routeEconomicsActivationMode || "SHADOW";
    return ["OFF", "SHADOW", "ACTIVE"].includes(mode) ? mode : "SHADOW";
  }

  function shadowSeverity(deltaPercent, thresholds = {}) {
    const absoluteDelta = Math.abs(number(deltaPercent));
    const informationalMax = Number.isFinite(Number(thresholds.informationalMaxDeltaPercent))
      ? Number(thresholds.informationalMaxDeltaPercent)
      : 0;
    const reviewMax = Number.isFinite(Number(thresholds.reviewRequiredMaxDeltaPercent))
      ? Number(thresholds.reviewRequiredMaxDeltaPercent)
      : informationalMax;
    if (absoluteDelta <= informationalMax) return "informational";
    if (absoluteDelta <= reviewMax) return "review_required";
    return "high_impact_review";
  }

  function financialWarnings(routeEconomics, currentPricing, candidatePricing, thresholds) {
    if (!routeEconomics) return [];
    const warnings = [];
    const components = routeEconomics.orderOperationalComponents || {};
    const orderCostFloor = number(components.fuel) + number(components.vehicleCost) + number(components.driver) + number(components.managerFee);
    if (routeEconomics.orderInterstateRevenue < orderCostFloor) {
      warnings.push({
        code: "DIRECTION_COST_FLOOR",
        level: "financial_warning",
        message: "Direction order revenue is below variable cost plus mandatory allocated costs.",
        orderInterstateRevenue: money(routeEconomics.orderInterstateRevenue),
        orderCostFloor: money(orderCostFloor),
      });
    }
    if (candidatePricing.finalPrice < currentPricing.finalPrice && routeEconomics.routePairMargin < 0) {
      warnings.push({
        code: "PRICE_DOWN_NEGATIVE_ROUTE_MARGIN",
        level: "financial_warning",
        message: "Candidate price is lower while Route Pair margin is negative.",
      });
    }
    const deltaPercent = currentPricing.finalPrice > 0
      ? (candidatePricing.finalPrice - currentPricing.finalPrice) / currentPricing.finalPrice
      : 0;
    warnings.push({
      code: "PRICE_DELTA_THRESHOLD",
      level: shadowSeverity(deltaPercent, thresholds),
      message: "Candidate price delta threshold classification.",
      priceDeltaPercent: deltaPercent,
    });
    return warnings;
  }

  function calculateQuote(quote) {
    const settings = window.CalculatorVariables.settings;
    const pickupZone = getCanonicalZone(quote.route.pickupZip);
    const deliveryZone = getCanonicalZone(quote.route.deliveryZip);
    const distance = getDistance(pickupZone, deliveryZone);
    const calculatedItems = quote.items.filter((item) => item.name && hasBillableItemShape(item)).map(calculateItem);
    const hasBillableItems = calculatedItems.length > 0;

    const totalVolume = calculatedItems.reduce((sum, item) => sum + item.volume, 0);
    const effectiveVolume = calculatedItems.reduce((sum, item) => sum + item.effectiveVolume, 0);
    const totalWeight = calculatedItems.reduce((sum, item) => sum + item.totalWeight, 0);
    const packaging = calculatedItems.reduce((sum, item) => sum + item.packagingCost, 0) + (calculatedItems.length ? settings.packagingPerShipment : 0);
    const fvpProtection = fvpProtectionSummary(calculatedItems);
    const insurance = fvpProtection.totalCost;
    const storage = calculatedItems.reduce((sum, item) => sum + item.storageCost, 0);
    const vehicle = getVehicle(effectiveVolume, totalWeight);
    const interstateVehicle = getVehicleByName(settings.interstateVehicleName, vehicle);
    const itemRequiredCrew = hasBillableItems ? Math.max(1, ...calculatedItems.map((item) => item.crewNeed)) : 0;
    const pickupTeam = hasBillableItems ? crewOverride(quote.access?.pickup?.crew) || itemRequiredCrew : 0;
    const deliveryTeam = hasBillableItems ? crewOverride(quote.access?.delivery?.crew) || itemRequiredCrew : 0;
    const requiredCrew = hasBillableItems ? Math.max(pickupTeam, deliveryTeam, itemRequiredCrew) : 0;

    const pickupDistance = distance ? window.CalculatorVariables.distanceMatrix[pickupZone]?.[pickupZone] || 0 : 0;
    const deliveryDistance = distance ? window.CalculatorVariables.distanceMatrix[deliveryZone]?.[deliveryZone] || 0 : 0;
    const matchedRouteContext = distance ? findRouteEconomicsContext(pickupZone, deliveryZone) : null;
    const activationMode = routeEconomicsActivationMode(matchedRouteContext);

    function selectedCostsFor(routeContext) {
      const volumeCosts = hasBillableItems && distance
        ? calculateExcelStageCosts({
          measure: "volume",
          amount: effectiveVolume,
          pickupDistance,
          deliveryDistance,
          interstateDistance: distance,
          pickupVehicle: vehicle,
          deliveryVehicle: vehicle,
          interstateVehicle,
          pickupTeam,
          deliveryTeam,
          interstateTeam: 1,
          insurance,
          routeContext,
        })
        : null;
      const weightCosts = hasBillableItems && distance
        ? calculateExcelStageCosts({
          measure: "weight",
          amount: totalWeight,
          pickupDistance,
          deliveryDistance,
          interstateDistance: distance,
          pickupVehicle: vehicle,
          deliveryVehicle: vehicle,
          interstateVehicle,
          pickupTeam,
          deliveryTeam,
          interstateTeam: 1,
          insurance,
          routeContext,
        })
        : null;
      return [volumeCosts, weightCosts].filter(Boolean).sort((a, b) => b.priceExcludingBrokerFee - a.priceExcludingBrokerFee)[0];
    }

    const productionSelectedCosts = selectedCostsFor(null);
    const candidateSelectedCosts = matchedRouteContext && activationMode !== "OFF" ? selectedCostsFor(matchedRouteContext) : null;
    const selectedCosts = activationMode === "ACTIVE" && candidateSelectedCosts ? candidateSelectedCosts : productionSelectedCosts;
    const routeCost = selectedCosts ? selectedCosts.pickupCost + selectedCosts.deliveryCost + selectedCosts.interstateCost : 0;
    const laborCost = selectedCosts ? selectedCosts.pickupCost + selectedCosts.deliveryCost : 0;
    const accessFees = hasBillableItems ? accessCost(quote.access) : 0;
    const optionFees = hasBillableItems && quote.options.priorityDate ? settings.priorityDateFee : 0;
    const specialLabor = specialLaborAdjustment(quote.options);
    const appliedExtraLaborCost = hasBillableItems ? specialLabor.extraLaborCost : 0;
    const appliedLegacyManualAdjustment = hasBillableItems ? specialLabor.legacyManualAdjustment : 0;
    const quoteAdjustment = appliedExtraLaborCost + appliedLegacyManualAdjustment;
    const selectedPricing = selectedCostsPricing({
      selectedCosts,
      hasBillableItems,
      quote,
      settings,
      storage,
      accessFees,
      optionFees,
      quoteAdjustment,
    });
    const currentPricing = selectedCostsPricing({
      selectedCosts: productionSelectedCosts,
      hasBillableItems,
      quote,
      settings,
      storage,
      accessFees,
      optionFees,
      quoteAdjustment,
    });
    const candidatePricing = candidateSelectedCosts ? selectedCostsPricing({
      selectedCosts: candidateSelectedCosts,
      hasBillableItems,
      quote,
      settings,
      storage,
      accessFees,
      optionFees,
      quoteAdjustment,
    }) : null;
    const additionalCharges = selectedPricing.additionalCharges;
    const rawPrice = selectedPricing.rawPrice;
    const operationalCost = selectedPricing.operationalCost;
    const margin = Math.max(0, rawPrice - operationalCost - additionalCharges - quoteAdjustment);
    const finalPrice = selectedPricing.finalPrice;
    const roundingDelta = selectedPricing.roundingDelta;
    const routeEconomicsShadow = candidateSelectedCosts && candidatePricing ? {
      activationMode,
      currentFormulaVersion: "formula-sprint-fvp-v1",
      candidateFormulaVersion: window.CalculatorVariables?.formulaVersion || "unknown",
      currentPrice: money(currentPricing.finalPrice),
      candidatePrice: money(candidatePricing.finalPrice),
      priceDelta: money(candidatePricing.finalPrice - currentPricing.finalPrice),
      priceDeltaPercent: currentPricing.finalPrice > 0
        ? (candidatePricing.finalPrice - currentPricing.finalPrice) / currentPricing.finalPrice
        : 0,
      routePairId: candidateSelectedCosts.routeEconomics?.routePairId || null,
      routeDirectionId: candidateSelectedCosts.routeEconomics?.routeDirectionId || null,
      plannedUtilization: candidateSelectedCosts.routeEconomics?.plannedUtilization || null,
      revenueAllocation: candidateSelectedCosts.routeEconomics?.revenueAllocationShare || null,
      selectedBasis: candidateSelectedCosts.measure,
      routePairOperationalCost: candidateSelectedCosts.routeEconomics?.routePairOperationalCost || 0,
      routePairRequiredRevenue: candidateSelectedCosts.routeEconomics?.routePairRequiredRevenue || 0,
      directionRequiredRevenue: candidateSelectedCosts.routeEconomics?.directionRequiredRevenue || 0,
      routePairMargin: candidateSelectedCosts.routeEconomics?.routePairMargin || 0,
      warnings: financialWarnings(
        candidateSelectedCosts.routeEconomics,
        currentPricing,
        candidatePricing,
        matchedRouteContext?.routeEconomics?.priceImpactThresholds,
      ),
      candidateRouteEconomics: candidateSelectedCosts.routeEconomics || null,
    } : {
      activationMode,
      currentFormulaVersion: "formula-sprint-fvp-v1",
      candidateFormulaVersion: window.CalculatorVariables?.formulaVersion || "unknown",
      currentPrice: money(currentPricing.finalPrice),
      candidatePrice: null,
      priceDelta: null,
      priceDeltaPercent: null,
      warnings: [],
    };
    const effectiveCostPerCuFt = hasBillableItems && totalVolume > 0 ? finalPrice / totalVolume : 0;
    const itemReferenceAllocationMethod = totalWeight > 0 ? "weight" : effectiveVolume > 0 ? "effectiveVolume" : "none";
    const pricedItems = calculatedItems.map((item) => ({
      ...item,
      itemReferencePrice: money(itemReferenceAllocationMethod === "weight"
        ? finalPrice * (item.totalWeight / totalWeight)
        : itemReferenceAllocationMethod === "effectiveVolume"
          ? finalPrice * (item.effectiveVolume / effectiveVolume)
          : 0),
      itemReferenceAllocationMethod,
    }));

    return {
      pickupZone,
      deliveryZone,
      routeSupported: Boolean(distance),
      distance: distance || 0,
      items: pricedItems,
      vehicle,
      requiredCrew,
      crew: {
        pickup: pickupTeam,
        delivery: deliveryTeam,
        itemRequired: itemRequiredCrew,
      },
      totals: {
        totalVolume: money(totalVolume),
        effectiveVolume: money(effectiveVolume),
        totalWeight: money(totalWeight),
        operationalCost: money(operationalCost),
        routeCost: money(routeCost),
        laborCost: money(laborCost),
        additionalCharges: money(additionalCharges),
        packaging: money(packaging),
        insurance: money(insurance),
        fvpItemCount: fvpProtection.itemCount,
        fvpDeclaredValue: fvpProtection.declaredValue,
        fvpRate: fvpProtection.rate,
        fvpFixedFee: fvpProtection.fixedFee,
        fvpVariableCost: fvpProtection.variableCost,
        fvpProtectionCost: fvpProtection.totalCost,
        storage: money(storage),
        accessFees: money(accessFees),
        optionFees: money(optionFees),
        margin: money(margin),
        manualAdjustment: money(appliedLegacyManualAdjustment),
        legacyManualAdjustment: money(appliedLegacyManualAdjustment),
        extraLaborPeople: specialLabor.extraLaborPeople,
        extraLaborHours: money(specialLabor.extraLaborHours),
        extraLaborRate: money(specialLabor.extraLaborRate),
        extraLaborCost: money(appliedExtraLaborCost),
        effectiveCostPerCuFt: money(effectiveCostPerCuFt),
        itemReferenceAllocationMethod,
        rawPrice: money(rawPrice),
        roundingDelta: money(roundingDelta),
        finalPrice: money(finalPrice),
        selectedCostBasis: selectedCosts?.measure || "none",
        routeEconomicsActivationMode: activationMode,
      },
      warnings: calculatedItems.filter((item) => item.warning !== "OK").map((item) => `${item.name}: ${item.warning}`),
      stageBreakdown: selectedCosts?.stageBreakdown || null,
      routeEconomics: selectedCosts?.routeEconomics || null,
      routeEconomicsAudit: routeEconomicsShadow,
    };
  }

  window.PricingCalculator = {
    calculateQuote,
  };
})();

(function () {
  const TRACE_VERSION = 1;

  function n(value) { const parsed = Number(value); return Number.isFinite(parsed) ? parsed : 0; }
  function money(value) { return Math.round(n(value) * 100) / 100; }
  function source(type, key, version, value) { return { type, key, version: version || "runtime-unversioned", value }; }
  function input(name, value, unit, provenance) { return { name, value, unit: unit || null, source: provenance }; }
  function rule(id, label, condition, evaluation, applied, action) {
    return { id, label, condition, evaluation, status: applied ? "APPLIED" : "EVALUATED_NOT_APPLIED", action: applied ? action : "Not applied" };
  }
  function step(id, label, purpose, formula, inputs, rawResult, finalResult, unit, options) {
    return { id, label, purpose, formula, substitution: options?.substitution || "", inputs, raw_result: rawResult, rounding: options?.rounding || null, final_result: finalResult, unit: unit || null, rules: options?.rules || [] };
  }

  function build({ input: quote, result, variablesSnapshot, formulaVersion, calculatedAt }) {
    const settings = variablesSnapshot?.settings || window.CalculatorVariables?.settings || {};
    const variablesVersion = variablesSnapshot?.variablesVersion || window.CalculatorVariables?.variablesVersion || "runtime-unversioned";
    const totals = result?.totals || {};
    const stages = result?.stageBreakdown || {};
    const rows = Array.isArray(result?.items) ? result.items : [];
    const quoteItems = Array.isArray(quote?.items) ? quote.items : [];
    const variable = (key, value) => source("Pricing Variables", key, variablesVersion, value);
    const order = (key, value) => source("Order input", key, quote?.localId || quote?.estimateId || "unsaved", value);
    const calculated = (key, value) => source("Calculated intermediate value", key, formulaVersion, value);
    const steps = [];

    steps.push(step("order-inputs", "Order Inputs", "Freeze the customer-entered calculation inputs.", "Input snapshot", [
      input("Pickup ZIP", quote?.route?.pickupZip || "Not set", null, order("route.pickupZip", quote?.route?.pickupZip || "Not set")),
      input("Delivery ZIP", quote?.route?.deliveryZip || "Not set", null, order("route.deliveryZip", quote?.route?.deliveryZip || "Not set")),
      input("Billable items", rows.length, "items", calculated("items.length", rows.length)),
    ], null, rows.length, "items"));

    rows.forEach((item, index) => {
      const original = quoteItems.find((candidate) => candidate.id && candidate.id === item.id) || quoteItems[index] || item;
      const qty = n(original.qty || 1);
      const l = n(original.length); const w = n(original.width); const h = n(original.height);
      const physicalRaw = (l / 12) * (w / 12) * (h / 12) * qty;
      const multiplier = 1 + (original.fragile ? 0.1 : 0) + (original.nonStackable ? 0.25 : 0) + (original.crated ? 0.15 : 0);
      steps.push(step(`item-${index + 1}-physical`, `${item.name || `Item ${index + 1}`} — Physical Volume`, "Calculate physical cargo volume from item dimensions and quantity.", "(Length ÷ 12) × (Width ÷ 12) × (Height ÷ 12) × Quantity", [
        input("Length", l, "in", order(`items[${index}].length`, l)), input("Width", w, "in", order(`items[${index}].width`, w)), input("Height", h, "in", order(`items[${index}].height`, h)), input("Quantity", qty, "pcs", order(`items[${index}].qty`, qty)),
      ], physicalRaw, n(item.volume), "ft³", { substitution: `(${l} ÷ 12) × (${w} ÷ 12) × (${h} ÷ 12) × ${qty}`, rounding: { mode: "MONEY_PRECISION", from: physicalRaw, to: n(item.volume), decimals: 2 } }));
      steps.push(step(`item-${index + 1}-effective`, `${item.name || `Item ${index + 1}`} — Effective Volume`, "Apply handling occupancy factors used by the pricing basis.", "CEILING(Physical Volume × (1 + Fragile + Non-stackable + Crated))", [
        input("Physical volume", n(item.volume), "ft³", calculated(`items[${index}].volume`, n(item.volume))), input("Fragile uplift", original.fragile ? 0.1 : 0, "ratio", variable("itemHandlingMultipliers.fragile", 0.1)), input("Non-stackable uplift", original.nonStackable ? 0.25 : 0, "ratio", variable("itemHandlingMultipliers.nonStackable", 0.25)), input("Crated uplift", original.crated ? 0.15 : 0, "ratio", variable("itemHandlingMultipliers.crated", 0.15)),
      ], n(item.volume) * multiplier, n(item.effectiveVolume), "ft³", { substitution: `CEILING(${n(item.volume)} × ${multiplier})`, rounding: { mode: "CEILING_TO_INTEGER", from: n(item.volume) * multiplier, to: n(item.effectiveVolume) } }));
    });

    steps.push(step("shipment-totals", "Shipment Totals", "Aggregate item measures and select the limiting production cost basis.", "SUM(item values)", [
      input("Physical volume", n(totals.totalVolume), "ft³", calculated("totals.totalVolume", totals.totalVolume)), input("Effective volume", n(totals.effectiveVolume), "ft³", calculated("totals.effectiveVolume", totals.effectiveVolume)), input("Weight", n(totals.totalWeight), "lb", calculated("totals.totalWeight", totals.totalWeight)),
    ], null, totals.selectedCostBasis || "none", null, { rules: [rule("selected-cost-basis", "Selected cost basis", "Choose the higher price excluding broker fee from volume and weight calculations", `Selected: ${totals.selectedCostBasis || "none"}`, true, `Use ${totals.selectedCostBasis || "none"} basis`)] }));

    steps.push(step("route", "Route and Vehicle", "Resolve the configured route distance and capacity-fit vehicle.", "DistanceMatrix[Pickup Zone][Delivery Zone]", [
      input("Pickup zone", result?.pickupZone || "Not set", null, source("route calculation", "pickupZone", variablesVersion, result?.pickupZone || "Not set")), input("Delivery zone", result?.deliveryZone || "Not set", null, source("route calculation", "deliveryZone", variablesVersion, result?.deliveryZone || "Not set")), input("Vehicle", result?.vehicle?.name || result?.vehicle?.vehicleName || "Not set", null, source("Vehicles", result?.vehicle?.vehicleId || result?.vehicle?.name || "selectedVehicle", variablesVersion, result?.vehicle?.name || "Not set")),
    ], n(result?.distance), n(result?.distance), "mi", { rules: [rule("route-supported", "Route supported", "Distance matrix value exists", `${n(result?.distance)} mi > 0 → ${Boolean(result?.routeSupported)}`, Boolean(result?.routeSupported), "Use resolved route distance")]}));

    steps.push(step("crew", "Crew Requirements", "Resolve item-derived crew and any pickup/delivery override.", "MAX(Item Crew Need, Crew Override)", [
      input("Item-required crew", n(result?.crew?.itemRequired), "people", calculated("crew.itemRequired", result?.crew?.itemRequired)), input("Pickup crew", n(result?.crew?.pickup), "people", order("access.pickup.crew", quote?.access?.pickup?.crew || 0)), input("Delivery crew", n(result?.crew?.delivery), "people", order("access.delivery.crew", quote?.access?.delivery?.crew || 0)),
    ], n(result?.requiredCrew), n(result?.requiredCrew), "people"));

    ["pickup", "interstate", "delivery"].forEach((key) => {
      const stage = stages?.[key]; if (!stage) return;
      const components = stage.components || {};
      steps.push(step(`stage-${key}`, `${key[0].toUpperCase()}${key.slice(1)} Cost`, "Build the selected production operational stage cost.", "SUM(stage components)", Object.entries(components).map(([name, value]) => input(name, n(value), "USD", calculated(`stageBreakdown.${key}.components.${name}`, value))), n(stage.total), n(stage.total), "USD", { substitution: Object.values(components).map((value) => `$${money(value)}`).join(" + ") }));
    });

    const accessInputs = ["pickup", "delivery"].flatMap((side) => {
      const value = quote?.access?.[side] || {};
      return [input(`${side} COI`, Boolean(value.coi), null, order(`access.${side}.coi`, Boolean(value.coi))), input(`${side} stairs`, Boolean(value.stairs), null, order(`access.${side}.stairs`, Boolean(value.stairs))), input(`${side} floor`, n(value.floor || 1), "floor", order(`access.${side}.floor`, value.floor || 1)), input(`${side} long carry`, n(value.longCarryFt), "ft", order(`access.${side}.longCarryFt`, value.longCarryFt || 0))];
    });
    steps.push(step("access-fees", "Access Fees", "Apply only access conditions present on pickup or delivery.", "Σ(COI + stairs × floors + narrow access + CEILING(long carry ÷ 50) × rate)", accessInputs.concat([
      input("COI fee", n(settings.coiFee), "USD", variable("settings.coiFee", settings.coiFee)), input("Stairs per floor", n(settings.stairsFeePerFloor), "USD", variable("settings.stairsFeePerFloor", settings.stairsFeePerFloor)), input("Long carry per 50 ft", n(settings.longCarryFeePer50Ft), "USD", variable("settings.longCarryFeePer50Ft", settings.longCarryFeePer50Ft)),
    ]), n(totals.accessFees), n(totals.accessFees), "USD", { rules: [rule("access-fees-present", "Access fee conditions", "At least one priced access condition is present", `$${money(totals.accessFees)} > $0 → ${n(totals.accessFees) > 0}`, n(totals.accessFees) > 0, "Add access fees")]}));

    steps.push(step("additional-charges", "Additional Charges and Adjustments", "Combine storage, access, priority-date, and manual labor adjustments outside the broker fee base.", "Storage + Access Fees + Option Fees + Extra Labor + Manual Adjustment", [
      input("Storage", n(totals.storage), "USD", calculated("totals.storage", totals.storage)), input("Access fees", n(totals.accessFees), "USD", calculated("totals.accessFees", totals.accessFees)), input("Option fees", n(totals.optionFees), "USD", calculated("totals.optionFees", totals.optionFees)), input("Extra labor", n(totals.extraLaborCost), "USD", order("options.extraLabor*", totals.extraLaborCost)), input("Manual adjustment", n(totals.manualAdjustment), "USD", source("manual adjustment", "options.manualAdjustment", quote?.localId || "unsaved", totals.manualAdjustment)),
    ], n(totals.additionalCharges) + n(totals.extraLaborCost) + n(totals.manualAdjustment), n(totals.additionalCharges) + n(totals.extraLaborCost) + n(totals.manualAdjustment), "USD", { rules: [rule("priority-date-fee", "Priority date fee", "Priority date requested", `${Boolean(quote?.options?.priorityDate)} → ${Boolean(quote?.options?.priorityDate)}`, Boolean(quote?.options?.priorityDate), `Add $${money(totals.optionFees)}`), rule("manual-adjustment", "Manual adjustment", "Manual adjustment > 0", `$${money(totals.manualAdjustment)} > $0 → ${n(totals.manualAdjustment) > 0}`, n(totals.manualAdjustment) > 0, `Add $${money(totals.manualAdjustment)}`)] }));

    const serviceCost = n(stages?.pickup?.total) + n(stages?.interstate?.total) + n(stages?.delivery?.total) + n(totals.damageReserve) + n(totals.insurance);
    steps.push(step("price-before-rounding", "Price Before Rounding", "Apply production service margin and broker gross-up, then add charges and adjustments.", "Broker-grossed service price + Additional Charges + Quote Adjustments", [
      input("Service cost", money(serviceCost), "USD", calculated("selectedCosts.serviceCost", serviceCost)), input("Broker fee rate", n(settings.brokerFeeRate), "ratio", variable("settings.brokerFeeRate", settings.brokerFeeRate)), input("Additional charges", n(totals.additionalCharges), "USD", calculated("totals.additionalCharges", totals.additionalCharges)), input("Extra labor", n(totals.extraLaborCost), "USD", calculated("totals.extraLaborCost", totals.extraLaborCost)), input("Manual adjustment", n(totals.manualAdjustment), "USD", calculated("totals.manualAdjustment", totals.manualAdjustment)),
    ], n(totals.rawPrice), n(totals.rawPrice), "USD", { substitution: `$${money(n(totals.rawPrice) - n(totals.additionalCharges) - n(totals.extraLaborCost) - n(totals.manualAdjustment))} + $${money(totals.additionalCharges)} + $${money(totals.extraLaborCost)} + $${money(totals.manualAdjustment)}` }));

    steps.push(step("final-price", "Final Quoted Price", "Apply the production rounding rule without changing the underlying raw price.", "CEILING(Raw Price ÷ Rounding Increment) × Rounding Increment", [input("Raw price", n(totals.rawPrice), "USD", calculated("totals.rawPrice", totals.rawPrice)), input("Rounding increment", n(settings.rounding), "USD", variable("settings.rounding", settings.rounding))], n(totals.rawPrice), n(totals.finalPrice), "USD", { substitution: `CEILING($${money(totals.rawPrice)} ÷ $${n(settings.rounding)}) × $${n(settings.rounding)}`, rounding: { mode: "ROUND_UP_TO_INCREMENT", increment: n(settings.rounding), from: n(totals.rawPrice), to: n(totals.finalPrice), delta: money(totals.roundingDelta) } }));

    const quoted = n(totals.finalPrice); const calculatedTotal = n(steps[steps.length - 1].final_result); const delta = money(calculatedTotal - quoted);
    return { trace_version: TRACE_VERSION, calculation_version: formulaVersion || "unknown", generated_at: calculatedAt || null, source_mode: "FROZEN_CALCULATION_CONTRACT", steps, reconciliation: { calculated_total: calculatedTotal, quoted_total: quoted, delta, status: delta === 0 ? "MATCH" : Math.abs(delta) <= n(settings.rounding) ? "ROUNDING DIFFERENCE" : "MISMATCH" } };
  }

  window.FormulaTrace = { TRACE_VERSION, build };
})();

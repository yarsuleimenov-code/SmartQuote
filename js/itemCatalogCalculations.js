(function () {
  const DEFAULTS = Object.freeze({
    packagingFactor: 1.15,
    stowabilityFactor: 1,
    oversize: Object.freeze({ maxDimensionIn: 96, maxPackedWeightLb: 300, maxPhysicalVolumeFt3: 150 }),
  });

  function finite(value, fallback = 0) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }

  function resolvePackagingFactor(input) {
    const profileName = String(input.packagingProfileName || "").trim().toLowerCase();
    const minimum = profileName === "no packaging" ? 1 : Math.max(1.15, finite(input.minimumPackagingFactor, 1.15));
    const candidate = input.packagingFactorOverride === "" || input.packagingFactorOverride == null
      ? finite(input.defaultPackagingFactor, DEFAULTS.packagingFactor)
      : finite(input.packagingFactorOverride, DEFAULTS.packagingFactor);
    return { value: candidate, minimum };
  }

  function calculate(input = {}) {
    const lengthIn = finite(input.unpackedLengthIn ?? input.unpacked_length_in);
    const widthIn = finite(input.unpackedWidthIn ?? input.unpacked_width_in);
    const heightIn = finite(input.unpackedHeightIn ?? input.unpacked_height_in);
    const unpackedWeightLb = finite(input.unpackedWeightLb ?? input.unpacked_weight_lb);
    const packagingWeightLb = input.packagingWeightLbOverride === "" || input.packagingWeightLbOverride == null
      ? finite(input.defaultPackagingWeightLb ?? input.default_packaging_weight_lb)
      : finite(input.packagingWeightLbOverride);
    const packaging = resolvePackagingFactor(input);
    const stowabilityFactor = input.stowabilityFactorOverride === "" || input.stowabilityFactorOverride == null
      ? finite(input.defaultStowabilityFactor, DEFAULTS.stowabilityFactor)
      : finite(input.stowabilityFactorOverride, DEFAULTS.stowabilityFactor);
    const physicalVolumeFt3 = lengthIn * widthIn * heightIn / 1728;
    const estimatedPackedWeightLb = unpackedWeightLb + packagingWeightLb;
    const estimatedOperationalVolumeFt3 = physicalVolumeFt3 * packaging.value * stowabilityFactor;
    const thresholds = { ...DEFAULTS.oversize, ...(input.oversizeThresholds || {}) };
    const oversize = Math.max(lengthIn, widthIn, heightIn) > thresholds.maxDimensionIn
      || estimatedPackedWeightLb > thresholds.maxPackedWeightLb
      || physicalVolumeFt3 > thresholds.maxPhysicalVolumeFt3;

    return {
      physicalVolumeFt3,
      estimatedPackedWeightLb,
      estimatedOperationalVolumeFt3,
      packagingFactor: packaging.value,
      minimumPackagingFactor: packaging.minimum,
      packagingWeightLb,
      stowabilityFactor,
      oversize,
    };
  }

  function validate(input = {}) {
    const metrics = calculate(input);
    const errors = {};
    const positive = [
      ["unpacked_length_in", input.unpackedLengthIn ?? input.unpacked_length_in],
      ["unpacked_width_in", input.unpackedWidthIn ?? input.unpacked_width_in],
      ["unpacked_height_in", input.unpackedHeightIn ?? input.unpacked_height_in],
      ["unpacked_weight_lb", input.unpackedWeightLb ?? input.unpacked_weight_lb],
    ];
    positive.forEach(([field, value]) => { if (!(finite(value) > 0)) errors[field] = "Must be greater than zero."; });
    if (metrics.packagingFactor < metrics.minimumPackagingFactor) errors.packaging_factor_override = `Must be at least ${metrics.minimumPackagingFactor.toFixed(2)}.`;
    if (metrics.stowabilityFactor < 1) errors.stowability_factor_override = "Must be at least 1.00.";
    if (metrics.packagingWeightLb < 0) errors.packaging_weight_lb_override = "Cannot be negative.";
    const sampleSize = finite(input.sampleSize ?? input.sample_size);
    if (sampleSize < 0) errors.sample_size = "Cannot be negative.";
    const team = finite(input.suggestedTeamSize ?? input.suggested_team_size);
    if (!(team > 0 && Number.isInteger(team))) errors.suggested_team_size = "Must be a positive integer.";
    return { valid: Object.keys(errors).length === 0, errors, metrics };
  }

  window.ItemCatalogCalculations = { DEFAULTS, calculate, validate };
})();

import { measurementConfig, toleranceConfig } from '../config/appConfig.js';

// ============================================================
// JEWELCAD STUDIO
// Phase 1 - Step 1.3.3
// Measurement Units and Conversion Utilities
// ============================================================

// ============================================================
// 01. IMMUTABILITY UTILITY
// ============================================================

function deepFreeze(value) {
  if (value === null || typeof value !== 'object' || Object.isFrozen(value)) {
    return value;
  }

  for (const nestedValue of Object.values(value)) {
    deepFreeze(nestedValue);
  }

  return Object.freeze(value);
}

// ============================================================
// 02. MEASUREMENT TYPES
// ============================================================

export const MEASUREMENT_TYPES = Object.freeze({
  LENGTH: 'length',
  ANGLE: 'angle',
  AREA: 'area',
  VOLUME: 'volume',
  MASS: 'mass',
  DENSITY: 'density',
  GEMSTONE_WEIGHT: 'gemstoneWeight',
});

// ============================================================
// 03. LENGTH UNITS
// ============================================================

export const LENGTH_UNITS = Object.freeze({
  MICROMETER: 'um',
  MILLIMETER: 'mm',
  CENTIMETER: 'cm',
  METER: 'm',
  INCH: 'in',
  FOOT: 'ft',
});

// ============================================================
// 04. ANGLE UNITS
// ============================================================

export const ANGLE_UNITS = Object.freeze({
  RADIAN: 'rad',
  DEGREE: 'deg',
  GRADIAN: 'grad',
  TURN: 'turn',
});

// ============================================================
// 05. AREA UNITS
// ============================================================

export const AREA_UNITS = Object.freeze({
  SQUARE_MICROMETER: 'um2',
  SQUARE_MILLIMETER: 'mm2',
  SQUARE_CENTIMETER: 'cm2',
  SQUARE_METER: 'm2',
  SQUARE_INCH: 'in2',
  SQUARE_FOOT: 'ft2',
});

// ============================================================
// 06. VOLUME UNITS
// ============================================================

export const VOLUME_UNITS = Object.freeze({
  CUBIC_MICROMETER: 'um3',
  CUBIC_MILLIMETER: 'mm3',
  CUBIC_CENTIMETER: 'cm3',
  CUBIC_METER: 'm3',
  CUBIC_INCH: 'in3',
  CUBIC_FOOT: 'ft3',
  MILLILITER: 'ml',
  LITER: 'l',
});

// ============================================================
// 07. MASS UNITS
// ============================================================

export const MASS_UNITS = Object.freeze({
  MICROGRAM: 'ug',
  MILLIGRAM: 'mg',
  GRAM: 'g',
  KILOGRAM: 'kg',
  OUNCE: 'oz',
  TROY_OUNCE: 'ozt',
  PENNYWEIGHT: 'dwt',
  CARAT: 'ct',
});

// ============================================================
// 08. DENSITY UNITS
// ============================================================

export const DENSITY_UNITS = Object.freeze({
  GRAM_PER_CUBIC_CENTIMETER: 'g/cm3',
  GRAM_PER_CUBIC_MILLIMETER: 'g/mm3',
  GRAM_PER_CUBIC_METER: 'g/m3',
  KILOGRAM_PER_CUBIC_METER: 'kg/m3',
  KILOGRAM_PER_CUBIC_CENTIMETER: 'kg/cm3',
  MILLIGRAM_PER_CUBIC_MILLIMETER: 'mg/mm3',
  GRAM_PER_MILLILITER: 'g/ml',
});

// ============================================================
// 09. GEMSTONE WEIGHT UNITS
// ============================================================

export const GEMSTONE_WEIGHT_UNITS = Object.freeze({
  CARAT: 'ct',
  POINT: 'pt',
  GRAM: 'g',
  MILLIGRAM: 'mg',
});

// ============================================================
// 10. CANONICAL CAD UNITS
// ============================================================

export const CANONICAL_UNITS = Object.freeze({
  LENGTH: LENGTH_UNITS.MILLIMETER,
  ANGLE: ANGLE_UNITS.RADIAN,
  AREA: AREA_UNITS.SQUARE_MILLIMETER,
  VOLUME: VOLUME_UNITS.CUBIC_MILLIMETER,
  MASS: MASS_UNITS.GRAM,
  DENSITY: DENSITY_UNITS.GRAM_PER_CUBIC_CENTIMETER,
  GEMSTONE_WEIGHT: GEMSTONE_WEIGHT_UNITS.CARAT,
});

// ============================================================
// 11. CENTRALIZED CONFIGURATION INTEGRATION
// ============================================================

// Canonical units remain fixed regardless of display preferences.
// Configuration access supports grouped and flat property names.

function getConfiguredValue(source, paths, fallback) {
  for (const path of paths) {
    let value = source;

    for (const key of path.split('.')) {
      if (value === null || typeof value !== 'object' || !Object.hasOwn(value, key)) {
        value = undefined;
        break;
      }

      value = value[key];
    }

    if (value !== undefined && value !== null) {
      return value;
    }
  }

  return fallback;
}

function getConfiguredNumber(source, paths, fallback) {
  const value = getConfiguredValue(source, paths, fallback);

  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new TypeError(`Invalid measurement configuration: ${paths[0]}`);
  }

  return value;
}

function getConfiguredPrecision(paths, fallback) {
  const value = getConfiguredNumber(measurementConfig, paths, fallback);

  if (!Number.isInteger(value) || value < 0 || value > 12) {
    throw new RangeError(`Invalid measurement precision: ${paths[0]}`);
  }

  return value;
}

function getConfiguredTolerance(paths, fallback) {
  const value = getConfiguredNumber(toleranceConfig, paths, fallback);

  if (value <= 0) {
    throw new RangeError(`Invalid geometry tolerance: ${paths[0]}`);
  }

  return value;
}

// ============================================================
// 12. CANONICAL CONFIGURATION VALIDATION
// ============================================================

const canonicalConfigurationPaths = {
  LENGTH: ['canonical.length', 'canonicalUnits.length', 'units.length', 'lengthUnit'],

  ANGLE: ['canonical.angle', 'canonicalUnits.angle', 'units.angle', 'angleUnit'],

  AREA: ['canonical.area', 'canonicalUnits.area', 'units.area', 'areaUnit'],

  VOLUME: ['canonical.volume', 'canonicalUnits.volume', 'units.volume', 'volumeUnit'],

  MASS: ['canonical.mass', 'canonicalUnits.mass', 'units.mass', 'massUnit'],

  DENSITY: ['canonical.density', 'canonicalUnits.density', 'units.density', 'densityUnit'],

  GEMSTONE_WEIGHT: [
    'canonical.gemstoneWeight',
    'canonicalUnits.gemstoneWeight',
    'units.gemstoneWeight',
    'gemstoneWeightUnit',
  ],
};

export function validateCanonicalUnits() {
  for (const [key, paths] of Object.entries(canonicalConfigurationPaths)) {
    const configuredUnit = getConfiguredValue(measurementConfig, paths, CANONICAL_UNITS[key]);

    if (configuredUnit !== CANONICAL_UNITS[key]) {
      throw new Error(`Canonical ${key} unit must be ${CANONICAL_UNITS[key]}.`);
    }
  }

  return true;
}

validateCanonicalUnits();

// ============================================================
// 13. DEFAULT DISPLAY UNITS
// ============================================================

export const DISPLAY_UNITS = Object.freeze({
  LENGTH: getConfiguredValue(
    measurementConfig,
    ['display.length', 'displayUnits.length', 'displayLengthUnit'],
    LENGTH_UNITS.MILLIMETER,
  ),

  ANGLE: getConfiguredValue(
    measurementConfig,
    ['display.angle', 'displayUnits.angle', 'displayAngleUnit'],
    ANGLE_UNITS.DEGREE,
  ),

  AREA: AREA_UNITS.SQUARE_MILLIMETER,

  VOLUME: VOLUME_UNITS.CUBIC_MILLIMETER,

  MASS: MASS_UNITS.GRAM,

  DENSITY: DENSITY_UNITS.GRAM_PER_CUBIC_CENTIMETER,

  GEMSTONE_WEIGHT: GEMSTONE_WEIGHT_UNITS.CARAT,
});

// ============================================================
// 14. MEASUREMENT PRECISION
// ============================================================

export const MEASUREMENT_PRECISION = Object.freeze({
  LENGTH: getConfiguredPrecision(
    ['precision.length', 'precision.lengthDecimalPlaces', 'lengthDecimalPlaces'],
    3,
  ),

  ANGLE: getConfiguredPrecision(
    ['precision.angle', 'precision.angleDecimalPlaces', 'angleDecimalPlaces'],
    2,
  ),

  AREA: getConfiguredPrecision(
    ['precision.area', 'precision.areaDecimalPlaces', 'areaDecimalPlaces'],
    3,
  ),

  VOLUME: getConfiguredPrecision(
    ['precision.volume', 'precision.volumeDecimalPlaces', 'volumeDecimalPlaces'],
    3,
  ),

  MASS: getConfiguredPrecision(
    ['precision.weight', 'precision.mass', 'precision.weightDecimalPlaces', 'weightDecimalPlaces'],
    3,
  ),

  DENSITY: 4,

  GEMSTONE_WEIGHT: getConfiguredPrecision(
    ['precision.weight', 'precision.gemstoneWeight', 'weightDecimalPlaces'],
    3,
  ),

  CURRENCY: getConfiguredPrecision(
    ['precision.currency', 'precision.currencyDecimalPlaces', 'currencyDecimalPlaces'],
    2,
  ),
});

// ============================================================
// 15. GEOMETRY TOLERANCES
// ============================================================

export const GEOMETRY_TOLERANCES = Object.freeze({
  GEOMETRY_MM: getConfiguredTolerance(['geometryToleranceMm', 'geometryMm', 'geometry'], 0.0001),

  LINEAR_MM: getConfiguredTolerance(['linearToleranceMm', 'linearMm', 'linear'], 0.001),

  ANGULAR_RAD: getConfiguredTolerance(['angularToleranceRad', 'angularRad', 'angular'], 0.0001),

  POINT_MERGE_MM: getConfiguredTolerance(
    ['pointMergeToleranceMm', 'pointMergeMm', 'pointMerge'],
    0.001,
  ),

  CURVE_JOIN_MM: getConfiguredTolerance(
    ['curveJoinToleranceMm', 'curveJoinMm', 'curveJoin'],
    0.001,
  ),

  REFERENCE_DIMENSION_MM: getConfiguredTolerance(
    ['referenceDimensionToleranceMm', 'referenceDimensionMm', 'referenceDimension'],
    0.01,
  ),

  REFERENCE_VOLUME_MM3: getConfiguredTolerance(
    ['referenceVolumeToleranceMm3', 'referenceVolumeMm3', 'referenceVolume'],
    0.01,
  ),

  MIN_FEATURE_SIZE_MM: getConfiguredTolerance(['minFeatureSizeMm', 'minimumFeatureSizeMm'], 0.01),

  MAX_MODEL_DIMENSION_MM: getConfiguredTolerance(
    ['maxModelDimensionMm', 'maximumModelDimensionMm'],
    1000,
  ),
});

if (GEOMETRY_TOLERANCES.MIN_FEATURE_SIZE_MM > GEOMETRY_TOLERANCES.MAX_MODEL_DIMENSION_MM) {
  throw new RangeError('Minimum feature size exceeds maximum model dimension.');
}

// ============================================================
// 16. PHYSICAL CONVERSION CONSTANTS
// ============================================================

export const CONVERSION_CONSTANTS = Object.freeze({
  MICROMETERS_PER_MILLIMETER: 1000,

  MILLIMETERS_PER_CENTIMETER: 10,

  MILLIMETERS_PER_METER: 1000,

  MILLIMETERS_PER_INCH: 25.4,

  MILLIMETERS_PER_FOOT: 304.8,

  CENTIMETERS_PER_INCH: 2.54,

  SQUARE_MILLIMETERS_PER_SQUARE_CENTIMETER: 100,

  SQUARE_MILLIMETERS_PER_SQUARE_METER: 1000000,

  CUBIC_MILLIMETERS_PER_CUBIC_CENTIMETER: 1000,

  CUBIC_MILLIMETERS_PER_CUBIC_METER: 1000000000,

  MILLIGRAMS_PER_GRAM: 1000,

  MICROGRAMS_PER_GRAM: 1000000,

  GRAMS_PER_KILOGRAM: 1000,

  GRAMS_PER_OUNCE: 28.349523125,

  GRAMS_PER_TROY_OUNCE: 31.1034768,

  GRAMS_PER_PENNYWEIGHT: 1.55517384,

  GRAMS_PER_CARAT: 0.2,

  MILLIGRAMS_PER_CARAT: 200,

  CARATS_PER_GRAM: 5,

  POINTS_PER_CARAT: 100,

  DEGREES_PER_REVOLUTION: 360,

  RADIANS_PER_REVOLUTION: 2 * Math.PI,

  RADIANS_PER_DEGREE: Math.PI / 180,

  DEGREES_PER_RADIAN: 180 / Math.PI,
});

// ============================================================
// 17. LENGTH CONVERSION FACTORS
// ============================================================

// All factors convert the source unit to millimetres.

export const LENGTH_CONVERSION_FACTORS = Object.freeze({
  [LENGTH_UNITS.MICROMETER]: 0.001,

  [LENGTH_UNITS.MILLIMETER]: 1,

  [LENGTH_UNITS.CENTIMETER]: 10,

  [LENGTH_UNITS.METER]: 1000,

  [LENGTH_UNITS.INCH]: 25.4,

  [LENGTH_UNITS.FOOT]: 304.8,
});

// ============================================================
// 18. ANGLE CONVERSION FACTORS
// ============================================================

// All factors convert the source unit to radians.

export const ANGLE_CONVERSION_FACTORS = Object.freeze({
  [ANGLE_UNITS.RADIAN]: 1,

  [ANGLE_UNITS.DEGREE]: Math.PI / 180,

  [ANGLE_UNITS.GRADIAN]: Math.PI / 200,

  [ANGLE_UNITS.TURN]: 2 * Math.PI,
});

// ============================================================
// 19. AREA CONVERSION FACTORS
// ============================================================

// All factors convert the source unit to square millimetres.

export const AREA_CONVERSION_FACTORS = Object.freeze({
  [AREA_UNITS.SQUARE_MICROMETER]: 0.001 ** 2,

  [AREA_UNITS.SQUARE_MILLIMETER]: 1,

  [AREA_UNITS.SQUARE_CENTIMETER]: 10 ** 2,

  [AREA_UNITS.SQUARE_METER]: 1000 ** 2,

  [AREA_UNITS.SQUARE_INCH]: 25.4 ** 2,

  [AREA_UNITS.SQUARE_FOOT]: 304.8 ** 2,
});

// ============================================================
// 20. VOLUME CONVERSION FACTORS
// ============================================================

// All factors convert the source unit to cubic millimetres.

export const VOLUME_CONVERSION_FACTORS = Object.freeze({
  [VOLUME_UNITS.CUBIC_MICROMETER]: 0.001 ** 3,

  [VOLUME_UNITS.CUBIC_MILLIMETER]: 1,

  [VOLUME_UNITS.CUBIC_CENTIMETER]: 10 ** 3,

  [VOLUME_UNITS.CUBIC_METER]: 1000 ** 3,

  [VOLUME_UNITS.CUBIC_INCH]: 25.4 ** 3,

  [VOLUME_UNITS.CUBIC_FOOT]: 304.8 ** 3,

  [VOLUME_UNITS.MILLILITER]: 1000,

  [VOLUME_UNITS.LITER]: 1000000,
});

// ============================================================
// 21. MASS CONVERSION FACTORS
// ============================================================

// All factors convert the source unit to grams.

export const MASS_CONVERSION_FACTORS = Object.freeze({
  [MASS_UNITS.MICROGRAM]: 0.000001,

  [MASS_UNITS.MILLIGRAM]: 0.001,

  [MASS_UNITS.GRAM]: 1,

  [MASS_UNITS.KILOGRAM]: 1000,

  [MASS_UNITS.OUNCE]: CONVERSION_CONSTANTS.GRAMS_PER_OUNCE,

  [MASS_UNITS.TROY_OUNCE]: CONVERSION_CONSTANTS.GRAMS_PER_TROY_OUNCE,

  [MASS_UNITS.PENNYWEIGHT]: CONVERSION_CONSTANTS.GRAMS_PER_PENNYWEIGHT,

  [MASS_UNITS.CARAT]: CONVERSION_CONSTANTS.GRAMS_PER_CARAT,
});

// ============================================================
// 22. DENSITY CONVERSION FACTORS
// ============================================================

// All factors convert density to grams per cubic centimetre.

export const DENSITY_CONVERSION_FACTORS = Object.freeze({
  [DENSITY_UNITS.GRAM_PER_CUBIC_CENTIMETER]: 1,

  [DENSITY_UNITS.GRAM_PER_CUBIC_MILLIMETER]: 1000,

  [DENSITY_UNITS.GRAM_PER_CUBIC_METER]: 0.000001,

  [DENSITY_UNITS.KILOGRAM_PER_CUBIC_METER]: 0.001,

  [DENSITY_UNITS.KILOGRAM_PER_CUBIC_CENTIMETER]: 1000,

  [DENSITY_UNITS.MILLIGRAM_PER_CUBIC_MILLIMETER]: 1,

  [DENSITY_UNITS.GRAM_PER_MILLILITER]: 1,
});

// ============================================================
// 23. GEMSTONE WEIGHT CONVERSION FACTORS
// ============================================================

// All factors convert the source unit to metric carats.

export const GEMSTONE_WEIGHT_CONVERSION_FACTORS = Object.freeze({
  [GEMSTONE_WEIGHT_UNITS.CARAT]: 1,

  [GEMSTONE_WEIGHT_UNITS.POINT]: 0.01,

  [GEMSTONE_WEIGHT_UNITS.GRAM]: 5,

  [GEMSTONE_WEIGHT_UNITS.MILLIGRAM]: 0.005,
});

// ============================================================
// 24. CENTRALIZED CONVERSION REGISTRY
// ============================================================

export const UNIT_CONVERSION_FACTORS = deepFreeze({
  [MEASUREMENT_TYPES.LENGTH]: LENGTH_CONVERSION_FACTORS,

  [MEASUREMENT_TYPES.ANGLE]: ANGLE_CONVERSION_FACTORS,

  [MEASUREMENT_TYPES.AREA]: AREA_CONVERSION_FACTORS,

  [MEASUREMENT_TYPES.VOLUME]: VOLUME_CONVERSION_FACTORS,

  [MEASUREMENT_TYPES.MASS]: MASS_CONVERSION_FACTORS,

  [MEASUREMENT_TYPES.DENSITY]: DENSITY_CONVERSION_FACTORS,

  [MEASUREMENT_TYPES.GEMSTONE_WEIGHT]: GEMSTONE_WEIGHT_CONVERSION_FACTORS,
});

// ============================================================
// 25. UNIT LABELS
// ============================================================

export const UNIT_LABELS = Object.freeze({
  um: 'Micrometre',
  mm: 'Millimetre',
  cm: 'Centimetre',
  m: 'Metre',
  in: 'Inch',
  ft: 'Foot',

  rad: 'Radian',
  deg: 'Degree',
  grad: 'Gradian',
  turn: 'Revolution',

  um2: 'Square micrometre',
  mm2: 'Square millimetre',
  cm2: 'Square centimetre',
  m2: 'Square metre',
  in2: 'Square inch',
  ft2: 'Square foot',

  um3: 'Cubic micrometre',
  mm3: 'Cubic millimetre',
  cm3: 'Cubic centimetre',
  m3: 'Cubic metre',
  in3: 'Cubic inch',
  ft3: 'Cubic foot',
  ml: 'Millilitre',
  l: 'Litre',

  ug: 'Microgram',
  mg: 'Milligram',
  g: 'Gram',
  kg: 'Kilogram',
  oz: 'Avoirdupois ounce',
  ozt: 'Troy ounce',
  dwt: 'Pennyweight',
  ct: 'Metric carat',
  pt: 'Gemstone point',

  'g/cm3': 'Gram per cubic centimetre',
  'g/mm3': 'Gram per cubic millimetre',
  'g/m3': 'Gram per cubic metre',
  'kg/m3': 'Kilogram per cubic metre',
  'kg/cm3': 'Kilogram per cubic centimetre',
  'mg/mm3': 'Milligram per cubic millimetre',
  'g/ml': 'Gram per millilitre',
});

// ============================================================
// 26. UNIT DISPLAY SYMBOLS
// ============================================================

export const UNIT_SYMBOLS = Object.freeze({
  um: 'µm',
  mm: 'mm',
  cm: 'cm',
  m: 'm',
  in: 'in',
  ft: 'ft',

  rad: 'rad',
  deg: '°',
  grad: 'gon',
  turn: 'rev',

  um2: 'µm²',
  mm2: 'mm²',
  cm2: 'cm²',
  m2: 'm²',
  in2: 'in²',
  ft2: 'ft²',

  um3: 'µm³',
  mm3: 'mm³',
  cm3: 'cm³',
  m3: 'm³',
  in3: 'in³',
  ft3: 'ft³',
  ml: 'mL',
  l: 'L',

  ug: 'µg',
  mg: 'mg',
  g: 'g',
  kg: 'kg',
  oz: 'oz',
  ozt: 'oz t',
  dwt: 'dwt',
  ct: 'ct',
  pt: 'pt',

  'g/cm3': 'g/cm³',
  'g/mm3': 'g/mm³',
  'g/m3': 'g/m³',
  'kg/m3': 'kg/m³',
  'kg/cm3': 'kg/cm³',
  'mg/mm3': 'mg/mm³',
  'g/ml': 'g/mL',
});

// ============================================================
// 27. UNIT ALIASES
// ============================================================

export const UNIT_ALIASES = Object.freeze({
  µm: 'um',
  μm: 'um',
  micron: 'um',
  microns: 'um',

  millimeter: 'mm',
  millimeters: 'mm',
  millimetre: 'mm',
  millimetres: 'mm',

  centimeter: 'cm',
  centimeters: 'cm',
  centimetre: 'cm',
  centimetres: 'cm',

  meter: 'm',
  meters: 'm',
  metre: 'm',
  metres: 'm',

  inch: 'in',
  inches: 'in',

  foot: 'ft',
  feet: 'ft',

  radian: 'rad',
  radians: 'rad',

  degree: 'deg',
  degrees: 'deg',
  '°': 'deg',

  gon: 'grad',
  rev: 'turn',

  gram: 'g',
  grams: 'g',

  kilogram: 'kg',
  kilograms: 'kg',

  µg: 'ug',
  μg: 'ug',

  'oz t': 'ozt',
  'troy ounce': 'ozt',

  carat: 'ct',
  carats: 'ct',

  point: 'pt',
  points: 'pt',

  cc: 'cm3',
});

// ============================================================
// 28. MEASUREMENT TYPE VALIDATION
// ============================================================

export function isValidMeasurementType(type) {
  return typeof type === 'string' && Object.hasOwn(UNIT_CONVERSION_FACTORS, type);
}

// ============================================================
// 29. UNIT NORMALIZATION
// ============================================================

export function normalizeUnit(unit) {
  if (typeof unit !== 'string') {
    return null;
  }

  const normalized = unit
    .trim()
    .toLowerCase()
    .replace(/²/g, '2')
    .replace(/³/g, '3')
    .replace(/\^([23])/g, '$1')
    .replace(/[µμ]/g, 'u')
    .replace(/\s*\/\s*/g, '/');

  if (normalized === '') {
    return null;
  }

  return Object.hasOwn(UNIT_ALIASES, normalized) ? UNIT_ALIASES[normalized] : normalized;
}

// ============================================================
// 30. UNIT VALIDATION
// ============================================================

export function isValidUnit(type, unit) {
  if (!isValidMeasurementType(type)) {
    return false;
  }

  const normalizedUnit = normalizeUnit(unit);

  return normalizedUnit !== null && Object.hasOwn(UNIT_CONVERSION_FACTORS[type], normalizedUnit);
}

export function assertValidUnit(type, unit) {
  if (!isValidMeasurementType(type)) {
    throw new TypeError(`Unsupported measurement type: ${String(type)}`);
  }

  if (!isValidUnit(type, unit)) {
    throw new TypeError(`Unsupported ${type} unit: ${String(unit)}`);
  }

  return normalizeUnit(unit);
}

// ============================================================
// 31. GEOMETRY-SAFE NUMERIC VALIDATION
// ============================================================

export function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

export function isPositiveNumber(value) {
  return isFiniteNumber(value) && value > 0;
}

export function isNonNegativeNumber(value) {
  return isFiniteNumber(value) && value >= 0;
}

export function isValidInteger(value) {
  return Number.isSafeInteger(value);
}

export function assertFiniteNumber(value, name = 'Value') {
  if (!isFiniteNumber(value)) {
    throw new TypeError(`${name} must be a finite number.`);
  }

  return value;
}

export function assertPositiveNumber(value, name = 'Value') {
  assertFiniteNumber(value, name);

  if (value <= 0) {
    throw new RangeError(`${name} must be greater than zero.`);
  }

  return value;
}

export function assertNonNegativeNumber(value, name = 'Value') {
  assertFiniteNumber(value, name);

  if (value < 0) {
    throw new RangeError(`${name} cannot be negative.`);
  }

  return value;
}

export function assertValidQuantity(quantity, name = 'Quantity') {
  if (!Number.isSafeInteger(quantity) || quantity < 1) {
    throw new RangeError(`${name} must be a positive safe integer.`);
  }

  return quantity;
}

// ============================================================
// 32. SAFE NUMERIC PARSING
// ============================================================

export function parseNumericValue(value) {
  if (isFiniteNumber(value)) {
    return value;
  }

  if (typeof value !== 'string') {
    return null;
  }

  const normalized = value.trim();

  if (normalized === '' || !/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(normalized)) {
    return null;
  }

  const parsed = Number(normalized);

  if (!Number.isFinite(parsed) || (parsed === 0 && /[1-9]/.test(normalized.split(/e/i)[0]))) {
    return null;
  }

  return Object.is(parsed, -0) ? 0 : parsed;
}

export function parseRequiredNumber(value, name = 'Value') {
  const parsed = parseNumericValue(value);

  if (parsed === null) {
    throw new TypeError(`${name} must contain a valid number.`);
  }

  return parsed;
}

// ============================================================
// 33. SAFE CALCULATION RESULT
// ============================================================

function assertCalculationResult(value, name = 'Calculation result', expectNonZero = false) {
  if (!Number.isFinite(value)) {
    throw new RangeError(`${name} exceeds the supported numeric range.`);
  }

  if (expectNonZero && value === 0) {
    throw new RangeError(`${name} underflowed to zero.`);
  }

  return Object.is(value, -0) ? 0 : value;
}

// ============================================================
// 34. GENERIC UNIT CONVERSION
// ============================================================

export function convertUnit(value, type, fromUnit, toUnit) {
  assertFiniteNumber(value);

  const sourceUnit = assertValidUnit(type, fromUnit);

  const targetUnit = assertValidUnit(type, toUnit);

  if (type !== MEASUREMENT_TYPES.LENGTH && type !== MEASUREMENT_TYPES.ANGLE) {
    assertNonNegativeNumber(value);
  }

  if (sourceUnit === targetUnit || value === 0) {
    return Object.is(value, -0) ? 0 : value;
  }

  const factors = UNIT_CONVERSION_FACTORS[type];

  const ratio = factors[sourceUnit] / factors[targetUnit];

  return assertCalculationResult(value * ratio, 'Unit conversion result', true);
}

// ============================================================
// 35. LENGTH CONVERSION
// ============================================================

export function convertLength(
  value,
  fromUnit = LENGTH_UNITS.MILLIMETER,
  toUnit = LENGTH_UNITS.MILLIMETER,
) {
  return convertUnit(value, MEASUREMENT_TYPES.LENGTH, fromUnit, toUnit);
}

// ============================================================
// 36. ANGLE CONVERSION
// ============================================================

export function convertAngle(value, fromUnit = ANGLE_UNITS.RADIAN, toUnit = ANGLE_UNITS.DEGREE) {
  return convertUnit(value, MEASUREMENT_TYPES.ANGLE, fromUnit, toUnit);
}

// ============================================================
// 37. AREA CONVERSION
// ============================================================

export function convertArea(
  value,
  fromUnit = AREA_UNITS.SQUARE_MILLIMETER,
  toUnit = AREA_UNITS.SQUARE_MILLIMETER,
) {
  return convertUnit(value, MEASUREMENT_TYPES.AREA, fromUnit, toUnit);
}

// ============================================================
// 38. VOLUME CONVERSION
// ============================================================

export function convertVolume(
  value,
  fromUnit = VOLUME_UNITS.CUBIC_MILLIMETER,
  toUnit = VOLUME_UNITS.CUBIC_MILLIMETER,
) {
  return convertUnit(value, MEASUREMENT_TYPES.VOLUME, fromUnit, toUnit);
}

// ============================================================
// 39. MASS CONVERSION
// ============================================================

export function convertMass(value, fromUnit = MASS_UNITS.GRAM, toUnit = MASS_UNITS.GRAM) {
  return convertUnit(value, MEASUREMENT_TYPES.MASS, fromUnit, toUnit);
}

export const convertWeight = convertMass;

// ============================================================
// 40. DENSITY CONVERSION
// ============================================================

export function convertDensity(
  value,
  fromUnit = DENSITY_UNITS.GRAM_PER_CUBIC_CENTIMETER,
  toUnit = DENSITY_UNITS.GRAM_PER_CUBIC_CENTIMETER,
) {
  return convertUnit(value, MEASUREMENT_TYPES.DENSITY, fromUnit, toUnit);
}

// ============================================================
// 41. GEMSTONE WEIGHT CONVERSION
// ============================================================

export function convertGemstoneWeight(
  value,
  fromUnit = GEMSTONE_WEIGHT_UNITS.CARAT,
  toUnit = GEMSTONE_WEIGHT_UNITS.CARAT,
) {
  return convertUnit(value, MEASUREMENT_TYPES.GEMSTONE_WEIGHT, fromUnit, toUnit);
}

// ============================================================
// 42. LENGTH CONVERSION SHORTCUTS
// ============================================================

export function millimetersToCentimeters(value) {
  return convertLength(value, 'mm', 'cm');
}

export function centimetersToMillimeters(value) {
  return convertLength(value, 'cm', 'mm');
}

export function millimetersToMeters(value) {
  return convertLength(value, 'mm', 'm');
}

export function metersToMillimeters(value) {
  return convertLength(value, 'm', 'mm');
}

export function millimetersToInches(value) {
  return convertLength(value, 'mm', 'in');
}

export function inchesToMillimeters(value) {
  return convertLength(value, 'in', 'mm');
}

export function millimetersToMicrometers(value) {
  return convertLength(value, 'mm', 'um');
}

export function micrometersToMillimeters(value) {
  return convertLength(value, 'um', 'mm');
}

// ============================================================
// 43. ANGLE CONVERSION SHORTCUTS
// ============================================================

export function degreesToRadians(value) {
  return convertAngle(value, 'deg', 'rad');
}

export function radiansToDegrees(value) {
  return convertAngle(value, 'rad', 'deg');
}

export function degreesToTurns(value) {
  return convertAngle(value, 'deg', 'turn');
}

export function turnsToDegrees(value) {
  return convertAngle(value, 'turn', 'deg');
}

// ============================================================
// 44. AREA CONVERSION SHORTCUTS
// ============================================================

export function squareMillimetersToSquareCentimeters(value) {
  return convertArea(value, 'mm2', 'cm2');
}

export function squareCentimetersToSquareMillimeters(value) {
  return convertArea(value, 'cm2', 'mm2');
}

// ============================================================
// 45. VOLUME CONVERSION SHORTCUTS
// ============================================================

export function cubicMillimetersToCubicCentimeters(value) {
  return convertVolume(value, 'mm3', 'cm3');
}

export function cubicCentimetersToCubicMillimeters(value) {
  return convertVolume(value, 'cm3', 'mm3');
}

export function cubicMillimetersToMilliliters(value) {
  return convertVolume(value, 'mm3', 'ml');
}

export function millilitersToCubicMillimeters(value) {
  return convertVolume(value, 'ml', 'mm3');
}

// ============================================================
// 46. MASS CONVERSION SHORTCUTS
// ============================================================

export function gramsToMilligrams(value) {
  return convertMass(value, 'g', 'mg');
}

export function milligramsToGrams(value) {
  return convertMass(value, 'mg', 'g');
}

export function gramsToKilograms(value) {
  return convertMass(value, 'g', 'kg');
}

export function kilogramsToGrams(value) {
  return convertMass(value, 'kg', 'g');
}

export function gramsToTroyOunces(value) {
  return convertMass(value, 'g', 'ozt');
}

export function troyOuncesToGrams(value) {
  return convertMass(value, 'ozt', 'g');
}

export function gramsToPennyweight(value) {
  return convertMass(value, 'g', 'dwt');
}

export function pennyweightToGrams(value) {
  return convertMass(value, 'dwt', 'g');
}

// ============================================================
// 47. GEMSTONE CONVERSION SHORTCUTS
// ============================================================

export function caratsToGrams(value) {
  return convertGemstoneWeight(value, 'ct', 'g');
}

export function gramsToCarats(value) {
  return convertGemstoneWeight(value, 'g', 'ct');
}

export function caratsToMilligrams(value) {
  return convertGemstoneWeight(value, 'ct', 'mg');
}

export function milligramsToCarats(value) {
  return convertGemstoneWeight(value, 'mg', 'ct');
}

export function caratsToPoints(value) {
  return convertGemstoneWeight(value, 'ct', 'pt');
}

export function pointsToCarats(value) {
  return convertGemstoneWeight(value, 'pt', 'ct');
}

// ============================================================
// 48. DENSITY CONVERSION SHORTCUTS
// ============================================================

export function gramsPerCm3ToGramsPerMm3(value) {
  return convertDensity(value, 'g/cm3', 'g/mm3');
}

export function gramsPerMm3ToGramsPerCm3(value) {
  return convertDensity(value, 'g/mm3', 'g/cm3');
}

export function kilogramsPerM3ToGramsPerCm3(value) {
  return convertDensity(value, 'kg/m3', 'g/cm3');
}

export function gramsPerCm3ToKilogramsPerM3(value) {
  return convertDensity(value, 'g/cm3', 'kg/m3');
}

// ============================================================
// 49. MEASUREMENT TYPE CONFIGURATION
// ============================================================

export const MEASUREMENT_TYPE_CONFIG = deepFreeze({
  [MEASUREMENT_TYPES.LENGTH]: {
    canonicalUnit: CANONICAL_UNITS.LENGTH,
    displayUnit: DISPLAY_UNITS.LENGTH,
    precision: MEASUREMENT_PRECISION.LENGTH,
    allowNegative: true,
  },

  [MEASUREMENT_TYPES.ANGLE]: {
    canonicalUnit: CANONICAL_UNITS.ANGLE,
    displayUnit: DISPLAY_UNITS.ANGLE,
    precision: MEASUREMENT_PRECISION.ANGLE,
    allowNegative: true,
  },

  [MEASUREMENT_TYPES.AREA]: {
    canonicalUnit: CANONICAL_UNITS.AREA,
    displayUnit: DISPLAY_UNITS.AREA,
    precision: MEASUREMENT_PRECISION.AREA,
    allowNegative: false,
  },

  [MEASUREMENT_TYPES.VOLUME]: {
    canonicalUnit: CANONICAL_UNITS.VOLUME,
    displayUnit: DISPLAY_UNITS.VOLUME,
    precision: MEASUREMENT_PRECISION.VOLUME,
    allowNegative: false,
  },

  [MEASUREMENT_TYPES.MASS]: {
    canonicalUnit: CANONICAL_UNITS.MASS,
    displayUnit: DISPLAY_UNITS.MASS,
    precision: MEASUREMENT_PRECISION.MASS,
    allowNegative: false,
  },

  [MEASUREMENT_TYPES.DENSITY]: {
    canonicalUnit: CANONICAL_UNITS.DENSITY,
    displayUnit: DISPLAY_UNITS.DENSITY,
    precision: MEASUREMENT_PRECISION.DENSITY,
    allowNegative: false,
  },

  [MEASUREMENT_TYPES.GEMSTONE_WEIGHT]: {
    canonicalUnit: CANONICAL_UNITS.GEMSTONE_WEIGHT,
    displayUnit: DISPLAY_UNITS.GEMSTONE_WEIGHT,
    precision: MEASUREMENT_PRECISION.GEMSTONE_WEIGHT,
    allowNegative: false,
  },
});

for (const [type, config] of Object.entries(MEASUREMENT_TYPE_CONFIG)) {
  assertValidUnit(type, config.canonicalUnit);
  assertValidUnit(type, config.displayUnit);
}

// ============================================================
// 50. MEASUREMENT CONFIGURATION ACCESSORS
// ============================================================

export function getMeasurementConfig(type) {
  if (!isValidMeasurementType(type)) {
    throw new TypeError(`Invalid measurement type: ${String(type)}`);
  }

  return MEASUREMENT_TYPE_CONFIG[type];
}

export function getCanonicalUnit(type) {
  return getMeasurementConfig(type).canonicalUnit;
}

export function getDefaultDisplayUnit(type) {
  return getMeasurementConfig(type).displayUnit;
}

export function getMeasurementPrecision(type) {
  return getMeasurementConfig(type).precision;
}

// ============================================================
// 51. CANONICAL UNIT CONVERSION
// ============================================================

export function toCanonicalUnit(value, type, sourceUnit) {
  return convertUnit(value, type, sourceUnit, getCanonicalUnit(type));
}

export function fromCanonicalUnit(value, type, targetUnit = getDefaultDisplayUnit(type)) {
  return convertUnit(value, type, getCanonicalUnit(type), targetUnit);
}

// ============================================================
// 52. PRECISION VALIDATION
// ============================================================

export function isValidPrecision(precision) {
  return Number.isInteger(precision) && precision >= 0 && precision <= 12;
}

export function assertValidPrecision(precision) {
  if (!isValidPrecision(precision)) {
    throw new RangeError('Precision must be an integer between 0 and 12.');
  }

  return precision;
}

// ============================================================
// 53. NUMERIC ROUNDING
// ============================================================

// Use only for display or explicit quantization.
// Never round intermediate CAD kernel geometry.

export function roundToPrecision(value, precision = MEASUREMENT_PRECISION.LENGTH) {
  assertFiniteNumber(value);

  assertValidPrecision(precision);

  const rounded = Number(value.toFixed(precision));

  return assertCalculationResult(rounded);
}

// ============================================================
// 54. NUMERIC FORMATTING
// ============================================================

export function formatNumber(
  value,
  {
    precision = MEASUREMENT_PRECISION.LENGTH,
    locale = 'en-IN',
    useGrouping = false,
    trimTrailingZeros = false,
  } = {},
) {
  assertFiniteNumber(value);

  assertValidPrecision(precision);

  const rounded = roundToPrecision(value, precision);

  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: trimTrailingZeros ? 0 : precision,

    maximumFractionDigits: precision,

    useGrouping,
  }).format(rounded);
}

// ============================================================
// 55. UNIT LABEL ACCESSORS
// ============================================================

export function getUnitLabel(unit) {
  const normalized = normalizeUnit(unit);

  if (normalized === null || !Object.hasOwn(UNIT_LABELS, normalized)) {
    return null;
  }

  return UNIT_LABELS[normalized];
}

export function getUnitSymbol(unit) {
  const normalized = normalizeUnit(unit);

  if (normalized === null || !Object.hasOwn(UNIT_SYMBOLS, normalized)) {
    return null;
  }

  return UNIT_SYMBOLS[normalized];
}

// ============================================================
// 56. GENERIC MEASUREMENT FORMATTING
// ============================================================

export function formatMeasurement(
  value,
  type,
  {
    fromUnit = getCanonicalUnit(type),
    toUnit = getDefaultDisplayUnit(type),
    precision = getMeasurementPrecision(type),
    locale = 'en-IN',
    showUnit = true,
    useGrouping = false,
    trimTrailingZeros = false,
  } = {},
) {
  const normalizedUnit = assertValidUnit(type, toUnit);

  const converted = convertUnit(value, type, fromUnit, normalizedUnit);

  const formatted = formatNumber(converted, {
    precision,
    locale,
    useGrouping,
    trimTrailingZeros,
  });

  if (!showUnit) {
    return formatted;
  }

  const symbol = getUnitSymbol(normalizedUnit);

  return normalizedUnit === ANGLE_UNITS.DEGREE ? `${formatted}${symbol}` : `${formatted} ${symbol}`;
}

// ============================================================
// 57. MEASUREMENT FORMATTING SHORTCUTS
// ============================================================

export function formatLength(value, options = {}) {
  return formatMeasurement(value, MEASUREMENT_TYPES.LENGTH, options);
}

export function formatAngle(value, options = {}) {
  return formatMeasurement(value, MEASUREMENT_TYPES.ANGLE, options);
}

export function formatArea(value, options = {}) {
  return formatMeasurement(value, MEASUREMENT_TYPES.AREA, options);
}

export function formatVolume(value, options = {}) {
  return formatMeasurement(value, MEASUREMENT_TYPES.VOLUME, options);
}

export function formatMass(value, options = {}) {
  return formatMeasurement(value, MEASUREMENT_TYPES.MASS, options);
}

export const formatWeight = formatMass;

export function formatDensity(value, options = {}) {
  return formatMeasurement(value, MEASUREMENT_TYPES.DENSITY, options);
}

export function formatGemstoneWeight(value, options = {}) {
  return formatMeasurement(value, MEASUREMENT_TYPES.GEMSTONE_WEIGHT, options);
}

// ============================================================
// 58. SUPPORTED UNIT OPTIONS
// ============================================================

export function getSupportedUnits(type) {
  if (!isValidMeasurementType(type)) {
    return Object.freeze([]);
  }

  return Object.freeze(Object.keys(UNIT_CONVERSION_FACTORS[type]));
}

export function getUnitOptions(type) {
  return deepFreeze(
    getSupportedUnits(type).map((unit) => ({
      value: unit,
      label: getUnitLabel(unit),
      symbol: getUnitSymbol(unit),
      canonical: unit === getCanonicalUnit(type),
    })),
  );
}

export const LENGTH_UNIT_OPTIONS = getUnitOptions(MEASUREMENT_TYPES.LENGTH);

export const ANGLE_UNIT_OPTIONS = getUnitOptions(MEASUREMENT_TYPES.ANGLE);

export const AREA_UNIT_OPTIONS = getUnitOptions(MEASUREMENT_TYPES.AREA);

export const VOLUME_UNIT_OPTIONS = getUnitOptions(MEASUREMENT_TYPES.VOLUME);

export const MASS_UNIT_OPTIONS = getUnitOptions(MEASUREMENT_TYPES.MASS);

export const DENSITY_UNIT_OPTIONS = getUnitOptions(MEASUREMENT_TYPES.DENSITY);

export const GEMSTONE_WEIGHT_UNIT_OPTIONS = getUnitOptions(MEASUREMENT_TYPES.GEMSTONE_WEIGHT);

// ============================================================
// 59. NUMERIC RANGE UTILITIES
// ============================================================

export function clampNumber(value, min, max) {
  assertFiniteNumber(value);

  assertFiniteNumber(min, 'Minimum');

  assertFiniteNumber(max, 'Maximum');

  if (min > max) {
    throw new RangeError('Minimum cannot exceed maximum.');
  }

  return Math.min(Math.max(value, min), max);
}

export function isWithinRange(value, min, max) {
  return (
    isFiniteNumber(value) &&
    isFiniteNumber(min) &&
    isFiniteNumber(max) &&
    min <= max &&
    value >= min &&
    value <= max
  );
}

// ============================================================
// 60. GEOMETRY TOLERANCE COMPARISON
// ============================================================

export function nearlyEqual(first, second, tolerance = GEOMETRY_TOLERANCES.GEOMETRY_MM) {
  assertFiniteNumber(first, 'First value');

  assertFiniteNumber(second, 'Second value');

  assertNonNegativeNumber(tolerance, 'Tolerance');

  return Math.abs(first - second) <= tolerance;
}

export function isNearlyZero(value, tolerance = GEOMETRY_TOLERANCES.GEOMETRY_MM) {
  return nearlyEqual(value, 0, tolerance);
}

export function areLengthsEqual(firstMm, secondMm, toleranceMm = GEOMETRY_TOLERANCES.LINEAR_MM) {
  return nearlyEqual(firstMm, secondMm, toleranceMm);
}

export function areVolumesEqual(
  firstMm3,
  secondMm3,
  toleranceMm3 = GEOMETRY_TOLERANCES.REFERENCE_VOLUME_MM3,
) {
  assertNonNegativeNumber(firstMm3);

  assertNonNegativeNumber(secondMm3);

  return nearlyEqual(firstMm3, secondMm3, toleranceMm3);
}

// ============================================================
// 61. ANGLE NORMALIZATION
// ============================================================

export function normalizeAngleRadians(angle) {
  assertFiniteNumber(angle, 'Angle');

  const fullRotation = 2 * Math.PI;

  const remainder = angle % fullRotation;

  const normalized = remainder < 0 ? remainder + fullRotation : remainder;

  return normalized === fullRotation || Object.is(normalized, -0) ? 0 : normalized;
}

export function normalizeAngleDegrees(angle) {
  assertFiniteNumber(angle, 'Angle');

  const remainder = angle % 360;

  const normalized = remainder < 0 ? remainder + 360 : remainder;

  return normalized === 360 || Object.is(normalized, -0) ? 0 : normalized;
}

export function normalizeSignedAngleRadians(angle) {
  const normalized = normalizeAngleRadians(angle);

  return normalized >= Math.PI ? normalized - 2 * Math.PI : normalized;
}

export function normalizeSignedAngleDegrees(angle) {
  const normalized = normalizeAngleDegrees(angle);

  return normalized >= 180 ? normalized - 360 : normalized;
}

export function areAnglesEqual(
  firstRad,
  secondRad,
  toleranceRad = GEOMETRY_TOLERANCES.ANGULAR_RAD,
) {
  assertFiniteNumber(firstRad);

  assertFiniteNumber(secondRad);

  assertNonNegativeNumber(toleranceRad);

  const difference = normalizeSignedAngleRadians(
    normalizeAngleRadians(firstRad) - normalizeAngleRadians(secondRad),
  );

  return Math.abs(difference) <= toleranceRad;
}

// ============================================================
// 62. GRID AND ANGLE SNAPPING
// ============================================================

export function snapToIncrement(value, increment) {
  assertFiniteNumber(value);

  assertPositiveNumber(increment, 'Increment');

  const quotient = value / increment;

  if (!Number.isFinite(quotient) || Math.abs(quotient) > Number.MAX_SAFE_INTEGER) {
    throw new RangeError('Snap increment exceeds numeric precision limits.');
  }

  const snapped = Math.sign(quotient) * Math.round(Math.abs(quotient)) * increment;

  return assertCalculationResult(snapped, 'Snapped value');
}

export function snapLength(valueMm, incrementMm) {
  return snapToIncrement(valueMm, incrementMm);
}

export function snapAngleRadians(valueRad, incrementRad) {
  return snapToIncrement(valueRad, incrementRad);
}

export function snapAngleDegrees(valueDeg, incrementDeg) {
  return snapToIncrement(valueDeg, incrementDeg);
}

// ============================================================
// 63. GEOMETRY DIMENSION VALIDATION
// ============================================================

export function isValidGeometryDimension(
  valueMm,
  {
    minMm = GEOMETRY_TOLERANCES.MIN_FEATURE_SIZE_MM,
    maxMm = GEOMETRY_TOLERANCES.MAX_MODEL_DIMENSION_MM,
  } = {},
) {
  return (
    isPositiveNumber(valueMm) &&
    isPositiveNumber(minMm) &&
    isPositiveNumber(maxMm) &&
    minMm <= maxMm &&
    valueMm >= minMm &&
    valueMm <= maxMm
  );
}

export function assertGeometryDimension(valueMm, options = {}) {
  if (!isValidGeometryDimension(valueMm, options)) {
    throw new RangeError('Geometry dimension is outside the supported range.');
  }

  return valueMm;
}

export function isValidCoordinate(
  valueMm,
  maxAbsoluteMm = GEOMETRY_TOLERANCES.MAX_MODEL_DIMENSION_MM,
) {
  return (
    isFiniteNumber(valueMm) && isPositiveNumber(maxAbsoluteMm) && Math.abs(valueMm) <= maxAbsoluteMm
  );
}

// ============================================================
// 64. 3D POINT VALIDATION
// ============================================================

export function isValidPoint3D(point) {
  return (
    point !== null &&
    typeof point === 'object' &&
    isFiniteNumber(point.x) &&
    isFiniteNumber(point.y) &&
    isFiniteNumber(point.z)
  );
}

export function assertPoint3D(point, name = 'Point') {
  if (!isValidPoint3D(point)) {
    throw new TypeError(`${name} must contain finite x, y and z coordinates.`);
  }

  return point;
}

export function isPointWithinModelBounds(
  point,
  maxAbsoluteMm = GEOMETRY_TOLERANCES.MAX_MODEL_DIMENSION_MM,
) {
  return (
    isValidPoint3D(point) &&
    isValidCoordinate(point.x, maxAbsoluteMm) &&
    isValidCoordinate(point.y, maxAbsoluteMm) &&
    isValidCoordinate(point.z, maxAbsoluteMm)
  );
}

// ============================================================
// 65. 3D DISTANCE CALCULATION
// ============================================================

export function calculateDistance3D(firstPoint, secondPoint) {
  assertPoint3D(firstPoint, 'First point');

  assertPoint3D(secondPoint, 'Second point');

  return assertCalculationResult(
    Math.hypot(
      secondPoint.x - firstPoint.x,
      secondPoint.y - firstPoint.y,
      secondPoint.z - firstPoint.z,
    ),
    '3D distance',
  );
}

export function arePointsEqual(
  firstPoint,
  secondPoint,
  toleranceMm = GEOMETRY_TOLERANCES.POINT_MERGE_MM,
) {
  assertNonNegativeNumber(toleranceMm);

  return calculateDistance3D(firstPoint, secondPoint) <= toleranceMm;
}

// ============================================================
// 66. 3D POINT UNIT CONVERSION
// ============================================================

export function convertPoint3D(point, fromUnit, toUnit) {
  assertPoint3D(point);

  return {
    x: convertLength(point.x, fromUnit, toUnit),

    y: convertLength(point.y, fromUnit, toUnit),

    z: convertLength(point.z, fromUnit, toUnit),
  };
}

// ============================================================
// 67. CIRCLE GEOMETRY CALCULATIONS
// ============================================================

export function calculateDiameterFromRadius(radius) {
  assertPositiveNumber(radius, 'Radius');

  return assertCalculationResult(radius * 2, 'Diameter', true);
}

export function calculateRadiusFromDiameter(diameter) {
  assertPositiveNumber(diameter, 'Diameter');

  return assertCalculationResult(diameter / 2, 'Radius', true);
}

export function calculateCircumferenceFromRadius(radius) {
  assertPositiveNumber(radius, 'Radius');

  return assertCalculationResult(2 * Math.PI * radius, 'Circumference', true);
}

export function calculateCircumferenceFromDiameter(diameter) {
  assertPositiveNumber(diameter, 'Diameter');

  return assertCalculationResult(Math.PI * diameter, 'Circumference', true);
}

export function calculateDiameterFromCircumference(circumference) {
  assertPositiveNumber(circumference, 'Circumference');

  return assertCalculationResult(circumference / Math.PI, 'Diameter', true);
}

export function calculateRadiusFromCircumference(circumference) {
  assertPositiveNumber(circumference, 'Circumference');

  return assertCalculationResult(circumference / (2 * Math.PI), 'Radius', true);
}

export function calculateCircleArea(radius) {
  assertPositiveNumber(radius, 'Radius');

  return assertCalculationResult(Math.PI * radius ** 2, 'Circle area', true);
}

// ============================================================
// 68. RING DIMENSION CALCULATIONS
// ============================================================

export function calculateRingInnerCircumference(innerDiameterMm) {
  return calculateCircumferenceFromDiameter(innerDiameterMm);
}

export function calculateRingInnerDiameter(innerCircumferenceMm) {
  return calculateDiameterFromCircumference(innerCircumferenceMm);
}

export function calculateRingOuterDiameter(innerDiameterMm, radialThicknessMm) {
  assertPositiveNumber(innerDiameterMm, 'Inner diameter');

  assertPositiveNumber(radialThicknessMm, 'Radial thickness');

  const outerDiameterMm = assertCalculationResult(
    innerDiameterMm + 2 * radialThicknessMm,
    'Outer diameter',
    true,
  );

  if (outerDiameterMm <= innerDiameterMm) {
    throw new RangeError('Ring thickness is below numeric resolution.');
  }

  return outerDiameterMm;
}

export function calculateRingRadialThickness(innerDiameterMm, outerDiameterMm) {
  assertPositiveNumber(innerDiameterMm, 'Inner diameter');

  assertPositiveNumber(outerDiameterMm, 'Outer diameter');

  if (outerDiameterMm <= innerDiameterMm) {
    throw new RangeError('Outer diameter must exceed inner diameter.');
  }

  return assertCalculationResult((outerDiameterMm - innerDiameterMm) / 2, 'Radial thickness', true);
}

// ============================================================
// 69. RING DIMENSION SUMMARY
// ============================================================

export function calculateRingDimensions({ innerDiameterMm, radialThicknessMm, bandWidthMm }) {
  assertGeometryDimension(innerDiameterMm);

  assertGeometryDimension(radialThicknessMm);

  assertGeometryDimension(bandWidthMm);

  const innerRadiusMm = innerDiameterMm / 2;

  const outerDiameterMm = calculateRingOuterDiameter(innerDiameterMm, radialThicknessMm);

  assertGeometryDimension(outerDiameterMm);

  const outerRadiusMm = outerDiameterMm / 2;

  return Object.freeze({
    innerDiameterMm,

    innerRadiusMm,

    innerCircumferenceMm: calculateRingInnerCircumference(innerDiameterMm),

    outerDiameterMm,

    outerRadiusMm,

    outerCircumferenceMm: calculateCircumferenceFromDiameter(outerDiameterMm),

    radialThicknessMm,

    bandWidthMm,

    lengthUnit: CANONICAL_UNITS.LENGTH,
  });
}

// ============================================================
// 70. ANALYTICAL PRIMITIVE VOLUME CALCULATIONS
// ============================================================

export function calculateBoxVolume(widthMm, heightMm, depthMm) {
  assertPositiveNumber(widthMm, 'Width');

  assertPositiveNumber(heightMm, 'Height');

  assertPositiveNumber(depthMm, 'Depth');

  return assertCalculationResult(widthMm * heightMm * depthMm, 'Box volume', true);
}

export function calculateSphereVolume(radiusMm) {
  assertPositiveNumber(radiusMm, 'Radius');

  return assertCalculationResult((4 / 3) * Math.PI * radiusMm ** 3, 'Sphere volume', true);
}

export function calculateCylinderVolume(radiusMm, heightMm) {
  assertPositiveNumber(radiusMm, 'Radius');

  assertPositiveNumber(heightMm, 'Height');

  return assertCalculationResult(Math.PI * radiusMm ** 2 * heightMm, 'Cylinder volume', true);
}

export function calculateConeVolume(radiusMm, heightMm) {
  assertPositiveNumber(radiusMm, 'Radius');

  assertPositiveNumber(heightMm, 'Height');

  return assertCalculationResult((Math.PI * radiusMm ** 2 * heightMm) / 3, 'Cone volume', true);
}

export function calculateEllipsoidVolume(radiusX, radiusY, radiusZ) {
  assertPositiveNumber(radiusX, 'X radius');

  assertPositiveNumber(radiusY, 'Y radius');

  assertPositiveNumber(radiusZ, 'Z radius');

  return assertCalculationResult(
    (4 / 3) * Math.PI * radiusX * radiusY * radiusZ,
    'Ellipsoid volume',
    true,
  );
}

export function calculateTorusVolume(majorRadiusMm, minorRadiusMm) {
  assertPositiveNumber(majorRadiusMm, 'Major radius');

  assertPositiveNumber(minorRadiusMm, 'Minor radius');

  if (majorRadiusMm <= minorRadiusMm) {
    throw new RangeError('Major radius must exceed minor radius.');
  }

  return assertCalculationResult(
    2 * Math.PI ** 2 * majorRadiusMm * minorRadiusMm ** 2,
    'Torus volume',
    true,
  );
}

// ============================================================
// 71. HOLLOW CYLINDER VOLUME
// ============================================================

export function calculateHollowCylinderVolume(innerRadiusMm, outerRadiusMm, heightMm) {
  assertNonNegativeNumber(innerRadiusMm, 'Inner radius');

  assertPositiveNumber(outerRadiusMm, 'Outer radius');

  assertPositiveNumber(heightMm, 'Height');

  if (outerRadiusMm <= innerRadiusMm) {
    throw new RangeError('Outer radius must exceed inner radius.');
  }

  return assertCalculationResult(
    Math.PI * (outerRadiusMm - innerRadiusMm) * (outerRadiusMm + innerRadiusMm) * heightMm,
    'Hollow cylinder volume',
    true,
  );
}

// ============================================================
// 72. ANALYTICAL RING BAND VOLUME
// ============================================================

// Valid for a circular band with rectangular cross-section.
// Not valid for curved profiles, engraving, settings or cutouts.

export function calculateRingBandVolume({ innerDiameterMm, radialThicknessMm, bandWidthMm }) {
  const dimensions = calculateRingDimensions({
    innerDiameterMm,
    radialThicknessMm,
    bandWidthMm,
  });

  return assertCalculationResult(
    Math.PI * radialThicknessMm * (2 * dimensions.innerRadiusMm + radialThicknessMm) * bandWidthMm,
    'Ring band volume',
    true,
  );
}

// ============================================================
// 73. ANALYTICAL RING SURFACE AREA
// ============================================================

export function calculateRingBandSurfaceArea({ innerDiameterMm, radialThicknessMm, bandWidthMm }) {
  const dimensions = calculateRingDimensions({
    innerDiameterMm,
    radialThicknessMm,
    bandWidthMm,
  });

  const radiusSum = dimensions.outerRadiusMm + dimensions.innerRadiusMm;

  const cylindricalArea = 2 * Math.PI * radiusSum * bandWidthMm;

  const endFaceArea = 2 * Math.PI * radialThicknessMm * radiusSum;

  return assertCalculationResult(cylindricalArea + endFaceArea, 'Ring surface area', true);
}

// ============================================================
// 74. MASS FROM VOLUME AND DENSITY
// ============================================================

export function calculateMassFromVolume(
  volume,
  density,
  {
    volumeUnit = VOLUME_UNITS.CUBIC_MILLIMETER,

    densityUnit = DENSITY_UNITS.GRAM_PER_CUBIC_CENTIMETER,

    outputUnit = MASS_UNITS.GRAM,
  } = {},
) {
  assertNonNegativeNumber(volume, 'Volume');

  assertPositiveNumber(density, 'Density');

  const volumeCm3 = convertVolume(volume, volumeUnit, VOLUME_UNITS.CUBIC_CENTIMETER);

  const densityGPerCm3 = convertDensity(
    density,
    densityUnit,
    DENSITY_UNITS.GRAM_PER_CUBIC_CENTIMETER,
  );

  const massGrams = assertCalculationResult(
    volumeCm3 * densityGPerCm3,
    'Calculated mass',
    volume > 0,
  );

  return convertMass(massGrams, MASS_UNITS.GRAM, outputUnit);
}

// ============================================================
// 75. VOLUME FROM MASS AND DENSITY
// ============================================================

export function calculateVolumeFromMass(
  mass,
  density,
  {
    massUnit = MASS_UNITS.GRAM,

    densityUnit = DENSITY_UNITS.GRAM_PER_CUBIC_CENTIMETER,

    outputUnit = VOLUME_UNITS.CUBIC_MILLIMETER,
  } = {},
) {
  assertNonNegativeNumber(mass, 'Mass');

  assertPositiveNumber(density, 'Density');

  const massGrams = convertMass(mass, massUnit, MASS_UNITS.GRAM);

  const densityGPerCm3 = convertDensity(
    density,
    densityUnit,
    DENSITY_UNITS.GRAM_PER_CUBIC_CENTIMETER,
  );

  const volumeCm3 = assertCalculationResult(
    massGrams / densityGPerCm3,
    'Calculated volume',
    mass > 0,
  );

  return convertVolume(volumeCm3, VOLUME_UNITS.CUBIC_CENTIMETER, outputUnit);
}

// ============================================================
// 76. DENSITY FROM MASS AND VOLUME
// ============================================================

export function calculateDensityFromMassAndVolume(
  mass,
  volume,
  {
    massUnit = MASS_UNITS.GRAM,

    volumeUnit = VOLUME_UNITS.CUBIC_MILLIMETER,

    outputUnit = DENSITY_UNITS.GRAM_PER_CUBIC_CENTIMETER,
  } = {},
) {
  assertPositiveNumber(mass, 'Mass');

  assertPositiveNumber(volume, 'Volume');

  const massGrams = convertMass(mass, massUnit, MASS_UNITS.GRAM);

  const volumeCm3 = convertVolume(volume, volumeUnit, VOLUME_UNITS.CUBIC_CENTIMETER);

  const densityGPerCm3 = assertCalculationResult(massGrams / volumeCm3, 'Calculated density', true);

  return convertDensity(densityGPerCm3, DENSITY_UNITS.GRAM_PER_CUBIC_CENTIMETER, outputUnit);
}

// ============================================================
// 77. JEWELLERY METAL WEIGHT CALCULATION
// ============================================================

export function calculateMetalWeight({
  volumeMm3,
  densityGPerCm3,
  quantity = 1,
  outputUnit = MASS_UNITS.GRAM,
}) {
  assertNonNegativeNumber(volumeMm3, 'Metal volume');

  assertPositiveNumber(densityGPerCm3, 'Metal density');

  assertValidQuantity(quantity);

  const singleWeightGrams = calculateMassFromVolume(volumeMm3, densityGPerCm3);

  const totalWeightGrams = assertCalculationResult(
    singleWeightGrams * quantity,
    'Total metal weight',
    volumeMm3 > 0,
  );

  return convertMass(totalWeightGrams, MASS_UNITS.GRAM, outputUnit);
}

// ============================================================
// 78. ANALYTICAL RING WEIGHT CALCULATION
// ============================================================

export function calculateRingBandWeight({
  innerDiameterMm,
  radialThicknessMm,
  bandWidthMm,
  densityGPerCm3,
  quantity = 1,
  outputUnit = MASS_UNITS.GRAM,
}) {
  const volumeMm3 = calculateRingBandVolume({
    innerDiameterMm,
    radialThicknessMm,
    bandWidthMm,
  });

  return calculateMetalWeight({
    volumeMm3,
    densityGPerCm3,
    quantity,
    outputUnit,
  });
}

// ============================================================
// 79. ANALYTICAL RING WEIGHT SUMMARY
// ============================================================

export function calculateRingBandWeightSummary({
  innerDiameterMm,
  radialThicknessMm,
  bandWidthMm,
  densityGPerCm3,
  quantity = 1,
}) {
  assertPositiveNumber(densityGPerCm3, 'Metal density');

  assertValidQuantity(quantity);

  const dimensions = calculateRingDimensions({
    innerDiameterMm,
    radialThicknessMm,
    bandWidthMm,
  });

  const volumeMm3 = calculateRingBandVolume(dimensions);

  const volumeCm3 = cubicMillimetersToCubicCentimeters(volumeMm3);

  const surfaceAreaMm2 = calculateRingBandSurfaceArea(dimensions);

  const unitWeightGrams = calculateMetalWeight({
    volumeMm3,
    densityGPerCm3,
  });

  const totalWeightGrams = calculateMetalWeight({
    volumeMm3,
    densityGPerCm3,
    quantity,
  });

  return deepFreeze({
    dimensions,

    quantity,

    densityGPerCm3,

    volumeMm3,

    volumeCm3,

    surfaceAreaMm2,

    unitWeightGrams,

    totalWeightGrams,

    totalWeightTroyOunces: gramsToTroyOunces(totalWeightGrams),

    calculationMethod: 'analytical_ring_band',

    geometryProfile: 'rectangular_cross_section',

    estimated: true,

    manufacturingCertified: false,

    units: {
      length: CANONICAL_UNITS.LENGTH,
      area: CANONICAL_UNITS.AREA,
      volume: CANONICAL_UNITS.VOLUME,
      mass: CANONICAL_UNITS.MASS,
      density: CANONICAL_UNITS.DENSITY,
    },
  });
}

// ============================================================
// 80. GEMSTONE CARAT ESTIMATION
// ============================================================

// Requires actual gemstone volume and material density.
// Dimensions alone cannot determine the weight of a faceted stone.

export function calculateGemstoneCarat({ volumeMm3, densityGPerCm3, quantity = 1 }) {
  const massGrams = calculateMetalWeight({
    volumeMm3,
    densityGPerCm3,
    quantity,
  });

  return gramsToCarats(massGrams);
}

export function calculateGemstoneWeightSummary({ volumeMm3, densityGPerCm3, quantity = 1 }) {
  assertValidQuantity(quantity);

  const unitWeightGrams = calculateMassFromVolume(volumeMm3, densityGPerCm3);

  const totalWeightGrams = assertCalculationResult(
    unitWeightGrams * quantity,
    'Total gemstone mass',
    volumeMm3 > 0,
  );

  const unitCarat = gramsToCarats(unitWeightGrams);

  const totalCarat = gramsToCarats(totalWeightGrams);

  return Object.freeze({
    quantity,

    volumeMm3,

    densityGPerCm3,

    unitWeightGrams,

    totalWeightGrams,

    unitCarat,

    totalCarat,

    totalPoints: caratsToPoints(totalCarat),

    calculationMethod: 'volume_density',

    estimated: true,

    manufacturingCertified: false,
  });
}

// ============================================================
// 81. TOTAL GEMSTONE CARAT CALCULATION
// ============================================================

export function calculateTotalGemstoneCarat(gemstones = []) {
  if (!Array.isArray(gemstones)) {
    throw new TypeError('Gemstones must be an array.');
  }

  let totalCarat = 0;

  for (const gemstone of gemstones) {
    if (gemstone === null || typeof gemstone !== 'object') {
      throw new TypeError('Invalid gemstone entry.');
    }

    const { carat, quantity = 1 } = gemstone;

    assertNonNegativeNumber(carat, 'Gemstone carat');

    assertValidQuantity(quantity);

    totalCarat = assertCalculationResult(totalCarat + carat * quantity, 'Total gemstone carat');
  }

  return totalCarat;
}

// ============================================================
// 82. TOTAL METAL COMPONENT WEIGHT
// ============================================================

// Component volumes must not contain overlapping material.

export function calculateTotalMetalWeight(components = [], outputUnit = MASS_UNITS.GRAM) {
  if (!Array.isArray(components)) {
    throw new TypeError('Metal components must be an array.');
  }

  let totalWeightGrams = 0;

  for (const component of components) {
    if (component === null || typeof component !== 'object') {
      throw new TypeError('Invalid metal component.');
    }

    const { volumeMm3, densityGPerCm3, quantity = 1 } = component;

    const weightGrams = calculateMetalWeight({
      volumeMm3,
      densityGPerCm3,
      quantity,
    });

    totalWeightGrams = assertCalculationResult(
      totalWeightGrams + weightGrams,
      'Total component weight',
    );
  }

  return convertMass(totalWeightGrams, MASS_UNITS.GRAM, outputUnit);
}

// ============================================================
// 83. COMPLETE JEWELLERY WEIGHT SUMMARY
// ============================================================

export function calculateJewelleryWeight({
  metalComponents = [],
  gemstones = [],
  additionalWeightGrams = 0,
  quantity = 1,
} = {}) {
  assertNonNegativeNumber(additionalWeightGrams, 'Additional weight');

  assertValidQuantity(quantity);

  const metalWeightGrams = calculateTotalMetalWeight(metalComponents);

  const gemstoneCarat = calculateTotalGemstoneCarat(gemstones);

  const gemstoneWeightGrams = caratsToGrams(gemstoneCarat);

  const netWeightGrams = assertCalculationResult(
    metalWeightGrams + gemstoneWeightGrams + additionalWeightGrams,
    'Net jewellery weight',
  );

  const totalWeightGrams = assertCalculationResult(
    netWeightGrams * quantity,
    'Total jewellery weight',
  );

  return deepFreeze({
    quantity,

    unit: {
      metalWeightGrams,

      gemstoneCarat,

      gemstoneWeightGrams,

      additionalWeightGrams,

      netWeightGrams,
    },

    total: {
      metalWeightGrams: assertCalculationResult(metalWeightGrams * quantity),

      gemstoneCarat: assertCalculationResult(gemstoneCarat * quantity),

      gemstoneWeightGrams: assertCalculationResult(gemstoneWeightGrams * quantity),

      additionalWeightGrams: assertCalculationResult(additionalWeightGrams * quantity),

      weightGrams: totalWeightGrams,

      weightKilograms: gramsToKilograms(totalWeightGrams),

      weightTroyOunces: gramsToTroyOunces(totalWeightGrams),
    },

    estimated: true,

    manufacturingCertified: false,
  });
}

// ============================================================
// 84. MATERIAL ALLOWANCE CALCULATION
// ============================================================

// Allowance represents extra material relative to net mass.
// It is not the same as a process loss percentage.

export function calculateMaterialAllowance(netWeightGrams, allowancePercentage = 0) {
  assertNonNegativeNumber(netWeightGrams, 'Net weight');

  assertNonNegativeNumber(allowancePercentage, 'Allowance percentage');

  const allowanceWeightGrams = assertCalculationResult(
    netWeightGrams * (allowancePercentage / 100),
    'Allowance weight',
  );

  const requiredWeightGrams = assertCalculationResult(
    netWeightGrams + allowanceWeightGrams,
    'Required material weight',
  );

  return Object.freeze({
    netWeightGrams,

    allowancePercentage,

    allowanceWeightGrams,

    requiredWeightGrams,

    estimated: true,
  });
}

// ============================================================
// 85. PROCESS LOSS CALCULATION
// ============================================================

export function calculateRequiredMaterialWeight(finishedWeightGrams, lossPercentage = 0) {
  assertNonNegativeNumber(finishedWeightGrams, 'Finished weight');

  assertNonNegativeNumber(lossPercentage, 'Loss percentage');

  if (lossPercentage >= 100) {
    throw new RangeError('Process loss must be less than 100 percent.');
  }

  const yieldRatio = 1 - lossPercentage / 100;

  const requiredWeightGrams = assertCalculationResult(
    finishedWeightGrams / yieldRatio,
    'Required material weight',
  );

  return Object.freeze({
    finishedWeightGrams,

    lossPercentage,

    yieldPercentage: yieldRatio * 100,

    requiredWeightGrams,

    estimatedLossGrams: requiredWeightGrams - finishedWeightGrams,

    estimated: true,
  });
}

// ============================================================
// 86. GOLD PURITY CONSTANTS
// ============================================================

// Nominal karat fractions are not certified alloy fineness.
// Use verified material master fineness for production costing.

export const GOLD_PURITY = Object.freeze({
  K24: 24,
  K22: 22,
  K21: 21,
  K20: 20,
  K18: 18,
  K14: 14,
  K10: 10,
  K9: 9,
  K8: 8,
});

// ============================================================
// 87. GOLD PURITY CALCULATIONS
// ============================================================

export function karatToPurityFraction(karat) {
  assertPositiveNumber(karat, 'Gold karat');

  if (karat > 24) {
    throw new RangeError('Gold karat cannot exceed 24.');
  }

  return karat / 24;
}

export function karatToPurityPercentage(karat) {
  return karatToPurityFraction(karat) * 100;
}

export function karatToFineness(karat) {
  return karatToPurityFraction(karat) * 1000;
}

export function finenessToKarat(fineness) {
  assertNonNegativeNumber(fineness, 'Fineness');

  if (fineness > 1000) {
    throw new RangeError('Fineness cannot exceed 1000.');
  }

  return (fineness / 1000) * 24;
}

// ============================================================
// 88. PURE GOLD CONTENT CALCULATION
// ============================================================

export function calculatePureGoldWeight(alloyWeightGrams, karat) {
  assertNonNegativeNumber(alloyWeightGrams, 'Alloy weight');

  return assertCalculationResult(
    alloyWeightGrams * karatToPurityFraction(karat),
    'Nominal pure gold weight',
  );
}

export function calculatePureMetalWeightFromFineness(alloyWeightGrams, fineness) {
  assertNonNegativeNumber(alloyWeightGrams, 'Alloy weight');

  assertNonNegativeNumber(fineness, 'Fineness');

  if (fineness > 1000) {
    throw new RangeError('Fineness cannot exceed 1000.');
  }

  return assertCalculationResult(alloyWeightGrams * (fineness / 1000), 'Pure metal weight');
}

export function calculateGoldAlloySummary({ alloyWeightGrams, karat }) {
  const purityFraction = karatToPurityFraction(karat);

  const pureGoldWeightGrams = calculatePureGoldWeight(alloyWeightGrams, karat);

  return Object.freeze({
    karat,

    purityFraction,

    purityPercentage: purityFraction * 100,

    nominalFineness: purityFraction * 1000,

    alloyWeightGrams,

    pureGoldWeightGrams,

    otherMetalWeightGrams: alloyWeightGrams - pureGoldWeightGrams,

    nominal: true,

    manufacturingCertified: false,
  });
}

// ============================================================
// 89. MEASUREMENT OBJECT FACTORY
// ============================================================

export function createMeasurement({ type, value, unit }) {
  if (!isValidMeasurementType(type)) {
    throw new TypeError('Invalid measurement type.');
  }

  const normalizedUnit = assertValidUnit(type, unit);

  const canonicalValue = toCanonicalUnit(value, type, normalizedUnit);

  return Object.freeze({
    type,

    value: canonicalValue,

    unit: getCanonicalUnit(type),

    sourceValue: value,

    sourceUnit: normalizedUnit,
  });
}

// ============================================================
// 90. MEASUREMENT OBJECT VALIDATION
// ============================================================

export function isValidMeasurement(measurement) {
  if (
    measurement === null ||
    typeof measurement !== 'object' ||
    !isValidMeasurementType(measurement.type) ||
    !isFiniteNumber(measurement.value) ||
    measurement.unit !== getCanonicalUnit(measurement.type)
  ) {
    return false;
  }

  const config = getMeasurementConfig(measurement.type);

  return config.allowNegative || measurement.value >= 0;
}

// ============================================================
// 91. MEASUREMENT DISPLAY CONVERSION
// ============================================================

export function getMeasurementDisplayValue(measurement, displayUnit) {
  if (!isValidMeasurement(measurement)) {
    throw new TypeError('Invalid canonical measurement.');
  }

  return fromCanonicalUnit(
    measurement.value,
    measurement.type,
    displayUnit ?? getDefaultDisplayUnit(measurement.type),
  );
}

export function formatMeasurementObject(measurement, options = {}) {
  if (!isValidMeasurement(measurement)) {
    throw new TypeError('Invalid canonical measurement.');
  }

  return formatMeasurement(measurement.value, measurement.type, {
    ...options,
    fromUnit: measurement.unit,
  });
}

// ============================================================
// 92. MEASUREMENT COMPARISON
// ============================================================

export function compareMeasurements(first, second, tolerance = 0) {
  if (!isValidMeasurement(first) || !isValidMeasurement(second)) {
    throw new TypeError('Invalid measurement comparison.');
  }

  if (first.type !== second.type) {
    throw new TypeError('Measurement types must match.');
  }

  assertNonNegativeNumber(tolerance);

  if (nearlyEqual(first.value, second.value, tolerance)) {
    return 0;
  }

  return first.value < second.value ? -1 : 1;
}

// ============================================================
// 93. REFERENCE GEOMETRY FIXTURE
// ============================================================

// Analytical test fixture only.
// Density is illustrative, not a verified gold alloy density.

const referenceRingInput = Object.freeze({
  innerDiameterMm: 18,

  radialThicknessMm: 1.8,

  bandWidthMm: 3,

  densityGPerCm3: 15.5,

  quantity: 1,
});

export const REFERENCE_RING_FIXTURE = deepFreeze({
  input: referenceRingInput,

  expected: {
    innerRadiusMm: 9,

    outerRadiusMm: 10.8,

    outerDiameterMm: 21.6,

    innerCircumferenceMm: 18 * Math.PI,

    volumeMm3: Math.PI * (10.8 ** 2 - 9 ** 2) * 3,

    weightGrams: (Math.PI * (10.8 ** 2 - 9 ** 2) * 3 * 15.5) / 1000,
  },

  tolerances: {
    dimensionMm: GEOMETRY_TOLERANCES.REFERENCE_DIMENSION_MM,

    volumeMm3: GEOMETRY_TOLERANCES.REFERENCE_VOLUME_MM3,

    weightGrams: 0.000001,
  },

  manufacturingCertified: false,
});

// ============================================================
// 94. CENTRALIZED UNIT CONFIGURATION
// ============================================================

export const unitsConfig = deepFreeze({
  measurementTypes: MEASUREMENT_TYPES,

  canonicalUnits: CANONICAL_UNITS,

  displayUnits: DISPLAY_UNITS,

  precision: MEASUREMENT_PRECISION,

  tolerances: GEOMETRY_TOLERANCES,

  conversionConstants: CONVERSION_CONSTANTS,

  conversionFactors: UNIT_CONVERSION_FACTORS,

  measurementTypeConfig: MEASUREMENT_TYPE_CONFIG,

  labels: UNIT_LABELS,

  symbols: UNIT_SYMBOLS,

  aliases: UNIT_ALIASES,

  lengthUnits: LENGTH_UNITS,

  angleUnits: ANGLE_UNITS,

  areaUnits: AREA_UNITS,

  volumeUnits: VOLUME_UNITS,

  massUnits: MASS_UNITS,

  densityUnits: DENSITY_UNITS,

  gemstoneWeightUnits: GEMSTONE_WEIGHT_UNITS,

  options: {
    length: LENGTH_UNIT_OPTIONS,

    angle: ANGLE_UNIT_OPTIONS,

    area: AREA_UNIT_OPTIONS,

    volume: VOLUME_UNIT_OPTIONS,

    mass: MASS_UNIT_OPTIONS,

    density: DENSITY_UNIT_OPTIONS,

    gemstoneWeight: GEMSTONE_WEIGHT_UNIT_OPTIONS,
  },

  goldPurity: GOLD_PURITY,

  referenceRingFixture: REFERENCE_RING_FIXTURE,

  rules: {
    canonicalLengthUnit: 'mm',

    canonicalAngleUnit: 'rad',

    preserveFullGeometryPrecision: true,

    roundDisplayValuesOnly: true,

    rejectNonFiniteNumbers: true,

    rejectInvalidUnitConversions: true,

    allowSignedCoordinates: true,

    allowSignedAngles: true,

    requirePositiveMaterialDensity: true,

    requireVerifiedMaterialDensityForProduction: true,

    requireExactKernelVolumeForProduction: true,

    allowAutomaticManufacturingCertification: false,

    manufacturingCertified: false,
  },
});

// ============================================================
// 95. DEFAULT EXPORT
// ============================================================

export default unitsConfig;

// ============================================================
// IMPLEMENTATION NOTES
// ============================================================
// Configuration property aliases and fallback values are
// selected defaults based on the existing configuration.
// Exact appConfig.js property compatibility must be verified.
// Analytical geometry utilities do not replace OpenCascade.
// Material densities must come from verified material records.
// Gold karat and gemstone carat are different measurements.
// Ring dimensions do not imply regional ring-size standards.
// Geometry tolerances are not manufacturing acceptance limits.
// Floating-point calculations are not exact decimal arithmetic.
// Local execution and integration testing remain pending.
// ============================================================

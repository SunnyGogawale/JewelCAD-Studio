/**
 * JewelCAD Studio
 * Phase 5 — Basic CAD Tools & Sketching
 * Step 5.1.3 — Basic CAD Tools Utilities
 *
 * File:
 * web/src/features/cad/utils/basicToolsUtils.js
 *
 * Responsibilities:
 * - Numeric validation and normalization.
 * - Floating-point tolerance comparisons.
 * - Length and angle conversions.
 * - 2D and 3D point validation.
 * - Vector mathematics.
 * - Construction-plane projection.
 * - Local and world coordinate conversion.
 * - Bounding-box calculations.
 * - Geometric degeneracy detection.
 * - Duplicate-point prevention.
 * - Serializable payload validation.
 * - Resource-budget validation.
 * - Configuration compatibility diagnostics.
 * - Isolated self-checks.
 *
 * Coordinate conventions:
 * - Right-handed coordinate system.
 * - Y-up world coordinates.
 * - Millimeters for canonical lengths.
 * - Radians for canonical angles.
 *
 * Restrictions:
 * - Preview-only mathematical utilities.
 * - No command execution.
 * - No workspace state mutation.
 * - No Three.js resource creation.
 * - No exact CAD modelling.
 * - No OpenCascade initialization.
 * - No geometry worker execution.
 * - No geometry import or export.
 * - No manufacturing validation.
 * - No project persistence.
 * - No backend integration.
 */

import {
  BASIC_TOOLS_CONFIG_VERSION,
  BASIC_TOOLS_DEFAULT_CONFIG,
  BASIC_TOOLS_COORDINATES,
  validateBasicToolsConfig,
} from "../config/basicToolsConfig.js";

import {
  BASIC_TOOLS_CONSTANTS_VERSION,
  BASIC_VALIDATION_ERROR,
  BASIC_DIAGNOSTIC_STATUS,
  BASIC_COORDINATE_SYSTEM,
  isBasicConstantIdentifier,
  isBasicConstructionPlane,
  getBasicConstructionPlaneDefinition,
  validateBasicIdentifier,
  validateBasicConstantsConfigCompatibility,
} from "../constants/basicToolsConstants.js";

/* =========================================================
   SECTION 1 — VERSION AND METADATA
   ========================================================= */

export const BASIC_TOOLS_UTILS_VERSION = "1.0.0";

export const BASIC_TOOLS_UTILS_PHASE = "5.1.3";

export const BASIC_TOOLS_UTILS_METADATA = Object.freeze({
  name: "JewelCAD Studio Basic Tools Utilities",

  version: BASIC_TOOLS_UTILS_VERSION,

  configurationVersion: BASIC_TOOLS_CONFIG_VERSION,

  constantsVersion: BASIC_TOOLS_CONSTANTS_VERSION,

  phase: 5,

  step: BASIC_TOOLS_UTILS_PHASE,

  mode: "preview",

  commandExecutionImplemented: false,

  exactGeometryImplemented: false,

  runtimeVerified: false,
});

/* =========================================================
   SECTION 2 — MATHEMATICAL CONSTANTS
   ========================================================= */

export const BASIC_MATH_CONSTANTS = Object.freeze({
  PI: Math.PI,

  TWO_PI: Math.PI * 2,

  HALF_PI: Math.PI / 2,

  DEG_TO_RAD: Math.PI / 180,

  RAD_TO_DEG: 180 / Math.PI,

  MACHINE_EPSILON: Number.EPSILON,
});

/**
 * Numerical tolerances are not manufacturing tolerances.
 *
 * These defaults apply only to floating-point comparisons
 * and mathematical degeneracy detection.
 *
 * Domain-specific geometry limits must be supplied from
 * validated centralized configuration by the caller.
 */

export const BASIC_NUMERICAL_TOLERANCES = Object.freeze({
  absolute: 1e-9,

  relative: 1e-12,

  angular: 1e-10,
});

/**
 * Defensive traversal limits.
 *
 * These are utility-level safety limits, not application
 * resource quotas or manufacturing requirements.
 */

export const BASIC_UTILITY_SAFETY_LIMITS = Object.freeze({
  maximumTraversalDepth: 32,

  maximumTraversalNodes: 100000,

  maximumArrayLength: 100000,

  maximumObjectKeys: 10000,

  maximumStringLength: 1000000,

  maximumPayloadBytes: 8 * 1024 * 1024,

  maximumValidationIssues: 100,

  maximumPointCount: 10000,
});

/* =========================================================
   SECTION 3 — INTERNAL CONSTANTS
   ========================================================= */

const EMPTY_OBJECT = Object.freeze({});

const EMPTY_ARRAY = Object.freeze([]);

const BLOCKED_KEYS = Object.freeze(["__proto__", "prototype", "constructor"]);

const POINT_DIMENSIONS = Object.freeze([2, 3]);

const AXIS_NAMES = Object.freeze(["x", "y", "z"]);

/* =========================================================
   SECTION 4 — INTERNAL OBJECT UTILITIES
   ========================================================= */

function hasOwn(object, key) {
  return Object.prototype.hasOwnProperty.call(object, key);
}

export function isBasicPlainObject(value) {
  if (value === null || typeof value !== "object") {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function getOwnDataValue(object, key) {
  if (
    object === null ||
    typeof object !== "object" ||
    BLOCKED_KEYS.includes(key)
  ) {
    return undefined;
  }

  const descriptor = Object.getOwnPropertyDescriptor(object, key);

  if (!descriptor || !hasOwn(descriptor, "value")) {
    return undefined;
  }

  return descriptor.value;
}

function freezeArray(values) {
  return Object.freeze([...values]);
}

function freezePoint(values) {
  return Object.freeze(
    values.map((value) => (Object.is(value, -0) ? 0 : value)),
  );
}

function assertFiniteResult(
  value,
  message = "Mathematical result is not finite.",
) {
  if (!Number.isFinite(value)) {
    throw new RangeError(message);
  }

  return Object.is(value, -0) ? 0 : value;
}

function assertFiniteVector(values) {
  if (!values.every(Number.isFinite)) {
    throw new RangeError("Vector calculation produced a non-finite result.");
  }

  return freezePoint(values);
}

function normalizePositiveInteger(
  value,
  fallback,
  maximum = Number.MAX_SAFE_INTEGER,
) {
  if (!Number.isSafeInteger(value) || value <= 0 || value > maximum) {
    return fallback;
  }

  return value;
}

/* =========================================================
   SECTION 5 — STANDARD VALIDATION RESULTS
   ========================================================= */

export function createBasicValidationResult({
  valid = false,

  code = null,

  message = "",

  value = null,

  issues = EMPTY_ARRAY,
} = EMPTY_OBJECT) {
  return Object.freeze({
    valid: valid === true,

    code: valid === true ? null : code,

    message,

    value,

    issues: Object.freeze(issues.map((issue) => Object.freeze({ ...issue }))),
  });
}

function validResult(value, message = "Valid value.") {
  return createBasicValidationResult({
    valid: true,

    message,

    value,
  });
}

function invalidResult(code, message, issues = []) {
  return createBasicValidationResult({
    valid: false,

    code,

    message,

    issues,
  });
}

/* =========================================================
   SECTION 6 — FINITE NUMBER VALIDATION
   ========================================================= */

export function isBasicFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

export function isBasicInteger(value) {
  return Number.isSafeInteger(value);
}

export function isBasicPositiveNumber(value) {
  return isBasicFiniteNumber(value) && value > 0;
}

export function isBasicNonNegativeNumber(value) {
  return isBasicFiniteNumber(value) && value >= 0;
}

export function assertBasicFiniteNumber(value, name = "value") {
  if (!isBasicFiniteNumber(value)) {
    throw new TypeError(`${name} must be a finite number.`);
  }

  return Object.is(value, -0) ? 0 : value;
}

export function validateBasicFiniteNumber(value) {
  if (!isBasicFiniteNumber(value)) {
    return invalidResult(
      BASIC_VALIDATION_ERROR.NON_FINITE_NUMBER,

      "Expected a finite numeric value.",
    );
  }

  return validResult(Object.is(value, -0) ? 0 : value);
}

/* =========================================================
   SECTION 7 — NUMERIC INPUT PARSING
   ========================================================= */

/**
 * Strict parsing rejects:
 * - Empty strings.
 * - Boolean values.
 * - Hexadecimal notation.
 * - Infinity and NaN.
 * - Trailing units.
 * - Partial numeric strings.
 *
 * Scientific notation is supported.
 */

export function parseBasicNumericInput(value) {
  if (isBasicFiniteNumber(value)) {
    return validateBasicFiniteNumber(value);
  }

  if (typeof value !== "string" || value.length > 128) {
    return invalidResult(
      BASIC_VALIDATION_ERROR.NON_FINITE_NUMBER,

      "Invalid numeric input.",
    );
  }

  const normalized = value.trim();

  const numericPattern = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/;

  if (!numericPattern.test(normalized)) {
    return invalidResult(
      BASIC_VALIDATION_ERROR.NON_FINITE_NUMBER,

      "Input is not a valid decimal number.",
    );
  }

  return validateBasicFiniteNumber(Number(normalized));
}

/* =========================================================
   SECTION 8 — NUMERIC RANGE VALIDATION
   ========================================================= */

export function isBasicNumberInRange(
  value,
  minimum,
  maximum,
  {
    includeMinimum = true,

    includeMaximum = true,
  } = EMPTY_OBJECT,
) {
  if (
    !isBasicFiniteNumber(value) ||
    !isBasicFiniteNumber(minimum) ||
    !isBasicFiniteNumber(maximum) ||
    minimum > maximum
  ) {
    return false;
  }

  const lowerValid = includeMinimum ? value >= minimum : value > minimum;

  const upperValid = includeMaximum ? value <= maximum : value < maximum;

  return lowerValid && upperValid;
}

export function validateBasicNumberRange(
  value,
  minimum,
  maximum,
  options = EMPTY_OBJECT,
) {
  if (!isBasicNumberInRange(value, minimum, maximum, options)) {
    return invalidResult(
      BASIC_VALIDATION_ERROR.INVALID_PAYLOAD,

      "Numeric value is outside the permitted range.",
    );
  }

  return validResult(value);
}

export function clampBasicNumber(value, minimum, maximum) {
  assertBasicFiniteNumber(value, "value");

  assertBasicFiniteNumber(minimum, "minimum");

  assertBasicFiniteNumber(maximum, "maximum");

  if (minimum > maximum) {
    throw new RangeError("Minimum cannot exceed maximum.");
  }

  return Math.min(maximum, Math.max(minimum, value));
}

/* =========================================================
   SECTION 9 — ROUNDING AND PRECISION
   ========================================================= */

export function roundBasicNumber(value, decimalPlaces = 6) {
  assertBasicFiniteNumber(value);

  if (
    !Number.isInteger(decimalPlaces) ||
    decimalPlaces < 0 ||
    decimalPlaces > 15
  ) {
    throw new RangeError("Decimal places must be between 0 and 15.");
  }

  return assertFiniteResult(Number(value.toFixed(decimalPlaces)));
}

export function normalizeBasicZero(
  value,
  tolerance = BASIC_NUMERICAL_TOLERANCES.absolute,
) {
  assertBasicFiniteNumber(value);

  if (!isBasicNonNegativeNumber(tolerance)) {
    throw new RangeError("Tolerance must be finite and non-negative.");
  }

  return Math.abs(value) <= tolerance ? 0 : value;
}

/* =========================================================
   SECTION 10 — TOLERANCE COMPARISONS
   ========================================================= */

export function normalizeBasicTolerance(tolerance = EMPTY_OBJECT) {
  if (!isBasicPlainObject(tolerance)) {
    throw new TypeError("Tolerance must be a plain object.");
  }

  const absolute = tolerance.absolute ?? BASIC_NUMERICAL_TOLERANCES.absolute;

  const relative = tolerance.relative ?? BASIC_NUMERICAL_TOLERANCES.relative;

  if (
    !isBasicNonNegativeNumber(absolute) ||
    !isBasicNonNegativeNumber(relative) ||
    relative >= 1
  ) {
    throw new RangeError("Invalid absolute or relative tolerance.");
  }

  return Object.freeze({
    absolute,

    relative,
  });
}

export function areBasicNumbersEqual(first, second, tolerance = EMPTY_OBJECT) {
  if (!isBasicFiniteNumber(first) || !isBasicFiniteNumber(second)) {
    return false;
  }

  const { absolute, relative } = normalizeBasicTolerance(tolerance);

  if (first === second) {
    return true;
  }

  const scale = Math.max(Math.abs(first), Math.abs(second));

  const difference = Math.abs(first - second);

  if (difference <= absolute) {
    return true;
  }

  if (scale === 0) {
    return false;
  }

  /**
   * Scaled comparison avoids overflow when subtracting
   * very large numbers with opposite signs.
   */

  return Math.abs(first / scale - second / scale) <= relative;
}

export function isBasicNearlyZero(
  value,
  tolerance = BASIC_NUMERICAL_TOLERANCES.absolute,
) {
  return (
    isBasicFiniteNumber(value) &&
    isBasicNonNegativeNumber(tolerance) &&
    Math.abs(value) <= tolerance
  );
}

export function compareBasicNumbers(first, second, tolerance = EMPTY_OBJECT) {
  assertBasicFiniteNumber(first, "first");

  assertBasicFiniteNumber(second, "second");

  if (areBasicNumbersEqual(first, second, tolerance)) {
    return 0;
  }

  return first < second ? -1 : 1;
}

/* =========================================================
   SECTION 11 — LENGTH UNIT CONVERSIONS
   ========================================================= */

/**
 * All conversions return canonical millimeters or
 * explicitly requested display units.
 *
 * No application unit preference is modified.
 */

export const BASIC_LENGTH_UNIT_FACTORS = Object.freeze({
  mm: 1,

  cm: 10,

  m: 1000,

  in: 25.4,

  ft: 304.8,

  um: 0.001,
});

export function isBasicLengthUnit(unit) {
  return typeof unit === "string" && hasOwn(BASIC_LENGTH_UNIT_FACTORS, unit);
}

export function convertBasicLength(value, fromUnit, toUnit) {
  assertBasicFiniteNumber(value);

  if (!isBasicLengthUnit(fromUnit) || !isBasicLengthUnit(toUnit)) {
    throw new RangeError("Unsupported length unit.");
  }

  const factor =
    BASIC_LENGTH_UNIT_FACTORS[fromUnit] / BASIC_LENGTH_UNIT_FACTORS[toUnit];

  return assertFiniteResult(value * factor);
}

export function toBasicMillimeters(value, unit = "mm") {
  return convertBasicLength(value, unit, "mm");
}

export function fromBasicMillimeters(value, unit = "mm") {
  return convertBasicLength(value, "mm", unit);
}

/* =========================================================
   SECTION 12 — ANGLE CONVERSIONS
   ========================================================= */

export function basicDegreesToRadians(value) {
  assertBasicFiniteNumber(value);

  return assertFiniteResult(value * BASIC_MATH_CONSTANTS.DEG_TO_RAD);
}

export function basicRadiansToDegrees(value) {
  assertBasicFiniteNumber(value);

  return assertFiniteResult(value * BASIC_MATH_CONSTANTS.RAD_TO_DEG);
}

export function convertBasicAngle(value, fromUnit, toUnit) {
  assertBasicFiniteNumber(value);

  if (!["deg", "rad"].includes(fromUnit) || !["deg", "rad"].includes(toUnit)) {
    throw new RangeError("Unsupported angle unit.");
  }

  if (fromUnit === toUnit) {
    return value;
  }

  return fromUnit === "deg"
    ? basicDegreesToRadians(value)
    : basicRadiansToDegrees(value);
}

export function toBasicRadians(value, unit = "rad") {
  return convertBasicAngle(value, unit, "rad");
}

/* =========================================================
   SECTION 13 — ANGLE NORMALIZATION
   ========================================================= */

/**
 * Returns an angle in [0, 2π).
 */

export function normalizeBasicUnsignedAngle(angle) {
  assertBasicFiniteNumber(angle, "angle");

  const fullTurn = BASIC_MATH_CONSTANTS.TWO_PI;

  let normalized = angle % fullTurn;

  if (normalized < 0) {
    normalized += fullTurn;
  }

  if (normalized >= fullTurn) {
    normalized = 0;
  }

  return Object.is(normalized, -0) ? 0 : normalized;
}

/**
 * Returns an angle in [-π, π).
 */

export function normalizeBasicSignedAngle(angle) {
  const normalized = normalizeBasicUnsignedAngle(angle);

  return normalized >= Math.PI
    ? normalized - BASIC_MATH_CONSTANTS.TWO_PI
    : normalized;
}

export function getBasicAngularDifference(first, second) {
  const firstAngle = normalizeBasicUnsignedAngle(first);

  const secondAngle = normalizeBasicUnsignedAngle(second);

  return normalizeBasicSignedAngle(secondAngle - firstAngle);
}

export function areBasicAnglesEqual(
  first,
  second,
  tolerance = BASIC_NUMERICAL_TOLERANCES.angular,
) {
  if (
    !isBasicFiniteNumber(first) ||
    !isBasicFiniteNumber(second) ||
    !isBasicNonNegativeNumber(tolerance)
  ) {
    return false;
  }

  return Math.abs(getBasicAngularDifference(first, second)) <= tolerance;
}

/* =========================================================
   SECTION 14 — DOMAIN LENGTH VALIDATION
   ========================================================= */

/**
 * Domain limits are explicitly supplied by callers.
 *
 * This prevents undocumented numeric limits from being
 * duplicated independently of basicToolsConfig.js.
 */

export function validateBasicLength(
  value,
  {
    unit = "mm",

    minimum = 0,

    maximum = Number.MAX_VALUE,

    allowZero = false,
  } = EMPTY_OBJECT,
) {
  try {
    const millimeters = toBasicMillimeters(value, unit);

    const valid =
      minimum >= 0 &&
      isBasicNumberInRange(
        millimeters,

        minimum,

        maximum,
      ) &&
      (allowZero || millimeters > 0);

    if (!valid) {
      return invalidResult(
        BASIC_VALIDATION_ERROR.INVALID_LENGTH,

        "Length is outside the permitted range.",
      );
    }

    return validResult(millimeters);
  } catch {
    return invalidResult(
      BASIC_VALIDATION_ERROR.INVALID_LENGTH,

      "Length or length unit is invalid.",
    );
  }
}

export function validateBasicRadius(value, options = EMPTY_OBJECT) {
  const result = validateBasicLength(value, {
    ...options,

    allowZero: false,
  });

  return result.valid
    ? result
    : invalidResult(
        BASIC_VALIDATION_ERROR.INVALID_RADIUS,

        "Radius must be positive and within configured limits.",
      );
}

/* =========================================================
   SECTION 15 — POINT AND VECTOR REPRESENTATION
   ========================================================= */

/**
 * Supported input representations:
 *
 * 2D:
 * [x, y]
 * { x, y }
 *
 * 3D:
 * [x, y, z]
 * { x, y, z }
 *
 * Canonical output:
 * Immutable numeric arrays.
 *
 * No Three.js Vector2 or Vector3 instances are created.
 */

function readBasicPoint(value, dimensions) {
  if (!POINT_DIMENSIONS.includes(dimensions)) {
    return null;
  }

  const result = [];

  if (Array.isArray(value)) {
    if (value.length !== dimensions) {
      return null;
    }

    for (let index = 0; index < dimensions; index += 1) {
      const component = getOwnDataValue(
        value,

        String(index),
      );

      if (!isBasicFiniteNumber(component)) {
        return null;
      }

      result.push(component);
    }

    return result;
  }

  if (!isBasicPlainObject(value)) {
    return null;
  }

  if (dimensions === 2 && hasOwn(value, "z")) {
    return null;
  }

  for (let index = 0; index < dimensions; index += 1) {
    const component = getOwnDataValue(
      value,

      AXIS_NAMES[index],
    );

    if (!isBasicFiniteNumber(component)) {
      return null;
    }

    result.push(component);
  }

  return result;
}

/* =========================================================
   SECTION 16 — POINT VALIDATION
   ========================================================= */

export function isBasicPoint2D(value) {
  return readBasicPoint(value, 2) !== null;
}

export function isBasicPoint3D(value) {
  return readBasicPoint(value, 3) !== null;
}

export function validateBasicPoint(
  value,
  dimensions = 3,
  { maximumAbsoluteCoordinate = Number.MAX_VALUE } = EMPTY_OBJECT,
) {
  const point = readBasicPoint(
    value,

    dimensions,
  );

  if (!point || !isBasicPositiveNumber(maximumAbsoluteCoordinate)) {
    return invalidResult(
      BASIC_VALIDATION_ERROR.INVALID_POINT,

      "Invalid point or coordinate limit.",
    );
  }

  if (
    point.some((coordinate) => Math.abs(coordinate) > maximumAbsoluteCoordinate)
  ) {
    return invalidResult(
      BASIC_VALIDATION_ERROR.INVALID_POINT,

      "Point exceeds the permitted coordinate range.",
    );
  }

  return validResult(freezePoint(point));
}

export function toBasicPoint2D(value) {
  const point = readBasicPoint(value, 2);

  if (!point) {
    throw new TypeError("Expected a finite 2D point.");
  }

  return freezePoint(point);
}

export function toBasicPoint3D(value) {
  const point = readBasicPoint(value, 3);

  if (!point) {
    throw new TypeError("Expected a finite 3D point.");
  }

  return freezePoint(point);
}

export function createBasicPoint2D(x, y) {
  return toBasicPoint2D([x, y]);
}

export function createBasicPoint3D(x, y, z) {
  return toBasicPoint3D([x, y, z]);
}

/* =========================================================
   SECTION 17 — VECTOR VALIDATION
   ========================================================= */

function resolveBasicVector(value, dimensions) {
  const vector = readBasicPoint(
    value,

    dimensions,
  );

  if (!vector) {
    throw new TypeError(`Expected a finite ${dimensions}D vector.`);
  }

  return vector;
}

export function validateBasicVector(
  value,
  dimensions = 3,
  {
    allowZero = true,

    tolerance = BASIC_NUMERICAL_TOLERANCES.absolute,
  } = EMPTY_OBJECT,
) {
  const vector = readBasicPoint(
    value,

    dimensions,
  );

  if (!vector || !isBasicNonNegativeNumber(tolerance)) {
    return invalidResult(
      BASIC_VALIDATION_ERROR.INVALID_VECTOR,

      "Invalid vector or tolerance.",
    );
  }

  const length = Math.hypot(...vector);

  if (!Number.isFinite(length)) {
    return invalidResult(
      BASIC_VALIDATION_ERROR.INVALID_VECTOR,

      "Vector magnitude exceeds numeric limits.",
    );
  }

  if (!allowZero && length <= tolerance) {
    return invalidResult(
      BASIC_VALIDATION_ERROR.INVALID_VECTOR,

      "Zero-length vector is not permitted.",
    );
  }

  return validResult(freezePoint(vector));
}

/* =========================================================
   SECTION 18 — VECTOR ADDITION
   ========================================================= */

export function addBasicVectors(first, second, dimensions = 3) {
  const a = resolveBasicVector(
    first,

    dimensions,
  );

  const b = resolveBasicVector(
    second,

    dimensions,
  );

  return assertFiniteVector(a.map((component, index) => component + b[index]));
}

/* =========================================================
   SECTION 19 — VECTOR SUBTRACTION
   ========================================================= */

export function subtractBasicVectors(first, second, dimensions = 3) {
  const a = resolveBasicVector(
    first,

    dimensions,
  );

  const b = resolveBasicVector(
    second,

    dimensions,
  );

  return assertFiniteVector(a.map((component, index) => component - b[index]));
}

/* =========================================================
   SECTION 20 — VECTOR SCALING
   ========================================================= */

export function scaleBasicVector(vector, scalar, dimensions = 3) {
  const values = resolveBasicVector(
    vector,

    dimensions,
  );

  assertBasicFiniteNumber(
    scalar,

    "scalar",
  );

  return assertFiniteVector(values.map((component) => component * scalar));
}

export function negateBasicVector(vector, dimensions = 3) {
  return scaleBasicVector(
    vector,

    -1,

    dimensions,
  );
}

/* =========================================================
   SECTION 21 — DOT PRODUCT
   ========================================================= */

export function dotBasicVectors(first, second, dimensions = 3) {
  const a = resolveBasicVector(
    first,

    dimensions,
  );

  const b = resolveBasicVector(
    second,

    dimensions,
  );

  return assertFiniteResult(
    a.reduce(
      (sum, component, index) => sum + component * b[index],

      0,
    ),
  );
}

/* =========================================================
   SECTION 22 — CROSS PRODUCT
   ========================================================= */

export function crossBasicVectors3D(first, second) {
  const [ax, ay, az] = resolveBasicVector(first, 3);

  const [bx, by, bz] = resolveBasicVector(second, 3);

  return assertFiniteVector([
    ay * bz - az * by,

    az * bx - ax * bz,

    ax * by - ay * bx,
  ]);
}

/**
 * Signed scalar cross product for 2D vectors.
 */

export function crossBasicVectors2D(first, second) {
  const [ax, ay] = resolveBasicVector(first, 2);

  const [bx, by] = resolveBasicVector(second, 2);

  return assertFiniteResult(ax * by - ay * bx);
}

/* =========================================================
   SECTION 23 — VECTOR MAGNITUDE
   ========================================================= */

export function getBasicVectorLength(vector, dimensions = 3) {
  const values = resolveBasicVector(
    vector,

    dimensions,
  );

  return assertFiniteResult(Math.hypot(...values));
}

export function getBasicVectorLengthSquared(vector, dimensions = 3) {
  return dotBasicVectors(
    vector,

    vector,

    dimensions,
  );
}

/* =========================================================
   SECTION 24 — VECTOR NORMALIZATION
   ========================================================= */

export function normalizeBasicVector(
  vector,
  dimensions = 3,
  tolerance = BASIC_NUMERICAL_TOLERANCES.absolute,
) {
  const values = resolveBasicVector(
    vector,

    dimensions,
  );

  if (!isBasicNonNegativeNumber(tolerance)) {
    throw new RangeError("Invalid normalization tolerance.");
  }

  const maximum = Math.max(...values.map(Math.abs));

  if (maximum === 0) {
    throw new RangeError("Cannot normalize a zero-length vector.");
  }

  /**
   * Scaling first avoids overflow in vector magnitude.
   */

  const scaled = values.map((component) => component / maximum);

  const scaledLength = Math.hypot(...scaled);

  if (maximum <= tolerance / scaledLength) {
    throw new RangeError("Vector magnitude is below tolerance.");
  }

  return assertFiniteVector(
    scaled.map((component) => component / scaledLength),
  );
}

export function tryNormalizeBasicVector(
  vector,
  dimensions = 3,
  tolerance = BASIC_NUMERICAL_TOLERANCES.absolute,
) {
  try {
    return validResult(
      normalizeBasicVector(
        vector,

        dimensions,

        tolerance,
      ),
    );
  } catch {
    return invalidResult(
      BASIC_VALIDATION_ERROR.INVALID_VECTOR,

      "Vector cannot be normalized.",
    );
  }
}

/* =========================================================
   SECTION 25 — VECTOR COMPARISON
   ========================================================= */

export function areBasicVectorsEqual(
  first,
  second,
  dimensions = 3,
  tolerance = EMPTY_OBJECT,
) {
  const a = readBasicPoint(
    first,

    dimensions,
  );

  const b = readBasicPoint(
    second,

    dimensions,
  );

  if (!a || !b) {
    return false;
  }

  return a.every((component, index) =>
    areBasicNumbersEqual(
      component,

      b[index],

      tolerance,
    ),
  );
}

export function areBasicVectorsParallel(
  first,
  second,
  dimensions = 3,
  tolerance = BASIC_NUMERICAL_TOLERANCES.angular,
) {
  if (!isBasicNonNegativeNumber(tolerance)) {
    return false;
  }

  try {
    const a = normalizeBasicVector(
      first,

      dimensions,
    );

    const b = normalizeBasicVector(
      second,

      dimensions,
    );

    const crossMagnitude =
      dimensions === 2
        ? Math.abs(crossBasicVectors2D(a, b))
        : getBasicVectorLength(
            crossBasicVectors3D(a, b),

            3,
          );

    return crossMagnitude <= tolerance;
  } catch {
    return false;
  }
}

export function areBasicVectorsPerpendicular(
  first,
  second,
  dimensions = 3,
  tolerance = BASIC_NUMERICAL_TOLERANCES.angular,
) {
  if (!isBasicNonNegativeNumber(tolerance)) {
    return false;
  }

  try {
    const a = normalizeBasicVector(
      first,

      dimensions,
    );

    const b = normalizeBasicVector(
      second,

      dimensions,
    );

    return Math.abs(dotBasicVectors(a, b, dimensions)) <= tolerance;
  } catch {
    return false;
  }
}

/* =========================================================
   SECTION 26 — VECTOR ANGLES
   ========================================================= */

export function getBasicAngleBetweenVectors(first, second, dimensions = 3) {
  const a = normalizeBasicVector(
    first,

    dimensions,
  );

  const b = normalizeBasicVector(
    second,

    dimensions,
  );

  const dot = clampBasicNumber(
    dotBasicVectors(a, b, dimensions),

    -1,

    1,
  );

  const crossMagnitude =
    dimensions === 2
      ? Math.abs(crossBasicVectors2D(a, b))
      : getBasicVectorLength(
          crossBasicVectors3D(a, b),

          3,
        );

  return Math.atan2(
    crossMagnitude,

    dot,
  );
}

export function getBasicSignedAngle2D(first, second) {
  const a = normalizeBasicVector(first, 2);

  const b = normalizeBasicVector(second, 2);

  return normalizeBasicSignedAngle(
    Math.atan2(
      crossBasicVectors2D(a, b),

      dotBasicVectors(a, b, 2),
    ),
  );
}

/* =========================================================
   SECTION 27 — DISTANCE CALCULATIONS
   ========================================================= */

export function getBasicDistance(first, second, dimensions = 3) {
  const difference = subtractBasicVectors(
    first,

    second,

    dimensions,
  );

  return getBasicVectorLength(
    difference,

    dimensions,
  );
}

export function getBasicDistanceSquared(first, second, dimensions = 3) {
  const difference = subtractBasicVectors(
    first,

    second,

    dimensions,
  );

  return getBasicVectorLengthSquared(
    difference,

    dimensions,
  );
}

export function getBasicDistance2D(first, second) {
  return getBasicDistance(
    first,

    second,

    2,
  );
}

export function getBasicDistance3D(first, second) {
  return getBasicDistance(
    first,

    second,

    3,
  );
}

/* =========================================================
   SECTION 28 — MIDPOINT CALCULATIONS
   ========================================================= */

export function getBasicMidpoint(first, second, dimensions = 3) {
  const a = resolveBasicVector(
    first,

    dimensions,
  );

  const b = resolveBasicVector(
    second,

    dimensions,
  );

  /**
   * Dividing before addition avoids unnecessary overflow.
   */

  return assertFiniteVector(
    a.map((component, index) => component / 2 + b[index] / 2),
  );
}

/* =========================================================
   SECTION 29 — LINEAR INTERPOLATION
   ========================================================= */

export function interpolateBasicNumber(
  first,
  second,
  factor,
  { clamp = false } = EMPTY_OBJECT,
) {
  assertBasicFiniteNumber(first, "first");

  assertBasicFiniteNumber(second, "second");

  assertBasicFiniteNumber(factor, "factor");

  const t = clamp ? clampBasicNumber(factor, 0, 1) : factor;

  if (t === 0) {
    return first;
  }

  if (t === 1) {
    return second;
  }

  return assertFiniteResult((1 - t) * first + t * second);
}

export function interpolateBasicPoint(
  first,
  second,
  factor,
  dimensions = 3,
  options = EMPTY_OBJECT,
) {
  const a = resolveBasicVector(
    first,

    dimensions,
  );

  const b = resolveBasicVector(
    second,

    dimensions,
  );

  return assertFiniteVector(
    a.map((component, index) =>
      interpolateBasicNumber(
        component,

        b[index],

        factor,

        options,
      ),
    ),
  );
}

/* =========================================================
   SECTION 30 — VECTOR PROJECTION
   ========================================================= */

export function projectBasicVector(vector, target, dimensions = 3) {
  const direction = normalizeBasicVector(
    target,

    dimensions,
  );

  const magnitude = dotBasicVectors(
    vector,

    direction,

    dimensions,
  );

  return scaleBasicVector(
    direction,

    magnitude,

    dimensions,
  );
}

export function rejectBasicVector(vector, target, dimensions = 3) {
  return subtractBasicVectors(
    vector,

    projectBasicVector(
      vector,

      target,

      dimensions,
    ),

    dimensions,
  );
}

/* =========================================================
   SECTION 31 — CLOSEST POINT ON LINE SEGMENT
   ========================================================= */

export function getBasicClosestPointOnSegment(
  point,
  start,
  end,
  dimensions = 3,
  tolerance = BASIC_NUMERICAL_TOLERANCES.absolute,
) {
  if (!isBasicNonNegativeNumber(tolerance)) {
    throw new RangeError("Invalid segment tolerance.");
  }

  const a = resolveBasicVector(
    start,

    dimensions,
  );

  const b = resolveBasicVector(
    end,

    dimensions,
  );

  const p = resolveBasicVector(
    point,

    dimensions,
  );

  const direction = subtractBasicVectors(
    b,

    a,

    dimensions,
  );

  const length = getBasicVectorLength(
    direction,

    dimensions,
  );

  if (length <= tolerance) {
    return Object.freeze({
      point: freezePoint(a),

      factor: 0,

      distance: getBasicDistance(
        p,

        a,

        dimensions,
      ),

      degenerate: true,
    });
  }

  const unitDirection = normalizeBasicVector(
    direction,

    dimensions,

    0,
  );

  const offset = subtractBasicVectors(
    p,

    a,

    dimensions,
  );

  const projectedLength = dotBasicVectors(
    offset,

    unitDirection,

    dimensions,
  );

  const factor =
    projectedLength <= 0
      ? 0
      : projectedLength >= length
        ? 1
        : projectedLength / length;

  const closest = interpolateBasicPoint(
    a,

    b,

    factor,

    dimensions,
  );

  return Object.freeze({
    point: closest,

    factor,

    distance: getBasicDistance(
      p,

      closest,

      dimensions,
    ),

    degenerate: false,
  });
}

/* =========================================================
   SECTION 32 — GRID INCREMENT ROUNDING
   ========================================================= */

/**
 * Mathematical rounding only.
 *
 * This is not the Phase 5 snapping engine.
 */

export function roundBasicToIncrement(value, increment, origin = 0) {
  assertBasicFiniteNumber(value);

  assertBasicFiniteNumber(origin, "origin");

  if (!isBasicPositiveNumber(increment)) {
    throw new RangeError("Increment must be positive and finite.");
  }

  const offset = assertFiniteResult(value - origin);

  const quotient = assertFiniteResult(offset / increment);

  /**
   * Symmetric half-away-from-zero rounding.
   */

  const rounded = Math.sign(quotient) * Math.round(Math.abs(quotient));

  return assertFiniteResult(origin + rounded * increment);
}

/* =========================================================
   SECTION 33 — CONSTRUCTION PLANE FRAME
   ========================================================= */

/**
 * A construction plane is represented by:
 *
 * origin: World-space origin.
 * uAxis: Local horizontal direction.
 * vAxis: Local vertical direction.
 * normal: Right-handed plane normal.
 *
 * All axes must be orthonormal.
 *
 * uAxis × vAxis = normal.
 */

export function createBasicPlaneFrame({
  origin = [0, 0, 0],

  uAxis,

  vAxis,

  normal,

  tolerance = BASIC_NUMERICAL_TOLERANCES.angular,
} = EMPTY_OBJECT) {
  if (!isBasicPositiveNumber(tolerance) || tolerance >= 1) {
    throw new RangeError("Invalid plane-frame tolerance.");
  }

  const planeOrigin = toBasicPoint3D(origin);

  const u = normalizeBasicVector(
    uAxis,

    3,
  );

  const v = normalizeBasicVector(
    vAxis,

    3,
  );

  if (Math.abs(dotBasicVectors(u, v)) > tolerance) {
    throw new RangeError("Construction plane axes must be perpendicular.");
  }

  /**
   * Re-orthogonalize the frame after validating the
   * supplied axes to reduce accumulated numeric error.
   */

  const calculatedNormal = normalizeBasicVector(
    crossBasicVectors3D(u, v),

    3,
  );

  const correctedV = normalizeBasicVector(
    crossBasicVectors3D(
      calculatedNormal,

      u,
    ),

    3,
  );

  if (normal !== undefined) {
    const suppliedNormal = normalizeBasicVector(normal, 3);

    const normalDifference = getBasicDistance3D(
      suppliedNormal,

      calculatedNormal,
    );

    if (normalDifference > tolerance) {
      throw new RangeError(
        "Plane normal does not match right-handed orientation.",
      );
    }
  }

  return Object.freeze({
    origin: planeOrigin,

    uAxis: u,

    vAxis: correctedV,

    normal: calculatedNormal,
  });
}

/* =========================================================
   SECTION 34 — CONFIGURED CONSTRUCTION PLANES
   ========================================================= */

/**
 * Explicit adapter for the plane-definition contract.
 *
 * Supported aliases:
 * uAxis / xAxis / axisU / u
 * vAxis / yAxis / axisV / v
 *
 * No default XY, XZ or YZ orientation is silently
 * substituted when configuration is incomplete.
 */

function readFirstDefinedValue(object, keys) {
  for (const key of keys) {
    const value = getOwnDataValue(
      object,

      key,
    );

    if (value !== undefined) {
      return value;
    }
  }

  return undefined;
}

export function getBasicConfiguredPlaneFrame(
  planeId = BASIC_TOOLS_COORDINATES.defaultPlane,
  origin,
) {
  if (!isBasicConstructionPlane(planeId)) {
    throw new RangeError("Unknown construction plane identifier.");
  }

  const definition = getBasicConstructionPlaneDefinition(planeId);

  if (!isBasicPlainObject(definition)) {
    throw new TypeError("Construction plane definition is unavailable.");
  }

  const uAxis = readFirstDefinedValue(
    definition,

    ["uAxis", "xAxis", "axisU", "u"],
  );

  const vAxis = readFirstDefinedValue(
    definition,

    ["vAxis", "yAxis", "axisV", "v"],
  );

  const normal = getOwnDataValue(
    definition,

    "normal",
  );

  const configuredOrigin = getOwnDataValue(
    definition,

    "origin",
  );

  if (uAxis === undefined || vAxis === undefined) {
    throw new TypeError("Configured plane axes require an explicit adapter.");
  }

  const frame = createBasicPlaneFrame({
    origin: origin ?? configuredOrigin ?? [0, 0, 0],

    uAxis,

    vAxis,

    normal,
  });

  return Object.freeze({
    planeId,

    ...frame,
  });
}

/* =========================================================
   SECTION 35 — PLANE FRAME VALIDATION
   ========================================================= */

export function validateBasicPlaneFrame(frame) {
  if (!isBasicPlainObject(frame)) {
    return invalidResult(
      BASIC_VALIDATION_ERROR.INVALID_PLANE,

      "Plane frame must be a plain object.",
    );
  }

  try {
    const origin = getOwnDataValue(
      frame,

      "origin",
    );

    const uAxis = getOwnDataValue(
      frame,

      "uAxis",
    );

    const vAxis = getOwnDataValue(
      frame,

      "vAxis",
    );

    const normal = getOwnDataValue(
      frame,

      "normal",
    );

    if (origin === undefined || normal === undefined) {
      throw new TypeError("Plane frame is incomplete.");
    }

    return validResult(
      createBasicPlaneFrame({
        origin,

        uAxis,

        vAxis,

        normal,
      }),
    );
  } catch (error) {
    return invalidResult(
      BASIC_VALIDATION_ERROR.INVALID_PLANE,

      error instanceof Error
        ? error.message
        : "Invalid construction plane frame.",
    );
  }
}

function requireBasicPlaneFrame(frame) {
  const result = validateBasicPlaneFrame(frame);

  if (!result.valid) {
    throw new TypeError(result.message);
  }

  return result.value;
}

/* =========================================================
   SECTION 36 — LOCAL TO WORLD CONVERSION
   ========================================================= */

/**
 * world = origin + u * U + v * V + w * N
 *
 * A 2D local point uses w = 0.
 * A 3D local point includes signed normal displacement.
 */

export function basicLocalToWorld(localPoint, frame) {
  const plane = requireBasicPlaneFrame(frame);

  const local2D = readBasicPoint(
    localPoint,

    2,
  );

  const local3D = local2D ? [...local2D, 0] : readBasicPoint(localPoint, 3);

  if (!local3D) {
    throw new TypeError("Expected a finite local 2D or 3D point.");
  }

  const [u, v, w] = local3D;

  return assertFiniteVector(
    plane.origin.map(
      (component, index) =>
        component +
        u * plane.uAxis[index] +
        v * plane.vAxis[index] +
        w * plane.normal[index],
    ),
  );
}

/* =========================================================
   SECTION 37 — WORLD TO LOCAL CONVERSION
   ========================================================= */

export function basicWorldToLocal(worldPoint, frame) {
  const plane = requireBasicPlaneFrame(frame);

  const point = toBasicPoint3D(worldPoint);

  const offset = subtractBasicVectors(
    point,

    plane.origin,
  );

  return assertFiniteVector([
    dotBasicVectors(
      offset,

      plane.uAxis,
    ),

    dotBasicVectors(
      offset,

      plane.vAxis,
    ),

    dotBasicVectors(
      offset,

      plane.normal,
    ),
  ]);
}

/* =========================================================
   SECTION 38 — CONSTRUCTION PLANE PROJECTION
   ========================================================= */

export function projectBasicPointToPlane(worldPoint, frame) {
  const local = basicWorldToLocal(
    worldPoint,

    frame,
  );

  const localPoint = freezePoint([local[0], local[1]]);

  const projectedPoint = basicLocalToWorld(
    localPoint,

    frame,
  );

  return Object.freeze({
    worldPoint: projectedPoint,

    localPoint,

    signedDistance: local[2],

    distance: Math.abs(local[2]),
  });
}

export function getBasicPointPlaneDistance(worldPoint, frame) {
  return Math.abs(
    basicWorldToLocal(
      worldPoint,

      frame,
    )[2],
  );
}

export function isBasicPointOnPlane(
  worldPoint,
  frame,
  tolerance = BASIC_NUMERICAL_TOLERANCES.absolute,
) {
  if (!isBasicNonNegativeNumber(tolerance)) {
    return false;
  }

  try {
    return (
      getBasicPointPlaneDistance(
        worldPoint,

        frame,
      ) <= tolerance
    );
  } catch {
    return false;
  }
}

/* =========================================================
   SECTION 39 — RAY AND PLANE INTERSECTION
   ========================================================= */

/**
 * Mathematical ray-plane intersection.
 *
 * No browser pointer events, camera objects or
 * Three.js Raycaster instances are used.
 */

export function intersectBasicRayWithPlane(
  rayOrigin,
  rayDirection,
  frame,
  {
    allowBehindOrigin = false,

    tolerance = BASIC_NUMERICAL_TOLERANCES.angular,
  } = EMPTY_OBJECT,
) {
  if (!isBasicPositiveNumber(tolerance) || tolerance >= 1) {
    throw new RangeError("Invalid intersection tolerance.");
  }

  const plane = requireBasicPlaneFrame(frame);

  const origin = toBasicPoint3D(rayOrigin);

  const direction = normalizeBasicVector(
    rayDirection,

    3,
  );

  const denominator = dotBasicVectors(
    direction,

    plane.normal,
  );

  if (Math.abs(denominator) <= tolerance) {
    return Object.freeze({
      intersects: false,

      reason: "parallel-or-coplanar",

      point: null,

      distance: null,
    });
  }

  const offset = subtractBasicVectors(
    plane.origin,

    origin,
  );

  const distance = assertFiniteResult(
    dotBasicVectors(
      offset,

      plane.normal,
    ) / denominator,
  );

  if (distance < 0 && !allowBehindOrigin) {
    return Object.freeze({
      intersects: false,

      reason: "behind-origin",

      point: null,

      distance: null,
    });
  }

  const point = addBasicVectors(
    origin,

    scaleBasicVector(
      direction,

      distance,
    ),
  );

  return Object.freeze({
    intersects: true,

    reason: null,

    point,

    localPoint: freezePoint(
      basicWorldToLocal(
        point,

        plane,
      ).slice(0, 2),
    ),

    distance,
  });
}

/* =========================================================
   SECTION 40 — POINT COLLECTION VALIDATION
   ========================================================= */

export function validateBasicPointCollection(
  points,
  {
    dimensions = 3,

    minimumCount = 0,

    maximumCount = BASIC_UTILITY_SAFETY_LIMITS.maximumPointCount,

    maximumAbsoluteCoordinate = Number.MAX_VALUE,
  } = EMPTY_OBJECT,
) {
  if (
    !Array.isArray(points) ||
    !POINT_DIMENSIONS.includes(dimensions) ||
    !Number.isSafeInteger(minimumCount) ||
    minimumCount < 0 ||
    !Number.isSafeInteger(maximumCount) ||
    maximumCount < minimumCount ||
    maximumCount > BASIC_UTILITY_SAFETY_LIMITS.maximumPointCount
  ) {
    return invalidResult(
      BASIC_VALIDATION_ERROR.INVALID_POINT,

      "Invalid point collection or collection limits.",
    );
  }

  if (points.length < minimumCount || points.length > maximumCount) {
    return invalidResult(
      BASIC_VALIDATION_ERROR.ENTITY_LIMIT_EXCEEDED,

      "Point collection exceeds permitted limits.",
    );
  }

  const normalized = [];

  for (let index = 0; index < points.length; index += 1) {
    const point = getOwnDataValue(
      points,

      String(index),
    );

    const result = validateBasicPoint(
      point,

      dimensions,

      {
        maximumAbsoluteCoordinate,
      },
    );

    if (!result.valid) {
      return invalidResult(
        BASIC_VALIDATION_ERROR.INVALID_POINT,

        `Invalid point at index ${index}.`,

        [
          {
            index,

            message: result.message,
          },
        ],
      );
    }

    normalized.push(result.value);
  }

  return validResult(freezeArray(normalized));
}

function requireBasicPointCollection(points, options) {
  const result = validateBasicPointCollection(
    points,

    options,
  );

  if (!result.valid) {
    throw new TypeError(result.message);
  }

  return result.value;
}

/* =========================================================
   SECTION 41 — BOUNDING BOX CREATION
   ========================================================= */

export function createBasicBoundingBox(points, dimensions = 3) {
  const normalized = requireBasicPointCollection(
    points,

    {
      dimensions,

      minimumCount: 1,
    },
  );

  const minimum = [...normalized[0]];

  const maximum = [...normalized[0]];

  for (const point of normalized) {
    for (let axis = 0; axis < dimensions; axis += 1) {
      minimum[axis] = Math.min(
        minimum[axis],

        point[axis],
      );

      maximum[axis] = Math.max(
        maximum[axis],

        point[axis],
      );
    }
  }

  const min = freezePoint(minimum);

  const max = freezePoint(maximum);

  return Object.freeze({
    dimensions,

    min,

    max,

    center: getBasicMidpoint(
      min,

      max,

      dimensions,
    ),

    size: subtractBasicVectors(
      max,

      min,

      dimensions,
    ),
  });
}

/* =========================================================
   SECTION 42 — BOUNDING BOX VALIDATION
   ========================================================= */

export function validateBasicBoundingBox(box) {
  if (!isBasicPlainObject(box)) {
    return invalidResult(
      BASIC_VALIDATION_ERROR.INVALID_PAYLOAD,

      "Bounding box must be a plain object.",
    );
  }

  const dimensions = getOwnDataValue(
    box,

    "dimensions",
  );

  if (!POINT_DIMENSIONS.includes(dimensions)) {
    return invalidResult(
      BASIC_VALIDATION_ERROR.INVALID_PAYLOAD,

      "Invalid bounding box dimensions.",
    );
  }

  const minimum = readBasicPoint(
    getOwnDataValue(box, "min"),

    dimensions,
  );

  const maximum = readBasicPoint(
    getOwnDataValue(box, "max"),

    dimensions,
  );

  if (
    !minimum ||
    !maximum ||
    minimum.some((value, index) => value > maximum[index])
  ) {
    return invalidResult(
      BASIC_VALIDATION_ERROR.INVALID_PAYLOAD,

      "Invalid bounding box extents.",
    );
  }

  try {
    return validResult(
      createBasicBoundingBox(
        [minimum, maximum],

        dimensions,
      ),
    );
  } catch {
    return invalidResult(
      BASIC_VALIDATION_ERROR.INVALID_PAYLOAD,

      "Bounding box exceeds numeric limits.",
    );
  }
}

function requireBasicBoundingBox(box) {
  const result = validateBasicBoundingBox(box);

  if (!result.valid) {
    throw new TypeError(result.message);
  }

  return result.value;
}

/* =========================================================
   SECTION 43 — BOUNDING BOX OPERATIONS
   ========================================================= */

export function mergeBasicBoundingBoxes(first, second) {
  const a = requireBasicBoundingBox(first);

  const b = requireBasicBoundingBox(second);

  if (a.dimensions !== b.dimensions) {
    throw new RangeError("Bounding box dimensions must match.");
  }

  return createBasicBoundingBox(
    [a.min, a.max, b.min, b.max],

    a.dimensions,
  );
}

export function expandBasicBoundingBox(box, padding) {
  const bounds = requireBasicBoundingBox(box);

  if (!isBasicNonNegativeNumber(padding)) {
    throw new RangeError("Bounding box padding must be non-negative.");
  }

  return createBasicBoundingBox(
    [
      bounds.min.map((value) => value - padding),

      bounds.max.map((value) => value + padding),
    ],

    bounds.dimensions,
  );
}

export function doesBasicBoundingBoxContainPoint(box, point, tolerance = 0) {
  if (!isBasicNonNegativeNumber(tolerance)) {
    return false;
  }

  try {
    const bounds = requireBasicBoundingBox(box);

    const values = readBasicPoint(
      point,

      bounds.dimensions,
    );

    if (!values) {
      return false;
    }

    return values.every(
      (value, index) =>
        value >= bounds.min[index] - tolerance &&
        value <= bounds.max[index] + tolerance,
    );
  } catch {
    return false;
  }
}

export function doBasicBoundingBoxesIntersect(first, second, tolerance = 0) {
  if (!isBasicNonNegativeNumber(tolerance)) {
    return false;
  }

  try {
    const a = requireBasicBoundingBox(first);

    const b = requireBasicBoundingBox(second);

    if (a.dimensions !== b.dimensions) {
      return false;
    }

    return a.min.every(
      (minimum, index) =>
        minimum <= b.max[index] + tolerance &&
        a.max[index] >= b.min[index] - tolerance,
    );
  } catch {
    return false;
  }
}

/* =========================================================
   SECTION 44 — BOUNDING BOX MEASUREMENTS
   ========================================================= */

export function getBasicBoundingBoxDiagonal(box) {
  const bounds = requireBasicBoundingBox(box);

  return getBasicVectorLength(
    bounds.size,

    bounds.dimensions,
  );
}

export function getBasicBoundingBoxMeasure(box) {
  const bounds = requireBasicBoundingBox(box);

  if (bounds.size.includes(0)) {
    return 0;
  }

  return assertFiniteResult(
    bounds.size.reduce(
      (result, size) => result * size,

      1,
    ),
  );
}

/**
 * 2D result: bounding rectangle area.
 * 3D result: bounding box volume.
 *
 * These are not actual entity area or solid volume.
 */

/* =========================================================
   SECTION 45 — POINT EQUALITY
   ========================================================= */

/**
 * Point equality uses absolute Euclidean distance.
 *
 * Relative numeric tolerance is deliberately not used
 * for duplicate-point detection because it can merge
 * distant points at large world coordinates.
 */

export function areBasicPointsEqual(
  first,
  second,
  dimensions = 3,
  tolerance = BASIC_NUMERICAL_TOLERANCES.absolute,
) {
  if (!isBasicNonNegativeNumber(tolerance)) {
    return false;
  }

  try {
    return (
      getBasicDistance(
        first,

        second,

        dimensions,
      ) <= tolerance
    );
  } catch {
    return false;
  }
}

/* =========================================================
   SECTION 46 — DUPLICATE POINT DETECTION
   ========================================================= */

/**
 * Spatial hashing reduces unnecessary comparisons.
 *
 * If a coordinate cannot be safely quantized,
 * the function falls back to bounded linear comparison.
 *
 * The comparison budget prevents unbounded work.
 */

export function findBasicDuplicatePoints(
  points,
  {
    dimensions = 3,

    tolerance = BASIC_NUMERICAL_TOLERANCES.absolute,

    maximumComparisons = 1000000,
  } = EMPTY_OBJECT,
) {
  if (
    !isBasicNonNegativeNumber(tolerance) ||
    !Number.isSafeInteger(maximumComparisons) ||
    maximumComparisons <= 0
  ) {
    throw new RangeError("Invalid duplicate-point detection options.");
  }

  const normalized = requireBasicPointCollection(
    points,

    {
      dimensions,
    },
  );

  const duplicates = [];

  const uniqueIndexes = [];

  const buckets = new Map();

  let comparisons = 0;

  function compare(firstIndex, secondIndex) {
    comparisons += 1;

    if (comparisons > maximumComparisons) {
      throw new RangeError("Duplicate-point comparison budget exceeded.");
    }

    return areBasicPointsEqual(
      normalized[firstIndex],

      normalized[secondIndex],

      dimensions,

      tolerance,
    );
  }

  function getCell(point) {
    if (tolerance === 0) {
      return null;
    }

    const cell = point.map((coordinate) => Math.floor(coordinate / tolerance));

    return cell.every(
      (value) =>
        Number.isSafeInteger(value) &&
        Math.abs(value) < Number.MAX_SAFE_INTEGER - 2,
    )
      ? cell
      : null;
  }

  function getNeighborKeys(cell) {
    let combinations = [[]];

    for (const coordinate of cell) {
      combinations = combinations.flatMap((prefix) =>
        [-1, 0, 1].map((offset) => [...prefix, coordinate + offset]),
      );
    }

    return combinations.map((coordinates) => coordinates.join(","));
  }

  const cells = normalized.map(getCell);

  const useSpatialHash = tolerance > 0 && cells.every((cell) => cell !== null);

  const exactPoints = new Map();

  for (let index = 0; index < normalized.length; index += 1) {
    const point = normalized[index];

    let duplicateOf = null;

    if (tolerance === 0) {
      const key = JSON.stringify(point);

      duplicateOf = exactPoints.get(key) ?? null;

      if (duplicateOf === null) {
        exactPoints.set(key, index);
      }
    } else if (useSpatialHash) {
      const cell = cells[index];

      const candidates = [];

      for (const key of getNeighborKeys(cell)) {
        candidates.push(...(buckets.get(key) ?? []));
      }

      /**
       * Stable ordering ensures the earliest retained
       * point is selected as the duplicate reference.
       */

      candidates.sort((a, b) => a - b);

      for (const candidate of candidates) {
        if (compare(index, candidate)) {
          duplicateOf = candidate;

          break;
        }
      }

      if (duplicateOf === null) {
        const key = cell.join(",");

        const bucket = buckets.get(key) ?? [];

        bucket.push(index);

        buckets.set(key, bucket);
      }
    } else {
      for (const candidate of uniqueIndexes) {
        if (compare(index, candidate)) {
          duplicateOf = candidate;

          break;
        }
      }
    }

    if (duplicateOf === null) {
      uniqueIndexes.push(index);
    } else {
      duplicates.push(
        Object.freeze({
          index,

          duplicateOf,

          point,
        }),
      );
    }
  }

  return Object.freeze({
    total: normalized.length,

    uniqueCount: uniqueIndexes.length,

    duplicateCount: duplicates.length,

    duplicates: freezeArray(duplicates),

    uniqueIndexes: freezeArray(uniqueIndexes),

    uniquePoints: freezeArray(uniqueIndexes.map((index) => normalized[index])),

    comparisons,

    strategy:
      tolerance === 0
        ? "exact"
        : useSpatialHash
          ? "spatial-hash"
          : "bounded-linear",
  });
}

/* =========================================================
   SECTION 47 — DUPLICATE POINT REMOVAL
   ========================================================= */

export function removeBasicDuplicatePoints(points, options = EMPTY_OBJECT) {
  return findBasicDuplicatePoints(
    points,

    options,
  ).uniquePoints;
}

export function validateBasicUniquePoints(points, options = EMPTY_OBJECT) {
  try {
    const result = findBasicDuplicatePoints(
      points,

      options,
    );

    if (result.duplicateCount > 0) {
      return invalidResult(
        BASIC_VALIDATION_ERROR.DUPLICATE_POINT,

        "Duplicate points were detected.",

        result.duplicates,
      );
    }

    return validResult(result.uniquePoints);
  } catch (error) {
    return invalidResult(
      BASIC_VALIDATION_ERROR.INVALID_POINT,

      error instanceof Error
        ? error.message
        : "Point collection validation failed.",
    );
  }
}

/* =========================================================
   SECTION 48 — DEGENERATE LINE DETECTION
   ========================================================= */

export function isBasicDegenerateLine(
  start,
  end,
  dimensions = 3,
  tolerance = BASIC_NUMERICAL_TOLERANCES.absolute,
) {
  if (!isBasicNonNegativeNumber(tolerance)) {
    throw new RangeError("Invalid line tolerance.");
  }

  return (
    getBasicDistance(
      start,

      end,

      dimensions,
    ) <= tolerance
  );
}

export function validateBasicLineGeometry(
  start,
  end,
  {
    dimensions = 3,

    minimumLength = BASIC_NUMERICAL_TOLERANCES.absolute,

    maximumLength = Number.MAX_VALUE,
  } = EMPTY_OBJECT,
) {
  try {
    const a = resolveBasicVector(
      start,

      dimensions,
    );

    const b = resolveBasicVector(
      end,

      dimensions,
    );

    const length = getBasicDistance(
      a,

      b,

      dimensions,
    );

    if (
      !isBasicNonNegativeNumber(minimumLength) ||
      !isBasicPositiveNumber(maximumLength) ||
      minimumLength > maximumLength
    ) {
      return invalidResult(
        BASIC_VALIDATION_ERROR.INVALID_LENGTH,

        "Invalid line-length limits.",
      );
    }

    if (length <= minimumLength) {
      return invalidResult(
        BASIC_VALIDATION_ERROR.ZERO_LENGTH_ENTITY,

        "Line is zero-length or below minimum length.",
      );
    }

    if (length > maximumLength) {
      return invalidResult(
        BASIC_VALIDATION_ERROR.INVALID_LENGTH,

        "Line exceeds maximum length.",
      );
    }

    return validResult(
      Object.freeze({
        start: freezePoint(a),

        end: freezePoint(b),

        length,
      }),
    );
  } catch {
    return invalidResult(
      BASIC_VALIDATION_ERROR.INVALID_POINT,

      "Invalid line endpoints.",
    );
  }
}

/* =========================================================
   SECTION 49 — COLLINEARITY DETECTION
   ========================================================= */

export function areBasicPointsCollinear(
  first,
  second,
  third,
  dimensions = 3,
  tolerance = BASIC_NUMERICAL_TOLERANCES.absolute,
) {
  if (!isBasicNonNegativeNumber(tolerance)) {
    throw new RangeError("Invalid collinearity tolerance.");
  }

  const a = resolveBasicVector(
    first,

    dimensions,
  );

  const b = resolveBasicVector(
    second,

    dimensions,
  );

  const c = resolveBasicVector(
    third,

    dimensions,
  );

  const ab = subtractBasicVectors(
    b,

    a,

    dimensions,
  );

  const ac = subtractBasicVectors(
    c,

    a,

    dimensions,
  );

  const lengthAB = getBasicVectorLength(
    ab,

    dimensions,
  );

  const lengthAC = getBasicVectorLength(
    ac,

    dimensions,
  );

  if (lengthAB <= tolerance || lengthAC <= tolerance) {
    return true;
  }

  const direction = normalizeBasicVector(
    ab,

    dimensions,

    0,
  );

  const perpendicular = rejectBasicVector(
    ac,

    direction,

    dimensions,
  );

  return (
    getBasicVectorLength(
      perpendicular,

      dimensions,
    ) <= tolerance
  );
}

/* =========================================================
   SECTION 50 — TRIANGLE AREA
   ========================================================= */

export function getBasicTriangleArea(first, second, third, dimensions = 3) {
  const ab = subtractBasicVectors(
    second,

    first,

    dimensions,
  );

  const ac = subtractBasicVectors(
    third,

    first,

    dimensions,
  );

  if (dimensions === 2) {
    return assertFiniteResult(Math.abs(crossBasicVectors2D(ab, ac)) / 2);
  }

  return assertFiniteResult(
    getBasicVectorLength(crossBasicVectors3D(ab, ac)) / 2,
  );
}

export function isBasicDegenerateTriangle(
  first,
  second,
  third,
  dimensions = 3,
  tolerance = BASIC_NUMERICAL_TOLERANCES.absolute,
) {
  return (
    areBasicPointsEqual(
      first,

      second,

      dimensions,

      tolerance,
    ) ||
    areBasicPointsEqual(
      second,

      third,

      dimensions,

      tolerance,
    ) ||
    areBasicPointsEqual(
      third,

      first,

      dimensions,

      tolerance,
    ) ||
    areBasicPointsCollinear(
      first,

      second,

      third,

      dimensions,

      tolerance,
    )
  );
}

/* =========================================================
   SECTION 51 — PLANARITY VALIDATION
   ========================================================= */

export function validateBasicCoplanarPoints(
  points,
  frame,
  tolerance = BASIC_NUMERICAL_TOLERANCES.absolute,
) {
  if (!isBasicNonNegativeNumber(tolerance)) {
    return invalidResult(
      BASIC_VALIDATION_ERROR.INVALID_PLANE,

      "Invalid planarity tolerance.",
    );
  }

  try {
    const plane = requireBasicPlaneFrame(frame);

    const normalized = requireBasicPointCollection(
      points,

      {
        dimensions: 3,

        minimumCount: 1,
      },
    );

    const violations = [];

    let maximumDistance = 0;

    for (let index = 0; index < normalized.length; index += 1) {
      const distance = getBasicPointPlaneDistance(
        normalized[index],

        plane,
      );

      maximumDistance = Math.max(
        maximumDistance,

        distance,
      );

      if (distance > tolerance) {
        violations.push({
          index,

          distance,
        });
      }
    }

    if (violations.length > 0) {
      return invalidResult(
        BASIC_VALIDATION_ERROR.NON_PLANAR_ENTITY,

        "Points do not lie on the construction plane.",

        violations,
      );
    }

    return validResult(
      Object.freeze({
        points: normalized,

        maximumDistance,
      }),
    );
  } catch {
    return invalidResult(
      BASIC_VALIDATION_ERROR.INVALID_PLANE,

      "Unable to validate point planarity.",
    );
  }
}

/* =========================================================
   SECTION 52 — POLYLINE LENGTH
   ========================================================= */

export function getBasicPolylineLength(
  points,
  {
    dimensions = 3,

    closed = false,
  } = EMPTY_OBJECT,
) {
  const normalized = requireBasicPointCollection(
    points,

    {
      dimensions,

      minimumCount: closed ? 3 : 2,
    },
  );

  let length = 0;

  for (let index = 1; index < normalized.length; index += 1) {
    length = assertFiniteResult(
      length +
        getBasicDistance(
          normalized[index - 1],

          normalized[index],

          dimensions,
        ),
    );
  }

  if (closed) {
    length = assertFiniteResult(
      length +
        getBasicDistance(
          normalized[normalized.length - 1],

          normalized[0],

          dimensions,
        ),
    );
  }

  return length;
}

/* =========================================================
   SECTION 53 — POLYLINE DEGENERACY VALIDATION
   ========================================================= */

export function validateBasicPolylineGeometry(
  points,
  {
    dimensions = 3,

    closed = false,

    tolerance = BASIC_NUMERICAL_TOLERANCES.absolute,

    maximumCount = BASIC_UTILITY_SAFETY_LIMITS.maximumPointCount,
  } = EMPTY_OBJECT,
) {
  if (!isBasicNonNegativeNumber(tolerance)) {
    return invalidResult(
      BASIC_VALIDATION_ERROR.INVALID_LENGTH,

      "Invalid polyline tolerance.",
    );
  }

  const result = validateBasicPointCollection(
    points,

    {
      dimensions,

      minimumCount: closed ? 3 : 2,

      maximumCount,
    },
  );

  if (!result.valid) {
    return result;
  }

  const normalized = [...result.value];

  /**
   * Closed profiles use implicit closure.
   *
   * An explicitly repeated closing point is removed
   * without mutating the caller's original array.
   */

  if (
    closed &&
    areBasicPointsEqual(
      normalized[0],

      normalized[normalized.length - 1],

      dimensions,

      tolerance,
    )
  ) {
    normalized.pop();
  }

  if (normalized.length < (closed ? 3 : 2)) {
    return invalidResult(
      BASIC_VALIDATION_ERROR.ZERO_LENGTH_ENTITY,

      "Insufficient distinct polyline points.",
    );
  }

  const segmentCount = closed ? normalized.length : normalized.length - 1;

  for (let index = 0; index < segmentCount; index += 1) {
    const next = (index + 1) % normalized.length;

    if (
      areBasicPointsEqual(
        normalized[index],

        normalized[next],

        dimensions,

        tolerance,
      )
    ) {
      return invalidResult(
        BASIC_VALIDATION_ERROR.ZERO_LENGTH_ENTITY,

        `Degenerate segment at index ${index}.`,
      );
    }
  }

  try {
    return validResult(
      Object.freeze({
        points: freezeArray(normalized),

        closed: closed === true,

        segmentCount,

        length: getBasicPolylineLength(
          normalized,

          {
            dimensions,

            closed,
          },
        ),
      }),
    );
  } catch {
    return invalidResult(
      BASIC_VALIDATION_ERROR.INVALID_LENGTH,

      "Polyline exceeds numeric limits.",
    );
  }
}

/* =========================================================
   SECTION 54 — POLYGON SIGNED AREA
   ========================================================= */

/**
 * Shoelace area for ordered 2D polygon points.
 *
 * Positive: counterclockwise.
 * Negative: clockwise.
 *
 * This function does not establish polygon simplicity,
 * topology validity or manufacturing suitability.
 */

export function getBasicPolygonSignedArea(points) {
  const normalized = requireBasicPointCollection(
    points,

    {
      dimensions: 2,

      minimumCount: 3,
    },
  );

  const origin = normalized[0];

  let sum = 0;

  let compensation = 0;

  /**
   * Translate around the first point to reduce
   * cancellation at large world coordinates.
   */

  for (let index = 1; index < normalized.length - 1; index += 1) {
    const a = subtractBasicVectors(
      normalized[index],

      origin,

      2,
    );

    const b = subtractBasicVectors(
      normalized[index + 1],

      origin,

      2,
    );

    const term = crossBasicVectors2D(a, b) - compensation;

    const next = assertFiniteResult(sum + term);

    compensation = next - sum - term;

    sum = next;
  }

  return assertFiniteResult(sum / 2);
}

export function getBasicPolygonArea(points) {
  return Math.abs(getBasicPolygonSignedArea(points));
}

export function getBasicPolygonOrientation(
  points,
  areaTolerance = BASIC_NUMERICAL_TOLERANCES.absolute ** 2,
) {
  if (!isBasicNonNegativeNumber(areaTolerance)) {
    throw new RangeError("Invalid polygon area tolerance.");
  }

  const area = getBasicPolygonSignedArea(points);

  if (Math.abs(area) <= areaTolerance) {
    return "degenerate";
  }

  return area > 0 ? "counterclockwise" : "clockwise";
}

/* =========================================================
   SECTION 55 — SAFE IDENTIFIER VALIDATION
   ========================================================= */

export function isBasicSafeIdentifier(value) {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= 128 &&
    !BLOCKED_KEYS.includes(value) &&
    /^[A-Za-z][A-Za-z0-9]*(?:[._-][A-Za-z0-9]+)*$/.test(value)
  );
}

export function validateBasicSafeIdentifier(value, group) {
  if (!isBasicSafeIdentifier(value)) {
    return invalidResult(
      BASIC_VALIDATION_ERROR.INVALID_IDENTIFIER,

      "Identifier format is invalid.",
    );
  }

  if (group !== undefined) {
    const result = validateBasicIdentifier(
      group,

      value,
    );

    if (!result.valid) {
      return invalidResult(
        result.code,

        result.message,
      );
    }
  }

  return validResult(value);
}

export function isBasicRegisteredIdentifier(group, value) {
  return (
    isBasicSafeIdentifier(value) &&
    isBasicConstantIdentifier(
      group,

      value,
    )
  );
}

/* =========================================================
   SECTION 56 — SERIALIZATION SAFETY OPTIONS
   ========================================================= */

function normalizeBasicPayloadLimits(options = EMPTY_OBJECT) {
  const defaults = BASIC_UTILITY_SAFETY_LIMITS;

  const limits = {};

  const keys = [
    "maximumTraversalDepth",

    "maximumTraversalNodes",

    "maximumArrayLength",

    "maximumObjectKeys",

    "maximumStringLength",

    "maximumPayloadBytes",

    "maximumValidationIssues",
  ];

  for (const key of keys) {
    const requested = getOwnDataValue(options, key);

    if (requested === undefined) {
      limits[key] = defaults[key];

      continue;
    }

    if (
      !Number.isSafeInteger(requested) ||
      requested <= 0 ||
      requested > defaults[key]
    ) {
      throw new RangeError(`Invalid payload safety limit: ${key}`);
    }

    limits[key] = requested;
  }

  return Object.freeze(limits);
}

/* =========================================================
   SECTION 57 — UTF-8 BYTE LENGTH
   ========================================================= */

export function getBasicUtf8ByteLength(value) {
  if (typeof value !== "string") {
    throw new TypeError("Expected a string.");
  }

  let bytes = 0;

  for (const character of value) {
    const codePoint = character.codePointAt(0);

    if (codePoint <= 0x7f) {
      bytes += 1;
    } else if (codePoint <= 0x7ff) {
      bytes += 2;
    } else if (codePoint <= 0xffff) {
      bytes += 3;
    } else {
      bytes += 4;
    }
  }

  return bytes;
}

/* =========================================================
   SECTION 58 — SERIALIZABLE PAYLOAD VALIDATION
   ========================================================= */

/**
 * Strict JSON-compatible payload validation.
 *
 * Rejects:
 * - Non-finite numbers.
 * - Undefined values.
 * - Functions.
 * - Symbols.
 * - BigInt.
 * - Circular references.
 * - Sparse arrays.
 * - Accessor properties.
 * - Non-enumerable custom properties.
 * - Symbol keys.
 * - Prototype-pollution keys.
 * - Custom class instances.
 * - Date, Map and Set instances.
 * - Typed arrays and ArrayBuffer.
 * - Three.js resource instances.
 * - Oversized payloads.
 *
 * The caller's original payload is never mutated.
 *
 * This is a data-contract validator, not a sandbox for
 * hostile JavaScript Proxy objects.
 */

export function validateBasicSerializablePayload(
  payload,
  options = EMPTY_OBJECT,
) {
  let limits;

  try {
    limits = normalizeBasicPayloadLimits(options);
  } catch (error) {
    return invalidResult(
      BASIC_VALIDATION_ERROR.INVALID_PAYLOAD,

      error.message,
    );
  }

  const issues = [];

  const ancestors = new WeakSet();

  let visitedNodes = 0;

  let estimatedBytes = 0;

  let complete = true;

  let budgetExceeded = false;

  let issueCount = 0;

  function addIssue(path, reason) {
    issueCount += 1;

    if (issues.length < limits.maximumValidationIssues) {
      issues.push(
        Object.freeze({
          path,

          reason,
        }),
      );
    }
  }

  function addBytes(bytes, path) {
    estimatedBytes += bytes;

    if (estimatedBytes > limits.maximumPayloadBytes) {
      complete = false;

      budgetExceeded = true;

      addIssue(
        path,

        "Payload byte limit exceeded.",
      );

      return false;
    }

    return true;
  }

  function visit(value, path, depth) {
    if (!complete) {
      return undefined;
    }

    visitedNodes += 1;

    if (visitedNodes > limits.maximumTraversalNodes) {
      complete = false;

      budgetExceeded = true;

      addIssue(
        path,

        "Traversal node limit exceeded.",
      );

      return undefined;
    }

    if (depth > limits.maximumTraversalDepth) {
      complete = false;

      budgetExceeded = true;

      addIssue(
        path,

        "Traversal depth limit exceeded.",
      );

      return undefined;
    }

    if (value === null) {
      addBytes(4, path);

      return null;
    }

    if (typeof value === "boolean") {
      addBytes(value ? 4 : 5, path);

      return value;
    }

    if (typeof value === "number") {
      if (!Number.isFinite(value)) {
        addIssue(
          path,

          "Non-finite number.",
        );

        return undefined;
      }

      const normalized = Object.is(value, -0) ? 0 : value;

      addBytes(
        JSON.stringify(normalized).length,

        path,
      );

      return normalized;
    }

    if (typeof value === "string") {
      if (value.length > limits.maximumStringLength) {
        budgetExceeded = true;

        addIssue(
          path,

          "String length limit exceeded.",
        );

        return undefined;
      }

      addBytes(
        getBasicUtf8ByteLength(JSON.stringify(value)),

        path,
      );

      return value;
    }

    if (typeof value !== "object") {
      addIssue(
        path,

        `Unsupported value type: ${typeof value}.`,
      );

      return undefined;
    }

    if (ancestors.has(value)) {
      addIssue(
        path,

        "Circular reference detected.",
      );

      return undefined;
    }

    const array = Array.isArray(value);

    if (!array && !isBasicPlainObject(value)) {
      addIssue(
        path,

        "Non-plain object is not serializable.",
      );

      return undefined;
    }

    if (array && Object.getPrototypeOf(value) !== Array.prototype) {
      addIssue(
        path,

        "Custom array prototype is not permitted.",
      );

      return undefined;
    }

    ancestors.add(value);

    try {
      if (array) {
        if (value.length > limits.maximumArrayLength) {
          budgetExceeded = true;

          addIssue(
            path,

            "Array length limit exceeded.",
          );

          return undefined;
        }

        const keys = Reflect.ownKeys(value);

        for (const key of keys) {
          if (key === "length") {
            continue;
          }

          if (
            typeof key !== "string" ||
            !/^(0|[1-9]\d*)$/.test(key) ||
            Number(key) >= value.length
          ) {
            addIssue(
              path,

              "Custom array property is not permitted.",
            );
          }
        }

        const result = [];

        if (!addBytes(2, path)) {
          return undefined;
        }

        for (let index = 0; index < value.length; index += 1) {
          if (!complete) {
            break;
          }

          const childPath = `${path}[${index}]`;

          const descriptor = Object.getOwnPropertyDescriptor(
            value,

            String(index),
          );

          if (
            !descriptor ||
            !hasOwn(descriptor, "value") ||
            !descriptor.enumerable
          ) {
            addIssue(
              childPath,

              "Sparse array or invalid array descriptor.",
            );

            continue;
          }

          if (index > 0 && !addBytes(1, childPath)) {
            break;
          }

          result.push(
            visit(
              descriptor.value,

              childPath,

              depth + 1,
            ),
          );
        }

        return Object.freeze(result);
      }

      const keys = Reflect.ownKeys(value);

      if (keys.length > limits.maximumObjectKeys) {
        budgetExceeded = true;

        addIssue(
          path,

          "Object property limit exceeded.",
        );

        return undefined;
      }

      const result = Object.create(null);

      if (!addBytes(2, path)) {
        return undefined;
      }

      let propertyCount = 0;

      for (const key of keys) {
        if (!complete) {
          break;
        }

        if (typeof key !== "string" || BLOCKED_KEYS.includes(key)) {
          addIssue(
            path,

            "Unsafe or unsupported object key.",
          );

          continue;
        }

        if (key.length > limits.maximumStringLength) {
          budgetExceeded = true;

          addIssue(
            path,

            "Object key length limit exceeded.",
          );

          continue;
        }

        const childPath = `${path}[${JSON.stringify(key)}]`;

        const descriptor = Object.getOwnPropertyDescriptor(
          value,

          key,
        );

        if (
          !descriptor ||
          !hasOwn(descriptor, "value") ||
          !descriptor.enumerable
        ) {
          addIssue(
            childPath,

            "Accessor or hidden property is not permitted.",
          );

          continue;
        }

        const keyBytes =
          getBasicUtf8ByteLength(JSON.stringify(key)) +
          1 +
          (propertyCount > 0 ? 1 : 0);

        if (!addBytes(keyBytes, childPath)) {
          break;
        }

        result[key] = visit(
          descriptor.value,

          childPath,

          depth + 1,
        );

        propertyCount += 1;
      }

      return Object.freeze(result);
    } finally {
      ancestors.delete(value);
    }
  }

  let normalizedPayload;

  try {
    normalizedPayload = visit(
      payload,

      "$",

      0,
    );
  } catch {
    complete = false;

    addIssue(
      "$",

      "Payload inspection failed.",
    );
  }

  const valid = complete && issueCount === 0;

  return Object.freeze({
    valid,

    complete,

    code: valid
      ? null
      : budgetExceeded
        ? BASIC_VALIDATION_ERROR.PAYLOAD_LIMIT_EXCEEDED
        : BASIC_VALIDATION_ERROR.NON_SERIALIZABLE_PAYLOAD,

    message: valid ? "Payload is serializable." : "Payload validation failed.",

    value: valid ? normalizedPayload : null,

    visitedNodes,

    estimatedBytes,

    issueCount,

    issues: freezeArray(issues),

    truncated: !complete || issueCount > issues.length,
  });
}

/* =========================================================
   SECTION 59 — SAFE SERIALIZABLE CLONING
   ========================================================= */

export function cloneBasicSerializablePayload(payload, options = EMPTY_OBJECT) {
  const result = validateBasicSerializablePayload(
    payload,

    options,
  );

  if (!result.valid) {
    throw new TypeError(result.message);
  }

  return result.value;
}

export function serializeBasicPayload(payload, options = EMPTY_OBJECT) {
  const clone = cloneBasicSerializablePayload(
    payload,

    options,
  );

  return JSON.stringify(clone);
}

export function isBasicSerializablePayload(payload, options = EMPTY_OBJECT) {
  return validateBasicSerializablePayload(
    payload,

    options,
  ).valid;
}

/* =========================================================
   SECTION 60 — RESOURCE BUDGET VALIDATION
   ========================================================= */

/**
 * Resource limits are supplied by the caller from
 * validated centralized configuration.
 *
 * No independent workspace object limits are invented.
 *
 * Example:
 *
 * usage:
 * { objects: 10, previewVertices: 500 }
 *
 * limits:
 * { objects: 100, previewVertices: 10000 }
 */

export function validateBasicResourceBudget(usage, limits) {
  if (!isBasicPlainObject(usage) || !isBasicPlainObject(limits)) {
    return invalidResult(
      BASIC_VALIDATION_ERROR.INVALID_CONFIGURATION,

      "Resource usage and limits must be plain objects.",
    );
  }

  const usageKeys = Reflect.ownKeys(usage);

  const limitKeys = Reflect.ownKeys(limits);

  if (usageKeys.length === 0 || limitKeys.length === 0) {
    return invalidResult(
      BASIC_VALIDATION_ERROR.INVALID_CONFIGURATION,

      "Resource budget cannot be empty.",
    );
  }

  const allKeys = new Set([...usageKeys, ...limitKeys]);

  const resources = [];

  const issues = [];

  for (const key of allKeys) {
    if (!isBasicSafeIdentifier(key)) {
      issues.push({
        resource: String(key),

        reason: "Invalid resource identifier.",
      });

      continue;
    }

    const used = getOwnDataValue(
      usage,

      key,
    );

    const maximum = getOwnDataValue(
      limits,

      key,
    );

    if (
      !Number.isSafeInteger(used) ||
      used < 0 ||
      !Number.isSafeInteger(maximum) ||
      maximum < 0
    ) {
      issues.push({
        resource: key,

        reason: "Resource usage or limit is missing or invalid.",
      });

      continue;
    }

    const exceeded = used > maximum;

    const utilization =
      maximum === 0 ? (used === 0 ? 0 : null) : (used / maximum) * 100;

    resources.push(
      Object.freeze({
        resource: key,

        used,

        maximum,

        remaining: Math.max(
          0,

          maximum - used,
        ),

        utilization,

        exceeded,
      }),
    );

    if (exceeded) {
      issues.push({
        resource: key,

        reason: "Resource budget exceeded.",
      });
    }
  }

  return Object.freeze({
    valid: issues.length === 0,

    code:
      issues.length === 0
        ? null
        : BASIC_VALIDATION_ERROR.RESOURCE_LIMIT_EXCEEDED,

    resources: freezeArray(resources),

    issues: freezeArray(issues.map((issue) => Object.freeze(issue))),
  });
}

/* =========================================================
   SECTION 61 — RESOURCE BUDGET PROJECTION
   ========================================================= */

export function projectBasicResourceUsage(
  currentUsage,
  additionalUsage,
  limits,
) {
  const currentValidation = validateBasicResourceBudget(
    currentUsage,

    limits,
  );

  if (!currentValidation.valid) {
    return currentValidation;
  }

  if (!isBasicPlainObject(additionalUsage)) {
    return invalidResult(
      BASIC_VALIDATION_ERROR.INVALID_PAYLOAD,

      "Additional resource usage is invalid.",
    );
  }

  const projected = Object.create(null);

  for (const resource of currentValidation.resources) {
    projected[resource.resource] = resource.used;
  }

  for (const key of Reflect.ownKeys(additionalUsage)) {
    if (!isBasicSafeIdentifier(key) || !hasOwn(projected, key)) {
      return invalidResult(
        BASIC_VALIDATION_ERROR.INVALID_PAYLOAD,

        "Unknown additional resource identifier.",
      );
    }

    const addition = getOwnDataValue(
      additionalUsage,

      key,
    );

    if (!Number.isSafeInteger(addition) || addition < 0) {
      return invalidResult(
        BASIC_VALIDATION_ERROR.INVALID_PAYLOAD,

        "Additional resource usage must be a non-negative integer.",
      );
    }

    const total = projected[key] + addition;

    if (!Number.isSafeInteger(total)) {
      return invalidResult(
        BASIC_VALIDATION_ERROR.RESOURCE_LIMIT_EXCEEDED,

        "Projected resource usage exceeds safe integer limits.",
      );
    }

    projected[key] = total;
  }

  const validation = validateBasicResourceBudget(
    projected,

    limits,
  );

  return Object.freeze({
    ...validation,

    projectedUsage: Object.freeze(projected),

    resourcesAllocated: false,
  });
}

/* =========================================================
   SECTION 62 — SAFE ARRAY COUNT VALIDATION
   ========================================================= */

export function validateBasicArrayCount(counts, maximumCount) {
  if (
    !Array.isArray(counts) ||
    counts.length === 0 ||
    counts.length > 3 ||
    !Number.isSafeInteger(maximumCount) ||
    maximumCount <= 0
  ) {
    return invalidResult(
      BASIC_VALIDATION_ERROR.INVALID_ARRAY,

      "Invalid array dimensions or maximum count.",
    );
  }

  let total = 1;

  for (let index = 0; index < counts.length; index += 1) {
    const count = getOwnDataValue(
      counts,

      String(index),
    );

    if (!Number.isSafeInteger(count) || count <= 0) {
      return invalidResult(
        BASIC_VALIDATION_ERROR.INVALID_ARRAY,

        "Array counts must be positive integers.",
      );
    }

    /**
     * Check before multiplication to avoid overflow.
     */

    if (count > Math.floor(maximumCount / total)) {
      return invalidResult(
        BASIC_VALIDATION_ERROR.ARRAY_LIMIT_EXCEEDED,

        "Array count exceeds configured limits.",
      );
    }

    total *= count;
  }

  return validResult(total);
}

/* =========================================================
   SECTION 63 — CONFIGURATION CONTRACT VALIDATION
   ========================================================= */

export function validateBasicUtilsConfiguration(
  configuration = BASIC_TOOLS_DEFAULT_CONFIG,
) {
  const checks = [];

  function addCheck(id, status, message) {
    checks.push(
      Object.freeze({
        id,

        status,

        passed: status === BASIC_DIAGNOSTIC_STATUS.PASSED,

        message,
      }),
    );
  }

  try {
    const configValidation = validateBasicToolsConfig(configuration);

    addCheck(
      "utils.configuration.valid",

      configValidation.valid
        ? BASIC_DIAGNOSTIC_STATUS.PASSED
        : BASIC_DIAGNOSTIC_STATUS.FAILED,

      "Centralized configuration validation.",
    );

    if (configValidation.valid) {
      const compatibility =
        validateBasicConstantsConfigCompatibility(configuration);

      addCheck(
        "utils.constants.compatible",

        compatibility.compatible
          ? BASIC_DIAGNOSTIC_STATUS.PASSED
          : BASIC_DIAGNOSTIC_STATUS.FAILED,

        "Constants and configuration compatibility.",
      );

      const coordinates = configuration.coordinates;

      const validCoordinates =
        ["right", "right-handed"].includes(coordinates.handedness) &&
        coordinates.upAxis === "Y" &&
        coordinates.lengthUnit === "mm" &&
        coordinates.angleUnit === "rad" &&
        BASIC_COORDINATE_SYSTEM.UP_AXIS === "Y" &&
        BASIC_COORDINATE_SYSTEM.LENGTH_UNIT === "mm" &&
        BASIC_COORDINATE_SYSTEM.ANGLE_UNIT === "rad";

      addCheck(
        "utils.coordinates.compatible",

        validCoordinates
          ? BASIC_DIAGNOSTIC_STATUS.PASSED
          : BASIC_DIAGNOSTIC_STATUS.FAILED,

        "Right-handed Y-up millimeter/radian coordinate contract.",
      );

      const commandExecutionDisabled =
        configuration.features?.commandExecution === false;

      addCheck(
        "utils.execution.disabled",

        commandExecutionDisabled
          ? BASIC_DIAGNOSTIC_STATUS.PASSED
          : BASIC_DIAGNOSTIC_STATUS.FAILED,

        "Command execution remains disabled in configuration.",
      );
    }
  } catch (error) {
    addCheck(
      "utils.configuration.exception",

      BASIC_DIAGNOSTIC_STATUS.FAILED,

      error instanceof Error
        ? error.message
        : "Configuration inspection failed.",
    );
  }

  const failed = checks.filter(
    (check) => check.status === BASIC_DIAGNOSTIC_STATUS.FAILED,
  ).length;

  return Object.freeze({
    compatible: failed === 0,

    status:
      failed === 0
        ? BASIC_DIAGNOSTIC_STATUS.PASSED
        : BASIC_DIAGNOSTIC_STATUS.FAILED,

    checks: freezeArray(checks),

    summary: Object.freeze({
      total: checks.length,

      passed: checks.length - failed,

      failed,
    }),

    runtimeVerified: false,
  });
}

/* =========================================================
   SECTION 64 — CONSTRUCTION PLANE DIAGNOSTICS
   ========================================================= */

export function diagnoseBasicConstructionPlanes() {
  const checks = [];

  const supportedPlanes = BASIC_TOOLS_COORDINATES.supportedPlanes;

  if (!Array.isArray(supportedPlanes) || supportedPlanes.length === 0) {
    return Object.freeze({
      compatible: false,

      checks: freezeArray([
        Object.freeze({
          id: "utils.planes.missing",

          status: BASIC_DIAGNOSTIC_STATUS.FAILED,

          passed: false,

          message: "Configured construction planes are unavailable.",
        }),
      ]),
    });
  }

  for (const planeId of supportedPlanes) {
    try {
      const frame = getBasicConfiguredPlaneFrame(planeId);

      const local = [2, 3, 4];

      const world = basicLocalToWorld(
        local,

        frame,
      );

      const roundTrip = basicWorldToLocal(
        world,

        frame,
      );

      const passed = areBasicVectorsEqual(
        local,

        roundTrip,

        3,
      );

      checks.push(
        Object.freeze({
          id: `utils.planes.${planeId}`,

          status: passed
            ? BASIC_DIAGNOSTIC_STATUS.PASSED
            : BASIC_DIAGNOSTIC_STATUS.FAILED,

          passed,

          message: passed
            ? "Configured plane frame round-trip passed."
            : "Configured plane frame round-trip failed.",
        }),
      );
    } catch (error) {
      checks.push(
        Object.freeze({
          id: `utils.planes.${planeId}`,

          status: BASIC_DIAGNOSTIC_STATUS.FAILED,

          passed: false,

          message:
            error instanceof Error
              ? error.message
              : "Plane compatibility check failed.",
        }),
      );
    }
  }

  return Object.freeze({
    compatible: checks.every((check) => check.passed),

    checks: freezeArray(checks),

    viewportOrientationVerified: false,
  });
}

/* =========================================================
   SECTION 65 — PHASE 4 UTILITY CONTRACT INSPECTION
   ========================================================= */

/**
 * Optional dependency-injection inspection.
 *
 * The Phase 4 workspace utility module is not imported
 * automatically because its exact exports have not been
 * independently inspected.
 *
 * No supplied functions are executed.
 */

export function inspectBasicWorkspaceUtilityContracts(
  workspaceUtilities,
  requiredExports = EMPTY_ARRAY,
) {
  if (
    !workspaceUtilities ||
    typeof workspaceUtilities !== "object" ||
    !Array.isArray(requiredExports) ||
    requiredExports.length === 0
  ) {
    return Object.freeze({
      compatible: null,

      status: BASIC_DIAGNOSTIC_STATUS.UNVERIFIED,

      missingExports: EMPTY_ARRAY,

      behaviorVerified: false,

      message: "Actual Phase 4 utility exports require inspection.",
    });
  }

  const missingExports = [];

  for (const name of requiredExports) {
    if (
      !isBasicSafeIdentifier(name) ||
      typeof getOwnDataValue(
        workspaceUtilities,

        name,
      ) !== "function"
    ) {
      missingExports.push(String(name));
    }
  }

  return Object.freeze({
    compatible: missingExports.length === 0,

    status:
      missingExports.length === 0
        ? BASIC_DIAGNOSTIC_STATUS.PASSED
        : BASIC_DIAGNOSTIC_STATUS.FAILED,

    missingExports: freezeArray(missingExports),

    behaviorVerified: false,

    message:
      "Export presence checked; behavioral compatibility remains unverified.",
  });
}

/* =========================================================
   SECTION 66 — CENTRAL DIAGNOSTIC REPORT
   ========================================================= */

function summarizeBasicUtilityChecks(checks) {
  const summary = {
    total: checks.length,

    passed: 0,

    failed: 0,

    warnings: 0,

    skipped: 0,

    unverified: 0,
  };

  for (const check of checks) {
    switch (check.status) {
      case BASIC_DIAGNOSTIC_STATUS.PASSED:
        summary.passed += 1;

        break;

      case BASIC_DIAGNOSTIC_STATUS.FAILED:
        summary.failed += 1;

        break;

      case BASIC_DIAGNOSTIC_STATUS.WARNING:
        summary.warnings += 1;

        break;

      case BASIC_DIAGNOSTIC_STATUS.SKIPPED:
        summary.skipped += 1;

        break;

      default:
        summary.unverified += 1;
    }
  }

  return Object.freeze(summary);
}

export function createBasicToolsUtilsDiagnostics({
  configuration = BASIC_TOOLS_DEFAULT_CONFIG,

  workspaceUtilities,

  requiredWorkspaceExports = EMPTY_ARRAY,
} = EMPTY_OBJECT) {
  const configReport = validateBasicUtilsConfiguration(configuration);

  const planeReport = diagnoseBasicConstructionPlanes();

  const workspaceReport = inspectBasicWorkspaceUtilityContracts(
    workspaceUtilities,

    requiredWorkspaceExports,
  );

  const checks = [
    ...configReport.checks,

    ...planeReport.checks,

    Object.freeze({
      id: "utils.workspace.exports",

      status: workspaceReport.status,

      passed: workspaceReport.status === BASIC_DIAGNOSTIC_STATUS.PASSED,

      message: workspaceReport.message,
    }),

    Object.freeze({
      id: "utils.workspace.behavior",

      status: BASIC_DIAGNOSTIC_STATUS.UNVERIFIED,

      passed: false,

      message:
        "Phase 4 utility behavioral compatibility requires verification.",
    }),

    Object.freeze({
      id: "utils.runtime.integration",

      status: BASIC_DIAGNOSTIC_STATUS.UNVERIFIED,

      passed: false,

      message: "Application runtime integration remains unverified.",
    }),
  ];

  const summary = summarizeBasicUtilityChecks(checks);

  const status =
    summary.failed > 0
      ? BASIC_DIAGNOSTIC_STATUS.FAILED
      : summary.warnings > 0
        ? BASIC_DIAGNOSTIC_STATUS.WARNING
        : summary.unverified > 0 || summary.skipped > 0
          ? BASIC_DIAGNOSTIC_STATUS.UNVERIFIED
          : BASIC_DIAGNOSTIC_STATUS.PASSED;

  return Object.freeze({
    version: BASIC_TOOLS_UTILS_VERSION,

    phase: BASIC_TOOLS_UTILS_PHASE,

    diagnosticType: "basic-tools-utilities",

    status,

    summary,

    checks: freezeArray(checks),

    configuration: configReport,

    constructionPlanes: planeReport,

    workspace: workspaceReport,

    restrictions: Object.freeze({
      workspaceStateModified: false,

      commandExecuted: false,

      threeResourcesCreated: false,

      geometryEngineInitialized: false,

      geometryWorkerExecuted: false,

      backendRequestPerformed: false,
    }),

    phase4AcceptanceVerified: false,

    runtimeVerified: false,

    deferredPhase3StepCount: 5,
  });
}

/* =========================================================
   SECTION 67 — DIAGNOSTIC REPORT UTILITIES
   ========================================================= */

export function filterBasicUtilsDiagnostics(report, status) {
  if (
    !Array.isArray(report?.checks) ||
    !Object.values(BASIC_DIAGNOSTIC_STATUS).includes(status)
  ) {
    return EMPTY_ARRAY;
  }

  return freezeArray(report.checks.filter((check) => check?.status === status));
}

export function printBasicUtilsDiagnostics(report, logger = console) {
  if (!logger || typeof logger.log !== "function") {
    return false;
  }

  logger.log("JewelCAD Studio — Basic Tools Utilities");

  logger.log(report?.summary ?? EMPTY_OBJECT);

  const checks = Array.isArray(report?.checks) ? report.checks : EMPTY_ARRAY;

  if (typeof logger.table === "function") {
    logger.table(checks);
  } else {
    logger.log(checks);
  }

  return true;
}

export function serializeBasicUtilsDiagnostics(report, pretty = true) {
  return JSON.stringify(
    report,

    null,

    pretty ? 2 : 0,
  );
}

/* =========================================================
   SECTION 68 — ISOLATED SELF-CHECKS
   ========================================================= */

export function runBasicToolsUtilsSelfChecks() {
  const checks = [];

  function check(id, callback) {
    try {
      const passed = callback() === true;

      checks.push(
        Object.freeze({
          id,

          status: passed
            ? BASIC_DIAGNOSTIC_STATUS.PASSED
            : BASIC_DIAGNOSTIC_STATUS.FAILED,

          passed,

          message: passed
            ? "Check passed."
            : "Expected condition was not satisfied.",
        }),
      );
    } catch (error) {
      checks.push(
        Object.freeze({
          id,

          status: BASIC_DIAGNOSTIC_STATUS.FAILED,

          passed: false,

          message:
            error instanceof Error
              ? error.message
              : "Unexpected self-check error.",
        }),
      );
    }
  }

  function rejects(callback) {
    try {
      callback();

      return false;
    } catch {
      return true;
    }
  }

  function equal(first, second) {
    return areBasicNumbersEqual(
      first,

      second,
    );
  }

  function vectorEqual(first, second) {
    return areBasicVectorsEqual(
      first,

      second,

      first.length,
    );
  }

  const fixturePlane = createBasicPlaneFrame({
    origin: [0, 0, 0],

    uAxis: [1, 0, 0],

    vAxis: [0, 0, -1],

    normal: [0, 1, 0],
  });

  /* -------------------------------------------------------
     GROUP 1 — NUMERIC VALIDATION
     ------------------------------------------------------- */

  check(
    "numeric.finite",

    () => isBasicFiniteNumber(12.5),
  );

  check(
    "numeric.reject-nan",

    () => !isBasicFiniteNumber(NaN),
  );

  check(
    "numeric.reject-infinity",

    () => !isBasicFiniteNumber(Infinity),
  );

  check(
    "numeric.reject-string",

    () => !isBasicFiniteNumber("12"),
  );

  check(
    "numeric.parse-decimal",

    () => parseBasicNumericInput("12.5").value === 12.5,
  );

  check(
    "numeric.parse-scientific",

    () => parseBasicNumericInput("1e3").value === 1000,
  );

  check(
    "numeric.reject-empty",

    () => !parseBasicNumericInput(" ").valid,
  );

  check(
    "numeric.reject-hexadecimal",

    () => !parseBasicNumericInput("0x10").valid,
  );

  check(
    "numeric.range-inclusive",

    () => isBasicNumberInRange(10, 0, 10),
  );

  check(
    "numeric.range-exclusive",

    () =>
      !isBasicNumberInRange(
        10,

        0,

        10,

        {
          includeMaximum: false,
        },
      ),
  );

  check(
    "numeric.clamp",

    () => clampBasicNumber(15, 0, 10) === 10,
  );

  check(
    "numeric.reject-invalid-range",

    () => rejects(() => clampBasicNumber(5, 10, 0)),
  );

  /* -------------------------------------------------------
     GROUP 2 — TOLERANCE AND UNITS
     ------------------------------------------------------- */

  check(
    "tolerance.floating-point",

    () => equal(0.1 + 0.2, 0.3),
  );

  check(
    "tolerance.distinct-values",

    () => !equal(1, 2),
  );

  check(
    "tolerance.near-zero",

    () => isBasicNearlyZero(1e-12),
  );

  check(
    "tolerance.reject-negative",

    () =>
      rejects(() =>
        normalizeBasicTolerance({
          absolute: -1,
        }),
      ),
  );

  check(
    "units.inch-to-mm",

    () =>
      equal(
        toBasicMillimeters(1, "in"),

        25.4,
      ),
  );

  check(
    "units.cm-to-mm",

    () =>
      equal(
        toBasicMillimeters(2, "cm"),

        20,
      ),
  );

  check(
    "units.mm-to-meter",

    () =>
      equal(
        fromBasicMillimeters(1000, "m"),

        1,
      ),
  );

  check(
    "units.reject-unknown",

    () => rejects(() => convertBasicLength(1, "unknown", "mm")),
  );

  check(
    "angles.degrees-to-radians",

    () =>
      equal(
        basicDegreesToRadians(180),

        Math.PI,
      ),
  );

  check(
    "angles.radians-to-degrees",

    () =>
      equal(
        basicRadiansToDegrees(Math.PI),

        180,
      ),
  );

  check(
    "angles.normalize-unsigned",

    () =>
      equal(
        normalizeBasicUnsignedAngle(-Math.PI / 2),

        Math.PI * 1.5,
      ),
  );

  check(
    "angles.wrap-equivalence",

    () =>
      areBasicAnglesEqual(
        0,

        Math.PI * 2,
      ),
  );

  /* -------------------------------------------------------
     GROUP 3 — POINTS AND VECTORS
     ------------------------------------------------------- */

  check(
    "points.valid-2d",

    () => isBasicPoint2D([1, 2]),
  );

  check(
    "points.valid-3d-object",

    () =>
      isBasicPoint3D({
        x: 1,

        y: 2,

        z: 3,
      }),
  );

  check(
    "points.reject-sparse",

    () => !isBasicPoint3D(new Array(3)),
  );

  check(
    "points.reject-infinity",

    () => !isBasicPoint3D([1, Infinity, 3]),
  );

  check(
    "points.reject-coordinate-limit",

    () =>
      !validateBasicPoint(
        [100, 0, 0],

        3,

        {
          maximumAbsoluteCoordinate: 10,
        },
      ).valid,
  );

  check(
    "points.immutable-output",

    () => Object.isFrozen(toBasicPoint3D([1, 2, 3])),
  );

  check(
    "vectors.add",

    () =>
      vectorEqual(
        addBasicVectors(
          [1, 2, 3],

          [4, 5, 6],
        ),

        [5, 7, 9],
      ),
  );

  check(
    "vectors.subtract",

    () =>
      vectorEqual(
        subtractBasicVectors(
          [4, 5, 6],

          [1, 2, 3],
        ),

        [3, 3, 3],
      ),
  );

  check(
    "vectors.scale",

    () =>
      vectorEqual(
        scaleBasicVector(
          [1, 2, 3],

          2,
        ),

        [2, 4, 6],
      ),
  );

  check(
    "vectors.dot",

    () =>
      dotBasicVectors(
        [1, 2, 3],

        [4, 5, 6],
      ) === 32,
  );

  check(
    "vectors.cross-right-handed",

    () =>
      vectorEqual(
        crossBasicVectors3D(
          [1, 0, 0],

          [0, 1, 0],
        ),

        [0, 0, 1],
      ),
  );

  check(
    "vectors.normalize",

    () =>
      vectorEqual(
        normalizeBasicVector([3, 4, 0]),

        [0.6, 0.8, 0],
      ),
  );

  check(
    "vectors.reject-zero-normalization",

    () => rejects(() => normalizeBasicVector([0, 0, 0])),
  );

  check(
    "vectors.reject-overflow",

    () =>
      rejects(() =>
        scaleBasicVector(
          [Number.MAX_VALUE, 0, 0],

          2,
        ),
      ),
  );

  /* -------------------------------------------------------
     GROUP 4 — GEOMETRIC MATHEMATICS
     ------------------------------------------------------- */

  check(
    "geometry.distance-2d",

    () =>
      equal(
        getBasicDistance2D(
          [0, 0],

          [3, 4],
        ),

        5,
      ),
  );

  check(
    "geometry.distance-3d",

    () =>
      equal(
        getBasicDistance3D(
          [0, 0, 0],

          [1, 2, 2],
        ),

        3,
      ),
  );

  check(
    "geometry.midpoint",

    () =>
      vectorEqual(
        getBasicMidpoint(
          [0, 0, 0],

          [4, 6, 8],
        ),

        [2, 3, 4],
      ),
  );

  check(
    "geometry.interpolation",

    () =>
      equal(
        interpolateBasicNumber(
          0,

          10,

          0.25,
        ),

        2.5,
      ),
  );

  check(
    "geometry.parallel",

    () =>
      areBasicVectorsParallel(
        [1, 0, 0],

        [-2, 0, 0],
      ),
  );

  check(
    "geometry.perpendicular",

    () =>
      areBasicVectorsPerpendicular(
        [1, 0, 0],

        [0, 1, 0],
      ),
  );

  check(
    "geometry.angle-between",

    () =>
      equal(
        getBasicAngleBetweenVectors(
          [1, 0, 0],

          [0, 1, 0],
        ),

        Math.PI / 2,
      ),
  );

  check(
    "geometry.vector-projection",

    () =>
      vectorEqual(
        projectBasicVector(
          [2, 3, 0],

          [1, 0, 0],
        ),

        [2, 0, 0],
      ),
  );

  check(
    "geometry.closest-segment-point",

    () =>
      vectorEqual(
        getBasicClosestPointOnSegment(
          [2, 3],

          [0, 0],

          [4, 0],

          2,
        ).point,

        [2, 0],
      ),
  );

  check(
    "geometry.increment-rounding",

    () =>
      equal(
        roundBasicToIncrement(-1.5, 1),

        -2,
      ),
  );

  /* -------------------------------------------------------
     GROUP 5 — CONSTRUCTION PLANES
     ------------------------------------------------------- */

  check(
    "planes.right-handed-frame",

    () =>
      vectorEqual(
        crossBasicVectors3D(
          fixturePlane.uAxis,

          fixturePlane.vAxis,
        ),

        fixturePlane.normal,
      ),
  );

  check(
    "planes.local-to-world",

    () =>
      vectorEqual(
        basicLocalToWorld(
          [2, 3],

          fixturePlane,
        ),

        [2, 0, -3],
      ),
  );

  check(
    "planes.world-to-local",

    () =>
      vectorEqual(
        basicWorldToLocal(
          [2, 4, -3],

          fixturePlane,
        ),

        [2, 3, 4],
      ),
  );

  check(
    "planes.round-trip",

    () => {
      const local = [4, 5, 6];

      return vectorEqual(
        basicWorldToLocal(
          basicLocalToWorld(
            local,

            fixturePlane,
          ),

          fixturePlane,
        ),

        local,
      );
    },
  );

  check(
    "planes.project-point",

    () =>
      vectorEqual(
        projectBasicPointToPlane(
          [2, 5, -3],

          fixturePlane,
        ).worldPoint,

        [2, 0, -3],
      ),
  );

  check(
    "planes.signed-distance",

    () =>
      equal(
        projectBasicPointToPlane(
          [0, -5, 0],

          fixturePlane,
        ).signedDistance,

        -5,
      ),
  );

  check(
    "planes.reject-parallel-axes",

    () =>
      rejects(() =>
        createBasicPlaneFrame({
          uAxis: [1, 0, 0],

          vAxis: [1, 0, 0],
        }),
      ),
  );

  check(
    "planes.reject-left-handed-normal",

    () =>
      rejects(() =>
        createBasicPlaneFrame({
          uAxis: [1, 0, 0],

          vAxis: [0, 1, 0],

          normal: [0, 0, -1],
        }),
      ),
  );

  check(
    "planes.ray-intersection",

    () =>
      vectorEqual(
        intersectBasicRayWithPlane(
          [2, 5, 3],

          [0, -1, 0],

          fixturePlane,
        ).point,

        [2, 0, 3],
      ),
  );

  check(
    "planes.parallel-ray-rejected",

    () =>
      !intersectBasicRayWithPlane(
        [0, 5, 0],

        [1, 0, 0],

        fixturePlane,
      ).intersects,
  );

  check(
    "planes.behind-origin-rejected",

    () =>
      !intersectBasicRayWithPlane(
        [0, 5, 0],

        [0, 1, 0],

        fixturePlane,
      ).intersects,
  );

  check(
    "planes.non-planar-point-rejected",

    () =>
      !validateBasicCoplanarPoints(
        [
          [0, 0, 0],

          [1, 1, 0],
        ],

        fixturePlane,
      ).valid,
  );

  /* -------------------------------------------------------
     GROUP 6 — BOUNDING BOXES
     ------------------------------------------------------- */

  check(
    "bounds.create",

    () => {
      const box = createBasicBoundingBox([
        [1, 2, 3],

        [-1, 5, 0],
      ]);

      return (
        vectorEqual(
          box.min,

          [-1, 2, 0],
        ) &&
        vectorEqual(
          box.max,

          [1, 5, 3],
        )
      );
    },
  );

  check(
    "bounds.center",

    () =>
      vectorEqual(
        createBasicBoundingBox([
          [0, 0, 0],

          [2, 4, 6],
        ]).center,

        [1, 2, 3],
      ),
  );

  check(
    "bounds.contains-point",

    () =>
      doesBasicBoundingBoxContainPoint(
        createBasicBoundingBox([
          [0, 0, 0],

          [5, 5, 5],
        ]),

        [2, 3, 4],
      ),
  );

  check(
    "bounds.reject-outside-point",

    () =>
      !doesBasicBoundingBoxContainPoint(
        createBasicBoundingBox([
          [0, 0, 0],

          [5, 5, 5],
        ]),

        [6, 3, 4],
      ),
  );

  check(
    "bounds.merge",

    () =>
      vectorEqual(
        mergeBasicBoundingBoxes(
          createBasicBoundingBox([
            [0, 0, 0],

            [1, 1, 1],
          ]),

          createBasicBoundingBox([
            [2, 2, 2],

            [3, 3, 3],
          ]),
        ).max,

        [3, 3, 3],
      ),
  );

  check(
    "bounds.expand",

    () =>
      vectorEqual(
        expandBasicBoundingBox(
          createBasicBoundingBox([
            [0, 0, 0],

            [1, 1, 1],
          ]),

          1,
        ).min,

        [-1, -1, -1],
      ),
  );

  check(
    "bounds.intersection",

    () =>
      doBasicBoundingBoxesIntersect(
        createBasicBoundingBox([
          [0, 0, 0],

          [2, 2, 2],
        ]),

        createBasicBoundingBox([
          [1, 1, 1],

          [3, 3, 3],
        ]),
      ),
  );

  check(
    "bounds.measure",

    () =>
      equal(
        getBasicBoundingBoxMeasure(
          createBasicBoundingBox([
            [0, 0, 0],

            [2, 3, 4],
          ]),
        ),

        24,
      ),
  );

  /* -------------------------------------------------------
     GROUP 7 — GEOMETRIC DEGENERACY
     ------------------------------------------------------- */

  check(
    "degeneracy.zero-length-line",

    () =>
      isBasicDegenerateLine(
        [0, 0, 0],

        [0, 0, 0],
      ),
  );

  check(
    "degeneracy.valid-line",

    () =>
      validateBasicLineGeometry(
        [0, 0, 0],

        [1, 0, 0],
      ).valid,
  );

  check(
    "degeneracy.collinear-points",

    () =>
      areBasicPointsCollinear(
        [0, 0],

        [1, 1],

        [2, 2],

        2,
      ),
  );

  check(
    "degeneracy.non-collinear-points",

    () =>
      !areBasicPointsCollinear(
        [0, 0],

        [1, 0],

        [0, 1],

        2,
      ),
  );

  check(
    "degeneracy.triangle-area",

    () =>
      equal(
        getBasicTriangleArea(
          [0, 0],

          [4, 0],

          [0, 3],

          2,
        ),

        6,
      ),
  );

  check(
    "degeneracy.duplicate-points",

    () =>
      findBasicDuplicatePoints(
        [
          [0, 0],

          [1, 1],

          [0, 0],
        ],

        {
          dimensions: 2,
        },
      ).duplicateCount === 1,
  );

  check(
    "degeneracy.near-duplicate-points",

    () =>
      findBasicDuplicatePoints(
        [
          [0, 0],

          [0.0001, 0],
        ],

        {
          dimensions: 2,

          tolerance: 0.001,
        },
      ).duplicateCount === 1,
  );

  check(
    "degeneracy.remove-duplicates",

    () =>
      removeBasicDuplicatePoints(
        [
          [0, 0],

          [0, 0],

          [1, 1],
        ],

        {
          dimensions: 2,
        },
      ).length === 2,
  );

  check(
    "degeneracy.polyline-length",

    () =>
      equal(
        getBasicPolylineLength(
          [
            [0, 0],

            [3, 0],

            [3, 4],
          ],

          {
            dimensions: 2,
          },
        ),

        7,
      ),
  );

  check(
    "degeneracy.closed-profile-normalization",

    () => {
      const result = validateBasicPolylineGeometry(
        [
          [0, 0],

          [1, 0],

          [0, 1],

          [0, 0],
        ],

        {
          dimensions: 2,

          closed: true,
        },
      );

      return result.valid && result.value.points.length === 3;
    },
  );

  check(
    "degeneracy.polygon-area",

    () =>
      equal(
        getBasicPolygonArea([
          [0, 0],

          [2, 0],

          [2, 3],

          [0, 3],
        ]),

        6,
      ),
  );

  check(
    "degeneracy.polygon-orientation",

    () =>
      getBasicPolygonOrientation([
        [0, 0],

        [1, 0],

        [0, 1],
      ]) === "counterclockwise",
  );

  /* -------------------------------------------------------
     GROUP 8 — SERIALIZATION SAFETY
     ------------------------------------------------------- */

  check(
    "payload.valid-object",

    () =>
      isBasicSerializablePayload({
        id: "preview-1",

        position: [0, 1, 2],

        visible: true,
      }),
  );

  check(
    "payload.reject-undefined",

    () =>
      !isBasicSerializablePayload({
        value: undefined,
      }),
  );

  check(
    "payload.reject-function",

    () =>
      !isBasicSerializablePayload({
        execute() {},
      }),
  );

  check(
    "payload.reject-non-finite",

    () =>
      !isBasicSerializablePayload({
        value: Infinity,
      }),
  );

  check(
    "payload.reject-bigint",

    () =>
      !isBasicSerializablePayload({
        value: 1n,
      }),
  );

  check(
    "payload.reject-symbol",

    () =>
      !isBasicSerializablePayload({
        value: Symbol("test"),
      }),
  );

  check(
    "payload.reject-date",

    () => !isBasicSerializablePayload(new Date()),
  );

  check(
    "payload.reject-map",

    () => !isBasicSerializablePayload(new Map()),
  );

  check(
    "payload.reject-typed-array",

    () => !isBasicSerializablePayload(new Float32Array([1, 2, 3])),
  );

  check(
    "payload.reject-circular-reference",

    () => {
      const fixture = {};

      fixture.self = fixture;

      return !isBasicSerializablePayload(fixture);
    },
  );

  check(
    "payload.reject-sparse-array",

    () => !isBasicSerializablePayload(new Array(3)),
  );

  check(
    "payload.reject-unsafe-key",

    () =>
      !isBasicSerializablePayload(JSON.parse('{"__proto__":{"unsafe":true}}')),
  );

  check(
    "payload.reject-accessor-without-execution",

    () => {
      let executed = false;

      const fixture = {};

      Object.defineProperty(
        fixture,

        "value",

        {
          enumerable: true,

          get() {
            executed = true;

            return 1;
          },
        },
      );

      return !isBasicSerializablePayload(fixture) && executed === false;
    },
  );

  check(
    "payload.depth-budget",

    () =>
      !validateBasicSerializablePayload(
        {
          first: {
            second: {
              third: 1,
            },
          },
        },

        {
          maximumTraversalDepth: 1,
        },
      ).valid,
  );

  check(
    "payload.byte-budget",

    () =>
      !validateBasicSerializablePayload(
        "123456789",

        {
          maximumPayloadBytes: 5,
        },
      ).valid,
  );

  check(
    "payload.immutable-clone",

    () => {
      const source = {
        position: [1, 2, 3],
      };

      const clone = cloneBasicSerializablePayload(source);

      return (
        clone !== source &&
        clone.position !== source.position &&
        Object.isFrozen(clone) &&
        Object.isFrozen(clone.position) &&
        !Object.isFrozen(source)
      );
    },
  );

  check(
    "payload.shared-reference-allowed",

    () => {
      const shared = {
        value: 1,
      };

      return isBasicSerializablePayload({
        first: shared,

        second: shared,
      });
    },
  );

  check(
    "payload.utf8-byte-length",

    () => getBasicUtf8ByteLength("₹") === 3,
  );

  /* -------------------------------------------------------
     GROUP 9 — IDENTIFIERS AND RESOURCE BUDGETS
     ------------------------------------------------------- */

  check(
    "identifier.valid",

    () => isBasicSafeIdentifier("sketch.create-line"),
  );

  check(
    "identifier.reject-prototype",

    () => !isBasicSafeIdentifier("__proto__"),
  );

  check(
    "identifier.reject-whitespace",

    () => !isBasicSafeIdentifier("invalid identifier"),
  );

  check(
    "identifier.registered-tool",

    () =>
      isBasicRegisteredIdentifier(
        "toolId",

        "sketch.line",
      ),
  );

  check(
    "resources.valid-budget",

    () =>
      validateBasicResourceBudget(
        {
          objects: 5,
        },

        {
          objects: 10,
        },
      ).valid,
  );

  check(
    "resources.exceeded-budget",

    () =>
      !validateBasicResourceBudget(
        {
          objects: 11,
        },

        {
          objects: 10,
        },
      ).valid,
  );

  check(
    "resources.reject-missing-limit",

    () =>
      !validateBasicResourceBudget(
        {
          objects: 5,

          textures: 1,
        },

        {
          objects: 10,
        },
      ).valid,
  );

  check(
    "resources.projected-usage",

    () =>
      projectBasicResourceUsage(
        {
          objects: 5,
        },

        {
          objects: 3,
        },

        {
          objects: 10,
        },
      ).projectedUsage.objects === 8,
  );

  check(
    "resources.projected-limit-rejected",

    () =>
      !projectBasicResourceUsage(
        {
          objects: 5,
        },

        {
          objects: 6,
        },

        {
          objects: 10,
        },
      ).valid,
  );

  check(
    "resources.array-count",

    () =>
      validateBasicArrayCount(
        [2, 3, 4],

        100,
      ).value === 24,
  );

  check(
    "resources.array-count-limit",

    () =>
      !validateBasicArrayCount(
        [100, 100],

        1000,
      ).valid,
  );

  check(
    "resources.array-count-overflow",

    () =>
      !validateBasicArrayCount(
        [Number.MAX_SAFE_INTEGER, 2],

        Number.MAX_SAFE_INTEGER,
      ).valid,
  );

  /* -------------------------------------------------------
     GROUP 10 — COMPATIBILITY AND RESTRICTIONS
     ------------------------------------------------------- */

  check(
    "compatibility.configuration",

    () => validateBasicUtilsConfiguration().compatible,
  );

  check(
    "compatibility.reject-invalid-config",

    () => !validateBasicUtilsConfiguration({}).compatible,
  );

  check(
    "compatibility.configured-planes",

    () => diagnoseBasicConstructionPlanes().compatible,
  );

  check(
    "compatibility.workspace-unverified",

    () =>
      inspectBasicWorkspaceUtilityContracts().status ===
      BASIC_DIAGNOSTIC_STATUS.UNVERIFIED,
  );

  check(
    "compatibility.workspace-missing-export",

    () =>
      inspectBasicWorkspaceUtilityContracts(
        {},

        ["missingFunction"],
      ).compatible === false,
  );

  check(
    "compatibility.workspace-export-present",

    () =>
      inspectBasicWorkspaceUtilityContracts(
        {
          example() {},
        },

        ["example"],
      ).compatible === true,
  );

  check(
    "restrictions.execution-disabled",

    () => BASIC_TOOLS_DEFAULT_CONFIG.features.commandExecution === false,
  );

  check(
    "restrictions.runtime-not-verified",

    () => createBasicToolsUtilsDiagnostics().runtimeVerified === false,
  );

  check(
    "restrictions.phase4-not-approved",

    () => createBasicToolsUtilsDiagnostics().phase4AcceptanceVerified === false,
  );

  check(
    "restrictions.phase3-deferred",

    () => createBasicToolsUtilsDiagnostics().deferredPhase3StepCount === 5,
  );

  /* -------------------------------------------------------
     FINAL SELF-CHECK REPORT
     ------------------------------------------------------- */

  const summary = summarizeBasicUtilityChecks(checks);

  return Object.freeze({
    version: BASIC_TOOLS_UTILS_VERSION,

    phase: BASIC_TOOLS_UTILS_PHASE,

    diagnosticType: "isolated-basic-tools-utils-self-checks",

    passed:
      summary.failed === 0 && summary.unverified === 0 && summary.skipped === 0,

    summary: Object.freeze({
      ...summary,

      percentage:
        summary.total === 0 ? 0 : (summary.passed / summary.total) * 100,
    }),

    checks: freezeArray(checks),

    runtimeVerified: false,

    phase4AcceptanceVerified: false,

    deferredPhase3StepCount: 5,
  });
}

/* =========================================================
   SECTION 69 — UTILITY OPTION HELPERS
   ========================================================= */

export function normalizeBasicPointLimit(value) {
  return normalizePositiveInteger(
    value,

    BASIC_UTILITY_SAFETY_LIMITS.maximumPointCount,

    BASIC_UTILITY_SAFETY_LIMITS.maximumPointCount,
  );
}

/* =========================================================
   SECTION 70 — CENTRAL BASIC TOOLS UTILITIES SERVICE
   ========================================================= */

export const basicToolsUtilsService = Object.freeze({
  version: BASIC_TOOLS_UTILS_VERSION,

  phase: BASIC_TOOLS_UTILS_PHASE,

  metadata: BASIC_TOOLS_UTILS_METADATA,

  mathConstants: BASIC_MATH_CONSTANTS,

  numericalTolerances: BASIC_NUMERICAL_TOLERANCES,

  safetyLimits: BASIC_UTILITY_SAFETY_LIMITS,

  lengthUnitFactors: BASIC_LENGTH_UNIT_FACTORS,

  /* Object utilities */

  isPlainObject: isBasicPlainObject,

  createValidationResult: createBasicValidationResult,

  /* Numeric utilities */

  isFiniteNumber: isBasicFiniteNumber,

  isInteger: isBasicInteger,

  isPositiveNumber: isBasicPositiveNumber,

  isNonNegativeNumber: isBasicNonNegativeNumber,

  assertFiniteNumber: assertBasicFiniteNumber,

  validateFiniteNumber: validateBasicFiniteNumber,

  parseNumericInput: parseBasicNumericInput,

  isNumberInRange: isBasicNumberInRange,

  validateNumberRange: validateBasicNumberRange,

  clamp: clampBasicNumber,

  round: roundBasicNumber,

  normalizeZero: normalizeBasicZero,

  /* Tolerance utilities */

  normalizeTolerance: normalizeBasicTolerance,

  numbersEqual: areBasicNumbersEqual,

  isNearlyZero: isBasicNearlyZero,

  compareNumbers: compareBasicNumbers,

  /* Length and angle utilities */

  isLengthUnit: isBasicLengthUnit,

  convertLength: convertBasicLength,

  toMillimeters: toBasicMillimeters,

  fromMillimeters: fromBasicMillimeters,

  degreesToRadians: basicDegreesToRadians,

  radiansToDegrees: basicRadiansToDegrees,

  convertAngle: convertBasicAngle,

  toRadians: toBasicRadians,

  normalizeUnsignedAngle: normalizeBasicUnsignedAngle,

  normalizeSignedAngle: normalizeBasicSignedAngle,

  angularDifference: getBasicAngularDifference,

  anglesEqual: areBasicAnglesEqual,

  validateLength: validateBasicLength,

  validateRadius: validateBasicRadius,

  /* Point utilities */

  isPoint2D: isBasicPoint2D,

  isPoint3D: isBasicPoint3D,

  validatePoint: validateBasicPoint,

  toPoint2D: toBasicPoint2D,

  toPoint3D: toBasicPoint3D,

  createPoint2D: createBasicPoint2D,

  createPoint3D: createBasicPoint3D,

  validatePointCollection: validateBasicPointCollection,

  normalizePointLimit: normalizeBasicPointLimit,

  /* Vector utilities */

  validateVector: validateBasicVector,

  addVectors: addBasicVectors,

  subtractVectors: subtractBasicVectors,

  scaleVector: scaleBasicVector,

  negateVector: negateBasicVector,

  dotVectors: dotBasicVectors,

  crossVectors2D: crossBasicVectors2D,

  crossVectors3D: crossBasicVectors3D,

  vectorLength: getBasicVectorLength,

  vectorLengthSquared: getBasicVectorLengthSquared,

  normalizeVector: normalizeBasicVector,

  tryNormalizeVector: tryNormalizeBasicVector,

  vectorsEqual: areBasicVectorsEqual,

  vectorsParallel: areBasicVectorsParallel,

  vectorsPerpendicular: areBasicVectorsPerpendicular,

  angleBetweenVectors: getBasicAngleBetweenVectors,

  signedAngle2D: getBasicSignedAngle2D,

  projectVector: projectBasicVector,

  rejectVector: rejectBasicVector,

  /* Distance and interpolation */

  distance: getBasicDistance,

  distanceSquared: getBasicDistanceSquared,

  distance2D: getBasicDistance2D,

  distance3D: getBasicDistance3D,

  midpoint: getBasicMidpoint,

  interpolateNumber: interpolateBasicNumber,

  interpolatePoint: interpolateBasicPoint,

  closestPointOnSegment: getBasicClosestPointOnSegment,

  roundToIncrement: roundBasicToIncrement,

  /* Construction planes */

  createPlaneFrame: createBasicPlaneFrame,

  getConfiguredPlaneFrame: getBasicConfiguredPlaneFrame,

  validatePlaneFrame: validateBasicPlaneFrame,

  localToWorld: basicLocalToWorld,

  worldToLocal: basicWorldToLocal,

  projectPointToPlane: projectBasicPointToPlane,

  pointPlaneDistance: getBasicPointPlaneDistance,

  isPointOnPlane: isBasicPointOnPlane,

  intersectRayWithPlane: intersectBasicRayWithPlane,

  validateCoplanarPoints: validateBasicCoplanarPoints,

  /* Bounding boxes */

  createBoundingBox: createBasicBoundingBox,

  validateBoundingBox: validateBasicBoundingBox,

  mergeBoundingBoxes: mergeBasicBoundingBoxes,

  expandBoundingBox: expandBasicBoundingBox,

  boundingBoxContainsPoint: doesBasicBoundingBoxContainPoint,

  boundingBoxesIntersect: doBasicBoundingBoxesIntersect,

  boundingBoxDiagonal: getBasicBoundingBoxDiagonal,

  boundingBoxMeasure: getBasicBoundingBoxMeasure,

  /* Geometry validation */

  pointsEqual: areBasicPointsEqual,

  findDuplicatePoints: findBasicDuplicatePoints,

  removeDuplicatePoints: removeBasicDuplicatePoints,

  validateUniquePoints: validateBasicUniquePoints,

  isDegenerateLine: isBasicDegenerateLine,

  validateLineGeometry: validateBasicLineGeometry,

  pointsCollinear: areBasicPointsCollinear,

  triangleArea: getBasicTriangleArea,

  isDegenerateTriangle: isBasicDegenerateTriangle,

  polylineLength: getBasicPolylineLength,

  validatePolylineGeometry: validateBasicPolylineGeometry,

  polygonSignedArea: getBasicPolygonSignedArea,

  polygonArea: getBasicPolygonArea,

  polygonOrientation: getBasicPolygonOrientation,

  /* Identifier validation */

  isSafeIdentifier: isBasicSafeIdentifier,

  validateSafeIdentifier: validateBasicSafeIdentifier,

  isRegisteredIdentifier: isBasicRegisteredIdentifier,

  /* Serialization utilities */

  utf8ByteLength: getBasicUtf8ByteLength,

  validateSerializablePayload: validateBasicSerializablePayload,

  cloneSerializablePayload: cloneBasicSerializablePayload,

  serializePayload: serializeBasicPayload,

  isSerializablePayload: isBasicSerializablePayload,

  /* Resource validation */

  validateResourceBudget: validateBasicResourceBudget,

  projectResourceUsage: projectBasicResourceUsage,

  validateArrayCount: validateBasicArrayCount,

  /* Compatibility and diagnostics */

  validateConfiguration: validateBasicUtilsConfiguration,

  diagnoseConstructionPlanes: diagnoseBasicConstructionPlanes,

  inspectWorkspaceUtilityContracts: inspectBasicWorkspaceUtilityContracts,

  diagnose: createBasicToolsUtilsDiagnostics,

  filterDiagnostics: filterBasicUtilsDiagnostics,

  printDiagnostics: printBasicUtilsDiagnostics,

  serializeDiagnostics: serializeBasicUtilsDiagnostics,

  runSelfChecks: runBasicToolsUtilsSelfChecks,
});

export default basicToolsUtilsService;

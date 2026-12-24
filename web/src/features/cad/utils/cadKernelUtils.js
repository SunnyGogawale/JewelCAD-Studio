/**
 * JewelCAD Studio
 * Phase 6 — CAD Kernel & Feature Graph
 * Step 6.1.3 — CAD Kernel Utilities
 *
 * Contract-only mathematical and validation foundation.
 *
 * Coordinate system:
 * - Right-handed
 * - Y-up
 * - Millimeters
 * - Radians
 *
 * Matrix convention:
 * - Column-major storage
 * - Column vectors
 * - World-space transformations
 *
 * No native geometry or runtime kernel execution.
 */

import * as kernelConfig from "../config/cadKernelConfig.js";
import * as kernelConstants from "../constants/cadKernelConstants.js";
import * as basicToolsUtils from "./basicToolsUtils.js";

/* -------------------------------------------------------------------------- */
/* 01. Module metadata                                                        */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_UTILS_VERSION = "1.0.0";

export const CAD_KERNEL_UTILS_PHASE = "6.1.3";

export const CAD_KERNEL_UTILS_MODE = "contract-only";

export const CAD_KERNEL_UTILS_EXECUTION_ENABLED = false;

export const CAD_KERNEL_UTILS_COORDINATES = Object.freeze({
  handedness: "right",
  upAxis: "Y",
  lengthUnit: "mm",
  angleUnit: "rad",
  matrixLayout: "column-major",
  vectorConvention: "column-vector",
});

export const CAD_KERNEL_UTILS_RESTRICTIONS = Object.freeze({
  kernelInitialization: false,
  wasmLoading: false,
  workerCreation: false,
  workerExecution: false,
  openCascadeExecution: false,
  geometryExecution: false,
  exactCadModeling: false,
  nativeHandleAllocation: false,
  solidPrimitiveExecution: false,
  profileModeling: false,
  booleanExecution: false,
  solidModification: false,
  featureGraphExecution: false,
  featureRebuilding: false,
  topologyExtraction: false,
  topologyMutation: false,
  tessellationExecution: false,
  meshGeneration: false,
  commandRegistration: false,
  commandExecution: false,
  transactionExecution: false,
  transactionCommit: false,
  transactionRollback: false,
  undoExecution: false,
  redoExecution: false,
  historyRecording: false,
  snappingExecution: false,
  constraintSolving: false,
  workspaceMutation: false,
  zustandMutation: false,
  geometryImport: false,
  geometryExport: false,
  manufacturingValidation: false,
  projectPersistence: false,
  projectIntegration: false,
  backendIntegration: false,
});

/* -------------------------------------------------------------------------- */
/* 02. Numerical defaults and resource limits                                 */
/* -------------------------------------------------------------------------- */

/**
 * Conservative utility-level limits.
 *
 * These limits do not replace the kernel configuration.
 * Configured limits can make these budgets more restrictive.
 */

export const CAD_KERNEL_UTILS_DEFAULTS = Object.freeze({
  linearTolerance: 1e-6,
  angularTolerance: 1e-6,
  zeroTolerance: 1e-9,
  matrixTolerance: 1e-9,
  minimumLength: 0.001,
  maximumLength: 100000,
  maximumCoordinate: 100000,
  minimumRadius: 0.001,
  maximumRadius: 50000,
  minimumScale: 0.0001,
  maximumScale: 10000,
  fullCircle: Math.PI * 2,
});

export const CAD_KERNEL_UTILS_LIMITS = Object.freeze({
  maximumIdentifierLength: 128,
  maximumIdentifiers: 10000,
  maximumPoints: 100000,
  maximumFeatures: 10000,
  maximumDependenciesPerFeature: 128,
  maximumDependencyEdges: 50000,
  maximumBooleanOperands: 100,
  maximumPayloadBytes: 1048576,
  maximumPayloadDepth: 20,
  maximumPayloadNodes: 100000,
  maximumIssues: 250,
  maximumMatrixMagnitude: 1e12,
});

export const CAD_KERNEL_UNIT_FACTORS = Object.freeze({
  mm: 1,
  cm: 10,
  m: 1000,
  in: 25.4,
  ft: 304.8,
  um: 0.001,
});

export const CAD_KERNEL_UTILS_VALIDATION_CODE = Object.freeze({
  OK: "OK",
  INVALID_NUMBER: "INVALID_NUMBER",
  INVALID_DIMENSION: "INVALID_DIMENSION",
  INVALID_VECTOR: "INVALID_VECTOR",
  INVALID_MATRIX: "INVALID_MATRIX",
  INVALID_UNIT: "INVALID_UNIT",
  INVALID_PLANE: "INVALID_PLANE",
  INVALID_IDENTIFIER: "INVALID_IDENTIFIER",
  INVALID_REVISION: "INVALID_REVISION",
  INVALID_PARAMETER: "INVALID_PARAMETER",
  INVALID_PRIMITIVE: "INVALID_PRIMITIVE",
  INVALID_PROFILE: "INVALID_PROFILE",
  INVALID_OPERAND: "INVALID_OPERAND",
  INVALID_REFERENCE: "INVALID_REFERENCE",
  INVALID_FEATURE: "INVALID_FEATURE",
  INVALID_GRAPH: "INVALID_GRAPH",
  INVALID_RESOURCE: "INVALID_RESOURCE",
  INVALID_PAYLOAD: "INVALID_PAYLOAD",
  DUPLICATE_IDENTIFIER: "DUPLICATE_IDENTIFIER",
  DUPLICATE_DEPENDENCY: "DUPLICATE_DEPENDENCY",
  MISSING_DEPENDENCY: "MISSING_DEPENDENCY",
  SELF_DEPENDENCY: "SELF_DEPENDENCY",
  CIRCULAR_DEPENDENCY: "CIRCULAR_DEPENDENCY",
  DEGENERATE_GEOMETRY: "DEGENERATE_GEOMETRY",
  SINGULAR_MATRIX: "SINGULAR_MATRIX",
  STALE_REVISION: "STALE_REVISION",
  RESOURCE_BUDGET_EXCEEDED: "RESOURCE_BUDGET_EXCEEDED",
  DEPENDENCY_UNVERIFIED: "DEPENDENCY_UNVERIFIED",
  CONFIGURATION_MISMATCH: "CONFIGURATION_MISMATCH",
  EXECUTION_DISABLED: "EXECUTION_DISABLED",
  UNSUPPORTED_CONTRACT: "UNSUPPORTED_CONTRACT",
  INCOMPLETE_VALIDATION: "INCOMPLETE_VALIDATION",
});

const CODE = CAD_KERNEL_UTILS_VALIDATION_CODE;
const DEFAULTS = CAD_KERNEL_UTILS_DEFAULTS;
const LIMITS = CAD_KERNEL_UTILS_LIMITS;

const FORBIDDEN_KEYS = new Set(["__proto__", "prototype", "constructor"]);

/* -------------------------------------------------------------------------- */
/* 03. Internal helpers                                                       */
/* -------------------------------------------------------------------------- */

function deepFreeze(value) {
  if (value === null || typeof value !== "object") {
    return value;
  }

  for (const child of Object.values(value)) {
    deepFreeze(child);
  }

  return Object.freeze(value);
}

function isPlainObject(value) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function hasOwn(value, key) {
  return (
    value !== null && typeof value === "object" && Object.hasOwn(value, key)
  );
}

function compareIdentifiers(left, right) {
  return left < right ? -1 : left > right ? 1 : 0;
}

function hasExactKeys(value, keys) {
  if (!isPlainObject(value)) {
    return false;
  }

  const actual = Object.keys(value);

  return (
    actual.length === keys.length && keys.every((key) => hasOwn(value, key))
  );
}

function cloneData(value) {
  return JSON.parse(JSON.stringify(value));
}

function normalizeZero(value) {
  return Object.is(value, -0) ? 0 : value;
}

function isValidTolerance(value) {
  return Number.isFinite(value) && value > 0 && value <= 1;
}

function isSafeResult(value) {
  return Number.isFinite(value);
}

function getConfiguredLimit(name, fallback) {
  const value = kernelConfig.CAD_KERNEL_RESOURCE_LIMITS?.[name];

  return Number.isSafeInteger(value) && value > 0
    ? Math.min(value, fallback)
    : fallback;
}

function getEffectiveLimits() {
  return Object.freeze({
    maximumFeatures: getConfiguredLimit(
      "maximumFeatures",
      LIMITS.maximumFeatures,
    ),

    maximumDependencyEdges: getConfiguredLimit(
      "maximumDependencyEdges",
      LIMITS.maximumDependencyEdges,
    ),

    maximumDependenciesPerFeature: getConfiguredLimit(
      "maximumDependenciesPerFeature",
      LIMITS.maximumDependenciesPerFeature,
    ),

    maximumPayloadBytes: getConfiguredLimit(
      "maximumPayloadBytes",
      LIMITS.maximumPayloadBytes,
    ),

    maximumPayloadDepth: getConfiguredLimit(
      "maximumPayloadDepth",
      LIMITS.maximumPayloadDepth,
    ),

    maximumPayloadNodes: getConfiguredLimit(
      "maximumPayloadNodes",
      LIMITS.maximumPayloadNodes,
    ),
  });
}

/* -------------------------------------------------------------------------- */
/* 04. Validation reports                                                     */
/* -------------------------------------------------------------------------- */

export function createCadKernelUtilsIssue(code, path, message) {
  return Object.freeze({
    code,
    path,
    message,
    severity: "error",
  });
}

export function createCadKernelUtilsReport(issues = [], details = {}) {
  const complete =
    details.complete !== false && issues.length <= LIMITS.maximumIssues;

  return deepFreeze({
    ...details,

    version: CAD_KERNEL_UTILS_VERSION,
    phase: CAD_KERNEL_UTILS_PHASE,
    mode: CAD_KERNEL_UTILS_MODE,

    valid: issues.length === 0 && complete,

    code: issues[0]?.code ?? (complete ? CODE.OK : CODE.INCOMPLETE_VALIDATION),

    complete,

    issueCount: issues.length,

    issues: issues.slice(0, LIMITS.maximumIssues),

    issuesTruncated: issues.length > LIMITS.maximumIssues,

    executionEnabled: false,
    geometryGenerated: false,
    workspaceMutated: false,
    runtimeVerified: false,
    technicalAcceptancePassed: false,
  });
}

function invalidReport(code, path, message, details = {}) {
  return createCadKernelUtilsReport(
    [createCadKernelUtilsIssue(code, path, message)],
    details,
  );
}

export class CadKernelUtilsError extends Error {
  constructor(message, report) {
    super(message);

    this.name = "CadKernelUtilsError";
    this.report = report;
    this.issues = report?.issues ?? [];
  }
}

/* -------------------------------------------------------------------------- */
/* 05. Bounded serializable payload validation                                */
/* -------------------------------------------------------------------------- */

/**
 * Reuses the Phase 5 serializer where its expected
 * interface is available.
 *
 * This module does not treat serialization validation
 * as a security sandbox for hostile JavaScript proxies.
 */

export function validateCadKernelSerializablePayload(value, options = {}) {
  if (!isPlainObject(options)) {
    return invalidReport(
      CODE.INVALID_PARAMETER,
      "options",
      "Serialization options must be a plain object.",
    );
  }

  const effective = getEffectiveLimits();

  const maximumBytes = options.maximumBytes ?? effective.maximumPayloadBytes;

  const maximumDepth = options.maximumDepth ?? effective.maximumPayloadDepth;

  const maximumNodes = options.maximumNodes ?? effective.maximumPayloadNodes;

  const limitsValid = [
    [maximumBytes, effective.maximumPayloadBytes],
    [maximumDepth, effective.maximumPayloadDepth],
    [maximumNodes, effective.maximumPayloadNodes],
  ].every(
    ([limitValue, maximum]) =>
      Number.isSafeInteger(limitValue) &&
      limitValue > 0 &&
      limitValue <= maximum,
  );

  if (!limitsValid) {
    return invalidReport(
      CODE.INVALID_RESOURCE,
      "options",
      "Invalid serialization resource limits.",
    );
  }

  if (typeof basicToolsUtils.validateBasicSerializablePayload !== "function") {
    return invalidReport(
      CODE.DEPENDENCY_UNVERIFIED,
      "basicToolsUtils.validateBasicSerializablePayload",
      "Shared serialization validator is unavailable.",
      { complete: false },
    );
  }

  try {
    const shared = basicToolsUtils.validateBasicSerializablePayload(value);

    if (shared?.valid !== true || shared?.complete !== true) {
      return invalidReport(
        CODE.INVALID_PAYLOAD,
        "payload",
        "Shared serialization validation rejected the payload.",
        { complete: false },
      );
    }

    const stack = [{ value, depth: 0 }];
    let visitedNodes = 0;

    while (stack.length > 0) {
      const current = stack.pop();

      visitedNodes += 1;

      if (visitedNodes > maximumNodes || current.depth > maximumDepth) {
        return invalidReport(
          CODE.RESOURCE_BUDGET_EXCEEDED,
          "payload",
          "Payload exceeds its depth or node budget.",
          {
            complete: false,
            visitedNodes,
          },
        );
      }

      if (current.value !== null && typeof current.value === "object") {
        const children = Object.values(current.value);

        if (visitedNodes + stack.length + children.length > maximumNodes) {
          return invalidReport(
            CODE.RESOURCE_BUDGET_EXCEEDED,
            "payload",
            "Payload exceeds its node budget.",
            { complete: false },
          );
        }

        for (const child of children) {
          stack.push({
            value: child,
            depth: current.depth + 1,
          });
        }
      }
    }

    const serialized = JSON.stringify(value);

    if (typeof serialized !== "string") {
      return invalidReport(
        CODE.INVALID_PAYLOAD,
        "payload",
        "Payload cannot be serialized.",
      );
    }

    const byteLength = new TextEncoder().encode(serialized).length;

    if (byteLength > maximumBytes) {
      return invalidReport(
        CODE.RESOURCE_BUDGET_EXCEEDED,
        "payload",
        "Payload exceeds its byte budget.",
        {
          byteLength,
          maximumBytes,
        },
      );
    }

    return createCadKernelUtilsReport([], {
      byteLength,
      visitedNodes,
      maximumBytes,
      maximumDepth,
      maximumNodes,
      sharedValidatorUsed: true,
    });
  } catch {
    return invalidReport(
      CODE.INVALID_PAYLOAD,
      "payload",
      "Payload inspection failed.",
      { complete: false },
    );
  }
}

/* -------------------------------------------------------------------------- */
/* 06. Finite number validation                                               */
/* -------------------------------------------------------------------------- */

export function isCadKernelFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

export function isCadKernelSafeInteger(value) {
  return Number.isSafeInteger(value);
}

export function isCadKernelNumberInRange(value, minimum, maximum) {
  return (
    isCadKernelFiniteNumber(value) &&
    isCadKernelFiniteNumber(minimum) &&
    isCadKernelFiniteNumber(maximum) &&
    minimum <= maximum &&
    value >= minimum &&
    value <= maximum
  );
}

export function validateCadKernelNumber(
  value,
  {
    minimum = -Number.MAX_VALUE,
    maximum = Number.MAX_VALUE,
    integer = false,
    path = "value",
  } = {},
) {
  if (
    typeof integer !== "boolean" ||
    !isCadKernelNumberInRange(value, minimum, maximum) ||
    (integer && !Number.isSafeInteger(value))
  ) {
    return invalidReport(
      CODE.INVALID_NUMBER,
      path,
      "Number is invalid or outside its permitted range.",
    );
  }

  return createCadKernelUtilsReport([], {
    value: normalizeZero(value),
  });
}

export function validateCadKernelLength(value) {
  return validateCadKernelNumber(value, {
    minimum: DEFAULTS.minimumLength,
    maximum: DEFAULTS.maximumLength,
    path: "length",
  });
}

export function validateCadKernelRadius(value) {
  return validateCadKernelNumber(value, {
    minimum: DEFAULTS.minimumRadius,
    maximum: DEFAULTS.maximumRadius,
    path: "radius",
  });
}

export function validateCadKernelScale(value) {
  return validateCadKernelNumber(value, {
    minimum: DEFAULTS.minimumScale,
    maximum: DEFAULTS.maximumScale,
    path: "scale",
  });
}

export function clampCadKernelNumber(value, minimum, maximum) {
  if (
    ![value, minimum, maximum].every(isCadKernelFiniteNumber) ||
    minimum > maximum
  ) {
    return null;
  }

  return normalizeZero(Math.min(maximum, Math.max(minimum, value)));
}

/* -------------------------------------------------------------------------- */
/* 07. Geometry tolerance helpers                                             */
/* -------------------------------------------------------------------------- */

export function areCadKernelNumbersEqual(
  left,
  right,
  tolerance = DEFAULTS.linearTolerance,
) {
  if (
    !isCadKernelFiniteNumber(left) ||
    !isCadKernelFiniteNumber(right) ||
    !isValidTolerance(tolerance)
  ) {
    return false;
  }

  return Math.abs(left - right) <= tolerance;
}

export function isCadKernelNearlyZero(
  value,
  tolerance = DEFAULTS.zeroTolerance,
) {
  return areCadKernelNumbersEqual(value, 0, tolerance);
}

export function compareCadKernelNumbers(
  left,
  right,
  tolerance = DEFAULTS.linearTolerance,
) {
  if (
    !isCadKernelFiniteNumber(left) ||
    !isCadKernelFiniteNumber(right) ||
    !isValidTolerance(tolerance)
  ) {
    return null;
  }

  if (areCadKernelNumbersEqual(left, right, tolerance)) {
    return 0;
  }

  return left < right ? -1 : 1;
}

export function roundCadKernelNumber(value, precision = 6) {
  if (
    !isCadKernelFiniteNumber(value) ||
    !Number.isSafeInteger(precision) ||
    precision < 0 ||
    precision > 12
  ) {
    return null;
  }

  return normalizeZero(Number(value.toFixed(precision)));
}

/* -------------------------------------------------------------------------- */
/* 08. Unit conversion                                                        */
/* -------------------------------------------------------------------------- */

export function convertCadKernelLength(value, fromUnit = "mm", toUnit = "mm") {
  if (
    !isCadKernelFiniteNumber(value) ||
    !hasOwn(CAD_KERNEL_UNIT_FACTORS, fromUnit) ||
    !hasOwn(CAD_KERNEL_UNIT_FACTORS, toUnit)
  ) {
    return null;
  }

  const result =
    value *
    (CAD_KERNEL_UNIT_FACTORS[fromUnit] / CAD_KERNEL_UNIT_FACTORS[toUnit]);

  return isSafeResult(result) ? normalizeZero(result) : null;
}

export function convertCadKernelArea(value, fromUnit = "mm", toUnit = "mm") {
  const factor = convertCadKernelLength(1, fromUnit, toUnit);

  if (factor === null || !isCadKernelFiniteNumber(value) || value < 0) {
    return null;
  }

  const result = value * factor ** 2;

  return isSafeResult(result) ? result : null;
}

export function convertCadKernelVolume(value, fromUnit = "mm", toUnit = "mm") {
  const factor = convertCadKernelLength(1, fromUnit, toUnit);

  if (factor === null || !isCadKernelFiniteNumber(value) || value < 0) {
    return null;
  }

  const result = value * factor ** 3;

  return isSafeResult(result) ? result : null;
}

/* -------------------------------------------------------------------------- */
/* 09. Angle conversion and normalization                                     */
/* -------------------------------------------------------------------------- */

export function cadKernelDegreesToRadians(value) {
  if (!isCadKernelFiniteNumber(value)) {
    return null;
  }

  const result = value * (Math.PI / 180);

  return isSafeResult(result) ? result : null;
}

export function cadKernelRadiansToDegrees(value) {
  if (!isCadKernelFiniteNumber(value)) {
    return null;
  }

  const result = value * (180 / Math.PI);

  return isSafeResult(result) ? result : null;
}

export function normalizeCadKernelAngle(value) {
  if (!isCadKernelFiniteNumber(value)) {
    return null;
  }

  const fullCircle = DEFAULTS.fullCircle;

  const remainder = value % fullCircle;

  return normalizeZero(remainder < 0 ? remainder + fullCircle : remainder);
}

export function normalizeCadKernelSignedAngle(value) {
  const angle = normalizeCadKernelAngle(value);

  if (angle === null) {
    return null;
  }

  return angle >= Math.PI ? angle - DEFAULTS.fullCircle : angle;
}

export function getCadKernelAngularDistance(left, right) {
  const a = normalizeCadKernelAngle(left);
  const b = normalizeCadKernelAngle(right);

  if (a === null || b === null) {
    return null;
  }

  const difference = Math.abs(a - b);

  return Math.min(difference, DEFAULTS.fullCircle - difference);
}

export function areCadKernelAnglesEqual(
  left,
  right,
  tolerance = DEFAULTS.angularTolerance,
) {
  const distance = getCadKernelAngularDistance(left, right);

  return (
    distance !== null && isValidTolerance(tolerance) && distance <= tolerance
  );
}

/* -------------------------------------------------------------------------- */
/* 10. Vector factories                                                       */
/* -------------------------------------------------------------------------- */

/**
 * Public vectors use serializable { x, y, z } objects.
 *
 * Array input is accepted through the shared Phase 5
 * conversion functions.
 */

export function createCadKernelVector2(x = 0, y = 0) {
  if (![x, y].every(isCadKernelFiniteNumber)) {
    return null;
  }

  return Object.freeze({
    x: normalizeZero(x),
    y: normalizeZero(y),
  });
}

export function createCadKernelVector3(x = 0, y = 0, z = 0) {
  if (![x, y, z].every(isCadKernelFiniteNumber)) {
    return null;
  }

  return Object.freeze({
    x: normalizeZero(x),
    y: normalizeZero(y),
    z: normalizeZero(z),
  });
}

export function toCadKernelVector2(value) {
  if (typeof basicToolsUtils.toBasicPoint2D !== "function") {
    return null;
  }

  try {
    const vector = basicToolsUtils.toBasicPoint2D(value);

    return vector ? createCadKernelVector2(vector[0], vector[1]) : null;
  } catch {
    return null;
  }
}

export function toCadKernelVector3(value) {
  if (typeof basicToolsUtils.toBasicPoint3D !== "function") {
    return null;
  }

  try {
    const vector = basicToolsUtils.toBasicPoint3D(value);

    return vector
      ? createCadKernelVector3(vector[0], vector[1], vector[2])
      : null;
  } catch {
    return null;
  }
}

export function validateCadKernelVector3(
  value,
  { maximumMagnitude = DEFAULTS.maximumCoordinate, path = "vector" } = {},
) {
  const vector = toCadKernelVector3(value);

  if (
    !vector ||
    !isCadKernelFiniteNumber(maximumMagnitude) ||
    maximumMagnitude <= 0 ||
    Object.values(vector).some(
      (component) => Math.abs(component) > maximumMagnitude,
    )
  ) {
    return invalidReport(
      CODE.INVALID_VECTOR,
      path,
      "Invalid vector or coordinate limit exceeded.",
    );
  }

  return createCadKernelUtilsReport([], {
    vector,
  });
}

/* -------------------------------------------------------------------------- */
/* 11. Vector arithmetic                                                      */
/* -------------------------------------------------------------------------- */

export function addCadKernelVectors(left, right) {
  const a = toCadKernelVector3(left);
  const b = toCadKernelVector3(right);

  if (!a || !b) {
    return null;
  }

  return createCadKernelVector3(a.x + b.x, a.y + b.y, a.z + b.z);
}

export function subtractCadKernelVectors(left, right) {
  const a = toCadKernelVector3(left);
  const b = toCadKernelVector3(right);

  if (!a || !b) {
    return null;
  }

  return createCadKernelVector3(a.x - b.x, a.y - b.y, a.z - b.z);
}

export function scaleCadKernelVector(value, scalar) {
  const vector = toCadKernelVector3(value);

  if (!vector || !isCadKernelFiniteNumber(scalar)) {
    return null;
  }

  return createCadKernelVector3(
    vector.x * scalar,
    vector.y * scalar,
    vector.z * scalar,
  );
}

export function dotCadKernelVectors(left, right) {
  const a = toCadKernelVector3(left);
  const b = toCadKernelVector3(right);

  if (!a || !b) {
    return null;
  }

  const result = a.x * b.x + a.y * b.y + a.z * b.z;

  return isSafeResult(result) ? normalizeZero(result) : null;
}

export function crossCadKernelVectors(left, right) {
  const a = toCadKernelVector3(left);
  const b = toCadKernelVector3(right);

  if (!a || !b) {
    return null;
  }

  return createCadKernelVector3(
    a.y * b.z - a.z * b.y,
    a.z * b.x - a.x * b.z,
    a.x * b.y - a.y * b.x,
  );
}

export function getCadKernelVectorLength(value) {
  const vector = toCadKernelVector3(value);

  if (!vector) {
    return null;
  }

  const result = Math.hypot(vector.x, vector.y, vector.z);

  return isSafeResult(result) ? result : null;
}

export function normalizeCadKernelVector(
  value,
  tolerance = DEFAULTS.zeroTolerance,
) {
  const vector = toCadKernelVector3(value);

  if (!vector || !isValidTolerance(tolerance)) {
    return null;
  }

  const length = getCadKernelVectorLength(vector);

  if (length === null || length <= tolerance) {
    return null;
  }

  return scaleCadKernelVector(vector, 1 / length);
}

export function getCadKernelPointDistance(left, right) {
  const difference = subtractCadKernelVectors(left, right);

  return difference ? getCadKernelVectorLength(difference) : null;
}

export function areCadKernelPointsEqual(
  left,
  right,
  tolerance = DEFAULTS.linearTolerance,
) {
  const distance = getCadKernelPointDistance(left, right);

  return (
    distance !== null && isValidTolerance(tolerance) && distance <= tolerance
  );
}

export function getCadKernelMidpoint(left, right) {
  const a = toCadKernelVector3(left);
  const b = toCadKernelVector3(right);

  if (!a || !b) {
    return null;
  }

  return createCadKernelVector3(
    a.x / 2 + b.x / 2,
    a.y / 2 + b.y / 2,
    a.z / 2 + b.z / 2,
  );
}

export function interpolateCadKernelVectors(left, right, factor) {
  if (!isCadKernelNumberInRange(factor, 0, 1)) {
    return null;
  }

  const a = scaleCadKernelVector(left, 1 - factor);
  const b = scaleCadKernelVector(right, factor);

  return a && b ? addCadKernelVectors(a, b) : null;
}

export function getCadKernelVectorAngle(left, right) {
  const a = normalizeCadKernelVector(left);
  const b = normalizeCadKernelVector(right);

  if (!a || !b) {
    return null;
  }

  const cross = crossCadKernelVectors(a, b);
  const dot = dotCadKernelVectors(a, b);

  if (!cross || dot === null) {
    return null;
  }

  const sine = getCadKernelVectorLength(cross);

  return sine === null ? null : Math.atan2(sine, dot);
}

export function areCadKernelVectorsParallel(
  left,
  right,
  tolerance = DEFAULTS.angularTolerance,
) {
  const angle = getCadKernelVectorAngle(left, right);

  return (
    angle !== null &&
    isValidTolerance(tolerance) &&
    Math.min(angle, Math.PI - angle) <= tolerance
  );
}

export function areCadKernelVectorsPerpendicular(
  left,
  right,
  tolerance = DEFAULTS.angularTolerance,
) {
  const angle = getCadKernelVectorAngle(left, right);

  return (
    angle !== null &&
    isValidTolerance(tolerance) &&
    Math.abs(angle - Math.PI / 2) <= tolerance
  );
}

/* -------------------------------------------------------------------------- */
/* 12. Construction plane contracts                                           */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_PLANE_BASES = deepFreeze({
  XY: {
    u: { x: 1, y: 0, z: 0 },
    v: { x: 0, y: 1, z: 0 },
    normal: { x: 0, y: 0, z: 1 },
  },

  XZ: {
    u: { x: 1, y: 0, z: 0 },
    v: { x: 0, y: 0, z: -1 },
    normal: { x: 0, y: 1, z: 0 },
  },

  YZ: {
    u: { x: 0, y: 1, z: 0 },
    v: { x: 0, y: 0, z: 1 },
    normal: { x: 1, y: 0, z: 0 },
  },
});

export function getCadKernelPlaneBasis(plane) {
  return hasOwn(CAD_KERNEL_PLANE_BASES, plane)
    ? CAD_KERNEL_PLANE_BASES[plane]
    : null;
}

export function createCadKernelConstructionPlane(
  plane = "XZ",
  origin = { x: 0, y: 0, z: 0 },
) {
  const basis = getCadKernelPlaneBasis(plane);

  const originReport = validateCadKernelVector3(origin);

  if (!basis || !originReport.valid) {
    return null;
  }

  return deepFreeze({
    plane,
    origin: originReport.vector,
    u: basis.u,
    v: basis.v,
    normal: basis.normal,
    handedness: "right",
    upAxis: "Y",
    lengthUnit: "mm",
  });
}

export function validateCadKernelConstructionPlane(descriptor) {
  const data = validateCadKernelSerializablePayload(descriptor);

  if (!data.valid || !isPlainObject(descriptor)) {
    return invalidReport(
      CODE.INVALID_PLANE,
      "plane",
      "Invalid construction plane descriptor.",
    );
  }

  const expected = createCadKernelConstructionPlane(
    descriptor.plane,
    descriptor.origin,
  );

  if (
    !expected ||
    !hasExactKeys(descriptor, Object.keys(expected)) ||
    descriptor.handedness !== "right" ||
    descriptor.upAxis !== "Y" ||
    descriptor.lengthUnit !== "mm" ||
    !["u", "v", "normal"].every((key) =>
      areCadKernelPointsEqual(
        descriptor[key],
        expected[key],
        DEFAULTS.matrixTolerance,
      ),
    )
  ) {
    return invalidReport(
      CODE.INVALID_PLANE,
      "plane",
      "Construction plane basis or coordinates are invalid.",
    );
  }

  return createCadKernelUtilsReport([], {
    plane: expected,
  });
}

export function cadKernelPlaneToWorld(point, plane, normalOffset = 0) {
  const local = toCadKernelVector2(point);

  const planeReport = validateCadKernelConstructionPlane(plane);

  if (!local || !planeReport.valid || !isCadKernelFiniteNumber(normalOffset)) {
    return null;
  }

  const basis = planeReport.plane;

  return createCadKernelVector3(
    basis.origin.x +
      local.x * basis.u.x +
      local.y * basis.v.x +
      normalOffset * basis.normal.x,

    basis.origin.y +
      local.x * basis.u.y +
      local.y * basis.v.y +
      normalOffset * basis.normal.y,

    basis.origin.z +
      local.x * basis.u.z +
      local.y * basis.v.z +
      normalOffset * basis.normal.z,
  );
}

export function cadKernelWorldToPlane(point, plane) {
  const world = toCadKernelVector3(point);

  const planeReport = validateCadKernelConstructionPlane(plane);

  if (!world || !planeReport.valid) {
    return null;
  }

  const basis = planeReport.plane;

  const relative = subtractCadKernelVectors(world, basis.origin);

  if (!relative) {
    return null;
  }

  const u = dotCadKernelVectors(relative, basis.u);
  const v = dotCadKernelVectors(relative, basis.v);

  const normalDistance = dotCadKernelVectors(relative, basis.normal);

  if ([u, v, normalDistance].some((value) => value === null)) {
    return null;
  }

  return Object.freeze({
    u,
    v,
    normalDistance,

    onPlane: Math.abs(normalDistance) <= DEFAULTS.linearTolerance,
  });
}

export function projectCadKernelPointOntoPlane(point, plane) {
  const local = cadKernelWorldToPlane(point, plane);

  return local ? cadKernelPlaneToWorld([local.u, local.v], plane) : null;
}

/* -------------------------------------------------------------------------- */
/* 13. Transformation matrix utilities                                        */
/* -------------------------------------------------------------------------- */

export function createCadKernelIdentityMatrix() {
  return Object.freeze([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
}

export function isCadKernelMatrix4(value) {
  if (!Array.isArray(value) || value.length !== 16) {
    return false;
  }

  for (let index = 0; index < 16; index += 1) {
    const descriptor = Object.getOwnPropertyDescriptor(value, index);

    if (
      !descriptor ||
      !hasOwn(descriptor, "value") ||
      !isCadKernelFiniteNumber(descriptor.value) ||
      Math.abs(descriptor.value) > LIMITS.maximumMatrixMagnitude
    ) {
      return false;
    }
  }

  return true;
}

export function validateCadKernelMatrix4(value) {
  if (!isCadKernelMatrix4(value)) {
    return invalidReport(
      CODE.INVALID_MATRIX,
      "matrix",
      "Expected a finite 16-component matrix.",
    );
  }

  return createCadKernelUtilsReport([], {
    matrix: [...value],
    layout: "column-major",
  });
}

export function isCadKernelAffineMatrix(
  matrix,
  tolerance = DEFAULTS.matrixTolerance,
) {
  return (
    isCadKernelMatrix4(matrix) &&
    isValidTolerance(tolerance) &&
    Math.abs(matrix[3]) <= tolerance &&
    Math.abs(matrix[7]) <= tolerance &&
    Math.abs(matrix[11]) <= tolerance &&
    Math.abs(matrix[15] - 1) <= tolerance
  );
}

export function multiplyCadKernelMatrices(left, right) {
  if (!isCadKernelMatrix4(left) || !isCadKernelMatrix4(right)) {
    return null;
  }

  const result = new Array(16).fill(0);

  for (let column = 0; column < 4; column += 1) {
    for (let row = 0; row < 4; row += 1) {
      let value = 0;

      for (let index = 0; index < 4; index += 1) {
        value += left[index * 4 + row] * right[column * 4 + index];
      }

      result[column * 4 + row] = normalizeZero(value);
    }
  }

  return isCadKernelMatrix4(result) ? Object.freeze(result) : null;
}

export function transposeCadKernelMatrix(matrix) {
  if (!isCadKernelMatrix4(matrix)) {
    return null;
  }

  const result = new Array(16);

  for (let row = 0; row < 4; row += 1) {
    for (let column = 0; column < 4; column += 1) {
      result[column * 4 + row] = matrix[row * 4 + column];
    }
  }

  return Object.freeze(result);
}

export function createCadKernelTranslationMatrix(position) {
  const report = validateCadKernelVector3(position);

  if (!report.valid) {
    return null;
  }

  const { x, y, z } = report.vector;

  return Object.freeze([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
}

export function createCadKernelScaleMatrix(scale) {
  const vector = toCadKernelVector3(scale);

  if (
    !vector ||
    !Object.values(vector).every((value) => validateCadKernelScale(value).valid)
  ) {
    return null;
  }

  return Object.freeze([
    vector.x,
    0,
    0,
    0,
    0,
    vector.y,
    0,
    0,
    0,
    0,
    vector.z,
    0,
    0,
    0,
    0,
    1,
  ]);
}

export function createCadKernelAxisRotationMatrix(axis, angle) {
  const unit = normalizeCadKernelVector(axis);

  if (!unit || !isCadKernelFiniteNumber(angle)) {
    return null;
  }

  const { x, y, z } = unit;

  const cosine = Math.cos(angle);
  const sine = Math.sin(angle);
  const t = 1 - cosine;

  return Object.freeze([
    t * x * x + cosine,
    t * x * y + sine * z,
    t * x * z - sine * y,
    0,

    t * x * y - sine * z,
    t * y * y + cosine,
    t * y * z + sine * x,
    0,

    t * x * z + sine * y,
    t * y * z - sine * x,
    t * z * z + cosine,
    0,

    0,
    0,
    0,
    1,
  ]);
}

export const CAD_KERNEL_EULER_ORDERS = Object.freeze([
  "XYZ",
  "XZY",
  "YXZ",
  "YZX",
  "ZXY",
  "ZYX",
]);

export function createCadKernelEulerMatrix(rotation, order = "XYZ") {
  const angles = toCadKernelVector3(rotation);

  if (!angles || !CAD_KERNEL_EULER_ORDERS.includes(order)) {
    return null;
  }

  const axes = {
    X: [1, 0, 0],
    Y: [0, 1, 0],
    Z: [0, 0, 1],
  };

  let result = createCadKernelIdentityMatrix();

  for (const axis of order) {
    const matrix = createCadKernelAxisRotationMatrix(
      axes[axis],
      angles[axis.toLowerCase()],
    );

    result = multiplyCadKernelMatrices(result, matrix);

    if (!result) {
      return null;
    }
  }

  return result;
}

/**
 * Compose a world-space T * R * S matrix.
 * Euler rotations use the intrinsic convention.
 */

export function composeCadKernelTransform({
  position = { x: 0, y: 0, z: 0 },
  rotation = { x: 0, y: 0, z: 0 },
  scale = { x: 1, y: 1, z: 1 },
  rotationOrder = "XYZ",
} = {}) {
  const translation = createCadKernelTranslationMatrix(position);

  const rotationMatrix = createCadKernelEulerMatrix(rotation, rotationOrder);

  const scaleMatrix = createCadKernelScaleMatrix(scale);

  if (!translation || !rotationMatrix || !scaleMatrix) {
    return null;
  }

  const rotationScale = multiplyCadKernelMatrices(rotationMatrix, scaleMatrix);

  return rotationScale
    ? multiplyCadKernelMatrices(translation, rotationScale)
    : null;
}

/* -------------------------------------------------------------------------- */
/* 14. Matrix determinant and inverse                                         */
/* -------------------------------------------------------------------------- */

export function getCadKernelAffineDeterminant(matrix) {
  if (!isCadKernelAffineMatrix(matrix)) {
    return null;
  }

  const a = matrix[0];
  const b = matrix[4];
  const c = matrix[8];

  const d = matrix[1];
  const e = matrix[5];
  const f = matrix[9];

  const g = matrix[2];
  const h = matrix[6];
  const i = matrix[10];

  const determinant =
    a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);

  return isSafeResult(determinant) ? normalizeZero(determinant) : null;
}

export function invertCadKernelAffineMatrix(
  matrix,
  tolerance = DEFAULTS.matrixTolerance,
) {
  if (!isCadKernelAffineMatrix(matrix) || !isValidTolerance(tolerance)) {
    return null;
  }

  const a = matrix[0];
  const b = matrix[4];
  const c = matrix[8];

  const d = matrix[1];
  const e = matrix[5];
  const f = matrix[9];

  const g = matrix[2];
  const h = matrix[6];
  const i = matrix[10];

  const determinant = getCadKernelAffineDeterminant(matrix);

  const magnitude = Math.max(
    Math.abs(a),
    Math.abs(b),
    Math.abs(c),
    Math.abs(d),
    Math.abs(e),
    Math.abs(f),
    Math.abs(g),
    Math.abs(h),
    Math.abs(i),
  );

  if (
    determinant === null ||
    magnitude === 0 ||
    Math.abs(determinant) <= tolerance * magnitude ** 3
  ) {
    return null;
  }

  const inverse = [
    (e * i - f * h) / determinant,
    (f * g - d * i) / determinant,
    (d * h - e * g) / determinant,
    0,

    (c * h - b * i) / determinant,
    (a * i - c * g) / determinant,
    (b * g - a * h) / determinant,
    0,

    (b * f - c * e) / determinant,
    (c * d - a * f) / determinant,
    (a * e - b * d) / determinant,
    0,

    0,
    0,
    0,
    1,
  ];

  const x = matrix[12];
  const y = matrix[13];
  const z = matrix[14];

  inverse[12] = -(inverse[0] * x + inverse[4] * y + inverse[8] * z);

  inverse[13] = -(inverse[1] * x + inverse[5] * y + inverse[9] * z);

  inverse[14] = -(inverse[2] * x + inverse[6] * y + inverse[10] * z);

  return isCadKernelMatrix4(inverse)
    ? Object.freeze(inverse.map(normalizeZero))
    : null;
}

export function getCadKernelMatrixOrientation(matrix) {
  const determinant = getCadKernelAffineDeterminant(matrix);

  if (determinant === null) {
    return null;
  }

  if (!invertCadKernelAffineMatrix(matrix)) {
    return "degenerate";
  }

  return determinant < 0 ? "reflected" : "proper";
}

export function transformCadKernelPoint(point, matrix) {
  const vector = toCadKernelVector3(point);

  if (!vector || !isCadKernelAffineMatrix(matrix)) {
    return null;
  }

  const { x, y, z } = vector;

  return createCadKernelVector3(
    matrix[0] * x + matrix[4] * y + matrix[8] * z + matrix[12],

    matrix[1] * x + matrix[5] * y + matrix[9] * z + matrix[13],

    matrix[2] * x + matrix[6] * y + matrix[10] * z + matrix[14],
  );
}

export function transformCadKernelDirection(direction, matrix) {
  const vector = toCadKernelVector3(direction);

  if (!vector || !isCadKernelAffineMatrix(matrix)) {
    return null;
  }

  const { x, y, z } = vector;

  return createCadKernelVector3(
    matrix[0] * x + matrix[4] * y + matrix[8] * z,

    matrix[1] * x + matrix[5] * y + matrix[9] * z,

    matrix[2] * x + matrix[6] * y + matrix[10] * z,
  );
}

export function transformCadKernelNormal(normal, matrix) {
  const inverse = invertCadKernelAffineMatrix(matrix);

  if (!inverse) {
    return null;
  }

  const vector = toCadKernelVector3(normal);

  if (!vector) {
    return null;
  }

  const { x, y, z } = vector;

  return normalizeCadKernelVector({
    x: inverse[0] * x + inverse[1] * y + inverse[2] * z,

    y: inverse[4] * x + inverse[5] * y + inverse[6] * z,

    z: inverse[8] * x + inverse[9] * y + inverse[10] * z,
  });
}

/* -------------------------------------------------------------------------- */
/* 15. Bounding box calculations                                              */
/* -------------------------------------------------------------------------- */

export function createCadKernelBoundingBox(min, max) {
  const minimum = toCadKernelVector3(min);
  const maximum = toCadKernelVector3(max);

  if (
    !minimum ||
    !maximum ||
    minimum.x > maximum.x ||
    minimum.y > maximum.y ||
    minimum.z > maximum.z
  ) {
    return null;
  }

  const size = subtractCadKernelVectors(maximum, minimum);

  const center = getCadKernelMidpoint(minimum, maximum);

  if (!size || !center) {
    return null;
  }

  return deepFreeze({
    min: minimum,
    max: maximum,
    size,
    center,
    lengthUnit: "mm",
    exactGeometryVerified: false,
  });
}

export function calculateCadKernelBoundingBox(points) {
  if (
    !Array.isArray(points) ||
    points.length === 0 ||
    points.length > LIMITS.maximumPoints
  ) {
    return null;
  }

  const minimum = {
    x: Infinity,
    y: Infinity,
    z: Infinity,
  };

  const maximum = {
    x: -Infinity,
    y: -Infinity,
    z: -Infinity,
  };

  for (let index = 0; index < points.length; index += 1) {
    const descriptor = Object.getOwnPropertyDescriptor(points, index);

    if (!descriptor || !hasOwn(descriptor, "value")) {
      return null;
    }

    const point = toCadKernelVector3(descriptor.value);

    if (!point) {
      return null;
    }

    for (const axis of ["x", "y", "z"]) {
      minimum[axis] = Math.min(minimum[axis], point[axis]);

      maximum[axis] = Math.max(maximum[axis], point[axis]);
    }
  }

  return createCadKernelBoundingBox(minimum, maximum);
}

export function validateCadKernelBoundingBox(box) {
  const data = validateCadKernelSerializablePayload(box);

  if (!data.valid || !isPlainObject(box)) {
    return invalidReport(
      CODE.INVALID_PARAMETER,
      "boundingBox",
      "Invalid bounding box data.",
    );
  }

  const expected = createCadKernelBoundingBox(box.min, box.max);

  if (
    !expected ||
    !hasExactKeys(box, Object.keys(expected)) ||
    box.lengthUnit !== "mm" ||
    box.exactGeometryVerified !== false ||
    !areCadKernelPointsEqual(box.size, expected.size) ||
    !areCadKernelPointsEqual(box.center, expected.center)
  ) {
    return invalidReport(
      CODE.INVALID_PARAMETER,
      "boundingBox",
      "Bounding box values are inconsistent.",
    );
  }

  return createCadKernelUtilsReport([], {
    boundingBox: expected,
  });
}

export function getCadKernelBoundingBoxCorners(box) {
  const report = validateCadKernelBoundingBox(box);

  if (!report.valid) {
    return Object.freeze([]);
  }

  const { min, max } = report.boundingBox;

  const corners = [];

  for (const x of [min.x, max.x]) {
    for (const y of [min.y, max.y]) {
      for (const z of [min.z, max.z]) {
        corners.push(createCadKernelVector3(x, y, z));
      }
    }
  }

  return Object.freeze(corners);
}

export function transformCadKernelBoundingBox(box, matrix) {
  if (!isCadKernelAffineMatrix(matrix)) {
    return null;
  }

  const corners = getCadKernelBoundingBoxCorners(box);

  if (corners.length !== 8) {
    return null;
  }

  const transformed = corners.map((point) =>
    transformCadKernelPoint(point, matrix),
  );

  if (transformed.some((point) => point === null)) {
    return null;
  }

  return calculateCadKernelBoundingBox(transformed);
}

export function unionCadKernelBoundingBoxes(left, right) {
  const a = validateCadKernelBoundingBox(left);
  const b = validateCadKernelBoundingBox(right);

  if (!a.valid || !b.valid) {
    return null;
  }

  const first = a.boundingBox;
  const second = b.boundingBox;

  return createCadKernelBoundingBox(
    {
      x: Math.min(first.min.x, second.min.x),
      y: Math.min(first.min.y, second.min.y),
      z: Math.min(first.min.z, second.min.z),
    },
    {
      x: Math.max(first.max.x, second.max.x),
      y: Math.max(first.max.y, second.max.y),
      z: Math.max(first.max.z, second.max.z),
    },
  );
}

export function doCadKernelBoundingBoxesIntersect(
  left,
  right,
  tolerance = DEFAULTS.linearTolerance,
) {
  const a = validateCadKernelBoundingBox(left);
  const b = validateCadKernelBoundingBox(right);

  if (!a.valid || !b.valid || !isValidTolerance(tolerance)) {
    return false;
  }

  return ["x", "y", "z"].every(
    (axis) =>
      a.boundingBox.min[axis] <= b.boundingBox.max[axis] + tolerance &&
      a.boundingBox.max[axis] >= b.boundingBox.min[axis] - tolerance,
  );
}

export function getCadKernelBoundingBoxVolume(box) {
  const report = validateCadKernelBoundingBox(box);

  if (!report.valid) {
    return null;
  }

  const { x, y, z } = report.boundingBox.size;

  const result = x * y * z;

  return isSafeResult(result) ? result : null;
}

/* -------------------------------------------------------------------------- */
/* 16. Identifier and revision validation                                     */
/* -------------------------------------------------------------------------- */

export function isCadKernelUtilsIdentifier(value) {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= LIMITS.maximumIdentifierLength &&
    /^[a-zA-Z0-9][a-zA-Z0-9._:-]*$/.test(value) &&
    !FORBIDDEN_KEYS.has(value) &&
    typeof kernelConstants.isCadKernelIdentifier === "function" &&
    kernelConstants.isCadKernelIdentifier(value)
  );
}

export function isCadKernelUtilsRevision(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

export function validateCadKernelRevision(
  revision,
  expectedRevision = revision,
) {
  if (
    !isCadKernelUtilsRevision(revision) ||
    !isCadKernelUtilsRevision(expectedRevision)
  ) {
    return invalidReport(
      CODE.INVALID_REVISION,
      "revision",
      "Invalid revision number.",
    );
  }

  if (revision !== expectedRevision) {
    return invalidReport(
      CODE.STALE_REVISION,
      "revision",
      "Revision does not match the expected revision.",
      { stale: true },
    );
  }

  return createCadKernelUtilsReport([], {
    revision,
    expectedRevision,
    stale: false,
  });
}

export function getNextCadKernelRevision(revision) {
  if (
    !isCadKernelUtilsRevision(revision) ||
    revision >= Number.MAX_SAFE_INTEGER
  ) {
    return null;
  }

  return revision + 1;
}

export function validateCadKernelUniqueIdentifiers(
  identifiers,
  maximumIdentifiers = LIMITS.maximumIdentifiers,
) {
  if (
    !Array.isArray(identifiers) ||
    !Number.isSafeInteger(maximumIdentifiers) ||
    maximumIdentifiers < 1 ||
    maximumIdentifiers > LIMITS.maximumIdentifiers ||
    identifiers.length > maximumIdentifiers
  ) {
    return invalidReport(
      CODE.RESOURCE_BUDGET_EXCEEDED,
      "identifiers",
      "Identifier collection exceeds its budget.",
      { complete: false },
    );
  }

  const data = validateCadKernelSerializablePayload(identifiers);

  if (!data.valid) {
    return data;
  }

  const seen = new Set();
  const duplicates = new Set();
  const issues = [];

  for (let index = 0; index < identifiers.length; index += 1) {
    const identifier = identifiers[index];

    if (!isCadKernelUtilsIdentifier(identifier)) {
      issues.push(
        createCadKernelUtilsIssue(
          CODE.INVALID_IDENTIFIER,
          `identifiers[${index}]`,
          "Invalid identifier.",
        ),
      );

      continue;
    }

    if (seen.has(identifier)) {
      duplicates.add(identifier);

      issues.push(
        createCadKernelUtilsIssue(
          CODE.DUPLICATE_IDENTIFIER,
          `identifiers[${index}]`,
          "Duplicate identifier detected.",
        ),
      );
    }

    seen.add(identifier);
  }

  return createCadKernelUtilsReport(issues, {
    identifierCount: identifiers.length,
    uniqueIdentifierCount: seen.size,

    duplicateIdentifiers: [...duplicates].sort(compareIdentifiers),
  });
}

/* -------------------------------------------------------------------------- */
/* 17. Primitive parameter contracts                                          */
/* -------------------------------------------------------------------------- */

/**
 * Provisional parameter projections.
 *
 * These are not native OpenCascade constructor
 * signatures and do not create any geometry.
 */

export const CAD_KERNEL_PRIMITIVE_PARAMETER_CONTRACTS = deepFreeze({
  box: ["width", "height", "depth"],
  cylinder: ["radius", "height"],
  sphere: ["radius"],
  cone: ["bottomRadius", "topRadius", "height"],
  torus: ["majorRadius", "minorRadius"],
});

export function validateCadKernelPrimitiveParameters(type, parameters) {
  if (
    typeof kernelConstants.isCadKernelSolidPrimitive !== "function" ||
    !kernelConstants.isCadKernelSolidPrimitive(type) ||
    !hasOwn(CAD_KERNEL_PRIMITIVE_PARAMETER_CONTRACTS, type)
  ) {
    return invalidReport(
      CODE.UNSUPPORTED_CONTRACT,
      "type",
      "Primitive parameter contract is unavailable.",
    );
  }

  const data = validateCadKernelSerializablePayload(parameters);

  if (
    !data.valid ||
    !hasExactKeys(parameters, CAD_KERNEL_PRIMITIVE_PARAMETER_CONTRACTS[type])
  ) {
    return invalidReport(
      CODE.INVALID_PRIMITIVE,
      "parameters",
      "Primitive parameters do not match the contract.",
    );
  }

  const issues = [];

  for (const [key, value] of Object.entries(parameters)) {
    let valid;

    if (type === "cone" && ["bottomRadius", "topRadius"].includes(key)) {
      valid = value === 0 || validateCadKernelRadius(value).valid;
    } else if (key.toLowerCase().includes("radius")) {
      valid = validateCadKernelRadius(value).valid;
    } else {
      valid = validateCadKernelLength(value).valid;
    }

    if (!valid) {
      issues.push(
        createCadKernelUtilsIssue(
          CODE.INVALID_DIMENSION,
          `parameters.${key}`,
          "Invalid primitive dimension.",
        ),
      );
    }
  }

  if (
    type === "cone" &&
    parameters.bottomRadius === 0 &&
    parameters.topRadius === 0
  ) {
    issues.push(
      createCadKernelUtilsIssue(
        CODE.DEGENERATE_GEOMETRY,
        "parameters",
        "Both cone radii cannot be zero.",
      ),
    );
  }

  if (
    type === "torus" &&
    parameters.majorRadius - parameters.minorRadius < DEFAULTS.minimumLength
  ) {
    issues.push(
      createCadKernelUtilsIssue(
        CODE.DEGENERATE_GEOMETRY,
        "parameters.minorRadius",
        "Minor radius must be smaller than major radius.",
      ),
    );
  }

  return createCadKernelUtilsReport(issues, {
    primitiveType: type,

    parameters: issues.length === 0 ? cloneData(parameters) : null,

    parameterContractVerified: false,
    exactGeometryVerified: false,
  });
}

/* -------------------------------------------------------------------------- */
/* 18. Profile modelling parameter contracts                                  */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_PROFILE_PARAMETER_CONTRACTS = deepFreeze({
  extrude: ["profileId", "profileRevision", "distance", "direction"],

  revolve: [
    "profileId",
    "profileRevision",
    "axisOrigin",
    "axisDirection",
    "angle",
  ],

  sweep: [
    "profileId",
    "profileRevision",
    "pathId",
    "pathRevision",
    "orientation",
  ],

  loft: ["profiles", "closed"],
});

export function validateCadKernelProfileParameters(operation, parameters) {
  if (
    typeof kernelConstants.isCadKernelProfileOperation !== "function" ||
    !kernelConstants.isCadKernelProfileOperation(operation) ||
    !hasOwn(CAD_KERNEL_PROFILE_PARAMETER_CONTRACTS, operation)
  ) {
    return invalidReport(
      CODE.UNSUPPORTED_CONTRACT,
      "operation",
      "Unsupported profile parameter contract.",
    );
  }

  const data = validateCadKernelSerializablePayload(parameters);

  if (
    !data.valid ||
    !hasExactKeys(parameters, CAD_KERNEL_PROFILE_PARAMETER_CONTRACTS[operation])
  ) {
    return invalidReport(
      CODE.INVALID_PROFILE,
      "parameters",
      "Profile parameters do not match the contract.",
    );
  }

  const issues = [];

  function requireCondition(condition, path, message) {
    if (!condition) {
      issues.push(
        createCadKernelUtilsIssue(CODE.INVALID_PROFILE, path, message),
      );
    }
  }

  if (operation !== "loft") {
    requireCondition(
      isCadKernelUtilsIdentifier(parameters.profileId),
      "parameters.profileId",
      "Invalid profile identifier.",
    );

    requireCondition(
      isCadKernelUtilsRevision(parameters.profileRevision),
      "parameters.profileRevision",
      "Invalid profile revision.",
    );
  }

  if (operation === "extrude") {
    requireCondition(
      validateCadKernelLength(parameters.distance).valid,
      "parameters.distance",
      "Extrusion distance must be positive.",
    );

    requireCondition(
      normalizeCadKernelVector(parameters.direction) !== null,
      "parameters.direction",
      "Extrusion direction must be nonzero.",
    );
  }

  if (operation === "revolve") {
    requireCondition(
      validateCadKernelVector3(parameters.axisOrigin).valid,
      "parameters.axisOrigin",
      "Invalid revolution axis origin.",
    );

    requireCondition(
      normalizeCadKernelVector(parameters.axisDirection) !== null,
      "parameters.axisDirection",
      "Revolution axis must be nonzero.",
    );

    requireCondition(
      isCadKernelNumberInRange(
        parameters.angle,
        DEFAULTS.angularTolerance,
        DEFAULTS.fullCircle,
      ),
      "parameters.angle",
      "Invalid revolution angle.",
    );
  }

  if (operation === "sweep") {
    requireCondition(
      isCadKernelUtilsIdentifier(parameters.pathId) &&
        parameters.pathId !== parameters.profileId,
      "parameters.pathId",
      "Invalid or identical sweep path identifier.",
    );

    requireCondition(
      isCadKernelUtilsRevision(parameters.pathRevision),
      "parameters.pathRevision",
      "Invalid path revision.",
    );

    const orientations = Object.values(
      kernelConstants.CAD_KERNEL_SWEEP_ORIENTATION ?? {},
    );

    requireCondition(
      orientations.includes(parameters.orientation),
      "parameters.orientation",
      "Unsupported sweep orientation.",
    );
  }

  if (operation === "loft") {
    const profiles = parameters.profiles;

    const validProfiles =
      Array.isArray(profiles) &&
      profiles.length >= 2 &&
      profiles.length <= 100 &&
      profiles.every(
        (profile) =>
          hasExactKeys(profile, ["id", "revision"]) &&
          isCadKernelUtilsIdentifier(profile.id) &&
          isCadKernelUtilsRevision(profile.revision),
      );

    requireCondition(
      validProfiles,
      "parameters.profiles",
      "Loft requires two or more valid profile references.",
    );

    if (validProfiles) {
      requireCondition(
        new Set(profiles.map((profile) => profile.id)).size === profiles.length,
        "parameters.profiles",
        "Duplicate loft profiles are prohibited.",
      );
    }

    requireCondition(
      typeof parameters.closed === "boolean",
      "parameters.closed",
      "Closed must be a boolean.",
    );
  }

  return createCadKernelUtilsReport(issues, {
    operation,
    parameterContractVerified: false,
    profileExistenceVerified: false,
    profileClosureVerified: false,
    profilePlanarityVerified: false,
    selfIntersectionVerified: false,
    exactGeometryVerified: false,
  });
}

/* -------------------------------------------------------------------------- */
/* 19. Boolean operand validation                                             */
/* -------------------------------------------------------------------------- */

export function validateCadKernelBooleanOperands(operation, operands) {
  if (
    typeof kernelConstants.isCadKernelBooleanOperation !== "function" ||
    !kernelConstants.isCadKernelBooleanOperation(operation)
  ) {
    return invalidReport(
      CODE.UNSUPPORTED_CONTRACT,
      "operation",
      "Unknown Boolean operation.",
    );
  }

  const data = validateCadKernelSerializablePayload(operands);

  if (
    !data.valid ||
    !Array.isArray(operands) ||
    operands.length < 2 ||
    operands.length > LIMITS.maximumBooleanOperands
  ) {
    return invalidReport(
      CODE.INVALID_OPERAND,
      "operands",
      "Boolean operation requires bounded operand references.",
    );
  }

  const issues = [];
  const seen = new Set();

  operands.forEach((operand, index) => {
    const path = `operands[${index}]`;

    if (
      !hasExactKeys(operand, ["shapeId", "revision", "shapeType"]) ||
      !isCadKernelUtilsIdentifier(operand.shapeId) ||
      !isCadKernelUtilsRevision(operand.revision) ||
      operand.shapeType !== "solid"
    ) {
      issues.push(
        createCadKernelUtilsIssue(
          CODE.INVALID_OPERAND,
          path,
          "Expected a valid solid reference.",
        ),
      );

      return;
    }

    if (seen.has(operand.shapeId)) {
      issues.push(
        createCadKernelUtilsIssue(
          CODE.DUPLICATE_IDENTIFIER,
          `${path}.shapeId`,
          "Duplicate Boolean operand.",
        ),
      );
    }

    seen.add(operand.shapeId);
  });

  return createCadKernelUtilsReport(issues, {
    operation,
    operandCount: operands.length,
    operandOrderPreserved: true,

    nativeShapesVerified: false,
    operandExistenceVerified: false,
    operandIntersectionVerified: false,
    manifoldnessVerified: false,

    booleanExecuted: false,
    resultShapeCreated: false,
  });
}

/* -------------------------------------------------------------------------- */
/* 20. Topology reference validation                                          */
/* -------------------------------------------------------------------------- */

/**
 * Proposed persistent-reference metadata only.
 *
 * An index is not a stable topology identity after
 * rebuilding or modifying a shape.
 */

export function validateCadKernelTopologyReference(
  reference,
  expectedShapeRevision = null,
) {
  const data = validateCadKernelSerializablePayload(reference);

  if (
    !data.valid ||
    !hasExactKeys(reference, [
      "id",
      "shapeId",
      "shapeRevision",
      "type",
      "index",
    ])
  ) {
    return invalidReport(
      CODE.INVALID_REFERENCE,
      "reference",
      "Invalid topology reference descriptor.",
    );
  }

  const validType =
    typeof kernelConstants.isCadKernelTopologyReferenceType === "function" &&
    kernelConstants.isCadKernelTopologyReferenceType(reference.type);

  if (
    !isCadKernelUtilsIdentifier(reference.id) ||
    !isCadKernelUtilsIdentifier(reference.shapeId) ||
    !isCadKernelUtilsRevision(reference.shapeRevision) ||
    !Number.isSafeInteger(reference.index) ||
    reference.index < 0 ||
    !validType
  ) {
    return invalidReport(
      CODE.INVALID_REFERENCE,
      "reference",
      "Invalid topology identity, type or revision.",
    );
  }

  if (expectedShapeRevision !== null) {
    const revisionReport = validateCadKernelRevision(
      reference.shapeRevision,
      expectedShapeRevision,
    );

    if (!revisionReport.valid) {
      return revisionReport;
    }
  }

  return createCadKernelUtilsReport([], {
    reference: cloneData(reference),

    revisionCompared: expectedShapeRevision !== null,

    shapeExistenceVerified: false,
    topologyResolved: false,
    persistentIdentityVerified: false,
    nativeHandleAllocated: false,
  });
}

/* -------------------------------------------------------------------------- */
/* 21. Feature dependency graph validation                                    */
/* -------------------------------------------------------------------------- */

/**
 * Accepted graph projection:
 *
 * [
 *   {
 *     id: "feature-1",
 *     type: "sketch",
 *     revision: 0,
 *     dependencyIds: []
 *   }
 * ]
 *
 * This is not a mutable feature graph store.
 */

export function validateCadKernelFeatureDescriptor(feature) {
  const data = validateCadKernelSerializablePayload(feature);

  if (
    !data.valid ||
    !hasExactKeys(feature, ["id", "type", "revision", "dependencyIds"])
  ) {
    return invalidReport(
      CODE.INVALID_FEATURE,
      "feature",
      "Invalid feature descriptor.",
    );
  }

  if (
    !isCadKernelUtilsIdentifier(feature.id) ||
    !isCadKernelUtilsRevision(feature.revision) ||
    typeof kernelConstants.isCadKernelFeatureType !== "function" ||
    !kernelConstants.isCadKernelFeatureType(feature.type)
  ) {
    return invalidReport(
      CODE.INVALID_FEATURE,
      "feature",
      "Invalid feature identity, type or revision.",
    );
  }

  const identifiers = validateCadKernelUniqueIdentifiers(
    feature.dependencyIds,
    getEffectiveLimits().maximumDependenciesPerFeature,
  );

  if (!identifiers.valid) {
    return identifiers;
  }

  if (feature.dependencyIds.includes(feature.id)) {
    return invalidReport(
      CODE.SELF_DEPENDENCY,
      "feature.dependencyIds",
      "Feature cannot depend on itself.",
    );
  }

  return createCadKernelUtilsReport([], {
    featureId: feature.id,
    dependencyCount: feature.dependencyIds.length,
  });
}

/* -------------------------------------------------------------------------- */
/* 22. Deterministic priority queue                                           */
/* -------------------------------------------------------------------------- */

/**
 * Internal minimum heap.
 *
 * Lexicographic ordering makes topological results
 * deterministic without repeatedly sorting a queue.
 */

class IdentifierMinHeap {
  constructor() {
    this.values = [];
  }

  get size() {
    return this.values.length;
  }

  push(value) {
    const values = this.values;

    values.push(value);

    let index = values.length - 1;

    while (index > 0) {
      const parent = Math.floor((index - 1) / 2);

      if (compareIdentifiers(values[parent], values[index]) <= 0) {
        break;
      }

      [values[parent], values[index]] = [values[index], values[parent]];

      index = parent;
    }
  }

  pop() {
    const values = this.values;

    if (values.length === 0) {
      return null;
    }

    const result = values[0];
    const last = values.pop();

    if (values.length === 0) {
      return result;
    }

    values[0] = last;

    let index = 0;

    while (true) {
      const left = index * 2 + 1;
      const right = left + 1;

      let smallest = index;

      if (
        left < values.length &&
        compareIdentifiers(values[left], values[smallest]) < 0
      ) {
        smallest = left;
      }

      if (
        right < values.length &&
        compareIdentifiers(values[right], values[smallest]) < 0
      ) {
        smallest = right;
      }

      if (smallest === index) {
        break;
      }

      [values[index], values[smallest]] = [values[smallest], values[index]];

      index = smallest;
    }

    return result;
  }
}

/* -------------------------------------------------------------------------- */
/* 23. Graph indexing and topological ordering                                */
/* -------------------------------------------------------------------------- */

export function validateCadKernelFeatureGraph(features) {
  const limits = getEffectiveLimits();

  if (!Array.isArray(features) || features.length > limits.maximumFeatures) {
    return invalidReport(
      CODE.RESOURCE_BUDGET_EXCEEDED,
      "features",
      "Feature graph exceeds its feature budget.",
      {
        complete: false,
        orderedFeatureIds: [],
      },
    );
  }

  const data = validateCadKernelSerializablePayload(features);

  if (!data.valid) {
    return createCadKernelUtilsReport(data.issues, {
      complete: false,
      orderedFeatureIds: [],
    });
  }

  const issues = [];
  const registry = new Map();

  let edgeCount = 0;

  for (let index = 0; index < features.length; index += 1) {
    const feature = features[index];

    const report = validateCadKernelFeatureDescriptor(feature);

    if (!report.valid) {
      issues.push(
        createCadKernelUtilsIssue(
          CODE.INVALID_FEATURE,
          `features[${index}]`,
          "Feature descriptor validation failed.",
        ),
      );

      continue;
    }

    if (registry.has(feature.id)) {
      issues.push(
        createCadKernelUtilsIssue(
          CODE.DUPLICATE_IDENTIFIER,
          `features[${index}].id`,
          "Duplicate feature identifier.",
        ),
      );

      continue;
    }

    edgeCount += feature.dependencyIds.length;

    if (edgeCount > limits.maximumDependencyEdges) {
      return invalidReport(
        CODE.RESOURCE_BUDGET_EXCEEDED,
        "features",
        "Feature dependency edge budget exceeded.",
        {
          complete: false,
          orderedFeatureIds: [],
        },
      );
    }

    registry.set(feature.id, feature);
  }

  if (issues.length > 0) {
    return createCadKernelUtilsReport(issues, {
      orderedFeatureIds: [],
      featureCount: features.length,
    });
  }

  const indegree = new Map();
  const dependents = new Map();

  for (const id of registry.keys()) {
    indegree.set(id, 0);
    dependents.set(id, []);
  }

  for (const feature of registry.values()) {
    for (const dependencyId of feature.dependencyIds) {
      if (!registry.has(dependencyId)) {
        issues.push(
          createCadKernelUtilsIssue(
            CODE.MISSING_DEPENDENCY,
            `features.${feature.id}.dependencyIds`,
            `Missing dependency: ${dependencyId}`,
          ),
        );

        continue;
      }

      indegree.set(feature.id, indegree.get(feature.id) + 1);

      dependents.get(dependencyId).push(feature.id);
    }
  }

  if (issues.length > 0) {
    return createCadKernelUtilsReport(issues, {
      orderedFeatureIds: [],
      featureCount: features.length,
      dependencyEdgeCount: edgeCount,
    });
  }

  const queue = new IdentifierMinHeap();

  for (const [id, degree] of indegree.entries()) {
    if (degree === 0) {
      queue.push(id);
    }
  }

  const orderedFeatureIds = [];

  while (queue.size > 0) {
    const id = queue.pop();

    orderedFeatureIds.push(id);

    for (const dependentId of dependents.get(id)) {
      const degree = indegree.get(dependentId) - 1;

      indegree.set(dependentId, degree);

      if (degree === 0) {
        queue.push(dependentId);
      }
    }
  }

  const unresolvedFeatureIds = [...indegree.entries()]
    .filter(([, degree]) => degree > 0)
    .map(([id]) => id)
    .sort(compareIdentifiers);

  const hasCycle = orderedFeatureIds.length !== registry.size;

  if (hasCycle) {
    return invalidReport(
      CODE.CIRCULAR_DEPENDENCY,
      "features",
      "Circular feature dependency detected.",
      {
        featureCount: registry.size,
        dependencyEdgeCount: edgeCount,

        orderedFeatureIds: [],
        unresolvedFeatureIds,

        hasCycle: true,

        cycleMembersPreciselyIdentified: false,
        graphExecuted: false,
      },
    );
  }

  return createCadKernelUtilsReport([], {
    featureCount: registry.size,
    dependencyEdgeCount: edgeCount,

    orderedFeatureIds,
    unresolvedFeatureIds: [],

    hasCycle: false,
    deterministic: true,

    graphExecuted: false,
    featuresRebuilt: false,
    graphMutated: false,
  });
}

export function getCadKernelTopologicalOrder(features) {
  const report = validateCadKernelFeatureGraph(features);

  return report.valid ? report.orderedFeatureIds : Object.freeze([]);
}

export function detectCadKernelCircularDependencies(features) {
  const report = validateCadKernelFeatureGraph(features);

  return createCadKernelUtilsReport(report.issues, {
    complete: report.complete,

    hasCycle: report.hasCycle === true ? true : report.valid ? false : null,

    unresolvedFeatureIds: report.unresolvedFeatureIds ?? [],

    graphExecuted: false,
  });
}

/* -------------------------------------------------------------------------- */
/* 24. Feature dependency inspection                                          */
/* -------------------------------------------------------------------------- */

export function getCadKernelFeatureDependencies(
  features,
  featureId,
  { transitive = false } = {},
) {
  const report = validateCadKernelFeatureGraph(features);

  if (
    !report.valid ||
    !isCadKernelUtilsIdentifier(featureId) ||
    typeof transitive !== "boolean"
  ) {
    return null;
  }

  const registry = new Map(features.map((feature) => [feature.id, feature]));

  const feature = registry.get(featureId);

  if (!feature) {
    return null;
  }

  const dependencies = new Set(feature.dependencyIds);

  if (transitive) {
    const stack = [...dependencies];

    while (stack.length > 0) {
      const id = stack.pop();

      for (const dependencyId of registry.get(id).dependencyIds) {
        if (!dependencies.has(dependencyId)) {
          dependencies.add(dependencyId);
          stack.push(dependencyId);
        }
      }
    }
  }

  return Object.freeze(
    report.orderedFeatureIds.filter((id) => dependencies.has(id)),
  );
}

export function getCadKernelFeatureDependents(
  features,
  featureId,
  { transitive = false } = {},
) {
  const report = validateCadKernelFeatureGraph(features);

  if (
    !report.valid ||
    !isCadKernelUtilsIdentifier(featureId) ||
    typeof transitive !== "boolean" ||
    !features.some((feature) => feature.id === featureId)
  ) {
    return null;
  }

  const adjacency = new Map(features.map((feature) => [feature.id, []]));

  for (const feature of features) {
    for (const dependencyId of feature.dependencyIds) {
      adjacency.get(dependencyId).push(feature.id);
    }
  }

  const dependents = new Set(adjacency.get(featureId));

  if (transitive) {
    const stack = [...dependents];

    while (stack.length > 0) {
      const id = stack.pop();

      for (const dependentId of adjacency.get(id)) {
        if (!dependents.has(dependentId)) {
          dependents.add(dependentId);
          stack.push(dependentId);
        }
      }
    }
  }

  return Object.freeze(
    report.orderedFeatureIds.filter((id) => dependents.has(id)),
  );
}

/* -------------------------------------------------------------------------- */
/* 25. Resource budget validation                                             */
/* -------------------------------------------------------------------------- */

export function getCadKernelUtilsResourceLimits() {
  return getEffectiveLimits();
}

export function validateCadKernelResourceBudget(resources) {
  const data = validateCadKernelSerializablePayload(resources);

  if (!data.valid || !isPlainObject(resources)) {
    return invalidReport(
      CODE.INVALID_RESOURCE,
      "resources",
      "Invalid resource budget descriptor.",
    );
  }

  const configured = kernelConfig.CAD_KERNEL_RESOURCE_LIMITS;

  if (!isPlainObject(configured)) {
    return invalidReport(
      CODE.DEPENDENCY_UNVERIFIED,
      "CAD_KERNEL_RESOURCE_LIMITS",
      "Kernel resource configuration is unavailable.",
      { complete: false },
    );
  }

  const issues = [];
  const checkedResources = [];

  for (const [name, count] of Object.entries(resources)) {
    if (
      !hasOwn(configured, name) ||
      !Number.isSafeInteger(configured[name]) ||
      configured[name] <= 0
    ) {
      issues.push(
        createCadKernelUtilsIssue(
          CODE.INVALID_RESOURCE,
          `resources.${name}`,
          "Unknown or invalid configured resource limit.",
        ),
      );

      continue;
    }

    if (!Number.isSafeInteger(count) || count < 0) {
      issues.push(
        createCadKernelUtilsIssue(
          CODE.INVALID_RESOURCE,
          `resources.${name}`,
          "Resource count must be a nonnegative integer.",
        ),
      );

      continue;
    }

    const maximum = hasOwn(LIMITS, name)
      ? Math.min(configured[name], LIMITS[name])
      : configured[name];

    if (count > maximum) {
      issues.push(
        createCadKernelUtilsIssue(
          CODE.RESOURCE_BUDGET_EXCEEDED,
          `resources.${name}`,
          "Resource count exceeds its configured limit.",
        ),
      );
    }

    checkedResources.push({
      name,
      count,
      maximum,
      remaining: Math.max(0, maximum - count),
    });
  }

  return createCadKernelUtilsReport(issues, {
    checkedResources,
    resourceCount: checkedResources.length,
    completeResourceInventoryVerified: false,
    resourcesAllocated: false,
  });
}

export function validateCadKernelAllocationBudget(current, requested, maximum) {
  if (
    ![current, requested, maximum].every(
      (value) => Number.isSafeInteger(value) && value >= 0,
    ) ||
    current > maximum ||
    requested > maximum - current
  ) {
    return invalidReport(
      CODE.RESOURCE_BUDGET_EXCEEDED,
      "allocation",
      "Proposed allocation exceeds its budget.",
    );
  }

  return createCadKernelUtilsReport([], {
    current,
    requested,
    maximum,
    proposedTotal: current + requested,
    remaining: maximum - current - requested,
    allocationAuthorized: false,
    resourcesAllocated: false,
  });
}

/* -------------------------------------------------------------------------- */
/* 26. Deterministic descriptor signatures                                    */
/* -------------------------------------------------------------------------- */

function canonicalizeData(value) {
  if (Array.isArray(value)) {
    return value.map(canonicalizeData);
  }

  if (isPlainObject(value)) {
    const result = Object.create(null);

    for (const key of Object.keys(value).sort(compareIdentifiers)) {
      result[key] = canonicalizeData(value[key]);
    }

    return result;
  }

  return typeof value === "number" ? normalizeZero(value) : value;
}

export function createCadKernelDescriptorSignature(descriptor) {
  const report = validateCadKernelSerializablePayload(descriptor);

  if (!report.valid) {
    return null;
  }

  const canonical = canonicalizeData(descriptor);

  const signature = JSON.stringify(canonical);

  if (
    new TextEncoder().encode(signature).length >
    getEffectiveLimits().maximumPayloadBytes
  ) {
    return null;
  }

  return signature;
}

export function compareCadKernelDescriptors(left, right) {
  const first = createCadKernelDescriptorSignature(left);

  const second = createCadKernelDescriptorSignature(right);

  return first !== null && second !== null && first === second;
}

/**
 * Noncryptographic fingerprint.
 *
 * Suitable for diagnostics and cache hints only.
 * Do not use as an authorization token or unique ID.
 */

export function createCadKernelDescriptorFingerprint(descriptor) {
  const signature = createCadKernelDescriptorSignature(descriptor);

  if (signature === null) {
    return null;
  }

  const bytes = new TextEncoder().encode(signature);

  let hash = 2166136261;

  for (const byte of bytes) {
    hash ^= byte;
    hash = Math.imul(hash, 16777619);
  }

  return `cad-${(hash >>> 0).toString(16).padStart(8, "0")}`;
}

/* -------------------------------------------------------------------------- */
/* 27. Revision token contracts                                               */
/* -------------------------------------------------------------------------- */

export function createCadKernelRevisionToken({
  id,
  revision,
  descriptor,
} = {}) {
  if (!isCadKernelUtilsIdentifier(id) || !isCadKernelUtilsRevision(revision)) {
    return null;
  }

  const signature = createCadKernelDescriptorSignature(descriptor);

  if (signature === null) {
    return null;
  }

  return Object.freeze({
    id,
    revision,
    signature,
    executionEnabled: false,
  });
}

export function validateCadKernelRevisionToken(token, current) {
  const data = validateCadKernelSerializablePayload(token);

  if (
    !data.valid ||
    !hasExactKeys(token, ["id", "revision", "signature", "executionEnabled"]) ||
    token.executionEnabled !== false
  ) {
    return invalidReport(
      CODE.INVALID_REFERENCE,
      "token",
      "Invalid revision token.",
    );
  }

  const expected = createCadKernelRevisionToken(current);

  if (!expected) {
    return invalidReport(
      CODE.INVALID_REFERENCE,
      "current",
      "Current descriptor cannot be validated.",
    );
  }

  if (
    token.id !== expected.id ||
    token.revision !== expected.revision ||
    token.signature !== expected.signature
  ) {
    return invalidReport(
      CODE.STALE_REVISION,
      "token",
      "Revision or descriptor contents have changed.",
      { stale: true },
    );
  }

  return createCadKernelUtilsReport([], {
    stale: false,
    descriptorContentsMatched: true,
    originAuthenticated: false,
    liveWorkspaceVerified: false,
  });
}

/* -------------------------------------------------------------------------- */
/* 28. Dependency compatibility diagnostics                                   */
/* -------------------------------------------------------------------------- */

export function inspectCadKernelUtilsDependencies() {
  const dependencies = [
    {
      module: "cadKernelConfig.js",
      exports: [
        "CAD_KERNEL_COORDINATES",
        "CAD_KERNEL_RESOURCE_LIMITS",
        "CAD_KERNEL_FEATURES",
        "CAD_KERNEL_RESTRICTED_CAPABILITIES",
        "validateCadKernelConfig",
      ],
      source: kernelConfig,
    },

    {
      module: "cadKernelConstants.js",
      exports: [
        "isCadKernelIdentifier",
        "isCadKernelSolidPrimitive",
        "isCadKernelProfileOperation",
        "isCadKernelBooleanOperation",
        "isCadKernelFeatureType",
        "isCadKernelTopologyReferenceType",
        "validateCadKernelConstants",
      ],
      source: kernelConstants,
    },

    {
      module: "basicToolsUtils.js",
      exports: [
        "toBasicPoint2D",
        "toBasicPoint3D",
        "validateBasicSerializablePayload",
      ],
      source: basicToolsUtils,
    },
  ];

  const issues = [];

  const modules = dependencies.map((dependency) => {
    const missingExports = dependency.exports.filter(
      (name) => !Object.hasOwn(dependency.source, name),
    );

    for (const name of missingExports) {
      issues.push(
        createCadKernelUtilsIssue(
          CODE.DEPENDENCY_UNVERIFIED,
          `${dependency.module}.${name}`,
          "Required dependency export is missing.",
        ),
      );
    }

    return {
      module: dependency.module,
      requiredExports: dependency.exports,
      missingExports,
      available: missingExports.length === 0,
    };
  });

  return createCadKernelUtilsReport(issues, {
    modules,
    moduleCount: modules.length,
    exportPresenceChecked: true,
    semanticCompatibilityVerified: false,
    repositoryAuditCompleted: false,
  });
}

export function validateCadKernelUtilsCompatibility() {
  const issues = [];

  const dependencies = inspectCadKernelUtilsDependencies();

  issues.push(...dependencies.issues);

  const coordinates = kernelConfig.CAD_KERNEL_COORDINATES;

  for (const key of ["handedness", "upAxis", "lengthUnit", "angleUnit"]) {
    if (coordinates?.[key] !== CAD_KERNEL_UTILS_COORDINATES[key]) {
      issues.push(
        createCadKernelUtilsIssue(
          CODE.CONFIGURATION_MISMATCH,
          `coordinates.${key}`,
          "Coordinate convention mismatch.",
        ),
      );
    }
  }

  const restricted = kernelConfig.CAD_KERNEL_RESTRICTED_CAPABILITIES;

  const features = kernelConfig.CAD_KERNEL_FEATURES;

  if (
    !Array.isArray(restricted) ||
    restricted.length === 0 ||
    !isPlainObject(features)
  ) {
    issues.push(
      createCadKernelUtilsIssue(
        CODE.DEPENDENCY_UNVERIFIED,
        "configuration.features",
        "Restricted capability configuration is unavailable.",
      ),
    );
  } else {
    for (const capability of restricted) {
      if (features[capability] !== false) {
        issues.push(
          createCadKernelUtilsIssue(
            CODE.CONFIGURATION_MISMATCH,
            `features.${capability}`,
            "Restricted capability is not disabled.",
          ),
        );
      }
    }
  }

  const validators = [
    ["configuration", kernelConfig.validateCadKernelConfig],
    ["constants", kernelConstants.validateCadKernelConstants],
  ];

  for (const [name, validator] of validators) {
    try {
      const result = typeof validator === "function" ? validator() : null;

      if (result?.valid !== true || result?.complete === false) {
        issues.push(
          createCadKernelUtilsIssue(
            CODE.CONFIGURATION_MISMATCH,
            name,
            "Upstream contract validation failed.",
          ),
        );
      }
    } catch {
      issues.push(
        createCadKernelUtilsIssue(
          CODE.DEPENDENCY_UNVERIFIED,
          name,
          "Upstream validation could not be executed.",
        ),
      );
    }
  }

  return createCadKernelUtilsReport(issues, {
    coordinates: CAD_KERNEL_UTILS_COORDINATES,
    dependencies,
    existingKernelProtocolVerified: false,
    phase5CommandCompatibilityVerified: false,
    primitivePayloadCompatibilityVerified: false,
    profilePayloadCompatibilityVerified: false,
    runtimeIntegrationReady: false,
  });
}

/* -------------------------------------------------------------------------- */
/* 29. Execution and acceptance gates                                         */
/* -------------------------------------------------------------------------- */

export function isCadKernelUtilsExecutionEnabled() {
  return false;
}

export function getCadKernelUtilsAcceptanceStatus() {
  return Object.freeze({
    phase3DeferredStepCount: 5,

    phase4TechnicalAcceptancePassed: false,
    phase5TechnicalAcceptancePassed: false,
    phase6TechnicalAcceptancePassed: false,

    phase5CommandDiagnosticsCompletenessVerified: false,

    blockedStep: "5.7.4",
    blockedStepStatus: "blocked",

    contractDevelopmentAuthorized: true,
    runtimeDevelopmentAuthorized: false,

    kernelInitialized: false,
    wasmLoaded: false,
    workerCreated: false,
    geometryGenerated: false,
    workspaceMutated: false,

    executionEnabled: false,
    technicalAcceptancePassed: false,
  });
}

export function inspectCadKernelUtilsRestrictions() {
  const enabledRestrictions = Object.entries(CAD_KERNEL_UTILS_RESTRICTIONS)
    .filter(([, enabled]) => enabled !== false)
    .map(([name]) => name);

  const issues = enabledRestrictions.map((name) =>
    createCadKernelUtilsIssue(
      CODE.EXECUTION_DISABLED,
      `restrictions.${name}`,
      "Restricted capability must remain disabled.",
    ),
  );

  return createCadKernelUtilsReport(issues, {
    restrictionCount: Object.keys(CAD_KERNEL_UTILS_RESTRICTIONS).length,

    enabledRestrictions,

    restrictions: CAD_KERNEL_UTILS_RESTRICTIONS,

    runtimeEnforcementVerified: false,
  });
}

/* -------------------------------------------------------------------------- */
/* 30. Isolated self-checks                                                    */
/* -------------------------------------------------------------------------- */

export function runCadKernelUtilsSelfChecks() {
  const checks = [];

  function check(id, label, verify) {
    try {
      const passed = verify() === true;

      checks.push({
        id,
        label,
        passed,
        status: passed ? "passed" : "failed",
      });
    } catch {
      checks.push({
        id,
        label,
        passed: false,
        status: "failed",
        error: "Self-check raised an exception.",
      });
    }
  }

  const equal = (a, b) => areCadKernelNumbersEqual(a, b);

  const origin = { x: 0, y: 0, z: 0 };

  const fixture = [
    {
      id: "feature-c",
      type: "sketch",
      revision: 0,
      dependencyIds: ["feature-b"],
    },
    {
      id: "feature-a",
      type: "sketch",
      revision: 0,
      dependencyIds: [],
    },
    {
      id: "feature-b",
      type: "sketch",
      revision: 0,
      dependencyIds: ["feature-a"],
    },
  ];

  check("utils.01", "Finite number accepted", () =>
    isCadKernelFiniteNumber(10),
  );

  check("utils.02", "NaN rejected", () => !isCadKernelFiniteNumber(NaN));

  check(
    "utils.03",
    "Infinity rejected",
    () => !isCadKernelFiniteNumber(Infinity),
  );

  check(
    "utils.04",
    "Numeric string rejected",
    () => !isCadKernelFiniteNumber("10"),
  );

  check(
    "utils.05",
    "Positive length accepted",
    () => validateCadKernelLength(10).valid,
  );

  check(
    "utils.06",
    "Zero length rejected",
    () => !validateCadKernelLength(0).valid,
  );

  check(
    "utils.07",
    "Negative radius rejected",
    () => !validateCadKernelRadius(-1).valid,
  );

  check(
    "utils.08",
    "Zero scale rejected",
    () => !validateCadKernelScale(0).valid,
  );

  check("utils.09", "Tolerance comparison", () => equal(1, 1 + 1e-7));

  check(
    "utils.10",
    "Invalid tolerance rejected",
    () => !areCadKernelNumbersEqual(1, 1, -1),
  );

  check("utils.11", "Length conversion", () =>
    equal(convertCadKernelLength(1, "in", "mm"), 25.4),
  );

  check("utils.12", "Area conversion", () =>
    equal(convertCadKernelArea(1, "cm", "mm"), 100),
  );

  check("utils.13", "Volume conversion", () =>
    equal(convertCadKernelVolume(1, "cm", "mm"), 1000),
  );

  check(
    "utils.14",
    "Unknown unit rejected",
    () => convertCadKernelLength(1, "unknown", "mm") === null,
  );

  check("utils.15", "Degrees to radians", () =>
    equal(cadKernelDegreesToRadians(180), Math.PI),
  );

  check("utils.16", "Radians to degrees", () =>
    equal(cadKernelRadiansToDegrees(Math.PI), 180),
  );

  check("utils.17", "Angle normalization", () =>
    equal(normalizeCadKernelAngle(Math.PI * 2), 0),
  );

  check("utils.18", "Negative angle normalization", () =>
    equal(normalizeCadKernelAngle(-Math.PI), Math.PI),
  );

  check("utils.19", "Signed angle normalization", () =>
    equal(normalizeCadKernelSignedAngle(Math.PI), -Math.PI),
  );

  check("utils.20", "Angular distance", () =>
    equal(getCadKernelAngularDistance(0, Math.PI * 2), 0),
  );

  check("utils.21", "Vector addition", () =>
    areCadKernelPointsEqual(
      addCadKernelVectors([1, 2, 3], [4, 5, 6]),
      [5, 7, 9],
    ),
  );

  check("utils.22", "Vector subtraction", () =>
    areCadKernelPointsEqual(
      subtractCadKernelVectors([4, 5, 6], [1, 2, 3]),
      [3, 3, 3],
    ),
  );

  check("utils.23", "Dot product", () =>
    equal(dotCadKernelVectors([1, 2, 3], [4, 5, 6]), 32),
  );

  check("utils.24", "Right-handed cross product", () =>
    areCadKernelPointsEqual(
      crossCadKernelVectors([1, 0, 0], [0, 1, 0]),
      [0, 0, 1],
    ),
  );

  check("utils.25", "Vector magnitude", () =>
    equal(getCadKernelVectorLength([3, 4, 0]), 5),
  );

  check(
    "utils.26",
    "Zero vector rejected",
    () => normalizeCadKernelVector(origin) === null,
  );

  check("utils.27", "Unit vector normalization", () =>
    equal(getCadKernelVectorLength(normalizeCadKernelVector([3, 4, 0])), 1),
  );

  check("utils.28", "Perpendicular vectors", () =>
    areCadKernelVectorsPerpendicular([1, 0, 0], [0, 1, 0]),
  );

  check("utils.29", "Opposite vectors parallel", () =>
    areCadKernelVectorsParallel([1, 0, 0], [-1, 0, 0]),
  );

  check("utils.30", "Point distance", () =>
    equal(getCadKernelPointDistance(origin, [3, 4, 0]), 5),
  );

  check("utils.31", "Right-handed XZ plane", () => {
    const basis = getCadKernelPlaneBasis("XZ");

    return areCadKernelPointsEqual(
      crossCadKernelVectors(basis.u, basis.v),
      basis.normal,
    );
  });

  check("utils.32", "Plane-to-world conversion", () =>
    areCadKernelPointsEqual(
      cadKernelPlaneToWorld([2, 3], createCadKernelConstructionPlane("XZ")),
      [2, 0, -3],
    ),
  );

  check("utils.33", "World-to-plane conversion", () => {
    const result = cadKernelWorldToPlane(
      [2, 4, -3],
      createCadKernelConstructionPlane("XZ"),
    );

    return (
      equal(result?.u, 2) &&
      equal(result?.v, 3) &&
      equal(result?.normalDistance, 4)
    );
  });

  check("utils.34", "Plane projection", () =>
    areCadKernelPointsEqual(
      projectCadKernelPointOntoPlane(
        [2, 4, -3],
        createCadKernelConstructionPlane("XZ"),
      ),
      [2, 0, -3],
    ),
  );

  check("utils.35", "Identity matrix valid", () =>
    isCadKernelMatrix4(createCadKernelIdentityMatrix()),
  );

  check(
    "utils.36",
    "Sparse matrix rejected",
    () => !isCadKernelMatrix4(new Array(16)),
  );

  check("utils.37", "Identity point transformation", () =>
    areCadKernelPointsEqual(
      transformCadKernelPoint([1, 2, 3], createCadKernelIdentityMatrix()),
      [1, 2, 3],
    ),
  );

  check("utils.38", "Translation matrix", () =>
    areCadKernelPointsEqual(
      transformCadKernelPoint(
        [1, 2, 3],
        createCadKernelTranslationMatrix([4, 5, 6]),
      ),
      [5, 7, 9],
    ),
  );

  check("utils.39", "Scale matrix", () =>
    areCadKernelPointsEqual(
      transformCadKernelPoint([1, 2, 3], createCadKernelScaleMatrix([2, 3, 4])),
      [2, 6, 12],
    ),
  );

  check("utils.40", "Y-axis rotation", () =>
    areCadKernelPointsEqual(
      transformCadKernelPoint(
        [1, 0, 0],
        createCadKernelAxisRotationMatrix([0, 1, 0], Math.PI / 2),
      ),
      [0, 0, -1],
    ),
  );

  check("utils.41", "Transform composition", () =>
    areCadKernelPointsEqual(
      transformCadKernelPoint(
        [1, 0, 0],
        composeCadKernelTransform({
          position: [10, 0, 0],
          rotation: [0, 0, 0],
          scale: [2, 2, 2],
        }),
      ),
      [12, 0, 0],
    ),
  );

  check("utils.42", "Affine determinant", () =>
    equal(
      getCadKernelAffineDeterminant(createCadKernelScaleMatrix([2, 3, 4])),
      24,
    ),
  );

  check("utils.43", "Affine inverse round trip", () => {
    const matrix = composeCadKernelTransform({
      position: [10, 20, 30],
      rotation: [0.2, 0.4, 0.6],
      scale: [2, 3, 4],
    });

    const inverse = invertCadKernelAffineMatrix(matrix);

    const point = [3, 4, 5];

    return areCadKernelPointsEqual(
      transformCadKernelPoint(transformCadKernelPoint(point, matrix), inverse),
      point,
    );
  });

  check(
    "utils.44",
    "Singular matrix rejected",
    () =>
      invertCadKernelAffineMatrix([
        0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1,
      ]) === null,
  );

  check("utils.45", "Direction ignores translation", () =>
    areCadKernelPointsEqual(
      transformCadKernelDirection(
        [1, 0, 0],
        createCadKernelTranslationMatrix([10, 20, 30]),
      ),
      [1, 0, 0],
    ),
  );

  check("utils.46", "Bounding box calculation", () => {
    const box = calculateCadKernelBoundingBox([
      [0, 0, 0],
      [2, 3, 4],
    ]);

    return areCadKernelPointsEqual(box?.size, [2, 3, 4]);
  });

  check("utils.47", "Bounding box volume", () =>
    equal(
      getCadKernelBoundingBoxVolume(
        createCadKernelBoundingBox(origin, [2, 3, 4]),
      ),
      24,
    ),
  );

  check(
    "utils.48",
    "Invalid bounding box rejected",
    () => createCadKernelBoundingBox([10, 0, 0], origin) === null,
  );

  check("utils.49", "Bounding box translation", () => {
    const box = transformCadKernelBoundingBox(
      createCadKernelBoundingBox(origin, [1, 1, 1]),
      createCadKernelTranslationMatrix([5, 0, 0]),
    );

    return areCadKernelPointsEqual(box?.min, [5, 0, 0]);
  });

  check(
    "utils.50",
    "Duplicate identifiers rejected",
    () => !validateCadKernelUniqueIdentifiers(["object-a", "object-a"]).valid,
  );

  check(
    "utils.51",
    "Revision match accepted",
    () => validateCadKernelRevision(3, 3).valid,
  );

  check(
    "utils.52",
    "Stale revision rejected",
    () => !validateCadKernelRevision(3, 4).valid,
  );

  check(
    "utils.53",
    "Revision overflow prevented",
    () => getNextCadKernelRevision(Number.MAX_SAFE_INTEGER) === null,
  );

  check(
    "utils.54",
    "Box parameter contract",
    () =>
      validateCadKernelPrimitiveParameters("box", {
        width: 10,
        height: 20,
        depth: 30,
      }).valid,
  );

  check(
    "utils.55",
    "Invalid cylinder rejected",
    () =>
      !validateCadKernelPrimitiveParameters("cylinder", {
        radius: -5,
        height: 10,
      }).valid,
  );

  check(
    "utils.56",
    "Degenerate torus rejected",
    () =>
      !validateCadKernelPrimitiveParameters("torus", {
        majorRadius: 5,
        minorRadius: 6,
      }).valid,
  );

  check(
    "utils.57",
    "Extrude parameter contract",
    () =>
      validateCadKernelProfileParameters("extrude", {
        profileId: "profile-a",
        profileRevision: 0,
        distance: 10,
        direction: [0, 1, 0],
      }).valid,
  );

  check(
    "utils.58",
    "Zero revolve axis rejected",
    () =>
      !validateCadKernelProfileParameters("revolve", {
        profileId: "profile-a",
        profileRevision: 0,
        axisOrigin: origin,
        axisDirection: origin,
        angle: Math.PI,
      }).valid,
  );

  check(
    "utils.59",
    "Boolean operand contract",
    () =>
      validateCadKernelBooleanOperands("union", [
        {
          shapeId: "shape-a",
          revision: 0,
          shapeType: "solid",
        },
        {
          shapeId: "shape-b",
          revision: 0,
          shapeType: "solid",
        },
      ]).valid,
  );

  check("utils.60", "Duplicate Boolean operand rejected", () => {
    const operand = {
      shapeId: "shape-a",
      revision: 0,
      shapeType: "solid",
    };

    return !validateCadKernelBooleanOperands("union", [operand, { ...operand }])
      .valid;
  });

  check(
    "utils.61",
    "Topology reference contract",
    () =>
      validateCadKernelTopologyReference(
        {
          id: "reference-a",
          shapeId: "shape-a",
          shapeRevision: 1,
          type: "edge",
          index: 0,
        },
        1,
      ).valid,
  );

  check(
    "utils.62",
    "Stale topology reference rejected",
    () =>
      !validateCadKernelTopologyReference(
        {
          id: "reference-a",
          shapeId: "shape-a",
          shapeRevision: 1,
          type: "edge",
          index: 0,
        },
        2,
      ).valid,
  );

  check(
    "utils.63",
    "Feature graph accepted",
    () => validateCadKernelFeatureGraph(fixture).valid,
  );

  check(
    "utils.64",
    "Deterministic topological order",
    () =>
      getCadKernelTopologicalOrder(fixture).join(",") ===
      "feature-a,feature-b,feature-c",
  );

  check(
    "utils.65",
    "Input order independence",
    () =>
      getCadKernelTopologicalOrder(fixture).join(",") ===
      getCadKernelTopologicalOrder([...fixture].reverse()).join(","),
  );

  check(
    "utils.66",
    "Circular dependency detected",
    () =>
      detectCadKernelCircularDependencies([
        {
          id: "feature-a",
          type: "sketch",
          revision: 0,
          dependencyIds: ["feature-b"],
        },
        {
          id: "feature-b",
          type: "sketch",
          revision: 0,
          dependencyIds: ["feature-a"],
        },
      ]).hasCycle === true,
  );

  check(
    "utils.67",
    "Missing dependency rejected",
    () =>
      !validateCadKernelFeatureGraph([
        {
          id: "feature-a",
          type: "sketch",
          revision: 0,
          dependencyIds: ["missing-feature"],
        },
      ]).valid,
  );

  check(
    "utils.68",
    "Self dependency rejected",
    () =>
      !validateCadKernelFeatureDescriptor({
        id: "feature-a",
        type: "sketch",
        revision: 0,
        dependencyIds: ["feature-a"],
      }).valid,
  );

  check(
    "utils.69",
    "Transitive dependencies",
    () =>
      getCadKernelFeatureDependencies(fixture, "feature-c", {
        transitive: true,
      })?.join(",") === "feature-a,feature-b",
  );

  check(
    "utils.70",
    "Transitive dependents",
    () =>
      getCadKernelFeatureDependents(fixture, "feature-a", {
        transitive: true,
      })?.join(",") === "feature-b,feature-c",
  );

  check(
    "utils.71",
    "Allocation budget accepted",
    () => validateCadKernelAllocationBudget(10, 20, 100).valid,
  );

  check(
    "utils.72",
    "Allocation overflow rejected",
    () => !validateCadKernelAllocationBudget(90, 20, 100).valid,
  );

  check(
    "utils.73",
    "Serializable payload accepted",
    () =>
      validateCadKernelSerializablePayload({
        id: "descriptor-a",
        revision: 0,
      }).valid,
  );

  check(
    "utils.74",
    "Nonfinite payload rejected",
    () =>
      !validateCadKernelSerializablePayload({
        value: Infinity,
      }).valid,
  );

  check("utils.75", "Circular payload rejected", () => {
    const value = {};

    value.self = value;

    return !validateCadKernelSerializablePayload(value).valid;
  });

  check("utils.76", "Accessor payload rejected", () => {
    const value = {};

    Object.defineProperty(value, "unsafe", {
      enumerable: true,
      get() {
        throw new Error("Getter must not execute.");
      },
    });

    return !validateCadKernelSerializablePayload(value).valid;
  });

  check("utils.77", "Deterministic descriptor signature", () =>
    compareCadKernelDescriptors({ a: 1, b: 2 }, { b: 2, a: 1 }),
  );

  check(
    "utils.78",
    "Array order preserved",
    () => !compareCadKernelDescriptors([1, 2], [2, 1]),
  );

  check("utils.79", "Revision token accepted", () => {
    const current = {
      id: "descriptor-a",
      revision: 0,
      descriptor: { radius: 5 },
    };

    return validateCadKernelRevisionToken(
      createCadKernelRevisionToken(current),
      current,
    ).valid;
  });

  check("utils.80", "Changed descriptor token rejected", () => {
    const token = createCadKernelRevisionToken({
      id: "descriptor-a",
      revision: 0,
      descriptor: { radius: 5 },
    });

    return !validateCadKernelRevisionToken(token, {
      id: "descriptor-a",
      revision: 0,
      descriptor: { radius: 6 },
    }).valid;
  });

  check(
    "utils.81",
    "Dependency exports available",
    () => inspectCadKernelUtilsDependencies().valid,
  );

  check(
    "utils.82",
    "Configuration compatibility",
    () => validateCadKernelUtilsCompatibility().valid,
  );

  check(
    "utils.83",
    "Execution restrictions preserved",
    () => inspectCadKernelUtilsRestrictions().valid,
  );

  check(
    "utils.84",
    "Execution remains disabled",
    () => !isCadKernelUtilsExecutionEnabled(),
  );

  check(
    "utils.85",
    "Deferred Phase 3 steps preserved",
    () => getCadKernelUtilsAcceptanceStatus().phase3DeferredStepCount === 5,
  );

  check(
    "utils.86",
    "Phase 4 acceptance pending",
    () => !getCadKernelUtilsAcceptanceStatus().phase4TechnicalAcceptancePassed,
  );

  check(
    "utils.87",
    "Phase 5 acceptance pending",
    () => !getCadKernelUtilsAcceptanceStatus().phase5TechnicalAcceptancePassed,
  );

  check(
    "utils.88",
    "Workspace integration blocked",
    () => getCadKernelUtilsAcceptanceStatus().blockedStepStatus === "blocked",
  );

  check(
    "utils.89",
    "Phase 6 acceptance pending",
    () => !getCadKernelUtilsAcceptanceStatus().phase6TechnicalAcceptancePassed,
  );

  check(
    "utils.90",
    "Runtime authorization disabled",
    () => !getCadKernelUtilsAcceptanceStatus().runtimeDevelopmentAuthorized,
  );

  const passed = checks.filter((item) => item.passed).length;

  return deepFreeze({
    version: CAD_KERNEL_UTILS_VERSION,
    phase: CAD_KERNEL_UTILS_PHASE,
    mode: CAD_KERNEL_UTILS_MODE,

    passed: checks.length > 0 && passed === checks.length,

    summary: {
      total: checks.length,
      passed,
      failed: checks.length - passed,

      percentage: Number(((passed / checks.length) * 100).toFixed(2)),
    },

    checks,

    isolatedChecksOnly: true,

    kernelInitialized: false,
    wasmLoaded: false,
    workerCreated: false,
    geometryGenerated: false,
    workspaceMutated: false,

    executionEnabled: false,
    runtimeVerified: false,
    technicalAcceptancePassed: false,
  });
}

/* -------------------------------------------------------------------------- */
/* 31. Central diagnostics                                                    */
/* -------------------------------------------------------------------------- */

export function createCadKernelUtilsDiagnostics({
  includeSelfChecks = true,
} = {}) {
  if (typeof includeSelfChecks !== "boolean") {
    throw new TypeError("includeSelfChecks must be a boolean.");
  }

  const dependencies = inspectCadKernelUtilsDependencies();

  const compatibility = validateCadKernelUtilsCompatibility();

  const restrictions = inspectCadKernelUtilsRestrictions();

  const selfChecks = includeSelfChecks ? runCadKernelUtilsSelfChecks() : null;

  const valid =
    dependencies.valid &&
    compatibility.valid &&
    restrictions.valid &&
    (!selfChecks || selfChecks.passed);

  return deepFreeze({
    version: CAD_KERNEL_UTILS_VERSION,
    phase: CAD_KERNEL_UTILS_PHASE,
    mode: CAD_KERNEL_UTILS_MODE,

    status: valid ? "contract-ready" : "contract-invalid",

    valid,

    coordinates: CAD_KERNEL_UTILS_COORDINATES,

    numericalDefaults: DEFAULTS,
    resourceLimits: getEffectiveLimits(),

    dependencies,
    compatibility,
    restrictions,
    selfChecks,

    acceptance: getCadKernelUtilsAcceptanceStatus(),

    repositoryAuditCompleted: false,
    exactGeometryVerified: false,
    manufacturingVerified: false,
    runtimeIntegrationReady: false,

    kernelInitialized: false,
    wasmLoaded: false,
    workerCreated: false,
    geometryGenerated: false,
    workspaceMutated: false,

    executionEnabled: false,
    runtimeVerified: false,
    technicalAcceptancePassed: false,
  });
}

/* -------------------------------------------------------------------------- */
/* 32. Diagnostic selectors and serialization                                 */
/* -------------------------------------------------------------------------- */

export function getCadKernelUtilsFailedChecks(
  report = runCadKernelUtilsSelfChecks(),
) {
  const data = validateCadKernelSerializablePayload(report);

  if (
    !data.valid ||
    !Array.isArray(report?.checks) ||
    report.checks.length > 90
  ) {
    return Object.freeze([]);
  }

  return deepFreeze(
    cloneData(report.checks.filter((check) => check?.passed === false)),
  );
}

export function serializeCadKernelUtilsReport(
  report = createCadKernelUtilsDiagnostics(),
  { pretty = true } = {},
) {
  if (typeof pretty !== "boolean") {
    throw new TypeError("pretty must be a boolean.");
  }

  const validation = validateCadKernelSerializablePayload(report);

  if (!validation.valid) {
    throw new CadKernelUtilsError(
      "Diagnostic report is not serializable.",
      validation,
    );
  }

  const result = JSON.stringify(report, null, pretty ? 2 : 0);

  if (
    new TextEncoder().encode(result).length >
    getEffectiveLimits().maximumPayloadBytes
  ) {
    throw new RangeError("Diagnostic report exceeds its byte budget.");
  }

  return result;
}

export function printCadKernelUtilsDiagnostics() {
  return serializeCadKernelUtilsReport(createCadKernelUtilsDiagnostics());
}

export function getCadKernelUtilsStatus() {
  const compatibility = validateCadKernelUtilsCompatibility();

  return Object.freeze({
    version: CAD_KERNEL_UTILS_VERSION,
    phase: CAD_KERNEL_UTILS_PHASE,
    mode: CAD_KERNEL_UTILS_MODE,

    contractsValid: compatibility.valid,

    runtimeDevelopmentAuthorized: false,
    runtimeIntegrationReady: false,
    executionEnabled: false,
    runtimeVerified: false,
    technicalAcceptancePassed: false,
  });
}

/* -------------------------------------------------------------------------- */
/* 33. Default utilities service                                              */
/* -------------------------------------------------------------------------- */

const cadKernelUtilsService = Object.freeze({
  version: CAD_KERNEL_UTILS_VERSION,
  phase: CAD_KERNEL_UTILS_PHASE,
  mode: CAD_KERNEL_UTILS_MODE,

  coordinates: CAD_KERNEL_UTILS_COORDINATES,
  defaults: CAD_KERNEL_UTILS_DEFAULTS,
  limits: CAD_KERNEL_UTILS_LIMITS,
  restrictions: CAD_KERNEL_UTILS_RESTRICTIONS,

  createIssue: createCadKernelUtilsIssue,
  createReport: createCadKernelUtilsReport,

  isFiniteNumber: isCadKernelFiniteNumber,
  isSafeInteger: isCadKernelSafeInteger,
  isNumberInRange: isCadKernelNumberInRange,

  validateNumber: validateCadKernelNumber,
  validateLength: validateCadKernelLength,
  validateRadius: validateCadKernelRadius,
  validateScale: validateCadKernelScale,

  clampNumber: clampCadKernelNumber,
  roundNumber: roundCadKernelNumber,
  nearlyEqual: areCadKernelNumbersEqual,
  nearlyZero: isCadKernelNearlyZero,
  compareNumbers: compareCadKernelNumbers,

  convertLength: convertCadKernelLength,
  convertArea: convertCadKernelArea,
  convertVolume: convertCadKernelVolume,

  degreesToRadians: cadKernelDegreesToRadians,
  radiansToDegrees: cadKernelRadiansToDegrees,

  normalizeAngle: normalizeCadKernelAngle,
  normalizeSignedAngle: normalizeCadKernelSignedAngle,
  angularDistance: getCadKernelAngularDistance,
  areAnglesEqual: areCadKernelAnglesEqual,

  createVector2: createCadKernelVector2,
  createVector3: createCadKernelVector3,
  toVector2: toCadKernelVector2,
  toVector3: toCadKernelVector3,
  validateVector3: validateCadKernelVector3,

  addVectors: addCadKernelVectors,
  subtractVectors: subtractCadKernelVectors,
  scaleVector: scaleCadKernelVector,
  dotProduct: dotCadKernelVectors,
  crossProduct: crossCadKernelVectors,

  vectorLength: getCadKernelVectorLength,
  normalizeVector: normalizeCadKernelVector,
  pointDistance: getCadKernelPointDistance,
  arePointsEqual: areCadKernelPointsEqual,
  midpoint: getCadKernelMidpoint,
  interpolateVectors: interpolateCadKernelVectors,
  vectorAngle: getCadKernelVectorAngle,

  areVectorsParallel: areCadKernelVectorsParallel,
  areVectorsPerpendicular: areCadKernelVectorsPerpendicular,

  getPlaneBasis: getCadKernelPlaneBasis,

  createConstructionPlane: createCadKernelConstructionPlane,

  validateConstructionPlane: validateCadKernelConstructionPlane,

  planeToWorld: cadKernelPlaneToWorld,
  worldToPlane: cadKernelWorldToPlane,

  projectPointOntoPlane: projectCadKernelPointOntoPlane,

  createIdentityMatrix: createCadKernelIdentityMatrix,

  validateMatrix: validateCadKernelMatrix4,
  isAffineMatrix: isCadKernelAffineMatrix,

  multiplyMatrices: multiplyCadKernelMatrices,
  transposeMatrix: transposeCadKernelMatrix,

  createTranslationMatrix: createCadKernelTranslationMatrix,

  createScaleMatrix: createCadKernelScaleMatrix,

  createAxisRotationMatrix: createCadKernelAxisRotationMatrix,

  createEulerMatrix: createCadKernelEulerMatrix,

  composeTransform: composeCadKernelTransform,

  getAffineDeterminant: getCadKernelAffineDeterminant,

  invertAffineMatrix: invertCadKernelAffineMatrix,

  getMatrixOrientation: getCadKernelMatrixOrientation,

  transformPoint: transformCadKernelPoint,
  transformDirection: transformCadKernelDirection,
  transformNormal: transformCadKernelNormal,

  createBoundingBox: createCadKernelBoundingBox,
  calculateBoundingBox: calculateCadKernelBoundingBox,
  validateBoundingBox: validateCadKernelBoundingBox,

  getBoundingBoxCorners: getCadKernelBoundingBoxCorners,

  transformBoundingBox: transformCadKernelBoundingBox,

  unionBoundingBoxes: unionCadKernelBoundingBoxes,

  doBoundingBoxesIntersect: doCadKernelBoundingBoxesIntersect,

  getBoundingBoxVolume: getCadKernelBoundingBoxVolume,

  isIdentifier: isCadKernelUtilsIdentifier,
  isRevision: isCadKernelUtilsRevision,

  validateRevision: validateCadKernelRevision,
  getNextRevision: getNextCadKernelRevision,

  validateUniqueIdentifiers: validateCadKernelUniqueIdentifiers,

  validatePrimitiveParameters: validateCadKernelPrimitiveParameters,

  validateProfileParameters: validateCadKernelProfileParameters,

  validateBooleanOperands: validateCadKernelBooleanOperands,

  validateTopologyReference: validateCadKernelTopologyReference,

  validateFeatureDescriptor: validateCadKernelFeatureDescriptor,

  validateFeatureGraph: validateCadKernelFeatureGraph,

  getTopologicalOrder: getCadKernelTopologicalOrder,

  detectCircularDependencies: detectCadKernelCircularDependencies,

  getFeatureDependencies: getCadKernelFeatureDependencies,

  getFeatureDependents: getCadKernelFeatureDependents,

  getResourceLimits: getCadKernelUtilsResourceLimits,

  validateResourceBudget: validateCadKernelResourceBudget,

  validateAllocationBudget: validateCadKernelAllocationBudget,

  validateSerializablePayload: validateCadKernelSerializablePayload,

  createDescriptorSignature: createCadKernelDescriptorSignature,

  compareDescriptors: compareCadKernelDescriptors,

  createDescriptorFingerprint: createCadKernelDescriptorFingerprint,

  createRevisionToken: createCadKernelRevisionToken,

  validateRevisionToken: validateCadKernelRevisionToken,

  inspectDependencies: inspectCadKernelUtilsDependencies,

  validateCompatibility: validateCadKernelUtilsCompatibility,

  inspectRestrictions: inspectCadKernelUtilsRestrictions,

  getAcceptanceStatus: getCadKernelUtilsAcceptanceStatus,

  runSelfChecks: runCadKernelUtilsSelfChecks,

  getFailedChecks: getCadKernelUtilsFailedChecks,

  createDiagnostics: createCadKernelUtilsDiagnostics,

  serializeReport: serializeCadKernelUtilsReport,

  printDiagnostics: printCadKernelUtilsDiagnostics,

  getStatus: getCadKernelUtilsStatus,

  isExecutionEnabled: isCadKernelUtilsExecutionEnabled,
});

export default cadKernelUtilsService;

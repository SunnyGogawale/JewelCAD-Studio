import {
  BASIC_TOOLS_COORDINATES,
  BASIC_TOOLS_NUMERIC_CONFIG,
  BASIC_TOOLS_TOLERANCES,
  BASIC_TOOLS_TRANSFORM_CONFIG,
  BASIC_TOOLS_COMMAND_CONFIG,
  BASIC_TOOLS_FEATURES,
  BASIC_TOOLS_RESTRICTED_CAPABILITIES,
} from "../../config/basicToolsConfig.js";

import {
  BASIC_COMMAND_ID as COMMAND_ID,
  BASIC_COORDINATE_SPACE as COORDINATE_SPACE,
  BASIC_PIVOT_MODE as PIVOT_MODE,
  BASIC_TRANSFORM_AXIS as TRANSFORM_AXIS,
} from "../../constants/basicToolsConstants.js";

import {
  isBasicPlainObject as isPlainObject,
  isBasicFiniteNumber as isFiniteNumber,
} from "../../utils/basicToolsUtils.js";

import {
  ROTATE_EULER_ORDER,
  ROTATE_AXIS_VECTORS,
  ROTATE_ORIGIN,
  validateRotateSerializableData,
  validateRotateWorkspaceSnapshot,
  validateRotateTransform,
  validateRotateVector,
  validateRotateSelection,
  validateRotatePivot,
  isRotateIdentifier,
  isRotateRevision,
  isRotateEulerOrder,
  rotateEulerToQuaternion,
  rotateVectorByQuaternion,
  conjugateRotateQuaternion,
  calculateRotateSelectionCenter,
} from "./rotateCommand.js";

/* =========================================================
 * MODULE METADATA
 * ======================================================= */

export const SCALE_COMMAND_VERSION = "1.0.0";

export const SCALE_COMMAND_PHASE = "5.4.3";

export const SCALE_COMMAND_CONTRACT_VERSION = 1;

export const SCALE_COMMAND_ID = COMMAND_ID.SCALE;

export const SCALE_COMMAND_MODE = "preview-only";

export const SCALE_COMMAND_EXECUTION_ENABLED = false;

export const SCALE_MODE = Object.freeze({
  UNIFORM: "uniform",
  NON_UNIFORM: "non-uniform",
});

export const SCALE_AXIS = Object.freeze({
  NONE: "none",
  X: TRANSFORM_AXIS.X,
  Y: TRANSFORM_AXIS.Y,
  Z: TRANSFORM_AXIS.Z,
});

export const SCALE_COORDINATE_SPACE = Object.freeze({
  WORLD: COORDINATE_SPACE.WORLD,
  LOCAL: COORDINATE_SPACE.LOCAL,
});

export const SCALE_PIVOT_MODE = Object.freeze({
  ORIGIN: PIVOT_MODE.ORIGIN,
  OBJECT_ORIGIN: PIVOT_MODE.OBJECT_ORIGIN,
  SELECTION_CENTER: PIVOT_MODE.SELECTION_CENTER,
  CUSTOM: PIVOT_MODE.CUSTOM,
});

export const SCALE_PROPOSAL_STATUS = Object.freeze({
  READY: "ready",
  NO_OP: "no-op",
  INVALID: "invalid",
  BLOCKED: "blocked",
});

export const SCALE_VALIDATION_CODE = Object.freeze({
  INVALID_INPUT: "invalid-input",
  INVALID_IDENTIFIER: "invalid-identifier",
  INVALID_MODE: "invalid-mode",
  INVALID_AXIS: "invalid-axis",
  INVALID_FACTOR: "invalid-factor",
  INVALID_VECTOR: "invalid-vector",
  INVALID_TRANSFORM: "invalid-transform",
  INVALID_SELECTION: "invalid-selection",
  INVALID_COORDINATE_SPACE: "invalid-coordinate-space",
  INVALID_PIVOT: "invalid-pivot",
  INVALID_EULER_ORDER: "invalid-euler-order",
  INVALID_REVISION: "invalid-revision",
  STALE_REVISION: "stale-revision",
  DUPLICATE_IDENTIFIER: "duplicate-identifier",
  OBJECT_NOT_FOUND: "object-not-found",
  LOCKED_OBJECT: "locked-object",
  HIDDEN_OBJECT: "hidden-object",
  PARENT_RELATIVE_TRANSFORM: "parent-relative-transform",
  ZERO_SCALE: "zero-scale",
  NEGATIVE_SCALE: "negative-scale",
  OUT_OF_RANGE: "out-of-range",
  SHEAR_NOT_SUPPORTED: "shear-not-supported",
  ORIENTATION_CHANGE_NOT_SUPPORTED: "orientation-change-not-supported",
  RESOURCE_LIMIT_EXCEEDED: "resource-limit-exceeded",
  NON_SERIALIZABLE_PAYLOAD: "non-serializable-payload",
  INCOMPATIBLE_CONTRACT: "incompatible-contract",
  INVALID_PROPOSAL: "invalid-proposal",
  EXECUTION_DISABLED: "execution-disabled",
});

/* =========================================================
 * NUMERIC AND RESOURCE LIMITS
 * ======================================================= */

export const SCALE_COMMAND_LIMITS = Object.freeze({
  minimumFactor: BASIC_TOOLS_NUMERIC_CONFIG.minimumScale,

  maximumFactor: BASIC_TOOLS_NUMERIC_CONFIG.maximumScale,

  minimumResultScale: BASIC_TOOLS_NUMERIC_CONFIG.minimumScale,

  maximumResultScale: BASIC_TOOLS_NUMERIC_CONFIG.maximumScale,

  maximumCoordinateMagnitude:
    BASIC_TOOLS_NUMERIC_CONFIG.maximumCoordinateMagnitude,

  maximumAffectedObjects: Math.min(
    BASIC_TOOLS_TRANSFORM_CONFIG.maximumSelectionSize,
    BASIC_TOOLS_COMMAND_CONFIG.maximumAffectedObjects,
  ),

  maximumPayloadBytes: BASIC_TOOLS_COMMAND_CONFIG.maximumPayloadBytes,

  linearTolerance: BASIC_TOOLS_TOLERANCES.linear,

  angularTolerance: BASIC_TOOLS_TOLERANCES.angular,

  factorTolerance: 1e-12,

  shearTolerance: 1e-10,

  orientationTolerance: 1e-10,

  maximumIssues: 250,
});

export const SCALE_IDENTITY_FACTORS = Object.freeze({
  x: 1,
  y: 1,
  z: 1,
});

const AXES = Object.freeze(Object.values(SCALE_AXIS));

const MODES = Object.freeze(Object.values(SCALE_MODE));

const SPACES = Object.freeze(Object.values(SCALE_COORDINATE_SPACE));

const COMPONENTS = Object.freeze(["x", "y", "z"]);

/* =========================================================
 * IMMUTABILITY UTILITIES
 * ======================================================= */

function freezeDeep(value) {
  if (value === null || typeof value !== "object") {
    return value;
  }

  Object.values(value).forEach(freezeDeep);

  return Object.freeze(value);
}

function cloneSerializable(value) {
  return JSON.parse(JSON.stringify(value));
}

function immutableCopy(value) {
  return freezeDeep(cloneSerializable(value));
}

function hasOwn(object, key) {
  return Object.prototype.hasOwnProperty.call(object, key);
}

function hasOnlyKeys(object, keys) {
  return (
    isPlainObject(object) &&
    Object.keys(object).every((key) => keys.includes(key))
  );
}

function hasExactKeys(object, keys) {
  return hasOnlyKeys(object, keys) && keys.every((key) => hasOwn(object, key));
}

function cleanZero(value) {
  return Object.is(value, -0) ? 0 : value;
}

function vector(x, y, z) {
  return Object.freeze({
    x: cleanZero(x),
    y: cleanZero(y),
    z: cleanZero(z),
  });
}

/* =========================================================
 * VALIDATION REPORTS
 * ======================================================= */

export function createScaleIssue(code, path, message) {
  return Object.freeze({
    code,
    path,
    message,
    severity: "error",
  });
}

function validationResult(issues = [], details = {}) {
  return freezeDeep({
    ...details,

    valid: issues.length === 0,

    complete: issues.length <= SCALE_COMMAND_LIMITS.maximumIssues,

    issueCount: issues.length,

    issues: issues.slice(0, SCALE_COMMAND_LIMITS.maximumIssues),

    executionEnabled: false,

    geometryGenerated: false,

    workspaceMutated: false,
  });
}

export class ScaleCommandError extends Error {
  constructor(message, report) {
    super(message);

    this.name = "ScaleCommandError";

    this.report = report;

    this.issues = report?.issues ?? [];
  }
}

function assertValid(report, message) {
  if (!report.valid || report.complete === false) {
    throw new ScaleCommandError(message, report);
  }
}

function errorIssues(error, path) {
  return (
    error?.issues ?? [
      createScaleIssue(
        SCALE_VALIDATION_CODE.INVALID_INPUT,
        path,
        error?.message ?? "Unknown validation error.",
      ),
    ]
  );
}

/* =========================================================
 * SERIALIZABLE PAYLOAD VALIDATION
 *
 * Reuses the Rotate Command's existing bounded
 * serializable-data contract.
 * ======================================================= */

export function validateScaleSerializableData(value) {
  return validateRotateSerializableData(
    value,
    SCALE_COMMAND_LIMITS.maximumPayloadBytes,
  );
}

/* =========================================================
 * BASIC ENUM VALIDATION
 * ======================================================= */

export function isScaleMode(value) {
  return MODES.includes(value);
}

export function isScaleAxis(value) {
  return AXES.includes(value);
}

export function isScaleCoordinateSpace(value) {
  return SPACES.includes(value);
}

/* =========================================================
 * SCALE FACTOR VALIDATION
 * ======================================================= */

export function validateScaleFactor(
  factor,
  {
    path = "factor",

    minimum = SCALE_COMMAND_LIMITS.minimumFactor,

    maximum = SCALE_COMMAND_LIMITS.maximumFactor,
  } = {},
) {
  const issues = [];

  if (
    !isFiniteNumber(minimum) ||
    !isFiniteNumber(maximum) ||
    minimum <= 0 ||
    maximum < minimum
  ) {
    return validationResult([
      createScaleIssue(
        SCALE_VALIDATION_CODE.INVALID_INPUT,
        path,
        "Invalid scale validation limits.",
      ),
    ]);
  }

  if (!isFiniteNumber(factor)) {
    issues.push(
      createScaleIssue(
        SCALE_VALIDATION_CODE.INVALID_FACTOR,
        path,
        "Scale factor must be a finite number.",
      ),
    );

    return validationResult(issues);
  }

  if (factor === 0) {
    issues.push(
      createScaleIssue(
        SCALE_VALIDATION_CODE.ZERO_SCALE,
        path,
        "Zero scale is not permitted.",
      ),
    );
  } else if (factor < 0) {
    issues.push(
      createScaleIssue(
        SCALE_VALIDATION_CODE.NEGATIVE_SCALE,
        path,
        "Negative scale is not permitted.",
      ),
    );
  } else if (factor < minimum || factor > maximum) {
    issues.push(
      createScaleIssue(
        SCALE_VALIDATION_CODE.OUT_OF_RANGE,
        path,
        `Scale factor must be between ${minimum} and ${maximum}.`,
      ),
    );
  }

  return validationResult(issues);
}

export function validateScaleFactors(factors) {
  if (!hasExactKeys(factors, COMPONENTS)) {
    return validationResult([
      createScaleIssue(
        SCALE_VALIDATION_CODE.INVALID_VECTOR,
        "factors",
        "Expected explicit x, y and z scale factors.",
      ),
    ]);
  }

  const issues = [];

  for (const component of COMPONENTS) {
    issues.push(
      ...validateScaleFactor(factors[component], {
        path: `factors.${component}`,
      }).issues,
    );
  }

  return validationResult(issues);
}

/* =========================================================
 * UNIFORM AND NON-UNIFORM SCALE FACTORIES
 * ======================================================= */

export function createUniformScaleFactors(factor) {
  assertValid(validateScaleFactor(factor), "Invalid uniform scale factor.");

  return vector(factor, factor, factor);
}

export function createNonUniformScaleFactors(factors) {
  assertValid(
    validateScaleFactors(factors),
    "Invalid non-uniform scale factors.",
  );

  return vector(factors.x, factors.y, factors.z);
}

export function createAxisScaleFactors(axis, factor) {
  if (!isScaleAxis(axis) || axis === SCALE_AXIS.NONE) {
    throw new TypeError("Axis scaling requires X, Y or Z.");
  }

  assertValid(validateScaleFactor(factor), "Invalid axis scale factor.");

  const factors = {
    ...SCALE_IDENTITY_FACTORS,
  };

  factors[axis.toLowerCase()] = factor;

  return Object.freeze(factors);
}

export function isUniformScale(factors) {
  if (!validateScaleFactors(factors).valid) {
    return false;
  }

  return factors.x === factors.y && factors.y === factors.z;
}

export function isNoOpScale(factors) {
  if (!validateScaleFactors(factors).valid) {
    return false;
  }

  /*
   * Exact identity only.
   *
   * A small factor change can still produce a meaningful
   * position change when the pivot is far away.
   */
  return COMPONENTS.every((component) => factors[component] === 1);
}

/* =========================================================
 * SCALE MODE AND AXIS RESTRICTIONS
 * ======================================================= */

export function validateScaleModeCompatibility(mode, axis, factors) {
  const issues = [];

  if (!isScaleMode(mode)) {
    issues.push(
      createScaleIssue(
        SCALE_VALIDATION_CODE.INVALID_MODE,
        "mode",
        "Unsupported scaling mode.",
      ),
    );
  }

  if (!isScaleAxis(axis)) {
    issues.push(
      createScaleIssue(
        SCALE_VALIDATION_CODE.INVALID_AXIS,
        "axis",
        "Unsupported scale axis restriction.",
      ),
    );
  }

  const factorsReport = validateScaleFactors(factors);

  issues.push(...factorsReport.issues);

  if (issues.length > 0) {
    return validationResult(issues);
  }

  if (mode === SCALE_MODE.UNIFORM && !isUniformScale(factors)) {
    issues.push(
      createScaleIssue(
        SCALE_VALIDATION_CODE.INVALID_MODE,
        "factors",
        "Uniform scaling requires identical XYZ factors.",
      ),
    );
  }

  if (mode === SCALE_MODE.UNIFORM && axis !== SCALE_AXIS.NONE) {
    issues.push(
      createScaleIssue(
        SCALE_VALIDATION_CODE.INVALID_AXIS,
        "axis",
        "Uniform scaling cannot use a single-axis restriction.",
      ),
    );
  }

  if (axis !== SCALE_AXIS.NONE) {
    const activeComponent = axis.toLowerCase();

    for (const component of COMPONENTS) {
      if (component !== activeComponent && factors[component] !== 1) {
        issues.push(
          createScaleIssue(
            SCALE_VALIDATION_CODE.INVALID_FACTOR,
            `factors.${component}`,
            "Inactive axis factor must remain exactly 1.",
          ),
        );
      }
    }
  }

  return validationResult(issues);
}

/* =========================================================
 * VECTOR MATHEMATICS
 * ======================================================= */

function addVectors(first, second) {
  return vector(first.x + second.x, first.y + second.y, first.z + second.z);
}

function subtractVectors(first, second) {
  return vector(first.x - second.x, first.y - second.y, first.z - second.z);
}

function multiplyComponents(first, second) {
  return vector(first.x * second.x, first.y * second.y, first.z * second.z);
}

function multiplyScalar(value, scalar) {
  return vector(value.x * scalar, value.y * scalar, value.z * scalar);
}

function dotVectors(first, second) {
  return first.x * second.x + first.y * second.y + first.z * second.z;
}

function vectorLength(value) {
  return Math.hypot(value.x, value.y, value.z);
}

function vectorDistance(first, second) {
  return Math.hypot(first.x - second.x, first.y - second.y, first.z - second.z);
}

function normalizeVector(value) {
  const magnitude = vectorLength(value);

  if (!Number.isFinite(magnitude) || magnitude <= 0) {
    throw new TypeError("Cannot normalize a degenerate vector.");
  }

  return multiplyScalar(value, 1 / magnitude);
}

function isFiniteVector(value) {
  return COMPONENTS.every((component) => isFiniteNumber(value?.[component]));
}

/* =========================================================
 * IMMUTABLE SCALE COMMAND DESCRIPTOR
 * ======================================================= */

const DESCRIPTOR_KEYS = Object.freeze([
  "id",
  "type",
  "contractVersion",
  "mode",
  "scaleMode",
  "axis",
  "objectIds",
  "factors",
  "coordinateSpace",
  "pivotMode",
  "customPivot",
  "lengthUnit",
  "angleUnit",
  "scaleUnit",
  "eulerConvention",
  "executionEnabled",
]);

export function validateScaleCommandDescriptor(descriptor) {
  const serializableReport = validateScaleSerializableData(descriptor);

  if (!serializableReport.valid) {
    return serializableReport;
  }

  if (!hasExactKeys(descriptor, DESCRIPTOR_KEYS)) {
    return validationResult([
      createScaleIssue(
        SCALE_VALIDATION_CODE.INVALID_INPUT,
        "descriptor",
        "Unsupported scale descriptor structure.",
      ),
    ]);
  }

  const issues = [];

  if (!isRotateIdentifier(descriptor.id)) {
    issues.push(
      createScaleIssue(
        SCALE_VALIDATION_CODE.INVALID_IDENTIFIER,
        "descriptor.id",
        "Invalid scale command identifier.",
      ),
    );
  }

  if (
    descriptor.type !== SCALE_COMMAND_ID ||
    descriptor.contractVersion !== SCALE_COMMAND_CONTRACT_VERSION ||
    descriptor.mode !== SCALE_COMMAND_MODE ||
    descriptor.lengthUnit !== "mm" ||
    descriptor.angleUnit !== "rad" ||
    descriptor.scaleUnit !== "dimensionless" ||
    descriptor.eulerConvention !== "intrinsic" ||
    descriptor.executionEnabled !== false
  ) {
    issues.push(
      createScaleIssue(
        SCALE_VALIDATION_CODE.INCOMPATIBLE_CONTRACT,
        "descriptor",
        "Scale descriptor must preserve the preview-only contract.",
      ),
    );
  }

  if (!isScaleCoordinateSpace(descriptor.coordinateSpace)) {
    issues.push(
      createScaleIssue(
        SCALE_VALIDATION_CODE.INVALID_COORDINATE_SPACE,
        "descriptor.coordinateSpace",
        "Coordinate space must be world or local.",
      ),
    );
  }

  issues.push(...validateRotateSelection(descriptor.objectIds).issues);

  issues.push(
    ...validateScaleModeCompatibility(
      descriptor.scaleMode,
      descriptor.axis,
      descriptor.factors,
    ).issues,
  );

  issues.push(
    ...validateRotatePivot(descriptor.pivotMode, descriptor.customPivot).issues,
  );

  return validationResult(issues);
}

export function createScaleCommandDescriptor(input) {
  assertValid(
    validateScaleSerializableData(input),
    "Invalid scale command input.",
  );

  if (
    !hasOnlyKeys(input, [
      "id",
      "objectIds",
      "scaleMode",
      "axis",
      "factor",
      "factors",
      "coordinateSpace",
      "pivotMode",
      "customPivot",
    ])
  ) {
    throw new TypeError("Unsupported scale command input properties.");
  }

  const {
    id,

    objectIds,

    scaleMode = SCALE_MODE.UNIFORM,

    axis = SCALE_AXIS.NONE,

    coordinateSpace = SCALE_COORDINATE_SPACE.LOCAL,

    pivotMode = SCALE_PIVOT_MODE.SELECTION_CENTER,

    customPivot = null,
  } = input;

  if (!isScaleMode(scaleMode)) {
    throw new TypeError("Unsupported scale mode.");
  }

  if (!isScaleAxis(axis)) {
    throw new TypeError("Unsupported scale axis.");
  }

  const hasFactor = hasOwn(input, "factor");

  const hasFactors = hasOwn(input, "factors");

  if (hasFactor === hasFactors) {
    throw new TypeError("Provide either factor or factors, but not both.");
  }

  let factors;

  if (scaleMode === SCALE_MODE.UNIFORM) {
    factors = hasFactor
      ? createUniformScaleFactors(input.factor)
      : createNonUniformScaleFactors(input.factors);
  } else if (axis !== SCALE_AXIS.NONE && hasFactor) {
    factors = createAxisScaleFactors(axis, input.factor);
  } else {
    if (!hasFactors) {
      throw new TypeError("Non-uniform scaling requires XYZ factors.");
    }

    factors = createNonUniformScaleFactors(input.factors);
  }

  const descriptor = {
    id,

    type: SCALE_COMMAND_ID,

    contractVersion: SCALE_COMMAND_CONTRACT_VERSION,

    mode: SCALE_COMMAND_MODE,

    scaleMode,

    axis,

    objectIds,

    factors,

    coordinateSpace,

    pivotMode,

    customPivot,

    lengthUnit: "mm",

    angleUnit: "rad",

    scaleUnit: "dimensionless",

    eulerConvention: "intrinsic",

    executionEnabled: false,
  };

  assertValid(
    validateScaleCommandDescriptor(descriptor),
    "Invalid scale command descriptor.",
  );

  return immutableCopy(descriptor);
}

export function tryCreateScaleCommandDescriptor(input) {
  try {
    return freezeDeep({
      ok: true,

      value: createScaleCommandDescriptor(input),

      issues: [],

      executionEnabled: false,
    });
  } catch (error) {
    return freezeDeep({
      ok: false,

      value: null,

      issues: errorIssues(error, "descriptor"),

      executionEnabled: false,
    });
  }
}

/* =========================================================
 * TRANSFORM VALIDATION
 *
 * Reuses the established Rotate Command transform:
 *
 * {
 *   position: { x, y, z },
 *   rotation: { x, y, z },
 *   scale: { x, y, z },
 *   rotationOrder: 'XYZ'
 * }
 * ======================================================= */

export function validateScaleTransform(transform) {
  const report = validateRotateTransform(transform);

  if (!report.valid) {
    return report;
  }

  if (!isRotateEulerOrder(transform.rotationOrder)) {
    return validationResult([
      createScaleIssue(
        SCALE_VALIDATION_CODE.INVALID_EULER_ORDER,
        "transform.rotationOrder",
        "Explicit intrinsic Euler order is required.",
      ),
    ]);
  }

  return validationResult();
}

export function createScaleTransformSnapshot(transform) {
  assertValid(
    validateScaleSerializableData(transform),
    "Transform must be serializable.",
  );

  assertValid(validateScaleTransform(transform), "Invalid transform snapshot.");

  return immutableCopy(transform);
}

/* =========================================================
 * RESULT SCALE VALIDATION
 * ======================================================= */

export function validateResultScale(scale) {
  if (!hasExactKeys(scale, COMPONENTS)) {
    return validationResult([
      createScaleIssue(
        SCALE_VALIDATION_CODE.INVALID_VECTOR,
        "scale",
        "Result scale must contain x, y and z.",
      ),
    ]);
  }

  const issues = [];

  for (const component of COMPONENTS) {
    issues.push(
      ...validateScaleFactor(scale[component], {
        path: `scale.${component}`,

        minimum: SCALE_COMMAND_LIMITS.minimumResultScale,

        maximum: SCALE_COMMAND_LIMITS.maximumResultScale,
      }).issues,
    );
  }

  return validationResult(issues);
}

/* =========================================================
 * LOCAL SCALE CALCULATION
 *
 * Existing transform: R × S
 *
 * Local scaling: R × S × D
 *
 * Since S and D are diagonal, local scaling
 * preserves the original rotation without shear.
 * ======================================================= */

export function calculateLocalResultScale(originalScale, factors) {
  assertValid(validateResultScale(originalScale), "Invalid original scale.");

  assertValid(validateScaleFactors(factors), "Invalid scale factors.");

  const result = multiplyComponents(originalScale, factors);

  assertValid(
    validateResultScale(result),
    "Result scale exceeds permitted limits.",
  );

  return result;
}

/* =========================================================
 * OBJECT WORLD BASIS
 *
 * Converts the object's local unit axes into world
 * directions using its existing intrinsic Euler rotation.
 * ======================================================= */

export function getScaleObjectWorldBasis(transform) {
  assertValid(
    validateScaleTransform(transform),
    "Invalid transform for world basis.",
  );

  const quaternion = rotateEulerToQuaternion(
    transform.rotation,
    transform.rotationOrder,
  );

  return freezeDeep({
    x: rotateVectorByQuaternion(ROTATE_AXIS_VECTORS.X, quaternion),

    y: rotateVectorByQuaternion(ROTATE_AXIS_VECTORS.Y, quaternion),

    z: rotateVectorByQuaternion(ROTATE_AXIS_VECTORS.Z, quaternion),
  });
}

/* =========================================================
 * WORLD-SPACE SCALE COMPATIBILITY
 *
 * Original transform:
 * A = R × S
 *
 * Requested world scaling:
 * A' = D × R × S
 *
 * For orientation-preserving TRS:
 * D × R = R × Dlocal
 *
 * Therefore:
 * Dlocal = R^T × D × R
 *
 * Dlocal must be diagonal within numeric tolerance.
 *
 * Non-orthogonal transformed basis columns indicate shear.
 * Orthogonal columns with changed directions indicate an
 * orientation change, which is also rejected.
 * ======================================================= */

export function analyzeWorldScaleCompatibility(transform, factors) {
  const issues = [];

  const transformReport = validateScaleTransform(transform);

  const factorsReport = validateScaleFactors(factors);

  issues.push(...transformReport.issues, ...factorsReport.issues);

  if (issues.length > 0) {
    return validationResult(issues, {
      shearDetected: null,

      orientationChangeDetected: null,

      localFactors: null,
    });
  }

  /*
   * Uniform world scaling always commutes
   * with a valid rotation.
   */
  if (isUniformScale(factors)) {
    return validationResult([], {
      shearDetected: false,

      orientationChangeDetected: false,

      localFactors: immutableCopy(factors),

      maximumShear: 0,

      maximumOrientationDeviation: 0,

      approximateCompatibility: false,
    });
  }

  const basis = getScaleObjectWorldBasis(transform);

  const transformedBasis = {
    x: multiplyComponents(basis.x, factors),

    y: multiplyComponents(basis.y, factors),

    z: multiplyComponents(basis.z, factors),
  };

  const normalizedBasis = {
    x: normalizeVector(transformedBasis.x),

    y: normalizeVector(transformedBasis.y),

    z: normalizeVector(transformedBasis.z),
  };

  const shearXY = Math.abs(dotVectors(normalizedBasis.x, normalizedBasis.y));

  const shearXZ = Math.abs(dotVectors(normalizedBasis.x, normalizedBasis.z));

  const shearYZ = Math.abs(dotVectors(normalizedBasis.y, normalizedBasis.z));

  const maximumShear = Math.max(shearXY, shearXZ, shearYZ);

  const shearDetected = maximumShear > SCALE_COMMAND_LIMITS.shearTolerance;

  const maximumOrientationDeviation = Math.max(
    vectorDistance(normalizedBasis.x, basis.x),

    vectorDistance(normalizedBasis.y, basis.y),

    vectorDistance(normalizedBasis.z, basis.z),
  );

  const orientationChangeDetected =
    maximumOrientationDeviation > SCALE_COMMAND_LIMITS.orientationTolerance;

  if (shearDetected) {
    issues.push(
      createScaleIssue(
        SCALE_VALIDATION_CODE.SHEAR_NOT_SUPPORTED,
        "factors",
        "World-space scaling would introduce unsupported shear.",
      ),
    );
  }

  if (orientationChangeDetected) {
    issues.push(
      createScaleIssue(
        SCALE_VALIDATION_CODE.ORIENTATION_CHANGE_NOT_SUPPORTED,
        "factors",
        "World-space scaling cannot preserve the original orientation.",
      ),
    );
  }

  const localFactors = vector(
    dotVectors(basis.x, transformedBasis.x),

    dotVectors(basis.y, transformedBasis.y),

    dotVectors(basis.z, transformedBasis.z),
  );

  /*
   * These values are derived effective local factors.
   * Their final products must satisfy result-scale limits.
   * The user-supplied factors have already been validated.
   */
  if (
    !isFiniteVector(localFactors) ||
    COMPONENTS.some((component) => localFactors[component] <= 0)
  ) {
    issues.push(
      createScaleIssue(
        SCALE_VALIDATION_CODE.INVALID_FACTOR,
        "localFactors",
        "Effective local scale factors are invalid.",
      ),
    );
  }

  return validationResult(issues, {
    shearDetected,

    orientationChangeDetected,

    maximumShear,

    maximumOrientationDeviation,

    localFactors: issues.length === 0 ? localFactors : null,

    approximateCompatibility: true,

    tolerances: {
      shear: SCALE_COMMAND_LIMITS.shearTolerance,

      orientation: SCALE_COMMAND_LIMITS.orientationTolerance,
    },
  });
}

/* =========================================================
 * WORLD RESULT SCALE
 * ======================================================= */

export function calculateWorldResultScale(transform, factors) {
  const compatibility = analyzeWorldScaleCompatibility(transform, factors);

  assertValid(compatibility, "World-space scaling is incompatible.");

  const result = multiplyComponents(
    transform.scale,
    compatibility.localFactors,
  );

  assertValid(
    validateResultScale(result),
    "World result scale exceeds permitted limits.",
  );

  return freezeDeep({
    scale: result,

    effectiveLocalFactors: compatibility.localFactors,

    compatibility,
  });
}

/* =========================================================
 * SCALE PIVOT RESOLUTION
 * ======================================================= */

export function resolveScalePivot(descriptor, object, selectionCenter) {
  switch (descriptor.pivotMode) {
    case SCALE_PIVOT_MODE.ORIGIN:
      return ROTATE_ORIGIN;

    case SCALE_PIVOT_MODE.OBJECT_ORIGIN:
      return immutableCopy(object.transform.position);

    case SCALE_PIVOT_MODE.SELECTION_CENTER:
      assertValid(
        validateRotateVector(selectionCenter),
        "Invalid selection center.",
      );

      return immutableCopy(selectionCenter);

    case SCALE_PIVOT_MODE.CUSTOM:
      assertValid(
        validateRotateVector(descriptor.customPivot),
        "Invalid custom pivot.",
      );

      return immutableCopy(descriptor.customPivot);

    default:
      throw new TypeError("Unsupported scale pivot mode.");
  }
}

/* =========================================================
 * WORLD-SPACE PIVOT POSITION SCALING
 *
 * P' = C + D × (P - C)
 * ======================================================= */

export function scaleWorldPositionAroundPivot(position, pivot, factors) {
  assertValid(validateRotateVector(position), "Invalid original position.");

  assertValid(validateRotateVector(pivot), "Invalid scaling pivot.");

  assertValid(validateScaleFactors(factors), "Invalid scaling factors.");

  const relativePosition = subtractVectors(position, pivot);

  const scaledPosition = multiplyComponents(relativePosition, factors);

  const result = addVectors(pivot, scaledPosition);

  assertValid(
    validateRotateVector(result, {
      path: "positionAfter",
    }),
    "Scaled position exceeds coordinate limits.",
  );

  return result;
}

/* =========================================================
 * LOCAL-SPACE PIVOT POSITION SCALING
 *
 * P' = C + R × D × R^T × (P - C)
 *
 * Intermediate coordinates may exceed workspace bounds.
 * Only input and final world coordinates are bounded.
 *
 * Basis dot products avoid the Rotate Command vector
 * helper's intermediate coordinate-magnitude restriction.
 * ======================================================= */

export function scaleLocalPositionAroundPivot(transform, pivot, factors) {
  assertValid(
    validateScaleTransform(transform),
    "Invalid transform for local scaling.",
  );

  assertValid(validateRotateVector(pivot), "Invalid scaling pivot.");

  assertValid(validateScaleFactors(factors), "Invalid local scale factors.");

  if (isUniformScale(factors)) {
    return scaleWorldPositionAroundPivot(transform.position, pivot, factors);
  }

  const basis = getScaleObjectWorldBasis(transform);

  const relativePosition = subtractVectors(transform.position, pivot);

  const localPosition = vector(
    dotVectors(relativePosition, basis.x),

    dotVectors(relativePosition, basis.y),

    dotVectors(relativePosition, basis.z),
  );

  const scaledLocalPosition = multiplyComponents(localPosition, factors);

  const worldPosition = addVectors(
    addVectors(
      multiplyScalar(basis.x, scaledLocalPosition.x),

      multiplyScalar(basis.y, scaledLocalPosition.y),
    ),

    multiplyScalar(basis.z, scaledLocalPosition.z),
  );

  const result = addVectors(pivot, worldPosition);

  assertValid(
    validateRotateVector(result, {
      path: "positionAfter",
    }),
    "Local scaling exceeds world coordinate limits.",
  );

  return result;
}

/* =========================================================
 * WORKSPACE SNAPSHOT CONTRACT
 *
 * Reuses the Rotate Command's explicit plain-data adapter.
 *
 * No Zustand import or workspace store access.
 * ======================================================= */

export function validateScaleWorkspaceSnapshot(snapshot) {
  return validateRotateWorkspaceSnapshot(snapshot);
}

/* =========================================================
 * SELECTED OBJECT VALIDATION
 * ======================================================= */

export function validateScaleSelectedObjects(descriptor, snapshot) {
  const descriptorReport = validateScaleCommandDescriptor(descriptor);

  if (!descriptorReport.valid) {
    return descriptorReport;
  }

  const snapshotReport = validateScaleWorkspaceSnapshot(snapshot);

  if (!snapshotReport.valid) {
    return snapshotReport;
  }

  const issues = [];

  const objectMap = new Map(
    snapshot.objects.map((object) => [object.id, object]),
  );

  const selectedIds = new Set(snapshot.selectedIds);

  if (
    selectedIds.size !== descriptor.objectIds.length ||
    !descriptor.objectIds.every((id) => selectedIds.has(id))
  ) {
    issues.push(
      createScaleIssue(
        SCALE_VALIDATION_CODE.INVALID_SELECTION,
        "objectIds",
        "Command selection differs from workspace selection.",
      ),
    );
  }

  for (const id of descriptor.objectIds) {
    const object = objectMap.get(id);

    if (!object) {
      issues.push(
        createScaleIssue(
          SCALE_VALIDATION_CODE.OBJECT_NOT_FOUND,
          id,
          "Selected object does not exist.",
        ),
      );

      continue;
    }

    if (object.locked) {
      issues.push(
        createScaleIssue(
          SCALE_VALIDATION_CODE.LOCKED_OBJECT,
          id,
          "Locked objects cannot be scaled.",
        ),
      );
    }

    if (!object.visible) {
      issues.push(
        createScaleIssue(
          SCALE_VALIDATION_CODE.HIDDEN_OBJECT,
          id,
          "Hidden objects cannot be scaled.",
        ),
      );
    }

    if (object.parentId !== null) {
      issues.push(
        createScaleIssue(
          SCALE_VALIDATION_CODE.PARENT_RELATIVE_TRANSFORM,
          id,
          "Parent-relative scaling is unsupported.",
        ),
      );
    }
  }

  return validationResult(issues, {
    selectionCount: descriptor.objectIds.length,
  });
}

/* =========================================================
 * REVISION-PROTECTED COMMAND REQUEST
 * ======================================================= */

const REQUEST_KEYS = Object.freeze([
  "requestId",
  "descriptor",
  "workspaceId",
  "expectedWorkspaceRevision",
  "expectedObjectRevisions",
  "contractVersion",
  "mode",
  "executionEnabled",
]);

export function createScaleCommandRequest(input) {
  if (!hasExactKeys(input, ["requestId", "descriptor", "snapshot"])) {
    throw new TypeError("Invalid scale request input.");
  }

  const { requestId, descriptor, snapshot } = input;

  if (!isRotateIdentifier(requestId)) {
    throw new TypeError("Invalid scale request identifier.");
  }

  assertValid(
    validateScaleSelectedObjects(descriptor, snapshot),
    "Unable to create scale request.",
  );

  const objectMap = new Map(
    snapshot.objects.map((object) => [object.id, object]),
  );

  const request = {
    requestId,

    descriptor,

    workspaceId: snapshot.workspaceId,

    expectedWorkspaceRevision: snapshot.revision,

    expectedObjectRevisions: descriptor.objectIds.map((objectId) => ({
      objectId,

      revision: objectMap.get(objectId).revision,
    })),

    contractVersion: SCALE_COMMAND_CONTRACT_VERSION,

    mode: SCALE_COMMAND_MODE,

    executionEnabled: false,
  };

  assertValid(
    validateScaleSerializableData(request),
    "Scale request is not serializable.",
  );

  return immutableCopy(request);
}

export function validateScaleCommandRequest(request, snapshot) {
  const serializableReport = validateScaleSerializableData(request);

  if (!serializableReport.valid) {
    return serializableReport;
  }

  if (!hasExactKeys(request, REQUEST_KEYS)) {
    return validationResult([
      createScaleIssue(
        SCALE_VALIDATION_CODE.INVALID_INPUT,
        "request",
        "Unsupported scale request structure.",
      ),
    ]);
  }

  const selectionReport = validateScaleSelectedObjects(
    request.descriptor,
    snapshot,
  );

  if (!selectionReport.valid) {
    return selectionReport;
  }

  const issues = [];

  if (!isRotateIdentifier(request.requestId)) {
    issues.push(
      createScaleIssue(
        SCALE_VALIDATION_CODE.INVALID_IDENTIFIER,
        "request.requestId",
        "Invalid request identifier.",
      ),
    );
  }

  if (
    request.contractVersion !== SCALE_COMMAND_CONTRACT_VERSION ||
    request.mode !== SCALE_COMMAND_MODE ||
    request.executionEnabled !== false
  ) {
    issues.push(
      createScaleIssue(
        SCALE_VALIDATION_CODE.INCOMPATIBLE_CONTRACT,
        "request",
        "Request must remain preview-only.",
      ),
    );
  }

  if (
    request.workspaceId !== snapshot.workspaceId ||
    !isRotateRevision(request.expectedWorkspaceRevision) ||
    request.expectedWorkspaceRevision !== snapshot.revision
  ) {
    issues.push(
      createScaleIssue(
        SCALE_VALIDATION_CODE.STALE_REVISION,
        "request.expectedWorkspaceRevision",
        "Workspace revision has changed.",
      ),
    );
  }

  const expected = request.expectedObjectRevisions;

  if (
    !Array.isArray(expected) ||
    expected.length !== request.descriptor.objectIds.length
  ) {
    issues.push(
      createScaleIssue(
        SCALE_VALIDATION_CODE.INVALID_REVISION,
        "request.expectedObjectRevisions",
        "Expected object revisions are incomplete.",
      ),
    );

    return validationResult(issues);
  }

  const objectMap = new Map(
    snapshot.objects.map((object) => [object.id, object]),
  );

  const selectedIds = new Set(request.descriptor.objectIds);

  const visitedIds = new Set();

  for (const entry of expected) {
    if (
      !hasExactKeys(entry, ["objectId", "revision"]) ||
      !selectedIds.has(entry.objectId) ||
      visitedIds.has(entry.objectId) ||
      !isRotateRevision(entry.revision)
    ) {
      issues.push(
        createScaleIssue(
          SCALE_VALIDATION_CODE.INVALID_REVISION,
          "request.expectedObjectRevisions",
          "Invalid or duplicate object revision entry.",
        ),
      );

      continue;
    }

    visitedIds.add(entry.objectId);

    if (objectMap.get(entry.objectId)?.revision !== entry.revision) {
      issues.push(
        createScaleIssue(
          SCALE_VALIDATION_CODE.STALE_REVISION,
          entry.objectId,
          "Selected object revision has changed.",
        ),
      );
    }
  }

  return validationResult(issues);
}

/* =========================================================
 * DETERMINISTIC SERIALIZABLE COMPARISON
 * ======================================================= */

function canonicalize(value) {
  if (Array.isArray(value)) {
    return value.map(canonicalize);
  }

  if (isPlainObject(value)) {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, canonicalize(value[key])]),
    );
  }

  return value;
}

function areSerializableValuesEqual(first, second) {
  return (
    JSON.stringify(canonicalize(first)) === JSON.stringify(canonicalize(second))
  );
}

/* =========================================================
 * SINGLE OBJECT SCALE PROPOSAL
 * ======================================================= */

function buildObjectScaleProposal(descriptor, object, selectionCenter) {
  const before = createScaleTransformSnapshot(object.transform);

  const pivot = resolveScalePivot(descriptor, object, selectionCenter);

  if (isNoOpScale(descriptor.factors)) {
    return freezeDeep({
      objectId: object.id,

      expectedRevision: object.revision,

      before,

      after: before,

      pivot,

      effectiveLocalFactors: SCALE_IDENTITY_FACTORS,

      shearDetected: false,

      orientationPreserved: true,

      compatibilityApproximate: false,

      changed: false,

      executionEnabled: false,
    });
  }

  let resultScale;

  let resultPosition;

  let effectiveLocalFactors;

  let compatibilityApproximate = false;

  if (descriptor.coordinateSpace === SCALE_COORDINATE_SPACE.LOCAL) {
    resultScale = calculateLocalResultScale(before.scale, descriptor.factors);

    resultPosition = scaleLocalPositionAroundPivot(
      before,
      pivot,
      descriptor.factors,
    );

    effectiveLocalFactors = descriptor.factors;
  } else {
    const worldResult = calculateWorldResultScale(before, descriptor.factors);

    resultScale = worldResult.scale;

    effectiveLocalFactors = worldResult.effectiveLocalFactors;

    compatibilityApproximate =
      worldResult.compatibility.approximateCompatibility;

    resultPosition = scaleWorldPositionAroundPivot(
      before.position,
      pivot,
      descriptor.factors,
    );
  }

  const after = createScaleTransformSnapshot({
    position: resultPosition,

    rotation: before.rotation,

    scale: resultScale,

    rotationOrder: before.rotationOrder,
  });

  const changed = !areSerializableValuesEqual(before, after);

  return freezeDeep({
    objectId: object.id,

    expectedRevision: object.revision,

    before,

    after: changed ? after : before,

    pivot,

    effectiveLocalFactors,

    shearDetected: false,

    orientationPreserved: true,

    compatibilityApproximate,

    changed,

    executionEnabled: false,
  });
}

/* =========================================================
 * DISABLED UNDO AND REDO METADATA
 *
 * This is not an executable history entry.
 * ======================================================= */

function buildScaleHistoryMetadata(request, proposals) {
  const changed = proposals.filter((proposal) => proposal.changed);

  return freezeDeep({
    commandId: request.descriptor.id,

    commandType: SCALE_COMMAND_ID,

    requestId: request.requestId,

    workspaceId: request.workspaceId,

    baseWorkspaceRevision: request.expectedWorkspaceRevision,

    atomic: true,

    committed: false,

    recordable: false,

    undoEnabled: false,

    redoEnabled: false,

    executionEnabled: false,

    affectedObjectIds: changed.map((proposal) => proposal.objectId),

    undo: changed.map((proposal) => ({
      objectId: proposal.objectId,

      transform: proposal.before,
    })),

    redo: changed.map((proposal) => ({
      objectId: proposal.objectId,

      transform: proposal.after,
    })),
  });
}

/* =========================================================
 * INVALID ATOMIC PROPOSAL
 * ======================================================= */

function createInvalidScaleProposal(requestId, issues) {
  return freezeDeep({
    requestId: isRotateIdentifier(requestId) ? requestId : null,

    status: SCALE_PROPOSAL_STATUS.INVALID,

    valid: false,

    atomic: true,

    proposalCount: 0,

    affectedObjectCount: 0,

    proposals: [],

    history: null,

    issues: issues.slice(0, SCALE_COMMAND_LIMITS.maximumIssues),

    committed: false,

    executionEnabled: false,

    workspaceMutated: false,

    geometryGenerated: false,
  });
}

/* =========================================================
 * ATOMIC SCALE BATCH
 *
 * Every selected object must pass validation.
 *
 * Any failure discards the entire proposal.
 * No partial results are exposed.
 * ======================================================= */

function buildAtomicScaleProposal(request, snapshot) {
  const objectMap = new Map(
    snapshot.objects.map((object) => [object.id, object]),
  );

  const objects = request.descriptor.objectIds.map((id) => objectMap.get(id));

  if (
    objects.length === 0 ||
    objects.length > SCALE_COMMAND_LIMITS.maximumAffectedObjects
  ) {
    throw new ScaleCommandError(
      "Affected object limit exceeded.",
      validationResult([
        createScaleIssue(
          SCALE_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
          "objects",
          "Invalid atomic batch size.",
        ),
      ]),
    );
  }

  const selectionCenter = calculateRotateSelectionCenter(objects);

  const proposals = [];

  for (const object of objects) {
    try {
      proposals.push(
        buildObjectScaleProposal(request.descriptor, object, selectionCenter),
      );
    } catch (error) {
      const issues = errorIssues(error, "transform").map((issue) =>
        createScaleIssue(
          issue.code,
          `objects.${object.id}.${issue.path}`,
          issue.message,
        ),
      );

      throw new ScaleCommandError(
        "Atomic scaling batch rejected.",
        validationResult(issues),
      );
    }
  }

  const affectedObjectCount = proposals.filter(
    (proposal) => proposal.changed,
  ).length;

  return freezeDeep({
    requestId: request.requestId,

    commandId: request.descriptor.id,

    commandType: SCALE_COMMAND_ID,

    workspaceId: request.workspaceId,

    expectedWorkspaceRevision: request.expectedWorkspaceRevision,

    contractVersion: SCALE_COMMAND_CONTRACT_VERSION,

    status:
      affectedObjectCount > 0
        ? SCALE_PROPOSAL_STATUS.READY
        : SCALE_PROPOSAL_STATUS.NO_OP,

    valid: true,

    atomic: true,

    selectionCenter,

    proposalCount: proposals.length,

    affectedObjectCount,

    proposals,

    history: buildScaleHistoryMetadata(request, proposals),

    issues: [],

    committed: false,

    executionEnabled: false,

    workspaceMutated: false,

    geometryGenerated: false,
  });
}

/* =========================================================
 * ATOMIC BATCH VALIDATION
 *
 * Recomputes the expected proposal from the supplied
 * revision-protected request and current snapshot.
 *
 * This is deterministic validation, not authorization.
 * ======================================================= */

export function validateScaleBatchProposal(proposal, request, snapshot) {
  const requestReport = validateScaleCommandRequest(request, snapshot);

  if (!requestReport.valid) {
    return requestReport;
  }

  const serializableReport = validateScaleSerializableData(proposal);

  if (!serializableReport.valid) {
    return serializableReport;
  }

  if (
    !isPlainObject(proposal) ||
    !Array.isArray(proposal.proposals) ||
    proposal.proposals.length > SCALE_COMMAND_LIMITS.maximumAffectedObjects
  ) {
    return validationResult([
      createScaleIssue(
        SCALE_VALIDATION_CODE.INVALID_PROPOSAL,
        "proposal",
        "Invalid scale batch structure.",
      ),
    ]);
  }

  const issues = [];

  if (
    proposal.atomic !== true ||
    proposal.committed !== false ||
    proposal.executionEnabled !== false ||
    proposal.workspaceMutated !== false ||
    proposal.geometryGenerated !== false
  ) {
    issues.push(
      createScaleIssue(
        SCALE_VALIDATION_CODE.EXECUTION_DISABLED,
        "proposal",
        "Scale proposal must remain uncommitted.",
      ),
    );
  }

  try {
    const expected = buildAtomicScaleProposal(request, snapshot);

    if (!areSerializableValuesEqual(proposal, expected)) {
      issues.push(
        createScaleIssue(
          SCALE_VALIDATION_CODE.INVALID_PROPOSAL,
          "proposal",
          "Scale batch differs from the deterministic proposal.",
        ),
      );
    }
  } catch (error) {
    issues.push(...errorIssues(error, "proposal"));
  }

  return validationResult(issues);
}

/* =========================================================
 * PUBLIC SCALE PROPOSAL FACTORY
 * ======================================================= */

export function createScaleCommandProposal(request, snapshot) {
  const requestReport = validateScaleCommandRequest(request, snapshot);

  if (!requestReport.valid) {
    return createInvalidScaleProposal(request?.requestId, requestReport.issues);
  }

  try {
    const proposal = buildAtomicScaleProposal(request, snapshot);

    const report = validateScaleBatchProposal(proposal, request, snapshot);

    if (!report.valid) {
      return createInvalidScaleProposal(request.requestId, report.issues);
    }

    return proposal;
  } catch (error) {
    return createInvalidScaleProposal(
      request.requestId,
      errorIssues(error, "proposal"),
    );
  }
}

/* =========================================================
 * SAFE REQUEST FACTORY
 * ======================================================= */

export function tryCreateScaleCommandRequest(input) {
  try {
    return freezeDeep({
      ok: true,

      value: createScaleCommandRequest(input),

      issues: [],

      executionEnabled: false,
    });
  } catch (error) {
    return freezeDeep({
      ok: false,

      value: null,

      issues: errorIssues(error, "request"),

      executionEnabled: false,
    });
  }
}

/* =========================================================
 * EXECUTION RESTRICTIONS
 * ======================================================= */

export function isScaleCommandExecutionEnabled() {
  return false;
}

export function getScaleCommandExecutionStatus() {
  return freezeDeep({
    commandId: SCALE_COMMAND_ID,

    mode: SCALE_COMMAND_MODE,

    enabled: false,

    registered: false,

    canCommit: false,

    canMutateWorkspace: false,

    canRecordHistory: false,

    canGenerateGeometry: false,

    reason: "Phase 5.4.3 provides pure scale proposals only.",
  });
}

export function executeScaleCommand() {
  return freezeDeep({
    ok: false,

    status: SCALE_PROPOSAL_STATUS.BLOCKED,

    code: SCALE_VALIDATION_CODE.EXECUTION_DISABLED,

    message: "Scale command execution is disabled.",

    executionEnabled: false,

    committed: false,

    workspaceMutated: false,

    geometryGenerated: false,
  });
}

/* =========================================================
 * COMPATIBILITY DIAGNOSTICS
 * ======================================================= */

export function createScaleCommandDiagnostics() {
  const checks = [];

  function check(name, passed, details = null) {
    checks.push({
      name,

      status: passed ? "passed" : "failed",

      details,
    });
  }

  check(
    "Right-handed coordinate system",
    BASIC_TOOLS_COORDINATES.handedness === "right",
  );

  check("Y-up coordinate system", BASIC_TOOLS_COORDINATES.upAxis === "Y");

  check("Millimeter length unit", BASIC_TOOLS_COORDINATES.lengthUnit === "mm");

  check("Radian angle unit", BASIC_TOOLS_COORDINATES.angleUnit === "rad");

  check("Scale command identifier", SCALE_COMMAND_ID === "transform.scale");

  check(
    "Positive scale limits",
    SCALE_COMMAND_LIMITS.minimumFactor > 0 &&
      SCALE_COMMAND_LIMITS.maximumFactor >= SCALE_COMMAND_LIMITS.minimumFactor,
  );

  check(
    "Euler order compatibility",
    Object.values(ROTATE_EULER_ORDER).length === 6 &&
      Object.values(ROTATE_EULER_ORDER).every(isRotateEulerOrder),
  );

  check(
    "Rotate snapshot validator available",
    typeof validateRotateWorkspaceSnapshot === "function",
  );

  check(
    "Quaternion conversion available",
    typeof rotateEulerToQuaternion === "function",
  );

  check(
    "Quaternion conjugation available",
    typeof conjugateRotateQuaternion === "function",
  );

  check(
    "Affected object limit",
    Number.isSafeInteger(SCALE_COMMAND_LIMITS.maximumAffectedObjects) &&
      SCALE_COMMAND_LIMITS.maximumAffectedObjects > 0 &&
      SCALE_COMMAND_LIMITS.maximumAffectedObjects <= 1000,
  );

  check(
    "Command execution disabled",
    BASIC_TOOLS_FEATURES.commandExecution === false &&
      SCALE_COMMAND_EXECUTION_ENABLED === false,
  );

  check(
    "Transform execution disabled",
    BASIC_TOOLS_FEATURES.transformCommandExecution === false,
  );

  check(
    "Sketch primitive execution disabled",
    BASIC_TOOLS_FEATURES.sketchPrimitiveExecution === false,
  );

  check(
    "Sketch interaction disabled",
    BASIC_TOOLS_FEATURES.sketchInteraction === false,
  );

  check(
    "Preview geometry execution disabled",
    BASIC_TOOLS_FEATURES.previewGeometryExecution === false,
  );

  check(
    "Constraint solving disabled",
    BASIC_TOOLS_FEATURES.constraintSolving === false,
  );

  check(
    "Restricted capabilities disabled",
    BASIC_TOOLS_RESTRICTED_CAPABILITIES.every(
      (capability) => BASIC_TOOLS_FEATURES[capability] === false,
    ),
  );

  const unverified = [
    "Actual workspaceStore.js snapshot adapter",

    "Actual commandTypes.js descriptor integration",

    "Actual commandRegistry.js integration",

    "Actual commandValidation.js integration",

    "Move Command runtime compatibility",

    "Rotate Command technical acceptance",

    "Sketch transform integration",

    "Workspace revision lifecycle",

    "Object revision lifecycle",

    "Three.js matrix equivalence",

    "Undo and redo integration",

    "Permission and authorization integration",
  ];

  for (const name of unverified) {
    checks.push({
      name,

      status: "unverified",

      details: null,
    });
  }

  const passed = checks.filter((entry) => entry.status === "passed").length;

  const failed = checks.filter((entry) => entry.status === "failed").length;

  return freezeDeep({
    version: SCALE_COMMAND_VERSION,

    phase: SCALE_COMMAND_PHASE,

    mode: SCALE_COMMAND_MODE,

    valid: failed === 0,

    runtimeVerified: false,

    integrationVerified: false,

    technicalAcceptance: "pending",

    executionEnabled: false,

    summary: {
      total: checks.length,

      passed,

      failed,

      unverified: unverified.length,
    },

    checks,
  });
}

/* =========================================================
 * ISOLATED SELF-CHECK FIXTURES
 * ======================================================= */

function createFixtureObject(id, position, overrides = {}) {
  return {
    id,

    revision: 1,

    parentId: null,

    visible: true,

    locked: false,

    transform: {
      position,

      rotation: {
        x: 0,
        y: 0,
        z: 0,
      },

      scale: {
        x: 1,
        y: 1,
        z: 1,
      },

      rotationOrder: "XYZ",
    },

    ...overrides,
  };
}

function createFixtureSnapshot() {
  return {
    workspaceId: "scale-fixture-workspace",

    revision: 1,

    lengthUnit: "mm",

    angleUnit: "rad",

    handedness: "right",

    upAxis: "Y",

    eulerConvention: "intrinsic",

    transformSpace: "world",

    objects: [
      createFixtureObject("object-1", {
        x: 10,
        y: 0,
        z: 0,
      }),

      createFixtureObject("object-2", {
        x: -10,
        y: 0,
        z: 0,
      }),
    ],

    selectedIds: ["object-1", "object-2"],
  };
}

function createFixtureDescriptor(overrides = {}) {
  return createScaleCommandDescriptor({
    id: "scale-fixture-command",

    objectIds: ["object-1", "object-2"],

    scaleMode: SCALE_MODE.UNIFORM,

    axis: SCALE_AXIS.NONE,

    coordinateSpace: SCALE_COORDINATE_SPACE.LOCAL,

    pivotMode: SCALE_PIVOT_MODE.ORIGIN,

    ...(hasOwn(overrides, "factors") ? {} : { factor: 2 }),

    ...overrides,
  });
}

function createFixtureRequest(snapshot, overrides = {}) {
  return createScaleCommandRequest({
    requestId: "scale-fixture-request",

    descriptor: createFixtureDescriptor(overrides),

    snapshot,
  });
}

/* =========================================================
 * OPTIONAL THREE.JS MATRIX VERIFICATION
 *
 * Uses dependency injection.
 * No Three.js instances are retained by this module.
 * No geometry, materials or textures are created.
 * ======================================================= */

export function verifyScaleThreeJsCompatibility(THREE) {
  if (
    !THREE ||
    typeof THREE.Matrix4 !== "function" ||
    typeof THREE.Vector3 !== "function" ||
    typeof THREE.Euler !== "function" ||
    typeof THREE.Quaternion !== "function"
  ) {
    return freezeDeep({
      passed: false,

      status: "unverified",

      reason: "Existing Three.js namespace was not supplied.",

      checks: [],
    });
  }

  const checks = [];

  const tolerance = 1e-7;

  function check(name, callback) {
    try {
      checks.push({
        name,

        passed: Boolean(callback()),
      });
    } catch (error) {
      checks.push({
        name,

        passed: false,

        message: error.message,
      });
    }
  }

  function toThreeVector(value) {
    return new THREE.Vector3(value.x, value.y, value.z);
  }

  function toThreeQuaternion(transform) {
    return new THREE.Quaternion().setFromEuler(
      new THREE.Euler(
        transform.rotation.x,
        transform.rotation.y,
        transform.rotation.z,
        transform.rotationOrder,
      ),
    );
  }

  function composeMatrix(transform) {
    return new THREE.Matrix4().compose(
      toThreeVector(transform.position),

      toThreeQuaternion(transform),

      toThreeVector(transform.scale),
    );
  }

  function matricesEqual(first, second) {
    return first.elements.every(
      (value, index) => Math.abs(value - second.elements[index]) <= tolerance,
    );
  }

  function expectedScaledMatrix(transform, pivot, factors, coordinateSpace) {
    const translation = new THREE.Matrix4().makeTranslation(
      pivot.x,
      pivot.y,
      pivot.z,
    );

    const inverseTranslation = new THREE.Matrix4().makeTranslation(
      -pivot.x,
      -pivot.y,
      -pivot.z,
    );

    const diagonal = new THREE.Matrix4().makeScale(
      factors.x,
      factors.y,
      factors.z,
    );

    if (coordinateSpace === SCALE_COORDINATE_SPACE.LOCAL) {
      const rotation = new THREE.Matrix4().makeRotationFromQuaternion(
        toThreeQuaternion(transform),
      );

      const inverseRotation = rotation.clone().invert();

      translation
        .multiply(rotation)
        .multiply(diagonal)
        .multiply(inverseRotation);
    } else {
      translation.multiply(diagonal);
    }

    return translation
      .multiply(inverseTranslation)
      .multiply(composeMatrix(transform));
  }

  const orders = Object.values(ROTATE_EULER_ORDER);

  for (const rotationOrder of orders) {
    check(`Local non-uniform matrix: ${rotationOrder}`, () => {
      const transform = {
        position: {
          x: 10,
          y: 20,
          z: 5,
        },

        rotation: {
          x: 0.3,
          y: 0.7,
          z: -0.4,
        },

        scale: {
          x: 2,
          y: 3,
          z: 4,
        },

        rotationOrder,
      };

      const factors = {
        x: 2,
        y: 0.5,
        z: 1.5,
      };

      const pivot = {
        x: 3,
        y: 2,
        z: 1,
      };

      const after = {
        ...transform,

        position: scaleLocalPositionAroundPivot(transform, pivot, factors),

        scale: calculateLocalResultScale(transform.scale, factors),
      };

      return matricesEqual(
        composeMatrix(after),

        expectedScaledMatrix(
          transform,
          pivot,
          factors,
          SCALE_COORDINATE_SPACE.LOCAL,
        ),
      );
    });

    check(`World uniform matrix: ${rotationOrder}`, () => {
      const transform = {
        position: {
          x: 10,
          y: 20,
          z: 5,
        },

        rotation: {
          x: 0.3,
          y: 0.7,
          z: -0.4,
        },

        scale: {
          x: 2,
          y: 3,
          z: 4,
        },

        rotationOrder,
      };

      const factors = createUniformScaleFactors(2);

      const pivot = {
        x: 3,
        y: 2,
        z: 1,
      };

      const after = {
        ...transform,

        position: scaleWorldPositionAroundPivot(
          transform.position,
          pivot,
          factors,
        ),

        scale: calculateWorldResultScale(transform, factors).scale,
      };

      return matricesEqual(
        composeMatrix(after),

        expectedScaledMatrix(
          transform,
          pivot,
          factors,
          SCALE_COORDINATE_SPACE.WORLD,
        ),
      );
    });
  }

  check("World non-uniform axis-aligned matrix", () => {
    const transform = {
      position: {
        x: 10,
        y: 20,
        z: 5,
      },

      rotation: {
        x: 0,
        y: Math.PI / 2,
        z: 0,
      },

      scale: {
        x: 2,
        y: 3,
        z: 4,
      },

      rotationOrder: "XYZ",
    };

    const factors = {
      x: 2,
      y: 3,
      z: 4,
    };

    const pivot = ROTATE_ORIGIN;

    const after = {
      ...transform,

      position: scaleWorldPositionAroundPivot(
        transform.position,
        pivot,
        factors,
      ),

      scale: calculateWorldResultScale(transform, factors).scale,
    };

    return matricesEqual(
      composeMatrix(after),

      expectedScaledMatrix(
        transform,
        pivot,
        factors,
        SCALE_COORDINATE_SPACE.WORLD,
      ),
    );
  });

  check("Shear rejection agrees with matrix basis", () => {
    const transform = {
      position: {
        x: 0,
        y: 0,
        z: 0,
      },

      rotation: {
        x: 0,
        y: Math.PI / 4,
        z: 0,
      },

      scale: {
        x: 1,
        y: 1,
        z: 1,
      },

      rotationOrder: "XYZ",
    };

    const factors = {
      x: 2,
      y: 1,
      z: 1,
    };

    const matrix = expectedScaledMatrix(
      transform,
      ROTATE_ORIGIN,
      factors,
      SCALE_COORDINATE_SPACE.WORLD,
    );

    const elements = matrix.elements;

    const x = new THREE.Vector3(
      elements[0],
      elements[1],
      elements[2],
    ).normalize();

    const z = new THREE.Vector3(
      elements[8],
      elements[9],
      elements[10],
    ).normalize();

    const report = analyzeWorldScaleCompatibility(transform, factors);

    return (
      Math.abs(x.dot(z)) > SCALE_COMMAND_LIMITS.shearTolerance &&
      report.shearDetected &&
      !report.valid
    );
  });

  const passed = checks.filter((entry) => entry.passed).length;

  return freezeDeep({
    passed: passed === checks.length,

    status: passed === checks.length ? "passed" : "failed",

    threeRevision: THREE.REVISION ?? null,

    tolerance,

    summary: {
      total: checks.length,

      passed,

      failed: checks.length - passed,
    },

    checks,

    executionEnabled: false,

    workspaceMutated: false,

    geometryGenerated: false,
  });
}

/* =========================================================
 * ISOLATED PURE-FUNCTION SELF-CHECKS
 * ======================================================= */

export function runScaleCommandSelfChecks() {
  const checks = [];

  function check(name, callback) {
    try {
      checks.push({
        name,

        passed: Boolean(callback()),
      });
    } catch (error) {
      checks.push({
        name,

        passed: false,

        message: error.message,
      });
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

  function approximatelyEqual(first, second, tolerance = 1e-8) {
    return Math.abs(first - second) <= tolerance;
  }

  function vectorsEqual(first, second, tolerance = 1e-8) {
    return vectorDistance(first, second) <= tolerance;
  }

  function proposalFor(snapshot, overrides = {}) {
    const request = createFixtureRequest(snapshot, overrides);

    return createScaleCommandProposal(request, snapshot);
  }

  check("Valid positive scale factor", () => validateScaleFactor(2).valid);

  check("Zero scale rejected", () => !validateScaleFactor(0).valid);

  check("Negative scale rejected", () => !validateScaleFactor(-1).valid);

  check("NaN scale rejected", () => !validateScaleFactor(NaN).valid);

  check("Infinite scale rejected", () => !validateScaleFactor(Infinity).valid);

  check("String scale rejected", () => !validateScaleFactor("2").valid);

  check(
    "Minimum factor accepted",
    () => validateScaleFactor(SCALE_COMMAND_LIMITS.minimumFactor).valid,
  );

  check(
    "Maximum factor accepted",
    () => validateScaleFactor(SCALE_COMMAND_LIMITS.maximumFactor).valid,
  );

  check(
    "Factor below minimum rejected",
    () => !validateScaleFactor(SCALE_COMMAND_LIMITS.minimumFactor / 2).valid,
  );

  check(
    "Factor above maximum rejected",
    () => !validateScaleFactor(SCALE_COMMAND_LIMITS.maximumFactor * 2).valid,
  );

  check("Uniform factor construction", () =>
    vectorsEqual(createUniformScaleFactors(2), {
      x: 2,
      y: 2,
      z: 2,
    }),
  );

  check("Non-uniform factor construction", () =>
    vectorsEqual(
      createNonUniformScaleFactors({
        x: 2,
        y: 3,
        z: 4,
      }),
      {
        x: 2,
        y: 3,
        z: 4,
      },
    ),
  );

  for (const axis of ["X", "Y", "Z"]) {
    check(`Axis restriction: ${axis}`, () => {
      const factors = createAxisScaleFactors(axis, 2);

      return COMPONENTS.every(
        (component) =>
          factors[component] === (component === axis.toLowerCase() ? 2 : 1),
      );
    });
  }

  check("Unsupported axis rejected", () =>
    rejects(() => createAxisScaleFactors("W", 2)),
  );

  check(
    "Uniform single-axis mode rejected",
    () =>
      !validateScaleModeCompatibility(SCALE_MODE.UNIFORM, SCALE_AXIS.X, {
        x: 2,
        y: 2,
        z: 2,
      }).valid,
  );

  check(
    "Inactive axis factor rejected",
    () =>
      !validateScaleModeCompatibility(SCALE_MODE.NON_UNIFORM, SCALE_AXIS.X, {
        x: 2,
        y: 2,
        z: 1,
      }).valid,
  );

  check(
    "Uniform mode rejects unequal factors",
    () =>
      !validateScaleModeCompatibility(SCALE_MODE.UNIFORM, SCALE_AXIS.NONE, {
        x: 2,
        y: 3,
        z: 4,
      }).valid,
  );

  check("Identity scale is a no-op", () => isNoOpScale(SCALE_IDENTITY_FACTORS));

  check(
    "Small non-identity scale is not discarded",
    () =>
      !isNoOpScale({
        x: 1 + 1e-12,
        y: 1,
        z: 1,
      }),
  );

  check("Descriptor deeply immutable", () => {
    const descriptor = createFixtureDescriptor();

    return (
      Object.isFrozen(descriptor) &&
      Object.isFrozen(descriptor.objectIds) &&
      Object.isFrozen(descriptor.factors)
    );
  });

  check("Ambiguous factor input rejected", () =>
    rejects(() =>
      createScaleCommandDescriptor({
        id: "ambiguous-scale",

        objectIds: ["object-1"],

        factor: 2,

        factors: {
          x: 2,
          y: 2,
          z: 2,
        },
      }),
    ),
  );

  check("Duplicate selected identifiers rejected", () =>
    rejects(() =>
      createFixtureDescriptor({
        objectIds: ["object-1", "object-1"],
      }),
    ),
  );

  check("Empty selection rejected", () =>
    rejects(() =>
      createFixtureDescriptor({
        objectIds: [],
      }),
    ),
  );

  check("Selection budget enforced", () =>
    rejects(() =>
      createFixtureDescriptor({
        objectIds: Array.from(
          {
            length: SCALE_COMMAND_LIMITS.maximumAffectedObjects + 1,
          },

          (_, index) => `object-${index}`,
        ),
      }),
    ),
  );

  check("Invalid coordinate space rejected", () =>
    rejects(() =>
      createFixtureDescriptor({
        coordinateSpace: "screen",
      }),
    ),
  );

  check("Custom pivot requires coordinates", () =>
    rejects(() =>
      createFixtureDescriptor({
        pivotMode: "custom",
      }),
    ),
  );

  check("Uniform atomic scale batch", () => {
    const result = proposalFor(createFixtureSnapshot());

    return (
      result.valid &&
      result.atomic &&
      result.proposalCount === 2 &&
      result.affectedObjectCount === 2 &&
      result.proposals[0].after.position.x === 20 &&
      result.proposals[1].after.position.x === -20 &&
      result.proposals[0].after.scale.x === 2
    );
  });

  check("Single object scale", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.selectedIds = ["object-1"];

    const result = proposalFor(snapshot, {
      objectIds: ["object-1"],
    });

    return result.valid && result.proposalCount === 1;
  });

  check("Non-uniform local scale", () => {
    const result = proposalFor(createFixtureSnapshot(), {
      scaleMode: SCALE_MODE.NON_UNIFORM,

      factors: {
        x: 2,
        y: 3,
        z: 4,
      },
    });

    return (
      result.valid &&
      vectorsEqual(result.proposals[0].after.scale, {
        x: 2,
        y: 3,
        z: 4,
      })
    );
  });

  check("X-axis scaling preserves Y and Z scale", () => {
    const result = proposalFor(createFixtureSnapshot(), {
      scaleMode: SCALE_MODE.NON_UNIFORM,

      axis: SCALE_AXIS.X,

      factor: 3,
    });

    return (
      result.valid &&
      vectorsEqual(result.proposals[0].after.scale, {
        x: 3,
        y: 1,
        z: 1,
      })
    );
  });

  check("Existing scale is multiplied, not replaced", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[0].transform.scale = {
      x: 2,
      y: 3,
      z: 4,
    };

    const result = proposalFor(snapshot);

    return (
      result.valid &&
      vectorsEqual(result.proposals[0].after.scale, {
        x: 4,
        y: 6,
        z: 8,
      })
    );
  });

  check("Object-origin pivot preserves position", () => {
    const result = proposalFor(createFixtureSnapshot(), {
      pivotMode: "object-origin",
    });

    return (
      result.valid &&
      result.proposals.every((proposal) =>
        vectorsEqual(proposal.before.position, proposal.after.position),
      )
    );
  });

  check("Selection-center pivot", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[1].transform.position.x = 20;

    const result = proposalFor(snapshot, {
      pivotMode: "selection-center",
    });

    return (
      result.valid &&
      result.selectionCenter.x === 15 &&
      result.proposals[0].after.position.x === 5 &&
      result.proposals[1].after.position.x === 25
    );
  });

  check("Custom pivot scaling", () => {
    const result = proposalFor(createFixtureSnapshot(), {
      pivotMode: "custom",

      customPivot: {
        x: 5,
        y: 0,
        z: 0,
      },
    });

    return result.valid && result.proposals[0].after.position.x === 15;
  });

  check("Local rotated-axis position scaling", () => {
    const transform = {
      position: {
        x: 0,
        y: 0,
        z: -10,
      },

      rotation: {
        x: 0,
        y: Math.PI / 2,
        z: 0,
      },

      scale: {
        x: 1,
        y: 1,
        z: 1,
      },

      rotationOrder: "XYZ",
    };

    const result = scaleLocalPositionAroundPivot(transform, ROTATE_ORIGIN, {
      x: 2,
      y: 1,
      z: 1,
    });

    return vectorsEqual(result, {
      x: 0,
      y: 0,
      z: -20,
    });
  });

  for (const rotationOrder of Object.values(ROTATE_EULER_ORDER)) {
    check(`Rotation preserved: ${rotationOrder}`, () => {
      const snapshot = createFixtureSnapshot();

      snapshot.objects[0].transform.rotation = {
        x: 0.3,
        y: 0.7,
        z: -0.4,
      };

      snapshot.objects[0].transform.rotationOrder = rotationOrder;

      const result = proposalFor(snapshot, {
        scaleMode: SCALE_MODE.NON_UNIFORM,

        factors: {
          x: 2,
          y: 3,
          z: 4,
        },
      });

      return (
        result.valid &&
        areSerializableValuesEqual(
          result.proposals[0].before.rotation,
          result.proposals[0].after.rotation,
        ) &&
        result.proposals[0].after.rotationOrder === rotationOrder
      );
    });
  }

  check("Uniform world scaling permits rotated objects", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[0].transform.rotation.y = Math.PI / 4;

    const result = proposalFor(snapshot, {
      coordinateSpace: "world",
    });

    return result.valid;
  });

  check("World non-uniform aligned scaling accepted", () => {
    const result = proposalFor(createFixtureSnapshot(), {
      coordinateSpace: "world",

      scaleMode: SCALE_MODE.NON_UNIFORM,

      factors: {
        x: 2,
        y: 3,
        z: 4,
      },
    });

    return (
      result.valid &&
      vectorsEqual(result.proposals[0].after.scale, {
        x: 2,
        y: 3,
        z: 4,
      })
    );
  });

  check("World scale factors mapped to rotated local axes", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[0].transform.rotation.y = Math.PI / 2;

    const result = proposalFor(snapshot, {
      coordinateSpace: "world",

      scaleMode: SCALE_MODE.NON_UNIFORM,

      factors: {
        x: 2,
        y: 3,
        z: 4,
      },
    });

    return (
      result.valid &&
      vectorsEqual(result.proposals[0].after.scale, {
        x: 4,
        y: 3,
        z: 2,
      })
    );
  });

  check("Scaling along repeated world eigenvalues accepted", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[0].transform.rotation.y = Math.PI / 4;

    const result = proposalFor(snapshot, {
      coordinateSpace: "world",

      scaleMode: SCALE_MODE.NON_UNIFORM,

      factors: {
        x: 2,
        y: 3,
        z: 2,
      },
    });

    return result.valid;
  });

  check("World-space shear detected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[0].transform.rotation.y = Math.PI / 4;

    const report = analyzeWorldScaleCompatibility(
      snapshot.objects[0].transform,
      {
        x: 2,
        y: 1,
        z: 1,
      },
    );

    return !report.valid && report.shearDetected;
  });

  check("Shear rejects complete atomic batch", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[1].transform.rotation.y = Math.PI / 4;

    const result = proposalFor(snapshot, {
      coordinateSpace: "world",

      scaleMode: SCALE_MODE.NON_UNIFORM,

      factors: {
        x: 2,
        y: 1,
        z: 1,
      },
    });

    return (
      !result.valid &&
      result.proposals.length === 0 &&
      result.history === null &&
      result.issues.some(
        (issue) => issue.code === SCALE_VALIDATION_CODE.SHEAR_NOT_SUPPORTED,
      )
    );
  });

  check("Local non-uniform scaling avoids world shear", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[0].transform.rotation.y = Math.PI / 4;

    const result = proposalFor(snapshot, {
      coordinateSpace: "local",

      scaleMode: SCALE_MODE.NON_UNIFORM,

      factors: {
        x: 2,
        y: 1,
        z: 1,
      },
    });

    return result.valid;
  });

  check("Locked object rejected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[0].locked = true;

    return rejects(() => createFixtureRequest(snapshot));
  });

  check("Hidden object rejected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[0].visible = false;

    return rejects(() => createFixtureRequest(snapshot));
  });

  check("Parent-relative transform rejected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[0].parentId = "parent-1";

    return rejects(() => createFixtureRequest(snapshot));
  });

  check("Duplicate workspace identifiers rejected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[1].id = snapshot.objects[0].id;

    return !validateScaleWorkspaceSnapshot(snapshot).valid;
  });

  check("Missing Euler order rejected", () => {
    const snapshot = createFixtureSnapshot();

    delete snapshot.objects[0].transform.rotationOrder;

    return !validateScaleWorkspaceSnapshot(snapshot).valid;
  });

  check("Invalid original scale rejected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[0].transform.scale.x = -1;

    return !validateScaleWorkspaceSnapshot(snapshot).valid;
  });

  check("Result scale overflow rejected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[0].transform.scale.x =
      SCALE_COMMAND_LIMITS.maximumResultScale;

    const result = proposalFor(snapshot);

    return !result.valid && result.proposals.length === 0;
  });

  check("Result scale underflow rejected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[0].transform.scale.x =
      SCALE_COMMAND_LIMITS.minimumResultScale;

    const result = proposalFor(snapshot, {
      factor: 0.5,
    });

    return !result.valid && result.proposals.length === 0;
  });

  check("Coordinate overflow rejects batch", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[0].transform.position.x =
      SCALE_COMMAND_LIMITS.maximumCoordinateMagnitude;

    const result = proposalFor(snapshot);

    return !result.valid && result.proposals.length === 0;
  });

  check("Non-finite position rejected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[0].transform.position.x = Infinity;

    return !validateScaleWorkspaceSnapshot(snapshot).valid;
  });

  check("Stale workspace revision rejected", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(snapshot);

    snapshot.revision += 1;

    return !createScaleCommandProposal(request, snapshot).valid;
  });

  check("Stale object revision rejected", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(snapshot);

    snapshot.objects[0].revision += 1;

    return !createScaleCommandProposal(request, snapshot).valid;
  });

  check("Stale selection rejected", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(snapshot);

    snapshot.selectedIds = ["object-1"];

    return !createScaleCommandProposal(request, snapshot).valid;
  });

  check("Duplicate expected revision rejected", () => {
    const snapshot = createFixtureSnapshot();

    const request = cloneSerializable(createFixtureRequest(snapshot));

    request.expectedObjectRevisions[1] = request.expectedObjectRevisions[0];

    return !validateScaleCommandRequest(request, snapshot).valid;
  });

  check("Identity batch preserves transforms", () => {
    const result = proposalFor(createFixtureSnapshot(), {
      factor: 1,
    });

    return (
      result.valid &&
      result.status === SCALE_PROPOSAL_STATUS.NO_OP &&
      result.affectedObjectCount === 0 &&
      result.history.undo.length === 0 &&
      result.history.redo.length === 0
    );
  });

  check("Workspace snapshot remains unchanged", () => {
    const snapshot = createFixtureSnapshot();

    const original = JSON.stringify(snapshot);

    proposalFor(snapshot);

    return JSON.stringify(snapshot) === original;
  });

  check("Request deeply immutable", () => {
    const request = createFixtureRequest(createFixtureSnapshot());

    return (
      Object.isFrozen(request) &&
      Object.isFrozen(request.expectedObjectRevisions) &&
      Object.isFrozen(request.expectedObjectRevisions[0])
    );
  });

  check("Proposal deeply immutable", () => {
    const result = proposalFor(createFixtureSnapshot());

    return (
      result.valid &&
      Object.isFrozen(result) &&
      Object.isFrozen(result.proposals) &&
      Object.isFrozen(result.proposals[0].after.scale)
    );
  });

  check("Tampered scale proposal rejected", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(snapshot);

    const proposal = cloneSerializable(
      createScaleCommandProposal(request, snapshot),
    );

    proposal.proposals[0].after.scale.x += 1;

    return !validateScaleBatchProposal(proposal, request, snapshot).valid;
  });

  check("Incomplete batch rejected", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(snapshot);

    const proposal = cloneSerializable(
      createScaleCommandProposal(request, snapshot),
    );

    proposal.proposals.pop();

    return !validateScaleBatchProposal(proposal, request, snapshot).valid;
  });

  check("Undo and redo metadata disabled", () => {
    const result = proposalFor(createFixtureSnapshot());

    return (
      result.valid &&
      result.history.undo.length === 2 &&
      result.history.redo.length === 2 &&
      result.history.recordable === false &&
      result.history.undoEnabled === false &&
      result.history.redoEnabled === false &&
      result.history.committed === false
    );
  });

  check("Circular payload rejected", () => {
    const payload = {};

    payload.circular = payload;

    return !validateScaleSerializableData(payload).valid;
  });

  check(
    "Native object payload rejected",
    () => !validateScaleSerializableData(new Date()).valid,
  );

  check("Safe descriptor factory rejects invalid input", () => {
    const result = tryCreateScaleCommandDescriptor({
      id: "invalid-scale",

      objectIds: ["object-1"],

      factor: 0,
    });

    return (
      result.ok === false && result.value === null && result.issues.length > 0
    );
  });

  check("Safe request factory rejects invalid input", () => {
    const result = tryCreateScaleCommandRequest({});

    return result.ok === false && result.value === null;
  });

  check("Scale execution remains blocked", () => {
    const result = executeScaleCommand();

    return (
      result.ok === false &&
      result.executionEnabled === false &&
      result.workspaceMutated === false &&
      result.geometryGenerated === false &&
      result.committed === false
    );
  });

  check(
    "Scale factor is dimensionless",
    () => createFixtureDescriptor().scaleUnit === "dimensionless",
  );

  check("Uniform scaling doubles pivot distance", () => {
    const position = {
      x: 10,
      y: 20,
      z: 5,
    };

    const result = scaleWorldPositionAroundPivot(
      position,
      ROTATE_ORIGIN,
      createUniformScaleFactors(2),
    );

    return approximatelyEqual(vectorLength(result), vectorLength(position) * 2);
  });

  const passed = checks.filter((entry) => entry.passed).length;

  return freezeDeep({
    version: SCALE_COMMAND_VERSION,

    phase: SCALE_COMMAND_PHASE,

    passed: passed === checks.length,

    summary: {
      total: checks.length,

      passed,

      failed: checks.length - passed,

      percentage:
        checks.length === 0
          ? 0
          : Number(((passed / checks.length) * 100).toFixed(2)),
    },

    checks,

    executionEnabled: false,

    workspaceMutated: false,

    geometryGenerated: false,

    integrationVerified: false,

    technicalAcceptance: "pending",
  });
}

/* =========================================================
 * DIAGNOSTIC REPORT UTILITIES
 * ======================================================= */

export function getScaleCommandFailedChecks(report) {
  if (!Array.isArray(report?.checks)) {
    return Object.freeze([]);
  }

  return immutableCopy(
    report.checks.filter(
      (entry) => entry.passed === false || entry.status === "failed",
    ),
  );
}

export function serializeScaleCommandReport(report) {
  assertValid(
    validateScaleSerializableData(report),
    "Invalid scale diagnostic report.",
  );

  return JSON.stringify(report, null, 2);
}

/* =========================================================
 * DEFAULT SERVICE
 * ======================================================= */

const scaleCommandService = Object.freeze({
  version: SCALE_COMMAND_VERSION,

  phase: SCALE_COMMAND_PHASE,

  commandId: SCALE_COMMAND_ID,

  contractVersion: SCALE_COMMAND_CONTRACT_VERSION,

  mode: SCALE_COMMAND_MODE,

  executionEnabled: false,

  limits: SCALE_COMMAND_LIMITS,

  validateFactor: validateScaleFactor,

  validateFactors: validateScaleFactors,

  createUniformFactors: createUniformScaleFactors,

  createNonUniformFactors: createNonUniformScaleFactors,

  createAxisFactors: createAxisScaleFactors,

  isUniform: isUniformScale,

  isNoOp: isNoOpScale,

  validateModeCompatibility: validateScaleModeCompatibility,

  createDescriptor: createScaleCommandDescriptor,

  tryCreateDescriptor: tryCreateScaleCommandDescriptor,

  validateDescriptor: validateScaleCommandDescriptor,

  validateTransform: validateScaleTransform,

  createTransformSnapshot: createScaleTransformSnapshot,

  validateResultScale: validateResultScale,

  calculateLocalResultScale: calculateLocalResultScale,

  getObjectWorldBasis: getScaleObjectWorldBasis,

  analyzeWorldCompatibility: analyzeWorldScaleCompatibility,

  calculateWorldResultScale: calculateWorldResultScale,

  resolvePivot: resolveScalePivot,

  scaleWorldPosition: scaleWorldPositionAroundPivot,

  scaleLocalPosition: scaleLocalPositionAroundPivot,

  validateWorkspaceSnapshot: validateScaleWorkspaceSnapshot,

  validateSelectedObjects: validateScaleSelectedObjects,

  createRequest: createScaleCommandRequest,

  tryCreateRequest: tryCreateScaleCommandRequest,

  validateRequest: validateScaleCommandRequest,

  createProposal: createScaleCommandProposal,

  validateBatchProposal: validateScaleBatchProposal,

  validateSerializableData: validateScaleSerializableData,

  isExecutionEnabled: isScaleCommandExecutionEnabled,

  getExecutionStatus: getScaleCommandExecutionStatus,

  execute: executeScaleCommand,

  createDiagnostics: createScaleCommandDiagnostics,

  verifyThreeJsCompatibility: verifyScaleThreeJsCompatibility,

  runSelfChecks: runScaleCommandSelfChecks,

  getFailedChecks: getScaleCommandFailedChecks,

  serializeReport: serializeScaleCommandReport,
});

export default scaleCommandService;

import {
  BASIC_TOOLS_COORDINATES,
  BASIC_TOOLS_NUMERIC_CONFIG,
  BASIC_TOOLS_TRANSFORM_CONFIG,
  BASIC_TOOLS_COMMAND_CONFIG,
  BASIC_TOOLS_OBJECT_CONFIG,
  BASIC_TOOLS_FEATURES,
  BASIC_TOOLS_RESTRICTED_CAPABILITIES,
} from "../../config/basicToolsConfig.js";

import {
  BASIC_COMMAND_ID as COMMAND_ID,
  BASIC_COORDINATE_SPACE as COORDINATE_SPACE,
  BASIC_CONSTRUCTION_PLANE as CONSTRUCTION_PLANE,
} from "../../constants/basicToolsConstants.js";

import {
  isBasicPlainObject as isPlainObject,
  isBasicFiniteNumber as isFiniteNumber,
  validateBasicSerializablePayload as validateSerializablePayload,
} from "../../utils/basicToolsUtils.js";

import {
  isRotateIdentifier,
  isRotateRevision,
  isRotateEulerOrder,
  validateRotateTransform,
  validateRotateSelection,
  validateRotateWorkspaceSnapshot,
} from "./rotateCommand.js";

import {
  getScaleObjectWorldBasis,
  validateResultScale,
} from "./scaleCommand.js";

/* =========================================================
 * 1. MODULE METADATA
 * ======================================================= */

export const MIRROR_COMMAND_VERSION = "1.0.0";

export const MIRROR_COMMAND_PHASE = "5.4.4";

export const MIRROR_COMMAND_CONTRACT_VERSION = 1;

export const MIRROR_COMMAND_ID = COMMAND_ID.MIRROR;

export const MIRROR_COMMAND_MODE = "preview-only";

export const MIRROR_COMMAND_EXECUTION_ENABLED = false;

export const MIRROR_MATERIALIZATION_ENABLED = false;

export const MIRROR_PLANE = Object.freeze({
  XY: CONSTRUCTION_PLANE.XY,
  XZ: CONSTRUCTION_PLANE.XZ,
  YZ: CONSTRUCTION_PLANE.YZ,
  CUSTOM: "custom",
});

export const MIRROR_COORDINATE_SPACE = Object.freeze({
  WORLD: COORDINATE_SPACE.WORLD,
  LOCAL: COORDINATE_SPACE.LOCAL,
});

export const MIRROR_PROPOSAL_STATUS = Object.freeze({
  READY: "ready",
  INVALID: "invalid",
  BLOCKED: "blocked",
});

export const MIRROR_PARITY = Object.freeze({
  PROPER: 1,
  REFLECTED: -1,
});

export const MIRROR_MATRIX_LAYOUT = "row-major";

export const MIRROR_REPRESENTATION = Object.freeze({
  AFFINE_REFLECTION: "affine-reflection",
  POSITIVE_TRS: "positive-trs",
});

export const MIRROR_VALIDATION_CODE = Object.freeze({
  INVALID_INPUT: "invalid-input",
  INVALID_IDENTIFIER: "invalid-identifier",
  INVALID_PLANE: "invalid-plane",
  INVALID_NORMAL: "invalid-normal",
  INVALID_ORIGIN: "invalid-origin",
  INVALID_VECTOR: "invalid-vector",
  INVALID_MATRIX: "invalid-matrix",
  INVALID_TRANSFORM: "invalid-transform",
  INVALID_SELECTION: "invalid-selection",
  INVALID_REVISION: "invalid-revision",
  INVALID_COORDINATE_SPACE: "invalid-coordinate-space",
  INVALID_EULER_ORDER: "invalid-euler-order",
  DUPLICATE_IDENTIFIER: "duplicate-identifier",
  STALE_REVISION: "stale-revision",
  OBJECT_NOT_FOUND: "object-not-found",
  LOCKED_OBJECT: "locked-object",
  HIDDEN_OBJECT: "hidden-object",
  PARENT_RELATIVE_TRANSFORM: "parent-relative-transform",
  OUT_OF_RANGE: "out-of-range",
  INVALID_DETERMINANT: "invalid-determinant",
  INVALID_PARITY: "invalid-parity",
  INVALID_ORIENTATION: "invalid-orientation",
  UNSUPPORTED_TRS_CONVERSION: "unsupported-trs-conversion",
  RESOURCE_LIMIT_EXCEEDED: "resource-limit-exceeded",
  NON_SERIALIZABLE_PAYLOAD: "non-serializable-payload",
  INCOMPATIBLE_CONTRACT: "incompatible-contract",
  INVALID_PROPOSAL: "invalid-proposal",
  EXECUTION_DISABLED: "execution-disabled",
  MATERIALIZATION_DISABLED: "materialization-disabled",
});

/* =========================================================
 * 2. NUMERIC AND RESOURCE LIMITS
 * ======================================================= */

export const MIRROR_COMMAND_LIMITS = Object.freeze({
  maximumCoordinateMagnitude:
    BASIC_TOOLS_NUMERIC_CONFIG.maximumCoordinateMagnitude,

  minimumNormalMagnitude: 1e-12,

  maximumNormalComponent: 100000,

  normalizationTolerance: 1e-10,

  matrixTolerance: 1e-9,

  determinantTolerance: 1e-9,

  minimumScale: BASIC_TOOLS_NUMERIC_CONFIG.minimumScale,

  maximumScale: BASIC_TOOLS_NUMERIC_CONFIG.maximumScale,

  maximumAffectedObjects: Math.min(
    BASIC_TOOLS_TRANSFORM_CONFIG.maximumSelectionSize,
    BASIC_TOOLS_COMMAND_CONFIG.maximumAffectedObjects,
  ),

  maximumObjects: BASIC_TOOLS_OBJECT_CONFIG.maximumObjects,

  maximumPayloadBytes: BASIC_TOOLS_COMMAND_CONFIG.maximumPayloadBytes,

  maximumPayloadDepth: BASIC_TOOLS_COMMAND_CONFIG.maximumPayloadDepth,

  maximumPayloadNodes: BASIC_TOOLS_COMMAND_CONFIG.maximumPayloadNodes,

  maximumIssues: 250,
});

export const MIRROR_ORIGIN = Object.freeze({
  x: 0,
  y: 0,
  z: 0,
});

export const MIRROR_STANDARD_NORMALS = Object.freeze({
  XY: Object.freeze({
    x: 0,
    y: 0,
    z: 1,
  }),

  XZ: Object.freeze({
    x: 0,
    y: 1,
    z: 0,
  }),

  YZ: Object.freeze({
    x: 1,
    y: 0,
    z: 0,
  }),
});

export const MIRROR_IDENTITY_MATRIX = Object.freeze([
  1, 0, 0, 0, 1, 0, 0, 0, 1,
]);

const COMPONENTS = Object.freeze(["x", "y", "z"]);

const PLANES = Object.freeze(Object.values(MIRROR_PLANE));

const SPACES = Object.freeze(Object.values(MIRROR_COORDINATE_SPACE));

/* =========================================================
 * 3. IMMUTABILITY AND DATA UTILITIES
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
 * 4. VALIDATION REPORTS
 * ======================================================= */

export function createMirrorIssue(code, path, message) {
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

    complete: issues.length <= MIRROR_COMMAND_LIMITS.maximumIssues,

    issueCount: issues.length,

    issues: issues.slice(0, MIRROR_COMMAND_LIMITS.maximumIssues),

    executionEnabled: false,

    materializationEnabled: false,

    workspaceMutated: false,

    geometryGenerated: false,
  });
}

function invalid(code, path, message) {
  return validationResult([createMirrorIssue(code, path, message)]);
}

export class MirrorCommandError extends Error {
  constructor(message, report) {
    super(message);

    this.name = "MirrorCommandError";

    this.report = report;

    this.issues = report?.issues ?? [];
  }
}

function assertValid(report, message) {
  if (report?.valid !== true || report?.complete === false) {
    throw new MirrorCommandError(message, report);
  }
}

function errorIssues(error, path) {
  if (Array.isArray(error?.issues) && error.issues.length > 0) {
    return error.issues;
  }

  return [
    createMirrorIssue(
      MIRROR_VALIDATION_CODE.INVALID_INPUT,
      path,
      error?.message ?? "Unknown mirror error.",
    ),
  ];
}

/* =========================================================
 * 5. SERIALIZABLE PAYLOAD VALIDATION
 * ======================================================= */

export function validateMirrorSerializableData(value) {
  return validateSerializablePayload(value, {
    maximumDepth: MIRROR_COMMAND_LIMITS.maximumPayloadDepth,

    maximumNodes: MIRROR_COMMAND_LIMITS.maximumPayloadNodes,

    maximumBytes: MIRROR_COMMAND_LIMITS.maximumPayloadBytes,
  });
}

/* =========================================================
 * 6. VECTOR MATHEMATICS
 * ======================================================= */

function addVectors(first, second) {
  return vector(first.x + second.x, first.y + second.y, first.z + second.z);
}

function subtractVectors(first, second) {
  return vector(first.x - second.x, first.y - second.y, first.z - second.z);
}

function multiplyScalar(value, scalar) {
  return vector(value.x * scalar, value.y * scalar, value.z * scalar);
}

function dotVectors(first, second) {
  return first.x * second.x + first.y * second.y + first.z * second.z;
}

function crossVectors(first, second) {
  return vector(
    first.y * second.z - first.z * second.y,

    first.z * second.x - first.x * second.z,

    first.x * second.y - first.y * second.x,
  );
}

function vectorLength(value) {
  return Math.hypot(value.x, value.y, value.z);
}

function vectorDistance(first, second) {
  return Math.hypot(first.x - second.x, first.y - second.y, first.z - second.z);
}

function isFiniteVector(value) {
  return (
    hasExactKeys(value, COMPONENTS) &&
    COMPONENTS.every((component) => isFiniteNumber(value[component]))
  );
}

/* =========================================================
 * 7. COORDINATE VALIDATION
 * ======================================================= */

export function validateMirrorVector(
  value,
  {
    path = "vector",

    maximumMagnitude = MIRROR_COMMAND_LIMITS.maximumCoordinateMagnitude,
  } = {},
) {
  const serializable = validateMirrorSerializableData(value);

  if (!serializable.valid) {
    return serializable;
  }

  if (!isFiniteNumber(maximumMagnitude) || maximumMagnitude <= 0) {
    return invalid(
      MIRROR_VALIDATION_CODE.INVALID_INPUT,
      path,
      "Invalid coordinate validation limit.",
    );
  }

  if (!isFiniteVector(value)) {
    return invalid(
      MIRROR_VALIDATION_CODE.INVALID_VECTOR,
      path,
      "Expected finite x, y and z coordinates.",
    );
  }

  const issues = [];

  for (const component of COMPONENTS) {
    if (Math.abs(value[component]) > maximumMagnitude) {
      issues.push(
        createMirrorIssue(
          MIRROR_VALIDATION_CODE.OUT_OF_RANGE,
          `${path}.${component}`,
          "Coordinate exceeds permitted magnitude.",
        ),
      );
    }
  }

  return validationResult(issues);
}

/* =========================================================
 * 8. REFLECTION NORMAL VALIDATION
 * ======================================================= */

export function validateMirrorNormal(normal) {
  const report = validateMirrorVector(normal, {
    path: "normal",

    maximumMagnitude: MIRROR_COMMAND_LIMITS.maximumNormalComponent,
  });

  if (!report.valid) {
    return report;
  }

  const magnitude = vectorLength(normal);

  if (
    !Number.isFinite(magnitude) ||
    magnitude < MIRROR_COMMAND_LIMITS.minimumNormalMagnitude
  ) {
    return invalid(
      MIRROR_VALIDATION_CODE.INVALID_NORMAL,
      "normal",
      "Reflection normal must have nonzero magnitude.",
    );
  }

  return validationResult([], {
    magnitude,
  });
}

export function normalizeMirrorNormal(normal) {
  assertValid(validateMirrorNormal(normal), "Invalid reflection normal.");

  return multiplyScalar(normal, 1 / vectorLength(normal));
}

export function isNormalizedMirrorNormal(normal) {
  if (!validateMirrorNormal(normal).valid) {
    return false;
  }

  return (
    Math.abs(vectorLength(normal) - 1) <=
    MIRROR_COMMAND_LIMITS.normalizationTolerance
  );
}

/* =========================================================
 * 9. PLANE VALIDATION
 * ======================================================= */

export function isMirrorPlane(value) {
  return PLANES.includes(value);
}

export function isMirrorCoordinateSpace(value) {
  return SPACES.includes(value);
}

export function getMirrorStandardNormal(plane) {
  if (!hasOwn(MIRROR_STANDARD_NORMALS, plane)) {
    return null;
  }

  return MIRROR_STANDARD_NORMALS[plane];
}

export function validateMirrorPlane(plane) {
  const serializable = validateMirrorSerializableData(plane);

  if (!serializable.valid) {
    return serializable;
  }

  if (!hasExactKeys(plane, ["type", "origin", "normal"])) {
    return invalid(
      MIRROR_VALIDATION_CODE.INVALID_PLANE,
      "plane",
      "Expected plane type, origin and normal.",
    );
  }

  const issues = [];

  if (!isMirrorPlane(plane.type)) {
    issues.push(
      createMirrorIssue(
        MIRROR_VALIDATION_CODE.INVALID_PLANE,
        "plane.type",
        "Unsupported reflection plane.",
      ),
    );
  }

  issues.push(
    ...validateMirrorVector(plane.origin, {
      path: "plane.origin",
    }).issues,
  );

  const normalReport = validateMirrorNormal(plane.normal);

  issues.push(...normalReport.issues);

  if (normalReport.valid && !isNormalizedMirrorNormal(plane.normal)) {
    issues.push(
      createMirrorIssue(
        MIRROR_VALIDATION_CODE.INVALID_NORMAL,
        "plane.normal",
        "Canonical plane normal must be normalized.",
      ),
    );
  }

  const standardNormal = getMirrorStandardNormal(plane.type);

  if (
    standardNormal &&
    normalReport.valid &&
    vectorDistance(standardNormal, plane.normal) >
      MIRROR_COMMAND_LIMITS.normalizationTolerance
  ) {
    issues.push(
      createMirrorIssue(
        MIRROR_VALIDATION_CODE.INVALID_NORMAL,
        "plane.normal",
        "Normal does not match the standard plane.",
      ),
    );
  }

  return validationResult(issues);
}

/* =========================================================
 * 10. IMMUTABLE REFLECTION PLANE FACTORY
 * ======================================================= */

export function createMirrorPlane(input = {}) {
  assertValid(
    validateMirrorSerializableData(input),
    "Invalid reflection plane input.",
  );

  if (!hasOnlyKeys(input, ["type", "origin", "normal"])) {
    throw new TypeError("Unsupported reflection plane properties.");
  }

  const { type = MIRROR_PLANE.YZ, origin = MIRROR_ORIGIN } = input;

  if (!isMirrorPlane(type)) {
    throw new TypeError("Unsupported reflection plane.");
  }

  let normal;

  if (type === MIRROR_PLANE.CUSTOM) {
    normal = normalizeMirrorNormal(input.normal);
  } else {
    normal = getMirrorStandardNormal(type);

    if (
      hasOwn(input, "normal") &&
      vectorDistance(normalizeMirrorNormal(input.normal), normal) >
        MIRROR_COMMAND_LIMITS.normalizationTolerance
    ) {
      throw new TypeError("Standard plane normal cannot be overridden.");
    }
  }

  const plane = {
    type,
    origin,
    normal,
  };

  assertValid(
    validateMirrorPlane(plane),
    "Invalid canonical reflection plane.",
  );

  return immutableCopy(plane);
}

export function tryCreateMirrorPlane(input) {
  try {
    return freezeDeep({
      ok: true,
      value: createMirrorPlane(input),
      issues: [],
    });
  } catch (error) {
    return freezeDeep({
      ok: false,
      value: null,
      issues: errorIssues(error, "plane"),
    });
  }
}

/* =========================================================
 * 11. MATRIX VALIDATION
 *
 * Matrices use row-major storage and column-vector
 * multiplication.
 * ======================================================= */

export function validateMirrorMatrix3(matrix) {
  if (!Array.isArray(matrix) || matrix.length !== 9) {
    return invalid(
      MIRROR_VALIDATION_CODE.INVALID_MATRIX,
      "matrix",
      "Expected a nine-element row-major matrix.",
    );
  }

  const serializable = validateMirrorSerializableData(matrix);

  if (!serializable.valid) {
    return serializable;
  }

  if (!matrix.every(isFiniteNumber)) {
    return invalid(
      MIRROR_VALIDATION_CODE.INVALID_MATRIX,
      "matrix",
      "Matrix entries must be finite numbers.",
    );
  }

  return validationResult();
}

function validateMatrix4(matrix) {
  if (!Array.isArray(matrix) || matrix.length !== 16) {
    return invalid(
      MIRROR_VALIDATION_CODE.INVALID_MATRIX,
      "matrix",
      "Expected a sixteen-element row-major matrix.",
    );
  }

  const serializable = validateMirrorSerializableData(matrix);

  if (!serializable.valid) {
    return serializable;
  }

  if (!matrix.every(isFiniteNumber)) {
    return invalid(
      MIRROR_VALIDATION_CODE.INVALID_MATRIX,
      "matrix",
      "Matrix entries must be finite.",
    );
  }

  return validationResult();
}

/* =========================================================
 * 12. MATRIX MATHEMATICS
 * ======================================================= */

export function transposeMirrorMatrix3(matrix) {
  assertValid(validateMirrorMatrix3(matrix), "Invalid matrix transpose input.");

  return Object.freeze([
    matrix[0],
    matrix[3],
    matrix[6],
    matrix[1],
    matrix[4],
    matrix[7],
    matrix[2],
    matrix[5],
    matrix[8],
  ]);
}

export function multiplyMirrorMatrix3(first, second) {
  assertValid(validateMirrorMatrix3(first), "Invalid first matrix.");

  assertValid(validateMirrorMatrix3(second), "Invalid second matrix.");

  const result = new Array(9).fill(0);

  for (let row = 0; row < 3; row += 1) {
    for (let column = 0; column < 3; column += 1) {
      for (let index = 0; index < 3; index += 1) {
        result[row * 3 + column] +=
          first[row * 3 + index] * second[index * 3 + column];
      }
    }
  }

  assertValid(validateMirrorMatrix3(result), "Matrix multiplication overflow.");

  return Object.freeze(result.map(cleanZero));
}

export function multiplyMirrorMatrix4(first, second) {
  assertValid(validateMatrix4(first), "Invalid first affine matrix.");

  assertValid(validateMatrix4(second), "Invalid second affine matrix.");

  const result = new Array(16).fill(0);

  for (let row = 0; row < 4; row += 1) {
    for (let column = 0; column < 4; column += 1) {
      for (let index = 0; index < 4; index += 1) {
        result[row * 4 + column] +=
          first[row * 4 + index] * second[index * 4 + column];
      }
    }
  }

  assertValid(
    validateMatrix4(result),
    "Affine matrix multiplication overflow.",
  );

  return Object.freeze(result.map(cleanZero));
}

export function applyMirrorMatrix3(matrix, value) {
  assertValid(validateMirrorMatrix3(matrix), "Invalid matrix.");

  if (!isFiniteVector(value)) {
    throw new TypeError("Invalid finite vector.");
  }

  const result = vector(
    matrix[0] * value.x + matrix[1] * value.y + matrix[2] * value.z,

    matrix[3] * value.x + matrix[4] * value.y + matrix[5] * value.z,

    matrix[6] * value.x + matrix[7] * value.y + matrix[8] * value.z,
  );

  if (!isFiniteVector(result)) {
    throw new RangeError("Matrix-vector multiplication overflow.");
  }

  return result;
}

export function calculateMirrorDeterminant3(matrix) {
  assertValid(validateMirrorMatrix3(matrix), "Invalid determinant matrix.");

  const [a, b, c, d, e, f, g, h, i] = matrix;

  const determinant =
    a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);

  if (!Number.isFinite(determinant)) {
    throw new RangeError("Matrix determinant overflow.");
  }

  return cleanZero(determinant);
}

function matricesApproximatelyEqual(
  first,
  second,
  tolerance = MIRROR_COMMAND_LIMITS.matrixTolerance,
) {
  return (
    first.length === second.length &&
    first.every((value, index) => Math.abs(value - second[index]) <= tolerance)
  );
}

/* =========================================================
 * 13. REFLECTION MATRIX
 *
 * H = I - 2nn^T
 *
 * n must be a unit normal.
 * ======================================================= */

export function createMirrorReflectionMatrix3(normal) {
  const n = normalizeMirrorNormal(normal);

  const { x, y, z } = n;

  return Object.freeze([
    cleanZero(1 - 2 * x * x),
    cleanZero(-2 * x * y),
    cleanZero(-2 * x * z),

    cleanZero(-2 * y * x),
    cleanZero(1 - 2 * y * y),
    cleanZero(-2 * y * z),

    cleanZero(-2 * z * x),
    cleanZero(-2 * z * y),
    cleanZero(1 - 2 * z * z),
  ]);
}

/* =========================================================
 * 14. REFLECTION MATRIX DIAGNOSTICS
 * ======================================================= */

export function analyzeMirrorReflectionMatrix(matrix) {
  const report = validateMirrorMatrix3(matrix);

  if (!report.valid) {
    return report;
  }

  const determinant = calculateMirrorDeterminant3(matrix);

  const transpose = transposeMirrorMatrix3(matrix);

  const orthogonality = multiplyMirrorMatrix3(transpose, matrix);

  const squared = multiplyMirrorMatrix3(matrix, matrix);

  const orthogonal = matricesApproximatelyEqual(
    orthogonality,
    MIRROR_IDENTITY_MATRIX,
  );

  const symmetric = matricesApproximatelyEqual(matrix, transpose);

  const involutory = matricesApproximatelyEqual(
    squared,
    MIRROR_IDENTITY_MATRIX,
  );

  const trace = matrix[0] + matrix[4] + matrix[8];

  const planeReflection =
    Math.abs(trace - 1) <= MIRROR_COMMAND_LIMITS.matrixTolerance;

  const determinantValid =
    Math.abs(determinant + 1) <= MIRROR_COMMAND_LIMITS.determinantTolerance;

  const issues = [];

  if (!determinantValid) {
    issues.push(
      createMirrorIssue(
        MIRROR_VALIDATION_CODE.INVALID_DETERMINANT,
        "matrix",
        "Reflection determinant must equal -1.",
      ),
    );
  }

  if (!orthogonal || !symmetric || !involutory || !planeReflection) {
    issues.push(
      createMirrorIssue(
        MIRROR_VALIDATION_CODE.INVALID_ORIENTATION,
        "matrix",
        "Matrix is not a valid plane reflection.",
      ),
    );
  }

  return validationResult(issues, {
    determinant,
    orthogonal,
    symmetric,
    involutory,
    planeReflection,
    trace,

    parity: determinant < 0 ? -1 : 1,

    orientationReversed: determinant < 0,

    coordinateSystemHandedness: "right",

    reflectedFrameHandedness: determinant < 0 ? "left" : "right",

    positiveTRSCompatible: false,
  });
}

/* =========================================================
 * 15. AFFINE REFLECTION MATRIX
 *
 * p' = H p + t
 *
 * t = 2n(n · o)
 *
 * o = plane origin.
 * ======================================================= */

export function createMirrorReflectionMatrix4(plane) {
  assertValid(validateMirrorPlane(plane), "Invalid reflection plane.");

  const normal = normalizeMirrorNormal(plane.normal);

  const linear = createMirrorReflectionMatrix3(normal);

  const translation = multiplyScalar(
    normal,
    2 * dotVectors(normal, plane.origin),
  );

  return Object.freeze([
    linear[0],
    linear[1],
    linear[2],
    translation.x,

    linear[3],
    linear[4],
    linear[5],
    translation.y,

    linear[6],
    linear[7],
    linear[8],
    translation.z,

    0,
    0,
    0,
    1,
  ]);
}

/* =========================================================
 * 16. POINT AND DIRECTION REFLECTION
 * ======================================================= */

export function calculateMirrorSignedDistance(point, plane) {
  assertValid(validateMirrorVector(point), "Invalid reflection point.");

  assertValid(validateMirrorPlane(plane), "Invalid reflection plane.");

  const normal = normalizeMirrorNormal(plane.normal);

  return dotVectors(subtractVectors(point, plane.origin), normal);
}

export function reflectMirrorPoint(point, plane) {
  const distance = calculateMirrorSignedDistance(point, plane);

  const normal = normalizeMirrorNormal(plane.normal);

  const reflected = subtractVectors(
    point,
    multiplyScalar(normal, 2 * distance),
  );

  assertValid(
    validateMirrorVector(reflected, {
      path: "reflectedPoint",
    }),
    "Reflected point exceeds coordinate limits.",
  );

  return reflected;
}

export function reflectMirrorDirection(direction, normal) {
  assertValid(validateMirrorVector(direction), "Invalid reflection direction.");

  const matrix = createMirrorReflectionMatrix3(normal);

  const reflected = applyMirrorMatrix3(matrix, direction);

  assertValid(
    validateMirrorVector(reflected),
    "Reflected direction exceeds limits.",
  );

  return reflected;
}

export function projectMirrorPointOntoPlane(point, plane) {
  const distance = calculateMirrorSignedDistance(point, plane);

  const normal = normalizeMirrorNormal(plane.normal);

  const projected = subtractVectors(point, multiplyScalar(normal, distance));

  assertValid(
    validateMirrorVector(projected),
    "Projected point exceeds coordinate limits.",
  );

  return projected;
}

export function isMirrorPointOnPlane(point, plane) {
  return (
    Math.abs(calculateMirrorSignedDistance(point, plane)) <=
    MIRROR_COMMAND_LIMITS.matrixTolerance
  );
}

/* =========================================================
 * 17. TRANSFORM VALIDATION
 * ======================================================= */

export function validateMirrorTransform(transform) {
  const serializable = validateMirrorSerializableData(transform);

  if (!serializable.valid) {
    return serializable;
  }

  const report = validateRotateTransform(transform);

  if (!report.valid) {
    return report;
  }

  const issues = [];

  if (!isRotateEulerOrder(transform.rotationOrder)) {
    issues.push(
      createMirrorIssue(
        MIRROR_VALIDATION_CODE.INVALID_EULER_ORDER,
        "transform.rotationOrder",
        "Explicit intrinsic Euler order is required.",
      ),
    );
  }

  issues.push(...validateResultScale(transform.scale).issues);

  return validationResult(issues);
}

/* =========================================================
 * 18. OBJECT ORIENTATION BASIS
 *
 * Reuses Scale Command's intrinsic Euler basis.
 * ======================================================= */

export function getMirrorObjectWorldBasis(transform) {
  assertValid(validateMirrorTransform(transform), "Invalid object transform.");

  const basis = getScaleObjectWorldBasis(transform);

  const vectors = [basis.x, basis.y, basis.z];

  if (!vectors.every(isFiniteVector)) {
    throw new TypeError("Invalid object orientation basis.");
  }

  const determinant = dotVectors(basis.x, crossVectors(basis.y, basis.z));

  const orthonormal =
    vectors.every(
      (axis) =>
        Math.abs(vectorLength(axis) - 1) <=
        MIRROR_COMMAND_LIMITS.matrixTolerance,
    ) &&
    Math.abs(dotVectors(basis.x, basis.y)) <=
      MIRROR_COMMAND_LIMITS.matrixTolerance &&
    Math.abs(dotVectors(basis.x, basis.z)) <=
      MIRROR_COMMAND_LIMITS.matrixTolerance &&
    Math.abs(dotVectors(basis.y, basis.z)) <=
      MIRROR_COMMAND_LIMITS.matrixTolerance;

  if (
    !orthonormal ||
    Math.abs(determinant - 1) > MIRROR_COMMAND_LIMITS.determinantTolerance
  ) {
    throw new TypeError("Source orientation must be a proper rotation.");
  }

  return immutableCopy(basis);
}

function applyObjectBasis(basis, localVector) {
  return addVectors(
    addVectors(
      multiplyScalar(basis.x, localVector.x),

      multiplyScalar(basis.y, localVector.y),
    ),

    multiplyScalar(basis.z, localVector.z),
  );
}

/* =========================================================
 * 19. WORLD AND LOCAL PLANE RESOLUTION
 *
 * Local reflection uses the object's unscaled,
 * orthonormal coordinate frame.
 *
 * Local origin is relative to object position.
 * Local normal is rotated into world space.
 *
 * Object scale does not distort the reflection plane.
 * ======================================================= */

export function resolveMirrorWorldPlane(plane, coordinateSpace, transform) {
  assertValid(validateMirrorPlane(plane), "Invalid reflection plane.");

  if (!isMirrorCoordinateSpace(coordinateSpace)) {
    throw new TypeError("Unsupported coordinate space.");
  }

  assertValid(validateMirrorTransform(transform), "Invalid object transform.");

  if (coordinateSpace === MIRROR_COORDINATE_SPACE.WORLD) {
    return immutableCopy(plane);
  }

  const basis = getMirrorObjectWorldBasis(transform);

  const worldOrigin = addVectors(
    transform.position,
    applyObjectBasis(basis, plane.origin),
  );

  const worldNormal = normalizeMirrorNormal(
    applyObjectBasis(basis, plane.normal),
  );

  return createMirrorPlane({
    type: MIRROR_PLANE.CUSTOM,

    origin: worldOrigin,

    normal: worldNormal,
  });
}

/* =========================================================
 * 20. SOURCE AFFINE MATRIX
 *
 * A = T × R × S
 *
 * Positive scale and proper rotation imply
 * positive source determinant.
 * ======================================================= */

export function createMirrorSourceMatrix4(transform) {
  assertValid(validateMirrorTransform(transform), "Invalid source transform.");

  const basis = getMirrorObjectWorldBasis(transform);

  const { scale, position } = transform;

  return Object.freeze([
    basis.x.x * scale.x,
    basis.y.x * scale.y,
    basis.z.x * scale.z,
    position.x,

    basis.x.y * scale.x,
    basis.y.y * scale.y,
    basis.z.y * scale.z,
    position.y,

    basis.x.z * scale.x,
    basis.y.z * scale.y,
    basis.z.z * scale.z,
    position.z,

    0,
    0,
    0,
    1,
  ]);
}

function extractLinearMatrix(matrix) {
  return Object.freeze([
    matrix[0],
    matrix[1],
    matrix[2],
    matrix[4],
    matrix[5],
    matrix[6],
    matrix[8],
    matrix[9],
    matrix[10],
  ]);
}

/* =========================================================
 * 21. REFLECTED ORIENTATION ANALYSIS
 * ======================================================= */

export function analyzeMirrorOrientation(transform, worldPlane) {
  assertValid(validateMirrorTransform(transform), "Invalid source transform.");

  assertValid(
    validateMirrorPlane(worldPlane),
    "Invalid world reflection plane.",
  );

  const reflectionMatrix = createMirrorReflectionMatrix3(worldPlane.normal);

  const matrixReport = analyzeMirrorReflectionMatrix(reflectionMatrix);

  assertValid(matrixReport, "Invalid reflection matrix.");

  const sourceBasis = getMirrorObjectWorldBasis(transform);

  const reflectedBasis = {
    x: applyMirrorMatrix3(reflectionMatrix, sourceBasis.x),

    y: applyMirrorMatrix3(reflectionMatrix, sourceBasis.y),

    z: applyMirrorMatrix3(reflectionMatrix, sourceBasis.z),
  };

  const sourceDeterminant = dotVectors(
    sourceBasis.x,
    crossVectors(sourceBasis.y, sourceBasis.z),
  );

  const reflectedDeterminant = dotVectors(
    reflectedBasis.x,
    crossVectors(reflectedBasis.y, reflectedBasis.z),
  );

  const orthonormal =
    Object.values(reflectedBasis).every(
      (axis) =>
        Math.abs(vectorLength(axis) - 1) <=
        MIRROR_COMMAND_LIMITS.matrixTolerance,
    ) &&
    Math.abs(dotVectors(reflectedBasis.x, reflectedBasis.y)) <=
      MIRROR_COMMAND_LIMITS.matrixTolerance &&
    Math.abs(dotVectors(reflectedBasis.x, reflectedBasis.z)) <=
      MIRROR_COMMAND_LIMITS.matrixTolerance &&
    Math.abs(dotVectors(reflectedBasis.y, reflectedBasis.z)) <=
      MIRROR_COMMAND_LIMITS.matrixTolerance;

  const issues = [];

  if (
    !orthonormal ||
    Math.abs(sourceDeterminant - 1) >
      MIRROR_COMMAND_LIMITS.determinantTolerance ||
    Math.abs(reflectedDeterminant + 1) >
      MIRROR_COMMAND_LIMITS.determinantTolerance
  ) {
    issues.push(
      createMirrorIssue(
        MIRROR_VALIDATION_CODE.INVALID_ORIENTATION,
        "orientation",
        "Reflected orientation failed parity validation.",
      ),
    );
  }

  return validationResult(issues, {
    sourceBasis,

    reflectedBasis,

    sourceDeterminant,

    reflectedDeterminant,

    sourceParity: MIRROR_PARITY.PROPER,

    reflectedParity: MIRROR_PARITY.REFLECTED,

    orientationReversed: true,

    orthonormal,

    sourceScale: immutableCopy(transform.scale),

    scaleMagnitudesPreserved: true,

    positiveTRSCompatible: false,

    reflectionRepresentationRequired: true,

    coordinateSystemHandedness: "right",

    reflectedFrameHandedness: "left",
  });
}

/* =========================================================
 * 22. UNSUPPORTED POSITIVE-TRS CONVERSION
 * ======================================================= */

export function validateMirrorPositiveTRSConversion() {
  return invalid(
    MIRROR_VALIDATION_CODE.UNSUPPORTED_TRS_CONVERSION,
    "representation",
    "A single reflection cannot be represented by a proper rotation and strictly positive scale.",
  );
}

export function convertMirrorReflectionToTRS() {
  throw new MirrorCommandError(
    "Reflection-to-positive-TRS conversion is disabled.",
    validateMirrorPositiveTRSConversion(),
  );
}

/* =========================================================
 * 23. IMMUTABLE COMMAND DESCRIPTOR
 * ======================================================= */

const DESCRIPTOR_KEYS = Object.freeze([
  "id",
  "type",
  "contractVersion",
  "mode",
  "objectIds",
  "plane",
  "coordinateSpace",
  "preserveOriginal",
  "representation",
  "reflectionParity",
  "lengthUnit",
  "angleUnit",
  "eulerConvention",
  "executionEnabled",
  "materializationEnabled",
]);

export function validateMirrorCommandDescriptor(descriptor) {
  const serializable = validateMirrorSerializableData(descriptor);

  if (!serializable.valid) {
    return serializable;
  }

  if (!hasExactKeys(descriptor, DESCRIPTOR_KEYS)) {
    return invalid(
      MIRROR_VALIDATION_CODE.INVALID_INPUT,
      "descriptor",
      "Unsupported mirror descriptor structure.",
    );
  }

  const issues = [];

  if (!isRotateIdentifier(descriptor.id)) {
    issues.push(
      createMirrorIssue(
        MIRROR_VALIDATION_CODE.INVALID_IDENTIFIER,
        "descriptor.id",
        "Invalid mirror command identifier.",
      ),
    );
  }

  if (
    descriptor.type !== MIRROR_COMMAND_ID ||
    descriptor.contractVersion !== MIRROR_COMMAND_CONTRACT_VERSION ||
    descriptor.mode !== MIRROR_COMMAND_MODE ||
    descriptor.representation !== MIRROR_REPRESENTATION.AFFINE_REFLECTION ||
    descriptor.reflectionParity !== MIRROR_PARITY.REFLECTED ||
    descriptor.lengthUnit !== "mm" ||
    descriptor.angleUnit !== "rad" ||
    descriptor.eulerConvention !== "intrinsic" ||
    descriptor.executionEnabled !== false ||
    descriptor.materializationEnabled !== false
  ) {
    issues.push(
      createMirrorIssue(
        MIRROR_VALIDATION_CODE.INCOMPATIBLE_CONTRACT,
        "descriptor",
        "Mirror descriptor must remain preview-only.",
      ),
    );
  }

  if (!isMirrorCoordinateSpace(descriptor.coordinateSpace)) {
    issues.push(
      createMirrorIssue(
        MIRROR_VALIDATION_CODE.INVALID_COORDINATE_SPACE,
        "descriptor.coordinateSpace",
        "Unsupported mirror coordinate space.",
      ),
    );
  }

  if (typeof descriptor.preserveOriginal !== "boolean") {
    issues.push(
      createMirrorIssue(
        MIRROR_VALIDATION_CODE.INVALID_INPUT,
        "descriptor.preserveOriginal",
        "Preserve-original intent must be boolean.",
      ),
    );
  }

  issues.push(...validateMirrorPlane(descriptor.plane).issues);

  issues.push(...validateRotateSelection(descriptor.objectIds).issues);

  if (
    Array.isArray(descriptor.objectIds) &&
    (descriptor.objectIds.length === 0 ||
      descriptor.objectIds.length >
        MIRROR_COMMAND_LIMITS.maximumAffectedObjects ||
      new Set(descriptor.objectIds).size !== descriptor.objectIds.length)
  ) {
    issues.push(
      createMirrorIssue(
        MIRROR_VALIDATION_CODE.INVALID_SELECTION,
        "descriptor.objectIds",
        "Selection is empty, duplicated or over budget.",
      ),
    );
  }

  return validationResult(issues);
}

export function createMirrorCommandDescriptor(input) {
  assertValid(
    validateMirrorSerializableData(input),
    "Invalid mirror descriptor input.",
  );

  if (
    !hasOnlyKeys(input, [
      "id",
      "objectIds",
      "plane",
      "coordinateSpace",
      "preserveOriginal",
    ])
  ) {
    throw new TypeError("Unsupported mirror descriptor properties.");
  }

  const {
    id,

    objectIds,

    plane = {
      type: MIRROR_PLANE.YZ,
    },

    coordinateSpace = MIRROR_COORDINATE_SPACE.WORLD,

    preserveOriginal = BASIC_TOOLS_TRANSFORM_CONFIG.mirror.preserveOriginal,
  } = input;

  const descriptor = {
    id,

    type: MIRROR_COMMAND_ID,

    contractVersion: MIRROR_COMMAND_CONTRACT_VERSION,

    mode: MIRROR_COMMAND_MODE,

    objectIds,

    plane: createMirrorPlane(plane),

    coordinateSpace,

    preserveOriginal,

    representation: MIRROR_REPRESENTATION.AFFINE_REFLECTION,

    reflectionParity: MIRROR_PARITY.REFLECTED,

    lengthUnit: "mm",

    angleUnit: "rad",

    eulerConvention: "intrinsic",

    executionEnabled: false,

    materializationEnabled: false,
  };

  assertValid(
    validateMirrorCommandDescriptor(descriptor),
    "Invalid mirror command descriptor.",
  );

  return immutableCopy(descriptor);
}

export function tryCreateMirrorCommandDescriptor(input) {
  try {
    return freezeDeep({
      ok: true,

      value: createMirrorCommandDescriptor(input),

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
 * 24. WORKSPACE SNAPSHOT VALIDATION
 *
 * Uses the existing Rotate Command adapter.
 *
 * No Zustand store import or direct access.
 * ======================================================= */

export function validateMirrorWorkspaceSnapshot(snapshot) {
  const serializable = validateMirrorSerializableData(snapshot);

  if (!serializable.valid) {
    return serializable;
  }

  const report = validateRotateWorkspaceSnapshot(snapshot);

  if (!report.valid) {
    return report;
  }

  const issues = [];

  if (
    !Array.isArray(snapshot.objects) ||
    snapshot.objects.length > MIRROR_COMMAND_LIMITS.maximumObjects
  ) {
    return invalid(
      MIRROR_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
      "snapshot.objects",
      "Workspace object limit exceeded.",
    );
  }

  const ids = new Set();

  for (const object of snapshot.objects) {
    if (ids.has(object.id)) {
      issues.push(
        createMirrorIssue(
          MIRROR_VALIDATION_CODE.DUPLICATE_IDENTIFIER,
          "snapshot.objects",
          "Duplicate workspace object identifier.",
        ),
      );
    }

    ids.add(object.id);

    /*
     * Explicit existing reflected affine objects are
     * unsupported by this positive-TRS adapter.
     */
    if (hasOwn(object, "reflectionParity") && object.reflectionParity !== 1) {
      issues.push(
        createMirrorIssue(
          MIRROR_VALIDATION_CODE.INVALID_PARITY,
          `objects.${object.id}`,
          "Existing reflected objects are unsupported.",
        ),
      );
    }

    if (issues.length > MIRROR_COMMAND_LIMITS.maximumIssues) {
      break;
    }
  }

  return validationResult(issues);
}

/* =========================================================
 * 25. SELECTED OBJECT PROTECTION
 * ======================================================= */

export function validateMirrorSelectedObjects(descriptor, snapshot) {
  const descriptorReport = validateMirrorCommandDescriptor(descriptor);

  if (!descriptorReport.valid) {
    return descriptorReport;
  }

  const snapshotReport = validateMirrorWorkspaceSnapshot(snapshot);

  if (!snapshotReport.valid) {
    return snapshotReport;
  }

  const issues = [];

  const selectedIds = new Set(snapshot.selectedIds);

  const objectMap = new Map(
    snapshot.objects.map((object) => [object.id, object]),
  );

  if (
    selectedIds.size !== descriptor.objectIds.length ||
    !descriptor.objectIds.every((id) => selectedIds.has(id))
  ) {
    issues.push(
      createMirrorIssue(
        MIRROR_VALIDATION_CODE.INVALID_SELECTION,
        "objectIds",
        "Command selection differs from workspace selection.",
      ),
    );
  }

  for (const id of descriptor.objectIds) {
    const object = objectMap.get(id);

    if (!object) {
      issues.push(
        createMirrorIssue(
          MIRROR_VALIDATION_CODE.OBJECT_NOT_FOUND,
          id,
          "Selected object does not exist.",
        ),
      );

      continue;
    }

    if (object.locked !== false) {
      issues.push(
        createMirrorIssue(
          MIRROR_VALIDATION_CODE.LOCKED_OBJECT,
          id,
          "Locked objects cannot be mirrored.",
        ),
      );
    }

    if (object.visible !== true) {
      issues.push(
        createMirrorIssue(
          MIRROR_VALIDATION_CODE.HIDDEN_OBJECT,
          id,
          "Hidden objects cannot be mirrored.",
        ),
      );
    }

    if (object.parentId !== null) {
      issues.push(
        createMirrorIssue(
          MIRROR_VALIDATION_CODE.PARENT_RELATIVE_TRANSFORM,
          id,
          "Parent-relative transforms are unsupported.",
        ),
      );
    }

    issues.push(...validateMirrorTransform(object.transform).issues);

    if (issues.length > MIRROR_COMMAND_LIMITS.maximumIssues) {
      break;
    }
  }

  /*
   * Preserve-original is only intent.
   * Check hypothetical object capacity without
   * allocating identifiers or creating objects.
   */
  const projectedObjectCount =
    snapshot.objects.length +
    (descriptor.preserveOriginal ? descriptor.objectIds.length : 0);

  if (projectedObjectCount > MIRROR_COMMAND_LIMITS.maximumObjects) {
    issues.push(
      createMirrorIssue(
        MIRROR_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
        "objects",
        "Preserve-original intent exceeds object capacity.",
      ),
    );
  }

  return validationResult(issues, {
    selectionCount: descriptor.objectIds.length,

    projectedObjectCount,
  });
}

/* =========================================================
 * 26. REVISION-PROTECTED COMMAND REQUEST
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
  "materializationEnabled",
]);

export function createMirrorCommandRequest(input) {
  assertValid(
    validateMirrorSerializableData(input),
    "Invalid mirror request input.",
  );

  if (!hasExactKeys(input, ["requestId", "descriptor", "snapshot"])) {
    throw new TypeError("Unsupported mirror request structure.");
  }

  const { requestId, descriptor, snapshot } = input;

  if (!isRotateIdentifier(requestId)) {
    throw new TypeError("Invalid mirror request identifier.");
  }

  assertValid(
    validateMirrorSelectedObjects(descriptor, snapshot),
    "Mirror selection validation failed.",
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

    contractVersion: MIRROR_COMMAND_CONTRACT_VERSION,

    mode: MIRROR_COMMAND_MODE,

    executionEnabled: false,

    materializationEnabled: false,
  };

  assertValid(
    validateMirrorCommandRequest(request, snapshot),
    "Invalid canonical mirror request.",
  );

  return immutableCopy(request);
}

export function validateMirrorCommandRequest(request, snapshot) {
  const serializable = validateMirrorSerializableData(request);

  if (!serializable.valid) {
    return serializable;
  }

  if (!hasExactKeys(request, REQUEST_KEYS)) {
    return invalid(
      MIRROR_VALIDATION_CODE.INVALID_INPUT,
      "request",
      "Invalid mirror request structure.",
    );
  }

  const selectionReport = validateMirrorSelectedObjects(
    request.descriptor,
    snapshot,
  );

  if (!selectionReport.valid) {
    return selectionReport;
  }

  const issues = [];

  if (!isRotateIdentifier(request.requestId)) {
    issues.push(
      createMirrorIssue(
        MIRROR_VALIDATION_CODE.INVALID_IDENTIFIER,
        "request.requestId",
        "Invalid request identifier.",
      ),
    );
  }

  if (
    request.contractVersion !== MIRROR_COMMAND_CONTRACT_VERSION ||
    request.mode !== MIRROR_COMMAND_MODE ||
    request.executionEnabled !== false ||
    request.materializationEnabled !== false
  ) {
    issues.push(
      createMirrorIssue(
        MIRROR_VALIDATION_CODE.INCOMPATIBLE_CONTRACT,
        "request",
        "Request must remain non-executable.",
      ),
    );
  }

  if (
    request.workspaceId !== snapshot.workspaceId ||
    !isRotateRevision(request.expectedWorkspaceRevision) ||
    request.expectedWorkspaceRevision !== snapshot.revision
  ) {
    issues.push(
      createMirrorIssue(
        MIRROR_VALIDATION_CODE.STALE_REVISION,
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
      createMirrorIssue(
        MIRROR_VALIDATION_CODE.INVALID_REVISION,
        "request.expectedObjectRevisions",
        "Object revision entries are incomplete.",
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
        createMirrorIssue(
          MIRROR_VALIDATION_CODE.INVALID_REVISION,
          "request.expectedObjectRevisions",
          "Invalid or duplicate revision entry.",
        ),
      );

      continue;
    }

    visitedIds.add(entry.objectId);

    if (objectMap.get(entry.objectId)?.revision !== entry.revision) {
      issues.push(
        createMirrorIssue(
          MIRROR_VALIDATION_CODE.STALE_REVISION,
          entry.objectId,
          "Selected object revision has changed.",
        ),
      );
    }
  }

  return validationResult(issues);
}

export function tryCreateMirrorCommandRequest(input) {
  try {
    return freezeDeep({
      ok: true,

      value: createMirrorCommandRequest(input),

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
 * 27. AFFINE REFLECTION PROPOSAL
 *
 * A' = F × A
 *
 * F = affine reflection matrix.
 * A = original object transform matrix.
 *
 * No reflected Euler rotation or negative scale
 * is fabricated.
 * ======================================================= */

function buildObjectMirrorProposal(descriptor, object) {
  const before = immutableCopy(object.transform);

  const worldPlane = resolveMirrorWorldPlane(
    descriptor.plane,
    descriptor.coordinateSpace,
    before,
  );

  const orientation = analyzeMirrorOrientation(before, worldPlane);

  assertValid(orientation, "Reflected orientation is invalid.");

  const reflectionMatrix = createMirrorReflectionMatrix4(worldPlane);

  const sourceMatrix = createMirrorSourceMatrix4(before);

  const reflectedMatrix = multiplyMirrorMatrix4(reflectionMatrix, sourceMatrix);

  const reflectedPosition = reflectMirrorPoint(before.position, worldPlane);

  const matrixPosition = vector(
    reflectedMatrix[3],
    reflectedMatrix[7],
    reflectedMatrix[11],
  );

  if (vectorDistance(reflectedPosition, matrixPosition) > 1e-7) {
    throw new MirrorCommandError(
      "Reflected position mismatch.",
      invalid(
        MIRROR_VALIDATION_CODE.INVALID_MATRIX,
        "reflectedMatrix",
        "Affine and point reflection results disagree.",
      ),
    );
  }

  const sourceDeterminant = calculateMirrorDeterminant3(
    extractLinearMatrix(sourceMatrix),
  );

  const reflectedDeterminant = calculateMirrorDeterminant3(
    extractLinearMatrix(reflectedMatrix),
  );

  /*
   * Relative determinant comparison is required
   * because valid positive scales may produce very
   * small or very large determinants.
   */
  const determinantRatio = reflectedDeterminant / sourceDeterminant;

  if (
    sourceDeterminant <= 0 ||
    reflectedDeterminant >= 0 ||
    !Number.isFinite(determinantRatio) ||
    Math.abs(determinantRatio + 1) > MIRROR_COMMAND_LIMITS.determinantTolerance
  ) {
    throw new MirrorCommandError(
      "Invalid affine reflection determinant.",
      invalid(
        MIRROR_VALIDATION_CODE.INVALID_DETERMINANT,
        "reflectedMatrix",
        "Reflection must reverse source determinant sign.",
      ),
    );
  }

  const after = {
    representation: MIRROR_REPRESENTATION.AFFINE_REFLECTION,

    matrixLayout: MIRROR_MATRIX_LAYOUT,

    affineMatrix: reflectedMatrix,

    position: reflectedPosition,

    reflectedBasis: orientation.reflectedBasis,

    sourceScaleMagnitudes: immutableCopy(before.scale),

    reflectionParity: MIRROR_PARITY.REFLECTED,

    orientationReversed: true,

    reflectedFrameHandedness: "left",

    coordinateSystemHandedness: "right",

    determinant: reflectedDeterminant,

    positiveTRSCompatible: false,

    trsTransform: null,

    materializationEnabled: false,

    geometryGenerated: false,
  };

  return freezeDeep({
    objectId: object.id,

    expectedRevision: object.revision,

    before,

    after,

    sourceMatrix,

    reflectionMatrix,

    worldPlane,

    coordinateSpace: descriptor.coordinateSpace,

    preserveOriginal: descriptor.preserveOriginal,

    operationIntent: descriptor.preserveOriginal
      ? "create-reflected-copy"
      : "replace-with-reflected-object",

    proposedObjectId: null,

    sourceDeterminant,

    reflectedDeterminant,

    determinantRatio,

    reflectionParity: MIRROR_PARITY.REFLECTED,

    positionChanged:
      vectorDistance(before.position, reflectedPosition) >
      MIRROR_COMMAND_LIMITS.matrixTolerance,

    orientationChanged: true,

    geometrySymmetryVerified: false,

    changed: true,

    committed: false,

    executionEnabled: false,

    materializationEnabled: false,
  });
}

/* =========================================================
 * 28. DISABLED HISTORY METADATA
 *
 * No executable inverse command.
 * No reflected object identifiers.
 * No actual history entries.
 * ======================================================= */

function buildMirrorHistoryMetadata(request, proposals) {
  return freezeDeep({
    commandId: request.descriptor.id,

    commandType: MIRROR_COMMAND_ID,

    requestId: request.requestId,

    workspaceId: request.workspaceId,

    baseWorkspaceRevision: request.expectedWorkspaceRevision,

    atomic: true,

    committed: false,

    recordable: false,

    undoEnabled: false,

    redoEnabled: false,

    executionEnabled: false,

    materializationEnabled: false,

    preserveOriginal: request.descriptor.preserveOriginal,

    affectedObjectIds: proposals.map((proposal) => proposal.objectId),

    undo: [],

    redo: [],

    undoIntent: request.descriptor.preserveOriginal
      ? "remove-future-reflected-copies"
      : "restore-original-source-objects",

    redoIntent: "reapply-future-reflection-operation",

    sourceRevisions: proposals.map((proposal) => ({
      objectId: proposal.objectId,

      revision: proposal.expectedRevision,
    })),

    reason:
      "Reflected object materialization and history execution remain disabled.",
  });
}

/* =========================================================
 * 29. INVALID ATOMIC PROPOSAL
 * ======================================================= */

function createInvalidMirrorProposal(requestId, issues) {
  return freezeDeep({
    requestId: isRotateIdentifier(requestId) ? requestId : null,

    status: MIRROR_PROPOSAL_STATUS.INVALID,

    valid: false,

    atomic: true,

    proposalCount: 0,

    affectedObjectCount: 0,

    proposals: [],

    history: null,

    issues: issues.slice(0, MIRROR_COMMAND_LIMITS.maximumIssues),

    committed: false,

    executionEnabled: false,

    materializationEnabled: false,

    workspaceMutated: false,

    geometryGenerated: false,
  });
}

/* =========================================================
 * 30. ATOMIC BATCH CONSTRUCTION
 * ======================================================= */

function buildAtomicMirrorProposal(request, snapshot) {
  const objectMap = new Map(
    snapshot.objects.map((object) => [object.id, object]),
  );

  const objectIds = request.descriptor.objectIds;

  if (
    objectIds.length === 0 ||
    objectIds.length > MIRROR_COMMAND_LIMITS.maximumAffectedObjects
  ) {
    throw new MirrorCommandError(
      "Invalid mirror batch size.",
      invalid(
        MIRROR_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
        "objects",
        "Affected object limit exceeded.",
      ),
    );
  }

  const proposals = [];

  for (const objectId of objectIds) {
    const object = objectMap.get(objectId);

    try {
      proposals.push(buildObjectMirrorProposal(request.descriptor, object));
    } catch (error) {
      const issues = errorIssues(error, "reflection").map((issue) =>
        createMirrorIssue(
          issue.code,
          `objects.${objectId}.${issue.path}`,
          issue.message,
        ),
      );

      throw new MirrorCommandError(
        "Atomic mirror batch rejected.",
        validationResult(issues),
      );
    }
  }

  return freezeDeep({
    requestId: request.requestId,

    commandId: request.descriptor.id,

    commandType: MIRROR_COMMAND_ID,

    workspaceId: request.workspaceId,

    expectedWorkspaceRevision: request.expectedWorkspaceRevision,

    contractVersion: MIRROR_COMMAND_CONTRACT_VERSION,

    status: MIRROR_PROPOSAL_STATUS.READY,

    valid: true,

    atomic: true,

    representation: MIRROR_REPRESENTATION.AFFINE_REFLECTION,

    reflectionParity: MIRROR_PARITY.REFLECTED,

    preserveOriginal: request.descriptor.preserveOriginal,

    proposalCount: proposals.length,

    affectedObjectCount: proposals.length,

    proposals,

    history: buildMirrorHistoryMetadata(request, proposals),

    issues: [],

    committed: false,

    executionEnabled: false,

    materializationEnabled: false,

    workspaceMutated: false,

    geometryGenerated: false,
  });
}

/* =========================================================
 * 31. DETERMINISTIC BATCH VALIDATION
 * ======================================================= */

export function validateMirrorBatchProposal(proposal, request, snapshot) {
  const requestReport = validateMirrorCommandRequest(request, snapshot);

  if (!requestReport.valid) {
    return requestReport;
  }

  const serializable = validateMirrorSerializableData(proposal);

  if (!serializable.valid) {
    return serializable;
  }

  if (
    !isPlainObject(proposal) ||
    !Array.isArray(proposal.proposals) ||
    proposal.proposals.length > MIRROR_COMMAND_LIMITS.maximumAffectedObjects
  ) {
    return invalid(
      MIRROR_VALIDATION_CODE.INVALID_PROPOSAL,
      "proposal",
      "Invalid mirror batch structure.",
    );
  }

  const issues = [];

  if (
    proposal.atomic !== true ||
    proposal.committed !== false ||
    proposal.executionEnabled !== false ||
    proposal.materializationEnabled !== false ||
    proposal.workspaceMutated !== false ||
    proposal.geometryGenerated !== false
  ) {
    issues.push(
      createMirrorIssue(
        MIRROR_VALIDATION_CODE.EXECUTION_DISABLED,
        "proposal",
        "Mirror proposal must remain uncommitted.",
      ),
    );
  }

  try {
    const expected = buildAtomicMirrorProposal(request, snapshot);

    if (!areSerializableValuesEqual(expected, proposal)) {
      issues.push(
        createMirrorIssue(
          MIRROR_VALIDATION_CODE.INVALID_PROPOSAL,
          "proposal",
          "Proposal differs from the deterministic reflection batch.",
        ),
      );
    }
  } catch (error) {
    issues.push(...errorIssues(error, "proposal"));
  }

  return validationResult(issues);
}

/* =========================================================
 * 32. PUBLIC PROPOSAL FACTORY
 * ======================================================= */

export function createMirrorCommandProposal(request, snapshot) {
  let requestId = null;

  try {
    assertValid(
      validateMirrorSerializableData(request),
      "Invalid mirror request payload.",
    );

    requestId = request?.requestId ?? null;

    assertValid(
      validateMirrorCommandRequest(request, snapshot),
      "Mirror request validation failed.",
    );

    const proposal = buildAtomicMirrorProposal(request, snapshot);

    assertValid(
      validateMirrorSerializableData(proposal),
      "Mirror proposal exceeds payload limits.",
    );

    assertValid(
      validateMirrorBatchProposal(proposal, request, snapshot),
      "Mirror batch validation failed.",
    );

    return proposal;
  } catch (error) {
    return createInvalidMirrorProposal(
      requestId,
      errorIssues(error, "proposal"),
    );
  }
}

/* =========================================================
 * 33. EXECUTION AND MATERIALIZATION RESTRICTIONS
 * ======================================================= */

export function isMirrorCommandExecutionEnabled() {
  return false;
}

export function isMirrorMaterializationEnabled() {
  return false;
}

export function getMirrorCommandExecutionStatus() {
  return freezeDeep({
    commandId: MIRROR_COMMAND_ID,

    mode: MIRROR_COMMAND_MODE,

    enabled: false,

    registered: false,

    canCommit: false,

    canMaterialize: false,

    canMutateWorkspace: false,

    canRecordHistory: false,

    canGenerateGeometry: false,

    canConvertToPositiveTRS: false,

    reason: "Phase 5.4.4 provides pure affine reflection proposals only.",
  });
}

export function executeMirrorCommand() {
  return freezeDeep({
    ok: false,

    status: MIRROR_PROPOSAL_STATUS.BLOCKED,

    code: MIRROR_VALIDATION_CODE.EXECUTION_DISABLED,

    message: "Mirror command execution is disabled.",

    executionEnabled: false,

    materializationEnabled: false,

    committed: false,

    workspaceMutated: false,

    geometryGenerated: false,
  });
}

export function materializeMirrorProposal() {
  return freezeDeep({
    ok: false,

    status: MIRROR_PROPOSAL_STATUS.BLOCKED,

    code: MIRROR_VALIDATION_CODE.MATERIALIZATION_DISABLED,

    message: "Reflected object materialization is disabled.",

    object: null,

    executionEnabled: false,

    materializationEnabled: false,

    workspaceMutated: false,

    geometryGenerated: false,
  });
}

/* =========================================================
 * 34. COMPATIBILITY DIAGNOSTICS
 * ======================================================= */

export function createMirrorCommandDiagnostics() {
  const checks = [];

  function check(name, passed, details = null) {
    checks.push({
      name,

      status: passed ? "passed" : "failed",

      details,
    });
  }

  check(
    "Right-handed coordinates",
    BASIC_TOOLS_COORDINATES.handedness === "right",
  );

  check("Y-up coordinate system", BASIC_TOOLS_COORDINATES.upAxis === "Y");

  check("Millimeter length unit", BASIC_TOOLS_COORDINATES.lengthUnit === "mm");

  check("Radian angle unit", BASIC_TOOLS_COORDINATES.angleUnit === "rad");

  check("Mirror command identifier", MIRROR_COMMAND_ID === "transform.mirror");

  check(
    "Standard reflection planes",
    ["XY", "XZ", "YZ"].every((plane) =>
      isNormalizedMirrorNormal(MIRROR_STANDARD_NORMALS[plane]),
    ),
  );

  check(
    "Default preserve-original intent",
    BASIC_TOOLS_TRANSFORM_CONFIG.mirror.preserveOriginal === true,
  );

  check(
    "Negative scale prohibited",
    BASIC_TOOLS_TRANSFORM_CONFIG.mirror.allowNegativeScale === false,
  );

  check(
    "Positive scale bounds",
    MIRROR_COMMAND_LIMITS.minimumScale > 0 &&
      MIRROR_COMMAND_LIMITS.maximumScale >= MIRROR_COMMAND_LIMITS.minimumScale,
  );

  check(
    "Affected object bounds",
    Number.isSafeInteger(MIRROR_COMMAND_LIMITS.maximumAffectedObjects) &&
      MIRROR_COMMAND_LIMITS.maximumAffectedObjects > 0 &&
      MIRROR_COMMAND_LIMITS.maximumAffectedObjects <= 1000,
  );

  check(
    "Reflection determinant",
    analyzeMirrorReflectionMatrix(
      createMirrorReflectionMatrix3({
        x: 1,
        y: 0,
        z: 0,
      }),
    ).valid,
  );

  check(
    "Positive-TRS conversion prohibited",
    !validateMirrorPositiveTRSConversion().valid,
  );

  check(
    "Rotate snapshot validator available",
    typeof validateRotateWorkspaceSnapshot === "function",
  );

  check(
    "Scale orientation basis available",
    typeof getScaleObjectWorldBasis === "function",
  );

  check(
    "Mirror execution disabled",
    MIRROR_COMMAND_EXECUTION_ENABLED === false,
  );

  check(
    "Mirror materialization disabled",
    MIRROR_MATERIALIZATION_ENABLED === false,
  );

  const disabledCapabilities = [
    ...BASIC_TOOLS_RESTRICTED_CAPABILITIES,

    "commandExecution",

    "commandHistoryExecution",

    "transformCommandExecution",

    "objectCommandExecution",

    "arrayCommandExecution",

    "sketchPrimitiveExecution",

    "sketchInteraction",

    "previewGeometryExecution",

    "constraintSolving",
  ];

  for (const capability of new Set(disabledCapabilities)) {
    check(
      `Disabled capability: ${capability}`,
      BASIC_TOOLS_FEATURES[capability] === false,
    );
  }

  const unverified = [
    "Actual workspaceStore.js adapter",

    "Actual commandTypes.js integration",

    "Actual commandRegistry.js integration",

    "Actual commandValidation.js integration",

    "Move Command runtime compatibility",

    "Rotate Command runtime compatibility",

    "Scale Command runtime compatibility",

    "Sketch entity reflection integration",

    "Existing object reflection parity contract",

    "Workspace revision lifecycle",

    "Object revision lifecycle",

    "Three.js matrix compatibility",

    "Geometry winding and normal handling",

    "Reflected object materialization",

    "Undo and redo integration",

    "RBAC and authorization integration",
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
    version: MIRROR_COMMAND_VERSION,

    phase: MIRROR_COMMAND_PHASE,

    valid: failed === 0,

    runtimeVerified: false,

    integrationVerified: false,

    technicalAcceptance: "pending",

    executionEnabled: false,

    materializationEnabled: false,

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
 * 35. ISOLATED FIXTURES
 * ======================================================= */

function createFixtureTransform(overrides = {}) {
  return {
    position: {
      x: 10,
      y: 20,
      z: 5,
    },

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

    ...overrides,
  };
}

function createFixtureObject(id, position) {
  return {
    id,

    revision: 1,

    parentId: null,

    visible: true,

    locked: false,

    transform: createFixtureTransform({
      position,
    }),
  };
}

function createFixtureSnapshot() {
  return {
    workspaceId: "mirror-fixture-workspace",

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
        y: 20,
        z: 5,
      }),

      createFixtureObject("object-2", {
        x: -10,
        y: 5,
        z: 15,
      }),
    ],

    selectedIds: ["object-1", "object-2"],
  };
}

function createFixtureDescriptor(overrides = {}) {
  return createMirrorCommandDescriptor({
    id: "mirror-fixture-command",

    objectIds: ["object-1", "object-2"],

    plane: {
      type: MIRROR_PLANE.YZ,
    },

    coordinateSpace: MIRROR_COORDINATE_SPACE.WORLD,

    preserveOriginal: true,

    ...overrides,
  });
}

function createFixtureRequest(snapshot, overrides = {}) {
  return createMirrorCommandRequest({
    requestId: "mirror-fixture-request",

    descriptor: createFixtureDescriptor(overrides),

    snapshot,
  });
}

/* =========================================================
 * 36. THREE.JS MATRIX COMPATIBILITY VERIFICATION
 *
 * Dependency injection only.
 *
 * No geometry, scene objects, materials or textures.
 * No retained Three.js instances.
 * ======================================================= */

export function verifyMirrorThreeJsCompatibility(THREE) {
  if (
    !THREE ||
    typeof THREE.Matrix4 !== "function" ||
    typeof THREE.Vector3 !== "function" ||
    typeof THREE.Quaternion !== "function" ||
    typeof THREE.Euler !== "function"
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

  function fromThreeVector(value) {
    return vector(value.x, value.y, value.z);
  }

  function toThreeMatrix(matrix) {
    return new THREE.Matrix4().set(...matrix);
  }

  function composeThreeMatrix(transform) {
    const quaternion = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(
        transform.rotation.x,
        transform.rotation.y,
        transform.rotation.z,
        transform.rotationOrder,
      ),
    );

    return new THREE.Matrix4().compose(
      toThreeVector(transform.position),

      quaternion,

      toThreeVector(transform.scale),
    );
  }

  function threeMatricesEqual(first, second) {
    return first.elements.every(
      (value, index) => Math.abs(value - second.elements[index]) <= tolerance,
    );
  }

  const planes = [
    createMirrorPlane({
      type: MIRROR_PLANE.XY,
    }),

    createMirrorPlane({
      type: MIRROR_PLANE.XZ,
    }),

    createMirrorPlane({
      type: MIRROR_PLANE.YZ,
    }),

    createMirrorPlane({
      type: MIRROR_PLANE.CUSTOM,

      origin: {
        x: 3,
        y: 4,
        z: 5,
      },

      normal: {
        x: 1,
        y: 2,
        z: 3,
      },
    }),
  ];

  for (const plane of planes) {
    check(`Point reflection: ${plane.type}`, () => {
      const point = {
        x: 10,
        y: 20,
        z: 5,
      };

      const expected = toThreeVector(point)
        .sub(toThreeVector(plane.origin))
        .reflect(toThreeVector(plane.normal))
        .add(toThreeVector(plane.origin));

      const actual = reflectMirrorPoint(point, plane);

      return vectorDistance(actual, fromThreeVector(expected)) <= tolerance;
    });

    check(`Affine point matrix: ${plane.type}`, () => {
      const point = {
        x: 10,
        y: 20,
        z: 5,
      };

      const matrix = toThreeMatrix(createMirrorReflectionMatrix4(plane));

      const expected = toThreeVector(point).applyMatrix4(matrix);

      return (
        vectorDistance(
          reflectMirrorPoint(point, plane),

          fromThreeVector(expected),
        ) <= tolerance
      );
    });

    check(`Reflection determinant: ${plane.type}`, () => {
      const matrix = toThreeMatrix(createMirrorReflectionMatrix4(plane));

      return Math.abs(matrix.determinant() + 1) <= tolerance;
    });
  }

  const orders = ["XYZ", "XZY", "YXZ", "YZX", "ZXY", "ZYX"];

  for (const rotationOrder of orders) {
    const transform = createFixtureTransform({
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
    });

    check(`Source TRS matrix: ${rotationOrder}`, () =>
      threeMatricesEqual(
        toThreeMatrix(createMirrorSourceMatrix4(transform)),

        composeThreeMatrix(transform),
      ),
    );

    for (const space of ["world", "local"]) {
      check(`Reflected affine matrix: ${rotationOrder}/${space}`, () => {
        const plane = createMirrorPlane({
          type: MIRROR_PLANE.CUSTOM,

          origin: {
            x: 2,
            y: 3,
            z: 4,
          },

          normal: {
            x: 1,
            y: 2,
            z: 3,
          },
        });

        const worldPlane = resolveMirrorWorldPlane(plane, space, transform);

        const expectedOrigin = toThreeVector(plane.origin);

        const expectedNormal = toThreeVector(plane.normal);

        if (space === "local") {
          const quaternion = new THREE.Quaternion().setFromEuler(
            new THREE.Euler(
              transform.rotation.x,
              transform.rotation.y,
              transform.rotation.z,
              rotationOrder,
            ),
          );

          expectedOrigin
            .applyQuaternion(quaternion)
            .add(toThreeVector(transform.position));

          expectedNormal.applyQuaternion(quaternion).normalize();
        }

        if (
          vectorDistance(worldPlane.origin, fromThreeVector(expectedOrigin)) >
            tolerance ||
          vectorDistance(worldPlane.normal, fromThreeVector(expectedNormal)) >
            tolerance
        ) {
          return false;
        }

        const reflection = createMirrorReflectionMatrix4(worldPlane);

        const actual = toThreeMatrix(
          multiplyMirrorMatrix4(
            reflection,

            createMirrorSourceMatrix4(transform),
          ),
        );

        const expected = toThreeMatrix(reflection).multiply(
          composeThreeMatrix(transform),
        );

        const localPoints = [
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(1, 0, 0),
          new THREE.Vector3(0, 1, 0),
          new THREE.Vector3(0, 0, 1),
        ];

        const pointsMatch = localPoints.every((point) => {
          const sourceWorldPoint = point
            .clone()
            .applyMatrix4(composeThreeMatrix(transform));

          const expectedPoint = sourceWorldPoint
            .sub(expectedOrigin)
            .reflect(expectedNormal)
            .add(expectedOrigin);

          const actualPoint = point.clone().applyMatrix4(actual);

          return actualPoint.distanceTo(expectedPoint) <= tolerance;
        });

        return (
          threeMatricesEqual(actual, expected) &&
          pointsMatch &&
          actual.determinant() < 0
        );
      });
    }
  }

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

    materializationEnabled: false,

    workspaceMutated: false,

    geometryGenerated: false,
  });
}

/* =========================================================
 * 37. ISOLATED PURE-FUNCTION SELF-CHECKS
 * ======================================================= */

export function runMirrorCommandSelfChecks() {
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

  function vectorsEqual(first, second, tolerance = 1e-8) {
    return vectorDistance(first, second) <= tolerance;
  }

  function proposalFor(snapshot, overrides = {}) {
    const request = createFixtureRequest(snapshot, overrides);

    return createMirrorCommandProposal(request, snapshot);
  }

  const point = {
    x: 10,
    y: 20,
    z: 5,
  };

  const standardCases = [
    {
      plane: "XY",

      expected: {
        x: 10,
        y: 20,
        z: -5,
      },
    },

    {
      plane: "XZ",

      expected: {
        x: 10,
        y: -20,
        z: 5,
      },
    },

    {
      plane: "YZ",

      expected: {
        x: -10,
        y: 20,
        z: 5,
      },
    },
  ];

  for (const entry of standardCases) {
    check(`Standard reflection: ${entry.plane}`, () =>
      vectorsEqual(
        reflectMirrorPoint(
          point,

          createMirrorPlane({
            type: entry.plane,
          }),
        ),

        entry.expected,
      ),
    );

    check(
      `Standard determinant: ${entry.plane}`,
      () =>
        calculateMirrorDeterminant3(
          createMirrorReflectionMatrix3(MIRROR_STANDARD_NORMALS[entry.plane]),
        ) === -1,
    );

    check(`Double reflection identity: ${entry.plane}`, () => {
      const plane = createMirrorPlane({
        type: entry.plane,
      });

      return vectorsEqual(
        reflectMirrorPoint(reflectMirrorPoint(point, plane), plane),

        point,
      );
    });
  }

  check("Custom normal normalization", () => {
    const normal = normalizeMirrorNormal({
      x: 2,
      y: 3,
      z: 4,
    });

    return isNormalizedMirrorNormal(normal);
  });

  check(
    "Zero normal rejected",
    () =>
      !validateMirrorNormal({
        x: 0,
        y: 0,
        z: 0,
      }).valid,
  );

  check(
    "Near-zero normal rejected",
    () =>
      !validateMirrorNormal({
        x: 1e-15,
        y: 0,
        z: 0,
      }).valid,
  );

  check(
    "Non-finite normal rejected",
    () =>
      !validateMirrorNormal({
        x: Infinity,
        y: 0,
        z: 0,
      }).valid,
  );

  check(
    "NaN normal rejected",
    () =>
      !validateMirrorNormal({
        x: NaN,
        y: 0,
        z: 0,
      }).valid,
  );

  check("Unsupported plane rejected", () =>
    rejects(() =>
      createMirrorPlane({
        type: "AB",
      }),
    ),
  );

  check("Missing custom normal rejected", () =>
    rejects(() =>
      createMirrorPlane({
        type: "custom",
      }),
    ),
  );

  check("Standard plane normal mismatch rejected", () =>
    rejects(() =>
      createMirrorPlane({
        type: "YZ",

        normal: {
          x: 0,
          y: 1,
          z: 0,
        },
      }),
    ),
  );

  check("Invalid origin rejected", () =>
    rejects(() =>
      createMirrorPlane({
        origin: {
          x: Infinity,
          y: 0,
          z: 0,
        },
      }),
    ),
  );

  check("Offset reflection plane", () =>
    vectorsEqual(
      reflectMirrorPoint(
        point,

        createMirrorPlane({
          type: "YZ",

          origin: {
            x: 5,
            y: 0,
            z: 0,
          },
        }),
      ),

      {
        x: 0,
        y: 20,
        z: 5,
      },
    ),
  );

  check("Custom oblique reflection", () =>
    vectorsEqual(
      reflectMirrorPoint(
        {
          x: 10,
          y: 0,
          z: 0,
        },

        createMirrorPlane({
          type: "custom",

          normal: {
            x: 1,
            y: 1,
            z: 0,
          },
        }),
      ),

      {
        x: 0,
        y: -10,
        z: 0,
      },
    ),
  );

  check(
    "Custom plane reflection matrix valid",
    () =>
      analyzeMirrorReflectionMatrix(
        createMirrorReflectionMatrix3({
          x: 1,
          y: 2,
          z: 3,
        }),
      ).valid,
  );

  check(
    "Identity matrix is not a reflection",
    () => !analyzeMirrorReflectionMatrix(MIRROR_IDENTITY_MATRIX).valid,
  );

  check(
    "Central inversion is not a plane reflection",
    () => !analyzeMirrorReflectionMatrix([-1, 0, 0, 0, -1, 0, 0, 0, -1]).valid,
  );

  check(
    "Malformed matrix rejected",
    () => !validateMirrorMatrix3([1, 2, 3]).valid,
  );

  check(
    "Sparse matrix rejected",
    () => !validateMirrorMatrix3(new Array(9)).valid,
  );

  check("Point on plane remains fixed", () => {
    const plane = createMirrorPlane({
      type: "YZ",
    });

    const value = {
      x: 0,
      y: 20,
      z: 5,
    };

    return (
      isMirrorPointOnPlane(value, plane) &&
      vectorsEqual(
        reflectMirrorPoint(value, plane),

        value,
      )
    );
  });

  check("Signed distance changes sign", () => {
    const plane = createMirrorPlane({
      type: "YZ",
    });

    const reflected = reflectMirrorPoint(point, plane);

    return (
      Math.abs(
        calculateMirrorSignedDistance(point, plane) +
          calculateMirrorSignedDistance(reflected, plane),
      ) <= 1e-8
    );
  });

  check("Projection lies on reflection plane", () => {
    const plane = createMirrorPlane({
      type: "custom",

      normal: {
        x: 1,
        y: 2,
        z: 3,
      },
    });

    return isMirrorPointOnPlane(
      projectMirrorPointOntoPlane(point, plane),

      plane,
    );
  });

  check("Direction reflection", () =>
    vectorsEqual(
      reflectMirrorDirection(
        {
          x: 1,
          y: 2,
          z: 3,
        },

        {
          x: 1,
          y: 0,
          z: 0,
        },
      ),

      {
        x: -1,
        y: 2,
        z: 3,
      },
    ),
  );

  check("Direction magnitude preserved", () => {
    const direction = {
      x: 3,
      y: 4,
      z: 5,
    };

    const reflected = reflectMirrorDirection(
      direction,

      {
        x: 1,
        y: 2,
        z: 3,
      },
    );

    return Math.abs(vectorLength(direction) - vectorLength(reflected)) <= 1e-8;
  });

  check("Normal sign does not change reflection", () =>
    matricesApproximatelyEqual(
      createMirrorReflectionMatrix3({
        x: 1,
        y: 2,
        z: 3,
      }),

      createMirrorReflectionMatrix3({
        x: -1,
        y: -2,
        z: -3,
      }),
    ),
  );

  check("Local plane origin uses object position", () => {
    const transform = createFixtureTransform();

    const plane = resolveMirrorWorldPlane(
      createMirrorPlane({
        type: "YZ",
      }),

      "local",

      transform,
    );

    return vectorsEqual(plane.origin, transform.position);
  });

  check("Local normal follows object rotation", () => {
    const transform = createFixtureTransform({
      rotation: {
        x: 0,
        y: Math.PI / 2,
        z: 0,
      },
    });

    const plane = resolveMirrorWorldPlane(
      createMirrorPlane({
        type: "YZ",
      }),

      "local",

      transform,
    );

    return vectorsEqual(
      plane.normal,

      {
        x: 0,
        y: 0,
        z: -1,
      },
    );
  });

  check("Local plane ignores source scale distortion", () => {
    const first = createFixtureTransform();

    const second = createFixtureTransform({
      scale: {
        x: 2,
        y: 3,
        z: 4,
      },
    });

    const plane = createMirrorPlane({
      type: "custom",

      origin: {
        x: 2,
        y: 3,
        z: 4,
      },

      normal: {
        x: 1,
        y: 2,
        z: 3,
      },
    });

    return areSerializableValuesEqual(
      resolveMirrorWorldPlane(plane, "local", first),

      resolveMirrorWorldPlane(plane, "local", second),
    );
  });

  check("Reflection reverses orientation parity", () => {
    const report = analyzeMirrorOrientation(
      createFixtureTransform(),

      createMirrorPlane({
        type: "YZ",
      }),
    );

    return (
      report.valid &&
      report.sourceParity === 1 &&
      report.reflectedParity === -1 &&
      report.orientationReversed === true
    );
  });

  check("Positive-TRS conversion rejected", () =>
    rejects(() => convertMirrorReflectionToTRS()),
  );

  check("Descriptor deeply immutable", () => {
    const descriptor = createFixtureDescriptor();

    return (
      Object.isFrozen(descriptor) &&
      Object.isFrozen(descriptor.plane) &&
      Object.isFrozen(descriptor.plane.normal) &&
      Object.isFrozen(descriptor.objectIds)
    );
  });

  check("Duplicate selection rejected", () =>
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
            length: MIRROR_COMMAND_LIMITS.maximumAffectedObjects + 1,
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

  check("Atomic mirror batch", () => {
    const proposal = proposalFor(createFixtureSnapshot());

    return (
      proposal.valid &&
      proposal.atomic &&
      proposal.proposalCount === 2 &&
      proposal.proposals[0].after.position.x === -10 &&
      proposal.proposals[1].after.position.x === 10
    );
  });

  check("Single object reflection", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.selectedIds = ["object-1"];

    const proposal = proposalFor(snapshot, {
      objectIds: ["object-1"],
    });

    return proposal.valid && proposal.proposalCount === 1;
  });

  check("Preserve-original copy intent", () => {
    const proposal = proposalFor(createFixtureSnapshot());

    return (
      proposal.valid &&
      proposal.preserveOriginal &&
      proposal.proposals.every(
        (entry) =>
          entry.operationIntent === "create-reflected-copy" &&
          entry.proposedObjectId === null,
      )
    );
  });

  check("Replace-original intent remains disabled", () => {
    const proposal = proposalFor(
      createFixtureSnapshot(),

      {
        preserveOriginal: false,
      },
    );

    return (
      proposal.valid &&
      !proposal.preserveOriginal &&
      proposal.proposals.every(
        (entry) =>
          entry.operationIntent === "replace-with-reflected-object" &&
          entry.committed === false,
      )
    );
  });

  check("Positive source scale preserved", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[0].transform.scale = {
      x: 2,
      y: 3,
      z: 4,
    };

    const proposal = proposalFor(snapshot);

    return (
      proposal.valid &&
      vectorsEqual(
        proposal.proposals[0].after.sourceScaleMagnitudes,

        {
          x: 2,
          y: 3,
          z: 4,
        },
      ) &&
      proposal.proposals[0].after.trsTransform === null
    );
  });

  check("Reflected determinant reverses sign", () => {
    const proposal = proposalFor(createFixtureSnapshot());

    return (
      proposal.valid &&
      proposal.proposals.every(
        (entry) =>
          entry.sourceDeterminant > 0 &&
          entry.reflectedDeterminant < 0 &&
          Math.abs(entry.determinantRatio + 1) <= 1e-8,
      )
    );
  });

  check("Fixed position is not treated as no-op", () => {
    const proposal = proposalFor(
      createFixtureSnapshot(),

      {
        coordinateSpace: "local",
      },
    );

    return (
      proposal.valid &&
      proposal.proposals.every(
        (entry) =>
          entry.positionChanged === false &&
          entry.orientationChanged === true &&
          entry.changed === true,
      )
    );
  });

  for (const rotationOrder of ["XYZ", "XZY", "YXZ", "YZX", "ZXY", "ZYX"]) {
    check(`Intrinsic Euler compatibility: ${rotationOrder}`, () => {
      const snapshot = createFixtureSnapshot();

      snapshot.objects[0].transform.rotationOrder = rotationOrder;

      snapshot.objects[0].transform.rotation = {
        x: 0.3,
        y: 0.7,
        z: -0.4,
      };

      return proposalFor(snapshot, {
        coordinateSpace: "local",
      }).valid;
    });
  }

  check("Missing Euler order rejected", () => {
    const snapshot = createFixtureSnapshot();

    delete snapshot.objects[0].transform.rotationOrder;

    return !validateMirrorWorkspaceSnapshot(snapshot).valid;
  });

  check("Negative source scale rejected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[0].transform.scale.x = -1;

    return rejects(() => createFixtureRequest(snapshot));
  });

  check("Zero source scale rejected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[0].transform.scale.x = 0;

    return rejects(() => createFixtureRequest(snapshot));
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

  check("Parent-relative object rejected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[0].parentId = "parent-1";

    return rejects(() => createFixtureRequest(snapshot));
  });

  check("Existing reflected parity rejected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[0].reflectionParity = -1;

    return !validateMirrorWorkspaceSnapshot(snapshot).valid;
  });

  check("Duplicate workspace identifiers rejected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[1].id = snapshot.objects[0].id;

    return !validateMirrorWorkspaceSnapshot(snapshot).valid;
  });

  check("Coordinate overflow rejects atomic batch", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[1].transform.position.x =
      -MIRROR_COMMAND_LIMITS.maximumCoordinateMagnitude;

    const proposal = proposalFor(snapshot, {
      plane: {
        type: "YZ",

        origin: {
          x: 10,
          y: 0,
          z: 0,
        },
      },
    });

    return (
      !proposal.valid &&
      proposal.proposals.length === 0 &&
      proposal.history === null
    );
  });

  check("Stale workspace revision rejected", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(snapshot);

    snapshot.revision += 1;

    return !createMirrorCommandProposal(request, snapshot).valid;
  });

  check("Stale object revision rejected", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(snapshot);

    snapshot.objects[0].revision += 1;

    return !createMirrorCommandProposal(request, snapshot).valid;
  });

  check("Stale selection rejected", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(snapshot);

    snapshot.selectedIds = ["object-1"];

    return !createMirrorCommandProposal(request, snapshot).valid;
  });

  check("Duplicate revision entry rejected", () => {
    const snapshot = createFixtureSnapshot();

    const request = cloneSerializable(createFixtureRequest(snapshot));

    request.expectedObjectRevisions[1] = request.expectedObjectRevisions[0];

    return !validateMirrorCommandRequest(request, snapshot).valid;
  });

  check("Workspace snapshot remains unchanged", () => {
    const snapshot = createFixtureSnapshot();

    const original = JSON.stringify(snapshot);

    const proposal = proposalFor(snapshot);

    return proposal.valid && JSON.stringify(snapshot) === original;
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
    const proposal = proposalFor(createFixtureSnapshot());

    return (
      proposal.valid &&
      Object.isFrozen(proposal) &&
      Object.isFrozen(proposal.proposals) &&
      Object.isFrozen(proposal.proposals[0].after.affineMatrix)
    );
  });

  check("Tampered affine matrix rejected", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(snapshot);

    const proposal = cloneSerializable(
      createMirrorCommandProposal(request, snapshot),
    );

    proposal.proposals[0].after.affineMatrix[0] += 1;

    return !validateMirrorBatchProposal(proposal, request, snapshot).valid;
  });

  check("Tampered reflection parity rejected", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(snapshot);

    const proposal = cloneSerializable(
      createMirrorCommandProposal(request, snapshot),
    );

    proposal.proposals[0].after.reflectionParity = 1;

    return !validateMirrorBatchProposal(proposal, request, snapshot).valid;
  });

  check("Incomplete atomic batch rejected", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(snapshot);

    const proposal = cloneSerializable(
      createMirrorCommandProposal(request, snapshot),
    );

    proposal.proposals.pop();

    return !validateMirrorBatchProposal(proposal, request, snapshot).valid;
  });

  check("History metadata remains disabled", () => {
    const proposal = proposalFor(createFixtureSnapshot());

    return (
      proposal.valid &&
      proposal.history.recordable === false &&
      proposal.history.undoEnabled === false &&
      proposal.history.redoEnabled === false &&
      proposal.history.undo.length === 0 &&
      proposal.history.redo.length === 0
    );
  });

  check("Circular payload rejected", () => {
    const value = {};

    value.circular = value;

    return !validateMirrorSerializableData(value).valid;
  });

  check(
    "Native object payload rejected",
    () => !validateMirrorSerializableData(new Date()).valid,
  );

  check(
    "Non-finite payload rejected",
    () =>
      !validateMirrorSerializableData({
        value: Infinity,
      }).valid,
  );

  check(
    "Oversized payload rejected",
    () =>
      !validateMirrorSerializableData({
        value: "x".repeat(MIRROR_COMMAND_LIMITS.maximumPayloadBytes + 1),
      }).valid,
  );

  check("Safe plane factory rejects invalid normal", () => {
    const result = tryCreateMirrorPlane({
      type: "custom",

      normal: {
        x: 0,
        y: 0,
        z: 0,
      },
    });

    return !result.ok && result.value === null;
  });

  check("Safe descriptor factory rejects invalid input", () => {
    const result = tryCreateMirrorCommandDescriptor({});

    return !result.ok && result.value === null;
  });

  check("Safe request factory rejects invalid input", () => {
    const result = tryCreateMirrorCommandRequest({});

    return !result.ok && result.value === null;
  });

  check("Mirror execution remains blocked", () => {
    const result = executeMirrorCommand();

    return (
      !result.ok &&
      result.executionEnabled === false &&
      result.workspaceMutated === false &&
      result.geometryGenerated === false
    );
  });

  check("Mirror materialization remains blocked", () => {
    const result = materializeMirrorProposal();

    return (
      !result.ok &&
      result.object === null &&
      result.materializationEnabled === false
    );
  });

  const passed = checks.filter((entry) => entry.passed).length;

  return freezeDeep({
    version: MIRROR_COMMAND_VERSION,

    phase: MIRROR_COMMAND_PHASE,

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

    materializationEnabled: false,

    workspaceMutated: false,

    geometryGenerated: false,

    integrationVerified: false,

    technicalAcceptance: "pending",
  });
}

/* =========================================================
 * 38. DIAGNOSTIC REPORT UTILITIES
 * ======================================================= */

export function getMirrorCommandFailedChecks(report) {
  if (!Array.isArray(report?.checks)) {
    return Object.freeze([]);
  }

  return immutableCopy(
    report.checks.filter(
      (entry) => entry.passed === false || entry.status === "failed",
    ),
  );
}

export function serializeMirrorCommandReport(report) {
  assertValid(
    validateMirrorSerializableData(report),
    "Invalid mirror diagnostic report.",
  );

  return JSON.stringify(report, null, 2);
}

/* =========================================================
 * 39. DEFAULT SERVICE
 * ======================================================= */

const mirrorCommandService = Object.freeze({
  version: MIRROR_COMMAND_VERSION,

  phase: MIRROR_COMMAND_PHASE,

  commandId: MIRROR_COMMAND_ID,

  contractVersion: MIRROR_COMMAND_CONTRACT_VERSION,

  mode: MIRROR_COMMAND_MODE,

  executionEnabled: false,

  materializationEnabled: false,

  limits: MIRROR_COMMAND_LIMITS,

  validateVector: validateMirrorVector,

  validateNormal: validateMirrorNormal,

  normalizeNormal: normalizeMirrorNormal,

  isNormalizedNormal: isNormalizedMirrorNormal,

  validatePlane: validateMirrorPlane,

  createPlane: createMirrorPlane,

  tryCreatePlane: tryCreateMirrorPlane,

  getStandardNormal: getMirrorStandardNormal,

  validateMatrix3: validateMirrorMatrix3,

  transposeMatrix3: transposeMirrorMatrix3,

  multiplyMatrix3: multiplyMirrorMatrix3,

  multiplyMatrix4: multiplyMirrorMatrix4,

  applyMatrix3: applyMirrorMatrix3,

  calculateDeterminant3: calculateMirrorDeterminant3,

  createReflectionMatrix3: createMirrorReflectionMatrix3,

  createReflectionMatrix4: createMirrorReflectionMatrix4,

  analyzeReflectionMatrix: analyzeMirrorReflectionMatrix,

  calculateSignedDistance: calculateMirrorSignedDistance,

  reflectPoint: reflectMirrorPoint,

  reflectDirection: reflectMirrorDirection,

  projectPointOntoPlane: projectMirrorPointOntoPlane,

  isPointOnPlane: isMirrorPointOnPlane,

  validateTransform: validateMirrorTransform,

  getObjectWorldBasis: getMirrorObjectWorldBasis,

  resolveWorldPlane: resolveMirrorWorldPlane,

  createSourceMatrix4: createMirrorSourceMatrix4,

  analyzeOrientation: analyzeMirrorOrientation,

  validatePositiveTRSConversion: validateMirrorPositiveTRSConversion,

  convertReflectionToTRS: convertMirrorReflectionToTRS,

  createDescriptor: createMirrorCommandDescriptor,

  tryCreateDescriptor: tryCreateMirrorCommandDescriptor,

  validateDescriptor: validateMirrorCommandDescriptor,

  validateWorkspaceSnapshot: validateMirrorWorkspaceSnapshot,

  validateSelectedObjects: validateMirrorSelectedObjects,

  createRequest: createMirrorCommandRequest,

  tryCreateRequest: tryCreateMirrorCommandRequest,

  validateRequest: validateMirrorCommandRequest,

  createProposal: createMirrorCommandProposal,

  validateBatchProposal: validateMirrorBatchProposal,

  validateSerializableData: validateMirrorSerializableData,

  isExecutionEnabled: isMirrorCommandExecutionEnabled,

  isMaterializationEnabled: isMirrorMaterializationEnabled,

  getExecutionStatus: getMirrorCommandExecutionStatus,

  execute: executeMirrorCommand,

  materialize: materializeMirrorProposal,

  createDiagnostics: createMirrorCommandDiagnostics,

  verifyThreeJsCompatibility: verifyMirrorThreeJsCompatibility,

  runSelfChecks: runMirrorCommandSelfChecks,

  getFailedChecks: getMirrorCommandFailedChecks,

  serializeReport: serializeMirrorCommandReport,
});

export default mirrorCommandService;

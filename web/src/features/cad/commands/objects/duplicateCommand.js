import {
  BASIC_TOOLS_COORDINATES,
  BASIC_TOOLS_NUMERIC_CONFIG,
  BASIC_TOOLS_OBJECT_CONFIG,
  BASIC_TOOLS_ARRAY_CONFIG,
  BASIC_TOOLS_TRANSFORM_CONFIG,
  BASIC_TOOLS_COMMAND_CONFIG,
  BASIC_TOOLS_FEATURES,
  BASIC_TOOLS_RESTRICTED_CAPABILITIES,
} from "../../config/basicToolsConfig.js";

import {
  BASIC_COMMAND_ID as COMMAND_ID,
  BASIC_COORDINATE_SPACE as COORDINATE_SPACE,
} from "../../constants/basicToolsConstants.js";

import {
  isBasicPlainObject as isPlainObject,
  isBasicFiniteNumber as isFiniteNumber,
  validateBasicSerializablePayload as validateSerializablePayload,
} from "../../utils/basicToolsUtils.js";

/* =========================================================
 * 1. MODULE METADATA
 * ======================================================= */

export const DUPLICATE_COMMAND_VERSION = "1.0.0";

export const DUPLICATE_COMMAND_PHASE = "5.4.5";

export const DUPLICATE_COMMAND_CONTRACT_VERSION = 1;

export const DUPLICATE_COMMAND_ID = COMMAND_ID.DUPLICATE;

export const DUPLICATE_COMMAND_MODE = "preview-only";

export const DUPLICATE_COMMAND_EXECUTION_ENABLED = false;

export const DUPLICATE_MATERIALIZATION_ENABLED = false;

export const DUPLICATE_COORDINATE_SPACE = Object.freeze({
  WORLD: COORDINATE_SPACE.WORLD,
  LOCAL: COORDINATE_SPACE.LOCAL,
});

export const DUPLICATE_PROPOSAL_STATUS = Object.freeze({
  READY: "ready",
  INVALID: "invalid",
  BLOCKED: "blocked",
});

export const DUPLICATE_VALIDATION_CODE = Object.freeze({
  INVALID_INPUT: "invalid-input",
  INVALID_IDENTIFIER: "invalid-identifier",
  INVALID_NAME: "invalid-name",
  INVALID_COUNT: "invalid-count",
  INVALID_VECTOR: "invalid-vector",
  INVALID_TRANSFORM: "invalid-transform",
  INVALID_EULER_ORDER: "invalid-euler-order",
  INVALID_SELECTION: "invalid-selection",
  INVALID_REVISION: "invalid-revision",
  INVALID_COORDINATE_SPACE: "invalid-coordinate-space",
  DUPLICATE_IDENTIFIER: "duplicate-identifier",
  IDENTIFIER_COLLISION: "identifier-collision",
  NAME_COLLISION: "name-collision",
  OBJECT_NOT_FOUND: "object-not-found",
  LOCKED_OBJECT: "locked-object",
  HIDDEN_OBJECT: "hidden-object",
  PARENT_RELATIVE_TRANSFORM: "parent-relative-transform",
  UNSUPPORTED_REFLECTION: "unsupported-reflection",
  UNSUPPORTED_OBJECT: "unsupported-object",
  STALE_REVISION: "stale-revision",
  STALE_SNAPSHOT: "stale-snapshot",
  OUT_OF_RANGE: "out-of-range",
  RESOURCE_LIMIT_EXCEEDED: "resource-limit-exceeded",
  NON_SERIALIZABLE_PAYLOAD: "non-serializable-payload",
  INVALID_PROPOSAL: "invalid-proposal",
  INCOMPATIBLE_CONTRACT: "incompatible-contract",
  EXECUTION_DISABLED: "execution-disabled",
  MATERIALIZATION_DISABLED: "materialization-disabled",
});

/* =========================================================
 * 2. CENTRALIZED LIMITS
 * ======================================================= */

export const DUPLICATE_COMMAND_LIMITS = Object.freeze({
  minimumCopies: 1,

  maximumCopiesPerObject: BASIC_TOOLS_OBJECT_CONFIG.duplicate.maximumCount,

  maximumSelectionSize: Math.min(
    BASIC_TOOLS_OBJECT_CONFIG.maximumSelectionSize,
    BASIC_TOOLS_TRANSFORM_CONFIG.maximumSelectionSize,
  ),

  maximumGeneratedObjects: Math.min(
    BASIC_TOOLS_ARRAY_CONFIG.maximumGeneratedObjects,
    BASIC_TOOLS_COMMAND_CONFIG.maximumAffectedObjects,
  ),

  maximumWorkspaceObjects: BASIC_TOOLS_OBJECT_CONFIG.maximumObjects,

  maximumNameLength: BASIC_TOOLS_OBJECT_CONFIG.maximumObjectNameLength,

  maximumIdentifierLength: 128,

  maximumCoordinateMagnitude:
    BASIC_TOOLS_NUMERIC_CONFIG.maximumCoordinateMagnitude,

  minimumScale: BASIC_TOOLS_NUMERIC_CONFIG.minimumScale,

  maximumScale: BASIC_TOOLS_NUMERIC_CONFIG.maximumScale,

  minimumAngle: BASIC_TOOLS_NUMERIC_CONFIG.minimumAngle,

  maximumAngle: BASIC_TOOLS_NUMERIC_CONFIG.maximumAngle,

  maximumPayloadBytes: BASIC_TOOLS_COMMAND_CONFIG.maximumPayloadBytes,

  maximumPayloadDepth: BASIC_TOOLS_COMMAND_CONFIG.maximumPayloadDepth,

  maximumPayloadNodes: BASIC_TOOLS_COMMAND_CONFIG.maximumPayloadNodes,

  maximumCollisionAttempts: 20000,

  maximumIssues: 250,

  matrixTolerance: 1e-9,
});

export const DUPLICATE_DEFAULTS = Object.freeze({
  copyCount: BASIC_TOOLS_OBJECT_CONFIG.duplicate.defaultCount,

  offset: Object.freeze({
    ...BASIC_TOOLS_OBJECT_CONFIG.duplicate.defaultOffset,
  }),

  coordinateSpace: DUPLICATE_COORDINATE_SPACE.WORLD,

  preserveOriginal: true,

  nameSuffix: BASIC_TOOLS_OBJECT_CONFIG.duplicate.nameSuffix,

  reflectionParity: 1,

  transformRepresentation: "positive-trs",
});

export const DUPLICATE_EULER_ORDERS = Object.freeze([
  "XYZ",
  "XZY",
  "YXZ",
  "YZX",
  "ZXY",
  "ZYX",
]);

const AXES = Object.freeze(["x", "y", "z"]);

const RESERVED_IDENTIFIERS = new Set(["__proto__", "prototype", "constructor"]);

/*
 * Deliberately restricted adapter.
 *
 * Unknown geometry payloads, native handles, hierarchy,
 * materials, textures and sketch references are not copied.
 *
 * Future integration must provide a verified mapping from
 * actual workspace objects to this detached snapshot.
 */

const OBJECT_KEYS = Object.freeze([
  "id",
  "name",
  "revision",
  "parentId",
  "visible",
  "locked",
  "transform",
  "reflectionParity",
  "transformRepresentation",
]);

const TRANSFORM_KEYS = Object.freeze([
  "position",
  "rotation",
  "scale",
  "rotationOrder",
]);

const SNAPSHOT_KEYS = Object.freeze([
  "workspaceId",
  "revision",
  "handedness",
  "upAxis",
  "lengthUnit",
  "angleUnit",
  "eulerConvention",
  "transformSpace",
  "objects",
  "selectedIds",
]);

/* =========================================================
 * 3. IMMUTABILITY UTILITIES
 * ======================================================= */

function freezeDeep(value) {
  if (value === null || typeof value !== "object") {
    return value;
  }

  for (const child of Object.values(value)) {
    freezeDeep(child);
  }

  return Object.freeze(value);
}

function cloneData(value) {
  return JSON.parse(JSON.stringify(value));
}

function immutableCopy(value) {
  return freezeDeep(cloneData(value));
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

function equalData(first, second) {
  return (
    JSON.stringify(canonicalize(first)) === JSON.stringify(canonicalize(second))
  );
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
 * 4. VALIDATION REPORTS
 * ======================================================= */

export function createDuplicateIssue(code, path, message) {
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

    complete: issues.length <= DUPLICATE_COMMAND_LIMITS.maximumIssues,

    issueCount: issues.length,

    issues: issues.slice(0, DUPLICATE_COMMAND_LIMITS.maximumIssues),

    executionEnabled: false,

    materializationEnabled: false,

    workspaceMutated: false,

    geometryGenerated: false,
  });
}

function invalid(code, path, message) {
  return validationResult([createDuplicateIssue(code, path, message)]);
}

export class DuplicateCommandError extends Error {
  constructor(message, report) {
    super(message);

    this.name = "DuplicateCommandError";

    this.report = report;

    this.issues = report?.issues ?? [];
  }
}

function assertValid(report, message) {
  if (report?.valid !== true || report?.complete === false) {
    throw new DuplicateCommandError(message, report);
  }
}

function errorIssues(error, path) {
  if (Array.isArray(error?.issues) && error.issues.length > 0) {
    return error.issues;
  }

  return [
    createDuplicateIssue(
      DUPLICATE_VALIDATION_CODE.INVALID_INPUT,
      path,
      error?.message ?? "Unknown duplication error.",
    ),
  ];
}

function safeFactory(factory, input, path) {
  try {
    return freezeDeep({
      ok: true,
      value: factory(input),
      issues: [],
      executionEnabled: false,
      materializationEnabled: false,
    });
  } catch (error) {
    return freezeDeep({
      ok: false,
      value: null,
      issues: errorIssues(error, path),
      executionEnabled: false,
      materializationEnabled: false,
    });
  }
}

/* =========================================================
 * 5. SERIALIZABLE PAYLOAD VALIDATION
 * ======================================================= */

export function validateDuplicateSerializableData(value) {
  const report = validateSerializablePayload(value, {
    maximumDepth: DUPLICATE_COMMAND_LIMITS.maximumPayloadDepth,

    maximumNodes: DUPLICATE_COMMAND_LIMITS.maximumPayloadNodes,

    maximumBytes: DUPLICATE_COMMAND_LIMITS.maximumPayloadBytes,
  });

  if (report?.valid !== true || report?.complete === false) {
    return invalid(
      DUPLICATE_VALIDATION_CODE.NON_SERIALIZABLE_PAYLOAD,
      "payload",
      "Payload is invalid, incomplete or exceeds limits.",
    );
  }

  /*
   * Explicit byte limit provides an additional check
   * independent of upstream option-name compatibility.
   *
   * The upstream validator must reject accessors,
   * native instances, cycles and sparse arrays.
   */

  const serialized = JSON.stringify(value);

  if (typeof serialized !== "string") {
    return invalid(
      DUPLICATE_VALIDATION_CODE.NON_SERIALIZABLE_PAYLOAD,
      "payload",
      "Payload cannot be serialized.",
    );
  }

  const byteLength = new TextEncoder().encode(serialized).byteLength;

  if (byteLength > DUPLICATE_COMMAND_LIMITS.maximumPayloadBytes) {
    return invalid(
      DUPLICATE_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
      "payload",
      "Serialized payload exceeds the byte limit.",
    );
  }

  return validationResult([], {
    byteLength,
  });
}

/* =========================================================
 * 6. IDENTIFIER AND REVISION VALIDATION
 * ======================================================= */

export function isDuplicateIdentifier(value) {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= DUPLICATE_COMMAND_LIMITS.maximumIdentifierLength &&
    /^[A-Za-z0-9][A-Za-z0-9._:-]*$/u.test(value) &&
    !RESERVED_IDENTIFIERS.has(value.toLowerCase())
  );
}

export function isDuplicateRevision(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

export function isDuplicateEulerOrder(value) {
  return DUPLICATE_EULER_ORDERS.includes(value);
}

export function isDuplicateCoordinateSpace(value) {
  return Object.values(DUPLICATE_COORDINATE_SPACE).includes(value);
}

function hasDuplicateNameControlCharacters(value) {
  for (const character of value) {
    const codePoint = character.codePointAt(0);

    if (codePoint <= 0x1f || codePoint === 0x7f) {
      return true;
    }
  }

  return false;
}

export function validateDuplicateIdentifier(value, path = "id") {
  return isDuplicateIdentifier(value)
    ? validationResult()
    : invalid(
        DUPLICATE_VALIDATION_CODE.INVALID_IDENTIFIER,
        path,
        "Invalid identifier.",
      );
}

/* =========================================================
 * 7. OBJECT NAME VALIDATION
 * ======================================================= */

export function normalizeDuplicateName(value) {
  if (typeof value !== "string") {
    return null;
  }

  const normalized = value.normalize("NFKC").trim();

  if (
    normalized.length === 0 ||
    normalized.length > DUPLICATE_COMMAND_LIMITS.maximumNameLength ||
    hasDuplicateNameControlCharacters(normalized)
  ) {
    return null;
  }

  return normalized;
}

export function getDuplicateNameKey(value) {
  const normalized = normalizeDuplicateName(value);

  return normalized === null ? null : normalized.toLowerCase();
}

export function validateDuplicateName(value, path = "name") {
  return normalizeDuplicateName(value) !== null
    ? validationResult()
    : invalid(
        DUPLICATE_VALIDATION_CODE.INVALID_NAME,
        path,
        "Invalid object name.",
      );
}

/* =========================================================
 * 8. VECTOR VALIDATION
 * ======================================================= */

function isFiniteVector(value) {
  return (
    hasExactKeys(value, AXES) &&
    AXES.every((axis) => isFiniteNumber(value[axis]))
  );
}

export function validateDuplicateVector(
  value,
  {
    path = "vector",

    minimum = -DUPLICATE_COMMAND_LIMITS.maximumCoordinateMagnitude,

    maximum = DUPLICATE_COMMAND_LIMITS.maximumCoordinateMagnitude,
  } = {},
) {
  const serializable = validateDuplicateSerializableData(value);

  if (!serializable.valid) {
    return serializable;
  }

  if (
    !isFiniteNumber(minimum) ||
    !isFiniteNumber(maximum) ||
    minimum > maximum
  ) {
    return invalid(
      DUPLICATE_VALIDATION_CODE.INVALID_INPUT,
      path,
      "Invalid vector bounds.",
    );
  }

  if (!isFiniteVector(value)) {
    return invalid(
      DUPLICATE_VALIDATION_CODE.INVALID_VECTOR,
      path,
      "Expected finite x, y and z coordinates.",
    );
  }

  const issues = [];

  for (const axis of AXES) {
    if (value[axis] < minimum || value[axis] > maximum) {
      issues.push(
        createDuplicateIssue(
          DUPLICATE_VALIDATION_CODE.OUT_OF_RANGE,
          `${path}.${axis}`,
          "Vector component exceeds permitted bounds.",
        ),
      );
    }
  }

  return validationResult(issues);
}

/* =========================================================
 * 9. COPY COUNT AND RESOURCE BUDGET
 * ======================================================= */

export function validateDuplicateCopyCount(copyCount) {
  if (
    !Number.isSafeInteger(copyCount) ||
    copyCount < DUPLICATE_COMMAND_LIMITS.minimumCopies ||
    copyCount > DUPLICATE_COMMAND_LIMITS.maximumCopiesPerObject
  ) {
    return invalid(
      DUPLICATE_VALIDATION_CODE.INVALID_COUNT,
      "copyCount",
      "Copy count must be a permitted positive integer.",
    );
  }

  return validationResult();
}

export function validateDuplicateGenerationBudget({
  selectionCount,
  copyCount,
  existingObjectCount,
} = {}) {
  const issues = [];

  if (
    !Number.isSafeInteger(selectionCount) ||
    selectionCount < 1 ||
    selectionCount > DUPLICATE_COMMAND_LIMITS.maximumSelectionSize
  ) {
    issues.push(
      createDuplicateIssue(
        DUPLICATE_VALIDATION_CODE.INVALID_SELECTION,
        "selectionCount",
        "Selection count exceeds permitted limits.",
      ),
    );
  }

  issues.push(...validateDuplicateCopyCount(copyCount).issues);

  if (
    !Number.isSafeInteger(existingObjectCount) ||
    existingObjectCount < 0 ||
    existingObjectCount > DUPLICATE_COMMAND_LIMITS.maximumWorkspaceObjects ||
    (Number.isSafeInteger(selectionCount) &&
      selectionCount > existingObjectCount)
  ) {
    issues.push(
      createDuplicateIssue(
        DUPLICATE_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
        "existingObjectCount",
        "Invalid existing object count.",
      ),
    );
  }

  if (issues.length > 0) {
    return validationResult(issues);
  }

  const generatedObjectCount = selectionCount * copyCount;

  const projectedObjectCount = existingObjectCount + generatedObjectCount;

  if (generatedObjectCount > DUPLICATE_COMMAND_LIMITS.maximumGeneratedObjects) {
    issues.push(
      createDuplicateIssue(
        DUPLICATE_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
        "generatedObjectCount",
        "Generated object limit exceeded.",
      ),
    );
  }

  if (projectedObjectCount > DUPLICATE_COMMAND_LIMITS.maximumWorkspaceObjects) {
    issues.push(
      createDuplicateIssue(
        DUPLICATE_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
        "projectedObjectCount",
        "Workspace object capacity exceeded.",
      ),
    );
  }

  return validationResult(issues, {
    selectionCount,
    copyCount,
    existingObjectCount,
    generatedObjectCount,
    projectedObjectCount,
  });
}

/* =========================================================
 * 10. SELECTION VALIDATION
 * ======================================================= */

export function validateDuplicateSelection(objectIds) {
  const serializable = validateDuplicateSerializableData(objectIds);

  if (!serializable.valid) {
    return serializable;
  }

  if (
    !Array.isArray(objectIds) ||
    objectIds.length === 0 ||
    objectIds.length > DUPLICATE_COMMAND_LIMITS.maximumSelectionSize
  ) {
    return invalid(
      DUPLICATE_VALIDATION_CODE.INVALID_SELECTION,
      "objectIds",
      "Expected a nonempty bounded selection.",
    );
  }

  const issues = [];
  const visited = new Set();

  for (let index = 0; index < objectIds.length; index += 1) {
    const id = objectIds[index];

    if (!isDuplicateIdentifier(id)) {
      issues.push(
        createDuplicateIssue(
          DUPLICATE_VALIDATION_CODE.INVALID_IDENTIFIER,
          `objectIds.${index}`,
          "Invalid selected object identifier.",
        ),
      );
    } else if (visited.has(id)) {
      issues.push(
        createDuplicateIssue(
          DUPLICATE_VALIDATION_CODE.DUPLICATE_IDENTIFIER,
          `objectIds.${index}`,
          "Duplicate selected object identifier.",
        ),
      );
    }

    visited.add(id);

    if (issues.length > DUPLICATE_COMMAND_LIMITS.maximumIssues) {
      break;
    }
  }

  return validationResult(issues);
}

/* =========================================================
 * 11. TRANSFORM VALIDATION
 * ======================================================= */

export function validateDuplicateTransform(transform) {
  const serializable = validateDuplicateSerializableData(transform);

  if (!serializable.valid) {
    return serializable;
  }

  if (!hasExactKeys(transform, TRANSFORM_KEYS)) {
    return invalid(
      DUPLICATE_VALIDATION_CODE.INVALID_TRANSFORM,
      "transform",
      "Explicit position, rotation, scale and Euler order are required.",
    );
  }

  const issues = [];

  issues.push(
    ...validateDuplicateVector(transform.position, {
      path: "transform.position",
    }).issues,
  );

  issues.push(
    ...validateDuplicateVector(transform.rotation, {
      path: "transform.rotation",

      minimum: DUPLICATE_COMMAND_LIMITS.minimumAngle,

      maximum: DUPLICATE_COMMAND_LIMITS.maximumAngle,
    }).issues,
  );

  issues.push(
    ...validateDuplicateVector(transform.scale, {
      path: "transform.scale",

      minimum: DUPLICATE_COMMAND_LIMITS.minimumScale,

      maximum: DUPLICATE_COMMAND_LIMITS.maximumScale,
    }).issues,
  );

  if (!isDuplicateEulerOrder(transform.rotationOrder)) {
    issues.push(
      createDuplicateIssue(
        DUPLICATE_VALIDATION_CODE.INVALID_EULER_ORDER,
        "transform.rotationOrder",
        "Unsupported intrinsic Euler rotation order.",
      ),
    );
  }

  return validationResult(issues);
}

/* =========================================================
 * 12. VECTOR MATHEMATICS
 * ======================================================= */

function addVectors(first, second) {
  return vector(first.x + second.x, first.y + second.y, first.z + second.z);
}

function scaleVector(value, scalar) {
  return vector(value.x * scalar, value.y * scalar, value.z * scalar);
}

function vectorLength(value) {
  return Math.hypot(value.x, value.y, value.z);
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

function vectorsApproximatelyEqual(first, second, tolerance = 1e-8) {
  return (
    Math.hypot(first.x - second.x, first.y - second.y, first.z - second.z) <=
    tolerance
  );
}

/* =========================================================
 * 13. INTRINSIC EULER ROTATION MATRICES
 *
 * Row-major matrices.
 * Column-vector multiplication.
 *
 * For intrinsic XYZ:
 * R = Rx × Ry × Rz
 * ======================================================= */

const IDENTITY_MATRIX = Object.freeze([1, 0, 0, 0, 1, 0, 0, 0, 1]);

function createAxisRotationMatrix(axis, angle) {
  const c = Math.cos(angle);
  const s = Math.sin(angle);

  switch (axis) {
    case "X":
      return [1, 0, 0, 0, c, -s, 0, s, c];

    case "Y":
      return [c, 0, s, 0, 1, 0, -s, 0, c];

    case "Z":
      return [c, -s, 0, s, c, 0, 0, 0, 1];

    default:
      throw new TypeError("Unsupported rotation axis.");
  }
}

function multiplyMatrices(first, second) {
  const result = new Array(9).fill(0);

  for (let row = 0; row < 3; row += 1) {
    for (let column = 0; column < 3; column += 1) {
      for (let index = 0; index < 3; index += 1) {
        result[row * 3 + column] +=
          first[row * 3 + index] * second[index * 3 + column];
      }
    }
  }

  return result;
}

function applyMatrix(matrix, value) {
  return vector(
    matrix[0] * value.x + matrix[1] * value.y + matrix[2] * value.z,

    matrix[3] * value.x + matrix[4] * value.y + matrix[5] * value.z,

    matrix[6] * value.x + matrix[7] * value.y + matrix[8] * value.z,
  );
}

export function createDuplicateRotationMatrix(rotation, rotationOrder) {
  assertValid(
    validateDuplicateVector(rotation, {
      minimum: DUPLICATE_COMMAND_LIMITS.minimumAngle,

      maximum: DUPLICATE_COMMAND_LIMITS.maximumAngle,
    }),
    "Invalid Euler rotation.",
  );

  if (!isDuplicateEulerOrder(rotationOrder)) {
    throw new TypeError("Explicit intrinsic Euler order is required.");
  }

  let matrix = [...IDENTITY_MATRIX];

  for (const axis of rotationOrder) {
    matrix = multiplyMatrices(
      matrix,

      createAxisRotationMatrix(axis, rotation[axis.toLowerCase()]),
    );
  }

  if (!matrix.every(Number.isFinite)) {
    throw new RangeError("Rotation matrix contains invalid values.");
  }

  return Object.freeze(matrix.map(cleanZero));
}

/* =========================================================
 * 14. ORIENTATION BASIS
 * ======================================================= */

export function getDuplicateObjectWorldBasis(transform) {
  assertValid(
    validateDuplicateTransform(transform),
    "Invalid source transform.",
  );

  const matrix = createDuplicateRotationMatrix(
    transform.rotation,
    transform.rotationOrder,
  );

  const basis = {
    x: vector(matrix[0], matrix[3], matrix[6]),

    y: vector(matrix[1], matrix[4], matrix[7]),

    z: vector(matrix[2], matrix[5], matrix[8]),
  };

  const tolerance = DUPLICATE_COMMAND_LIMITS.matrixTolerance;

  const determinant = dotVectors(basis.x, crossVectors(basis.y, basis.z));

  const orthonormal =
    Object.values(basis).every(
      (axis) => Math.abs(vectorLength(axis) - 1) <= tolerance,
    ) &&
    Math.abs(dotVectors(basis.x, basis.y)) <= tolerance &&
    Math.abs(dotVectors(basis.x, basis.z)) <= tolerance &&
    Math.abs(dotVectors(basis.y, basis.z)) <= tolerance;

  if (!orthonormal || Math.abs(determinant - 1) > tolerance) {
    throw new TypeError("Source orientation is not a proper rotation.");
  }

  return freezeDeep({
    ...basis,
    matrix,
    determinant,
    orthonormal,
    reflectionParity: 1,
  });
}

/* =========================================================
 * 15. WORLD AND LOCAL OFFSET RESOLUTION
 *
 * Local offsets follow the source object's rotation.
 *
 * Source scale does not distort the offset.
 * Offset distances remain expressed in millimeters.
 * ======================================================= */

export function resolveDuplicateWorldOffset(
  offset,
  coordinateSpace,
  transform,
) {
  assertValid(validateDuplicateVector(offset), "Invalid duplication offset.");

  assertValid(
    validateDuplicateTransform(transform),
    "Invalid source transform.",
  );

  if (!isDuplicateCoordinateSpace(coordinateSpace)) {
    throw new TypeError("Unsupported coordinate space.");
  }

  if (coordinateSpace === DUPLICATE_COORDINATE_SPACE.WORLD) {
    return immutableCopy(offset);
  }

  const basis = getDuplicateObjectWorldBasis(transform);

  const worldOffset = applyMatrix(basis.matrix, offset);

  if (!isFiniteVector(worldOffset)) {
    throw new RangeError("Local offset transformation overflow.");
  }

  return worldOffset;
}

/* =========================================================
 * 16. COPY POSITION CALCULATION
 *
 * Copy i:
 *
 * P(i) = P(source) + i × worldOffset
 *
 * Every copy is calculated from the original source.
 * No cumulative mutation or iterative drift.
 * ======================================================= */

export function calculateDuplicatePosition(
  transform,
  offset,
  coordinateSpace,
  copyIndex,
) {
  assertValid(validateDuplicateCopyCount(copyIndex), "Invalid copy index.");

  const worldOffset = resolveDuplicateWorldOffset(
    offset,
    coordinateSpace,
    transform,
  );

  const translation = scaleVector(worldOffset, copyIndex);

  const position = addVectors(transform.position, translation);

  assertValid(
    validateDuplicateVector(position, {
      path: "proposedPosition",
    }),
    "Proposed copy position exceeds coordinate limits.",
  );

  return freezeDeep({
    position,
    worldOffset,
    translation,
    copyIndex,
  });
}

export function createDuplicateProposedTransform(
  transform,
  offset,
  coordinateSpace,
  copyIndex,
) {
  const result = calculateDuplicatePosition(
    transform,
    offset,
    coordinateSpace,
    copyIndex,
  );

  const proposedTransform = {
    position: result.position,

    rotation: immutableCopy(transform.rotation),

    scale: immutableCopy(transform.scale),

    rotationOrder: transform.rotationOrder,
  };

  assertValid(
    validateDuplicateTransform(proposedTransform),
    "Invalid proposed copy transform.",
  );

  return immutableCopy(proposedTransform);
}

/* =========================================================
 * 17. SOURCE OBJECT VALIDATION
 *
 * Strict detached object descriptor.
 *
 * Geometry and unknown properties are rejected.
 * Existing reflected affine objects are unsupported.
 * ======================================================= */

export function validateDuplicateSourceObject(object) {
  const serializable = validateDuplicateSerializableData(object);

  if (!serializable.valid) {
    return serializable;
  }

  if (!hasExactKeys(object, OBJECT_KEYS)) {
    return invalid(
      DUPLICATE_VALIDATION_CODE.UNSUPPORTED_OBJECT,
      "object",
      "Object does not match the detached duplication contract.",
    );
  }

  const issues = [];

  issues.push(...validateDuplicateIdentifier(object.id, "object.id").issues);

  issues.push(...validateDuplicateName(object.name, "object.name").issues);

  if (!isDuplicateRevision(object.revision)) {
    issues.push(
      createDuplicateIssue(
        DUPLICATE_VALIDATION_CODE.INVALID_REVISION,
        "object.revision",
        "Invalid source object revision.",
      ),
    );
  }

  if (
    typeof object.visible !== "boolean" ||
    typeof object.locked !== "boolean"
  ) {
    issues.push(
      createDuplicateIssue(
        DUPLICATE_VALIDATION_CODE.INVALID_INPUT,
        "object",
        "Explicit visibility and locking flags are required.",
      ),
    );
  }

  if (object.parentId !== null && !isDuplicateIdentifier(object.parentId)) {
    issues.push(
      createDuplicateIssue(
        DUPLICATE_VALIDATION_CODE.INVALID_IDENTIFIER,
        "object.parentId",
        "Invalid parent identifier.",
      ),
    );
  }

  if (
    object.reflectionParity !== 1 ||
    object.transformRepresentation !== "positive-trs"
  ) {
    issues.push(
      createDuplicateIssue(
        DUPLICATE_VALIDATION_CODE.UNSUPPORTED_REFLECTION,
        "object",
        "Reflected affine or unsupported transform representations cannot be duplicated.",
      ),
    );
  }

  issues.push(...validateDuplicateTransform(object.transform).issues);

  return validationResult(issues);
}

export function validateDuplicateObjectEligibility(object) {
  const report = validateDuplicateSourceObject(object);

  if (!report.valid) {
    return report;
  }

  const issues = [];

  if (object.locked !== false) {
    issues.push(
      createDuplicateIssue(
        DUPLICATE_VALIDATION_CODE.LOCKED_OBJECT,
        object.id,
        "Locked objects cannot be duplicated.",
      ),
    );
  }

  if (object.visible !== true) {
    issues.push(
      createDuplicateIssue(
        DUPLICATE_VALIDATION_CODE.HIDDEN_OBJECT,
        object.id,
        "Hidden objects cannot be duplicated.",
      ),
    );
  }

  if (object.parentId !== null) {
    issues.push(
      createDuplicateIssue(
        DUPLICATE_VALIDATION_CODE.PARENT_RELATIVE_TRANSFORM,
        object.id,
        "Parent-relative duplication is unsupported.",
      ),
    );
  }

  return validationResult(issues);
}

/* =========================================================
 * 18. DETACHED WORKSPACE SNAPSHOT VALIDATION
 * ======================================================= */

export function validateDuplicateWorkspaceSnapshot(snapshot) {
  const serializable = validateDuplicateSerializableData(snapshot);

  if (!serializable.valid) {
    return serializable;
  }

  if (!hasExactKeys(snapshot, SNAPSHOT_KEYS)) {
    return invalid(
      DUPLICATE_VALIDATION_CODE.INCOMPATIBLE_CONTRACT,
      "snapshot",
      "Workspace snapshot does not match the detached adapter.",
    );
  }

  const issues = [];

  issues.push(
    ...validateDuplicateIdentifier(snapshot.workspaceId, "snapshot.workspaceId")
      .issues,
  );

  if (!isDuplicateRevision(snapshot.revision)) {
    issues.push(
      createDuplicateIssue(
        DUPLICATE_VALIDATION_CODE.INVALID_REVISION,
        "snapshot.revision",
        "Invalid workspace revision.",
      ),
    );
  }

  if (
    snapshot.handedness !== "right" ||
    snapshot.upAxis !== "Y" ||
    snapshot.lengthUnit !== "mm" ||
    snapshot.angleUnit !== "rad" ||
    snapshot.eulerConvention !== "intrinsic" ||
    snapshot.transformSpace !== "world"
  ) {
    issues.push(
      createDuplicateIssue(
        DUPLICATE_VALIDATION_CODE.INCOMPATIBLE_CONTRACT,
        "snapshot",
        "Unsupported workspace coordinate contract.",
      ),
    );
  }

  if (
    !Array.isArray(snapshot.objects) ||
    snapshot.objects.length > DUPLICATE_COMMAND_LIMITS.maximumWorkspaceObjects
  ) {
    issues.push(
      createDuplicateIssue(
        DUPLICATE_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
        "snapshot.objects",
        "Invalid workspace object collection.",
      ),
    );

    return validationResult(issues);
  }

  const ids = new Set();

  for (let index = 0; index < snapshot.objects.length; index += 1) {
    const object = snapshot.objects[index];

    const report = validateDuplicateSourceObject(object);

    if (!report.valid) {
      issues.push(
        ...report.issues.map((issue) =>
          createDuplicateIssue(
            issue.code,
            `objects.${index}.${issue.path}`,
            issue.message,
          ),
        ),
      );
    } else {
      if (ids.has(object.id)) {
        issues.push(
          createDuplicateIssue(
            DUPLICATE_VALIDATION_CODE.DUPLICATE_IDENTIFIER,
            `objects.${index}.id`,
            "Duplicate workspace object identifier.",
          ),
        );
      }

      ids.add(object.id);
    }

    if (issues.length > DUPLICATE_COMMAND_LIMITS.maximumIssues) {
      return validationResult(issues);
    }
  }

  const selectionReport = validateDuplicateSelection(snapshot.selectedIds);

  issues.push(...selectionReport.issues);

  if (selectionReport.valid) {
    for (const id of snapshot.selectedIds) {
      if (!ids.has(id)) {
        issues.push(
          createDuplicateIssue(
            DUPLICATE_VALIDATION_CODE.OBJECT_NOT_FOUND,
            "snapshot.selectedIds",
            `Selected object ${id} does not exist.`,
          ),
        );
      }
    }
  }

  return validationResult(issues);
}

/* =========================================================
 * 19. IMMUTABLE DUPLICATION DESCRIPTOR
 * ======================================================= */

const DESCRIPTOR_KEYS = Object.freeze([
  "id",
  "type",
  "contractVersion",
  "mode",
  "objectIds",
  "copyCount",
  "offset",
  "coordinateSpace",
  "preserveOriginal",
  "lengthUnit",
  "angleUnit",
  "eulerConvention",
  "executionEnabled",
  "materializationEnabled",
]);

export function validateDuplicateCommandDescriptor(descriptor) {
  const serializable = validateDuplicateSerializableData(descriptor);

  if (!serializable.valid) {
    return serializable;
  }

  if (!hasExactKeys(descriptor, DESCRIPTOR_KEYS)) {
    return invalid(
      DUPLICATE_VALIDATION_CODE.INVALID_INPUT,
      "descriptor",
      "Invalid duplication descriptor structure.",
    );
  }

  const issues = [];

  issues.push(
    ...validateDuplicateIdentifier(descriptor.id, "descriptor.id").issues,
  );

  if (
    descriptor.type !== DUPLICATE_COMMAND_ID ||
    descriptor.contractVersion !== DUPLICATE_COMMAND_CONTRACT_VERSION ||
    descriptor.mode !== DUPLICATE_COMMAND_MODE ||
    descriptor.lengthUnit !== "mm" ||
    descriptor.angleUnit !== "rad" ||
    descriptor.eulerConvention !== "intrinsic" ||
    descriptor.preserveOriginal !== true ||
    descriptor.executionEnabled !== false ||
    descriptor.materializationEnabled !== false
  ) {
    issues.push(
      createDuplicateIssue(
        DUPLICATE_VALIDATION_CODE.INCOMPATIBLE_CONTRACT,
        "descriptor",
        "Duplication must preserve sources and remain preview-only.",
      ),
    );
  }

  if (!isDuplicateCoordinateSpace(descriptor.coordinateSpace)) {
    issues.push(
      createDuplicateIssue(
        DUPLICATE_VALIDATION_CODE.INVALID_COORDINATE_SPACE,
        "descriptor.coordinateSpace",
        "Unsupported coordinate space.",
      ),
    );
  }

  issues.push(
    ...validateDuplicateSelection(descriptor.objectIds).issues,

    ...validateDuplicateCopyCount(descriptor.copyCount).issues,

    ...validateDuplicateVector(descriptor.offset, {
      path: "descriptor.offset",
    }).issues,
  );

  if (
    Array.isArray(descriptor.objectIds) &&
    Number.isSafeInteger(descriptor.copyCount) &&
    descriptor.objectIds.length * descriptor.copyCount >
      DUPLICATE_COMMAND_LIMITS.maximumGeneratedObjects
  ) {
    issues.push(
      createDuplicateIssue(
        DUPLICATE_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
        "descriptor",
        "Requested copies exceed the generation budget.",
      ),
    );
  }

  return validationResult(issues);
}

export function createDuplicateCommandDescriptor(input) {
  assertValid(
    validateDuplicateSerializableData(input),
    "Invalid duplication descriptor input.",
  );

  if (
    !hasOnlyKeys(input, [
      "id",
      "objectIds",
      "copyCount",
      "offset",
      "coordinateSpace",
      "preserveOriginal",
    ])
  ) {
    throw new TypeError("Unsupported duplication descriptor properties.");
  }

  const {
    id,

    objectIds,

    copyCount = DUPLICATE_DEFAULTS.copyCount,

    offset = DUPLICATE_DEFAULTS.offset,

    coordinateSpace = DUPLICATE_DEFAULTS.coordinateSpace,

    preserveOriginal = true,
  } = input;

  const descriptor = {
    id,

    type: DUPLICATE_COMMAND_ID,

    contractVersion: DUPLICATE_COMMAND_CONTRACT_VERSION,

    mode: DUPLICATE_COMMAND_MODE,

    objectIds,
    copyCount,
    offset,
    coordinateSpace,
    preserveOriginal,

    lengthUnit: "mm",

    angleUnit: "rad",

    eulerConvention: "intrinsic",

    executionEnabled: false,

    materializationEnabled: false,
  };

  assertValid(
    validateDuplicateCommandDescriptor(descriptor),
    "Invalid canonical duplication descriptor.",
  );

  return immutableCopy(descriptor);
}

export function tryCreateDuplicateCommandDescriptor(input) {
  return safeFactory(createDuplicateCommandDescriptor, input, "descriptor");
}

/* =========================================================
 * 20. SELECTED OBJECT PROTECTION
 * ======================================================= */

export function validateDuplicateSelectedObjects(descriptor, snapshot) {
  const descriptorReport = validateDuplicateCommandDescriptor(descriptor);

  if (!descriptorReport.valid) {
    return descriptorReport;
  }

  const snapshotReport = validateDuplicateWorkspaceSnapshot(snapshot);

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
      createDuplicateIssue(
        DUPLICATE_VALIDATION_CODE.INVALID_SELECTION,
        "objectIds",
        "Command selection differs from workspace selection.",
      ),
    );
  }

  for (const id of descriptor.objectIds) {
    const object = objectMap.get(id);

    if (!object) {
      issues.push(
        createDuplicateIssue(
          DUPLICATE_VALIDATION_CODE.OBJECT_NOT_FOUND,
          id,
          "Source object does not exist.",
        ),
      );

      continue;
    }

    issues.push(...validateDuplicateObjectEligibility(object).issues);

    if (issues.length > DUPLICATE_COMMAND_LIMITS.maximumIssues) {
      return validationResult(issues);
    }
  }

  const budget = validateDuplicateGenerationBudget({
    selectionCount: descriptor.objectIds.length,

    copyCount: descriptor.copyCount,

    existingObjectCount: snapshot.objects.length,
  });

  issues.push(...budget.issues);

  return validationResult(issues, {
    generatedObjectCount: budget.generatedObjectCount ?? null,

    projectedObjectCount: budget.projectedObjectCount ?? null,
  });
}

/* =========================================================
 * 21. DETERMINISTIC IDENTIFIER GENERATION
 *
 * Non-cryptographic FNV-1a hash.
 *
 * Hash collisions are handled explicitly using
 * the occupied identifier set.
 *
 * No Date.now(), Math.random() or UUID dependency.
 * ======================================================= */

function hashIdentifier(value) {
  let hash = 0x811c9dc5;

  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);

    hash = Math.imul(hash, 0x01000193);
  }

  return (hash >>> 0).toString(16).padStart(8, "0");
}

export function createDuplicateIdentifierCandidate({
  commandId,
  sourceId,
  copyIndex,
  collisionIndex = 0,
} = {}) {
  if (!isDuplicateIdentifier(commandId) || !isDuplicateIdentifier(sourceId)) {
    throw new TypeError("Invalid identifier generation inputs.");
  }

  assertValid(
    validateDuplicateCopyCount(copyIndex),
    "Invalid identifier copy index.",
  );

  if (
    !Number.isSafeInteger(collisionIndex) ||
    collisionIndex < 0 ||
    collisionIndex > DUPLICATE_COMMAND_LIMITS.maximumCollisionAttempts
  ) {
    throw new RangeError("Invalid collision index.");
  }

  const seed = JSON.stringify([commandId, sourceId, copyIndex]);

  const hash = hashIdentifier(seed);

  const candidate = `dup-${hash}-${copyIndex}-${collisionIndex}`;

  assertValid(
    validateDuplicateIdentifier(candidate),
    "Generated identifier is invalid.",
  );

  return candidate;
}

export function allocateDuplicateIdentifier(input, occupiedIds) {
  if (!(occupiedIds instanceof Set)) {
    throw new TypeError("An occupied identifier set is required.");
  }

  for (
    let collisionIndex = 0;
    collisionIndex < DUPLICATE_COMMAND_LIMITS.maximumCollisionAttempts;
    collisionIndex += 1
  ) {
    const candidate = createDuplicateIdentifierCandidate({
      ...input,
      collisionIndex,
    });

    if (!occupiedIds.has(candidate)) {
      return candidate;
    }
  }

  throw new DuplicateCommandError(
    "Identifier allocation failed.",
    invalid(
      DUPLICATE_VALIDATION_CODE.IDENTIFIER_COLLISION,
      "proposedId",
      "Identifier collision search limit exceeded.",
    ),
  );
}

/* =========================================================
 * 22. DETERMINISTIC NAME GENERATION
 *
 * Ring
 * Ring Copy
 * Ring Copy 2
 * Ring Copy 3
 *
 * Name comparisons use normalized, case-insensitive keys.
 * ======================================================= */

export function createDuplicateNameCandidate(sourceName, sequence = 1) {
  const normalized =
    typeof sourceName === "string" ? sourceName.normalize("NFKC").trim() : "";

  if (
    normalized.length === 0 ||
    hasDuplicateNameControlCharacters(normalized)
  ) {
    throw new TypeError("Invalid source object name.");
  }

  if (
    !Number.isSafeInteger(sequence) ||
    sequence < 1 ||
    sequence > DUPLICATE_COMMAND_LIMITS.maximumCollisionAttempts
  ) {
    throw new RangeError("Invalid name sequence.");
  }

  const suffix =
    sequence === 1
      ? DUPLICATE_DEFAULTS.nameSuffix
      : `${DUPLICATE_DEFAULTS.nameSuffix} ${sequence}`;

  const maximumBaseLength =
    DUPLICATE_COMMAND_LIMITS.maximumNameLength - suffix.length;

  if (maximumBaseLength < 1) {
    throw new RangeError("Name suffix exceeds the configured name limit.");
  }

  /*
   * Preserve Unicode code points when truncating.
   */

  let base = "";

  for (const character of normalized) {
    if (base.length + character.length > maximumBaseLength) {
      break;
    }

    base += character;
  }

  const candidate = `${base.trimEnd()}${suffix}`;

  assertValid(
    validateDuplicateName(candidate),
    "Generated object name is invalid.",
  );

  return candidate;
}

export function allocateDuplicateName(
  sourceName,
  occupiedNameKeys,
  startingSequence = 1,
) {
  if (!(occupiedNameKeys instanceof Set)) {
    throw new TypeError("An occupied name set is required.");
  }

  if (!Number.isSafeInteger(startingSequence) || startingSequence < 1) {
    throw new RangeError("Invalid starting name sequence.");
  }

  for (
    let sequence = startingSequence;
    sequence <= DUPLICATE_COMMAND_LIMITS.maximumCollisionAttempts;
    sequence += 1
  ) {
    const name = createDuplicateNameCandidate(sourceName, sequence);

    const key = getDuplicateNameKey(name);

    if (!occupiedNameKeys.has(key)) {
      return freezeDeep({
        name,
        key,
        sequence,
      });
    }
  }

  throw new DuplicateCommandError(
    "Name allocation failed.",
    invalid(
      DUPLICATE_VALIDATION_CODE.NAME_COLLISION,
      "proposedName",
      "Name collision search limit exceeded.",
    ),
  );
}

/* =========================================================
 * 23. WORKSPACE BASELINE
 *
 * Captures the complete detached snapshot.
 *
 * Revision checks alone cannot detect changes made
 * without correctly incrementing revisions.
 *
 * Baseline comparison also protects names, transforms,
 * selection and object inventory.
 * ======================================================= */

function createSnapshotBaseline(snapshot) {
  return immutableCopy({
    ...snapshot,

    objects: [...snapshot.objects].sort((first, second) =>
      first.id < second.id ? -1 : first.id > second.id ? 1 : 0,
    ),

    selectedIds: [...snapshot.selectedIds].sort(),
  });
}

/* =========================================================
 * 24. REVISION-PROTECTED REQUEST
 * ======================================================= */

const REQUEST_KEYS = Object.freeze([
  "requestId",
  "descriptor",
  "workspaceId",
  "expectedWorkspaceRevision",
  "expectedObjectRevisions",
  "baseline",
  "contractVersion",
  "mode",
  "executionEnabled",
  "materializationEnabled",
]);

export function createDuplicateCommandRequest(input) {
  assertValid(
    validateDuplicateSerializableData(input),
    "Invalid duplication request input.",
  );

  if (!hasExactKeys(input, ["requestId", "descriptor", "snapshot"])) {
    throw new TypeError("Invalid duplication request structure.");
  }

  const { requestId, descriptor, snapshot } = input;

  assertValid(
    validateDuplicateIdentifier(requestId, "requestId"),
    "Invalid request identifier.",
  );

  assertValid(
    validateDuplicateSelectedObjects(descriptor, snapshot),
    "Duplication selection validation failed.",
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

    baseline: createSnapshotBaseline(snapshot),

    contractVersion: DUPLICATE_COMMAND_CONTRACT_VERSION,

    mode: DUPLICATE_COMMAND_MODE,

    executionEnabled: false,

    materializationEnabled: false,
  };

  assertValid(
    validateDuplicateCommandRequest(request, snapshot),
    "Invalid canonical duplication request.",
  );

  return immutableCopy(request);
}

export function validateDuplicateCommandRequest(request, snapshot) {
  const serializable = validateDuplicateSerializableData(request);

  if (!serializable.valid) {
    return serializable;
  }

  if (!hasExactKeys(request, REQUEST_KEYS)) {
    return invalid(
      DUPLICATE_VALIDATION_CODE.INVALID_INPUT,
      "request",
      "Invalid duplication request structure.",
    );
  }

  const selectionReport = validateDuplicateSelectedObjects(
    request.descriptor,
    snapshot,
  );

  if (!selectionReport.valid) {
    return selectionReport;
  }

  const issues = [];

  issues.push(
    ...validateDuplicateIdentifier(request.requestId, "request.requestId")
      .issues,
  );

  if (
    request.contractVersion !== DUPLICATE_COMMAND_CONTRACT_VERSION ||
    request.mode !== DUPLICATE_COMMAND_MODE ||
    request.executionEnabled !== false ||
    request.materializationEnabled !== false
  ) {
    issues.push(
      createDuplicateIssue(
        DUPLICATE_VALIDATION_CODE.INCOMPATIBLE_CONTRACT,
        "request",
        "Duplication request must remain non-executable.",
      ),
    );
  }

  if (
    request.workspaceId !== snapshot.workspaceId ||
    !isDuplicateRevision(request.expectedWorkspaceRevision) ||
    request.expectedWorkspaceRevision !== snapshot.revision
  ) {
    issues.push(
      createDuplicateIssue(
        DUPLICATE_VALIDATION_CODE.STALE_REVISION,
        "request.expectedWorkspaceRevision",
        "Workspace revision has changed.",
      ),
    );
  }

  const expectedRevisions = request.expectedObjectRevisions;

  if (
    !Array.isArray(expectedRevisions) ||
    expectedRevisions.length !== request.descriptor.objectIds.length
  ) {
    issues.push(
      createDuplicateIssue(
        DUPLICATE_VALIDATION_CODE.INVALID_REVISION,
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

  const visited = new Set();

  for (const entry of expectedRevisions) {
    if (
      !hasExactKeys(entry, ["objectId", "revision"]) ||
      !selectedIds.has(entry.objectId) ||
      visited.has(entry.objectId) ||
      !isDuplicateRevision(entry.revision)
    ) {
      issues.push(
        createDuplicateIssue(
          DUPLICATE_VALIDATION_CODE.INVALID_REVISION,
          "request.expectedObjectRevisions",
          "Invalid or duplicate object revision entry.",
        ),
      );

      continue;
    }

    visited.add(entry.objectId);

    if (objectMap.get(entry.objectId)?.revision !== entry.revision) {
      issues.push(
        createDuplicateIssue(
          DUPLICATE_VALIDATION_CODE.STALE_REVISION,
          entry.objectId,
          "Source object revision has changed.",
        ),
      );
    }
  }

  if (!equalData(request.baseline, createSnapshotBaseline(snapshot))) {
    issues.push(
      createDuplicateIssue(
        DUPLICATE_VALIDATION_CODE.STALE_SNAPSHOT,
        "request.baseline",
        "Workspace content changed after request creation.",
      ),
    );
  }

  return validationResult(issues);
}

export function tryCreateDuplicateCommandRequest(input) {
  return safeFactory(createDuplicateCommandRequest, input, "request");
}

/* =========================================================
 * 25. PROPOSED COPY DESCRIPTOR
 *
 * Not an actual workspace object.
 *
 * No geometry, native handles, material references,
 * sketch references or project identifiers.
 * ======================================================= */

const PROPOSED_COPY_KEYS = Object.freeze([
  "proposedId",
  "proposedName",
  "sourceObjectId",
  "sourceRevision",
  "copyIndex",
  "transform",
  "reflectionParity",
  "transformRepresentation",
  "parentId",
  "visible",
  "locked",
  "proposedRevision",
  "descriptorOnly",
  "geometryReference",
  "geometryGenerated",
  "materializationEnabled",
]);

export function validateDuplicateProposedCopy(copy) {
  const serializable = validateDuplicateSerializableData(copy);

  if (!serializable.valid) {
    return serializable;
  }

  if (!hasExactKeys(copy, PROPOSED_COPY_KEYS)) {
    return invalid(
      DUPLICATE_VALIDATION_CODE.INVALID_PROPOSAL,
      "copy",
      "Invalid proposed copy descriptor.",
    );
  }

  const issues = [];

  issues.push(
    ...validateDuplicateIdentifier(copy.proposedId, "copy.proposedId").issues,

    ...validateDuplicateIdentifier(copy.sourceObjectId, "copy.sourceObjectId")
      .issues,

    ...validateDuplicateName(copy.proposedName, "copy.proposedName").issues,

    ...validateDuplicateCopyCount(copy.copyIndex).issues,

    ...validateDuplicateTransform(copy.transform).issues,
  );

  if (
    copy.proposedId === copy.sourceObjectId ||
    !isDuplicateRevision(copy.sourceRevision) ||
    copy.proposedRevision !== 0 ||
    copy.reflectionParity !== 1 ||
    copy.transformRepresentation !== "positive-trs" ||
    copy.parentId !== null ||
    copy.visible !== true ||
    copy.locked !== false ||
    copy.descriptorOnly !== true ||
    copy.geometryReference !== null ||
    copy.geometryGenerated !== false ||
    copy.materializationEnabled !== false
  ) {
    issues.push(
      createDuplicateIssue(
        DUPLICATE_VALIDATION_CODE.INVALID_PROPOSAL,
        "copy",
        "Proposed copy violates duplication restrictions.",
      ),
    );
  }

  return validationResult(issues);
}

/* =========================================================
 * 26. SINGLE COPY PROPOSAL
 * ======================================================= */

function buildDuplicateCopyProposal({
  descriptor,
  source,
  copyIndex,
  proposedId,
  proposedName,
}) {
  const translation = calculateDuplicatePosition(
    source.transform,
    descriptor.offset,
    descriptor.coordinateSpace,
    copyIndex,
  );

  const proposedTransform = createDuplicateProposedTransform(
    source.transform,
    descriptor.offset,
    descriptor.coordinateSpace,
    copyIndex,
  );

  const proposedCopy = {
    proposedId,
    proposedName,

    sourceObjectId: source.id,

    sourceRevision: source.revision,

    copyIndex,

    transform: proposedTransform,

    reflectionParity: 1,

    transformRepresentation: "positive-trs",

    parentId: null,

    visible: true,

    locked: false,

    proposedRevision: 0,

    descriptorOnly: true,

    geometryReference: null,

    geometryGenerated: false,

    materializationEnabled: false,
  };

  assertValid(
    validateDuplicateProposedCopy(proposedCopy),
    "Invalid proposed copy.",
  );

  return freezeDeep({
    sourceObjectId: source.id,

    expectedSourceRevision: source.revision,

    copyIndex,

    source: immutableCopy(source),

    proposedCopy,

    coordinateSpace: descriptor.coordinateSpace,

    requestedOffset: immutableCopy(descriptor.offset),

    worldOffset: translation.worldOffset,

    translation: translation.translation,

    preserveOriginal: true,

    rotationPreserved: equalData(
      source.transform.rotation,
      proposedTransform.rotation,
    ),

    scalePreserved: equalData(source.transform.scale, proposedTransform.scale),

    rotationOrderPreserved:
      source.transform.rotationOrder === proposedTransform.rotationOrder,

    sourceUnchanged: true,

    geometryCopied: false,

    committed: false,

    executionEnabled: false,

    materializationEnabled: false,
  });
}

/* =========================================================
 * 27. DISABLED HISTORY METADATA
 *
 * Proposed identifiers are not reserved.
 * Undo and redo contain no executable commands.
 * ======================================================= */

function buildDuplicateHistoryMetadata(request, proposals) {
  return freezeDeep({
    commandId: request.descriptor.id,

    commandType: DUPLICATE_COMMAND_ID,

    requestId: request.requestId,

    workspaceId: request.workspaceId,

    baseWorkspaceRevision: request.expectedWorkspaceRevision,

    sourceObjectIds: [...request.descriptor.objectIds],

    proposedObjectIds: proposals.map(
      (proposal) => proposal.proposedCopy.proposedId,
    ),

    preserveOriginal: true,

    atomic: true,

    committed: false,

    recordable: false,

    identifiersReserved: false,

    undoEnabled: false,

    redoEnabled: false,

    undo: [],

    redo: [],

    undoIntent: "remove-future-materialized-copies",

    redoIntent: "recreate-future-materialized-copies",

    executionEnabled: false,

    materializationEnabled: false,

    reason: "Object materialization and command history remain disabled.",
  });
}

/* =========================================================
 * 28. INVALID ATOMIC PROPOSAL
 * ======================================================= */

function createInvalidDuplicateProposal(requestId, issues) {
  return freezeDeep({
    requestId: isDuplicateIdentifier(requestId) ? requestId : null,

    status: DUPLICATE_PROPOSAL_STATUS.INVALID,

    valid: false,

    atomic: true,

    proposalCount: 0,

    generatedObjectCount: 0,

    affectedObjectCount: 0,

    proposals: [],

    history: null,

    issues: issues.slice(0, DUPLICATE_COMMAND_LIMITS.maximumIssues),

    preserveOriginal: true,

    identifiersReserved: false,

    committed: false,

    executionEnabled: false,

    materializationEnabled: false,

    workspaceMutated: false,

    geometryGenerated: false,
  });
}

/* =========================================================
 * 29. ATOMIC BATCH CONSTRUCTION
 *
 * Occupied identifiers and names are local temporary
 * sets. They never reserve actual workspace resources.
 * ======================================================= */

function buildAtomicDuplicateProposal(request, snapshot) {
  const descriptor = request.descriptor;

  const budget = validateDuplicateGenerationBudget({
    selectionCount: descriptor.objectIds.length,

    copyCount: descriptor.copyCount,

    existingObjectCount: snapshot.objects.length,
  });

  assertValid(budget, "Duplication generation budget exceeded.");

  const objectMap = new Map(
    snapshot.objects.map((object) => [object.id, object]),
  );

  const occupiedIds = new Set(snapshot.objects.map((object) => object.id));

  const occupiedNameKeys = new Set(
    snapshot.objects.map((object) => getDuplicateNameKey(object.name)),
  );

  const proposals = [];

  for (const sourceId of descriptor.objectIds) {
    const source = objectMap.get(sourceId);

    let nextNameSequence = 1;

    for (let copyIndex = 1; copyIndex <= descriptor.copyCount; copyIndex += 1) {
      try {
        const proposedId = allocateDuplicateIdentifier(
          {
            commandId: descriptor.id,

            sourceId,
            copyIndex,
          },

          occupiedIds,
        );

        const nameResult = allocateDuplicateName(
          source.name,
          occupiedNameKeys,
          nextNameSequence,
        );

        const proposal = buildDuplicateCopyProposal({
          descriptor,
          source,
          copyIndex,
          proposedId,

          proposedName: nameResult.name,
        });

        occupiedIds.add(proposedId);

        occupiedNameKeys.add(nameResult.key);

        nextNameSequence = nameResult.sequence + 1;

        proposals.push(proposal);
      } catch (error) {
        throw new DuplicateCommandError(
          "Atomic duplication batch rejected.",

          validationResult(
            errorIssues(error, "copy").map((issue) =>
              createDuplicateIssue(
                issue.code,
                `objects.${sourceId}.copies.${copyIndex}.${issue.path}`,
                issue.message,
              ),
            ),
          ),
        );
      }
    }
  }

  if (proposals.length !== budget.generatedObjectCount) {
    throw new DuplicateCommandError(
      "Incomplete duplication batch.",

      invalid(
        DUPLICATE_VALIDATION_CODE.INVALID_PROPOSAL,
        "proposals",
        "Generated proposal count does not match the request.",
      ),
    );
  }

  return freezeDeep({
    requestId: request.requestId,

    commandId: descriptor.id,

    commandType: DUPLICATE_COMMAND_ID,

    workspaceId: request.workspaceId,

    expectedWorkspaceRevision: request.expectedWorkspaceRevision,

    contractVersion: DUPLICATE_COMMAND_CONTRACT_VERSION,

    status: DUPLICATE_PROPOSAL_STATUS.READY,

    valid: true,

    atomic: true,

    preserveOriginal: true,

    sourceObjectCount: descriptor.objectIds.length,

    copiesPerSource: descriptor.copyCount,

    proposalCount: proposals.length,

    generatedObjectCount: proposals.length,

    affectedObjectCount: proposals.length,

    existingObjectCount: budget.existingObjectCount,

    projectedObjectCount: budget.projectedObjectCount,

    proposals,

    history: buildDuplicateHistoryMetadata(request, proposals),

    issues: [],

    identifiersReserved: false,

    committed: false,

    executionEnabled: false,

    materializationEnabled: false,

    workspaceMutated: false,

    geometryGenerated: false,
  });
}

/* =========================================================
 * 30. ATOMIC BATCH VALIDATION
 * ======================================================= */

export function validateDuplicateBatchProposal(proposal, request, snapshot) {
  const requestReport = validateDuplicateCommandRequest(request, snapshot);

  if (!requestReport.valid) {
    return requestReport;
  }

  const serializable = validateDuplicateSerializableData(proposal);

  if (!serializable.valid) {
    return serializable;
  }

  if (
    !isPlainObject(proposal) ||
    !Array.isArray(proposal.proposals) ||
    proposal.proposals.length > DUPLICATE_COMMAND_LIMITS.maximumGeneratedObjects
  ) {
    return invalid(
      DUPLICATE_VALIDATION_CODE.INVALID_PROPOSAL,
      "proposal",
      "Invalid atomic duplication batch.",
    );
  }

  const issues = [];

  if (
    proposal.valid !== true ||
    proposal.atomic !== true ||
    proposal.preserveOriginal !== true ||
    proposal.committed !== false ||
    proposal.identifiersReserved !== false ||
    proposal.executionEnabled !== false ||
    proposal.materializationEnabled !== false ||
    proposal.workspaceMutated !== false ||
    proposal.geometryGenerated !== false
  ) {
    issues.push(
      createDuplicateIssue(
        DUPLICATE_VALIDATION_CODE.INVALID_PROPOSAL,
        "proposal",
        "Proposal violates preview-only restrictions.",
      ),
    );
  }

  const occupiedIds = new Set(snapshot.objects.map((object) => object.id));

  const occupiedNames = new Set(
    snapshot.objects.map((object) => getDuplicateNameKey(object.name)),
  );

  for (let index = 0; index < proposal.proposals.length; index += 1) {
    const entry = proposal.proposals[index];

    if (!isPlainObject(entry)) {
      issues.push(
        createDuplicateIssue(
          DUPLICATE_VALIDATION_CODE.INVALID_PROPOSAL,
          `proposals.${index}`,
          "Invalid copy proposal entry.",
        ),
      );

      continue;
    }

    const copy = entry.proposedCopy;

    const report = validateDuplicateProposedCopy(copy);

    if (!report.valid) {
      issues.push(...report.issues);
      continue;
    }

    const nameKey = getDuplicateNameKey(copy.proposedName);

    if (occupiedIds.has(copy.proposedId)) {
      issues.push(
        createDuplicateIssue(
          DUPLICATE_VALIDATION_CODE.IDENTIFIER_COLLISION,
          `proposals.${index}.proposedId`,
          "Proposed identifier already exists.",
        ),
      );
    }

    if (occupiedNames.has(nameKey)) {
      issues.push(
        createDuplicateIssue(
          DUPLICATE_VALIDATION_CODE.NAME_COLLISION,
          `proposals.${index}.proposedName`,
          "Proposed object name already exists.",
        ),
      );
    }

    occupiedIds.add(copy.proposedId);
    occupiedNames.add(nameKey);

    if (issues.length > DUPLICATE_COMMAND_LIMITS.maximumIssues) {
      return validationResult(issues);
    }
  }

  /*
   * Rebuild the entire proposal from the original
   * request and current snapshot.
   *
   * This detects altered names, identifiers,
   * transforms, source descriptors, history metadata,
   * missing copies and reordered entries.
   */

  try {
    const expected = buildAtomicDuplicateProposal(request, snapshot);

    if (!equalData(expected, proposal)) {
      issues.push(
        createDuplicateIssue(
          DUPLICATE_VALIDATION_CODE.INVALID_PROPOSAL,
          "proposal",
          "Proposal differs from the deterministic duplication batch.",
        ),
      );
    }
  } catch (error) {
    issues.push(...errorIssues(error, "proposal"));
  }

  return validationResult(issues);
}

/* =========================================================
 * 31. PUBLIC PROPOSAL FACTORY
 * ======================================================= */

export function createDuplicateCommandProposal(request, snapshot) {
  let requestId = null;

  try {
    assertValid(
      validateDuplicateSerializableData(request),
      "Invalid duplication request payload.",
    );

    requestId = request?.requestId ?? null;

    assertValid(
      validateDuplicateCommandRequest(request, snapshot),
      "Duplication request validation failed.",
    );

    const proposal = buildAtomicDuplicateProposal(request, snapshot);

    assertValid(
      validateDuplicateSerializableData(proposal),
      "Duplication proposal exceeds payload limits.",
    );

    assertValid(
      validateDuplicateBatchProposal(proposal, request, snapshot),
      "Atomic duplication validation failed.",
    );

    return proposal;
  } catch (error) {
    return createInvalidDuplicateProposal(
      requestId,
      errorIssues(error, "proposal"),
    );
  }
}

/* =========================================================
 * 32. PROPOSAL SUMMARY
 * ======================================================= */

export function getDuplicateProposalSummary(proposal) {
  assertValid(
    validateDuplicateSerializableData(proposal),
    "Invalid duplication proposal.",
  );

  if (!isPlainObject(proposal) || !Array.isArray(proposal.proposals)) {
    throw new TypeError("Invalid proposal structure.");
  }

  if (proposal.valid !== true) {
    return freezeDeep({
      valid: false,
      generatedObjectCount: 0,
      copies: [],
      committed: false,
      executionEnabled: false,
    });
  }

  for (const entry of proposal.proposals) {
    assertValid(
      validateDuplicateProposedCopy(entry?.proposedCopy),
      "Invalid proposed copy summary.",
    );
  }

  return freezeDeep({
    valid: true,

    generatedObjectCount: proposal.proposals.length,

    copies: proposal.proposals.map(({ proposedCopy }) => ({
      proposedId: proposedCopy.proposedId,

      proposedName: proposedCopy.proposedName,

      sourceObjectId: proposedCopy.sourceObjectId,

      copyIndex: proposedCopy.copyIndex,

      position: immutableCopy(proposedCopy.transform.position),
    })),

    committed: false,

    executionEnabled: false,

    materializationEnabled: false,
  });
}

/* =========================================================
 * 33. EXECUTION RESTRICTIONS
 * ======================================================= */

export function isDuplicateCommandExecutionEnabled() {
  return false;
}

export function isDuplicateMaterializationEnabled() {
  return false;
}

export function getDuplicateCommandExecutionStatus() {
  return freezeDeep({
    commandId: DUPLICATE_COMMAND_ID,

    mode: DUPLICATE_COMMAND_MODE,

    enabled: false,

    registered: false,

    canCommit: false,

    canMaterialize: false,

    canReserveIdentifiers: false,

    canMutateWorkspace: false,

    canCloneGeometry: false,

    canGenerateGeometry: false,

    canRecordHistory: false,

    reason: "Phase 5.4.5 provides detached duplication proposals only.",
  });
}

export function executeDuplicateCommand() {
  return freezeDeep({
    ok: false,

    status: DUPLICATE_PROPOSAL_STATUS.BLOCKED,

    code: DUPLICATE_VALIDATION_CODE.EXECUTION_DISABLED,

    message: "Duplicate Command execution is disabled.",

    committed: false,

    executionEnabled: false,

    materializationEnabled: false,

    workspaceMutated: false,

    geometryGenerated: false,
  });
}

export function materializeDuplicateProposal() {
  return freezeDeep({
    ok: false,

    status: DUPLICATE_PROPOSAL_STATUS.BLOCKED,

    code: DUPLICATE_VALIDATION_CODE.MATERIALIZATION_DISABLED,

    message: "Duplicate object materialization is disabled.",

    objects: [],

    committed: false,

    executionEnabled: false,

    materializationEnabled: false,

    workspaceMutated: false,

    geometryGenerated: false,
  });
}

/* =========================================================
 * 34. INTEGRATION DIAGNOSTICS
 * ======================================================= */

export function createDuplicateCommandDiagnostics() {
  const checks = [];

  function check(name, passed) {
    checks.push({
      name,

      status: passed ? "passed" : "failed",
    });
  }

  check(
    "Right-handed coordinates",
    BASIC_TOOLS_COORDINATES.handedness === "right",
  );

  check("Y-up coordinate system", BASIC_TOOLS_COORDINATES.upAxis === "Y");

  check("Millimeter length unit", BASIC_TOOLS_COORDINATES.lengthUnit === "mm");

  check("Radian angle unit", BASIC_TOOLS_COORDINATES.angleUnit === "rad");

  check(
    "Duplicate command identifier",
    DUPLICATE_COMMAND_ID === "object.duplicate",
  );

  check(
    "World coordinate-space identifier",
    DUPLICATE_COORDINATE_SPACE.WORLD === "world",
  );

  check(
    "Local coordinate-space identifier",
    DUPLICATE_COORDINATE_SPACE.LOCAL === "local",
  );

  check(
    "Source preservation required",
    BASIC_TOOLS_OBJECT_CONFIG.duplicate.preserveSource === true,
  );

  check(
    "Unique identifier generation required",
    BASIC_TOOLS_OBJECT_CONFIG.duplicate.generateUniqueIdentifiers === true,
  );

  check(
    "Locked object duplication prohibited",
    BASIC_TOOLS_OBJECT_CONFIG.allowLockedObjectDuplication === false,
  );

  check(
    "Hidden object duplication prohibited",
    BASIC_TOOLS_OBJECT_CONFIG.allowHiddenObjectDuplication === false,
  );

  check(
    "Default copy count valid",
    validateDuplicateCopyCount(DUPLICATE_DEFAULTS.copyCount).valid,
  );

  check(
    "Default offset valid",
    validateDuplicateVector(DUPLICATE_DEFAULTS.offset).valid,
  );

  check(
    "Name suffix valid",
    typeof DUPLICATE_DEFAULTS.nameSuffix === "string" &&
      DUPLICATE_DEFAULTS.nameSuffix.trim().length > 0,
  );

  check(
    "Positive scale bounds",
    DUPLICATE_COMMAND_LIMITS.minimumScale > 0 &&
      DUPLICATE_COMMAND_LIMITS.maximumScale >=
        DUPLICATE_COMMAND_LIMITS.minimumScale,
  );

  check(
    "Generated object limit bounded",
    Number.isSafeInteger(DUPLICATE_COMMAND_LIMITS.maximumGeneratedObjects) &&
      DUPLICATE_COMMAND_LIMITS.maximumGeneratedObjects > 0 &&
      DUPLICATE_COMMAND_LIMITS.maximumGeneratedObjects <= 1000,
  );

  check("Execution disabled", DUPLICATE_COMMAND_EXECUTION_ENABLED === false);

  check(
    "Materialization disabled",
    DUPLICATE_MATERIALIZATION_ENABLED === false,
  );

  const disabledCapabilities = [
    ...BASIC_TOOLS_RESTRICTED_CAPABILITIES,

    "commandExecution",
    "commandHistoryExecution",
    "objectCommandExecution",
    "transformCommandExecution",
    "arrayCommandExecution",
    "sketchPrimitiveExecution",
    "sketchInteraction",
    "snappingExecution",
    "previewGeometryExecution",
    "constraintSolving",
    "workspaceIntegration",
  ];

  for (const capability of new Set(disabledCapabilities)) {
    check(
      `Disabled capability: ${capability}`,
      BASIC_TOOLS_FEATURES[capability] === false,
    );
  }

  const unverified = [
    "Actual basicToolsUtils serialization contract",
    "Actual commandTypes.js integration",
    "Actual commandRegistry.js integration",
    "Actual commandValidation.js integration",
    "Actual workspaceStore.js adapter",
    "Move Command compatibility",
    "Rotate Command compatibility",
    "Scale Command compatibility",
    "Mirror Command parity compatibility",
    "Sketch entity duplication compatibility",
    "Actual workspace object schema",
    "Workspace revision lifecycle",
    "Object revision lifecycle",
    "Identifier reservation lifecycle",
    "Geometry duplication lifecycle",
    "RBAC and authorization integration",
    "Undo and redo integration",
    "Three.js Euler compatibility",
    "Full geometry coordinate bounds",
  ];

  for (const name of unverified) {
    checks.push({
      name,
      status: "unverified",
    });
  }

  const passed = checks.filter((entry) => entry.status === "passed").length;

  const failed = checks.filter((entry) => entry.status === "failed").length;

  return freezeDeep({
    version: DUPLICATE_COMMAND_VERSION,

    phase: DUPLICATE_COMMAND_PHASE,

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

function createFixtureObject(id, name, position) {
  return {
    id,
    name,

    revision: 1,

    parentId: null,

    visible: true,

    locked: false,

    reflectionParity: 1,

    transformRepresentation: "positive-trs",

    transform: createFixtureTransform({
      position,
    }),
  };
}

function createFixtureSnapshot() {
  return {
    workspaceId: "duplicate-fixture-workspace",

    revision: 1,

    handedness: "right",

    upAxis: "Y",

    lengthUnit: "mm",

    angleUnit: "rad",

    eulerConvention: "intrinsic",

    transformSpace: "world",

    objects: [
      createFixtureObject("object-1", "Ring", {
        x: 10,
        y: 20,
        z: 5,
      }),

      createFixtureObject("object-2", "Pendant", {
        x: -10,
        y: 5,
        z: 15,
      }),
    ],

    selectedIds: ["object-1", "object-2"],
  };
}

function createFixtureDescriptor(overrides = {}) {
  return createDuplicateCommandDescriptor({
    id: "duplicate-fixture-command",

    objectIds: ["object-1", "object-2"],

    copyCount: 2,

    offset: {
      x: 5,
      y: 0,
      z: 0,
    },

    coordinateSpace: "world",

    preserveOriginal: true,

    ...overrides,
  });
}

function createFixtureRequest(snapshot, overrides = {}) {
  return createDuplicateCommandRequest({
    requestId: "duplicate-fixture-request",

    descriptor: createFixtureDescriptor(overrides),

    snapshot,
  });
}

/* =========================================================
 * 36. THREE.JS COMPATIBILITY VERIFICATION
 *
 * Optional injected namespace.
 *
 * No new dependency.
 * No scene objects or geometry creation.
 * ======================================================= */

export function verifyDuplicateThreeJsCompatibility(THREE) {
  if (
    !THREE ||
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

  for (const rotationOrder of DUPLICATE_EULER_ORDERS) {
    try {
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

      const quaternion = new THREE.Quaternion().setFromEuler(
        new THREE.Euler(
          transform.rotation.x,
          transform.rotation.y,
          transform.rotation.z,
          rotationOrder,
        ),
      );

      const offsets = [
        { x: 1, y: 0, z: 0 },
        { x: 0, y: 1, z: 0 },
        { x: 0, y: 0, z: 1 },
        { x: 3, y: 5, z: 7 },
      ];

      for (let index = 0; index < offsets.length; index += 1) {
        const offset = offsets[index];

        const expected = new THREE.Vector3(
          offset.x,
          offset.y,
          offset.z,
        ).applyQuaternion(quaternion);

        const actual = resolveDuplicateWorldOffset(offset, "local", transform);

        checks.push({
          name: `${rotationOrder}: local offset ${index + 1}`,

          passed: vectorsApproximatelyEqual(actual, expected),
        });
      }
    } catch (error) {
      checks.push({
        name: `${rotationOrder}: compatibility`,

        passed: false,

        message: error.message,
      });
    }
  }

  const passed = checks.filter((entry) => entry.passed).length;

  return freezeDeep({
    passed: passed === checks.length,

    status: passed === checks.length ? "passed" : "failed",

    threeRevision: THREE.REVISION ?? null,

    summary: {
      total: checks.length,
      passed,

      failed: checks.length - passed,
    },

    checks,

    executionEnabled: false,

    geometryGenerated: false,
  });
}

/* =========================================================
 * 37. ISOLATED PURE-FUNCTION SELF-CHECKS
 * ======================================================= */

export function runDuplicateCommandSelfChecks() {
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

  function proposalFor(snapshot = createFixtureSnapshot(), overrides = {}) {
    const request = createFixtureRequest(snapshot, overrides);

    return createDuplicateCommandProposal(request, snapshot);
  }

  check(
    "Command identifier valid",
    () => DUPLICATE_COMMAND_ID === "object.duplicate",
  );

  check("Valid copy count accepted", () => validateDuplicateCopyCount(1).valid);

  check("Zero copy count rejected", () => !validateDuplicateCopyCount(0).valid);

  check(
    "Negative copy count rejected",
    () => !validateDuplicateCopyCount(-1).valid,
  );

  check(
    "Fractional copy count rejected",
    () => !validateDuplicateCopyCount(1.5).valid,
  );

  check(
    "Excessive copy count rejected",
    () =>
      !validateDuplicateCopyCount(
        DUPLICATE_COMMAND_LIMITS.maximumCopiesPerObject + 1,
      ).valid,
  );

  check(
    "Empty selection rejected",
    () => !validateDuplicateSelection([]).valid,
  );

  check(
    "Duplicate selection rejected",
    () => !validateDuplicateSelection(["object-1", "object-1"]).valid,
  );

  check(
    "Invalid identifier rejected",
    () => !isDuplicateIdentifier("../object"),
  );

  check(
    "Reserved identifier rejected",
    () => !isDuplicateIdentifier("constructor"),
  );

  check(
    "Blank object name rejected",
    () => !validateDuplicateName("   ").valid,
  );

  check(
    "Name normalization is case-insensitive",
    () => getDuplicateNameKey(" Ring ") === getDuplicateNameKey("ring"),
  );

  check(
    "Unicode normalization supported",
    () => getDuplicateNameKey("Ｒｉｎｇ") === getDuplicateNameKey("Ring"),
  );

  check(
    "Non-finite offset rejected",
    () =>
      !validateDuplicateVector({
        x: Infinity,
        y: 0,
        z: 0,
      }).valid,
  );

  check(
    "Zero scale rejected",
    () =>
      !validateDuplicateTransform(
        createFixtureTransform({
          scale: {
            x: 0,
            y: 1,
            z: 1,
          },
        }),
      ).valid,
  );

  check(
    "Negative scale rejected",
    () =>
      !validateDuplicateTransform(
        createFixtureTransform({
          scale: {
            x: -1,
            y: 1,
            z: 1,
          },
        }),
      ).valid,
  );

  check("Missing Euler order rejected", () => {
    const transform = createFixtureTransform();

    delete transform.rotationOrder;

    return !validateDuplicateTransform(transform).valid;
  });

  check(
    "Unsupported Euler order rejected",
    () =>
      !validateDuplicateTransform(
        createFixtureTransform({
          rotationOrder: "XXY",
        }),
      ).valid,
  );

  check("World translation calculated correctly", () => {
    const result = calculateDuplicatePosition(
      createFixtureTransform(),

      {
        x: 5,
        y: 0,
        z: 0,
      },

      "world",
      2,
    );

    return equalData(
      result.position,

      {
        x: 20,
        y: 20,
        z: 5,
      },
    );
  });

  check("Local translation follows Y rotation", () => {
    const transform = createFixtureTransform({
      rotation: {
        x: 0,
        y: Math.PI / 2,
        z: 0,
      },
    });

    const result = calculateDuplicatePosition(
      transform,

      {
        x: 5,
        y: 0,
        z: 0,
      },

      "local",
      1,
    );

    return vectorsApproximatelyEqual(
      result.position,

      {
        x: 10,
        y: 20,
        z: 0,
      },
    );
  });

  check("Local translation ignores scale distortion", () => {
    const first = createFixtureTransform();

    const second = createFixtureTransform({
      scale: {
        x: 2,
        y: 3,
        z: 4,
      },
    });

    const offset = {
      x: 5,
      y: 7,
      z: 9,
    };

    return equalData(
      resolveDuplicateWorldOffset(offset, "local", first),

      resolveDuplicateWorldOffset(offset, "local", second),
    );
  });

  for (const rotationOrder of DUPLICATE_EULER_ORDERS) {
    check(`Proper orientation: ${rotationOrder}`, () => {
      const basis = getDuplicateObjectWorldBasis(
        createFixtureTransform({
          rotation: {
            x: 0.3,
            y: 0.7,
            z: -0.4,
          },

          rotationOrder,
        }),
      );

      return basis.orthonormal && Math.abs(basis.determinant - 1) <= 1e-9;
    });
  }

  check("Zero offset permits coincident copy intent", () => {
    const result = calculateDuplicatePosition(
      createFixtureTransform(),

      {
        x: 0,
        y: 0,
        z: 0,
      },

      "world",
      1,
    );

    return equalData(result.position, createFixtureTransform().position);
  });

  check("Deterministic identifier generation", () => {
    const input = {
      commandId: "duplicate-1",
      sourceId: "object-1",
      copyIndex: 1,
    };

    return (
      createDuplicateIdentifierCandidate(input) ===
      createDuplicateIdentifierCandidate(input)
    );
  });

  check("Identifier collision resolved", () => {
    const input = {
      commandId: "duplicate-1",
      sourceId: "object-1",
      copyIndex: 1,
    };

    const first = createDuplicateIdentifierCandidate(input);

    const occupied = new Set([first]);

    const second = allocateDuplicateIdentifier(input, occupied);

    return first !== second && !occupied.has(second) && occupied.size === 1;
  });

  check("Name collision resolved", () => {
    const occupied = new Set([
      getDuplicateNameKey("Ring Copy"),
      getDuplicateNameKey("RING COPY 2"),
    ]);

    const result = allocateDuplicateName("Ring", occupied);

    return result.name === "Ring Copy 3" && occupied.size === 2;
  });

  check("Long names truncated safely", () => {
    const source = "A".repeat(DUPLICATE_COMMAND_LIMITS.maximumNameLength);

    const result = createDuplicateNameCandidate(source);

    return (
      result.length <= DUPLICATE_COMMAND_LIMITS.maximumNameLength &&
      validateDuplicateName(result).valid
    );
  });

  check(
    "Generation budget enforced",
    () =>
      !validateDuplicateGenerationBudget({
        selectionCount: 1000,
        copyCount: 100,
        existingObjectCount: 1000,
      }).valid,
  );

  check(
    "Workspace capacity enforced",
    () =>
      !validateDuplicateGenerationBudget({
        selectionCount: 1,
        copyCount: 1,

        existingObjectCount: DUPLICATE_COMMAND_LIMITS.maximumWorkspaceObjects,
      }).valid,
  );

  check("Immutable descriptor", () => {
    const descriptor = createFixtureDescriptor();

    return (
      Object.isFrozen(descriptor) &&
      Object.isFrozen(descriptor.objectIds) &&
      Object.isFrozen(descriptor.offset)
    );
  });

  check("Source replacement prohibited", () =>
    rejects(() =>
      createFixtureDescriptor({
        preserveOriginal: false,
      }),
    ),
  );

  check("Single selection duplication", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.selectedIds = ["object-1"];

    const proposal = proposalFor(snapshot, {
      objectIds: ["object-1"],
      copyCount: 3,
    });

    return proposal.valid && proposal.proposalCount === 3;
  });

  check("Multiple selection duplication", () => {
    const proposal = proposalFor();

    return (
      proposal.valid &&
      proposal.atomic &&
      proposal.proposalCount === 4 &&
      proposal.projectedObjectCount === 6
    );
  });

  check("Every proposed identifier unique", () => {
    const proposal = proposalFor();

    const ids = proposal.proposals.map(
      (entry) => entry.proposedCopy.proposedId,
    );

    return proposal.valid && new Set(ids).size === ids.length;
  });

  check("Every proposed name unique", () => {
    const proposal = proposalFor();

    const names = proposal.proposals.map((entry) =>
      getDuplicateNameKey(entry.proposedCopy.proposedName),
    );

    return proposal.valid && new Set(names).size === names.length;
  });

  check("Existing workspace name collision resolved", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects.push(
      createFixtureObject(
        "existing-copy",
        "RING COPY",

        {
          x: 0,
          y: 0,
          z: 0,
        },
      ),
    );

    const proposal = proposalFor(snapshot);

    return (
      proposal.valid &&
      proposal.proposals[0].proposedCopy.proposedName === "Ring Copy 2"
    );
  });

  check("Existing workspace identifier collision resolved", () => {
    const snapshot = createFixtureSnapshot();

    const descriptor = createFixtureDescriptor();

    const occupiedId = createDuplicateIdentifierCandidate({
      commandId: descriptor.id,

      sourceId: "object-1",

      copyIndex: 1,
    });

    snapshot.objects.push(
      createFixtureObject(
        occupiedId,
        "Existing object",

        {
          x: 0,
          y: 0,
          z: 0,
        },
      ),
    );

    const proposal = proposalFor(snapshot);

    return (
      proposal.valid &&
      proposal.proposals[0].proposedCopy.proposedId !== occupiedId
    );
  });

  check("Rotation and positive scale preserved", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[0].transform.scale = {
      x: 2,
      y: 3,
      z: 4,
    };

    snapshot.objects[0].transform.rotation = {
      x: 0.3,
      y: 0.7,
      z: -0.4,
    };

    const proposal = proposalFor(snapshot);

    return (
      proposal.valid &&
      proposal.proposals.every(
        (entry) =>
          entry.rotationPreserved &&
          entry.scalePreserved &&
          entry.rotationOrderPreserved,
      )
    );
  });

  check("Locked source rejected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[0].locked = true;

    return rejects(() => createFixtureRequest(snapshot));
  });

  check("Hidden source rejected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[0].visible = false;

    return rejects(() => createFixtureRequest(snapshot));
  });

  check("Parent-relative source rejected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[0].parentId = "parent-1";

    return rejects(() => createFixtureRequest(snapshot));
  });

  check("Reflected source rejected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[0].reflectionParity = -1;

    return rejects(() => createFixtureRequest(snapshot));
  });

  check("Affine transform source rejected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[0].transformRepresentation = "affine-reflection";

    return rejects(() => createFixtureRequest(snapshot));
  });

  check("Unknown geometry payload rejected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[0].geometry = {
      vertices: [0, 1, 2],
    };

    return !validateDuplicateWorkspaceSnapshot(snapshot).valid;
  });

  check("Duplicate workspace identifiers rejected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[1].id = snapshot.objects[0].id;

    return !validateDuplicateWorkspaceSnapshot(snapshot).valid;
  });

  check("Stale workspace revision rejected", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(snapshot);

    snapshot.revision += 1;

    return !createDuplicateCommandProposal(request, snapshot).valid;
  });

  check("Stale object revision rejected", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(snapshot);

    snapshot.objects[0].revision += 1;

    return !createDuplicateCommandProposal(request, snapshot).valid;
  });

  check("Unversioned transform change rejected", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(snapshot);

    snapshot.objects[0].transform.position.x += 1;

    return !createDuplicateCommandProposal(request, snapshot).valid;
  });

  check("Unversioned name change rejected", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(snapshot);

    snapshot.objects[0].name = "Modified ring";

    return !createDuplicateCommandProposal(request, snapshot).valid;
  });

  check("Stale selection rejected", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(snapshot);

    snapshot.selectedIds = ["object-1"];

    return !createDuplicateCommandProposal(request, snapshot).valid;
  });

  check("Duplicate revision entry rejected", () => {
    const snapshot = createFixtureSnapshot();

    const request = cloneData(createFixtureRequest(snapshot));

    request.expectedObjectRevisions[1] = request.expectedObjectRevisions[0];

    return !validateDuplicateCommandRequest(request, snapshot).valid;
  });

  check("Coordinate overflow rejects entire batch", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[1].transform.position.x =
      DUPLICATE_COMMAND_LIMITS.maximumCoordinateMagnitude - 1;

    const proposal = proposalFor(snapshot);

    return (
      !proposal.valid &&
      proposal.proposals.length === 0 &&
      proposal.history === null
    );
  });

  check("Source snapshot remains unchanged", () => {
    const snapshot = createFixtureSnapshot();

    const before = JSON.stringify(snapshot);

    const proposal = proposalFor(snapshot);

    return proposal.valid && JSON.stringify(snapshot) === before;
  });

  check("Request deeply immutable", () => {
    const request = createFixtureRequest(createFixtureSnapshot());

    return (
      Object.isFrozen(request) &&
      Object.isFrozen(request.baseline) &&
      Object.isFrozen(request.baseline.objects[0].transform)
    );
  });

  check("Proposal deeply immutable", () => {
    const proposal = proposalFor();

    return (
      proposal.valid &&
      Object.isFrozen(proposal) &&
      Object.isFrozen(proposal.proposals) &&
      Object.isFrozen(proposal.proposals[0].source) &&
      Object.isFrozen(proposal.proposals[0].proposedCopy.transform.position)
    );
  });

  check("Repeated proposal is deterministic", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(snapshot);

    return equalData(
      createDuplicateCommandProposal(request, snapshot),

      createDuplicateCommandProposal(request, snapshot),
    );
  });

  check("Tampered position rejected", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(snapshot);

    const proposal = cloneData(
      createDuplicateCommandProposal(request, snapshot),
    );

    proposal.proposals[0].proposedCopy.transform.position.x += 1;

    return !validateDuplicateBatchProposal(proposal, request, snapshot).valid;
  });

  check("Tampered identifier rejected", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(snapshot);

    const proposal = cloneData(
      createDuplicateCommandProposal(request, snapshot),
    );

    proposal.proposals[0].proposedCopy.proposedId = "object-1";

    return !validateDuplicateBatchProposal(proposal, request, snapshot).valid;
  });

  check("Tampered name rejected", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(snapshot);

    const proposal = cloneData(
      createDuplicateCommandProposal(request, snapshot),
    );

    proposal.proposals[0].proposedCopy.proposedName = "Ring";

    return !validateDuplicateBatchProposal(proposal, request, snapshot).valid;
  });

  check("Incomplete batch rejected", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(snapshot);

    const proposal = cloneData(
      createDuplicateCommandProposal(request, snapshot),
    );

    proposal.proposals.pop();

    return !validateDuplicateBatchProposal(proposal, request, snapshot).valid;
  });

  check("History remains disabled", () => {
    const proposal = proposalFor();

    return (
      proposal.valid &&
      proposal.history.recordable === false &&
      proposal.history.undoEnabled === false &&
      proposal.history.redoEnabled === false &&
      proposal.history.undo.length === 0 &&
      proposal.history.redo.length === 0
    );
  });

  check("Identifiers remain unreserved", () => {
    const proposal = proposalFor();

    return (
      proposal.valid &&
      proposal.identifiersReserved === false &&
      proposal.history.identifiersReserved === false
    );
  });

  check("Circular payload rejected", () => {
    const value = {};

    value.circular = value;

    return !validateDuplicateSerializableData(value).valid;
  });

  check(
    "Native object payload rejected",
    () => !validateDuplicateSerializableData(new Date()).valid,
  );

  check(
    "Sparse array payload rejected",
    () => !validateDuplicateSerializableData(new Array(3)).valid,
  );

  check(
    "Oversized payload rejected",
    () =>
      !validateDuplicateSerializableData({
        value: "x".repeat(DUPLICATE_COMMAND_LIMITS.maximumPayloadBytes + 1),
      }).valid,
  );

  check("Safe descriptor factory rejects invalid input", () => {
    const result = tryCreateDuplicateCommandDescriptor({});

    return !result.ok && result.value === null;
  });

  check("Safe request factory rejects invalid input", () => {
    const result = tryCreateDuplicateCommandRequest({});

    return !result.ok && result.value === null;
  });

  check("Execution remains blocked", () => {
    const result = executeDuplicateCommand();

    return (
      !result.ok &&
      result.executionEnabled === false &&
      result.workspaceMutated === false
    );
  });

  check("Materialization remains blocked", () => {
    const result = materializeDuplicateProposal();

    return (
      !result.ok &&
      result.objects.length === 0 &&
      result.materializationEnabled === false
    );
  });

  const passed = checks.filter((entry) => entry.passed).length;

  return freezeDeep({
    version: DUPLICATE_COMMAND_VERSION,

    phase: DUPLICATE_COMMAND_PHASE,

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
 * 38. REPORT UTILITIES
 * ======================================================= */

export function getDuplicateCommandFailedChecks(report) {
  if (!Array.isArray(report?.checks)) {
    return Object.freeze([]);
  }

  return immutableCopy(
    report.checks.filter(
      (entry) => entry.passed === false || entry.status === "failed",
    ),
  );
}

export function serializeDuplicateCommandReport(report) {
  assertValid(
    validateDuplicateSerializableData(report),
    "Invalid duplication diagnostic report.",
  );

  return JSON.stringify(report, null, 2);
}

/* =========================================================
 * 39. DEFAULT SERVICE
 * ======================================================= */

const duplicateCommandService = Object.freeze({
  version: DUPLICATE_COMMAND_VERSION,

  phase: DUPLICATE_COMMAND_PHASE,

  commandId: DUPLICATE_COMMAND_ID,

  contractVersion: DUPLICATE_COMMAND_CONTRACT_VERSION,

  mode: DUPLICATE_COMMAND_MODE,

  executionEnabled: false,

  materializationEnabled: false,

  limits: DUPLICATE_COMMAND_LIMITS,

  defaults: DUPLICATE_DEFAULTS,

  validateSerializableData: validateDuplicateSerializableData,

  validateIdentifier: validateDuplicateIdentifier,

  validateName: validateDuplicateName,

  normalizeName: normalizeDuplicateName,

  getNameKey: getDuplicateNameKey,

  validateVector: validateDuplicateVector,

  validateCopyCount: validateDuplicateCopyCount,

  validateGenerationBudget: validateDuplicateGenerationBudget,

  validateSelection: validateDuplicateSelection,

  validateTransform: validateDuplicateTransform,

  createRotationMatrix: createDuplicateRotationMatrix,

  getObjectWorldBasis: getDuplicateObjectWorldBasis,

  resolveWorldOffset: resolveDuplicateWorldOffset,

  calculatePosition: calculateDuplicatePosition,

  createProposedTransform: createDuplicateProposedTransform,

  validateSourceObject: validateDuplicateSourceObject,

  validateObjectEligibility: validateDuplicateObjectEligibility,

  validateWorkspaceSnapshot: validateDuplicateWorkspaceSnapshot,

  validateSelectedObjects: validateDuplicateSelectedObjects,

  createDescriptor: createDuplicateCommandDescriptor,

  tryCreateDescriptor: tryCreateDuplicateCommandDescriptor,

  validateDescriptor: validateDuplicateCommandDescriptor,

  createIdentifierCandidate: createDuplicateIdentifierCandidate,

  allocateIdentifier: allocateDuplicateIdentifier,

  createNameCandidate: createDuplicateNameCandidate,

  allocateName: allocateDuplicateName,

  createRequest: createDuplicateCommandRequest,

  tryCreateRequest: tryCreateDuplicateCommandRequest,

  validateRequest: validateDuplicateCommandRequest,

  validateProposedCopy: validateDuplicateProposedCopy,

  createProposal: createDuplicateCommandProposal,

  validateBatchProposal: validateDuplicateBatchProposal,

  getProposalSummary: getDuplicateProposalSummary,

  isExecutionEnabled: isDuplicateCommandExecutionEnabled,

  isMaterializationEnabled: isDuplicateMaterializationEnabled,

  getExecutionStatus: getDuplicateCommandExecutionStatus,

  execute: executeDuplicateCommand,

  materialize: materializeDuplicateProposal,

  createDiagnostics: createDuplicateCommandDiagnostics,

  verifyThreeJsCompatibility: verifyDuplicateThreeJsCompatibility,

  runSelfChecks: runDuplicateCommandSelfChecks,

  getFailedChecks: getDuplicateCommandFailedChecks,

  serializeReport: serializeDuplicateCommandReport,
});

export default duplicateCommandService;

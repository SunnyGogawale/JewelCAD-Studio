import {
  BASIC_TOOLS_COORDINATES,
  BASIC_TOOLS_NUMERIC_CONFIG,
  BASIC_TOOLS_ARRAY_CONFIG,
  BASIC_TOOLS_OBJECT_CONFIG,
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
  validateBasicSerializablePayload,
} from "../../utils/basicToolsUtils.js";

import { validateWorkspaceTransform as validateTransform } from "../../utils/workspaceUtils.js";

function validateSerializablePayload(
  value,
  { maximumBytes, maximumDepth, maximumNodes } = {},
) {
  return validateBasicSerializablePayload(value, {
    ...(maximumBytes === undefined
      ? {}
      : { maximumPayloadBytes: maximumBytes }),
    ...(maximumDepth === undefined
      ? {}
      : { maximumTraversalDepth: maximumDepth }),
    ...(maximumNodes === undefined
      ? {}
      : { maximumTraversalNodes: maximumNodes }),
  });
}

/* =========================================================
 * 1. MODULE METADATA
 * ======================================================= */

export const RECTANGULAR_ARRAY_VERSION = "1.0.0";

export const RECTANGULAR_ARRAY_PHASE = "5.4.7";

export const RECTANGULAR_ARRAY_CONTRACT_VERSION = 1;

export const RECTANGULAR_ARRAY_COMMAND_ID = COMMAND_ID.RECTANGULAR_ARRAY;

export const RECTANGULAR_ARRAY_MODE = "preview-only";

export const RECTANGULAR_ARRAY_EXECUTION_ENABLED = false;

export const RECTANGULAR_ARRAY_COMMIT_ENABLED = false;

export const RECTANGULAR_ARRAY_GEOMETRY_ENABLED = false;

export const RECTANGULAR_ARRAY_STATUS = Object.freeze({
  READY: "ready",
  INVALID: "invalid",
  BLOCKED: "blocked",
});

export const RECTANGULAR_ARRAY_VALIDATION_CODE = Object.freeze({
  INVALID_INPUT: "invalid-input",
  INVALID_IDENTIFIER: "invalid-identifier",
  INVALID_NAME: "invalid-name",
  INVALID_REVISION: "invalid-revision",
  INVALID_COUNT: "invalid-count",
  INVALID_SPACING: "invalid-spacing",
  INVALID_AXIS_MAPPING: "invalid-axis-mapping",
  INVALID_COORDINATE_SPACE: "invalid-coordinate-space",
  INVALID_SELECTION: "invalid-selection",
  INVALID_TRANSFORM: "invalid-transform",
  INVALID_SOURCE_OBJECT: "invalid-source-object",
  INVALID_SNAPSHOT: "invalid-snapshot",
  INVALID_REQUEST: "invalid-request",
  INVALID_PROPOSAL: "invalid-proposal",
  INVALID_EULER_ORDER: "invalid-euler-order",
  DUPLICATE_IDENTIFIER: "duplicate-identifier",
  IDENTIFIER_COLLISION: "identifier-collision",
  NAME_COLLISION: "name-collision",
  DUPLICATE_CELL: "duplicate-cell",
  EMPTY_ARRAY: "empty-array",
  OBJECT_NOT_FOUND: "object-not-found",
  LOCKED_OBJECT: "locked-object",
  HIDDEN_OBJECT: "hidden-object",
  PROTECTED_OBJECT: "protected-object",
  PARENT_RELATIVE_TRANSFORM: "parent-relative-transform",
  UNSUPPORTED_AFFINE_TRANSFORM: "unsupported-affine-transform",
  UNSUPPORTED_REFLECTION: "unsupported-reflection",
  UNSUPPORTED_DEPENDENCIES: "unsupported-dependencies",
  UNSUPPORTED_EULER_CONVENTION: "unsupported-euler-convention",
  COORDINATE_LIMIT_EXCEEDED: "coordinate-limit-exceeded",
  GENERATED_OBJECT_LIMIT_EXCEEDED: "generated-object-limit-exceeded",
  WORKSPACE_CAPACITY_EXCEEDED: "workspace-capacity-exceeded",
  RESOURCE_LIMIT_EXCEEDED: "resource-limit-exceeded",
  NON_SERIALIZABLE_PAYLOAD: "non-serializable-payload",
  STALE_REVISION: "stale-revision",
  STALE_SNAPSHOT: "stale-snapshot",
  INCOMPATIBLE_CONTRACT: "incompatible-contract",
  EXECUTION_DISABLED: "execution-disabled",
  COMMIT_DISABLED: "commit-disabled",
  GEOMETRY_DISABLED: "geometry-disabled",
});

const CODE = RECTANGULAR_ARRAY_VALIDATION_CODE;

/* =========================================================
 * 2. CENTRALIZED CONFIGURATION
 * ======================================================= */

const ARRAY_CONFIG = BASIC_TOOLS_ARRAY_CONFIG.rectangular;

const NUMERIC_CONFIG = BASIC_TOOLS_NUMERIC_CONFIG;

export const RECTANGULAR_ARRAY_LIMITS = Object.freeze({
  minimumRows: ARRAY_CONFIG.minimumRows,
  maximumRows: ARRAY_CONFIG.maximumRows,

  minimumColumns: ARRAY_CONFIG.minimumColumns,
  maximumColumns: ARRAY_CONFIG.maximumColumns,

  minimumLayers: ARRAY_CONFIG.minimumLayers,
  maximumLayers: ARRAY_CONFIG.maximumLayers,

  minimumSpacing: ARRAY_CONFIG.minimumSpacing,
  maximumSpacing: ARRAY_CONFIG.maximumSpacing,

  maximumGeneratedObjects: Math.min(
    BASIC_TOOLS_ARRAY_CONFIG.maximumGeneratedObjects,
    BASIC_TOOLS_COMMAND_CONFIG.maximumAffectedObjects,
  ),

  maximumWorkspaceObjects: BASIC_TOOLS_OBJECT_CONFIG.maximumObjects,

  maximumSelectionSize: Math.min(
    BASIC_TOOLS_OBJECT_CONFIG.maximumSelectionSize,
    BASIC_TOOLS_TRANSFORM_CONFIG.maximumSelectionSize,
  ),

  maximumCoordinateMagnitude: NUMERIC_CONFIG.maximumCoordinateMagnitude,

  minimumScale: NUMERIC_CONFIG.minimumScale,

  maximumScale: NUMERIC_CONFIG.maximumScale,

  minimumAngle: NUMERIC_CONFIG.minimumAngle,

  maximumAngle: NUMERIC_CONFIG.maximumAngle,

  maximumIdentifierLength: 128,

  maximumNameLength: BASIC_TOOLS_OBJECT_CONFIG.maximumObjectNameLength,

  maximumPayloadBytes: BASIC_TOOLS_COMMAND_CONFIG.maximumPayloadBytes,

  maximumPayloadDepth: BASIC_TOOLS_COMMAND_CONFIG.maximumPayloadDepth,

  maximumPayloadNodes: BASIC_TOOLS_COMMAND_CONFIG.maximumPayloadNodes,

  maximumIssues: 250,
});

const LIMITS = RECTANGULAR_ARRAY_LIMITS;

export const RECTANGULAR_ARRAY_AXIS = Object.freeze({
  X: "X",
  Y: "Y",
  Z: "Z",
});

export const RECTANGULAR_ARRAY_AXIS_MAPPING = Object.freeze({
  columns: "X",
  rows: "Z",
  layers: "Y",
});

export const RECTANGULAR_ARRAY_EULER_ORDERS = Object.freeze([
  "XYZ",
  "XZY",
  "YXZ",
  "YZX",
  "ZXY",
  "ZYX",
]);

export const RECTANGULAR_ARRAY_EULER_CONVENTION = "intrinsic";

export const RECTANGULAR_ARRAY_DEFAULTS = Object.freeze({
  rows: ARRAY_CONFIG.defaultRows,

  columns: ARRAY_CONFIG.defaultColumns,

  layers: ARRAY_CONFIG.defaultLayers,

  spacing: Object.freeze({
    ...ARRAY_CONFIG.defaultSpacing,
  }),

  axisMapping: RECTANGULAR_ARRAY_AXIS_MAPPING,

  coordinateSpace: COORDINATE_SPACE.WORLD,

  preserveSource: true,

  excludeOriginCell: true,

  preserveRotation: true,

  preserveScale: true,

  allowLockedObjects: false,

  allowHiddenObjects: false,

  allowProtectedObjects: false,

  allowParentRelativeTransforms: false,

  allowReflectedTransforms: false,

  allowDependencyCloning: false,

  automaticallySelectCopies: false,

  recordHistory: false,

  executionEnabled: false,

  commitEnabled: false,
});

/* =========================================================
 * 3. DETACHED CONTRACT DEFINITIONS
 *
 * These contracts are intentionally independent of
 * Zustand, Three.js and native CAD geometry.
 * ======================================================= */

const VECTOR_KEYS = Object.freeze(["x", "y", "z"]);

const AXIS_MAPPING_KEYS = Object.freeze(["columns", "rows", "layers"]);

const SOURCE_KEYS = Object.freeze([
  "id",
  "name",
  "revision",
  "visible",
  "locked",
  "protected",
  "parentId",
  "dependencyIds",
  "referenceIds",
  "transform",
  "descriptor",
]);

const TRANSFORM_KEYS = Object.freeze([
  "position",
  "rotation",
  "scale",
  "eulerOrder",
  "eulerConvention",
  "space",
  "representation",
  "reflected",
]);

const SOURCE_DESCRIPTOR_KEYS = Object.freeze(["kind", "geometryReference"]);

const SNAPSHOT_KEYS = Object.freeze([
  "workspaceId",
  "revision",
  "handedness",
  "upAxis",
  "lengthUnit",
  "angleUnit",
  "objects",
  "selectedIds",
  "activeId",
  "referenceInventoryComplete",
]);

const DESCRIPTOR_KEYS = Object.freeze([
  "id",
  "type",
  "contractVersion",
  "mode",
  "objectIds",
  "rows",
  "columns",
  "layers",
  "spacing",
  "axisMapping",
  "coordinateSpace",
  "preserveSource",
  "excludeOriginCell",
  "executionEnabled",
  "commitEnabled",
]);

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
  "commitEnabled",
]);

/* =========================================================
 * 4. IMMUTABILITY UTILITIES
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

function hasExactKeys(object, keys) {
  return (
    isPlainObject(object) &&
    Object.keys(object).length === keys.length &&
    keys.every((key) => hasOwn(object, key))
  );
}

function hasOnlyKeys(object, keys) {
  return (
    isPlainObject(object) &&
    Object.keys(object).every((key) => keys.includes(key))
  );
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

function sameIdentifierSet(first, second) {
  return (
    first.length === second.length &&
    equalData([...first].sort(), [...second].sort())
  );
}

function normalizeZero(value) {
  return Object.is(value, -0) ? 0 : value;
}

function normalizeNameKey(value) {
  return value.normalize("NFKC").trim().toLowerCase();
}

/* =========================================================
 * 5. VALIDATION REPORTS
 * ======================================================= */

export function createRectangularArrayIssue(code, path, message) {
  return Object.freeze({
    code,
    path,
    message,
    severity: "error",
  });
}

function result(issues = [], details = {}) {
  return freezeDeep({
    ...details,

    valid: issues.length === 0,

    complete: issues.length <= LIMITS.maximumIssues,

    issueCount: issues.length,

    issues: issues.slice(0, LIMITS.maximumIssues),

    executionEnabled: false,

    commitEnabled: false,

    workspaceMutated: false,

    geometryGenerated: false,
  });
}

function invalid(code, path, message) {
  return result([createRectangularArrayIssue(code, path, message)]);
}

export class RectangularArrayError extends Error {
  constructor(message, report) {
    super(message);

    this.name = "RectangularArrayError";

    this.report = report;

    this.issues = report?.issues ?? [];
  }
}

function assertValid(report, message) {
  if (report?.valid !== true || report?.complete === false) {
    throw new RectangularArrayError(message, report);
  }
}

function fail(code, path, message) {
  throw new RectangularArrayError(message, invalid(code, path, message));
}

function errorIssues(error, path) {
  if (Array.isArray(error?.issues) && error.issues.length > 0) {
    return error.issues;
  }

  return [
    createRectangularArrayIssue(
      CODE.INVALID_INPUT,
      path,
      error?.message ?? "Unknown array error.",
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
      commitEnabled: false,
    });
  } catch (error) {
    return freezeDeep({
      ok: false,
      value: null,
      issues: errorIssues(error, path),
      executionEnabled: false,
      commitEnabled: false,
    });
  }
}

/* =========================================================
 * 6. SERIALIZABLE PAYLOAD VALIDATION
 * ======================================================= */

export function validateRectangularArraySerializableData(value) {
  try {
    const report = validateSerializablePayload(value, {
      maximumDepth: LIMITS.maximumPayloadDepth,

      maximumNodes: LIMITS.maximumPayloadNodes,

      maximumBytes: LIMITS.maximumPayloadBytes,
    });

    if (report?.valid !== true || report?.complete === false) {
      return invalid(
        CODE.NON_SERIALIZABLE_PAYLOAD,
        "payload",
        "Payload is not valid bounded serializable data.",
      );
    }

    const serialized = JSON.stringify(value);

    if (typeof serialized !== "string") {
      return invalid(
        CODE.NON_SERIALIZABLE_PAYLOAD,
        "payload",
        "Payload cannot be serialized.",
      );
    }

    const byteLength = new TextEncoder().encode(serialized).byteLength;

    if (byteLength > LIMITS.maximumPayloadBytes) {
      return invalid(
        CODE.RESOURCE_LIMIT_EXCEEDED,
        "payload",
        "Payload exceeds the maximum byte limit.",
      );
    }

    return result([], {
      byteLength,
    });
  } catch (error) {
    return invalid(
      CODE.NON_SERIALIZABLE_PAYLOAD,
      "payload",
      error?.message ?? "Serialization failed.",
    );
  }
}

/* =========================================================
 * 7. IDENTIFIER, NAME AND REVISION VALIDATION
 * ======================================================= */

const RESERVED_IDENTIFIERS = new Set(["__proto__", "prototype", "constructor"]);

export function isRectangularArrayIdentifier(value) {
  return (
    typeof value === "string" &&
    value.length >= 1 &&
    value.length <= LIMITS.maximumIdentifierLength &&
    /^[A-Za-z0-9][A-Za-z0-9._:-]*$/u.test(value) &&
    !RESERVED_IDENTIFIERS.has(value.toLowerCase())
  );
}

export function isRectangularArrayRevision(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function hasRectangularArrayNameControlCharacters(value) {
  for (const character of value) {
    const codePoint = character.codePointAt(0);

    if (codePoint <= 0x1f || codePoint === 0x7f) {
      return true;
    }
  }

  return false;
}

export function isRectangularArrayObjectName(value) {
  return (
    typeof value === "string" &&
    value.trim().length > 0 &&
    value.length <= LIMITS.maximumNameLength &&
    !hasRectangularArrayNameControlCharacters(value)
  );
}

export function validateRectangularArrayIdentifier(value, path = "id") {
  return isRectangularArrayIdentifier(value)
    ? result()
    : invalid(CODE.INVALID_IDENTIFIER, path, "Invalid array identifier.");
}

export function validateRectangularArrayRevision(value, path = "revision") {
  return isRectangularArrayRevision(value)
    ? result()
    : invalid(CODE.INVALID_REVISION, path, "Invalid revision.");
}

function validateIdentifierList(
  values,
  { path = "ids", minimum = 0, maximum = LIMITS.maximumSelectionSize } = {},
) {
  const serializable = validateRectangularArraySerializableData(values);

  if (!serializable.valid) {
    return serializable;
  }

  if (
    !Array.isArray(values) ||
    values.length < minimum ||
    values.length > maximum
  ) {
    return invalid(
      CODE.RESOURCE_LIMIT_EXCEEDED,
      path,
      "Invalid identifier collection size.",
    );
  }

  const visited = new Set();
  const issues = [];

  for (let index = 0; index < values.length; index += 1) {
    const id = values[index];

    if (!isRectangularArrayIdentifier(id)) {
      issues.push(
        createRectangularArrayIssue(
          CODE.INVALID_IDENTIFIER,
          `${path}.${index}`,
          "Invalid identifier.",
        ),
      );
    } else if (visited.has(id)) {
      issues.push(
        createRectangularArrayIssue(
          CODE.DUPLICATE_IDENTIFIER,
          `${path}.${index}`,
          "Duplicate identifier.",
        ),
      );
    }

    visited.add(id);

    if (issues.length > LIMITS.maximumIssues) {
      break;
    }
  }

  return result(issues);
}

/* =========================================================
 * 8. NUMERIC AND VECTOR VALIDATION
 * ======================================================= */

function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

function isNumberInRange(value, minimum, maximum) {
  return isFiniteNumber(value) && value >= minimum && value <= maximum;
}

function isIntegerInRange(value, minimum, maximum) {
  return Number.isSafeInteger(value) && value >= minimum && value <= maximum;
}

function isVector3(value) {
  return (
    hasExactKeys(value, VECTOR_KEYS) &&
    VECTOR_KEYS.every((key) => isFiniteNumber(value[key]))
  );
}

export function validateRectangularArrayPosition(position) {
  if (!isVector3(position)) {
    return invalid(
      CODE.INVALID_TRANSFORM,
      "position",
      "Expected a finite XYZ position.",
    );
  }

  if (
    VECTOR_KEYS.some(
      (key) => Math.abs(position[key]) > LIMITS.maximumCoordinateMagnitude,
    )
  ) {
    return invalid(
      CODE.COORDINATE_LIMIT_EXCEEDED,
      "position",
      "Position exceeds coordinate magnitude limits.",
    );
  }

  return result();
}

export function validateRectangularArrayScale(scale) {
  if (
    !isVector3(scale) ||
    VECTOR_KEYS.some(
      (key) =>
        !isNumberInRange(scale[key], LIMITS.minimumScale, LIMITS.maximumScale),
    )
  ) {
    return invalid(
      CODE.INVALID_TRANSFORM,
      "scale",
      "Scale must contain bounded positive factors.",
    );
  }

  return result();
}

export function validateRectangularArrayRotation(rotation) {
  if (
    !isVector3(rotation) ||
    VECTOR_KEYS.some(
      (key) =>
        !isNumberInRange(
          rotation[key],
          LIMITS.minimumAngle,
          LIMITS.maximumAngle,
        ),
    )
  ) {
    return invalid(
      CODE.INVALID_TRANSFORM,
      "rotation",
      "Rotation must contain bounded radian values.",
    );
  }

  return result();
}

/* =========================================================
 * 9. ROW, COLUMN AND LAYER VALIDATION
 * ======================================================= */

export function validateRectangularArrayCounts(input) {
  const serializable = validateRectangularArraySerializableData(input);

  if (!serializable.valid) {
    return serializable;
  }

  if (!hasExactKeys(input, ["rows", "columns", "layers"])) {
    return invalid(
      CODE.INVALID_COUNT,
      "counts",
      "Expected rows, columns and layers.",
    );
  }

  const issues = [];

  const definitions = [
    ["rows", LIMITS.minimumRows, LIMITS.maximumRows],
    ["columns", LIMITS.minimumColumns, LIMITS.maximumColumns],
    ["layers", LIMITS.minimumLayers, LIMITS.maximumLayers],
  ];

  for (const [key, minimum, maximum] of definitions) {
    if (!isIntegerInRange(input[key], minimum, maximum)) {
      issues.push(
        createRectangularArrayIssue(
          CODE.INVALID_COUNT,
          key,
          `${key} must be an integer from ${minimum} to ${maximum}.`,
        ),
      );
    }
  }

  if (issues.length > 0) {
    return result(issues);
  }

  const totalCells = input.rows * input.columns * input.layers;

  if (!Number.isSafeInteger(totalCells) || totalCells <= 1) {
    return invalid(
      CODE.EMPTY_ARRAY,
      "counts",
      "Array must contain at least one non-origin cell.",
    );
  }

  if (totalCells - 1 > LIMITS.maximumGeneratedObjects) {
    return invalid(
      CODE.GENERATED_OBJECT_LIMIT_EXCEEDED,
      "counts",
      "Array exceeds the generated-object limit.",
    );
  }

  return result([], {
    totalCells,

    originCells: 1,

    copiesPerSource: totalCells - 1,
  });
}

/* =========================================================
 * 10. SPACING VALIDATION
 *
 * Positive spacing is required.
 * Negative spacing and zero spacing are unsupported.
 * ======================================================= */

export function validateRectangularArraySpacing(spacing) {
  const serializable = validateRectangularArraySerializableData(spacing);

  if (!serializable.valid) {
    return serializable;
  }

  if (
    !isVector3(spacing) ||
    VECTOR_KEYS.some(
      (key) =>
        !isNumberInRange(
          spacing[key],
          LIMITS.minimumSpacing,
          LIMITS.maximumSpacing,
        ),
    )
  ) {
    return invalid(
      CODE.INVALID_SPACING,
      "spacing",
      "XYZ spacing must contain bounded positive millimeter values.",
    );
  }

  return result();
}

/* =========================================================
 * 11. AXIS MAPPING VALIDATION
 *
 * Every dimension must map to a different axis.
 *
 * Default:
 * columns -> X
 * rows    -> Z
 * layers  -> Y
 * ======================================================= */

export function validateRectangularArrayAxisMapping(axisMapping) {
  const serializable = validateRectangularArraySerializableData(axisMapping);

  if (!serializable.valid) {
    return serializable;
  }

  if (!hasExactKeys(axisMapping, AXIS_MAPPING_KEYS)) {
    return invalid(
      CODE.INVALID_AXIS_MAPPING,
      "axisMapping",
      "Invalid rectangular array axis mapping.",
    );
  }

  const values = Object.values(axisMapping);

  if (
    values.some(
      (axis) => !Object.values(RECTANGULAR_ARRAY_AXIS).includes(axis),
    ) ||
    new Set(values).size !== 3
  ) {
    return invalid(
      CODE.INVALID_AXIS_MAPPING,
      "axisMapping",
      "Columns, rows and layers require distinct XYZ axes.",
    );
  }

  return result();
}

export function validateRectangularArrayCoordinateSpace(coordinateSpace) {
  return [COORDINATE_SPACE.WORLD, COORDINATE_SPACE.LOCAL].includes(
    coordinateSpace,
  )
    ? result()
    : invalid(
        CODE.INVALID_COORDINATE_SPACE,
        "coordinateSpace",
        "Unsupported coordinate space.",
      );
}

/* =========================================================
 * 12. GENERATED OBJECT BUDGET
 *
 * copies = sourceCount * (rows * columns * layers - 1)
 * ======================================================= */

export function validateRectangularArrayBudget(input) {
  const serializable = validateRectangularArraySerializableData(input);

  if (!serializable.valid) {
    return serializable;
  }

  if (
    !hasExactKeys(input, [
      "rows",
      "columns",
      "layers",
      "sourceCount",
      "existingObjectCount",
    ])
  ) {
    return invalid(CODE.INVALID_INPUT, "budget", "Invalid array budget input.");
  }

  const counts = validateRectangularArrayCounts({
    rows: input.rows,
    columns: input.columns,
    layers: input.layers,
  });

  if (!counts.valid) {
    return counts;
  }

  if (!isIntegerInRange(input.sourceCount, 1, LIMITS.maximumSelectionSize)) {
    return invalid(
      CODE.INVALID_SELECTION,
      "sourceCount",
      "Invalid source object count.",
    );
  }

  if (
    !isIntegerInRange(
      input.existingObjectCount,
      input.sourceCount,
      LIMITS.maximumWorkspaceObjects,
    )
  ) {
    return invalid(
      CODE.WORKSPACE_CAPACITY_EXCEEDED,
      "existingObjectCount",
      "Invalid workspace object capacity.",
    );
  }

  const generatedObjectCount = counts.copiesPerSource * input.sourceCount;

  const projectedObjectCount = input.existingObjectCount + generatedObjectCount;

  if (
    !Number.isSafeInteger(generatedObjectCount) ||
    generatedObjectCount > LIMITS.maximumGeneratedObjects
  ) {
    return invalid(
      CODE.GENERATED_OBJECT_LIMIT_EXCEEDED,
      "generatedObjectCount",
      "Combined source arrays exceed the copy limit.",
    );
  }

  if (projectedObjectCount > LIMITS.maximumWorkspaceObjects) {
    return invalid(
      CODE.WORKSPACE_CAPACITY_EXCEEDED,
      "projectedObjectCount",
      "Proposed copies exceed workspace capacity.",
    );
  }

  return result([], {
    totalCells: counts.totalCells,

    copiesPerSource: counts.copiesPerSource,

    sourceCount: input.sourceCount,

    existingObjectCount: input.existingObjectCount,

    generatedObjectCount,

    projectedObjectCount,

    preservedSourceCount: input.sourceCount,

    actualCreatedObjectCount: 0,
  });
}

/* =========================================================
 * 13. INTRINSIC EULER VALIDATION
 * ======================================================= */

export function validateRectangularArrayEulerOrder(order) {
  return RECTANGULAR_ARRAY_EULER_ORDERS.includes(order)
    ? result()
    : invalid(
        CODE.INVALID_EULER_ORDER,
        "eulerOrder",
        "Unsupported intrinsic Euler order.",
      );
}

/* =========================================================
 * 14. PURE AXIS ROTATION MATHEMATICS
 *
 * Right-handed active rotations.
 * Column-vector convention.
 * All angles are radians.
 * ======================================================= */

function rotateAroundAxis(vector, axis, angle) {
  const cosine = Math.cos(angle);

  const sine = Math.sin(angle);

  const { x, y, z } = vector;

  switch (axis) {
    case "X":
      return {
        x,

        y: y * cosine - z * sine,

        z: y * sine + z * cosine,
      };

    case "Y":
      return {
        x: x * cosine + z * sine,

        y,

        z: -x * sine + z * cosine,
      };

    case "Z":
      return {
        x: x * cosine - y * sine,

        y: x * sine + y * cosine,

        z,
      };

    default:
      fail(CODE.INVALID_AXIS_MAPPING, "axis", "Unsupported rotation axis.");
  }
}

/* =========================================================
 * 15. INTRINSIC EULER VECTOR ROTATION
 *
 * Intrinsic XYZ:
 *
 * R = Rx(x) * Ry(y) * Rz(z)
 *
 * For column vectors, the rightmost rotation
 * is applied first.
 *
 * Source scale does not affect grid spacing.
 * ======================================================= */

export function rotateRectangularArrayLocalVector(
  vector,
  rotation,
  eulerOrder,
) {
  assertValid(
    validateRectangularArraySerializableData({
      vector,
      rotation,
      eulerOrder,
    }),
    "Invalid local rotation input.",
  );

  if (!isVector3(vector)) {
    fail(CODE.INVALID_TRANSFORM, "vector", "Expected a finite XYZ vector.");
  }

  assertValid(
    validateRectangularArrayRotation(rotation),
    "Invalid source rotation.",
  );

  assertValid(
    validateRectangularArrayEulerOrder(eulerOrder),
    "Invalid Euler order.",
  );

  let transformed = {
    ...vector,
  };

  for (const axis of [...eulerOrder].reverse()) {
    transformed = rotateAroundAxis(
      transformed,
      axis,
      rotation[axis.toLowerCase()],
    );
  }

  if (!isVector3(transformed)) {
    fail(
      CODE.INVALID_TRANSFORM,
      "vector",
      "Rotation produced a non-finite vector.",
    );
  }

  return freezeDeep({
    x: normalizeZero(transformed.x),

    y: normalizeZero(transformed.y),

    z: normalizeZero(transformed.z),
  });
}

/* =========================================================
 * 16. DETACHED TRANSFORM VALIDATION
 *
 * Only root-level world-space TRS descriptors
 * with positive scales are supported.
 *
 * No shear, reflected affine matrices or
 * parent-relative transforms.
 * ======================================================= */

export function validateRectangularArrayTransform(transform) {
  const serializable = validateRectangularArraySerializableData(transform);

  if (!serializable.valid) {
    return serializable;
  }

  if (!hasExactKeys(transform, TRANSFORM_KEYS)) {
    return invalid(
      CODE.INVALID_TRANSFORM,
      "transform",
      "Invalid detached transform contract.",
    );
  }

  const issues = [];

  issues.push(
    ...validateRectangularArrayPosition(transform.position).issues,

    ...validateRectangularArrayRotation(transform.rotation).issues,

    ...validateRectangularArrayScale(transform.scale).issues,

    ...validateRectangularArrayEulerOrder(transform.eulerOrder).issues,
  );

  if (transform.eulerConvention !== RECTANGULAR_ARRAY_EULER_CONVENTION) {
    issues.push(
      createRectangularArrayIssue(
        CODE.UNSUPPORTED_EULER_CONVENTION,
        "transform.eulerConvention",
        "Only intrinsic Euler rotations are supported.",
      ),
    );
  }

  if (transform.space !== COORDINATE_SPACE.WORLD) {
    issues.push(
      createRectangularArrayIssue(
        CODE.PARENT_RELATIVE_TRANSFORM,
        "transform.space",
        "Source transform must use world coordinates.",
      ),
    );
  }

  if (transform.representation !== "trs") {
    issues.push(
      createRectangularArrayIssue(
        CODE.UNSUPPORTED_AFFINE_TRANSFORM,
        "transform.representation",
        "Only detached TRS transforms are supported.",
      ),
    );
  }

  if (transform.reflected !== false) {
    issues.push(
      createRectangularArrayIssue(
        CODE.UNSUPPORTED_REFLECTION,
        "transform.reflected",
        "Reflected transforms are unsupported.",
      ),
    );
  }

  if (issues.length === 0) {
    const upstream = validateTransform({
      position: transform.position,
      rotation: transform.rotation,
      scale: transform.scale,
    });

    if (upstream?.valid !== true) {
      issues.push(
        createRectangularArrayIssue(
          CODE.INCOMPATIBLE_CONTRACT,
          "transform",
          "Centralized transform validation failed.",
        ),
      );
    }
  }

  return result(issues);
}

/* =========================================================
 * 17. SOURCE OBJECT VALIDATION
 * ======================================================= */

export function validateRectangularArraySourceObject(object) {
  const serializable = validateRectangularArraySerializableData(object);

  if (!serializable.valid) {
    return serializable;
  }

  if (!hasExactKeys(object, SOURCE_KEYS)) {
    return invalid(
      CODE.INVALID_SOURCE_OBJECT,
      "object",
      "Invalid detached array source object.",
    );
  }

  const issues = [];

  issues.push(
    ...validateRectangularArrayIdentifier(object.id, "object.id").issues,

    ...validateRectangularArrayRevision(object.revision, "object.revision")
      .issues,
  );

  if (!isRectangularArrayObjectName(object.name)) {
    issues.push(
      createRectangularArrayIssue(
        CODE.INVALID_NAME,
        "object.name",
        "Invalid source object name.",
      ),
    );
  }

  for (const key of ["visible", "locked", "protected"]) {
    if (typeof object[key] !== "boolean") {
      issues.push(
        createRectangularArrayIssue(
          CODE.INVALID_SOURCE_OBJECT,
          `object.${key}`,
          "Explicit boolean protection flag required.",
        ),
      );
    }
  }

  if (
    object.parentId !== null &&
    !isRectangularArrayIdentifier(object.parentId)
  ) {
    issues.push(
      createRectangularArrayIssue(
        CODE.INVALID_IDENTIFIER,
        "object.parentId",
        "Invalid parent identifier.",
      ),
    );
  }

  if (object.parentId === object.id) {
    issues.push(
      createRectangularArrayIssue(
        CODE.INVALID_SOURCE_OBJECT,
        "object.parentId",
        "An object cannot be its own parent.",
      ),
    );
  }

  const dependencies = validateIdentifierList(object.dependencyIds, {
    path: "object.dependencyIds",
    maximum: 256,
  });

  const references = validateIdentifierList(object.referenceIds, {
    path: "object.referenceIds",
    maximum: 256,
  });

  issues.push(...dependencies.issues, ...references.issues);

  if (dependencies.valid && object.dependencyIds.includes(object.id)) {
    issues.push(
      createRectangularArrayIssue(
        CODE.UNSUPPORTED_DEPENDENCIES,
        "object.dependencyIds",
        "Self-dependencies are unsupported.",
      ),
    );
  }

  issues.push(...validateRectangularArrayTransform(object.transform).issues);

  if (
    !hasExactKeys(object.descriptor, SOURCE_DESCRIPTOR_KEYS) ||
    typeof object.descriptor.kind !== "string" ||
    object.descriptor.kind.trim().length === 0 ||
    object.descriptor.kind.length > 128 ||
    (object.descriptor.geometryReference !== null &&
      !isRectangularArrayIdentifier(object.descriptor.geometryReference))
  ) {
    issues.push(
      createRectangularArrayIssue(
        CODE.INVALID_SOURCE_OBJECT,
        "object.descriptor",
        "Expected a detached metadata descriptor.",
      ),
    );
  }

  return result(issues);
}

export function createRectangularArraySourceObject(input) {
  assertValid(
    validateRectangularArraySourceObject(input),
    "Invalid rectangular array source object.",
  );

  return immutableCopy(input);
}

export function tryCreateRectangularArraySourceObject(input) {
  return safeFactory(createRectangularArraySourceObject, input, "object");
}

/* =========================================================
 * 18. SOURCE OBJECT ELIGIBILITY
 * ======================================================= */

export function validateRectangularArraySourceEligibility(object) {
  const source = validateRectangularArraySourceObject(object);

  if (!source.valid) {
    return source;
  }

  const issues = [];

  if (object.locked) {
    issues.push(
      createRectangularArrayIssue(
        CODE.LOCKED_OBJECT,
        object.id,
        "Locked objects cannot be array sources.",
      ),
    );
  }

  if (!object.visible) {
    issues.push(
      createRectangularArrayIssue(
        CODE.HIDDEN_OBJECT,
        object.id,
        "Hidden objects cannot be array sources.",
      ),
    );
  }

  if (object.protected) {
    issues.push(
      createRectangularArrayIssue(
        CODE.PROTECTED_OBJECT,
        object.id,
        "Protected objects cannot be array sources.",
      ),
    );
  }

  if (object.parentId !== null) {
    issues.push(
      createRectangularArrayIssue(
        CODE.PARENT_RELATIVE_TRANSFORM,
        object.id,
        "Parented objects require a verified hierarchy adapter.",
      ),
    );
  }

  if (object.dependencyIds.length > 0 || object.referenceIds.length > 0) {
    issues.push(
      createRectangularArrayIssue(
        CODE.UNSUPPORTED_DEPENDENCIES,
        object.id,
        "Dependency and reference cloning are unsupported.",
      ),
    );
  }

  return result(issues);
}

/* =========================================================
 * 19. WORKSPACE SNAPSHOT VALIDATION
 * ======================================================= */

export function validateRectangularArrayWorkspaceSnapshot(snapshot) {
  const serializable = validateRectangularArraySerializableData(snapshot);

  if (!serializable.valid) {
    return serializable;
  }

  if (!hasExactKeys(snapshot, SNAPSHOT_KEYS)) {
    return invalid(
      CODE.INVALID_SNAPSHOT,
      "snapshot",
      "Invalid detached workspace snapshot.",
    );
  }

  const issues = [];

  issues.push(
    ...validateRectangularArrayIdentifier(
      snapshot.workspaceId,
      "snapshot.workspaceId",
    ).issues,

    ...validateRectangularArrayRevision(snapshot.revision, "snapshot.revision")
      .issues,
  );

  if (
    snapshot.handedness !== "right" ||
    snapshot.upAxis !== "Y" ||
    snapshot.lengthUnit !== "mm" ||
    snapshot.angleUnit !== "rad"
  ) {
    issues.push(
      createRectangularArrayIssue(
        CODE.INCOMPATIBLE_CONTRACT,
        "snapshot",
        "Expected right-handed Y-up coordinates, millimeters and radians.",
      ),
    );
  }

  if (snapshot.referenceInventoryComplete !== true) {
    issues.push(
      createRectangularArrayIssue(
        CODE.UNSUPPORTED_DEPENDENCIES,
        "snapshot.referenceInventoryComplete",
        "A complete reference inventory assertion is required.",
      ),
    );
  }

  if (
    !Array.isArray(snapshot.objects) ||
    snapshot.objects.length > LIMITS.maximumWorkspaceObjects
  ) {
    return invalid(
      CODE.WORKSPACE_CAPACITY_EXCEEDED,
      "snapshot.objects",
      "Invalid workspace object collection.",
    );
  }

  const ids = new Set();

  for (let index = 0; index < snapshot.objects.length; index += 1) {
    const object = snapshot.objects[index];

    const report = validateRectangularArraySourceObject(object);

    if (!report.valid) {
      issues.push(
        ...report.issues.map((issue) =>
          createRectangularArrayIssue(
            issue.code,
            `objects.${index}.${issue.path}`,
            issue.message,
          ),
        ),
      );
    } else {
      if (ids.has(object.id)) {
        issues.push(
          createRectangularArrayIssue(
            CODE.DUPLICATE_IDENTIFIER,
            `objects.${index}.id`,
            "Duplicate workspace object identifier.",
          ),
        );
      }

      ids.add(object.id);
    }

    if (issues.length > LIMITS.maximumIssues) {
      return result(issues);
    }
  }

  const selection = validateIdentifierList(snapshot.selectedIds, {
    path: "snapshot.selectedIds",
  });

  issues.push(...selection.issues);

  if (selection.valid) {
    for (const id of snapshot.selectedIds) {
      if (!ids.has(id)) {
        issues.push(
          createRectangularArrayIssue(
            CODE.INVALID_SELECTION,
            "snapshot.selectedIds",
            `Stale selected object: ${id}.`,
          ),
        );
      }
    }
  }

  if (
    snapshot.activeId !== null &&
    (!isRectangularArrayIdentifier(snapshot.activeId) ||
      !ids.has(snapshot.activeId) ||
      !selection.valid ||
      !snapshot.selectedIds.includes(snapshot.activeId))
  ) {
    issues.push(
      createRectangularArrayIssue(
        CODE.INVALID_SELECTION,
        "snapshot.activeId",
        "Invalid or stale active object.",
      ),
    );
  }

  if (issues.length > 0) {
    return result(issues);
  }

  const objectMap = new Map(
    snapshot.objects.map((object) => [object.id, object]),
  );

  for (const object of snapshot.objects) {
    if (object.parentId !== null && !objectMap.has(object.parentId)) {
      issues.push(
        createRectangularArrayIssue(
          CODE.INVALID_SOURCE_OBJECT,
          object.id,
          "Parent object does not exist.",
        ),
      );
    }

    for (const dependencyId of object.dependencyIds) {
      if (!objectMap.has(dependencyId)) {
        issues.push(
          createRectangularArrayIssue(
            CODE.UNSUPPORTED_DEPENDENCIES,
            object.id,
            "Dependency object does not exist.",
          ),
        );
      }
    }

    if (issues.length > LIMITS.maximumIssues) {
      return result(issues);
    }
  }

  return result(issues);
}

export function createRectangularArrayWorkspaceSnapshot(input) {
  assertValid(
    validateRectangularArrayWorkspaceSnapshot(input),
    "Invalid rectangular array workspace snapshot.",
  );

  return immutableCopy(input);
}

/* =========================================================
 * 20. SELECTION VALIDATION
 * ======================================================= */

export function validateRectangularArraySelection(objectIds) {
  return validateIdentifierList(objectIds, {
    path: "objectIds",

    minimum: 1,

    maximum: LIMITS.maximumSelectionSize,
  });
}

/* =========================================================
 * 21. IMMUTABLE ARRAY DESCRIPTOR VALIDATION
 * ======================================================= */

export function validateRectangularArrayDescriptor(descriptor) {
  const serializable = validateRectangularArraySerializableData(descriptor);

  if (!serializable.valid) {
    return serializable;
  }

  if (!hasExactKeys(descriptor, DESCRIPTOR_KEYS)) {
    return invalid(
      CODE.INVALID_INPUT,
      "descriptor",
      "Invalid rectangular array descriptor.",
    );
  }

  const issues = [];

  issues.push(
    ...validateRectangularArrayIdentifier(descriptor.id, "descriptor.id")
      .issues,

    ...validateRectangularArraySelection(descriptor.objectIds).issues,

    ...validateRectangularArrayCounts({
      rows: descriptor.rows,

      columns: descriptor.columns,

      layers: descriptor.layers,
    }).issues,

    ...validateRectangularArraySpacing(descriptor.spacing).issues,

    ...validateRectangularArrayAxisMapping(descriptor.axisMapping).issues,

    ...validateRectangularArrayCoordinateSpace(descriptor.coordinateSpace)
      .issues,
  );

  if (
    descriptor.type !== RECTANGULAR_ARRAY_COMMAND_ID ||
    descriptor.contractVersion !== RECTANGULAR_ARRAY_CONTRACT_VERSION ||
    descriptor.mode !== RECTANGULAR_ARRAY_MODE ||
    descriptor.preserveSource !== true ||
    descriptor.excludeOriginCell !== true ||
    descriptor.executionEnabled !== false ||
    descriptor.commitEnabled !== false
  ) {
    issues.push(
      createRectangularArrayIssue(
        CODE.INCOMPATIBLE_CONTRACT,
        "descriptor",
        "Array descriptor violates preview-only restrictions.",
      ),
    );
  }

  if (issues.length === 0) {
    const count =
      descriptor.objectIds.length *
      (descriptor.rows * descriptor.columns * descriptor.layers - 1);

    if (count > LIMITS.maximumGeneratedObjects) {
      issues.push(
        createRectangularArrayIssue(
          CODE.GENERATED_OBJECT_LIMIT_EXCEEDED,
          "descriptor",
          "Combined array exceeds the generated-object limit.",
        ),
      );
    }
  }

  return result(issues);
}

/* =========================================================
 * 22. ARRAY DESCRIPTOR FACTORY
 * ======================================================= */

export function createRectangularArrayDescriptor(input) {
  assertValid(
    validateRectangularArraySerializableData(input),
    "Invalid array descriptor input.",
  );

  if (
    !hasOnlyKeys(input, [
      "id",
      "objectIds",
      "rows",
      "columns",
      "layers",
      "spacing",
      "axisMapping",
      "coordinateSpace",
    ])
  ) {
    fail(
      CODE.INVALID_INPUT,
      "descriptor",
      "Unsupported array descriptor properties.",
    );
  }

  const descriptor = {
    id: input.id,

    type: RECTANGULAR_ARRAY_COMMAND_ID,

    contractVersion: RECTANGULAR_ARRAY_CONTRACT_VERSION,

    mode: RECTANGULAR_ARRAY_MODE,

    objectIds: input.objectIds,

    rows: input.rows ?? RECTANGULAR_ARRAY_DEFAULTS.rows,

    columns: input.columns ?? RECTANGULAR_ARRAY_DEFAULTS.columns,

    layers: input.layers ?? RECTANGULAR_ARRAY_DEFAULTS.layers,

    spacing: input.spacing ?? RECTANGULAR_ARRAY_DEFAULTS.spacing,

    axisMapping: input.axisMapping ?? RECTANGULAR_ARRAY_AXIS_MAPPING,

    coordinateSpace:
      input.coordinateSpace ?? RECTANGULAR_ARRAY_DEFAULTS.coordinateSpace,

    preserveSource: true,

    excludeOriginCell: true,

    executionEnabled: false,

    commitEnabled: false,
  };

  assertValid(
    validateRectangularArrayDescriptor(descriptor),
    "Invalid canonical rectangular array descriptor.",
  );

  return immutableCopy(descriptor);
}

export function tryCreateRectangularArrayDescriptor(input) {
  return safeFactory(createRectangularArrayDescriptor, input, "descriptor");
}

/* =========================================================
 * 23. ARRAY SOURCE SAFETY
 * ======================================================= */

export function validateRectangularArraySources(descriptor, snapshot) {
  const descriptorReport = validateRectangularArrayDescriptor(descriptor);

  if (!descriptorReport.valid) {
    return descriptorReport;
  }

  const snapshotReport = validateRectangularArrayWorkspaceSnapshot(snapshot);

  if (!snapshotReport.valid) {
    return snapshotReport;
  }

  const issues = [];

  if (!sameIdentifierSet(descriptor.objectIds, snapshot.selectedIds)) {
    issues.push(
      createRectangularArrayIssue(
        CODE.INVALID_SELECTION,
        "descriptor.objectIds",
        "Array sources must match the current selection.",
      ),
    );
  }

  const objectMap = new Map(
    snapshot.objects.map((object) => [object.id, object]),
  );

  const sourceIds = new Set(descriptor.objectIds);

  for (const id of descriptor.objectIds) {
    const object = objectMap.get(id);

    if (!object) {
      issues.push(
        createRectangularArrayIssue(
          CODE.OBJECT_NOT_FOUND,
          id,
          "Array source object does not exist.",
        ),
      );

      continue;
    }

    issues.push(...validateRectangularArraySourceEligibility(object).issues);

    if (issues.length > LIMITS.maximumIssues) {
      return result(issues);
    }
  }

  /*
   * Do not silently clone object hierarchies
   * or objects with incoming dependencies.
   */

  for (const object of snapshot.objects) {
    if (object.parentId !== null && sourceIds.has(object.parentId)) {
      issues.push(
        createRectangularArrayIssue(
          CODE.UNSUPPORTED_DEPENDENCIES,
          object.id,
          "Array source has child objects.",
        ),
      );
    }

    if (object.dependencyIds.some((id) => sourceIds.has(id))) {
      issues.push(
        createRectangularArrayIssue(
          CODE.UNSUPPORTED_DEPENDENCIES,
          object.id,
          "Array source has dependent objects.",
        ),
      );
    }

    if (issues.length > LIMITS.maximumIssues) {
      return result(issues);
    }
  }

  const budget = validateRectangularArrayBudget({
    rows: descriptor.rows,

    columns: descriptor.columns,

    layers: descriptor.layers,

    sourceCount: descriptor.objectIds.length,

    existingObjectCount: snapshot.objects.length,
  });

  issues.push(...budget.issues);

  return result(issues, {
    budget,
  });
}

/* =========================================================
 * 24. GRID CELL VALIDATION
 * ======================================================= */

export function validateRectangularArrayCell(cell, descriptor) {
  const descriptorReport = validateRectangularArrayDescriptor(descriptor);

  if (!descriptorReport.valid) {
    return descriptorReport;
  }

  const serializable = validateRectangularArraySerializableData(cell);

  if (!serializable.valid) {
    return serializable;
  }

  if (
    !hasExactKeys(cell, ["row", "column", "layer"]) ||
    !isIntegerInRange(cell.row, 0, descriptor.rows - 1) ||
    !isIntegerInRange(cell.column, 0, descriptor.columns - 1) ||
    !isIntegerInRange(cell.layer, 0, descriptor.layers - 1)
  ) {
    return invalid(
      CODE.INVALID_COUNT,
      "cell",
      "Grid cell is outside the array dimensions.",
    );
  }

  return result();
}

export function isRectangularArrayOriginCell(cell) {
  return cell?.row === 0 && cell?.column === 0 && cell?.layer === 0;
}

/* =========================================================
 * 25. DETERMINISTIC GRID CELL GENERATION
 *
 * Ordering:
 * layer -> row -> column
 *
 * Origin cell (0, 0, 0) is excluded.
 * ======================================================= */

function buildGridCells(descriptor) {
  const cells = [];

  for (let layer = 0; layer < descriptor.layers; layer += 1) {
    for (let row = 0; row < descriptor.rows; row += 1) {
      for (let column = 0; column < descriptor.columns; column += 1) {
        if (row === 0 && column === 0 && layer === 0) {
          continue;
        }

        cells.push({
          row,
          column,
          layer,
        });
      }
    }
  }

  return freezeDeep(cells);
}

export function createRectangularArrayCells(descriptor) {
  assertValid(
    validateRectangularArrayDescriptor(descriptor),
    "Cannot generate invalid array cells.",
  );

  return buildGridCells(descriptor);
}

/* =========================================================
 * 26. GRID CELL OFFSET CALCULATION
 *
 * Spacing is associated with the mapped axis.
 * ======================================================= */

function buildGridOffset(cell, descriptor) {
  const offset = {
    x: 0,
    y: 0,
    z: 0,
  };

  const columnAxis = descriptor.axisMapping.columns.toLowerCase();

  const rowAxis = descriptor.axisMapping.rows.toLowerCase();

  const layerAxis = descriptor.axisMapping.layers.toLowerCase();

  offset[columnAxis] = cell.column * descriptor.spacing[columnAxis];

  offset[rowAxis] = cell.row * descriptor.spacing[rowAxis];

  offset[layerAxis] = cell.layer * descriptor.spacing[layerAxis];

  if (!isVector3(offset)) {
    fail(CODE.INVALID_TRANSFORM, "offset", "Grid offset is non-finite.");
  }

  return freezeDeep(offset);
}

export function calculateRectangularArrayGridOffset(cell, descriptor) {
  assertValid(
    validateRectangularArrayCell(cell, descriptor),
    "Invalid rectangular array grid cell.",
  );

  return buildGridOffset(cell, descriptor);
}

/* =========================================================
 * 27. WORLD AND LOCAL POSITION CALCULATION
 *
 * World:
 * target = source.position + gridOffset
 *
 * Local:
 * target = source.position + R * gridOffset
 *
 * Local axes use source rotation only.
 * Nonuniform scale does not modify spacing.
 * ======================================================= */

function buildWorldOffset(cell, descriptor, source) {
  const offset = buildGridOffset(cell, descriptor);

  if (descriptor.coordinateSpace === COORDINATE_SPACE.WORLD) {
    return offset;
  }

  return rotateRectangularArrayLocalVector(
    offset,

    source.transform.rotation,

    source.transform.eulerOrder,
  );
}

function buildCopyPosition(cell, descriptor, source) {
  const offset = buildWorldOffset(cell, descriptor, source);

  const position = {
    x: normalizeZero(source.transform.position.x + offset.x),

    y: normalizeZero(source.transform.position.y + offset.y),

    z: normalizeZero(source.transform.position.z + offset.z),
  };

  assertValid(
    validateRectangularArrayPosition(position),
    "Proposed array position exceeds permitted limits.",
  );

  return freezeDeep(position);
}

export function calculateRectangularArrayWorldOffset(cell, descriptor, source) {
  assertValid(
    validateRectangularArrayCell(cell, descriptor),
    "Invalid array grid cell.",
  );

  assertValid(
    validateRectangularArraySourceEligibility(source),
    "Invalid array source object.",
  );

  return buildWorldOffset(cell, descriptor, source);
}

export function calculateRectangularArrayPosition(cell, descriptor, source) {
  assertValid(
    validateRectangularArrayCell(cell, descriptor),
    "Invalid array grid cell.",
  );

  assertValid(
    validateRectangularArraySourceEligibility(source),
    "Invalid array source object.",
  );

  return buildCopyPosition(cell, descriptor, source);
}

/* =========================================================
 * 28. DETERMINISTIC COPY IDENTIFIERS
 *
 * Length-prefixed identifiers avoid ambiguous
 * concatenation between command and source IDs.
 *
 * Overlength identifiers are rejected rather than
 * silently truncated or hashed.
 * ======================================================= */

function buildCopyIdentifier(commandId, sourceId, cell) {
  const id = [
    "ra",

    `${commandId.length}:${commandId}`,

    `${sourceId.length}:${sourceId}`,

    `l${cell.layer}`,

    `r${cell.row}`,

    `c${cell.column}`,
  ].join(":");

  if (!isRectangularArrayIdentifier(id)) {
    fail(
      CODE.INVALID_IDENTIFIER,
      "copy.id",
      "Generated identifier exceeds the identifier contract.",
    );
  }

  return id;
}

export function createRectangularArrayCopyIdentifier(
  descriptor,
  sourceId,
  cell,
) {
  assertValid(
    validateRectangularArrayCell(cell, descriptor),
    "Invalid identifier grid cell.",
  );

  assertValid(
    validateRectangularArrayIdentifier(sourceId, "sourceId"),
    "Invalid source identifier.",
  );

  if (!descriptor.objectIds.includes(sourceId)) {
    fail(
      CODE.INVALID_SELECTION,
      "sourceId",
      "Source identifier is not part of the array.",
    );
  }

  if (isRectangularArrayOriginCell(cell)) {
    fail(
      CODE.DUPLICATE_CELL,
      "cell",
      "The source origin cell cannot generate a copy.",
    );
  }

  return buildCopyIdentifier(descriptor.id, sourceId, cell);
}

/* =========================================================
 * 29. DETERMINISTIC COPY NAMING
 *
 * Display names use one-based row, column and
 * layer numbering.
 *
 * Existing names are compared case-insensitively.
 * ======================================================= */

function buildCopyName(sourceName, cell) {
  const suffix =
    ` Array L${cell.layer + 1}` + ` R${cell.row + 1}` + ` C${cell.column + 1}`;

  const availableLength = LIMITS.maximumNameLength - suffix.length;

  if (availableLength < 1) {
    fail(
      CODE.INVALID_NAME,
      "copy.name",
      "Array name suffix exceeds the name limit.",
    );
  }

  let base = "";

  for (const character of sourceName.trim()) {
    if (base.length + character.length > availableLength) {
      break;
    }

    base += character;
  }

  const name = base.trimEnd() + suffix;

  if (base.trim().length === 0 || !isRectangularArrayObjectName(name)) {
    fail(CODE.INVALID_NAME, "copy.name", "Generated copy name is invalid.");
  }

  return name;
}

export function createRectangularArrayCopyName(sourceName, cell, descriptor) {
  assertValid(
    validateRectangularArrayCell(cell, descriptor),
    "Invalid copy naming cell.",
  );

  if (!isRectangularArrayObjectName(sourceName)) {
    fail(CODE.INVALID_NAME, "sourceName", "Invalid source object name.");
  }

  if (isRectangularArrayOriginCell(cell)) {
    fail(
      CODE.DUPLICATE_CELL,
      "cell",
      "Origin cell cannot generate a copy name.",
    );
  }

  return buildCopyName(sourceName, cell);
}

/* =========================================================
 * 30. IMMUTABLE COPY TRANSFORM
 *
 * Rotation, scale and Euler convention are
 * preserved exactly.
 * ======================================================= */

function buildCopyTransform(cell, descriptor, source) {
  const transform = {
    ...cloneData(source.transform),

    position: buildCopyPosition(cell, descriptor, source),
  };

  assertValid(
    validateRectangularArrayTransform(transform),
    "Invalid proposed copy transform.",
  );

  return freezeDeep(transform);
}

export function createRectangularArrayCopyTransform(cell, descriptor, source) {
  assertValid(
    validateRectangularArrayCell(cell, descriptor),
    "Invalid copy transform cell.",
  );

  assertValid(
    validateRectangularArraySourceEligibility(source),
    "Invalid copy source.",
  );

  if (isRectangularArrayOriginCell(cell)) {
    fail(CODE.DUPLICATE_CELL, "cell", "Origin cell cannot generate a copy.");
  }

  return buildCopyTransform(cell, descriptor, source);
}

/* =========================================================
 * 31. REVISION BASELINE
 * ======================================================= */

function getExpectedObjectRevisions(descriptor, snapshot) {
  const objectMap = new Map(
    snapshot.objects.map((object) => [object.id, object]),
  );

  return descriptor.objectIds.map((objectId) => ({
    objectId,

    revision: objectMap.get(objectId).revision,
  }));
}

/* =========================================================
 * 32. REVISION-PROTECTED REQUEST FACTORY
 * ======================================================= */

export function createRectangularArrayRequest(input) {
  assertValid(
    validateRectangularArraySerializableData(input),
    "Invalid array request input.",
  );

  if (!hasExactKeys(input, ["requestId", "descriptor", "snapshot"])) {
    fail(CODE.INVALID_REQUEST, "request", "Invalid array request structure.");
  }

  const { requestId, descriptor, snapshot } = input;

  assertValid(
    validateRectangularArrayIdentifier(requestId, "requestId"),
    "Invalid request identifier.",
  );

  assertValid(
    validateRectangularArraySources(descriptor, snapshot),
    "Array source validation failed.",
  );

  const request = {
    requestId,
    descriptor,

    workspaceId: snapshot.workspaceId,

    expectedWorkspaceRevision: snapshot.revision,

    expectedObjectRevisions: getExpectedObjectRevisions(descriptor, snapshot),

    baseline: immutableCopy(snapshot),

    contractVersion: RECTANGULAR_ARRAY_CONTRACT_VERSION,

    mode: RECTANGULAR_ARRAY_MODE,

    executionEnabled: false,

    commitEnabled: false,
  };

  assertValid(
    validateRectangularArrayRequest(request, snapshot),
    "Invalid canonical array request.",
  );

  return immutableCopy(request);
}

export function tryCreateRectangularArrayRequest(input) {
  return safeFactory(createRectangularArrayRequest, input, "request");
}

/* =========================================================
 * 33. REQUEST VALIDATION AND STALE SNAPSHOT DETECTION
 * ======================================================= */

export function validateRectangularArrayRequest(request, snapshot) {
  const serializable = validateRectangularArraySerializableData(request);

  if (!serializable.valid) {
    return serializable;
  }

  if (!hasExactKeys(request, REQUEST_KEYS)) {
    return invalid(
      CODE.INVALID_REQUEST,
      "request",
      "Invalid array request structure.",
    );
  }

  const sourceReport = validateRectangularArraySources(
    request.descriptor,
    snapshot,
  );

  if (!sourceReport.valid) {
    return sourceReport;
  }

  const issues = [];

  issues.push(
    ...validateRectangularArrayIdentifier(
      request.requestId,
      "request.requestId",
    ).issues,
  );

  if (
    request.contractVersion !== RECTANGULAR_ARRAY_CONTRACT_VERSION ||
    request.mode !== RECTANGULAR_ARRAY_MODE ||
    request.executionEnabled !== false ||
    request.commitEnabled !== false
  ) {
    issues.push(
      createRectangularArrayIssue(
        CODE.INCOMPATIBLE_CONTRACT,
        "request",
        "Array request violates preview-only restrictions.",
      ),
    );
  }

  if (
    request.workspaceId !== snapshot.workspaceId ||
    !isRectangularArrayRevision(request.expectedWorkspaceRevision) ||
    request.expectedWorkspaceRevision !== snapshot.revision
  ) {
    issues.push(
      createRectangularArrayIssue(
        CODE.STALE_REVISION,
        "request.expectedWorkspaceRevision",
        "Workspace identity or revision has changed.",
      ),
    );
  }

  if (!equalData(request.baseline, snapshot)) {
    issues.push(
      createRectangularArrayIssue(
        CODE.STALE_SNAPSHOT,
        "request.baseline",
        "Workspace content changed after request creation.",
      ),
    );
  }

  const expectedObjectRevisions = getExpectedObjectRevisions(
    request.descriptor,
    snapshot,
  );

  if (!equalData(request.expectedObjectRevisions, expectedObjectRevisions)) {
    issues.push(
      createRectangularArrayIssue(
        CODE.STALE_REVISION,
        "request.expectedObjectRevisions",
        "Source object revisions have changed.",
      ),
    );
  }

  return result(issues, {
    budget: sourceReport.budget,
  });
}

/* =========================================================
 * 34. IMMUTABLE SOURCE PRESERVATION ENTRY
 * ======================================================= */

function buildSourceEntry(source) {
  return freezeDeep({
    sourceObjectId: source.id,

    expectedObjectRevision: source.revision,

    source: immutableCopy(source),

    proposedAction: "preserve",

    sourcePreserved: true,

    sourceModified: false,

    geometryCloned: false,

    committed: false,
  });
}

/* =========================================================
 * 35. IMMUTABLE PROPOSED COPY ENTRY
 *
 * A copy entry is not a registered workspace object.
 *
 * geometryReference is informational metadata only.
 * No native geometry ownership is transferred.
 * ======================================================= */

function buildCopyEntry(request, source, cell) {
  const descriptor = request.descriptor;

  const id = buildCopyIdentifier(descriptor.id, source.id, cell);

  const name = buildCopyName(source.name, cell);

  const transform = buildCopyTransform(cell, descriptor, source);

  return freezeDeep({
    id,
    name,

    sourceObjectId: source.id,

    expectedSourceRevision: source.revision,

    cell: immutableCopy(cell),

    coordinateSpace: descriptor.coordinateSpace,

    gridOffset: buildGridOffset(cell, descriptor),

    worldOffset: buildWorldOffset(cell, descriptor, source),

    transform,

    descriptor: {
      kind: source.descriptor.kind,

      sourceGeometryReference: source.descriptor.geometryReference,

      referenceOnly: true,

      nativeGeometryOwnership: false,
    },

    proposedAction: "create-copy",

    proposedRevision: 0,

    visible: true,

    locked: false,

    protected: false,

    parentId: null,

    dependencyIds: [],

    referenceIds: [],

    sourcePreserved: true,

    rotationPreserved: true,

    scalePreserved: true,

    descriptorOnly: true,

    actualObjectCreated: false,

    geometryCloned: false,

    geometryGenerated: false,

    committed: false,

    executionEnabled: false,
  });
}

/* =========================================================
 * 36. COLLISION PROTECTION
 *
 * Reject the complete proposal when any generated
 * identifier or normalized name already exists.
 *
 * No random IDs or automatic renaming.
 * ======================================================= */

function createCollisionRegistry(snapshot) {
  return {
    identifiers: new Set(snapshot.objects.map((object) => object.id)),

    names: new Set(
      snapshot.objects.map((object) => normalizeNameKey(object.name)),
    ),
  };
}

function registerProposedCopy(copy, registry) {
  if (registry.identifiers.has(copy.id)) {
    fail(
      CODE.IDENTIFIER_COLLISION,
      "copy.id",
      `Generated identifier already exists: ${copy.id}.`,
    );
  }

  const nameKey = normalizeNameKey(copy.name);

  if (registry.names.has(nameKey)) {
    fail(
      CODE.NAME_COLLISION,
      "copy.name",
      `Generated object name already exists: ${copy.name}.`,
    );
  }

  registry.identifiers.add(copy.id);

  registry.names.add(nameKey);
}

/* =========================================================
 * 37. SELECTION PRESERVATION PROPOSAL
 *
 * Existing source selection remains unchanged.
 * Generated copies are not automatically selected.
 * ======================================================= */

function buildSelectionProposal(snapshot) {
  return freezeDeep({
    before: {
      selectedIds: [...snapshot.selectedIds],

      activeId: snapshot.activeId,
    },

    proposed: {
      selectedIds: [...snapshot.selectedIds],

      activeId: snapshot.activeId,
    },

    selectionPreserved: true,

    copiesAutomaticallySelected: false,

    committed: false,

    workspaceMutated: false,
  });
}

/* =========================================================
 * 38. DISABLED UNDO AND REDO METADATA
 * ======================================================= */

function buildHistoryMetadata(request, copies, selection) {
  return freezeDeep({
    commandId: request.descriptor.id,

    commandType: RECTANGULAR_ARRAY_COMMAND_ID,

    requestId: request.requestId,

    workspaceId: request.workspaceId,

    baseWorkspaceRevision: request.expectedWorkspaceRevision,

    sourceObjectIds: [...request.descriptor.objectIds],

    proposedCopyIds: copies.map((copy) => copy.id),

    previousSelection: immutableCopy(selection.before),

    proposedSelection: immutableCopy(selection.proposed),

    atomic: true,

    recordable: false,

    committed: false,

    undoEnabled: false,

    redoEnabled: false,

    undo: [],

    redo: [],

    undoIntent: "remove-future-array-copies",

    redoIntent: "restore-future-array-copies",

    nativeGeometryStored: false,

    geometryBackupCreated: false,

    executionEnabled: false,

    reason: "Array execution and command history remain disabled.",
  });
}

/* =========================================================
 * 39. INVALID ATOMIC PROPOSAL
 * ======================================================= */

function createInvalidProposal(requestId, issues) {
  return freezeDeep({
    requestId: isRectangularArrayIdentifier(requestId) ? requestId : null,

    status: RECTANGULAR_ARRAY_STATUS.INVALID,

    valid: false,

    atomic: true,

    sourceEntries: [],

    copyEntries: [],

    proposedCopyCount: 0,

    actualCreatedObjectCount: 0,

    selection: null,

    history: null,

    issues: issues.slice(0, LIMITS.maximumIssues),

    committed: false,

    executionEnabled: false,

    commitEnabled: false,

    workspaceMutated: false,

    geometryCloned: false,

    geometryGenerated: false,
  });
}

/* =========================================================
 * 40. ATOMIC ARRAY PROPOSAL CONSTRUCTION
 *
 * Source order is preserved.
 *
 * For each source:
 * layer -> row -> column.
 *
 * Any invalid copy rejects the complete batch.
 * ======================================================= */

function buildAtomicProposal(request, snapshot) {
  const descriptor = request.descriptor;

  const budget = validateRectangularArrayBudget({
    rows: descriptor.rows,

    columns: descriptor.columns,

    layers: descriptor.layers,

    sourceCount: descriptor.objectIds.length,

    existingObjectCount: snapshot.objects.length,
  });

  assertValid(budget, "Rectangular array resource budget exceeded.");

  const objectMap = new Map(
    snapshot.objects.map((object) => [object.id, object]),
  );

  const cells = buildGridCells(descriptor);

  const collisionRegistry = createCollisionRegistry(snapshot);

  const sourceEntries = [];

  const copyEntries = [];

  for (const sourceId of descriptor.objectIds) {
    const source = objectMap.get(sourceId);

    sourceEntries.push(buildSourceEntry(source));

    for (const cell of cells) {
      const copy = buildCopyEntry(request, source, cell);

      registerProposedCopy(copy, collisionRegistry);

      copyEntries.push(copy);
    }
  }

  if (
    copyEntries.length !== budget.generatedObjectCount ||
    sourceEntries.length !== budget.sourceCount
  ) {
    fail(
      CODE.INVALID_PROPOSAL,
      "proposal",
      "Atomic array batch is incomplete.",
    );
  }

  const selection = buildSelectionProposal(snapshot);

  return freezeDeep({
    requestId: request.requestId,

    commandId: descriptor.id,

    commandType: RECTANGULAR_ARRAY_COMMAND_ID,

    workspaceId: request.workspaceId,

    expectedWorkspaceRevision: request.expectedWorkspaceRevision,

    contractVersion: RECTANGULAR_ARRAY_CONTRACT_VERSION,

    mode: RECTANGULAR_ARRAY_MODE,

    status: RECTANGULAR_ARRAY_STATUS.READY,

    valid: true,

    atomic: true,

    rows: descriptor.rows,

    columns: descriptor.columns,

    layers: descriptor.layers,

    spacing: immutableCopy(descriptor.spacing),

    axisMapping: immutableCopy(descriptor.axisMapping),

    coordinateSpace: descriptor.coordinateSpace,

    totalCellsPerSource: budget.totalCells,

    copiesPerSource: budget.copiesPerSource,

    existingObjectCount: budget.existingObjectCount,

    preservedSourceCount: sourceEntries.length,

    proposedCopyCount: copyEntries.length,

    projectedObjectCount: budget.projectedObjectCount,

    actualCreatedObjectCount: 0,

    sourceEntries,

    copyEntries,

    selection,

    history: buildHistoryMetadata(request, copyEntries, selection),

    originCellsExcluded: sourceEntries.length,

    sourcesPreserved: true,

    rotationPreserved: true,

    scalePreserved: true,

    overlapValidationPerformed: false,

    geometryCloned: false,

    geometryGenerated: false,

    committed: false,

    executionEnabled: false,

    commitEnabled: false,

    workspaceMutated: false,

    issues: [],
  });
}

/* =========================================================
 * 41. ATOMIC BATCH VALIDATION
 *
 * Reconstruct the expected deterministic proposal.
 *
 * Reject missing, additional or modified copies,
 * source mutations, duplicate cells and tampered
 * history or execution flags.
 * ======================================================= */

export function validateRectangularArrayBatchProposal(
  proposal,
  request,
  snapshot,
) {
  const requestReport = validateRectangularArrayRequest(request, snapshot);

  if (!requestReport.valid) {
    return requestReport;
  }

  const serializable = validateRectangularArraySerializableData(proposal);

  if (!serializable.valid) {
    return serializable;
  }

  if (
    !isPlainObject(proposal) ||
    !Array.isArray(proposal.sourceEntries) ||
    !Array.isArray(proposal.copyEntries) ||
    proposal.sourceEntries.length > LIMITS.maximumSelectionSize ||
    proposal.copyEntries.length > LIMITS.maximumGeneratedObjects
  ) {
    return invalid(
      CODE.INVALID_PROPOSAL,
      "proposal",
      "Invalid atomic array proposal structure.",
    );
  }

  if (
    proposal.valid !== true ||
    proposal.atomic !== true ||
    proposal.committed !== false ||
    proposal.executionEnabled !== false ||
    proposal.commitEnabled !== false ||
    proposal.workspaceMutated !== false ||
    proposal.geometryCloned !== false ||
    proposal.geometryGenerated !== false ||
    proposal.actualCreatedObjectCount !== 0
  ) {
    return invalid(
      CODE.INVALID_PROPOSAL,
      "proposal",
      "Proposal violates preview-only restrictions.",
    );
  }

  const issues = [];

  const visitedCells = new Set();

  const registry = createCollisionRegistry(snapshot);

  for (let index = 0; index < proposal.copyEntries.length; index += 1) {
    const copy = proposal.copyEntries[index];

    if (
      !isPlainObject(copy) ||
      !isRectangularArrayIdentifier(copy.id) ||
      !isRectangularArrayIdentifier(copy.sourceObjectId) ||
      !isRectangularArrayObjectName(copy.name)
    ) {
      issues.push(
        createRectangularArrayIssue(
          CODE.INVALID_PROPOSAL,
          `copyEntries.${index}`,
          "Invalid proposed copy entry.",
        ),
      );

      continue;
    }

    const cellReport = validateRectangularArrayCell(
      copy.cell,
      request.descriptor,
    );

    issues.push(...cellReport.issues);

    if (cellReport.valid) {
      const cellKey = JSON.stringify([
        copy.sourceObjectId,
        copy.cell.layer,
        copy.cell.row,
        copy.cell.column,
      ]);

      if (
        visitedCells.has(cellKey) ||
        isRectangularArrayOriginCell(copy.cell)
      ) {
        issues.push(
          createRectangularArrayIssue(
            CODE.DUPLICATE_CELL,
            `copyEntries.${index}.cell`,
            "Duplicate or origin array cell.",
          ),
        );
      }

      visitedCells.add(cellKey);
    }

    issues.push(...validateRectangularArrayTransform(copy.transform).issues);

    try {
      registerProposedCopy(copy, registry);
    } catch (error) {
      issues.push(...errorIssues(error, `copyEntries.${index}`));
    }

    if (issues.length > LIMITS.maximumIssues) {
      return result(issues);
    }
  }

  if (
    proposal.copyEntries.length !== requestReport.budget.generatedObjectCount
  ) {
    issues.push(
      createRectangularArrayIssue(
        CODE.INVALID_PROPOSAL,
        "copyEntries",
        "Incorrect proposed copy count.",
      ),
    );
  }

  if (issues.length > 0) {
    return result(issues);
  }

  try {
    const expected = buildAtomicProposal(request, snapshot);

    if (!equalData(proposal, expected)) {
      issues.push(
        createRectangularArrayIssue(
          CODE.INVALID_PROPOSAL,
          "proposal",
          "Proposal differs from the deterministic array batch.",
        ),
      );
    }
  } catch (error) {
    issues.push(...errorIssues(error, "proposal"));
  }

  return result(issues);
}

/* =========================================================
 * 42. PUBLIC ARRAY PROPOSAL FACTORY
 * ======================================================= */

export function createRectangularArrayProposal(request, snapshot) {
  let requestId = null;

  try {
    assertValid(
      validateRectangularArraySerializableData(request),
      "Invalid array request payload.",
    );

    requestId = request?.requestId ?? null;

    assertValid(
      validateRectangularArrayRequest(request, snapshot),
      "Rectangular array request validation failed.",
    );

    const proposal = buildAtomicProposal(request, snapshot);

    assertValid(
      validateRectangularArraySerializableData(proposal),
      "Array proposal exceeds serialization limits.",
    );

    assertValid(
      validateRectangularArrayBatchProposal(proposal, request, snapshot),
      "Atomic array proposal validation failed.",
    );

    return proposal;
  } catch (error) {
    return createInvalidProposal(requestId, errorIssues(error, "proposal"));
  }
}

/* =========================================================
 * 43. VALIDATED PROPOSAL SUMMARY
 * ======================================================= */

export function getRectangularArrayProposalSummary(
  proposal,
  request,
  snapshot,
) {
  const validation = validateRectangularArrayBatchProposal(
    proposal,
    request,
    snapshot,
  );

  if (!validation.valid) {
    return freezeDeep({
      valid: false,

      proposedCopyCount: 0,

      actualCreatedObjectCount: 0,

      issues: validation.issues,

      executionEnabled: false,

      committed: false,
    });
  }

  return freezeDeep({
    valid: true,

    rows: proposal.rows,

    columns: proposal.columns,

    layers: proposal.layers,

    spacing: immutableCopy(proposal.spacing),

    axisMapping: immutableCopy(proposal.axisMapping),

    coordinateSpace: proposal.coordinateSpace,

    totalCellsPerSource: proposal.totalCellsPerSource,

    copiesPerSource: proposal.copiesPerSource,

    preservedSourceCount: proposal.preservedSourceCount,

    proposedCopyCount: proposal.proposedCopyCount,

    existingObjectCount: proposal.existingObjectCount,

    projectedObjectCount: proposal.projectedObjectCount,

    proposedCopyIds: proposal.copyEntries.map((copy) => copy.id),

    proposedSelectedIds: [...proposal.selection.proposed.selectedIds],

    proposedActiveId: proposal.selection.proposed.activeId,

    actualCreatedObjectCount: 0,

    executionEnabled: false,

    commitEnabled: false,

    committed: false,
  });
}

/* =========================================================
 * 44. PROPOSED POSITION BOUNDS
 *
 * Bounds describe copy origin positions only.
 * They are not geometry bounding boxes.
 * ======================================================= */

export function getRectangularArrayPositionBounds(proposal, request, snapshot) {
  assertValid(
    validateRectangularArrayBatchProposal(proposal, request, snapshot),
    "Cannot calculate bounds for an invalid proposal.",
  );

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

  const positions = [
    ...proposal.sourceEntries.map((entry) => entry.source.transform.position),

    ...proposal.copyEntries.map((entry) => entry.transform.position),
  ];

  for (const position of positions) {
    for (const axis of VECTOR_KEYS) {
      minimum[axis] = Math.min(minimum[axis], position[axis]);

      maximum[axis] = Math.max(maximum[axis], position[axis]);
    }
  }

  return freezeDeep({
    min: minimum,

    max: maximum,

    size: {
      x: maximum.x - minimum.x,

      y: maximum.y - minimum.y,

      z: maximum.z - minimum.z,
    },

    center: {
      x: (minimum.x + maximum.x) / 2,

      y: (minimum.y + maximum.y) / 2,

      z: (minimum.z + maximum.z) / 2,
    },

    positionCount: positions.length,

    includesSourcePositions: true,

    geometryBounds: false,

    exactGeometryVerified: false,
  });
}

/* =========================================================
 * 45. EXECUTION RESTRICTIONS
 * ======================================================= */

export function isRectangularArrayExecutionEnabled() {
  return false;
}

export function isRectangularArrayCommitEnabled() {
  return false;
}

export function isRectangularArrayGeometryEnabled() {
  return false;
}

export function getRectangularArrayExecutionStatus() {
  return freezeDeep({
    commandId: RECTANGULAR_ARRAY_COMMAND_ID,

    mode: RECTANGULAR_ARRAY_MODE,

    enabled: false,

    registered: false,

    canCreateObjects: false,

    canCommit: false,

    canMutateWorkspace: false,

    canCloneGeometry: false,

    canGenerateGeometry: false,

    canExecuteWorkers: false,

    canPersistProjects: false,

    canRecordHistory: false,

    reason: "Phase 5.4.7 provides detached rectangular array proposals only.",
  });
}

export function executeRectangularArrayCommand() {
  return freezeDeep({
    ok: false,

    status: RECTANGULAR_ARRAY_STATUS.BLOCKED,

    code: CODE.EXECUTION_DISABLED,

    message: "Rectangular Array Command execution is disabled.",

    actualCreatedObjectCount: 0,

    executionEnabled: false,

    committed: false,

    workspaceMutated: false,
  });
}

export function commitRectangularArrayProposal() {
  return freezeDeep({
    ok: false,

    status: RECTANGULAR_ARRAY_STATUS.BLOCKED,

    code: CODE.COMMIT_DISABLED,

    message: "Rectangular array proposal commit is disabled.",

    actualCreatedObjectCount: 0,

    commitEnabled: false,

    committed: false,

    workspaceMutated: false,
  });
}

export function generateRectangularArrayGeometry() {
  return freezeDeep({
    ok: false,

    status: RECTANGULAR_ARRAY_STATUS.BLOCKED,

    code: CODE.GEOMETRY_DISABLED,

    message: "Rectangular array geometry generation is disabled.",

    generatedGeometryCount: 0,

    geometryCloned: false,

    geometryGenerated: false,

    executionEnabled: false,
  });
}

/* =========================================================
 * 46. COMPATIBILITY DIAGNOSTICS
 * ======================================================= */

export function createRectangularArrayDiagnostics() {
  const checks = [];

  function check(name, callback) {
    try {
      checks.push({
        name,

        status: callback() ? "passed" : "failed",
      });
    } catch (error) {
      checks.push({
        name,

        status: "failed",

        message: error.message,
      });
    }
  }

  check(
    "Rectangular array command identifier",
    () => RECTANGULAR_ARRAY_COMMAND_ID === "array.rectangular",
  );

  check(
    "Right-handed coordinates",
    () => BASIC_TOOLS_COORDINATES.handedness === "right",
  );

  check("Y-up coordinates", () => BASIC_TOOLS_COORDINATES.upAxis === "Y");

  check(
    "Millimeter length unit",
    () => BASIC_TOOLS_COORDINATES.lengthUnit === "mm",
  );

  check("Radian angle unit", () => BASIC_TOOLS_COORDINATES.angleUnit === "rad");

  check(
    "Default counts are valid",
    () =>
      validateRectangularArrayCounts({
        rows: RECTANGULAR_ARRAY_DEFAULTS.rows,

        columns: RECTANGULAR_ARRAY_DEFAULTS.columns,

        layers: RECTANGULAR_ARRAY_DEFAULTS.layers,
      }).valid,
  );

  check(
    "Default spacing is valid",
    () =>
      validateRectangularArraySpacing(RECTANGULAR_ARRAY_DEFAULTS.spacing).valid,
  );

  check(
    "Default axis mapping is valid",
    () =>
      validateRectangularArrayAxisMapping(RECTANGULAR_ARRAY_AXIS_MAPPING).valid,
  );

  check(
    "World coordinate space supported",
    () => COORDINATE_SPACE.WORLD === "world",
  );

  check(
    "Local coordinate space supported",
    () => COORDINATE_SPACE.LOCAL === "local",
  );

  check(
    "Centralized source preservation",
    () => BASIC_TOOLS_ARRAY_CONFIG.preserveSource === true,
  );

  check(
    "Centralized unique identifiers",
    () => BASIC_TOOLS_ARRAY_CONFIG.generateUniqueIdentifiers === true,
  );

  check(
    "Generated object limit is bounded",
    () =>
      Number.isSafeInteger(LIMITS.maximumGeneratedObjects) &&
      LIMITS.maximumGeneratedObjects > 0 &&
      LIMITS.maximumGeneratedObjects <= 1000,
  );

  check(
    "Positive scale configuration",
    () =>
      NUMERIC_CONFIG.minimumScale > 0 &&
      NUMERIC_CONFIG.allowNegativeScale === false &&
      NUMERIC_CONFIG.allowZeroScale === false,
  );

  check(
    "Atomic command configuration",
    () => BASIC_TOOLS_COMMAND_CONFIG.atomicExecution === true,
  );

  check(
    "Centralized transform validation",
    () => validateRectangularArrayTransform(createFixtureTransform()).valid,
  );

  check(
    "Centralized serialization validation",
    () =>
      validateRectangularArraySerializableData({
        valid: true,
      }).valid,
  );

  check(
    "Execution disabled",
    () => RECTANGULAR_ARRAY_EXECUTION_ENABLED === false,
  );

  check("Commit disabled", () => RECTANGULAR_ARRAY_COMMIT_ENABLED === false);

  check(
    "Geometry generation disabled",
    () => RECTANGULAR_ARRAY_GEOMETRY_ENABLED === false,
  );

  const restrictedCapabilities = [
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

  for (const capability of new Set(restrictedCapabilities)) {
    check(
      `Disabled capability: ${capability}`,

      () => BASIC_TOOLS_FEATURES[capability] === false,
    );
  }

  const unverified = [
    "Actual basicToolsConfig.js exports",
    "Actual basicToolsConstants.js exports",
    "Actual basicToolsUtils.js exports",
    "Serialization validator option compatibility",
    "commandTypes.js descriptor compatibility",
    "commandRegistry.js integration",
    "commandValidation.js integration",
    "moveCommand.js transform compatibility",
    "rotateCommand.js intrinsic Euler compatibility",
    "scaleCommand.js transform compatibility",
    "mirrorCommand.js reflection representation",
    "duplicateCommand.js identifier compatibility",
    "deleteCommand.js snapshot compatibility",
    "workspaceStore.js detached adapter",
    "sketchTypes.js reference compatibility",
    "sketchUtils.js reference compatibility",
    "Application reference inventory completeness",
    "Workspace revision lifecycle",
    "Object revision lifecycle",
    "Application naming policy",
    "Native geometry ownership lifecycle",
    "Actual viewport Euler convention",
    "Array preview rendering integration",
    "RBAC authorization integration",
    "Undo and redo integration",
    "Performance benchmark",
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
    version: RECTANGULAR_ARRAY_VERSION,

    phase: RECTANGULAR_ARRAY_PHASE,

    valid: failed === 0,

    integrationVerified: false,

    technicalAcceptance: "pending",

    executionEnabled: false,

    commitEnabled: false,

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
 * 47. ISOLATED FIXTURE FACTORIES
 * ======================================================= */

function createFixtureTransform(overrides = {}) {
  return {
    position: {
      x: 0,
      y: 0,
      z: 0,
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

    eulerOrder: "XYZ",

    eulerConvention: "intrinsic",

    space: "world",

    representation: "trs",

    reflected: false,

    ...overrides,
  };
}

function createFixtureObject(id, name, overrides = {}) {
  return {
    id,
    name,

    revision: 1,

    visible: true,

    locked: false,

    protected: false,

    parentId: null,

    dependencyIds: [],

    referenceIds: [],

    transform: createFixtureTransform(),

    descriptor: {
      kind: "preview-object",

      geometryReference: `geometry-${id}`,
    },

    ...overrides,
  };
}

function createFixtureSnapshot() {
  return {
    workspaceId: "array-fixture-workspace",

    revision: 1,

    handedness: "right",

    upAxis: "Y",

    lengthUnit: "mm",

    angleUnit: "rad",

    objects: [
      createFixtureObject("object-1", "Ring"),

      createFixtureObject("object-2", "Gemstone"),
    ],

    selectedIds: ["object-1"],

    activeId: "object-1",

    referenceInventoryComplete: true,
  };
}

function createFixtureDescriptor(overrides = {}) {
  return createRectangularArrayDescriptor({
    id: "array-fixture-command",

    objectIds: ["object-1"],

    rows: 2,

    columns: 3,

    layers: 1,

    spacing: {
      x: 10,
      y: 15,
      z: 20,
    },

    coordinateSpace: "world",

    ...overrides,
  });
}

function createFixtureRequest(snapshot, overrides = {}) {
  return createRectangularArrayRequest({
    requestId: "array-fixture-request",

    descriptor: createFixtureDescriptor(overrides),

    snapshot,
  });
}

function approximatelyEqual(first, second, tolerance = 1e-9) {
  return Math.abs(first - second) <= tolerance;
}

function approximatelyEqualVector(first, second) {
  return VECTOR_KEYS.every((key) =>
    approximatelyEqual(first[key], second[key]),
  );
}

/* =========================================================
 * 48. ISOLATED PURE-FUNCTION SELF-CHECKS
 * ======================================================= */

export function runRectangularArraySelfChecks() {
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

    return createRectangularArrayProposal(request, snapshot);
  }

  check(
    "Command identifier is correct",
    () => RECTANGULAR_ARRAY_COMMAND_ID === "array.rectangular",
  );

  check("Valid identifier accepted", () =>
    isRectangularArrayIdentifier("object-1"),
  );

  check(
    "Reserved identifier rejected",
    () => !isRectangularArrayIdentifier("constructor"),
  );

  check(
    "Invalid identifier rejected",
    () => !isRectangularArrayIdentifier("../object"),
  );

  check("Negative revision rejected", () => !isRectangularArrayRevision(-1));

  check("Fractional revision rejected", () => !isRectangularArrayRevision(1.5));

  check(
    "Valid dimensions accepted",
    () =>
      validateRectangularArrayCounts({
        rows: 3,
        columns: 4,
        layers: 2,
      }).valid,
  );

  check(
    "Zero row count rejected",
    () =>
      !validateRectangularArrayCounts({
        rows: 0,
        columns: 2,
        layers: 1,
      }).valid,
  );

  check(
    "Fractional count rejected",
    () =>
      !validateRectangularArrayCounts({
        rows: 1.5,
        columns: 2,
        layers: 1,
      }).valid,
  );

  check(
    "Origin-only array rejected",
    () =>
      !validateRectangularArrayCounts({
        rows: 1,
        columns: 1,
        layers: 1,
      }).valid,
  );

  check(
    "Oversized dimensions rejected",
    () =>
      !validateRectangularArrayCounts({
        rows: LIMITS.maximumRows + 1,

        columns: 2,

        layers: 1,
      }).valid,
  );

  check(
    "Generated-object count limit enforced",
    () =>
      !validateRectangularArrayCounts({
        rows: 100,
        columns: 100,
        layers: 1,
      }).valid,
  );

  check(
    "Positive spacing accepted",
    () =>
      validateRectangularArraySpacing({
        x: 10,
        y: 15,
        z: 20,
      }).valid,
  );

  check(
    "Zero spacing rejected",
    () =>
      !validateRectangularArraySpacing({
        x: 0,
        y: 10,
        z: 10,
      }).valid,
  );

  check(
    "Negative spacing rejected",
    () =>
      !validateRectangularArraySpacing({
        x: -10,
        y: 10,
        z: 10,
      }).valid,
  );

  check(
    "Non-finite spacing rejected",
    () =>
      !validateRectangularArraySpacing({
        x: Infinity,
        y: 10,
        z: 10,
      }).valid,
  );

  check(
    "Default axis mapping accepted",
    () =>
      validateRectangularArrayAxisMapping(RECTANGULAR_ARRAY_AXIS_MAPPING).valid,
  );

  check(
    "Repeated mapped axis rejected",
    () =>
      !validateRectangularArrayAxisMapping({
        columns: "X",
        rows: "X",
        layers: "Y",
      }).valid,
  );

  check(
    "Unknown axis rejected",
    () =>
      !validateRectangularArrayAxisMapping({
        columns: "W",
        rows: "Z",
        layers: "Y",
      }).valid,
  );

  check(
    "Invalid coordinate space rejected",
    () => !validateRectangularArrayCoordinateSpace("screen").valid,
  );

  check("Copy count formula correct", () => {
    const report = validateRectangularArrayBudget({
      rows: 3,
      columns: 4,
      layers: 2,
      sourceCount: 2,
      existingObjectCount: 10,
    });

    return (
      report.valid &&
      report.copiesPerSource === 23 &&
      report.generatedObjectCount === 46 &&
      report.projectedObjectCount === 56
    );
  });

  check(
    "Combined source budget enforced",
    () =>
      !validateRectangularArrayBudget({
        rows: 10,
        columns: 10,
        layers: 1,
        sourceCount: 20,
        existingObjectCount: 20,
      }).valid,
  );

  check(
    "Workspace capacity enforced",
    () =>
      !validateRectangularArrayBudget({
        rows: 2,
        columns: 2,
        layers: 1,
        sourceCount: 1,

        existingObjectCount: LIMITS.maximumWorkspaceObjects,
      }).valid,
  );

  check(
    "Empty selection rejected",
    () => !validateRectangularArraySelection([]).valid,
  );

  check(
    "Duplicate selection rejected",
    () => !validateRectangularArraySelection(["object-1", "object-1"]).valid,
  );

  check(
    "Multiple selection accepted",
    () => validateRectangularArraySelection(["object-1", "object-2"]).valid,
  );

  check("All six Euler orders accepted", () =>
    RECTANGULAR_ARRAY_EULER_ORDERS.every(
      (order) => validateRectangularArrayEulerOrder(order).valid,
    ),
  );

  check(
    "Unknown Euler order rejected",
    () => !validateRectangularArrayEulerOrder("XXY").valid,
  );

  check("Right-handed X rotation correct", () =>
    approximatelyEqualVector(
      rotateRectangularArrayLocalVector(
        { x: 0, y: 1, z: 0 },

        { x: Math.PI / 2, y: 0, z: 0 },

        "XYZ",
      ),

      { x: 0, y: 0, z: 1 },
    ),
  );

  check("Right-handed Y rotation correct", () =>
    approximatelyEqualVector(
      rotateRectangularArrayLocalVector(
        { x: 1, y: 0, z: 0 },

        { x: 0, y: Math.PI / 2, z: 0 },

        "XYZ",
      ),

      { x: 0, y: 0, z: -1 },
    ),
  );

  check("Right-handed Z rotation correct", () =>
    approximatelyEqualVector(
      rotateRectangularArrayLocalVector(
        { x: 1, y: 0, z: 0 },

        { x: 0, y: 0, z: Math.PI / 2 },

        "XYZ",
      ),

      { x: 0, y: 1, z: 0 },
    ),
  );

  check("Intrinsic XYZ combined rotation correct", () =>
    approximatelyEqualVector(
      rotateRectangularArrayLocalVector(
        { x: 1, y: 0, z: 0 },

        {
          x: Math.PI / 2,
          y: 0,
          z: Math.PI / 2,
        },

        "XYZ",
      ),

      { x: 0, y: 0, z: 1 },
    ),
  );

  check("Intrinsic ZYX combined rotation correct", () =>
    approximatelyEqualVector(
      rotateRectangularArrayLocalVector(
        { x: 1, y: 0, z: 0 },

        {
          x: Math.PI / 2,
          y: 0,
          z: Math.PI / 2,
        },

        "ZYX",
      ),

      { x: 0, y: 1, z: 0 },
    ),
  );

  check(
    "Valid detached transform accepted",
    () => validateRectangularArrayTransform(createFixtureTransform()).valid,
  );

  check(
    "Negative scale rejected",
    () =>
      !validateRectangularArrayTransform(
        createFixtureTransform({
          scale: {
            x: -1,
            y: 1,
            z: 1,
          },
        }),
      ).valid,
  );

  check(
    "Zero scale rejected",
    () =>
      !validateRectangularArrayTransform(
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
    "Reflected transform rejected",
    () =>
      !validateRectangularArrayTransform(
        createFixtureTransform({
          reflected: true,
        }),
      ).valid,
  );

  check(
    "Affine representation rejected",
    () =>
      !validateRectangularArrayTransform(
        createFixtureTransform({
          representation: "affine",
        }),
      ).valid,
  );

  check(
    "Extrinsic Euler convention rejected",
    () =>
      !validateRectangularArrayTransform(
        createFixtureTransform({
          eulerConvention: "extrinsic",
        }),
      ).valid,
  );

  check(
    "Parent-relative transform rejected",
    () =>
      !validateRectangularArrayTransform(
        createFixtureTransform({
          space: "local",
        }),
      ).valid,
  );

  check(
    "Locked source rejected",
    () =>
      !validateRectangularArraySourceEligibility(
        createFixtureObject("object-1", "Ring", { locked: true }),
      ).valid,
  );

  check(
    "Hidden source rejected",
    () =>
      !validateRectangularArraySourceEligibility(
        createFixtureObject("object-1", "Ring", { visible: false }),
      ).valid,
  );

  check(
    "Protected source rejected",
    () =>
      !validateRectangularArraySourceEligibility(
        createFixtureObject("object-1", "Ring", { protected: true }),
      ).valid,
  );

  check(
    "Parented source rejected",
    () =>
      !validateRectangularArraySourceEligibility(
        createFixtureObject("object-1", "Ring", { parentId: "object-2" }),
      ).valid,
  );

  check(
    "Source dependencies rejected",
    () =>
      !validateRectangularArraySourceEligibility(
        createFixtureObject("object-1", "Ring", {
          dependencyIds: ["object-2"],
        }),
      ).valid,
  );

  check(
    "Source references rejected",
    () =>
      !validateRectangularArraySourceEligibility(
        createFixtureObject("object-1", "Ring", {
          referenceIds: ["reference-1"],
        }),
      ).valid,
  );

  check(
    "Valid workspace snapshot accepted",
    () =>
      validateRectangularArrayWorkspaceSnapshot(createFixtureSnapshot()).valid,
  );

  check("Duplicate workspace identifier rejected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[1].id = snapshot.objects[0].id;

    return !validateRectangularArrayWorkspaceSnapshot(snapshot).valid;
  });

  check("Stale workspace selection rejected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.selectedIds.push("missing-object");

    return !validateRectangularArrayWorkspaceSnapshot(snapshot).valid;
  });

  check("Incomplete reference inventory rejected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.referenceInventoryComplete = false;

    return !validateRectangularArrayWorkspaceSnapshot(snapshot).valid;
  });

  check("Incoming object dependency rejected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[1].dependencyIds = ["object-1"];

    return !validateRectangularArraySources(createFixtureDescriptor(), snapshot)
      .valid;
  });

  check("Source with children rejected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[1].parentId = "object-1";

    return !validateRectangularArraySources(createFixtureDescriptor(), snapshot)
      .valid;
  });

  check("Descriptor is immutable", () => {
    const descriptor = createFixtureDescriptor();

    return (
      Object.isFrozen(descriptor) &&
      Object.isFrozen(descriptor.objectIds) &&
      Object.isFrozen(descriptor.spacing) &&
      Object.isFrozen(descriptor.axisMapping)
    );
  });

  check("Origin cell excluded", () => {
    const cells = createRectangularArrayCells(createFixtureDescriptor());

    return (
      cells.length === 5 &&
      cells.every((cell) => !isRectangularArrayOriginCell(cell))
    );
  });

  check("Deterministic grid ordering", () => {
    const cells = createRectangularArrayCells(createFixtureDescriptor());

    return (
      equalData(cells[0], {
        row: 0,
        column: 1,
        layer: 0,
      }) &&
      equalData(cells[cells.length - 1], {
        row: 1,
        column: 2,
        layer: 0,
      })
    );
  });

  check("Default XYZ grid offset correct", () => {
    const descriptor = createFixtureDescriptor({
      layers: 2,
    });

    const offset = calculateRectangularArrayGridOffset(
      {
        row: 1,
        column: 2,
        layer: 1,
      },

      descriptor,
    );

    return equalData(offset, {
      x: 20,
      y: 15,
      z: 20,
    });
  });

  check("Custom axis mapping respected", () => {
    const descriptor = createFixtureDescriptor({
      layers: 2,

      axisMapping: {
        columns: "Z",
        rows: "Y",
        layers: "X",
      },
    });

    return equalData(
      calculateRectangularArrayGridOffset(
        {
          row: 1,
          column: 2,
          layer: 1,
        },

        descriptor,
      ),

      {
        x: 10,
        y: 15,
        z: 40,
      },
    );
  });

  check(
    "Out-of-range cell rejected",
    () =>
      !validateRectangularArrayCell(
        {
          row: 99,
          column: 0,
          layer: 0,
        },

        createFixtureDescriptor(),
      ).valid,
  );

  check("World-space array ignores source rotation", () => {
    const source = createFixtureObject(
      "object-1",
      "Ring",

      {
        transform: createFixtureTransform({
          rotation: {
            x: 0,
            y: Math.PI / 2,
            z: 0,
          },
        }),
      },
    );

    return equalData(
      calculateRectangularArrayPosition(
        {
          row: 0,
          column: 1,
          layer: 0,
        },

        createFixtureDescriptor(),

        source,
      ),

      {
        x: 10,
        y: 0,
        z: 0,
      },
    );
  });

  check("Local-space array follows source rotation", () => {
    const source = createFixtureObject(
      "object-1",
      "Ring",

      {
        transform: createFixtureTransform({
          rotation: {
            x: 0,
            y: Math.PI / 2,
            z: 0,
          },
        }),
      },
    );

    return approximatelyEqualVector(
      calculateRectangularArrayPosition(
        {
          row: 0,
          column: 1,
          layer: 0,
        },

        createFixtureDescriptor({
          coordinateSpace: "local",
        }),

        source,
      ),

      {
        x: 0,
        y: 0,
        z: -10,
      },
    );
  });

  check("Local spacing unaffected by source scale", () => {
    const source = createFixtureObject(
      "object-1",
      "Ring",

      {
        transform: createFixtureTransform({
          scale: {
            x: 2,
            y: 3,
            z: 4,
          },
        }),
      },
    );

    return equalData(
      calculateRectangularArrayPosition(
        {
          row: 0,
          column: 1,
          layer: 0,
        },

        createFixtureDescriptor({
          coordinateSpace: "local",
        }),

        source,
      ),

      {
        x: 10,
        y: 0,
        z: 0,
      },
    );
  });

  check("Source position included in copy position", () => {
    const source = createFixtureObject(
      "object-1",
      "Ring",

      {
        transform: createFixtureTransform({
          position: {
            x: 5,
            y: 7,
            z: 9,
          },
        }),
      },
    );

    return equalData(
      calculateRectangularArrayPosition(
        {
          row: 1,
          column: 1,
          layer: 0,
        },

        createFixtureDescriptor(),

        source,
      ),

      {
        x: 15,
        y: 7,
        z: 29,
      },
    );
  });

  check("Deterministic identifier generation", () => {
    const descriptor = createFixtureDescriptor();

    const cell = {
      row: 1,
      column: 1,
      layer: 0,
    };

    return (
      createRectangularArrayCopyIdentifier(descriptor, "object-1", cell) ===
      createRectangularArrayCopyIdentifier(descriptor, "object-1", cell)
    );
  });

  check("Origin copy identifier rejected", () =>
    rejects(() =>
      createRectangularArrayCopyIdentifier(
        createFixtureDescriptor(),

        "object-1",

        {
          row: 0,
          column: 0,
          layer: 0,
        },
      ),
    ),
  );

  check(
    "Copy name generated deterministically",
    () =>
      createRectangularArrayCopyName(
        "Ring",

        {
          row: 0,
          column: 1,
          layer: 0,
        },

        createFixtureDescriptor(),
      ) === "Ring Array L1 R1 C2",
  );

  check(
    "Long copy names remain bounded",
    () =>
      createRectangularArrayCopyName(
        "A".repeat(LIMITS.maximumNameLength),

        {
          row: 0,
          column: 1,
          layer: 0,
        },

        createFixtureDescriptor(),
      ).length <= LIMITS.maximumNameLength,
  );

  check("Single source proposal valid", () => {
    const proposal = proposalFor();

    return (
      proposal.valid &&
      proposal.proposedCopyCount === 5 &&
      proposal.preservedSourceCount === 1 &&
      proposal.projectedObjectCount === 7
    );
  });

  check("Multiple source proposal valid", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.selectedIds = ["object-1", "object-2"];

    const proposal = proposalFor(snapshot, {
      objectIds: [...snapshot.selectedIds],
    });

    return (
      proposal.valid &&
      proposal.proposedCopyCount === 10 &&
      proposal.preservedSourceCount === 2
    );
  });

  check("Three-dimensional array valid", () => {
    const proposal = proposalFor(
      createFixtureSnapshot(),

      {
        rows: 2,
        columns: 2,
        layers: 2,
      },
    );

    return proposal.valid && proposal.proposedCopyCount === 7;
  });

  check("Source rotation preserved", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[0].transform.rotation = {
      x: 0.3,
      y: 0.5,
      z: 0.7,
    };

    const proposal = proposalFor(snapshot);

    return (
      proposal.valid &&
      proposal.copyEntries.every((copy) =>
        equalData(
          copy.transform.rotation,

          snapshot.objects[0].transform.rotation,
        ),
      )
    );
  });

  check("Source scale preserved", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[0].transform.scale = {
      x: 2,
      y: 3,
      z: 4,
    };

    const proposal = proposalFor(snapshot);

    return (
      proposal.valid &&
      proposal.copyEntries.every((copy) =>
        equalData(
          copy.transform.scale,

          snapshot.objects[0].transform.scale,
        ),
      )
    );
  });

  check("Generated identifiers are unique", () => {
    const proposal = proposalFor();

    return (
      proposal.valid &&
      new Set(proposal.copyEntries.map((copy) => copy.id)).size ===
        proposal.proposedCopyCount
    );
  });

  check("Existing identifier collision rejected", () => {
    const snapshot = createFixtureSnapshot();

    const descriptor = createFixtureDescriptor();

    snapshot.objects[1].id = createRectangularArrayCopyIdentifier(
      descriptor,

      "object-1",

      {
        row: 0,
        column: 1,
        layer: 0,
      },
    );

    const proposal = proposalFor(snapshot);

    return (
      !proposal.valid &&
      proposal.copyEntries.length === 0 &&
      proposal.issues.some((issue) => issue.code === CODE.IDENTIFIER_COLLISION)
    );
  });

  check("Case-insensitive name collision rejected", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[1].name = "ring array l1 r1 c2";

    const proposal = proposalFor(snapshot);

    return (
      !proposal.valid &&
      proposal.copyEntries.length === 0 &&
      proposal.issues.some((issue) => issue.code === CODE.NAME_COLLISION)
    );
  });

  check("Coordinate overflow rejects complete batch", () => {
    const snapshot = createFixtureSnapshot();

    snapshot.objects[0].transform.position.x =
      LIMITS.maximumCoordinateMagnitude - 5;

    const proposal = proposalFor(snapshot);

    return (
      !proposal.valid &&
      proposal.copyEntries.length === 0 &&
      proposal.sourceEntries.length === 0
    );
  });

  check("Workspace revision change rejected", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(snapshot);

    snapshot.revision += 1;

    return !createRectangularArrayProposal(request, snapshot).valid;
  });

  check("Object revision change rejected", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(snapshot);

    snapshot.objects[0].revision += 1;

    return !createRectangularArrayProposal(request, snapshot).valid;
  });

  check("Unversioned transform change rejected", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(snapshot);

    snapshot.objects[0].transform.position.x = 5;

    return !createRectangularArrayProposal(request, snapshot).valid;
  });

  check("Unversioned name change rejected", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(snapshot);

    snapshot.objects[1].name = "Modified Gemstone";

    return !createRectangularArrayProposal(request, snapshot).valid;
  });

  check("Selection change invalidates request", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(snapshot);

    snapshot.selectedIds = ["object-2"];

    snapshot.activeId = "object-2";

    return !createRectangularArrayProposal(request, snapshot).valid;
  });

  check("Request is deeply immutable", () => {
    const request = createFixtureRequest(createFixtureSnapshot());

    return (
      Object.isFrozen(request) &&
      Object.isFrozen(request.baseline) &&
      Object.isFrozen(request.baseline.objects[0].transform)
    );
  });

  check("Copy entries are deeply immutable", () => {
    const proposal = proposalFor();

    return (
      proposal.valid &&
      Object.isFrozen(proposal) &&
      Object.isFrozen(proposal.copyEntries) &&
      Object.isFrozen(proposal.copyEntries[0].transform.position)
    );
  });

  check("Source descriptors preserved", () => {
    const snapshot = createFixtureSnapshot();

    const proposal = proposalFor(snapshot);

    return (
      proposal.valid &&
      equalData(
        proposal.sourceEntries[0].source,

        snapshot.objects[0],
      )
    );
  });

  check("Original workspace unchanged", () => {
    const snapshot = createFixtureSnapshot();

    const before = JSON.stringify(snapshot);

    const proposal = proposalFor(snapshot);

    return proposal.valid && before === JSON.stringify(snapshot);
  });

  check("Source selection preserved", () => {
    const proposal = proposalFor();

    return (
      proposal.valid &&
      equalData(
        proposal.selection.before,

        proposal.selection.proposed,
      ) &&
      proposal.selection.copiesAutomaticallySelected === false
    );
  });

  check("Deterministic proposal generation", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(snapshot);

    return equalData(
      createRectangularArrayProposal(request, snapshot),

      createRectangularArrayProposal(request, snapshot),
    );
  });

  check("Tampered copy position rejected", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(snapshot);

    const proposal = cloneData(
      createRectangularArrayProposal(request, snapshot),
    );

    proposal.copyEntries[0].transform.position.x += 1;

    return !validateRectangularArrayBatchProposal(proposal, request, snapshot)
      .valid;
  });

  check("Tampered source descriptor rejected", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(snapshot);

    const proposal = cloneData(
      createRectangularArrayProposal(request, snapshot),
    );

    proposal.sourceEntries[0].source.name = "Modified Ring";

    return !validateRectangularArrayBatchProposal(proposal, request, snapshot)
      .valid;
  });

  check("Duplicate grid cell rejected", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(snapshot);

    const proposal = cloneData(
      createRectangularArrayProposal(request, snapshot),
    );

    proposal.copyEntries[1].cell = proposal.copyEntries[0].cell;

    return !validateRectangularArrayBatchProposal(proposal, request, snapshot)
      .valid;
  });

  check("Missing copy rejects atomic batch", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(snapshot);

    const proposal = cloneData(
      createRectangularArrayProposal(request, snapshot),
    );

    proposal.copyEntries.pop();

    return !validateRectangularArrayBatchProposal(proposal, request, snapshot)
      .valid;
  });

  check("Tampered execution flag rejected", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(snapshot);

    const proposal = cloneData(
      createRectangularArrayProposal(request, snapshot),
    );

    proposal.executionEnabled = true;

    return !validateRectangularArrayBatchProposal(proposal, request, snapshot)
      .valid;
  });

  check("Position bounds calculated correctly", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(snapshot);

    const proposal = createRectangularArrayProposal(request, snapshot);

    const bounds = getRectangularArrayPositionBounds(
      proposal,
      request,
      snapshot,
    );

    return (
      equalData(
        bounds.min,

        { x: 0, y: 0, z: 0 },
      ) &&
      equalData(
        bounds.max,

        { x: 20, y: 0, z: 20 },
      ) &&
      bounds.geometryBounds === false
    );
  });

  check("Undo and redo remain disabled", () => {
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

  check("No native geometry ownership", () => {
    const proposal = proposalFor();

    return (
      proposal.valid &&
      proposal.copyEntries.every(
        (copy) =>
          copy.descriptor.nativeGeometryOwnership === false &&
          copy.geometryCloned === false &&
          copy.geometryGenerated === false,
      )
    );
  });

  check("Circular payload rejected", () => {
    const value = {};

    value.circular = value;

    return !validateRectangularArraySerializableData(value).valid;
  });

  check(
    "Native object rejected",
    () => !validateRectangularArraySerializableData(new Date()).valid,
  );

  check(
    "Sparse array rejected",
    () => !validateRectangularArraySerializableData(new Array(3)).valid,
  );

  check(
    "Oversized payload rejected",
    () =>
      !validateRectangularArraySerializableData({
        value: "x".repeat(LIMITS.maximumPayloadBytes + 1),
      }).valid,
  );

  check("Safe descriptor factory rejects invalid input", () => {
    const response = tryCreateRectangularArrayDescriptor({});

    return !response.ok && response.value === null;
  });

  check("Safe request factory rejects invalid input", () => {
    const response = tryCreateRectangularArrayRequest({});

    return !response.ok && response.value === null;
  });

  check("Actual command execution blocked", () => {
    const response = executeRectangularArrayCommand();

    return (
      !response.ok &&
      response.actualCreatedObjectCount === 0 &&
      response.workspaceMutated === false
    );
  });

  check("Automatic commit blocked", () => {
    const response = commitRectangularArrayProposal();

    return !response.ok && response.committed === false;
  });

  check("Geometry generation blocked", () => {
    const response = generateRectangularArrayGeometry();

    return !response.ok && response.generatedGeometryCount === 0;
  });

  const passed = checks.filter((entry) => entry.passed).length;

  return freezeDeep({
    version: RECTANGULAR_ARRAY_VERSION,

    phase: RECTANGULAR_ARRAY_PHASE,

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

    actualCreatedObjectCount: 0,

    executionEnabled: false,

    commitEnabled: false,

    workspaceMutated: false,

    geometryGenerated: false,

    integrationVerified: false,

    technicalAcceptance: "pending",
  });
}

/* =========================================================
 * 49. DIAGNOSTIC REPORT UTILITIES
 * ======================================================= */

export function getRectangularArrayFailedChecks(report) {
  if (!Array.isArray(report?.checks)) {
    return Object.freeze([]);
  }

  return immutableCopy(
    report.checks.filter(
      (entry) => entry.passed === false || entry.status === "failed",
    ),
  );
}

export function serializeRectangularArrayReport(report) {
  assertValid(
    validateRectangularArraySerializableData(report),
    "Invalid rectangular array diagnostic report.",
  );

  return JSON.stringify(report, null, 2);
}

/* =========================================================
 * 50. DEFAULT SERVICE
 * ======================================================= */

const rectangularArrayCommandService = Object.freeze({
  version: RECTANGULAR_ARRAY_VERSION,

  phase: RECTANGULAR_ARRAY_PHASE,

  commandId: RECTANGULAR_ARRAY_COMMAND_ID,

  contractVersion: RECTANGULAR_ARRAY_CONTRACT_VERSION,

  mode: RECTANGULAR_ARRAY_MODE,

  executionEnabled: false,

  commitEnabled: false,

  geometryEnabled: false,

  limits: RECTANGULAR_ARRAY_LIMITS,

  defaults: RECTANGULAR_ARRAY_DEFAULTS,

  axisMapping: RECTANGULAR_ARRAY_AXIS_MAPPING,

  eulerOrders: RECTANGULAR_ARRAY_EULER_ORDERS,

  validateSerializableData: validateRectangularArraySerializableData,

  validateIdentifier: validateRectangularArrayIdentifier,

  validateRevision: validateRectangularArrayRevision,

  validatePosition: validateRectangularArrayPosition,

  validateRotation: validateRectangularArrayRotation,

  validateScale: validateRectangularArrayScale,

  validateCounts: validateRectangularArrayCounts,

  validateSpacing: validateRectangularArraySpacing,

  validateAxisMapping: validateRectangularArrayAxisMapping,

  validateCoordinateSpace: validateRectangularArrayCoordinateSpace,

  validateBudget: validateRectangularArrayBudget,

  validateEulerOrder: validateRectangularArrayEulerOrder,

  rotateLocalVector: rotateRectangularArrayLocalVector,

  validateTransform: validateRectangularArrayTransform,

  validateSourceObject: validateRectangularArraySourceObject,

  createSourceObject: createRectangularArraySourceObject,

  tryCreateSourceObject: tryCreateRectangularArraySourceObject,

  validateSourceEligibility: validateRectangularArraySourceEligibility,

  validateWorkspaceSnapshot: validateRectangularArrayWorkspaceSnapshot,

  createWorkspaceSnapshot: createRectangularArrayWorkspaceSnapshot,

  validateSelection: validateRectangularArraySelection,

  validateDescriptor: validateRectangularArrayDescriptor,

  createDescriptor: createRectangularArrayDescriptor,

  tryCreateDescriptor: tryCreateRectangularArrayDescriptor,

  validateSources: validateRectangularArraySources,

  validateCell: validateRectangularArrayCell,

  isOriginCell: isRectangularArrayOriginCell,

  createCells: createRectangularArrayCells,

  calculateGridOffset: calculateRectangularArrayGridOffset,

  calculateWorldOffset: calculateRectangularArrayWorldOffset,

  calculatePosition: calculateRectangularArrayPosition,

  createCopyIdentifier: createRectangularArrayCopyIdentifier,

  createCopyName: createRectangularArrayCopyName,

  createCopyTransform: createRectangularArrayCopyTransform,

  createRequest: createRectangularArrayRequest,

  tryCreateRequest: tryCreateRectangularArrayRequest,

  validateRequest: validateRectangularArrayRequest,

  createProposal: createRectangularArrayProposal,

  validateBatchProposal: validateRectangularArrayBatchProposal,

  getProposalSummary: getRectangularArrayProposalSummary,

  getPositionBounds: getRectangularArrayPositionBounds,

  isExecutionEnabled: isRectangularArrayExecutionEnabled,

  isCommitEnabled: isRectangularArrayCommitEnabled,

  isGeometryEnabled: isRectangularArrayGeometryEnabled,

  getExecutionStatus: getRectangularArrayExecutionStatus,

  execute: executeRectangularArrayCommand,

  commit: commitRectangularArrayProposal,

  generateGeometry: generateRectangularArrayGeometry,

  createDiagnostics: createRectangularArrayDiagnostics,

  runSelfChecks: runRectangularArraySelfChecks,

  getFailedChecks: getRectangularArrayFailedChecks,

  serializeReport: serializeRectangularArrayReport,
});

export default rectangularArrayCommandService;

import {
  BASIC_TOOLS_COORDINATES,
  BASIC_TOOLS_NUMERIC_CONFIG,
  BASIC_TOOLS_TOLERANCES,
  BASIC_TOOLS_FEATURES,
  BASIC_TOOLS_TRANSFORM_CONFIG,
  BASIC_TOOLS_COMMAND_CONFIG,
  BASIC_TOOLS_RESTRICTED_CAPABILITIES,
} from "../../config/basicToolsConfig.js";

import {
  BASIC_COMMAND_ID as COMMAND_ID,
  BASIC_COORDINATE_SPACE as COORDINATE_SPACE,
  BASIC_CONSTRUCTION_PLANE as CONSTRUCTION_PLANE,
  BASIC_TRANSFORM_AXIS as TRANSFORM_AXIS,
} from "../../constants/basicToolsConstants.js";

import {
  isBasicPlainObject as isPlainObject,
  validateBasicSerializablePayload,
  validateBasicVector,
} from "../../utils/basicToolsUtils.js";

import {
  getConstructionPlaneBasis as getWorkspaceConstructionPlaneBasis,
  validateWorkspaceTransform as validateTransform,
} from "../../utils/workspaceUtils.js";

const VALIDATION_CODE = Object.freeze({
  OK: "OK",
});

function validateVector3(vector) {
  return validateBasicVector(vector, 3);
}

function validateSerializablePayload(value) {
  const report = validateBasicSerializablePayload(value);

  return Object.freeze({
    ...report,
    byteLength: report.estimatedBytes,
  });
}

function getConstructionPlaneBasis(plane) {
  return getWorkspaceConstructionPlaneBasis(
    typeof plane === "string" ? plane.toLowerCase() : plane,
  );
}

/* =========================================================
 * 01. MODULE METADATA
 * ========================================================= */

export const MOVE_COMMAND_VERSION = "1.0.0";

export const MOVE_COMMAND_PHASE = "5.4.1";

export const MOVE_COMMAND_CONTRACT_VERSION = 1;

export const MOVE_COMMAND_ID = COMMAND_ID.MOVE ?? "transform.move";

export const MOVE_COMMAND_EXECUTION_ENABLED = false;

export const MOVE_COMMAND_METADATA = Object.freeze({
  name: "JewelCAD Studio Move Command",

  version: MOVE_COMMAND_VERSION,

  phase: 5,

  step: MOVE_COMMAND_PHASE,

  contractVersion: MOVE_COMMAND_CONTRACT_VERSION,

  commandId: MOVE_COMMAND_ID,

  mode: "preview-only",

  coordinateSystem: "right-handed",

  upAxis: "Y",

  lengthUnit: "mm",

  angleUnit: "rad",

  executionEnabled: false,

  registrationEnabled: false,

  workspaceMutationEnabled: false,

  automaticCommitEnabled: false,

  geometryGenerationEnabled: false,

  exactGeometryEnabled: false,

  geometryWorkerEnabled: false,

  constraintSolvingEnabled: false,

  persistenceEnabled: false,

  backendIntegrationEnabled: false,

  phase4TechnicalAcceptance: "pending",

  phase51TechnicalAcceptance: "pending",

  phase52TechnicalAcceptance: "pending",

  phase53TechnicalAcceptance: "pending",

  phase54TechnicalAcceptance: "pending",

  deferredPhase3Steps: 5,

  runtimeVerified: false,
});

/* =========================================================
 * 02. CONSTANTS
 * ========================================================= */

export const MOVE_COMMAND_STATUS = Object.freeze({
  INVALID: "invalid",

  BLOCKED: "blocked",

  NO_OP: "no-op",

  PROPOSED: "proposed",

  UNVERIFIED: "unverified",
});

export const MOVE_RESTRICTION_TYPE = Object.freeze({
  NONE: "none",

  AXIS: "axis",

  PLANE: "plane",
});

export const MOVE_EULER_ORDER = Object.freeze({
  XYZ: "XYZ",

  XZY: "XZY",

  YXZ: "YXZ",

  YZX: "YZX",

  ZXY: "ZXY",

  ZYX: "ZYX",
});

export const MOVE_LOCAL_SPACE_MODE = Object.freeze({
  PER_OBJECT: "per-object",
});

export const MOVE_COMMAND_ERROR = Object.freeze({
  INVALID_DESCRIPTOR: "invalid-descriptor",

  INVALID_SNAPSHOT: "invalid-snapshot",

  INVALID_REQUEST: "invalid-request",

  INVALID_IDENTIFIER: "invalid-identifier",

  INVALID_VECTOR: "invalid-vector",

  INVALID_TRANSFORM: "invalid-transform",

  INVALID_UNIT: "invalid-unit",

  INVALID_REVISION: "invalid-revision",

  INVALID_SELECTION: "invalid-selection",

  INVALID_RESTRICTION: "invalid-restriction",

  INVALID_EULER_ORDER: "invalid-euler-order",

  INVALID_COORDINATE_SPACE: "invalid-coordinate-space",

  DUPLICATE_IDENTIFIER: "duplicate-identifier",

  OBJECT_NOT_FOUND: "object-not-found",

  LOCKED_OBJECT: "locked-object",

  HIDDEN_OBJECT: "hidden-object",

  STALE_WORKSPACE: "stale-workspace",

  STALE_OBJECT: "stale-object",

  TRANSLATION_LIMIT_EXCEEDED: "translation-limit-exceeded",

  COORDINATE_LIMIT_EXCEEDED: "coordinate-limit-exceeded",

  RESOURCE_LIMIT_EXCEEDED: "resource-limit-exceeded",

  UNSUPPORTED_TRANSFORM: "unsupported-transform",

  RESTRICTED_CAPABILITY: "restricted-capability",

  NON_SERIALIZABLE_PAYLOAD: "non-serializable-payload",

  NO_OP_TRANSLATION: "no-op-translation",

  UNVERIFIED_INTEGRATION: "unverified-integration",
});

const VALID_EULER_ORDERS = Object.freeze(Object.values(MOVE_EULER_ORDER));

const VALID_COORDINATE_SPACES = Object.freeze(Object.values(COORDINATE_SPACE));

const VALID_AXES = Object.freeze(Object.values(TRANSFORM_AXIS));

const VALID_PLANES = Object.freeze(Object.values(CONSTRUCTION_PLANE));

const VECTOR_COMPONENTS = Object.freeze(["x", "y", "z"]);

const ZERO_VECTOR = Object.freeze({
  x: 0,
  y: 0,
  z: 0,
});

/* =========================================================
 * 03. RESOURCE AND NUMERIC LIMITS
 * ========================================================= */

export const MOVE_COMMAND_LIMITS = Object.freeze({
  maximumIdentifierLength: 128,

  maximumWorkspaceObjects:
    BASIC_TOOLS_TRANSFORM_CONFIG.maximumSelectionSize * 10,

  maximumAffectedObjects: Math.min(
    BASIC_TOOLS_TRANSFORM_CONFIG.maximumSelectionSize,

    BASIC_TOOLS_COMMAND_CONFIG.maximumAffectedObjects,
  ),

  minimumDisplacement:
    BASIC_TOOLS_TRANSFORM_CONFIG.move.minimumIncrement ??
    BASIC_TOOLS_NUMERIC_CONFIG.minimumLength,

  maximumDisplacement:
    BASIC_TOOLS_TRANSFORM_CONFIG.move.maximumIncrement ??
    BASIC_TOOLS_NUMERIC_CONFIG.maximumLength,

  maximumCoordinateMagnitude:
    BASIC_TOOLS_NUMERIC_CONFIG.maximumCoordinateMagnitude,

  minimumRotation: BASIC_TOOLS_NUMERIC_CONFIG.minimumAngle,

  maximumRotation: BASIC_TOOLS_NUMERIC_CONFIG.maximumAngle,

  minimumScale: BASIC_TOOLS_NUMERIC_CONFIG.minimumScale,

  maximumScale: BASIC_TOOLS_NUMERIC_CONFIG.maximumScale,

  linearTolerance: BASIC_TOOLS_TOLERANCES.linear,

  angularTolerance: BASIC_TOOLS_TOLERANCES.angular,

  zeroTolerance: BASIC_TOOLS_TOLERANCES.zeroLength,

  maximumPayloadBytes: BASIC_TOOLS_COMMAND_CONFIG.maximumPayloadBytes,

  maximumDiagnosticIssues: 250,
});

export const MOVE_RESTRICTED_CAPABILITIES = Object.freeze([
  ...new Set([
    ...BASIC_TOOLS_RESTRICTED_CAPABILITIES,

    "sketchPrimitiveExecution",

    "sketchInteraction",

    "transformCommandExecution",

    "objectCommandExecution",

    "arrayCommandExecution",

    "commandExecution",

    "commandHistoryExecution",

    "constraintSolving",

    "previewGeometryExecution",

    "workspaceIntegration",
  ]),
]);

/* =========================================================
 * 04. GENERAL UTILITIES
 * ========================================================= */

function hasOwn(value, key) {
  return Object.prototype.hasOwnProperty.call(value, key);
}

function hasExactKeys(value, keys) {
  if (!isPlainObject(value)) {
    return false;
  }

  return (
    Object.keys(value).length === keys.length &&
    keys.every((key) => hasOwn(value, key))
  );
}

function hasAllowedKeys(value, required, optional = []) {
  if (!isPlainObject(value)) {
    return false;
  }

  const allowed = new Set([...required, ...optional]);

  return (
    required.every((key) => hasOwn(value, key)) &&
    Object.keys(value).every((key) => allowed.has(key))
  );
}

function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

function isRevision(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

export function isMoveIdentifier(value) {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= MOVE_COMMAND_LIMITS.maximumIdentifierLength &&
    /^[A-Za-z0-9][A-Za-z0-9._:-]*$/.test(value) &&
    !["__proto__", "prototype", "constructor"].includes(value)
  );
}

function cloneSerializable(value) {
  return JSON.parse(JSON.stringify(value));
}

function freezeSerializable(value) {
  if (value !== null && typeof value === "object") {
    for (const child of Object.values(value)) {
      freezeSerializable(child);
    }

    Object.freeze(value);
  }

  return value;
}

function cloneAndFreeze(value) {
  return freezeSerializable(cloneSerializable(value));
}

function normalizeZero(value) {
  return Object.is(value, -0) ? 0 : value;
}

function createVector(x, y, z) {
  return Object.freeze({
    x: normalizeZero(x),

    y: normalizeZero(y),

    z: normalizeZero(z),
  });
}

function vectorMagnitude(vector) {
  return Math.hypot(vector.x, vector.y, vector.z);
}

function vectorDot(first, second) {
  return first.x * second.x + first.y * second.y + first.z * second.z;
}

function vectorAdd(first, second) {
  return createVector(
    first.x + second.x,

    first.y + second.y,

    first.z + second.z,
  );
}

function vectorScale(vector, factor) {
  return createVector(
    vector.x * factor,

    vector.y * factor,

    vector.z * factor,
  );
}

function vectorsEqual(
  first,
  second,
  tolerance = MOVE_COMMAND_LIMITS.linearTolerance,
) {
  return (
    Math.abs(first.x - second.x) <= tolerance &&
    Math.abs(first.y - second.y) <= tolerance &&
    Math.abs(first.z - second.z) <= tolerance
  );
}

/* =========================================================
 * 05. VALIDATION REPORT UTILITIES
 * ========================================================= */

export function createMoveValidationIssue(code, path, message) {
  return Object.freeze({
    code,

    path,

    message,

    severity: "error",
  });
}

function createValidationReport(issues = [], complete = true) {
  const maximum = MOVE_COMMAND_LIMITS.maximumDiagnosticIssues;

  const boundedIssues = issues.slice(0, maximum);

  return Object.freeze({
    valid: complete && issues.length === 0,

    complete: complete && issues.length <= maximum,

    code: issues[0]?.code ?? VALIDATION_CODE.OK,

    issueCount: boundedIssues.length,

    issues: Object.freeze(boundedIssues),

    executionEnabled: false,
  });
}

function invalidReport(code, path, message) {
  return createValidationReport([
    createMoveValidationIssue(code, path, message),
  ]);
}

export class MoveCommandError extends Error {
  constructor(message, report) {
    super(message);

    this.name = "MoveCommandError";

    this.report = report;

    this.issues = report?.issues ?? Object.freeze([]);
  }
}

function assertValid(report, message) {
  if (!report.valid) {
    throw new MoveCommandError(
      message,

      report,
    );
  }
}

/* =========================================================
 * 06. SERIALIZABLE PAYLOAD VALIDATION
 * ========================================================= */

export function validateMoveSerializableData(
  value,
  { maximumBytes = MOVE_COMMAND_LIMITS.maximumPayloadBytes } = {},
) {
  if (
    !Number.isSafeInteger(maximumBytes) ||
    maximumBytes <= 0 ||
    maximumBytes > MOVE_COMMAND_LIMITS.maximumPayloadBytes
  ) {
    return invalidReport(
      MOVE_COMMAND_ERROR.INVALID_REQUEST,

      "maximumBytes",

      "Invalid serialization byte limit.",
    );
  }

  try {
    const report = validateSerializablePayload(value);

    if (
      report.valid !== true ||
      report.complete === false ||
      !Number.isSafeInteger(report.byteLength) ||
      report.byteLength > maximumBytes
    ) {
      return invalidReport(
        MOVE_COMMAND_ERROR.NON_SERIALIZABLE_PAYLOAD,

        "payload",

        "Payload is invalid, unsupported or oversized.",
      );
    }

    return Object.freeze({
      ...createValidationReport(),

      byteLength: report.byteLength,
    });
  } catch {
    return invalidReport(
      MOVE_COMMAND_ERROR.NON_SERIALIZABLE_PAYLOAD,

      "payload",

      "Payload inspection failed.",
    );
  }
}

/* =========================================================
 * 07. TRANSLATION VECTOR VALIDATION
 * ========================================================= */

export function validateMoveVector(
  vector,
  {
    path = "translation",

    maximumMagnitude = MOVE_COMMAND_LIMITS.maximumDisplacement,
  } = {},
) {
  if (
    !isFiniteNumber(maximumMagnitude) ||
    maximumMagnitude <= 0 ||
    maximumMagnitude > MOVE_COMMAND_LIMITS.maximumCoordinateMagnitude
  ) {
    return invalidReport(
      MOVE_COMMAND_ERROR.INVALID_VECTOR,

      path,

      "Invalid vector magnitude limit.",
    );
  }

  if (
    !validateMoveSerializableData(vector, { maximumBytes: 1024 }).valid ||
    !hasExactKeys(vector, VECTOR_COMPONENTS)
  ) {
    return invalidReport(
      MOVE_COMMAND_ERROR.INVALID_VECTOR,

      path,

      "Expected a serializable { x, y, z } vector.",
    );
  }

  const sharedValidation = validateVector3(vector, {
    path,

    maximumMagnitude,
  });

  if (!sharedValidation.valid) {
    return invalidReport(
      MOVE_COMMAND_ERROR.INVALID_VECTOR,

      path,

      "Vector contains invalid coordinates.",
    );
  }

  if (vectorMagnitude(vector) > maximumMagnitude) {
    return invalidReport(
      MOVE_COMMAND_ERROR.TRANSLATION_LIMIT_EXCEEDED,

      path,

      "Vector magnitude exceeds its allowed limit.",
    );
  }

  return createValidationReport();
}

export function createMoveVector(x = 0, y = 0, z = 0) {
  const vector = createVector(x, y, z);

  assertValid(
    validateMoveVector(vector),

    "Invalid move vector.",
  );

  return vector;
}

export function tryCreateMoveVector(x = 0, y = 0, z = 0) {
  try {
    return Object.freeze({
      ok: true,

      value: createMoveVector(x, y, z),

      issues: Object.freeze([]),

      executionEnabled: false,
    });
  } catch (error) {
    return Object.freeze({
      ok: false,

      value: null,

      issues:
        error.issues ??
        Object.freeze([
          createMoveValidationIssue(
            MOVE_COMMAND_ERROR.INVALID_VECTOR,

            "translation",

            "Move vector creation failed.",
          ),
        ]),

      executionEnabled: false,
    });
  }
}

/* =========================================================
 * 08. NUMERIC DISPLACEMENT VALIDATION
 * ========================================================= */

export function validateMoveDisplacement(
  displacement,
  { allowZero = true } = {},
) {
  if (!isFiniteNumber(displacement)) {
    return invalidReport(
      MOVE_COMMAND_ERROR.INVALID_VECTOR,

      "displacement",

      "Displacement must be a finite number.",
    );
  }

  const magnitude = Math.abs(displacement);

  if (magnitude > MOVE_COMMAND_LIMITS.maximumDisplacement) {
    return invalidReport(
      MOVE_COMMAND_ERROR.TRANSLATION_LIMIT_EXCEEDED,

      "displacement",

      "Displacement exceeds the maximum limit.",
    );
  }

  if (magnitude <= MOVE_COMMAND_LIMITS.zeroTolerance) {
    return allowZero
      ? createValidationReport()
      : invalidReport(
          MOVE_COMMAND_ERROR.NO_OP_TRANSLATION,

          "displacement",

          "Zero displacement is not permitted.",
        );
  }

  if (magnitude < MOVE_COMMAND_LIMITS.minimumDisplacement) {
    return invalidReport(
      MOVE_COMMAND_ERROR.INVALID_VECTOR,

      "displacement",

      "Displacement is below the minimum supported increment.",
    );
  }

  return createValidationReport();
}

export function parseMoveDisplacement(input) {
  if (typeof input === "number") {
    const report = validateMoveDisplacement(input);

    return Object.freeze({
      ...report,

      value: report.valid ? normalizeZero(input) : null,

      lengthUnit: "mm",
    });
  }

  if (typeof input !== "string" || input.length > 64) {
    return Object.freeze({
      ...invalidReport(
        MOVE_COMMAND_ERROR.INVALID_VECTOR,

        "input",

        "Invalid numeric displacement input.",
      ),

      value: null,

      lengthUnit: "mm",
    });
  }

  const normalized = input.trim();

  /*
   * Strict decimal input.
   *
   * Scientific notation, arithmetic expressions,
   * unit suffixes and non-finite values are rejected.
   */

  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(normalized)) {
    return Object.freeze({
      ...invalidReport(
        MOVE_COMMAND_ERROR.INVALID_VECTOR,

        "input",

        "Expected a decimal millimeter value.",
      ),

      value: null,

      lengthUnit: "mm",
    });
  }

  const value = Number(normalized);

  const report = validateMoveDisplacement(value);

  return Object.freeze({
    ...report,

    value: report.valid ? normalizeZero(value) : null,

    lengthUnit: "mm",
  });
}

/* =========================================================
 * 09. AXIS TRANSLATION FACTORY
 * ========================================================= */

export function createAxisMoveVector(axis, displacement) {
  if (!VALID_AXES.includes(axis)) {
    throw new MoveCommandError(
      "Unsupported translation axis.",

      invalidReport(
        MOVE_COMMAND_ERROR.INVALID_RESTRICTION,

        "axis",

        "Expected X, Y or Z.",
      ),
    );
  }

  assertValid(
    validateMoveDisplacement(displacement),

    "Invalid axis displacement.",
  );

  switch (axis) {
    case TRANSFORM_AXIS.X:
      return createMoveVector(displacement, 0, 0);

    case TRANSFORM_AXIS.Y:
      return createMoveVector(0, displacement, 0);

    case TRANSFORM_AXIS.Z:
      return createMoveVector(0, 0, displacement);

    default:
      throw new Error("Unsupported axis.");
  }
}

/* =========================================================
 * 10. CONSTRUCTION-PLANE TRANSLATION
 * ========================================================= */

export function createPlaneMoveVector(plane, u, v) {
  if (!VALID_PLANES.includes(plane)) {
    throw new MoveCommandError(
      "Unsupported construction plane.",

      invalidReport(
        MOVE_COMMAND_ERROR.INVALID_RESTRICTION,

        "plane",

        "Expected XY, XZ or YZ.",
      ),
    );
  }

  assertValid(
    validateMoveDisplacement(u),

    "Invalid plane U displacement.",
  );

  assertValid(
    validateMoveDisplacement(v),

    "Invalid plane V displacement.",
  );

  const basis = getConstructionPlaneBasis(plane);

  if (!basis) {
    throw new MoveCommandError(
      "Construction-plane basis unavailable.",

      invalidReport(
        MOVE_COMMAND_ERROR.INVALID_RESTRICTION,

        "plane",

        "Construction-plane basis could not be resolved.",
      ),
    );
  }

  const vector = vectorAdd(
    vectorScale(basis.u, u),

    vectorScale(basis.v, v),
  );

  assertValid(
    validateMoveVector(vector),

    "Plane translation exceeds its allowed limits.",
  );

  return vector;
}

/* =========================================================
 * 11. TRANSLATION RESTRICTION CONTRACT
 * ========================================================= */

/*
 * Restrictions are interpreted in the command's
 * declared coordinate space.
 *
 * World-space restriction:
 *   X/Y/Z and XY/XZ/YZ refer to world coordinates.
 *
 * Local-space restriction:
 *   X/Y/Z and XY/XZ/YZ refer to object-local axes.
 *
 * A local plane restriction does not automatically
 * constrain movement to the active world sketch plane.
 */

export const DEFAULT_MOVE_RESTRICTION = Object.freeze({
  type: MOVE_RESTRICTION_TYPE.NONE,

  axis: null,

  plane: null,
});

export function validateMoveRestriction(restriction) {
  if (
    !validateMoveSerializableData(restriction, { maximumBytes: 1024 }).valid ||
    !hasExactKeys(restriction, ["type", "axis", "plane"])
  ) {
    return invalidReport(
      MOVE_COMMAND_ERROR.INVALID_RESTRICTION,

      "restriction",

      "Invalid move restriction contract.",
    );
  }

  switch (restriction.type) {
    case MOVE_RESTRICTION_TYPE.NONE:
      return restriction.axis === null && restriction.plane === null
        ? createValidationReport()
        : invalidReport(
            MOVE_COMMAND_ERROR.INVALID_RESTRICTION,

            "restriction",

            "Unrestricted movement cannot specify an axis or plane.",
          );

    case MOVE_RESTRICTION_TYPE.AXIS:
      return VALID_AXES.includes(restriction.axis) && restriction.plane === null
        ? createValidationReport()
        : invalidReport(
            MOVE_COMMAND_ERROR.INVALID_RESTRICTION,

            "restriction.axis",

            "Axis restriction requires X, Y or Z.",
          );

    case MOVE_RESTRICTION_TYPE.PLANE:
      return VALID_PLANES.includes(restriction.plane) &&
        restriction.axis === null
        ? createValidationReport()
        : invalidReport(
            MOVE_COMMAND_ERROR.INVALID_RESTRICTION,

            "restriction.plane",

            "Plane restriction requires XY, XZ or YZ.",
          );

    default:
      return invalidReport(
        MOVE_COMMAND_ERROR.INVALID_RESTRICTION,

        "restriction.type",

        "Unsupported translation restriction.",
      );
  }
}

export function createMoveRestriction({
  type = MOVE_RESTRICTION_TYPE.NONE,

  axis = null,

  plane = null,
} = {}) {
  const restriction = {
    type,
    axis,
    plane,
  };

  assertValid(
    validateMoveRestriction(restriction),

    "Invalid translation restriction.",
  );

  return Object.freeze(restriction);
}

/* =========================================================
 * 12. RESTRICTION COMPATIBILITY
 * ========================================================= */

export function validateMoveVectorRestriction(
  vector,
  restriction = DEFAULT_MOVE_RESTRICTION,
) {
  const vectorReport = validateMoveVector(vector);

  if (!vectorReport.valid) {
    return vectorReport;
  }

  const restrictionReport = validateMoveRestriction(restriction);

  if (!restrictionReport.valid) {
    return restrictionReport;
  }

  const tolerance = MOVE_COMMAND_LIMITS.zeroTolerance;

  if (restriction.type === MOVE_RESTRICTION_TYPE.NONE) {
    return createValidationReport();
  }

  if (restriction.type === MOVE_RESTRICTION_TYPE.AXIS) {
    const allowedComponent = restriction.axis.toLowerCase();

    const invalidComponent = VECTOR_COMPONENTS.some(
      (component) =>
        component !== allowedComponent &&
        Math.abs(vector[component]) > tolerance,
    );

    return invalidComponent
      ? invalidReport(
          MOVE_COMMAND_ERROR.INVALID_RESTRICTION,

          "translation",

          "Translation contains movement outside its allowed axis.",
        )
      : createValidationReport();
  }

  const basis = getConstructionPlaneBasis(restriction.plane);

  if (!basis) {
    return invalidReport(
      MOVE_COMMAND_ERROR.INVALID_RESTRICTION,

      "restriction.plane",

      "Construction-plane basis is unavailable.",
    );
  }

  const normalDisplacement = vectorDot(vector, basis.normal);

  return Math.abs(normalDisplacement) <= tolerance
    ? createValidationReport()
    : invalidReport(
        MOVE_COMMAND_ERROR.INVALID_RESTRICTION,

        "translation",

        "Translation leaves its allowed construction plane.",
      );
}

/* =========================================================
 * 13. EULER ROTATION CONTRACT
 * ========================================================= */

/*
 * Euler angles are intrinsic rotations.
 *
 * Example:
 *
 * XYZ represents:
 *
 * R = Rx(x) * Ry(y) * Rz(z)
 *
 * Applied to a column vector, the rightmost
 * matrix acts first.
 *
 * This convention must match the actual
 * workspace and Three.js Euler configuration.
 */

export function validateMoveEulerOrder(order) {
  return VALID_EULER_ORDERS.includes(order)
    ? createValidationReport()
    : invalidReport(
        MOVE_COMMAND_ERROR.INVALID_EULER_ORDER,

        "rotationOrder",

        "An explicit supported Euler rotation order is required.",
      );
}

export function validateMoveRotation(rotation, order) {
  const orderReport = validateMoveEulerOrder(order);

  if (!orderReport.valid) {
    return orderReport;
  }

  if (
    !validateMoveSerializableData(rotation, { maximumBytes: 1024 }).valid ||
    !hasExactKeys(rotation, VECTOR_COMPONENTS)
  ) {
    return invalidReport(
      MOVE_COMMAND_ERROR.INVALID_TRANSFORM,

      "rotation",

      "Expected a finite Euler rotation vector.",
    );
  }

  for (const component of VECTOR_COMPONENTS) {
    const value = rotation[component];

    if (
      !isFiniteNumber(value) ||
      value < MOVE_COMMAND_LIMITS.minimumRotation ||
      value > MOVE_COMMAND_LIMITS.maximumRotation
    ) {
      return invalidReport(
        MOVE_COMMAND_ERROR.INVALID_TRANSFORM,

        `rotation.${component}`,

        "Euler rotation is outside its supported radian range.",
      );
    }
  }

  return createValidationReport();
}

/* =========================================================
 * 14. PURE AXIS ROTATION
 * ========================================================= */

function rotateAroundAxis(vector, axis, angle) {
  const cosine = Math.cos(angle);

  const sine = Math.sin(angle);

  switch (axis) {
    case "X":
      return createVector(
        vector.x,

        vector.y * cosine - vector.z * sine,

        vector.y * sine + vector.z * cosine,
      );

    case "Y":
      return createVector(
        vector.x * cosine + vector.z * sine,

        vector.y,

        -vector.x * sine + vector.z * cosine,
      );

    case "Z":
      return createVector(
        vector.x * cosine - vector.y * sine,

        vector.x * sine + vector.y * cosine,

        vector.z,
      );

    default:
      return null;
  }
}

/* =========================================================
 * 15. LOCAL-TO-WORLD TRANSLATION
 * ========================================================= */

/*
 * Translation uses the orientation of an object,
 * not its scale.
 *
 * A local displacement of 10 mm remains 10 mm,
 * even when the object's scale is not 1.
 *
 * Only root-level world-position transforms are
 * supported by this foundation.
 */

export function convertLocalMoveToWorld(translation, rotation, rotationOrder) {
  if (
    !validateMoveVector(translation).valid ||
    !validateMoveRotation(
      rotation,

      rotationOrder,
    ).valid
  ) {
    return null;
  }

  let result = createVector(
    translation.x,

    translation.y,

    translation.z,
  );

  const applicationOrder = rotationOrder.split("").reverse();

  for (const axis of applicationOrder) {
    result = rotateAroundAxis(
      result,

      axis,

      rotation[axis.toLowerCase()],
    );

    if (!result) {
      return null;
    }
  }

  const originalMagnitude = vectorMagnitude(translation);

  const convertedMagnitude = vectorMagnitude(result);

  const tolerance = Math.max(
    MOVE_COMMAND_LIMITS.linearTolerance,

    originalMagnitude * 1e-12,
  );

  if (
    !Number.isFinite(convertedMagnitude) ||
    Math.abs(originalMagnitude - convertedMagnitude) > tolerance
  ) {
    return null;
  }

  if (
    convertedMagnitude >
    MOVE_COMMAND_LIMITS.maximumDisplacement + tolerance
  ) {
    return null;
  }

  return result;
}

/* =========================================================
 * 16. WORLD-TO-LOCAL TRANSLATION
 * ========================================================= */

export function convertWorldMoveToLocal(translation, rotation, rotationOrder) {
  if (
    !validateMoveVector(translation).valid ||
    !validateMoveRotation(
      rotation,

      rotationOrder,
    ).valid
  ) {
    return null;
  }

  let result = createVector(
    translation.x,

    translation.y,

    translation.z,
  );

  /*
   * Inverse rotation:
   *
   * Reverse the forward application order
   * and negate every rotation angle.
   */

  for (const axis of rotationOrder) {
    result = rotateAroundAxis(
      result,

      axis,

      -rotation[axis.toLowerCase()],
    );

    if (!result) {
      return null;
    }
  }

  const magnitude = vectorMagnitude(result);

  const originalMagnitude = vectorMagnitude(translation);

  const tolerance = Math.max(
    MOVE_COMMAND_LIMITS.linearTolerance,

    originalMagnitude * 1e-12,
  );

  return Number.isFinite(magnitude) &&
    Math.abs(magnitude - originalMagnitude) <= tolerance
    ? result
    : null;
}

/* =========================================================
 * 17. TRANSFORM CONTRACT VALIDATION
 * ========================================================= */

/*
 * Proposed normalized transform contract:
 *
 * {
 *   position: { x, y, z },
 *   rotation: { x, y, z },
 *   scale: { x, y, z },
 *   rotationOrder: "XYZ"
 * }
 *
 * Position is expressed in world coordinates.
 * Parent-relative transforms are unsupported.
 */

export function validateMoveTransform(transform) {
  if (
    !validateMoveSerializableData(transform, { maximumBytes: 4096 }).valid ||
    !hasExactKeys(transform, ["position", "rotation", "scale", "rotationOrder"])
  ) {
    return invalidReport(
      MOVE_COMMAND_ERROR.INVALID_TRANSFORM,

      "transform",

      "Unsupported transform contract.",
    );
  }

  const sharedReport = validateTransform({
    position: transform.position,

    rotation: transform.rotation,

    scale: transform.scale,
  });

  if (!sharedReport.valid) {
    return invalidReport(
      MOVE_COMMAND_ERROR.INVALID_TRANSFORM,

      "transform",

      "Shared transform validation failed.",
    );
  }

  for (const field of ["position", "rotation", "scale"]) {
    if (
      !hasExactKeys(
        transform[field],

        VECTOR_COMPONENTS,
      )
    ) {
      return invalidReport(
        MOVE_COMMAND_ERROR.INVALID_TRANSFORM,

        `transform.${field}`,

        "Expected an exact three-component vector.",
      );
    }
  }

  const rotationReport = validateMoveRotation(
    transform.rotation,

    transform.rotationOrder,
  );

  if (!rotationReport.valid) {
    return rotationReport;
  }

  for (const component of VECTOR_COMPONENTS) {
    const position = transform.position[component];

    const scale = transform.scale[component];

    if (
      !isFiniteNumber(position) ||
      Math.abs(position) > MOVE_COMMAND_LIMITS.maximumCoordinateMagnitude
    ) {
      return invalidReport(
        MOVE_COMMAND_ERROR.COORDINATE_LIMIT_EXCEEDED,

        `transform.position.${component}`,

        "Position exceeds its coordinate limit.",
      );
    }

    if (
      !isFiniteNumber(scale) ||
      scale < MOVE_COMMAND_LIMITS.minimumScale ||
      scale > MOVE_COMMAND_LIMITS.maximumScale
    ) {
      return invalidReport(
        MOVE_COMMAND_ERROR.INVALID_TRANSFORM,

        `transform.scale.${component}`,

        "Scale must remain finite and positive.",
      );
    }
  }

  return createValidationReport();
}

/* =========================================================
 * 18. WORKSPACE OBJECT CONTRACT
 * ========================================================= */

/*
 * Proposed adapter object:
 *
 * {
 *   id: string,
 *   revision: number,
 *   visible: boolean,
 *   locked: boolean,
 *   parentId: null,
 *   transform: MoveTransform
 * }
 *
 * Hierarchical objects require a future verified
 * parent-matrix adapter and are not supported here.
 */

export function validateMoveWorkspaceObject(object) {
  if (
    !validateMoveSerializableData(object, { maximumBytes: 8192 }).valid ||
    !hasExactKeys(object, [
      "id",

      "revision",

      "visible",

      "locked",

      "parentId",

      "transform",
    ])
  ) {
    return invalidReport(
      MOVE_COMMAND_ERROR.INVALID_SNAPSHOT,

      "object",

      "Invalid normalized workspace object.",
    );
  }

  if (!isMoveIdentifier(object.id)) {
    return invalidReport(
      MOVE_COMMAND_ERROR.INVALID_IDENTIFIER,

      "object.id",

      "Invalid workspace object identifier.",
    );
  }

  if (!isRevision(object.revision)) {
    return invalidReport(
      MOVE_COMMAND_ERROR.INVALID_REVISION,

      "object.revision",

      "Invalid workspace object revision.",
    );
  }

  if (
    typeof object.visible !== "boolean" ||
    typeof object.locked !== "boolean"
  ) {
    return invalidReport(
      MOVE_COMMAND_ERROR.INVALID_SNAPSHOT,

      "object",

      "Visibility and locking flags must be boolean.",
    );
  }

  if (object.parentId !== null && !isMoveIdentifier(object.parentId)) {
    return invalidReport(
      MOVE_COMMAND_ERROR.INVALID_IDENTIFIER,

      "object.parentId",

      "Invalid parent object identifier.",
    );
  }

  return validateMoveTransform(object.transform);
}

/* =========================================================
 * 19. DEFAULT WORKSPACE SNAPSHOT
 * ========================================================= */

export const DEFAULT_MOVE_WORKSPACE_SNAPSHOT = freezeSerializable({
  contractVersion: MOVE_COMMAND_CONTRACT_VERSION,

  workspaceId: null,

  revision: 0,

  coordinateSystem: "right-handed",

  upAxis: "Y",

  lengthUnit: "mm",

  angleUnit: "rad",

  rotationConvention: "intrinsic-euler",

  positionSpace: "world",

  objects: [],

  selectedIds: [],

  executionEnabled: false,

  workspaceMutationEnabled: false,

  persistenceEnabled: false,
});

/* =========================================================
 * 20. SELECTION VALIDATION
 * ========================================================= */

export function validateMoveSelectionIds(
  identifiers,
  { allowEmpty = false } = {},
) {
  if (
    !validateMoveSerializableData(identifiers).valid ||
    !Array.isArray(identifiers)
  ) {
    return invalidReport(
      MOVE_COMMAND_ERROR.INVALID_SELECTION,

      "selectedIds",

      "Expected a serializable identifier array.",
    );
  }

  if (!allowEmpty && identifiers.length === 0) {
    return invalidReport(
      MOVE_COMMAND_ERROR.INVALID_SELECTION,

      "selectedIds",

      "At least one selected object is required.",
    );
  }

  if (identifiers.length > MOVE_COMMAND_LIMITS.maximumAffectedObjects) {
    return invalidReport(
      MOVE_COMMAND_ERROR.RESOURCE_LIMIT_EXCEEDED,

      "selectedIds",

      "Selected object limit exceeded.",
    );
  }

  const seen = new Set();

  for (const identifier of identifiers) {
    if (!isMoveIdentifier(identifier)) {
      return invalidReport(
        MOVE_COMMAND_ERROR.INVALID_IDENTIFIER,

        "selectedIds",

        "Selection contains an invalid identifier.",
      );
    }

    if (seen.has(identifier)) {
      return invalidReport(
        MOVE_COMMAND_ERROR.DUPLICATE_IDENTIFIER,

        "selectedIds",

        "Selection contains duplicate identifiers.",
      );
    }

    seen.add(identifier);
  }

  return createValidationReport();
}

/* =========================================================
 * 21. WORKSPACE SNAPSHOT VALIDATION
 * ========================================================= */

export function validateMoveWorkspaceSnapshot(snapshot) {
  const serialization = validateMoveSerializableData(snapshot);

  if (!serialization.valid) {
    return serialization;
  }

  if (
    !hasExactKeys(
      snapshot,

      Object.keys(DEFAULT_MOVE_WORKSPACE_SNAPSHOT),
    )
  ) {
    return invalidReport(
      MOVE_COMMAND_ERROR.INVALID_SNAPSHOT,

      "snapshot",

      "Unsupported normalized workspace snapshot.",
    );
  }

  if (
    snapshot.contractVersion !== MOVE_COMMAND_CONTRACT_VERSION ||
    snapshot.coordinateSystem !== "right-handed" ||
    snapshot.upAxis !== "Y" ||
    snapshot.lengthUnit !== "mm" ||
    snapshot.angleUnit !== "rad" ||
    snapshot.rotationConvention !== "intrinsic-euler" ||
    snapshot.positionSpace !== "world"
  ) {
    return invalidReport(
      MOVE_COMMAND_ERROR.INVALID_SNAPSHOT,

      "snapshot",

      "Workspace coordinate or transform convention is incompatible.",
    );
  }

  if (
    snapshot.executionEnabled !== false ||
    snapshot.workspaceMutationEnabled !== false ||
    snapshot.persistenceEnabled !== false
  ) {
    return invalidReport(
      MOVE_COMMAND_ERROR.RESTRICTED_CAPABILITY,

      "snapshot",

      "Restricted workspace capabilities must remain disabled.",
    );
  }

  if (
    snapshot.workspaceId !== null &&
    !isMoveIdentifier(snapshot.workspaceId)
  ) {
    return invalidReport(
      MOVE_COMMAND_ERROR.INVALID_IDENTIFIER,

      "workspaceId",

      "Invalid workspace identifier.",
    );
  }

  if (!isRevision(snapshot.revision)) {
    return invalidReport(
      MOVE_COMMAND_ERROR.INVALID_REVISION,

      "revision",

      "Invalid workspace revision.",
    );
  }

  if (
    !Array.isArray(snapshot.objects) ||
    snapshot.objects.length > MOVE_COMMAND_LIMITS.maximumWorkspaceObjects
  ) {
    return invalidReport(
      MOVE_COMMAND_ERROR.RESOURCE_LIMIT_EXCEEDED,

      "objects",

      "Workspace object collection is invalid or oversized.",
    );
  }

  const selectionReport = validateMoveSelectionIds(
    snapshot.selectedIds,

    { allowEmpty: true },
  );

  if (!selectionReport.valid) {
    return selectionReport;
  }

  if (
    snapshot.workspaceId === null &&
    (snapshot.objects.length > 0 || snapshot.selectedIds.length > 0)
  ) {
    return invalidReport(
      MOVE_COMMAND_ERROR.INVALID_SNAPSHOT,

      "workspaceId",

      "An active workspace is required.",
    );
  }

  const objectIds = new Set();

  const issues = [];

  for (let index = 0; index < snapshot.objects.length; index += 1) {
    const object = snapshot.objects[index];

    const report = validateMoveWorkspaceObject(object);

    if (!report.valid) {
      issues.push(
        ...report.issues.map((issue) =>
          createMoveValidationIssue(
            issue.code,

            `objects.${index}.${issue.path}`,

            issue.message,
          ),
        ),
      );
    } else {
      if (objectIds.has(object.id)) {
        issues.push(
          createMoveValidationIssue(
            MOVE_COMMAND_ERROR.DUPLICATE_IDENTIFIER,

            `objects.${index}.id`,

            "Duplicate workspace object identifier.",
          ),
        );
      }

      objectIds.add(object.id);
    }

    if (issues.length >= MOVE_COMMAND_LIMITS.maximumDiagnosticIssues) {
      return createValidationReport(
        issues,

        false,
      );
    }
  }

  for (const id of snapshot.selectedIds) {
    if (!objectIds.has(id)) {
      issues.push(
        createMoveValidationIssue(
          MOVE_COMMAND_ERROR.OBJECT_NOT_FOUND,

          "selectedIds",

          `Selected object "${id}" does not exist.`,
        ),
      );
    }
  }

  return createValidationReport(issues);
}

/* =========================================================
 * 22. SNAPSHOT FACTORY
 * ========================================================= */

export function createMoveWorkspaceSnapshot(input = {}) {
  assertValid(
    validateMoveSerializableData(input),

    "Invalid workspace snapshot input.",
  );

  if (
    !hasAllowedKeys(
      input,

      [],

      ["workspaceId", "revision", "objects", "selectedIds"],
    )
  ) {
    throw new MoveCommandError(
      "Unsupported workspace snapshot fields.",

      invalidReport(
        MOVE_COMMAND_ERROR.INVALID_SNAPSHOT,

        "input",

        "Unexpected snapshot field.",
      ),
    );
  }

  const snapshot = {
    ...DEFAULT_MOVE_WORKSPACE_SNAPSHOT,

    ...input,
  };

  assertValid(
    validateMoveWorkspaceSnapshot(snapshot),

    "Workspace snapshot validation failed.",
  );

  return cloneAndFreeze(snapshot);
}

/* =========================================================
 * 23. SELECTED OBJECT RESOLUTION
 * ========================================================= */

export function resolveMoveSelection(snapshot, selectedIds) {
  const snapshotReport = validateMoveWorkspaceSnapshot(snapshot);

  if (!snapshotReport.valid) {
    return Object.freeze({
      ...snapshotReport,

      objects: Object.freeze([]),
    });
  }

  const identifiers = selectedIds ?? snapshot.selectedIds;

  const selectionReport = validateMoveSelectionIds(identifiers);

  if (!selectionReport.valid) {
    return Object.freeze({
      ...selectionReport,

      objects: Object.freeze([]),
    });
  }

  const objectRegistry = new Map(
    snapshot.objects.map((object) => [object.id, object]),
  );

  const currentSelection = new Set(snapshot.selectedIds);

  const selectedObjects = [];

  const issues = [];

  for (const id of identifiers) {
    const object = objectRegistry.get(id);

    if (!object) {
      issues.push(
        createMoveValidationIssue(
          MOVE_COMMAND_ERROR.OBJECT_NOT_FOUND,

          id,

          "Selected object does not exist.",
        ),
      );

      continue;
    }

    if (!currentSelection.has(id)) {
      issues.push(
        createMoveValidationIssue(
          MOVE_COMMAND_ERROR.INVALID_SELECTION,

          id,

          "Object is not part of the current selection.",
        ),
      );

      continue;
    }

    if (object.locked) {
      issues.push(
        createMoveValidationIssue(
          MOVE_COMMAND_ERROR.LOCKED_OBJECT,

          id,

          "Locked objects cannot be moved.",
        ),
      );
    }

    if (!object.visible) {
      issues.push(
        createMoveValidationIssue(
          MOVE_COMMAND_ERROR.HIDDEN_OBJECT,

          id,

          "Hidden objects cannot be moved.",
        ),
      );
    }

    if (object.parentId !== null) {
      issues.push(
        createMoveValidationIssue(
          MOVE_COMMAND_ERROR.UNSUPPORTED_TRANSFORM,

          id,

          "Parent-relative transforms are unsupported.",
        ),
      );
    }

    selectedObjects.push(object);
  }

  const report = createValidationReport(issues);

  return Object.freeze({
    ...report,

    objects: report.valid ? cloneAndFreeze(selectedObjects) : Object.freeze([]),
  });
}

/* =========================================================
 * 24. MOVE COMMAND DESCRIPTOR
 * ========================================================= */

/*
 * This is a Move Command-specific proposal
 * descriptor, not a registered executable command.
 *
 * A future verified adapter must convert it to
 * the canonical commandTypes.js contract.
 */

const MOVE_DESCRIPTOR_KEYS = Object.freeze([
  "id",

  "type",

  "contractVersion",

  "coordinateSpace",

  "localSpaceMode",

  "translation",

  "restriction",

  "lengthUnit",

  "angleUnit",

  "mode",

  "executionEnabled",
]);

export function validateMoveCommandDescriptor(descriptor) {
  const serialization = validateMoveSerializableData(descriptor);

  if (!serialization.valid) {
    return serialization;
  }

  if (
    !hasExactKeys(
      descriptor,

      MOVE_DESCRIPTOR_KEYS,
    )
  ) {
    return invalidReport(
      MOVE_COMMAND_ERROR.INVALID_DESCRIPTOR,

      "descriptor",

      "Unsupported move descriptor contract.",
    );
  }

  if (
    !isMoveIdentifier(descriptor.id) ||
    descriptor.type !== MOVE_COMMAND_ID ||
    descriptor.contractVersion !== MOVE_COMMAND_CONTRACT_VERSION
  ) {
    return invalidReport(
      MOVE_COMMAND_ERROR.INVALID_DESCRIPTOR,

      "descriptor",

      "Invalid move descriptor identity.",
    );
  }

  if (descriptor.lengthUnit !== "mm" || descriptor.angleUnit !== "rad") {
    return invalidReport(
      MOVE_COMMAND_ERROR.INVALID_UNIT,

      "descriptor",

      "Move commands require millimeters and radians.",
    );
  }

  if (
    descriptor.mode !== "preview-only" ||
    descriptor.executionEnabled !== false
  ) {
    return invalidReport(
      MOVE_COMMAND_ERROR.RESTRICTED_CAPABILITY,

      "descriptor",

      "Only non-executable move proposals are supported.",
    );
  }

  if (!VALID_COORDINATE_SPACES.includes(descriptor.coordinateSpace)) {
    return invalidReport(
      MOVE_COMMAND_ERROR.INVALID_COORDINATE_SPACE,

      "coordinateSpace",

      "Expected world or local coordinate space.",
    );
  }

  if (descriptor.localSpaceMode !== MOVE_LOCAL_SPACE_MODE.PER_OBJECT) {
    return invalidReport(
      MOVE_COMMAND_ERROR.INVALID_COORDINATE_SPACE,

      "localSpaceMode",

      "Only per-object local movement is supported.",
    );
  }

  const restrictionReport = validateMoveVectorRestriction(
    descriptor.translation,

    descriptor.restriction,
  );

  if (!restrictionReport.valid) {
    return restrictionReport;
  }

  return validateMoveDisplacement(vectorMagnitude(descriptor.translation));
}

/* =========================================================
 * 25. MOVE COMMAND FACTORY
 * ========================================================= */

export function createMoveCommandDescriptor(input) {
  assertValid(
    validateMoveSerializableData(input),

    "Invalid move command input.",
  );

  if (
    !hasAllowedKeys(
      input,

      ["id", "translation"],

      ["coordinateSpace", "restriction"],
    )
  ) {
    throw new MoveCommandError(
      "Unsupported move command input.",

      invalidReport(
        MOVE_COMMAND_ERROR.INVALID_DESCRIPTOR,

        "input",

        "Missing or unsupported move command fields.",
      ),
    );
  }

  const descriptor = {
    id: input.id,

    type: MOVE_COMMAND_ID,

    contractVersion: MOVE_COMMAND_CONTRACT_VERSION,

    coordinateSpace: input.coordinateSpace ?? COORDINATE_SPACE.WORLD,

    localSpaceMode: MOVE_LOCAL_SPACE_MODE.PER_OBJECT,

    translation: input.translation,

    restriction: input.restriction ?? DEFAULT_MOVE_RESTRICTION,

    lengthUnit: "mm",

    angleUnit: "rad",

    mode: "preview-only",

    executionEnabled: false,
  };

  assertValid(
    validateMoveCommandDescriptor(descriptor),

    "Move command descriptor validation failed.",
  );

  return cloneAndFreeze(descriptor);
}

export function tryCreateMoveCommandDescriptor(input) {
  try {
    return Object.freeze({
      ok: true,

      value: createMoveCommandDescriptor(input),

      issues: Object.freeze([]),

      executionEnabled: false,
    });
  } catch (error) {
    return Object.freeze({
      ok: false,

      value: null,

      issues:
        error.issues ??
        Object.freeze([
          createMoveValidationIssue(
            MOVE_COMMAND_ERROR.INVALID_DESCRIPTOR,

            "descriptor",

            "Move descriptor creation failed.",
          ),
        ]),

      executionEnabled: false,
    });
  }
}

/* =========================================================
 * 26. AXIS MOVE COMMAND FACTORY
 * ========================================================= */

export function createAxisMoveCommand({
  id,

  axis,

  displacement,

  coordinateSpace = COORDINATE_SPACE.WORLD,
}) {
  return createMoveCommandDescriptor({
    id,

    coordinateSpace,

    translation: createAxisMoveVector(
      axis,

      displacement,
    ),

    restriction: createMoveRestriction({
      type: MOVE_RESTRICTION_TYPE.AXIS,

      axis,
    }),
  });
}

/* =========================================================
 * 27. PLANE MOVE COMMAND FACTORY
 * ========================================================= */

export function createPlaneMoveCommand({
  id,

  plane,

  u,

  v,

  coordinateSpace = COORDINATE_SPACE.WORLD,
}) {
  return createMoveCommandDescriptor({
    id,

    coordinateSpace,

    translation: createPlaneMoveVector(
      plane,

      u,

      v,
    ),

    restriction: createMoveRestriction({
      type: MOVE_RESTRICTION_TYPE.PLANE,

      plane,
    }),
  });
}

/* =========================================================
 * 28. NO-OP TRANSLATION DETECTION
 * ========================================================= */

export function isNoOpMove(translation) {
  if (!validateMoveVector(translation).valid) {
    return false;
  }

  return vectorMagnitude(translation) <= MOVE_COMMAND_LIMITS.zeroTolerance;
}

/* =========================================================
 * 29. REVISION-PROTECTED REQUEST CONTRACT
 * ========================================================= */

const MOVE_REQUEST_KEYS = Object.freeze([
  "requestId",

  "contractVersion",

  "descriptor",

  "workspaceId",

  "expectedWorkspaceRevision",

  "targets",

  "mode",

  "executionEnabled",
]);

export function validateMoveCommandRequest(request) {
  const serialization = validateMoveSerializableData(request);

  if (!serialization.valid) {
    return serialization;
  }

  if (
    !hasExactKeys(
      request,

      MOVE_REQUEST_KEYS,
    )
  ) {
    return invalidReport(
      MOVE_COMMAND_ERROR.INVALID_REQUEST,

      "request",

      "Unsupported move request contract.",
    );
  }

  if (
    !isMoveIdentifier(request.requestId) ||
    !isMoveIdentifier(request.workspaceId) ||
    request.contractVersion !== MOVE_COMMAND_CONTRACT_VERSION ||
    !isRevision(request.expectedWorkspaceRevision)
  ) {
    return invalidReport(
      MOVE_COMMAND_ERROR.INVALID_REQUEST,

      "request",

      "Invalid request identity or revision.",
    );
  }

  if (request.mode !== "preview-only" || request.executionEnabled !== false) {
    return invalidReport(
      MOVE_COMMAND_ERROR.RESTRICTED_CAPABILITY,

      "request",

      "Move request execution is prohibited.",
    );
  }

  const descriptorReport = validateMoveCommandDescriptor(request.descriptor);

  if (!descriptorReport.valid) {
    return descriptorReport;
  }

  if (
    !Array.isArray(request.targets) ||
    request.targets.length === 0 ||
    request.targets.length > MOVE_COMMAND_LIMITS.maximumAffectedObjects
  ) {
    return invalidReport(
      MOVE_COMMAND_ERROR.INVALID_SELECTION,

      "targets",

      "Invalid or oversized target collection.",
    );
  }

  const ids = [];

  for (const target of request.targets) {
    if (
      !hasExactKeys(target, ["objectId", "expectedRevision"]) ||
      !isMoveIdentifier(target.objectId) ||
      !isRevision(target.expectedRevision)
    ) {
      return invalidReport(
        MOVE_COMMAND_ERROR.INVALID_REQUEST,

        "targets",

        "Invalid target identifier or revision.",
      );
    }

    ids.push(target.objectId);
  }

  return validateMoveSelectionIds(ids);
}

/* =========================================================
 * 30. MOVE REQUEST FACTORY
 * ========================================================= */

export function createMoveCommandRequest({
  requestId,

  descriptor,

  snapshot,

  selectedIds,
}) {
  assertValid(
    validateMoveCommandDescriptor(descriptor),

    "Invalid move descriptor.",
  );

  const selection = resolveMoveSelection(
    snapshot,

    selectedIds,
  );

  assertValid(
    selection,

    "Move selection validation failed.",
  );

  const request = {
    requestId,

    contractVersion: MOVE_COMMAND_CONTRACT_VERSION,

    descriptor,

    workspaceId: snapshot.workspaceId,

    expectedWorkspaceRevision: snapshot.revision,

    targets: selection.objects.map((object) => ({
      objectId: object.id,

      expectedRevision: object.revision,
    })),

    mode: "preview-only",

    executionEnabled: false,
  };

  assertValid(
    validateMoveCommandRequest(request),

    "Move request validation failed.",
  );

  return cloneAndFreeze(request);
}

export function tryCreateMoveCommandRequest(input) {
  try {
    return Object.freeze({
      ok: true,

      value: createMoveCommandRequest(input),

      issues: Object.freeze([]),

      executionEnabled: false,
    });
  } catch (error) {
    return Object.freeze({
      ok: false,

      value: null,

      issues:
        error.issues ??
        Object.freeze([
          createMoveValidationIssue(
            MOVE_COMMAND_ERROR.INVALID_REQUEST,

            "request",

            "Move request creation failed.",
          ),
        ]),

      executionEnabled: false,
    });
  }
}

/* =========================================================
 * 31. REQUEST AND SNAPSHOT COMPATIBILITY
 * ========================================================= */

export function validateMoveRequestCompatibility(request, snapshot) {
  const requestReport = validateMoveCommandRequest(request);

  if (!requestReport.valid) {
    return requestReport;
  }

  const snapshotReport = validateMoveWorkspaceSnapshot(snapshot);

  if (!snapshotReport.valid) {
    return snapshotReport;
  }

  if (
    request.workspaceId !== snapshot.workspaceId ||
    request.expectedWorkspaceRevision !== snapshot.revision
  ) {
    return invalidReport(
      MOVE_COMMAND_ERROR.STALE_WORKSPACE,

      "expectedWorkspaceRevision",

      "Workspace identity or revision has changed.",
    );
  }

  const selection = resolveMoveSelection(
    snapshot,

    request.targets.map((target) => target.objectId),
  );

  if (!selection.valid) {
    return selection;
  }

  const objectRegistry = new Map(
    selection.objects.map((object) => [object.id, object]),
  );

  for (const target of request.targets) {
    const object = objectRegistry.get(target.objectId);

    if (!object || object.revision !== target.expectedRevision) {
      return invalidReport(
        MOVE_COMMAND_ERROR.STALE_OBJECT,

        target.objectId,

        "Target object revision has changed.",
      );
    }
  }

  return createValidationReport();
}

/* =========================================================
 * 32. WORLD TRANSLATION RESOLUTION
 * ========================================================= */

export function resolveMoveWorldTranslation(descriptor, transform) {
  if (
    !validateMoveCommandDescriptor(descriptor).valid ||
    !validateMoveTransform(transform).valid
  ) {
    return null;
  }

  if (descriptor.coordinateSpace === COORDINATE_SPACE.WORLD) {
    return createVector(
      descriptor.translation.x,

      descriptor.translation.y,

      descriptor.translation.z,
    );
  }

  if (descriptor.coordinateSpace === COORDINATE_SPACE.LOCAL) {
    return convertLocalMoveToWorld(
      descriptor.translation,

      transform.rotation,

      transform.rotationOrder,
    );
  }

  return null;
}

/* =========================================================
 * 33. POSITION LIMIT VALIDATION
 * ========================================================= */

export function validateMovePosition(position) {
  if (
    !validateMoveSerializableData(position, { maximumBytes: 1024 }).valid ||
    !hasExactKeys(
      position,

      VECTOR_COMPONENTS,
    )
  ) {
    return invalidReport(
      MOVE_COMMAND_ERROR.INVALID_VECTOR,

      "position",

      "Invalid position vector.",
    );
  }

  for (const component of VECTOR_COMPONENTS) {
    const value = position[component];

    if (
      !isFiniteNumber(value) ||
      Math.abs(value) > MOVE_COMMAND_LIMITS.maximumCoordinateMagnitude
    ) {
      return invalidReport(
        MOVE_COMMAND_ERROR.COORDINATE_LIMIT_EXCEEDED,

        `position.${component}`,

        "Position exceeds the supported coordinate range.",
      );
    }
  }

  return createValidationReport();
}

/* =========================================================
 * 34. PURE POSITION TRANSLATION
 * ========================================================= */

export function calculateMovedPosition(position, translation) {
  if (
    !validateMovePosition(position).valid ||
    !validateMoveVector(translation).valid
  ) {
    return null;
  }

  const proposedPosition = vectorAdd(
    position,

    translation,
  );

  if (!validateMovePosition(proposedPosition).valid) {
    return null;
  }

  return proposedPosition;
}

/* =========================================================
 * 35. IMMUTABLE TRANSFORM PROPOSAL
 * ========================================================= */

export function createMoveTransformProposal(object, descriptor) {
  assertValid(
    validateMoveWorkspaceObject(object),

    "Invalid move target.",
  );

  assertValid(
    validateMoveCommandDescriptor(descriptor),

    "Invalid move descriptor.",
  );

  if (object.locked || !object.visible || object.parentId !== null) {
    throw new MoveCommandError(
      "Object cannot be moved.",

      invalidReport(
        object.locked
          ? MOVE_COMMAND_ERROR.LOCKED_OBJECT
          : !object.visible
            ? MOVE_COMMAND_ERROR.HIDDEN_OBJECT
            : MOVE_COMMAND_ERROR.UNSUPPORTED_TRANSFORM,

        object.id,

        "Object is locked, hidden or uses an unsupported hierarchy.",
      ),
    );
  }

  const worldTranslation = resolveMoveWorldTranslation(
    descriptor,

    object.transform,
  );

  if (!worldTranslation) {
    throw new MoveCommandError(
      "Unable to resolve world translation.",

      invalidReport(
        MOVE_COMMAND_ERROR.INVALID_TRANSFORM,

        object.id,

        "Local-to-world conversion failed.",
      ),
    );
  }

  /*
   * Validate the actual resulting position.
   * No clamping or silent coordinate correction.
   */

  const position = vectorAdd(
    object.transform.position,

    worldTranslation,
  );

  assertValid(
    validateMovePosition(position),

    "Proposed position exceeds its coordinate limit.",
  );

  const before = cloneSerializable(object.transform);

  const after = {
    ...cloneSerializable(object.transform),

    position,
  };

  assertValid(
    validateMoveTransform(after),

    "Proposed transform is invalid.",
  );

  const proposal = {
    objectId: object.id,

    expectedRevision: object.revision,

    before,

    after,

    requestedTranslation: descriptor.translation,

    worldTranslation,

    coordinateSpace: descriptor.coordinateSpace,

    changed: !vectorsEqual(
      before.position,

      after.position,

      MOVE_COMMAND_LIMITS.zeroTolerance,
    ),

    executionEnabled: false,

    committed: false,
  };

  return cloneAndFreeze(proposal);
}

/* =========================================================
 * 36. TRANSFORM PROPOSAL VALIDATION
 * ========================================================= */

const TRANSFORM_PROPOSAL_KEYS = Object.freeze([
  "objectId",

  "expectedRevision",

  "before",

  "after",

  "requestedTranslation",

  "worldTranslation",

  "coordinateSpace",

  "changed",

  "executionEnabled",

  "committed",
]);

function vectorsExactlyEqual(first, second) {
  return VECTOR_COMPONENTS.every(
    (component) => first[component] === second[component],
  );
}

export function validateMoveTransformProposal(proposal) {
  const serialization = validateMoveSerializableData(proposal);

  if (!serialization.valid) {
    return serialization;
  }

  if (
    !hasExactKeys(
      proposal,

      TRANSFORM_PROPOSAL_KEYS,
    ) ||
    !isMoveIdentifier(proposal.objectId) ||
    !isRevision(proposal.expectedRevision)
  ) {
    return invalidReport(
      MOVE_COMMAND_ERROR.INVALID_TRANSFORM,

      "proposal",

      "Invalid transform proposal identity.",
    );
  }

  if (
    proposal.executionEnabled !== false ||
    proposal.committed !== false ||
    typeof proposal.changed !== "boolean"
  ) {
    return invalidReport(
      MOVE_COMMAND_ERROR.RESTRICTED_CAPABILITY,

      "proposal",

      "Proposal must remain uncommitted and non-executable.",
    );
  }

  if (!VALID_COORDINATE_SPACES.includes(proposal.coordinateSpace)) {
    return invalidReport(
      MOVE_COMMAND_ERROR.INVALID_COORDINATE_SPACE,

      "coordinateSpace",

      "Unsupported proposal coordinate space.",
    );
  }

  const beforeReport = validateMoveTransform(proposal.before);

  if (!beforeReport.valid) {
    return beforeReport;
  }

  const afterReport = validateMoveTransform(proposal.after);

  if (!afterReport.valid) {
    return afterReport;
  }

  if (
    !validateMoveVector(proposal.requestedTranslation).valid ||
    !validateMoveVector(proposal.worldTranslation).valid
  ) {
    return invalidReport(
      MOVE_COMMAND_ERROR.INVALID_VECTOR,

      "proposal.translation",

      "Invalid proposal translation.",
    );
  }

  /*
   * A move operation cannot change rotation,
   * rotation order or scale.
   */

  if (
    !vectorsExactlyEqual(
      proposal.before.rotation,

      proposal.after.rotation,
    ) ||
    !vectorsExactlyEqual(
      proposal.before.scale,

      proposal.after.scale,
    ) ||
    proposal.before.rotationOrder !== proposal.after.rotationOrder
  ) {
    return invalidReport(
      MOVE_COMMAND_ERROR.INVALID_TRANSFORM,

      "proposal.after",

      "Move proposal modifies non-position transform properties.",
    );
  }

  const expectedWorldTranslation =
    proposal.coordinateSpace === COORDINATE_SPACE.WORLD
      ? proposal.requestedTranslation
      : convertLocalMoveToWorld(
          proposal.requestedTranslation,

          proposal.before.rotation,

          proposal.before.rotationOrder,
        );

  if (
    !expectedWorldTranslation ||
    !vectorsEqual(
      expectedWorldTranslation,

      proposal.worldTranslation,
    )
  ) {
    return invalidReport(
      MOVE_COMMAND_ERROR.INVALID_TRANSFORM,

      "worldTranslation",

      "World translation does not match the requested coordinate space.",
    );
  }

  const expectedPosition = vectorAdd(
    proposal.before.position,

    proposal.worldTranslation,
  );

  if (
    !vectorsExactlyEqual(
      expectedPosition,

      proposal.after.position,
    )
  ) {
    return invalidReport(
      MOVE_COMMAND_ERROR.INVALID_TRANSFORM,

      "proposal.after.position",

      "Proposed position does not match the requested translation.",
    );
  }

  const expectedChanged = !vectorsEqual(
    proposal.before.position,

    proposal.after.position,

    MOVE_COMMAND_LIMITS.zeroTolerance,
  );

  if (proposal.changed !== expectedChanged) {
    return invalidReport(
      MOVE_COMMAND_ERROR.INVALID_TRANSFORM,

      "proposal.changed",

      "Proposal change flag is inconsistent.",
    );
  }

  return createValidationReport();
}

/* =========================================================
 * 37. ATOMIC BATCH PROPOSAL VALIDATION
 * ========================================================= */

export function validateMoveProposalBatch(proposals, request, snapshot) {
  const compatibility = validateMoveRequestCompatibility(
    request,

    snapshot,
  );

  if (!compatibility.valid) {
    return compatibility;
  }

  const serialization = validateMoveSerializableData(proposals);

  if (!serialization.valid) {
    return serialization;
  }

  if (
    !Array.isArray(proposals) ||
    proposals.length !== request.targets.length ||
    proposals.length > MOVE_COMMAND_LIMITS.maximumAffectedObjects
  ) {
    return invalidReport(
      MOVE_COMMAND_ERROR.INVALID_REQUEST,

      "proposals",

      "Proposal batch must contain every requested target.",
    );
  }

  const targetRegistry = new Map(
    request.targets.map((target) => [target.objectId, target]),
  );

  const objectRegistry = new Map(
    snapshot.objects.map((object) => [object.id, object]),
  );

  const seen = new Set();

  for (const proposal of proposals) {
    const validation = validateMoveTransformProposal(proposal);

    if (!validation.valid) {
      return validation;
    }

    if (seen.has(proposal.objectId)) {
      return invalidReport(
        MOVE_COMMAND_ERROR.DUPLICATE_IDENTIFIER,

        proposal.objectId,

        "Duplicate proposal target.",
      );
    }

    seen.add(proposal.objectId);

    const target = targetRegistry.get(proposal.objectId);

    const object = objectRegistry.get(proposal.objectId);

    if (
      !target ||
      !object ||
      proposal.expectedRevision !== target.expectedRevision
    ) {
      return invalidReport(
        MOVE_COMMAND_ERROR.STALE_OBJECT,

        proposal.objectId,

        "Proposal target or revision is inconsistent.",
      );
    }

    /*
     * Recalculate the expected proposal from
     * the authoritative supplied snapshot.
     *
     * Never trust a caller-provided before state.
     */

    let expected;

    try {
      expected = createMoveTransformProposal(
        object,

        request.descriptor,
      );
    } catch (error) {
      return (
        error.report ??
        invalidReport(
          MOVE_COMMAND_ERROR.INVALID_TRANSFORM,

          proposal.objectId,

          "Unable to validate expected proposal.",
        )
      );
    }

    if (
      proposal.coordinateSpace !== expected.coordinateSpace ||
      proposal.changed !== expected.changed ||
      !vectorsExactlyEqual(
        proposal.before.position,

        expected.before.position,
      ) ||
      !vectorsExactlyEqual(
        proposal.before.rotation,

        expected.before.rotation,
      ) ||
      !vectorsExactlyEqual(
        proposal.before.scale,

        expected.before.scale,
      ) ||
      proposal.before.rotationOrder !== expected.before.rotationOrder ||
      !vectorsExactlyEqual(
        proposal.after.position,

        expected.after.position,
      ) ||
      !vectorsExactlyEqual(
        proposal.requestedTranslation,

        expected.requestedTranslation,
      ) ||
      !vectorsExactlyEqual(
        proposal.worldTranslation,

        expected.worldTranslation,
      )
    ) {
      return invalidReport(
        MOVE_COMMAND_ERROR.INVALID_TRANSFORM,

        proposal.objectId,

        "Proposal differs from the validated request and snapshot.",
      );
    }
  }

  return createValidationReport();
}

/* =========================================================
 * 38. UNDO AND REDO METADATA FOUNDATION
 * ========================================================= */

/*
 * This metadata is not an undo history entry.
 *
 * No command has been committed.
 *
 * Future history integration must supply actual
 * committed revisions and transaction identity.
 */

export function createMoveHistoryMetadata(request, proposals, snapshot) {
  assertValid(
    validateMoveProposalBatch(
      proposals,

      request,

      snapshot,
    ),

    "Cannot create metadata for an invalid move batch.",
  );

  const changes = proposals
    .filter((proposal) => proposal.changed)
    .map((proposal) => ({
      objectId: proposal.objectId,

      originalRevision: proposal.expectedRevision,

      committedRevision: null,

      before: proposal.before,

      after: proposal.after,

      undoTranslation: vectorScale(
        proposal.worldTranslation,

        -1,
      ),

      redoTranslation: proposal.worldTranslation,
    }));

  const metadata = {
    contractVersion: MOVE_COMMAND_CONTRACT_VERSION,

    commandId: request.descriptor.id,

    commandType: MOVE_COMMAND_ID,

    requestId: request.requestId,

    workspaceId: request.workspaceId,

    originalWorkspaceRevision: request.expectedWorkspaceRevision,

    committedWorkspaceRevision: null,

    transactionId: null,

    status: "uncommitted-proposal",

    atomic: true,

    recordable: false,

    undoEnabled: false,

    redoEnabled: false,

    executionEnabled: false,

    affectedObjectCount: changes.length,

    changes,
  };

  assertValid(
    validateMoveSerializableData(metadata),

    "Move history metadata exceeds serialization limits.",
  );

  return cloneAndFreeze(metadata);
}

/* =========================================================
 * 39. RESTRICTED CAPABILITY VALIDATION
 * ========================================================= */

export function validateMoveRestrictions() {
  const issues = [];

  if (MOVE_COMMAND_EXECUTION_ENABLED !== false) {
    issues.push(
      createMoveValidationIssue(
        MOVE_COMMAND_ERROR.RESTRICTED_CAPABILITY,

        "executionEnabled",

        "Move command execution must remain disabled.",
      ),
    );
  }

  for (const capability of MOVE_RESTRICTED_CAPABILITIES) {
    if (BASIC_TOOLS_FEATURES[capability] !== false) {
      issues.push(
        createMoveValidationIssue(
          MOVE_COMMAND_ERROR.RESTRICTED_CAPABILITY,

          capability,

          "Restricted capability is enabled or unverified.",
        ),
      );
    }
  }

  return createValidationReport(issues);
}

/* =========================================================
 * 40. EMPTY PROPOSAL RESULT
 * ========================================================= */

function createEmptyMoveResult({
  status = MOVE_COMMAND_STATUS.INVALID,

  issues = [],

  requestId = null,

  workspaceId = null,

  expectedWorkspaceRevision = null,
} = {}) {
  return freezeSerializable({
    version: MOVE_COMMAND_VERSION,

    contractVersion: MOVE_COMMAND_CONTRACT_VERSION,

    valid: status === MOVE_COMMAND_STATUS.NO_OP,

    status,

    requestId,

    workspaceId,

    expectedWorkspaceRevision,

    affectedObjectCount: 0,

    changedObjectCount: 0,

    proposals: [],

    historyMetadata: null,

    issues: issues.slice(
      0,

      MOVE_COMMAND_LIMITS.maximumDiagnosticIssues,
    ),

    atomic: true,

    executionEnabled: false,

    committed: false,

    workspaceMutated: false,

    geometryGenerated: false,

    runtimeVerified: false,
  });
}

/* =========================================================
 * 41. PURE MOVE BATCH PROPOSAL
 * ========================================================= */

/*
 * This is the main public calculation function.
 *
 * It does not:
 *
 * - Execute a registered command
 * - Mutate the workspace
 * - Change object revisions
 * - Commit a transform
 * - Create geometry
 * - Write command history
 *
 * If any object fails, the entire batch is rejected.
 */

export function proposeMoveCommand(request, snapshot) {
  const restrictions = validateMoveRestrictions();

  if (!restrictions.valid) {
    return createEmptyMoveResult({
      status: MOVE_COMMAND_STATUS.BLOCKED,

      issues: restrictions.issues,
    });
  }

  const compatibility = validateMoveRequestCompatibility(
    request,

    snapshot,
  );

  if (!compatibility.valid) {
    return createEmptyMoveResult({
      status: MOVE_COMMAND_STATUS.INVALID,

      issues: compatibility.issues,
    });
  }

  const identity = {
    requestId: request.requestId,

    workspaceId: request.workspaceId,

    expectedWorkspaceRevision: request.expectedWorkspaceRevision,
  };

  if (isNoOpMove(request.descriptor.translation)) {
    return createEmptyMoveResult({
      ...identity,

      status: MOVE_COMMAND_STATUS.NO_OP,
    });
  }

  const registry = new Map(
    snapshot.objects.map((object) => [object.id, object]),
  );

  const proposals = [];

  try {
    for (const target of request.targets) {
      const object = registry.get(target.objectId);

      const proposal = createMoveTransformProposal(
        object,

        request.descriptor,
      );

      proposals.push(proposal);
    }

    const batchValidation = validateMoveProposalBatch(
      proposals,

      request,

      snapshot,
    );

    if (!batchValidation.valid) {
      return createEmptyMoveResult({
        ...identity,

        issues: batchValidation.issues,
      });
    }

    const changedObjectCount = proposals.filter(
      (proposal) => proposal.changed,
    ).length;

    if (changedObjectCount === 0) {
      return createEmptyMoveResult({
        ...identity,

        status: MOVE_COMMAND_STATUS.NO_OP,
      });
    }

    /*
     * Reject mixed changed/unchanged results.
     *
     * This avoids partial movement caused by
     * numerical precision loss.
     */

    if (changedObjectCount !== proposals.length) {
      return createEmptyMoveResult({
        ...identity,

        issues: [
          createMoveValidationIssue(
            MOVE_COMMAND_ERROR.INVALID_TRANSFORM,

            "proposals",

            "Atomic batch contains inconsistent movement results.",
          ),
        ],
      });
    }

    const historyMetadata = createMoveHistoryMetadata(
      request,

      proposals,

      snapshot,
    );

    const result = {
      version: MOVE_COMMAND_VERSION,

      contractVersion: MOVE_COMMAND_CONTRACT_VERSION,

      valid: true,

      status: MOVE_COMMAND_STATUS.PROPOSED,

      ...identity,

      affectedObjectCount: proposals.length,

      changedObjectCount,

      proposals,

      historyMetadata,

      issues: [],

      atomic: true,

      executionEnabled: false,

      committed: false,

      workspaceMutated: false,

      geometryGenerated: false,

      runtimeVerified: false,
    };

    const serialization = validateMoveSerializableData(result);

    if (!serialization.valid) {
      return createEmptyMoveResult({
        ...identity,

        issues: serialization.issues,
      });
    }

    return cloneAndFreeze(result);
  } catch (error) {
    return createEmptyMoveResult({
      ...identity,

      issues: error.issues ?? [
        createMoveValidationIssue(
          MOVE_COMMAND_ERROR.INVALID_TRANSFORM,

          "proposals",

          "Move proposal calculation failed.",
        ),
      ],
    });
  }
}

/* =========================================================
 * 42. CONVENIENCE PROPOSAL FACTORY
 * ========================================================= */

export function proposeMoveFromDescriptor({
  requestId,

  descriptor,

  snapshot,

  selectedIds,
}) {
  const requestResult = tryCreateMoveCommandRequest({
    requestId,

    descriptor,

    snapshot,

    selectedIds,
  });

  if (!requestResult.ok) {
    return createEmptyMoveResult({
      issues: requestResult.issues,
    });
  }

  return proposeMoveCommand(
    requestResult.value,

    snapshot,
  );
}

/* =========================================================
 * 43. PROPOSAL COMPATIBILITY REVALIDATION
 * ========================================================= */

/*
 * Revalidate an existing proposal against
 * the latest supplied workspace snapshot.
 *
 * This does not authorize committing it.
 */

export function revalidateMoveProposal(result, request, snapshot) {
  const serialization = validateMoveSerializableData(result);

  if (!serialization.valid) {
    return serialization;
  }

  const compatibility = validateMoveRequestCompatibility(
    request,

    snapshot,
  );

  if (!compatibility.valid) {
    return compatibility;
  }

  if (
    !isPlainObject(result) ||
    result.valid !== true ||
    result.status !== MOVE_COMMAND_STATUS.PROPOSED ||
    result.requestId !== request.requestId ||
    result.workspaceId !== request.workspaceId ||
    result.expectedWorkspaceRevision !== snapshot.revision ||
    result.executionEnabled !== false ||
    result.committed !== false ||
    result.workspaceMutated !== false
  ) {
    return invalidReport(
      MOVE_COMMAND_ERROR.INVALID_REQUEST,

      "result",

      "Proposal identity or state is incompatible.",
    );
  }

  const batchReport = validateMoveProposalBatch(
    result.proposals,

    request,

    snapshot,
  );

  if (!batchReport.valid) {
    return batchReport;
  }

  /*
   * Validate the complete result, including
   * history metadata and aggregate counters.
   */

  const expected = proposeMoveCommand(
    request,

    snapshot,
  );

  if (!expected.valid || expected.status !== MOVE_COMMAND_STATUS.PROPOSED) {
    return invalidReport(
      MOVE_COMMAND_ERROR.INVALID_REQUEST,

      "result",

      "Unable to reproduce the original move proposal.",
    );
  }

  if (canonicalSerialize(result) !== canonicalSerialize(expected)) {
    return invalidReport(
      MOVE_COMMAND_ERROR.INVALID_REQUEST,

      "result",

      "Move proposal differs from its expected canonical result.",
    );
  }

  return createValidationReport();
}

function canonicalSerialize(value) {
  if (Array.isArray(value)) {
    return "[" + value.map(canonicalSerialize).join(",") + "]";
  }

  if (value !== null && typeof value === "object") {
    return (
      "{" +
      Object.keys(value)
        .sort()
        .map(
          (key) => JSON.stringify(key) + ":" + canonicalSerialize(value[key]),
        )
        .join(",") +
      "}"
    );
  }

  return JSON.stringify(value);
}

/* =========================================================
 * 44. COMMAND EXECUTION GATE
 * ========================================================= */

/*
 * There is deliberately no executeMoveCommand,
 * commitMoveCommand, undoMoveCommand or
 * redoMoveCommand function.
 */

export function getMoveCommandExecutionGate() {
  return Object.freeze({
    allowed: false,

    status: MOVE_COMMAND_STATUS.BLOCKED,

    reason: "Move command execution is disabled during Phase 5.4.1.",

    registrationEnabled: false,

    commitEnabled: false,

    undoEnabled: false,

    redoEnabled: false,

    workspaceMutationEnabled: false,

    executionEnabled: false,
  });
}

export function isMoveCommandExecutionEnabled() {
  return false;
}

/* =========================================================
 * 45. DIAGNOSTIC REPORT UTILITIES
 * ========================================================= */

function createDiagnosticCheck(id, status, message) {
  return Object.freeze({
    id,

    status,

    passed: status === "passed",

    message,
  });
}

function createDiagnosticReport(type, checks) {
  const summary = Object.freeze({
    total: checks.length,

    passed: checks.filter((check) => check.status === "passed").length,

    failed: checks.filter((check) => check.status === "failed").length,

    warning: checks.filter((check) => check.status === "warning").length,

    unverified: checks.filter((check) => check.status === "unverified").length,
  });

  return Object.freeze({
    version: MOVE_COMMAND_VERSION,

    phase: MOVE_COMMAND_PHASE,

    type,

    status:
      summary.failed > 0
        ? "failed"
        : summary.unverified > 0
          ? "unverified"
          : summary.warning > 0
            ? "warning"
            : "passed",

    passed:
      summary.failed === 0 && summary.warning === 0 && summary.unverified === 0,

    summary,

    checks: Object.freeze([...checks]),

    executionEnabled: false,

    runtimeVerified: false,

    integrationVerified: false,

    phase4TechnicalAcceptance: "pending",

    phase51TechnicalAcceptance: "pending",

    phase52TechnicalAcceptance: "pending",

    phase53TechnicalAcceptance: "pending",

    phase54TechnicalAcceptance: "pending",

    deferredPhase3Steps: 5,
  });
}

/* =========================================================
 * 46. DEPENDENCY DIAGNOSTICS
 * ========================================================= */

export function inspectMoveCommandDependencies() {
  const checks = [];

  function add(id, passed, message) {
    checks.push(
      createDiagnosticCheck(
        id,

        passed ? "passed" : "failed",

        message,
      ),
    );
  }

  add(
    "coordinate-system",

    BASIC_TOOLS_COORDINATES.handedness === "right" &&
      BASIC_TOOLS_COORDINATES.upAxis === "Y" &&
      BASIC_TOOLS_COORDINATES.lengthUnit === "mm" &&
      BASIC_TOOLS_COORDINATES.angleUnit === "rad",

    "Right-handed Y-up millimeter/radian compatibility.",
  );

  add(
    "move-command-identifier",

    MOVE_COMMAND_ID === "transform.move" &&
      Object.values(COMMAND_ID).includes(MOVE_COMMAND_ID),

    "Shared Move Command identifier compatibility.",
  );

  add(
    "coordinate-spaces",

    VALID_COORDINATE_SPACES.includes("world") &&
      VALID_COORDINATE_SPACES.includes("local"),

    "World and local coordinate-space definitions.",
  );

  add(
    "numeric-limits",

    Number.isFinite(MOVE_COMMAND_LIMITS.minimumDisplacement) &&
      Number.isFinite(MOVE_COMMAND_LIMITS.maximumDisplacement) &&
      MOVE_COMMAND_LIMITS.minimumDisplacement > 0 &&
      MOVE_COMMAND_LIMITS.maximumDisplacement >=
        MOVE_COMMAND_LIMITS.minimumDisplacement,

    "Finite translation limits.",
  );

  add(
    "selection-limits",

    Number.isSafeInteger(MOVE_COMMAND_LIMITS.maximumAffectedObjects) &&
      MOVE_COMMAND_LIMITS.maximumAffectedObjects > 0,

    "Bounded affected-object limits.",
  );

  add(
    "serialization-utility",

    typeof validateSerializablePayload === "function",

    "Shared serializable payload validator.",
  );

  add(
    "transform-validator",

    typeof validateTransform === "function",

    "Shared transform validation utility.",
  );

  add(
    "vector-validator",

    typeof validateVector3 === "function",

    "Shared vector validation utility.",
  );

  add(
    "construction-plane-utility",

    typeof getConstructionPlaneBasis === "function",

    "Shared construction-plane basis utility.",
  );

  add(
    "xz-plane-convention",

    (() => {
      const basis = getConstructionPlaneBasis("XZ");

      return (
        basis !== null &&
        basis.u.x === 1 &&
        basis.v.z === -1 &&
        basis.normal.y === 1
      );
    })(),

    "Right-handed XZ construction-plane convention.",
  );

  const pendingDependencies = [
    "commandTypes.js",

    "commandRegistry.js",

    "commandValidation.js",

    "workspaceStore.js",

    "sketchTypes.js",

    "sketchUtils.js",

    "existing-transform-controls",

    "existing-viewport-components",

    "existing-command-history",
  ];

  for (const dependency of pendingDependencies) {
    checks.push(
      createDiagnosticCheck(
        dependency,

        "unverified",

        "Actual repository contract requires inspection before integration.",
      ),
    );
  }

  return Object.freeze(checks);
}

/* =========================================================
 * 47. TRANSFORM COMPATIBILITY DIAGNOSTICS
 * ========================================================= */

export function inspectMoveTransformCompatibility() {
  const checks = [];

  const restrictions = validateMoveRestrictions();

  checks.push(
    createDiagnosticCheck(
      "execution-restrictions",

      restrictions.valid ? "passed" : "failed",

      "Restricted capabilities remain disabled.",
    ),
  );

  checks.push(
    createDiagnosticCheck(
      "execution-gate",

      getMoveCommandExecutionGate().allowed === false ? "passed" : "failed",

      "Move command execution gate is closed.",
    ),
  );

  const pendingChecks = [
    [
      "workspace-euler-order",

      "Confirm the actual workspace Euler rotation order.",
    ],

    [
      "three-euler-equivalence",

      "Compare all six intrinsic Euler orders against Three.js.",
    ],

    [
      "workspace-position-space",

      "Confirm that adapter positions are expressed in world space.",
    ],

    ["parent-transform-handling", "Confirm hierarchical objects are excluded."],

    [
      "local-multiple-selection",

      "Confirm per-object local movement matches the intended UX.",
    ],

    [
      "workspace-revision-contract",

      "Verify workspace revision changes for all relevant mutations.",
    ],

    [
      "object-revision-contract",

      "Verify object revisions and transform updates.",
    ],

    [
      "command-registration",

      "Confirm no active command handler is registered.",
    ],

    [
      "undo-redo-integration",

      "Verify future history integration uses committed revisions.",
    ],

    [
      "viewport-transform-integration",

      "Verify future visual proposal integration.",
    ],

    [
      "performance-benchmark",

      "Measure validation and proposal calculation with realistic object counts.",
    ],
  ];

  for (const [id, message] of pendingChecks) {
    checks.push(
      createDiagnosticCheck(
        id,

        "unverified",

        message,
      ),
    );
  }

  return Object.freeze(checks);
}

/* =========================================================
 * 48. MAIN COMPATIBILITY DIAGNOSTICS
 * ========================================================= */

export function runMoveCommandDiagnostics({
  snapshot = DEFAULT_MOVE_WORKSPACE_SNAPSHOT,
} = {}) {
  const checks = [
    ...inspectMoveCommandDependencies(),

    ...inspectMoveTransformCompatibility(),
  ];

  const snapshotReport = validateMoveWorkspaceSnapshot(snapshot);

  checks.push(
    createDiagnosticCheck(
      "workspace-snapshot",

      snapshotReport.valid ? "passed" : "failed",

      "Normalized workspace snapshot contract.",
    ),
  );

  checks.push(
    createDiagnosticCheck(
      "technical-acceptance",

      "unverified",

      "Phase 4, Phase 5.1, Phase 5.2 and Phase 5.3 acceptance remains pending.",
    ),
  );

  return createDiagnosticReport(
    "integration",

    checks,
  );
}

/* =========================================================
 * 49. ISOLATED FIXTURE FACTORIES
 * ========================================================= */

/*
 * Fixtures exist only for explicitly invoked
 * pure-function self-checks.
 *
 * They are never added to the workspace store.
 */

function createFixtureTransform({
  position = {
    x: 0,
    y: 0,
    z: 0,
  },

  rotation = {
    x: 0,
    y: 0,
    z: 0,
  },

  scale = {
    x: 1,
    y: 1,
    z: 1,
  },

  rotationOrder = "XYZ",
} = {}) {
  return {
    position,

    rotation,

    scale,

    rotationOrder,
  };
}

function createFixtureObject({
  id = "fixture-object-1",

  revision = 1,

  visible = true,

  locked = false,

  parentId = null,

  transform = createFixtureTransform(),
} = {}) {
  return {
    id,

    revision,

    visible,

    locked,

    parentId,

    transform,
  };
}

function createFixtureSnapshot({
  objects = [createFixtureObject()],

  selectedIds = objects.map((object) => object.id),

  revision = 10,
} = {}) {
  return {
    ...DEFAULT_MOVE_WORKSPACE_SNAPSHOT,

    workspaceId: "fixture-workspace",

    revision,

    objects,

    selectedIds,
  };
}

function createFixtureDescriptor({
  translation = {
    x: 10,
    y: 0,
    z: 0,
  },

  coordinateSpace = COORDINATE_SPACE.WORLD,

  restriction = DEFAULT_MOVE_RESTRICTION,
} = {}) {
  return createMoveCommandDescriptor({
    id: "fixture-move-command",

    translation,

    coordinateSpace,

    restriction,
  });
}

function createFixtureRequest(
  snapshot = createFixtureSnapshot(),

  descriptor = createFixtureDescriptor(),
) {
  return createMoveCommandRequest({
    requestId: "fixture-move-request",

    descriptor,

    snapshot,
  });
}

function expectVector(actual, expected, tolerance = 1e-8) {
  return (
    actual !== null &&
    typeof actual === "object" &&
    vectorsEqual(
      actual,

      expected,

      tolerance,
    )
  );
}

function fixtureProposal({
  snapshot = createFixtureSnapshot(),

  descriptor = createFixtureDescriptor(),
} = {}) {
  return proposeMoveCommand(
    createFixtureRequest(
      snapshot,

      descriptor,
    ),

    snapshot,
  );
}

/* =========================================================
 * 50. PURE-FUNCTION SELF-CHECKS
 * ========================================================= */

export function runMoveCommandSelfChecks() {
  const checks = [];

  function check(id, assertion) {
    try {
      const passed = assertion() === true;

      checks.push(
        createDiagnosticCheck(
          id,

          passed ? "passed" : "failed",

          passed ? "Assertion passed." : "Assertion failed.",
        ),
      );
    } catch (error) {
      checks.push(
        createDiagnosticCheck(
          id,

          "failed",

          error instanceof Error
            ? error.message
            : "Assertion threw an exception.",
        ),
      );
    }
  }

  function rejects(assertion) {
    try {
      assertion();

      return false;
    } catch {
      return true;
    }
  }

  /* -------------------------------------------------------
   * 50.1 Configuration and execution restrictions
   * ------------------------------------------------------- */

  check(
    "execution-disabled",

    () => isMoveCommandExecutionEnabled() === false,
  );

  check(
    "execution-gate-closed",

    () => getMoveCommandExecutionGate().allowed === false,
  );

  check(
    "restricted-capabilities",

    () => validateMoveRestrictions().valid,
  );

  check(
    "default-snapshot-valid",

    () => validateMoveWorkspaceSnapshot(DEFAULT_MOVE_WORKSPACE_SNAPSHOT).valid,
  );

  /* -------------------------------------------------------
   * 50.2 Numeric validation
   * ------------------------------------------------------- */

  check(
    "finite-displacement",

    () => validateMoveDisplacement(10).valid,
  );

  check(
    "negative-displacement",

    () => validateMoveDisplacement(-10).valid,
  );

  check(
    "zero-displacement",

    () => validateMoveDisplacement(0).valid,
  );

  check(
    "zero-displacement-rejected-when-required",

    () =>
      !validateMoveDisplacement(
        0,

        { allowZero: false },
      ).valid,
  );

  check(
    "nan-displacement-rejected",

    () => !validateMoveDisplacement(NaN).valid,
  );

  check(
    "infinite-displacement-rejected",

    () => !validateMoveDisplacement(Infinity).valid,
  );

  check(
    "oversized-displacement-rejected",

    () =>
      !validateMoveDisplacement(MOVE_COMMAND_LIMITS.maximumDisplacement + 1)
        .valid,
  );

  check(
    "subminimum-displacement-rejected",

    () =>
      !validateMoveDisplacement(MOVE_COMMAND_LIMITS.minimumDisplacement / 2)
        .valid,
  );

  check(
    "decimal-input-parsed",

    () => {
      const result = parseMoveDisplacement("12.5");

      return result.valid && result.value === 12.5;
    },
  );

  check(
    "negative-decimal-input-parsed",

    () => parseMoveDisplacement("-2.5").value === -2.5,
  );

  check(
    "scientific-notation-rejected",

    () => !parseMoveDisplacement("1e3").valid,
  );

  check(
    "expression-rejected",

    () => !parseMoveDisplacement("2+3").valid,
  );

  check(
    "unit-suffix-rejected",

    () => !parseMoveDisplacement("10mm").valid,
  );

  check(
    "blank-input-rejected",

    () => !parseMoveDisplacement(" ").valid,
  );

  /* -------------------------------------------------------
   * 50.3 Translation vector validation
   * ------------------------------------------------------- */

  check(
    "valid-vector",

    () =>
      validateMoveVector({
        x: 10,

        y: 5,

        z: -2,
      }).valid,
  );

  check(
    "missing-vector-component-rejected",

    () =>
      !validateMoveVector({
        x: 10,

        y: 5,
      }).valid,
  );

  check(
    "non-finite-vector-rejected",

    () =>
      !validateMoveVector({
        x: Infinity,

        y: 0,

        z: 0,
      }).valid,
  );

  check(
    "aggregate-vector-magnitude-rejected",

    () =>
      !validateMoveVector({
        x: MOVE_COMMAND_LIMITS.maximumDisplacement,

        y: MOVE_COMMAND_LIMITS.maximumDisplacement,

        z: 0,
      }).valid,
  );

  check(
    "immutable-vector",

    () => Object.isFrozen(createMoveVector(1, 2, 3)),
  );

  /* -------------------------------------------------------
   * 50.4 Axis and plane restrictions
   * ------------------------------------------------------- */

  check(
    "x-axis-vector",

    () =>
      expectVector(
        createAxisMoveVector("X", 10),

        {
          x: 10,
          y: 0,
          z: 0,
        },
      ),
  );

  check(
    "y-axis-vector",

    () =>
      expectVector(
        createAxisMoveVector("Y", -5),

        {
          x: 0,
          y: -5,
          z: 0,
        },
      ),
  );

  check(
    "z-axis-vector",

    () =>
      expectVector(
        createAxisMoveVector("Z", 7),

        {
          x: 0,
          y: 0,
          z: 7,
        },
      ),
  );

  check(
    "invalid-axis-rejected",

    () => rejects(() => createAxisMoveVector("W", 10)),
  );

  check(
    "xy-plane-vector",

    () =>
      expectVector(
        createPlaneMoveVector("XY", 2, 3),

        {
          x: 2,
          y: 3,
          z: 0,
        },
      ),
  );

  check(
    "xz-plane-vector",

    () =>
      expectVector(
        createPlaneMoveVector("XZ", 2, 3),

        {
          x: 2,
          y: 0,
          z: -3,
        },
      ),
  );

  check(
    "yz-plane-vector",

    () =>
      expectVector(
        createPlaneMoveVector("YZ", 2, 3),

        {
          x: 0,
          y: 2,
          z: 3,
        },
      ),
  );

  check(
    "axis-restriction-violation",

    () =>
      !validateMoveVectorRestriction(
        {
          x: 10,
          y: 1,
          z: 0,
        },

        createMoveRestriction({
          type: "axis",

          axis: "X",
        }),
      ).valid,
  );

  check(
    "plane-restriction-violation",

    () =>
      !validateMoveVectorRestriction(
        {
          x: 10,
          y: 1,
          z: 0,
        },

        createMoveRestriction({
          type: "plane",

          plane: "XZ",
        }),
      ).valid,
  );

  /* -------------------------------------------------------
   * 50.5 Euler rotation compatibility
   * ------------------------------------------------------- */

  check(
    "explicit-euler-order-required",

    () => !validateMoveEulerOrder(undefined).valid,
  );

  check(
    "unsupported-euler-order-rejected",

    () => !validateMoveEulerOrder("XXY").valid,
  );

  check(
    "local-x-rotated-around-y",

    () =>
      expectVector(
        convertLocalMoveToWorld(
          {
            x: 10,
            y: 0,
            z: 0,
          },

          {
            x: 0,
            y: Math.PI / 2,
            z: 0,
          },

          "XYZ",
        ),

        {
          x: 0,
          y: 0,
          z: -10,
        },
      ),
  );

  check(
    "local-x-rotated-around-z",

    () =>
      expectVector(
        convertLocalMoveToWorld(
          {
            x: 10,
            y: 0,
            z: 0,
          },

          {
            x: 0,
            y: 0,
            z: Math.PI / 2,
          },

          "XYZ",
        ),

        {
          x: 0,
          y: 10,
          z: 0,
        },
      ),
  );

  for (const order of VALID_EULER_ORDERS) {
    check(
      `euler-round-trip-${order}`,

      () => {
        const original = {
          x: 2,

          y: -3,

          z: 4,
        };

        const rotation = {
          x: 0.31,

          y: -0.72,

          z: 1.14,
        };

        const world = convertLocalMoveToWorld(
          original,

          rotation,

          order,
        );

        if (!world) {
          return false;
        }

        const local = convertWorldMoveToLocal(
          world,

          rotation,

          order,
        );

        return expectVector(
          local,

          original,
        );
      },
    );
  }

  check(
    "local-translation-preserves-length",

    () => {
      const result = convertLocalMoveToWorld(
        {
          x: 3,
          y: 4,
          z: 0,
        },

        {
          x: 0.2,
          y: 0.5,
          z: 0.9,
        },

        "ZYX",
      );

      return result !== null && Math.abs(vectorMagnitude(result) - 5) <= 1e-8;
    },
  );

  /* -------------------------------------------------------
   * 50.6 Descriptor validation
   * ------------------------------------------------------- */

  check(
    "valid-descriptor",

    () => validateMoveCommandDescriptor(createFixtureDescriptor()).valid,
  );

  check(
    "descriptor-immutable",

    () => {
      const descriptor = createFixtureDescriptor();

      return (
        Object.isFrozen(descriptor) &&
        Object.isFrozen(descriptor.translation) &&
        Object.isFrozen(descriptor.restriction)
      );
    },
  );

  check(
    "descriptor-execution-flag-rejected",

    () =>
      !validateMoveCommandDescriptor({
        ...createFixtureDescriptor(),

        executionEnabled: true,
      }).valid,
  );

  check(
    "unsupported-unit-rejected",

    () =>
      !validateMoveCommandDescriptor({
        ...createFixtureDescriptor(),

        lengthUnit: "cm",
      }).valid,
  );

  check(
    "invalid-coordinate-space-rejected",

    () =>
      !validateMoveCommandDescriptor({
        ...createFixtureDescriptor(),

        coordinateSpace: "screen",
      }).valid,
  );

  check(
    "zero-translation-detected",

    () => isNoOpMove(ZERO_VECTOR),
  );

  /* -------------------------------------------------------
   * 50.7 Workspace and selection validation
   * ------------------------------------------------------- */

  check(
    "workspace-snapshot-valid",

    () => validateMoveWorkspaceSnapshot(createFixtureSnapshot()).valid,
  );

  check(
    "duplicate-object-rejected",

    () =>
      !validateMoveWorkspaceSnapshot(
        createFixtureSnapshot({
          objects: [createFixtureObject(), createFixtureObject()],

          selectedIds: [],
        }),
      ).valid,
  );

  check(
    "duplicate-selection-rejected",

    () => !validateMoveSelectionIds(["object-1", "object-1"]).valid,
  );

  check(
    "empty-selection-rejected",

    () => !validateMoveSelectionIds([]).valid,
  );

  check(
    "stale-selection-rejected",

    () =>
      !validateMoveWorkspaceSnapshot(
        createFixtureSnapshot({
          selectedIds: ["missing-object"],
        }),
      ).valid,
  );

  check(
    "locked-object-rejected",

    () =>
      !resolveMoveSelection(
        createFixtureSnapshot({
          objects: [
            createFixtureObject({
              locked: true,
            }),
          ],
        }),
      ).valid,
  );

  check(
    "hidden-object-rejected",

    () =>
      !resolveMoveSelection(
        createFixtureSnapshot({
          objects: [
            createFixtureObject({
              visible: false,
            }),
          ],
        }),
      ).valid,
  );

  check(
    "parent-relative-object-rejected",

    () =>
      !resolveMoveSelection(
        createFixtureSnapshot({
          objects: [
            createFixtureObject({
              parentId: "parent-object",
            }),
          ],
        }),
      ).valid,
  );

  check(
    "oversized-selection-rejected",

    () =>
      !validateMoveSelectionIds(
        Array.from(
          {
            length: MOVE_COMMAND_LIMITS.maximumAffectedObjects + 1,
          },

          (_, index) => `object-${index}`,
        ),
      ).valid,
  );

  /* -------------------------------------------------------
   * 50.8 Revision protection
   * ------------------------------------------------------- */

  check(
    "request-valid",

    () => validateMoveCommandRequest(createFixtureRequest()).valid,
  );

  check(
    "request-immutable",

    () => {
      const request = createFixtureRequest();

      return (
        Object.isFrozen(request) &&
        Object.isFrozen(request.targets) &&
        Object.isFrozen(request.targets[0])
      );
    },
  );

  check(
    "stale-workspace-revision-rejected",

    () => {
      const snapshot = createFixtureSnapshot();

      const request = createFixtureRequest(snapshot);

      return !validateMoveRequestCompatibility(
        request,

        {
          ...snapshot,

          revision: snapshot.revision + 1,
        },
      ).valid;
    },
  );

  check(
    "stale-object-revision-rejected",

    () => {
      const snapshot = createFixtureSnapshot();

      const request = createFixtureRequest(snapshot);

      return !validateMoveRequestCompatibility(
        request,

        {
          ...snapshot,

          objects: [
            {
              ...snapshot.objects[0],

              revision: 2,
            },
          ],
        },
      ).valid;
    },
  );

  check(
    "changed-selection-rejected",

    () => {
      const snapshot = createFixtureSnapshot();

      const request = createFixtureRequest(snapshot);

      return !validateMoveRequestCompatibility(
        request,

        {
          ...snapshot,

          selectedIds: [],
        },
      ).valid;
    },
  );

  /* -------------------------------------------------------
   * 50.9 Move proposal calculations
   * ------------------------------------------------------- */

  check(
    "world-move-proposal",

    () => {
      const result = fixtureProposal();

      return (
        result.valid &&
        result.status === "proposed" &&
        expectVector(
          result.proposals[0].after.position,

          {
            x: 10,
            y: 0,
            z: 0,
          },
        )
      );
    },
  );

  check(
    "local-move-proposal",

    () => {
      const result = fixtureProposal({
        snapshot: createFixtureSnapshot({
          objects: [
            createFixtureObject({
              transform: createFixtureTransform({
                rotation: {
                  x: 0,

                  y: Math.PI / 2,

                  z: 0,
                },
              }),
            }),
          ],
        }),

        descriptor: createFixtureDescriptor({
          coordinateSpace: "local",
        }),
      });

      return (
        result.valid &&
        expectVector(
          result.proposals[0].after.position,

          {
            x: 0,
            y: 0,
            z: -10,
          },
        )
      );
    },
  );

  check(
    "local-move-ignores-object-scale",

    () => {
      const result = fixtureProposal({
        snapshot: createFixtureSnapshot({
          objects: [
            createFixtureObject({
              transform: createFixtureTransform({
                scale: {
                  x: 2,

                  y: 3,

                  z: 4,
                },
              }),
            }),
          ],
        }),

        descriptor: createFixtureDescriptor({
          coordinateSpace: "local",
        }),
      });

      return (
        result.valid &&
        expectVector(
          result.proposals[0].after.position,

          {
            x: 10,
            y: 0,
            z: 0,
          },
        )
      );
    },
  );

  check(
    "rotation-and-scale-preserved",

    () => {
      const result = fixtureProposal();

      const proposal = result.proposals[0];

      return (
        result.valid &&
        vectorsExactlyEqual(
          proposal.before.rotation,

          proposal.after.rotation,
        ) &&
        vectorsExactlyEqual(
          proposal.before.scale,

          proposal.after.scale,
        ) &&
        proposal.before.rotationOrder === proposal.after.rotationOrder
      );
    },
  );

  check(
    "no-op-produces-no-history",

    () => {
      const result = fixtureProposal({
        descriptor: createFixtureDescriptor({
          translation: ZERO_VECTOR,
        }),
      });

      return (
        result.valid &&
        result.status === "no-op" &&
        result.proposals.length === 0 &&
        result.historyMetadata === null
      );
    },
  );

  check(
    "coordinate-overflow-rejected",

    () => {
      const result = fixtureProposal({
        snapshot: createFixtureSnapshot({
          objects: [
            createFixtureObject({
              transform: createFixtureTransform({
                position: {
                  x: MOVE_COMMAND_LIMITS.maximumCoordinateMagnitude,

                  y: 0,

                  z: 0,
                },
              }),
            }),
          ],
        }),
      });

      return !result.valid && result.proposals.length === 0;
    },
  );

  /* -------------------------------------------------------
   * 50.10 Atomic multiple-object proposals
   * ------------------------------------------------------- */

  check(
    "multiple-object-world-move",

    () => {
      const result = fixtureProposal({
        snapshot: createFixtureSnapshot({
          objects: [
            createFixtureObject(),

            createFixtureObject({
              id: "fixture-object-2",

              transform: createFixtureTransform({
                position: {
                  x: 20,

                  y: 5,

                  z: 0,
                },
              }),
            }),
          ],
        }),
      });

      return (
        result.valid &&
        result.proposals.length === 2 &&
        expectVector(
          result.proposals[1].after.position,

          {
            x: 30,
            y: 5,
            z: 0,
          },
        )
      );
    },
  );

  check(
    "multiple-object-local-move",

    () => {
      const result = fixtureProposal({
        snapshot: createFixtureSnapshot({
          objects: [
            createFixtureObject(),

            createFixtureObject({
              id: "fixture-object-2",

              transform: createFixtureTransform({
                rotation: {
                  x: 0,

                  y: Math.PI / 2,

                  z: 0,
                },
              }),
            }),
          ],
        }),

        descriptor: createFixtureDescriptor({
          coordinateSpace: "local",
        }),
      });

      return (
        result.valid &&
        expectVector(
          result.proposals[0].after.position,

          {
            x: 10,
            y: 0,
            z: 0,
          },
        ) &&
        expectVector(
          result.proposals[1].after.position,

          {
            x: 0,
            y: 0,
            z: -10,
          },
        )
      );
    },
  );

  check(
    "atomic-batch-rejects-partial-overflow",

    () => {
      const snapshot = createFixtureSnapshot({
        objects: [
          createFixtureObject(),

          createFixtureObject({
            id: "fixture-object-2",

            transform: createFixtureTransform({
              position: {
                x: MOVE_COMMAND_LIMITS.maximumCoordinateMagnitude,

                y: 0,

                z: 0,
              },
            }),
          }),
        ],
      });

      const result = fixtureProposal({ snapshot });

      return (
        !result.valid &&
        result.proposals.length === 0 &&
        result.historyMetadata === null
      );
    },
  );

  /* -------------------------------------------------------
   * 50.11 Proposal tampering protection
   * ------------------------------------------------------- */

  check(
    "tampered-position-rejected",

    () => {
      const result = fixtureProposal();

      const proposal = cloneSerializable(result.proposals[0]);

      proposal.after.position.x += 1;

      return !validateMoveTransformProposal(proposal).valid;
    },
  );

  check(
    "tampered-rotation-rejected",

    () => {
      const result = fixtureProposal();

      const proposal = cloneSerializable(result.proposals[0]);

      proposal.after.rotation.y = 1;

      return !validateMoveTransformProposal(proposal).valid;
    },
  );

  check(
    "tampered-before-state-rejected",

    () => {
      const snapshot = createFixtureSnapshot();

      const request = createFixtureRequest(snapshot);

      const result = proposeMoveCommand(
        request,

        snapshot,
      );

      const proposals = cloneSerializable(result.proposals);

      proposals[0].before.position.x += 5;

      proposals[0].after.position.x += 5;

      return !validateMoveProposalBatch(
        proposals,

        request,

        snapshot,
      ).valid;
    },
  );

  check(
    "incomplete-batch-rejected",

    () => {
      const snapshot = createFixtureSnapshot();

      const request = createFixtureRequest(snapshot);

      return !validateMoveProposalBatch(
        [],

        request,

        snapshot,
      ).valid;
    },
  );

  check(
    "proposal-revalidation",

    () => {
      const snapshot = createFixtureSnapshot();

      const request = createFixtureRequest(snapshot);

      const result = proposeMoveCommand(
        request,

        snapshot,
      );

      return revalidateMoveProposal(
        result,

        request,

        snapshot,
      ).valid;
    },
  );

  check(
    "tampered-history-metadata-rejected",

    () => {
      const snapshot = createFixtureSnapshot();

      const request = createFixtureRequest(snapshot);

      const result = cloneSerializable(
        proposeMoveCommand(
          request,

          snapshot,
        ),
      );

      result.historyMetadata.recordable = true;

      return !revalidateMoveProposal(
        result,

        request,

        snapshot,
      ).valid;
    },
  );

  /* -------------------------------------------------------
   * 50.12 History metadata and immutability
   * ------------------------------------------------------- */

  check(
    "history-metadata-uncommitted",

    () => {
      const result = fixtureProposal();

      const history = result.historyMetadata;

      return (
        result.valid &&
        history.recordable === false &&
        history.undoEnabled === false &&
        history.redoEnabled === false &&
        history.committedWorkspaceRevision === null
      );
    },
  );

  check(
    "undo-translation-metadata",

    () => {
      const result = fixtureProposal();

      return expectVector(
        result.historyMetadata.changes[0].undoTranslation,

        {
          x: -10,
          y: 0,
          z: 0,
        },
      );
    },
  );

  check(
    "redo-translation-metadata",

    () => {
      const result = fixtureProposal();

      return expectVector(
        result.historyMetadata.changes[0].redoTranslation,

        {
          x: 10,
          y: 0,
          z: 0,
        },
      );
    },
  );

  check(
    "source-snapshot-not-mutated",

    () => {
      const snapshot = cloneAndFreeze(createFixtureSnapshot());

      const before = JSON.stringify(snapshot);

      const result = fixtureProposal({ snapshot });

      return result.valid && JSON.stringify(snapshot) === before;
    },
  );

  check(
    "proposal-result-immutable",

    () => {
      const result = fixtureProposal();

      return (
        result.valid &&
        Object.isFrozen(result) &&
        Object.isFrozen(result.proposals) &&
        Object.isFrozen(result.proposals[0].before) &&
        Object.isFrozen(result.proposals[0].after.position) &&
        Object.isFrozen(result.historyMetadata)
      );
    },
  );

  check(
    "object-revision-not-incremented",

    () => {
      const snapshot = createFixtureSnapshot();

      const result = fixtureProposal({ snapshot });

      return (
        result.valid &&
        snapshot.objects[0].revision === 1 &&
        result.proposals[0].expectedRevision === 1
      );
    },
  );

  check(
    "proposal-not-committed",

    () => {
      const result = fixtureProposal();

      return (
        result.valid &&
        result.committed === false &&
        result.workspaceMutated === false &&
        result.geometryGenerated === false &&
        result.executionEnabled === false
      );
    },
  );

  /* -------------------------------------------------------
   * 50.13 Serialization safety
   * ------------------------------------------------------- */

  check(
    "function-payload-rejected",

    () =>
      !validateMoveSerializableData({
        callback: () => {},
      }).valid,
  );

  check(
    "circular-payload-rejected",

    () => {
      const circular = {};

      circular.self = circular;

      return !validateMoveSerializableData(circular).valid;
    },
  );

  check(
    "non-finite-payload-rejected",

    () =>
      !validateMoveSerializableData({
        value: Infinity,
      }).valid,
  );

  check(
    "typed-array-payload-rejected",

    () => !validateMoveSerializableData(new Float32Array([1, 2, 3])).valid,
  );

  check(
    "oversized-payload-rejected",

    () =>
      !validateMoveSerializableData(
        {
          value: "x".repeat(2048),
        },

        {
          maximumBytes: 1024,
        },
      ).valid,
  );

  check(
    "technical-acceptance-preserved",

    () =>
      MOVE_COMMAND_METADATA.phase4TechnicalAcceptance === "pending" &&
      MOVE_COMMAND_METADATA.phase51TechnicalAcceptance === "pending" &&
      MOVE_COMMAND_METADATA.phase52TechnicalAcceptance === "pending" &&
      MOVE_COMMAND_METADATA.phase53TechnicalAcceptance === "pending" &&
      MOVE_COMMAND_METADATA.deferredPhase3Steps === 5,
  );

  return createDiagnosticReport(
    "pure-function-self-checks",

    checks,
  );
}

/* =========================================================
 * 51. DIAGNOSTIC REPORT HELPERS
 * ========================================================= */

export function filterMoveDiagnosticChecks(report, status) {
  if (!report || !Array.isArray(report.checks)) {
    return Object.freeze([]);
  }

  return Object.freeze(
    report.checks.filter((check) => check.status === status),
  );
}

export function serializeMoveDiagnostics(report) {
  if (!validateMoveSerializableData(report).valid) {
    return null;
  }

  return JSON.stringify(
    report,

    null,

    2,
  );
}

export function printMoveCommandDiagnostics(
  report = runMoveCommandDiagnostics(),
) {
  console.groupCollapsed(`[JewelCAD] Move Command ${report.phase}`);

  console.table(report.checks);

  console.info(
    "Summary:",

    report.summary,
  );

  console.info(
    "Execution enabled:",

    report.executionEnabled,
  );

  console.info(
    "Runtime verified:",

    report.runtimeVerified,
  );

  console.info(
    "Integration verified:",

    report.integrationVerified,
  );

  console.groupEnd();

  return report;
}

/* =========================================================
 * 52. PUBLIC MOVE COMMAND SERVICE
 * ========================================================= */

export const moveCommandService = Object.freeze({
  metadata: MOVE_COMMAND_METADATA,

  limits: MOVE_COMMAND_LIMITS,

  status: MOVE_COMMAND_STATUS,

  errors: MOVE_COMMAND_ERROR,

  restrictionTypes: MOVE_RESTRICTION_TYPE,

  eulerOrders: MOVE_EULER_ORDER,

  defaultRestriction: DEFAULT_MOVE_RESTRICTION,

  defaultWorkspaceSnapshot: DEFAULT_MOVE_WORKSPACE_SNAPSHOT,

  isMoveIdentifier,

  validateMoveSerializableData,

  validateMoveVector,

  createMoveVector,

  tryCreateMoveVector,

  validateMoveDisplacement,

  parseMoveDisplacement,

  createAxisMoveVector,

  createPlaneMoveVector,

  validateMoveRestriction,

  createMoveRestriction,

  validateMoveVectorRestriction,

  validateMoveEulerOrder,

  validateMoveRotation,

  convertLocalMoveToWorld,

  convertWorldMoveToLocal,

  validateMoveTransform,

  validateMoveWorkspaceObject,

  validateMoveWorkspaceSnapshot,

  createMoveWorkspaceSnapshot,

  validateMoveSelectionIds,

  resolveMoveSelection,

  validateMoveCommandDescriptor,

  createMoveCommandDescriptor,

  tryCreateMoveCommandDescriptor,

  createAxisMoveCommand,

  createPlaneMoveCommand,

  isNoOpMove,

  validateMoveCommandRequest,

  createMoveCommandRequest,

  tryCreateMoveCommandRequest,

  validateMoveRequestCompatibility,

  resolveMoveWorldTranslation,

  validateMovePosition,

  calculateMovedPosition,

  createMoveTransformProposal,

  validateMoveTransformProposal,

  validateMoveProposalBatch,

  createMoveHistoryMetadata,

  proposeMoveCommand,

  proposeMoveFromDescriptor,

  revalidateMoveProposal,

  validateMoveRestrictions,

  getMoveCommandExecutionGate,

  isMoveCommandExecutionEnabled,

  inspectMoveCommandDependencies,

  inspectMoveTransformCompatibility,

  runMoveCommandDiagnostics,

  runMoveCommandSelfChecks,

  filterMoveDiagnosticChecks,

  serializeMoveDiagnostics,

  printMoveCommandDiagnostics,
});

/* =========================================================
 * 53. DEFAULT EXPORT
 * ========================================================= */

export default moveCommandService;

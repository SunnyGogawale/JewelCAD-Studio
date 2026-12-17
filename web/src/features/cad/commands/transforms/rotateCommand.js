import {
  BASIC_TOOLS_COORDINATES,
  BASIC_TOOLS_NUMERIC_CONFIG,
  BASIC_TOOLS_TOLERANCES,
  BASIC_TOOLS_TRANSFORM_CONFIG,
  BASIC_TOOLS_COMMAND_CONFIG,
  BASIC_TOOLS_RESTRICTED_CAPABILITIES,
  BASIC_TOOLS_FEATURES,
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
  validateBasicSerializablePayload,
  basicDegreesToRadians as degreesToRadians,
} from "../../utils/basicToolsUtils.js";

import { MOVE_EULER_ORDER } from "./moveCommand.js";

function validateSerializablePayload(
  value,
  { maximumBytes, maxBytes, maximumDepth, maximumNodes } = {},
) {
  return validateBasicSerializablePayload(value, {
    ...((maximumBytes ?? maxBytes) === undefined
      ? {}
      : { maximumPayloadBytes: maximumBytes ?? maxBytes }),
    ...(maximumDepth === undefined
      ? {}
      : { maximumTraversalDepth: maximumDepth }),
    ...(maximumNodes === undefined
      ? {}
      : { maximumTraversalNodes: maximumNodes }),
  });
}

/* =========================================================
 * MODULE METADATA
 * ======================================================= */

export const ROTATE_COMMAND_VERSION = "1.0.0";

export const ROTATE_COMMAND_PHASE = "5.4.2";

export const ROTATE_COMMAND_CONTRACT_VERSION = 1;

export const ROTATE_COMMAND_ID = COMMAND_ID.ROTATE;

export const ROTATE_COMMAND_EXECUTION_ENABLED = false;

export const ROTATE_COMMAND_MODE = "preview-only";

export const ROTATE_ANGLE_UNIT = Object.freeze({
  DEGREES: "deg",
  RADIANS: "rad",
});

export const ROTATE_EULER_ORDER = Object.freeze({
  XYZ: "XYZ",
  XZY: "XZY",
  YXZ: "YXZ",
  YZX: "YZX",
  ZXY: "ZXY",
  ZYX: "ZYX",
});

export const ROTATE_AXIS = Object.freeze({
  X: TRANSFORM_AXIS.X,
  Y: TRANSFORM_AXIS.Y,
  Z: TRANSFORM_AXIS.Z,
});

export const ROTATE_COORDINATE_SPACE = Object.freeze({
  WORLD: COORDINATE_SPACE.WORLD,
  LOCAL: COORDINATE_SPACE.LOCAL,
});

export const ROTATE_PIVOT_MODE = Object.freeze({
  ORIGIN: PIVOT_MODE.ORIGIN,
  OBJECT_ORIGIN: PIVOT_MODE.OBJECT_ORIGIN,
  SELECTION_CENTER: PIVOT_MODE.SELECTION_CENTER,
  CUSTOM: PIVOT_MODE.CUSTOM,
});

export const ROTATE_PROPOSAL_STATUS = Object.freeze({
  READY: "ready",
  NO_OP: "no-op",
  INVALID: "invalid",
  BLOCKED: "blocked",
});

export const ROTATE_VALIDATION_CODE = Object.freeze({
  INVALID_INPUT: "invalid-input",
  INVALID_IDENTIFIER: "invalid-identifier",
  INVALID_ANGLE: "invalid-angle",
  INVALID_ANGLE_UNIT: "invalid-angle-unit",
  INVALID_AXIS: "invalid-axis",
  INVALID_VECTOR: "invalid-vector",
  INVALID_QUATERNION: "invalid-quaternion",
  INVALID_EULER_ORDER: "invalid-euler-order",
  INVALID_COORDINATE_SPACE: "invalid-coordinate-space",
  INVALID_PIVOT: "invalid-pivot",
  INVALID_TRANSFORM: "invalid-transform",
  INVALID_SELECTION: "invalid-selection",
  INVALID_REVISION: "invalid-revision",
  STALE_REVISION: "stale-revision",
  DUPLICATE_IDENTIFIER: "duplicate-identifier",
  OBJECT_NOT_FOUND: "object-not-found",
  LOCKED_OBJECT: "locked-object",
  HIDDEN_OBJECT: "hidden-object",
  PARENT_RELATIVE_TRANSFORM: "parent-relative-transform",
  OUT_OF_RANGE: "out-of-range",
  RESOURCE_LIMIT_EXCEEDED: "resource-limit-exceeded",
  NON_SERIALIZABLE_PAYLOAD: "non-serializable-payload",
  INCOMPATIBLE_CONTRACT: "incompatible-contract",
  INVALID_PROPOSAL: "invalid-proposal",
  EXECUTION_DISABLED: "execution-disabled",
});

/* =========================================================
 * LIMITS
 * ======================================================= */

export const ROTATE_COMMAND_LIMITS = Object.freeze({
  maximumIdentifierLength: 128,

  minimumAngle: -Math.PI * 2,

  maximumAngle: Math.PI * 2,

  minimumAngleDegrees: -360,

  maximumAngleDegrees: 360,

  maximumCoordinateMagnitude:
    BASIC_TOOLS_NUMERIC_CONFIG.maximumCoordinateMagnitude,

  minimumScale: BASIC_TOOLS_NUMERIC_CONFIG.minimumScale,

  maximumScale: BASIC_TOOLS_NUMERIC_CONFIG.maximumScale,

  maximumAffectedObjects: Math.min(
    BASIC_TOOLS_TRANSFORM_CONFIG.maximumSelectionSize,
    BASIC_TOOLS_COMMAND_CONFIG.maximumAffectedObjects,
  ),

  maximumWorkspaceObjects: 10000,

  maximumPayloadBytes: BASIC_TOOLS_COMMAND_CONFIG.maximumPayloadBytes,

  linearTolerance: BASIC_TOOLS_TOLERANCES.linear,

  angularTolerance: BASIC_TOOLS_TOLERANCES.angular,

  quaternionTolerance: 1e-12,

  singularityTolerance: 1e-12,

  maximumIssues: 250,
});

export const ROTATE_AXIS_VECTORS = Object.freeze({
  X: Object.freeze({ x: 1, y: 0, z: 0 }),
  Y: Object.freeze({ x: 0, y: 1, z: 0 }),
  Z: Object.freeze({ x: 0, y: 0, z: 1 }),
});

export const ROTATE_ORIGIN = Object.freeze({
  x: 0,
  y: 0,
  z: 0,
});

export const ROTATE_IDENTITY_QUATERNION = Object.freeze({
  x: 0,
  y: 0,
  z: 0,
  w: 1,
});

const EULER_ORDERS = Object.freeze(Object.values(ROTATE_EULER_ORDER));

const AXES = Object.freeze(Object.values(ROTATE_AXIS));

const COORDINATE_SPACES = Object.freeze(Object.values(ROTATE_COORDINATE_SPACE));

const PIVOT_MODES = Object.freeze(Object.values(ROTATE_PIVOT_MODE));

const ANGLE_UNITS = Object.freeze(Object.values(ROTATE_ANGLE_UNIT));

const TWO_PI = Math.PI * 2;

const RESERVED_IDENTIFIERS = new Set(["__proto__", "prototype", "constructor"]);

/* =========================================================
 * INTERNAL IMMUTABILITY UTILITIES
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

function clamp(value, minimum, maximum) {
  return Math.max(minimum, Math.min(maximum, value));
}

function cleanZero(value) {
  return Object.is(value, -0) ? 0 : value;
}

function createVector(x, y, z) {
  return Object.freeze({
    x: cleanZero(x),
    y: cleanZero(y),
    z: cleanZero(z),
  });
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

/* =========================================================
 * VALIDATION RESULTS
 * ======================================================= */

export function createRotateIssue(code, path, message) {
  return Object.freeze({
    code,
    path,
    message,
    severity: "error",
  });
}

function validationResult(issues = [], details = {}) {
  const boundedIssues = issues.slice(0, ROTATE_COMMAND_LIMITS.maximumIssues);

  return freezeDeep({
    ...details,

    valid: issues.length === 0,

    complete: issues.length <= ROTATE_COMMAND_LIMITS.maximumIssues,

    issueCount: issues.length,

    issues: boundedIssues,

    executionEnabled: false,

    geometryGenerated: false,

    workspaceMutated: false,
  });
}

export class RotateCommandError extends Error {
  constructor(message, report) {
    super(message);

    this.name = "RotateCommandError";

    this.report = report;

    this.issues = report?.issues ?? [];
  }
}

function assertValid(report, message) {
  if (!report.valid) {
    throw new RotateCommandError(message, report);
  }
}

/* =========================================================
 * SERIALIZABLE PAYLOAD VALIDATION
 * ======================================================= */

export function validateRotateSerializableData(
  value,
  maximumBytes = ROTATE_COMMAND_LIMITS.maximumPayloadBytes,
) {
  const issues = [];

  try {
    const report = validateSerializablePayload(value, {
      maximumBytes,
      maxBytes: maximumBytes,
      maximumDepth: BASIC_TOOLS_COMMAND_CONFIG.maximumPayloadDepth,
      maximumNodes: BASIC_TOOLS_COMMAND_CONFIG.maximumPayloadNodes,
    });

    if (!report.valid || report.complete === false) {
      issues.push(
        createRotateIssue(
          ROTATE_VALIDATION_CODE.NON_SERIALIZABLE_PAYLOAD,
          "payload",
          "Payload must be complete, bounded and serializable.",
        ),
      );

      return validationResult(issues);
    }

    const serialized = JSON.stringify(value);

    if (typeof serialized !== "string") {
      throw new TypeError("Invalid serialized payload.");
    }

    const byteLength = new TextEncoder().encode(serialized).byteLength;

    if (byteLength > maximumBytes) {
      issues.push(
        createRotateIssue(
          ROTATE_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
          "payload",
          "Serialized payload exceeds the allowed byte limit.",
        ),
      );
    }

    return validationResult(issues, {
      byteLength,
      maximumBytes,
    });
  } catch {
    issues.push(
      createRotateIssue(
        ROTATE_VALIDATION_CODE.NON_SERIALIZABLE_PAYLOAD,
        "payload",
        "Unable to safely validate serialized data.",
      ),
    );

    return validationResult(issues);
  }
}

/* =========================================================
 * BASIC IDENTIFIER AND REVISION VALIDATION
 * ======================================================= */

export function isRotateIdentifier(value) {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= ROTATE_COMMAND_LIMITS.maximumIdentifierLength &&
    /^[A-Za-z0-9][A-Za-z0-9._:-]*$/.test(value) &&
    !RESERVED_IDENTIFIERS.has(value)
  );
}

export function isRotateRevision(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

export function isRotateAxis(value) {
  return AXES.includes(value);
}

export function isRotateEulerOrder(value) {
  return EULER_ORDERS.includes(value);
}

export function isRotateCoordinateSpace(value) {
  return COORDINATE_SPACES.includes(value);
}

export function isRotatePivotMode(value) {
  return PIVOT_MODES.includes(value);
}

/* =========================================================
 * ANGULAR DISPLACEMENT
 * ======================================================= */

export function validateRotateAngle(angle, unit = ROTATE_ANGLE_UNIT.RADIANS) {
  const issues = [];

  if (!ANGLE_UNITS.includes(unit)) {
    issues.push(
      createRotateIssue(
        ROTATE_VALIDATION_CODE.INVALID_ANGLE_UNIT,
        "unit",
        "Angle unit must be deg or rad.",
      ),
    );
  }

  if (!isFiniteNumber(angle)) {
    issues.push(
      createRotateIssue(
        ROTATE_VALIDATION_CODE.INVALID_ANGLE,
        "angle",
        "Angle must be a finite number.",
      ),
    );

    return validationResult(issues);
  }

  if (ANGLE_UNITS.includes(unit)) {
    const maximum =
      unit === ROTATE_ANGLE_UNIT.DEGREES
        ? ROTATE_COMMAND_LIMITS.maximumAngleDegrees
        : ROTATE_COMMAND_LIMITS.maximumAngle;

    if (Math.abs(angle) > maximum) {
      issues.push(
        createRotateIssue(
          ROTATE_VALIDATION_CODE.OUT_OF_RANGE,
          "angle",
          `Angular displacement must be within ±${maximum}.`,
        ),
      );
    }
  }

  return validationResult(issues);
}

export function convertRotateAngleToRadians(
  angle,
  unit = ROTATE_ANGLE_UNIT.RADIANS,
) {
  assertValid(
    validateRotateAngle(angle, unit),
    "Invalid angular displacement.",
  );

  return cleanZero(
    unit === ROTATE_ANGLE_UNIT.DEGREES ? degreesToRadians(angle) : angle,
  );
}

export function normalizeRotateAngle(angle) {
  if (!isFiniteNumber(angle)) {
    return null;
  }

  const normalized =
    ((((angle + Math.PI) % TWO_PI) + TWO_PI) % TWO_PI) - Math.PI;

  return cleanZero(normalized);
}

export function isNoOpRotation(angleRadians) {
  const normalized = normalizeRotateAngle(angleRadians);

  return (
    normalized !== null &&
    Math.abs(normalized) <= ROTATE_COMMAND_LIMITS.angularTolerance
  );
}

/* =========================================================
 * VECTOR VALIDATION AND MATHEMATICS
 * ======================================================= */

export function validateRotateVector(
  vector,
  {
    path = "vector",
    maximumMagnitude = ROTATE_COMMAND_LIMITS.maximumCoordinateMagnitude,
  } = {},
) {
  const issues = [];

  if (
    !hasOnlyKeys(vector, ["x", "y", "z"]) ||
    !["x", "y", "z"].every((key) => hasOwn(vector, key))
  ) {
    issues.push(
      createRotateIssue(
        ROTATE_VALIDATION_CODE.INVALID_VECTOR,
        path,
        "Expected a vector containing x, y and z.",
      ),
    );

    return validationResult(issues);
  }

  for (const axis of ["x", "y", "z"]) {
    const value = vector[axis];

    if (!isFiniteNumber(value)) {
      issues.push(
        createRotateIssue(
          ROTATE_VALIDATION_CODE.INVALID_VECTOR,
          `${path}.${axis}`,
          "Vector component must be finite.",
        ),
      );
    } else if (Math.abs(value) > maximumMagnitude) {
      issues.push(
        createRotateIssue(
          ROTATE_VALIDATION_CODE.OUT_OF_RANGE,
          `${path}.${axis}`,
          "Vector component exceeds the permitted limit.",
        ),
      );
    }
  }

  return validationResult(issues);
}

function addVectors(a, b) {
  return createVector(a.x + b.x, a.y + b.y, a.z + b.z);
}

function subtractVectors(a, b) {
  return createVector(a.x - b.x, a.y - b.y, a.z - b.z);
}

function multiplyVector(vector, scalar) {
  return createVector(vector.x * scalar, vector.y * scalar, vector.z * scalar);
}

function crossVectors(a, b) {
  return createVector(
    a.y * b.z - a.z * b.y,
    a.z * b.x - a.x * b.z,
    a.x * b.y - a.y * b.x,
  );
}

function vectorDistance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}

function normalizeVector(vector) {
  const magnitude = Math.hypot(vector.x, vector.y, vector.z);

  if (
    !Number.isFinite(magnitude) ||
    magnitude <= ROTATE_COMMAND_LIMITS.quaternionTolerance
  ) {
    return null;
  }

  return multiplyVector(vector, 1 / magnitude);
}

/* =========================================================
 * QUATERNION VALIDATION
 * ======================================================= */

export function validateRotateQuaternion(quaternion) {
  const issues = [];

  if (
    !hasOnlyKeys(quaternion, ["x", "y", "z", "w"]) ||
    !["x", "y", "z", "w"].every((key) => isFiniteNumber(quaternion[key]))
  ) {
    issues.push(
      createRotateIssue(
        ROTATE_VALIDATION_CODE.INVALID_QUATERNION,
        "quaternion",
        "Expected four finite quaternion components.",
      ),
    );

    return validationResult(issues);
  }

  const magnitude = Math.hypot(
    quaternion.x,
    quaternion.y,
    quaternion.z,
    quaternion.w,
  );

  if (
    !Number.isFinite(magnitude) ||
    magnitude <= ROTATE_COMMAND_LIMITS.quaternionTolerance
  ) {
    issues.push(
      createRotateIssue(
        ROTATE_VALIDATION_CODE.INVALID_QUATERNION,
        "quaternion",
        "Quaternion magnitude must be finite and non-zero.",
      ),
    );
  }

  return validationResult(issues, {
    magnitude,
  });
}

export function normalizeRotateQuaternion(quaternion) {
  const report = validateRotateQuaternion(quaternion);

  assertValid(report, "Invalid quaternion.");

  const magnitude = report.magnitude;

  return Object.freeze({
    x: cleanZero(quaternion.x / magnitude),
    y: cleanZero(quaternion.y / magnitude),
    z: cleanZero(quaternion.z / magnitude),
    w: cleanZero(quaternion.w / magnitude),
  });
}

export function conjugateRotateQuaternion(quaternion) {
  const normalized = normalizeRotateQuaternion(quaternion);

  return Object.freeze({
    x: cleanZero(-normalized.x),
    y: cleanZero(-normalized.y),
    z: cleanZero(-normalized.z),
    w: normalized.w,
  });
}

/* =========================================================
 * QUATERNION COMPOSITION
 *
 * Hamilton product:
 * result = left × right
 *
 * The right-hand rotation is applied first.
 * ======================================================= */

export function multiplyRotateQuaternions(left, right) {
  const a = normalizeRotateQuaternion(left);

  const b = normalizeRotateQuaternion(right);

  return normalizeRotateQuaternion({
    x: a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,

    y: a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,

    z: a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w,

    w: a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
  });
}

export function areRotateQuaternionsEquivalent(
  first,
  second,
  tolerance = ROTATE_COMMAND_LIMITS.angularTolerance,
) {
  if (!isFiniteNumber(tolerance) || tolerance < 0) {
    return false;
  }

  try {
    const relative = multiplyRotateQuaternions(
      conjugateRotateQuaternion(first),
      second,
    );

    const vectorMagnitude = Math.hypot(relative.x, relative.y, relative.z);

    const angle = 2 * Math.atan2(vectorMagnitude, Math.abs(relative.w));

    return angle <= tolerance;
  } catch {
    return false;
  }
}

/* =========================================================
 * AXIS-ANGLE TO QUATERNION
 * ======================================================= */

export function createRotateAxisAngleQuaternion(axis, angleRadians) {
  assertValid(
    validateRotateAngle(angleRadians, ROTATE_ANGLE_UNIT.RADIANS),
    "Invalid quaternion rotation angle.",
  );

  let axisVector;

  if (typeof axis === "string") {
    if (!isRotateAxis(axis)) {
      throw new TypeError("Unsupported rotation axis.");
    }

    axisVector = ROTATE_AXIS_VECTORS[axis];
  } else {
    assertValid(validateRotateVector(axis), "Invalid quaternion axis vector.");

    axisVector = normalizeVector(axis);
  }

  if (!axisVector) {
    throw new TypeError("Rotation axis cannot be zero.");
  }

  const halfAngle = angleRadians / 2;

  const sine = Math.sin(halfAngle);

  return normalizeRotateQuaternion({
    x: axisVector.x * sine,
    y: axisVector.y * sine,
    z: axisVector.z * sine,
    w: Math.cos(halfAngle),
  });
}

/* =========================================================
 * EULER ROTATION VALIDATION
 * ======================================================= */

export function validateRotateEuler(rotation, rotationOrder) {
  const issues = [];

  const vectorReport = validateRotateVector(rotation, {
    path: "rotation",
    maximumMagnitude: TWO_PI,
  });

  issues.push(...vectorReport.issues);

  if (!isRotateEulerOrder(rotationOrder)) {
    issues.push(
      createRotateIssue(
        ROTATE_VALIDATION_CODE.INVALID_EULER_ORDER,
        "rotationOrder",
        "An explicit supported intrinsic Euler order is required.",
      ),
    );
  }

  return validationResult(issues);
}

/* =========================================================
 * INTRINSIC EULER TO QUATERNION
 *
 * XYZ => Qx × Qy × Qz
 * YXZ => Qy × Qx × Qz
 *
 * Compatible with the Three.js intrinsic Euler convention.
 * ======================================================= */

export function rotateEulerToQuaternion(rotation, rotationOrder) {
  assertValid(
    validateRotateEuler(rotation, rotationOrder),
    "Invalid Euler rotation.",
  );

  let result = ROTATE_IDENTITY_QUATERNION;

  for (const axis of rotationOrder) {
    const angle = rotation[axis.toLowerCase()];

    const axisQuaternion = createRotateAxisAngleQuaternion(axis, angle);

    result = multiplyRotateQuaternions(result, axisQuaternion);
  }

  return result;
}

/* =========================================================
 * QUATERNION TO ROTATION MATRIX
 * ======================================================= */

export function rotateQuaternionToMatrix(quaternion) {
  const { x, y, z, w } = normalizeRotateQuaternion(quaternion);

  const xx = x * x;
  const yy = y * y;
  const zz = z * z;

  const xy = x * y;
  const xz = x * z;
  const yz = y * z;

  const wx = w * x;
  const wy = w * y;
  const wz = w * z;

  return Object.freeze({
    m11: 1 - 2 * (yy + zz),
    m12: 2 * (xy - wz),
    m13: 2 * (xz + wy),

    m21: 2 * (xy + wz),
    m22: 1 - 2 * (xx + zz),
    m23: 2 * (yz - wx),

    m31: 2 * (xz - wy),
    m32: 2 * (yz + wx),
    m33: 1 - 2 * (xx + yy),
  });
}

/* =========================================================
 * QUATERNION TO INTRINSIC EULER
 *
 * Handles all six supported rotation orders.
 * At singularities, one redundant Euler angle is set to zero.
 * Orientation is preserved instead of Euler component identity.
 * ======================================================= */

export function rotateQuaternionToEuler(quaternion, rotationOrder) {
  if (!isRotateEulerOrder(rotationOrder)) {
    throw new TypeError("Unsupported Euler rotation order.");
  }

  const { m11, m12, m13, m21, m22, m23, m31, m32, m33 } =
    rotateQuaternionToMatrix(quaternion);

  const threshold = 1 - ROTATE_COMMAND_LIMITS.singularityTolerance;

  let x = 0;
  let y = 0;
  let z = 0;

  let singular = false;

  switch (rotationOrder) {
    case ROTATE_EULER_ORDER.XYZ:
      y = Math.asin(clamp(m13, -1, 1));

      if (Math.abs(m13) < threshold) {
        x = Math.atan2(-m23, m33);
        z = Math.atan2(-m12, m11);
      } else {
        x = Math.atan2(m32, m22);
        z = 0;
        singular = true;
      }
      break;

    case ROTATE_EULER_ORDER.YXZ:
      x = Math.asin(-clamp(m23, -1, 1));

      if (Math.abs(m23) < threshold) {
        y = Math.atan2(m13, m33);
        z = Math.atan2(m21, m22);
      } else {
        y = Math.atan2(-m31, m11);
        z = 0;
        singular = true;
      }
      break;

    case ROTATE_EULER_ORDER.ZXY:
      x = Math.asin(clamp(m32, -1, 1));

      if (Math.abs(m32) < threshold) {
        y = Math.atan2(-m31, m33);
        z = Math.atan2(-m12, m22);
      } else {
        y = 0;
        z = Math.atan2(m21, m11);
        singular = true;
      }
      break;

    case ROTATE_EULER_ORDER.ZYX:
      y = Math.asin(-clamp(m31, -1, 1));

      if (Math.abs(m31) < threshold) {
        x = Math.atan2(m32, m33);
        z = Math.atan2(m21, m11);
      } else {
        x = 0;
        z = Math.atan2(-m12, m22);
        singular = true;
      }
      break;

    case ROTATE_EULER_ORDER.YZX:
      z = Math.asin(clamp(m21, -1, 1));

      if (Math.abs(m21) < threshold) {
        x = Math.atan2(-m23, m22);
        y = Math.atan2(-m31, m11);
      } else {
        x = 0;
        y = Math.atan2(m13, m33);
        singular = true;
      }
      break;

    case ROTATE_EULER_ORDER.XZY:
      z = Math.asin(-clamp(m12, -1, 1));

      if (Math.abs(m12) < threshold) {
        x = Math.atan2(m32, m22);
        y = Math.atan2(m13, m11);
      } else {
        x = Math.atan2(-m23, m33);
        y = 0;
        singular = true;
      }
      break;

    default:
      throw new TypeError("Invalid Euler rotation order.");
  }

  return freezeDeep({
    rotation: createVector(x, y, z),

    rotationOrder,

    singular,

    angleUnit: "rad",

    convention: "intrinsic",
  });
}

/* =========================================================
 * ROTATE VECTOR USING QUATERNION
 *
 * v' = v + 2w(q.xyz × v)
 *          + 2(q.xyz × (q.xyz × v))
 * ======================================================= */

export function rotateVectorByQuaternion(vector, quaternion) {
  assertValid(
    validateRotateVector(vector, {
      maximumMagnitude: ROTATE_COMMAND_LIMITS.maximumCoordinateMagnitude * 2,
    }),
    "Invalid vector rotation input.",
  );

  const q = normalizeRotateQuaternion(quaternion);

  const qVector = createVector(q.x, q.y, q.z);

  const t = multiplyVector(crossVectors(qVector, vector), 2);

  return addVectors(
    addVectors(vector, multiplyVector(t, q.w)),
    crossVectors(qVector, t),
  );
}

/* =========================================================
 * PIVOT-BASED POSITION ROTATION
 *
 * positionAfter =
 * pivot + Q × (positionBefore - pivot)
 * ======================================================= */

export function rotatePositionAroundPivot(position, pivot, quaternion) {
  assertValid(
    validateRotateVector(position, {
      path: "position",
    }),
    "Invalid object position.",
  );

  assertValid(
    validateRotateVector(pivot, {
      path: "pivot",
    }),
    "Invalid rotation pivot.",
  );

  const relativePosition = subtractVectors(position, pivot);

  const rotatedPosition = rotateVectorByQuaternion(
    relativePosition,
    quaternion,
  );

  const result = addVectors(pivot, rotatedPosition);

  assertValid(
    validateRotateVector(result, {
      path: "positionAfter",
    }),
    "Rotated position exceeds coordinate limits.",
  );

  return result;
}

/* =========================================================
 * WORLD AND LOCAL ROTATION COMPOSITION
 * ======================================================= */

export function composeRotateOrientation({
  rotation,
  rotationOrder,
  axis,
  angleRadians,
  coordinateSpace,
}) {
  if (!isRotateCoordinateSpace(coordinateSpace)) {
    throw new TypeError("Unsupported coordinate space.");
  }

  if (!isRotateAxis(axis)) {
    throw new TypeError("Unsupported rotation axis.");
  }

  const originalQuaternion = rotateEulerToQuaternion(rotation, rotationOrder);

  const axisQuaternion = createRotateAxisAngleQuaternion(axis, angleRadians);

  let resultQuaternion;

  let worldDeltaQuaternion;

  let worldAxis;

  if (coordinateSpace === ROTATE_COORDINATE_SPACE.WORLD) {
    resultQuaternion = multiplyRotateQuaternions(
      axisQuaternion,
      originalQuaternion,
    );

    worldDeltaQuaternion = axisQuaternion;

    worldAxis = ROTATE_AXIS_VECTORS[axis];
  } else {
    resultQuaternion = multiplyRotateQuaternions(
      originalQuaternion,
      axisQuaternion,
    );

    worldAxis = normalizeVector(
      rotateVectorByQuaternion(ROTATE_AXIS_VECTORS[axis], originalQuaternion),
    );

    worldDeltaQuaternion = createRotateAxisAngleQuaternion(
      worldAxis,
      angleRadians,
    );
  }

  const eulerResult = rotateQuaternionToEuler(resultQuaternion, rotationOrder);

  const reconstructedQuaternion = rotateEulerToQuaternion(
    eulerResult.rotation,
    rotationOrder,
  );

  if (
    !areRotateQuaternionsEquivalent(
      resultQuaternion,
      reconstructedQuaternion,
      ROTATE_COMMAND_LIMITS.angularTolerance * 4,
    )
  ) {
    throw new RotateCommandError(
      "Euler conversion could not preserve orientation.",
      validationResult([
        createRotateIssue(
          ROTATE_VALIDATION_CODE.INVALID_TRANSFORM,
          "rotation",
          "Quaternion-to-Euler orientation mismatch.",
        ),
      ]),
    );
  }

  return freezeDeep({
    originalQuaternion,

    resultQuaternion,

    worldDeltaQuaternion,

    worldAxis,

    rotation: eulerResult.rotation,

    rotationOrder,

    singular: eulerResult.singular,

    coordinateSpace,

    angleRadians,
  });
}

/* =========================================================
 * TRANSFORM VALIDATION
 * ======================================================= */

export function validateRotateTransform(transform) {
  const issues = [];

  if (
    !hasOnlyKeys(transform, ["position", "rotation", "scale", "rotationOrder"])
  ) {
    return validationResult([
      createRotateIssue(
        ROTATE_VALIDATION_CODE.INVALID_TRANSFORM,
        "transform",
        "Unsupported transform structure.",
      ),
    ]);
  }

  issues.push(
    ...validateRotateVector(transform.position, {
      path: "transform.position",
    }).issues,
  );

  issues.push(
    ...validateRotateEuler(transform.rotation, transform.rotationOrder).issues,
  );

  const scaleReport = validateRotateVector(transform.scale, {
    path: "transform.scale",
    maximumMagnitude: ROTATE_COMMAND_LIMITS.maximumScale,
  });

  issues.push(...scaleReport.issues);

  if (scaleReport.valid) {
    for (const axis of ["x", "y", "z"]) {
      if (transform.scale[axis] < ROTATE_COMMAND_LIMITS.minimumScale) {
        issues.push(
          createRotateIssue(
            ROTATE_VALIDATION_CODE.INVALID_TRANSFORM,
            `transform.scale.${axis}`,
            "Scale must remain strictly positive.",
          ),
        );
      }
    }
  }

  return validationResult(issues);
}

export function createRotateTransformSnapshot(transform) {
  assertValid(
    validateRotateTransform(transform),
    "Invalid transform snapshot.",
  );

  return immutableCopy(transform);
}

/* =========================================================
 * SELECTION VALIDATION
 * ======================================================= */

export function validateRotateSelection(objectIds) {
  const issues = [];

  if (!Array.isArray(objectIds)) {
    return validationResult([
      createRotateIssue(
        ROTATE_VALIDATION_CODE.INVALID_SELECTION,
        "objectIds",
        "Selection must be an array of identifiers.",
      ),
    ]);
  }

  if (
    objectIds.length === 0 ||
    objectIds.length > ROTATE_COMMAND_LIMITS.maximumAffectedObjects
  ) {
    return validationResult([
      createRotateIssue(
        ROTATE_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
        "objectIds",
        "Selection size is outside the allowed range.",
      ),
    ]);
  }

  const identifiers = new Set();

  objectIds.forEach((id, index) => {
    if (!isRotateIdentifier(id)) {
      issues.push(
        createRotateIssue(
          ROTATE_VALIDATION_CODE.INVALID_IDENTIFIER,
          `objectIds.${index}`,
          "Invalid object identifier.",
        ),
      );
    } else if (identifiers.has(id)) {
      issues.push(
        createRotateIssue(
          ROTATE_VALIDATION_CODE.DUPLICATE_IDENTIFIER,
          `objectIds.${index}`,
          "Duplicate selected object identifier.",
        ),
      );
    }

    identifiers.add(id);
  });

  return validationResult(issues, {
    selectionCount: objectIds.length,
  });
}

/* =========================================================
 * PIVOT VALIDATION
 * ======================================================= */

export function validateRotatePivot(pivotMode, customPivot = null) {
  const issues = [];

  if (!isRotatePivotMode(pivotMode)) {
    issues.push(
      createRotateIssue(
        ROTATE_VALIDATION_CODE.INVALID_PIVOT,
        "pivotMode",
        "Unsupported rotation pivot mode.",
      ),
    );
  }

  if (pivotMode === ROTATE_PIVOT_MODE.CUSTOM) {
    issues.push(
      ...validateRotateVector(customPivot, {
        path: "customPivot",
      }).issues,
    );
  } else if (customPivot !== null) {
    issues.push(
      createRotateIssue(
        ROTATE_VALIDATION_CODE.INVALID_PIVOT,
        "customPivot",
        "Custom pivot is permitted only in custom mode.",
      ),
    );
  }

  return validationResult(issues);
}

/* =========================================================
 * IMMUTABLE ROTATE COMMAND DESCRIPTOR
 * ======================================================= */

export function validateRotateCommandDescriptor(descriptor) {
  const serializableReport = validateRotateSerializableData(descriptor);

  if (!serializableReport.valid) {
    return serializableReport;
  }

  const issues = [];

  const allowedKeys = [
    "id",
    "type",
    "contractVersion",
    "mode",
    "objectIds",
    "axis",
    "angleRadians",
    "coordinateSpace",
    "pivotMode",
    "customPivot",
    "lengthUnit",
    "angleUnit",
    "eulerConvention",
    "executionEnabled",
  ];

  if (!hasOnlyKeys(descriptor, allowedKeys)) {
    return validationResult([
      createRotateIssue(
        ROTATE_VALIDATION_CODE.INVALID_INPUT,
        "descriptor",
        "Unsupported rotate descriptor structure.",
      ),
    ]);
  }

  if (!isRotateIdentifier(descriptor.id)) {
    issues.push(
      createRotateIssue(
        ROTATE_VALIDATION_CODE.INVALID_IDENTIFIER,
        "descriptor.id",
        "Invalid command identifier.",
      ),
    );
  }

  if (
    descriptor.type !== ROTATE_COMMAND_ID ||
    descriptor.contractVersion !== ROTATE_COMMAND_CONTRACT_VERSION ||
    descriptor.mode !== ROTATE_COMMAND_MODE ||
    descriptor.executionEnabled !== false ||
    descriptor.lengthUnit !== "mm" ||
    descriptor.angleUnit !== "rad" ||
    descriptor.eulerConvention !== "intrinsic"
  ) {
    issues.push(
      createRotateIssue(
        ROTATE_VALIDATION_CODE.INCOMPATIBLE_CONTRACT,
        "descriptor",
        "Rotate command contract is incompatible.",
      ),
    );
  }

  if (!isRotateAxis(descriptor.axis)) {
    issues.push(
      createRotateIssue(
        ROTATE_VALIDATION_CODE.INVALID_AXIS,
        "descriptor.axis",
        "Rotation axis must be X, Y or Z.",
      ),
    );
  }

  if (!isRotateCoordinateSpace(descriptor.coordinateSpace)) {
    issues.push(
      createRotateIssue(
        ROTATE_VALIDATION_CODE.INVALID_COORDINATE_SPACE,
        "descriptor.coordinateSpace",
        "Coordinate space must be world or local.",
      ),
    );
  }

  issues.push(...validateRotateSelection(descriptor.objectIds).issues);

  issues.push(
    ...validateRotateAngle(descriptor.angleRadians, ROTATE_ANGLE_UNIT.RADIANS)
      .issues,
  );

  issues.push(
    ...validateRotatePivot(descriptor.pivotMode, descriptor.customPivot).issues,
  );

  return validationResult(issues);
}

export function createRotateCommandDescriptor(input) {
  assertValid(
    validateRotateSerializableData(input),
    "Invalid rotate command input.",
  );

  if (
    !hasOnlyKeys(input, [
      "id",
      "objectIds",
      "axis",
      "angle",
      "angleUnit",
      "coordinateSpace",
      "pivotMode",
      "customPivot",
    ])
  ) {
    throw new TypeError("Unsupported rotate command input properties.");
  }

  const {
    id,
    objectIds,
    axis = ROTATE_AXIS.Y,
    angle,
    angleUnit = ROTATE_ANGLE_UNIT.RADIANS,
    coordinateSpace = ROTATE_COORDINATE_SPACE.WORLD,
    pivotMode = ROTATE_PIVOT_MODE.SELECTION_CENTER,
    customPivot = null,
  } = input;

  const descriptor = {
    id,

    type: ROTATE_COMMAND_ID,

    contractVersion: ROTATE_COMMAND_CONTRACT_VERSION,

    mode: ROTATE_COMMAND_MODE,

    objectIds,

    axis,

    angleRadians: convertRotateAngleToRadians(angle, angleUnit),

    coordinateSpace,

    pivotMode,

    customPivot,

    lengthUnit: "mm",

    angleUnit: "rad",

    eulerConvention: "intrinsic",

    executionEnabled: false,
  };

  assertValid(
    validateRotateCommandDescriptor(descriptor),
    "Invalid rotate command descriptor.",
  );

  return immutableCopy(descriptor);
}

export function tryCreateRotateCommandDescriptor(input) {
  try {
    return freezeDeep({
      ok: true,
      value: createRotateCommandDescriptor(input),
      issues: [],
      executionEnabled: false,
    });
  } catch (error) {
    return freezeDeep({
      ok: false,
      value: null,
      issues: error.issues ?? [
        createRotateIssue(
          ROTATE_VALIDATION_CODE.INVALID_INPUT,
          "descriptor",
          error.message,
        ),
      ],
      executionEnabled: false,
    });
  }
}

/* =========================================================
 * WORKSPACE SNAPSHOT ADAPTER CONTRACT
 *
 * This is an isolated plain-data contract.
 * It does not access Zustand or assume the store shape.
 *
 * {
 *   workspaceId,
 *   revision,
 *   lengthUnit: 'mm',
 *   angleUnit: 'rad',
 *   handedness: 'right',
 *   upAxis: 'Y',
 *   eulerConvention: 'intrinsic',
 *   transformSpace: 'world',
 *   objects: [
 *     {
 *       id,
 *       revision,
 *       parentId: null,
 *       locked,
 *       visible,
 *       transform: {
 *         position,
 *         rotation,
 *         scale,
 *         rotationOrder
 *       }
 *     }
 *   ],
 *   selectedIds: []
 * }
 * ======================================================= */

export function validateRotateWorkspaceSnapshot(snapshot) {
  const serializableReport = validateRotateSerializableData(snapshot);

  if (!serializableReport.valid) {
    return serializableReport;
  }

  const issues = [];

  if (!isPlainObject(snapshot)) {
    return validationResult([
      createRotateIssue(
        ROTATE_VALIDATION_CODE.INVALID_INPUT,
        "snapshot",
        "Workspace snapshot must be a plain object.",
      ),
    ]);
  }

  if (!isRotateIdentifier(snapshot.workspaceId)) {
    issues.push(
      createRotateIssue(
        ROTATE_VALIDATION_CODE.INVALID_IDENTIFIER,
        "snapshot.workspaceId",
        "Invalid workspace identifier.",
      ),
    );
  }

  if (!isRotateRevision(snapshot.revision)) {
    issues.push(
      createRotateIssue(
        ROTATE_VALIDATION_CODE.INVALID_REVISION,
        "snapshot.revision",
        "Invalid workspace revision.",
      ),
    );
  }

  if (
    snapshot.lengthUnit !== "mm" ||
    snapshot.angleUnit !== "rad" ||
    snapshot.handedness !== "right" ||
    snapshot.upAxis !== "Y" ||
    snapshot.eulerConvention !== "intrinsic" ||
    snapshot.transformSpace !== "world"
  ) {
    issues.push(
      createRotateIssue(
        ROTATE_VALIDATION_CODE.INCOMPATIBLE_CONTRACT,
        "snapshot",
        "Workspace coordinate or Euler contract is incompatible.",
      ),
    );
  }

  if (
    !Array.isArray(snapshot.objects) ||
    snapshot.objects.length > ROTATE_COMMAND_LIMITS.maximumWorkspaceObjects
  ) {
    issues.push(
      createRotateIssue(
        ROTATE_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
        "snapshot.objects",
        "Invalid workspace object collection.",
      ),
    );

    return validationResult(issues);
  }

  const objectIds = new Set();

  snapshot.objects.forEach((object, index) => {
    const path = `snapshot.objects.${index}`;

    if (!isPlainObject(object)) {
      issues.push(
        createRotateIssue(
          ROTATE_VALIDATION_CODE.INVALID_INPUT,
          path,
          "Workspace object must be a plain object.",
        ),
      );

      return;
    }

    if (!isRotateIdentifier(object.id)) {
      issues.push(
        createRotateIssue(
          ROTATE_VALIDATION_CODE.INVALID_IDENTIFIER,
          `${path}.id`,
          "Invalid workspace object identifier.",
        ),
      );
    } else if (objectIds.has(object.id)) {
      issues.push(
        createRotateIssue(
          ROTATE_VALIDATION_CODE.DUPLICATE_IDENTIFIER,
          `${path}.id`,
          "Duplicate workspace object identifier.",
        ),
      );
    }

    objectIds.add(object.id);

    if (!isRotateRevision(object.revision)) {
      issues.push(
        createRotateIssue(
          ROTATE_VALIDATION_CODE.INVALID_REVISION,
          `${path}.revision`,
          "Invalid object revision.",
        ),
      );
    }

    if (
      typeof object.locked !== "boolean" ||
      typeof object.visible !== "boolean"
    ) {
      issues.push(
        createRotateIssue(
          ROTATE_VALIDATION_CODE.INVALID_INPUT,
          path,
          "Explicit visibility and locking flags are required.",
        ),
      );
    }

    if (object.parentId !== null && !isRotateIdentifier(object.parentId)) {
      issues.push(
        createRotateIssue(
          ROTATE_VALIDATION_CODE.PARENT_RELATIVE_TRANSFORM,
          `${path}.parentId`,
          "Explicit parent relationship is required.",
        ),
      );
    }

    const transformReport = validateRotateTransform(object.transform);

    transformReport.issues.forEach((issue) => {
      issues.push(
        createRotateIssue(issue.code, `${path}.${issue.path}`, issue.message),
      );
    });
  });

  if (
    !Array.isArray(snapshot.selectedIds) ||
    snapshot.selectedIds.length > ROTATE_COMMAND_LIMITS.maximumAffectedObjects
  ) {
    issues.push(
      createRotateIssue(
        ROTATE_VALIDATION_CODE.INVALID_SELECTION,
        "snapshot.selectedIds",
        "Invalid workspace selection.",
      ),
    );
  } else {
    const selected = new Set();

    snapshot.selectedIds.forEach((id) => {
      if (!isRotateIdentifier(id) || !objectIds.has(id) || selected.has(id)) {
        issues.push(
          createRotateIssue(
            ROTATE_VALIDATION_CODE.INVALID_SELECTION,
            "snapshot.selectedIds",
            "Selection contains stale or duplicate identifiers.",
          ),
        );
      }

      selected.add(id);
    });
  }

  return validationResult(issues, {
    workspaceId: snapshot.workspaceId ?? null,
    revision: snapshot.revision ?? null,
    objectCount: snapshot.objects.length,
  });
}

/* =========================================================
 * SELECTED OBJECT PROTECTION
 * ======================================================= */

export function validateRotateSelectedObjects(descriptor, snapshot) {
  const descriptorReport = validateRotateCommandDescriptor(descriptor);

  if (!descriptorReport.valid) {
    return descriptorReport;
  }

  const snapshotReport = validateRotateWorkspaceSnapshot(snapshot);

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
      createRotateIssue(
        ROTATE_VALIDATION_CODE.INVALID_SELECTION,
        "objectIds",
        "Command selection differs from workspace selection.",
      ),
    );
  }

  for (const id of descriptor.objectIds) {
    const object = objectMap.get(id);

    if (!object) {
      issues.push(
        createRotateIssue(
          ROTATE_VALIDATION_CODE.OBJECT_NOT_FOUND,
          id,
          "Selected object does not exist.",
        ),
      );

      continue;
    }

    if (object.locked) {
      issues.push(
        createRotateIssue(
          ROTATE_VALIDATION_CODE.LOCKED_OBJECT,
          id,
          "Locked objects cannot be rotated.",
        ),
      );
    }

    if (!object.visible) {
      issues.push(
        createRotateIssue(
          ROTATE_VALIDATION_CODE.HIDDEN_OBJECT,
          id,
          "Hidden objects cannot be rotated.",
        ),
      );
    }

    if (object.parentId !== null) {
      issues.push(
        createRotateIssue(
          ROTATE_VALIDATION_CODE.PARENT_RELATIVE_TRANSFORM,
          id,
          "Parent-relative transformations are unsupported.",
        ),
      );
    }
  }

  return validationResult(issues, {
    selectionCount: descriptor.objectIds.length,
  });
}

/* =========================================================
 * PIVOT RESOLUTION
 * ======================================================= */

export function calculateRotateSelectionCenter(objects) {
  if (
    !Array.isArray(objects) ||
    objects.length === 0 ||
    objects.length > ROTATE_COMMAND_LIMITS.maximumAffectedObjects
  ) {
    throw new TypeError("Invalid selection for pivot calculation.");
  }

  let x = 0;
  let y = 0;
  let z = 0;

  objects.forEach((object) => {
    const position = object?.transform?.position;

    assertValid(
      validateRotateVector(position),
      "Invalid selected object position.",
    );

    x += position.x;
    y += position.y;
    z += position.z;
  });

  return createVector(
    x / objects.length,
    y / objects.length,
    z / objects.length,
  );
}

export function resolveRotatePivot(descriptor, object, selectionCenter) {
  switch (descriptor.pivotMode) {
    case ROTATE_PIVOT_MODE.ORIGIN:
      return ROTATE_ORIGIN;

    case ROTATE_PIVOT_MODE.OBJECT_ORIGIN:
      return immutableCopy(object.transform.position);

    case ROTATE_PIVOT_MODE.SELECTION_CENTER:
      assertValid(
        validateRotateVector(selectionCenter),
        "Invalid selection center.",
      );

      return immutableCopy(selectionCenter);

    case ROTATE_PIVOT_MODE.CUSTOM:
      assertValid(
        validateRotateVector(descriptor.customPivot),
        "Invalid custom pivot.",
      );

      return immutableCopy(descriptor.customPivot);

    default:
      throw new TypeError("Unsupported pivot mode.");
  }
}

/* =========================================================
 * REVISION-PROTECTED COMMAND REQUEST
 * ======================================================= */

export function createRotateCommandRequest({
  requestId,
  descriptor,
  snapshot,
}) {
  if (!isRotateIdentifier(requestId)) {
    throw new TypeError("Invalid rotate request identifier.");
  }

  assertValid(
    validateRotateSelectedObjects(descriptor, snapshot),
    "Unable to create rotate command request.",
  );

  const objectMap = new Map(
    snapshot.objects.map((object) => [object.id, object]),
  );

  const request = {
    requestId,

    descriptor,

    workspaceId: snapshot.workspaceId,

    expectedWorkspaceRevision: snapshot.revision,

    expectedObjectRevisions: descriptor.objectIds.map((id) => ({
      objectId: id,
      revision: objectMap.get(id).revision,
    })),

    contractVersion: ROTATE_COMMAND_CONTRACT_VERSION,

    mode: ROTATE_COMMAND_MODE,

    executionEnabled: false,
  };

  assertValid(
    validateRotateSerializableData(request),
    "Rotate command request is not serializable.",
  );

  return immutableCopy(request);
}

export function validateRotateCommandRequest(request, snapshot) {
  const serializableReport = validateRotateSerializableData(request);

  if (!serializableReport.valid) {
    return serializableReport;
  }

  if (
    !hasOnlyKeys(request, [
      "requestId",
      "descriptor",
      "workspaceId",
      "expectedWorkspaceRevision",
      "expectedObjectRevisions",
      "contractVersion",
      "mode",
      "executionEnabled",
    ])
  ) {
    return validationResult([
      createRotateIssue(
        ROTATE_VALIDATION_CODE.INVALID_INPUT,
        "request",
        "Unsupported rotate command request.",
      ),
    ]);
  }

  const selectionReport = validateRotateSelectedObjects(
    request.descriptor,
    snapshot,
  );

  if (!selectionReport.valid) {
    return selectionReport;
  }

  const issues = [];

  if (!isRotateIdentifier(request.requestId)) {
    issues.push(
      createRotateIssue(
        ROTATE_VALIDATION_CODE.INVALID_IDENTIFIER,
        "request.requestId",
        "Invalid command request identifier.",
      ),
    );
  }

  if (
    request.contractVersion !== ROTATE_COMMAND_CONTRACT_VERSION ||
    request.mode !== ROTATE_COMMAND_MODE ||
    request.executionEnabled !== false
  ) {
    issues.push(
      createRotateIssue(
        ROTATE_VALIDATION_CODE.INCOMPATIBLE_CONTRACT,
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
      createRotateIssue(
        ROTATE_VALIDATION_CODE.STALE_REVISION,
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
      createRotateIssue(
        ROTATE_VALIDATION_CODE.INVALID_REVISION,
        "request.expectedObjectRevisions",
        "Expected object revisions are incomplete.",
      ),
    );

    return validationResult(issues);
  }

  const objectMap = new Map(
    snapshot.objects.map((object) => [object.id, object]),
  );

  const selected = new Set(request.descriptor.objectIds);

  const visited = new Set();

  expected.forEach((entry) => {
    if (
      !hasOnlyKeys(entry, ["objectId", "revision"]) ||
      !selected.has(entry.objectId) ||
      visited.has(entry.objectId) ||
      !isRotateRevision(entry.revision)
    ) {
      issues.push(
        createRotateIssue(
          ROTATE_VALIDATION_CODE.INVALID_REVISION,
          "request.expectedObjectRevisions",
          "Invalid or duplicate object revision entry.",
        ),
      );

      return;
    }

    visited.add(entry.objectId);

    if (objectMap.get(entry.objectId)?.revision !== entry.revision) {
      issues.push(
        createRotateIssue(
          ROTATE_VALIDATION_CODE.STALE_REVISION,
          entry.objectId,
          "Selected object revision has changed.",
        ),
      );
    }
  });

  return validationResult(issues);
}

/* =========================================================
 * SINGLE OBJECT ROTATION PROPOSAL
 * ======================================================= */

function buildObjectRotationProposal(descriptor, object, selectionCenter) {
  const before = createRotateTransformSnapshot(object.transform);

  const pivot = resolveRotatePivot(descriptor, object, selectionCenter);

  if (isNoOpRotation(descriptor.angleRadians)) {
    return freezeDeep({
      objectId: object.id,

      expectedRevision: object.revision,

      before,

      after: before,

      pivot,

      worldAxis:
        descriptor.coordinateSpace === ROTATE_COORDINATE_SPACE.WORLD
          ? ROTATE_AXIS_VECTORS[descriptor.axis]
          : rotateVectorByQuaternion(
              ROTATE_AXIS_VECTORS[descriptor.axis],
              rotateEulerToQuaternion(before.rotation, before.rotationOrder),
            ),

      changed: false,

      singular: false,

      executionEnabled: false,
    });
  }

  const orientation = composeRotateOrientation({
    rotation: before.rotation,

    rotationOrder: before.rotationOrder,

    axis: descriptor.axis,

    angleRadians: descriptor.angleRadians,

    coordinateSpace: descriptor.coordinateSpace,
  });

  const position = rotatePositionAroundPivot(
    before.position,
    pivot,
    orientation.worldDeltaQuaternion,
  );

  const after = createRotateTransformSnapshot({
    position,

    rotation: orientation.rotation,

    scale: before.scale,

    rotationOrder: before.rotationOrder,
  });

  const orientationChanged = !areRotateQuaternionsEquivalent(
    orientation.originalQuaternion,
    orientation.resultQuaternion,
  );

  const positionChanged =
    vectorDistance(before.position, after.position) >
    ROTATE_COMMAND_LIMITS.linearTolerance;

  const changed = orientationChanged || positionChanged;

  return freezeDeep({
    objectId: object.id,

    expectedRevision: object.revision,

    before,

    after: changed ? after : before,

    pivot,

    worldAxis: orientation.worldAxis,

    changed,

    singular: orientation.singular,

    executionEnabled: false,
  });
}

/* =========================================================
 * UNDO AND REDO METADATA FOUNDATION
 *
 * This metadata is not an executable history entry.
 * ======================================================= */

function buildRotateHistoryMetadata(request, proposals) {
  const changed = proposals.filter((proposal) => proposal.changed);

  return freezeDeep({
    commandId: request.descriptor.id,

    commandType: ROTATE_COMMAND_ID,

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
 * ATOMIC ROTATION BATCH
 * ======================================================= */

function createInvalidRotateProposal(requestId, issues) {
  return freezeDeep({
    requestId: isRotateIdentifier(requestId) ? requestId : null,

    status: ROTATE_PROPOSAL_STATUS.INVALID,

    valid: false,

    atomic: true,

    proposalCount: 0,

    affectedObjectCount: 0,

    proposals: [],

    history: null,

    issues: issues.slice(0, ROTATE_COMMAND_LIMITS.maximumIssues),

    committed: false,

    executionEnabled: false,

    workspaceMutated: false,

    geometryGenerated: false,
  });
}

function buildAtomicRotateProposal(request, snapshot) {
  const objectMap = new Map(
    snapshot.objects.map((object) => [object.id, object]),
  );

  const objects = request.descriptor.objectIds.map((id) => objectMap.get(id));

  const selectionCenter = calculateRotateSelectionCenter(objects);

  const proposals = objects.map((object) =>
    buildObjectRotationProposal(request.descriptor, object, selectionCenter),
  );

  const affectedObjectCount = proposals.filter(
    (proposal) => proposal.changed,
  ).length;

  return freezeDeep({
    requestId: request.requestId,

    commandId: request.descriptor.id,

    commandType: ROTATE_COMMAND_ID,

    workspaceId: request.workspaceId,

    expectedWorkspaceRevision: request.expectedWorkspaceRevision,

    contractVersion: ROTATE_COMMAND_CONTRACT_VERSION,

    status:
      affectedObjectCount > 0
        ? ROTATE_PROPOSAL_STATUS.READY
        : ROTATE_PROPOSAL_STATUS.NO_OP,

    valid: true,

    atomic: true,

    selectionCenter,

    proposalCount: proposals.length,

    affectedObjectCount,

    proposals,

    history: buildRotateHistoryMetadata(request, proposals),

    issues: [],

    committed: false,

    executionEnabled: false,

    workspaceMutated: false,

    geometryGenerated: false,
  });
}

/* =========================================================
 * ATOMIC PROPOSAL VALIDATION
 *
 * Recomputes the expected batch from the original request
 * and snapshot. Modified, incomplete or stale proposals
 * are rejected.
 * ======================================================= */

function canonicalizeSerializable(value) {
  if (Array.isArray(value)) {
    return value.map(canonicalizeSerializable);
  }

  if (isPlainObject(value)) {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, canonicalizeSerializable(value[key])]),
    );
  }

  return value;
}

function areSerializableValuesEqual(first, second) {
  return (
    JSON.stringify(canonicalizeSerializable(first)) ===
    JSON.stringify(canonicalizeSerializable(second))
  );
}

export function validateRotateBatchProposal(proposal, request, snapshot) {
  const requestReport = validateRotateCommandRequest(request, snapshot);

  if (!requestReport.valid) {
    return requestReport;
  }

  const serializableReport = validateRotateSerializableData(proposal);

  if (!serializableReport.valid) {
    return serializableReport;
  }

  const issues = [];

  if (
    !isPlainObject(proposal) ||
    !Array.isArray(proposal.proposals) ||
    proposal.proposals.length > ROTATE_COMMAND_LIMITS.maximumAffectedObjects
  ) {
    return validationResult([
      createRotateIssue(
        ROTATE_VALIDATION_CODE.INVALID_PROPOSAL,
        "proposal",
        "Invalid atomic rotation batch.",
      ),
    ]);
  }

  if (
    proposal.executionEnabled !== false ||
    proposal.committed !== false ||
    proposal.workspaceMutated !== false ||
    proposal.geometryGenerated !== false ||
    proposal.atomic !== true
  ) {
    issues.push(
      createRotateIssue(
        ROTATE_VALIDATION_CODE.EXECUTION_DISABLED,
        "proposal",
        "Proposal must remain immutable and uncommitted.",
      ),
    );
  }

  try {
    const expected = buildAtomicRotateProposal(request, snapshot);

    if (!areSerializableValuesEqual(proposal, expected)) {
      issues.push(
        createRotateIssue(
          ROTATE_VALIDATION_CODE.INVALID_PROPOSAL,
          "proposal",
          "Batch differs from the validated deterministic proposal.",
        ),
      );
    }
  } catch (error) {
    issues.push(
      createRotateIssue(
        ROTATE_VALIDATION_CODE.INVALID_PROPOSAL,
        "proposal",
        error.message,
      ),
    );
  }

  return validationResult(issues);
}

/* =========================================================
 * PUBLIC PREVIEW PROPOSAL FACTORY
 * ======================================================= */

export function createRotateCommandProposal(request, snapshot) {
  const requestReport = validateRotateCommandRequest(request, snapshot);

  if (!requestReport.valid) {
    return createInvalidRotateProposal(
      request?.requestId,
      requestReport.issues,
    );
  }

  try {
    const proposal = buildAtomicRotateProposal(request, snapshot);

    const report = validateRotateBatchProposal(proposal, request, snapshot);

    if (!report.valid) {
      return createInvalidRotateProposal(request.requestId, report.issues);
    }

    return proposal;
  } catch (error) {
    return createInvalidRotateProposal(
      request.requestId,
      error.issues ?? [
        createRotateIssue(
          ROTATE_VALIDATION_CODE.INVALID_PROPOSAL,
          "proposal",
          error.message,
        ),
      ],
    );
  }
}

/* =========================================================
 * EXECUTION RESTRICTIONS
 * ======================================================= */

export function isRotateCommandExecutionEnabled() {
  return false;
}

export function getRotateCommandExecutionStatus() {
  return freezeDeep({
    commandId: ROTATE_COMMAND_ID,

    mode: ROTATE_COMMAND_MODE,

    enabled: false,

    registered: false,

    canCommit: false,

    canMutateWorkspace: false,

    canRecordHistory: false,

    reason: "Phase 5.4.2 provides pure rotation proposals only.",
  });
}

export function executeRotateCommand() {
  return freezeDeep({
    ok: false,

    status: ROTATE_PROPOSAL_STATUS.BLOCKED,

    code: ROTATE_VALIDATION_CODE.EXECUTION_DISABLED,

    message: "Rotate command execution is disabled.",

    executionEnabled: false,

    workspaceMutated: false,

    committed: false,
  });
}

/* =========================================================
 * COMPATIBILITY DIAGNOSTICS
 * ======================================================= */

export function createRotateCommandDiagnostics() {
  const checks = [];

  function addCheck(name, passed, details = null) {
    checks.push({
      name,

      status: passed ? "passed" : "failed",

      details,
    });
  }

  addCheck(
    "Right-handed coordinate system",
    BASIC_TOOLS_COORDINATES.handedness === "right",
  );

  addCheck("Y-up coordinate system", BASIC_TOOLS_COORDINATES.upAxis === "Y");

  addCheck(
    "Millimeter length unit",
    BASIC_TOOLS_COORDINATES.lengthUnit === "mm",
  );

  addCheck("Radian angle unit", BASIC_TOOLS_COORDINATES.angleUnit === "rad");

  addCheck(
    "Rotate command identifier",
    ROTATE_COMMAND_ID === "transform.rotate",
  );

  addCheck(
    "Move Euler order compatibility",
    EULER_ORDERS.every((order) =>
      Object.values(MOVE_EULER_ORDER).includes(order),
    ),
  );

  addCheck(
    "Command execution disabled",
    BASIC_TOOLS_FEATURES.commandExecution === false &&
      ROTATE_COMMAND_EXECUTION_ENABLED === false,
  );

  addCheck(
    "Transform execution disabled",
    BASIC_TOOLS_FEATURES.transformCommandExecution === false,
  );

  addCheck(
    "Restricted capabilities disabled",
    BASIC_TOOLS_RESTRICTED_CAPABILITIES.every(
      (capability) => BASIC_TOOLS_FEATURES[capability] === false,
    ),
  );

  addCheck(
    "Constraint solving disabled",
    BASIC_TOOLS_FEATURES.constraintSolving === false,
  );

  addCheck(
    "Sketch primitive execution disabled",
    BASIC_TOOLS_FEATURES.sketchPrimitiveExecution === false,
  );

  addCheck(
    "Sketch interaction disabled",
    BASIC_TOOLS_FEATURES.sketchInteraction === false,
  );

  addCheck(
    "Preview geometry execution disabled",
    BASIC_TOOLS_FEATURES.previewGeometryExecution === false,
  );

  addCheck(
    "Affected object limit is valid",
    Number.isSafeInteger(ROTATE_COMMAND_LIMITS.maximumAffectedObjects) &&
      ROTATE_COMMAND_LIMITS.maximumAffectedObjects > 0 &&
      ROTATE_COMMAND_LIMITS.maximumAffectedObjects <= 1000,
  );

  const unverified = [
    "Actual workspaceStore.js snapshot adapter",
    "Actual commandTypes.js descriptor compatibility",
    "Actual commandRegistry.js integration",
    "Actual commandValidation.js integration",
    "Sketch transform integration",
    "Workspace revision lifecycle",
    "Object revision lifecycle",
    "Three.js runtime equivalence",
    "Undo and redo integration",
  ];

  unverified.forEach((name) => {
    checks.push({
      name,
      status: "unverified",
      details: null,
    });
  });

  const passed = checks.filter((check) => check.status === "passed").length;

  const failed = checks.filter((check) => check.status === "failed").length;

  return freezeDeep({
    version: ROTATE_COMMAND_VERSION,

    phase: ROTATE_COMMAND_PHASE,

    mode: ROTATE_COMMAND_MODE,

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
 * THREE.JS COMPATIBILITY VERIFICATION
 *
 * Dependency injection avoids importing Three.js into
 * the pure command module.
 *
 * The caller supplies the existing Three.js namespace.
 * No geometry, material or scene instances are created.
 * ======================================================= */

export function verifyRotateThreeJsCompatibility(THREE) {
  const checks = [];

  if (
    !THREE ||
    typeof THREE.Euler !== "function" ||
    typeof THREE.Quaternion !== "function" ||
    typeof THREE.Vector3 !== "function"
  ) {
    return freezeDeep({
      passed: false,

      status: "unverified",

      reason: "Existing Three.js namespace was not provided.",

      checks: [],
    });
  }

  function runCheck(name, callback) {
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

  const samples = [
    { x: 0, y: 0, z: 0 },

    { x: 0.2, y: 0.4, z: 0.6 },

    { x: -0.8, y: 1.2, z: -0.5 },

    { x: Math.PI / 2, y: 0.4, z: 0.7 },

    { x: 0.3, y: Math.PI / 2, z: 0.7 },

    { x: 0.3, y: 0.4, z: -Math.PI / 2 },

    { x: 0.3, y: Math.PI / 2 - 1e-5, z: 0.7 },
  ];

  const tolerance = 5e-6;

  for (const order of EULER_ORDERS) {
    samples.forEach((sample, index) => {
      runCheck(`Euler to Quaternion: ${order}, sample ${index}`, () => {
        const ours = rotateEulerToQuaternion(sample, order);

        const theirs = new THREE.Quaternion().setFromEuler(
          new THREE.Euler(sample.x, sample.y, sample.z, order),
        );

        return areRotateQuaternionsEquivalent(
          ours,
          {
            x: theirs.x,
            y: theirs.y,
            z: theirs.z,
            w: theirs.w,
          },
          tolerance,
        );
      });

      runCheck(`Quaternion round trip: ${order}, sample ${index}`, () => {
        const quaternion = rotateEulerToQuaternion(sample, order);

        const result = rotateQuaternionToEuler(quaternion, order);

        const theirs = new THREE.Quaternion().setFromEuler(
          new THREE.Euler(
            result.rotation.x,
            result.rotation.y,
            result.rotation.z,
            order,
          ),
        );

        return areRotateQuaternionsEquivalent(
          quaternion,
          {
            x: theirs.x,
            y: theirs.y,
            z: theirs.z,
            w: theirs.w,
          },
          tolerance,
        );
      });
    });

    for (const axis of AXES) {
      for (const coordinateSpace of COORDINATE_SPACES) {
        runCheck(`${order}: ${coordinateSpace} ${axis} composition`, () => {
          const rotation = {
            x: 0.3,
            y: 0.5,
            z: -0.2,
          };

          const angleRadians = Math.PI / 3;

          const ours = composeRotateOrientation({
            rotation,
            rotationOrder: order,
            axis,
            angleRadians,
            coordinateSpace,
          });

          const original = new THREE.Quaternion().setFromEuler(
            new THREE.Euler(rotation.x, rotation.y, rotation.z, order),
          );

          const axisVector = ROTATE_AXIS_VECTORS[axis];

          const delta = new THREE.Quaternion().setFromAxisAngle(
            new THREE.Vector3(axisVector.x, axisVector.y, axisVector.z),
            angleRadians,
          );

          const expected =
            coordinateSpace === ROTATE_COORDINATE_SPACE.WORLD
              ? delta.clone().multiply(original)
              : original.clone().multiply(delta);

          return areRotateQuaternionsEquivalent(
            ours.resultQuaternion,
            {
              x: expected.x,
              y: expected.y,
              z: expected.z,
              w: expected.w,
            },
            tolerance,
          );
        });
      }
    }
  }

  for (const axis of AXES) {
    runCheck(`Vector rotation: ${axis}`, () => {
      const vector = { x: 10, y: 20, z: 5 };

      const angle = Math.PI / 2;

      const quaternion = createRotateAxisAngleQuaternion(axis, angle);

      const ours = rotateVectorByQuaternion(vector, quaternion);

      const theirs = new THREE.Vector3(
        vector.x,
        vector.y,
        vector.z,
      ).applyQuaternion(
        new THREE.Quaternion(
          quaternion.x,
          quaternion.y,
          quaternion.z,
          quaternion.w,
        ),
      );

      return vectorDistance(ours, theirs) <= tolerance;
    });
  }

  const passed = checks.filter((check) => check.passed).length;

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
 * ISOLATED SELF-CHECK FIXTURES
 * ======================================================= */

function createRotateFixtureObject(id, position, overrides = {}) {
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

function createRotateFixtureSnapshot() {
  return {
    workspaceId: "rotate-fixture-workspace",

    revision: 1,

    lengthUnit: "mm",

    angleUnit: "rad",

    handedness: "right",

    upAxis: "Y",

    eulerConvention: "intrinsic",

    transformSpace: "world",

    objects: [
      createRotateFixtureObject("object-1", { x: 10, y: 0, z: 0 }),

      createRotateFixtureObject("object-2", { x: -10, y: 0, z: 0 }),
    ],

    selectedIds: ["object-1", "object-2"],
  };
}

function createRotateFixtureDescriptor(overrides = {}) {
  return createRotateCommandDescriptor({
    id: "rotate-fixture-command",

    objectIds: ["object-1", "object-2"],

    axis: "Y",

    angle: 90,

    angleUnit: "deg",

    coordinateSpace: "world",

    pivotMode: "origin",

    ...overrides,
  });
}

function createRotateFixtureRequest(snapshot, overrides = {}) {
  return createRotateCommandRequest({
    requestId: "rotate-fixture-request",

    descriptor: createRotateFixtureDescriptor(overrides),

    snapshot,
  });
}

/* =========================================================
 * PURE-FUNCTION SELF-CHECKS
 * ======================================================= */

export function runRotateCommandSelfChecks() {
  const checks = [];

  function check(name, callback) {
    try {
      const passed = Boolean(callback());

      checks.push({
        name,
        passed,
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

  function approximatelyEqual(a, b, tolerance = 1e-6) {
    return Math.abs(a - b) <= tolerance;
  }

  check("Degrees to radians conversion", () =>
    approximatelyEqual(convertRotateAngleToRadians(90, "deg"), Math.PI / 2),
  );

  check("Reject NaN angle", () => !validateRotateAngle(NaN).valid);

  check("Reject infinite angle", () => !validateRotateAngle(Infinity).valid);

  check(
    "Reject unsupported angle unit",
    () => !validateRotateAngle(90, "turn").valid,
  );

  check(
    "Reject excessive angular displacement",
    () => !validateRotateAngle(361, "deg").valid,
  );

  check("Reject invalid axis", () => !isRotateAxis("W"));

  check("Reject invalid Euler order", () => !isRotateEulerOrder("XXY"));

  check(
    "Reject missing Euler order",
    () => !validateRotateEuler({ x: 0, y: 0, z: 0 }, undefined).valid,
  );

  check("Zero rotation is a no-op", () => isNoOpRotation(0));

  check("Full revolution is a no-op", () => isNoOpRotation(TWO_PI));

  check("Negative full revolution is a no-op", () => isNoOpRotation(-TWO_PI));

  check(
    "Reject zero quaternion",
    () =>
      !validateRotateQuaternion({
        x: 0,
        y: 0,
        z: 0,
        w: 0,
      }).valid,
  );

  check("Quaternion normalization", () => {
    const result = normalizeRotateQuaternion({
      x: 0,
      y: 0,
      z: 0,
      w: 2,
    });

    return result.w === 1;
  });

  check("Quaternion sign equivalence", () =>
    areRotateQuaternionsEquivalent(
      { x: 0, y: 0, z: 0, w: 1 },
      { x: 0, y: 0, z: 0, w: -1 },
    ),
  );

  check("Right-handed X-axis rotation", () => {
    const result = rotateVectorByQuaternion(
      { x: 0, y: 1, z: 0 },
      createRotateAxisAngleQuaternion("X", Math.PI / 2),
    );

    return approximatelyEqual(result.z, 1);
  });

  check("Right-handed Y-axis rotation", () => {
    const result = rotateVectorByQuaternion(
      { x: 1, y: 0, z: 0 },
      createRotateAxisAngleQuaternion("Y", Math.PI / 2),
    );

    return approximatelyEqual(result.z, -1);
  });

  check("Right-handed Z-axis rotation", () => {
    const result = rotateVectorByQuaternion(
      { x: 1, y: 0, z: 0 },
      createRotateAxisAngleQuaternion("Z", Math.PI / 2),
    );

    return approximatelyEqual(result.y, 1);
  });

  for (const order of EULER_ORDERS) {
    check(`Euler round trip: ${order}`, () => {
      const original = rotateEulerToQuaternion(
        { x: 0.4, y: 0.7, z: -0.3 },
        order,
      );

      const result = rotateQuaternionToEuler(original, order);

      return areRotateQuaternionsEquivalent(
        original,
        rotateEulerToQuaternion(result.rotation, order),
      );
    });

    for (const sign of [-1, 1]) {
      check(`Euler singularity: ${order}, ${sign}`, () => {
        const rotation = {
          x: 0.3,
          y: 0.4,
          z: 0.5,
        };

        rotation[order[1].toLowerCase()] = (sign * Math.PI) / 2;

        const original = rotateEulerToQuaternion(rotation, order);

        const result = rotateQuaternionToEuler(original, order);

        return (
          result.singular &&
          areRotateQuaternionsEquivalent(
            original,
            rotateEulerToQuaternion(result.rotation, order),
            5e-6,
          )
        );
      });
    }
  }

  check("World and local rotation differ", () => {
    const input = {
      rotation: {
        x: Math.PI / 2,
        y: 0,
        z: 0,
      },

      rotationOrder: "XYZ",

      axis: "Y",

      angleRadians: Math.PI / 2,
    };

    const world = composeRotateOrientation({
      ...input,
      coordinateSpace: "world",
    });

    const local = composeRotateOrientation({
      ...input,
      coordinateSpace: "local",
    });

    return !areRotateQuaternionsEquivalent(
      world.resultQuaternion,
      local.resultQuaternion,
    );
  });

  check("Local axis conversion", () => {
    const result = composeRotateOrientation({
      rotation: {
        x: Math.PI / 2,
        y: 0,
        z: 0,
      },

      rotationOrder: "XYZ",

      axis: "Y",

      angleRadians: Math.PI / 2,

      coordinateSpace: "local",
    });

    return approximatelyEqual(result.worldAxis.z, 1);
  });

  check(
    "Duplicate selected identifiers rejected",
    () => !validateRotateSelection(["object-1", "object-1"]).valid,
  );

  check("Empty selection rejected", () => !validateRotateSelection([]).valid);

  check(
    "Excessive selection rejected",
    () =>
      !validateRotateSelection(
        Array.from(
          {
            length: ROTATE_COMMAND_LIMITS.maximumAffectedObjects + 1,
          },
          (_, index) => `object-${index}`,
        ),
      ).valid,
  );

  check("Descriptor is deeply immutable", () => {
    const descriptor = createRotateFixtureDescriptor();

    return Object.isFrozen(descriptor) && Object.isFrozen(descriptor.objectIds);
  });

  check("Custom pivot is mandatory", () =>
    rejects(() =>
      createRotateFixtureDescriptor({
        pivotMode: "custom",
      }),
    ),
  );

  check("Invalid coordinate space rejected", () =>
    rejects(() =>
      createRotateFixtureDescriptor({
        coordinateSpace: "screen",
      }),
    ),
  );

  check("Atomic multiple-object proposal", () => {
    const snapshot = createRotateFixtureSnapshot();

    const request = createRotateFixtureRequest(snapshot);

    const result = createRotateCommandProposal(request, snapshot);

    return (
      result.valid &&
      result.atomic &&
      result.proposalCount === 2 &&
      result.affectedObjectCount === 2 &&
      approximatelyEqual(result.proposals[0].after.position.z, -10) &&
      approximatelyEqual(result.proposals[1].after.position.z, 10)
    );
  });

  check("Single object rotation", () => {
    const snapshot = createRotateFixtureSnapshot();

    snapshot.selectedIds = ["object-1"];

    const request = createRotateFixtureRequest(snapshot, {
      objectIds: ["object-1"],
    });

    const result = createRotateCommandProposal(request, snapshot);

    return result.valid && result.proposalCount === 1;
  });

  check("Object-origin pivot preserves position", () => {
    const snapshot = createRotateFixtureSnapshot();

    const request = createRotateFixtureRequest(snapshot, {
      pivotMode: "object-origin",
    });

    const result = createRotateCommandProposal(request, snapshot);

    return (
      result.valid &&
      result.proposals.every(
        (proposal) =>
          vectorDistance(proposal.before.position, proposal.after.position) <=
          1e-6,
      )
    );
  });

  check("Selection-center pivot", () => {
    const snapshot = createRotateFixtureSnapshot();

    snapshot.objects[1].transform.position.x = 20;

    const request = createRotateFixtureRequest(snapshot, {
      pivotMode: "selection-center",
    });

    const result = createRotateCommandProposal(request, snapshot);

    return (
      result.valid &&
      approximatelyEqual(result.selectionCenter.x, 15) &&
      approximatelyEqual(result.proposals[0].after.position.x, 15)
    );
  });

  check("Custom pivot rotation", () => {
    const snapshot = createRotateFixtureSnapshot();

    const request = createRotateFixtureRequest(snapshot, {
      pivotMode: "custom",

      customPivot: {
        x: 5,
        y: 0,
        z: 0,
      },
    });

    const result = createRotateCommandProposal(request, snapshot);

    return (
      result.valid &&
      approximatelyEqual(result.proposals[0].after.position.x, 5) &&
      approximatelyEqual(result.proposals[0].after.position.z, -5)
    );
  });

  check("Locked object protection", () => {
    const snapshot = createRotateFixtureSnapshot();

    snapshot.objects[0].locked = true;

    return rejects(() => createRotateFixtureRequest(snapshot));
  });

  check("Hidden object protection", () => {
    const snapshot = createRotateFixtureSnapshot();

    snapshot.objects[0].visible = false;

    return rejects(() => createRotateFixtureRequest(snapshot));
  });

  check("Parent-relative transform rejected", () => {
    const snapshot = createRotateFixtureSnapshot();

    snapshot.objects[0].parentId = "parent-1";

    return rejects(() => createRotateFixtureRequest(snapshot));
  });

  check("Duplicate workspace identifier rejected", () => {
    const snapshot = createRotateFixtureSnapshot();

    snapshot.objects[1].id = snapshot.objects[0].id;

    return !validateRotateWorkspaceSnapshot(snapshot).valid;
  });

  check("Stale workspace revision rejected", () => {
    const snapshot = createRotateFixtureSnapshot();

    const request = createRotateFixtureRequest(snapshot);

    snapshot.revision += 1;

    return !createRotateCommandProposal(request, snapshot).valid;
  });

  check("Stale object revision rejected", () => {
    const snapshot = createRotateFixtureSnapshot();

    const request = createRotateFixtureRequest(snapshot);

    snapshot.objects[0].revision += 1;

    return !createRotateCommandProposal(request, snapshot).valid;
  });

  check("Stale selection rejected", () => {
    const snapshot = createRotateFixtureSnapshot();

    const request = createRotateFixtureRequest(snapshot);

    snapshot.selectedIds = ["object-1"];

    return !createRotateCommandProposal(request, snapshot).valid;
  });

  check("Positive non-uniform scale preserved", () => {
    const snapshot = createRotateFixtureSnapshot();

    snapshot.objects[0].transform.scale = {
      x: 2,
      y: 3,
      z: 4,
    };

    const request = createRotateFixtureRequest(snapshot);

    const result = createRotateCommandProposal(request, snapshot);

    return (
      result.valid &&
      areSerializableValuesEqual(
        result.proposals[0].before.scale,
        result.proposals[0].after.scale,
      )
    );
  });

  check("Negative scale rejected", () => {
    const snapshot = createRotateFixtureSnapshot();

    snapshot.objects[0].transform.scale.x = -1;

    return !validateRotateWorkspaceSnapshot(snapshot).valid;
  });

  check("Zero scale rejected", () => {
    const snapshot = createRotateFixtureSnapshot();

    snapshot.objects[0].transform.scale.x = 0;

    return !validateRotateWorkspaceSnapshot(snapshot).valid;
  });

  check("Non-finite position rejected", () => {
    const snapshot = createRotateFixtureSnapshot();

    snapshot.objects[0].transform.position.x = Infinity;

    return !validateRotateWorkspaceSnapshot(snapshot).valid;
  });

  check("Coordinate overflow rejects entire batch", () => {
    const snapshot = createRotateFixtureSnapshot();

    snapshot.objects[0].transform.position.x =
      -ROTATE_COMMAND_LIMITS.maximumCoordinateMagnitude;

    const request = createRotateFixtureRequest(snapshot, {
      angle: 180,

      pivotMode: "custom",

      customPivot: {
        x: ROTATE_COMMAND_LIMITS.maximumCoordinateMagnitude,
        y: 0,
        z: 0,
      },
    });

    const result = createRotateCommandProposal(request, snapshot);

    return (
      !result.valid && result.proposals.length === 0 && result.history === null
    );
  });

  check("No-op batch preserves original transforms", () => {
    const snapshot = createRotateFixtureSnapshot();

    const request = createRotateFixtureRequest(snapshot, {
      angle: 360,
    });

    const result = createRotateCommandProposal(request, snapshot);

    return (
      result.valid &&
      result.status === ROTATE_PROPOSAL_STATUS.NO_OP &&
      result.affectedObjectCount === 0 &&
      result.history.undo.length === 0 &&
      result.history.redo.length === 0
    );
  });

  check("Workspace snapshot remains unchanged", () => {
    const snapshot = createRotateFixtureSnapshot();

    const original = JSON.stringify(snapshot);

    const request = createRotateFixtureRequest(snapshot);

    createRotateCommandProposal(request, snapshot);

    return JSON.stringify(snapshot) === original;
  });

  check("Proposal is deeply immutable", () => {
    const snapshot = createRotateFixtureSnapshot();

    const request = createRotateFixtureRequest(snapshot);

    const result = createRotateCommandProposal(request, snapshot);

    return (
      result.valid &&
      Object.isFrozen(result) &&
      Object.isFrozen(result.proposals) &&
      Object.isFrozen(result.proposals[0].after.position)
    );
  });

  check("Tampered proposal rejected", () => {
    const snapshot = createRotateFixtureSnapshot();

    const request = createRotateFixtureRequest(snapshot);

    const proposal = cloneSerializable(
      createRotateCommandProposal(request, snapshot),
    );

    proposal.proposals[0].after.position.x += 5;

    return !validateRotateBatchProposal(proposal, request, snapshot).valid;
  });

  check("Incomplete atomic batch rejected", () => {
    const snapshot = createRotateFixtureSnapshot();

    const request = createRotateFixtureRequest(snapshot);

    const proposal = cloneSerializable(
      createRotateCommandProposal(request, snapshot),
    );

    proposal.proposals.pop();

    return !validateRotateBatchProposal(proposal, request, snapshot).valid;
  });

  check("Undo and redo metadata remains disabled", () => {
    const snapshot = createRotateFixtureSnapshot();

    const request = createRotateFixtureRequest(snapshot);

    const result = createRotateCommandProposal(request, snapshot);

    return (
      result.valid &&
      result.history.undo.length === 2 &&
      result.history.redo.length === 2 &&
      result.history.recordable === false &&
      result.history.undoEnabled === false &&
      result.history.redoEnabled === false
    );
  });

  check("Circular payload rejected", () => {
    const payload = {};

    payload.circular = payload;

    return !validateRotateSerializableData(payload).valid;
  });

  check(
    "Native object payload rejected",
    () => !validateRotateSerializableData(new Date()).valid,
  );

  check("Command execution remains blocked", () => {
    const result = executeRotateCommand();

    return (
      result.ok === false &&
      result.executionEnabled === false &&
      result.workspaceMutated === false &&
      result.committed === false
    );
  });

  const passed = checks.filter((entry) => entry.passed).length;

  return freezeDeep({
    version: ROTATE_COMMAND_VERSION,

    phase: ROTATE_COMMAND_PHASE,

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

export function getRotateCommandFailedChecks(report) {
  if (!Array.isArray(report?.checks)) {
    return Object.freeze([]);
  }

  return immutableCopy(
    report.checks.filter(
      (check) => check.passed === false || check.status === "failed",
    ),
  );
}

export function serializeRotateCommandReport(report) {
  assertValid(
    validateRotateSerializableData(report),
    "Invalid rotation diagnostic report.",
  );

  return JSON.stringify(report, null, 2);
}

/* =========================================================
 * DEFAULT SERVICE
 * ======================================================= */

const rotateCommandService = Object.freeze({
  version: ROTATE_COMMAND_VERSION,

  phase: ROTATE_COMMAND_PHASE,

  commandId: ROTATE_COMMAND_ID,

  contractVersion: ROTATE_COMMAND_CONTRACT_VERSION,

  mode: ROTATE_COMMAND_MODE,

  executionEnabled: false,

  limits: ROTATE_COMMAND_LIMITS,

  validateAngle: validateRotateAngle,

  convertAngleToRadians: convertRotateAngleToRadians,

  normalizeAngle: normalizeRotateAngle,

  isNoOp: isNoOpRotation,

  validateVector: validateRotateVector,

  validateQuaternion: validateRotateQuaternion,

  normalizeQuaternion: normalizeRotateQuaternion,

  conjugateQuaternion: conjugateRotateQuaternion,

  multiplyQuaternions: multiplyRotateQuaternions,

  areQuaternionsEquivalent: areRotateQuaternionsEquivalent,

  createAxisAngleQuaternion: createRotateAxisAngleQuaternion,

  validateEuler: validateRotateEuler,

  eulerToQuaternion: rotateEulerToQuaternion,

  quaternionToEuler: rotateQuaternionToEuler,

  quaternionToMatrix: rotateQuaternionToMatrix,

  rotateVector: rotateVectorByQuaternion,

  rotatePosition: rotatePositionAroundPivot,

  composeOrientation: composeRotateOrientation,

  validateTransform: validateRotateTransform,

  createTransformSnapshot: createRotateTransformSnapshot,

  validateSelection: validateRotateSelection,

  validatePivot: validateRotatePivot,

  createDescriptor: createRotateCommandDescriptor,

  tryCreateDescriptor: tryCreateRotateCommandDescriptor,

  validateDescriptor: validateRotateCommandDescriptor,

  validateWorkspaceSnapshot: validateRotateWorkspaceSnapshot,

  validateSelectedObjects: validateRotateSelectedObjects,

  calculateSelectionCenter: calculateRotateSelectionCenter,

  resolvePivot: resolveRotatePivot,

  createRequest: createRotateCommandRequest,

  validateRequest: validateRotateCommandRequest,

  createProposal: createRotateCommandProposal,

  validateBatchProposal: validateRotateBatchProposal,

  validateSerializableData: validateRotateSerializableData,

  isExecutionEnabled: isRotateCommandExecutionEnabled,

  getExecutionStatus: getRotateCommandExecutionStatus,

  execute: executeRotateCommand,

  createDiagnostics: createRotateCommandDiagnostics,

  verifyThreeJsCompatibility: verifyRotateThreeJsCompatibility,

  runSelfChecks: runRotateCommandSelfChecks,

  getFailedChecks: getRotateCommandFailedChecks,

  serializeReport: serializeRotateCommandReport,
});

export default rotateCommandService;

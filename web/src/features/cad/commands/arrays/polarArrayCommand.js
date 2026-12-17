import {
  BASIC_TOOLS_DEFAULT_CONFIG,
  BASIC_TOOLS_RESTRICTED_CAPABILITIES,
} from "../../config/basicToolsConfig.js";

import {
  BASIC_COMMAND_ID as COMMAND_ID,
  BASIC_COORDINATE_SPACE as COORDINATE_SPACE,
  BASIC_TRANSFORM_AXIS as TRANSFORM_AXIS,
} from "../../constants/basicToolsConstants.js";

import { validateBasicSerializablePayload as validateSerializablePayload } from "../../utils/basicToolsUtils.js";

import { validateWorkspaceTransform as validateTransform } from "../../utils/workspaceUtils.js";

/**
 * JewelCAD Studio
 * Phase 5 — Basic CAD Tools
 * Step 5.4.8 — Polar Array Command
 *
 * Pure preview proposal foundation.
 *
 * No workspace mutation.
 * No command registration.
 * No command execution.
 * No geometry generation.
 * No native geometry cloning.
 * No persistence.
 */

export const POLAR_ARRAY_COMMAND_VERSION = "1.0.0";
export const POLAR_ARRAY_COMMAND_PHASE = "5.4.8";

export const POLAR_ARRAY_COMMAND_ID = COMMAND_ID.POLAR_ARRAY ?? "array.polar";

export const POLAR_ARRAY_EXECUTION_ENABLED = false;

const CONFIG = BASIC_TOOLS_DEFAULT_CONFIG;
const TWO_PI = Math.PI * 2;
const EPSILON = CONFIG.tolerances.angular;
const ZERO_TOLERANCE = CONFIG.tolerances.zeroLength;

export const POLAR_ARRAY_DIRECTION = Object.freeze({
  CLOCKWISE: "clockwise",
  COUNTERCLOCKWISE: "counterclockwise",
});

export const POLAR_ARRAY_EULER_ORDERS = Object.freeze([
  "XYZ",
  "YXZ",
  "ZXY",
  "ZYX",
  "YZX",
  "XZY",
]);

export const POLAR_ARRAY_STATUS = Object.freeze({
  INVALID: "invalid",
  PROPOSED: "proposed",
  BLOCKED: "blocked",
  STALE: "stale",
});

export const POLAR_ARRAY_LIMITS = Object.freeze({
  minimumCount: CONFIG.arrays.polar.minimumCount,
  maximumCount: CONFIG.arrays.polar.maximumCount,

  maximumGeneratedObjects: CONFIG.arrays.maximumGeneratedObjects,

  maximumWorkspaceObjects: CONFIG.objects.maximumObjects,

  maximumSelectionSize: CONFIG.objects.maximumSelectionSize,

  maximumCoordinateMagnitude: CONFIG.numeric.maximumCoordinateMagnitude,

  minimumSweepAngle: CONFIG.arrays.polar.minimumSweepAngle,

  maximumSweepAngle: TWO_PI,

  minimumRadius: CONFIG.numeric.minimumRadius,

  minimumScale: CONFIG.numeric.minimumScale,

  maximumScale: CONFIG.numeric.maximumScale,

  maximumIdentifierLength: 128,

  maximumNameLength: CONFIG.objects.maximumObjectNameLength,

  maximumPayloadBytes: CONFIG.commands.maximumPayloadBytes,
});

export const POLAR_ARRAY_DEFAULTS = Object.freeze({
  count: CONFIG.arrays.polar.defaultCount,
  axis: TRANSFORM_AXIS.Y,
  direction: POLAR_ARRAY_DIRECTION.COUNTERCLOCKWISE,
  coordinateSpace: COORDINATE_SPACE.WORLD,
  sweepAngle: TWO_PI,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  rotateCopies: true,
  preserveSource: true,
  includeDuplicateEndpoint: false,
  eulerOrder: "XYZ",
});

const RESTRICTED_CAPABILITIES = Object.freeze([
  ...new Set([
    ...BASIC_TOOLS_RESTRICTED_CAPABILITIES,
    "commandExecution",
    "arrayCommandExecution",
    "workspaceMutation",
    "previewGeometryExecution",
    "constraintSolving",
    "undoExecution",
    "redoExecution",
  ]),
]);

const AXIS_VECTORS = Object.freeze({
  X: Object.freeze({ x: 1, y: 0, z: 0 }),
  Y: Object.freeze({ x: 0, y: 1, z: 0 }),
  Z: Object.freeze({ x: 0, y: 0, z: 1 }),
});

const RESERVED_IDENTIFIERS = new Set(["__proto__", "prototype", "constructor"]);

const SOURCE_KEYS = new Set([
  "id",
  "name",
  "revision",
  "visible",
  "locked",
  "parentId",
  "transformSpace",
  "transformKind",
  "reflected",
  "transform",
  "eulerOrder",
]);

const DESCRIPTOR_KEYS = new Set([
  "id",
  "sourceIds",
  "count",
  "axis",
  "direction",
  "coordinateSpace",
  "sweepAngle",
  "pivot",
  "rotateCopies",
  "preserveSource",
  "includeDuplicateEndpoint",
  "eulerOrder",
]);

/* =========================================================
 * 1. General utilities
 * ======================================================= */

function isPlainObject(value) {
  if (value === null || typeof value !== "object") {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

function isRevision(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function deepFreeze(value) {
  if (value !== null && typeof value === "object" && !Object.isFrozen(value)) {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }

  return value;
}

function cloneData(value) {
  return JSON.parse(JSON.stringify(value));
}

function clamp(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value));
}

function cleanNumber(value) {
  return Math.abs(value) <= ZERO_TOLERANCE ? 0 : value;
}

function normalizeName(value) {
  return value.trim().normalize("NFC").toLowerCase();
}

function createIssue(code, path, message) {
  return { code, path, message };
}

function createReport(issues = [], details = {}) {
  return deepFreeze({
    ...details,
    valid: issues.length === 0,
    issueCount: issues.length,
    issues,
    executionEnabled: false,
    workspaceMutated: false,
    geometryGenerated: false,
    persistenceEnabled: false,
    runtimeVerified: false,
  });
}

function inspectSerializable(value, path = "value") {
  const result = validateSerializablePayload(value);

  if (!result.valid) {
    return [
      createIssue(
        "non-serializable-payload",
        path,
        "Value must contain bounded, plain serializable data.",
      ),
    ];
  }

  return [];
}

function inspectAllowedKeys(value, allowed, path) {
  return Object.keys(value)
    .filter((key) => !allowed.has(key))
    .map((key) =>
      createIssue(
        "unsupported-property",
        `${path}.${key}`,
        `Unsupported property: ${key}.`,
      ),
    );
}

export class PolarArrayContractError extends Error {
  constructor(message, report) {
    super(message);
    this.name = "PolarArrayContractError";
    this.report = report;
    this.issues = report?.issues ?? [];
  }
}

function requireValid(report, message) {
  if (!report.valid) {
    throw new PolarArrayContractError(message, report);
  }
}

export function isPolarArrayIdentifier(value) {
  return (
    typeof value === "string" &&
    value.length <= POLAR_ARRAY_LIMITS.maximumIdentifierLength &&
    /^[A-Za-z0-9][A-Za-z0-9._:-]*$/.test(value) &&
    !RESERVED_IDENTIFIERS.has(value.toLowerCase())
  );
}

function hasNameControlCharacters(value) {
  for (const character of value) {
    const codePoint = character.codePointAt(0);

    if (codePoint <= 0x1f || codePoint === 0x7f) {
      return true;
    }
  }

  return false;
}

function isValidName(value) {
  return (
    typeof value === "string" &&
    value.trim().length > 0 &&
    value.length <= POLAR_ARRAY_LIMITS.maximumNameLength &&
    !hasNameControlCharacters(value)
  );
}

function isSupportedAxis(value) {
  return Object.hasOwn(AXIS_VECTORS, value);
}

function isSupportedDirection(value) {
  return Object.values(POLAR_ARRAY_DIRECTION).includes(value);
}

function isSupportedCoordinateSpace(value) {
  return Object.values(COORDINATE_SPACE).includes(value);
}

function isSupportedEulerOrder(value) {
  return POLAR_ARRAY_EULER_ORDERS.includes(value);
}

/* =========================================================
 * 2. Vector mathematics
 * ======================================================= */

function isVector3(value, bounded = true) {
  if (!isPlainObject(value)) {
    return false;
  }

  const keys = Object.keys(value);

  if (
    keys.length !== 3 ||
    !["x", "y", "z"].every((key) => Object.hasOwn(value, key))
  ) {
    return false;
  }

  return ["x", "y", "z"].every((axis) => {
    const coordinate = value[axis];

    return (
      isFiniteNumber(coordinate) &&
      (!bounded ||
        Math.abs(coordinate) <= POLAR_ARRAY_LIMITS.maximumCoordinateMagnitude)
    );
  });
}

function vector(x = 0, y = 0, z = 0) {
  return {
    x: cleanNumber(x),
    y: cleanNumber(y),
    z: cleanNumber(z),
  };
}

function add(a, b) {
  return vector(a.x + b.x, a.y + b.y, a.z + b.z);
}

function subtract(a, b) {
  return vector(a.x - b.x, a.y - b.y, a.z - b.z);
}

function multiplyScalar(value, scalar) {
  return vector(value.x * scalar, value.y * scalar, value.z * scalar);
}

function dot(a, b) {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

function cross(a, b) {
  return vector(
    a.y * b.z - a.z * b.y,
    a.z * b.x - a.x * b.z,
    a.x * b.y - a.y * b.x,
  );
}

function length(value) {
  return Math.hypot(value.x, value.y, value.z);
}

function normalize(value) {
  const magnitude = length(value);

  if (!Number.isFinite(magnitude) || magnitude <= ZERO_TOLERANCE) {
    throw new RangeError("Cannot normalize a zero vector.");
  }

  return multiplyScalar(value, 1 / magnitude);
}

function vectorsEqual(a, b, tolerance = 1e-6) {
  return length(subtract(a, b)) <= tolerance;
}

/* =========================================================
 * 3. Quaternion mathematics
 * ======================================================= */

function quaternion(x = 0, y = 0, z = 0, w = 1) {
  return { x, y, z, w };
}

function normalizeQuaternion(value) {
  const magnitude = Math.hypot(value.x, value.y, value.z, value.w);

  if (!Number.isFinite(magnitude) || magnitude <= ZERO_TOLERANCE) {
    throw new RangeError("Invalid quaternion.");
  }

  return quaternion(
    value.x / magnitude,
    value.y / magnitude,
    value.z / magnitude,
    value.w / magnitude,
  );
}

function multiplyQuaternions(a, b) {
  return quaternion(
    a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,

    a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,

    a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w,

    a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
  );
}

function quaternionFromAxisAngle(axis, angle) {
  const unit = normalize(axis);
  const half = angle / 2;
  const sine = Math.sin(half);

  return normalizeQuaternion(
    quaternion(unit.x * sine, unit.y * sine, unit.z * sine, Math.cos(half)),
  );
}

export function polarEulerToQuaternion(rotation, order = "XYZ") {
  if (
    !isVector3(rotation, false) ||
    !isSupportedEulerOrder(order) ||
    Object.values(rotation).some((angle) => Math.abs(angle) > TWO_PI)
  ) {
    throw new TypeError("Invalid intrinsic Euler rotation.");
  }

  let result = quaternion();

  for (const axis of order) {
    const axisRotation = quaternionFromAxisAngle(
      AXIS_VECTORS[axis],
      rotation[axis.toLowerCase()],
    );

    result = multiplyQuaternions(result, axisRotation);
  }

  return deepFreeze(normalizeQuaternion(result));
}

function rotateVectorByQuaternion(value, rotation) {
  const q = normalizeQuaternion(rotation);
  const qVector = vector(q.x, q.y, q.z);

  const t = multiplyScalar(cross(qVector, value), 2);

  return add(value, add(multiplyScalar(t, q.w), cross(qVector, t)));
}

function quaternionToMatrix(value) {
  const { x, y, z, w } = normalizeQuaternion(value);

  const xx = x * x;
  const yy = y * y;
  const zz = z * z;

  const xy = x * y;
  const xz = x * z;
  const yz = y * z;

  const wx = w * x;
  const wy = w * y;
  const wz = w * z;

  return {
    m11: 1 - 2 * (yy + zz),
    m12: 2 * (xy - wz),
    m13: 2 * (xz + wy),

    m21: 2 * (xy + wz),
    m22: 1 - 2 * (xx + zz),
    m23: 2 * (yz - wx),

    m31: 2 * (xz - wy),
    m32: 2 * (yz + wx),
    m33: 1 - 2 * (xx + yy),
  };
}

export function polarQuaternionToEuler(value, order = "XYZ") {
  if (
    !isPlainObject(value) ||
    !["x", "y", "z", "w"].every((key) => isFiniteNumber(value[key])) ||
    !isSupportedEulerOrder(order)
  ) {
    throw new TypeError("Invalid quaternion or Euler order.");
  }

  const { m11, m12, m13, m21, m22, m23, m31, m32, m33 } =
    quaternionToMatrix(value);

  const singularity = 0.999999999999;

  let x = 0;
  let y = 0;
  let z = 0;

  switch (order) {
    case "XYZ":
      y = Math.asin(clamp(m13, -1, 1));

      if (Math.abs(m13) < singularity) {
        x = Math.atan2(-m23, m33);
        z = Math.atan2(-m12, m11);
      } else {
        x = Math.atan2(m32, m22);
      }
      break;

    case "YXZ":
      x = Math.asin(-clamp(m23, -1, 1));

      if (Math.abs(m23) < singularity) {
        y = Math.atan2(m13, m33);
        z = Math.atan2(m21, m22);
      } else {
        y = Math.atan2(-m31, m11);
      }
      break;

    case "ZXY":
      x = Math.asin(clamp(m32, -1, 1));

      if (Math.abs(m32) < singularity) {
        y = Math.atan2(-m31, m33);
        z = Math.atan2(-m12, m22);
      } else {
        z = Math.atan2(m21, m11);
      }
      break;

    case "ZYX":
      y = Math.asin(-clamp(m31, -1, 1));

      if (Math.abs(m31) < singularity) {
        x = Math.atan2(m32, m33);
        z = Math.atan2(m21, m11);
      } else {
        z = Math.atan2(-m12, m22);
      }
      break;

    case "YZX":
      z = Math.asin(clamp(m21, -1, 1));

      if (Math.abs(m21) < singularity) {
        x = Math.atan2(-m23, m22);
        y = Math.atan2(-m31, m11);
      } else {
        y = Math.atan2(m13, m33);
      }
      break;

    case "XZY":
      z = Math.asin(-clamp(m12, -1, 1));

      if (Math.abs(m12) < singularity) {
        x = Math.atan2(m32, m22);
        y = Math.atan2(m13, m11);
      } else {
        x = Math.atan2(-m23, m33);
      }
      break;

    default:
      throw new RangeError("Unsupported Euler order.");
  }

  return deepFreeze(vector(x, y, z));
}

function quaternionsEquivalent(a, b, tolerance = 1e-9) {
  const first = normalizeQuaternion(a);
  const second = normalizeQuaternion(b);

  const product =
    first.x * second.x +
    first.y * second.y +
    first.z * second.z +
    first.w * second.w;

  return Math.abs(1 - Math.abs(product)) <= tolerance;
}

/* =========================================================
 * 4. Polar distribution mathematics
 * ======================================================= */

export function isFullCircleSweep(sweepAngle) {
  return isFiniteNumber(sweepAngle) && Math.abs(sweepAngle - TWO_PI) <= EPSILON;
}

export function validatePolarArrayCount(count) {
  const issues = [];

  if (
    !Number.isSafeInteger(count) ||
    count < POLAR_ARRAY_LIMITS.minimumCount ||
    count > POLAR_ARRAY_LIMITS.maximumCount
  ) {
    issues.push(
      createIssue(
        "invalid-instance-count",
        "count",
        `Instance count must be an integer between ${
          POLAR_ARRAY_LIMITS.minimumCount
        } and ${POLAR_ARRAY_LIMITS.maximumCount}.`,
      ),
    );
  }

  return createReport(issues);
}

export function validatePolarArraySweep(sweepAngle) {
  const issues = [];

  if (
    !isFiniteNumber(sweepAngle) ||
    sweepAngle < POLAR_ARRAY_LIMITS.minimumSweepAngle ||
    sweepAngle > TWO_PI
  ) {
    issues.push(
      createIssue(
        "invalid-sweep-angle",
        "sweepAngle",
        "Sweep must be positive and no greater than 2π radians.",
      ),
    );
  }

  return createReport(issues);
}

export function calculatePolarAngularSpacing(count, sweepAngle) {
  requireValid(validatePolarArrayCount(count), "Invalid polar instance count.");

  requireValid(
    validatePolarArraySweep(sweepAngle),
    "Invalid polar sweep angle.",
  );

  const fullCircle = isFullCircleSweep(sweepAngle);

  const normalizedSweep = fullCircle ? TWO_PI : sweepAngle;

  return normalizedSweep / (fullCircle ? count : count - 1);
}

export function calculatePolarAngles({
  count,
  sweepAngle,
  direction = POLAR_ARRAY_DIRECTION.COUNTERCLOCKWISE,
}) {
  if (!isSupportedDirection(direction)) {
    throw new RangeError("Unsupported array direction.");
  }

  const spacing = calculatePolarAngularSpacing(count, sweepAngle);

  const sign = direction === POLAR_ARRAY_DIRECTION.CLOCKWISE ? -1 : 1;

  return deepFreeze(
    Array.from({ length: count }, (_, index) =>
      cleanNumber(sign * spacing * index),
    ),
  );
}

export function calculatePolarRadius(position, pivot, axis) {
  if (!isVector3(position) || !isVector3(pivot) || !isVector3(axis, false)) {
    throw new TypeError("Invalid polar radius arguments.");
  }

  const unitAxis = normalize(axis);
  const relative = subtract(position, pivot);

  const axialProjection = multiplyScalar(unitAxis, dot(relative, unitAxis));

  return length(subtract(relative, axialProjection));
}

export function calculatePolarPosition({ position, pivot, axis, angle }) {
  if (
    !isVector3(position) ||
    !isVector3(pivot) ||
    !isVector3(axis, false) ||
    !isFiniteNumber(angle) ||
    Math.abs(angle) > TWO_PI
  ) {
    throw new TypeError("Invalid polar position arguments.");
  }

  const rotation = quaternionFromAxisAngle(axis, angle);

  const relative = subtract(position, pivot);

  const rotated = rotateVectorByQuaternion(relative, rotation);

  const result = add(pivot, rotated);

  if (!isVector3(result)) {
    throw new RangeError("Proposed position exceeds coordinate limits.");
  }

  return deepFreeze(result);
}

/* =========================================================
 * 5. Immutable polar array descriptor
 * ======================================================= */

export function validatePolarArrayDescriptor(input) {
  const issues = inspectSerializable(input, "descriptor");

  if (issues.length > 0) {
    return createReport(issues);
  }

  if (!isPlainObject(input)) {
    return createReport([
      createIssue(
        "invalid-descriptor",
        "descriptor",
        "Descriptor must be a plain object.",
      ),
    ]);
  }

  issues.push(...inspectAllowedKeys(input, DESCRIPTOR_KEYS, "descriptor"));

  if (!isPolarArrayIdentifier(input.id)) {
    issues.push(
      createIssue(
        "invalid-identifier",
        "descriptor.id",
        "A valid command identifier is required.",
      ),
    );
  }

  if (
    !Array.isArray(input.sourceIds) ||
    input.sourceIds.length === 0 ||
    input.sourceIds.length > POLAR_ARRAY_LIMITS.maximumSelectionSize
  ) {
    issues.push(
      createIssue(
        "invalid-selection",
        "descriptor.sourceIds",
        "A bounded nonempty source selection is required.",
      ),
    );
  } else {
    if (!input.sourceIds.every(isPolarArrayIdentifier)) {
      issues.push(
        createIssue(
          "invalid-identifier",
          "descriptor.sourceIds",
          "Source identifiers must be valid.",
        ),
      );
    }

    if (new Set(input.sourceIds).size !== input.sourceIds.length) {
      issues.push(
        createIssue(
          "duplicate-identifier",
          "descriptor.sourceIds",
          "Duplicate source identifiers are not allowed.",
        ),
      );
    }
  }

  issues.push(
    ...validatePolarArrayCount(input.count).issues,
    ...validatePolarArraySweep(input.sweepAngle).issues,
  );

  if (!isSupportedAxis(input.axis)) {
    issues.push(
      createIssue(
        "unsupported-axis",
        "descriptor.axis",
        "Only X, Y and Z axes are supported.",
      ),
    );
  }

  if (!isSupportedDirection(input.direction)) {
    issues.push(
      createIssue(
        "unsupported-direction",
        "descriptor.direction",
        "Unsupported angular direction.",
      ),
    );
  }

  if (!isSupportedCoordinateSpace(input.coordinateSpace)) {
    issues.push(
      createIssue(
        "unsupported-coordinate-space",
        "descriptor.coordinateSpace",
        "Only world and local spaces are supported.",
      ),
    );
  }

  if (!isVector3(input.pivot)) {
    issues.push(
      createIssue(
        "invalid-pivot",
        "descriptor.pivot",
        "Pivot must be a bounded world-space vector.",
      ),
    );
  }

  if (typeof input.rotateCopies !== "boolean") {
    issues.push(
      createIssue(
        "invalid-boolean",
        "descriptor.rotateCopies",
        "rotateCopies must be a boolean.",
      ),
    );
  }

  if (input.preserveSource !== true) {
    issues.push(
      createIssue(
        "source-preservation-required",
        "descriptor.preserveSource",
        "Source objects must be preserved.",
      ),
    );
  }

  if (input.includeDuplicateEndpoint !== false) {
    issues.push(
      createIssue(
        "duplicate-endpoint-disabled",
        "descriptor.includeDuplicateEndpoint",
        "Duplicate endpoint generation is disabled.",
      ),
    );
  }

  if (!isSupportedEulerOrder(input.eulerOrder)) {
    issues.push(
      createIssue(
        "unsupported-euler-order",
        "descriptor.eulerOrder",
        "Unsupported intrinsic Euler order.",
      ),
    );
  }

  if (Array.isArray(input.sourceIds) && Number.isSafeInteger(input.count)) {
    const generatedCount = input.sourceIds.length * (input.count - 1);

    if (
      !Number.isSafeInteger(generatedCount) ||
      generatedCount < 0 ||
      generatedCount > POLAR_ARRAY_LIMITS.maximumGeneratedObjects
    ) {
      issues.push(
        createIssue(
          "resource-limit-exceeded",
          "descriptor.count",
          "Generated object limit exceeded.",
        ),
      );
    }
  }

  return createReport(issues);
}

export function createPolarArrayDescriptor(input) {
  const serializable = inspectSerializable(input, "descriptor");

  requireValid(createReport(serializable), "Invalid descriptor data.");

  if (!isPlainObject(input)) {
    throw new TypeError("Descriptor must be a plain object.");
  }

  const descriptor = {
    ...POLAR_ARRAY_DEFAULTS,
    ...cloneData(input),
  };

  if (
    isFiniteNumber(descriptor.sweepAngle) &&
    descriptor.sweepAngle <= TWO_PI &&
    isFullCircleSweep(descriptor.sweepAngle)
  ) {
    descriptor.sweepAngle = TWO_PI;
  }

  requireValid(
    validatePolarArrayDescriptor(descriptor),
    "Invalid polar array descriptor.",
  );

  return deepFreeze(cloneData(descriptor));
}

export function tryCreatePolarArrayDescriptor(input) {
  try {
    return deepFreeze({
      ok: true,
      value: createPolarArrayDescriptor(input),
      issues: [],
      executionEnabled: false,
    });
  } catch (error) {
    return deepFreeze({
      ok: false,
      value: null,
      issues: error.issues ?? [
        createIssue("descriptor-creation-failed", "descriptor", error.message),
      ],
      executionEnabled: false,
    });
  }
}

/* =========================================================
 * 6. Source object descriptor validation
 * ======================================================= */

export function validatePolarArraySource(source) {
  const issues = inspectSerializable(source, "source");

  if (issues.length > 0) {
    return createReport(issues);
  }

  if (!isPlainObject(source)) {
    return createReport([
      createIssue("invalid-source", "source", "Source must be a plain object."),
    ]);
  }

  issues.push(...inspectAllowedKeys(source, SOURCE_KEYS, "source"));

  if (!isPolarArrayIdentifier(source.id)) {
    issues.push(
      createIssue(
        "invalid-identifier",
        "source.id",
        "Invalid source identifier.",
      ),
    );
  }

  if (!isValidName(source.name)) {
    issues.push(
      createIssue("invalid-name", "source.name", "Invalid source object name."),
    );
  }

  if (!isRevision(source.revision)) {
    issues.push(
      createIssue(
        "invalid-revision",
        "source.revision",
        "A nonnegative integer revision is required.",
      ),
    );
  }

  if (source.locked !== false) {
    issues.push(
      createIssue(
        "locked-object",
        "source.locked",
        "Locked or unverified objects cannot be arrayed.",
      ),
    );
  }

  if (source.visible !== true) {
    issues.push(
      createIssue(
        "hidden-object",
        "source.visible",
        "Hidden or unverified objects cannot be arrayed.",
      ),
    );
  }

  if (source.parentId !== null || source.transformSpace !== "world") {
    issues.push(
      createIssue(
        "parent-relative-transform",
        "source.transformSpace",
        "Parent-relative transforms are unsupported.",
      ),
    );
  }

  if (source.transformKind !== "trs" || source.reflected !== false) {
    issues.push(
      createIssue(
        "unsupported-affine-transform",
        "source.transformKind",
        "Only explicitly non-reflected TRS transforms are supported.",
      ),
    );
  }

  if (!isSupportedEulerOrder(source.eulerOrder)) {
    issues.push(
      createIssue(
        "unsupported-euler-order",
        "source.eulerOrder",
        "Source Euler order must be explicitly supported.",
      ),
    );
  }

  if (!isPlainObject(source.transform)) {
    issues.push(
      createIssue(
        "invalid-transform",
        "source.transform",
        "A plain TRS transform is required.",
      ),
    );
  } else {
    const transform = source.transform;

    const allowed = new Set(["position", "rotation", "scale"]);

    issues.push(...inspectAllowedKeys(transform, allowed, "source.transform"));

    const sharedReport = validateTransform(transform);

    if (!sharedReport.valid) {
      issues.push(
        createIssue(
          "invalid-transform",
          "source.transform",
          "Shared transform validation failed.",
        ),
      );
    }

    if (!isVector3(transform.position)) {
      issues.push(
        createIssue(
          "invalid-position",
          "source.transform.position",
          "Position exceeds supported coordinate limits.",
        ),
      );
    }

    if (
      !isVector3(transform.rotation, false) ||
      Object.values(transform.rotation).some(
        (value) => Math.abs(value) > TWO_PI,
      )
    ) {
      issues.push(
        createIssue(
          "invalid-rotation",
          "source.transform.rotation",
          "Rotation must contain finite radians.",
        ),
      );
    }

    if (
      !isVector3(transform.scale, false) ||
      Object.values(transform.scale).some(
        (value) =>
          value < POLAR_ARRAY_LIMITS.minimumScale ||
          value > POLAR_ARRAY_LIMITS.maximumScale,
      )
    ) {
      issues.push(
        createIssue(
          "invalid-scale",
          "source.transform.scale",
          "Only bounded positive scale factors are supported.",
        ),
      );
    }
  }

  return createReport(issues);
}

export function createPolarArraySourceDescriptor(source) {
  requireValid(validatePolarArraySource(source), "Invalid polar array source.");

  return deepFreeze(cloneData(source));
}

/* =========================================================
 * 7. Workspace snapshot contract
 * ======================================================= */

/**
 * Proposed adapter contract:
 *
 * {
 *   workspaceId: string,
 *   revision: number,
 *   selectedIds: string[],
 *   objects: [{
 *     id: string,
 *     name: string,
 *     revision: number,
 *     visible: boolean,
 *     locked: boolean,
 *     ...
 *   }]
 * }
 *
 * Selected objects must additionally satisfy the
 * complete source descriptor contract.
 *
 * The adapter is not connected to Zustand.
 */

export function validatePolarArraySnapshot(snapshot) {
  const issues = inspectSerializable(snapshot, "snapshot");

  if (issues.length > 0) {
    return createReport(issues);
  }

  if (!isPlainObject(snapshot)) {
    return createReport([
      createIssue(
        "invalid-snapshot",
        "snapshot",
        "A plain workspace snapshot is required.",
      ),
    ]);
  }

  issues.push(
    ...inspectAllowedKeys(
      snapshot,
      new Set(["workspaceId", "revision", "selectedIds", "objects"]),
      "snapshot",
    ),
  );

  if (!isPolarArrayIdentifier(snapshot.workspaceId)) {
    issues.push(
      createIssue(
        "invalid-workspace-id",
        "snapshot.workspaceId",
        "Invalid workspace identifier.",
      ),
    );
  }

  if (!isRevision(snapshot.revision)) {
    issues.push(
      createIssue(
        "invalid-revision",
        "snapshot.revision",
        "Invalid workspace revision.",
      ),
    );
  }

  if (
    !Array.isArray(snapshot.objects) ||
    snapshot.objects.length > POLAR_ARRAY_LIMITS.maximumWorkspaceObjects
  ) {
    issues.push(
      createIssue(
        "invalid-object-registry",
        "snapshot.objects",
        "Workspace object registry exceeds supported limits.",
      ),
    );

    return createReport(issues);
  }

  const identifiers = new Set();

  for (const [index, object] of snapshot.objects.entries()) {
    const path = `snapshot.objects.${index}`;

    if (
      !isPlainObject(object) ||
      !isPolarArrayIdentifier(object.id) ||
      !isValidName(object.name) ||
      !isRevision(object.revision) ||
      typeof object.visible !== "boolean" ||
      typeof object.locked !== "boolean"
    ) {
      issues.push(
        createIssue(
          "invalid-workspace-object",
          path,
          "Object identity, name, revision and flags are required.",
        ),
      );

      continue;
    }

    if (identifiers.has(object.id)) {
      issues.push(
        createIssue(
          "duplicate-identifier",
          `${path}.id`,
          "Duplicate workspace object identifier.",
        ),
      );
    }

    identifiers.add(object.id);
  }

  if (
    !Array.isArray(snapshot.selectedIds) ||
    snapshot.selectedIds.length > POLAR_ARRAY_LIMITS.maximumSelectionSize
  ) {
    issues.push(
      createIssue(
        "invalid-selection",
        "snapshot.selectedIds",
        "Invalid workspace selection.",
      ),
    );
  } else {
    const selection = new Set();

    for (const id of snapshot.selectedIds) {
      if (
        !isPolarArrayIdentifier(id) ||
        !identifiers.has(id) ||
        selection.has(id)
      ) {
        issues.push(
          createIssue(
            "invalid-selection",
            "snapshot.selectedIds",
            "Selection contains an invalid, duplicate or stale identifier.",
          ),
        );
      }

      selection.add(id);
    }
  }

  return createReport(issues);
}

export function createPolarArraySnapshot(snapshot) {
  requireValid(
    validatePolarArraySnapshot(snapshot),
    "Invalid workspace snapshot.",
  );

  return deepFreeze(cloneData(snapshot));
}

export function validatePolarArraySelection(descriptor, snapshot) {
  const descriptorReport = validatePolarArrayDescriptor(descriptor);

  const snapshotReport = validatePolarArraySnapshot(snapshot);

  const issues = [...descriptorReport.issues, ...snapshotReport.issues];

  if (issues.length > 0) {
    return createReport(issues);
  }

  const selectedIds = new Set(snapshot.selectedIds);

  const objectMap = new Map(
    snapshot.objects.map((object) => [object.id, object]),
  );

  if (
    selectedIds.size !== descriptor.sourceIds.length ||
    descriptor.sourceIds.some((id) => !selectedIds.has(id))
  ) {
    issues.push(
      createIssue(
        "selection-mismatch",
        "descriptor.sourceIds",
        "Requested sources must match the snapshot selection.",
      ),
    );
  }

  for (const id of descriptor.sourceIds) {
    const source = objectMap.get(id);

    if (!source) {
      issues.push(
        createIssue(
          "missing-source",
          `sources.${id}`,
          "Selected source does not exist.",
        ),
      );

      continue;
    }

    const report = validatePolarArraySource(source);

    issues.push(
      ...report.issues.map((issue) => ({
        ...issue,
        path: `sources.${id}.${issue.path}`,
      })),
    );

    if (source.eulerOrder !== descriptor.eulerOrder) {
      issues.push(
        createIssue(
          "euler-order-mismatch",
          `sources.${id}.eulerOrder`,
          "Source and descriptor Euler orders must match.",
        ),
      );
    }
  }

  return createReport(issues);
}

/* =========================================================
 * 8. Resource capacity validation
 * ======================================================= */

export function calculatePolarGeneratedCount(sourceCount, instanceCount) {
  if (
    !Number.isSafeInteger(sourceCount) ||
    sourceCount < 1 ||
    sourceCount > POLAR_ARRAY_LIMITS.maximumSelectionSize
  ) {
    throw new RangeError("Invalid source count.");
  }

  requireValid(
    validatePolarArrayCount(instanceCount),
    "Invalid instance count.",
  );

  const generated = sourceCount * (instanceCount - 1);

  if (!Number.isSafeInteger(generated)) {
    throw new RangeError("Unsafe generated object count.");
  }

  return generated;
}

export function validatePolarArrayCapacity(
  sourceCount,
  instanceCount,
  workspaceObjectCount,
) {
  const issues = [];

  let generatedCount = 0;
  let totalObjectCount = null;

  try {
    generatedCount = calculatePolarGeneratedCount(sourceCount, instanceCount);
  } catch (error) {
    issues.push(
      createIssue("invalid-resource-count", "capacity", error.message),
    );
  }

  if (
    !Number.isSafeInteger(workspaceObjectCount) ||
    workspaceObjectCount < sourceCount ||
    workspaceObjectCount > POLAR_ARRAY_LIMITS.maximumWorkspaceObjects
  ) {
    issues.push(
      createIssue(
        "invalid-workspace-capacity",
        "workspaceObjectCount",
        "Invalid current workspace object count.",
      ),
    );
  }

  if (generatedCount > POLAR_ARRAY_LIMITS.maximumGeneratedObjects) {
    issues.push(
      createIssue(
        "generated-object-limit-exceeded",
        "generatedCount",
        "Polar array exceeds the generated object limit.",
      ),
    );
  }

  if (issues.length === 0) {
    totalObjectCount = workspaceObjectCount + generatedCount;

    if (totalObjectCount > POLAR_ARRAY_LIMITS.maximumWorkspaceObjects) {
      issues.push(
        createIssue(
          "workspace-capacity-exceeded",
          "totalObjectCount",
          "Proposed copies exceed total workspace capacity.",
        ),
      );
    }
  }

  return createReport(issues, {
    sourceCount,
    instanceCount,
    generatedCount,
    workspaceObjectCount,
    totalObjectCount,
  });
}

/* =========================================================
 * 9. World and local rotation axes
 * ======================================================= */

export function resolvePolarArrayAxis(descriptor, source) {
  requireValid(validatePolarArrayDescriptor(descriptor), "Invalid descriptor.");

  requireValid(validatePolarArraySource(source), "Invalid source.");

  if (descriptor.eulerOrder !== source.eulerOrder) {
    throw new RangeError("Euler order mismatch.");
  }

  const baseAxis = AXIS_VECTORS[descriptor.axis];

  if (descriptor.coordinateSpace === COORDINATE_SPACE.WORLD) {
    return deepFreeze({ ...baseAxis });
  }

  const sourceRotation = polarEulerToQuaternion(
    source.transform.rotation,
    source.eulerOrder,
  );

  return deepFreeze(
    normalize(rotateVectorByQuaternion(baseAxis, sourceRotation)),
  );
}

/* =========================================================
 * 10. Degenerate array validation
 * ======================================================= */

export function validatePolarArrayGeometryIntent(descriptor, source) {
  const issues = [
    ...validatePolarArrayDescriptor(descriptor).issues,
    ...validatePolarArraySource(source).issues,
  ];

  if (issues.length > 0) {
    return createReport(issues);
  }

  let radius = null;
  let minimumChordLength = null;

  try {
    const axis = resolvePolarArrayAxis(descriptor, source);

    radius = calculatePolarRadius(
      source.transform.position,
      descriptor.pivot,
      axis,
    );

    if (radius < POLAR_ARRAY_LIMITS.minimumRadius) {
      issues.push(
        createIssue(
          "degenerate-polar-radius",
          `sources.${source.id}`,
          "Source lies on or too close to the rotation axis.",
        ),
      );
    }

    const spacing = calculatePolarAngularSpacing(
      descriptor.count,
      descriptor.sweepAngle,
    );

    const fullCircle = isFullCircleSweep(descriptor.sweepAngle);

    const remainingGap = fullCircle ? spacing : TWO_PI - descriptor.sweepAngle;

    const smallestGap = Math.min(spacing, remainingGap);

    minimumChordLength = 2 * radius * Math.sin(smallestGap / 2);

    if (minimumChordLength < CONFIG.tolerances.minimumSegmentLength) {
      issues.push(
        createIssue(
          "degenerate-angular-spacing",
          `sources.${source.id}`,
          "Array positions would be too close or duplicated.",
        ),
      );
    }
  } catch (error) {
    issues.push(
      createIssue(
        "invalid-geometry-intent",
        `sources.${source.id}`,
        error.message,
      ),
    );
  }

  return createReport(issues, {
    radius,
    minimumChordLength,
    exactGeometryVerified: false,
    intersectionVerified: false,
  });
}

/* =========================================================
 * 11. Deterministic identifiers and names
 * ======================================================= */

function stableHash(value) {
  let hash = 2166136261;

  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }

  return (hash >>> 0).toString(16).padStart(8, "0");
}

export function createPolarProposedIdentifier(
  commandId,
  sourceId,
  instanceIndex,
) {
  if (
    !isPolarArrayIdentifier(commandId) ||
    !isPolarArrayIdentifier(sourceId) ||
    !Number.isSafeInteger(instanceIndex) ||
    instanceIndex < 1 ||
    instanceIndex >= POLAR_ARRAY_LIMITS.maximumCount
  ) {
    throw new TypeError("Invalid proposed identifier arguments.");
  }

  const fingerprint = stableHash(
    JSON.stringify([commandId, sourceId, instanceIndex]),
  );

  const suffix = `-pa-${fingerprint}-${instanceIndex}`;

  const maximumPrefix =
    POLAR_ARRAY_LIMITS.maximumIdentifierLength - suffix.length;

  return sourceId.slice(0, maximumPrefix) + suffix;
}

export function createPolarProposedName(
  sourceName,
  instanceIndex,
  occupiedNames = new Set(),
) {
  if (
    !isValidName(sourceName) ||
    !Number.isSafeInteger(instanceIndex) ||
    instanceIndex < 1 ||
    instanceIndex >= POLAR_ARRAY_LIMITS.maximumCount ||
    !(occupiedNames instanceof Set)
  ) {
    throw new TypeError("Invalid proposed name arguments.");
  }

  const baseSuffix = ` Polar ${instanceIndex}`;

  for (
    let attempt = 0;
    attempt <= POLAR_ARRAY_LIMITS.maximumWorkspaceObjects;
    attempt += 1
  ) {
    const suffix =
      attempt === 0 ? baseSuffix : `${baseSuffix} (${attempt + 1})`;

    const prefixLength = POLAR_ARRAY_LIMITS.maximumNameLength - suffix.length;

    const candidate = sourceName.trim().slice(0, prefixLength) + suffix;

    if (
      isValidName(candidate) &&
      !occupiedNames.has(normalizeName(candidate))
    ) {
      return candidate;
    }
  }

  throw new RangeError("Unable to allocate a unique proposed name.");
}

/* =========================================================
 * 12. Proposed copy transform
 * ======================================================= */

export function calculatePolarCopyTransform(descriptor, source, instanceIndex) {
  requireValid(
    validatePolarArrayGeometryIntent(descriptor, source),
    "Invalid polar geometry intent.",
  );

  if (
    !Number.isSafeInteger(instanceIndex) ||
    instanceIndex < 1 ||
    instanceIndex >= descriptor.count
  ) {
    throw new RangeError("Invalid polar copy index.");
  }

  const axis = resolvePolarArrayAxis(descriptor, source);

  const spacing = calculatePolarAngularSpacing(
    descriptor.count,
    descriptor.sweepAngle,
  );

  const sign =
    descriptor.direction === POLAR_ARRAY_DIRECTION.CLOCKWISE ? -1 : 1;

  const angle = spacing * instanceIndex * sign;

  const position = calculatePolarPosition({
    position: source.transform.position,
    pivot: descriptor.pivot,
    axis,
    angle,
  });

  let rotation = {
    ...source.transform.rotation,
  };

  if (descriptor.rotateCopies) {
    const sourceQuaternion = polarEulerToQuaternion(
      source.transform.rotation,
      source.eulerOrder,
    );

    const orbitQuaternion = quaternionFromAxisAngle(axis, angle);

    // World-space orbit composition:
    // qResult = qOrbit * qSource
    //
    // For a local axis converted to world space,
    // this is equivalent to qSource * qLocal.

    const composed = normalizeQuaternion(
      multiplyQuaternions(orbitQuaternion, sourceQuaternion),
    );

    rotation = polarQuaternionToEuler(composed, source.eulerOrder);

    const reconstructed = polarEulerToQuaternion(rotation, source.eulerOrder);

    if (!quaternionsEquivalent(composed, reconstructed)) {
      throw new RangeError(
        "Euler reconstruction failed orientation validation.",
      );
    }
  }

  const transform = {
    position,
    rotation,
    scale: {
      ...source.transform.scale,
    },
  };

  requireValid(
    validateTransform(transform),
    "Invalid proposed copy transform.",
  );

  return deepFreeze({
    instanceIndex,
    angle,
    axis,
    transform,
    eulerOrder: source.eulerOrder,
    transformSpace: "world",
    transformKind: "trs",
    reflected: false,
  });
}

/* =========================================================
 * 13. Deterministic snapshot signatures
 * ======================================================= */

function canonicalStringify(value) {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }

  if (Array.isArray(value)) {
    return `[${value.map(canonicalStringify).join(",")}]`;
  }

  return `{${Object.keys(value)
    .sort()
    .map((key) => `${JSON.stringify(key)}:${canonicalStringify(value[key])}`)
    .join(",")}}`;
}

function canonicalEqual(first, second) {
  return canonicalStringify(first) === canonicalStringify(second);
}

function createSnapshotGuard(snapshot, sourceIds) {
  const selected = new Set(sourceIds);

  const objects = snapshot.objects
    .map((object) => {
      if (selected.has(object.id)) {
        return cloneData(object);
      }

      return {
        id: object.id,
        name: object.name,
        revision: object.revision,
        visible: object.visible,
        locked: object.locked,
      };
    })
    .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));

  return {
    workspaceId: snapshot.workspaceId,
    revision: snapshot.revision,
    selectedIds: [...snapshot.selectedIds].sort(),
    objects,
  };
}

/* =========================================================
 * 14. Revision-protected command request
 * ======================================================= */

export function createPolarArrayCommandRequest({
  requestId,
  descriptor,
  snapshot,
}) {
  if (!isPolarArrayIdentifier(requestId)) {
    throw new TypeError("Invalid request identifier.");
  }

  const normalizedDescriptor = createPolarArrayDescriptor(descriptor);

  const normalizedSnapshot = createPolarArraySnapshot(snapshot);

  requireValid(
    validatePolarArraySelection(normalizedDescriptor, normalizedSnapshot),
    "Invalid polar array selection.",
  );

  requireValid(
    validatePolarArrayCapacity(
      normalizedDescriptor.sourceIds.length,
      normalizedDescriptor.count,
      normalizedSnapshot.objects.length,
    ),
    "Invalid polar array capacity.",
  );

  const objectMap = new Map(
    normalizedSnapshot.objects.map((object) => [object.id, object]),
  );

  const sourceRevisions = normalizedDescriptor.sourceIds.map((id) => ({
    id,
    revision: objectMap.get(id).revision,
  }));

  const request = {
    requestId,
    commandId: POLAR_ARRAY_COMMAND_ID,
    contractVersion: 1,
    version: POLAR_ARRAY_COMMAND_VERSION,
    workspaceId: normalizedSnapshot.workspaceId,
    expectedWorkspaceRevision: normalizedSnapshot.revision,
    sourceRevisions,
    descriptor: normalizedDescriptor,
    snapshotGuard: createSnapshotGuard(
      normalizedSnapshot,
      normalizedDescriptor.sourceIds,
    ),
    status: POLAR_ARRAY_STATUS.BLOCKED,
    mode: "preview-proposal",
    executionEnabled: false,
    commitEnabled: false,
    autoCommit: false,
    persistenceEnabled: false,
  };

  requireValid(
    createReport(inspectSerializable(request, "request")),
    "Request exceeds serialization limits.",
  );

  return deepFreeze(request);
}

export function validatePolarArrayCommandRequest(request, snapshot) {
  const issues = [
    ...inspectSerializable(request, "request"),
    ...validatePolarArraySnapshot(snapshot).issues,
  ];

  if (issues.length > 0) {
    return createReport(issues, {
      stale: false,
    });
  }

  if (
    !isPlainObject(request) ||
    !isPolarArrayIdentifier(request.requestId) ||
    request.commandId !== POLAR_ARRAY_COMMAND_ID ||
    request.contractVersion !== 1 ||
    request.version !== POLAR_ARRAY_COMMAND_VERSION ||
    request.executionEnabled !== false ||
    request.commitEnabled !== false ||
    request.autoCommit !== false ||
    request.persistenceEnabled !== false ||
    request.mode !== "preview-proposal" ||
    request.status !== POLAR_ARRAY_STATUS.BLOCKED
  ) {
    return createReport(
      [
        createIssue(
          "invalid-command-request",
          "request",
          "Invalid or unsupported polar command request.",
        ),
      ],
      {
        stale: false,
      },
    );
  }

  const descriptorReport = validatePolarArrayDescriptor(request.descriptor);

  if (!descriptorReport.valid) {
    return createReport(descriptorReport.issues, {
      stale: false,
    });
  }

  let stale = false;

  if (
    request.workspaceId !== snapshot.workspaceId ||
    request.expectedWorkspaceRevision !== snapshot.revision
  ) {
    stale = true;

    issues.push(
      createIssue(
        "stale-workspace-revision",
        "request.expectedWorkspaceRevision",
        "Workspace identity or revision has changed.",
      ),
    );
  }

  const currentGuard = createSnapshotGuard(
    snapshot,
    request.descriptor.sourceIds,
  );

  if (
    !request.snapshotGuard ||
    !canonicalEqual(request.snapshotGuard, currentGuard)
  ) {
    stale = true;

    issues.push(
      createIssue(
        "stale-workspace-snapshot",
        "request.snapshotGuard",
        "Workspace selection or object descriptors have changed.",
      ),
    );
  }

  const objectMap = new Map(
    snapshot.objects.map((object) => [object.id, object]),
  );

  const expectedRevisions = request.descriptor.sourceIds.map((id) => ({
    id,
    revision: objectMap.get(id)?.revision ?? null,
  }));

  if (
    !Array.isArray(request.sourceRevisions) ||
    !canonicalEqual(request.sourceRevisions, expectedRevisions)
  ) {
    stale = true;

    issues.push(
      createIssue(
        "stale-source-revision",
        "request.sourceRevisions",
        "One or more source revisions have changed.",
      ),
    );
  }

  issues.push(
    ...validatePolarArraySelection(request.descriptor, snapshot).issues,
  );

  issues.push(
    ...validatePolarArrayCapacity(
      request.descriptor.sourceIds.length,
      request.descriptor.count,
      snapshot.objects.length,
    ).issues,
  );

  if (issues.length === 0) {
    try {
      const expectedRequest = createPolarArrayCommandRequest({
        requestId: request.requestId,
        descriptor: request.descriptor,
        snapshot,
      });

      if (!canonicalEqual(request, expectedRequest)) {
        issues.push(
          createIssue(
            "request-contract-mismatch",
            "request",
            "Request differs from its canonical contract.",
          ),
        );
      }
    } catch (error) {
      issues.push(
        createIssue("request-validation-failed", "request", error.message),
      );
    }
  }

  return createReport(issues, {
    stale,
    status: stale
      ? POLAR_ARRAY_STATUS.STALE
      : issues.length > 0
        ? POLAR_ARRAY_STATUS.INVALID
        : POLAR_ARRAY_STATUS.BLOCKED,
  });
}

/* =========================================================
 * 15. Disabled undo and redo metadata
 * ======================================================= */

function createHistoryMetadata(request, proposedIds) {
  return deepFreeze({
    commandId: POLAR_ARRAY_COMMAND_ID,
    requestId: request.requestId,
    workspaceId: request.workspaceId,
    baseRevision: request.expectedWorkspaceRevision,
    atomic: true,
    sourceIds: [...request.descriptor.sourceIds],
    proposedIds: [...proposedIds],
    undo: {
      enabled: false,
      intent: "remove-proposed-copies",
      targetIds: [...proposedIds],
      executed: false,
    },
    redo: {
      enabled: false,
      intent: "restore-proposed-copies",
      targetIds: [...proposedIds],
      executed: false,
    },
    historyRecorded: false,
    historyPersistenceEnabled: false,
  });
}

/* =========================================================
 * 16. Atomic proposal construction
 * ======================================================= */

function createProposedCopy({
  request,
  source,
  instanceIndex,
  occupiedIds,
  occupiedNames,
}) {
  const id = createPolarProposedIdentifier(
    request.descriptor.id,
    source.id,
    instanceIndex,
  );

  if (occupiedIds.has(id)) {
    throw new PolarArrayContractError(
      "Proposed identifier collision.",
      createReport([
        createIssue(
          "duplicate-identifier",
          "proposedCopy.id",
          `Proposed identifier already exists: ${id}.`,
        ),
      ]),
    );
  }

  const name = createPolarProposedName(
    source.name,
    instanceIndex,
    occupiedNames,
  );

  const calculated = calculatePolarCopyTransform(
    request.descriptor,
    source,
    instanceIndex,
  );

  occupiedIds.add(id);
  occupiedNames.add(normalizeName(name));

  return deepFreeze({
    id,
    name,
    sourceId: source.id,
    sourceRevision: source.revision,
    instanceIndex,
    angle: calculated.angle,
    axis: calculated.axis,
    transform: calculated.transform,
    eulerOrder: calculated.eulerOrder,
    transformSpace: "world",
    transformKind: "trs",
    reflected: false,
    parentId: null,
    visible: source.visible,
    locked: false,
    proposed: true,
    committed: false,
    geometryCloned: false,
    executionEnabled: false,
  });
}

function createBlockedProposal(request, issues, stale = false) {
  return deepFreeze({
    version: POLAR_ARRAY_COMMAND_VERSION,
    commandId: POLAR_ARRAY_COMMAND_ID,
    requestId: request?.requestId ?? null,
    status: stale ? POLAR_ARRAY_STATUS.STALE : POLAR_ARRAY_STATUS.INVALID,
    valid: false,
    atomic: true,
    sourceObjects: [],
    proposedCopies: [],
    generatedCount: 0,
    issues,
    history: null,
    executionEnabled: false,
    commitEnabled: false,
    autoCommit: false,
    workspaceMutated: false,
    geometryGenerated: false,
    persistenceEnabled: false,
  });
}

export function createPolarArrayBatchProposal(request, snapshot) {
  const requestReport = validatePolarArrayCommandRequest(request, snapshot);

  if (!requestReport.valid) {
    return createBlockedProposal(
      request,
      requestReport.issues,
      requestReport.stale,
    );
  }

  const descriptor = request.descriptor;

  const objectMap = new Map(
    snapshot.objects.map((object) => [object.id, object]),
  );

  const sourceObjects = descriptor.sourceIds.map((id) =>
    createPolarArraySourceDescriptor(objectMap.get(id)),
  );

  const geometryIssues = sourceObjects.flatMap(
    (source) => validatePolarArrayGeometryIntent(descriptor, source).issues,
  );

  if (geometryIssues.length > 0) {
    return createBlockedProposal(request, geometryIssues);
  }

  const occupiedIds = new Set(snapshot.objects.map((object) => object.id));

  const occupiedNames = new Set(
    snapshot.objects.map((object) => normalizeName(object.name)),
  );

  const proposedCopies = [];

  try {
    // Source-major deterministic ordering.
    // Index zero is always the original source.

    for (const source of sourceObjects) {
      for (
        let instanceIndex = 1;
        instanceIndex < descriptor.count;
        instanceIndex += 1
      ) {
        proposedCopies.push(
          createProposedCopy({
            request,
            source,
            instanceIndex,
            occupiedIds,
            occupiedNames,
          }),
        );
      }
    }

    const capacity = validatePolarArrayCapacity(
      sourceObjects.length,
      descriptor.count,
      snapshot.objects.length,
    );

    requireValid(capacity, "Polar proposal capacity exceeded.");

    if (proposedCopies.length !== capacity.generatedCount) {
      throw new Error("Generated object count mismatch.");
    }

    const proposal = {
      version: POLAR_ARRAY_COMMAND_VERSION,
      contractVersion: 1,
      commandId: POLAR_ARRAY_COMMAND_ID,
      requestId: request.requestId,
      workspaceId: request.workspaceId,
      expectedWorkspaceRevision: request.expectedWorkspaceRevision,

      descriptor: cloneData(descriptor),
      sourceObjects,
      proposedCopies,

      sourceCount: sourceObjects.length,
      instanceCount: descriptor.count,
      generatedCount: proposedCopies.length,
      totalProposedWorkspaceObjects: capacity.totalObjectCount,

      angularSpacing: calculatePolarAngularSpacing(
        descriptor.count,
        descriptor.sweepAngle,
      ),

      fullCircle: isFullCircleSweep(descriptor.sweepAngle),

      status: POLAR_ARRAY_STATUS.PROPOSED,
      valid: true,
      atomic: true,
      issues: [],

      sourcePreserved: true,
      duplicateEndpointIncluded: false,
      exactGeometryVerified: false,
      intersectionVerified: false,

      history: createHistoryMetadata(
        request,
        proposedCopies.map((copy) => copy.id),
      ),

      executionEnabled: false,
      commitEnabled: false,
      autoCommit: false,
      workspaceMutated: false,
      geometryGenerated: false,
      persistenceEnabled: false,
    };

    requireValid(
      createReport(inspectSerializable(proposal, "proposal")),
      "Proposal exceeds serialization limits.",
    );

    return deepFreeze(proposal);
  } catch (error) {
    // No partial batch is returned.
    return createBlockedProposal(
      request,
      error.issues ?? [
        createIssue("polar-proposal-failed", "proposal", error.message),
      ],
    );
  }
}

/* =========================================================
 * 17. Atomic proposal validation
 * ======================================================= */

export function validatePolarArrayBatchProposal(proposal, request, snapshot) {
  const issues = [
    ...inspectSerializable(proposal, "proposal"),
    ...validatePolarArrayCommandRequest(request, snapshot).issues,
  ];

  if (issues.length > 0) {
    return createReport(issues);
  }

  if (
    !isPlainObject(proposal) ||
    proposal.valid !== true ||
    proposal.atomic !== true ||
    proposal.status !== POLAR_ARRAY_STATUS.PROPOSED ||
    proposal.executionEnabled !== false ||
    proposal.commitEnabled !== false ||
    proposal.autoCommit !== false ||
    proposal.workspaceMutated !== false ||
    proposal.geometryGenerated !== false ||
    proposal.persistenceEnabled !== false
  ) {
    return createReport([
      createIssue(
        "invalid-batch-proposal",
        "proposal",
        "Proposal violates preview-only atomic restrictions.",
      ),
    ]);
  }

  // Regenerate the canonical proposal from the
  // same validated request and current snapshot.
  // This detects tampered transforms, identifiers,
  // names, metadata and incomplete batches.

  const expected = createPolarArrayBatchProposal(request, snapshot);

  if (!expected.valid) {
    return createReport(expected.issues);
  }

  if (!canonicalEqual(proposal, expected)) {
    issues.push(
      createIssue(
        "proposal-integrity-mismatch",
        "proposal",
        "Proposal differs from its deterministic canonical batch.",
      ),
    );
  }

  return createReport(issues, {
    atomic: true,
    generatedCount: expected.generatedCount,
    sourcePreserved: true,
    commitEnabled: false,
  });
}

/* =========================================================
 * 18. Restricted execution interface
 * ======================================================= */

export function isPolarArrayExecutionEnabled() {
  return false;
}

export function isPolarArrayCommitEnabled() {
  return false;
}

export function getPolarArrayRestrictedCapabilities() {
  return deepFreeze(
    Object.fromEntries(
      RESTRICTED_CAPABILITIES.map((capability) => [capability, false]),
    ),
  );
}

export function executePolarArrayCommand() {
  return deepFreeze({
    ok: false,
    status: POLAR_ARRAY_STATUS.BLOCKED,
    code: "execution-disabled",
    message: "Polar array execution is disabled in Phase 5.4.8.",
    executionEnabled: false,
    workspaceMutated: false,
  });
}

export function commitPolarArrayProposal() {
  return deepFreeze({
    ok: false,
    status: POLAR_ARRAY_STATUS.BLOCKED,
    code: "commit-disabled",
    message: "Polar array proposal commitment is disabled.",
    commitEnabled: false,
    workspaceMutated: false,
  });
}

/* =========================================================
 * 19. Compatibility diagnostics
 * ======================================================= */

export function inspectPolarArrayCompatibility() {
  const checks = [];

  function addCheck(name, passed, message) {
    checks.push({
      name,
      status: passed ? "passed" : "failed",
      message,
    });
  }

  addCheck(
    "right-handed-coordinate-system",
    CONFIG.coordinates.handedness === "right",
    "Right-handed coordinate system required.",
  );

  addCheck(
    "y-up-coordinate-system",
    CONFIG.coordinates.upAxis === "Y",
    "Y-up coordinates required.",
  );

  addCheck(
    "millimeter-length-unit",
    CONFIG.coordinates.lengthUnit === "mm",
    "Millimeter length units required.",
  );

  addCheck(
    "radian-angle-unit",
    CONFIG.coordinates.angleUnit === "rad",
    "Radian angular units required.",
  );

  addCheck(
    "polar-command-identifier",
    POLAR_ARRAY_COMMAND_ID === "array.polar",
    "Canonical polar command identifier required.",
  );

  addCheck(
    "source-preservation",
    CONFIG.arrays.preserveSource === true,
    "Source preservation must remain enabled.",
  );

  addCheck(
    "duplicate-endpoint-exclusion",
    CONFIG.arrays.polar.includeDuplicateEndpoint === false,
    "Full-circle duplicate endpoints must remain disabled.",
  );

  addCheck(
    "array-execution-disabled",
    CONFIG.features.arrayCommandExecution === false,
    "Array execution must remain disabled.",
  );

  addCheck(
    "command-execution-disabled",
    CONFIG.features.commandExecution === false,
    "Command execution must remain disabled.",
  );

  addCheck(
    "restricted-capabilities-disabled",
    BASIC_TOOLS_RESTRICTED_CAPABILITIES.every(
      (capability) => CONFIG.features[capability] === false,
    ),
    "All shared restricted capabilities must remain disabled.",
  );

  addCheck(
    "history-execution-disabled",
    CONFIG.features.commandHistoryExecution === false,
    "Command history execution must remain disabled.",
  );

  addCheck(
    "generated-object-budget",
    POLAR_ARRAY_LIMITS.maximumGeneratedObjects === 1000,
    "Generated object limit must remain bounded.",
  );

  addCheck(
    "positive-scale-only",
    CONFIG.numeric.allowNegativeScale === false &&
      CONFIG.numeric.allowZeroScale === false,
    "Negative and zero scale must remain unsupported.",
  );

  const unverifiedDependencies = [
    "commandTypes.js",
    "commandRegistry.js",
    "commandValidation.js",
    "moveCommand.js",
    "rotateCommand.js",
    "scaleCommand.js",
    "mirrorCommand.js",
    "duplicateCommand.js",
    "deleteCommand.js",
    "rectangularArrayCommand.js",
    "workspaceStore.js",
    "sketchTypes.js",
    "sketchUtils.js",
  ];

  for (const dependency of unverifiedDependencies) {
    checks.push({
      name: `integration:${dependency}`,
      status: "unverified",
      message:
        "Actual source contract and runtime integration require verification.",
    });
  }

  const passed = checks.filter((check) => check.status === "passed").length;

  const failed = checks.filter((check) => check.status === "failed").length;

  const unverified = checks.filter(
    (check) => check.status === "unverified",
  ).length;

  return deepFreeze({
    version: POLAR_ARRAY_COMMAND_VERSION,
    phase: POLAR_ARRAY_COMMAND_PHASE,
    compatible: failed === 0,
    integrationVerified: false,
    runtimeVerified: false,
    technicalAcceptanceComplete: false,
    checks,
    summary: {
      total: checks.length,
      passed,
      failed,
      unverified,
    },
    executionEnabled: false,
  });
}

/* =========================================================
 * 20. Isolated self-check fixtures
 * ======================================================= */

function createFixtureSource(overrides = {}) {
  return {
    id: "object-001",
    name: "Ring Preview",
    revision: 1,
    visible: true,
    locked: false,
    parentId: null,
    transformSpace: "world",
    transformKind: "trs",
    reflected: false,
    eulerOrder: "XYZ",

    transform: {
      position: { x: 10, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 2, z: 1 },
    },

    ...overrides,
  };
}

function createFixtureSnapshot(objects = [createFixtureSource()]) {
  return {
    workspaceId: "workspace-fixture",
    revision: 1,
    selectedIds: objects.map((object) => object.id),
    objects,
  };
}

function createFixtureDescriptor(overrides = {}) {
  return createPolarArrayDescriptor({
    id: "polar-command-fixture",
    sourceIds: ["object-001"],
    count: 4,
    ...overrides,
  });
}

function createFixtureRequest(
  descriptor = createFixtureDescriptor(),
  snapshot = createFixtureSnapshot(),
) {
  return createPolarArrayCommandRequest({
    requestId: "polar-request-fixture",
    descriptor,
    snapshot,
  });
}

/* =========================================================
 * 21. Pure-function self-checks
 * ======================================================= */

export function runPolarArrayCommandSelfChecks() {
  const checks = [];

  function check(name, callback) {
    try {
      const passed = callback() === true;

      checks.push({
        name,
        passed,
        status: passed ? "passed" : "failed",
        message: passed ? "Check passed." : "Unexpected result.",
      });
    } catch (error) {
      checks.push({
        name,
        passed: false,
        status: "failed",
        message: error.message,
      });
    }
  }

  check("valid-instance-count", () => validatePolarArrayCount(4).valid);

  check("minimum-instance-count", () => validatePolarArrayCount(2).valid);

  check("maximum-instance-count", () => validatePolarArrayCount(360).valid);

  check("reject-single-instance", () => !validatePolarArrayCount(1).valid);

  check(
    "reject-excessive-instance-count",
    () => !validatePolarArrayCount(361).valid,
  );

  check(
    "reject-fractional-instance-count",
    () => !validatePolarArrayCount(2.5).valid,
  );

  check(
    "reject-nonfinite-count",
    () => !validatePolarArrayCount(Infinity).valid,
  );

  check("full-circle-sweep", () => validatePolarArraySweep(TWO_PI).valid);

  check("partial-circle-sweep", () => validatePolarArraySweep(Math.PI).valid);

  check("reject-zero-sweep", () => !validatePolarArraySweep(0).valid);

  check(
    "reject-negative-sweep",
    () => !validatePolarArraySweep(-Math.PI).valid,
  );

  check(
    "reject-excessive-sweep",
    () => !validatePolarArraySweep(TWO_PI + 0.1).valid,
  );

  check(
    "full-circle-angular-spacing",
    () =>
      Math.abs(calculatePolarAngularSpacing(4, TWO_PI) - Math.PI / 2) < EPSILON,
  );

  check(
    "partial-circle-angular-spacing",
    () =>
      Math.abs(calculatePolarAngularSpacing(3, Math.PI) - Math.PI / 2) <
      EPSILON,
  );

  check("full-circle-endpoint-exclusion", () => {
    const angles = calculatePolarAngles({
      count: 4,
      sweepAngle: TWO_PI,
    });

    return angles.length === 4 && angles[0] === 0 && angles[3] < TWO_PI;
  });

  check("partial-circle-endpoint-inclusion", () => {
    const angles = calculatePolarAngles({
      count: 3,
      sweepAngle: Math.PI,
    });

    return Math.abs(angles[2] - Math.PI) < EPSILON;
  });

  check("clockwise-negative-angles", () => {
    const angles = calculatePolarAngles({
      count: 4,
      sweepAngle: TWO_PI,
      direction: POLAR_ARRAY_DIRECTION.CLOCKWISE,
    });

    return angles[1] < 0;
  });

  check("counterclockwise-positive-angles", () => {
    const angles = calculatePolarAngles({
      count: 4,
      sweepAngle: TWO_PI,
    });

    return angles[1] > 0;
  });

  check("right-handed-y-axis-rotation", () =>
    vectorsEqual(
      calculatePolarPosition({
        position: vector(10, 0, 0),
        pivot: vector(),
        axis: AXIS_VECTORS.Y,
        angle: Math.PI / 2,
      }),
      vector(0, 0, -10),
    ),
  );

  check("right-handed-x-axis-rotation", () =>
    vectorsEqual(
      calculatePolarPosition({
        position: vector(0, 10, 0),
        pivot: vector(),
        axis: AXIS_VECTORS.X,
        angle: Math.PI / 2,
      }),
      vector(0, 0, 10),
    ),
  );

  check("right-handed-z-axis-rotation", () =>
    vectorsEqual(
      calculatePolarPosition({
        position: vector(10, 0, 0),
        pivot: vector(),
        axis: AXIS_VECTORS.Z,
        angle: Math.PI / 2,
      }),
      vector(0, 10, 0),
    ),
  );

  check("custom-world-pivot", () =>
    vectorsEqual(
      calculatePolarPosition({
        position: vector(15, 0, 0),
        pivot: vector(5, 0, 0),
        axis: AXIS_VECTORS.Y,
        angle: Math.PI,
      }),
      vector(-5, 0, 0),
    ),
  );

  check("axial-coordinate-preservation", () =>
    vectorsEqual(
      calculatePolarPosition({
        position: vector(10, 7, 0),
        pivot: vector(),
        axis: AXIS_VECTORS.Y,
        angle: Math.PI / 2,
      }),
      vector(0, 7, -10),
    ),
  );

  check(
    "polar-radius-calculation",
    () =>
      Math.abs(
        calculatePolarRadius(vector(10, 25, 0), vector(), AXIS_VECTORS.Y) - 10,
      ) < EPSILON,
  );

  check("reject-zero-radius", () => {
    const source = createFixtureSource();

    source.transform.position = vector(0, 10, 0);

    return !validatePolarArrayGeometryIntent(createFixtureDescriptor(), source)
      .valid;
  });

  check(
    "reject-degenerate-angular-spacing",
    () =>
      !validatePolarArrayGeometryIntent(
        createFixtureDescriptor({
          sweepAngle: POLAR_ARRAY_LIMITS.minimumSweepAngle,
        }),
        createFixtureSource(),
      ).valid,
  );

  check("local-axis-conversion", () => {
    const source = createFixtureSource();

    source.transform.rotation = vector(0, 0, Math.PI / 2);

    const axis = resolvePolarArrayAxis(
      createFixtureDescriptor({
        coordinateSpace: COORDINATE_SPACE.LOCAL,
      }),
      source,
    );

    return vectorsEqual(axis, vector(-1, 0, 0));
  });

  for (const order of POLAR_ARRAY_EULER_ORDERS) {
    check(`euler-round-trip-${order}`, () => {
      const original = polarEulerToQuaternion(vector(0.4, -0.7, 1.1), order);

      const euler = polarQuaternionToEuler(original, order);

      const reconstructed = polarEulerToQuaternion(euler, order);

      return quaternionsEquivalent(original, reconstructed);
    });

    check(`euler-singularity-${order}`, () => {
      const rotation = vector(0.4, -0.7, 1.1);

      rotation[order[1].toLowerCase()] = Math.PI / 2;

      const original = polarEulerToQuaternion(rotation, order);

      const reconstructed = polarEulerToQuaternion(
        polarQuaternionToEuler(original, order),
        order,
      );

      return quaternionsEquivalent(original, reconstructed);
    });
  }

  check("preserve-copy-scale", () => {
    const source = createFixtureSource();

    const copy = calculatePolarCopyTransform(
      createFixtureDescriptor(),
      source,
      1,
    );

    return canonicalEqual(source.transform.scale, copy.transform.scale);
  });

  check("preserve-orientation-when-disabled", () => {
    const source = createFixtureSource();

    source.transform.rotation = vector(0.2, 0.4, 0.6);

    const copy = calculatePolarCopyTransform(
      createFixtureDescriptor({
        rotateCopies: false,
      }),
      source,
      1,
    );

    return canonicalEqual(copy.transform.rotation, source.transform.rotation);
  });

  check("compose-copy-orientation", () => {
    const copy = calculatePolarCopyTransform(
      createFixtureDescriptor(),
      createFixtureSource(),
      1,
    );

    return quaternionsEquivalent(
      polarEulerToQuaternion(copy.transform.rotation),
      quaternionFromAxisAngle(AXIS_VECTORS.Y, Math.PI / 2),
    );
  });

  check(
    "reject-locked-source",
    () =>
      !validatePolarArraySource(createFixtureSource({ locked: true })).valid,
  );

  check(
    "reject-hidden-source",
    () =>
      !validatePolarArraySource(createFixtureSource({ visible: false })).valid,
  );

  check(
    "reject-parent-relative-source",
    () =>
      !validatePolarArraySource(
        createFixtureSource({
          parentId: "parent-001",
          transformSpace: "local",
        }),
      ).valid,
  );

  check(
    "reject-reflected-source",
    () =>
      !validatePolarArraySource(createFixtureSource({ reflected: true })).valid,
  );

  check(
    "reject-affine-source",
    () =>
      !validatePolarArraySource(
        createFixtureSource({
          transformKind: "affine",
        }),
      ).valid,
  );

  check("reject-negative-scale", () => {
    const source = createFixtureSource();

    source.transform.scale.x = -1;

    return !validatePolarArraySource(source).valid;
  });

  check("reject-zero-scale", () => {
    const source = createFixtureSource();

    source.transform.scale.x = 0;

    return !validatePolarArraySource(source).valid;
  });

  check(
    "reject-duplicate-selection",
    () =>
      !tryCreatePolarArrayDescriptor({
        id: "duplicate-selection",
        sourceIds: ["object-001", "object-001"],
      }).ok,
  );

  check(
    "reject-empty-selection",
    () =>
      !tryCreatePolarArrayDescriptor({
        id: "empty-selection",
        sourceIds: [],
      }).ok,
  );

  check(
    "reject-source-removal",
    () =>
      !tryCreatePolarArrayDescriptor({
        id: "source-removal",
        sourceIds: ["object-001"],
        preserveSource: false,
      }).ok,
  );

  check(
    "reject-duplicate-endpoint-option",
    () =>
      !tryCreatePolarArrayDescriptor({
        id: "duplicate-endpoint",
        sourceIds: ["object-001"],
        includeDuplicateEndpoint: true,
      }).ok,
  );

  check(
    "generated-object-count",
    () => calculatePolarGeneratedCount(3, 6) === 15,
  );

  check(
    "generated-object-budget",
    () => !validatePolarArrayCapacity(10, 360, 10).valid,
  );

  check(
    "workspace-capacity-budget",
    () =>
      !validatePolarArrayCapacity(
        1,
        4,
        POLAR_ARRAY_LIMITS.maximumWorkspaceObjects,
      ).valid,
  );

  check(
    "deterministic-proposed-identifiers",
    () =>
      createPolarProposedIdentifier("command-001", "object-001", 1) ===
      createPolarProposedIdentifier("command-001", "object-001", 1),
  );

  check("case-insensitive-name-collision", () => {
    const name = createPolarProposedName("Ring", 1, new Set(["ring polar 1"]));

    return name === "Ring Polar 1 (2)";
  });

  check("immutable-descriptor", () => {
    const descriptor = createFixtureDescriptor();

    return (
      Object.isFrozen(descriptor) &&
      Object.isFrozen(descriptor.pivot) &&
      Object.isFrozen(descriptor.sourceIds)
    );
  });

  check("immutable-source-descriptor", () => {
    const source = createPolarArraySourceDescriptor(createFixtureSource());

    return (
      Object.isFrozen(source) &&
      Object.isFrozen(source.transform) &&
      Object.isFrozen(source.transform.position)
    );
  });

  check("single-source-atomic-proposal", () => {
    const snapshot = createFixtureSnapshot();

    const proposal = createPolarArrayBatchProposal(
      createFixtureRequest(createFixtureDescriptor(), snapshot),
      snapshot,
    );

    return (
      proposal.valid &&
      proposal.atomic &&
      proposal.generatedCount === 3 &&
      proposal.sourceObjects.length === 1 &&
      proposal.proposedCopies.length === 3
    );
  });

  check("multiple-source-atomic-proposal", () => {
    const second = createFixtureSource({
      id: "object-002",
      name: "Gem Preview",
    });

    second.transform.position = vector(20, 0, 0);

    const snapshot = createFixtureSnapshot([createFixtureSource(), second]);

    const descriptor = createFixtureDescriptor({
      sourceIds: ["object-001", "object-002"],
    });

    const request = createFixtureRequest(descriptor, snapshot);

    const proposal = createPolarArrayBatchProposal(request, snapshot);

    return (
      proposal.valid &&
      proposal.generatedCount === 6 &&
      proposal.sourceObjects.length === 2
    );
  });

  check("identifier-collision-blocks-entire-batch", () => {
    const snapshot = createFixtureSnapshot();

    const descriptor = createFixtureDescriptor();

    snapshot.objects.push(
      createFixtureSource({
        id: createPolarProposedIdentifier(descriptor.id, "object-001", 2),
        name: "Existing object",
      }),
    );

    const request = createFixtureRequest(descriptor, snapshot);

    const proposal = createPolarArrayBatchProposal(request, snapshot);

    return !proposal.valid && proposal.proposedCopies.length === 0;
  });

  check("stale-workspace-revision", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(createFixtureDescriptor(), snapshot);

    snapshot.revision += 1;

    const report = validatePolarArrayCommandRequest(request, snapshot);

    return !report.valid && report.stale;
  });

  check("stale-source-revision", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(createFixtureDescriptor(), snapshot);

    snapshot.objects[0].revision += 1;

    const report = validatePolarArrayCommandRequest(request, snapshot);

    return !report.valid && report.stale;
  });

  check("stale-transform-without-revision-change", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(createFixtureDescriptor(), snapshot);

    snapshot.objects[0].transform.position.x += 1;

    const report = validatePolarArrayCommandRequest(request, snapshot);

    return !report.valid && report.stale;
  });

  check("stale-selection", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(createFixtureDescriptor(), snapshot);

    snapshot.selectedIds = [];

    const report = validatePolarArrayCommandRequest(request, snapshot);

    return !report.valid && report.stale;
  });

  check("atomic-batch-integrity-validation", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(createFixtureDescriptor(), snapshot);

    const proposal = createPolarArrayBatchProposal(request, snapshot);

    return validatePolarArrayBatchProposal(proposal, request, snapshot).valid;
  });

  check("reject-tampered-copy-transform", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(createFixtureDescriptor(), snapshot);

    const proposal = cloneData(
      createPolarArrayBatchProposal(request, snapshot),
    );

    proposal.proposedCopies[0].transform.position.x += 1;

    return !validatePolarArrayBatchProposal(proposal, request, snapshot).valid;
  });

  check("reject-incomplete-batch", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(createFixtureDescriptor(), snapshot);

    const proposal = cloneData(
      createPolarArrayBatchProposal(request, snapshot),
    );

    proposal.proposedCopies.pop();

    return !validatePolarArrayBatchProposal(proposal, request, snapshot).valid;
  });

  check("source-snapshot-not-mutated", () => {
    const snapshot = createFixtureSnapshot();

    const before = canonicalStringify(snapshot);

    const request = createFixtureRequest(createFixtureDescriptor(), snapshot);

    createPolarArrayBatchProposal(request, snapshot);

    return before === canonicalStringify(snapshot);
  });

  check("deterministic-batch-proposal", () => {
    const snapshot = createFixtureSnapshot();

    const request = createFixtureRequest(createFixtureDescriptor(), snapshot);

    return canonicalEqual(
      createPolarArrayBatchProposal(request, snapshot),
      createPolarArrayBatchProposal(request, snapshot),
    );
  });

  check("disabled-history-metadata", () => {
    const snapshot = createFixtureSnapshot();

    const proposal = createPolarArrayBatchProposal(
      createFixtureRequest(createFixtureDescriptor(), snapshot),
      snapshot,
    );

    return (
      proposal.valid &&
      proposal.history.undo.enabled === false &&
      proposal.history.redo.enabled === false &&
      proposal.history.historyRecorded === false
    );
  });

  check(
    "execution-remains-disabled",
    () =>
      !isPolarArrayExecutionEnabled() &&
      executePolarArrayCommand().ok === false,
  );

  check(
    "commit-remains-disabled",
    () =>
      !isPolarArrayCommitEnabled() && commitPolarArrayProposal().ok === false,
  );

  check("all-restricted-capabilities-disabled", () =>
    Object.values(getPolarArrayRestrictedCapabilities()).every(
      (enabled) => enabled === false,
    ),
  );

  const passed = checks.filter((result) => result.passed).length;

  const failed = checks.length - passed;

  return deepFreeze({
    version: POLAR_ARRAY_COMMAND_VERSION,
    phase: POLAR_ARRAY_COMMAND_PHASE,
    passed: failed === 0,
    checks,
    summary: {
      total: checks.length,
      passed,
      failed,
      percentage:
        checks.length === 0
          ? 0
          : Number(((passed / checks.length) * 100).toFixed(2)),
    },
    executionEnabled: false,
    integrationVerified: false,
    technicalAcceptanceComplete: false,
  });
}

/* =========================================================
 * 22. Consolidated diagnostics
 * ======================================================= */

export function createPolarArrayCommandDiagnostics({
  includeSelfChecks = false,
} = {}) {
  const compatibility = inspectPolarArrayCompatibility();

  const selfChecks = includeSelfChecks
    ? runPolarArrayCommandSelfChecks()
    : null;

  return deepFreeze({
    version: POLAR_ARRAY_COMMAND_VERSION,
    phase: POLAR_ARRAY_COMMAND_PHASE,
    commandId: POLAR_ARRAY_COMMAND_ID,

    mode: "preview-proposal",
    implementationStatus: "foundation",

    coordinateSystem: {
      handedness: "right",
      upAxis: "Y",
      lengthUnit: "mm",
      angleUnit: "rad",
      eulerConvention: "intrinsic",
      supportedEulerOrders: [...POLAR_ARRAY_EULER_ORDERS],
      pivotSpace: "world",
      localAxisPolicy: "per-source-orientation",
    },

    limits: POLAR_ARRAY_LIMITS,
    restrictedCapabilities: getPolarArrayRestrictedCapabilities(),

    compatibility,
    selfChecks,

    executionEnabled: false,
    registrationEnabled: false,
    commitEnabled: false,
    workspaceIntegrationEnabled: false,
    geometryGenerationEnabled: false,
    projectPersistenceEnabled: false,

    technicalAcceptance: {
      phase4: "pending",
      phase5_1: "pending",
      phase5_2: "pending",
      phase5_3: "pending",
      phase5_4: "pending",
      phase3DeferredSteps: 5,
    },

    runtimeIntegrationVerified: false,
  });
}

export function serializePolarArrayDiagnostics(report) {
  requireValid(
    createReport(inspectSerializable(report, "diagnostics")),
    "Invalid polar array diagnostics.",
  );

  return JSON.stringify(report, null, 2);
}

export function printPolarArrayCommandReport(options = {}) {
  const report = createPolarArrayCommandDiagnostics(options);

  console.group(`JewelCAD Polar Array — ${POLAR_ARRAY_COMMAND_PHASE}`);

  console.table(report.compatibility.checks);

  if (report.selfChecks) {
    console.table(report.selfChecks.checks);
    console.table([report.selfChecks.summary]);
  }

  console.info("Execution enabled:", report.executionEnabled);

  console.info(
    "Runtime integration verified:",
    report.runtimeIntegrationVerified,
  );

  console.groupEnd();

  return report;
}

/* =========================================================
 * 23. Read-only command foundation service
 * ======================================================= */

const polarArrayCommand = Object.freeze({
  version: POLAR_ARRAY_COMMAND_VERSION,
  phase: POLAR_ARRAY_COMMAND_PHASE,
  commandId: POLAR_ARRAY_COMMAND_ID,

  defaults: POLAR_ARRAY_DEFAULTS,
  limits: POLAR_ARRAY_LIMITS,

  createDescriptor: createPolarArrayDescriptor,
  tryCreateDescriptor: tryCreatePolarArrayDescriptor,
  validateDescriptor: validatePolarArrayDescriptor,

  createSourceDescriptor: createPolarArraySourceDescriptor,

  validateSource: validatePolarArraySource,
  createSnapshot: createPolarArraySnapshot,
  validateSnapshot: validatePolarArraySnapshot,
  validateSelection: validatePolarArraySelection,

  calculateGeneratedCount: calculatePolarGeneratedCount,

  validateCapacity: validatePolarArrayCapacity,

  calculateAngularSpacing: calculatePolarAngularSpacing,

  calculateAngles: calculatePolarAngles,
  calculateRadius: calculatePolarRadius,
  calculatePosition: calculatePolarPosition,
  resolveAxis: resolvePolarArrayAxis,

  calculateCopyTransform: calculatePolarCopyTransform,

  validateGeometryIntent: validatePolarArrayGeometryIntent,

  createRequest: createPolarArrayCommandRequest,
  validateRequest: validatePolarArrayCommandRequest,

  createProposal: createPolarArrayBatchProposal,
  validateProposal: validatePolarArrayBatchProposal,

  execute: executePolarArrayCommand,
  commit: commitPolarArrayProposal,

  isExecutionEnabled: isPolarArrayExecutionEnabled,
  isCommitEnabled: isPolarArrayCommitEnabled,

  inspectCompatibility: inspectPolarArrayCompatibility,

  getRestrictedCapabilities: getPolarArrayRestrictedCapabilities,

  createDiagnostics: createPolarArrayCommandDiagnostics,

  runSelfChecks: runPolarArrayCommandSelfChecks,
  printReport: printPolarArrayCommandReport,
});

export default polarArrayCommand;

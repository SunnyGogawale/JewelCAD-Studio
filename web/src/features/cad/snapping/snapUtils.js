import {
  BASIC_TOOLS_DEFAULT_CONFIG,
  BASIC_TOOLS_RESTRICTED_CAPABILITIES,
} from "../config/basicToolsConfig.js";

import {
  BASIC_SNAP_MODE as SNAP_MODE,
  BASIC_COORDINATE_SPACE as COORDINATE_SPACE,
} from "../constants/basicToolsConstants.js";

import { validateBasicSerializablePayload as validateSerializablePayload } from "../utils/basicToolsUtils.js";

import {
  SNAP_DEFAULT_CONFIG,
  SNAP_SUPPORTED_MODES,
  SNAP_SUPPORTED_PLANES,
  SNAP_RESOURCE_LIMITS,
  SNAP_NUMERIC_LIMITS,
  SNAP_RESTRICTED_CAPABILITIES,
  SNAP_TOLERANCE_MODE,
  SNAP_PRIORITY_POLICY,
  validateSnapConfig,
  validateSnapResourceBudget,
  validateSnapReferencePolicy,
  validateSnapWorkspaceCompatibility,
  getSnapModePriority,
  isSnapExecutionEnabled,
} from "./snapConfig.js";

import {
  SKETCH_ENTITY_TYPE,
  validateSketchEntity,
  validateSketchConstructionPlane,
} from "../sketch/sketchTypes.js";

/**
 * JewelCAD Studio
 * Phase 5 — Basic CAD Tools
 * Step 5.5.2 — Snapping Mathematical Utilities
 *
 * Pure mathematical and descriptor utilities only.
 *
 * Coordinate system:
 * - Right-handed
 * - Y-up
 * - Millimeters
 * - Radians
 *
 * No automatic candidate search.
 * No snapping execution.
 * No workspace mutation.
 * No geometry generation.
 * No command registration.
 * No constraint solving.
 * No persistence.
 */

export const SNAP_UTILS_VERSION = "1.0.0";
export const SNAP_UTILS_PHASE = "5.5.2";
export const SNAP_UTILS_CONTRACT_VERSION = 1;

export const SNAP_UTILS_EXECUTION_ENABLED = false;

const TWO_PI = Math.PI * 2;
const HALF_PI = Math.PI / 2;

const MAX_COORDINATE = SNAP_NUMERIC_LIMITS.maximumCoordinateMagnitude;

const LINEAR_TOLERANCE = SNAP_NUMERIC_LIMITS.linearTolerance;

const ANGULAR_TOLERANCE = SNAP_NUMERIC_LIMITS.angularTolerance;

const ZERO_TOLERANCE = SNAP_NUMERIC_LIMITS.zeroLengthTolerance;

const POINT_TOLERANCE = SNAP_NUMERIC_LIMITS.pointEqualityTolerance;

const MAX_CANDIDATES = SNAP_RESOURCE_LIMITS.maximumCandidates;

const MAX_ISSUES = SNAP_RESOURCE_LIMITS.maximumDiagnosticIssues;

const VALIDATION_CODE = Object.freeze({
  OK: "ok",
  NON_SERIALIZABLE_PAYLOAD: "non-serializable-payload",
  INVALID_VECTOR: "invalid-vector",
  UNSUPPORTED_PLANE: "unsupported-plane",
  CONFIGURATION_MISMATCH: "configuration-mismatch",
  OUT_OF_RANGE: "out-of-range",
  NON_COPLANAR_POINT: "non-coplanar-point",
  INVALID_PAYLOAD: "invalid-payload",
  UNSUPPORTED_COORDINATE_SPACE: "unsupported-coordinate-space",
  UNVERIFIED_COORDINATE_FRAME: "unverified-coordinate-frame",
  INVALID_REVISION: "invalid-revision",
  DEGENERATE_SEGMENT: "degenerate-segment",
  INVALID_PROJECTION: "invalid-projection",
  DEGENERATE_GEOMETRY: "degenerate-geometry",
  HIDDEN_OBJECT: "hidden-object",
  RESTRICTED_CAPABILITY: "restricted-capability",
  INVALID_NUMBER: "invalid-number",
  INVALID_IDENTIFIER: "invalid-identifier",
  STALE_WORKSPACE_REVISION: "stale-workspace-revision",
  STALE_SKETCH_REVISION: "stale-sketch-revision",
  STALE_PLANE_REVISION: "stale-plane-revision",
  STALE_VIEWPORT_REVISION: "stale-viewport-revision",
  STALE_CONFIGURATION: "stale-configuration",
  INVALID_CANDIDATE: "invalid-candidate",
  INVALID_REFERENCE: "invalid-reference",
  DUPLICATE_IDENTIFIER: "duplicate-identifier",
  STALE_ENTITY_REVISION: "stale-entity-revision",
  EXECUTION_DISABLED: "execution-disabled",
  CANDIDATE_OUTSIDE_TOLERANCE: "candidate-outside-tolerance",
  UNVERIFIED_INTEGRATION: "unverified-integration",
  INVALID_TYPE: "invalid-type",
  RESOURCE_LIMIT_EXCEEDED: "resource-limit-exceeded",
  UNSUPPORTED_SNAP_MODE: "unsupported-snap-mode",
});

const RESERVED_KEYS = new Set(["__proto__", "prototype", "constructor"]);

/* =========================================================
 * 1. Public constants
 * ======================================================= */

export const SNAP_UTILS_MODE = Object.freeze({
  MATHEMATICAL_ONLY: "mathematical-only",
});

export const SNAP_CANDIDATE_KIND = Object.freeze({
  POINT: "point",
  ANGULAR: "angular",
});

export const SNAP_CANDIDATE_STATUS = Object.freeze({
  PROPOSED: "proposed",
  INVALID: "invalid",
  BLOCKED: "blocked",
});

export const SNAP_INTERSECTION_STATUS = Object.freeze({
  INTERSECTING: "intersecting",
  DISJOINT: "disjoint",
  PARALLEL: "parallel",
  COLLINEAR_DISJOINT: "collinear-disjoint",
  OVERLAPPING: "overlapping",
  DEGENERATE: "degenerate",
  INVALID: "invalid",
  INDETERMINATE: "indeterminate",
});

export const SNAP_ANGLE_DIRECTION = Object.freeze({
  CLOCKWISE: "clockwise",
  COUNTERCLOCKWISE: "counterclockwise",
});

export const SNAP_UTILS_VALIDATION_CODE = Object.freeze({
  ...VALIDATION_CODE,

  INVALID_CANDIDATE: "invalid-candidate",
  INVALID_REFERENCE: "invalid-reference",
  INVALID_PROJECTION: "invalid-projection",
  INVALID_REVISION: "invalid-revision",

  STALE_WORKSPACE_REVISION: "stale-workspace-revision",

  STALE_SKETCH_REVISION: "stale-sketch-revision",

  STALE_ENTITY_REVISION: "stale-entity-revision",

  STALE_VIEWPORT_REVISION: "stale-viewport-revision",

  STALE_PLANE_REVISION: "stale-plane-revision",

  STALE_CONFIGURATION: "stale-configuration",

  CANDIDATE_OUTSIDE_TOLERANCE: "candidate-outside-tolerance",

  UNSUPPORTED_ENTITY: "unsupported-entity",

  DEGENERATE_SEGMENT: "degenerate-segment",

  NON_COPLANAR_POINT: "non-coplanar-point",

  UNVERIFIED_COORDINATE_FRAME: "unverified-coordinate-frame",
});

const CODE = SNAP_UTILS_VALIDATION_CODE;

export const SNAP_UTILS_LIMITS = Object.freeze({
  maximumCoordinateMagnitude: MAX_COORDINATE,

  maximumCandidates: MAX_CANDIDATES,

  maximumPointsPerEntity: SNAP_RESOURCE_LIMITS.maximumPointsPerEntity,

  maximumIdentifierLength: 128,

  maximumDiagnosticIssues: MAX_ISSUES,

  maximumPayloadBytes: SNAP_RESOURCE_LIMITS.maximumPayloadBytes,

  maximumPayloadDepth: SNAP_RESOURCE_LIMITS.maximumPayloadDepth,

  maximumPayloadNodes: SNAP_RESOURCE_LIMITS.maximumPayloadNodes,

  maximumIntersectionPairChecks:
    SNAP_RESOURCE_LIMITS.maximumIntersectionPairChecks,

  minimumSegmentLength:
    BASIC_TOOLS_DEFAULT_CONFIG.tolerances.minimumSegmentLength,

  linearTolerance: LINEAR_TOLERANCE,
  angularTolerance: ANGULAR_TOLERANCE,
  pointTolerance: POINT_TOLERANCE,
  zeroTolerance: ZERO_TOLERANCE,

  maximumAngleMagnitude: TWO_PI,
});

/* =========================================================
 * 2. Internal utilities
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

function isNumberInRange(value, minimum, maximum) {
  return isFiniteNumber(value) && value >= minimum && value <= maximum;
}

function isRevision(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function normalizeZero(value) {
  return Object.is(value, -0) ? 0 : value;
}

function clamp(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value));
}

function cloneData(value) {
  return JSON.parse(JSON.stringify(value));
}

function deepFreeze(value) {
  if (value !== null && typeof value === "object") {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }

  return value;
}

function immutableCopy(value) {
  return deepFreeze(cloneData(value));
}

function compareStrings(first, second) {
  if (first === second) {
    return 0;
  }

  return first < second ? -1 : 1;
}

function compareNumbers(first, second) {
  if (first === second) {
    return 0;
  }

  return first < second ? -1 : 1;
}

function dataEqual(first, second) {
  if (Object.is(first, second)) {
    return true;
  }

  if (Array.isArray(first) && Array.isArray(second)) {
    return (
      first.length === second.length &&
      first.every((value, index) => dataEqual(value, second[index]))
    );
  }

  if (isPlainObject(first) && isPlainObject(second)) {
    const firstKeys = Object.keys(first).sort();
    const secondKeys = Object.keys(second).sort();

    return (
      dataEqual(firstKeys, secondKeys) &&
      firstKeys.every((key) => dataEqual(first[key], second[key]))
    );
  }

  return false;
}

function hasExactKeys(value, keys) {
  return (
    isPlainObject(value) &&
    Object.keys(value).length === keys.length &&
    keys.every((key) => Object.hasOwn(value, key))
  );
}

export function isSnapIdentifier(value) {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= SNAP_UTILS_LIMITS.maximumIdentifierLength &&
    /^[A-Za-z0-9][A-Za-z0-9._:-]*$/.test(value) &&
    !RESERVED_KEYS.has(value.toLowerCase())
  );
}

export function createSnapIssue(code, path, message) {
  return Object.freeze({
    code,
    path,
    message,
    severity: "error",
  });
}

function createReport(issues = [], details = {}) {
  const limitedIssues = issues.slice(0, MAX_ISSUES);

  return deepFreeze({
    ...details,

    version: SNAP_UTILS_VERSION,
    contractVersion: SNAP_UTILS_CONTRACT_VERSION,

    valid: issues.length === 0,

    code: issues[0]?.code ?? CODE.OK,

    issueCount: limitedIssues.length,
    totalIssueCount: issues.length,

    issuesTruncated: issues.length > limitedIssues.length,

    issues: limitedIssues,

    executionEnabled: false,
    snappingAuthorized: false,
    workspaceMutated: false,
    geometryGenerated: false,
    constraintSolved: false,
  });
}

export class SnapUtilityError extends Error {
  constructor(message, report) {
    super(message);

    this.name = "SnapUtilityError";
    this.report = report;
    this.issues = report?.issues ?? [];
  }
}

function requireValid(report, message) {
  if (!report.valid) {
    throw new SnapUtilityError(message, report);
  }
}

function failure(code, path, message) {
  return createReport([createSnapIssue(code, path, message)]);
}

function requireConfiguration(configuration) {
  requireValid(
    validateSnapConfig(configuration),
    "Invalid snapping configuration.",
  );

  return configuration;
}

export function validateSnapSerializableData(value) {
  const report = validateSerializablePayload(value);

  if (!report.valid) {
    return failure(
      CODE.NON_SERIALIZABLE_PAYLOAD,
      "data",
      "Expected bounded plain serializable data.",
    );
  }

  return createReport();
}

/* =========================================================
 * 3. Coordinate validation
 * ======================================================= */

/**
 * Canonical local point: [u, v]
 * Canonical world point: [x, y, z]
 *
 * Arrays are used to match sketchTypes.js.
 * Three.js vectors are not accepted.
 */

function isFiniteTuple(value, dimensions) {
  return (
    Array.isArray(value) &&
    value.length === dimensions &&
    Array.from(
      { length: dimensions },
      (_, index) =>
        Object.hasOwn(value, index) &&
        isNumberInRange(value[index], -MAX_COORDINATE, MAX_COORDINATE),
    ).every(Boolean)
  );
}

export function isSnapPoint2D(point) {
  return isFiniteTuple(point, 2);
}

export function isSnapPoint3D(point) {
  return isFiniteTuple(point, 3);
}

export function validateSnapPoint2D(point) {
  return isSnapPoint2D(point)
    ? createReport()
    : failure(
        CODE.INVALID_VECTOR,
        "point",
        "Expected two finite bounded coordinates.",
      );
}

export function validateSnapPoint3D(point) {
  return isSnapPoint3D(point)
    ? createReport()
    : failure(
        CODE.INVALID_VECTOR,
        "point",
        "Expected three finite bounded coordinates.",
      );
}

export function createSnapPoint2D(u, v) {
  const point = [normalizeZero(u), normalizeZero(v)];

  requireValid(validateSnapPoint2D(point), "Invalid 2D snapping point.");

  return Object.freeze(point);
}

export function createSnapPoint3D(x, y, z) {
  const point = [normalizeZero(x), normalizeZero(y), normalizeZero(z)];

  requireValid(validateSnapPoint3D(point), "Invalid 3D snapping point.");

  return Object.freeze(point);
}

function freezePoint(point) {
  if (point.length === 2) {
    return createSnapPoint2D(...point);
  }

  return createSnapPoint3D(...point);
}

/* =========================================================
 * 4. Vector mathematics
 * ======================================================= */

function subtract(first, second) {
  return first.map((value, index) => value - second[index]);
}

function add(first, second) {
  return first.map((value, index) => value + second[index]);
}

function multiply(vector, factor) {
  return vector.map((value) => value * factor);
}

function dot(first, second) {
  return first.reduce((sum, value, index) => sum + value * second[index], 0);
}

function cross2D(first, second) {
  return first[0] * second[1] - first[1] * second[0];
}

function cross3D(first, second) {
  return [
    first[1] * second[2] - first[2] * second[1],

    first[2] * second[0] - first[0] * second[2],

    first[0] * second[1] - first[1] * second[0],
  ];
}

function magnitude(vector) {
  return Math.hypot(...vector);
}

function requireMatchingPoints(first, second) {
  const valid =
    (isSnapPoint2D(first) && isSnapPoint2D(second)) ||
    (isSnapPoint3D(first) && isSnapPoint3D(second));

  if (!valid) {
    throw new SnapUtilityError(
      "Invalid or incompatible point dimensions.",
      failure(
        CODE.INVALID_VECTOR,
        "points",
        "Points must have matching finite dimensions.",
      ),
    );
  }
}

export function calculateSnapDistanceSquared(first, second) {
  requireMatchingPoints(first, second);

  const difference = subtract(first, second);

  return dot(difference, difference);
}

export function calculateSnapDistance(first, second) {
  requireMatchingPoints(first, second);

  return magnitude(subtract(first, second));
}

export function areSnapPointsEqual(first, second, tolerance = POINT_TOLERANCE) {
  if (
    !isNumberInRange(tolerance, 0, SNAP_NUMERIC_LIMITS.maximumWorldTolerance)
  ) {
    return false;
  }

  try {
    return calculateSnapDistance(first, second) <= tolerance;
  } catch {
    return false;
  }
}

export function calculateSnapMidpoint(first, second) {
  requireMatchingPoints(first, second);

  return freezePoint(first.map((value, index) => (value + second[index]) / 2));
}

export function interpolateSnapPoint(first, second, parameter) {
  requireMatchingPoints(first, second);

  if (!isNumberInRange(parameter, 0, 1)) {
    throw new RangeError("Interpolation parameter must be between 0 and 1.");
  }

  return freezePoint(
    first.map((value, index) => value + (second[index] - value) * parameter),
  );
}

/* =========================================================
 * 5. Construction-plane compatibility
 * ======================================================= */

export function validateSnapPlaneDescriptor(plane) {
  const serializable = validateSnapSerializableData(plane);

  if (!serializable.valid) {
    return serializable;
  }

  const report = validateSketchConstructionPlane(plane);

  if (!report.valid) {
    return failure(
      CODE.UNSUPPORTED_PLANE,
      "plane",
      "Invalid canonical sketch construction plane.",
    );
  }

  if (
    !SNAP_SUPPORTED_PLANES.includes(plane.type) ||
    !isSnapPoint3D(plane.origin)
  ) {
    return failure(
      CODE.UNSUPPORTED_PLANE,
      "plane",
      "Unsupported construction-plane descriptor.",
    );
  }

  const expected =
    BASIC_TOOLS_DEFAULT_CONFIG.coordinates.planeDefinitions[plane.type];

  const issues = [];

  for (const [key, expectedKey] of [
    ["u", "uAxis"],
    ["v", "vAxis"],
    ["normal", "normal"],
  ]) {
    if (
      !isSnapPoint3D(plane[key]) ||
      !dataEqual(plane[key], expected[expectedKey])
    ) {
      issues.push(
        createSnapIssue(
          CODE.CONFIGURATION_MISMATCH,
          `plane.${key}`,
          "Plane basis differs from the canonical coordinate contract.",
        ),
      );
    }
  }

  if (issues.length > 0) {
    return createReport(issues);
  }

  const { u, v, normal } = plane;

  const orthonormal =
    Math.abs(magnitude(u) - 1) <= LINEAR_TOLERANCE &&
    Math.abs(magnitude(v) - 1) <= LINEAR_TOLERANCE &&
    Math.abs(magnitude(normal) - 1) <= LINEAR_TOLERANCE &&
    Math.abs(dot(u, v)) <= LINEAR_TOLERANCE &&
    Math.abs(dot(u, normal)) <= LINEAR_TOLERANCE &&
    Math.abs(dot(v, normal)) <= LINEAR_TOLERANCE;

  const rightHanded =
    magnitude(subtract(cross3D(u, v), normal)) <= LINEAR_TOLERANCE;

  if (!orthonormal || !rightHanded) {
    issues.push(
      createSnapIssue(
        CODE.CONFIGURATION_MISMATCH,
        "plane.basis",
        "Plane basis must be right-handed and orthonormal.",
      ),
    );
  }

  return createReport(issues, {
    orthonormal,
    rightHanded,

    handedness: "right",
    upAxis: "Y",
    lengthUnit: "mm",
  });
}

/* =========================================================
 * 6. Construction-plane coordinate conversion
 * ======================================================= */

export function snapLocalToWorld(point, plane) {
  requireValid(validateSnapPoint2D(point), "Invalid local point.");

  requireValid(
    validateSnapPlaneDescriptor(plane),
    "Invalid construction plane.",
  );

  const worldPoint = add(
    plane.origin,
    add(multiply(plane.u, point[0]), multiply(plane.v, point[1])),
  );

  return createSnapPoint3D(...worldPoint);
}

export function snapWorldToLocal(point, plane) {
  requireValid(validateSnapPoint3D(point), "Invalid world point.");

  requireValid(
    validateSnapPlaneDescriptor(plane),
    "Invalid construction plane.",
  );

  const relative = subtract(point, plane.origin);

  const localPoint = createSnapPoint2D(
    dot(relative, plane.u),
    dot(relative, plane.v),
  );

  const signedDistance = dot(relative, plane.normal);

  return deepFreeze({
    point: localPoint,

    signedDistance: normalizeZero(signedDistance),

    onPlane: Math.abs(signedDistance) <= LINEAR_TOLERANCE,

    planeId: plane.id,

    lengthUnit: "mm",
  });
}

export function projectSnapPointToPlane(point, plane) {
  const local = snapWorldToLocal(point, plane);

  return deepFreeze({
    localPoint: local.point,

    worldPoint: snapLocalToWorld(local.point, plane),

    signedDistance: local.signedDistance,
    distance: Math.abs(local.signedDistance),

    originallyOnPlane: local.onPlane,
    planeId: plane.id,

    candidateApplied: false,
  });
}

export function validateSnapPointOnPlane(
  point,
  plane,
  tolerance = LINEAR_TOLERANCE,
) {
  if (
    !isNumberInRange(
      tolerance,
      0,
      SNAP_DEFAULT_CONFIG.tolerances.planeTolerance,
    )
  ) {
    return failure(
      CODE.OUT_OF_RANGE,
      "tolerance",
      "Invalid construction-plane tolerance.",
    );
  }

  try {
    const result = snapWorldToLocal(point, plane);

    return Math.abs(result.signedDistance) <= tolerance
      ? createReport([], {
          signedDistance: result.signedDistance,
        })
      : failure(
          CODE.NON_COPLANAR_POINT,
          "point",
          "Point lies outside the permitted plane tolerance.",
        );
  } catch (error) {
    return error.report ?? failure(CODE.INVALID_VECTOR, "point", error.message);
  }
}

/* =========================================================
 * 7. Coordinate-space contracts
 * ======================================================= */

/**
 * Local means construction-plane coordinates here.
 *
 * Object-local Euler/TRS transforms require a separate
 * verified adapter and are deliberately unsupported.
 */

export function validateSnapCoordinateContext(context) {
  const serializable = validateSnapSerializableData(context);

  if (!serializable.valid) {
    return serializable;
  }

  const expectedKeys = [
    "coordinateSpace",
    "localFrame",
    "plane",
    "planeRevision",
    "handedness",
    "upAxis",
    "lengthUnit",
    "angleUnit",
  ];

  if (!hasExactKeys(context, expectedKeys)) {
    return failure(
      CODE.INVALID_PAYLOAD,
      "context",
      "Invalid coordinate-context shape.",
    );
  }

  const issues = [];

  if (
    ![COORDINATE_SPACE.WORLD, COORDINATE_SPACE.LOCAL].includes(
      context.coordinateSpace,
    )
  ) {
    issues.push(
      createSnapIssue(
        CODE.UNSUPPORTED_COORDINATE_SPACE,
        "context.coordinateSpace",
        "Only world and construction-plane local spaces are supported.",
      ),
    );
  }

  if (context.localFrame !== "construction-plane") {
    issues.push(
      createSnapIssue(
        CODE.UNVERIFIED_COORDINATE_FRAME,
        "context.localFrame",
        "Object-local transform frames are not supported.",
      ),
    );
  }

  if (
    context.handedness !== "right" ||
    context.upAxis !== "Y" ||
    context.lengthUnit !== "mm" ||
    context.angleUnit !== "rad"
  ) {
    issues.push(
      createSnapIssue(
        CODE.CONFIGURATION_MISMATCH,
        "context",
        "Coordinate-system contract mismatch.",
      ),
    );
  }

  if (!isRevision(context.planeRevision)) {
    issues.push(
      createSnapIssue(
        CODE.INVALID_REVISION,
        "context.planeRevision",
        "Valid plane revision required.",
      ),
    );
  }

  issues.push(...validateSnapPlaneDescriptor(context.plane).issues);

  return createReport(issues, {
    constructionPlaneLocalSupported: true,
    objectLocalSupported: false,
    transformIntegrationVerified: false,
  });
}

export function convertSnapPoint(point, fromSpace, toSpace, context) {
  requireValid(
    validateSnapCoordinateContext(context),
    "Invalid snapping coordinate context.",
  );

  const supported = [COORDINATE_SPACE.WORLD, COORDINATE_SPACE.LOCAL];

  if (!supported.includes(fromSpace) || !supported.includes(toSpace)) {
    throw new RangeError("Unsupported snapping coordinate space.");
  }

  if (fromSpace === toSpace) {
    if (fromSpace === COORDINATE_SPACE.LOCAL) {
      requireValid(validateSnapPoint2D(point), "Invalid local point.");

      return createSnapPoint2D(...point);
    }

    requireValid(
      validateSnapPointOnPlane(point, context.plane),
      "Invalid or off-plane world point.",
    );

    return createSnapPoint3D(...point);
  }

  if (fromSpace === COORDINATE_SPACE.LOCAL) {
    return snapLocalToWorld(point, context.plane);
  }

  requireValid(
    validateSnapPointOnPlane(point, context.plane),
    "World point is outside the construction plane.",
  );

  return snapWorldToLocal(point, context.plane).point;
}

/* =========================================================
 * 8. Deterministic grid rounding
 * ======================================================= */

/**
 * Halfway values round away from zero.
 *
 * Examples:
 *  0.5 ->  1
 * -0.5 -> -1
 *  1.5 ->  2
 * -1.5 -> -2
 */

export function roundSnapHalfAwayFromZero(value) {
  if (!isFiniteNumber(value) || Math.abs(value) > Number.MAX_SAFE_INTEGER) {
    throw new RangeError("Unsafe grid rounding value.");
  }

  const absolute = Math.abs(value);
  const integer = Math.floor(absolute);
  const fraction = absolute - integer;

  // Small floating-point allowance for decimal ties.
  const epsilon = Math.min(1e-7, Number.EPSILON * Math.max(1, absolute) * 4);

  const rounded = fraction >= 0.5 - epsilon ? integer + 1 : integer;

  return normalizeZero(Math.sign(value) * rounded);
}

export function roundSnapGridValue(
  value,
  increment = SNAP_DEFAULT_CONFIG.modes.grid.increment,
  origin = 0,
) {
  if (
    !isNumberInRange(value, -MAX_COORDINATE, MAX_COORDINATE) ||
    !isNumberInRange(origin, -MAX_COORDINATE, MAX_COORDINATE)
  ) {
    throw new RangeError("Grid value or origin exceeds coordinate limits.");
  }

  if (
    !isNumberInRange(
      increment,
      SNAP_NUMERIC_LIMITS.minimumGridIncrement,
      SNAP_NUMERIC_LIMITS.maximumGridIncrement,
    )
  ) {
    throw new RangeError("Invalid grid increment.");
  }

  const quotient = (value - origin) / increment;

  const index = roundSnapHalfAwayFromZero(quotient);

  const result = origin + index * increment;

  if (!isNumberInRange(result, -MAX_COORDINATE, MAX_COORDINATE)) {
    throw new RangeError("Rounded grid coordinate exceeds limits.");
  }

  return normalizeZero(result);
}

export function calculateGridPoint2D(
  point,
  {
    increment = SNAP_DEFAULT_CONFIG.modes.grid.increment,

    origin = [0, 0],
  } = {},
) {
  requireValid(validateSnapPoint2D(point), "Invalid grid input point.");

  requireValid(validateSnapPoint2D(origin), "Invalid grid origin.");

  return createSnapPoint2D(
    roundSnapGridValue(point[0], increment, origin[0]),

    roundSnapGridValue(point[1], increment, origin[1]),
  );
}

export function resolveSnapGridOrigin(
  plane,
  configuration = SNAP_DEFAULT_CONFIG,
) {
  requireConfiguration(configuration);

  requireValid(
    validateSnapPlaneDescriptor(plane),
    "Invalid grid construction plane.",
  );

  const grid = configuration.modes.grid;

  if (grid.originMode === "construction-plane") {
    return createSnapPoint2D(0, 0);
  }

  const origin =
    grid.originMode === "world-origin"
      ? [0, 0, 0]
      : [grid.customOrigin.x, grid.customOrigin.y, grid.customOrigin.z];

  // Off-plane origins are rejected rather than
  // silently projected onto the active plane.
  requireValid(
    validateSnapPointOnPlane(origin, plane),
    "Grid origin must lie on the active construction plane.",
  );

  return snapWorldToLocal(origin, plane).point;
}

export function calculateGridPointOnPlane(
  point,
  plane,
  configuration = SNAP_DEFAULT_CONFIG,
) {
  requireConfiguration(configuration);

  requireValid(
    validateSnapPointOnPlane(point, plane),
    "Grid input must lie on the construction plane.",
  );

  const local = snapWorldToLocal(point, plane).point;

  const origin = resolveSnapGridOrigin(plane, configuration);

  const result = calculateGridPoint2D(local, {
    increment: configuration.modes.grid.increment,

    origin,
  });

  return deepFreeze({
    mode: SNAP_MODE.GRID,

    localPoint: result,

    worldPoint: snapLocalToWorld(result, plane),

    planeId: plane.id,

    candidateApplied: false,
    executionEnabled: false,
  });
}

/* =========================================================
 * 9. Angular mathematics
 * ======================================================= */

export function normalizeSnapAngle(angle) {
  if (!isFiniteNumber(angle) || Math.abs(angle) > TWO_PI * 4) {
    throw new RangeError("Invalid angular value.");
  }

  const remainder = angle % TWO_PI;

  return normalizeZero(remainder < 0 ? remainder + TWO_PI : remainder);
}

export function normalizeSignedSnapAngle(angle) {
  const normalized = normalizeSnapAngle(angle);

  return normalizeZero(
    normalized >= Math.PI ? normalized - TWO_PI : normalized,
  );
}

export function calculateSnapAngularDistance(first, second) {
  return Math.abs(
    normalizeSignedSnapAngle(
      normalizeSnapAngle(first) - normalizeSnapAngle(second),
    ),
  );
}

export function calculateSnapDirectionAngle(origin, point) {
  requireValid(validateSnapPoint2D(origin), "Invalid angular origin.");

  requireValid(validateSnapPoint2D(point), "Invalid angular point.");

  const direction = subtract(point, origin);

  if (magnitude(direction) <= ZERO_TOLERANCE) {
    throw new RangeError("Angular direction must have nonzero length.");
  }

  return normalizeSnapAngle(Math.atan2(direction[1], direction[0]));
}

export function quantizeSnapAngle(
  angle,
  {
    increment = SNAP_DEFAULT_CONFIG.modes.angle.increment,

    referenceAngle = 0,

    direction = SNAP_ANGLE_DIRECTION.COUNTERCLOCKWISE,
  } = {},
) {
  if (
    !isNumberInRange(angle, -TWO_PI, TWO_PI) ||
    !isNumberInRange(referenceAngle, -TWO_PI, TWO_PI)
  ) {
    throw new RangeError("Invalid angle or angular reference.");
  }

  if (
    !isNumberInRange(
      increment,
      SNAP_NUMERIC_LIMITS.minimumAngleIncrement,
      SNAP_NUMERIC_LIMITS.maximumAngleIncrement,
    )
  ) {
    throw new RangeError("Invalid angular increment.");
  }

  if (!Object.values(SNAP_ANGLE_DIRECTION).includes(direction)) {
    throw new RangeError("Unsupported angular direction.");
  }

  const sign = direction === SNAP_ANGLE_DIRECTION.CLOCKWISE ? -1 : 1;

  const directedAngle = normalizeSnapAngle(sign * (angle - referenceAngle));

  // Include the seam at 2π as a reference boundary.
  // This avoids a discontinuity when the increment
  // does not divide a full circle exactly.
  const lowerIndex = Math.floor(directedAngle / increment);

  const lower = lowerIndex * increment;

  const upper = Math.min(TWO_PI, (lowerIndex + 1) * increment);

  const lowerDistance = directedAngle - lower;

  const upperDistance = upper - directedAngle;

  const quantized = upperDistance <= lowerDistance ? upper : lower;

  const result = normalizeSnapAngle(referenceAngle + sign * quantized);

  return deepFreeze({
    inputAngle: angle,
    referenceAngle,
    increment,
    direction,

    angle: result,

    angularDistance: calculateSnapAngularDistance(angle, result),

    angleUnit: "rad",
    candidateApplied: false,
  });
}

export function calculateAngularPoint2D(origin, point, options = {}) {
  const inputAngle = calculateSnapDirectionAngle(origin, point);

  const distance = calculateSnapDistance(origin, point);

  const result = quantizeSnapAngle(inputAngle, options);

  const projectedPoint = createSnapPoint2D(
    origin[0] + Math.cos(result.angle) * distance,

    origin[1] + Math.sin(result.angle) * distance,
  );

  return deepFreeze({
    mode: SNAP_MODE.ANGLE,

    point: projectedPoint,
    angle: result.angle,

    originalDistance: distance,

    angularDistance: result.angularDistance,

    angleUnit: "rad",

    candidateApplied: false,
  });
}

/* =========================================================
 * 10. Segment validation
 * ======================================================= */

export function validateSnapSegment(start, end) {
  try {
    requireMatchingPoints(start, end);

    const length = calculateSnapDistance(start, end);

    if (length < SNAP_UTILS_LIMITS.minimumSegmentLength) {
      return failure(
        CODE.DEGENERATE_SEGMENT,
        "segment",
        "Segment length is below the supported minimum.",
      );
    }

    return createReport([], {
      length,
      dimensions: start.length,
    });
  } catch (error) {
    return (
      error.report ?? failure(CODE.INVALID_VECTOR, "segment", error.message)
    );
  }
}

/* =========================================================
 * 11. Point-to-segment projection
 * ======================================================= */

export function projectSnapPointToSegment(point, start, end) {
  requireValid(validateSnapSegment(start, end), "Invalid projection segment.");

  requireMatchingPoints(point, start);

  const segment = subtract(end, start);

  const relative = subtract(point, start);

  const denominator = dot(segment, segment);

  const rawParameter = dot(relative, segment) / denominator;

  const parameter = clamp(rawParameter, 0, 1);

  const nearestPoint = freezePoint(add(start, multiply(segment, parameter)));

  const distance = calculateSnapDistance(point, nearestPoint);

  return deepFreeze({
    point: nearestPoint,

    parameter,
    rawParameter,

    distance,
    distanceSquared: distance * distance,

    clamped: rawParameter < 0 || rawParameter > 1,

    onFiniteSegment: rawParameter >= 0 && rawParameter <= 1,

    atEndpoint: parameter === 0 || parameter === 1,

    lengthUnit: "mm",

    candidateApplied: false,
  });
}

export function calculateNearestSegmentPoint(point, start, end) {
  return projectSnapPointToSegment(point, start, end).point;
}

export function calculatePointToSegmentDistance(point, start, end) {
  return projectSnapPointToSegment(point, start, end).distance;
}

/* =========================================================
 * 12. Perpendicular projection
 * ======================================================= */

export function calculatePerpendicularPoint(point, start, end) {
  const projection = projectSnapPointToSegment(point, start, end);

  if (!projection.onFiniteSegment) {
    return createReport(
      [
        createSnapIssue(
          CODE.INVALID_PROJECTION,
          "projection",
          "Perpendicular foot lies outside the finite segment.",
        ),
      ],
      {
        point: null,
      },
    );
  }

  if (projection.distance <= ZERO_TOLERANCE) {
    return createReport(
      [
        createSnapIssue(
          CODE.DEGENERATE_GEOMETRY,
          "projection",
          "Zero-length perpendicular reference is unsupported.",
        ),
      ],
      {
        point: null,
      },
    );
  }

  const segment = subtract(end, start);

  const perpendicular = subtract(point, projection.point);

  const normalizedDot =
    dot(segment, perpendicular) /
    (magnitude(segment) * magnitude(perpendicular));

  if (Math.abs(normalizedDot) > Math.sin(ANGULAR_TOLERANCE)) {
    return createReport(
      [
        createSnapIssue(
          CODE.INVALID_PROJECTION,
          "projection",
          "Projection does not satisfy perpendicular tolerance.",
        ),
      ],
      {
        point: null,
      },
    );
  }

  return createReport([], {
    point: projection.point,
    distance: projection.distance,
    parameter: projection.parameter,

    angle: HALF_PI,

    perpendicular: true,
    candidateApplied: false,
  });
}

/* =========================================================
 * 13. Bounded analytic line intersections
 * ======================================================= */

/**
 * Supported:
 * - Two finite 2D line segments.
 * - Unique crossing points.
 * - Shared endpoints.
 * - Collinear endpoint contact.
 *
 * Unsupported:
 * - Infinite line extension.
 * - Overlapping segment intervals as candidates.
 * - Cross-plane intersections.
 * - Exact CAD kernel intersections.
 */

function intersectionResult(status, details = {}) {
  return deepFreeze({
    status,

    point: null,

    firstParameter: null,
    secondParameter: null,

    unique: false,
    intersects: false,

    ...details,

    exactKernelVerified: false,
    executionEnabled: false,
    candidateApplied: false,
  });
}

export function calculateSegmentIntersection2D(
  firstStart,
  firstEnd,
  secondStart,
  secondEnd,
  { tolerance = SNAP_NUMERIC_LIMITS.intersectionTolerance } = {},
) {
  if (
    ![firstStart, firstEnd, secondStart, secondEnd].every(isSnapPoint2D) ||
    !isNumberInRange(
      tolerance,
      ZERO_TOLERANCE,
      SNAP_NUMERIC_LIMITS.intersectionTolerance,
    )
  ) {
    return intersectionResult(SNAP_INTERSECTION_STATUS.INVALID);
  }

  if (
    !validateSnapSegment(firstStart, firstEnd).valid ||
    !validateSnapSegment(secondStart, secondEnd).valid
  ) {
    return intersectionResult(SNAP_INTERSECTION_STATUS.DEGENERATE);
  }

  const r = subtract(firstEnd, firstStart);

  const s = subtract(secondEnd, secondStart);

  const difference = subtract(secondStart, firstStart);

  const firstLength = magnitude(r);
  const secondLength = magnitude(s);

  const denominator = cross2D(r, s);

  const normalizedCross = denominator / (firstLength * secondLength);

  const firstParameterTolerance = tolerance / firstLength;

  const secondParameterTolerance = tolerance / secondLength;

  if (Math.abs(normalizedCross) <= Math.sin(ANGULAR_TOLERANCE)) {
    const startDistance = Math.abs(cross2D(difference, r)) / firstLength;

    const endDistance =
      Math.abs(cross2D(subtract(secondEnd, firstStart), r)) / firstLength;

    if (startDistance > tolerance || endDistance > tolerance) {
      // Near-parallel, nonparallel segments can
      // still intersect. Do not mislabel them.
      return intersectionResult(
        denominator === 0
          ? SNAP_INTERSECTION_STATUS.PARALLEL
          : SNAP_INTERSECTION_STATUS.INDETERMINATE,
      );
    }

    const denominatorR = dot(r, r);

    const t0 = dot(difference, r) / denominatorR;

    const t1 = dot(subtract(secondEnd, firstStart), r) / denominatorR;

    const overlapStart = Math.max(0, Math.min(t0, t1));

    const overlapEnd = Math.min(1, Math.max(t0, t1));

    if (overlapEnd < overlapStart - firstParameterTolerance) {
      return intersectionResult(SNAP_INTERSECTION_STATUS.COLLINEAR_DISJOINT);
    }

    if (overlapEnd - overlapStart > firstParameterTolerance) {
      return intersectionResult(SNAP_INTERSECTION_STATUS.OVERLAPPING, {
        intersects: true,
        unique: false,
      });
    }

    const parameter = clamp((overlapStart + overlapEnd) / 2, 0, 1);

    const point = interpolateSnapPoint(firstStart, firstEnd, parameter);

    const secondProjection = projectSnapPointToSegment(
      point,
      secondStart,
      secondEnd,
    );

    if (secondProjection.distance > tolerance) {
      return intersectionResult(SNAP_INTERSECTION_STATUS.INDETERMINATE);
    }

    return intersectionResult(SNAP_INTERSECTION_STATUS.INTERSECTING, {
      point,

      firstParameter: parameter,

      secondParameter: secondProjection.parameter,

      unique: true,
      intersects: true,

      toleranceBased: true,
    });
  }

  const t = cross2D(difference, s) / denominator;

  const u = cross2D(difference, r) / denominator;

  if (
    t < -firstParameterTolerance ||
    t > 1 + firstParameterTolerance ||
    u < -secondParameterTolerance ||
    u > 1 + secondParameterTolerance
  ) {
    return intersectionResult(SNAP_INTERSECTION_STATUS.DISJOINT);
  }

  const firstParameter = clamp(t, 0, 1);
  const secondParameter = clamp(u, 0, 1);

  const firstPoint = interpolateSnapPoint(firstStart, firstEnd, firstParameter);

  const secondPoint = interpolateSnapPoint(
    secondStart,
    secondEnd,
    secondParameter,
  );

  if (calculateSnapDistance(firstPoint, secondPoint) > tolerance) {
    return intersectionResult(SNAP_INTERSECTION_STATUS.INDETERMINATE);
  }

  return intersectionResult(SNAP_INTERSECTION_STATUS.INTERSECTING, {
    point: calculateSnapMidpoint(firstPoint, secondPoint),

    firstParameter,
    secondParameter,

    unique: true,
    intersects: true,

    toleranceBased: true,
  });
}

/* =========================================================
 * 14. Sketch entity compatibility
 * ======================================================= */

export function validateSnapSketchEntity(entity) {
  const serializable = validateSnapSerializableData(entity);

  if (!serializable.valid) {
    return serializable;
  }

  const report = validateSketchEntity(entity);

  if (!report.valid) {
    return failure(
      CODE.INVALID_PAYLOAD,
      "entity",
      "Invalid canonical sketch entity.",
    );
  }

  const issues = [];

  if (entity.status !== "defined") {
    issues.push(
      createSnapIssue(
        CODE.INVALID_PAYLOAD,
        "entity.status",
        "Only defined sketch entities are supported.",
      ),
    );
  }

  if (entity.visible !== true) {
    issues.push(
      createSnapIssue(
        CODE.HIDDEN_OBJECT,
        "entity.visible",
        "Hidden sketch entities are excluded.",
      ),
    );
  }

  if (entity.executionEnabled !== false) {
    issues.push(
      createSnapIssue(
        CODE.RESTRICTED_CAPABILITY,
        "entity.executionEnabled",
        "Entity execution must remain disabled.",
      ),
    );
  }

  return createReport(issues, {
    entityType: entity.type,
    entityId: entity.id,

    descriptorVerified: issues.length === 0,

    actualWorkspaceEntityVerified: false,
  });
}

function requireSketchEntity(entity) {
  requireValid(
    validateSnapSketchEntity(entity),
    "Invalid snapping source entity.",
  );

  return entity;
}

function isEntityAllowedByMode(entity, mode, configuration) {
  const modeConfig = configuration.modes[mode];

  if (entity.locked && !configuration.objects.includeLockedObjects) {
    return false;
  }

  if (
    entity.construction &&
    (!configuration.objects.includeConstructionGeometry ||
      modeConfig.includeConstructionGeometry === false)
  ) {
    return false;
  }

  return (
    !modeConfig.supportedEntityTypes ||
    modeConfig.supportedEntityTypes.includes(entity.type)
  );
}

/* =========================================================
 * 15. Analytic arc point calculation
 * ======================================================= */

function calculateArcPoint(parameters, fraction) {
  if (!isNumberInRange(fraction, 0, 1)) {
    throw new RangeError("Invalid arc fraction.");
  }

  const direction = parameters.direction === "clockwise" ? -1 : 1;

  const angle =
    parameters.startAngle + direction * parameters.sweepAngle * fraction;

  return createSnapPoint2D(
    parameters.center[0] + Math.cos(angle) * parameters.radius,

    parameters.center[1] + Math.sin(angle) * parameters.radius,
  );
}

/* =========================================================
 * 16. Entity reference point descriptors
 * ======================================================= */

function createEntityPoint(entity, mode, role, index, point) {
  return deepFreeze({
    entityId: entity.id,
    entityRevision: entity.revision,

    sketchId: entity.sketchId,
    planeId: entity.planeId,

    entityType: entity.type,

    mode,
    role,
    index,

    point: createSnapPoint2D(...point),

    coordinateSpace: COORDINATE_SPACE.LOCAL,

    referenceOnly: true,
    candidateApplied: false,
  });
}

function validateExtractedPointBudget(points, configuration) {
  requireValid(
    validateSnapResourceBudget(
      {
        candidates: points.length,
        candidatesPerEntity: points.length,
      },
      configuration,
    ),
    "Extracted reference points exceed the configured budget.",
  );

  return deepFreeze(points);
}

/* =========================================================
 * 17. Endpoint extraction
 * ======================================================= */

export function extractSnapEndpoints(
  entity,
  configuration = SNAP_DEFAULT_CONFIG,
) {
  requireConfiguration(configuration);
  requireSketchEntity(entity);

  const mode = SNAP_MODE.ENDPOINT;

  if (!isEntityAllowedByMode(entity, mode, configuration)) {
    return Object.freeze([]);
  }

  const parameters = entity.parameters;
  const points = [];

  const append = (role, index, point) => {
    points.push(createEntityPoint(entity, mode, role, index, point));
  };

  switch (entity.type) {
    case SKETCH_ENTITY_TYPE.LINE:
      append("start", 0, parameters.start);
      append("end", 1, parameters.end);
      break;

    case SKETCH_ENTITY_TYPE.POLYLINE:
      parameters.points.forEach((point, index) =>
        append("vertex", index, point),
      );
      break;

    case SKETCH_ENTITY_TYPE.ARC:
      append("start", 0, calculateArcPoint(parameters, 0));

      append("end", 1, calculateArcPoint(parameters, 1));
      break;

    case SKETCH_ENTITY_TYPE.SPLINE: {
      if (parameters.closed) {
        break;
      }

      const supportedBasis =
        parameters.basis === "catmull-rom" &&
        parameters.representation === "interpolation-points";

      // Unspecified or unclamped B-spline control
      // points are not assumed to be curve endpoints.
      if (!supportedBasis) {
        break;
      }

      const lastIndex = parameters.points.length - 1;

      append("start", 0, parameters.points[0]);

      append("end", lastIndex, parameters.points[lastIndex]);

      break;
    }

    default:
      break;
  }

  return validateExtractedPointBudget(points, configuration);
}

/* =========================================================
 * 18. Midpoint extraction
 * ======================================================= */

export function extractSnapMidpoints(
  entity,
  configuration = SNAP_DEFAULT_CONFIG,
) {
  requireConfiguration(configuration);
  requireSketchEntity(entity);

  const mode = SNAP_MODE.MIDPOINT;

  if (!isEntityAllowedByMode(entity, mode, configuration)) {
    return Object.freeze([]);
  }

  const parameters = entity.parameters;
  const points = [];

  const append = (index, point) => {
    points.push(createEntityPoint(entity, mode, "midpoint", index, point));
  };

  switch (entity.type) {
    case SKETCH_ENTITY_TYPE.LINE:
      append(0, calculateSnapMidpoint(parameters.start, parameters.end));
      break;

    case SKETCH_ENTITY_TYPE.POLYLINE: {
      const vertices = parameters.points;

      for (let index = 0; index < vertices.length - 1; index += 1) {
        append(
          index,
          calculateSnapMidpoint(vertices[index], vertices[index + 1]),
        );
      }

      if (parameters.closed) {
        append(
          vertices.length - 1,
          calculateSnapMidpoint(vertices[vertices.length - 1], vertices[0]),
        );
      }

      break;
    }

    case SKETCH_ENTITY_TYPE.ARC:
      // Angular midpoint, not chord midpoint.
      append(0, calculateArcPoint(parameters, 0.5));
      break;

    default:
      break;
  }

  return validateExtractedPointBudget(points, configuration);
}

/* =========================================================
 * 19. Center extraction
 * ======================================================= */

export function extractSnapCenters(
  entity,
  configuration = SNAP_DEFAULT_CONFIG,
) {
  requireConfiguration(configuration);
  requireSketchEntity(entity);

  const mode = SNAP_MODE.CENTER;

  if (!isEntityAllowedByMode(entity, mode, configuration)) {
    return Object.freeze([]);
  }

  if (
    ![
      SKETCH_ENTITY_TYPE.CIRCLE,
      SKETCH_ENTITY_TYPE.ARC,
      SKETCH_ENTITY_TYPE.ELLIPSE,
    ].includes(entity.type)
  ) {
    return Object.freeze([]);
  }

  return validateExtractedPointBudget(
    [createEntityPoint(entity, mode, "center", 0, entity.parameters.center)],
    configuration,
  );
}

/* =========================================================
 * 20. Screen and world distance descriptors
 * ======================================================= */

/**
 * Screen coordinates use CSS pixels.
 * Screen points are not millimeter coordinates.
 */

export function isSnapScreenPoint(point) {
  return (
    Array.isArray(point) &&
    point.length === 2 &&
    Array.from(
      { length: 2 },
      (_, index) =>
        Object.hasOwn(point, index) &&
        isNumberInRange(point[index], -1000000, 1000000),
    ).every(Boolean)
  );
}

export function calculateSnapPixelDistance(first, second) {
  if (!isSnapScreenPoint(first) || !isSnapScreenPoint(second)) {
    throw new RangeError("Invalid CSS-pixel coordinates.");
  }

  return Math.hypot(first[0] - second[0], first[1] - second[1]);
}

export function validateSnapProjectionDescriptor(projection) {
  const serializable = validateSnapSerializableData(projection);

  if (!serializable.valid) {
    return serializable;
  }

  const keys = [
    "screenPoint",
    "viewportId",
    "viewportRevision",
    "behindCamera",
    "insideViewport",
    "projectionVerified",
    "unit",
  ];

  if (!hasExactKeys(projection, keys)) {
    return failure(
      CODE.INVALID_PROJECTION,
      "projection",
      "Invalid viewport projection descriptor.",
    );
  }

  const valid =
    isSnapScreenPoint(projection.screenPoint) &&
    isSnapIdentifier(projection.viewportId) &&
    isRevision(projection.viewportRevision) &&
    projection.behindCamera === false &&
    projection.insideViewport === true &&
    projection.projectionVerified === true &&
    projection.unit === "css-px";

  return valid
    ? createReport([], {
        metadataCompatible: true,
        actualViewportVerified: false,
      })
    : failure(
        CODE.INVALID_PROJECTION,
        "projection",
        "Projection metadata is invalid or unverified.",
      );
}

/* =========================================================
 * 21. Tolerance evaluation
 * ======================================================= */

export function evaluateSnapTolerance(
  { pixelDistance = null, worldDistance = null } = {},
  configuration = SNAP_DEFAULT_CONFIG,
) {
  requireConfiguration(configuration);

  const tolerance = configuration.tolerances;

  const pixelValid =
    pixelDistance === null ||
    (isFiniteNumber(pixelDistance) && pixelDistance >= 0);

  const worldValid =
    worldDistance === null ||
    (isFiniteNumber(worldDistance) && worldDistance >= 0);

  if (!pixelValid || !worldValid) {
    return createReport(
      [
        createSnapIssue(
          CODE.INVALID_NUMBER,
          "distance",
          "Distances must be finite and nonnegative.",
        ),
      ],
      {
        eligible: false,
      },
    );
  }

  const pixelPassed =
    pixelDistance !== null && pixelDistance <= tolerance.pixelTolerance;

  const worldPassed =
    worldDistance !== null && worldDistance <= tolerance.worldTolerance;

  let eligible = false;

  switch (tolerance.mode) {
    case SNAP_TOLERANCE_MODE.PIXEL:
      eligible = pixelPassed;
      break;

    case SNAP_TOLERANCE_MODE.WORLD:
      eligible = worldPassed;
      break;

    case SNAP_TOLERANCE_MODE.HYBRID:
      eligible = pixelPassed && worldPassed;
      break;

    default:
      eligible = false;
  }

  // Search distance remains a separate world-space
  // safety limit in every tolerance mode.
  const withinSearchDistance =
    worldDistance !== null &&
    worldDistance <= configuration.search.maximumSearchDistance;

  eligible = eligible && withinSearchDistance;

  return createReport([], {
    eligible,

    toleranceMode: tolerance.mode,

    pixelDistance,
    worldDistance,

    pixelPassed,
    worldPassed,
    withinSearchDistance,

    pixelTolerance: tolerance.pixelTolerance,
    worldTolerance: tolerance.worldTolerance,

    automaticApplicationEnabled: false,
  });
}

/* =========================================================
 * 22. Revision-context descriptors
 * ======================================================= */

const REVISION_CONTEXT_KEYS = Object.freeze([
  "workspaceId",
  "workspaceRevision",

  "sketchId",
  "sketchRevision",

  "planeId",
  "planeRevision",

  "viewportId",
  "viewportRevision",

  "configurationRevision",
]);

export function validateSnapRevisionContext(context) {
  const serializable = validateSnapSerializableData(context);

  if (!serializable.valid) {
    return serializable;
  }

  if (!hasExactKeys(context, REVISION_CONTEXT_KEYS)) {
    return failure(
      CODE.INVALID_PAYLOAD,
      "context",
      "Invalid revision-context shape.",
    );
  }

  const issues = [];

  for (const key of ["workspaceId", "sketchId", "planeId", "viewportId"]) {
    if (!isSnapIdentifier(context[key])) {
      issues.push(
        createSnapIssue(
          CODE.INVALID_IDENTIFIER,
          `context.${key}`,
          "Valid identifier required.",
        ),
      );
    }
  }

  for (const key of [
    "workspaceRevision",
    "sketchRevision",
    "planeRevision",
    "viewportRevision",
    "configurationRevision",
  ]) {
    if (!isRevision(context[key])) {
      issues.push(
        createSnapIssue(
          CODE.INVALID_REVISION,
          `context.${key}`,
          "Valid nonnegative revision required.",
        ),
      );
    }
  }

  return createReport(issues);
}

export function createSnapRevisionContext(input) {
  requireValid(
    validateSnapRevisionContext(input),
    "Invalid snapping revision context.",
  );

  return immutableCopy(input);
}

export function validateSnapRevisionCompatibility(expected, current) {
  const issues = [
    ...validateSnapRevisionContext(expected).issues,
    ...validateSnapRevisionContext(current).issues,
  ];

  if (issues.length > 0) {
    return createReport(issues);
  }

  const checks = [
    ["workspaceId", "workspaceRevision", CODE.STALE_WORKSPACE_REVISION],
    ["sketchId", "sketchRevision", CODE.STALE_SKETCH_REVISION],
    ["planeId", "planeRevision", CODE.STALE_PLANE_REVISION],
    ["viewportId", "viewportRevision", CODE.STALE_VIEWPORT_REVISION],
  ];

  for (const [idKey, revisionKey, code] of checks) {
    if (
      expected[idKey] !== current[idKey] ||
      expected[revisionKey] !== current[revisionKey]
    ) {
      issues.push(
        createSnapIssue(
          code,
          `context.${revisionKey}`,
          "Identifier or revision has changed.",
        ),
      );
    }
  }

  if (expected.configurationRevision !== current.configurationRevision) {
    issues.push(
      createSnapIssue(
        CODE.STALE_CONFIGURATION,
        "context.configurationRevision",
        "Snapping configuration revision has changed.",
      ),
    );
  }

  return createReport(issues, {
    revisionCompatible: issues.length === 0,
    actualStoreVerified: false,
  });
}

/* =========================================================
 * 23. Candidate source validation
 * ======================================================= */

const SOURCE_KEYS = Object.freeze([
  "entityId",
  "entityRevision",
  "role",
  "index",
]);

function validateCandidateSource(source) {
  if (!hasExactKeys(source, SOURCE_KEYS)) {
    return false;
  }

  return (
    isSnapIdentifier(source.entityId) &&
    isRevision(source.entityRevision) &&
    typeof source.role === "string" &&
    /^[a-z][a-z0-9-]{0,31}$/.test(source.role) &&
    (source.index === null ||
      (Number.isSafeInteger(source.index) &&
        source.index >= 0 &&
        source.index < SNAP_UTILS_LIMITS.maximumPointsPerEntity))
  );
}

/* =========================================================
 * 24. Immutable candidate contracts
 * ======================================================= */

const CANDIDATE_KEYS = Object.freeze([
  "id",
  "contractVersion",
  "kind",
  "mode",
  "status",

  "localPoint",
  "worldPoint",

  "angle",
  "angularDistance",

  "sources",
  "context",

  "pixelDistance",
  "worldDistance",

  "projection",

  "lengthUnit",
  "angleUnit",

  "executionEnabled",
  "candidateApplied",
  "exactGeometry",
]);

export function validateSnapCandidate(candidate) {
  const serializable = validateSnapSerializableData(candidate);

  if (!serializable.valid) {
    return serializable;
  }

  if (!hasExactKeys(candidate, CANDIDATE_KEYS)) {
    return failure(
      CODE.INVALID_CANDIDATE,
      "candidate",
      "Invalid snapping candidate shape.",
    );
  }

  const issues = [];

  if (!isSnapIdentifier(candidate.id)) {
    issues.push(
      createSnapIssue(
        CODE.INVALID_IDENTIFIER,
        "candidate.id",
        "Valid candidate identifier required.",
      ),
    );
  }

  if (candidate.contractVersion !== SNAP_UTILS_CONTRACT_VERSION) {
    issues.push(
      createSnapIssue(
        CODE.CONFIGURATION_MISMATCH,
        "candidate.contractVersion",
        "Unsupported candidate contract version.",
      ),
    );
  }

  if (!SNAP_SUPPORTED_MODES.includes(candidate.mode)) {
    issues.push(
      createSnapIssue(
        CODE.UNSUPPORTED_SNAP_MODE,
        "candidate.mode",
        "Unsupported snapping mode.",
      ),
    );
  }

  if (candidate.status !== SNAP_CANDIDATE_STATUS.PROPOSED) {
    issues.push(
      createSnapIssue(
        CODE.INVALID_CANDIDATE,
        "candidate.status",
        "Only proposed candidates are supported.",
      ),
    );
  }

  const angular = candidate.mode === SNAP_MODE.ANGLE;

  const expectedKind = angular
    ? SNAP_CANDIDATE_KIND.ANGULAR
    : SNAP_CANDIDATE_KIND.POINT;

  if (candidate.kind !== expectedKind) {
    issues.push(
      createSnapIssue(
        CODE.INVALID_CANDIDATE,
        "candidate.kind",
        "Candidate kind does not match its mode.",
      ),
    );
  }

  issues.push(
    ...validateSnapPoint2D(candidate.localPoint).issues,

    ...validateSnapPoint3D(candidate.worldPoint).issues,

    ...validateSnapRevisionContext(candidate.context).issues,
  );

  if (angular) {
    if (
      !isFiniteNumber(candidate.angle) ||
      candidate.angle < 0 ||
      candidate.angle >= TWO_PI ||
      !isNumberInRange(candidate.angularDistance, 0, Math.PI)
    ) {
      issues.push(
        createSnapIssue(
          CODE.INVALID_NUMBER,
          "candidate.angle",
          "Invalid angular candidate values.",
        ),
      );
    }
  } else if (candidate.angle !== null || candidate.angularDistance !== null) {
    issues.push(
      createSnapIssue(
        CODE.INVALID_CANDIDATE,
        "candidate.angle",
        "Point candidates cannot contain angular ranking values.",
      ),
    );
  }

  if (!Array.isArray(candidate.sources) || candidate.sources.length > 2) {
    issues.push(
      createSnapIssue(
        CODE.INVALID_REFERENCE,
        "candidate.sources",
        "A candidate may reference at most two source entities.",
      ),
    );
  } else {
    const sourceKeys = new Set();

    for (const source of candidate.sources) {
      if (!validateCandidateSource(source)) {
        issues.push(
          createSnapIssue(
            CODE.INVALID_REFERENCE,
            "candidate.sources",
            "Invalid source reference.",
          ),
        );

        continue;
      }

      const key = JSON.stringify([source.entityId, source.role, source.index]);

      if (sourceKeys.has(key)) {
        issues.push(
          createSnapIssue(
            CODE.DUPLICATE_IDENTIFIER,
            "candidate.sources",
            "Duplicate source reference.",
          ),
        );
      }

      sourceKeys.add(key);
    }

    const expectedSources =
      candidate.mode === SNAP_MODE.GRID || angular
        ? 0
        : candidate.mode === SNAP_MODE.INTERSECTION
          ? 2
          : 1;

    if (candidate.sources.length !== expectedSources) {
      issues.push(
        createSnapIssue(
          CODE.INVALID_REFERENCE,
          "candidate.sources",
          "Source count does not match the candidate mode.",
        ),
      );
    }

    if (
      candidate.mode === SNAP_MODE.INTERSECTION &&
      candidate.sources.length === 2 &&
      candidate.sources[0]?.entityId === candidate.sources[1]?.entityId
    ) {
      issues.push(
        createSnapIssue(
          CODE.INVALID_REFERENCE,
          "candidate.sources",
          "Self-intersection candidates are unsupported.",
        ),
      );
    }
  }

  for (const key of ["pixelDistance", "worldDistance"]) {
    const value = candidate[key];

    if (value !== null && (!isFiniteNumber(value) || value < 0)) {
      issues.push(
        createSnapIssue(
          CODE.INVALID_NUMBER,
          `candidate.${key}`,
          "Distance must be finite and nonnegative.",
        ),
      );
    }
  }

  if (candidate.worldDistance === null) {
    issues.push(
      createSnapIssue(
        CODE.INVALID_NUMBER,
        "candidate.worldDistance",
        "World distance is required for bounded search validation.",
      ),
    );
  }

  if (candidate.projection !== null) {
    issues.push(
      ...validateSnapProjectionDescriptor(candidate.projection).issues,
    );

    if (
      candidate.projection?.viewportId !== candidate.context?.viewportId ||
      candidate.projection?.viewportRevision !==
        candidate.context?.viewportRevision
    ) {
      issues.push(
        createSnapIssue(
          CODE.STALE_VIEWPORT_REVISION,
          "candidate.projection",
          "Projection and candidate viewport revisions differ.",
        ),
      );
    }
  }

  if (candidate.pixelDistance !== null && candidate.projection === null) {
    issues.push(
      createSnapIssue(
        CODE.INVALID_PROJECTION,
        "candidate.projection",
        "Pixel distance requires projection metadata.",
      ),
    );
  }

  if (candidate.lengthUnit !== "mm" || candidate.angleUnit !== "rad") {
    issues.push(
      createSnapIssue(
        CODE.CONFIGURATION_MISMATCH,
        "candidate.units",
        "Candidate units must be millimeters and radians.",
      ),
    );
  }

  if (
    candidate.executionEnabled !== false ||
    candidate.candidateApplied !== false ||
    candidate.exactGeometry !== false
  ) {
    issues.push(
      createSnapIssue(
        CODE.RESTRICTED_CAPABILITY,
        "candidate",
        "Candidate execution and exact geometry must remain disabled.",
      ),
    );
  }

  return createReport(issues, {
    descriptorOnly: true,
    semanticGeometryVerified: false,
    actualViewportVerified: false,
  });
}

/* =========================================================
 * 25. Safe candidate factories
 * ======================================================= */

const CANDIDATE_INPUT_KEYS = Object.freeze([
  "id",
  "mode",
  "localPoint",
  "worldPoint",
  "angle",
  "angularDistance",
  "sources",
  "context",
  "pixelDistance",
  "worldDistance",
  "projection",
]);

export function createSnapCandidate(input) {
  requireValid(validateSnapSerializableData(input), "Invalid candidate input.");

  if (
    !isPlainObject(input) ||
    Object.keys(input).some((key) => !CANDIDATE_INPUT_KEYS.includes(key))
  ) {
    throw new SnapUtilityError(
      "Unsupported candidate input.",
      failure(
        CODE.INVALID_CANDIDATE,
        "input",
        "Candidate contains unknown or restricted fields.",
      ),
    );
  }

  const angular = input.mode === SNAP_MODE.ANGLE;

  const candidate = {
    id: input.id,

    contractVersion: SNAP_UTILS_CONTRACT_VERSION,

    kind: angular ? SNAP_CANDIDATE_KIND.ANGULAR : SNAP_CANDIDATE_KIND.POINT,

    mode: input.mode,

    status: SNAP_CANDIDATE_STATUS.PROPOSED,

    localPoint: input.localPoint,
    worldPoint: input.worldPoint,

    angle: input.angle ?? null,

    angularDistance: input.angularDistance ?? null,

    sources: input.sources ?? [],

    context: input.context,

    pixelDistance: input.pixelDistance ?? null,

    worldDistance: input.worldDistance ?? null,

    projection: input.projection ?? null,

    lengthUnit: "mm",
    angleUnit: "rad",

    executionEnabled: false,
    candidateApplied: false,
    exactGeometry: false,
  };

  requireValid(
    validateSnapCandidate(candidate),
    "Candidate validation failed.",
  );

  return immutableCopy(candidate);
}

export function tryCreateSnapCandidate(input) {
  try {
    return deepFreeze({
      ok: true,

      value: createSnapCandidate(input),

      issues: [],

      executionEnabled: false,
    });
  } catch (error) {
    return deepFreeze({
      ok: false,
      value: null,

      issues: error.issues ?? [
        createSnapIssue(CODE.INVALID_CANDIDATE, "input", error.message),
      ],

      executionEnabled: false,
    });
  }
}

/* =========================================================
 * 26. Candidate coordinate consistency
 * ======================================================= */

export function validateSnapCandidateCoordinates(candidate, coordinateContext) {
  const issues = [
    ...validateSnapCandidate(candidate).issues,

    ...validateSnapCoordinateContext(coordinateContext).issues,
  ];

  if (issues.length > 0) {
    return createReport(issues);
  }

  if (
    candidate.context.planeId !== coordinateContext.plane.id ||
    candidate.context.planeRevision !== coordinateContext.planeRevision
  ) {
    return failure(
      CODE.STALE_PLANE_REVISION,
      "candidate.context",
      "Candidate plane identity or revision is stale.",
    );
  }

  try {
    const expectedWorld = snapLocalToWorld(
      candidate.localPoint,
      coordinateContext.plane,
    );

    if (
      !areSnapPointsEqual(expectedWorld, candidate.worldPoint, LINEAR_TOLERANCE)
    ) {
      issues.push(
        createSnapIssue(
          CODE.CONFIGURATION_MISMATCH,
          "candidate.worldPoint",
          "Local and world coordinates do not represent the same point.",
        ),
      );
    }
  } catch (error) {
    issues.push(
      createSnapIssue(
        CODE.INVALID_VECTOR,
        "candidate.worldPoint",
        error.message,
      ),
    );
  }

  return createReport(issues, {
    coordinateCompatible: issues.length === 0,

    actualTransformVerified: false,
  });
}

/* =========================================================
 * 27. Candidate source revision validation
 * ======================================================= */

export function validateSnapCandidateSources(
  candidate,
  references,
  configuration = SNAP_DEFAULT_CONFIG,
) {
  requireConfiguration(configuration);

  const candidateReport = validateSnapCandidate(candidate);

  if (!candidateReport.valid) {
    return candidateReport;
  }

  const serializable = validateSnapSerializableData(references);

  if (!serializable.valid) {
    return serializable;
  }

  if (
    !Array.isArray(references) ||
    references.length !== candidate.sources.length
  ) {
    return failure(
      CODE.INVALID_REFERENCE,
      "references",
      "Supply exactly the candidate's referenced entities.",
    );
  }

  const issues = [];
  const referenceMap = new Map();

  for (const reference of references) {
    const policy = validateSnapReferencePolicy(reference, configuration);

    issues.push(...policy.issues);

    if (!isPlainObject(reference) || !isSnapIdentifier(reference.id)) {
      continue;
    }

    if (referenceMap.has(reference.id)) {
      issues.push(
        createSnapIssue(
          CODE.DUPLICATE_IDENTIFIER,
          "references",
          "Duplicate source entity identifier.",
        ),
      );
    }

    referenceMap.set(reference.id, reference);
  }

  for (const source of candidate.sources) {
    const reference = referenceMap.get(source.entityId);

    if (!reference) {
      issues.push(
        createSnapIssue(
          CODE.INVALID_REFERENCE,
          "candidate.sources",
          "Candidate source entity is missing.",
        ),
      );

      continue;
    }

    if (reference.revision !== source.entityRevision) {
      issues.push(
        createSnapIssue(
          CODE.STALE_ENTITY_REVISION,
          "candidate.sources",
          "Candidate source entity revision has changed.",
        ),
      );
    }

    if (
      reference.planeId !== candidate.context.planeId ||
      reference.activePlaneId !== candidate.context.planeId ||
      reference.sketchId !== candidate.context.sketchId ||
      reference.activeSketchId !== candidate.context.sketchId
    ) {
      issues.push(
        createSnapIssue(
          CODE.INVALID_REFERENCE,
          "candidate.sources",
          "Source belongs to a different plane or sketch.",
        ),
      );
    }
  }

  return createReport(issues, {
    sourceMetadataCompatible: issues.length === 0,

    actualSourceGeometryVerified: false,
  });
}

/* =========================================================
 * 28. Candidate distance consistency
 * ======================================================= */

export function validateSnapCandidateDistances(
  candidate,
  { pointerWorldPoint, pointerProjection = null } = {},
) {
  const report = validateSnapCandidate(candidate);

  if (!report.valid) {
    return report;
  }

  if (!isSnapPoint3D(pointerWorldPoint)) {
    return failure(
      CODE.INVALID_VECTOR,
      "pointerWorldPoint",
      "A valid world-space pointer point is required.",
    );
  }

  const issues = [];

  const actualWorldDistance = calculateSnapDistance(
    pointerWorldPoint,
    candidate.worldPoint,
  );

  if (
    Math.abs(actualWorldDistance - candidate.worldDistance) > LINEAR_TOLERANCE
  ) {
    issues.push(
      createSnapIssue(
        CODE.CONFIGURATION_MISMATCH,
        "candidate.worldDistance",
        "Candidate world distance is inconsistent.",
      ),
    );
  }

  let actualPixelDistance = null;

  if (candidate.pixelDistance !== null) {
    const projectionReport =
      validateSnapProjectionDescriptor(pointerProjection);

    issues.push(...projectionReport.issues);

    if (projectionReport.valid) {
      if (
        pointerProjection.viewportId !== candidate.context.viewportId ||
        pointerProjection.viewportRevision !==
          candidate.context.viewportRevision
      ) {
        issues.push(
          createSnapIssue(
            CODE.STALE_VIEWPORT_REVISION,
            "pointerProjection",
            "Pointer projection is stale.",
          ),
        );
      } else {
        actualPixelDistance = calculateSnapPixelDistance(
          pointerProjection.screenPoint,
          candidate.projection.screenPoint,
        );

        if (Math.abs(actualPixelDistance - candidate.pixelDistance) > 1e-6) {
          issues.push(
            createSnapIssue(
              CODE.CONFIGURATION_MISMATCH,
              "candidate.pixelDistance",
              "Candidate pixel distance is inconsistent.",
            ),
          );
        }
      }
    }
  }

  return createReport(issues, {
    actualWorldDistance,
    actualPixelDistance,

    distanceMetadataCompatible: issues.length === 0,

    actualProjectionVerified: false,
  });
}

/* =========================================================
 * 29. Candidate eligibility validation
 * ======================================================= */

/**
 * Eligibility is structural and mathematical only.
 *
 * A valid result does not authorize snapping.
 * Source geometry and actual viewport integration
 * remain unverified.
 */

export function validateSnapCandidateEligibility(
  candidate,
  {
    currentContext,
    coordinateContext,
    references = [],
    pointerWorldPoint,
    pointerProjection = null,
  } = {},
  configuration = SNAP_DEFAULT_CONFIG,
) {
  requireConfiguration(configuration);

  const descriptor = validateSnapCandidate(candidate);

  if (!descriptor.valid) {
    return createReport(descriptor.issues, {
      eligible: false,
    });
  }

  const issues = [
    ...validateSnapRevisionCompatibility(candidate.context, currentContext)
      .issues,

    ...validateSnapCandidateCoordinates(candidate, coordinateContext).issues,

    ...validateSnapCandidateSources(candidate, references, configuration)
      .issues,

    ...validateSnapCandidateDistances(candidate, {
      pointerWorldPoint,
      pointerProjection,
    }).issues,
  ];

  if (
    !configuration.interaction.defaultRequestedEnabled ||
    !configuration.interaction.requestedModes.includes(candidate.mode)
  ) {
    issues.push(
      createSnapIssue(
        CODE.EXECUTION_DISABLED,
        "candidate.mode",
        "Candidate mode is not requested.",
      ),
    );
  }

  const tolerance = evaluateSnapTolerance(
    {
      pixelDistance: candidate.pixelDistance,

      worldDistance: candidate.worldDistance,
    },
    configuration,
  );

  issues.push(...tolerance.issues);

  if (!tolerance.eligible) {
    issues.push(
      createSnapIssue(
        CODE.CANDIDATE_OUTSIDE_TOLERANCE,
        "candidate.distance",
        "Candidate lies outside the configured tolerance or search distance.",
      ),
    );
  }

  // Angular semantics require the original reference
  // direction and displacement contract. Those are
  // not included in this candidate schema.
  if (candidate.kind === SNAP_CANDIDATE_KIND.ANGULAR) {
    issues.push(
      createSnapIssue(
        CODE.UNVERIFIED_INTEGRATION,
        "candidate.angle",
        "Angular candidate eligibility requires a verified directional reference adapter.",
      ),
    );
  }

  return createReport(issues, {
    eligible: issues.length === 0,

    toleranceEligible: tolerance.eligible,

    semanticGeometryVerified: false,
    runtimeIntegrationVerified: false,

    candidateApplied: false,
  });
}

/* =========================================================
 * 30. Bounded candidate collection validation
 * ======================================================= */

export function validateSnapCandidateCollection(
  candidates,
  configuration = SNAP_DEFAULT_CONFIG,
) {
  requireConfiguration(configuration);

  if (!Array.isArray(candidates)) {
    return failure(
      CODE.INVALID_TYPE,
      "candidates",
      "Candidate collection must be an array.",
    );
  }

  if (candidates.length > configuration.search.maximumCandidates) {
    return failure(
      CODE.RESOURCE_LIMIT_EXCEEDED,
      "candidates",
      "Candidate collection exceeds its configured limit.",
    );
  }

  const serializable = validateSnapSerializableData(candidates);

  if (!serializable.valid) {
    return serializable;
  }

  const issues = [];
  const identifiers = new Set();
  const sourceCounts = new Map();

  for (let index = 0; index < candidates.length; index += 1) {
    const candidate = candidates[index];

    const report = validateSnapCandidate(candidate);

    if (!report.valid) {
      for (const issue of report.issues) {
        issues.push(
          createSnapIssue(
            issue.code,
            `candidates[${index}].${issue.path}`,
            issue.message,
          ),
        );
      }

      if (issues.length >= MAX_ISSUES) {
        break;
      }

      continue;
    }

    if (identifiers.has(candidate.id)) {
      issues.push(
        createSnapIssue(
          CODE.DUPLICATE_IDENTIFIER,
          `candidates[${index}].id`,
          "Duplicate candidate identifier.",
        ),
      );
    }

    identifiers.add(candidate.id);

    const entityIds = new Set(
      candidate.sources.map((source) => source.entityId),
    );

    for (const entityId of entityIds) {
      const count = (sourceCounts.get(entityId) ?? 0) + 1;

      sourceCounts.set(entityId, count);

      if (count > configuration.search.maximumCandidatesPerEntity) {
        issues.push(
          createSnapIssue(
            CODE.RESOURCE_LIMIT_EXCEEDED,
            `candidates[${index}].sources`,
            "Per-entity candidate budget exceeded.",
          ),
        );
      }
    }

    if (index > 0 && !dataEqual(candidate.context, candidates[0]?.context)) {
      issues.push(
        createSnapIssue(
          CODE.STALE_WORKSPACE_REVISION,
          `candidates[${index}].context`,
          "Candidates belong to different revision contexts.",
        ),
      );
    }

    if (issues.length >= MAX_ISSUES) {
      break;
    }
  }

  return createReport(issues, {
    candidateCount: candidates.length,

    uniqueIdentifierCount: identifiers.size,

    complete: issues.length < MAX_ISSUES,

    collectionAccepted: issues.length === 0,

    searchExecuted: false,
  });
}

/* =========================================================
 * 31. Duplicate candidate detection
 * ======================================================= */

/**
 * Detects coincident point candidates in the same
 * revision context.
 *
 * Uses bounded spatial buckets instead of comparing
 * every candidate with every other candidate.
 *
 * Does not merge or remove candidates automatically.
 */

export function findDuplicateSnapCandidates(
  candidates,
  configuration = SNAP_DEFAULT_CONFIG,
) {
  requireValid(
    validateSnapCandidateCollection(candidates, configuration),
    "Invalid candidate collection.",
  );

  const tolerance = configuration.tolerances.duplicateCandidateTolerance;

  const buckets = new Map();
  const duplicates = [];

  const maximumPairs = configuration.search.maximumIntersectionPairChecks;

  let pairChecks = 0;

  for (let index = 0; index < candidates.length; index += 1) {
    const candidate = candidates[index];

    // Angular candidates use a separate contract.
    if (candidate.kind !== SNAP_CANDIDATE_KIND.POINT) {
      continue;
    }

    const [x, y, z] = candidate.worldPoint;

    const cell = [
      Math.floor(x / tolerance),
      Math.floor(y / tolerance),
      Math.floor(z / tolerance),
    ];

    for (let dx = -1; dx <= 1; dx += 1) {
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dz = -1; dz <= 1; dz += 1) {
          const key = [cell[0] + dx, cell[1] + dy, cell[2] + dz].join(":");

          const nearby = buckets.get(key) ?? [];

          for (const previousIndex of nearby) {
            pairChecks += 1;

            if (pairChecks > maximumPairs) {
              return createReport(
                [
                  createSnapIssue(
                    CODE.RESOURCE_LIMIT_EXCEEDED,
                    "duplicates",
                    "Duplicate comparison budget exceeded.",
                  ),
                ],
                {
                  complete: false,
                  duplicates: [],
                  pairChecks: maximumPairs,
                },
              );
            }

            const previous = candidates[previousIndex];

            if (
              areSnapPointsEqual(
                candidate.worldPoint,
                previous.worldPoint,
                tolerance,
              )
            ) {
              duplicates.push({
                firstIndex: previousIndex,
                duplicateIndex: index,

                firstCandidateId: previous.id,

                duplicateCandidateId: candidate.id,

                sameMode: previous.mode === candidate.mode,
              });
            }
          }
        }
      }
    }

    const ownKey = cell.join(":");

    if (!buckets.has(ownKey)) {
      buckets.set(ownKey, []);
    }

    buckets.get(ownKey).push(index);
  }

  return createReport([], {
    complete: true,
    pairChecks,
    duplicates,

    duplicateCount: duplicates.length,

    candidatesRemoved: false,
  });
}

/* =========================================================
 * 32. Deterministic candidate ranking
 * ======================================================= */

/**
 * Ranking compares supplied descriptors only.
 *
 * It does not search for candidates or choose
 * a candidate for automatic application.
 *
 * Hybrid mode ranks by CSS-pixel distance.
 * World mode ranks by millimeter distance.
 *
 * Exact finite distances are compared to maintain
 * comparator transitivity. Approximate equality is
 * handled separately by duplicate detection.
 */

function getCandidateRankingDistance(candidate, configuration) {
  const worldMode = configuration.tolerances.mode === SNAP_TOLERANCE_MODE.WORLD;

  const distance = worldMode
    ? candidate.worldDistance
    : candidate.pixelDistance;

  if (!isFiniteNumber(distance) || distance < 0) {
    throw new SnapUtilityError(
      "Candidate ranking distance is missing.",
      failure(
        CODE.INVALID_NUMBER,
        "candidate.distance",
        "Ranking requires a valid distance in the configured metric.",
      ),
    );
  }

  return distance;
}

function getSourceRankingKey(candidate) {
  return candidate.sources
    .map((source) => source.entityId)
    .sort(compareStrings)
    .join("|");
}

function createRankingRecord(candidate, configuration) {
  return {
    candidate,

    distance: getCandidateRankingDistance(candidate, configuration),

    priority: getSnapModePriority(candidate.mode, configuration),

    sourceKey: getSourceRankingKey(candidate),
  };
}

function compareRankingRecords(first, second, configuration) {
  const distanceComparison = compareNumbers(first.distance, second.distance);

  const priorityComparison = compareNumbers(first.priority, second.priority);

  const distanceFirst =
    configuration.priority.policy ===
    SNAP_PRIORITY_POLICY.DISTANCE_THEN_PRIORITY;

  const primary = distanceFirst
    ? distanceComparison || priorityComparison
    : priorityComparison || distanceComparison;

  return (
    primary ||
    compareStrings(first.sourceKey, second.sourceKey) ||
    compareStrings(first.candidate.id, second.candidate.id)
  );
}

export function compareSnapCandidates(
  first,
  second,
  configuration = SNAP_DEFAULT_CONFIG,
) {
  requireConfiguration(configuration);

  requireValid(validateSnapCandidate(first), "Invalid first candidate.");

  requireValid(validateSnapCandidate(second), "Invalid second candidate.");

  if (
    first.kind !== SNAP_CANDIDATE_KIND.POINT ||
    second.kind !== SNAP_CANDIDATE_KIND.POINT
  ) {
    throw new RangeError(
      "Angular candidates cannot participate in point ranking.",
    );
  }

  if (!dataEqual(first.context, second.context)) {
    throw new RangeError("Candidates belong to different revision contexts.");
  }

  if (first.id === second.id && !dataEqual(first, second)) {
    throw new RangeError("Conflicting duplicate candidate identifier.");
  }

  return compareRankingRecords(
    createRankingRecord(first, configuration),

    createRankingRecord(second, configuration),

    configuration,
  );
}

export function rankSnapPointCandidates(
  candidates,
  configuration = SNAP_DEFAULT_CONFIG,
) {
  requireValid(
    validateSnapCandidateCollection(candidates, configuration),
    "Invalid candidate collection.",
  );

  if (
    candidates.some((candidate) => candidate.kind !== SNAP_CANDIDATE_KIND.POINT)
  ) {
    throw new RangeError("Point ranking cannot contain angular candidates.");
  }

  const records = candidates.map((candidate) =>
    createRankingRecord(candidate, configuration),
  );

  records.sort((first, second) =>
    compareRankingRecords(first, second, configuration),
  );

  return deepFreeze({
    candidates: records.map((record) => cloneData(record.candidate)),

    candidateCount: records.length,

    rankingPolicy: configuration.priority.policy,

    distanceMetric:
      configuration.tolerances.mode === SNAP_TOLERANCE_MODE.WORLD
        ? "world-euclidean"
        : "screen-euclidean",

    selectedCandidate: null,

    candidateApplied: false,
    executionEnabled: false,
  });
}

export function compareAngularSnapCandidates(first, second) {
  requireValid(
    validateSnapCandidate(first),
    "Invalid first angular candidate.",
  );

  requireValid(
    validateSnapCandidate(second),
    "Invalid second angular candidate.",
  );

  if (
    first.kind !== SNAP_CANDIDATE_KIND.ANGULAR ||
    second.kind !== SNAP_CANDIDATE_KIND.ANGULAR
  ) {
    throw new RangeError("Angular comparison requires angular candidates.");
  }

  if (!dataEqual(first.context, second.context)) {
    throw new RangeError(
      "Angular candidates have different revision contexts.",
    );
  }

  if (first.id === second.id && !dataEqual(first, second)) {
    throw new RangeError("Conflicting angular candidate identifier.");
  }

  return (
    compareNumbers(first.angularDistance, second.angularDistance) ||
    compareStrings(first.id, second.id)
  );
}

/* =========================================================
 * 33. Resource budget utilities
 * ======================================================= */

export function validateSnapUtilityBudget(
  usage,
  configuration = SNAP_DEFAULT_CONFIG,
) {
  requireConfiguration(configuration);

  const report = validateSnapResourceBudget(usage, configuration);

  return createReport(report.issues, {
    budgetCompatible: report.valid,

    complete: report.complete === true,

    checkedResources: cloneData(report.checkedResources ?? []),

    resourceExecutionAuthorized: false,
  });
}

export function validateSnapIntersectionBudget(
  pairCount,
  configuration = SNAP_DEFAULT_CONFIG,
) {
  return validateSnapUtilityBudget(
    {
      intersectionPairChecks: pairCount,
    },
    configuration,
  );
}

/* =========================================================
 * 34. Restricted execution interface
 * ======================================================= */

export function isSnapUtilsExecutionEnabled() {
  return false;
}

export function executeSnapUtilities() {
  return deepFreeze({
    ok: false,
    status: "blocked",

    code: CODE.EXECUTION_DISABLED,

    message: "Automatic snapping execution is disabled in Phase 5.5.2.",

    candidates: [],
    selectedCandidate: null,

    executionEnabled: false,
    workspaceMutated: false,
    geometryGenerated: false,
  });
}

export function applySnapUtilityCandidate() {
  return deepFreeze({
    ok: false,
    status: "blocked",

    code: CODE.EXECUTION_DISABLED,

    candidateApplied: false,
    commandExecuted: false,
    workspaceMutated: false,
  });
}

/* =========================================================
 * 35. Isolated diagnostic fixtures
 * ======================================================= */

function createPlaneFixture(type = "XZ", origin = [0, 0, 0]) {
  const basis = BASIC_TOOLS_DEFAULT_CONFIG.coordinates.planeDefinitions[type];

  return {
    id: `plane-${type.toLowerCase()}`,
    type,

    origin: [...origin],

    u: [...basis.uAxis],
    v: [...basis.vAxis],
    normal: [...basis.normal],

    lengthUnit: "mm",
    handedness: "right",
    upAxis: "Y",
  };
}

function createCoordinateFixture(overrides = {}) {
  return {
    coordinateSpace: COORDINATE_SPACE.LOCAL,

    localFrame: "construction-plane",

    plane: createPlaneFixture(),
    planeRevision: 1,

    handedness: "right",
    upAxis: "Y",
    lengthUnit: "mm",
    angleUnit: "rad",

    ...overrides,
  };
}

function createRevisionFixture(overrides = {}) {
  return {
    workspaceId: "workspace-fixture",
    workspaceRevision: 1,

    sketchId: "sketch-fixture",
    sketchRevision: 1,

    planeId: "plane-xz",
    planeRevision: 1,

    viewportId: "viewport-fixture",
    viewportRevision: 1,

    configurationRevision: 1,

    ...overrides,
  };
}

function createProjectionFixture(screenPoint = [100, 100]) {
  return {
    screenPoint,

    viewportId: "viewport-fixture",
    viewportRevision: 1,

    behindCamera: false,
    insideViewport: true,
    projectionVerified: true,

    unit: "css-px",
  };
}

function createEntityFixture(type, parameters, overrides = {}) {
  return {
    id: `entity-${type}`,
    sketchId: "sketch-fixture",
    planeId: "plane-xz",

    type,

    contractVersion: 1,
    revision: 1,
    status: "defined",

    parameters,

    metadata: {
      name: "Fixture",
      description: "",

      createdAt: null,
      updatedAt: null,
      createdBy: null,

      source: "fixture",
    },

    constraintIds: [],

    construction: false,
    visible: true,
    locked: false,

    lengthUnit: "mm",
    angleUnit: "rad",

    executionEnabled: false,

    ...overrides,
  };
}

function createCandidateFixture(overrides = {}) {
  return createSnapCandidate({
    id: "candidate-fixture",

    mode: SNAP_MODE.GRID,

    localPoint: [1, 2],
    worldPoint: [1, 0, -2],

    sources: [],

    context: createRevisionFixture(),

    pixelDistance: 5,
    worldDistance: 0.05,

    projection: createProjectionFixture(),

    ...overrides,
  });
}

function createReferenceFixture(overrides = {}) {
  return {
    id: "entity-line",
    revision: 1,

    visible: true,
    locked: false,
    construction: false,
    selected: false,

    status: "defined",

    planeId: "plane-xz",
    activePlaneId: "plane-xz",

    sketchId: "sketch-fixture",
    activeSketchId: "sketch-fixture",

    selfReference: false,
    parentRelative: false,
    reflected: false,

    ...overrides,
  };
}

function createWorkspaceFixture() {
  return {
    coordinates: {
      handedness: "right",
      upAxis: "Y",
      lengthUnit: "mm",
      angleUnit: "rad",
    },

    constructionPlane: "XZ",
    coordinateSpace: "world",

    revision: 1,
    localFrameVerified: false,

    capabilities: Object.fromEntries(
      SNAP_RESTRICTED_CAPABILITIES.map((capability) => [capability, false]),
    ),
  };
}

/* =========================================================
 * 36. Compatibility diagnostics
 * ======================================================= */

export function inspectSnapUtilsCompatibility() {
  const checks = [];

  function check(name, callback) {
    try {
      const passed = callback() === true;

      checks.push({
        name,
        status: passed ? "passed" : "failed",
      });
    } catch (error) {
      checks.push({
        name,
        status: "failed",
        message: error.message,
      });
    }
  }

  check("snap-configuration", () => validateSnapConfig().valid);

  check("canonical-coordinate-system", () => {
    const coordinates = BASIC_TOOLS_DEFAULT_CONFIG.coordinates;

    return (
      coordinates.handedness === "right" &&
      coordinates.upAxis === "Y" &&
      coordinates.lengthUnit === "mm" &&
      coordinates.angleUnit === "rad"
    );
  });

  for (const plane of SNAP_SUPPORTED_PLANES) {
    check(
      `construction-plane-${plane}`,
      () => validateSnapPlaneDescriptor(createPlaneFixture(plane)).valid,
    );
  }

  check(
    "sketch-line-contract",
    () =>
      validateSnapSketchEntity(
        createEntityFixture(SKETCH_ENTITY_TYPE.LINE, {
          start: [0, 0],
          end: [10, 0],
        }),
      ).valid,
  );

  check(
    "workspace-metadata-contract",
    () => validateSnapWorkspaceCompatibility(createWorkspaceFixture()).valid,
  );

  check(
    "snapping-disabled",
    () =>
      isSnapExecutionEnabled() === false &&
      isSnapUtilsExecutionEnabled() === false,
  );

  check("restricted-capabilities-disabled", () =>
    BASIC_TOOLS_RESTRICTED_CAPABILITIES.every(
      (capability) => BASIC_TOOLS_DEFAULT_CONFIG.features[capability] === false,
    ),
  );

  check(
    "constraint-solver-disabled",
    () => BASIC_TOOLS_DEFAULT_CONFIG.constraints.solverEnabled === false,
  );

  check(
    "candidate-limit-compatible",
    () =>
      MAX_CANDIDATES <= BASIC_TOOLS_DEFAULT_CONFIG.snapping.maximumCandidates,
  );

  check("immutable-candidate-contract", () => {
    const candidate = createCandidateFixture();

    return (
      Object.isFrozen(candidate) &&
      Object.isFrozen(candidate.context) &&
      Object.isFrozen(candidate.localPoint) &&
      Object.isFrozen(candidate.sources)
    );
  });

  const unverifiedDependencies = [
    "sketchUtils.js",
    "line.js",
    "polyline.js",
    "circle.js",
    "arc.js",
    "ellipse.js",
    "spline.js",
    "workspaceStore.js",
    "sketchStore.js",
    "moveCommand.js",
    "rotateCommand.js",
    "scaleCommand.js",
    "mirrorCommand.js",
    "duplicateCommand.js",
    "rectangularArrayCommand.js",
    "polarArrayCommand.js",
    "viewport-projection-adapter",
    "configuration-revision-adapter",
    "object-local-transform-adapter",
    "source-geometry-semantic-validation",
    "angular-reference-adapter",
  ];

  for (const dependency of unverifiedDependencies) {
    checks.push({
      name: `integration:${dependency}`,
      status: "unverified",

      message:
        "Actual repository contract and runtime integration require verification.",
    });
  }

  const passed = checks.filter((item) => item.status === "passed").length;

  const failed = checks.filter((item) => item.status === "failed").length;

  const unverified = checks.filter(
    (item) => item.status === "unverified",
  ).length;

  return deepFreeze({
    version: SNAP_UTILS_VERSION,
    phase: SNAP_UTILS_PHASE,

    compatible: failed === 0,

    checks,

    summary: {
      total: checks.length,
      passed,
      failed,
      unverified,
    },

    runtimeIntegrationVerified: false,
    technicalAcceptanceComplete: false,

    executionEnabled: false,
  });
}

/* =========================================================
 * 37. Pure-function self-checks
 * ======================================================= */

export function runSnapUtilsSelfChecks() {
  const checks = [];

  function check(name, callback) {
    try {
      const passed = callback() === true;

      checks.push({
        name,
        passed,

        status: passed ? "passed" : "failed",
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

  function throws(callback) {
    try {
      callback();
      return false;
    } catch {
      return true;
    }
  }

  /* Coordinate checks */

  check("valid-2d-point", () => validateSnapPoint2D([1, 2]).valid);

  check("valid-3d-point", () => validateSnapPoint3D([1, 2, 3]).valid);

  check("reject-nan-coordinate", () => !validateSnapPoint2D([NaN, 0]).valid);

  check(
    "reject-infinite-coordinate",
    () => !validateSnapPoint3D([0, Infinity, 0]).valid,
  );

  check(
    "reject-excessive-coordinate",
    () => !validateSnapPoint2D([MAX_COORDINATE + 1, 0]).valid,
  );

  check("reject-sparse-point", () => !validateSnapPoint2D(new Array(2)).valid);

  check(
    "reject-object-vector",
    () => !validateSnapPoint2D({ x: 1, y: 2 }).valid,
  );

  check("immutable-point", () => Object.isFrozen(createSnapPoint2D(1, 2)));

  /* Distance and midpoint checks */

  check("2d-distance", () => calculateSnapDistance([0, 0], [3, 4]) === 5);

  check("3d-distance", () => calculateSnapDistance([0, 0, 0], [2, 3, 6]) === 7);

  check(
    "squared-distance",
    () => calculateSnapDistanceSquared([0, 0], [3, 4]) === 25,
  );

  check("2d-midpoint", () =>
    dataEqual(calculateSnapMidpoint([0, 0], [10, 6]), [5, 3]),
  );

  check("3d-midpoint", () =>
    dataEqual(calculateSnapMidpoint([0, 0, 0], [10, 6, 4]), [5, 3, 2]),
  );

  check("reject-mixed-dimensions", () =>
    throws(() => calculateSnapDistance([0, 0], [0, 0, 0])),
  );

  /* Construction-plane checks */

  for (const type of SNAP_SUPPORTED_PLANES) {
    check(`plane-roundtrip-${type}`, () => {
      const plane = createPlaneFixture(type, [10, 20, 30]);

      const local = [4, -7];

      const world = snapLocalToWorld(local, plane);

      const result = snapWorldToLocal(world, plane);

      return result.onPlane && areSnapPointsEqual(local, result.point);
    });
  }

  check("xz-negative-z-basis", () =>
    dataEqual(snapLocalToWorld([2, 3], createPlaneFixture("XZ")), [2, 0, -3]),
  );

  check(
    "off-plane-point-rejection",
    () => !validateSnapPointOnPlane([0, 5, 0], createPlaneFixture("XZ")).valid,
  );

  check("explicit-plane-projection", () => {
    const result = projectSnapPointToPlane(
      [2, 5, -3],
      createPlaneFixture("XZ"),
    );

    return dataEqual(result.worldPoint, [2, 0, -3]) && result.distance === 5;
  });

  check("reject-left-handed-plane", () => {
    const plane = createPlaneFixture();

    plane.v = [0, 0, 1];

    return !validateSnapPlaneDescriptor(plane).valid;
  });

  check(
    "reject-object-local-frame",
    () =>
      !validateSnapCoordinateContext(
        createCoordinateFixture({
          localFrame: "object-local",
        }),
      ).valid,
  );

  /* Grid checks */

  check("positive-grid-rounding", () => roundSnapGridValue(1.6, 1) === 2);

  check("negative-grid-rounding", () => roundSnapGridValue(-1.6, 1) === -2);

  check("positive-half-grid-tie", () => roundSnapGridValue(0.5, 1) === 1);

  check("negative-half-grid-tie", () => roundSnapGridValue(-0.5, 1) === -1);

  check(
    "negative-decimal-grid-tie",
    () => Math.abs(roundSnapGridValue(-0.15, 0.1) + 0.2) <= LINEAR_TOLERANCE,
  );

  check("custom-grid-origin", () => roundSnapGridValue(4.6, 2, 1) === 5);

  check("reject-zero-grid-increment", () =>
    throws(() => roundSnapGridValue(1, 0)),
  );

  check("reject-negative-grid-increment", () =>
    throws(() => roundSnapGridValue(1, -1)),
  );

  check(
    "grid-normalizes-negative-zero",
    () => !Object.is(roundSnapGridValue(-0.1, 1), -0),
  );

  check("grid-on-xz-plane", () => {
    const result = calculateGridPointOnPlane(
      [1.6, 0, -2.4],
      createPlaneFixture(),
    );

    return dataEqual(result.worldPoint, [2, 0, -2]);
  });

  /* Angular checks */

  check(
    "negative-angle-normalization",
    () =>
      Math.abs(normalizeSnapAngle(-HALF_PI) - 3 * HALF_PI) <= ANGULAR_TOLERANCE,
  );

  check("full-circle-normalization", () => normalizeSnapAngle(TWO_PI) === 0);

  check(
    "angular-distance-across-seam",
    () =>
      Math.abs(
        calculateSnapAngularDistance(Math.PI / 180, TWO_PI - Math.PI / 180) -
          Math.PI / 90,
      ) <= ANGULAR_TOLERANCE,
  );

  check("angular-quantization", () => {
    const result = quantizeSnapAngle((17 * Math.PI) / 180);

    return Math.abs(result.angle - Math.PI / 12) <= ANGULAR_TOLERANCE;
  });

  check("clockwise-angular-quantization", () => {
    const result = quantizeSnapAngle((-17 * Math.PI) / 180, {
      direction: SNAP_ANGLE_DIRECTION.CLOCKWISE,
    });

    return (
      Math.abs(result.angle - (TWO_PI - Math.PI / 12)) <= ANGULAR_TOLERANCE
    );
  });

  check("nondivisible-angle-seam", () => {
    const result = quantizeSnapAngle((359 * Math.PI) / 180, {
      increment: (100 * Math.PI) / 180,
    });

    return result.angle === 0;
  });

  check("angular-preserves-length", () => {
    const result = calculateAngularPoint2D([0, 0], [10, 2]);

    return (
      Math.abs(
        calculateSnapDistance([0, 0], result.point) - Math.hypot(10, 2),
      ) <= LINEAR_TOLERANCE
    );
  });

  check("reject-zero-angular-direction", () =>
    throws(() => calculateSnapDirectionAngle([0, 0], [0, 0])),
  );

  /* Projection checks */

  check("nearest-segment-point", () =>
    dataEqual(calculateNearestSegmentPoint([4, 3], [0, 0], [10, 0]), [4, 0]),
  );

  check("nearest-clamps-to-endpoint", () =>
    dataEqual(calculateNearestSegmentPoint([15, 3], [0, 0], [10, 0]), [10, 0]),
  );

  check(
    "point-segment-distance",
    () => calculatePointToSegmentDistance([4, 3], [0, 0], [10, 0]) === 3,
  );

  check("valid-perpendicular-foot", () => {
    const result = calculatePerpendicularPoint([4, 3], [0, 0], [10, 0]);

    return result.valid && dataEqual(result.point, [4, 0]);
  });

  check(
    "reject-extended-perpendicular",
    () => !calculatePerpendicularPoint([15, 3], [0, 0], [10, 0]).valid,
  );

  check(
    "reject-zero-perpendicular-length",
    () => !calculatePerpendicularPoint([4, 0], [0, 0], [10, 0]).valid,
  );

  check(
    "reject-degenerate-segment",
    () => !validateSnapSegment([0, 0], [0, 0]).valid,
  );

  /* Intersection checks */

  check("crossing-segments", () => {
    const result = calculateSegmentIntersection2D(
      [0, 0],
      [10, 10],
      [0, 10],
      [10, 0],
    );

    return result.unique && dataEqual(result.point, [5, 5]);
  });

  check(
    "parallel-segments",
    () =>
      calculateSegmentIntersection2D([0, 0], [10, 0], [0, 5], [10, 5])
        .status === SNAP_INTERSECTION_STATUS.PARALLEL,
  );

  check(
    "disjoint-segments",
    () =>
      calculateSegmentIntersection2D([0, 0], [2, 0], [5, -2], [5, 2]).status ===
      SNAP_INTERSECTION_STATUS.DISJOINT,
  );

  check("overlapping-segments-not-unique", () => {
    const result = calculateSegmentIntersection2D(
      [0, 0],
      [10, 0],
      [5, 0],
      [15, 0],
    );

    return (
      result.status === SNAP_INTERSECTION_STATUS.OVERLAPPING &&
      result.unique === false &&
      result.point === null
    );
  });

  check("collinear-endpoint-contact", () => {
    const result = calculateSegmentIntersection2D(
      [0, 0],
      [10, 0],
      [10, 0],
      [20, 0],
    );

    return result.unique && dataEqual(result.point, [10, 0]);
  });

  check(
    "degenerate-intersection",
    () =>
      calculateSegmentIntersection2D([0, 0], [0, 0], [0, 1], [10, 1]).status ===
      SNAP_INTERSECTION_STATUS.DEGENERATE,
  );

  /* Entity extraction checks */

  check("line-endpoint-extraction", () => {
    const entity = createEntityFixture(SKETCH_ENTITY_TYPE.LINE, {
      start: [0, 0],
      end: [10, 0],
    });

    const points = extractSnapEndpoints(entity);

    return points.length === 2 && dataEqual(points[1].point, [10, 0]);
  });

  check("line-midpoint-extraction", () => {
    const entity = createEntityFixture(SKETCH_ENTITY_TYPE.LINE, {
      start: [0, 0],
      end: [10, 4],
    });

    return dataEqual(extractSnapMidpoints(entity)[0].point, [5, 2]);
  });

  check("closed-polyline-midpoints", () => {
    const entity = createEntityFixture(SKETCH_ENTITY_TYPE.POLYLINE, {
      points: [
        [0, 0],
        [10, 0],
        [10, 10],
      ],

      closed: true,
    });

    const points = extractSnapMidpoints(entity);

    return points.length === 3 && dataEqual(points[2].point, [5, 5]);
  });

  check("circle-center-extraction", () => {
    const entity = createEntityFixture(SKETCH_ENTITY_TYPE.CIRCLE, {
      center: [3, 4],
      radius: 5,
    });

    return dataEqual(extractSnapCenters(entity)[0].point, [3, 4]);
  });

  check("circle-seam-not-endpoint", () => {
    const entity = createEntityFixture(SKETCH_ENTITY_TYPE.CIRCLE, {
      center: [0, 0],
      radius: 5,
    });

    return extractSnapEndpoints(entity).length === 0;
  });

  check("arc-angular-midpoint", () => {
    const entity = createEntityFixture(SKETCH_ENTITY_TYPE.ARC, {
      center: [0, 0],
      radius: 10,

      startAngle: 0,
      sweepAngle: HALF_PI,

      direction: "counterclockwise",
    });

    const point = extractSnapMidpoints(entity)[0].point;

    return areSnapPointsEqual(point, [10 / Math.sqrt(2), 10 / Math.sqrt(2)]);
  });

  check("clockwise-arc-endpoint", () => {
    const entity = createEntityFixture(SKETCH_ENTITY_TYPE.ARC, {
      center: [0, 0],
      radius: 10,

      startAngle: 0,
      sweepAngle: HALF_PI,

      direction: "clockwise",
    });

    return areSnapPointsEqual(extractSnapEndpoints(entity)[1].point, [0, -10]);
  });

  check("ellipse-center-extraction", () => {
    const entity = createEntityFixture(SKETCH_ENTITY_TYPE.ELLIPSE, {
      center: [2, 3],

      majorRadius: 8,
      minorRadius: 4,

      rotation: 0,
    });

    return dataEqual(extractSnapCenters(entity)[0].point, [2, 3]);
  });

  check(
    "hidden-entity-rejection",
    () =>
      !validateSnapSketchEntity(
        createEntityFixture(
          SKETCH_ENTITY_TYPE.LINE,
          {
            start: [0, 0],
            end: [10, 0],
          },
          {
            visible: false,
          },
        ),
      ).valid,
  );

  /* Tolerance checks */

  check(
    "hybrid-tolerance-pass",
    () =>
      evaluateSnapTolerance({
        pixelDistance: 5,
        worldDistance: 0.05,
      }).eligible,
  );

  check(
    "hybrid-reject-pixel-distance",
    () =>
      !evaluateSnapTolerance({
        pixelDistance: 20,
        worldDistance: 0.05,
      }).eligible,
  );

  check(
    "hybrid-reject-world-distance",
    () =>
      !evaluateSnapTolerance({
        pixelDistance: 5,
        worldDistance: 1,
      }).eligible,
  );

  check(
    "hybrid-requires-both-distances",
    () =>
      !evaluateSnapTolerance({
        pixelDistance: 5,
      }).eligible,
  );

  check(
    "reject-negative-distance",
    () =>
      !evaluateSnapTolerance({
        pixelDistance: -1,
        worldDistance: 0.05,
      }).valid,
  );

  /* Candidate checks */

  check(
    "valid-candidate",
    () => validateSnapCandidate(createCandidateFixture()).valid,
  );

  check("immutable-candidate", () => {
    const candidate = createCandidateFixture();

    return (
      Object.isFrozen(candidate) &&
      Object.isFrozen(candidate.context) &&
      Object.isFrozen(candidate.worldPoint)
    );
  });

  check(
    "reject-restricted-candidate-field",
    () =>
      !tryCreateSnapCandidate({
        executionEnabled: true,
      }).ok,
  );

  check(
    "candidate-coordinate-consistency",
    () =>
      validateSnapCandidateCoordinates(
        createCandidateFixture(),
        createCoordinateFixture(),
      ).valid,
  );

  check(
    "reject-inconsistent-world-coordinate",
    () =>
      !validateSnapCandidateCoordinates(
        createCandidateFixture({
          worldPoint: [5, 0, -2],
        }),
        createCoordinateFixture(),
      ).valid,
  );

  check(
    "reject-stale-workspace-revision",
    () =>
      !validateSnapRevisionCompatibility(
        createRevisionFixture(),
        createRevisionFixture({
          workspaceRevision: 2,
        }),
      ).valid,
  );

  check(
    "reject-stale-sketch-revision",
    () =>
      !validateSnapRevisionCompatibility(
        createRevisionFixture(),
        createRevisionFixture({
          sketchRevision: 2,
        }),
      ).valid,
  );

  check(
    "reject-stale-plane-revision",
    () =>
      !validateSnapRevisionCompatibility(
        createRevisionFixture(),
        createRevisionFixture({
          planeRevision: 2,
        }),
      ).valid,
  );

  check(
    "reject-stale-viewport-revision",
    () =>
      !validateSnapRevisionCompatibility(
        createRevisionFixture(),
        createRevisionFixture({
          viewportRevision: 2,
        }),
      ).valid,
  );

  check(
    "reject-stale-configuration-revision",
    () =>
      !validateSnapRevisionCompatibility(
        createRevisionFixture(),
        createRevisionFixture({
          configurationRevision: 2,
        }),
      ).valid,
  );

  check("reject-stale-entity-revision", () => {
    const candidate = createCandidateFixture({
      mode: SNAP_MODE.ENDPOINT,

      sources: [
        {
          entityId: "entity-line",
          entityRevision: 1,
          role: "start",
          index: 0,
        },
      ],
    });

    return !validateSnapCandidateSources(candidate, [
      createReferenceFixture({
        revision: 2,
      }),
    ]).valid;
  });

  check(
    "valid-distance-consistency",
    () =>
      validateSnapCandidateDistances(createCandidateFixture(), {
        pointerWorldPoint: [1.05, 0, -2],

        pointerProjection: createProjectionFixture([105, 100]),
      }).valid,
  );

  check(
    "reject-fabricated-distance",
    () =>
      !validateSnapCandidateDistances(createCandidateFixture(), {
        pointerWorldPoint: [10, 0, -2],

        pointerProjection: createProjectionFixture([105, 100]),
      }).valid,
  );

  check("candidate-eligibility-not-authorization", () => {
    const result = validateSnapCandidateEligibility(createCandidateFixture(), {
      currentContext: createRevisionFixture(),

      coordinateContext: createCoordinateFixture(),

      references: [],

      pointerWorldPoint: [1.05, 0, -2],

      pointerProjection: createProjectionFixture([105, 100]),
    });

    return (
      result.eligible &&
      result.snappingAuthorized === false &&
      result.executionEnabled === false
    );
  });

  /* Duplicate and ranking checks */

  check("reject-duplicate-candidate-id", () => {
    const candidate = createCandidateFixture();

    return !validateSnapCandidateCollection([candidate, candidate]).valid;
  });

  check("detect-coincident-candidates", () => {
    const result = findDuplicateSnapCandidates([
      createCandidateFixture({
        id: "candidate-a",
      }),

      createCandidateFixture({
        id: "candidate-b",
      }),
    ]);

    return (
      result.valid &&
      result.duplicateCount === 1 &&
      result.candidatesRemoved === false
    );
  });

  check("distance-first-ranking", () => {
    const first = createCandidateFixture({
      id: "candidate-a",
      pixelDistance: 8,
    });

    const second = createCandidateFixture({
      id: "candidate-b",
      pixelDistance: 2,
    });

    const result = rankSnapPointCandidates([first, second]);

    return (
      result.candidates[0].id === "candidate-b" &&
      result.selectedCandidate === null
    );
  });

  check("priority-tie-breaking", () => {
    const grid = createCandidateFixture({
      id: "candidate-grid",
    });

    const endpoint = createCandidateFixture({
      id: "candidate-endpoint",
      mode: SNAP_MODE.ENDPOINT,

      sources: [
        {
          entityId: "entity-line",
          entityRevision: 1,
          role: "start",
          index: 0,
        },
      ],
    });

    return compareSnapCandidates(endpoint, grid) < 0;
  });

  check(
    "deterministic-identifier-tie",
    () =>
      compareSnapCandidates(
        createCandidateFixture({
          id: "candidate-a",
        }),

        createCandidateFixture({
          id: "candidate-b",
        }),
      ) < 0,
  );

  check("ranking-preserves-input-order", () => {
    const input = [
      createCandidateFixture({
        id: "candidate-b",
      }),

      createCandidateFixture({
        id: "candidate-a",
      }),
    ];

    const before = JSON.stringify(input);

    rankSnapPointCandidates(input);

    return JSON.stringify(input) === before;
  });

  check("reject-angular-point-ranking", () =>
    throws(() =>
      rankSnapPointCandidates([
        createCandidateFixture({
          mode: SNAP_MODE.ANGLE,

          angle: Math.PI / 12,
          angularDistance: 0.01,
        }),
      ]),
    ),
  );

  /* Resource and execution checks */

  check(
    "valid-resource-budget",
    () =>
      validateSnapUtilityBudget({
        candidates: 10,
        candidatesPerEntity: 5,
      }).valid,
  );

  check(
    "reject-excessive-candidate-budget",
    () =>
      !validateSnapUtilityBudget({
        candidates: MAX_CANDIDATES + 1,
      }).valid,
  );

  check(
    "reject-excessive-intersection-budget",
    () =>
      !validateSnapIntersectionBudget(
        SNAP_UTILS_LIMITS.maximumIntersectionPairChecks + 1,
      ).valid,
  );

  check("reject-circular-data", () => {
    const value = {};

    value.self = value;

    return !validateSnapSerializableData(value).valid;
  });

  check(
    "reject-prototype-pollution",
    () =>
      !validateSnapSerializableData(
        JSON.parse('{"__proto__":{"enabled":true}}'),
      ).valid,
  );

  check(
    "automatic-execution-blocked",
    () =>
      executeSnapUtilities().ok === false &&
      isSnapUtilsExecutionEnabled() === false,
  );

  check(
    "candidate-application-blocked",
    () => applySnapUtilityCandidate().ok === false,
  );

  const passed = checks.filter((item) => item.passed).length;

  const failed = checks.length - passed;

  return deepFreeze({
    version: SNAP_UTILS_VERSION,
    phase: SNAP_UTILS_PHASE,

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

    runtimeIntegrationVerified: false,
    technicalAcceptanceComplete: false,
  });
}

/* =========================================================
 * 38. Consolidated diagnostic report
 * ======================================================= */

export function createSnapUtilsDiagnostics({ includeSelfChecks = false } = {}) {
  return deepFreeze({
    version: SNAP_UTILS_VERSION,
    phase: SNAP_UTILS_PHASE,

    contractVersion: SNAP_UTILS_CONTRACT_VERSION,

    mode: SNAP_UTILS_MODE.MATHEMATICAL_ONLY,

    implementationStatus: "foundation",

    compatibility: inspectSnapUtilsCompatibility(),

    selfChecks: includeSelfChecks ? runSnapUtilsSelfChecks() : null,

    supportedUtilities: {
      coordinateValidation: true,

      constructionPlaneConversion: true,
      objectLocalConversion: false,

      gridRounding: true,
      angularQuantization: true,

      pointDistance: true,
      midpointCalculation: true,

      segmentProjection: true,
      perpendicularProjection: true,

      finiteLineIntersection: true,

      curveIntersection: false,
      tangentCalculation: false,

      endpointExtraction: true,
      midpointExtraction: true,
      centerExtraction: true,

      candidateDescriptorValidation: true,
      candidateRanking: true,

      automaticCandidateSearch: false,
      automaticCandidateSelection: false,
      automaticCandidateApplication: false,
    },

    limits: SNAP_UTILS_LIMITS,

    restrictedCapabilities: Object.fromEntries(
      SNAP_RESTRICTED_CAPABILITIES.map((capability) => [capability, false]),
    ),

    technicalAcceptance: {
      phase4: "pending",
      phase5_1: "pending",
      phase5_2: "pending",
      phase5_3: "pending",
      phase5_4: "pending",
      phase5_5: "pending",

      phase3DeferredSteps: 5,
    },

    executionEnabled: false,
    geometryGenerated: false,
    workspaceMutated: false,

    runtimeIntegrationVerified: false,
    technicalAcceptanceComplete: false,
  });
}

export function getSnapUtilsFailedChecks(report) {
  if (!Array.isArray(report?.checks)) {
    return Object.freeze([]);
  }

  return immutableCopy(
    report.checks.filter((check) => check.status === "failed"),
  );
}

export function serializeSnapUtilsReport(report) {
  requireValid(
    validateSnapSerializableData(report),
    "Invalid snapping diagnostic report.",
  );

  return JSON.stringify(report, null, 2);
}

export function printSnapUtilsReport(options = {}) {
  const report = createSnapUtilsDiagnostics(options);

  console.group(`JewelCAD Snapping Utilities — ${SNAP_UTILS_PHASE}`);

  console.table(report.compatibility.checks);

  console.table([report.compatibility.summary]);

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
 * 39. Read-only service interface
 * ======================================================= */

const snapUtilsService = Object.freeze({
  version: SNAP_UTILS_VERSION,
  phase: SNAP_UTILS_PHASE,

  contractVersion: SNAP_UTILS_CONTRACT_VERSION,

  limits: SNAP_UTILS_LIMITS,

  validateSerializableData: validateSnapSerializableData,

  validatePoint2D: validateSnapPoint2D,

  validatePoint3D: validateSnapPoint3D,

  createPoint2D: createSnapPoint2D,

  createPoint3D: createSnapPoint3D,

  distance: calculateSnapDistance,

  distanceSquared: calculateSnapDistanceSquared,

  pointsEqual: areSnapPointsEqual,

  midpoint: calculateSnapMidpoint,

  interpolatePoint: interpolateSnapPoint,

  validatePlane: validateSnapPlaneDescriptor,

  localToWorld: snapLocalToWorld,

  worldToLocal: snapWorldToLocal,

  projectPointToPlane: projectSnapPointToPlane,

  validatePointOnPlane: validateSnapPointOnPlane,

  validateCoordinateContext: validateSnapCoordinateContext,

  convertPoint: convertSnapPoint,

  roundHalfAwayFromZero: roundSnapHalfAwayFromZero,

  roundGridValue: roundSnapGridValue,

  calculateGridPoint2D,

  calculateGridPointOnPlane,

  resolveGridOrigin: resolveSnapGridOrigin,

  normalizeAngle: normalizeSnapAngle,

  normalizeSignedAngle: normalizeSignedSnapAngle,

  angularDistance: calculateSnapAngularDistance,

  directionAngle: calculateSnapDirectionAngle,

  quantizeAngle: quantizeSnapAngle,

  calculateAngularPoint2D,

  validateSegment: validateSnapSegment,

  projectPointToSegment: projectSnapPointToSegment,

  nearestSegmentPoint: calculateNearestSegmentPoint,

  pointToSegmentDistance: calculatePointToSegmentDistance,

  perpendicularPoint: calculatePerpendicularPoint,

  segmentIntersection2D: calculateSegmentIntersection2D,

  validateSketchEntity: validateSnapSketchEntity,

  extractEndpoints: extractSnapEndpoints,

  extractMidpoints: extractSnapMidpoints,

  extractCenters: extractSnapCenters,

  pixelDistance: calculateSnapPixelDistance,

  validateProjection: validateSnapProjectionDescriptor,

  evaluateTolerance: evaluateSnapTolerance,

  createRevisionContext: createSnapRevisionContext,

  validateRevisionContext: validateSnapRevisionContext,

  validateRevisionCompatibility: validateSnapRevisionCompatibility,

  createCandidate: createSnapCandidate,

  tryCreateCandidate: tryCreateSnapCandidate,

  validateCandidate: validateSnapCandidate,

  validateCandidateCoordinates: validateSnapCandidateCoordinates,

  validateCandidateSources: validateSnapCandidateSources,

  validateCandidateDistances: validateSnapCandidateDistances,

  validateCandidateEligibility: validateSnapCandidateEligibility,

  validateCandidateCollection: validateSnapCandidateCollection,

  findDuplicateCandidates: findDuplicateSnapCandidates,

  compareCandidates: compareSnapCandidates,

  rankPointCandidates: rankSnapPointCandidates,

  compareAngularCandidates: compareAngularSnapCandidates,

  validateResourceBudget: validateSnapUtilityBudget,

  validateIntersectionBudget: validateSnapIntersectionBudget,

  isExecutionEnabled: isSnapUtilsExecutionEnabled,

  execute: executeSnapUtilities,

  applyCandidate: applySnapUtilityCandidate,

  inspectCompatibility: inspectSnapUtilsCompatibility,

  runSelfChecks: runSnapUtilsSelfChecks,

  createDiagnostics: createSnapUtilsDiagnostics,

  printReport: printSnapUtilsReport,
});

export default snapUtilsService;

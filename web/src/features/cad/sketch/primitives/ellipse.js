/**
 * JewelCAD Studio
 * Phase 5.2.7 — Ellipse Primitive Engine
 *
 * File:
 * src/features/cad/sketch/primitives/ellipse.js
 *
 * Right-handed Y-up coordinates.
 * Millimeters and radians.
 *
 * Pure mathematical operations and serializable
 * preview descriptors only.
 *
 * No interactive execution, workspace mutation,
 * command execution or exact CAD kernel operations.
 */

import {
  BASIC_TOOLS_COORDINATES,
  BASIC_TOOLS_NUMERIC_CONFIG,
  BASIC_TOOLS_TOLERANCES,
  BASIC_TOOLS_SKETCH_CONFIG,
  BASIC_TOOLS_PREVIEW_CONFIG,
  BASIC_TOOLS_FEATURES,
  BASIC_TOOLS_RESTRICTED_CAPABILITIES,
} from "../../config/basicToolsConfig.js";

import {
  BASIC_SKETCH_PRIMITIVE as SKETCH_PRIMITIVE,
  BASIC_CONSTRUCTION_PLANE as CONSTRUCTION_PLANE,
} from "../../constants/basicToolsConstants.js";

import {
  isBasicPlainObject as isPlainObject,
  isBasicFiniteNumber as isFiniteNumber,
  validateBasicRadius as validateRadius,
  normalizeBasicUnsignedAngle as normalizeAngle,
  getBasicConfiguredPlaneFrame,
  validateBasicPlaneFrame,
  basicLocalToWorld,
  basicWorldToLocal,
  validateBasicSerializablePayload as validateSerializablePayload,
  validateBasicResourceBudget,
} from "../../utils/basicToolsUtils.js";

import * as SketchTypes from "../sketchTypes.js";
import * as SketchUtils from "../sketchUtils.js";
import * as LinePrimitive from "./line.js";
import * as PolylinePrimitive from "./polyline.js";
import * as CirclePrimitive from "./circle.js";
import * as ArcPrimitive from "./arc.js";

const toCoordinateArray = (point) =>
  Array.isArray(point) ? point : [point.x, point.y, point.z];

const toWorldPoint = (point) =>
  Object.freeze({
    x: point[0],
    y: point[1],
    z: point[2],
  });

function getConstructionPlaneBasis(planeId) {
  const frame = getBasicConfiguredPlaneFrame(planeId);

  return Object.freeze({
    ...frame,
    u: toWorldPoint(frame.uAxis),
    v: toWorldPoint(frame.vAxis),
  });
}

function validateConstructionPlaneBasis(basis) {
  return validateBasicPlaneFrame(basis);
}

function planeToWorld(localPoint, planeId, origin) {
  const frame = getBasicConfiguredPlaneFrame(
    planeId,
    origin === undefined ? undefined : toCoordinateArray(origin),
  );

  return toWorldPoint(
    basicLocalToWorld(
      [localPoint.u, localPoint.v, localPoint.distance ?? 0],
      frame,
    ),
  );
}

function worldToPlane(worldPoint, planeId, origin) {
  const frame = getBasicConfiguredPlaneFrame(
    planeId,
    origin === undefined ? undefined : toCoordinateArray(origin),
  );
  const localPoint = basicWorldToLocal(toCoordinateArray(worldPoint), frame);

  return Object.freeze({
    u: localPoint[0],
    v: localPoint[1],
    distance: localPoint[2],
  });
}

function validatePreviewBudget({
  objects,
  vertices,
  verticesPerEntity,
  segments,
}) {
  return validateBasicResourceBudget(
    {
      previewObjects: objects,
      previewVertices: vertices,
      verticesPerEntity,
      previewSegments: segments,
    },
    {
      previewObjects: BASIC_TOOLS_PREVIEW_CONFIG.maximumPreviewObjects,
      previewVertices: BASIC_TOOLS_PREVIEW_CONFIG.maximumPreviewVertices,
      verticesPerEntity: BASIC_TOOLS_PREVIEW_CONFIG.maximumVerticesPerEntity,
      previewSegments: BASIC_TOOLS_PREVIEW_CONFIG.maximumPreviewSegments,
    },
  );
}

/* =========================================================
 * 1. VERSION AND IMPLEMENTATION METADATA
 * ======================================================= */

export const ELLIPSE_PRIMITIVE_VERSION = "1.0.0";

export const ELLIPSE_PRIMITIVE_PHASE = "5.2.7";

export const ELLIPSE_CONTRACT_VERSION = 1;

export const ELLIPSE_EXECUTION_ENABLED = false;

export const ELLIPSE_METADATA = Object.freeze({
  name: "JewelCAD Studio Ellipse Primitive",
  version: ELLIPSE_PRIMITIVE_VERSION,
  phase: ELLIPSE_PRIMITIVE_PHASE,
  contractVersion: ELLIPSE_CONTRACT_VERSION,
  primitive: SKETCH_PRIMITIVE.ELLIPSE,
  coordinateSystem: "right-handed",
  upAxis: "Y",
  lengthUnit: "mm",
  angleUnit: "rad",
  mode: "preview",
  implementationStatus: "mathematical-foundation",
  interactiveExecutionEnabled: false,
  commandExecutionEnabled: false,
  exactGeometryEnabled: false,
  runtimeVerified: false,
  phase4TechnicalAcceptance: "pending",
  phase51TechnicalAcceptance: "pending",
  deferredPhase3Steps: 5,
});

/* =========================================================
 * 2. ENUMERATIONS
 * ======================================================= */

export const ELLIPSE_CONSTRUCTION_METHOD = Object.freeze({
  CENTER_RADII: "center-radii",
  CENTER_DIAMETERS: "center-diameters",
  CENTER_AXIS_POINTS: "center-axis-points",
  MAJOR_AXIS_ENDPOINTS: "major-axis-endpoints",
});

export const ELLIPSE_GEOMETRY_TYPE = Object.freeze({
  ELLIPSE: "ellipse",
});

export const ELLIPSE_PREVIEW_TOPOLOGY = Object.freeze({
  LINE_SEGMENTS: "line-segments",
});

export const ELLIPSE_DIAGNOSTIC_STATUS = Object.freeze({
  PASSED: "passed",
  FAILED: "failed",
  UNVERIFIED: "unverified",
});

export const ELLIPSE_CLOSEST_POINT_STATUS = Object.freeze({
  CONVERGED: "converged",
  ANALYTIC: "analytic",
  ITERATION_LIMIT: "iteration-limit",
  AMBIGUOUS: "ambiguous",
});

export const ELLIPSE_ERROR_CODE = Object.freeze({
  INVALID_INPUT: "INVALID_INPUT",
  INVALID_IDENTIFIER: "INVALID_IDENTIFIER",
  INVALID_CENTER: "INVALID_CENTER",
  INVALID_POINT: "INVALID_POINT",
  INVALID_RADIUS: "INVALID_RADIUS",
  INVALID_RADII: "INVALID_RADII",
  INVALID_DIAMETER: "INVALID_DIAMETER",
  INVALID_ROTATION: "INVALID_ROTATION",
  INVALID_PARAMETER: "INVALID_PARAMETER",
  INVALID_PLANE: "INVALID_PLANE",
  INVALID_ORIGIN: "INVALID_ORIGIN",
  INVALID_DESCRIPTOR: "INVALID_DESCRIPTOR",
  INVALID_METADATA: "INVALID_METADATA",
  INVALID_SEGMENT_COUNT: "INVALID_SEGMENT_COUNT",
  INVALID_CONSTRUCTION_METHOD: "INVALID_CONSTRUCTION_METHOD",
  INVALID_AXIS: "INVALID_AXIS",
  NON_PERPENDICULAR_AXES: "NON_PERPENDICULAR_AXES",
  DEGENERATE_ELLIPSE: "DEGENERATE_ELLIPSE",
  NON_PLANAR_POINT: "NON_PLANAR_POINT",
  COORDINATE_LIMIT_EXCEEDED: "COORDINATE_LIMIT_EXCEEDED",
  RESOURCE_LIMIT_EXCEEDED: "RESOURCE_LIMIT_EXCEEDED",
  NON_SERIALIZABLE_VALUE: "NON_SERIALIZABLE_VALUE",
  CONVERGENCE_FAILED: "CONVERGENCE_FAILED",
  DEPENDENCY_CONTRACT_MISMATCH: "DEPENDENCY_CONTRACT_MISMATCH",
  EXECUTION_DISABLED: "EXECUTION_DISABLED",
  INTERNAL_ERROR: "INTERNAL_ERROR",
});

/* =========================================================
 * 3. CENTRALIZED CONFIGURATION
 * ======================================================= */

const ELLIPSE_CONFIG = BASIC_TOOLS_SKETCH_CONFIG.primitives.ellipse;

const TAU = Math.PI * 2;

const HALF_PI = Math.PI / 2;

export const ELLIPSE_DEFAULTS = Object.freeze({
  defaultPlane: BASIC_TOOLS_COORDINATES.defaultPlane,

  defaultOrigin: Object.freeze({
    ...BASIC_TOOLS_COORDINATES.origin,
  }),

  defaultCenter: Object.freeze({
    x: 0,
    y: 0,
  }),

  defaultMajorRadius: ELLIPSE_CONFIG.defaultMajorRadius,

  defaultMinorRadius: ELLIPSE_CONFIG.defaultMinorRadius,

  defaultRotation: ELLIPSE_CONFIG.defaultRotation,

  minimumRadius: ELLIPSE_CONFIG.minimumRadius,

  maximumRadius: ELLIPSE_CONFIG.maximumRadius,

  minimumSegments: ELLIPSE_CONFIG.minimumSegments,

  defaultSegments: ELLIPSE_CONFIG.defaultSegments,

  maximumSegments: Math.min(
    ELLIPSE_CONFIG.maximumSegments,
    BASIC_TOOLS_PREVIEW_CONFIG.maximumPreviewSegments,
  ),

  maximumCoordinateMagnitude:
    BASIC_TOOLS_NUMERIC_CONFIG.maximumCoordinateMagnitude,

  minimumArea: BASIC_TOOLS_TOLERANCES.minimumPreviewArea,

  minimumCurveLength: BASIC_TOOLS_TOLERANCES.minimumCurveLength,

  minimumPointDistance: BASIC_TOOLS_SKETCH_CONFIG.minimumPointDistance,

  linearTolerance: BASIC_TOOLS_TOLERANCES.linear,

  angularTolerance: BASIC_TOOLS_TOLERANCES.angular,

  pointTolerance: BASIC_TOOLS_TOLERANCES.pointEquality,

  zeroTolerance: BASIC_TOOLS_TOLERANCES.zeroLength,

  closestPointTolerance: 1e-12,

  closestPointMaximumIterations: 128,

  closestPointDefaultIterations: 96,

  maximumIdentifierLength: 128,

  maximumNameLength: 128,

  maximumConstraintReferences: BASIC_TOOLS_SKETCH_CONFIG.maximumEntities,

  allowEqualRadii: true,

  allowNegativeRadii: false,

  allowZeroRadii: false,

  executionEnabled: false,
});

export const ELLIPSE_PRINCIPAL_PARAMETERS = Object.freeze([
  0,
  HALF_PI,
  Math.PI,
  3 * HALF_PI,
]);

/* =========================================================
 * 4. IMMUTABILITY AND RESULT HELPERS
 * ======================================================= */

function deepFreeze(value) {
  if (value === null || typeof value !== "object") {
    return value;
  }

  Object.values(value).forEach(deepFreeze);

  return Object.freeze(value);
}

function cloneSerializable(value) {
  return JSON.parse(JSON.stringify(value));
}

export function createEllipseError(code, message, path = null) {
  return Object.freeze({
    code,
    message,
    path,
  });
}

function success(value) {
  return deepFreeze({
    ok: true,
    value,
    error: null,
    executionEnabled: false,
  });
}

function failure(code, message, path = null, diagnostics = null) {
  return deepFreeze({
    ok: false,
    value: null,
    error: createEllipseError(code, message, path),
    diagnostics,
    executionEnabled: false,
  });
}

function validationResult(issues = []) {
  return deepFreeze({
    valid: issues.length === 0,
    issueCount: issues.length,
    issues,
    executable: false,
    executionEnabled: false,
  });
}

function firstFailure(report) {
  const issue = report.issues[0];

  return failure(
    issue?.code ?? ELLIPSE_ERROR_CODE.INVALID_INPUT,
    issue?.message ?? "Ellipse validation failed.",
    issue?.path ?? null,
  );
}

function inspectSerializable(value) {
  try {
    return validateSerializablePayload(value);
  } catch {
    return {
      valid: false,
      issues: [],
    };
  }
}

function safeRecord(value) {
  try {
    return isPlainObject(value) && inspectSerializable(value).valid === true;
  } catch {
    return false;
  }
}

function isIdentifier(value) {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= ELLIPSE_DEFAULTS.maximumIdentifierLength &&
    /^[A-Za-z0-9][A-Za-z0-9._:-]*$/.test(value) &&
    !["__proto__", "constructor", "prototype"].includes(value)
  );
}

function cleanZero(value) {
  return Object.is(value, -0) ? 0 : value;
}

function clamp(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value));
}

function isBoundedCoordinate(value) {
  return (
    isFiniteNumber(value) &&
    Math.abs(value) <= ELLIPSE_DEFAULTS.maximumCoordinateMagnitude
  );
}

function pointDistance(first, second) {
  return Math.hypot(second.x - first.x, second.y - first.y);
}

function nearlyEqual(
  first,
  second,
  tolerance = ELLIPSE_DEFAULTS.linearTolerance,
) {
  return (
    isFiniteNumber(first) &&
    isFiniteNumber(second) &&
    Math.abs(first - second) <= tolerance
  );
}

function hasOnlyFields(value, fields) {
  return Object.keys(value).every((key) => fields.includes(key));
}

/* =========================================================
 * 5. POINT NORMALIZATION
 * ======================================================= */

export function normalizeEllipsePoint(point) {
  if (!inspectSerializable(point).valid) {
    return null;
  }

  let x;
  let y;

  if (Array.isArray(point) && point.length === 2) {
    [x, y] = point;
  } else if (isPlainObject(point)) {
    const keys = Object.keys(point);

    if (
      keys.length === 2 &&
      Object.hasOwn(point, "x") &&
      Object.hasOwn(point, "y")
    ) {
      ({ x, y } = point);
    } else if (
      keys.length === 2 &&
      Object.hasOwn(point, "u") &&
      Object.hasOwn(point, "v")
    ) {
      x = point.u;
      y = point.v;
    } else {
      return null;
    }
  } else {
    return null;
  }

  if (!isBoundedCoordinate(x) || !isBoundedCoordinate(y)) {
    return null;
  }

  return Object.freeze({
    x: cleanZero(x),
    y: cleanZero(y),
  });
}

export function normalizeEllipseWorldPoint(point) {
  if (!inspectSerializable(point).valid) {
    return null;
  }

  let x;
  let y;
  let z;

  if (Array.isArray(point) && point.length === 3) {
    [x, y, z] = point;
  } else if (
    isPlainObject(point) &&
    Object.keys(point).length === 3 &&
    Object.hasOwn(point, "x") &&
    Object.hasOwn(point, "y") &&
    Object.hasOwn(point, "z")
  ) {
    ({ x, y, z } = point);
  } else {
    return null;
  }

  if (
    !isBoundedCoordinate(x) ||
    !isBoundedCoordinate(y) ||
    !isBoundedCoordinate(z)
  ) {
    return null;
  }

  return Object.freeze({
    x: cleanZero(x),
    y: cleanZero(y),
    z: cleanZero(z),
  });
}

export function validateEllipsePoint(point, path = "point") {
  return validationResult(
    normalizeEllipsePoint(point)
      ? []
      : [
          createEllipseError(
            ELLIPSE_ERROR_CODE.INVALID_POINT,
            "Expected a finite bounded 2D point.",
            path,
          ),
        ],
  );
}

export function validateEllipseCenter(center) {
  return validationResult(
    normalizeEllipsePoint(center)
      ? []
      : [
          createEllipseError(
            ELLIPSE_ERROR_CODE.INVALID_CENTER,
            "Invalid ellipse center.",
            "center",
          ),
        ],
  );
}

/* =========================================================
 * 6. RADIUS AND ROTATION VALIDATION
 * ======================================================= */

export function validateEllipseRadius(radius, path = "radius") {
  const sharedReport = validateRadius(radius);

  const valid =
    sharedReport.valid === true &&
    isFiniteNumber(radius) &&
    radius >= ELLIPSE_DEFAULTS.minimumRadius &&
    radius <= ELLIPSE_DEFAULTS.maximumRadius;

  return validationResult(
    valid
      ? []
      : [
          createEllipseError(
            ELLIPSE_ERROR_CODE.INVALID_RADIUS,
            `Radius must be between ${ELLIPSE_DEFAULTS.minimumRadius} and ${
              ELLIPSE_DEFAULTS.maximumRadius
            } mm.`,
            path,
          ),
        ],
  );
}

export function validateEllipseRadii(majorRadius, minorRadius) {
  const issues = [
    ...validateEllipseRadius(majorRadius, "majorRadius").issues,

    ...validateEllipseRadius(minorRadius, "minorRadius").issues,
  ];

  if (issues.length === 0 && minorRadius > majorRadius) {
    issues.push(
      createEllipseError(
        ELLIPSE_ERROR_CODE.INVALID_RADII,
        "Major radius must be greater than or equal to minor radius.",
        "majorRadius",
      ),
    );
  }

  return validationResult(issues);
}

export function validateEllipseRotation(rotation) {
  return validationResult(
    isFiniteNumber(rotation) && Math.abs(rotation) <= TAU
      ? []
      : [
          createEllipseError(
            ELLIPSE_ERROR_CODE.INVALID_ROTATION,
            "Rotation must be finite and within ±2π radians.",
            "rotation",
          ),
        ],
  );
}

/* =========================================================
 * 7. CONSTRUCTION-PLANE VALIDATION
 * ======================================================= */

export function validateEllipseConstructionPlane(
  plane,
  origin = ELLIPSE_DEFAULTS.defaultOrigin,
) {
  const issues = [];

  if (
    !Object.values(CONSTRUCTION_PLANE).includes(plane) ||
    !BASIC_TOOLS_COORDINATES.supportedPlanes.includes(plane)
  ) {
    issues.push(
      createEllipseError(
        ELLIPSE_ERROR_CODE.INVALID_PLANE,
        "Unsupported construction plane.",
        "plane",
      ),
    );
  } else {
    try {
      const basis = getConstructionPlaneBasis(plane);

      const report = validateConstructionPlaneBasis(basis);

      if (report.valid !== true) {
        issues.push(
          createEllipseError(
            ELLIPSE_ERROR_CODE.INVALID_PLANE,
            "Construction-plane basis is invalid.",
            "plane",
          ),
        );
      }
    } catch {
      issues.push(
        createEllipseError(
          ELLIPSE_ERROR_CODE.DEPENDENCY_CONTRACT_MISMATCH,
          "Construction-plane basis could not be verified.",
          "plane",
        ),
      );
    }
  }

  if (!normalizeEllipseWorldPoint(origin)) {
    issues.push(
      createEllipseError(
        ELLIPSE_ERROR_CODE.INVALID_ORIGIN,
        "Invalid construction-plane origin.",
        "origin",
      ),
    );
  }

  return validationResult(issues);
}

/* =========================================================
 * 8. INTERNAL MATHEMATICAL OPERATIONS
 * ======================================================= */

function rotateVector(vector, rotation) {
  const cosine = Math.cos(rotation);

  const sine = Math.sin(rotation);

  return {
    x: cleanZero(vector.x * cosine - vector.y * sine),
    y: cleanZero(vector.x * sine + vector.y * cosine),
  };
}

function principalToLocalUnchecked(descriptor, point) {
  const rotated = rotateVector(point, descriptor.rotation);

  return {
    x: cleanZero(descriptor.center.x + rotated.x),
    y: cleanZero(descriptor.center.y + rotated.y),
  };
}

function localToPrincipalUnchecked(descriptor, point) {
  return rotateVector(
    {
      x: point.x - descriptor.center.x,
      y: point.y - descriptor.center.y,
    },
    -descriptor.rotation,
  );
}

function evaluatePoint(descriptor, parameter) {
  return principalToLocalUnchecked(descriptor, {
    x: descriptor.majorRadius * Math.cos(parameter),

    y: descriptor.minorRadius * Math.sin(parameter),
  });
}

function localToWorldUnchecked(point, plane, origin) {
  const world = planeToWorld(
    {
      u: point.x,
      v: point.y,
      distance: 0,
    },
    plane,
    origin,
  );

  if (
    !world ||
    !isFiniteNumber(world.x) ||
    !isFiniteNumber(world.y) ||
    !isFiniteNumber(world.z)
  ) {
    return null;
  }

  return {
    x: cleanZero(world.x),
    y: cleanZero(world.y),
    z: cleanZero(world.z),
  };
}

function getLocalExtents(descriptor) {
  const { majorRadius: a, minorRadius: b, rotation } = descriptor;

  const cosine = Math.cos(rotation);

  const sine = Math.sin(rotation);

  return {
    x: Math.hypot(a * cosine, b * sine),

    y: Math.hypot(a * sine, b * cosine),
  };
}

function createBounds(center, extents, axes) {
  const min = {};

  const max = {};

  const size = {};

  const boundsCenter = {};

  axes.forEach((axis) => {
    min[axis] = center[axis] - extents[axis];

    max[axis] = center[axis] + extents[axis];

    size[axis] = max[axis] - min[axis];

    boundsCenter[axis] = (min[axis] + max[axis]) / 2;
  });

  return {
    min,
    max,
    size,
    center: boundsCenter,
  };
}

function getLocalBoundsUnchecked(descriptor) {
  return createBounds(descriptor.center, getLocalExtents(descriptor), [
    "x",
    "y",
  ]);
}

function getWorldBoundsUnchecked(descriptor) {
  const basis = getConstructionPlaneBasis(descriptor.plane);

  const center = localToWorldUnchecked(
    descriptor.center,
    descriptor.plane,
    descriptor.origin,
  );

  if (!center || !basis?.u || !basis?.v) {
    return null;
  }

  const cosine = Math.cos(descriptor.rotation);

  const sine = Math.sin(descriptor.rotation);

  const extents = {};

  for (const axis of ["x", "y", "z"]) {
    const u = basis.u[axis];

    const v = basis.v[axis];

    if (!isFiniteNumber(u) || !isFiniteNumber(v)) {
      return null;
    }

    const majorComponent = u * cosine + v * sine;

    const minorComponent = -u * sine + v * cosine;

    extents[axis] = Math.hypot(
      descriptor.majorRadius * majorComponent,

      descriptor.minorRadius * minorComponent,
    );
  }

  return createBounds(center, extents, ["x", "y", "z"]);
}

function boundsWithinLimits(bounds, axes) {
  return (
    bounds !== null &&
    axes.every(
      (axis) =>
        isBoundedCoordinate(bounds.min[axis]) &&
        isBoundedCoordinate(bounds.max[axis]) &&
        bounds.min[axis] <= bounds.max[axis],
    )
  );
}

/* =========================================================
 * 9. GEOMETRIC DEGENERACY VALIDATION
 * ======================================================= */

export function validateEllipseGeometry(input) {
  if (!safeRecord(input)) {
    return validationResult([
      createEllipseError(
        ELLIPSE_ERROR_CODE.INVALID_INPUT,
        "Expected serializable ellipse geometry.",
      ),
    ]);
  }

  const issues = [
    ...validateEllipseCenter(input.center).issues,

    ...validateEllipseRadii(input.majorRadius, input.minorRadius).issues,

    ...validateEllipseRotation(input.rotation).issues,
  ];

  if (issues.length > 0) {
    return validationResult(issues);
  }

  const geometry = {
    center: normalizeEllipsePoint(input.center),

    majorRadius: input.majorRadius,

    minorRadius: input.minorRadius,

    rotation: input.rotation,
  };

  const area = Math.PI * geometry.majorRadius * geometry.minorRadius;

  if (!isFiniteNumber(area) || area < ELLIPSE_DEFAULTS.minimumArea) {
    issues.push(
      createEllipseError(
        ELLIPSE_ERROR_CODE.DEGENERATE_ELLIPSE,
        "Ellipse area is below the minimum supported area.",
      ),
    );
  }

  if (2 * geometry.minorRadius < ELLIPSE_DEFAULTS.minimumPointDistance) {
    issues.push(
      createEllipseError(
        ELLIPSE_ERROR_CODE.DEGENERATE_ELLIPSE,
        "Minor-axis endpoints are too close.",
        "minorRadius",
      ),
    );
  }

  const bounds = getLocalBoundsUnchecked(geometry);

  if (!boundsWithinLimits(bounds, ["x", "y"])) {
    issues.push(
      createEllipseError(
        ELLIPSE_ERROR_CODE.COORDINATE_LIMIT_EXCEEDED,
        "Ellipse exceeds local coordinate limits.",
        "center",
      ),
    );
  }

  return validationResult(issues);
}

export function isDegenerateEllipse(input) {
  return !validateEllipseGeometry(input).valid;
}

/* =========================================================
 * 10. METADATA AND CONSTRAINT REFERENCES
 * ======================================================= */

function normalizeMetadata(metadata = {}) {
  if (!safeRecord(metadata)) {
    return null;
  }

  return cloneSerializable(metadata);
}

function normalizeConstraintReferences(references = []) {
  if (
    !Array.isArray(references) ||
    !inspectSerializable(references).valid ||
    references.length > ELLIPSE_DEFAULTS.maximumConstraintReferences ||
    references.some((reference) => !isIdentifier(reference)) ||
    new Set(references).size !== references.length
  ) {
    return null;
  }

  return [...references];
}

/* =========================================================
 * 11. IMMUTABLE ELLIPSE DESCRIPTOR FACTORY
 * ======================================================= */

const ELLIPSE_FACTORY_FIELDS = Object.freeze([
  "id",
  "sketchId",
  "name",
  "center",
  "majorRadius",
  "minorRadius",
  "rotation",
  "plane",
  "origin",
  "construction",
  "constructionMethod",
  "metadata",
  "constraintIds",
]);

export function createEllipseDescriptor(input = {}) {
  if (!safeRecord(input) || !hasOnlyFields(input, ELLIPSE_FACTORY_FIELDS)) {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_INPUT,
      "Invalid ellipse input or unsupported fields.",
    );
  }

  const {
    id,
    sketchId = null,
    name = "Ellipse",
    center = ELLIPSE_DEFAULTS.defaultCenter,
    majorRadius = ELLIPSE_DEFAULTS.defaultMajorRadius,
    minorRadius = ELLIPSE_DEFAULTS.defaultMinorRadius,
    rotation = ELLIPSE_DEFAULTS.defaultRotation,
    plane = ELLIPSE_DEFAULTS.defaultPlane,
    origin = ELLIPSE_DEFAULTS.defaultOrigin,
    construction = false,
    constructionMethod = ELLIPSE_CONSTRUCTION_METHOD.CENTER_RADII,
    metadata = {},
    constraintIds = [],
  } = input;

  if (!isIdentifier(id)) {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_IDENTIFIER,
      "A valid ellipse identifier is required.",
      "id",
    );
  }

  if (sketchId !== null && !isIdentifier(sketchId)) {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_IDENTIFIER,
      "Invalid sketch identifier.",
      "sketchId",
    );
  }

  if (
    typeof name !== "string" ||
    name.trim().length === 0 ||
    name.trim().length > ELLIPSE_DEFAULTS.maximumNameLength
  ) {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_INPUT,
      "Invalid ellipse name.",
      "name",
    );
  }

  if (typeof construction !== "boolean") {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_INPUT,
      "Construction must be boolean.",
      "construction",
    );
  }

  if (
    !Object.values(ELLIPSE_CONSTRUCTION_METHOD).includes(constructionMethod)
  ) {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_CONSTRUCTION_METHOD,
      "Unsupported ellipse construction method.",
    );
  }

  const geometryReport = validateEllipseGeometry({
    center,
    majorRadius,
    minorRadius,
    rotation,
  });

  if (!geometryReport.valid) {
    return firstFailure(geometryReport);
  }

  const planeReport = validateEllipseConstructionPlane(plane, origin);

  if (!planeReport.valid) {
    return firstFailure(planeReport);
  }

  const normalizedMetadata = normalizeMetadata(metadata);

  const normalizedConstraints = normalizeConstraintReferences(constraintIds);

  if (normalizedMetadata === null || normalizedConstraints === null) {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_METADATA,
      "Invalid metadata or constraint references.",
    );
  }

  const normalizedRotation = normalizeAngle(rotation);

  if (
    !isFiniteNumber(normalizedRotation) ||
    normalizedRotation < 0 ||
    normalizedRotation >= TAU
  ) {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_ROTATION,
      "Rotation normalization failed.",
    );
  }

  const descriptor = {
    id,

    sketchId,

    name: name.trim(),

    type: SKETCH_PRIMITIVE.ELLIPSE,

    geometryType: ELLIPSE_GEOMETRY_TYPE.ELLIPSE,

    contractVersion: ELLIPSE_CONTRACT_VERSION,

    center: normalizeEllipsePoint(center),

    majorRadius,

    minorRadius,

    rotation: normalizedRotation,

    plane,

    origin: normalizeEllipseWorldPoint(origin),

    construction,

    constructionMethod,

    metadata: normalizedMetadata,

    constraintIds: normalizedConstraints,

    closed: true,

    previewOnly: true,

    executionEnabled: false,
  };

  let worldBounds;

  try {
    worldBounds = getWorldBoundsUnchecked(descriptor);
  } catch {
    return failure(
      ELLIPSE_ERROR_CODE.DEPENDENCY_CONTRACT_MISMATCH,
      "World-space bounds could not be calculated.",
    );
  }

  if (!boundsWithinLimits(worldBounds, ["x", "y", "z"])) {
    return failure(
      ELLIPSE_ERROR_CODE.COORDINATE_LIMIT_EXCEEDED,
      "Ellipse exceeds world coordinate limits.",
    );
  }

  if (!inspectSerializable(descriptor).valid) {
    return failure(
      ELLIPSE_ERROR_CODE.NON_SERIALIZABLE_VALUE,
      "Ellipse descriptor exceeds serialization limits.",
    );
  }

  return success(descriptor);
}

/* =========================================================
 * 12. DESCRIPTOR VALIDATION
 * ======================================================= */

export function validateEllipseDescriptor(descriptor) {
  if (!safeRecord(descriptor)) {
    return validationResult([
      createEllipseError(
        ELLIPSE_ERROR_CODE.INVALID_DESCRIPTOR,
        "Invalid serializable ellipse descriptor.",
      ),
    ]);
  }

  const expectedFields = [
    ...ELLIPSE_FACTORY_FIELDS,
    "type",
    "geometryType",
    "contractVersion",
    "closed",
    "previewOnly",
    "executionEnabled",
  ];

  if (
    Object.keys(descriptor).length !== expectedFields.length ||
    expectedFields.some((key) => !Object.hasOwn(descriptor, key))
  ) {
    return validationResult([
      createEllipseError(
        ELLIPSE_ERROR_CODE.INVALID_DESCRIPTOR,
        "Descriptor fields do not match the ellipse contract.",
      ),
    ]);
  }

  if (
    descriptor.type !== SKETCH_PRIMITIVE.ELLIPSE ||
    descriptor.geometryType !== ELLIPSE_GEOMETRY_TYPE.ELLIPSE ||
    descriptor.contractVersion !== ELLIPSE_CONTRACT_VERSION ||
    descriptor.closed !== true ||
    descriptor.previewOnly !== true ||
    descriptor.executionEnabled !== false
  ) {
    return validationResult([
      createEllipseError(
        ELLIPSE_ERROR_CODE.INVALID_DESCRIPTOR,
        "Invalid ellipse contract or execution restrictions.",
      ),
    ]);
  }

  const input = {};

  ELLIPSE_FACTORY_FIELDS.forEach((key) => {
    input[key] = descriptor[key];
  });

  const result = createEllipseDescriptor(input);

  if (!result.ok) {
    return validationResult([result.error]);
  }

  const canonical = result.value;

  if (
    descriptor.rotation !== canonical.rotation ||
    descriptor.name !== canonical.name ||
    !isPlainObject(descriptor.center) ||
    !Object.hasOwn(descriptor.center, "x") ||
    !Object.hasOwn(descriptor.center, "y") ||
    !isPlainObject(descriptor.origin) ||
    !Object.hasOwn(descriptor.origin, "x") ||
    !Object.hasOwn(descriptor.origin, "y") ||
    !Object.hasOwn(descriptor.origin, "z")
  ) {
    return validationResult([
      createEllipseError(
        ELLIPSE_ERROR_CODE.INVALID_DESCRIPTOR,
        "Ellipse descriptor is not canonical.",
      ),
    ]);
  }

  return validationResult();
}

export function isEllipseDescriptor(value) {
  return validateEllipseDescriptor(value).valid;
}

/* =========================================================
 * 13. CENTER-RADIUS CONSTRUCTION
 * ======================================================= */

export function createEllipseFromCenterRadii(input = {}) {
  if (!safeRecord(input)) {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_INPUT,
      "Invalid center-radii input.",
    );
  }

  return createEllipseDescriptor({
    ...input,

    constructionMethod: ELLIPSE_CONSTRUCTION_METHOD.CENTER_RADII,
  });
}

/* =========================================================
 * 14. DIAMETER-BASED CONSTRUCTION
 * ======================================================= */

export function createEllipseFromDiameters(input = {}) {
  if (!safeRecord(input)) {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_INPUT,
      "Invalid diameter-based input.",
    );
  }

  const { majorDiameter, minorDiameter, ...options } = input;

  if (
    Object.hasOwn(options, "majorRadius") ||
    Object.hasOwn(options, "minorRadius") ||
    !isFiniteNumber(majorDiameter) ||
    !isFiniteNumber(minorDiameter) ||
    majorDiameter <= 0 ||
    minorDiameter <= 0
  ) {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_DIAMETER,
      "Valid positive diameters are required without conflicting radii.",
    );
  }

  return createEllipseDescriptor({
    ...options,

    majorRadius: majorDiameter / 2,

    minorRadius: minorDiameter / 2,

    constructionMethod: ELLIPSE_CONSTRUCTION_METHOD.CENTER_DIAMETERS,
  });
}

/* =========================================================
 * 15. CENTER AND AXIS-POINT CONSTRUCTION
 * ======================================================= */

export function createEllipseFromAxisPoints(input = {}) {
  if (!safeRecord(input)) {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_INPUT,
      "Invalid axis-point construction input.",
    );
  }

  const { center, majorAxisPoint, minorAxisPoint, ...options } = input;

  if (
    ["majorRadius", "minorRadius", "rotation"].some((key) =>
      Object.hasOwn(options, key),
    )
  ) {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_INPUT,
      "Axis-point construction cannot override derived geometry.",
    );
  }

  const c = normalizeEllipsePoint(center);

  const major = normalizeEllipsePoint(majorAxisPoint);

  const minor = normalizeEllipsePoint(minorAxisPoint);

  if (!c || !major || !minor) {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_POINT,
      "Valid center and axis points are required.",
    );
  }

  const majorVector = {
    x: major.x - c.x,
    y: major.y - c.y,
  };

  const minorVector = {
    x: minor.x - c.x,
    y: minor.y - c.y,
  };

  const majorRadius = Math.hypot(majorVector.x, majorVector.y);

  const minorRadius = Math.hypot(minorVector.x, minorVector.y);

  const radiiReport = validateEllipseRadii(majorRadius, minorRadius);

  if (!radiiReport.valid) {
    return firstFailure(radiiReport);
  }

  const normalizedDot =
    (majorVector.x * minorVector.x + majorVector.y * minorVector.y) /
    (majorRadius * minorRadius);

  if (Math.abs(normalizedDot) > ELLIPSE_DEFAULTS.angularTolerance) {
    return failure(
      ELLIPSE_ERROR_CODE.NON_PERPENDICULAR_AXES,
      "Major and minor axes must be perpendicular.",
    );
  }

  const rotation = Math.atan2(majorVector.y, majorVector.x);

  return createEllipseDescriptor({
    ...options,

    center: c,

    majorRadius,

    minorRadius,

    rotation,

    constructionMethod: ELLIPSE_CONSTRUCTION_METHOD.CENTER_AXIS_POINTS,
  });
}

/* =========================================================
 * 16. MAJOR-AXIS ENDPOINT CONSTRUCTION
 * ======================================================= */

export function createEllipseFromMajorAxis(input = {}) {
  if (!safeRecord(input)) {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_INPUT,
      "Invalid major-axis construction input.",
    );
  }

  const { start, end, minorRadius, ...options } = input;

  if (
    ["center", "majorRadius", "rotation"].some((key) =>
      Object.hasOwn(options, key),
    )
  ) {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_INPUT,
      "Major-axis construction cannot override derived geometry.",
    );
  }

  const first = normalizeEllipsePoint(start);

  const second = normalizeEllipsePoint(end);

  if (!first || !second) {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_POINT,
      "Invalid major-axis endpoints.",
    );
  }

  const majorRadius = pointDistance(first, second) / 2;

  const center = {
    x: (first.x + second.x) / 2,
    y: (first.y + second.y) / 2,
  };

  const rotation = Math.atan2(second.y - first.y, second.x - first.x);

  return createEllipseDescriptor({
    ...options,

    center,

    majorRadius,

    minorRadius,

    rotation,

    constructionMethod: ELLIPSE_CONSTRUCTION_METHOD.MAJOR_AXIS_ENDPOINTS,
  });
}

/* =========================================================
 * 17. LOCAL-TO-WORLD COORDINATE CONVERSION
 * ======================================================= */

export function ellipseLocalPointToWorld(
  point,
  plane = ELLIPSE_DEFAULTS.defaultPlane,
  origin = ELLIPSE_DEFAULTS.defaultOrigin,
) {
  const local = normalizeEllipsePoint(point);

  if (!local) {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_POINT,
      "Invalid local ellipse point.",
    );
  }

  const report = validateEllipseConstructionPlane(plane, origin);

  if (!report.valid) {
    return firstFailure(report);
  }

  try {
    const world = localToWorldUnchecked(
      local,
      plane,
      normalizeEllipseWorldPoint(origin),
    );

    const normalized = normalizeEllipseWorldPoint(world);

    if (!normalized) {
      return failure(
        ELLIPSE_ERROR_CODE.COORDINATE_LIMIT_EXCEEDED,
        "World point exceeds coordinate limits.",
      );
    }

    return success(normalized);
  } catch {
    return failure(
      ELLIPSE_ERROR_CODE.DEPENDENCY_CONTRACT_MISMATCH,
      "Local-to-world conversion failed.",
    );
  }
}

/* =========================================================
 * 18. WORLD-TO-LOCAL COORDINATE CONVERSION
 * ======================================================= */

export function ellipseWorldPointToLocal(
  point,
  plane = ELLIPSE_DEFAULTS.defaultPlane,
  origin = ELLIPSE_DEFAULTS.defaultOrigin,
  tolerance = ELLIPSE_DEFAULTS.linearTolerance,
) {
  const world = normalizeEllipseWorldPoint(point);

  if (
    !world ||
    !isFiniteNumber(tolerance) ||
    tolerance < 0 ||
    tolerance > ELLIPSE_DEFAULTS.linearTolerance
  ) {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_POINT,
      "Invalid world point or plane tolerance.",
    );
  }

  const report = validateEllipseConstructionPlane(plane, origin);

  if (!report.valid) {
    return firstFailure(report);
  }

  try {
    const projected = worldToPlane(
      world,
      plane,
      normalizeEllipseWorldPoint(origin),
    );

    if (!projected || !isFiniteNumber(projected.distance)) {
      return failure(
        ELLIPSE_ERROR_CODE.INVALID_POINT,
        "World-to-plane projection failed.",
      );
    }

    if (Math.abs(projected.distance) > tolerance) {
      return failure(
        ELLIPSE_ERROR_CODE.NON_PLANAR_POINT,
        "Point is outside the construction plane.",
      );
    }

    const local = normalizeEllipsePoint({
      x: projected.u,
      y: projected.v,
    });

    if (!local) {
      return failure(
        ELLIPSE_ERROR_CODE.COORDINATE_LIMIT_EXCEEDED,
        "Local point exceeds coordinate limits.",
      );
    }

    return success(local);
  } catch {
    return failure(
      ELLIPSE_ERROR_CODE.DEPENDENCY_CONTRACT_MISMATCH,
      "World-to-local conversion failed.",
    );
  }
}

/* =========================================================
 * 19. WORLD AXIS-POINT CONSTRUCTION
 * ======================================================= */

export function createEllipseFromWorldAxisPoints(input = {}) {
  if (!safeRecord(input)) {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_INPUT,
      "Invalid world-axis construction input.",
    );
  }

  const {
    center,
    majorAxisPoint,
    minorAxisPoint,
    plane = ELLIPSE_DEFAULTS.defaultPlane,
    origin = ELLIPSE_DEFAULTS.defaultOrigin,
    ...options
  } = input;

  const converted = [center, majorAxisPoint, minorAxisPoint].map((point) =>
    ellipseWorldPointToLocal(point, plane, origin),
  );

  const invalid = converted.find((result) => !result.ok);

  if (invalid) {
    return invalid;
  }

  return createEllipseFromAxisPoints({
    ...options,

    plane,

    origin,

    center: converted[0].value,

    majorAxisPoint: converted[1].value,

    minorAxisPoint: converted[2].value,
  });
}

/* =========================================================
 * 20. PRINCIPAL-AXIS COORDINATE CONVERSION
 * ======================================================= */

export function ellipsePrincipalPointToLocal(descriptor, point) {
  const principal = normalizeEllipsePoint(point);

  if (!isEllipseDescriptor(descriptor) || !principal) {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_INPUT,
      "Invalid principal-axis conversion input.",
    );
  }

  const local = normalizeEllipsePoint(
    principalToLocalUnchecked(descriptor, principal),
  );

  return local
    ? success(local)
    : failure(
        ELLIPSE_ERROR_CODE.COORDINATE_LIMIT_EXCEEDED,
        "Converted point exceeds coordinate limits.",
      );
}

export function ellipseLocalPointToPrincipal(descriptor, point) {
  const local = normalizeEllipsePoint(point);

  if (!isEllipseDescriptor(descriptor) || !local) {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_INPUT,
      "Invalid local-axis conversion input.",
    );
  }

  const principal = localToPrincipalUnchecked(descriptor, local);

  if (!isFiniteNumber(principal.x) || !isFiniteNumber(principal.y)) {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_POINT,
      "Principal-axis conversion failed.",
    );
  }

  return success(principal);
}

/* =========================================================
 * 21. ELLIPSE MEASUREMENTS
 * ======================================================= */

export function calculateEllipseArea(descriptor) {
  if (!isEllipseDescriptor(descriptor)) {
    return null;
  }

  return Math.PI * descriptor.majorRadius * descriptor.minorRadius;
}

export function calculateEllipseFocalDistance(descriptor) {
  if (!isEllipseDescriptor(descriptor)) {
    return null;
  }

  const a = descriptor.majorRadius;

  const b = descriptor.minorRadius;

  /*
   * Factored form improves stability when
   * major and minor radii are nearly equal.
   */

  return Math.sqrt(Math.max(0, (a - b) * (a + b)));
}

export function calculateEllipseEccentricity(descriptor) {
  if (!isEllipseDescriptor(descriptor)) {
    return null;
  }

  return calculateEllipseFocalDistance(descriptor) / descriptor.majorRadius;
}

export function calculateEllipseAxisRatio(descriptor) {
  if (!isEllipseDescriptor(descriptor)) {
    return null;
  }

  return descriptor.minorRadius / descriptor.majorRadius;
}

export function isCircularEllipse(descriptor, tolerance = 0) {
  return (
    isEllipseDescriptor(descriptor) &&
    isFiniteNumber(tolerance) &&
    tolerance >= 0 &&
    tolerance <= ELLIPSE_DEFAULTS.linearTolerance &&
    Math.abs(descriptor.majorRadius - descriptor.minorRadius) <= tolerance
  );
}

/* =========================================================
 * 22. CIRCUMFERENCE APPROXIMATION
 * ======================================================= */

export function calculateEllipseCircumference(descriptor) {
  if (!isEllipseDescriptor(descriptor)) {
    return null;
  }

  const a = descriptor.majorRadius;

  const b = descriptor.minorRadius;

  if (a === b) {
    return TAU * a;
  }

  /*
   * Ramanujan's second approximation.
   *
   * h = ((a - b) / (a + b))²
   *
   * P ≈ PI(a + b)
   *     [1 + 3h / (10 + sqrt(4 - 3h))]
   *
   * This is not an exact elliptic-integral
   * evaluation.
   *
   * Its error increases for highly eccentric
   * ellipses. It must not be treated as a
   * manufacturing-certified measurement.
   */

  const h = ((a - b) / (a + b)) ** 2;

  return Math.PI * (a + b) * (1 + (3 * h) / (10 + Math.sqrt(4 - 3 * h)));
}

export function getEllipseCircumferenceReport(descriptor) {
  if (!isEllipseDescriptor(descriptor)) {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_DESCRIPTOR,
      "Invalid ellipse descriptor.",
    );
  }

  const circular = descriptor.majorRadius === descriptor.minorRadius;

  return success({
    circumference: calculateEllipseCircumference(descriptor),

    method: circular ? "circle-formula" : "ramanujan-second-approximation",

    approximate: !circular,

    axisRatio: calculateEllipseAxisRatio(descriptor),

    eccentricity: calculateEllipseEccentricity(descriptor),

    certifiedErrorBound: null,

    accuracyLimitation: circular
      ? "Subject to floating-point precision."
      : "Approximation error increases as the ellipse becomes more eccentric.",

    manufacturingVerified: false,

    lengthUnit: "mm",
  });
}

export function getEllipseMeasurements(descriptor) {
  if (!isEllipseDescriptor(descriptor)) {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_DESCRIPTOR,
      "Invalid ellipse descriptor.",
    );
  }

  return success({
    majorRadius: descriptor.majorRadius,

    minorRadius: descriptor.minorRadius,

    majorDiameter: 2 * descriptor.majorRadius,

    minorDiameter: 2 * descriptor.minorRadius,

    rotation: descriptor.rotation,

    area: calculateEllipseArea(descriptor),

    circumference: calculateEllipseCircumference(descriptor),

    circumferenceApproximate: !isCircularEllipse(descriptor),

    focalDistance: calculateEllipseFocalDistance(descriptor),

    distanceBetweenFoci: 2 * calculateEllipseFocalDistance(descriptor),

    eccentricity: calculateEllipseEccentricity(descriptor),

    axisRatio: calculateEllipseAxisRatio(descriptor),

    circular: isCircularEllipse(descriptor),

    lengthUnit: "mm",

    areaUnit: "mm²",

    angleUnit: "rad",

    manufacturingVerified: false,
  });
}

/* =========================================================
 * 23. PARAMETRIC POINT EVALUATION
 * ======================================================= */

export function getEllipsePointAtAngle(descriptor, angle, options = {}) {
  if (
    !isEllipseDescriptor(descriptor) ||
    !isFiniteNumber(angle) ||
    Math.abs(angle) > TAU * 2 ||
    !safeRecord(options) ||
    !hasOnlyFields(options, ["world"])
  ) {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_PARAMETER,
      "Invalid ellipse angular parameter.",
    );
  }

  const { world = false } = options;

  if (typeof world !== "boolean") {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_INPUT,
      "World-space option must be boolean.",
    );
  }

  const local = evaluatePoint(descriptor, normalizeAngle(angle));

  if (world) {
    return ellipseLocalPointToWorld(local, descriptor.plane, descriptor.origin);
  }

  const point = normalizeEllipsePoint(local);

  return point
    ? success(point)
    : failure(
        ELLIPSE_ERROR_CODE.COORDINATE_LIMIT_EXCEEDED,
        "Evaluated point exceeds coordinate limits.",
      );
}

export function getEllipsePointAtParameter(
  descriptor,
  parameter,
  options = {},
) {
  if (!isFiniteNumber(parameter) || parameter < 0 || parameter > 1) {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_PARAMETER,
      "Normalized parameter must be between zero and one.",
    );
  }

  /*
   * This is normalized angular parameterization,
   * not equal arc-length parameterization.
   */

  return getEllipsePointAtAngle(descriptor, parameter * TAU, options);
}

/* =========================================================
 * 24. FOCAL POINTS
 * ======================================================= */

export function getEllipseFocalPoints(descriptor, options = {}) {
  if (
    !isEllipseDescriptor(descriptor) ||
    !safeRecord(options) ||
    !hasOnlyFields(options, ["world"])
  ) {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_INPUT,
      "Invalid focal-point input.",
    );
  }

  const { world = false } = options;

  if (typeof world !== "boolean") {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_INPUT,
      "World-space option must be boolean.",
    );
  }

  const distance = calculateEllipseFocalDistance(descriptor);

  const localPoints = [
    principalToLocalUnchecked(descriptor, {
      x: -distance,
      y: 0,
    }),

    principalToLocalUnchecked(descriptor, {
      x: distance,
      y: 0,
    }),
  ];

  if (!world) {
    return success({
      first: localPoints[0],
      second: localPoints[1],
      focalDistance: distance,
      coincident: distance === 0,
      coordinateSpace: "local",
    });
  }

  const converted = localPoints.map((point) =>
    ellipseLocalPointToWorld(point, descriptor.plane, descriptor.origin),
  );

  const invalid = converted.find((result) => !result.ok);

  if (invalid) {
    return invalid;
  }

  return success({
    first: converted[0].value,
    second: converted[1].value,
    focalDistance: distance,
    coincident: distance === 0,
    coordinateSpace: "world",
  });
}

/* =========================================================
 * 25. PRINCIPAL-AXIS POINTS
 * ======================================================= */

export function getEllipsePrincipalAxisPoints(descriptor, options = {}) {
  if (!isEllipseDescriptor(descriptor)) {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_DESCRIPTOR,
      "Invalid ellipse descriptor.",
    );
  }

  const points = ELLIPSE_PRINCIPAL_PARAMETERS.map((angle) =>
    getEllipsePointAtAngle(descriptor, angle, options),
  );

  const invalid = points.find((result) => !result.ok);

  if (invalid) {
    return invalid;
  }

  return success({
    majorPositive: points[0].value,

    minorPositive: points[1].value,

    majorNegative: points[2].value,

    minorNegative: points[3].value,
  });
}

/* =========================================================
 * 26. CARDINAL EXTREMA POINTS
 * ======================================================= */

export function getEllipseCardinalPoints(descriptor, options = {}) {
  if (!isEllipseDescriptor(descriptor)) {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_DESCRIPTOR,
      "Invalid ellipse descriptor.",
    );
  }

  const { majorRadius: a, minorRadius: b, rotation } = descriptor;

  const cosine = Math.cos(rotation);

  const sine = Math.sin(rotation);

  /*
   * For x = A cos(t) + B sin(t),
   * the maximum occurs at atan2(B, A).
   *
   * Cardinal extrema differ from principal-axis
   * endpoints when the ellipse is rotated.
   */

  const maximumX = Math.atan2(-b * sine, a * cosine);

  const maximumY = Math.atan2(b * cosine, a * sine);

  const parameters = {
    right: maximumX,

    left: maximumX + Math.PI,

    top: maximumY,

    bottom: maximumY + Math.PI,
  };

  const result = {};

  for (const [key, angle] of Object.entries(parameters)) {
    const point = getEllipsePointAtAngle(
      descriptor,
      normalizeAngle(angle),
      options,
    );

    if (!point.ok) {
      return point;
    }

    result[key] = point.value;
  }

  return success(result);
}

/* =========================================================
 * 27. TANGENT CALCULATION
 * ======================================================= */

export function getEllipseTangentAtAngle(descriptor, angle) {
  if (
    !isEllipseDescriptor(descriptor) ||
    !isFiniteNumber(angle) ||
    Math.abs(angle) > TAU * 2
  ) {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_PARAMETER,
      "Invalid tangent parameter.",
    );
  }

  const derivative = {
    x: -descriptor.majorRadius * Math.sin(angle),

    y: descriptor.minorRadius * Math.cos(angle),
  };

  const length = Math.hypot(derivative.x, derivative.y);

  if (length <= ELLIPSE_DEFAULTS.zeroTolerance) {
    return failure(
      ELLIPSE_ERROR_CODE.DEGENERATE_ELLIPSE,
      "Ellipse tangent is degenerate.",
    );
  }

  return success(
    rotateVector(
      {
        x: derivative.x / length,
        y: derivative.y / length,
      },
      descriptor.rotation,
    ),
  );
}

/* =========================================================
 * 28. OUTWARD NORMAL CALCULATION
 * ======================================================= */

export function getEllipseNormalAtAngle(descriptor, angle) {
  if (
    !isEllipseDescriptor(descriptor) ||
    !isFiniteNumber(angle) ||
    Math.abs(angle) > TAU * 2
  ) {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_PARAMETER,
      "Invalid normal parameter.",
    );
  }

  /*
   * Outward gradient direction:
   *
   * (cos(t) / a, sin(t) / b)
   */

  const normal = {
    x: Math.cos(angle) / descriptor.majorRadius,

    y: Math.sin(angle) / descriptor.minorRadius,
  };

  const length = Math.hypot(normal.x, normal.y);

  if (!isFiniteNumber(length) || length <= ELLIPSE_DEFAULTS.zeroTolerance) {
    return failure(
      ELLIPSE_ERROR_CODE.DEGENERATE_ELLIPSE,
      "Ellipse normal is degenerate.",
    );
  }

  return success(
    rotateVector(
      {
        x: normal.x / length,
        y: normal.y / length,
      },
      descriptor.rotation,
    ),
  );
}

export function getEllipseTangentAtParameter(descriptor, parameter) {
  if (!isFiniteNumber(parameter) || parameter < 0 || parameter > 1) {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_PARAMETER,
      "Invalid normalized tangent parameter.",
    );
  }

  return getEllipseTangentAtAngle(descriptor, parameter * TAU);
}

export function getEllipseNormalAtParameter(descriptor, parameter) {
  if (!isFiniteNumber(parameter) || parameter < 0 || parameter > 1) {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_PARAMETER,
      "Invalid normalized normal parameter.",
    );
  }

  return getEllipseNormalAtAngle(descriptor, parameter * TAU);
}

/* =========================================================
 * 29. CURVATURE
 * ======================================================= */

export function calculateEllipseCurvature(descriptor, angle) {
  if (
    !isEllipseDescriptor(descriptor) ||
    !isFiniteNumber(angle) ||
    Math.abs(angle) > TAU * 2
  ) {
    return null;
  }

  const a = descriptor.majorRadius;

  const b = descriptor.minorRadius;

  const speed = Math.hypot(a * Math.sin(angle), b * Math.cos(angle));

  return (a * b) / speed ** 3;
}

/* =========================================================
 * 30. IMPLICIT ELLIPSE EQUATION
 * ======================================================= */

export function evaluateEllipseImplicitEquation(descriptor, point) {
  const local = normalizeEllipsePoint(point);

  if (!isEllipseDescriptor(descriptor) || !local) {
    return null;
  }

  const principal = localToPrincipalUnchecked(descriptor, local);

  /*
   * F(x, y) = x²/a² + y²/b² - 1
   *
   * F < 0: interior
   * F = 0: boundary
   * F > 0: exterior
   */

  return (
    (principal.x / descriptor.majorRadius) ** 2 +
    (principal.y / descriptor.minorRadius) ** 2 -
    1
  );
}

export function classifyEllipsePoint(descriptor, point, tolerance = 1e-9) {
  if (!isFiniteNumber(tolerance) || tolerance < 0 || tolerance > 1e-6) {
    return null;
  }

  const value = evaluateEllipseImplicitEquation(descriptor, point);

  if (!isFiniteNumber(value)) {
    return null;
  }

  if (Math.abs(value) <= tolerance) {
    return "boundary";
  }

  return value < 0 ? "inside" : "outside";
}

export function isPointInsideEllipse(
  descriptor,
  point,
  includeBoundary = true,
) {
  if (typeof includeBoundary !== "boolean") {
    return false;
  }

  const classification = classifyEllipsePoint(descriptor, point);

  return (
    classification === "inside" ||
    (includeBoundary && classification === "boundary")
  );
}

/* =========================================================
 * 31. CLOSEST-POINT SOLVER CONFIGURATION
 * ======================================================= */

function validateClosestPointOptions(options) {
  if (
    !safeRecord(options) ||
    !hasOnlyFields(options, ["maximumIterations", "tolerance"])
  ) {
    return null;
  }

  const {
    maximumIterations = ELLIPSE_DEFAULTS.closestPointDefaultIterations,

    tolerance = ELLIPSE_DEFAULTS.closestPointTolerance,
  } = options;

  if (
    !Number.isSafeInteger(maximumIterations) ||
    maximumIterations < 1 ||
    maximumIterations > ELLIPSE_DEFAULTS.closestPointMaximumIterations ||
    !isFiniteNumber(tolerance) ||
    tolerance < 1e-15 ||
    tolerance > 1e-6
  ) {
    return null;
  }

  return {
    maximumIterations,
    tolerance,
  };
}

/* =========================================================
 * 32. BOUNDED CLOSEST-POINT ROOT SOLVER
 * ======================================================= */

/**
 * Closest point on an axis-aligned ellipse.
 *
 * Uses a first-quadrant reflection followed
 * by a monotonic Lagrange-multiplier root.
 *
 * For a >= b > 0 and target (x, y):
 *
 * qx = a²x / (lambda + a²)
 * qy = b²y / (lambda + b²)
 *
 * Solve:
 *
 * qx²/a² + qy²/b² = 1
 *
 * The minor-axis-zero case is handled
 * analytically because it may have multiple
 * equally close boundary points.
 *
 * All intermediate calculations are normalized
 * by the major radius.
 */

function solvePrincipalClosestPoint(a, b, target, options) {
  const x = Math.abs(target.x);

  const y = Math.abs(target.y);

  const signX = target.x < 0 ? -1 : 1;

  const signY = target.y < 0 ? -1 : 1;

  const { maximumIterations, tolerance } = options;

  function makeResult(qx, qy, diagnostics) {
    const point = {
      x: cleanZero(qx * signX),
      y: cleanZero(qy * signY),
    };

    const residual = Math.abs((point.x / a) ** 2 + (point.y / b) ** 2 - 1);

    return {
      point,
      ...diagnostics,
      residual,
    };
  }

  /*
   * Circular special case.
   */

  if (a === b) {
    const distance = Math.hypot(x, y);

    if (distance === 0) {
      return makeResult(a, 0, {
        converged: true,
        iterations: 0,
        ambiguous: true,
        status: ELLIPSE_CLOSEST_POINT_STATUS.AMBIGUOUS,
        method: "circle-center",
      });
    }

    return makeResult((a * x) / distance, (a * y) / distance, {
      converged: true,
      iterations: 0,
      ambiguous: false,
      status: ELLIPSE_CLOSEST_POINT_STATUS.ANALYTIC,
      method: "circle-radial",
    });
  }

  /*
   * Exact major-axis target.
   *
   * An interior point near the center can
   * have two symmetric nearest points.
   */

  if (y === 0) {
    const difference = (a - b) * (a + b);

    const threshold = difference / a;

    if (x < threshold) {
      const qx = (a * a * x) / difference;

      const qy = b * Math.sqrt(Math.max(0, 1 - (qx / a) ** 2));

      return makeResult(qx, qy, {
        converged: true,
        iterations: 0,
        ambiguous: qy > 0,
        status: ELLIPSE_CLOSEST_POINT_STATUS.AMBIGUOUS,
        method: "major-axis-analytic",
      });
    }

    return makeResult(a, 0, {
      converged: true,
      iterations: 0,
      ambiguous: false,
      status: ELLIPSE_CLOSEST_POINT_STATUS.ANALYTIC,
      method: "major-axis-endpoint",
    });
  }

  /*
   * Exact minor-axis target.
   */

  if (x === 0) {
    return makeResult(0, b, {
      converged: true,
      iterations: 0,
      ambiguous: false,
      status: ELLIPSE_CLOSEST_POINT_STATUS.ANALYTIC,
      method: "minor-axis-endpoint",
    });
  }

  const ratio = b / a;

  const ratioSquared = ratio * ratio;

  const px = x / a;

  const py = y / a;

  /*
   * Shift the multiplier:
   *
   * s = lambda/a² + (b/a)²
   *
   * s > 0 avoids subtractive cancellation
   * near the interior singularity.
   */

  const difference = (1 - ratio) * (1 + ratio);

  function equation(s) {
    const termX = px / (s + difference);

    const termY = (ratio * py) / s;

    return termX * termX + termY * termY - 1;
  }

  /*
   * The lower endpoint guarantees that the
   * second squared term is at least one.
   *
   * The upper endpoint is a conservative
   * finite bracket for the monotonic root.
   */

  let lower = ratio * py;

  let upper = Math.hypot(px, ratio * py) + ratioSquared + 1;

  if (
    lower <= 0 ||
    !isFiniteNumber(lower) ||
    !isFiniteNumber(upper) ||
    lower >= upper
  ) {
    return {
      converged: false,
      iterations: 0,
      ambiguous: false,
      residual: null,
      status: ELLIPSE_CLOSEST_POINT_STATUS.ITERATION_LIMIT,
      method: "invalid-root-bracket",
      point: null,
    };
  }

  let s = lower;

  let iterations = 0;

  let converged = false;

  for (let index = 0; index < maximumIterations; index += 1) {
    /*
     * Geometric midpoint accelerates convergence
     * when the positive bracket spans many
     * orders of magnitude.
     */

    s =
      upper / lower > 4
        ? Math.sqrt(lower) * Math.sqrt(upper)
        : lower + (upper - lower) / 2;

    const residual = equation(s);

    iterations = index + 1;

    if (isFiniteNumber(residual) && Math.abs(residual) <= tolerance) {
      converged = true;
      break;
    }

    if (residual > 0) {
      if (s === lower) {
        break;
      }

      lower = s;
    } else {
      if (s === upper) {
        break;
      }

      upper = s;
    }
  }

  const qx = (a * px) / (s + difference);

  const qy = (a * ratioSquared * py) / s;

  const result = makeResult(qx, qy, {
    converged,
    iterations,
    ambiguous: false,
    status: converged
      ? ELLIPSE_CLOSEST_POINT_STATUS.CONVERGED
      : ELLIPSE_CLOSEST_POINT_STATUS.ITERATION_LIMIT,
    method: "monotonic-bracketed-root",
    bracket: {
      lower,
      upper,
    },
  });

  /*
   * Require a finite solution and a small
   * ellipse-equation residual.
   */

  result.converged =
    result.converged &&
    isFiniteNumber(result.point.x) &&
    isFiniteNumber(result.point.y) &&
    isFiniteNumber(result.residual) &&
    result.residual <= Math.max(tolerance * 4, 1e-14);

  if (!result.converged) {
    result.status = ELLIPSE_CLOSEST_POINT_STATUS.ITERATION_LIMIT;
  }

  return result;
}

/* =========================================================
 * 33. LOCAL CLOSEST-POINT CALCULATION
 * ======================================================= */

function closestPointUnchecked(descriptor, target, options) {
  const principal = localToPrincipalUnchecked(descriptor, target);

  const solution = solvePrincipalClosestPoint(
    descriptor.majorRadius,
    descriptor.minorRadius,
    principal,
    options,
  );

  const diagnostics = {
    converged: solution.converged,

    iterations: solution.iterations,

    maximumIterations: options.maximumIterations,

    tolerance: options.tolerance,

    residual: isFiniteNumber(solution.residual) ? solution.residual : null,

    status: solution.status,

    method: solution.method,

    ambiguous: solution.ambiguous,
  };

  if (
    !solution.converged ||
    !solution.point ||
    !isFiniteNumber(solution.residual) ||
    solution.residual > Math.max(options.tolerance * 4, 1e-14)
  ) {
    return failure(
      ELLIPSE_ERROR_CODE.CONVERGENCE_FAILED,
      "Closest-point solver did not converge within the configured limits.",
      null,
      diagnostics,
    );
  }

  const point = principalToLocalUnchecked(descriptor, solution.point);

  const distance = pointDistance(target, point);

  const angle = normalizeAngle(
    Math.atan2(
      solution.point.y / descriptor.minorRadius,

      solution.point.x / descriptor.majorRadius,
    ),
  );

  return success({
    point,

    principalPoint: solution.point,

    angle,

    parameter: angle / TAU,

    distance,

    distanceSquared: distance ** 2,

    coordinateSpace: "local",

    lengthUnit: "mm",

    approximate: solution.method === "monotonic-bracketed-root",

    diagnostics,
  });
}

export function getClosestPointOnEllipse(descriptor, point, options = {}) {
  if (!isEllipseDescriptor(descriptor)) {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_DESCRIPTOR,
      "Invalid ellipse descriptor.",
    );
  }

  const target = normalizeEllipsePoint(point);

  const solverOptions = validateClosestPointOptions(options);

  if (!target || !solverOptions) {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_INPUT,
      "Invalid closest-point target or solver options.",
    );
  }

  return closestPointUnchecked(descriptor, target, solverOptions);
}

/* =========================================================
 * 34. WORLD CLOSEST-POINT CALCULATION
 * ======================================================= */

export function getClosestWorldPointOnEllipse(descriptor, point, options = {}) {
  if (!isEllipseDescriptor(descriptor)) {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_DESCRIPTOR,
      "Invalid ellipse descriptor.",
    );
  }

  const target = normalizeEllipseWorldPoint(point);

  const solverOptions = validateClosestPointOptions(options);

  if (!target || !solverOptions) {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_INPUT,
      "Invalid world-space closest-point input.",
    );
  }

  let projection;

  try {
    projection = worldToPlane(target, descriptor.plane, descriptor.origin);
  } catch {
    return failure(
      ELLIPSE_ERROR_CODE.DEPENDENCY_CONTRACT_MISMATCH,
      "World-space projection failed.",
    );
  }

  if (
    !projection ||
    !isFiniteNumber(projection.u) ||
    !isFiniteNumber(projection.v) ||
    !isFiniteNumber(projection.distance)
  ) {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_POINT,
      "Invalid projected point.",
    );
  }

  /*
   * The closest point to an off-plane target
   * is obtained by first projecting it onto
   * the construction plane.
   */

  const closest = closestPointUnchecked(
    descriptor,
    {
      x: projection.u,
      y: projection.v,
    },
    solverOptions,
  );

  if (!closest.ok) {
    return closest;
  }

  const world = ellipseLocalPointToWorld(
    closest.value.point,
    descriptor.plane,
    descriptor.origin,
  );

  if (!world.ok) {
    return world;
  }

  const distance = Math.hypot(
    target.x - world.value.x,
    target.y - world.value.y,
    target.z - world.value.z,
  );

  return success({
    ...closest.value,

    point: world.value,

    localPoint: closest.value.point,

    planeDistance: projection.distance,

    distance,

    distanceSquared: distance ** 2,

    coordinateSpace: "world",
  });
}

/* =========================================================
 * 35. BOUNDARY POINT DETECTION
 * ======================================================= */

export function isPointOnEllipse(
  descriptor,
  point,
  tolerance = ELLIPSE_DEFAULTS.pointTolerance,
) {
  if (
    !isFiniteNumber(tolerance) ||
    tolerance < 0 ||
    tolerance > ELLIPSE_DEFAULTS.linearTolerance
  ) {
    return false;
  }

  const closest = getClosestPointOnEllipse(descriptor, point);

  return closest.ok && closest.value.distance <= tolerance;
}

export function isWorldPointOnEllipse(
  descriptor,
  point,
  tolerance = ELLIPSE_DEFAULTS.pointTolerance,
) {
  if (
    !isFiniteNumber(tolerance) ||
    tolerance < 0 ||
    tolerance > ELLIPSE_DEFAULTS.linearTolerance
  ) {
    return false;
  }

  const closest = getClosestWorldPointOnEllipse(descriptor, point);

  return closest.ok && closest.value.distance <= tolerance;
}

/* =========================================================
 * 36. ANALYTIC LOCAL BOUNDING BOX
 * ======================================================= */

export function getEllipseLocalBoundingBox(descriptor) {
  if (!isEllipseDescriptor(descriptor)) {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_DESCRIPTOR,
      "Invalid ellipse descriptor.",
    );
  }

  return success({
    ...getLocalBoundsUnchecked(descriptor),

    dimensions: 2,

    coordinateSpace: "local",

    analytic: true,

    lengthUnit: "mm",
  });
}

/* =========================================================
 * 37. ANALYTIC WORLD BOUNDING BOX
 * ======================================================= */

export function getEllipseWorldBoundingBox(descriptor) {
  if (!isEllipseDescriptor(descriptor)) {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_DESCRIPTOR,
      "Invalid ellipse descriptor.",
    );
  }

  try {
    const bounds = getWorldBoundsUnchecked(descriptor);

    if (!bounds) {
      return failure(
        ELLIPSE_ERROR_CODE.INVALID_PLANE,
        "World bounding box could not be calculated.",
      );
    }

    return success({
      ...bounds,

      dimensions: 3,

      coordinateSpace: "world",

      analytic: true,

      lengthUnit: "mm",
    });
  } catch {
    return failure(
      ELLIPSE_ERROR_CODE.DEPENDENCY_CONTRACT_MISMATCH,
      "World bounding-box calculation failed.",
    );
  }
}

/* =========================================================
 * 38. PREVIEW SEGMENT CONFIGURATION
 * ======================================================= */

export function validateEllipseSegmentCount(segments) {
  const valid =
    Number.isSafeInteger(segments) &&
    segments >= ELLIPSE_DEFAULTS.minimumSegments &&
    segments <= ELLIPSE_DEFAULTS.maximumSegments;

  return validationResult(
    valid
      ? []
      : [
          createEllipseError(
            ELLIPSE_ERROR_CODE.INVALID_SEGMENT_COUNT,
            `Segments must be an integer between ${
              ELLIPSE_DEFAULTS.minimumSegments
            } and ${ELLIPSE_DEFAULTS.maximumSegments}.`,
            "segments",
          ),
        ],
  );
}

export function calculateEllipseSegmentCount(
  descriptor,
  maximumChordError = 0.01,
) {
  if (
    !isEllipseDescriptor(descriptor) ||
    !isFiniteNumber(maximumChordError) ||
    maximumChordError <= 0
  ) {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_INPUT,
      "A positive chord-error tolerance is required.",
    );
  }

  /*
   * An ellipse is a linear transformation of
   * the unit circle.
   *
   * Its largest stretch is the major radius.
   * Therefore:
   *
   * error <= a * (1 - cos(PI / segments))
   *
   * This provides a conservative chord-error
   * bound for uniform angular sampling.
   */

  const a = descriptor.majorRadius;

  const ratio = clamp(maximumChordError / (2 * a), 0, 1);

  const halfSegmentAngle = 2 * Math.asin(Math.sqrt(ratio));

  const requiredSegments =
    halfSegmentAngle > 0 ? Math.ceil(Math.PI / halfSegmentAngle) : Infinity;

  const segments = clamp(
    requiredSegments,
    ELLIPSE_DEFAULTS.minimumSegments,
    ELLIPSE_DEFAULTS.maximumSegments,
  );

  const chordErrorUpperBound = 2 * a * Math.sin(Math.PI / (2 * segments)) ** 2;

  return success({
    segments,

    requiredSegments: Number.isSafeInteger(requiredSegments)
      ? requiredSegments
      : null,

    requestedChordError: maximumChordError,

    chordErrorUpperBound,

    toleranceSatisfied: chordErrorUpperBound <= maximumChordError,

    limitedByMaximum: requiredSegments > ELLIPSE_DEFAULTS.maximumSegments,

    conservativeBound: true,

    previewOnly: true,
  });
}

/* =========================================================
 * 39. PREVIEW RESOURCE-BUDGET VALIDATION
 * ======================================================= */

export function validateEllipsePreviewBudget(segments) {
  const segmentReport = validateEllipseSegmentCount(segments);

  if (!segmentReport.valid) {
    return segmentReport;
  }

  const vertexCount = segments;

  const indexCount = segments * 2;

  const issues = [];

  if (
    vertexCount > BASIC_TOOLS_PREVIEW_CONFIG.maximumVerticesPerEntity ||
    vertexCount > BASIC_TOOLS_PREVIEW_CONFIG.maximumPreviewVertices ||
    segments > BASIC_TOOLS_PREVIEW_CONFIG.maximumPreviewSegments
  ) {
    issues.push(
      createEllipseError(
        ELLIPSE_ERROR_CODE.RESOURCE_LIMIT_EXCEEDED,
        "Ellipse preview exceeds configured resource limits.",
      ),
    );
  }

  try {
    const sharedReport = validatePreviewBudget({
      objects: 1,

      vertices: vertexCount,

      verticesPerEntity: vertexCount,

      segments,
    });

    if (sharedReport.valid !== true) {
      issues.push(
        createEllipseError(
          ELLIPSE_ERROR_CODE.RESOURCE_LIMIT_EXCEEDED,
          "Shared preview budget validation failed.",
        ),
      );
    }
  } catch {
    issues.push(
      createEllipseError(
        ELLIPSE_ERROR_CODE.DEPENDENCY_CONTRACT_MISMATCH,
        "Shared preview budget could not be verified.",
      ),
    );
  }

  return deepFreeze({
    ...validationResult(issues),

    segments,

    vertexCount,

    indexCount,

    previewObjectCount: 1,
  });
}

/* =========================================================
 * 40. ELLIPSE POINT SAMPLING
 * ======================================================= */

export function sampleEllipsePoints(
  descriptor,
  segments = ELLIPSE_DEFAULTS.defaultSegments,
  options = {},
) {
  if (
    !isEllipseDescriptor(descriptor) ||
    !safeRecord(options) ||
    !hasOnlyFields(options, ["world"])
  ) {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_INPUT,
      "Invalid ellipse sampling input.",
    );
  }

  const { world = false } = options;

  if (typeof world !== "boolean") {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_INPUT,
      "World-space option must be boolean.",
    );
  }

  const budget = validateEllipsePreviewBudget(segments);

  if (!budget.valid) {
    return firstFailure(budget);
  }

  const points = [];

  /*
   * Sample [0, 2PI).
   *
   * Do not duplicate the first vertex.
   * The index buffer closes the profile.
   */

  for (let index = 0; index < segments; index += 1) {
    const angle = (TAU * index) / segments;

    const local = evaluatePoint(descriptor, angle);

    if (!normalizeEllipsePoint(local)) {
      return failure(
        ELLIPSE_ERROR_CODE.COORDINATE_LIMIT_EXCEEDED,
        "Sampled local point exceeds coordinate limits.",
      );
    }

    if (world) {
      let converted;

      try {
        converted = localToWorldUnchecked(
          local,
          descriptor.plane,
          descriptor.origin,
        );
      } catch {
        return failure(
          ELLIPSE_ERROR_CODE.DEPENDENCY_CONTRACT_MISMATCH,
          "Preview coordinate conversion failed.",
        );
      }

      if (!normalizeEllipseWorldPoint(converted)) {
        return failure(
          ELLIPSE_ERROR_CODE.INVALID_POINT,
          "Invalid sampled world point.",
        );
      }

      points.push(converted);
    } else {
      points.push(local);
    }
  }

  return success(points);
}

/* =========================================================
 * 41. CLOSED-SEGMENT INDEX GENERATION
 * ======================================================= */

export function createEllipsePreviewIndices(segments) {
  const budget = validateEllipsePreviewBudget(segments);

  if (!budget.valid) {
    return firstFailure(budget);
  }

  const indices = [];

  for (let index = 0; index < segments; index += 1) {
    indices.push(index, (index + 1) % segments);
  }

  return success(indices);
}

/* =========================================================
 * 42. SERIALIZABLE PREVIEW GEOMETRY
 * ======================================================= */

export function createEllipsePreviewGeometry(descriptor, options = {}) {
  if (
    !isEllipseDescriptor(descriptor) ||
    !safeRecord(options) ||
    !hasOnlyFields(options, ["segments", "world"])
  ) {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_INPUT,
      "Invalid ellipse preview input.",
    );
  }

  const {
    segments = ELLIPSE_DEFAULTS.defaultSegments,

    world = true,
  } = options;

  if (typeof world !== "boolean") {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_INPUT,
      "World-space option must be boolean.",
    );
  }

  const budget = validateEllipsePreviewBudget(segments);

  if (!budget.valid) {
    return firstFailure(budget);
  }

  const sampled = sampleEllipsePoints(descriptor, segments, { world });

  if (!sampled.ok) {
    return sampled;
  }

  const indices = createEllipsePreviewIndices(segments);

  if (!indices.ok) {
    return indices;
  }

  const vertices = [];

  sampled.value.forEach((point) => {
    vertices.push(point.x, point.y, world ? point.z : 0);
  });

  const boundingBox = world
    ? getEllipseWorldBoundingBox(descriptor)
    : getEllipseLocalBoundingBox(descriptor);

  if (!boundingBox.ok) {
    return boundingBox;
  }

  const preview = {
    primitiveId: descriptor.id,

    primitiveType: SKETCH_PRIMITIVE.ELLIPSE,

    topology: ELLIPSE_PREVIEW_TOPOLOGY.LINE_SEGMENTS,

    coordinateSpace: world ? "world" : "local",

    vertices,

    indices: [...indices.value],

    vertexStride: 3,

    vertexCount: budget.vertexCount,

    indexCount: budget.indexCount,

    segmentCount: segments,

    closed: true,

    boundingBox: boundingBox.value,

    construction: descriptor.construction,

    previewOnly: true,

    exactGeometry: false,

    executionEnabled: false,

    lengthUnit: "mm",
  };

  const report = validateEllipsePreviewGeometry(preview);

  if (!report.valid) {
    return firstFailure(report);
  }

  return success(preview);
}

/* =========================================================
 * 43. PREVIEW BOUNDING-BOX VALIDATION
 * ======================================================= */

function validatePreviewBounds(bounds, coordinateSpace) {
  const dimensions = coordinateSpace === "world" ? 3 : 2;

  const axes = dimensions === 3 ? ["x", "y", "z"] : ["x", "y"];

  return (
    isPlainObject(bounds) &&
    bounds.dimensions === dimensions &&
    bounds.coordinateSpace === coordinateSpace &&
    bounds.analytic === true &&
    bounds.lengthUnit === "mm" &&
    ["min", "max", "size", "center"].every(
      (key) =>
        isPlainObject(bounds[key]) &&
        axes.every((axis) => isFiniteNumber(bounds[key][axis])),
    ) &&
    boundsWithinLimits(bounds, axes) &&
    axes.every(
      (axis) =>
        bounds.size[axis] >= 0 &&
        nearlyEqual(bounds.size[axis], bounds.max[axis] - bounds.min[axis]) &&
        nearlyEqual(
          bounds.center[axis],
          (bounds.min[axis] + bounds.max[axis]) / 2,
        ),
    )
  );
}

/* =========================================================
 * 44. PREVIEW GEOMETRY VALIDATION
 * ======================================================= */

export function validateEllipsePreviewGeometry(preview, descriptor = null) {
  const issues = [];

  if (!safeRecord(preview)) {
    return validationResult([
      createEllipseError(
        ELLIPSE_ERROR_CODE.NON_SERIALIZABLE_VALUE,
        "Invalid serializable preview geometry.",
      ),
    ]);
  }

  const expectedFields = [
    "primitiveId",
    "primitiveType",
    "topology",
    "coordinateSpace",
    "vertices",
    "indices",
    "vertexStride",
    "vertexCount",
    "indexCount",
    "segmentCount",
    "closed",
    "boundingBox",
    "construction",
    "previewOnly",
    "exactGeometry",
    "executionEnabled",
    "lengthUnit",
  ];

  if (
    Object.keys(preview).length !== expectedFields.length ||
    !hasOnlyFields(preview, expectedFields)
  ) {
    return validationResult([
      createEllipseError(
        ELLIPSE_ERROR_CODE.INVALID_INPUT,
        "Invalid preview descriptor fields.",
      ),
    ]);
  }

  const budget = validateEllipsePreviewBudget(preview.segmentCount);

  if (!budget.valid) {
    return budget;
  }

  if (
    !isIdentifier(preview.primitiveId) ||
    preview.primitiveType !== SKETCH_PRIMITIVE.ELLIPSE ||
    preview.topology !== ELLIPSE_PREVIEW_TOPOLOGY.LINE_SEGMENTS ||
    !["local", "world"].includes(preview.coordinateSpace) ||
    preview.vertexStride !== 3 ||
    preview.vertexCount !== budget.vertexCount ||
    preview.indexCount !== budget.indexCount ||
    preview.closed !== true ||
    preview.previewOnly !== true ||
    preview.exactGeometry !== false ||
    preview.executionEnabled !== false ||
    preview.lengthUnit !== "mm" ||
    typeof preview.construction !== "boolean"
  ) {
    issues.push(
      createEllipseError(
        ELLIPSE_ERROR_CODE.INVALID_INPUT,
        "Invalid ellipse preview contract.",
      ),
    );
  }

  if (
    !Array.isArray(preview.vertices) ||
    preview.vertices.length !== budget.vertexCount * 3 ||
    preview.vertices.some((value) => !isBoundedCoordinate(value))
  ) {
    issues.push(
      createEllipseError(
        ELLIPSE_ERROR_CODE.INVALID_POINT,
        "Invalid preview vertex buffer.",
        "vertices",
      ),
    );
  }

  if (
    !Array.isArray(preview.indices) ||
    preview.indices.length !== budget.indexCount
  ) {
    issues.push(
      createEllipseError(
        ELLIPSE_ERROR_CODE.INVALID_INPUT,
        "Invalid preview index buffer.",
        "indices",
      ),
    );
  } else {
    for (let index = 0; index < preview.segmentCount; index += 1) {
      if (
        preview.indices[index * 2] !== index ||
        preview.indices[index * 2 + 1] !== (index + 1) % preview.segmentCount
      ) {
        issues.push(
          createEllipseError(
            ELLIPSE_ERROR_CODE.INVALID_INPUT,
            "Invalid closed-segment topology.",
            "indices",
          ),
        );

        break;
      }
    }
  }

  if (!validatePreviewBounds(preview.boundingBox, preview.coordinateSpace)) {
    issues.push(
      createEllipseError(
        ELLIPSE_ERROR_CODE.INVALID_INPUT,
        "Invalid analytic bounding box.",
        "boundingBox",
      ),
    );
  }

  if (issues.length > 0) {
    return validationResult(issues);
  }

  const bounds = preview.boundingBox;

  const axes =
    preview.coordinateSpace === "world" ? ["x", "y", "z"] : ["x", "y"];

  const points = [];

  for (let index = 0; index < preview.vertices.length; index += 3) {
    const point = {
      x: preview.vertices[index],

      y: preview.vertices[index + 1],

      z: preview.vertices[index + 2],
    };

    const inside = axes.every(
      (axis) =>
        point[axis] >= bounds.min[axis] - ELLIPSE_DEFAULTS.linearTolerance &&
        point[axis] <= bounds.max[axis] + ELLIPSE_DEFAULTS.linearTolerance,
    );

    if (!inside || (preview.coordinateSpace === "local" && point.z !== 0)) {
      issues.push(
        createEllipseError(
          ELLIPSE_ERROR_CODE.INVALID_POINT,
          "Preview vertex is outside its bounds.",
          "vertices",
        ),
      );

      break;
    }

    points.push(point);
  }

  /*
   * Bounded duplicate-point detection.
   *
   * Maximum configured preview segment count
   * is checked before this operation.
   */

  if (issues.length === 0) {
    duplicateSearch: for (let first = 0; first < points.length; first += 1) {
      for (let second = first + 1; second < points.length; second += 1) {
        const distance = Math.hypot(
          points[first].x - points[second].x,

          points[first].y - points[second].y,

          points[first].z - points[second].z,
        );

        if (distance <= ELLIPSE_DEFAULTS.pointTolerance) {
          issues.push(
            createEllipseError(
              ELLIPSE_ERROR_CODE.DEGENERATE_ELLIPSE,
              "Duplicate or indistinguishable preview vertices.",
              "vertices",
            ),
          );

          break duplicateSearch;
        }
      }
    }
  }

  /*
   * Descriptor correspondence is optional.
   * Structural validity alone does not prove
   * that a preview represents the ellipse.
   */

  if (descriptor !== null && issues.length === 0) {
    const expected = createEllipsePreviewGeometry(descriptor, {
      segments: preview.segmentCount,

      world: preview.coordinateSpace === "world",
    });

    if (
      !expected.ok ||
      expected.value.primitiveId !== preview.primitiveId ||
      expected.value.construction !== preview.construction ||
      expected.value.vertices.some(
        (value, index) => !nearlyEqual(value, preview.vertices[index]),
      ) ||
      axes.some(
        (axis) =>
          !nearlyEqual(
            expected.value.boundingBox.min[axis],
            bounds.min[axis],
          ) ||
          !nearlyEqual(expected.value.boundingBox.max[axis], bounds.max[axis]),
      )
    ) {
      issues.push(
        createEllipseError(
          ELLIPSE_ERROR_CODE.INVALID_INPUT,
          "Preview does not match its ellipse descriptor.",
        ),
      );
    }
  }

  return deepFreeze({
    ...validationResult(issues),

    descriptorCorrespondenceVerified:
      descriptor !== null && issues.length === 0,
  });
}

/* =========================================================
 * 45. CANONICAL SKETCH ENTITY ADAPTER
 * ======================================================= */

/**
 * Converts the local primitive descriptor
 * into the previously delivered sketchTypes
 * entity contract.
 *
 * No workspace insertion is performed.
 *
 * The adapter requires explicit sketch and
 * construction-plane identifiers.
 */

export function createEllipseSketchEntity(descriptor, options = {}) {
  if (
    !isEllipseDescriptor(descriptor) ||
    !safeRecord(options) ||
    !hasOnlyFields(options, ["sketchId", "planeId", "revision", "metadata"])
  ) {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_INPUT,
      "Invalid sketch entity adapter input.",
    );
  }

  const {
    sketchId = descriptor.sketchId,
    planeId,
    revision = 0,
    metadata = {
      name: descriptor.name,
    },
  } = options;

  if (
    !isIdentifier(sketchId) ||
    !isIdentifier(planeId) ||
    !Number.isSafeInteger(revision) ||
    revision < 0 ||
    (descriptor.sketchId !== null && descriptor.sketchId !== sketchId)
  ) {
    return failure(
      ELLIPSE_ERROR_CODE.INVALID_IDENTIFIER,
      "Valid matching sketch and plane identifiers are required.",
    );
  }

  if (
    typeof SketchTypes.createSketchEllipse !== "function" ||
    typeof SketchTypes.validateSketchEntity !== "function"
  ) {
    return failure(
      ELLIPSE_ERROR_CODE.DEPENDENCY_CONTRACT_MISMATCH,
      "Required sketch entity exports are unavailable.",
    );
  }

  try {
    const entity = SketchTypes.createSketchEllipse({
      id: descriptor.id,

      sketchId,

      planeId,

      revision,

      parameters: {
        center: [descriptor.center.x, descriptor.center.y],

        majorRadius: descriptor.majorRadius,

        minorRadius: descriptor.minorRadius,

        rotation: descriptor.rotation,
      },

      metadata: cloneSerializable(metadata),

      constraintIds: [...descriptor.constraintIds],

      construction: descriptor.construction,

      visible: true,

      locked: false,
    });

    const report = SketchTypes.validateSketchEntity(entity);

    if (
      report.valid !== true ||
      entity.executionEnabled !== false ||
      !inspectSerializable(entity).valid
    ) {
      return failure(
        ELLIPSE_ERROR_CODE.DEPENDENCY_CONTRACT_MISMATCH,
        "Canonical sketch entity validation failed.",
      );
    }

    return success(cloneSerializable(entity));
  } catch {
    return failure(
      ELLIPSE_ERROR_CODE.DEPENDENCY_CONTRACT_MISMATCH,
      "Sketch ellipse adapter could not create a valid entity.",
    );
  }
}

/* =========================================================
 * 46. DEPENDENCY CONTRACT INSPECTION
 * ======================================================= */

export function inspectEllipseDependencies() {
  const dependencies = [
    {
      name: "sketchTypes.js",
      exports: Object.keys(SketchTypes).sort(),
    },
    {
      name: "sketchUtils.js",
      exports: Object.keys(SketchUtils).sort(),
    },
    {
      name: "line.js",
      exports: Object.keys(LinePrimitive).sort(),
    },
    {
      name: "polyline.js",
      exports: Object.keys(PolylinePrimitive).sort(),
    },
    {
      name: "circle.js",
      exports: Object.keys(CirclePrimitive).sort(),
    },
    {
      name: "arc.js",
      exports: Object.keys(ArcPrimitive).sort(),
    },
  ];

  return deepFreeze({
    directConfigReuse: true,

    directConstantsReuse: true,

    directBasicToolsUtilitiesReuse: true,

    sketchEntityAdapterAvailable:
      typeof SketchTypes.createSketchEllipse === "function" &&
      typeof SketchTypes.validateSketchEntity === "function",

    inspectedDependencies: dependencies,

    upstreamSketchCompatibility: "unverified",

    siblingPrimitiveSemanticCompatibility: "unverified",

    upstreamPreviewCompatibility: "unverified",

    workspaceIntegrationVerified: false,

    semanticCompatibilityVerified: false,

    status: ELLIPSE_DIAGNOSTIC_STATUS.UNVERIFIED,
  });
}

/* =========================================================
 * 47. EXECUTION RESTRICTIONS
 * ======================================================= */

export function inspectEllipseRestrictions() {
  const restrictedFeatures = [
    ...new Set([
      ...BASIC_TOOLS_RESTRICTED_CAPABILITIES,
      "sketchPrimitiveExecution",
      "sketchInteraction",
      "commandExecution",
      "previewGeometryExecution",
      "workspaceIntegration",
      "constraintSolving",
    ]),
  ];

  const checks = restrictedFeatures.map((feature) => ({
    feature,

    disabled: BASIC_TOOLS_FEATURES[feature] === false,
  }));

  const valid =
    ELLIPSE_EXECUTION_ENABLED === false &&
    ELLIPSE_CONFIG.enabled === false &&
    checks.every((check) => check.disabled);

  return deepFreeze({
    valid,

    checks,

    ellipseExecutionEnabled: false,

    interactiveExecutionEnabled: false,

    commandExecutionEnabled: false,

    exactCadModelingEnabled: false,

    geometryWorkerExecutionEnabled: false,

    projectPersistenceEnabled: false,

    backendIntegrationEnabled: false,

    applicationWideRestrictionsVerified: false,
  });
}

export function executeEllipsePrimitive() {
  return failure(
    ELLIPSE_ERROR_CODE.EXECUTION_DISABLED,
    "Interactive ellipse execution is disabled in Phase 5.2.7.",
  );
}

/* =========================================================
 * 48. CONFIGURATION COMPATIBILITY
 * ======================================================= */

export function validateEllipseCompatibility() {
  const checks = [];

  function check(id, passed, message) {
    checks.push({
      id,

      status: passed
        ? ELLIPSE_DIAGNOSTIC_STATUS.PASSED
        : ELLIPSE_DIAGNOSTIC_STATUS.FAILED,

      message,
    });
  }

  check(
    "primitive-identifier",
    SKETCH_PRIMITIVE.ELLIPSE === "ellipse",
    "Ellipse primitive identifier.",
  );

  check(
    "coordinate-handedness",
    BASIC_TOOLS_COORDINATES.handedness === "right",
    "Right-handed coordinates.",
  );

  check(
    "up-axis",
    BASIC_TOOLS_COORDINATES.upAxis === "Y",
    "Y-up coordinate system.",
  );

  check(
    "length-unit",
    BASIC_TOOLS_COORDINATES.lengthUnit === "mm",
    "Millimeter length unit.",
  );

  check(
    "angle-unit",
    BASIC_TOOLS_COORDINATES.angleUnit === "rad",
    "Radian angle unit.",
  );

  check(
    "default-radii",
    validateEllipseRadii(
      ELLIPSE_DEFAULTS.defaultMajorRadius,
      ELLIPSE_DEFAULTS.defaultMinorRadius,
    ).valid,
    "Centralized default ellipse radii.",
  );

  check(
    "default-rotation",
    validateEllipseRotation(ELLIPSE_DEFAULTS.defaultRotation).valid,
    "Centralized default rotation.",
  );

  check(
    "preview-segments",
    validateEllipseSegmentCount(ELLIPSE_DEFAULTS.defaultSegments).valid,
    "Default preview segment count.",
  );

  Object.values(CONSTRUCTION_PLANE).forEach((plane) => {
    check(
      `construction-plane-${plane}`,

      validateEllipseConstructionPlane(plane).valid,

      `Construction plane ${plane}.`,
    );
  });

  check(
    "execution-restrictions",
    inspectEllipseRestrictions().valid,
    "Restricted capabilities remain disabled.",
  );

  checks.push({
    id: "upstream-semantic-compatibility",

    status: ELLIPSE_DIAGNOSTIC_STATUS.UNVERIFIED,

    message:
      "Upstream sketch and sibling primitive integration requires source verification.",
  });

  checks.push({
    id: "phase4-technical-acceptance",

    status: ELLIPSE_DIAGNOSTIC_STATUS.UNVERIFIED,

    message: "Phase 4 technical acceptance remains pending.",
  });

  checks.push({
    id: "phase51-technical-acceptance",

    status: ELLIPSE_DIAGNOSTIC_STATUS.UNVERIFIED,

    message: "Phase 5.1 technical acceptance remains pending.",
  });

  checks.push({
    id: "deferred-phase3-steps",

    status: ELLIPSE_DIAGNOSTIC_STATUS.UNVERIFIED,

    message: "All five deferred Phase 3 steps remain unresolved.",
  });

  return deepFreeze({
    valid: !checks.some(
      (item) => item.status === ELLIPSE_DIAGNOSTIC_STATUS.FAILED,
    ),

    fullyVerified: false,

    checks,

    executionEnabled: false,
  });
}

/* =========================================================
 * 49. ISOLATED SELF-CHECKS
 * ======================================================= */

export function runEllipseSelfChecks() {
  const checks = [];

  function check(id, description, callback) {
    try {
      checks.push({
        id,
        description,
        passed: callback() === true,
        error: null,
      });
    } catch (error) {
      checks.push({
        id,
        description,
        passed: false,
        error:
          error instanceof Error ? error.message : "Unknown self-check error.",
      });
    }
  }

  function fixture(overrides = {}) {
    const result = createEllipseDescriptor({
      id: "ellipse-self-check",

      sketchId: "sketch-self-check",

      center: {
        x: 0,
        y: 0,
      },

      majorRadius: 10,

      minorRadius: 5,

      rotation: 0,

      plane: "XY",

      ...overrides,
    });

    if (!result.ok) {
      throw new Error(result.error.message);
    }

    return result.value;
  }

  check("ELLIPSE-001", "Valid ellipse descriptor", () =>
    isEllipseDescriptor(fixture()),
  );

  check("ELLIPSE-002", "Immutable descriptor", () =>
    Object.isFrozen(fixture()),
  );

  check("ELLIPSE-003", "Immutable center", () =>
    Object.isFrozen(fixture().center),
  );

  check(
    "ELLIPSE-004",
    "Serializable descriptor",
    () => inspectSerializable(fixture()).valid,
  );

  check(
    "ELLIPSE-005",
    "Missing identifier rejected",
    () => !createEllipseDescriptor({}).ok,
  );

  check(
    "ELLIPSE-006",
    "Zero radius rejected",
    () => !validateEllipseRadius(0).valid,
  );

  check(
    "ELLIPSE-007",
    "Negative radius rejected",
    () => !validateEllipseRadius(-1).valid,
  );

  check(
    "ELLIPSE-008",
    "Infinite radius rejected",
    () => !validateEllipseRadius(Infinity).valid,
  );

  check(
    "ELLIPSE-009",
    "Minor radius larger than major rejected",
    () => !validateEllipseRadii(5, 10).valid,
  );

  check(
    "ELLIPSE-010",
    "Equal radii supported",
    () => validateEllipseRadii(5, 5).valid,
  );

  check(
    "ELLIPSE-011",
    "Invalid rotation rejected",
    () => !validateEllipseRotation(NaN).valid,
  );

  check("ELLIPSE-012", "Negative rotation normalized", () =>
    nearlyEqual(
      fixture({
        rotation: -HALF_PI,
      }).rotation,
      3 * HALF_PI,
    ),
  );

  check("ELLIPSE-013", "Diameter-based construction", () => {
    const result = createEllipseFromDiameters({
      id: "diameter-ellipse",
      majorDiameter: 20,
      minorDiameter: 10,
    });

    return (
      result.ok &&
      result.value.majorRadius === 10 &&
      result.value.minorRadius === 5
    );
  });

  check("ELLIPSE-014", "Axis-point construction", () => {
    const result = createEllipseFromAxisPoints({
      id: "axis-ellipse",
      center: [0, 0],
      majorAxisPoint: [10, 0],
      minorAxisPoint: [0, 5],
    });

    return (
      result.ok &&
      nearlyEqual(result.value.majorRadius, 10) &&
      nearlyEqual(result.value.minorRadius, 5)
    );
  });

  check(
    "ELLIPSE-015",
    "Non-perpendicular axes rejected",
    () =>
      !createEllipseFromAxisPoints({
        id: "invalid-axes",
        center: [0, 0],
        majorAxisPoint: [10, 0],
        minorAxisPoint: [2, 5],
      }).ok,
  );

  check("ELLIPSE-016", "Major-axis endpoint construction", () => {
    const result = createEllipseFromMajorAxis({
      id: "major-axis",
      start: [-10, 0],
      end: [10, 0],
      minorRadius: 5,
    });

    return (
      result.ok &&
      nearlyEqual(result.value.center.x, 0) &&
      nearlyEqual(result.value.majorRadius, 10)
    );
  });

  check("ELLIPSE-017", "Ellipse area", () =>
    nearlyEqual(calculateEllipseArea(fixture()), 50 * Math.PI),
  );

  check("ELLIPSE-018", "Focal distance", () =>
    nearlyEqual(calculateEllipseFocalDistance(fixture()), Math.sqrt(75)),
  );

  check("ELLIPSE-019", "Eccentricity", () =>
    nearlyEqual(calculateEllipseEccentricity(fixture()), Math.sqrt(0.75)),
  );

  check("ELLIPSE-020", "Axis ratio", () =>
    nearlyEqual(calculateEllipseAxisRatio(fixture()), 0.5),
  );

  check("ELLIPSE-021", "Circular circumference", () =>
    nearlyEqual(
      calculateEllipseCircumference(
        fixture({
          minorRadius: 10,
        }),
      ),
      20 * Math.PI,
    ),
  );

  check("ELLIPSE-022", "Ellipse circumference approximation", () =>
    nearlyEqual(calculateEllipseCircumference(fixture()), 48.442241, 1e-5),
  );

  check("ELLIPSE-023", "Circumference approximation disclosed", () => {
    const result = getEllipseCircumferenceReport(fixture());

    return (
      result.ok &&
      result.value.approximate === true &&
      result.value.certifiedErrorBound === null
    );
  });

  check("ELLIPSE-024", "Major-axis point evaluation", () => {
    const result = getEllipsePointAtAngle(fixture(), 0);

    return (
      result.ok &&
      nearlyEqual(result.value.x, 10) &&
      nearlyEqual(result.value.y, 0)
    );
  });

  check("ELLIPSE-025", "Minor-axis point evaluation", () => {
    const result = getEllipsePointAtAngle(fixture(), HALF_PI);

    return (
      result.ok &&
      nearlyEqual(result.value.x, 0) &&
      nearlyEqual(result.value.y, 5)
    );
  });

  check("ELLIPSE-026", "Rotated ellipse point evaluation", () => {
    const result = getEllipsePointAtAngle(
      fixture({
        rotation: HALF_PI,
      }),
      0,
    );

    return (
      result.ok &&
      nearlyEqual(result.value.x, 0) &&
      nearlyEqual(result.value.y, 10)
    );
  });

  check("ELLIPSE-027", "Normalized parameter closure", () => {
    const descriptor = fixture();

    const start = getEllipsePointAtParameter(descriptor, 0);

    const end = getEllipsePointAtParameter(descriptor, 1);

    return start.ok && end.ok && pointDistance(start.value, end.value) <= 1e-9;
  });

  check("ELLIPSE-028", "Focal point distance sum", () => {
    const descriptor = fixture();

    const foci = getEllipseFocalPoints(descriptor);

    const point = getEllipsePointAtAngle(descriptor, 0.75);

    return (
      foci.ok &&
      point.ok &&
      nearlyEqual(
        pointDistance(point.value, foci.value.first) +
          pointDistance(point.value, foci.value.second),
        20,
      )
    );
  });

  check("ELLIPSE-029", "Principal-axis endpoints", () => {
    const result = getEllipsePrincipalAxisPoints(fixture());

    return (
      result.ok &&
      nearlyEqual(result.value.majorNegative.x, -10) &&
      nearlyEqual(result.value.minorNegative.y, -5)
    );
  });

  check("ELLIPSE-030", "Rotated cardinal extrema", () => {
    const descriptor = fixture({
      rotation: Math.PI / 4,
    });

    const result = getEllipseCardinalPoints(descriptor);

    return (
      result.ok &&
      nearlyEqual(result.value.right.x, Math.sqrt(62.5)) &&
      nearlyEqual(result.value.top.y, Math.sqrt(62.5))
    );
  });

  check("ELLIPSE-031", "Unit tangent", () => {
    const result = getEllipseTangentAtAngle(fixture(), 0);

    return (
      result.ok &&
      nearlyEqual(result.value.x, 0) &&
      nearlyEqual(result.value.y, 1)
    );
  });

  check("ELLIPSE-032", "Outward normal", () => {
    const result = getEllipseNormalAtAngle(fixture(), 0);

    return (
      result.ok &&
      nearlyEqual(result.value.x, 1) &&
      nearlyEqual(result.value.y, 0)
    );
  });

  check("ELLIPSE-033", "Tangent-normal orthogonality", () => {
    const descriptor = fixture({
      rotation: 0.5,
    });

    const tangent = getEllipseTangentAtAngle(descriptor, 0.7);

    const normal = getEllipseNormalAtAngle(descriptor, 0.7);

    return (
      tangent.ok &&
      normal.ok &&
      nearlyEqual(
        tangent.value.x * normal.value.x + tangent.value.y * normal.value.y,
        0,
      )
    );
  });

  check("ELLIPSE-034", "Major-axis curvature", () =>
    nearlyEqual(calculateEllipseCurvature(fixture(), 0), 0.4),
  );

  check(
    "ELLIPSE-035",
    "Interior classification",
    () => classifyEllipsePoint(fixture(), [0, 0]) === "inside",
  );

  check(
    "ELLIPSE-036",
    "Exterior classification",
    () => classifyEllipsePoint(fixture(), [20, 20]) === "outside",
  );

  check(
    "ELLIPSE-037",
    "Boundary classification",
    () => classifyEllipsePoint(fixture(), [10, 0]) === "boundary",
  );

  check("ELLIPSE-038", "Exterior major-axis closest point", () => {
    const result = getClosestPointOnEllipse(fixture(), [20, 0]);

    return (
      result.ok &&
      nearlyEqual(result.value.point.x, 10) &&
      nearlyEqual(result.value.distance, 10)
    );
  });

  check("ELLIPSE-039", "Center ambiguity handled", () => {
    const result = getClosestPointOnEllipse(fixture(), [0, 0]);

    return (
      result.ok &&
      result.value.diagnostics.ambiguous &&
      nearlyEqual(result.value.distance, 5)
    );
  });

  check("ELLIPSE-040", "Interior major-axis nearest point", () => {
    const result = getClosestPointOnEllipse(fixture(), [2, 0]);

    return (
      result.ok &&
      result.value.diagnostics.ambiguous &&
      nearlyEqual(result.value.point.x, 8 / 3)
    );
  });

  check("ELLIPSE-041", "General exterior closest-point convergence", () => {
    const result = getClosestPointOnEllipse(fixture(), [20, 20]);

    return (
      result.ok &&
      result.value.diagnostics.converged &&
      result.value.diagnostics.residual < 1e-9
    );
  });

  check("ELLIPSE-042", "General interior closest-point convergence", () => {
    const result = getClosestPointOnEllipse(fixture(), [2, 1]);

    return (
      result.ok &&
      result.value.diagnostics.converged &&
      result.value.diagnostics.residual < 1e-9
    );
  });

  check("ELLIPSE-043", "Closest-point iteration limit enforced", () => {
    const result = getClosestPointOnEllipse(fixture(), [20, 20], {
      maximumIterations: 1,
      tolerance: 1e-15,
    });

    return (
      !result.ok && result.error.code === ELLIPSE_ERROR_CODE.CONVERGENCE_FAILED
    );
  });

  check("ELLIPSE-044", "Closest-point normal alignment", () => {
    const descriptor = fixture();

    const target = {
      x: 15,
      y: 12,
    };

    const closest = getClosestPointOnEllipse(descriptor, target);

    if (!closest.ok) {
      return false;
    }

    const tangent = getEllipseTangentAtAngle(descriptor, closest.value.angle);

    if (!tangent.ok) {
      return false;
    }

    return nearlyEqual(
      (target.x - closest.value.point.x) * tangent.value.x +
        (target.y - closest.value.point.y) * tangent.value.y,
      0,
      1e-6,
    );
  });

  check("ELLIPSE-045", "Circular closest point", () => {
    const result = getClosestPointOnEllipse(
      fixture({
        minorRadius: 10,
      }),
      [20, 0],
    );

    return result.ok && nearlyEqual(result.value.distance, 10);
  });

  check("ELLIPSE-046", "Right-handed XZ conversion", () => {
    const result = ellipseLocalPointToWorld([2, 3], "XZ");

    return (
      result.ok &&
      nearlyEqual(result.value.x, 2) &&
      nearlyEqual(result.value.y, 0) &&
      nearlyEqual(result.value.z, -3)
    );
  });

  check("ELLIPSE-047", "Construction-plane round trip", () => {
    const origin = {
      x: 5,
      y: 6,
      z: 7,
    };

    const world = ellipseLocalPointToWorld([2, 3], "YZ", origin);

    if (!world.ok) {
      return false;
    }

    const local = ellipseWorldPointToLocal(world.value, "YZ", origin);

    return (
      local.ok && nearlyEqual(local.value.x, 2) && nearlyEqual(local.value.y, 3)
    );
  });

  check(
    "ELLIPSE-048",
    "Non-planar point rejected",
    () => !ellipseWorldPointToLocal([1, 2, 3], "XY").ok,
  );

  check("ELLIPSE-049", "Local analytic bounding box", () => {
    const result = getEllipseLocalBoundingBox(fixture());

    return (
      result.ok &&
      nearlyEqual(result.value.min.x, -10) &&
      nearlyEqual(result.value.max.x, 10) &&
      nearlyEqual(result.value.min.y, -5) &&
      nearlyEqual(result.value.max.y, 5)
    );
  });

  check("ELLIPSE-050", "Rotated analytic bounding box", () => {
    const result = getEllipseLocalBoundingBox(
      fixture({
        rotation: Math.PI / 4,
      }),
    );

    return (
      result.ok &&
      nearlyEqual(result.value.max.x, Math.sqrt(62.5)) &&
      nearlyEqual(result.value.max.y, Math.sqrt(62.5))
    );
  });

  check("ELLIPSE-051", "World XZ analytic bounds", () => {
    const result = getEllipseWorldBoundingBox(
      fixture({
        plane: "XZ",
      }),
    );

    return (
      result.ok &&
      nearlyEqual(result.value.min.z, -5) &&
      nearlyEqual(result.value.max.z, 5) &&
      nearlyEqual(result.value.min.y, 0) &&
      nearlyEqual(result.value.max.y, 0)
    );
  });

  check(
    "ELLIPSE-052",
    "World coordinate limits enforced",
    () =>
      !createEllipseDescriptor({
        id: "world-limit",
        majorRadius: 10,
        minorRadius: 5,
        plane: "XY",
        origin: {
          x: ELLIPSE_DEFAULTS.maximumCoordinateMagnitude,
          y: 0,
          z: 0,
        },
      }).ok,
  );

  check(
    "ELLIPSE-053",
    "Invalid segment count rejected",
    () => !validateEllipseSegmentCount(0).valid,
  );

  check(
    "ELLIPSE-054",
    "Maximum segment limit enforced",
    () =>
      !validateEllipseSegmentCount(ELLIPSE_DEFAULTS.maximumSegments + 1).valid,
  );

  check("ELLIPSE-055", "Preview vertex count", () => {
    const result = createEllipsePreviewGeometry(fixture(), {
      segments: 64,
    });

    return (
      result.ok &&
      result.value.vertexCount === 64 &&
      result.value.vertices.length === 192
    );
  });

  check("ELLIPSE-056", "Closed preview index topology", () => {
    const result = createEllipsePreviewIndices(64);

    return (
      result.ok &&
      result.value.length === 128 &&
      result.value[126] === 63 &&
      result.value[127] === 0
    );
  });

  check("ELLIPSE-057", "No duplicate closing vertex", () => {
    const result = sampleEllipsePoints(fixture(), 64);

    return (
      result.ok &&
      pointDistance(result.value[0], result.value[63]) >
        ELLIPSE_DEFAULTS.pointTolerance
    );
  });

  check("ELLIPSE-058", "Preview descriptor correspondence", () => {
    const descriptor = fixture();

    const preview = createEllipsePreviewGeometry(descriptor);

    if (!preview.ok) {
      return false;
    }

    const report = validateEllipsePreviewGeometry(preview.value, descriptor);

    return report.valid && report.descriptorCorrespondenceVerified;
  });

  check("ELLIPSE-059", "Tampered preview rejected", () => {
    const descriptor = fixture();

    const preview = createEllipsePreviewGeometry(descriptor);

    if (!preview.ok) {
      return false;
    }

    const tampered = cloneSerializable(preview.value);

    tampered.vertices[0] -= 1;

    return !validateEllipsePreviewGeometry(tampered, descriptor).valid;
  });

  check("ELLIPSE-060", "Adaptive segment calculation", () => {
    const result = calculateEllipseSegmentCount(fixture(), 0.01);

    return (
      result.ok &&
      result.value.toleranceSatisfied &&
      validateEllipseSegmentCount(result.value.segments).valid
    );
  });

  check("ELLIPSE-061", "Unachievable chord tolerance disclosed", () => {
    const result = calculateEllipseSegmentCount(fixture(), 1e-12);

    return (
      result.ok &&
      result.value.limitedByMaximum &&
      !result.value.toleranceSatisfied
    );
  });

  check(
    "ELLIPSE-062",
    "Duplicate constraint references rejected",
    () =>
      !createEllipseDescriptor({
        id: "duplicate-constraints",
        constraintIds: ["c1", "c1"],
      }).ok,
  );

  check("ELLIPSE-063", "Input metadata not mutated", () => {
    const metadata = {
      source: {
        name: "self-check",
      },
    };

    const descriptor = fixture({
      metadata,
    });

    return (
      !Object.isFrozen(metadata) &&
      !Object.isFrozen(metadata.source) &&
      Object.isFrozen(descriptor.metadata) &&
      Object.isFrozen(descriptor.metadata.source)
    );
  });

  check("ELLIPSE-064", "World-axis construction", () => {
    const result = createEllipseFromWorldAxisPoints({
      id: "world-axis",
      plane: "XZ",
      center: [0, 0, 0],
      majorAxisPoint: [10, 0, 0],
      minorAxisPoint: [0, 0, -5],
    });

    return (
      result.ok &&
      nearlyEqual(result.value.majorRadius, 10) &&
      nearlyEqual(result.value.minorRadius, 5)
    );
  });

  check("ELLIPSE-065", "Off-plane closest-point distance", () => {
    const result = getClosestWorldPointOnEllipse(fixture(), [10, 0, 5]);

    return (
      result.ok &&
      nearlyEqual(result.value.distance, 5) &&
      nearlyEqual(result.value.point.z, 0)
    );
  });

  check("ELLIPSE-066", "Canonical sketch entity adapter", () => {
    const result = createEllipseSketchEntity(fixture(), {
      planeId: "plane-xy",
    });

    return (
      result.ok &&
      result.value.type === "ellipse" &&
      result.value.executionEnabled === false &&
      SketchTypes.validateSketchEntity(result.value).valid === true
    );
  });

  check(
    "ELLIPSE-067",
    "Execution remains disabled",
    () => !executeEllipsePrimitive().ok && ELLIPSE_EXECUTION_ENABLED === false,
  );

  check(
    "ELLIPSE-068",
    "Restricted capabilities remain disabled",
    () => inspectEllipseRestrictions().valid,
  );

  check("ELLIPSE-069", "Rotated closest-point convergence", () => {
    const result = getClosestPointOnEllipse(
      fixture({
        rotation: 0.8,
      }),
      [12, 8],
    );

    return result.ok && result.value.diagnostics.converged;
  });

  check("ELLIPSE-070", "High-eccentricity closest-point convergence", () => {
    const result = getClosestPointOnEllipse(
      fixture({
        majorRadius: 100,
        minorRadius: 0.01,
      }),
      [30, 0.002],
    );

    return (
      result.ok &&
      result.value.diagnostics.converged &&
      result.value.diagnostics.residual < 1e-9
    );
  });

  const passed = checks.filter((item) => item.passed).length;

  const failed = checks.length - passed;

  return deepFreeze({
    version: ELLIPSE_PRIMITIVE_VERSION,

    phase: ELLIPSE_PRIMITIVE_PHASE,

    passed: failed === 0,

    summary: {
      total: checks.length,

      passed,

      failed,

      percentage: checks.length > 0 ? (passed / checks.length) * 100 : 0,
    },

    checks,

    executionEnabled: false,

    workspaceStateModified: false,

    integrationVerified: false,

    phase4TechnicalAcceptance: "pending",

    phase51TechnicalAcceptance: "pending",

    deferredPhase3Steps: 5,
  });
}

/* =========================================================
 * 50. COMPLETE INTEGRATION DIAGNOSTICS
 * ======================================================= */

export function runEllipseDiagnostics() {
  const compatibility = validateEllipseCompatibility();

  const dependencies = inspectEllipseDependencies();

  const restrictions = inspectEllipseRestrictions();

  const selfChecks = runEllipseSelfChecks();

  const checks = [
    ...compatibility.checks,

    {
      id: "isolated-self-checks",

      status: selfChecks.passed
        ? ELLIPSE_DIAGNOSTIC_STATUS.PASSED
        : ELLIPSE_DIAGNOSTIC_STATUS.FAILED,

      message:
        `${selfChecks.summary.passed}/` +
        `${selfChecks.summary.total} checks passed.`,
    },

    {
      id: "workspace-runtime-integration",

      status: ELLIPSE_DIAGNOSTIC_STATUS.UNVERIFIED,

      message: "Workspace integration is disabled and has not been tested.",
    },
  ];

  const summary = {
    total: checks.length,

    passed: checks.filter(
      (item) => item.status === ELLIPSE_DIAGNOSTIC_STATUS.PASSED,
    ).length,

    failed: checks.filter(
      (item) => item.status === ELLIPSE_DIAGNOSTIC_STATUS.FAILED,
    ).length,

    unverified: checks.filter(
      (item) => item.status === ELLIPSE_DIAGNOSTIC_STATUS.UNVERIFIED,
    ).length,
  };

  return deepFreeze({
    version: ELLIPSE_PRIMITIVE_VERSION,

    phase: ELLIPSE_PRIMITIVE_PHASE,

    status:
      summary.failed > 0
        ? ELLIPSE_DIAGNOSTIC_STATUS.FAILED
        : ELLIPSE_DIAGNOSTIC_STATUS.UNVERIFIED,

    passed: summary.failed === 0,

    fullyVerified: false,

    summary,

    checks,

    compatibility,

    dependencies,

    restrictions,

    selfChecks,

    executionEnabled: false,

    workspaceStateModified: false,

    integrationVerified: false,

    phase4TechnicalAcceptance: "pending",

    phase51TechnicalAcceptance: "pending",

    deferredPhase3Steps: 5,
  });
}

/* =========================================================
 * 51. DIAGNOSTIC REPORT UTILITIES
 * ======================================================= */

export function createEllipseDiagnosticRows(report = runEllipseDiagnostics()) {
  return report.checks.map((check) => ({
    Check: check.id,
    Status: check.status,
    Description: check.message,
  }));
}

export function serializeEllipseDiagnosticReport(
  report = runEllipseDiagnostics(),
  pretty = true,
) {
  return JSON.stringify(report, null, pretty ? 2 : 0);
}

export function printEllipseDiagnosticReport(report = runEllipseDiagnostics()) {
  console.group(`JewelCAD Studio — Ellipse ${ELLIPSE_PRIMITIVE_PHASE}`);

  console.table(createEllipseDiagnosticRows(report));

  console.table(report.summary);

  console.table(report.selfChecks.summary);

  console.info("Integration verified:", report.integrationVerified);

  console.info("Execution enabled:", report.executionEnabled);

  console.groupEnd();

  return report;
}

/* =========================================================
 * 52. PUBLIC ELLIPSE PRIMITIVE SERVICE
 * ======================================================= */

const ellipsePrimitiveService = Object.freeze({
  version: ELLIPSE_PRIMITIVE_VERSION,

  phase: ELLIPSE_PRIMITIVE_PHASE,

  metadata: ELLIPSE_METADATA,

  defaults: ELLIPSE_DEFAULTS,

  constructionMethods: ELLIPSE_CONSTRUCTION_METHOD,

  normalizePoint: normalizeEllipsePoint,

  normalizeWorldPoint: normalizeEllipseWorldPoint,

  validatePoint: validateEllipsePoint,

  validateCenter: validateEllipseCenter,

  validateRadius: validateEllipseRadius,

  validateRadii: validateEllipseRadii,

  validateRotation: validateEllipseRotation,

  validateGeometry: validateEllipseGeometry,

  validateDescriptor: validateEllipseDescriptor,

  isDescriptor: isEllipseDescriptor,

  isDegenerate: isDegenerateEllipse,

  isCircular: isCircularEllipse,

  create: createEllipseDescriptor,

  createFromCenterRadii: createEllipseFromCenterRadii,

  createFromDiameters: createEllipseFromDiameters,

  createFromAxisPoints: createEllipseFromAxisPoints,

  createFromMajorAxis: createEllipseFromMajorAxis,

  createFromWorldAxisPoints: createEllipseFromWorldAxisPoints,

  calculateArea: calculateEllipseArea,

  calculateCircumference: calculateEllipseCircumference,

  getCircumferenceReport: getEllipseCircumferenceReport,

  calculateFocalDistance: calculateEllipseFocalDistance,

  calculateEccentricity: calculateEllipseEccentricity,

  calculateAxisRatio: calculateEllipseAxisRatio,

  getMeasurements: getEllipseMeasurements,

  getPointAtAngle: getEllipsePointAtAngle,

  getPointAtParameter: getEllipsePointAtParameter,

  getFocalPoints: getEllipseFocalPoints,

  getPrincipalAxisPoints: getEllipsePrincipalAxisPoints,

  getCardinalPoints: getEllipseCardinalPoints,

  getTangentAtAngle: getEllipseTangentAtAngle,

  getNormalAtAngle: getEllipseNormalAtAngle,

  getTangentAtParameter: getEllipseTangentAtParameter,

  getNormalAtParameter: getEllipseNormalAtParameter,

  calculateCurvature: calculateEllipseCurvature,

  evaluateImplicitEquation: evaluateEllipseImplicitEquation,

  classifyPoint: classifyEllipsePoint,

  containsPoint: isPointInsideEllipse,

  isPointOnBoundary: isPointOnEllipse,

  isWorldPointOnBoundary: isWorldPointOnEllipse,

  getClosestPoint: getClosestPointOnEllipse,

  getClosestWorldPoint: getClosestWorldPointOnEllipse,

  localToWorld: ellipseLocalPointToWorld,

  worldToLocal: ellipseWorldPointToLocal,

  principalToLocal: ellipsePrincipalPointToLocal,

  localToPrincipal: ellipseLocalPointToPrincipal,

  getLocalBoundingBox: getEllipseLocalBoundingBox,

  getWorldBoundingBox: getEllipseWorldBoundingBox,

  validateSegmentCount: validateEllipseSegmentCount,

  calculateSegmentCount: calculateEllipseSegmentCount,

  validatePreviewBudget: validateEllipsePreviewBudget,

  samplePoints: sampleEllipsePoints,

  createPreviewIndices: createEllipsePreviewIndices,

  createPreviewGeometry: createEllipsePreviewGeometry,

  validatePreviewGeometry: validateEllipsePreviewGeometry,

  createSketchEntity: createEllipseSketchEntity,

  inspectDependencies: inspectEllipseDependencies,

  inspectRestrictions: inspectEllipseRestrictions,

  validateCompatibility: validateEllipseCompatibility,

  runSelfChecks: runEllipseSelfChecks,

  runDiagnostics: runEllipseDiagnostics,

  printDiagnostics: printEllipseDiagnosticReport,

  serializeDiagnostics: serializeEllipseDiagnosticReport,

  execute: executeEllipsePrimitive,

  executionEnabled: false,
});

export default ellipsePrimitiveService;

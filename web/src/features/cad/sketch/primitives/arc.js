/**
 * JewelCAD Studio
 * Phase 5.2.6 — Arc Primitive Engine
 *
 * File: src/features/cad/sketch/primitives/arc.js
 *
 * Coordinate system: Right-handed Y-up
 * Length unit: Millimeters
 * Angle unit: Radians
 *
 * Pure mathematical and serializable preview contracts only.
 * No workspace mutation, command execution or CAD kernel execution.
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
  getBasicAngularDifference,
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

/* =========================================================
 * 1. VERSION AND IMPLEMENTATION METADATA
 * ======================================================= */

export const ARC_PRIMITIVE_VERSION = "1.0.0";

export const ARC_PRIMITIVE_PHASE = "5.2.6";

export const ARC_CONTRACT_VERSION = 1;

export const ARC_EXECUTION_ENABLED = false;

export const ARC_METADATA = Object.freeze({
  name: "JewelCAD Studio Arc Primitive",
  version: ARC_PRIMITIVE_VERSION,
  phase: ARC_PRIMITIVE_PHASE,
  contractVersion: ARC_CONTRACT_VERSION,
  primitive: SKETCH_PRIMITIVE.ARC,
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

const VALIDATION_CODE = Object.freeze({
  INVALID_NUMBER: SketchTypes.SKETCH_VALIDATION_CODE.INVALID_PARAMETER,
});

function toCoordinateArray(point) {
  return Array.isArray(point) ? point : [point.x, point.y, point.z];
}

function toWorldPoint(point) {
  return Object.freeze({
    x: point[0],
    y: point[1],
    z: point[2],
  });
}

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

function angularDistance(first, second) {
  return Math.abs(getBasicAngularDifference(first, second));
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
 * 3. CENTRALIZED CONFIGURATION
 * ======================================================= */

export const ARC_ORIENTATION = Object.freeze({
  CLOCKWISE: "clockwise",
  COUNTERCLOCKWISE: "counterclockwise",
});

export const ARC_CONSTRUCTION_METHOD = Object.freeze({
  CENTER_RADIUS_ANGLES: "center-radius-angles",
  THREE_POINTS: "three-points",
});

export const ARC_GEOMETRY_TYPE = Object.freeze({
  CIRCULAR_ARC: "circular-arc",
});

export const ARC_PREVIEW_TOPOLOGY = Object.freeze({
  LINE_SEGMENTS: "line-segments",
});

export const ARC_CLOSEST_POINT_TYPE = Object.freeze({
  START: "start",
  END: "end",
  INTERIOR: "interior",
});

export const ARC_DIAGNOSTIC_STATUS = Object.freeze({
  PASSED: "passed",
  FAILED: "failed",
  UNVERIFIED: "unverified",
});

export const ARC_ERROR_CODE = Object.freeze({
  INVALID_INPUT: "INVALID_INPUT",
  INVALID_IDENTIFIER: "INVALID_IDENTIFIER",
  INVALID_CENTER: "INVALID_CENTER",
  INVALID_RADIUS: "INVALID_RADIUS",
  INVALID_ANGLE: "INVALID_ANGLE",
  INVALID_SWEEP: "INVALID_SWEEP",
  INVALID_ORIENTATION: "INVALID_ORIENTATION",
  INVALID_PLANE: "INVALID_PLANE",
  INVALID_ORIGIN: "INVALID_ORIGIN",
  INVALID_DESCRIPTOR: "INVALID_DESCRIPTOR",
  INVALID_METADATA: "INVALID_METADATA",
  INVALID_POINT: "INVALID_POINT",
  INVALID_PARAMETER: "INVALID_PARAMETER",
  INVALID_SEGMENT_COUNT: "INVALID_SEGMENT_COUNT",
  INVALID_CONSTRUCTION_METHOD: "INVALID_CONSTRUCTION_METHOD",
  DUPLICATE_POINTS: "DUPLICATE_POINTS",
  COLLINEAR_POINTS: "COLLINEAR_POINTS",
  DEGENERATE_ARC: "DEGENERATE_ARC",
  FULL_CIRCLE_NOT_SUPPORTED: "FULL_CIRCLE_NOT_SUPPORTED",
  NON_PLANAR_POINT: "NON_PLANAR_POINT",
  COORDINATE_LIMIT_EXCEEDED: "COORDINATE_LIMIT_EXCEEDED",
  RESOURCE_LIMIT_EXCEEDED: "RESOURCE_LIMIT_EXCEEDED",
  NON_SERIALIZABLE_VALUE: "NON_SERIALIZABLE_VALUE",
  DEPENDENCY_CONTRACT_MISMATCH: "DEPENDENCY_CONTRACT_MISMATCH",
  EXECUTION_DISABLED: "EXECUTION_DISABLED",
  INTERNAL_ERROR: "INTERNAL_ERROR",
});

/* =========================================================
 * 3. CENTRALIZED CONFIGURATION
 * ======================================================= */

const ARC_CONFIG = BASIC_TOOLS_SKETCH_CONFIG.primitives.arc;

const TAU = Math.PI * 2;

export const ARC_DEFAULTS = Object.freeze({
  defaultPlane: BASIC_TOOLS_COORDINATES.defaultPlane,

  defaultOrigin: Object.freeze({
    ...BASIC_TOOLS_COORDINATES.origin,
  }),

  defaultCenter: Object.freeze({
    x: 0,
    y: 0,
  }),

  defaultRadius: ARC_CONFIG.defaultRadius,

  minimumRadius: ARC_CONFIG.minimumRadius,

  maximumRadius: ARC_CONFIG.maximumRadius,

  defaultStartAngle: ARC_CONFIG.defaultStartAngle,

  defaultSweepAngle: ARC_CONFIG.defaultSweepAngle,

  defaultOrientation: ARC_CONFIG.defaultClockwise
    ? ARC_ORIENTATION.CLOCKWISE
    : ARC_ORIENTATION.COUNTERCLOCKWISE,

  minimumSweepAngle: ARC_CONFIG.minimumSweepAngle,

  maximumSweepAngle: Math.min(ARC_CONFIG.maximumSweepAngle, TAU),

  minimumSegments: ARC_CONFIG.minimumSegments,

  defaultSegments: ARC_CONFIG.defaultSegments,

  maximumSegments: Math.min(
    ARC_CONFIG.maximumSegments,
    BASIC_TOOLS_PREVIEW_CONFIG.maximumPreviewSegments,
  ),

  maximumCoordinateMagnitude:
    BASIC_TOOLS_NUMERIC_CONFIG.maximumCoordinateMagnitude,

  minimumCurveLength: BASIC_TOOLS_TOLERANCES.minimumCurveLength,

  minimumPointDistance: BASIC_TOOLS_SKETCH_CONFIG.minimumPointDistance,

  linearTolerance: BASIC_TOOLS_TOLERANCES.linear,

  angularTolerance: BASIC_TOOLS_TOLERANCES.angular,

  pointTolerance: BASIC_TOOLS_TOLERANCES.pointEquality,

  zeroTolerance: BASIC_TOOLS_TOLERANCES.zeroLength,

  maximumIdentifierLength: 128,

  maximumNameLength: 128,

  maximumConstraintReferences: BASIC_TOOLS_SKETCH_CONFIG.maximumEntities,

  allowFullCircle: false,

  allowZeroSweep: false,

  allowNegativeRadius: false,

  allowNonFiniteValues: false,

  executionEnabled: false,
});

export const ARC_CARDINAL_ANGLES = Object.freeze([
  0,
  Math.PI / 2,
  Math.PI,
  (3 * Math.PI) / 2,
]);

/* =========================================================
 * 4. INTERNAL IMMUTABILITY AND RESULT HELPERS
 * ======================================================= */

function deepFreeze(value) {
  if (value === null || typeof value !== "object" || Object.isFrozen(value)) {
    return value;
  }

  Object.values(value).forEach(deepFreeze);

  return Object.freeze(value);
}

function cloneSerializable(value) {
  return JSON.parse(JSON.stringify(value));
}

export function createArcError(code, message, path = null) {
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

function failure(code, message, path = null) {
  return deepFreeze({
    ok: false,
    value: null,
    error: createArcError(code, message, path),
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
    issue?.code ?? ARC_ERROR_CODE.INVALID_INPUT,
    issue?.message ?? "Arc validation failed.",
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
  if (!isPlainObject(value)) {
    return false;
  }

  return inspectSerializable(value).valid === true;
}

function positiveModulo(value, divisor = TAU) {
  const result = ((value % divisor) + divisor) % divisor;

  return Object.is(result, -0) ? 0 : result;
}

function clamp(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value));
}

function cleanZero(value) {
  return Object.is(value, -0) ? 0 : value;
}

function isIdentifier(value) {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= ARC_DEFAULTS.maximumIdentifierLength &&
    /^[A-Za-z0-9][A-Za-z0-9._:-]*$/.test(value)
  );
}

function isBoundedCoordinate(value) {
  return (
    isFiniteNumber(value) &&
    Math.abs(value) <= ARC_DEFAULTS.maximumCoordinateMagnitude
  );
}

function pointDistance(first, second) {
  return Math.hypot(second.x - first.x, second.y - first.y);
}

/* =========================================================
 * 5. POINT NORMALIZATION
 * ======================================================= */

export function normalizeArcPoint(point) {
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

export function normalizeArcWorldPoint(point) {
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

export function validateArcPoint(point, path = "point") {
  return validationResult(
    normalizeArcPoint(point)
      ? []
      : [
          createArcError(
            ARC_ERROR_CODE.INVALID_POINT,
            "Expected a finite bounded 2D point.",
            path,
          ),
        ],
  );
}

export function validateArcCenter(center) {
  return validationResult(
    normalizeArcPoint(center)
      ? []
      : [
          createArcError(
            ARC_ERROR_CODE.INVALID_CENTER,
            "Invalid arc center.",
            "center",
          ),
        ],
  );
}

/* =========================================================
 * 6. RADIUS AND ANGLE VALIDATION
 * ======================================================= */

export function validateArcRadius(radius) {
  const result = validateRadius(radius);

  const valid =
    result.valid === true &&
    isFiniteNumber(radius) &&
    radius >= ARC_DEFAULTS.minimumRadius &&
    radius <= ARC_DEFAULTS.maximumRadius;

  return validationResult(
    valid
      ? []
      : [
          createArcError(
            ARC_ERROR_CODE.INVALID_RADIUS,
            `Radius must be between ${ARC_DEFAULTS.minimumRadius} and ${
              ARC_DEFAULTS.maximumRadius
            } mm.`,
            "radius",
          ),
        ],
  );
}

export function validateArcStartAngle(angle) {
  const valid = isFiniteNumber(angle) && Math.abs(angle) <= TAU;

  return validationResult(
    valid
      ? []
      : [
          createArcError(
            ARC_ERROR_CODE.INVALID_ANGLE,
            "Start angle must be finite and within ±2π radians.",
            "startAngle",
          ),
        ],
  );
}

export function validateArcSweepAngle(sweepAngle) {
  const issues = [];

  if (!isFiniteNumber(sweepAngle)) {
    issues.push(
      createArcError(
        ARC_ERROR_CODE.INVALID_SWEEP,
        "Sweep angle must be finite.",
        "sweepAngle",
      ),
    );

    return validationResult(issues);
  }

  const magnitude = Math.abs(sweepAngle);

  if (magnitude >= TAU - ARC_DEFAULTS.angularTolerance) {
    issues.push(
      createArcError(
        ARC_ERROR_CODE.FULL_CIRCLE_NOT_SUPPORTED,
        "Full-circle sweeps belong to the circle primitive.",
        "sweepAngle",
      ),
    );
  } else if (
    magnitude < ARC_DEFAULTS.minimumSweepAngle ||
    magnitude > ARC_DEFAULTS.maximumSweepAngle
  ) {
    issues.push(
      createArcError(
        ARC_ERROR_CODE.INVALID_SWEEP,
        "Sweep angle is outside the supported range.",
        "sweepAngle",
      ),
    );
  }

  return validationResult(issues);
}

export function isArcOrientation(value) {
  return Object.values(ARC_ORIENTATION).includes(value);
}

export function getArcOrientation(sweepAngle) {
  if (!validateArcSweepAngle(sweepAngle).valid) {
    return null;
  }

  return sweepAngle < 0
    ? ARC_ORIENTATION.CLOCKWISE
    : ARC_ORIENTATION.COUNTERCLOCKWISE;
}

export function normalizeArcSweep(sweepAngle, orientation) {
  if (!isFiniteNumber(sweepAngle) || !isArcOrientation(orientation)) {
    return null;
  }

  const magnitude = Math.abs(sweepAngle);

  const signed =
    orientation === ARC_ORIENTATION.CLOCKWISE ? -magnitude : magnitude;

  return validateArcSweepAngle(signed).valid ? signed : null;
}

/* =========================================================
 * 7. CONSTRUCTION PLANE VALIDATION
 * ======================================================= */

export function validateArcConstructionPlane(
  plane,
  origin = ARC_DEFAULTS.defaultOrigin,
) {
  const issues = [];

  if (
    !Object.values(CONSTRUCTION_PLANE).includes(plane) ||
    !BASIC_TOOLS_COORDINATES.supportedPlanes.includes(plane)
  ) {
    issues.push(
      createArcError(
        ARC_ERROR_CODE.INVALID_PLANE,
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
          createArcError(
            ARC_ERROR_CODE.INVALID_PLANE,
            "Construction-plane basis is invalid.",
            "plane",
          ),
        );
      }
    } catch {
      issues.push(
        createArcError(
          ARC_ERROR_CODE.DEPENDENCY_CONTRACT_MISMATCH,
          "Construction-plane basis could not be verified.",
          "plane",
        ),
      );
    }
  }

  if (!normalizeArcWorldPoint(origin)) {
    issues.push(
      createArcError(
        ARC_ERROR_CODE.INVALID_ORIGIN,
        "Invalid construction-plane origin.",
        "origin",
      ),
    );
  }

  return validationResult(issues);
}

/* =========================================================
 * 8. INTERNAL POINT CALCULATIONS
 * ======================================================= */

function evaluatePoint(center, radius, angle) {
  return {
    x: cleanZero(center.x + radius * Math.cos(angle)),
    y: cleanZero(center.y + radius * Math.sin(angle)),
  };
}

function getDirectedAngularDistance(startAngle, angle, sweepAngle) {
  return sweepAngle < 0
    ? positiveModulo(startAngle - angle)
    : positiveModulo(angle - startAngle);
}

function containsAngleUnchecked(
  startAngle,
  sweepAngle,
  angle,
  tolerance = ARC_DEFAULTS.angularTolerance,
) {
  const directedDistance = getDirectedAngularDistance(
    startAngle,
    angle,
    sweepAngle,
  );

  const sweep = Math.abs(sweepAngle);

  return (
    directedDistance <= sweep + tolerance || TAU - directedDistance <= tolerance
  );
}

function getLocalExtremaPoints(center, radius, startAngle, sweepAngle) {
  const angles = [startAngle, startAngle + sweepAngle];

  ARC_CARDINAL_ANGLES.forEach((angle) => {
    if (containsAngleUnchecked(startAngle, sweepAngle, angle, 0)) {
      angles.push(angle);
    }
  });

  return angles.map((angle) => evaluatePoint(center, radius, angle));
}

function createLocalBounds(points) {
  const min = {
    x: Infinity,
    y: Infinity,
  };

  const max = {
    x: -Infinity,
    y: -Infinity,
  };

  points.forEach((point) => {
    min.x = Math.min(min.x, point.x);
    min.y = Math.min(min.y, point.y);

    max.x = Math.max(max.x, point.x);
    max.y = Math.max(max.y, point.y);
  });

  return {
    min,
    max,
    size: {
      x: max.x - min.x,
      y: max.y - min.y,
    },
    center: {
      x: (min.x + max.x) / 2,
      y: (min.y + max.y) / 2,
    },
  };
}

function createWorldBounds(points) {
  const min = {
    x: Infinity,
    y: Infinity,
    z: Infinity,
  };

  const max = {
    x: -Infinity,
    y: -Infinity,
    z: -Infinity,
  };

  points.forEach((point) => {
    ["x", "y", "z"].forEach((axis) => {
      min[axis] = Math.min(min[axis], point[axis]);

      max[axis] = Math.max(max[axis], point[axis]);
    });
  });

  return {
    min,
    max,
    size: {
      x: max.x - min.x,
      y: max.y - min.y,
      z: max.z - min.z,
    },
    center: {
      x: (min.x + max.x) / 2,
      y: (min.y + max.y) / 2,
      z: (min.z + max.z) / 2,
    },
  };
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

/* =========================================================
 * 9. GEOMETRIC DEGENERACY VALIDATION
 * ======================================================= */

export function validateArcGeometry(input) {
  const issues = [];

  if (!safeRecord(input)) {
    return validationResult([
      createArcError(
        ARC_ERROR_CODE.INVALID_INPUT,
        "Expected serializable arc geometry.",
      ),
    ]);
  }

  const center = normalizeArcPoint(input.center);

  const radius = input.radius;

  const startAngle = input.startAngle;

  const sweepAngle = input.sweepAngle;

  issues.push(
    ...validateArcCenter(input.center).issues,
    ...validateArcRadius(radius).issues,
    ...validateArcStartAngle(startAngle).issues,
    ...validateArcSweepAngle(sweepAngle).issues,
  );

  if (issues.length > 0) {
    return validationResult(issues);
  }

  const arcLength = radius * Math.abs(sweepAngle);

  const chordLength = 2 * radius * Math.sin(Math.abs(sweepAngle) / 2);

  if (
    !isFiniteNumber(arcLength) ||
    arcLength < ARC_DEFAULTS.minimumCurveLength
  ) {
    issues.push(
      createArcError(
        ARC_ERROR_CODE.DEGENERATE_ARC,
        "Arc length is below the minimum curve length.",
        "sweepAngle",
      ),
    );
  }

  if (chordLength <= ARC_DEFAULTS.pointTolerance) {
    issues.push(
      createArcError(
        ARC_ERROR_CODE.DEGENERATE_ARC,
        "Arc endpoints are indistinguishable.",
        "sweepAngle",
      ),
    );
  }

  const extrema = getLocalExtremaPoints(center, radius, startAngle, sweepAngle);

  if (
    extrema.some(
      (point) => !isBoundedCoordinate(point.x) || !isBoundedCoordinate(point.y),
    )
  ) {
    issues.push(
      createArcError(
        ARC_ERROR_CODE.COORDINATE_LIMIT_EXCEEDED,
        "Arc exceeds local coordinate limits.",
        "center",
      ),
    );
  }

  return validationResult(issues);
}

export function isDegenerateArc(input) {
  return !validateArcGeometry(input).valid;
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
    references.length > ARC_DEFAULTS.maximumConstraintReferences ||
    references.some((reference) => !isIdentifier(reference)) ||
    new Set(references).size !== references.length
  ) {
    return null;
  }

  return [...references];
}

/* =========================================================
 * 11. IMMUTABLE ARC DESCRIPTOR FACTORY
 * ======================================================= */

const ARC_FACTORY_FIELDS = Object.freeze([
  "id",
  "sketchId",
  "name",
  "center",
  "radius",
  "startAngle",
  "sweepAngle",
  "orientation",
  "plane",
  "origin",
  "construction",
  "constructionMethod",
  "metadata",
  "constraintIds",
]);

export function createArcDescriptor(input = {}) {
  if (!safeRecord(input)) {
    return failure(
      ARC_ERROR_CODE.INVALID_INPUT,
      "Arc input must be a serializable plain object.",
    );
  }

  const unknownFields = Object.keys(input).filter(
    (key) => !ARC_FACTORY_FIELDS.includes(key),
  );

  if (unknownFields.length > 0) {
    return failure(
      ARC_ERROR_CODE.INVALID_INPUT,
      `Unsupported arc field: ${unknownFields[0]}`,
      unknownFields[0],
    );
  }

  const {
    id,
    sketchId = null,
    name = "Arc",
    center = ARC_DEFAULTS.defaultCenter,
    radius = ARC_DEFAULTS.defaultRadius,
    startAngle = ARC_DEFAULTS.defaultStartAngle,
    sweepAngle = ARC_DEFAULTS.defaultSweepAngle,
    orientation = null,
    plane = ARC_DEFAULTS.defaultPlane,
    origin = ARC_DEFAULTS.defaultOrigin,
    construction = false,
    constructionMethod = ARC_CONSTRUCTION_METHOD.CENTER_RADIUS_ANGLES,
    metadata = {},
    constraintIds = [],
  } = input;

  if (!isIdentifier(id)) {
    return failure(
      ARC_ERROR_CODE.INVALID_IDENTIFIER,
      "A valid unique arc identifier is required.",
      "id",
    );
  }

  if (sketchId !== null && !isIdentifier(sketchId)) {
    return failure(
      ARC_ERROR_CODE.INVALID_IDENTIFIER,
      "Invalid sketch identifier.",
      "sketchId",
    );
  }

  if (
    typeof name !== "string" ||
    name.trim().length === 0 ||
    name.trim().length > ARC_DEFAULTS.maximumNameLength
  ) {
    return failure(ARC_ERROR_CODE.INVALID_INPUT, "Invalid arc name.", "name");
  }

  if (typeof construction !== "boolean") {
    return failure(
      ARC_ERROR_CODE.INVALID_INPUT,
      "Construction must be a boolean.",
      "construction",
    );
  }

  if (!Object.values(ARC_CONSTRUCTION_METHOD).includes(constructionMethod)) {
    return failure(
      ARC_ERROR_CODE.INVALID_CONSTRUCTION_METHOD,
      "Unsupported arc construction method.",
      "constructionMethod",
    );
  }

  const geometryReport = validateArcGeometry({
    center,
    radius,
    startAngle,
    sweepAngle,
  });

  if (!geometryReport.valid) {
    return firstFailure(geometryReport);
  }

  const planeReport = validateArcConstructionPlane(plane, origin);

  if (!planeReport.valid) {
    return firstFailure(planeReport);
  }

  const actualOrientation = getArcOrientation(sweepAngle);

  if (orientation !== null && orientation !== actualOrientation) {
    return failure(
      ARC_ERROR_CODE.INVALID_ORIENTATION,
      "Orientation conflicts with the signed sweep.",
      "orientation",
    );
  }

  const normalizedMetadata = normalizeMetadata(metadata);

  const normalizedConstraints = normalizeConstraintReferences(constraintIds);

  if (normalizedMetadata === null || normalizedConstraints === null) {
    return failure(
      ARC_ERROR_CODE.INVALID_METADATA,
      "Invalid metadata or constraint references.",
    );
  }

  const normalizedCenter = normalizeArcPoint(center);

  const normalizedOrigin = normalizeArcWorldPoint(origin);

  const normalizedStart = normalizeAngle(startAngle);

  if (!isFiniteNumber(normalizedStart)) {
    return failure(
      ARC_ERROR_CODE.INVALID_ANGLE,
      "Start angle normalization failed.",
      "startAngle",
    );
  }

  const localExtrema = getLocalExtremaPoints(
    normalizedCenter,
    radius,
    normalizedStart,
    sweepAngle,
  );

  let worldExtrema;

  try {
    worldExtrema = localExtrema.map((point) =>
      localToWorldUnchecked(point, plane, normalizedOrigin),
    );
  } catch {
    return failure(
      ARC_ERROR_CODE.DEPENDENCY_CONTRACT_MISMATCH,
      "Construction-plane conversion failed.",
    );
  }

  if (
    worldExtrema.some(
      (point) =>
        point === null ||
        !isBoundedCoordinate(point.x) ||
        !isBoundedCoordinate(point.y) ||
        !isBoundedCoordinate(point.z),
    )
  ) {
    return failure(
      ARC_ERROR_CODE.COORDINATE_LIMIT_EXCEEDED,
      "Arc exceeds world coordinate limits.",
    );
  }

  const descriptor = {
    id,
    sketchId,
    name: name.trim(),

    type: SKETCH_PRIMITIVE.ARC,

    geometryType: ARC_GEOMETRY_TYPE.CIRCULAR_ARC,

    contractVersion: ARC_CONTRACT_VERSION,

    center: normalizedCenter,

    radius,

    startAngle: normalizedStart,

    sweepAngle,

    orientation: actualOrientation,

    plane,

    origin: normalizedOrigin,

    construction,

    constructionMethod,

    constraintIds: normalizedConstraints,

    metadata: normalizedMetadata,

    closed: false,

    previewOnly: true,

    executionEnabled: false,
  };

  if (!inspectSerializable(descriptor).valid) {
    return failure(
      ARC_ERROR_CODE.NON_SERIALIZABLE_VALUE,
      "Arc descriptor exceeds serialization limits.",
    );
  }

  return success(descriptor);
}

/* =========================================================
 * 12. DESCRIPTOR VALIDATION
 * ======================================================= */

export function validateArcDescriptor(descriptor) {
  if (!safeRecord(descriptor)) {
    return validationResult([
      createArcError(
        ARC_ERROR_CODE.INVALID_DESCRIPTOR,
        "Invalid serializable arc descriptor.",
      ),
    ]);
  }

  const expectedFields = [
    ...ARC_FACTORY_FIELDS,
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
      createArcError(
        ARC_ERROR_CODE.INVALID_DESCRIPTOR,
        "Arc descriptor fields do not match the contract.",
      ),
    ]);
  }

  if (
    descriptor.type !== SKETCH_PRIMITIVE.ARC ||
    descriptor.geometryType !== ARC_GEOMETRY_TYPE.CIRCULAR_ARC ||
    descriptor.contractVersion !== ARC_CONTRACT_VERSION ||
    descriptor.closed !== false ||
    descriptor.previewOnly !== true ||
    descriptor.executionEnabled !== false
  ) {
    return validationResult([
      createArcError(
        ARC_ERROR_CODE.INVALID_DESCRIPTOR,
        "Arc descriptor contract or restrictions are invalid.",
      ),
    ]);
  }

  const input = {};

  ARC_FACTORY_FIELDS.forEach((key) => {
    input[key] = descriptor[key];
  });

  const result = createArcDescriptor(input);

  if (!result.ok) {
    return validationResult([result.error]);
  }

  const canonical = result.value;

  if (
    descriptor.startAngle !== canonical.startAngle ||
    descriptor.orientation !== canonical.orientation ||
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
      createArcError(
        ARC_ERROR_CODE.INVALID_DESCRIPTOR,
        "Arc descriptor is not in canonical form.",
      ),
    ]);
  }

  return validationResult();
}

export function isArcDescriptor(value) {
  return validateArcDescriptor(value).valid;
}

/* =========================================================
 * 13. CENTER-RADIUS-ANGLE CONSTRUCTION
 * ======================================================= */

export function createArcFromCenterRadiusAngles(input = {}) {
  if (!safeRecord(input)) {
    return failure(
      ARC_ERROR_CODE.INVALID_INPUT,
      "Invalid center-radius-angle input.",
    );
  }

  return createArcDescriptor({
    ...input,
    constructionMethod: ARC_CONSTRUCTION_METHOD.CENTER_RADIUS_ANGLES,
  });
}

export function createArcFromStartEndAngles(input = {}) {
  if (!safeRecord(input)) {
    return failure(
      ARC_ERROR_CODE.INVALID_INPUT,
      "Invalid start-end-angle input.",
    );
  }

  const {
    startAngle,
    endAngle,
    orientation = ARC_DEFAULTS.defaultOrientation,
    ...rest
  } = input;

  if (
    !validateArcStartAngle(startAngle).valid ||
    !validateArcStartAngle(endAngle).valid ||
    !isArcOrientation(orientation)
  ) {
    return failure(
      ARC_ERROR_CODE.INVALID_ANGLE,
      "Invalid start angle, end angle or orientation.",
    );
  }

  const sweepAngle =
    orientation === ARC_ORIENTATION.CLOCKWISE
      ? -positiveModulo(startAngle - endAngle)
      : positiveModulo(endAngle - startAngle);

  return createArcFromCenterRadiusAngles({
    ...rest,
    startAngle,
    sweepAngle,
    orientation,
  });
}

/* =========================================================
 * 14. THREE-POINT CIRCUMCIRCLE CALCULATION
 * ======================================================= */

export function calculateArcCircumcircle(start, through, end) {
  const first = normalizeArcPoint(start);

  const second = normalizeArcPoint(through);

  const third = normalizeArcPoint(end);

  if (!first || !second || !third) {
    return failure(
      ARC_ERROR_CODE.INVALID_POINT,
      "Three valid local points are required.",
    );
  }

  const ab = pointDistance(first, second);

  const ac = pointDistance(first, third);

  const bc = pointDistance(second, third);

  if (Math.min(ab, ac, bc) < ARC_DEFAULTS.minimumPointDistance) {
    return failure(
      ARC_ERROR_CODE.DUPLICATE_POINTS,
      "Three-point construction requires distinct points.",
    );
  }

  /*
   * Translate to the first point and scale the
   * coordinates before evaluating the determinant.
   *
   * This reduces cancellation and avoids unnecessary
   * large intermediate squared coordinates.
   */

  const scale = Math.max(ab, ac, bc);

  const bx = (second.x - first.x) / scale;

  const by = (second.y - first.y) / scale;

  const cx = (third.x - first.x) / scale;

  const cy = (third.y - first.y) / scale;

  const cross = bx * cy - by * cx;

  const normalizedAB = Math.hypot(bx, by);

  const normalizedAC = Math.hypot(cx, cy);

  const angularSeparation = Math.abs(cross) / (normalizedAB * normalizedAC);

  if (
    !isFiniteNumber(angularSeparation) ||
    angularSeparation <= ARC_DEFAULTS.angularTolerance
  ) {
    return failure(
      ARC_ERROR_CODE.COLLINEAR_POINTS,
      "Points are collinear or numerically unstable.",
    );
  }

  const determinant = 2 * cross;

  const bSquared = bx * bx + by * by;

  const cSquared = cx * cx + cy * cy;

  const offsetX = (cy * bSquared - by * cSquared) / determinant;

  const offsetY = (bx * cSquared - cx * bSquared) / determinant;

  const center = {
    x: first.x + offsetX * scale,
    y: first.y + offsetY * scale,
  };

  const radius = Math.hypot(offsetX, offsetY) * scale;

  if (!normalizeArcPoint(center) || !validateArcRadius(radius).valid) {
    return failure(
      ARC_ERROR_CODE.INVALID_RADIUS,
      "Calculated circumcircle exceeds supported limits.",
    );
  }

  const residual = Math.max(
    Math.abs(pointDistance(center, first) - radius),
    Math.abs(pointDistance(center, second) - radius),
    Math.abs(pointDistance(center, third) - radius),
  );

  const numericalTolerance = Math.max(
    ARC_DEFAULTS.linearTolerance,
    Number.EPSILON *
      Math.max(radius, Math.abs(center.x), Math.abs(center.y), 1) *
      64,
  );

  if (residual > numericalTolerance) {
    return failure(
      ARC_ERROR_CODE.DEGENERATE_ARC,
      "Circumcircle calculation is numerically unstable.",
    );
  }

  return success({
    center,
    radius,
    residual,
    start: first,
    through: second,
    end: third,
  });
}

/* =========================================================
 * 15. THREE-POINT ARC FACTORY
 * ======================================================= */

export function createArcFromThreePoints(input = {}) {
  if (!safeRecord(input)) {
    return failure(
      ARC_ERROR_CODE.INVALID_INPUT,
      "Invalid three-point arc input.",
    );
  }

  const { start, through, end, ...options } = input;

  const conflictingFields = [
    "center",
    "radius",
    "startAngle",
    "sweepAngle",
    "orientation",
  ];

  if (conflictingFields.some((key) => Object.hasOwn(options, key))) {
    return failure(
      ARC_ERROR_CODE.INVALID_INPUT,
      "Three-point construction cannot override derived geometry.",
    );
  }

  const circle = calculateArcCircumcircle(start, through, end);

  if (!circle.ok) {
    return circle;
  }

  const geometry = circle.value;

  const { center, radius } = geometry;

  const startAngle = normalizeAngle(
    Math.atan2(geometry.start.y - center.y, geometry.start.x - center.x),
  );

  const throughAngle = normalizeAngle(
    Math.atan2(geometry.through.y - center.y, geometry.through.x - center.x),
  );

  const endAngle = normalizeAngle(
    Math.atan2(geometry.end.y - center.y, geometry.end.x - center.x),
  );

  const counterclockwiseSweep = positiveModulo(endAngle - startAngle);

  const throughDistance = positiveModulo(throughAngle - startAngle);

  /*
   * Select the directed sweep that passes through
   * the supplied intermediate point.
   *
   * Major arcs are supported.
   */

  const sweepAngle =
    throughDistance < counterclockwiseSweep
      ? counterclockwiseSweep
      : counterclockwiseSweep - TAU;

  const result = createArcDescriptor({
    ...options,
    center,
    radius,
    startAngle,
    sweepAngle,
    orientation: getArcOrientation(sweepAngle),
    constructionMethod: ARC_CONSTRUCTION_METHOD.THREE_POINTS,
  });

  if (!result.ok) {
    return result;
  }

  if (
    !containsAngleUnchecked(
      result.value.startAngle,
      result.value.sweepAngle,
      throughAngle,
    )
  ) {
    return failure(
      ARC_ERROR_CODE.DEGENERATE_ARC,
      "Calculated arc does not contain the intermediate point.",
    );
  }

  return result;
}

/* =========================================================
 * 16. CONSTRUCTION-PLANE CONVERSION
 * ======================================================= */

export function arcLocalPointToWorld(
  point,
  plane = ARC_DEFAULTS.defaultPlane,
  origin = ARC_DEFAULTS.defaultOrigin,
) {
  const local = normalizeArcPoint(point);

  if (!local) {
    return failure(ARC_ERROR_CODE.INVALID_POINT, "Invalid local arc point.");
  }

  const report = validateArcConstructionPlane(plane, origin);

  if (!report.valid) {
    return firstFailure(report);
  }

  try {
    const world = localToWorldUnchecked(
      local,
      plane,
      normalizeArcWorldPoint(origin),
    );

    const normalized = normalizeArcWorldPoint(world);

    if (!normalized) {
      return failure(
        ARC_ERROR_CODE.COORDINATE_LIMIT_EXCEEDED,
        "World point exceeds supported coordinate limits.",
      );
    }

    return success(normalized);
  } catch {
    return failure(
      ARC_ERROR_CODE.DEPENDENCY_CONTRACT_MISMATCH,
      "Local-to-world conversion failed.",
    );
  }
}

export function arcWorldPointToLocal(
  point,
  plane = ARC_DEFAULTS.defaultPlane,
  origin = ARC_DEFAULTS.defaultOrigin,
  tolerance = ARC_DEFAULTS.linearTolerance,
) {
  const world = normalizeArcWorldPoint(point);

  if (
    !world ||
    !isFiniteNumber(tolerance) ||
    tolerance < 0 ||
    tolerance > ARC_DEFAULTS.linearTolerance
  ) {
    return failure(
      ARC_ERROR_CODE.INVALID_POINT,
      "Invalid world point or plane tolerance.",
    );
  }

  const report = validateArcConstructionPlane(plane, origin);

  if (!report.valid) {
    return firstFailure(report);
  }

  try {
    const projected = worldToPlane(
      world,
      plane,
      normalizeArcWorldPoint(origin),
    );

    if (!projected || !isFiniteNumber(projected.distance)) {
      return failure(
        ARC_ERROR_CODE.INVALID_POINT,
        "World-to-plane projection failed.",
      );
    }

    if (Math.abs(projected.distance) > tolerance) {
      return failure(
        ARC_ERROR_CODE.NON_PLANAR_POINT,
        "World point is outside the construction plane.",
      );
    }

    const local = normalizeArcPoint({
      x: projected.u,
      y: projected.v,
    });

    if (!local) {
      return failure(
        ARC_ERROR_CODE.COORDINATE_LIMIT_EXCEEDED,
        "Local point exceeds coordinate limits.",
      );
    }

    return success(local);
  } catch {
    return failure(
      ARC_ERROR_CODE.DEPENDENCY_CONTRACT_MISMATCH,
      "World-to-local conversion failed.",
    );
  }
}

export function createArcFromThreeWorldPoints(input = {}) {
  if (!safeRecord(input)) {
    return failure(
      ARC_ERROR_CODE.INVALID_INPUT,
      "Invalid world-point construction input.",
    );
  }

  const {
    start,
    through,
    end,
    plane = ARC_DEFAULTS.defaultPlane,
    origin = ARC_DEFAULTS.defaultOrigin,
    ...options
  } = input;

  const points = [start, through, end].map((point) =>
    arcWorldPointToLocal(point, plane, origin),
  );

  const invalid = points.find((result) => !result.ok);

  if (invalid) {
    return invalid;
  }

  return createArcFromThreePoints({
    ...options,
    plane,
    origin,
    start: points[0].value,
    through: points[1].value,
    end: points[2].value,
  });
}

/* =========================================================
 * 17. ANGULAR POINT EVALUATION
 * ======================================================= */

export function getArcEndAngle(descriptor, normalized = true) {
  if (!isArcDescriptor(descriptor)) {
    return null;
  }

  const end = descriptor.startAngle + descriptor.sweepAngle;

  return normalized ? normalizeAngle(end) : end;
}

export function getArcPointAtAngle(descriptor, angle, options = {}) {
  if (
    !isArcDescriptor(descriptor) ||
    !isFiniteNumber(angle) ||
    Math.abs(angle) > TAU * 2 ||
    !safeRecord(options)
  ) {
    return failure(
      ARC_ERROR_CODE.INVALID_INPUT,
      "Invalid arc or angular parameter.",
    );
  }

  const { world = false, requireContainment = true } = options;

  if (typeof world !== "boolean" || typeof requireContainment !== "boolean") {
    return failure(
      ARC_ERROR_CODE.INVALID_INPUT,
      "Invalid point evaluation options.",
    );
  }

  if (
    requireContainment &&
    !containsAngleUnchecked(descriptor.startAngle, descriptor.sweepAngle, angle)
  ) {
    return failure(
      ARC_ERROR_CODE.INVALID_ANGLE,
      "Angle lies outside the directed arc.",
    );
  }

  const point = evaluatePoint(descriptor.center, descriptor.radius, angle);

  if (!normalizeArcPoint(point)) {
    return failure(
      ARC_ERROR_CODE.COORDINATE_LIMIT_EXCEEDED,
      "Evaluated point exceeds coordinate limits.",
    );
  }

  if (world) {
    return arcLocalPointToWorld(point, descriptor.plane, descriptor.origin);
  }

  return success(point);
}

export function getArcPointAtParameter(descriptor, parameter, options = {}) {
  if (
    !isArcDescriptor(descriptor) ||
    !isFiniteNumber(parameter) ||
    parameter < 0 ||
    parameter > 1
  ) {
    return failure(
      ARC_ERROR_CODE.INVALID_PARAMETER,
      "Arc parameter must be between zero and one.",
    );
  }

  const angle = descriptor.startAngle + descriptor.sweepAngle * parameter;

  return getArcPointAtAngle(descriptor, angle, options);
}

export function getArcStartPoint(descriptor, options = {}) {
  return getArcPointAtParameter(descriptor, 0, options);
}

export function getArcEndPoint(descriptor, options = {}) {
  return getArcPointAtParameter(descriptor, 1, options);
}

export function getArcMidpoint(descriptor, options = {}) {
  return getArcPointAtParameter(descriptor, 0.5, options);
}

/* =========================================================
 * 18. ARC MEASUREMENTS
 * ======================================================= */

export function calculateArcLength(descriptor) {
  if (!isArcDescriptor(descriptor)) {
    return null;
  }

  return descriptor.radius * Math.abs(descriptor.sweepAngle);
}

export function calculateArcChordLength(descriptor) {
  if (!isArcDescriptor(descriptor)) {
    return null;
  }

  return 2 * descriptor.radius * Math.sin(Math.abs(descriptor.sweepAngle) / 2);
}

export function calculateArcSagitta(descriptor) {
  if (!isArcDescriptor(descriptor)) {
    return null;
  }

  /*
   * Equivalent to r * (1 - cos(sweep / 2)).
   * The sine-squared form improves accuracy for
   * very small sweeps.
   */

  const sine = Math.sin(Math.abs(descriptor.sweepAngle) / 4);

  return 2 * descriptor.radius * sine * sine;
}

export function calculateArcSectorArea(descriptor) {
  if (!isArcDescriptor(descriptor)) {
    return null;
  }

  return 0.5 * descriptor.radius ** 2 * Math.abs(descriptor.sweepAngle);
}

export function calculateArcSegmentArea(descriptor) {
  if (!isArcDescriptor(descriptor)) {
    return null;
  }

  const angle = Math.abs(descriptor.sweepAngle);

  /*
   * Taylor expansion avoids cancellation in
   * angle - sin(angle) for small angles.
   */

  const difference =
    angle < 0.01
      ? (angle ** 3 / 6) * (1 - angle ** 2 / 20 + angle ** 4 / 840)
      : angle - Math.sin(angle);

  return 0.5 * descriptor.radius ** 2 * difference;
}

export function calculateArcCurvature(descriptor) {
  if (!isArcDescriptor(descriptor)) {
    return null;
  }

  return 1 / descriptor.radius;
}

export function getArcMeasurements(descriptor) {
  if (!isArcDescriptor(descriptor)) {
    return failure(
      ARC_ERROR_CODE.INVALID_DESCRIPTOR,
      "Invalid arc descriptor.",
    );
  }

  const radius = descriptor.radius;

  const angle = Math.abs(descriptor.sweepAngle);

  return success({
    radius,

    diameter: radius * 2,

    startAngle: descriptor.startAngle,

    endAngle: getArcEndAngle(descriptor),

    sweepAngle: descriptor.sweepAngle,

    absoluteSweepAngle: angle,

    sweepDegrees: (angle * 180) / Math.PI,

    arcLength: calculateArcLength(descriptor),

    chordLength: calculateArcChordLength(descriptor),

    sagitta: calculateArcSagitta(descriptor),

    sectorArea: calculateArcSectorArea(descriptor),

    segmentArea: calculateArcSegmentArea(descriptor),

    curvature: calculateArcCurvature(descriptor),

    orientation: descriptor.orientation,

    isMinorArc: angle < Math.PI,

    isMajorArc: angle > Math.PI,

    isSemicircle: Math.abs(angle - Math.PI) <= ARC_DEFAULTS.angularTolerance,

    lengthUnit: "mm",

    areaUnit: "mm²",

    angleUnit: "rad",

    curvatureUnit: "1/mm",
  });
}

/* =========================================================
 * 19. ANGULAR AND POINT CONTAINMENT
 * ======================================================= */

export function isAngleOnArc(
  descriptor,
  angle,
  tolerance = ARC_DEFAULTS.angularTolerance,
) {
  if (
    !isArcDescriptor(descriptor) ||
    !isFiniteNumber(angle) ||
    Math.abs(angle) > TAU * 2 ||
    !isFiniteNumber(tolerance) ||
    tolerance < 0 ||
    tolerance > ARC_DEFAULTS.angularTolerance
  ) {
    return false;
  }

  return containsAngleUnchecked(
    descriptor.startAngle,
    descriptor.sweepAngle,
    angle,
    tolerance,
  );
}

export function isPointOnArc(
  descriptor,
  point,
  tolerance = ARC_DEFAULTS.pointTolerance,
) {
  if (
    !isArcDescriptor(descriptor) ||
    !isFiniteNumber(tolerance) ||
    tolerance < 0 ||
    tolerance > ARC_DEFAULTS.linearTolerance
  ) {
    return false;
  }

  const local = normalizeArcPoint(point);

  if (!local) {
    return false;
  }

  const distance = pointDistance(descriptor.center, local);

  if (Math.abs(distance - descriptor.radius) > tolerance) {
    return false;
  }

  const angle = Math.atan2(
    local.y - descriptor.center.y,
    local.x - descriptor.center.x,
  );

  return isAngleOnArc(descriptor, angle);
}

export function isWorldPointOnArc(descriptor, point) {
  if (!isArcDescriptor(descriptor)) {
    return false;
  }

  const local = arcWorldPointToLocal(
    point,
    descriptor.plane,
    descriptor.origin,
  );

  return local.ok && isPointOnArc(descriptor, local.value);
}

/* =========================================================
 * 20. ARC TANGENT AND NORMAL
 * ======================================================= */

export function getArcTangentAtParameter(descriptor, parameter) {
  if (
    !isArcDescriptor(descriptor) ||
    !isFiniteNumber(parameter) ||
    parameter < 0 ||
    parameter > 1
  ) {
    return failure(
      ARC_ERROR_CODE.INVALID_PARAMETER,
      "Invalid tangent parameter.",
    );
  }

  const angle = descriptor.startAngle + descriptor.sweepAngle * parameter;

  const direction = Math.sign(descriptor.sweepAngle);

  return success({
    x: cleanZero(-Math.sin(angle) * direction),
    y: cleanZero(Math.cos(angle) * direction),
  });
}

export function getArcNormalAtParameter(descriptor, parameter) {
  if (
    !isArcDescriptor(descriptor) ||
    !isFiniteNumber(parameter) ||
    parameter < 0 ||
    parameter > 1
  ) {
    return failure(
      ARC_ERROR_CODE.INVALID_PARAMETER,
      "Invalid normal parameter.",
    );
  }

  const angle = descriptor.startAngle + descriptor.sweepAngle * parameter;

  /*
   * Outward radial normal, independent of
   * clockwise or counterclockwise orientation.
   */

  return success({
    x: cleanZero(Math.cos(angle)),
    y: cleanZero(Math.sin(angle)),
  });
}

/* =========================================================
 * 21. CLOSEST POINT CALCULATION
 * ======================================================= */

export function getClosestPointOnArc(descriptor, point) {
  if (!isArcDescriptor(descriptor)) {
    return failure(
      ARC_ERROR_CODE.INVALID_DESCRIPTOR,
      "Invalid arc descriptor.",
    );
  }

  const target = normalizeArcPoint(point);

  if (!target) {
    return failure(
      ARC_ERROR_CODE.INVALID_POINT,
      "Invalid closest-point target.",
    );
  }

  const { center, radius, startAngle, sweepAngle } = descriptor;

  const start = evaluatePoint(center, radius, startAngle);

  const end = evaluatePoint(center, radius, startAngle + sweepAngle);

  const candidates = [
    {
      point: start,
      parameter: 0,
      angle: startAngle,
      type: ARC_CLOSEST_POINT_TYPE.START,
    },
    {
      point: end,
      parameter: 1,
      angle: startAngle + sweepAngle,
      type: ARC_CLOSEST_POINT_TYPE.END,
    },
  ];

  const dx = target.x - center.x;

  const dy = target.y - center.y;

  const radialDistance = Math.hypot(dx, dy);

  const ambiguous = radialDistance === 0;

  if (!ambiguous) {
    const angle = Math.atan2(dy, dx);

    if (containsAngleUnchecked(startAngle, sweepAngle, angle, 0)) {
      const distance = getDirectedAngularDistance(
        startAngle,
        angle,
        sweepAngle,
      );

      const parameter = clamp(distance / Math.abs(sweepAngle), 0, 1);

      if (parameter > 0 && parameter < 1) {
        candidates.push({
          point: evaluatePoint(
            center,
            radius,
            startAngle + sweepAngle * parameter,
          ),
          parameter,
          angle: startAngle + sweepAngle * parameter,
          type: ARC_CLOSEST_POINT_TYPE.INTERIOR,
        });
      }
    }
  }

  let closest = candidates[0];

  let closestDistance = pointDistance(target, closest.point);

  if (!ambiguous) {
    candidates.slice(1).forEach((candidate) => {
      const distance = pointDistance(target, candidate.point);

      if (distance < closestDistance) {
        closest = candidate;
        closestDistance = distance;
      }
    });
  } else {
    closestDistance = radius;
  }

  return success({
    point: closest.point,

    parameter: closest.parameter,

    angle: normalizeAngle(closest.angle),

    type: closest.type,

    distance: closestDistance,

    distanceSquared: closestDistance ** 2,

    ambiguous,

    lengthUnit: "mm",
  });
}

export function getClosestWorldPointOnArc(descriptor, point) {
  if (!isArcDescriptor(descriptor)) {
    return failure(
      ARC_ERROR_CODE.INVALID_DESCRIPTOR,
      "Invalid arc descriptor.",
    );
  }

  const target = normalizeArcWorldPoint(point);

  if (!target) {
    return failure(ARC_ERROR_CODE.INVALID_POINT, "Invalid world-space target.");
  }

  let projection;

  try {
    projection = worldToPlane(target, descriptor.plane, descriptor.origin);
  } catch {
    return failure(
      ARC_ERROR_CODE.DEPENDENCY_CONTRACT_MISMATCH,
      "World-space projection failed.",
    );
  }

  if (!projection || !isFiniteNumber(projection.distance)) {
    return failure(
      ARC_ERROR_CODE.INVALID_POINT,
      "World-space projection is invalid.",
    );
  }

  const closest = getClosestPointOnArc(descriptor, {
    x: projection.u,
    y: projection.v,
  });

  if (!closest.ok) {
    return closest;
  }

  const world = arcLocalPointToWorld(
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
  });
}

/* =========================================================
 * 22. ANALYTIC LOCAL BOUNDING BOX
 * ======================================================= */

export function getArcLocalBoundingBox(descriptor) {
  if (!isArcDescriptor(descriptor)) {
    return failure(
      ARC_ERROR_CODE.INVALID_DESCRIPTOR,
      "Invalid arc descriptor.",
    );
  }

  const points = getLocalExtremaPoints(
    descriptor.center,
    descriptor.radius,
    descriptor.startAngle,
    descriptor.sweepAngle,
  );

  return success({
    ...createLocalBounds(points),
    dimensions: 2,
    coordinateSpace: "local",
    analytic: true,
    lengthUnit: "mm",
  });
}

/* =========================================================
 * 23. ANALYTIC WORLD BOUNDING BOX
 * ======================================================= */

export function getArcWorldBoundingBox(descriptor) {
  if (!isArcDescriptor(descriptor)) {
    return failure(
      ARC_ERROR_CODE.INVALID_DESCRIPTOR,
      "Invalid arc descriptor.",
    );
  }

  const { center, radius, startAngle, sweepAngle, plane, origin } = descriptor;

  let basis;

  try {
    basis = getConstructionPlaneBasis(plane);
  } catch {
    return failure(
      ARC_ERROR_CODE.INVALID_PLANE,
      "Construction-plane basis is unavailable.",
    );
  }

  if (!basis?.u || !basis?.v) {
    return failure(
      ARC_ERROR_CODE.INVALID_PLANE,
      "Invalid construction-plane basis.",
    );
  }

  const angles = [startAngle, startAngle + sweepAngle];

  /*
   * World axis coordinate:
   *
   * C + r * (U * cos(angle) + V * sin(angle))
   *
   * Its extrema occur at atan2(V, U) and
   * that angle plus PI.
   */

  ["x", "y", "z"].forEach((axis) => {
    const u = basis.u[axis];

    const v = basis.v[axis];

    if (Math.hypot(u, v) <= ARC_DEFAULTS.zeroTolerance) {
      return;
    }

    const maximumAngle = Math.atan2(v, u);

    const minimumAngle = maximumAngle + Math.PI;

    [maximumAngle, minimumAngle].forEach((angle) => {
      if (containsAngleUnchecked(startAngle, sweepAngle, angle, 0)) {
        angles.push(angle);
      }
    });
  });

  let points;

  try {
    points = angles.map((angle) =>
      localToWorldUnchecked(
        evaluatePoint(center, radius, angle),
        plane,
        origin,
      ),
    );
  } catch {
    return failure(
      ARC_ERROR_CODE.DEPENDENCY_CONTRACT_MISMATCH,
      "World bounding-box calculation failed.",
    );
  }

  if (points.some((point) => point === null)) {
    return failure(
      ARC_ERROR_CODE.INVALID_POINT,
      "Unable to evaluate world extrema.",
    );
  }

  return success({
    ...createWorldBounds(points),
    dimensions: 3,
    coordinateSpace: "world",
    analytic: true,
    lengthUnit: "mm",
  });
}

/* =========================================================
 * 24. PREVIEW SEGMENT CONFIGURATION
 * ======================================================= */

export function validateArcSegmentCount(segments) {
  const valid =
    Number.isSafeInteger(segments) &&
    segments >= ARC_DEFAULTS.minimumSegments &&
    segments <= ARC_DEFAULTS.maximumSegments;

  return validationResult(
    valid
      ? []
      : [
          createArcError(
            ARC_ERROR_CODE.INVALID_SEGMENT_COUNT,
            `Segments must be an integer between ${
              ARC_DEFAULTS.minimumSegments
            } and ${ARC_DEFAULTS.maximumSegments}.`,
            "segments",
          ),
        ],
  );
}

export function calculateArcSegmentCount(descriptor, maximumChordError = 0.01) {
  if (
    !isArcDescriptor(descriptor) ||
    !isFiniteNumber(maximumChordError) ||
    maximumChordError <= 0
  ) {
    return failure(
      ARC_ERROR_CODE.INVALID_INPUT,
      "A positive chord-error tolerance is required.",
    );
  }

  const radius = descriptor.radius;

  const ratio = clamp(maximumChordError / (2 * radius), 0, 1);

  /*
   * Chord error:
   * e = 2r * sin²(segmentAngle / 4)
   */

  const maximumSegmentAngle = 4 * Math.asin(Math.sqrt(ratio));

  const requiredSegments =
    maximumSegmentAngle > 0
      ? Math.ceil(Math.abs(descriptor.sweepAngle) / maximumSegmentAngle)
      : Infinity;

  const segments = clamp(
    requiredSegments,
    ARC_DEFAULTS.minimumSegments,
    ARC_DEFAULTS.maximumSegments,
  );

  const segmentAngle = Math.abs(descriptor.sweepAngle) / segments;

  const actualChordError = 2 * radius * Math.sin(segmentAngle / 4) ** 2;

  return success({
    segments,

    requiredSegments: Number.isSafeInteger(requiredSegments)
      ? requiredSegments
      : null,

    requestedChordError: maximumChordError,

    actualChordError,

    toleranceSatisfied: actualChordError <= maximumChordError,

    limitedByMaximum: requiredSegments > ARC_DEFAULTS.maximumSegments,

    previewOnly: true,
  });
}

/* =========================================================
 * 25. PREVIEW RESOURCE VALIDATION
 * ======================================================= */

export function validateArcPreviewBudget(segments) {
  const segmentReport = validateArcSegmentCount(segments);

  if (!segmentReport.valid) {
    return segmentReport;
  }

  const vertexCount = segments + 1;

  const indexCount = segments * 2;

  const issues = [];

  if (
    vertexCount > BASIC_TOOLS_PREVIEW_CONFIG.maximumVerticesPerEntity ||
    vertexCount > BASIC_TOOLS_PREVIEW_CONFIG.maximumPreviewVertices ||
    segments > BASIC_TOOLS_PREVIEW_CONFIG.maximumPreviewSegments
  ) {
    issues.push(
      createArcError(
        ARC_ERROR_CODE.RESOURCE_LIMIT_EXCEEDED,
        "Arc preview exceeds configured resource limits.",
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
        createArcError(
          ARC_ERROR_CODE.RESOURCE_LIMIT_EXCEEDED,
          "Shared preview budget validation failed.",
        ),
      );
    }
  } catch {
    issues.push(
      createArcError(
        ARC_ERROR_CODE.DEPENDENCY_CONTRACT_MISMATCH,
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
 * 26. ARC POINT SAMPLING
 * ======================================================= */

export function sampleArcPoints(
  descriptor,
  segments = ARC_DEFAULTS.defaultSegments,
  options = {},
) {
  if (!isArcDescriptor(descriptor) || !safeRecord(options)) {
    return failure(
      ARC_ERROR_CODE.INVALID_DESCRIPTOR,
      "Invalid arc sampling input.",
    );
  }

  const { world = false } = options;

  if (typeof world !== "boolean") {
    return failure(
      ARC_ERROR_CODE.INVALID_INPUT,
      "World-space option must be boolean.",
    );
  }

  const budget = validateArcPreviewBudget(segments);

  if (!budget.valid) {
    return firstFailure(budget);
  }

  const points = [];

  for (let index = 0; index <= segments; index += 1) {
    const parameter = index / segments;

    const angle = descriptor.startAngle + descriptor.sweepAngle * parameter;

    const local = evaluatePoint(descriptor.center, descriptor.radius, angle);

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
          ARC_ERROR_CODE.DEPENDENCY_CONTRACT_MISMATCH,
          "Preview coordinate conversion failed.",
        );
      }

      if (!normalizeArcWorldPoint(converted)) {
        return failure(
          ARC_ERROR_CODE.INVALID_POINT,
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
 * 27. SERIALIZABLE OPEN-SEGMENT INDICES
 * ======================================================= */

export function createArcPreviewIndices(segments) {
  const budget = validateArcPreviewBudget(segments);

  if (!budget.valid) {
    return firstFailure(budget);
  }

  const indices = [];

  for (let index = 0; index < segments; index += 1) {
    indices.push(index, index + 1);
  }

  /*
   * No closing segment from the final vertex
   * back to the first vertex.
   */

  return success(indices);
}

/* =========================================================
 * 28. SERIALIZABLE PREVIEW GEOMETRY
 * ======================================================= */

export function createArcPreviewGeometry(descriptor, options = {}) {
  if (!isArcDescriptor(descriptor) || !safeRecord(options)) {
    return failure(
      ARC_ERROR_CODE.INVALID_DESCRIPTOR,
      "Invalid arc preview input.",
    );
  }

  const { segments = ARC_DEFAULTS.defaultSegments, world = true } = options;

  if (typeof world !== "boolean") {
    return failure(
      ARC_ERROR_CODE.INVALID_INPUT,
      "Invalid preview coordinate-space option.",
    );
  }

  const budget = validateArcPreviewBudget(segments);

  if (!budget.valid) {
    return firstFailure(budget);
  }

  const sampled = sampleArcPoints(descriptor, segments, { world });

  if (!sampled.ok) {
    return sampled;
  }

  const indices = createArcPreviewIndices(segments);

  if (!indices.ok) {
    return indices;
  }

  const vertices = [];

  sampled.value.forEach((point) => {
    vertices.push(point.x, point.y, world ? point.z : 0);
  });

  const boundingBox = world
    ? getArcWorldBoundingBox(descriptor)
    : getArcLocalBoundingBox(descriptor);

  if (!boundingBox.ok) {
    return boundingBox;
  }

  const preview = {
    primitiveId: descriptor.id,

    primitiveType: SKETCH_PRIMITIVE.ARC,

    topology: ARC_PREVIEW_TOPOLOGY.LINE_SEGMENTS,

    coordinateSpace: world ? "world" : "local",

    vertices,

    indices: [...indices.value],

    vertexStride: 3,

    vertexCount: budget.vertexCount,

    indexCount: budget.indexCount,

    segmentCount: segments,

    closed: false,

    boundingBox: boundingBox.value,

    construction: descriptor.construction,

    previewOnly: true,

    exactGeometry: false,

    executionEnabled: false,

    lengthUnit: "mm",
  };

  if (!inspectSerializable(preview).valid) {
    return failure(
      ARC_ERROR_CODE.NON_SERIALIZABLE_VALUE,
      "Preview geometry is not safely serializable.",
    );
  }

  return success(preview);
}

/* =========================================================
 * 29. PREVIEW GEOMETRY VALIDATION
 * ======================================================= */

export function validateArcPreviewGeometry(preview, descriptor = null) {
  const issues = [];

  if (!safeRecord(preview)) {
    return validationResult([
      createArcError(
        ARC_ERROR_CODE.INVALID_INPUT,
        "Invalid serializable preview geometry.",
      ),
    ]);
  }

  const budget = validateArcPreviewBudget(preview.segmentCount);

  if (!budget.valid) {
    return budget;
  }

  if (
    !isIdentifier(preview.primitiveId) ||
    preview.primitiveType !== SKETCH_PRIMITIVE.ARC ||
    preview.topology !== ARC_PREVIEW_TOPOLOGY.LINE_SEGMENTS ||
    !["local", "world"].includes(preview.coordinateSpace) ||
    preview.vertexStride !== 3 ||
    preview.vertexCount !== budget.vertexCount ||
    preview.indexCount !== budget.indexCount ||
    preview.closed !== false ||
    preview.previewOnly !== true ||
    preview.exactGeometry !== false ||
    preview.executionEnabled !== false ||
    preview.lengthUnit !== "mm" ||
    typeof preview.construction !== "boolean"
  ) {
    issues.push(
      createArcError(
        ARC_ERROR_CODE.INVALID_INPUT,
        "Invalid arc preview contract.",
      ),
    );
  }

  if (
    !Array.isArray(preview.vertices) ||
    preview.vertices.length !== budget.vertexCount * 3 ||
    preview.vertices.some((value) => !isBoundedCoordinate(value))
  ) {
    issues.push(
      createArcError(
        ARC_ERROR_CODE.INVALID_POINT,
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
      createArcError(
        ARC_ERROR_CODE.INVALID_INPUT,
        "Invalid preview index buffer.",
        "indices",
      ),
    );
  } else {
    for (let index = 0; index < preview.segmentCount; index += 1) {
      if (
        preview.indices[index * 2] !== index ||
        preview.indices[index * 2 + 1] !== index + 1
      ) {
        issues.push(
          createArcError(
            ARC_ERROR_CODE.INVALID_INPUT,
            "Invalid open-segment topology.",
            "indices",
          ),
        );

        break;
      }
    }
  }

  const bounds = preview.boundingBox;

  const dimensions = preview.coordinateSpace === "world" ? 3 : 2;

  const axes = dimensions === 3 ? ["x", "y", "z"] : ["x", "y"];

  const validBounds =
    isPlainObject(bounds) &&
    bounds.dimensions === dimensions &&
    bounds.coordinateSpace === preview.coordinateSpace &&
    bounds.analytic === true &&
    bounds.lengthUnit === "mm" &&
    ["min", "max", "size", "center"].every(
      (key) =>
        isPlainObject(bounds[key]) &&
        axes.every((axis) => isFiniteNumber(bounds[key][axis])),
    ) &&
    axes.every(
      (axis) =>
        bounds.min[axis] <= bounds.max[axis] &&
        Math.abs(bounds.size[axis] - (bounds.max[axis] - bounds.min[axis])) <=
          ARC_DEFAULTS.linearTolerance &&
        Math.abs(
          bounds.center[axis] - (bounds.min[axis] + bounds.max[axis]) / 2,
        ) <= ARC_DEFAULTS.linearTolerance,
    );

  if (!validBounds) {
    issues.push(
      createArcError(
        ARC_ERROR_CODE.INVALID_INPUT,
        "Invalid analytic bounding-box structure.",
        "boundingBox",
      ),
    );
  }

  if (issues.length === 0) {
    for (let index = 0; index < preview.vertices.length; index += 3) {
      const vertex = {
        x: preview.vertices[index],
        y: preview.vertices[index + 1],
        z: preview.vertices[index + 2],
      };

      const inside = axes.every(
        (axis) =>
          vertex[axis] >= bounds.min[axis] - ARC_DEFAULTS.linearTolerance &&
          vertex[axis] <= bounds.max[axis] + ARC_DEFAULTS.linearTolerance,
      );

      if (!inside || (dimensions === 2 && vertex.z !== 0)) {
        issues.push(
          createArcError(
            ARC_ERROR_CODE.INVALID_POINT,
            "Preview vertex is outside its bounds.",
            "vertices",
          ),
        );

        break;
      }
    }
  }

  /*
   * Optional descriptor-based validation verifies
   * mathematical correspondence, not just shape.
   */

  if (descriptor !== null && issues.length === 0) {
    const expected = createArcPreviewGeometry(descriptor, {
      segments: preview.segmentCount,
      world: preview.coordinateSpace === "world",
    });

    if (
      !expected.ok ||
      expected.value.primitiveId !== preview.primitiveId ||
      expected.value.construction !== preview.construction ||
      expected.value.vertices.some(
        (value, index) =>
          Math.abs(value - preview.vertices[index]) >
          ARC_DEFAULTS.linearTolerance,
      ) ||
      axes.some(
        (axis) =>
          Math.abs(expected.value.boundingBox.min[axis] - bounds.min[axis]) >
            ARC_DEFAULTS.linearTolerance ||
          Math.abs(expected.value.boundingBox.max[axis] - bounds.max[axis]) >
            ARC_DEFAULTS.linearTolerance,
      )
    ) {
      issues.push(
        createArcError(
          ARC_ERROR_CODE.INVALID_INPUT,
          "Preview does not match the arc descriptor.",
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
 * 30. ARC REVERSAL
 * ======================================================= */

export function reverseArcDescriptor(descriptor, options = {}) {
  if (!isArcDescriptor(descriptor) || !safeRecord(options)) {
    return failure(
      ARC_ERROR_CODE.INVALID_DESCRIPTOR,
      "Invalid arc reversal input.",
    );
  }

  const input = {};

  ARC_FACTORY_FIELDS.forEach((key) => {
    input[key] = descriptor[key];
  });

  return createArcDescriptor({
    ...input,

    id: options.id ?? descriptor.id,

    startAngle: normalizeAngle(descriptor.startAngle + descriptor.sweepAngle),

    sweepAngle: -descriptor.sweepAngle,

    orientation: getArcOrientation(-descriptor.sweepAngle),
  });
}

/* =========================================================
 * 31. DEPENDENCY CONTRACT INSPECTION
 * ======================================================= */

export function inspectArcDependencies() {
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
  ];

  return deepFreeze({
    directConfigReuse: true,

    directConstantsReuse: true,

    directBasicToolsUtilitiesReuse: true,

    inspectedDependencies: dependencies,

    upstreamSketchDescriptorCompatibility: "unverified",

    upstreamPreviewCompatibility: "unverified",

    circleCircumcircleReuse: "not-verified",

    lineAndPolylineSemanticReuse: "not-verified",

    workspaceIntegrationVerified: false,

    semanticCompatibilityVerified: false,

    status: ARC_DIAGNOSTIC_STATUS.UNVERIFIED,
  });
}

/* =========================================================
 * 32. EXECUTION RESTRICTIONS
 * ======================================================= */

export function inspectArcRestrictions() {
  const restrictedFeatures = [
    ...new Set([
      ...BASIC_TOOLS_RESTRICTED_CAPABILITIES,
      "sketchPrimitiveExecution",
      "sketchInteraction",
      "commandExecution",
      "previewGeometryExecution",
      "workspaceIntegration",
    ]),
  ];

  const checks = restrictedFeatures.map((feature) => ({
    feature,
    disabled: BASIC_TOOLS_FEATURES[feature] === false,
  }));

  const valid =
    ARC_EXECUTION_ENABLED === false &&
    ARC_CONFIG.enabled === false &&
    checks.every((check) => check.disabled);

  return deepFreeze({
    valid,

    checks,

    arcExecutionEnabled: false,

    interactiveExecutionEnabled: false,

    commandExecutionEnabled: false,

    exactCadModelingEnabled: false,

    geometryWorkerExecutionEnabled: false,

    projectPersistenceEnabled: false,

    backendIntegrationEnabled: false,

    applicationWideRestrictionsVerified: false,
  });
}

export function executeArcPrimitive() {
  return failure(
    ARC_ERROR_CODE.EXECUTION_DISABLED,
    "Interactive arc execution is disabled in Phase 5.2.6.",
  );
}

/* =========================================================
 * 33. CONFIGURATION COMPATIBILITY
 * ======================================================= */

export function validateArcCompatibility() {
  const checks = [];

  function check(id, passed, message) {
    checks.push({
      id,
      status: passed
        ? ARC_DIAGNOSTIC_STATUS.PASSED
        : ARC_DIAGNOSTIC_STATUS.FAILED,
      message,
    });
  }

  check(
    "primitive-identifier",
    SKETCH_PRIMITIVE.ARC === "arc",
    "Arc primitive identifier.",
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
    "radius-limits",
    ARC_DEFAULTS.minimumRadius > 0 &&
      ARC_DEFAULTS.maximumRadius >= ARC_DEFAULTS.minimumRadius &&
      ARC_DEFAULTS.defaultRadius >= ARC_DEFAULTS.minimumRadius &&
      ARC_DEFAULTS.defaultRadius <= ARC_DEFAULTS.maximumRadius,
    "Centralized radius limits.",
  );

  check(
    "sweep-limits",
    ARC_DEFAULTS.minimumSweepAngle > 0 &&
      ARC_DEFAULTS.maximumSweepAngle <= TAU &&
      ARC_DEFAULTS.minimumSweepAngle < ARC_DEFAULTS.maximumSweepAngle,
    "Centralized sweep-angle limits.",
  );

  check(
    "preview-segments",
    validateArcSegmentCount(ARC_DEFAULTS.defaultSegments).valid,
    "Default preview segment count.",
  );

  check(
    "validation-constants",
    typeof VALIDATION_CODE.INVALID_NUMBER === "string",
    "Shared validation identifiers.",
  );

  Object.values(CONSTRUCTION_PLANE).forEach((plane) => {
    check(
      `construction-plane-${plane}`,
      validateArcConstructionPlane(plane).valid,
      `Construction plane ${plane}.`,
    );
  });

  check(
    "execution-restrictions",
    inspectArcRestrictions().valid,
    "Restricted features remain disabled.",
  );

  checks.push({
    id: "sketch-contract-integration",
    status: ARC_DIAGNOSTIC_STATUS.UNVERIFIED,
    message:
      "Sketch descriptor and primitive integration require source review.",
  });

  checks.push({
    id: "phase4-technical-acceptance",
    status: ARC_DIAGNOSTIC_STATUS.UNVERIFIED,
    message: "Phase 4 technical acceptance remains pending.",
  });

  checks.push({
    id: "phase51-technical-acceptance",
    status: ARC_DIAGNOSTIC_STATUS.UNVERIFIED,
    message: "Phase 5.1 technical acceptance remains pending.",
  });

  checks.push({
    id: "deferred-phase3-steps",
    status: ARC_DIAGNOSTIC_STATUS.UNVERIFIED,
    message: "All five deferred Phase 3 steps remain unresolved.",
  });

  const failed = checks.filter(
    (item) => item.status === ARC_DIAGNOSTIC_STATUS.FAILED,
  ).length;

  return deepFreeze({
    valid: failed === 0,
    fullyVerified: false,
    checks,
    executionEnabled: false,
  });
}

/* =========================================================
 * 34. ISOLATED SELF-CHECKS
 * ======================================================= */

export function runArcSelfChecks() {
  const checks = [];

  function check(id, description, callback) {
    try {
      const passed = callback() === true;

      checks.push({
        id,
        description,
        passed,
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
    const result = createArcDescriptor({
      id: "arc-self-check",
      center: { x: 0, y: 0 },
      radius: 10,
      startAngle: 0,
      sweepAngle: Math.PI / 2,
      plane: "XY",
      ...overrides,
    });

    if (!result.ok) {
      throw new Error(result.error.message);
    }

    return result.value;
  }

  function near(first, second, tolerance = 1e-6) {
    return (
      isFiniteNumber(first) &&
      isFiniteNumber(second) &&
      Math.abs(first - second) <= tolerance
    );
  }

  check("ARC-001", "Valid arc descriptor creation", () =>
    isArcDescriptor(fixture()),
  );

  check("ARC-002", "Immutable descriptor", () => Object.isFrozen(fixture()));

  check("ARC-003", "Immutable center", () => Object.isFrozen(fixture().center));

  check(
    "ARC-004",
    "Serializable descriptor",
    () => inspectSerializable(fixture()).valid,
  );

  check(
    "ARC-005",
    "Missing identifier rejected",
    () => !createArcDescriptor({}).ok,
  );

  check(
    "ARC-006",
    "Negative radius rejected",
    () => !validateArcRadius(-1).valid,
  );

  check("ARC-007", "Zero radius rejected", () => !validateArcRadius(0).valid);

  check(
    "ARC-008",
    "Infinite radius rejected",
    () => !validateArcRadius(Infinity).valid,
  );

  check(
    "ARC-009",
    "NaN angle rejected",
    () => !validateArcStartAngle(NaN).valid,
  );

  check(
    "ARC-010",
    "Zero sweep rejected",
    () => !validateArcSweepAngle(0).valid,
  );

  check(
    "ARC-011",
    "Full-circle sweep rejected",
    () => !validateArcSweepAngle(TAU).valid,
  );

  check(
    "ARC-012",
    "Counterclockwise orientation",
    () => fixture().orientation === ARC_ORIENTATION.COUNTERCLOCKWISE,
  );

  check(
    "ARC-013",
    "Clockwise orientation",
    () =>
      fixture({
        sweepAngle: -Math.PI / 2,
      }).orientation === ARC_ORIENTATION.CLOCKWISE,
  );

  check(
    "ARC-014",
    "Conflicting orientation rejected",
    () =>
      !createArcDescriptor({
        id: "conflict",
        sweepAngle: Math.PI / 2,
        orientation: ARC_ORIENTATION.CLOCKWISE,
      }).ok,
  );

  check("ARC-015", "Quarter-circle arc length", () =>
    near(calculateArcLength(fixture()), 5 * Math.PI),
  );

  check("ARC-016", "Quarter-circle chord length", () =>
    near(calculateArcChordLength(fixture()), 10 * Math.sqrt(2)),
  );

  check("ARC-017", "Quarter-circle sagitta", () =>
    near(calculateArcSagitta(fixture()), 10 * (1 - Math.sqrt(2) / 2)),
  );

  check("ARC-018", "Quarter-circle sector area", () =>
    near(calculateArcSectorArea(fixture()), 25 * Math.PI),
  );

  check("ARC-019", "Quarter-circle segment area", () =>
    near(calculateArcSegmentArea(fixture()), 25 * Math.PI - 50),
  );

  check("ARC-020", "Start point", () => {
    const result = getArcStartPoint(fixture());

    return result.ok && near(result.value.x, 10) && near(result.value.y, 0);
  });

  check("ARC-021", "End point", () => {
    const result = getArcEndPoint(fixture());

    return result.ok && near(result.value.x, 0) && near(result.value.y, 10);
  });

  check("ARC-022", "Arc midpoint", () => {
    const result = getArcMidpoint(fixture());

    return (
      result.ok &&
      near(result.value.x, 10 / Math.sqrt(2)) &&
      near(result.value.y, 10 / Math.sqrt(2))
    );
  });

  check("ARC-023", "Angle containment", () =>
    isAngleOnArc(fixture(), Math.PI / 4),
  );

  check(
    "ARC-024",
    "Outside angle rejected",
    () => !isAngleOnArc(fixture(), Math.PI),
  );

  check("ARC-025", "Angle wrap-around containment", () =>
    isAngleOnArc(
      fixture({
        startAngle: (7 * Math.PI) / 4,
        sweepAngle: Math.PI / 2,
      }),
      0,
    ),
  );

  check("ARC-026", "Clockwise containment", () =>
    isAngleOnArc(
      fixture({
        sweepAngle: -Math.PI / 2,
      }),
      -Math.PI / 4,
    ),
  );

  check("ARC-027", "Three-point semicircle construction", () => {
    const result = createArcFromThreePoints({
      id: "three-point",
      start: [10, 0],
      through: [0, 10],
      end: [-10, 0],
    });

    return (
      result.ok &&
      near(result.value.radius, 10) &&
      near(result.value.sweepAngle, Math.PI)
    );
  });

  check("ARC-028", "Three-point clockwise construction", () => {
    const result = createArcFromThreePoints({
      id: "clockwise",
      start: [10, 0],
      through: [0, -10],
      end: [-10, 0],
    });

    return result.ok && near(result.value.sweepAngle, -Math.PI);
  });

  check("ARC-029", "Three-point major arc construction", () => {
    const result = createArcFromThreePoints({
      id: "major",
      start: [10, 0],
      through: [-10, 0],
      end: [0, 10],
    });

    return result.ok && near(result.value.sweepAngle, (-3 * Math.PI) / 2);
  });

  check(
    "ARC-030",
    "Collinear points rejected",
    () => !calculateArcCircumcircle([0, 0], [1, 1], [2, 2]).ok,
  );

  check(
    "ARC-031",
    "Duplicate points rejected",
    () => !calculateArcCircumcircle([0, 0], [0, 0], [1, 1]).ok,
  );

  check("ARC-032", "Closest interior point", () => {
    const result = getClosestPointOnArc(fixture(), [20, 20]);

    return (
      result.ok &&
      result.value.type === ARC_CLOSEST_POINT_TYPE.INTERIOR &&
      near(result.value.parameter, 0.5)
    );
  });

  check("ARC-033", "Closest endpoint", () => {
    const result = getClosestPointOnArc(fixture(), [20, -10]);

    return result.ok && result.value.type === ARC_CLOSEST_POINT_TYPE.START;
  });

  check("ARC-034", "Deterministic center ambiguity", () => {
    const result = getClosestPointOnArc(fixture(), [0, 0]);

    return (
      result.ok &&
      result.value.ambiguous === true &&
      result.value.parameter === 0 &&
      near(result.value.distance, 10)
    );
  });

  check("ARC-035", "Analytic local bounding box", () => {
    const result = getArcLocalBoundingBox(fixture());

    return (
      result.ok &&
      near(result.value.min.x, 0) &&
      near(result.value.min.y, 0) &&
      near(result.value.max.x, 10) &&
      near(result.value.max.y, 10)
    );
  });

  check("ARC-036", "Bounding box includes angular extrema", () => {
    const result = getArcLocalBoundingBox(
      fixture({
        startAngle: Math.PI / 4,
        sweepAngle: Math.PI,
      }),
    );

    return (
      result.ok && near(result.value.min.x, -10) && near(result.value.max.y, 10)
    );
  });

  check("ARC-037", "Right-handed XZ conversion", () => {
    const result = arcLocalPointToWorld([2, 3], "XZ");

    return (
      result.ok &&
      near(result.value.x, 2) &&
      near(result.value.y, 0) &&
      near(result.value.z, -3)
    );
  });

  check("ARC-038", "Plane coordinate round trip", () => {
    const world = arcLocalPointToWorld([2, 3], "YZ", { x: 5, y: 6, z: 7 });

    if (!world.ok) {
      return false;
    }

    const local = arcWorldPointToLocal(world.value, "YZ", { x: 5, y: 6, z: 7 });

    return local.ok && near(local.value.x, 2) && near(local.value.y, 3);
  });

  check(
    "ARC-039",
    "Non-planar point rejected",
    () => !arcWorldPointToLocal([1, 2, 3], "XY").ok,
  );

  check("ARC-040", "Analytic XZ world bounds", () => {
    const result = getArcWorldBoundingBox(fixture({ plane: "XZ" }));

    return (
      result.ok &&
      near(result.value.min.z, -10) &&
      near(result.value.max.z, 0) &&
      near(result.value.min.y, 0) &&
      near(result.value.max.y, 0)
    );
  });

  check(
    "ARC-041",
    "Invalid segment count rejected",
    () => !validateArcSegmentCount(0).valid,
  );

  check(
    "ARC-042",
    "Maximum segment limit enforced",
    () => !validateArcSegmentCount(ARC_DEFAULTS.maximumSegments + 1).valid,
  );

  check("ARC-043", "Preview vertex count", () => {
    const result = createArcPreviewGeometry(fixture(), { segments: 32 });

    return (
      result.ok &&
      result.value.vertexCount === 33 &&
      result.value.vertices.length === 99
    );
  });

  check("ARC-044", "Open-segment index count", () => {
    const result = createArcPreviewIndices(32);

    return (
      result.ok &&
      result.value.length === 64 &&
      result.value[62] === 31 &&
      result.value[63] === 32
    );
  });

  check("ARC-045", "Preview geometry validation", () => {
    const descriptor = fixture();

    const result = createArcPreviewGeometry(descriptor);

    return (
      result.ok && validateArcPreviewGeometry(result.value, descriptor).valid
    );
  });

  check("ARC-046", "Adaptive segment calculation", () => {
    const result = calculateArcSegmentCount(fixture(), 0.01);

    return (
      result.ok &&
      result.value.toleranceSatisfied &&
      validateArcSegmentCount(result.value.segments).valid
    );
  });

  check("ARC-047", "Reversal preserves geometry", () => {
    const original = fixture();

    const reversed = reverseArcDescriptor(original);

    if (!reversed.ok) {
      return false;
    }

    const first = getArcStartPoint(reversed.value);

    const last = getArcEndPoint(original);

    return (
      first.ok &&
      last.ok &&
      near(first.value.x, last.value.x) &&
      near(first.value.y, last.value.y) &&
      near(reversed.value.sweepAngle, -original.sweepAngle)
    );
  });

  check(
    "ARC-048",
    "Duplicate constraint references rejected",
    () =>
      !createArcDescriptor({
        id: "constraints",
        constraintIds: ["c1", "c1"],
      }).ok,
  );

  check(
    "ARC-049",
    "World coordinate limits enforced",
    () =>
      !createArcDescriptor({
        id: "world-limit",
        center: [0, 0],
        radius: 10,
        plane: "XY",
        origin: {
          x: ARC_DEFAULTS.maximumCoordinateMagnitude,
          y: 0,
          z: 0,
        },
      }).ok,
  );

  check(
    "ARC-050",
    "Execution remains disabled",
    () => !executeArcPrimitive().ok && ARC_EXECUTION_ENABLED === false,
  );

  check("ARC-051", "Shared angular distance utility", () =>
    near(angularDistance(0, TAU), 0),
  );

  check(
    "ARC-052",
    "Preview restrictions preserved",
    () => inspectArcRestrictions().valid,
  );

  check("ARC-053", "Three-world-point construction", () => {
    const result = createArcFromThreeWorldPoints({
      id: "world-three",
      plane: "XZ",
      start: [10, 0, 0],
      through: [0, 0, -10],
      end: [-10, 0, 0],
    });

    return (
      result.ok &&
      near(result.value.radius, 10) &&
      near(result.value.sweepAngle, Math.PI)
    );
  });

  check("ARC-054", "Off-plane closest-point distance", () => {
    const result = getClosestWorldPointOnArc(fixture(), [10, 0, 5]);

    return (
      result.ok &&
      near(result.value.distance, 5) &&
      near(result.value.point.z, 0)
    );
  });

  check("ARC-055", "Arc tangent direction", () => {
    const result = getArcTangentAtParameter(fixture(), 0);

    return result.ok && near(result.value.x, 0) && near(result.value.y, 1);
  });

  check("ARC-056", "Major-arc sagitta", () =>
    near(
      calculateArcSagitta(
        fixture({
          sweepAngle: (3 * Math.PI) / 2,
        }),
      ),
      10 * (1 + Math.sqrt(2) / 2),
    ),
  );

  check("ARC-057", "Tampered preview rejected", () => {
    const descriptor = fixture();

    const result = createArcPreviewGeometry(descriptor);

    if (!result.ok) {
      return false;
    }

    const tampered = cloneSerializable(result.value);

    tampered.vertices[0] -= 1;

    return !validateArcPreviewGeometry(tampered, descriptor).valid;
  });

  check("ARC-058", "Input metadata is not mutated", () => {
    const metadata = {
      source: { name: "self-check" },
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

  const passed = checks.filter((item) => item.passed).length;

  const failed = checks.length - passed;

  return deepFreeze({
    version: ARC_PRIMITIVE_VERSION,

    phase: ARC_PRIMITIVE_PHASE,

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
 * 35. INTEGRATION DIAGNOSTICS
 * ======================================================= */

export function runArcDiagnostics() {
  const compatibility = validateArcCompatibility();

  const dependencies = inspectArcDependencies();

  const restrictions = inspectArcRestrictions();

  const selfChecks = runArcSelfChecks();

  const checks = [
    ...compatibility.checks,
    {
      id: "isolated-self-checks",
      status: selfChecks.passed
        ? ARC_DIAGNOSTIC_STATUS.PASSED
        : ARC_DIAGNOSTIC_STATUS.FAILED,
      message:
        `${selfChecks.summary.passed}/` +
        `${selfChecks.summary.total} checks passed.`,
    },
    {
      id: "upstream-semantic-compatibility",
      status: ARC_DIAGNOSTIC_STATUS.UNVERIFIED,
      message:
        "Direct sketch and sibling primitive contracts require verification.",
    },
    {
      id: "workspace-runtime-integration",
      status: ARC_DIAGNOSTIC_STATUS.UNVERIFIED,
      message: "Workspace integration is disabled and has not been tested.",
    },
  ];

  const summary = {
    total: checks.length,

    passed: checks.filter(
      (item) => item.status === ARC_DIAGNOSTIC_STATUS.PASSED,
    ).length,

    failed: checks.filter(
      (item) => item.status === ARC_DIAGNOSTIC_STATUS.FAILED,
    ).length,

    unverified: checks.filter(
      (item) => item.status === ARC_DIAGNOSTIC_STATUS.UNVERIFIED,
    ).length,
  };

  return deepFreeze({
    version: ARC_PRIMITIVE_VERSION,

    phase: ARC_PRIMITIVE_PHASE,

    status:
      summary.failed > 0
        ? ARC_DIAGNOSTIC_STATUS.FAILED
        : ARC_DIAGNOSTIC_STATUS.UNVERIFIED,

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
 * 36. DIAGNOSTIC REPORT UTILITIES
 * ======================================================= */

export function createArcDiagnosticRows(report = runArcDiagnostics()) {
  return report.checks.map((check) => ({
    Check: check.id,
    Status: check.status,
    Description: check.message,
  }));
}

export function serializeArcDiagnosticReport(
  report = runArcDiagnostics(),
  pretty = true,
) {
  return JSON.stringify(report, null, pretty ? 2 : 0);
}

export function printArcDiagnosticReport(report = runArcDiagnostics()) {
  console.group(`JewelCAD Studio — Arc ${ARC_PRIMITIVE_PHASE}`);

  console.table(createArcDiagnosticRows(report));

  console.table(report.summary);

  console.table(report.selfChecks.summary);

  console.info("Integration verified:", report.integrationVerified);

  console.info("Execution enabled:", report.executionEnabled);

  console.groupEnd();

  return report;
}

/* =========================================================
 * 37. PUBLIC ARC PRIMITIVE SERVICE
 * ======================================================= */

const arcPrimitiveService = Object.freeze({
  version: ARC_PRIMITIVE_VERSION,

  phase: ARC_PRIMITIVE_PHASE,

  metadata: ARC_METADATA,

  defaults: ARC_DEFAULTS,

  orientation: ARC_ORIENTATION,

  constructionMethods: ARC_CONSTRUCTION_METHOD,

  normalizePoint: normalizeArcPoint,

  normalizeWorldPoint: normalizeArcWorldPoint,

  validatePoint: validateArcPoint,

  validateCenter: validateArcCenter,

  validateRadius: validateArcRadius,

  validateStartAngle: validateArcStartAngle,

  validateSweepAngle: validateArcSweepAngle,

  validateGeometry: validateArcGeometry,

  validateDescriptor: validateArcDescriptor,

  isDescriptor: isArcDescriptor,

  isDegenerate: isDegenerateArc,

  create: createArcDescriptor,

  createFromCenterRadiusAngles: createArcFromCenterRadiusAngles,

  createFromStartEndAngles: createArcFromStartEndAngles,

  createFromThreePoints: createArcFromThreePoints,

  createFromThreeWorldPoints: createArcFromThreeWorldPoints,

  calculateCircumcircle: calculateArcCircumcircle,

  getOrientation: getArcOrientation,

  normalizeSweep: normalizeArcSweep,

  getEndAngle: getArcEndAngle,

  getPointAtAngle: getArcPointAtAngle,

  getPointAtParameter: getArcPointAtParameter,

  getStartPoint: getArcStartPoint,

  getEndPoint: getArcEndPoint,

  getMidpoint: getArcMidpoint,

  calculateLength: calculateArcLength,

  calculateChordLength: calculateArcChordLength,

  calculateSagitta: calculateArcSagitta,

  calculateSectorArea: calculateArcSectorArea,

  calculateSegmentArea: calculateArcSegmentArea,

  calculateCurvature: calculateArcCurvature,

  getMeasurements: getArcMeasurements,

  containsAngle: isAngleOnArc,

  containsPoint: isPointOnArc,

  containsWorldPoint: isWorldPointOnArc,

  getTangent: getArcTangentAtParameter,

  getNormal: getArcNormalAtParameter,

  getClosestPoint: getClosestPointOnArc,

  getClosestWorldPoint: getClosestWorldPointOnArc,

  localToWorld: arcLocalPointToWorld,

  worldToLocal: arcWorldPointToLocal,

  getLocalBoundingBox: getArcLocalBoundingBox,

  getWorldBoundingBox: getArcWorldBoundingBox,

  validateSegmentCount: validateArcSegmentCount,

  calculateSegmentCount: calculateArcSegmentCount,

  validatePreviewBudget: validateArcPreviewBudget,

  samplePoints: sampleArcPoints,

  createPreviewIndices: createArcPreviewIndices,

  createPreviewGeometry: createArcPreviewGeometry,

  validatePreviewGeometry: validateArcPreviewGeometry,

  reverse: reverseArcDescriptor,

  inspectDependencies: inspectArcDependencies,

  inspectRestrictions: inspectArcRestrictions,

  validateCompatibility: validateArcCompatibility,

  runSelfChecks: runArcSelfChecks,

  runDiagnostics: runArcDiagnostics,

  printDiagnostics: printArcDiagnosticReport,

  serializeDiagnostics: serializeArcDiagnosticReport,

  execute: executeArcPrimitive,

  executionEnabled: false,
});

export default arcPrimitiveService;

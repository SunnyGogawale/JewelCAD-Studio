import {
  BASIC_TOOLS_COORDINATES,
  BASIC_TOOLS_SKETCH_CONFIG,
  BASIC_TOOLS_TOLERANCES,
  BASIC_TOOLS_PREVIEW_CONFIG,
  BASIC_TOOLS_FEATURES,
} from "../../config/basicToolsConfig.js";

import {
  BASIC_SKETCH_PRIMITIVE as SKETCH_PRIMITIVE,
} from "../../constants/basicToolsConstants.js";

import {
  validateBasicResourceBudget,
  validateBasicSerializablePayload as validateSerializablePayload,
  getBasicConfiguredPlaneFrame,
  basicLocalToWorld,
  basicWorldToLocal,
} from "../../utils/basicToolsUtils.js";

import {
  SKETCH_ENTITY_TYPE,
  SKETCH_SPLINE_REPRESENTATION,
  SKETCH_SPLINE_BASIS,
  validateSketchPrimitiveParameters,
  validateSketchConstructionPlane,
  validateSketchEntity,
  createSketchEntity,
} from "../sketchTypes.js";

import * as sketchUtils from "../sketchUtils.js";
import * as linePrimitive from "./line.js";
import * as polylinePrimitive from "./polyline.js";
import * as circlePrimitive from "./circle.js";
import * as arcPrimitive from "./arc.js";
import * as ellipsePrimitive from "./ellipse.js";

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
      verticesPerEntity:
        BASIC_TOOLS_PREVIEW_CONFIG.maximumVerticesPerEntity,
      previewSegments:
        BASIC_TOOLS_PREVIEW_CONFIG.maximumPreviewSegments,
    },
  );
}

function toCoordinateArray(point) {
  return Array.isArray(point)
    ? point
    : [point.x, point.y, point.z];
}

function planeToWorld(localPoint, planeId, origin) {
  const frame = getBasicConfiguredPlaneFrame(
    planeId,
    origin === undefined ? undefined : toCoordinateArray(origin),
  );
  const point = basicLocalToWorld(
    [localPoint.u, localPoint.v, localPoint.distance ?? 0],
    frame,
  );

  return Object.freeze({
    x: point[0],
    y: point[1],
    z: point[2],
  });
}

function worldToPlane(worldPoint, planeId, origin) {
  const frame = getBasicConfiguredPlaneFrame(
    planeId,
    origin === undefined ? undefined : toCoordinateArray(origin),
  );
  const point = basicWorldToLocal(
    toCoordinateArray(worldPoint),
    frame,
  );

  return Object.freeze({
    u: point[0],
    v: point[1],
    distance: point[2],
  });
}

/* =========================================================
 * VERSION AND EXECUTION POLICY
 * ======================================================= */

export const SPLINE_VERSION = "1.0.0";

export const SPLINE_PHASE = "5.2.8";

export const SPLINE_EXECUTION_ENABLED = false;

export const SPLINE_METADATA = Object.freeze({
  name: "JewelCAD Studio Spline Primitive",
  version: SPLINE_VERSION,
  phase: SPLINE_PHASE,
  geometryMode: "preview",
  coordinateSystem: "right-handed",
  upAxis: "Y",
  lengthUnit: "mm",
  angleUnit: "rad",
  mathematicalEvaluationSupported: true,
  exactGeometrySupported: false,
  nurbsSupported: false,
  interactiveExecutionEnabled: false,
  commandExecutionEnabled: false,
  runtimeVerified: false,
  phase4TechnicalAcceptance: "pending",
  phase51TechnicalAcceptance: "pending",
  deferredPhase3Steps: 5,
});

/* =========================================================
 * CONSTANTS
 * ======================================================= */

export const SPLINE_BASIS = Object.freeze({
  BSPLINE: "bspline",
  CATMULL_ROM: "catmull-rom",
});

export const SPLINE_REPRESENTATION = Object.freeze({
  CONTROL_POINTS: "control-points",
  INTERPOLATION_POINTS: "interpolation-points",
});

export const SPLINE_KNOT_MODE = Object.freeze({
  CLAMPED: "clamped",
  PERIODIC: "periodic",
  NOT_APPLICABLE: "not-applicable",
});

export const SPLINE_STATUS = Object.freeze({
  DEFINED: "defined",
  INVALID: "invalid",
});

export const SPLINE_ERROR = Object.freeze({
  INVALID_INPUT: "INVALID_INPUT",
  INVALID_IDENTIFIER: "INVALID_IDENTIFIER",
  INVALID_POINT: "INVALID_POINT",
  INVALID_POINTS: "INVALID_POINTS",
  INVALID_DEGREE: "INVALID_DEGREE",
  INVALID_BASIS: "INVALID_BASIS",
  INVALID_REPRESENTATION: "INVALID_REPRESENTATION",
  INVALID_KNOT_VECTOR: "INVALID_KNOT_VECTOR",
  INVALID_PARAMETER: "INVALID_PARAMETER",
  INVALID_TENSION: "INVALID_TENSION",
  INVALID_PLANE: "INVALID_PLANE",
  INVALID_OPTIONS: "INVALID_OPTIONS",
  DUPLICATE_POINT: "DUPLICATE_POINT",
  DEGENERATE_GEOMETRY: "DEGENERATE_GEOMETRY",
  RESOURCE_LIMIT_EXCEEDED: "RESOURCE_LIMIT_EXCEEDED",
  NON_SERIALIZABLE_DATA: "NON_SERIALIZABLE_DATA",
  CONTRACT_MISMATCH: "CONTRACT_MISMATCH",
  CONVERGENCE_LIMIT: "CONVERGENCE_LIMIT",
  EXECUTION_DISABLED: "EXECUTION_DISABLED",
  INTERNAL_ERROR: "INTERNAL_ERROR",
});

const primitiveConfig = BASIC_TOOLS_SKETCH_CONFIG.primitives.spline;

export const SPLINE_LIMITS = Object.freeze({
  minimumPoints: primitiveConfig.minimumControlPoints,
  maximumPoints: primitiveConfig.maximumControlPoints,
  minimumDegree: primitiveConfig.minimumDegree,
  maximumDegree: primitiveConfig.maximumDegree,
  defaultDegree: primitiveConfig.defaultDegree,
  defaultTension: primitiveConfig.defaultTension,

  minimumSegments: primitiveConfig.minimumSegments,
  defaultSegments: primitiveConfig.defaultSegments,

  maximumSegments: Math.min(
    primitiveConfig.maximumSegments,
    BASIC_TOOLS_PREVIEW_CONFIG.maximumPreviewSegments,
  ),

  maximumVertices: BASIC_TOOLS_PREVIEW_CONFIG.maximumVerticesPerEntity,

  maximumCoordinateMagnitude: 100000,

  pointTolerance: BASIC_TOOLS_TOLERANCES.pointEquality,

  minimumPointDistance: BASIC_TOOLS_TOLERANCES.minimumSegmentLength,

  zeroTolerance: BASIC_TOOLS_TOLERANCES.zeroLength,

  defaultSamplingTolerance: 0.01,
  minimumSamplingTolerance: 0.000001,
  maximumSamplingTolerance: 1000,

  defaultSubdivisionDepth: 10,
  maximumSubdivisionDepth: 16,
  maximumEvaluations: 32768,

  maximumIntersectionChecks: 150000,
  maximumIntersectionResults: 100,
  maximumIdentifierLength: 128,
});

export const SPLINE_DEFAULTS = Object.freeze({
  basis: SPLINE_BASIS.BSPLINE,

  representation: SPLINE_REPRESENTATION.CONTROL_POINTS,

  degree: SPLINE_LIMITS.defaultDegree,
  tension: SPLINE_LIMITS.defaultTension,
  closed: false,

  segments: SPLINE_LIMITS.defaultSegments,
  tolerance: SPLINE_LIMITS.defaultSamplingTolerance,
  maxDepth: SPLINE_LIMITS.defaultSubdivisionDepth,
});

const DESCRIPTOR_KEYS = Object.freeze([
  "id",
  "sketchId",
  "planeId",
  "type",
  "version",
  "status",
  "points",
  "representation",
  "basis",
  "degree",
  "closed",
  "tension",
  "knots",
  "knotMode",
  "construction",
  "lengthUnit",
  "angleUnit",
  "executionEnabled",
  "exactGeometry",
]);

const INPUT_KEYS = Object.freeze([
  "id",
  "sketchId",
  "planeId",
  "points",
  "representation",
  "basis",
  "degree",
  "closed",
  "tension",
  "knots",
  "construction",
]);

/* =========================================================
 * ERROR AND RESULT HELPERS
 * ======================================================= */

export class SplineContractError extends Error {
  constructor(code, message, path = "spline") {
    super(message);

    this.name = "SplineContractError";
    this.code = code;
    this.path = path;
  }
}

function fail(code, message, path) {
  throw new SplineContractError(code, message, path);
}

function deepFreeze(value) {
  if (value !== null && typeof value === "object" && !Object.isFrozen(value)) {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }

  return value;
}

function success(value) {
  return deepFreeze({
    ok: true,
    value,
    error: null,
    executionEnabled: false,
  });
}

function failure(error) {
  return deepFreeze({
    ok: false,
    value: null,

    error: {
      code:
        error instanceof SplineContractError
          ? error.code
          : SPLINE_ERROR.INTERNAL_ERROR,

      message: error instanceof Error ? error.message : "Unknown spline error.",

      path: error instanceof SplineContractError ? error.path : "spline",
    },

    executionEnabled: false,
  });
}

function attempt(callback) {
  try {
    return success(callback());
  } catch (error) {
    return failure(error);
  }
}

function isPlainObject(value) {
  if (value === null || typeof value !== "object") {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function assertPlainObject(value, path) {
  if (!isPlainObject(value)) {
    fail(SPLINE_ERROR.INVALID_INPUT, `${path} must be a plain object.`, path);
  }
}

function assertAllowedKeys(value, keys, path) {
  const allowed = new Set(keys);

  for (const key of Object.keys(value)) {
    if (!allowed.has(key)) {
      fail(
        SPLINE_ERROR.INVALID_INPUT,
        `Unsupported property: ${key}.`,
        `${path}.${key}`,
      );
    }
  }
}

function assertSerializable(value, path = "spline") {
  const report = validateSerializablePayload(value);

  if (!report.valid) {
    fail(
      SPLINE_ERROR.NON_SERIALIZABLE_DATA,
      `${path} contains unsupported or excessive data.`,
      path,
    );
  }
}

function assertIdentifier(value, path) {
  const reserved = ["__proto__", "prototype", "constructor"];

  if (
    typeof value !== "string" ||
    value.length > SPLINE_LIMITS.maximumIdentifierLength ||
    !/^[A-Za-z0-9][A-Za-z0-9._:-]*$/.test(value) ||
    reserved.includes(value)
  ) {
    fail(
      SPLINE_ERROR.INVALID_IDENTIFIER,
      `${path} is not a valid identifier.`,
      path,
    );
  }
}

function assertBoolean(value, path) {
  if (typeof value !== "boolean") {
    fail(SPLINE_ERROR.INVALID_INPUT, `${path} must be a boolean.`, path);
  }
}

function assertFiniteNumber(value, minimum, maximum, path) {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    value < minimum ||
    value > maximum
  ) {
    fail(
      SPLINE_ERROR.INVALID_PARAMETER,
      `${path} must be between ${minimum} and ${maximum}.`,
      path,
    );
  }
}

function assertInteger(value, minimum, maximum, path) {
  if (!Number.isSafeInteger(value) || value < minimum || value > maximum) {
    fail(
      SPLINE_ERROR.INVALID_PARAMETER,
      `${path} must be an integer between ${minimum} and ${maximum}.`,
      path,
    );
  }
}

/* =========================================================
 * POINT AND VECTOR MATHEMATICS
 * ======================================================= */

function isFinitePoint(point) {
  return (
    Array.isArray(point) &&
    point.length === 2 &&
    Number.isFinite(point[0]) &&
    Number.isFinite(point[1])
  );
}

function isValidPoint(point) {
  return (
    isFinitePoint(point) &&
    Math.abs(point[0]) <= SPLINE_LIMITS.maximumCoordinateMagnitude &&
    Math.abs(point[1]) <= SPLINE_LIMITS.maximumCoordinateMagnitude
  );
}

function clonePoint(point) {
  return [point[0], point[1]];
}

function add(a, b) {
  return [a[0] + b[0], a[1] + b[1]];
}

function subtract(a, b) {
  return [a[0] - b[0], a[1] - b[1]];
}

function multiply(point, scalar) {
  return [point[0] * scalar, point[1] * scalar];
}

function dot(a, b) {
  return a[0] * b[0] + a[1] * b[1];
}

function cross(a, b) {
  return a[0] * b[1] - a[1] * b[0];
}

function magnitude(point) {
  return Math.hypot(point[0], point[1]);
}

function distance(a, b) {
  return Math.hypot(a[0] - b[0], a[1] - b[1]);
}

function lerp(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

function normalize(point) {
  const length = magnitude(point);

  if (length <= SPLINE_LIMITS.zeroTolerance) {
    return null;
  }

  return multiply(point, 1 / length);
}

function clamp(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value));
}

function modulo(value, divisor) {
  return ((value % divisor) + divisor) % divisor;
}

function pointToSegmentDistance(point, start, end) {
  const segment = subtract(end, start);
  const squaredLength = dot(segment, segment);

  if (squaredLength <= SPLINE_LIMITS.zeroTolerance ** 2) {
    return distance(point, start);
  }

  const parameter = clamp(
    dot(subtract(point, start), segment) / squaredLength,
    0,
    1,
  );

  return distance(point, lerp(start, end, parameter));
}

/* =========================================================
 * POINT VALIDATION
 * ======================================================= */

export function validateSplinePoints(points, options = {}) {
  return attempt(() => {
    assertPlainObject(options, "options");

    const { degree = SPLINE_DEFAULTS.degree, closed = false } = options;

    assertInteger(
      degree,
      SPLINE_LIMITS.minimumDegree,
      SPLINE_LIMITS.maximumDegree,
      "degree",
    );

    assertBoolean(closed, "closed");

    const minimumPoints = Math.max(
      SPLINE_LIMITS.minimumPoints,
      degree + 1,
      closed ? 3 : 2,
    );

    if (
      !Array.isArray(points) ||
      points.length < minimumPoints ||
      points.length > SPLINE_LIMITS.maximumPoints
    ) {
      fail(
        SPLINE_ERROR.INVALID_POINTS,
        `Spline requires ${minimumPoints} to ${SPLINE_LIMITS.maximumPoints} points.`,
        "points",
      );
    }

    assertSerializable(points, "points");

    for (let index = 0; index < points.length; index += 1) {
      if (!isValidPoint(points[index])) {
        fail(
          SPLINE_ERROR.INVALID_POINT,
          `Invalid point at index ${index}.`,
          `points.${index}`,
        );
      }
    }

    for (let i = 0; i < points.length; i += 1) {
      for (let j = i + 1; j < points.length; j += 1) {
        if (distance(points[i], points[j]) <= SPLINE_LIMITS.pointTolerance) {
          fail(
            SPLINE_ERROR.DUPLICATE_POINT,
            `Points ${i} and ${j} are duplicates.`,
            `points.${j}`,
          );
        }
      }
    }

    const edgeCount = closed ? points.length : points.length - 1;

    for (let i = 0; i < edgeCount; i += 1) {
      const next = (i + 1) % points.length;

      if (
        distance(points[i], points[next]) < SPLINE_LIMITS.minimumPointDistance
      ) {
        fail(
          SPLINE_ERROR.DEGENERATE_GEOMETRY,
          `Point interval ${i} is too short.`,
          `points.${i}`,
        );
      }
    }

    return {
      pointCount: points.length,
      minimumPoints,
      duplicatePoints: false,
      degenerateIntervals: false,
      closed,
    };
  });
}

/* =========================================================
 * KNOT VECTOR GENERATION
 * ======================================================= */

/**
 * Generates an open-uniform clamped knot vector.
 *
 * Knot count = control point count + degree + 1.
 * First and last knots have multiplicity degree + 1.
 */

export function createClampedKnotVector(pointCount, degree) {
  assertInteger(
    degree,
    SPLINE_LIMITS.minimumDegree,
    SPLINE_LIMITS.maximumDegree,
    "degree",
  );

  assertInteger(
    pointCount,
    degree + 1,
    SPLINE_LIMITS.maximumPoints,
    "pointCount",
  );

  const knotCount = pointCount + degree + 1;
  const interiorCount = pointCount - degree - 1;

  const knots = [];

  for (let i = 0; i < knotCount; i += 1) {
    if (i <= degree) {
      knots.push(0);
    } else if (i >= pointCount) {
      knots.push(1);
    } else {
      knots.push((i - degree) / (interiorCount + 1));
    }
  }

  return Object.freeze(knots);
}

/**
 * Closed B-splines use periodic control-point extension.
 * Their evaluation knot vectors are uniform and unclamped.
 */

export function createPeriodicKnotVector(pointCount, degree) {
  assertInteger(
    degree,
    SPLINE_LIMITS.minimumDegree,
    SPLINE_LIMITS.maximumDegree,
    "degree",
  );

  assertInteger(
    pointCount,
    Math.max(3, degree + 1),
    SPLINE_LIMITS.maximumPoints,
    "pointCount",
  );

  const extendedPointCount = pointCount + degree;

  const knotCount = extendedPointCount + degree + 1;

  return Object.freeze(Array.from({ length: knotCount }, (_, index) => index));
}

/* =========================================================
 * KNOT VECTOR VALIDATION
 * ======================================================= */

export function validateSplineKnotVector(
  knots,
  pointCount,
  degree,
  options = {},
) {
  return attempt(() => {
    assertPlainObject(options, "options");

    const { closed = false } = options;

    assertBoolean(closed, "closed");

    assertInteger(
      degree,
      SPLINE_LIMITS.minimumDegree,
      SPLINE_LIMITS.maximumDegree,
      "degree",
    );

    assertInteger(
      pointCount,
      Math.max(degree + 1, closed ? 3 : 2),
      SPLINE_LIMITS.maximumPoints,
      "pointCount",
    );

    const evaluationPointCount = closed ? pointCount + degree : pointCount;

    const expectedLength = evaluationPointCount + degree + 1;

    if (!Array.isArray(knots) || knots.length !== expectedLength) {
      fail(
        SPLINE_ERROR.INVALID_KNOT_VECTOR,
        `Expected ${expectedLength} knots.`,
        "knots",
      );
    }

    assertSerializable(knots, "knots");

    for (let i = 0; i < knots.length; i += 1) {
      if (!Number.isFinite(knots[i]) || Math.abs(knots[i]) > 1000000) {
        fail(
          SPLINE_ERROR.INVALID_KNOT_VECTOR,
          "Knots must be finite and bounded.",
          `knots.${i}`,
        );
      }

      if (i > 0 && knots[i] < knots[i - 1]) {
        fail(
          SPLINE_ERROR.INVALID_KNOT_VECTOR,
          "Knot vector must be nondecreasing.",
          `knots.${i}`,
        );
      }
    }

    const domainStart = knots[degree];

    const domainEnd = knots[evaluationPointCount];

    if (domainEnd - domainStart <= SPLINE_LIMITS.zeroTolerance) {
      fail(
        SPLINE_ERROR.INVALID_KNOT_VECTOR,
        "Knot domain has zero or insufficient length.",
        "knots",
      );
    }

    if (closed) {
      const expected = createPeriodicKnotVector(pointCount, degree);

      if (knots.some((value, index) => value !== expected[index])) {
        fail(
          SPLINE_ERROR.INVALID_KNOT_VECTOR,
          "Closed B-splines require the canonical periodic knot vector.",
          "knots",
        );
      }
    } else {
      for (let i = 0; i <= degree; i += 1) {
        if (
          knots[i] !== domainStart ||
          knots[knots.length - 1 - i] !== domainEnd
        ) {
          fail(
            SPLINE_ERROR.INVALID_KNOT_VECTOR,
            "Open B-splines require clamped endpoint knots.",
            "knots",
          );
        }
      }

      for (let i = degree + 1; i < evaluationPointCount; i += 1) {
        if (knots[i] <= domainStart || knots[i] >= domainEnd) {
          fail(
            SPLINE_ERROR.INVALID_KNOT_VECTOR,
            "Interior knots must lie inside the evaluation domain.",
            `knots.${i}`,
          );
        }
      }

      let multiplicity = 1;

      for (let i = degree + 2; i < evaluationPointCount; i += 1) {
        multiplicity = knots[i] === knots[i - 1] ? multiplicity + 1 : 1;

        if (multiplicity > degree) {
          fail(
            SPLINE_ERROR.INVALID_KNOT_VECTOR,
            "Interior knot multiplicity exceeds the spline degree.",
            `knots.${i}`,
          );
        }
      }
    }

    return {
      valid: true,
      knotCount: knots.length,
      degree,
      closed,
      domainStart,
      domainEnd,

      knotMode: closed ? SPLINE_KNOT_MODE.PERIODIC : SPLINE_KNOT_MODE.CLAMPED,
    };
  });
}

/* =========================================================
 * REPRESENTATION AND BASIS VALIDATION
 * ======================================================= */

function validateBasisRepresentation(basis, representation, degree) {
  if (!Object.values(SPLINE_BASIS).includes(basis)) {
    fail(SPLINE_ERROR.INVALID_BASIS, "Unsupported spline basis.", "basis");
  }

  if (!Object.values(SPLINE_REPRESENTATION).includes(representation)) {
    fail(
      SPLINE_ERROR.INVALID_REPRESENTATION,
      "Unsupported spline representation.",
      "representation",
    );
  }

  if (
    basis === SPLINE_BASIS.BSPLINE &&
    representation !== SPLINE_REPRESENTATION.CONTROL_POINTS
  ) {
    fail(
      SPLINE_ERROR.INVALID_REPRESENTATION,
      "B-spline evaluation requires control points.",
      "representation",
    );
  }

  if (
    basis === SPLINE_BASIS.CATMULL_ROM &&
    representation !== SPLINE_REPRESENTATION.INTERPOLATION_POINTS
  ) {
    fail(
      SPLINE_ERROR.INVALID_REPRESENTATION,
      "Catmull-Rom requires interpolation points.",
      "representation",
    );
  }

  if (basis === SPLINE_BASIS.CATMULL_ROM && degree !== 3) {
    fail(
      SPLINE_ERROR.INVALID_DEGREE,
      "Catmull-Rom requires degree 3.",
      "degree",
    );
  }
}

/* =========================================================
 * CANONICAL SKETCH PARAMETER ADAPTER
 * ======================================================= */

function buildCanonicalParameters(descriptor) {
  return {
    points: descriptor.points.map(clonePoint),
    representation: descriptor.representation,
    basis: descriptor.basis,
    degree: descriptor.degree,
    closed: descriptor.closed,
    tension: descriptor.tension,
  };
}

function assertCanonicalParameters(descriptor) {
  const report = validateSketchPrimitiveParameters(
    SKETCH_ENTITY_TYPE.SPLINE,
    buildCanonicalParameters(descriptor),
  );

  if (!report.valid) {
    fail(
      SPLINE_ERROR.CONTRACT_MISMATCH,
      "Spline parameters do not satisfy the canonical sketch contract.",
      "parameters",
    );
  }
}

/* =========================================================
 * IMMUTABLE SPLINE DESCRIPTOR FACTORY
 * ======================================================= */

export function createSpline(input) {
  assertPlainObject(input, "spline");
  assertSerializable(input);
  assertAllowedKeys(input, INPUT_KEYS, "spline");

  const {
    id,
    sketchId,
    planeId,
    points,
    basis = SPLINE_DEFAULTS.basis,

    representation = basis === SPLINE_BASIS.CATMULL_ROM
      ? SPLINE_REPRESENTATION.INTERPOLATION_POINTS
      : SPLINE_REPRESENTATION.CONTROL_POINTS,

    degree = SPLINE_DEFAULTS.degree,
    closed = SPLINE_DEFAULTS.closed,
    tension = SPLINE_DEFAULTS.tension,
    construction = false,
  } = input;

  assertIdentifier(id, "id");
  assertIdentifier(sketchId, "sketchId");
  assertIdentifier(planeId, "planeId");

  assertBoolean(closed, "closed");
  assertBoolean(construction, "construction");

  assertInteger(
    degree,
    SPLINE_LIMITS.minimumDegree,
    SPLINE_LIMITS.maximumDegree,
    "degree",
  );

  assertFiniteNumber(tension, 0, 1, "tension");

  validateBasisRepresentation(basis, representation, degree);

  const pointReport = validateSplinePoints(points, { degree, closed });

  if (!pointReport.ok) {
    fail(
      pointReport.error.code,
      pointReport.error.message,
      pointReport.error.path,
    );
  }

  let knots = null;
  let knotMode = SPLINE_KNOT_MODE.NOT_APPLICABLE;

  if (basis === SPLINE_BASIS.BSPLINE) {
    knots =
      input.knots ??
      (closed
        ? createPeriodicKnotVector(points.length, degree)
        : createClampedKnotVector(points.length, degree));

    const knotReport = validateSplineKnotVector(knots, points.length, degree, {
      closed,
    });

    if (!knotReport.ok) {
      fail(
        knotReport.error.code,
        knotReport.error.message,
        knotReport.error.path,
      );
    }

    knots = [...knots];
    knotMode = knotReport.value.knotMode;
  } else if (input.knots !== undefined && input.knots !== null) {
    fail(
      SPLINE_ERROR.INVALID_KNOT_VECTOR,
      "Catmull-Rom does not accept a B-spline knot vector.",
      "knots",
    );
  }

  const descriptor = {
    id,
    sketchId,
    planeId,

    type: SKETCH_ENTITY_TYPE.SPLINE,
    version: SPLINE_VERSION,
    status: SPLINE_STATUS.DEFINED,

    points: points.map(clonePoint),

    representation,
    basis,
    degree,
    closed,
    tension,
    knots,
    knotMode,
    construction,

    lengthUnit: "mm",
    angleUnit: "rad",
    executionEnabled: false,
    exactGeometry: false,
  };

  assertCanonicalParameters(descriptor);

  return deepFreeze(descriptor);
}

export function tryCreateSpline(input) {
  return attempt(() => createSpline(input));
}

export function createBSpline(input) {
  assertPlainObject(input, "spline");

  return createSpline({
    ...input,
    basis: SPLINE_BASIS.BSPLINE,

    representation: SPLINE_REPRESENTATION.CONTROL_POINTS,
  });
}

export function tryCreateBSpline(input) {
  return attempt(() => createBSpline(input));
}

export function createCatmullRomSpline(input) {
  assertPlainObject(input, "spline");

  return createSpline({
    ...input,
    basis: SPLINE_BASIS.CATMULL_ROM,

    representation: SPLINE_REPRESENTATION.INTERPOLATION_POINTS,

    degree: 3,
  });
}

export function tryCreateCatmullRomSpline(input) {
  return attempt(() => createCatmullRomSpline(input));
}

/* =========================================================
 * DESCRIPTOR VALIDATION
 * ======================================================= */

function requireSpline(descriptor) {
  assertPlainObject(descriptor, "spline");
  assertSerializable(descriptor);
  assertAllowedKeys(descriptor, DESCRIPTOR_KEYS, "spline");

  for (const key of DESCRIPTOR_KEYS) {
    if (!Object.prototype.hasOwnProperty.call(descriptor, key)) {
      fail(
        SPLINE_ERROR.INVALID_INPUT,
        `Missing descriptor property: ${key}.`,
        key,
      );
    }
  }

  if (
    descriptor.type !== SKETCH_ENTITY_TYPE.SPLINE ||
    descriptor.version !== SPLINE_VERSION ||
    descriptor.status !== SPLINE_STATUS.DEFINED ||
    descriptor.lengthUnit !== "mm" ||
    descriptor.angleUnit !== "rad" ||
    descriptor.executionEnabled !== false ||
    descriptor.exactGeometry !== false
  ) {
    fail(
      SPLINE_ERROR.CONTRACT_MISMATCH,
      "Invalid spline descriptor contract.",
      "spline",
    );
  }

  const input = {};

  for (const key of INPUT_KEYS) {
    input[key] = descriptor[key];
  }

  const canonical = createSpline(input);

  if (descriptor.knotMode !== canonical.knotMode) {
    fail(
      SPLINE_ERROR.INVALID_KNOT_VECTOR,
      "Spline knot mode does not match its basis.",
      "knotMode",
    );
  }

  if (canonical.knots !== null && descriptor.knots === null) {
    fail(
      SPLINE_ERROR.INVALID_KNOT_VECTOR,
      "B-spline descriptor must contain its knot vector.",
      "knots",
    );
  }

  return canonical;
}

export function validateSpline(descriptor) {
  const result = attempt(() => requireSpline(descriptor));

  return deepFreeze({
    valid: result.ok,
    status: result.ok ? "valid" : "invalid",
    issueCount: result.ok ? 0 : 1,
    issues: result.ok ? [] : [result.error],
    executionEnabled: false,
    exactGeometryVerified: false,
  });
}

/* =========================================================
 * NORMALIZED PARAMETER VALIDATION
 * ======================================================= */

function requireParameter(parameter) {
  assertFiniteNumber(parameter, 0, 1, "parameter");

  return parameter;
}

/* =========================================================
 * B-SPLINE EVALUATION DATA
 * ======================================================= */

function getBSplineEvaluationData(spline) {
  const points = spline.closed
    ? [...spline.points, ...spline.points.slice(0, spline.degree)]
    : spline.points;

  return {
    points,
    knots: spline.knots,
    degree: spline.degree,
    domainStart: spline.knots[spline.degree],
    domainEnd: spline.knots[points.length],
  };
}

/* =========================================================
 * KNOT SPAN SEARCH
 * ======================================================= */

function findKnotSpan(pointCount, degree, knots, parameter) {
  const lastIndex = pointCount - 1;

  if (parameter >= knots[pointCount]) {
    return lastIndex;
  }

  if (parameter <= knots[degree]) {
    return degree;
  }

  let low = degree;
  let high = pointCount;

  while (high - low > 1) {
    const middle = Math.floor((low + high) / 2);

    if (parameter < knots[middle]) {
      high = middle;
    } else {
      low = middle;
    }
  }

  return low;
}

/* =========================================================
 * DE BOOR ALGORITHM
 * ======================================================= */

/**
 * Evaluates a non-rational B-spline.
 *
 * No weights, native CAD handles or exact NURBS
 * representations are used.
 */

function evaluateDeBoor(points, knots, degree, parameter) {
  const span = findKnotSpan(points.length, degree, knots, parameter);

  const working = [];

  for (let j = 0; j <= degree; j += 1) {
    working.push(clonePoint(points[span - degree + j]));
  }

  for (let r = 1; r <= degree; r += 1) {
    for (let j = degree; j >= r; j -= 1) {
      const index = span - degree + j;

      const denominator = knots[index + degree - r + 1] - knots[index];

      const alpha =
        denominator === 0
          ? 0
          : clamp((parameter - knots[index]) / denominator, 0, 1);

      working[j] = lerp(working[j - 1], working[j], alpha);
    }
  }

  return working[degree];
}

function evaluateBSplineInternal(spline, t) {
  const data = getBSplineEvaluationData(spline);

  const normalized = spline.closed && t === 1 ? 0 : t;

  const parameter =
    data.domainStart + normalized * (data.domainEnd - data.domainStart);

  return evaluateDeBoor(data.points, data.knots, data.degree, parameter);
}

/* =========================================================
 * CATMULL-ROM INTERPOLATION
 * ======================================================= */

/**
 * Uniform cardinal Catmull-Rom interpolation.
 *
 * Tangent scale = (1 - tension) / 2.
 *
 * tension = 0: standard uniform Catmull-Rom.
 * tension = 1: zero tangent at interpolation points.
 *
 * Centripetal and chordal variants are not implemented.
 */

function getCatmullRomSegment(spline, t) {
  const points = spline.points;
  const count = points.length;

  const segmentCount = spline.closed ? count : count - 1;

  const normalized = spline.closed && t === 1 ? 0 : t;

  const scaled = normalized * segmentCount;

  const segment = Math.min(Math.floor(scaled), segmentCount - 1);

  const localT = scaled - segment;

  function getPoint(index) {
    if (spline.closed) {
      return points[modulo(index, count)];
    }

    if (index < 0) {
      return subtract(multiply(points[0], 2), points[1]);
    }

    if (index >= count) {
      return subtract(multiply(points[count - 1], 2), points[count - 2]);
    }

    return points[index];
  }

  const p0 = getPoint(segment - 1);
  const p1 = getPoint(segment);
  const p2 = getPoint(segment + 1);
  const p3 = getPoint(segment + 2);

  const tangentScale = (1 - spline.tension) / 2;

  const m1 = multiply(subtract(p2, p0), tangentScale);

  const m2 = multiply(subtract(p3, p1), tangentScale);

  return {
    p1,
    p2,
    m1,
    m2,
    localT,
    segment,
    segmentCount,
  };
}

function evaluateCatmullRomInternal(spline, t) {
  const { p1, p2, m1, m2, localT: u } = getCatmullRomSegment(spline, t);

  const u2 = u * u;
  const u3 = u2 * u;

  const h00 = 2 * u3 - 3 * u2 + 1;
  const h10 = u3 - 2 * u2 + u;
  const h01 = -2 * u3 + 3 * u2;
  const h11 = u3 - u2;

  return add(
    add(multiply(p1, h00), multiply(m1, h10)),
    add(multiply(p2, h01), multiply(m2, h11)),
  );
}

function evaluateInternal(spline, t) {
  const point =
    spline.basis === SPLINE_BASIS.BSPLINE
      ? evaluateBSplineInternal(spline, t)
      : evaluateCatmullRomInternal(spline, t);

  if (!isFinitePoint(point)) {
    fail(
      SPLINE_ERROR.DEGENERATE_GEOMETRY,
      "Spline evaluation produced an invalid point.",
      "parameter",
    );
  }

  return point;
}

/* =========================================================
 * PUBLIC POINT EVALUATION
 * ======================================================= */

export function evaluateSpline(descriptor, parameter) {
  const spline = requireSpline(descriptor);

  const t = requireParameter(parameter);

  return Object.freeze(evaluateInternal(spline, t));
}

export function tryEvaluateSpline(descriptor, parameter) {
  return attempt(() => evaluateSpline(descriptor, parameter));
}

export function evaluateBSpline(descriptor, parameter) {
  const spline = requireSpline(descriptor);

  if (spline.basis !== SPLINE_BASIS.BSPLINE) {
    fail(
      SPLINE_ERROR.INVALID_BASIS,
      "Expected a B-spline descriptor.",
      "basis",
    );
  }

  return Object.freeze(
    evaluateBSplineInternal(spline, requireParameter(parameter)),
  );
}

export function evaluateCatmullRom(descriptor, parameter) {
  const spline = requireSpline(descriptor);

  if (spline.basis !== SPLINE_BASIS.CATMULL_ROM) {
    fail(
      SPLINE_ERROR.INVALID_BASIS,
      "Expected a Catmull-Rom descriptor.",
      "basis",
    );
  }

  return Object.freeze(
    evaluateCatmullRomInternal(spline, requireParameter(parameter)),
  );
}

/* =========================================================
 * ENDPOINT CALCULATIONS
 * ======================================================= */

export function getSplineEndpoints(descriptor) {
  const spline = requireSpline(descriptor);

  const start = evaluateInternal(spline, 0);
  const end = evaluateInternal(spline, 1);

  return deepFreeze({
    start,
    end,
    closed: spline.closed,

    endpointDistance: distance(start, end),

    endpointsCoincide: distance(start, end) <= SPLINE_LIMITS.pointTolerance,
  });
}

/* =========================================================
 * ANALYTIC FIRST DERIVATIVES
 * ======================================================= */

function evaluateBSplineDerivative(spline, t) {
  const data = getBSplineEvaluationData(spline);

  const derivativePoints = [];

  for (let i = 0; i < data.points.length - 1; i += 1) {
    const denominator = data.knots[i + data.degree + 1] - data.knots[i + 1];

    const factor = denominator === 0 ? 0 : data.degree / denominator;

    derivativePoints.push(
      multiply(subtract(data.points[i + 1], data.points[i]), factor),
    );
  }

  const derivativeKnots = data.knots.slice(1, -1);

  const domainLength = data.domainEnd - data.domainStart;

  const normalized = spline.closed && t === 1 ? 0 : t;

  const parameter = data.domainStart + normalized * domainLength;

  const derivative = evaluateDeBoor(
    derivativePoints,
    derivativeKnots,
    data.degree - 1,
    parameter,
  );

  return multiply(derivative, domainLength);
}

function evaluateCatmullRomDerivative(spline, t) {
  const {
    p1,
    p2,
    m1,
    m2,
    localT: u,
    segmentCount,
  } = getCatmullRomSegment(spline, t);

  const u2 = u * u;

  const h00 = 6 * u2 - 6 * u;
  const h10 = 3 * u2 - 4 * u + 1;
  const h01 = -6 * u2 + 6 * u;
  const h11 = 3 * u2 - 2 * u;

  const derivative = add(
    add(multiply(p1, h00), multiply(m1, h10)),
    add(multiply(p2, h01), multiply(m2, h11)),
  );

  return multiply(derivative, segmentCount);
}

export function getSplineTangent(descriptor, parameter) {
  const spline = requireSpline(descriptor);
  const t = requireParameter(parameter);

  const derivative =
    spline.basis === SPLINE_BASIS.BSPLINE
      ? evaluateBSplineDerivative(spline, t)
      : evaluateCatmullRomDerivative(spline, t);

  if (!isFinitePoint(derivative)) {
    fail(
      SPLINE_ERROR.DEGENERATE_GEOMETRY,
      "Spline derivative is not finite.",
      "parameter",
    );
  }

  const tangent = normalize(derivative);

  return deepFreeze({
    parameter: t,
    point: evaluateInternal(spline, t),
    derivative,
    tangent,
    speed: magnitude(derivative),
    defined: tangent !== null,

    normal: tangent ? [-tangent[1], tangent[0]] : null,

    method: "analytic-first-derivative",

    derivativeConvention:
      "right-sided-at-interior-knots-left-sided-at-open-end",

    exactGeometry: false,
  });
}

/* =========================================================
 * PREVIEW SEGMENT VALIDATION
 * ======================================================= */

export function validateSplineSegmentCount(segments) {
  return attempt(() => {
    assertInteger(
      segments,
      SPLINE_LIMITS.minimumSegments,
      SPLINE_LIMITS.maximumSegments,
      "segments",
    );

    return segments;
  });
}

function requirePreviewBudget(vertexCount, segmentCount) {
  if (
    vertexCount > SPLINE_LIMITS.maximumVertices ||
    segmentCount > SPLINE_LIMITS.maximumSegments
  ) {
    fail(
      SPLINE_ERROR.RESOURCE_LIMIT_EXCEEDED,
      "Spline preview exceeds its local resource limits.",
      "preview",
    );
  }

  const report = validatePreviewBudget({
    objects: 1,
    vertices: vertexCount,
    verticesPerEntity: vertexCount,
    segments: segmentCount,
  });

  if (!report.valid) {
    fail(
      SPLINE_ERROR.RESOURCE_LIMIT_EXCEEDED,
      "Spline preview exceeds the shared preview budget.",
      "preview",
    );
  }

  return report;
}

/* =========================================================
 * UNIFORM PARAMETRIC SAMPLING
 * ======================================================= */

export function sampleSpline(descriptor, segments = SPLINE_DEFAULTS.segments) {
  const spline = requireSpline(descriptor);

  const segmentReport = validateSplineSegmentCount(segments);

  if (!segmentReport.ok) {
    fail(
      segmentReport.error.code,
      segmentReport.error.message,
      segmentReport.error.path,
    );
  }

  const vertexCount = spline.closed ? segments : segments + 1;

  requirePreviewBudget(vertexCount, segments);

  const points = [];
  const parameters = [];

  for (let i = 0; i < vertexCount; i += 1) {
    const t = i / segments;

    points.push(evaluateInternal(spline, t));
    parameters.push(t);
  }

  return deepFreeze({
    method: "uniform-parameter",
    points,
    parameters,
    vertexCount,
    segmentCount: segments,
    closed: spline.closed,
    toleranceVerified: false,
    exactGeometry: false,
  });
}

/* =========================================================
 * ADAPTIVE SAMPLING OPTIONS
 * ======================================================= */

function normalizeSamplingOptions(options = {}) {
  assertPlainObject(options, "samplingOptions");

  assertAllowedKeys(
    options,
    ["tolerance", "maxDepth", "maxSegments", "maxEvaluations"],
    "samplingOptions",
  );

  const {
    tolerance = SPLINE_DEFAULTS.tolerance,
    maxDepth = SPLINE_DEFAULTS.maxDepth,

    maxSegments = SPLINE_LIMITS.maximumSegments,

    maxEvaluations = SPLINE_LIMITS.maximumEvaluations,
  } = options;

  assertFiniteNumber(
    tolerance,
    SPLINE_LIMITS.minimumSamplingTolerance,
    SPLINE_LIMITS.maximumSamplingTolerance,
    "tolerance",
  );

  assertInteger(maxDepth, 0, SPLINE_LIMITS.maximumSubdivisionDepth, "maxDepth");

  assertInteger(
    maxSegments,
    SPLINE_LIMITS.minimumSegments,
    SPLINE_LIMITS.maximumSegments,
    "maxSegments",
  );

  assertInteger(
    maxEvaluations,
    5,
    SPLINE_LIMITS.maximumEvaluations,
    "maxEvaluations",
  );

  return {
    tolerance,
    maxDepth,
    maxSegments,
    maxEvaluations,
  };
}

/* =========================================================
 * ADAPTIVE SAMPLING BREAKPOINTS
 * ======================================================= */

function getSamplingBreakpoints(spline) {
  const breakpoints = new Set([0, 1]);

  if (spline.basis === SPLINE_BASIS.BSPLINE) {
    const data = getBSplineEvaluationData(spline);

    const domainLength = data.domainEnd - data.domainStart;

    for (const knot of data.knots) {
      if (knot > data.domainStart && knot < data.domainEnd) {
        breakpoints.add((knot - data.domainStart) / domainLength);
      }
    }
  } else {
    const count = spline.closed
      ? spline.points.length
      : spline.points.length - 1;

    for (let i = 1; i < count; i += 1) {
      breakpoints.add(i / count);
    }
  }

  for (let i = 1; i < SPLINE_LIMITS.minimumSegments; i += 1) {
    breakpoints.add(i / SPLINE_LIMITS.minimumSegments);
  }

  return [...breakpoints].sort((a, b) => a - b);
}

/* =========================================================
 * BOUNDED ADAPTIVE SAMPLING
 * ======================================================= */

/**
 * Uses quarter-point, midpoint and three-quarter-point
 * chord-deviation measurements.
 *
 * Passing the tolerance test is a heuristic result,
 * not a certified global approximation-error bound.
 */

export function sampleSplineAdaptive(descriptor, options = {}) {
  const spline = requireSpline(descriptor);

  const config = normalizeSamplingOptions(options);

  const breakpoints = getSamplingBreakpoints(spline);

  const initialSegmentCount = breakpoints.length - 1;

  if (
    initialSegmentCount > config.maxSegments ||
    breakpoints.length > config.maxEvaluations
  ) {
    fail(
      SPLINE_ERROR.RESOURCE_LIMIT_EXCEEDED,
      "Initial knot-span sampling exceeds the requested budget.",
      "samplingOptions",
    );
  }

  const cache = new Map();

  let evaluationCount = 0;
  let maximumObservedDeviation = 0;
  let maximumAcceptedDeviation = 0;
  let maximumDepthReached = 0;
  let unresolvedIntervals = 0;

  const limitReasons = new Set();

  function evaluateCached(t) {
    if (cache.has(t)) {
      return cache.get(t);
    }

    if (evaluationCount >= config.maxEvaluations) {
      return null;
    }

    const point = evaluateInternal(spline, t);

    cache.set(t, point);
    evaluationCount += 1;

    return point;
  }

  const initialPoints = breakpoints.map(evaluateCached);

  const stack = [];

  for (let i = initialSegmentCount - 1; i >= 0; i -= 1) {
    stack.push({
      start: breakpoints[i],
      end: breakpoints[i + 1],
      p0: initialPoints[i],
      p1: initialPoints[i + 1],
      depth: 0,
    });
  }

  const points = [clonePoint(initialPoints[0])];

  const parameters = [0];

  let leafCount = initialSegmentCount;

  while (stack.length > 0) {
    const interval = stack.pop();

    const { start, end, p0, p1, depth } = interval;

    maximumDepthReached = Math.max(maximumDepthReached, depth);

    const span = end - start;

    const quarter = start + span * 0.25;
    const middle = start + span * 0.5;
    const threeQuarter = start + span * 0.75;

    const q1 = evaluateCached(quarter);
    const q2 = evaluateCached(middle);
    const q3 = evaluateCached(threeQuarter);

    let deviation = null;

    if (q1 && q2 && q3) {
      deviation = Math.max(
        pointToSegmentDistance(q1, p0, p1),
        pointToSegmentDistance(q2, p0, p1),
        pointToSegmentDistance(q3, p0, p1),
      );

      maximumObservedDeviation = Math.max(maximumObservedDeviation, deviation);
    }

    const needsSubdivision = deviation === null || deviation > config.tolerance;

    const canSubdivide =
      q2 !== null &&
      deviation !== null &&
      depth < config.maxDepth &&
      leafCount < config.maxSegments &&
      middle > start &&
      middle < end;

    if (needsSubdivision && canSubdivide) {
      leafCount += 1;

      stack.push({
        start: middle,
        end,
        p0: q2,
        p1,
        depth: depth + 1,
      });

      stack.push({
        start,
        end: middle,
        p0,
        p1: q2,
        depth: depth + 1,
      });

      continue;
    }

    if (needsSubdivision) {
      unresolvedIntervals += 1;

      if (deviation === null) {
        limitReasons.add("evaluation-limit");
      }

      if (depth >= config.maxDepth) {
        limitReasons.add("depth-limit");
      }

      if (leafCount >= config.maxSegments) {
        limitReasons.add("segment-limit");
      }

      if (middle <= start || middle >= end) {
        limitReasons.add("parameter-resolution-limit");
      }
    }

    if (deviation !== null) {
      maximumAcceptedDeviation = Math.max(maximumAcceptedDeviation, deviation);
    }

    points.push(clonePoint(p1));
    parameters.push(end);
  }

  if (spline.closed) {
    points.pop();
    parameters.pop();
  }

  const segmentCount = spline.closed ? points.length : points.length - 1;

  requirePreviewBudget(points.length, segmentCount);

  return deepFreeze({
    method: "adaptive-chord-deviation",

    points,
    parameters,

    closed: spline.closed,
    vertexCount: points.length,
    segmentCount,

    tolerance: config.tolerance,

    maximumObservedDeviation,
    maximumAcceptedDeviation,
    maximumDepthReached,
    evaluationCount,
    unresolvedIntervals,

    converged: unresolvedIntervals === 0,

    limitReached: limitReasons.size > 0,
    limitReasons: [...limitReasons],

    certifiedErrorBound: false,
    exactGeometry: false,
  });
}

export function trySampleSplineAdaptive(descriptor, options = {}) {
  return attempt(() => sampleSplineAdaptive(descriptor, options));
}

/* =========================================================
 * APPROXIMATE CURVE LENGTH
 * ======================================================= */

function calculateSampledLength(points, closed) {
  let length = 0;

  for (let i = 1; i < points.length; i += 1) {
    length += distance(points[i - 1], points[i]);
  }

  if (closed && points.length > 1) {
    length += distance(points[points.length - 1], points[0]);
  }

  return length;
}

export function calculateSplineLength(descriptor, options = {}) {
  const sample = sampleSplineAdaptive(descriptor, options);

  return deepFreeze({
    length: calculateSampledLength(sample.points, sample.closed),

    unit: "mm",
    approximate: true,

    method: "adaptive-polyline-length",

    segmentCount: sample.segmentCount,
    samplingConverged: sample.converged,

    samplingTolerance: sample.tolerance,
    certifiedLengthErrorBound: false,

    limitReasons: sample.limitReasons,
  });
}

/* =========================================================
 * CONSTRUCTION PLANE CONVERSION
 * ======================================================= */

function requirePlane(spline, plane) {
  const report = validateSketchConstructionPlane(plane);

  if (!report.valid) {
    fail(
      SPLINE_ERROR.INVALID_PLANE,
      "Invalid construction-plane descriptor.",
      "plane",
    );
  }

  if (plane.id !== spline.planeId) {
    fail(
      SPLINE_ERROR.INVALID_PLANE,
      "Construction plane does not match spline planeId.",
      "plane.id",
    );
  }

  return plane;
}

function localToWorldInternal(point, plane) {
  const world = planeToWorld(
    {
      u: point[0],
      v: point[1],
      distance: 0,
    },

    plane.type,

    {
      x: plane.origin[0],
      y: plane.origin[1],
      z: plane.origin[2],
    },
  );

  if (
    !world ||
    !Number.isFinite(world.x) ||
    !Number.isFinite(world.y) ||
    !Number.isFinite(world.z)
  ) {
    fail(
      SPLINE_ERROR.INVALID_PLANE,
      "Local-to-world conversion failed.",
      "plane",
    );
  }

  return [world.x, world.y, world.z];
}

export function splineLocalToWorld(descriptor, point, plane) {
  const spline = requireSpline(descriptor);

  const constructionPlane = requirePlane(spline, plane);

  if (!isFinitePoint(point)) {
    fail(SPLINE_ERROR.INVALID_POINT, "Invalid local point.", "point");
  }

  return Object.freeze(localToWorldInternal(point, constructionPlane));
}

export function splineWorldToLocal(descriptor, point, plane) {
  const spline = requireSpline(descriptor);

  const constructionPlane = requirePlane(spline, plane);

  if (
    !Array.isArray(point) ||
    point.length !== 3 ||
    !point.every(Number.isFinite)
  ) {
    fail(
      SPLINE_ERROR.INVALID_POINT,
      "World point must contain three finite coordinates.",
      "point",
    );
  }

  const result = worldToPlane(
    {
      x: point[0],
      y: point[1],
      z: point[2],
    },

    constructionPlane.type,

    {
      x: constructionPlane.origin[0],
      y: constructionPlane.origin[1],
      z: constructionPlane.origin[2],
    },
  );

  if (
    !result ||
    !Number.isFinite(result.u) ||
    !Number.isFinite(result.v) ||
    !Number.isFinite(result.distance)
  ) {
    fail(
      SPLINE_ERROR.INVALID_PLANE,
      "World-to-local conversion failed.",
      "plane",
    );
  }

  return deepFreeze({
    point: [result.u, result.v],

    signedDistance: result.distance,

    onPlane: Math.abs(result.distance) <= BASIC_TOOLS_TOLERANCES.linear,

    projected: true,
  });
}

export function evaluateSplineWorld(descriptor, parameter, plane) {
  const spline = requireSpline(descriptor);

  const constructionPlane = requirePlane(spline, plane);

  const point = evaluateInternal(spline, requireParameter(parameter));

  return Object.freeze(localToWorldInternal(point, constructionPlane));
}

/* =========================================================
 * BOUNDING BOX HELPERS
 * ======================================================= */

function createBounds(points, dimensions) {
  if (points.length === 0) {
    fail(
      SPLINE_ERROR.INVALID_POINTS,
      "Cannot calculate bounds for empty points.",
      "points",
    );
  }

  const min = Array(dimensions).fill(Infinity);

  const max = Array(dimensions).fill(-Infinity);

  for (const point of points) {
    for (let axis = 0; axis < dimensions; axis += 1) {
      if (!Number.isFinite(point[axis])) {
        fail(
          SPLINE_ERROR.INVALID_POINT,
          "Bounding-box point is not finite.",
          "points",
        );
      }

      min[axis] = Math.min(min[axis], point[axis]);

      max[axis] = Math.max(max[axis], point[axis]);
    }
  }

  return {
    min,
    max,

    size: max.map((value, index) => value - min[index]),

    center: max.map((value, index) => (value + min[index]) / 2),
  };
}

/* =========================================================
 * CONSERVATIVE CONTROL HULL
 * ======================================================= */

/**
 * B-splines lie inside their control-point convex hull.
 *
 * Catmull-Rom may overshoot its interpolation points.
 * Each Hermite segment is converted into equivalent
 * cubic Bezier control points for conservative bounds.
 */

function getConservativeHullPoints(spline) {
  if (spline.basis === SPLINE_BASIS.BSPLINE) {
    return spline.points.map(clonePoint);
  }

  const segmentCount = spline.closed
    ? spline.points.length
    : spline.points.length - 1;

  const hullPoints = [];

  for (let i = 0; i < segmentCount; i += 1) {
    const t = (i + 0.5) / segmentCount;

    const { p1, p2, m1, m2 } = getCatmullRomSegment(spline, t);

    hullPoints.push(
      clonePoint(p1),
      add(p1, multiply(m1, 1 / 3)),
      subtract(p2, multiply(m2, 1 / 3)),
      clonePoint(p2),
    );
  }

  return hullPoints;
}

export function getSplineControlHullBounds(descriptor, plane = null) {
  const spline = requireSpline(descriptor);

  const hullPoints = getConservativeHullPoints(spline);

  const local = createBounds(hullPoints, 2);

  let world = null;

  if (plane !== null) {
    const constructionPlane = requirePlane(spline, plane);

    world = createBounds(
      hullPoints.map((point) => localToWorldInternal(point, constructionPlane)),
      3,
    );
  }

  return deepFreeze({
    local,
    world,

    method:
      spline.basis === SPLINE_BASIS.BSPLINE
        ? "bspline-control-hull"
        : "catmull-rom-bezier-control-hulls",

    conservative: true,
    tightBounds: false,

    floatingPointPaddingApplied: false,
    exactGeometry: false,
  });
}

/* =========================================================
 * SAMPLED BOUNDING BOXES
 * ======================================================= */

export function getSplineSampledBounds(descriptor, options = {}, plane = null) {
  const spline = requireSpline(descriptor);

  const sample = sampleSplineAdaptive(spline, options);

  const local = createBounds(sample.points, 2);

  let world = null;

  if (plane !== null) {
    const constructionPlane = requirePlane(spline, plane);

    world = createBounds(
      sample.points.map((point) =>
        localToWorldInternal(point, constructionPlane),
      ),
      3,
    );
  }

  return deepFreeze({
    local,
    world,

    method: "sampled-vertices",
    approximate: true,

    conservative: false,
    tightBounds: false,

    samplingConverged: sample.converged,
    vertexCount: sample.vertexCount,

    mayUnderestimateCurveExtent: true,
  });
}

/* =========================================================
 * GEOMETRIC DEGENERACY DIAGNOSTICS
 * ======================================================= */

export function inspectSplineDegeneracy(descriptor, options = {}) {
  const spline = requireSpline(descriptor);

  const sample = sampleSplineAdaptive(spline, options);

  const issues = [];
  const warnings = [];

  const length = calculateSampledLength(sample.points, sample.closed);

  if (length < SPLINE_LIMITS.minimumPointDistance) {
    issues.push("insufficient-curve-length");
  }

  const edgeCount = sample.closed
    ? sample.points.length
    : sample.points.length - 1;

  let collapsedSegments = 0;

  for (let i = 0; i < edgeCount; i += 1) {
    const next = (i + 1) % sample.points.length;

    if (
      distance(sample.points[i], sample.points[next]) <=
      SPLINE_LIMITS.zeroTolerance
    ) {
      collapsedSegments += 1;
    }
  }

  if (collapsedSegments > 0) {
    warnings.push("collapsed-sampled-segments");
  }

  const origin = spline.points[0];

  const direction = normalize(subtract(spline.points[1], origin));

  const collinear =
    direction !== null &&
    spline.points.every(
      (point) =>
        Math.abs(cross(subtract(point, origin), direction)) <=
        SPLINE_LIMITS.pointTolerance,
    );

  if (spline.closed && collinear) {
    issues.push("closed-collinear-profile");
  }

  if (!sample.converged) {
    warnings.push("sampling-not-converged");
  }

  return deepFreeze({
    degenerate: issues.length > 0,
    issues,
    warnings,
    collinearControlPoints: collinear,
    collapsedSegments,
    approximateLength: length,
    samplingConverged: sample.converged,
    exactGeometryVerified: false,
  });
}

/* =========================================================
 * SEGMENT INTERSECTION MATHEMATICS
 * ======================================================= */

function intersectSegments(a, b, c, d) {
  const tolerance = SPLINE_LIMITS.pointTolerance;

  const r = subtract(b, a);
  const s = subtract(d, c);

  const rLength = magnitude(r);
  const sLength = magnitude(s);

  if (
    rLength <= SPLINE_LIMITS.zeroTolerance ||
    sLength <= SPLINE_LIMITS.zeroTolerance
  ) {
    return {
      type: "degenerate",
      point: null,
    };
  }

  const denominator = cross(r, s);
  const difference = subtract(c, a);

  const parallelThreshold = 1e-12 * rLength * sLength;

  if (Math.abs(denominator) <= parallelThreshold) {
    const lineDistance = Math.abs(cross(difference, r)) / rLength;

    if (lineDistance > tolerance) {
      return null;
    }

    const rr = dot(r, r);

    const t0 = dot(subtract(c, a), r) / rr;

    const t1 = dot(subtract(d, a), r) / rr;

    const start = Math.max(0, Math.min(t0, t1));

    const end = Math.min(1, Math.max(t0, t1));

    const parameterTolerance = tolerance / rLength;

    if (end < start - parameterTolerance) {
      return null;
    }

    return {
      type: end - start > parameterTolerance ? "overlap" : "touch",

      point: lerp(a, b, clamp(start, 0, 1)),
    };
  }

  const t = cross(difference, s) / denominator;

  const u = cross(difference, r) / denominator;

  const tTolerance = tolerance / rLength;
  const uTolerance = tolerance / sLength;

  if (
    t < -tTolerance ||
    t > 1 + tTolerance ||
    u < -uTolerance ||
    u > 1 + uTolerance
  ) {
    return null;
  }

  const endpointTouch =
    t <= tTolerance ||
    t >= 1 - tTolerance ||
    u <= uTolerance ||
    u >= 1 - uTolerance;

  return {
    type: endpointTouch ? "touch" : "crossing",

    point: lerp(a, b, clamp(t, 0, 1)),
  };
}

/* =========================================================
 * SELF-INTERSECTION DIAGNOSTICS
 * ======================================================= */

/**
 * Tests sampled line segments, not the exact spline.
 *
 * Small loops, tangential contacts and intersections
 * between sample locations can remain undetected.
 */

export function inspectSplineSelfIntersections(descriptor, options = {}) {
  const spline = requireSpline(descriptor);

  const sample = sampleSplineAdaptive(spline, options);

  const points = sample.points;

  const segmentCount = sample.closed ? points.length : points.length - 1;

  const intersections = [];

  let checkedPairs = 0;
  let degeneratePairs = 0;
  let truncated = false;

  outer: for (let i = 0; i < segmentCount; i += 1) {
    const a = points[i];

    const b = points[(i + 1) % points.length];

    for (let j = i + 1; j < segmentCount; j += 1) {
      const adjacent =
        j === i + 1 || (sample.closed && i === 0 && j === segmentCount - 1);

      if (
        checkedPairs >= SPLINE_LIMITS.maximumIntersectionChecks ||
        intersections.length >= SPLINE_LIMITS.maximumIntersectionResults
      ) {
        truncated = true;
        break outer;
      }

      checkedPairs += 1;

      const c = points[j];

      const d = points[(j + 1) % points.length];

      const result = intersectSegments(a, b, c, d);

      if (!result) {
        continue;
      }

      if (result.type === "degenerate") {
        degeneratePairs += 1;
        continue;
      }

      if (adjacent && result.type !== "overlap") {
        continue;
      }

      intersections.push({
        firstSegment: i,
        secondSegment: j,
        type: result.type,
        point: result.point,
      });
    }
  }

  return deepFreeze({
    method: "sampled-segment-intersection",

    status:
      intersections.length > 0
        ? "intersections-detected"
        : "no-sampled-intersections-detected",

    hasDetectedIntersections: intersections.length > 0,

    intersections,

    checkedPairs,
    degeneratePairs,
    truncated,

    samplingConverged: sample.converged,

    sampledSearchComplete: !truncated && degeneratePairs === 0,

    exactIntersectionVerified: false,
    certifiedSimpleCurve: false,
  });
}

/* =========================================================
 * PREVIEW SEGMENT INDEX GENERATION
 * ======================================================= */

export function createSplineSegmentIndices(vertexCount, closed = false) {
  assertBoolean(closed, "closed");

  assertInteger(
    vertexCount,
    closed ? 3 : 2,
    SPLINE_LIMITS.maximumVertices,
    "vertexCount",
  );

  const segmentCount = closed ? vertexCount : vertexCount - 1;

  requirePreviewBudget(vertexCount, segmentCount);

  const indices = [];

  for (let i = 0; i < segmentCount; i += 1) {
    indices.push(i, (i + 1) % vertexCount);
  }

  return Object.freeze(indices);
}

/* =========================================================
 * SERIALIZABLE PREVIEW GENERATION
 * ======================================================= */

export function createSplinePreview(descriptor, options = {}) {
  const spline = requireSpline(descriptor);

  assertPlainObject(options, "previewOptions");

  assertAllowedKeys(
    options,
    ["adaptive", "segments", "samplingOptions", "plane"],
    "previewOptions",
  );

  const {
    adaptive = true,
    segments = SPLINE_DEFAULTS.segments,
    samplingOptions = {},
    plane = null,
  } = options;

  assertBoolean(adaptive, "adaptive");

  const sample = adaptive
    ? sampleSplineAdaptive(spline, samplingOptions)
    : sampleSpline(spline, segments);

  const localVertices = sample.points.map(clonePoint);

  let worldVertices = null;

  if (plane !== null) {
    const constructionPlane = requirePlane(spline, plane);

    worldVertices = localVertices.map((point) =>
      localToWorldInternal(point, constructionPlane),
    );
  }

  const indices = createSplineSegmentIndices(
    localVertices.length,
    spline.closed,
  );

  const segmentCount = indices.length / 2;

  let collapsedSegments = 0;

  for (let i = 0; i < indices.length; i += 2) {
    if (
      distance(localVertices[indices[i]], localVertices[indices[i + 1]]) <=
      SPLINE_LIMITS.zeroTolerance
    ) {
      collapsedSegments += 1;
    }
  }

  if (collapsedSegments > 0) {
    fail(
      SPLINE_ERROR.DEGENERATE_GEOMETRY,
      "Preview contains collapsed line segments.",
      "preview",
    );
  }

  requirePreviewBudget(localVertices.length, segmentCount);

  const preview = {
    entityId: spline.id,
    sketchId: spline.sketchId,
    planeId: spline.planeId,

    primitiveType: "spline",

    topology: "line-segments",

    closed: spline.closed,
    construction: spline.construction,

    localVertices,
    worldVertices,
    indices,

    vertexCount: localVertices.length,
    segmentCount,
    indexCount: indices.length,

    samplingMethod: sample.method,

    samplingConverged: adaptive ? sample.converged : null,

    samplingLimitReasons: adaptive ? sample.limitReasons : [],

    approximate: true,
    exactGeometry: false,

    lengthUnit: "mm",
    angleUnit: "rad",

    executionEnabled: false,
    renderExecutionEnabled: false,
  };

  assertSerializable(preview, "preview");

  return deepFreeze(preview);
}

export function tryCreateSplinePreview(descriptor, options = {}) {
  return attempt(() => createSplinePreview(descriptor, options));
}

/* =========================================================
 * CANONICAL SKETCH ENTITY COMPATIBILITY
 * ======================================================= */

/**
 * The current canonical sketch schema has no custom
 * knot-vector field.
 *
 * Default knots can be reconstructed.
 * Custom knots must not be silently discarded.
 */

function hasCanonicalKnots(spline) {
  if (spline.basis === SPLINE_BASIS.CATMULL_ROM) {
    return spline.knots === null;
  }

  const expected = spline.closed
    ? createPeriodicKnotVector(spline.points.length, spline.degree)
    : createClampedKnotVector(spline.points.length, spline.degree);

  return (
    expected.length === spline.knots.length &&
    expected.every((value, index) => value === spline.knots[index])
  );
}

export function inspectSplineEntityCompatibility(descriptor) {
  const result = attempt(() => {
    const spline = requireSpline(descriptor);

    const parameters = buildCanonicalParameters(spline);

    const report = validateSketchPrimitiveParameters(
      SKETCH_ENTITY_TYPE.SPLINE,
      parameters,
    );

    const canonicalKnots = hasCanonicalKnots(spline);

    return {
      compatible: report.valid && canonicalKnots,

      parametersValid: report.valid,
      canonicalKnots,

      losslessConversionSupported: report.valid && canonicalKnots,

      issues: [
        ...(!report.valid ? ["canonical-parameters-invalid"] : []),

        ...(!canonicalKnots ? ["custom-knot-storage-not-supported"] : []),
      ],

      workspaceIntegrationVerified: false,
      commandIntegrationVerified: false,
    };
  });

  if (!result.ok) {
    return deepFreeze({
      compatible: false,
      parametersValid: false,
      canonicalKnots: false,
      losslessConversionSupported: false,
      issues: [result.error],
      workspaceIntegrationVerified: false,
      commandIntegrationVerified: false,
    });
  }

  return result.value;
}

export function toCanonicalSplineEntity(descriptor, options = {}) {
  const spline = requireSpline(descriptor);

  assertPlainObject(options, "entityOptions");

  assertAllowedKeys(
    options,
    ["metadata", "revision", "constraintIds", "visible", "locked"],
    "entityOptions",
  );

  const compatibility = inspectSplineEntityCompatibility(spline);

  if (!compatibility.compatible) {
    fail(
      SPLINE_ERROR.CONTRACT_MISMATCH,
      "Spline cannot be converted without losing mathematical data.",
      "parameters",
    );
  }

  const entity = createSketchEntity({
    id: spline.id,
    sketchId: spline.sketchId,
    planeId: spline.planeId,

    type: SKETCH_ENTITY_TYPE.SPLINE,

    parameters: buildCanonicalParameters(spline),

    construction: spline.construction,

    metadata: options.metadata ?? {},

    revision: options.revision ?? 0,

    constraintIds: options.constraintIds ?? [],

    visible: options.visible ?? true,
    locked: options.locked ?? false,
  });

  const report = validateSketchEntity(entity);

  if (!report.valid) {
    fail(
      SPLINE_ERROR.CONTRACT_MISMATCH,
      "Canonical spline entity validation failed.",
      "entity",
    );
  }

  return entity;
}

export function tryToCanonicalSplineEntity(descriptor, options = {}) {
  return attempt(() => toCanonicalSplineEntity(descriptor, options));
}

export function fromCanonicalSplineEntity(entity) {
  const report = validateSketchEntity(entity);

  if (!report.valid || entity.type !== SKETCH_ENTITY_TYPE.SPLINE) {
    fail(
      SPLINE_ERROR.CONTRACT_MISMATCH,
      "Invalid canonical spline entity.",
      "entity",
    );
  }

  const parameters = entity.parameters;

  if (
    parameters.basis !== SPLINE_BASIS.BSPLINE &&
    parameters.basis !== SPLINE_BASIS.CATMULL_ROM
  ) {
    fail(
      SPLINE_ERROR.INVALID_BASIS,
      "Canonical spline requires an explicit supported mathematical basis.",
      "parameters.basis",
    );
  }

  return createSpline({
    id: entity.id,
    sketchId: entity.sketchId,
    planeId: entity.planeId,

    points: parameters.points,

    basis: parameters.basis,

    representation: parameters.representation,

    degree: parameters.degree,
    closed: parameters.closed,

    tension: parameters.tension ?? SPLINE_DEFAULTS.tension,

    construction: entity.construction,
  });
}

export function tryFromCanonicalSplineEntity(entity) {
  return attempt(() => fromCanonicalSplineEntity(entity));
}

/* =========================================================
 * EXECUTION RESTRICTIONS
 * ======================================================= */

export const SPLINE_RESTRICTED_CAPABILITIES = Object.freeze([
  "sketchPrimitiveExecution",
  "sketchInteraction",
  "previewGeometryExecution",
  "commandExecution",
  "exactCadModeling",
  "geometryWorkerExecution",
  "openCascadeExecution",
  "geometryExport",
  "manufacturingValidation",
  "projectPersistence",
  "projectIntegration",
  "backendIntegration",
]);

export function isSplineExecutionEnabled() {
  return false;
}

export function inspectSplineRestrictions() {
  const checks = SPLINE_RESTRICTED_CAPABILITIES.map((capability) => ({
    capability,

    configured: Object.prototype.hasOwnProperty.call(
      BASIC_TOOLS_FEATURES,
      capability,
    ),

    disabled: BASIC_TOOLS_FEATURES[capability] === false,
  }));

  return deepFreeze({
    valid: checks.every((check) => check.configured && check.disabled),

    localExecutionDisabled: SPLINE_EXECUTION_ENABLED === false,

    checks,

    exactGeometrySupported: false,
    nurbsSupported: false,

    applicationWideRestrictionsVerified: false,
  });
}

/* =========================================================
 * DEPENDENCY COMPATIBILITY DIAGNOSTICS
 * ======================================================= */

export function inspectSplineDependencies() {
  const checks = [
    {
      id: "coordinate-handedness",

      passed: BASIC_TOOLS_COORDINATES.handedness === "right",
    },
    {
      id: "coordinate-up-axis",

      passed: BASIC_TOOLS_COORDINATES.upAxis === "Y",
    },
    {
      id: "length-unit",

      passed: BASIC_TOOLS_COORDINATES.lengthUnit === "mm",
    },
    {
      id: "angle-unit",

      passed: BASIC_TOOLS_COORDINATES.angleUnit === "rad",
    },
    {
      id: "primitive-identifier",

      passed: SKETCH_PRIMITIVE.SPLINE === SKETCH_ENTITY_TYPE.SPLINE,
    },
    {
      id: "bspline-basis",

      passed: SKETCH_SPLINE_BASIS.BSPLINE === SPLINE_BASIS.BSPLINE,
    },
    {
      id: "catmull-rom-basis",

      passed: SKETCH_SPLINE_BASIS.CATMULL_ROM === SPLINE_BASIS.CATMULL_ROM,
    },
    {
      id: "control-point-representation",

      passed:
        SKETCH_SPLINE_REPRESENTATION.CONTROL_POINTS ===
        SPLINE_REPRESENTATION.CONTROL_POINTS,
    },
    {
      id: "interpolation-point-representation",

      passed:
        SKETCH_SPLINE_REPRESENTATION.INTERPOLATION_POINTS ===
        SPLINE_REPRESENTATION.INTERPOLATION_POINTS,
    },
    {
      id: "serialization-validator",

      passed: typeof validateSerializablePayload === "function",
    },
    {
      id: "preview-budget-validator",

      passed: typeof validatePreviewBudget === "function",
    },
    {
      id: "plane-conversion",

      passed:
        typeof planeToWorld === "function" &&
        typeof worldToPlane === "function",
    },
  ].map((check) => ({
    ...check,
    status: check.passed ? "passed" : "failed",
  }));

  const modules = [
    ["sketchUtils", sketchUtils],
    ["line", linePrimitive],
    ["polyline", polylinePrimitive],
    ["circle", circlePrimitive],
    ["arc", arcPrimitive],
    ["ellipse", ellipsePrimitive],
  ].map(([name, module]) => ({
    name,

    loaded: module !== null && typeof module === "object",

    exportCount: Object.keys(module).length,

    semanticCompatibilityVerified: false,
    status: "unverified",
  }));

  return deepFreeze({
    valid: checks.every((check) => check.passed),

    checks,
    modules,

    upstreamRuntimeVerified: false,
    semanticIntegrationVerified: false,
  });
}

/* =========================================================
 * ISOLATED SELF-CHECK FIXTURES
 * ======================================================= */

function createFixture(overrides = {}) {
  return createSpline({
    id: "spline-fixture-001",
    sketchId: "sketch-fixture-001",
    planeId: "plane-xz",

    points: [
      [0, 0],
      [5, 10],
      [15, 10],
      [20, 0],
    ],

    degree: 3,
    closed: false,

    ...overrides,
  });
}

function createPlaneFixture(type = "XZ") {
  const definition = BASIC_TOOLS_COORDINATES.planeDefinitions[type];

  return {
    id: `plane-${type.toLowerCase()}`,
    type,

    origin: [0, 0, 0],

    u: [...definition.uAxis],
    v: [...definition.vAxis],
    normal: [...definition.normal],

    lengthUnit: "mm",
    handedness: "right",
    upAxis: "Y",
  };
}

function approximatelyEqual(actual, expected, tolerance = 1e-8) {
  return Math.abs(actual - expected) <= tolerance;
}

function approximatelyEqualPoints(actual, expected, tolerance = 1e-8) {
  return (
    actual.length === expected.length &&
    actual.every((value, index) =>
      approximatelyEqual(value, expected[index], tolerance),
    )
  );
}

/* =========================================================
 * ISOLATED SELF-CHECKS
 * ======================================================= */

export function runSplineSelfChecks() {
  const checks = [];

  function check(id, callback) {
    try {
      const passed = callback() === true;

      checks.push({
        id,
        passed,
        status: passed ? "passed" : "failed",
        message: passed ? "Check passed." : "Unexpected result.",
      });
    } catch (error) {
      checks.push({
        id,
        passed: false,
        status: "failed",
        message: error.message,
      });
    }
  }

  check("descriptor-creation", () => {
    const spline = createFixture();

    return spline.type === "spline" && validateSpline(spline).valid;
  });

  check("descriptor-immutability", () => {
    const spline = createFixture();

    return (
      Object.isFrozen(spline) &&
      Object.isFrozen(spline.points) &&
      Object.isFrozen(spline.points[0]) &&
      Object.isFrozen(spline.knots)
    );
  });

  check("source-points-not-mutated", () => {
    const points = [
      [0, 0],
      [5, 10],
      [15, 10],
      [20, 0],
    ];

    const spline = createFixture({ points });

    points[0][0] = 99;

    return spline.points[0][0] === 0;
  });

  check("invalid-degree-rejected", () => {
    return !attempt(() => createFixture({ degree: 8 })).ok;
  });

  check("insufficient-points-rejected", () => {
    return !attempt(() =>
      createFixture({
        points: [
          [0, 0],
          [1, 1],
        ],
      }),
    ).ok;
  });

  check("duplicate-points-rejected", () => {
    return !attempt(() =>
      createFixture({
        points: [
          [0, 0],
          [5, 10],
          [5, 10],
          [20, 0],
        ],
      }),
    ).ok;
  });

  check("non-finite-points-rejected", () => {
    return !attempt(() =>
      createFixture({
        points: [
          [0, 0],
          [Infinity, 10],
          [15, 10],
          [20, 0],
        ],
      }),
    ).ok;
  });

  check("closed-repeated-endpoint-rejected", () => {
    return !attempt(() =>
      createFixture({
        closed: true,

        points: [
          [0, 0],
          [5, 10],
          [15, 10],
          [0, 0],
        ],
      }),
    ).ok;
  });

  check("clamped-knot-count", () => {
    return createClampedKnotVector(4, 3).length === 8;
  });

  check("clamped-knot-values", () => {
    const knots = createClampedKnotVector(4, 3);

    return JSON.stringify(knots) === JSON.stringify([0, 0, 0, 0, 1, 1, 1, 1]);
  });

  check("invalid-knot-order-rejected", () => {
    return !validateSplineKnotVector([0, 0, 0, 0, 1, 0.5, 1, 1], 4, 3).ok;
  });

  check("invalid-knot-count-rejected", () => {
    return !validateSplineKnotVector([0, 0, 1, 1], 4, 3).ok;
  });

  check("invalid-knot-domain-rejected", () => {
    return !validateSplineKnotVector(Array(8).fill(0), 4, 3).ok;
  });

  check("bspline-start-point", () => {
    return approximatelyEqualPoints(evaluateSpline(createFixture(), 0), [0, 0]);
  });

  check("bspline-end-point", () => {
    return approximatelyEqualPoints(
      evaluateSpline(createFixture(), 1),
      [20, 0],
    );
  });

  check("cubic-bspline-known-midpoint", () => {
    return approximatelyEqualPoints(
      evaluateSpline(createFixture(), 0.5),
      [10, 7.5],
    );
  });

  check("linear-bspline-evaluation", () => {
    const spline = createFixture({
      degree: 1,
      points: [
        [0, 0],
        [10, 0],
      ],
    });

    return approximatelyEqualPoints(evaluateSpline(spline, 0.25), [2.5, 0]);
  });

  check("normalized-parameter-rejected", () => {
    return !tryEvaluateSpline(createFixture(), 1.5).ok;
  });

  check("closed-bspline-endpoints", () => {
    const spline = createFixture({
      closed: true,
    });

    return approximatelyEqualPoints(
      evaluateSpline(spline, 0),
      evaluateSpline(spline, 1),
    );
  });

  check("periodic-knot-count", () => {
    return createPeriodicKnotVector(4, 3).length === 11;
  });

  check("closed-bspline-seam-tangent", () => {
    const spline = createFixture({
      closed: true,
    });

    const start = getSplineTangent(spline, 0);
    const nearEnd = getSplineTangent(spline, 1 - 1e-7);

    return (
      start.defined &&
      nearEnd.defined &&
      approximatelyEqualPoints(start.tangent, nearEnd.tangent, 1e-5)
    );
  });

  check("catmull-rom-interpolation", () => {
    const spline = createFixture({
      basis: SPLINE_BASIS.CATMULL_ROM,
    });

    return spline.points.every((point, index) =>
      approximatelyEqualPoints(
        evaluateSpline(spline, index / (spline.points.length - 1)),
        point,
      ),
    );
  });

  check("closed-catmull-rom-interpolation", () => {
    const spline = createFixture({
      basis: SPLINE_BASIS.CATMULL_ROM,
      closed: true,
    });

    return (
      spline.points.every((point, index) =>
        approximatelyEqualPoints(
          evaluateSpline(spline, index / spline.points.length),
          point,
        ),
      ) && getSplineEndpoints(spline).endpointsCoincide
    );
  });

  check("invalid-basis-representation", () => {
    return !attempt(() =>
      createFixture({
        basis: SPLINE_BASIS.BSPLINE,

        representation: SPLINE_REPRESENTATION.INTERPOLATION_POINTS,
      }),
    ).ok;
  });

  check("invalid-tension-rejected", () => {
    return !attempt(() =>
      createFixture({
        tension: 1.5,
      }),
    ).ok;
  });

  check("analytic-tangent", () => {
    const spline = createFixture({
      degree: 1,
      points: [
        [0, 0],
        [10, 0],
      ],
    });

    const result = getSplineTangent(spline, 0.5);

    return (
      result.defined &&
      approximatelyEqualPoints(result.tangent, [1, 0]) &&
      approximatelyEqual(result.speed, 10)
    );
  });

  check("zero-tangent-handling", () => {
    const spline = createFixture({
      basis: SPLINE_BASIS.CATMULL_ROM,
      tension: 1,
    });

    return !getSplineTangent(spline, 0).defined;
  });

  check("uniform-open-sampling", () => {
    const sample = sampleSpline(createFixture(), 64);

    return sample.vertexCount === 65 && sample.segmentCount === 64;
  });

  check("uniform-closed-sampling", () => {
    const sample = sampleSpline(createFixture({ closed: true }), 64);

    return sample.vertexCount === 64 && sample.segmentCount === 64;
  });

  check("adaptive-sampling", () => {
    const sample = sampleSplineAdaptive(createFixture(), { tolerance: 0.01 });

    return (
      sample.converged &&
      sample.vertexCount > 2 &&
      sample.segmentCount <= SPLINE_LIMITS.maximumSegments
    );
  });

  check("adaptive-depth-limit", () => {
    const sample = sampleSplineAdaptive(createFixture(), {
      tolerance: 0.000001,
      maxDepth: 0,
    });

    return !sample.converged && sample.limitReasons.includes("depth-limit");
  });

  check("adaptive-segment-budget", () => {
    const sample = sampleSplineAdaptive(createFixture(), {
      tolerance: 0.000001,
      maxSegments: SPLINE_LIMITS.minimumSegments,
    });

    return (
      sample.segmentCount <= SPLINE_LIMITS.minimumSegments && !sample.converged
    );
  });

  check("adaptive-evaluation-budget", () => {
    const sample = sampleSplineAdaptive(createFixture(), {
      maxEvaluations: SPLINE_LIMITS.minimumSegments + 1,
    });

    return (
      !sample.converged && sample.limitReasons.includes("evaluation-limit")
    );
  });

  check("linear-spline-length", () => {
    const spline = createFixture({
      degree: 1,
      points: [
        [0, 0],
        [10, 0],
      ],
    });

    return approximatelyEqual(calculateSplineLength(spline).length, 10);
  });

  check("control-hull-bounds", () => {
    const bounds = getSplineControlHullBounds(createFixture());

    return (
      bounds.conservative &&
      approximatelyEqualPoints(bounds.local.min, [0, 0]) &&
      approximatelyEqualPoints(bounds.local.max, [20, 10])
    );
  });

  check("catmull-rom-conservative-hull", () => {
    const spline = createFixture({
      basis: SPLINE_BASIS.CATMULL_ROM,
      tension: 0,
    });

    const bounds = getSplineControlHullBounds(spline);

    const sample = sampleSpline(spline, 128);

    return sample.points.every((point) =>
      point.every(
        (value, axis) =>
          value >= bounds.local.min[axis] - 1e-8 &&
          value <= bounds.local.max[axis] + 1e-8,
      ),
    );
  });

  check("sampled-bounds-not-certified", () => {
    const bounds = getSplineSampledBounds(createFixture());

    return bounds.approximate && !bounds.conservative;
  });

  check("xz-world-coordinate-conversion", () => {
    const spline = createFixture();

    const world = splineLocalToWorld(spline, [2, 3], createPlaneFixture("XZ"));

    return approximatelyEqualPoints(world, [2, 0, -3]);
  });

  check("plane-round-trip", () => {
    const spline = createFixture();
    const plane = createPlaneFixture();

    const local = [12, 7];

    const world = splineLocalToWorld(spline, local, plane);

    const result = splineWorldToLocal(spline, world, plane);

    return result.onPlane && approximatelyEqualPoints(result.point, local);
  });

  check("mismatched-plane-rejected", () => {
    return !attempt(() =>
      evaluateSplineWorld(createFixture(), 0.5, createPlaneFixture("XY")),
    ).ok;
  });

  check("open-segment-indices", () => {
    const indices = createSplineSegmentIndices(4, false);

    return JSON.stringify(indices) === JSON.stringify([0, 1, 1, 2, 2, 3]);
  });

  check("closed-segment-indices", () => {
    const indices = createSplineSegmentIndices(4, true);

    return JSON.stringify(indices) === JSON.stringify([0, 1, 1, 2, 2, 3, 3, 0]);
  });

  check("preview-serialization", () => {
    const preview = createSplinePreview(createFixture(), {
      adaptive: false,
      segments: 64,
      plane: createPlaneFixture(),
    });

    return (
      validateSerializablePayload(preview).valid &&
      preview.vertexCount === 65 &&
      preview.indexCount === 128 &&
      preview.worldVertices.length === 65
    );
  });

  check("preview-budget-rejection", () => {
    return !tryCreateSplinePreview(createFixture(), {
      adaptive: false,

      segments: SPLINE_LIMITS.maximumSegments + 1,
    }).ok;
  });

  check("closed-collinear-degeneracy", () => {
    const spline = createFixture({
      closed: true,
      degree: 1,

      points: [
        [0, 0],
        [5, 0],
        [10, 0],
        [15, 0],
      ],
    });

    return inspectSplineDegeneracy(spline).degenerate;
  });

  check("sampled-crossing-detection", () => {
    const spline = createFixture({
      degree: 1,

      points: [
        [0, 0],
        [10, 10],
        [0, 10],
        [10, 0],
      ],
    });

    return inspectSplineSelfIntersections(spline).hasDetectedIntersections;
  });

  check("canonical-entity-conversion", () => {
    const entity = toCanonicalSplineEntity(createFixture());

    return entity.type === "spline" && validateSketchEntity(entity).valid;
  });

  check("canonical-entity-round-trip", () => {
    const original = createFixture();

    const entity = toCanonicalSplineEntity(original);

    const restored = fromCanonicalSplineEntity(entity);

    return approximatelyEqualPoints(
      evaluateSpline(original, 0.37),
      evaluateSpline(restored, 0.37),
    );
  });

  check("custom-knot-data-loss-prevented", () => {
    const spline = createFixture({
      points: [
        [0, 0],
        [5, 10],
        [10, 15],
        [15, 10],
        [20, 0],
      ],

      knots: [0, 0, 0, 0, 0.25, 1, 1, 1, 1],
    });

    return (
      !inspectSplineEntityCompatibility(spline).compatible &&
      !tryToCanonicalSplineEntity(spline).ok
    );
  });

  check("execution-restrictions", () => {
    return !isSplineExecutionEnabled() && inspectSplineRestrictions().valid;
  });

  check("dependency-contracts", () => {
    return inspectSplineDependencies().valid;
  });

  const passed = checks.filter((item) => item.passed).length;

  const failed = checks.length - passed;

  return deepFreeze({
    version: SPLINE_VERSION,
    phase: SPLINE_PHASE,

    passed: failed === 0,

    summary: {
      total: checks.length,
      passed,
      failed,

      percentage:
        checks.length === 0
          ? 0
          : Number(((passed / checks.length) * 100).toFixed(2)),
    },

    checks,

    executionEnabled: false,
    exactGeometryVerified: false,
    workspaceIntegrationVerified: false,
  });
}

/* =========================================================
 * INTEGRATION DIAGNOSTICS
 * ======================================================= */

export function runSplineDiagnostics() {
  const dependencies = inspectSplineDependencies();

  const restrictions = inspectSplineRestrictions();

  const selfChecks = runSplineSelfChecks();

  return deepFreeze({
    version: SPLINE_VERSION,
    phase: SPLINE_PHASE,

    status:
      dependencies.valid && restrictions.valid && selfChecks.passed
        ? "isolated-checks-passed"
        : "failed",

    metadata: SPLINE_METADATA,

    dependencies,
    restrictions,
    selfChecks,

    mathematicalEvaluationSupported: true,

    exactGeometryVerified: false,
    nurbsSupported: false,
    manufacturingVerified: false,

    workspaceIntegrationVerified: false,
    commandIntegrationVerified: false,
    runtimeAcceptanceVerified: false,

    phase4TechnicalAcceptance: "pending",
    phase51TechnicalAcceptance: "pending",
    phase52TechnicalAcceptance: "pending",

    deferredPhase3Steps: 5,
  });
}

export function printSplineDiagnostics() {
  const report = runSplineDiagnostics();

  console.table(report.selfChecks.checks);

  console.table(report.dependencies.checks);

  console.log("Spline diagnostics:", report.status);

  console.log("Spline self-check summary:", report.selfChecks.summary);

  return report;
}

/* =========================================================
 * DEFAULT SERVICE EXPORT
 * ======================================================= */

const splineService = Object.freeze({
  version: SPLINE_VERSION,
  phase: SPLINE_PHASE,
  metadata: SPLINE_METADATA,

  limits: SPLINE_LIMITS,
  defaults: SPLINE_DEFAULTS,

  createSpline,
  tryCreateSpline,

  createBSpline,
  tryCreateBSpline,

  createCatmullRomSpline,
  tryCreateCatmullRomSpline,

  validateSpline,
  validateSplinePoints,

  createClampedKnotVector,
  createPeriodicKnotVector,
  validateSplineKnotVector,

  evaluateSpline,
  tryEvaluateSpline,
  evaluateBSpline,
  evaluateCatmullRom,

  getSplineEndpoints,
  getSplineTangent,

  validateSplineSegmentCount,

  sampleSpline,
  sampleSplineAdaptive,
  trySampleSplineAdaptive,

  calculateSplineLength,

  splineLocalToWorld,
  splineWorldToLocal,
  evaluateSplineWorld,

  getSplineControlHullBounds,
  getSplineSampledBounds,

  inspectSplineDegeneracy,
  inspectSplineSelfIntersections,

  createSplineSegmentIndices,
  createSplinePreview,
  tryCreateSplinePreview,

  inspectSplineEntityCompatibility,

  toCanonicalSplineEntity,
  tryToCanonicalSplineEntity,

  fromCanonicalSplineEntity,
  tryFromCanonicalSplineEntity,

  isSplineExecutionEnabled,
  inspectSplineRestrictions,
  inspectSplineDependencies,

  runSplineSelfChecks,
  runSplineDiagnostics,
  printSplineDiagnostics,
});

export default splineService;

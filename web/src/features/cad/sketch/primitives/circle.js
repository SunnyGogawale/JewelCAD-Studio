import {
  BASIC_TOOLS_CONFIG_VERSION,
  BASIC_TOOLS_COORDINATES,
  BASIC_TOOLS_NUMERIC_CONFIG,
  BASIC_TOOLS_TOLERANCES,
  BASIC_TOOLS_SKETCH_CONFIG,
  BASIC_TOOLS_PREVIEW_CONFIG,
  BASIC_TOOLS_FEATURES,
  BASIC_TOOLS_RESTRICTED_CAPABILITIES,
} from "../../config/basicToolsConfig.js";

import {
  BASIC_TOOLS_CONSTANTS_VERSION,
  BASIC_SKETCH_PRIMITIVE as SKETCH_PRIMITIVE,
  BASIC_DIAGNOSTIC_STATUS as DIAGNOSTIC_STATUS,
} from "../../constants/basicToolsConstants.js";

import {
  BASIC_TOOLS_UTILS_VERSION,
  isBasicPlainObject as isPlainObject,
  isBasicFiniteNumber as isFiniteNumber,
  validateBasicSerializablePayload as validateSerializablePayload,
  validateBasicResourceBudget,
  createBasicBoundingBox,
  validateBasicUtilsConfiguration,
  normalizeBasicUnsignedAngle as normalizeAngle,
} from "../../utils/basicToolsUtils.js";

import {
  LINE_PRIMITIVE_VERSION,
  normalizeLinePoint,
  normalizeLineOrigin,
  isValidLineIdentifier,
  calculateLineLength,
  lineLocalToWorld,
  lineWorldToLocal,
  validateLinePrimitiveCompatibility,
} from "./line.js";

import {
  POLYLINE_PRIMITIVE_VERSION,
  createPolylinePreviewIndices,
  validatePolylinePreviewResourceBudget,
  validatePolylinePrimitiveCompatibility,
} from "./polyline.js";

import * as sketchTypes from "../sketchTypes.js";
import * as sketchUtils from "../sketchUtils.js";

const VALIDATION_CODE = Object.freeze({
  DEGENERATE_GEOMETRY: sketchTypes.SKETCH_VALIDATION_CODE.DEGENERATE_GEOMETRY,
  DUPLICATE_POINT: sketchTypes.SKETCH_VALIDATION_CODE.DUPLICATE_POINT,
  EXECUTION_DISABLED: sketchTypes.SKETCH_VALIDATION_CODE.EXECUTION_DISABLED,
  INVALID_IDENTIFIER: sketchTypes.SKETCH_VALIDATION_CODE.INVALID_IDENTIFIER,
  INVALID_NUMBER: sketchTypes.SKETCH_VALIDATION_CODE.INVALID_PARAMETER,
  INVALID_PAYLOAD: sketchTypes.SKETCH_VALIDATION_CODE.INVALID_INPUT,
  INVALID_TYPE: sketchTypes.SKETCH_VALIDATION_CODE.INVALID_ENTITY_TYPE,
  INVALID_VECTOR: sketchTypes.SKETCH_VALIDATION_CODE.INVALID_VECTOR,
  NON_PLANAR_GEOMETRY:
    sketchTypes.SKETCH_VALIDATION_CODE.COORDINATE_CONTRACT_MISMATCH,
  OUT_OF_RANGE: sketchTypes.SKETCH_VALIDATION_CODE.OUT_OF_RANGE,
  RESOURCE_LIMIT_EXCEEDED:
    sketchTypes.SKETCH_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
  UNSUPPORTED_COORDINATE_SPACE:
    sketchTypes.SKETCH_VALIDATION_CODE.COORDINATE_CONTRACT_MISMATCH,
  UNSUPPORTED_PLANE: sketchTypes.SKETCH_VALIDATION_CODE.INVALID_PLANE,
});

const isConstructionPlane = sketchUtils.isSupportedSketchPlane;

function createValidationIssue(code, path, message) {
  return Object.freeze({
    code,
    path,
    message,
    severity: "error",
  });
}

function createValidationResult(issues = [], details = {}) {
  const normalizedIssues = Object.freeze(
    issues.map((item) =>
      Object.freeze({
        code: item.code ?? VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
        path: item.path ?? item.resource ?? "$",
        message: item.message ?? item.reason ?? "Validation failed.",
        severity: item.severity ?? "error",
      }),
    ),
  );

  return Object.freeze({
    valid: normalizedIssues.length === 0,
    issues: normalizedIssues,
    ...details,
  });
}

function validateResourceBudget(usage) {
  return validateBasicResourceBudget(usage, {
    previewObjects: BASIC_TOOLS_PREVIEW_CONFIG.maximumPreviewObjects,
    previewVertices: BASIC_TOOLS_PREVIEW_CONFIG.maximumPreviewVertices,
    verticesPerEntity: BASIC_TOOLS_PREVIEW_CONFIG.maximumVerticesPerEntity,
    previewSegments: BASIC_TOOLS_PREVIEW_CONFIG.maximumPreviewSegments,
  });
}

function toWorldPoint(point) {
  return freezeWorldPoint(
    Array.isArray(point) ? { x: point[0], y: point[1], z: point[2] } : point,
  );
}

function createBoundingBox(points) {
  const bounds = createBasicBoundingBox(points);

  return Object.freeze({
    ...bounds,
    min: toWorldPoint(bounds.min),
    max: toWorldPoint(bounds.max),
    center: toWorldPoint(bounds.center),
    size: toWorldPoint(bounds.size),
  });
}

function validateBasicToolsUtilsCompatibility() {
  const report = validateBasicUtilsConfiguration();

  return Object.freeze({
    ...report,
    valid: report.compatible,
  });
}

/* =========================================================
 * VERSION AND IMPLEMENTATION METADATA
 * ======================================================= */

export const CIRCLE_PRIMITIVE_VERSION = "1.0.0";

export const CIRCLE_PRIMITIVE_PHASE = "5.2.5";

export const CIRCLE_PRIMITIVE_TYPE = SKETCH_PRIMITIVE.CIRCLE;

export const CIRCLE_PRIMITIVE_METADATA = Object.freeze({
  name: "JewelCAD Studio Circle Primitive",

  version: CIRCLE_PRIMITIVE_VERSION,

  phase: CIRCLE_PRIMITIVE_PHASE,

  type: CIRCLE_PRIMITIVE_TYPE,

  mode: "preview",

  implementationStatus: "descriptor-foundation",

  coordinateHandedness: "right",

  upAxis: "Y",

  lengthUnit: "mm",

  angleUnit: "rad",

  areaUnit: "mm2",

  descriptorCreationEnabled: true,

  mathematicalUtilitiesEnabled: true,

  previewDescriptorCreationEnabled: true,

  interactiveExecutionEnabled: false,

  primitiveExecutionEnabled: false,

  commandExecutionEnabled: false,

  exactGeometryEnabled: false,

  geometryWorkerEnabled: false,

  projectPersistenceEnabled: false,

  backendIntegrationEnabled: false,

  runtimeVerified: false,
});

/* =========================================================
 * CENTRALIZED CONFIGURATION
 * ======================================================= */

const CIRCLE_CONFIG = BASIC_TOOLS_SKETCH_CONFIG.primitives.circle;

export const CIRCLE_PRIMITIVE_CONFIG = Object.freeze({
  minimumRadius: Math.max(
    CIRCLE_CONFIG.minimumRadius,
    BASIC_TOOLS_NUMERIC_CONFIG.minimumRadius,
  ),

  maximumRadius: Math.min(
    CIRCLE_CONFIG.maximumRadius,
    BASIC_TOOLS_NUMERIC_CONFIG.maximumRadius,
  ),

  defaultRadius: CIRCLE_CONFIG.defaultRadius,

  minimumSegments: CIRCLE_CONFIG.minimumSegments,

  defaultSegments: CIRCLE_CONFIG.defaultSegments,

  maximumSegments: Math.min(
    CIRCLE_CONFIG.maximumSegments,
    BASIC_TOOLS_PREVIEW_CONFIG.maximumPreviewSegments,
    BASIC_TOOLS_PREVIEW_CONFIG.maximumVerticesPerEntity,
    BASIC_TOOLS_SKETCH_CONFIG.maximumPointsPerEntity,
  ),

  maximumCoordinateMagnitude:
    BASIC_TOOLS_NUMERIC_CONFIG.maximumCoordinateMagnitude,

  fullCircleAngle: BASIC_TOOLS_NUMERIC_CONFIG.fullCircleAngle,

  minimumAngle: BASIC_TOOLS_NUMERIC_CONFIG.minimumAngle,

  maximumAngle: BASIC_TOOLS_NUMERIC_CONFIG.maximumAngle,

  linearTolerance: BASIC_TOOLS_TOLERANCES.linear,

  angularTolerance: BASIC_TOOLS_TOLERANCES.angular,

  pointTolerance: BASIC_TOOLS_TOLERANCES.pointEquality,

  collinearityTolerance: BASIC_TOOLS_TOLERANCES.collinearity,

  zeroTolerance: BASIC_TOOLS_TOLERANCES.zeroLength,

  defaultPlane: BASIC_TOOLS_COORDINATES.defaultPlane,

  defaultStartAngle: 0,

  defaultClockwise: false,

  previewTopology: "line-segments",

  maximumDiagnosticIssues: 250,

  allowInteractiveExecution: false,
});

/* =========================================================
 * CONSTANTS
 * ======================================================= */

export const CIRCLE_DESCRIPTOR_KIND = Object.freeze({
  CIRCLE: "sketch-circle-descriptor",

  PREVIEW: "sketch-circle-preview-descriptor",
});

export const CIRCLE_CONSTRUCTION_METHOD = Object.freeze({
  CENTER_RADIUS: "center-radius",

  CENTER_DIAMETER: "center-diameter",

  CENTER_POINT: "center-point",

  THREE_POINTS: "three-points",
});

export const CIRCLE_COORDINATE_SPACE = Object.freeze({
  LOCAL: "local",

  WORLD: "world",
});

export const CIRCLE_ORIENTATION = Object.freeze({
  CLOCKWISE: "clockwise",

  COUNTERCLOCKWISE: "counterclockwise",
});

export const CIRCLE_CARDINAL_POINT = Object.freeze({
  RIGHT: "right",

  TOP: "top",

  LEFT: "left",

  BOTTOM: "bottom",
});

export const CIRCLE_PRIMITIVE_STATUS = Object.freeze({
  VALID: "valid",

  INVALID: "invalid",

  DEGENERATE: "degenerate",

  DISABLED: "disabled",
});

export const CIRCLE_POINT_CLASSIFICATION = Object.freeze({
  INSIDE: "inside",

  ON_CIRCLE: "on-circle",

  OUTSIDE: "outside",
});

export const CIRCLE_CARDINAL_ANGLES = Object.freeze({
  right: 0,

  top: Math.PI / 2,

  left: Math.PI,

  bottom: (3 * Math.PI) / 2,
});

/* =========================================================
 * INTERNAL HELPERS
 * ======================================================= */

const hasOwn = (object, key) =>
  Object.prototype.hasOwnProperty.call(object, key);

const DEFAULT_ORIGIN = Object.freeze({
  ...BASIC_TOOLS_COORDINATES.origin,
});

const TAU = CIRCLE_PRIMITIVE_CONFIG.fullCircleAngle;

function issue(code, path, message) {
  return createValidationIssue(code, path, message);
}

function result(issues = [], details = {}) {
  return createValidationResult(issues, details);
}

function freezePoint(point) {
  return Object.freeze({
    x: point.x === 0 ? 0 : point.x,

    y: point.y === 0 ? 0 : point.y,
  });
}

function freezeWorldPoint(point) {
  return Object.freeze({
    x: point.x === 0 ? 0 : point.x,

    y: point.y === 0 ? 0 : point.y,

    z: point.z === 0 ? 0 : point.z,
  });
}

function isValidTolerance(value) {
  return (
    isFiniteNumber(value) &&
    value >= 0 &&
    value <= CIRCLE_PRIMITIVE_CONFIG.minimumRadius
  );
}

function appendIssues(target, source) {
  const remaining =
    CIRCLE_PRIMITIVE_CONFIG.maximumDiagnosticIssues - target.length;

  if (remaining > 0) {
    target.push(...source.slice(0, remaining));
  }
}

function prefixIssues(issues, prefix) {
  return issues.map((item) =>
    issue(
      item.code,
      item.path ? `${prefix}.${item.path}` : prefix,
      item.message,
    ),
  );
}

function throwValidationError(validation) {
  const error = new TypeError(
    validation.issues.map((item) => `${item.path}: ${item.message}`).join("; "),
  );

  error.code = validation.code;
  error.issues = validation.issues;

  throw error;
}

function compareSerializableValues(a, b) {
  if (Object.is(a, b) || a === b) {
    return true;
  }

  if (Array.isArray(a) || Array.isArray(b)) {
    return (
      Array.isArray(a) &&
      Array.isArray(b) &&
      a.length === b.length &&
      a.every((value, index) => compareSerializableValues(value, b[index]))
    );
  }

  if (!isPlainObject(a) || !isPlainObject(b)) {
    return false;
  }

  const keysA = Object.keys(a);
  const keysB = Object.keys(b);

  return (
    keysA.length === keysB.length &&
    keysA.every(
      (key) => hasOwn(b, key) && compareSerializableValues(a[key], b[key]),
    )
  );
}

function validateInputObject(input, allowedKeys, path = "input") {
  if (!isPlainObject(input)) {
    return result([
      issue(
        VALIDATION_CODE.INVALID_TYPE,
        path,
        "Expected a plain serializable object.",
      ),
    ]);
  }

  const serialization = validateSerializablePayload(input);

  if (!serialization.valid) {
    return result(serialization.issues);
  }

  const issues = [];

  for (const key of Object.keys(input)) {
    if (!allowedKeys.includes(key)) {
      appendIssues(issues, [
        issue(
          VALIDATION_CODE.INVALID_PAYLOAD,
          `${path}.${key}`,
          "Unsupported property.",
        ),
      ]);
    }
  }

  return result(issues);
}

/* =========================================================
 * CENTER POINT NORMALIZATION
 *
 * Accepted formats:
 *
 * [u, v]
 * { x, y }
 * { u, v }
 *
 * Canonical format:
 * { x, y }
 * ======================================================= */

export function normalizeCircleCenter(center) {
  const serialization = validateSerializablePayload(center);

  if (!serialization.valid) {
    return null;
  }

  const normalized = normalizeLinePoint(center);

  if (!normalized) {
    return null;
  }

  return freezePoint(normalized);
}

export function validateCircleCenter(center) {
  const normalized = normalizeCircleCenter(center);

  if (!normalized) {
    return result(
      [
        issue(
          VALIDATION_CODE.INVALID_VECTOR,
          "center",
          "Circle center must contain two finite bounded coordinates.",
        ),
      ],
      { center: null },
    );
  }

  return result([], {
    center: normalized,
  });
}

/* =========================================================
 * RADIUS VALIDATION
 * ======================================================= */

export function validateCircleRadius(radius) {
  if (!isFiniteNumber(radius)) {
    return result([
      issue(
        VALIDATION_CODE.INVALID_NUMBER,
        "radius",
        "Radius must be a finite number.",
      ),
    ]);
  }

  if (
    radius < CIRCLE_PRIMITIVE_CONFIG.minimumRadius ||
    radius > CIRCLE_PRIMITIVE_CONFIG.maximumRadius
  ) {
    return result([
      issue(
        VALIDATION_CODE.OUT_OF_RANGE,
        "radius",
        `Radius must be between ${CIRCLE_PRIMITIVE_CONFIG.minimumRadius} and ${CIRCLE_PRIMITIVE_CONFIG.maximumRadius} mm.`,
      ),
    ]);
  }

  return result([], { radius });
}

export function isValidCircleRadius(radius) {
  return validateCircleRadius(radius).valid;
}

/* =========================================================
 * DIAMETER VALIDATION AND CONVERSION
 * ======================================================= */

export function validateCircleDiameter(diameter) {
  if (!isFiniteNumber(diameter)) {
    return result([
      issue(
        VALIDATION_CODE.INVALID_NUMBER,
        "diameter",
        "Diameter must be a finite number.",
      ),
    ]);
  }

  const validation = validateCircleRadius(diameter / 2);

  if (!validation.valid) {
    return result([
      issue(
        VALIDATION_CODE.OUT_OF_RANGE,
        "diameter",
        `Diameter must be between ${CIRCLE_PRIMITIVE_CONFIG.minimumRadius * 2} and ${CIRCLE_PRIMITIVE_CONFIG.maximumRadius * 2} mm.`,
      ),
    ]);
  }

  return result([], {
    diameter,

    radius: diameter / 2,
  });
}

export function circleRadiusToDiameter(radius) {
  return isValidCircleRadius(radius) ? radius * 2 : null;
}

export function circleDiameterToRadius(diameter) {
  const validation = validateCircleDiameter(diameter);

  return validation.valid ? validation.radius : null;
}

/* =========================================================
 * ANGULAR VALIDATION
 * ======================================================= */

export function validateCircleAngle(angle) {
  if (!isFiniteNumber(angle)) {
    return result([
      issue(
        VALIDATION_CODE.INVALID_NUMBER,
        "angle",
        "Angle must be a finite number in radians.",
      ),
    ]);
  }

  if (
    angle < CIRCLE_PRIMITIVE_CONFIG.minimumAngle ||
    angle > CIRCLE_PRIMITIVE_CONFIG.maximumAngle
  ) {
    return result([
      issue(
        VALIDATION_CODE.OUT_OF_RANGE,
        "angle",
        "Angle is outside the supported range.",
      ),
    ]);
  }

  return result([], {
    angle,

    normalizedAngle: normalizeAngle(angle),
  });
}

/* =========================================================
 * BASIC DIMENSIONAL CALCULATIONS
 * ======================================================= */

export function calculateCircleCircumference(radius) {
  if (!isValidCircleRadius(radius)) {
    return null;
  }

  return TAU * radius;
}

export function calculateCircleArea(radius) {
  if (!isValidCircleRadius(radius)) {
    return null;
  }

  return Math.PI * radius * radius;
}

export function calculateCircleCurvature(radius) {
  if (!isValidCircleRadius(radius)) {
    return null;
  }

  return 1 / radius;
}

export function calculateCircleDimensions(radius) {
  if (!isValidCircleRadius(radius)) {
    return null;
  }

  const circumference = calculateCircleCircumference(radius);

  return Object.freeze({
    radius,

    diameter: radius * 2,

    circumference,

    perimeter: circumference,

    area: calculateCircleArea(radius),

    curvature: calculateCircleCurvature(radius),

    lengthUnit: "mm",

    areaUnit: "mm2",

    curvatureUnit: "1/mm",

    angleUnit: "rad",

    sweepAngle: TAU,

    closed: true,
  });
}

/* =========================================================
 * LOCAL BOUNDING BOX
 *
 * Analytic bounds are independent of preview resolution.
 * ======================================================= */

export function calculateCircleBoundingBox2D(center, radius) {
  const point = normalizeCircleCenter(center);

  if (!point || !isValidCircleRadius(radius)) {
    return null;
  }

  const min = freezePoint({
    x: point.x - radius,

    y: point.y - radius,
  });

  const max = freezePoint({
    x: point.x + radius,

    y: point.y + radius,
  });

  const limit = CIRCLE_PRIMITIVE_CONFIG.maximumCoordinateMagnitude;

  if (
    Math.abs(min.x) > limit ||
    Math.abs(min.y) > limit ||
    Math.abs(max.x) > limit ||
    Math.abs(max.y) > limit
  ) {
    return null;
  }

  const diameter = radius * 2;

  return Object.freeze({
    min,

    max,

    size: freezePoint({
      x: diameter,

      y: diameter,
    }),

    center: point,

    width: diameter,

    height: diameter,
  });
}

/* =========================================================
 * CIRCLE GEOMETRY VALIDATION
 * ======================================================= */

export function validateCircleGeometry(center, radius) {
  const centerValidation = validateCircleCenter(center);

  const radiusValidation = validateCircleRadius(radius);

  const issues = [];

  appendIssues(issues, centerValidation.issues);
  appendIssues(issues, radiusValidation.issues);

  if (issues.length > 0) {
    return result(issues, {
      center: null,

      radius: null,

      bounds: null,
    });
  }

  const bounds = calculateCircleBoundingBox2D(centerValidation.center, radius);

  if (!bounds) {
    return result(
      [
        issue(
          VALIDATION_CODE.OUT_OF_RANGE,
          "bounds",
          "Circle extends beyond the supported coordinate limits.",
        ),
      ],
      {
        center: null,

        radius: null,

        bounds: null,
      },
    );
  }

  return result([], {
    center: centerValidation.center,

    radius,

    bounds,
  });
}

export function isDegenerateCircle(center, radius) {
  return !validateCircleGeometry(center, radius).valid;
}

/* =========================================================
 * CENTER-AND-POINT CONSTRUCTION
 * ======================================================= */

export function calculateCircleRadiusFromPoint(center, point) {
  const normalizedCenter = normalizeCircleCenter(center);

  const normalizedPoint = normalizeCircleCenter(point);

  if (!normalizedCenter || !normalizedPoint) {
    return null;
  }

  const radius = calculateLineLength(normalizedCenter, normalizedPoint);

  if (!validateCircleGeometry(normalizedCenter, radius).valid) {
    return null;
  }

  return radius;
}

export function validateCircleCenterAndPoint(center, point) {
  const normalizedCenter = normalizeCircleCenter(center);

  const normalizedPoint = normalizeCircleCenter(point);

  if (!normalizedCenter || !normalizedPoint) {
    return result([
      issue(
        VALIDATION_CODE.INVALID_VECTOR,
        "points",
        "Center and circumference point must be valid coordinates.",
      ),
    ]);
  }

  const radius = calculateLineLength(normalizedCenter, normalizedPoint);

  const validation = validateCircleGeometry(normalizedCenter, radius);

  if (!validation.valid) {
    return result(validation.issues);
  }

  return result([], {
    center: normalizedCenter,

    point: normalizedPoint,

    radius,
  });
}

/* =========================================================
 * THREE-POINT INPUT VALIDATION
 *
 * Rejects:
 * - Invalid coordinates
 * - Duplicate points
 * - Near-duplicate points
 * - Collinear points
 * - Near-collinear points
 * ======================================================= */

export function validateCircleThreePoints(first, second, third) {
  const points = [
    normalizeCircleCenter(first),
    normalizeCircleCenter(second),
    normalizeCircleCenter(third),
  ];

  const issues = [];

  points.forEach((point, index) => {
    if (!point) {
      issues.push(
        issue(
          VALIDATION_CODE.INVALID_VECTOR,
          `points[${index}]`,
          "Invalid circle construction point.",
        ),
      );
    }
  });

  if (issues.length > 0) {
    return result(issues);
  }

  const [a, b, c] = points;

  const ab = calculateLineLength(a, b);
  const bc = calculateLineLength(b, c);
  const ca = calculateLineLength(c, a);

  const distances = [ab, bc, ca];

  if (
    distances.some(
      (distance) =>
        !isFiniteNumber(distance) ||
        distance <= CIRCLE_PRIMITIVE_CONFIG.pointTolerance,
    )
  ) {
    return result([
      issue(
        VALIDATION_CODE.DUPLICATE_POINT,
        "points",
        "Three-point circle construction requires distinct points.",
      ),
    ]);
  }

  const bx = b.x - a.x;
  const by = b.y - a.y;

  const cx = c.x - a.x;
  const cy = c.y - a.y;

  const cross = bx * cy - by * cx;

  const maximumEdgeLength = Math.max(ab, bc, ca);

  const minimumAltitude = Math.abs(cross) / maximumEdgeLength;

  const relativeCross =
    Math.abs(cross) / (maximumEdgeLength * maximumEdgeLength);

  if (
    !isFiniteNumber(minimumAltitude) ||
    minimumAltitude <= CIRCLE_PRIMITIVE_CONFIG.collinearityTolerance ||
    relativeCross <= CIRCLE_PRIMITIVE_CONFIG.angularTolerance
  ) {
    return result([
      issue(
        VALIDATION_CODE.DEGENERATE_GEOMETRY,
        "points",
        "Circle construction points are collinear or numerically near-collinear.",
      ),
    ]);
  }

  return result([], {
    points: Object.freeze(points),

    distances: Object.freeze(distances),

    signedDoubleArea: cross,

    minimumAltitude,

    relativeCross,

    maximumEdgeLength,
  });
}

/* =========================================================
 * THREE-POINT CIRCUMCIRCLE CALCULATION
 *
 * Uses translated coordinates to reduce cancellation
 * caused by large absolute world coordinates.
 *
 * This is floating-point preview mathematics.
 * ======================================================= */

export function tryCalculateCircleFromThreePoints(first, second, third) {
  const validation = validateCircleThreePoints(first, second, third);

  if (!validation.valid) {
    return result(validation.issues, {
      circle: null,
    });
  }

  const [a, b, c] = validation.points;

  const scale = validation.maximumEdgeLength;

  const bx = (b.x - a.x) / scale;
  const by = (b.y - a.y) / scale;

  const cx = (c.x - a.x) / scale;
  const cy = (c.y - a.y) / scale;

  const denominator = 2 * (bx * cy - by * cx);

  if (
    !isFiniteNumber(denominator) ||
    Math.abs(denominator) <= CIRCLE_PRIMITIVE_CONFIG.zeroTolerance
  ) {
    return result(
      [
        issue(
          VALIDATION_CODE.DEGENERATE_GEOMETRY,
          "points",
          "Circumcircle calculation is numerically unstable.",
        ),
      ],
      { circle: null },
    );
  }

  const bSquared = bx * bx + by * by;

  const cSquared = cx * cx + cy * cy;

  const ux = (cy * bSquared - by * cSquared) / denominator;

  const uy = (bx * cSquared - cx * bSquared) / denominator;

  const center = normalizeCircleCenter({
    x: a.x + ux * scale,

    y: a.y + uy * scale,
  });

  if (!center) {
    return result(
      [
        issue(
          VALIDATION_CODE.OUT_OF_RANGE,
          "center",
          "Calculated circumcenter exceeds supported limits.",
        ),
      ],
      { circle: null },
    );
  }

  const radius = calculateLineLength(center, a);

  const geometry = validateCircleGeometry(center, radius);

  if (!geometry.valid) {
    return result(geometry.issues, {
      circle: null,
    });
  }

  const residuals = validation.points.map((point) =>
    Math.abs(calculateLineLength(center, point) - radius),
  );

  const maximumResidual = Math.max(...residuals);

  const residualTolerance = Math.max(
    CIRCLE_PRIMITIVE_CONFIG.linearTolerance,
    Number.EPSILON * CIRCLE_PRIMITIVE_CONFIG.maximumCoordinateMagnitude * 64,
  );

  if (!isFiniteNumber(maximumResidual) || maximumResidual > residualTolerance) {
    return result(
      [
        issue(
          VALIDATION_CODE.DEGENERATE_GEOMETRY,
          "points",
          "Calculated circle does not satisfy the construction-point tolerance.",
        ),
      ],
      { circle: null },
    );
  }

  return result([], {
    circle: Object.freeze({
      center,

      radius,

      diameter: radius * 2,

      constructionPoints: validation.points,

      residuals: Object.freeze(residuals),

      maximumResidual,

      residualTolerance,
    }),
  });
}

export function calculateCircleFromThreePoints(first, second, third) {
  const calculation = tryCalculateCircleFromThreePoints(first, second, third);

  return calculation.valid ? calculation.circle : null;
}

/* =========================================================
 * ANGULAR POINT SAMPLING
 * ======================================================= */

function pointAtAngleUnchecked(center, radius, angle) {
  let cosine = Math.cos(angle);
  let sine = Math.sin(angle);

  // Stabilize exact cardinal-axis values.

  if (Math.abs(cosine) <= Number.EPSILON * 8) {
    cosine = 0;
  }

  if (Math.abs(sine) <= Number.EPSILON * 8) {
    sine = 0;
  }

  return freezePoint({
    x: center.x + radius * cosine,

    y: center.y + radius * sine,
  });
}

export function calculateCirclePointAtAngle(center, radius, angle) {
  const geometry = validateCircleGeometry(center, radius);

  const angularValidation = validateCircleAngle(angle);

  if (!geometry.valid || !angularValidation.valid) {
    return null;
  }

  return pointAtAngleUnchecked(
    geometry.center,
    radius,
    angularValidation.normalizedAngle,
  );
}

export function calculateCirclePointAtFraction(
  center,
  radius,
  fraction,
  clockwise = false,
) {
  if (
    !isFiniteNumber(fraction) ||
    fraction < 0 ||
    fraction > 1 ||
    typeof clockwise !== "boolean"
  ) {
    return null;
  }

  const angle = fraction * TAU * (clockwise ? -1 : 1);

  return calculateCirclePointAtAngle(center, radius, angle);
}

export function calculateCirclePointAtDistance(
  center,
  radius,
  distance,
  clockwise = false,
) {
  const circumference = calculateCircleCircumference(radius);

  if (
    circumference === null ||
    !isFiniteNumber(distance) ||
    distance < 0 ||
    distance > circumference
  ) {
    return null;
  }

  return calculateCirclePointAtFraction(
    center,
    radius,
    distance / circumference,
    clockwise,
  );
}

/* =========================================================
 * CARDINAL POINTS
 *
 * Local positive U = right.
 * Local positive V = top.
 * ======================================================= */

export function calculateCircleCardinalPoints(center, radius) {
  const validation = validateCircleGeometry(center, radius);

  if (!validation.valid) {
    return null;
  }

  const point = validation.center;

  return Object.freeze({
    right: freezePoint({
      x: point.x + radius,

      y: point.y,
    }),

    top: freezePoint({
      x: point.x,

      y: point.y + radius,
    }),

    left: freezePoint({
      x: point.x - radius,

      y: point.y,
    }),

    bottom: freezePoint({
      x: point.x,

      y: point.y - radius,
    }),
  });
}

/* =========================================================
 * RADIAL DIRECTION AND TANGENT
 * ======================================================= */

export function calculateCircleRadialDirection(angle) {
  const validation = validateCircleAngle(angle);

  if (!validation.valid) {
    return null;
  }

  return pointAtAngleUnchecked({ x: 0, y: 0 }, 1, validation.normalizedAngle);
}

export function calculateCircleTangentDirection(angle, clockwise = false) {
  if (typeof clockwise !== "boolean") {
    return null;
  }

  const radial = calculateCircleRadialDirection(angle);

  if (!radial) {
    return null;
  }

  return freezePoint(
    clockwise
      ? {
          x: radial.y,

          y: -radial.x,
        }
      : {
          x: -radial.y,

          y: radial.x,
        },
  );
}

/* =========================================================
 * POINT ANGLE AND DISTANCE QUERIES
 * ======================================================= */

export function calculateCirclePointAngle(center, point) {
  const normalizedCenter = normalizeCircleCenter(center);

  const normalizedPoint = normalizeCircleCenter(point);

  if (!normalizedCenter || !normalizedPoint) {
    return null;
  }

  const dx = normalizedPoint.x - normalizedCenter.x;

  const dy = normalizedPoint.y - normalizedCenter.y;

  if (Math.hypot(dx, dy) <= CIRCLE_PRIMITIVE_CONFIG.zeroTolerance) {
    return null;
  }

  return normalizeAngle(Math.atan2(dy, dx));
}

export function calculateCircleSignedDistance(center, radius, point) {
  const geometry = validateCircleGeometry(center, radius);

  const target = normalizeCircleCenter(point);

  if (!geometry.valid || !target) {
    return null;
  }

  return calculateLineLength(geometry.center, target) - radius;
}

export function classifyPointRelativeToCircle(
  center,
  radius,
  point,
  tolerance = CIRCLE_PRIMITIVE_CONFIG.linearTolerance,
) {
  if (!isValidTolerance(tolerance)) {
    return null;
  }

  const distance = calculateCircleSignedDistance(center, radius, point);

  if (distance === null) {
    return null;
  }

  if (Math.abs(distance) <= tolerance) {
    return CIRCLE_POINT_CLASSIFICATION.ON_CIRCLE;
  }

  return distance < 0
    ? CIRCLE_POINT_CLASSIFICATION.INSIDE
    : CIRCLE_POINT_CLASSIFICATION.OUTSIDE;
}

export function isPointOnCircle(
  center,
  radius,
  point,
  tolerance = CIRCLE_PRIMITIVE_CONFIG.linearTolerance,
) {
  return (
    classifyPointRelativeToCircle(center, radius, point, tolerance) ===
    CIRCLE_POINT_CLASSIFICATION.ON_CIRCLE
  );
}

/* =========================================================
 * CLOSEST POINT ON CIRCLE
 *
 * The center has infinitely many equally close points.
 * Return the positive U cardinal point deterministically.
 * ======================================================= */

export function calculateClosestPointOnCircle(center, radius, point) {
  const geometry = validateCircleGeometry(center, radius);

  const target = normalizeCircleCenter(point);

  if (!geometry.valid || !target) {
    return null;
  }

  const centerDistance = calculateLineLength(geometry.center, target);

  const nonUnique = centerDistance <= CIRCLE_PRIMITIVE_CONFIG.zeroTolerance;

  const angle = nonUnique
    ? 0
    : calculateCirclePointAngle(geometry.center, target);

  if (angle === null) {
    return null;
  }

  const closest = pointAtAngleUnchecked(geometry.center, radius, angle);

  return Object.freeze({
    point: closest,

    angle,

    distance: calculateLineLength(closest, target),

    centerDistance,

    unique: !nonUnique,
  });
}

/* =========================================================
 * CONSTRUCTION-PLANE COORDINATE CONVERSION
 *
 * XY: U = +X, V = +Y, N = +Z
 * XZ: U = +X, V = -Z, N = +Y
 * YZ: U = +Y, V = +Z, N = +X
 * ======================================================= */

export function circleLocalToWorld(
  point,
  plane = CIRCLE_PRIMITIVE_CONFIG.defaultPlane,
  origin = DEFAULT_ORIGIN,
) {
  const normalizedPoint = normalizeCircleCenter(point);

  const normalizedOrigin = normalizeLineOrigin(origin);

  if (!normalizedPoint || !normalizedOrigin || !isConstructionPlane(plane)) {
    return null;
  }

  const converted = lineLocalToWorld(normalizedPoint, plane, normalizedOrigin);

  return converted ? freezeWorldPoint(converted) : null;
}

export function circleWorldToLocal(
  point,
  plane = CIRCLE_PRIMITIVE_CONFIG.defaultPlane,
  origin = DEFAULT_ORIGIN,
  options = {},
) {
  const validation = validateInputObject(
    options,
    ["project", "tolerance"],
    "options",
  );

  const pointSerialization = validateSerializablePayload(point);

  const normalizedOrigin = normalizeLineOrigin(origin);

  if (
    !validation.valid ||
    !pointSerialization.valid ||
    !normalizedOrigin ||
    !isConstructionPlane(plane)
  ) {
    return null;
  }

  const project = hasOwn(options, "project") ? options.project : false;

  const tolerance = hasOwn(options, "tolerance")
    ? options.tolerance
    : CIRCLE_PRIMITIVE_CONFIG.linearTolerance;

  if (typeof project !== "boolean" || !isValidTolerance(tolerance)) {
    return null;
  }

  const converted = lineWorldToLocal(point, plane, normalizedOrigin, {
    project,

    tolerance,
  });

  return converted ? freezePoint(converted) : null;
}

export function calculateCircleWorldPointAtAngle(
  center,
  radius,
  angle,
  plane = CIRCLE_PRIMITIVE_CONFIG.defaultPlane,
  origin = DEFAULT_ORIGIN,
) {
  const point = calculateCirclePointAtAngle(center, radius, angle);

  return point ? circleLocalToWorld(point, plane, origin) : null;
}

export function calculateCircleWorldCardinalPoints(
  center,
  radius,
  plane = CIRCLE_PRIMITIVE_CONFIG.defaultPlane,
  origin = DEFAULT_ORIGIN,
) {
  const cardinal = calculateCircleCardinalPoints(center, radius);

  if (!cardinal) {
    return null;
  }

  const converted = {};

  for (const key of Object.keys(cardinal)) {
    const point = circleLocalToWorld(cardinal[key], plane, origin);

    if (!point) {
      return null;
    }

    converted[key] = point;
  }

  return Object.freeze(converted);
}

/* =========================================================
 * ANALYTIC WORLD BOUNDING BOX
 *
 * The supported construction planes are axis-aligned.
 * Their four cardinal points provide exact mathematical
 * AABB extrema, independent of tessellation.
 * ======================================================= */

export function calculateCircleBoundingBox3D(
  center,
  radius,
  plane = CIRCLE_PRIMITIVE_CONFIG.defaultPlane,
  origin = DEFAULT_ORIGIN,
) {
  const cardinal = calculateCircleWorldCardinalPoints(
    center,
    radius,
    plane,
    origin,
  );

  if (!cardinal) {
    return null;
  }

  return createBoundingBox(Object.values(cardinal));
}

/* =========================================================
 * WORLD-SPACE GEOMETRY VALIDATION
 * ======================================================= */

export function validateCircleWorldGeometry(
  center,
  radius,
  plane = CIRCLE_PRIMITIVE_CONFIG.defaultPlane,
  origin = DEFAULT_ORIGIN,
) {
  const geometry = validateCircleGeometry(center, radius);

  if (!geometry.valid) {
    return result(geometry.issues);
  }

  if (!isConstructionPlane(plane)) {
    return result([
      issue(
        VALIDATION_CODE.UNSUPPORTED_PLANE,
        "plane",
        "Unsupported construction plane.",
      ),
    ]);
  }

  const normalizedOrigin = normalizeLineOrigin(origin);

  if (!normalizedOrigin) {
    return result([
      issue(
        VALIDATION_CODE.INVALID_VECTOR,
        "origin",
        "Invalid construction-plane origin.",
      ),
    ]);
  }

  const worldCenter = circleLocalToWorld(
    geometry.center,
    plane,
    normalizedOrigin,
  );

  const cardinal = calculateCircleWorldCardinalPoints(
    geometry.center,
    radius,
    plane,
    normalizedOrigin,
  );

  if (!worldCenter || !cardinal) {
    return result([
      issue(
        VALIDATION_CODE.OUT_OF_RANGE,
        "worldCoordinates",
        "Circle exceeds supported world-coordinate limits.",
      ),
    ]);
  }

  const bounds = createBoundingBox(Object.values(cardinal));

  if (!bounds) {
    return result([
      issue(
        VALIDATION_CODE.INVALID_VECTOR,
        "bounds",
        "Unable to calculate world bounding box.",
      ),
    ]);
  }

  const limit = CIRCLE_PRIMITIVE_CONFIG.maximumCoordinateMagnitude;

  const values = [
    bounds.min.x,
    bounds.min.y,
    bounds.min.z,
    bounds.max.x,
    bounds.max.y,
    bounds.max.z,
  ];

  if (
    values.some((value) => !isFiniteNumber(value) || Math.abs(value) > limit)
  ) {
    return result([
      issue(
        VALIDATION_CODE.OUT_OF_RANGE,
        "bounds",
        "Circle world bounds exceed supported limits.",
      ),
    ]);
  }

  return result([], {
    center: worldCenter,

    cardinal,

    bounds,

    origin: freezeWorldPoint(normalizedOrigin),
  });
}

/* =========================================================
 * PREVIEW SEGMENT VALIDATION
 * ======================================================= */

export function validateCircleSegmentCount(
  segments = CIRCLE_PRIMITIVE_CONFIG.defaultSegments,
) {
  if (!Number.isSafeInteger(segments)) {
    return result([
      issue(
        VALIDATION_CODE.INVALID_NUMBER,
        "segments",
        "Preview segment count must be a safe integer.",
      ),
    ]);
  }

  if (
    segments < CIRCLE_PRIMITIVE_CONFIG.minimumSegments ||
    segments > CIRCLE_PRIMITIVE_CONFIG.maximumSegments
  ) {
    return result([
      issue(
        VALIDATION_CODE.OUT_OF_RANGE,
        "segments",
        `Circle preview requires between ${CIRCLE_PRIMITIVE_CONFIG.minimumSegments} and ${CIRCLE_PRIMITIVE_CONFIG.maximumSegments} segments.`,
      ),
    ]);
  }

  return result([], {
    segments,

    vertexCount: segments,

    indexCount: segments * 2,
  });
}

/* =========================================================
 * PREVIEW APPROXIMATION ERROR
 *
 * Sagitta is the maximum radial deviation between
 * an inscribed polygon segment and the true circle.
 *
 * Not a manufacturing tolerance.
 * ======================================================= */

export function calculateCirclePreviewChordLength(
  radius,
  segments = CIRCLE_PRIMITIVE_CONFIG.defaultSegments,
) {
  if (
    !isValidCircleRadius(radius) ||
    !validateCircleSegmentCount(segments).valid
  ) {
    return null;
  }

  return 2 * radius * Math.sin(Math.PI / segments);
}

export function calculateCirclePreviewSagitta(
  radius,
  segments = CIRCLE_PRIMITIVE_CONFIG.defaultSegments,
) {
  if (
    !isValidCircleRadius(radius) ||
    !validateCircleSegmentCount(segments).valid
  ) {
    return null;
  }

  // Stable equivalent of r * (1 - cos(pi / n)).

  const sine = Math.sin(Math.PI / (2 * segments));

  return 2 * radius * sine * sine;
}

export function calculateCirclePreviewPerimeter(
  radius,
  segments = CIRCLE_PRIMITIVE_CONFIG.defaultSegments,
) {
  const chord = calculateCirclePreviewChordLength(radius, segments);

  return chord === null ? null : chord * segments;
}

export function calculateCirclePreviewArea(
  radius,
  segments = CIRCLE_PRIMITIVE_CONFIG.defaultSegments,
) {
  if (
    !isValidCircleRadius(radius) ||
    !validateCircleSegmentCount(segments).valid
  ) {
    return null;
  }

  return (segments / 2) * radius * radius * Math.sin(TAU / segments);
}

/* =========================================================
 * SEGMENT COUNT FOR REQUESTED PREVIEW DEVIATION
 *
 * Never silently claims an unsupported accuracy.
 * ======================================================= */

export function calculateCircleRequiredSegments(radius, maximumDeviation) {
  if (
    !isValidCircleRadius(radius) ||
    !isFiniteNumber(maximumDeviation) ||
    maximumDeviation <= 0
  ) {
    return result([
      issue(
        VALIDATION_CODE.OUT_OF_RANGE,
        "maximumDeviation",
        "Expected a valid radius and positive preview deviation.",
      ),
    ]);
  }

  const minimum = CIRCLE_PRIMITIVE_CONFIG.minimumSegments;

  const maximum = CIRCLE_PRIMITIVE_CONFIG.maximumSegments;

  const bestAvailableDeviation = calculateCirclePreviewSagitta(radius, maximum);

  if (maximumDeviation < bestAvailableDeviation) {
    return result(
      [
        issue(
          VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
          "segments",
          "Requested preview accuracy exceeds the segment budget.",
        ),
      ],
      {
        segments: null,

        maximumSegments: maximum,

        bestAvailableDeviation,
      },
    );
  }

  let lower = minimum;
  let upper = maximum;

  // Monotonic binary search for the smallest valid count.

  while (lower < upper) {
    const middle = Math.floor((lower + upper) / 2);

    const deviation = calculateCirclePreviewSagitta(radius, middle);

    if (deviation <= maximumDeviation) {
      upper = middle;
    } else {
      lower = middle + 1;
    }
  }

  return result([], {
    segments: lower,

    requestedDeviation: maximumDeviation,

    actualDeviation: calculateCirclePreviewSagitta(radius, lower),

    manufacturingValidated: false,
  });
}

/* =========================================================
 * PREVIEW RESOURCE-BUDGET VALIDATION
 *
 * Reuses the polyline indexed-topology resource contract.
 * Does not apply polyline minimum-segment-length rules
 * to circle tessellation chords.
 * ======================================================= */

export function validateCirclePreviewResourceBudget(
  segments = CIRCLE_PRIMITIVE_CONFIG.defaultSegments,
  existingResources = {},
) {
  const segmentValidation = validateCircleSegmentCount(segments);

  if (!segmentValidation.valid) {
    return result(segmentValidation.issues);
  }

  const polylineBudget = validatePolylinePreviewResourceBudget(
    segments,
    true,
    existingResources,
  );

  if (!polylineBudget.valid) {
    return result(polylineBudget.issues);
  }

  const resourceValidation = validateResourceBudget(polylineBudget.resources);

  if (!resourceValidation.valid) {
    return result(resourceValidation.issues);
  }

  return result([], {
    resources: polylineBudget.resources,

    requiredResources: polylineBudget.requiredResources,

    vertexCount: segments,

    segmentCount: segments,

    indexCount: segments * 2,
  });
}

/* =========================================================
 * SAMPLING OPTIONS
 * ======================================================= */

export function normalizeCircleSamplingOptions(options = {}) {
  const validation = validateInputObject(
    options,
    ["segments", "startAngle", "clockwise"],
    "options",
  );

  if (!validation.valid) {
    return result(validation.issues, {
      options: null,
    });
  }

  const segments = hasOwn(options, "segments")
    ? options.segments
    : CIRCLE_PRIMITIVE_CONFIG.defaultSegments;

  const startAngle = hasOwn(options, "startAngle")
    ? options.startAngle
    : CIRCLE_PRIMITIVE_CONFIG.defaultStartAngle;

  const clockwise = hasOwn(options, "clockwise")
    ? options.clockwise
    : CIRCLE_PRIMITIVE_CONFIG.defaultClockwise;

  const issues = [];

  const segmentValidation = validateCircleSegmentCount(segments);

  appendIssues(issues, segmentValidation.issues);

  const angleValidation = validateCircleAngle(startAngle);

  appendIssues(issues, prefixIssues(angleValidation.issues, "startAngle"));

  if (typeof clockwise !== "boolean") {
    appendIssues(issues, [
      issue(
        VALIDATION_CODE.INVALID_TYPE,
        "clockwise",
        "Clockwise flag must be boolean.",
      ),
    ]);
  }

  if (issues.length > 0) {
    return result(issues, {
      options: null,
    });
  }

  return result([], {
    options: Object.freeze({
      segments,

      startAngle: angleValidation.normalizedAngle,

      clockwise,

      orientation: clockwise
        ? CIRCLE_ORIENTATION.CLOCKWISE
        : CIRCLE_ORIENTATION.COUNTERCLOCKWISE,
    }),
  });
}

/* =========================================================
 * SERIALIZABLE LOCAL CIRCLE SAMPLES
 *
 * N vertices for N closed segments.
 * No duplicated closing vertex.
 * ======================================================= */

export function sampleCirclePoints(center, radius, options = {}) {
  const geometry = validateCircleGeometry(center, radius);

  if (!geometry.valid) {
    return null;
  }

  const validation = normalizeCircleSamplingOptions(options);

  if (!validation.valid) {
    return null;
  }

  const { segments, startAngle, clockwise } = validation.options;

  const direction = clockwise ? -1 : 1;

  const step = TAU / segments;

  const points = [];

  for (let index = 0; index < segments; index += 1) {
    const angle = startAngle + direction * step * index;

    points.push(pointAtAngleUnchecked(geometry.center, radius, angle));
  }

  return Object.freeze(points);
}

export function sampleCircleWorldPoints(
  center,
  radius,
  plane = CIRCLE_PRIMITIVE_CONFIG.defaultPlane,
  origin = DEFAULT_ORIGIN,
  options = {},
) {
  const geometry = validateCircleWorldGeometry(center, radius, plane, origin);

  if (!geometry.valid) {
    return null;
  }

  const points = sampleCirclePoints(center, radius, options);

  if (!points) {
    return null;
  }

  const worldPoints = [];

  for (const point of points) {
    const converted = circleLocalToWorld(point, plane, origin);

    if (!converted) {
      return null;
    }

    worldPoints.push(converted);
  }

  return Object.freeze(worldPoints);
}

/* =========================================================
 * PREVIEW INDICES
 * ======================================================= */

export function createCirclePreviewIndices(
  segments = CIRCLE_PRIMITIVE_CONFIG.defaultSegments,
) {
  if (!validateCircleSegmentCount(segments).valid) {
    return null;
  }

  return createPolylinePreviewIndices(segments, true);
}

/* =========================================================
 * CANONICAL PARAMETER NORMALIZATION
 * ======================================================= */

const COMMON_INPUT_KEYS = Object.freeze([
  "id",
  "sketchId",
  "center",
  "plane",
  "origin",
  "construction",
]);

export function normalizeCircleParameters(input) {
  const validation = validateInputObject(input, [
    ...COMMON_INPUT_KEYS,
    "radius",
  ]);

  if (!validation.valid) {
    return result(validation.issues, {
      parameters: null,
    });
  }

  const issues = [];

  if (!isValidLineIdentifier(input.id)) {
    appendIssues(issues, [
      issue(
        VALIDATION_CODE.INVALID_IDENTIFIER,
        "id",
        "A valid circle identifier is required.",
      ),
    ]);
  }

  if (hasOwn(input, "sketchId") && !isValidLineIdentifier(input.sketchId)) {
    appendIssues(issues, [
      issue(
        VALIDATION_CODE.INVALID_IDENTIFIER,
        "sketchId",
        "Invalid sketch identifier.",
      ),
    ]);
  }

  const plane = hasOwn(input, "plane")
    ? input.plane
    : CIRCLE_PRIMITIVE_CONFIG.defaultPlane;

  const origin = normalizeLineOrigin(
    hasOwn(input, "origin") ? input.origin : DEFAULT_ORIGIN,
  );

  const construction = hasOwn(input, "construction")
    ? input.construction
    : false;

  if (!isConstructionPlane(plane)) {
    appendIssues(issues, [
      issue(
        VALIDATION_CODE.UNSUPPORTED_PLANE,
        "plane",
        "Unsupported construction plane.",
      ),
    ]);
  }

  if (!origin) {
    appendIssues(issues, [
      issue(
        VALIDATION_CODE.INVALID_VECTOR,
        "origin",
        "Invalid construction-plane origin.",
      ),
    ]);
  }

  if (typeof construction !== "boolean") {
    appendIssues(issues, [
      issue(
        VALIDATION_CODE.INVALID_TYPE,
        "construction",
        "Construction flag must be boolean.",
      ),
    ]);
  }

  const geometry = validateCircleGeometry(input.center, input.radius);

  appendIssues(issues, geometry.issues);

  if (issues.length > 0) {
    return result(issues, {
      parameters: null,
    });
  }

  const worldGeometry = validateCircleWorldGeometry(
    geometry.center,
    geometry.radius,
    plane,
    origin,
  );

  if (!worldGeometry.valid) {
    return result(worldGeometry.issues, {
      parameters: null,
    });
  }

  return result([], {
    parameters: Object.freeze({
      id: input.id,

      sketchId: input.sketchId ?? null,

      type: CIRCLE_PRIMITIVE_TYPE,

      center: geometry.center,

      radius: geometry.radius,

      plane,

      origin: freezeWorldPoint(origin),

      construction,
    }),

    geometry,

    worldGeometry,
  });
}

/* =========================================================
 * IMMUTABLE CIRCLE DESCRIPTOR FACTORY
 *
 * All construction methods converge on this factory.
 * No command execution or workspace mutations.
 * ======================================================= */

export function tryCreateCircle(input) {
  const validation = normalizeCircleParameters(input);

  if (!validation.valid) {
    return result(validation.issues, {
      circle: null,
    });
  }

  const parameters = validation.parameters;

  const dimensions = calculateCircleDimensions(parameters.radius);

  const cardinal = calculateCircleCardinalPoints(
    parameters.center,
    parameters.radius,
  );

  if (!dimensions || !cardinal) {
    return result(
      [
        issue(
          VALIDATION_CODE.INVALID_PAYLOAD,
          "circle",
          "Unable to calculate derived circle geometry.",
        ),
      ],
      { circle: null },
    );
  }

  const circle = Object.freeze({
    kind: CIRCLE_DESCRIPTOR_KIND.CIRCLE,

    version: CIRCLE_PRIMITIVE_VERSION,

    id: parameters.id,

    sketchId: parameters.sketchId,

    type: CIRCLE_PRIMITIVE_TYPE,

    mode: "preview",

    status: CIRCLE_PRIMITIVE_STATUS.VALID,

    plane: parameters.plane,

    origin: parameters.origin,

    construction: parameters.construction,

    coordinates: Object.freeze({
      handedness: "right",

      upAxis: "Y",

      lengthUnit: "mm",

      angleUnit: "rad",
    }),

    parameters: Object.freeze({
      center: parameters.center,

      radius: parameters.radius,
    }),

    dimensions,

    cardinal,

    world: Object.freeze({
      center: validation.worldGeometry.center,

      cardinal: validation.worldGeometry.cardinal,
    }),

    bounds: Object.freeze({
      local: validation.geometry.bounds,

      world: validation.worldGeometry.bounds,
    }),

    profile: Object.freeze({
      type: "closed",

      closed: true,

      simple: true,

      selfIntersecting: false,

      orientation: CIRCLE_ORIENTATION.COUNTERCLOCKWISE,

      previewProfileValid: true,

      eligibleForFutureSolidProfile: !parameters.construction,

      exactProfileValidated: false,

      manufacturingValidated: false,
    }),

    flags: Object.freeze({
      immutable: true,

      serializable: true,

      previewOnly: true,

      closed: true,

      degenerate: false,

      executionEnabled: false,

      exactGeometry: false,

      persistent: false,
    }),
  });

  const serialization = validateSerializablePayload(circle);

  if (!serialization.valid) {
    return result(serialization.issues, {
      circle: null,
    });
  }

  return result([], { circle });
}

export function createCircle(input) {
  const creation = tryCreateCircle(input);

  if (!creation.valid) {
    throwValidationError(creation);
  }

  return creation.circle;
}

/* =========================================================
 * CENTER-AND-RADIUS FACTORIES
 * ======================================================= */

export function tryCreateCircleFromRadius(input) {
  return tryCreateCircle(input);
}

export function createCircleFromRadius(input) {
  return createCircle(input);
}

/* =========================================================
 * CENTER-AND-DIAMETER FACTORIES
 * ======================================================= */

export function tryCreateCircleFromDiameter(input) {
  const validation = validateInputObject(input, [
    ...COMMON_INPUT_KEYS,
    "diameter",
  ]);

  if (!validation.valid) {
    return result(validation.issues, {
      circle: null,
    });
  }

  const diameterValidation = validateCircleDiameter(input.diameter);

  if (!diameterValidation.valid) {
    return result(diameterValidation.issues, {
      circle: null,
    });
  }

  const { diameter, ...parameters } = input;

  return tryCreateCircle({
    ...parameters,

    radius: diameterValidation.radius,
  });
}

export function createCircleFromDiameter(input) {
  const creation = tryCreateCircleFromDiameter(input);

  if (!creation.valid) {
    throwValidationError(creation);
  }

  return creation.circle;
}

/* =========================================================
 * CENTER-AND-POINT FACTORIES
 * ======================================================= */

export function tryCreateCircleFromCenterAndPoint(input) {
  const validation = validateInputObject(input, [
    ...COMMON_INPUT_KEYS,
    "point",
  ]);

  if (!validation.valid) {
    return result(validation.issues, {
      circle: null,
    });
  }

  const calculation = validateCircleCenterAndPoint(input.center, input.point);

  if (!calculation.valid) {
    return result(calculation.issues, {
      circle: null,
    });
  }

  const { point, ...parameters } = input;

  return tryCreateCircle({
    ...parameters,

    center: calculation.center,

    radius: calculation.radius,
  });
}

export function createCircleFromCenterAndPoint(input) {
  const creation = tryCreateCircleFromCenterAndPoint(input);

  if (!creation.valid) {
    throwValidationError(creation);
  }

  return creation.circle;
}

/* =========================================================
 * THREE-POINT CIRCLE FACTORIES
 * ======================================================= */

export function tryCreateCircleFromThreePoints(input) {
  const validation = validateInputObject(input, [
    "id",
    "sketchId",
    "points",
    "plane",
    "origin",
    "construction",
  ]);

  if (!validation.valid) {
    return result(validation.issues, {
      circle: null,
    });
  }

  if (!Array.isArray(input.points) || input.points.length !== 3) {
    return result(
      [
        issue(
          VALIDATION_CODE.INVALID_PAYLOAD,
          "points",
          "Exactly three construction points are required.",
        ),
      ],
      { circle: null },
    );
  }

  const calculation = tryCalculateCircleFromThreePoints(
    input.points[0],
    input.points[1],
    input.points[2],
  );

  if (!calculation.valid) {
    return result(calculation.issues, {
      circle: null,
    });
  }

  const { points, ...parameters } = input;

  const creation = tryCreateCircle({
    ...parameters,

    center: calculation.circle.center,

    radius: calculation.circle.radius,
  });

  if (!creation.valid) {
    return creation;
  }

  return result([], {
    circle: creation.circle,

    constructionDiagnostics: Object.freeze({
      method: CIRCLE_CONSTRUCTION_METHOD.THREE_POINTS,

      maximumResidual: calculation.circle.maximumResidual,

      residualTolerance: calculation.circle.residualTolerance,
    }),
  });
}

export function createCircleFromThreePoints(input) {
  const creation = tryCreateCircleFromThreePoints(input);

  if (!creation.valid) {
    throwValidationError(creation);
  }

  return creation.circle;
}

/* =========================================================
 * WORLD-SPACE CONSTRUCTION FACTORY
 *
 * Center and circumference point must belong to the
 * same supported construction plane.
 * ======================================================= */

export function tryCreateCircleFromWorldPoints(input) {
  const validation = validateInputObject(input, [
    "id",
    "sketchId",
    "center",
    "point",
    "plane",
    "origin",
    "construction",
  ]);

  if (!validation.valid) {
    return result(validation.issues, {
      circle: null,
    });
  }

  const plane = hasOwn(input, "plane")
    ? input.plane
    : CIRCLE_PRIMITIVE_CONFIG.defaultPlane;

  const origin = hasOwn(input, "origin") ? input.origin : DEFAULT_ORIGIN;

  const center = circleWorldToLocal(input.center, plane, origin);

  const point = circleWorldToLocal(input.point, plane, origin);

  if (!center || !point) {
    return result(
      [
        issue(
          VALIDATION_CODE.NON_PLANAR_GEOMETRY,
          "points",
          "World points must lie on the selected construction plane.",
        ),
      ],
      { circle: null },
    );
  }

  return tryCreateCircleFromCenterAndPoint({
    ...input,

    center,

    point,

    plane,

    origin,
  });
}

/* =========================================================
 * DESCRIPTOR VALIDATION
 * ======================================================= */

export function isCircleDescriptor(value) {
  return (
    isPlainObject(value) &&
    value.kind === CIRCLE_DESCRIPTOR_KIND.CIRCLE &&
    value.version === CIRCLE_PRIMITIVE_VERSION &&
    value.type === CIRCLE_PRIMITIVE_TYPE &&
    value.mode === "preview" &&
    isPlainObject(value.parameters)
  );
}

function descriptorToInput(circle) {
  return {
    id: circle.id,

    ...(circle.sketchId === null ? {} : { sketchId: circle.sketchId }),

    center: circle.parameters.center,

    radius: circle.parameters.radius,

    plane: circle.plane,

    origin: circle.origin,

    construction: circle.construction,
  };
}

export function validateCircleDescriptor(circle) {
  const serialization = validateSerializablePayload(circle);

  if (!serialization.valid) {
    return result(serialization.issues);
  }

  if (!isCircleDescriptor(circle)) {
    return result([
      issue(
        VALIDATION_CODE.INVALID_PAYLOAD,
        "circle",
        "Invalid circle descriptor.",
      ),
    ]);
  }

  const rebuilt = tryCreateCircle(descriptorToInput(circle));

  if (!rebuilt.valid) {
    return result(rebuilt.issues);
  }

  if (!compareSerializableValues(circle, rebuilt.circle)) {
    return result([
      issue(
        VALIDATION_CODE.INVALID_PAYLOAD,
        "circle",
        "Circle descriptor contains inconsistent or unsupported data.",
      ),
    ]);
  }

  return result([], {
    normalizedCircle: rebuilt.circle,
  });
}

/* =========================================================
 * IMMUTABLE DESCRIPTOR UPDATES
 * ======================================================= */

export function tryUpdateCircle(circle, changes = {}) {
  const descriptorValidation = validateCircleDescriptor(circle);

  if (!descriptorValidation.valid) {
    return result(descriptorValidation.issues, {
      circle: null,
    });
  }

  const changesValidation = validateInputObject(
    changes,
    ["center", "radius", "construction"],
    "changes",
  );

  if (!changesValidation.valid) {
    return result(changesValidation.issues, {
      circle: null,
    });
  }

  return tryCreateCircle({
    ...descriptorToInput(circle),

    ...changes,
  });
}

export function trySetCircleRadius(circle, radius) {
  return tryUpdateCircle(circle, { radius });
}

export function trySetCircleDiameter(circle, diameter) {
  const validation = validateCircleDiameter(diameter);

  if (!validation.valid) {
    return result(validation.issues, {
      circle: null,
    });
  }

  return tryUpdateCircle(circle, {
    radius: validation.radius,
  });
}

export function trySetCircleCenter(circle, center) {
  return tryUpdateCircle(circle, { center });
}

export function tryTranslateCircle(circle, offset) {
  const validation = validateCircleDescriptor(circle);

  if (!validation.valid) {
    return result(validation.issues, {
      circle: null,
    });
  }

  const translation = normalizeCircleCenter(offset);

  if (!translation) {
    return result(
      [
        issue(
          VALIDATION_CODE.INVALID_VECTOR,
          "offset",
          "Invalid circle translation vector.",
        ),
      ],
      { circle: null },
    );
  }

  const center = circle.parameters.center;

  return tryUpdateCircle(circle, {
    center: {
      x: center.x + translation.x,

      y: center.y + translation.y,
    },
  });
}

/* =========================================================
 * SKETCH MODULE ADAPTERS
 *
 * Explicit tuple and object formats.
 * No unverified upstream factory invocation.
 * ======================================================= */

export function toSketchTypesCircleParameters(circle) {
  const validation = validateCircleDescriptor(circle);

  if (!validation.valid) {
    return null;
  }

  const { center, radius } = validation.normalizedCircle.parameters;

  return Object.freeze({
    center: Object.freeze([center.x, center.y]),

    radius,
  });
}

export function toSketchUtilsCircleParameters(circle) {
  const validation = validateCircleDescriptor(circle);

  if (!validation.valid) {
    return null;
  }

  const { center, radius } = validation.normalizedCircle.parameters;

  return Object.freeze({
    center: freezePoint(center),

    radius,
  });
}

/* =========================================================
 * PREVIEW OPTIONS NORMALIZATION
 * ======================================================= */

export function normalizeCirclePreviewOptions(options = {}) {
  const validation = validateInputObject(
    options,
    [
      "segments",
      "startAngle",
      "clockwise",
      "coordinateSpace",
      "existingResources",
    ],
    "options",
  );

  if (!validation.valid) {
    return result(validation.issues, {
      options: null,
    });
  }

  const samplingOptions = {};

  for (const key of ["segments", "startAngle", "clockwise"]) {
    if (hasOwn(options, key)) {
      samplingOptions[key] = options[key];
    }
  }

  const sampling = normalizeCircleSamplingOptions(samplingOptions);

  if (!sampling.valid) {
    return result(sampling.issues, {
      options: null,
    });
  }

  const coordinateSpace = hasOwn(options, "coordinateSpace")
    ? options.coordinateSpace
    : CIRCLE_COORDINATE_SPACE.WORLD;

  if (
    coordinateSpace !== CIRCLE_COORDINATE_SPACE.WORLD &&
    coordinateSpace !== CIRCLE_COORDINATE_SPACE.LOCAL
  ) {
    return result(
      [
        issue(
          VALIDATION_CODE.UNSUPPORTED_COORDINATE_SPACE,
          "coordinateSpace",
          "Unsupported circle preview coordinate space.",
        ),
      ],
      { options: null },
    );
  }

  const existingResources = hasOwn(options, "existingResources")
    ? options.existingResources
    : {};

  const budget = validateCirclePreviewResourceBudget(
    sampling.options.segments,
    existingResources,
  );

  if (!budget.valid) {
    return result(budget.issues, {
      options: null,
    });
  }

  return result([], {
    options: Object.freeze({
      ...sampling.options,

      coordinateSpace,
    }),

    resourceBudget: budget,
  });
}

/* =========================================================
 * SERIALIZABLE PREVIEW DESCRIPTOR FACTORY
 *
 * Mathematical circle -> sampled vertices -> line indices.
 *
 * No Three.js objects.
 * No native geometry handles.
 * No rendering side effects.
 * ======================================================= */

export function tryCreateCirclePreviewDescriptor(circle, options = {}) {
  const validation = validateCircleDescriptor(circle);

  if (!validation.valid) {
    return result(validation.issues, {
      preview: null,
    });
  }

  const optionValidation = normalizeCirclePreviewOptions(options);

  if (!optionValidation.valid) {
    return result(optionValidation.issues, {
      preview: null,
    });
  }

  const normalized = validation.normalizedCircle;

  const { segments, startAngle, clockwise, orientation, coordinateSpace } =
    optionValidation.options;

  const samplingOptions = {
    segments,

    startAngle,

    clockwise,
  };

  const { center, radius } = normalized.parameters;

  let vertices;

  if (coordinateSpace === CIRCLE_COORDINATE_SPACE.WORLD) {
    vertices = sampleCircleWorldPoints(
      center,
      radius,
      normalized.plane,
      normalized.origin,
      samplingOptions,
    );
  } else {
    const points = sampleCirclePoints(center, radius, samplingOptions);

    vertices = points
      ? Object.freeze(
          points.map((point) =>
            freezeWorldPoint({
              x: point.x,

              y: point.y,

              z: 0,
            }),
          ),
        )
      : null;
  }

  if (!vertices) {
    return result(
      [
        issue(
          VALIDATION_CODE.INVALID_VECTOR,
          "vertices",
          "Unable to generate circle preview vertices.",
        ),
      ],
      { preview: null },
    );
  }

  const indices = createCirclePreviewIndices(segments);

  const bounds = createBoundingBox(vertices);

  if (!indices || !bounds) {
    return result(
      [
        issue(
          VALIDATION_CODE.INVALID_PAYLOAD,
          "preview",
          "Unable to generate circle preview topology.",
        ),
      ],
      { preview: null },
    );
  }

  const positions = Object.freeze(
    vertices.flatMap((vertex) => [vertex.x, vertex.y, vertex.z]),
  );

  const previewPerimeter = calculateCirclePreviewPerimeter(radius, segments);

  const previewArea = calculateCirclePreviewArea(radius, segments);

  const sagitta = calculateCirclePreviewSagitta(radius, segments);

  const preview = Object.freeze({
    kind: CIRCLE_DESCRIPTOR_KIND.PREVIEW,

    version: CIRCLE_PRIMITIVE_VERSION,

    sourceId: normalized.id,

    primitive: CIRCLE_PRIMITIVE_TYPE,

    mode: "preview",

    topology: CIRCLE_PRIMITIVE_CONFIG.previewTopology,

    coordinateSpace,

    coordinateConvention:
      coordinateSpace === CIRCLE_COORDINATE_SPACE.WORLD
        ? "world-xyz"
        : "plane-uvn",

    plane: normalized.plane,

    origin: normalized.origin,

    lengthUnit: "mm",

    angleUnit: "rad",

    closed: true,

    startAngle,

    clockwise,

    orientation,

    vertexCount: vertices.length,

    segmentCount: segments,

    indexCount: indices.length,

    vertices,

    positions,

    indices,

    bounds,

    construction: normalized.construction,

    approximation: Object.freeze({
      method: "uniform-angular-sampling",

      angularStep: TAU / segments,

      chordLength: calculateCirclePreviewChordLength(radius, segments),

      maximumRadialDeviation: sagitta,

      previewPerimeter,

      previewArea,

      analyticCircumference: normalized.dimensions.circumference,

      analyticArea: normalized.dimensions.area,

      perimeterError: Math.max(
        0,
        normalized.dimensions.circumference - previewPerimeter,
      ),

      areaError: Math.max(0, normalized.dimensions.area - previewArea),

      manufacturingValidated: false,
    }),

    appearance: Object.freeze({
      useCentralizedTheme: true,

      semanticRole: normalized.construction
        ? "sketch-construction"
        : "sketch-circle",
    }),

    resources: optionValidation.resourceBudget.requiredResources,

    flags: Object.freeze({
      serializable: true,

      previewOnly: true,

      renderExecutionEnabled: false,

      geometryExecutionEnabled: false,

      exactGeometry: false,

      nativeGeometry: false,

      persistent: false,
    }),
  });

  const serialization = validateSerializablePayload(preview);

  if (!serialization.valid) {
    return result(serialization.issues, {
      preview: null,
    });
  }

  return result([], {
    preview,

    resourceBudget: optionValidation.resourceBudget.resources,
  });
}

export function createCirclePreviewDescriptor(circle, options = {}) {
  const creation = tryCreateCirclePreviewDescriptor(circle, options);

  if (!creation.valid) {
    throwValidationError(creation);
  }

  return creation.preview;
}

/* =========================================================
 * PREVIEW DESCRIPTOR VALIDATION
 * ======================================================= */

export function validateCirclePreviewDescriptor(
  preview,
  sourceCircle,
  existingResources = {},
) {
  const serialization = validateSerializablePayload(preview);

  if (!serialization.valid) {
    return result(serialization.issues);
  }

  if (
    !isPlainObject(preview) ||
    preview.kind !== CIRCLE_DESCRIPTOR_KIND.PREVIEW
  ) {
    return result([
      issue(
        VALIDATION_CODE.INVALID_PAYLOAD,
        "preview",
        "Invalid circle preview descriptor.",
      ),
    ]);
  }

  const rebuilt = tryCreateCirclePreviewDescriptor(sourceCircle, {
    segments: preview.segmentCount,

    startAngle: preview.startAngle,

    clockwise: preview.clockwise,

    coordinateSpace: preview.coordinateSpace,

    existingResources,
  });

  if (!rebuilt.valid) {
    return result(rebuilt.issues);
  }

  if (!compareSerializableValues(preview, rebuilt.preview)) {
    return result([
      issue(
        VALIDATION_CODE.INVALID_PAYLOAD,
        "preview",
        "Preview data does not match the source circle.",
      ),
    ]);
  }

  return result([], {
    normalizedPreview: rebuilt.preview,

    resourceBudget: rebuilt.resourceBudget,
  });
}

/* =========================================================
 * EXECUTION RESTRICTIONS
 * ======================================================= */

export function isCirclePrimitiveExecutionEnabled() {
  return false;
}

export function isCircleInteractiveDrawingEnabled() {
  return false;
}

export function isCircleExactGeometryEnabled() {
  return false;
}

export function validateCircleExecutionAvailability() {
  return result([
    issue(
      VALIDATION_CODE.EXECUTION_DISABLED,
      "execution",
      "Circle execution remains disabled during the descriptor foundation phase.",
    ),
  ]);
}

/* =========================================================
 * COMPATIBILITY DIAGNOSTICS
 * ======================================================= */

export function validateCirclePrimitiveCompatibility() {
  const checks = [];

  function addCheck(id, condition, message) {
    checks.push(
      Object.freeze({
        id,

        status: condition ? DIAGNOSTIC_STATUS.PASSED : DIAGNOSTIC_STATUS.FAILED,

        message,
      }),
    );
  }

  function addUnverified(id, message) {
    checks.push(
      Object.freeze({
        id,

        status: DIAGNOSTIC_STATUS.UNVERIFIED,

        message,
      }),
    );
  }

  function inspectDependency(id, callback) {
    try {
      const report = callback();

      addCheck(id, report.valid === true, "Dependency compatibility report.");

      if (report.fullyVerified !== true) {
        addUnverified(
          `${id}-integration`,
          "Complete dependency integration remains unverified.",
        );
      }
    } catch (error) {
      addCheck(id, false, String(error.message));
    }
  }

  addCheck(
    "configuration-version",
    BASIC_TOOLS_CONFIG_VERSION === "1.0.0",
    "Basic tools configuration version.",
  );

  addCheck(
    "constants-version",
    BASIC_TOOLS_CONSTANTS_VERSION === "1.0.0",
    "Basic tools constants version.",
  );

  addCheck(
    "utilities-version",
    BASIC_TOOLS_UTILS_VERSION === "1.0.0",
    "Basic tools utilities version.",
  );

  addCheck(
    "line-version",
    LINE_PRIMITIVE_VERSION === "1.0.0",
    "Line primitive version.",
  );

  addCheck(
    "polyline-version",
    POLYLINE_PRIMITIVE_VERSION === "1.0.0",
    "Polyline primitive version.",
  );

  addCheck(
    "primitive-identifier",
    CIRCLE_PRIMITIVE_TYPE === "circle",
    "Circle primitive identifier.",
  );

  addCheck(
    "coordinate-contract",
    BASIC_TOOLS_COORDINATES.handedness === "right" &&
      BASIC_TOOLS_COORDINATES.upAxis === "Y" &&
      BASIC_TOOLS_COORDINATES.lengthUnit === "mm" &&
      BASIC_TOOLS_COORDINATES.angleUnit === "rad",
    "Right-handed Y-up millimeter/radian contract.",
  );

  addCheck(
    "full-circle-angle",
    Math.abs(TAU - 2 * Math.PI) <= Number.EPSILON * 8,
    "Full circle equals two pi radians.",
  );

  addCheck(
    "default-plane",
    isConstructionPlane(CIRCLE_PRIMITIVE_CONFIG.defaultPlane),
    "Supported default construction plane.",
  );

  addCheck(
    "circle-configuration",
    CIRCLE_CONFIG.planned === true &&
      CIRCLE_CONFIG.enabled === false &&
      CIRCLE_PRIMITIVE_CONFIG.minimumRadius > 0 &&
      CIRCLE_PRIMITIVE_CONFIG.maximumRadius >=
        CIRCLE_PRIMITIVE_CONFIG.minimumRadius,
    "Circle configuration and execution contract.",
  );

  addCheck(
    "default-radius",
    isValidCircleRadius(CIRCLE_PRIMITIVE_CONFIG.defaultRadius),
    "Default radius is within supported limits.",
  );

  addCheck(
    "preview-segment-configuration",
    CIRCLE_PRIMITIVE_CONFIG.minimumSegments >= 3 &&
      validateCircleSegmentCount(CIRCLE_PRIMITIVE_CONFIG.defaultSegments).valid,
    "Preview segment configuration.",
  );

  addCheck(
    "primitive-execution-disabled",
    BASIC_TOOLS_FEATURES.sketchPrimitiveExecution === false &&
      BASIC_TOOLS_FEATURES.sketchInteraction === false &&
      BASIC_TOOLS_FEATURES.commandExecution === false &&
      BASIC_TOOLS_FEATURES.previewGeometryExecution === false,
    "Primitive, interactive and command execution remain disabled.",
  );

  addCheck(
    "restricted-capabilities",
    BASIC_TOOLS_RESTRICTED_CAPABILITIES.every(
      (capability) => BASIC_TOOLS_FEATURES[capability] === false,
    ),
    "Restricted CAD capabilities remain disabled.",
  );

  inspectDependency(
    "basic-utilities-compatibility",
    validateBasicToolsUtilsCompatibility,
  );

  inspectDependency(
    "line-primitive-compatibility",
    validateLinePrimitiveCompatibility,
  );

  inspectDependency(
    "polyline-primitive-compatibility",
    validatePolylinePrimitiveCompatibility,
  );

  addCheck(
    "line-distance-contract",
    calculateLineLength([0, 0], [3, 4]) === 5,
    "Reused line distance calculation.",
  );

  addCheck(
    "polyline-index-contract",
    compareSerializableValues(
      createPolylinePreviewIndices(4, true),
      [0, 1, 1, 2, 2, 3, 3, 0],
    ),
    "Reused closed indexed-line topology.",
  );

  addCheck(
    "polyline-budget-contract",
    validatePolylinePreviewResourceBudget(
      CIRCLE_PRIMITIVE_CONFIG.defaultSegments,
      true,
    ).valid === true,
    "Reused polyline preview resource budget.",
  );

  addCheck(
    "xz-coordinate-contract",
    compareSerializableValues(circleLocalToWorld([3, 4], "XZ"), {
      x: 3,
      y: 0,
      z: -4,
    }),
    "XZ plane preserves right-handed orientation.",
  );

  addCheck(
    "sketch-types-module",
    Object.keys(sketchTypes).length > 0,
    "Sketch types module availability.",
  );

  addCheck(
    "sketch-utils-module",
    Object.keys(sketchUtils).length > 0,
    "Sketch utilities module availability.",
  );

  addUnverified(
    "sketch-types-factory-contract",
    "Actual upstream circle factory signatures require repository verification.",
  );

  addUnverified(
    "sketch-utils-semantic-contract",
    "Actual upstream circle utility semantics require repository verification.",
  );

  addUnverified(
    "workspace-integration",
    "Circle descriptors are not connected to the workspace store.",
  );

  addUnverified(
    "preview-rendering-integration",
    "Renderer consumption and resource disposal remain unverified.",
  );

  addUnverified(
    "phase-4-technical-acceptance",
    "Phase 4 technical acceptance remains pending.",
  );

  addUnverified(
    "phase-5-1-technical-acceptance",
    "Phase 5.1 technical acceptance remains pending.",
  );

  addUnverified(
    "phase-3-deferred-steps",
    "All five deferred Phase 3 steps remain pending.",
  );

  const passed = checks.filter(
    (check) => check.status === DIAGNOSTIC_STATUS.PASSED,
  ).length;

  const failed = checks.filter(
    (check) => check.status === DIAGNOSTIC_STATUS.FAILED,
  ).length;

  const unverified = checks.filter(
    (check) => check.status === DIAGNOSTIC_STATUS.UNVERIFIED,
  ).length;

  return Object.freeze({
    valid: failed === 0,

    fullyVerified: failed === 0 && unverified === 0,

    status:
      failed > 0
        ? DIAGNOSTIC_STATUS.FAILED
        : unverified > 0
          ? DIAGNOSTIC_STATUS.UNVERIFIED
          : DIAGNOSTIC_STATUS.PASSED,

    checks: Object.freeze(checks),

    summary: Object.freeze({
      total: checks.length,

      passed,

      failed,

      unverified,
    }),
  });
}

/* =========================================================
 * IMPLEMENTATION DIAGNOSTICS
 * ======================================================= */

export function createCirclePrimitiveDiagnostics() {
  return Object.freeze({
    metadata: CIRCLE_PRIMITIVE_METADATA,

    configuration: CIRCLE_PRIMITIVE_CONFIG,

    compatibility: validateCirclePrimitiveCompatibility(),

    implementation: Object.freeze({
      immutableDescriptors: true,

      safeFactories: true,

      radiusValidation: true,

      diameterValidation: true,

      centerRadiusConstruction: true,

      centerDiameterConstruction: true,

      centerPointConstruction: true,

      threePointConstruction: true,

      worldPointConstruction: true,

      circumferenceCalculation: true,

      areaCalculation: true,

      curvatureCalculation: true,

      cardinalPoints: true,

      angularSampling: true,

      tangentDirections: true,

      closestPointQueries: true,

      coordinateConversion: true,

      analyticBoundingBoxes: true,

      previewApproximationDiagnostics: true,

      serializablePreviewDescriptors: true,

      resourceBudgetValidation: true,

      interactiveExecution: false,

      primitiveExecution: false,

      commandExecution: false,

      exactCadModeling: false,

      geometryWorkerExecution: false,

      geometryExport: false,

      manufacturingValidation: false,

      projectPersistence: false,

      projectIntegration: false,

      backendIntegration: false,
    }),

    technicalAcceptance: Object.freeze({
      phase4Verified: false,

      phase51Verified: false,

      phase52Verified: false,

      workspaceIntegrationVerified: false,

      deferredPhase3StepCount: 5,
    }),

    limitations: Object.freeze({
      mathematicalPrecision: "floating-point",

      exactKernelGeometry: false,

      supportedPlanes: Object.freeze([
        ...BASIC_TOOLS_COORDINATES.supportedPlanes,
      ]),

      previewSamplingComplexity: "O(n)",

      circumcircleConditioning: "translated-and-scaled-coordinates",

      manufacturingToleranceVerified: false,
    }),

    runtimeVerified: false,
  });
}

/* =========================================================
 * ISOLATED SELF-CHECKS
 *
 * No additional test files or frameworks.
 * Not executed automatically during module import.
 * ======================================================= */

export function runCirclePrimitiveSelfChecks() {
  const checks = [];

  function check(id, callback) {
    try {
      const passed = callback() === true;

      checks.push(
        Object.freeze({
          id,

          passed,

          status: passed ? DIAGNOSTIC_STATUS.PASSED : DIAGNOSTIC_STATUS.FAILED,
        }),
      );
    } catch (error) {
      checks.push(
        Object.freeze({
          id,

          passed: false,

          status: DIAGNOSTIC_STATUS.FAILED,

          message: String(error.message),
        }),
      );
    }
  }

  function close(a, b, tolerance = 1e-8) {
    return (
      isFiniteNumber(a) && isFiniteNumber(b) && Math.abs(a - b) <= tolerance
    );
  }

  function pointClose(a, b) {
    return a !== null && b !== null && close(a.x, b.x) && close(a.y, b.y);
  }

  const baseInput = {
    id: "circle-001",

    sketchId: "sketch-001",

    center: [0, 0],

    radius: 5,

    plane: "XZ",
  };

  /* -------------------------------------------------------
   * CENTER VALIDATION
   * ----------------------------------------------------- */

  check("tuple-center", () => {
    return pointClose(normalizeCircleCenter([3, 4]), { x: 3, y: 4 });
  });

  check("object-center", () => {
    return pointClose(normalizeCircleCenter({ x: 3, y: 4 }), { x: 3, y: 4 });
  });

  check("uv-center", () => {
    return pointClose(normalizeCircleCenter({ u: 3, v: 4 }), { x: 3, y: 4 });
  });

  check("invalid-center", () => {
    return normalizeCircleCenter([1, 2, 3]) === null;
  });

  check("non-finite-center", () => {
    return (
      normalizeCircleCenter([NaN, 0]) === null &&
      normalizeCircleCenter([Infinity, 0]) === null
    );
  });

  check("out-of-range-center", () => {
    return (
      normalizeCircleCenter([
        CIRCLE_PRIMITIVE_CONFIG.maximumCoordinateMagnitude + 1,
        0,
      ]) === null
    );
  });

  /* -------------------------------------------------------
   * RADIUS AND DIAMETER
   * ----------------------------------------------------- */

  check("valid-radius", () => {
    return validateCircleRadius(5).valid;
  });

  check("zero-radius", () => {
    return !validateCircleRadius(0).valid;
  });

  check("negative-radius", () => {
    return !validateCircleRadius(-5).valid;
  });

  check("non-finite-radius", () => {
    return (
      !validateCircleRadius(NaN).valid && !validateCircleRadius(Infinity).valid
    );
  });

  check("string-radius", () => {
    return !validateCircleRadius("5").valid;
  });

  check("minimum-radius", () => {
    return validateCircleRadius(CIRCLE_PRIMITIVE_CONFIG.minimumRadius).valid;
  });

  check("maximum-radius", () => {
    return validateCircleRadius(CIRCLE_PRIMITIVE_CONFIG.maximumRadius).valid;
  });

  check("below-minimum-radius", () => {
    return !validateCircleRadius(CIRCLE_PRIMITIVE_CONFIG.minimumRadius / 2)
      .valid;
  });

  check("above-maximum-radius", () => {
    return !validateCircleRadius(CIRCLE_PRIMITIVE_CONFIG.maximumRadius + 1)
      .valid;
  });

  check("radius-to-diameter", () => {
    return circleRadiusToDiameter(5) === 10;
  });

  check("diameter-to-radius", () => {
    return circleDiameterToRadius(10) === 5;
  });

  check("invalid-diameter", () => {
    return circleDiameterToRadius(-10) === null;
  });

  check("circle-boundary-overflow", () => {
    return !validateCircleGeometry(
      [CIRCLE_PRIMITIVE_CONFIG.maximumCoordinateMagnitude, 0],
      5,
    ).valid;
  });

  /* -------------------------------------------------------
   * DIMENSIONAL CALCULATIONS
   * ----------------------------------------------------- */

  check("circumference", () => {
    return close(calculateCircleCircumference(5), 10 * Math.PI);
  });

  check("area", () => {
    return close(calculateCircleArea(5), 25 * Math.PI);
  });

  check("curvature", () => {
    return close(calculateCircleCurvature(5), 0.2);
  });

  check("invalid-area-input", () => {
    return calculateCircleArea(0) === null;
  });

  check("invalid-circumference-input", () => {
    return calculateCircleCircumference(-1) === null;
  });

  check("dimension-contract", () => {
    const dimensions = calculateCircleDimensions(5);

    return (
      dimensions.radius === 5 &&
      dimensions.diameter === 10 &&
      dimensions.closed === true &&
      dimensions.lengthUnit === "mm" &&
      dimensions.angleUnit === "rad"
    );
  });

  /* -------------------------------------------------------
   * CENTER-AND-POINT CONSTRUCTION
   * ----------------------------------------------------- */

  check("radius-from-point", () => {
    return close(calculateCircleRadiusFromPoint([0, 0], [3, 4]), 5);
  });

  check("coincident-center-and-point", () => {
    return !validateCircleCenterAndPoint([0, 0], [0, 0]).valid;
  });

  check("center-point-factory", () => {
    const creation = tryCreateCircleFromCenterAndPoint({
      id: "center-point-circle",

      center: [0, 0],

      point: [3, 4],
    });

    return creation.valid && close(creation.circle.parameters.radius, 5);
  });

  /* -------------------------------------------------------
   * THREE-POINT CONSTRUCTION
   * ----------------------------------------------------- */

  check("three-point-circumcircle", () => {
    const circle = calculateCircleFromThreePoints([5, 0], [0, 5], [-5, 0]);

    return pointClose(circle.center, { x: 0, y: 0 }) && close(circle.radius, 5);
  });

  check("translated-circumcircle", () => {
    const circle = calculateCircleFromThreePoints(
      [50005, 50000],
      [50000, 50005],
      [49995, 50000],
    );

    return (
      pointClose(circle.center, {
        x: 50000,

        y: 50000,
      }) && close(circle.radius, 5)
    );
  });

  check("reversed-construction-order", () => {
    const circle = calculateCircleFromThreePoints([-5, 0], [0, 5], [5, 0]);

    return pointClose(circle.center, { x: 0, y: 0 }) && close(circle.radius, 5);
  });

  check("duplicate-three-points", () => {
    return calculateCircleFromThreePoints([0, 0], [0, 0], [5, 0]) === null;
  });

  check("collinear-three-points", () => {
    return calculateCircleFromThreePoints([0, 0], [5, 0], [10, 0]) === null;
  });

  check("near-collinear-three-points", () => {
    return (
      calculateCircleFromThreePoints([0, 0], [5, 0.00000001], [10, 0]) === null
    );
  });

  check("circumcircle-residual", () => {
    const calculation = tryCalculateCircleFromThreePoints(
      [0, 0],
      [10, 0],
      [3, 8],
    );

    return (
      calculation.valid &&
      calculation.circle.maximumResidual <= calculation.circle.residualTolerance
    );
  });

  check("three-point-factory", () => {
    const circle = createCircleFromThreePoints({
      id: "three-point-circle",

      points: [
        [5, 0],
        [0, 5],
        [-5, 0],
      ],
    });

    return close(circle.parameters.radius, 5);
  });

  check("invalid-three-point-count", () => {
    return !tryCreateCircleFromThreePoints({
      id: "invalid-circle",

      points: [
        [0, 0],
        [5, 0],
      ],
    }).valid;
  });

  /* -------------------------------------------------------
   * ANGULAR SAMPLING
   * ----------------------------------------------------- */

  check("point-at-zero", () => {
    return pointClose(calculateCirclePointAtAngle([0, 0], 5, 0), {
      x: 5,
      y: 0,
    });
  });

  check("point-at-quarter-turn", () => {
    return pointClose(calculateCirclePointAtAngle([0, 0], 5, Math.PI / 2), {
      x: 0,
      y: 5,
    });
  });

  check("point-at-half-turn", () => {
    return pointClose(calculateCirclePointAtAngle([0, 0], 5, Math.PI), {
      x: -5,
      y: 0,
    });
  });

  check("point-at-full-turn", () => {
    return pointClose(calculateCirclePointAtAngle([0, 0], 5, TAU), {
      x: 5,
      y: 0,
    });
  });

  check("negative-angle", () => {
    return pointClose(calculateCirclePointAtAngle([0, 0], 5, -Math.PI / 2), {
      x: 0,
      y: -5,
    });
  });

  check("invalid-angle", () => {
    return calculateCirclePointAtAngle([0, 0], 5, Infinity) === null;
  });

  check("clockwise-fraction", () => {
    return pointClose(calculateCirclePointAtFraction([0, 0], 5, 0.25, true), {
      x: 0,
      y: -5,
    });
  });

  check("point-at-distance", () => {
    return pointClose(
      calculateCirclePointAtDistance([0, 0], 5, (5 * Math.PI) / 2),
      { x: 0, y: 5 },
    );
  });

  check("invalid-fraction", () => {
    return calculateCirclePointAtFraction([0, 0], 5, 2) === null;
  });

  /* -------------------------------------------------------
   * CARDINAL POINTS AND TANGENTS
   * ----------------------------------------------------- */

  check("cardinal-points", () => {
    const cardinal = calculateCircleCardinalPoints([10, 20], 5);

    return (
      pointClose(cardinal.right, {
        x: 15,
        y: 20,
      }) &&
      pointClose(cardinal.top, {
        x: 10,
        y: 25,
      }) &&
      pointClose(cardinal.left, {
        x: 5,
        y: 20,
      }) &&
      pointClose(cardinal.bottom, {
        x: 10,
        y: 15,
      })
    );
  });

  check("radial-direction", () => {
    return pointClose(calculateCircleRadialDirection(Math.PI / 2), {
      x: 0,
      y: 1,
    });
  });

  check("counterclockwise-tangent", () => {
    return pointClose(calculateCircleTangentDirection(0), { x: 0, y: 1 });
  });

  check("clockwise-tangent", () => {
    return pointClose(calculateCircleTangentDirection(0, true), {
      x: 0,
      y: -1,
    });
  });

  /* -------------------------------------------------------
   * POINT QUERIES
   * ----------------------------------------------------- */

  check("point-angle", () => {
    return close(calculateCirclePointAngle([0, 0], [0, 5]), Math.PI / 2);
  });

  check("undefined-center-angle", () => {
    return calculateCirclePointAngle([0, 0], [0, 0]) === null;
  });

  check("point-on-circle", () => {
    return isPointOnCircle([0, 0], 5, [3, 4]);
  });

  check("point-inside-circle", () => {
    return (
      classifyPointRelativeToCircle([0, 0], 5, [1, 1]) ===
      CIRCLE_POINT_CLASSIFICATION.INSIDE
    );
  });

  check("point-outside-circle", () => {
    return (
      classifyPointRelativeToCircle([0, 0], 5, [10, 0]) ===
      CIRCLE_POINT_CLASSIFICATION.OUTSIDE
    );
  });

  check("signed-distance", () => {
    return close(calculateCircleSignedDistance([0, 0], 5, [10, 0]), 5);
  });

  check("closest-point", () => {
    const closest = calculateClosestPointOnCircle([0, 0], 5, [10, 0]);

    return (
      pointClose(closest.point, {
        x: 5,
        y: 0,
      }) &&
      close(closest.distance, 5) &&
      closest.unique
    );
  });

  check("non-unique-center-query", () => {
    const closest = calculateClosestPointOnCircle([0, 0], 5, [0, 0]);

    return (
      closest.unique === false &&
      pointClose(closest.point, {
        x: 5,
        y: 0,
      })
    );
  });

  /* -------------------------------------------------------
   * COORDINATE CONVERSION
   * ----------------------------------------------------- */

  check("xy-plane", () => {
    return compareSerializableValues(circleLocalToWorld([3, 4], "XY"), {
      x: 3,
      y: 4,
      z: 0,
    });
  });

  check("xz-plane", () => {
    return compareSerializableValues(circleLocalToWorld([3, 4], "XZ"), {
      x: 3,
      y: 0,
      z: -4,
    });
  });

  check("yz-plane", () => {
    return compareSerializableValues(circleLocalToWorld([3, 4], "YZ"), {
      x: 0,
      y: 3,
      z: 4,
    });
  });

  check("all-plane-round-trips", () => {
    return ["XY", "XZ", "YZ"].every((plane) => {
      const world = circleLocalToWorld([3, 4], plane);

      const local = circleWorldToLocal(world, plane);

      return pointClose(local, { x: 3, y: 4 });
    });
  });

  check("translated-plane-round-trip", () => {
    const origin = {
      x: 10,
      y: 20,
      z: 30,
    };

    const world = circleLocalToWorld([3, 4], "XZ", origin);

    const local = circleWorldToLocal(world, "XZ", origin);

    return pointClose(local, { x: 3, y: 4 });
  });

  check("non-planar-world-point", () => {
    return circleWorldToLocal({ x: 3, y: 5, z: -4 }, "XZ") === null;
  });

  check("explicit-plane-projection", () => {
    return pointClose(
      circleWorldToLocal({ x: 3, y: 5, z: -4 }, "XZ", DEFAULT_ORIGIN, {
        project: true,
      }),
      { x: 3, y: 4 },
    );
  });

  check("invalid-plane", () => {
    return circleLocalToWorld([3, 4], "INVALID") === null;
  });

  check("world-point-factory", () => {
    const creation = tryCreateCircleFromWorldPoints({
      id: "world-circle",

      center: {
        x: 0,
        y: 0,
        z: 0,
      },

      point: {
        x: 3,
        y: 0,
        z: -4,
      },

      plane: "XZ",
    });

    return creation.valid && close(creation.circle.parameters.radius, 5);
  });

  /* -------------------------------------------------------
   * ANALYTIC BOUNDING BOXES
   * ----------------------------------------------------- */

  check("local-bounding-box", () => {
    const bounds = calculateCircleBoundingBox2D([10, 20], 5);

    return (
      bounds.min.x === 5 &&
      bounds.min.y === 15 &&
      bounds.max.x === 15 &&
      bounds.max.y === 25 &&
      bounds.width === 10 &&
      bounds.height === 10
    );
  });

  check("xz-world-bounding-box", () => {
    const bounds = calculateCircleBoundingBox3D([0, 0], 5, "XZ");

    return (
      bounds.min.x === -5 &&
      bounds.min.z === -5 &&
      bounds.max.x === 5 &&
      bounds.max.z === 5 &&
      bounds.size.y === 0
    );
  });

  check("translated-world-bounding-box", () => {
    const bounds = calculateCircleBoundingBox3D([0, 0], 5, "XZ", {
      x: 10,
      y: 20,
      z: 30,
    });

    return (
      bounds.min.x === 5 &&
      bounds.max.x === 15 &&
      bounds.min.y === 20 &&
      bounds.max.y === 20 &&
      bounds.min.z === 25 &&
      bounds.max.z === 35
    );
  });

  check("world-boundary-overflow", () => {
    return !validateCircleWorldGeometry([0, 0], 5, "XZ", {
      x: CIRCLE_PRIMITIVE_CONFIG.maximumCoordinateMagnitude,
      y: 0,
      z: 0,
    }).valid;
  });

  /* -------------------------------------------------------
   * FACTORIES AND IMMUTABILITY
   * ----------------------------------------------------- */

  check("safe-radius-factory", () => {
    return tryCreateCircle(baseInput).valid;
  });

  check("strict-radius-factory", () => {
    return createCircle(baseInput).type === "circle";
  });

  check("diameter-factory", () => {
    const circle = createCircleFromDiameter({
      id: "diameter-circle",

      center: [0, 0],

      diameter: 10,
    });

    return circle.parameters.radius === 5;
  });

  check("conflicting-radius-and-diameter", () => {
    return !tryCreateCircleFromDiameter({
      id: "conflicting-circle",

      center: [0, 0],

      radius: 5,

      diameter: 10,
    }).valid;
  });

  check("invalid-identifier", () => {
    return !tryCreateCircle({
      ...baseInput,

      id: "invalid identifier",
    }).valid;
  });

  check("unknown-property", () => {
    return !tryCreateCircle({
      ...baseInput,

      execute: true,
    }).valid;
  });

  check("immutable-descriptor", () => {
    const circle = createCircle(baseInput);

    return (
      Object.isFrozen(circle) &&
      Object.isFrozen(circle.parameters) &&
      Object.isFrozen(circle.parameters.center) &&
      Object.isFrozen(circle.dimensions) &&
      Object.isFrozen(circle.cardinal) &&
      Object.isFrozen(circle.bounds)
    );
  });

  check("input-mutation-isolation", () => {
    const center = [3, 4];

    const circle = createCircle({
      ...baseInput,

      center,
    });

    center[0] = 100;

    return circle.parameters.center.x === 3;
  });

  check("serializable-descriptor", () => {
    return validateSerializablePayload(createCircle(baseInput)).valid;
  });

  check("descriptor-validation", () => {
    return validateCircleDescriptor(createCircle(baseInput)).valid;
  });

  check("json-round-trip", () => {
    const restored = JSON.parse(JSON.stringify(createCircle(baseInput)));

    return validateCircleDescriptor(restored).valid;
  });

  check("tampered-dimensions", () => {
    const circle = createCircle(baseInput);

    return !validateCircleDescriptor({
      ...circle,

      dimensions: {
        ...circle.dimensions,

        area: 999,
      },
    }).valid;
  });

  check("tampered-execution-flag", () => {
    const circle = createCircle(baseInput);

    return !validateCircleDescriptor({
      ...circle,

      flags: {
        ...circle.flags,

        executionEnabled: true,
      },
    }).valid;
  });

  check("immutable-radius-update", () => {
    const original = createCircle(baseInput);

    const updated = trySetCircleRadius(original, 10);

    return (
      updated.valid &&
      original.parameters.radius === 5 &&
      updated.circle.parameters.radius === 10
    );
  });

  check("diameter-update", () => {
    const updated = trySetCircleDiameter(createCircle(baseInput), 20);

    return updated.valid && updated.circle.parameters.radius === 10;
  });

  check("center-update", () => {
    const updated = trySetCircleCenter(createCircle(baseInput), [10, 20]);

    return (
      updated.valid &&
      pointClose(updated.circle.parameters.center, { x: 10, y: 20 })
    );
  });

  check("translation", () => {
    const updated = tryTranslateCircle(createCircle(baseInput), [3, 4]);

    return (
      updated.valid &&
      pointClose(updated.circle.parameters.center, { x: 3, y: 4 })
    );
  });

  check("construction-circle", () => {
    const circle = createCircle({
      ...baseInput,

      construction: true,
    });

    return circle.construction && !circle.profile.eligibleForFutureSolidProfile;
  });

  /* -------------------------------------------------------
   * SEGMENTS AND PREVIEW ACCURACY
   * ----------------------------------------------------- */

  check("default-segments", () => {
    return validateCircleSegmentCount().valid;
  });

  check("minimum-segments", () => {
    return validateCircleSegmentCount(CIRCLE_PRIMITIVE_CONFIG.minimumSegments)
      .valid;
  });

  check("maximum-segments", () => {
    return validateCircleSegmentCount(CIRCLE_PRIMITIVE_CONFIG.maximumSegments)
      .valid;
  });

  check("invalid-segment-count", () => {
    return (
      !validateCircleSegmentCount(0).valid &&
      !validateCircleSegmentCount(16.5).valid &&
      !validateCircleSegmentCount(Infinity).valid
    );
  });

  check("segment-limit", () => {
    return !validateCircleSegmentCount(
      CIRCLE_PRIMITIVE_CONFIG.maximumSegments + 1,
    ).valid;
  });

  check("sample-count", () => {
    const points = sampleCirclePoints([0, 0], 5, { segments: 64 });

    return points.length === 64;
  });

  check("no-duplicate-closing-vertex", () => {
    const points = sampleCirclePoints([0, 0], 5, { segments: 64 });

    return !pointClose(points[0], points[points.length - 1]);
  });

  check("sample-radius-consistency", () => {
    const points = sampleCirclePoints([0, 0], 5, { segments: 64 });

    return points.every((point) => close(Math.hypot(point.x, point.y), 5));
  });

  check("clockwise-sampling", () => {
    const points = sampleCirclePoints([0, 0], 5, {
      segments: 64,

      clockwise: true,
    });

    return points[1].y < 0;
  });

  check("custom-start-angle", () => {
    const points = sampleCirclePoints([0, 0], 5, {
      segments: 64,

      startAngle: Math.PI / 2,
    });

    return pointClose(points[0], { x: 0, y: 5 });
  });

  check("sagitta-decreases-with-segments", () => {
    return (
      calculateCirclePreviewSagitta(5, 128) <
      calculateCirclePreviewSagitta(5, 64)
    );
  });

  check("preview-perimeter-below-analytic", () => {
    return (
      calculateCirclePreviewPerimeter(5, 64) < calculateCircleCircumference(5)
    );
  });

  check("preview-area-below-analytic", () => {
    return calculateCirclePreviewArea(5, 64) < calculateCircleArea(5);
  });

  check("required-segments", () => {
    const validation = calculateCircleRequiredSegments(5, 0.01);

    return validation.valid && validation.actualDeviation <= 0.01;
  });

  check("unattainable-preview-accuracy", () => {
    return !calculateCircleRequiredSegments(5, 1e-12).valid;
  });

  check("closing-preview-indices", () => {
    const indices = createCirclePreviewIndices(64);

    return indices.length === 128 && indices[126] === 63 && indices[127] === 0;
  });

  /* -------------------------------------------------------
   * PREVIEW DESCRIPTORS
   * ----------------------------------------------------- */

  check("world-preview-descriptor", () => {
    const preview = createCirclePreviewDescriptor(createCircle(baseInput));

    return (
      preview.vertexCount === CIRCLE_PRIMITIVE_CONFIG.defaultSegments &&
      preview.positions.length === preview.vertexCount * 3 &&
      preview.indices.length === preview.segmentCount * 2 &&
      preview.closed
    );
  });

  check("local-preview-descriptor", () => {
    const preview = createCirclePreviewDescriptor(createCircle(baseInput), {
      coordinateSpace: "local",

      segments: 64,
    });

    return preview.vertices.every((point) => point.z === 0);
  });

  check("xz-preview-planarity", () => {
    const preview = createCirclePreviewDescriptor(createCircle(baseInput));

    return preview.vertices.every((point) => point.y === 0);
  });

  check("preview-immutability", () => {
    const preview = createCirclePreviewDescriptor(createCircle(baseInput));

    return (
      Object.isFrozen(preview) &&
      Object.isFrozen(preview.vertices) &&
      Object.isFrozen(preview.vertices[0]) &&
      Object.isFrozen(preview.positions) &&
      Object.isFrozen(preview.indices)
    );
  });

  check("preview-serialization", () => {
    return validateSerializablePayload(
      createCirclePreviewDescriptor(createCircle(baseInput)),
    ).valid;
  });

  check("preview-validation", () => {
    const circle = createCircle(baseInput);

    const preview = createCirclePreviewDescriptor(circle);

    return validateCirclePreviewDescriptor(preview, circle).valid;
  });

  check("tampered-preview-indices", () => {
    const circle = createCircle(baseInput);

    const preview = createCirclePreviewDescriptor(circle);

    return !validateCirclePreviewDescriptor(
      {
        ...preview,

        indices: [0, 999],
      },
      circle,
    ).valid;
  });

  check("tampered-preview-positions", () => {
    const circle = createCircle(baseInput);

    const preview = createCirclePreviewDescriptor(circle);

    return !validateCirclePreviewDescriptor(
      {
        ...preview,

        positions: [999, 999, 999],
      },
      circle,
    ).valid;
  });

  check("unsupported-preview-space", () => {
    return !tryCreateCirclePreviewDescriptor(createCircle(baseInput), {
      coordinateSpace: "invalid",
    }).valid;
  });

  /* -------------------------------------------------------
   * RESOURCE BUDGETS
   * ----------------------------------------------------- */

  check("valid-resource-budget", () => {
    return validateCirclePreviewResourceBudget(64).valid;
  });

  check("preview-object-limit", () => {
    return !validateCirclePreviewResourceBudget(64, {
      previewObjects: BASIC_TOOLS_PREVIEW_CONFIG.maximumPreviewObjects,
    }).valid;
  });

  check("preview-vertex-limit", () => {
    return !validateCirclePreviewResourceBudget(64, {
      previewVertices: BASIC_TOOLS_PREVIEW_CONFIG.maximumPreviewVertices,
    }).valid;
  });

  check("negative-resource-count", () => {
    return !validateCirclePreviewResourceBudget(64, {
      previewObjects: -1,
    }).valid;
  });

  check("unknown-resource-counter", () => {
    return !validateCirclePreviewResourceBudget(64, {
      unsupported: 1,
    }).valid;
  });

  /* -------------------------------------------------------
   * SKETCH ADAPTERS
   * ----------------------------------------------------- */

  check("tuple-sketch-adapter", () => {
    return compareSerializableValues(
      toSketchTypesCircleParameters(createCircle(baseInput)),
      {
        center: [0, 0],

        radius: 5,
      },
    );
  });

  check("object-sketch-adapter", () => {
    return compareSerializableValues(
      toSketchUtilsCircleParameters(createCircle(baseInput)),
      {
        center: {
          x: 0,

          y: 0,
        },

        radius: 5,
      },
    );
  });

  /* -------------------------------------------------------
   * EXECUTION RESTRICTIONS
   * ----------------------------------------------------- */

  check("execution-disabled", () => {
    return (
      !isCirclePrimitiveExecutionEnabled() &&
      !isCircleInteractiveDrawingEnabled() &&
      !isCircleExactGeometryEnabled() &&
      !validateCircleExecutionAvailability().valid
    );
  });

  check("restricted-capabilities-disabled", () => {
    return BASIC_TOOLS_RESTRICTED_CAPABILITIES.every(
      (capability) => BASIC_TOOLS_FEATURES[capability] === false,
    );
  });

  check("manufacturing-not-validated", () => {
    const circle = createCircle(baseInput);

    return (
      circle.profile.exactProfileValidated === false &&
      circle.profile.manufacturingValidated === false
    );
  });

  const passed = checks.filter((item) => item.passed).length;

  const failed = checks.length - passed;

  return Object.freeze({
    version: CIRCLE_PRIMITIVE_VERSION,

    phase: CIRCLE_PRIMITIVE_PHASE,

    passed: failed === 0,

    scope: "isolated-circle-descriptor-self-checks",

    summary: Object.freeze({
      total: checks.length,

      passed,

      failed,

      percentage:
        checks.length === 0
          ? 0
          : Number(((passed / checks.length) * 100).toFixed(2)),
    }),

    checks: Object.freeze(checks),

    workspaceIntegrationVerified: false,

    technicalAcceptanceVerified: false,
  });
}

/* =========================================================
 * CENTRALIZED CIRCLE PRIMITIVE SERVICE
 * ======================================================= */

const circlePrimitiveService = Object.freeze({
  version: CIRCLE_PRIMITIVE_VERSION,

  phase: CIRCLE_PRIMITIVE_PHASE,

  metadata: CIRCLE_PRIMITIVE_METADATA,

  config: CIRCLE_PRIMITIVE_CONFIG,

  type: CIRCLE_PRIMITIVE_TYPE,

  constructionMethod: CIRCLE_CONSTRUCTION_METHOD,

  coordinateSpace: CIRCLE_COORDINATE_SPACE,

  orientation: CIRCLE_ORIENTATION,

  cardinalPoint: CIRCLE_CARDINAL_POINT,

  pointClassification: CIRCLE_POINT_CLASSIFICATION,

  normalizeCenter: normalizeCircleCenter,

  normalizeParameters: normalizeCircleParameters,

  validateCenter: validateCircleCenter,

  validateRadius: validateCircleRadius,

  validateDiameter: validateCircleDiameter,

  validateAngle: validateCircleAngle,

  validateGeometry: validateCircleGeometry,

  validateWorldGeometry: validateCircleWorldGeometry,

  isValidRadius: isValidCircleRadius,

  isDegenerate: isDegenerateCircle,

  radiusToDiameter: circleRadiusToDiameter,

  diameterToRadius: circleDiameterToRadius,

  calculateCircumference: calculateCircleCircumference,

  calculateArea: calculateCircleArea,

  calculateCurvature: calculateCircleCurvature,

  calculateDimensions: calculateCircleDimensions,

  calculateRadiusFromPoint: calculateCircleRadiusFromPoint,

  validateCenterAndPoint: validateCircleCenterAndPoint,

  validateThreePoints: validateCircleThreePoints,

  calculateFromThreePoints: calculateCircleFromThreePoints,

  tryCalculateFromThreePoints: tryCalculateCircleFromThreePoints,

  calculatePointAtAngle: calculateCirclePointAtAngle,

  calculatePointAtFraction: calculateCirclePointAtFraction,

  calculatePointAtDistance: calculateCirclePointAtDistance,

  calculateCardinalPoints: calculateCircleCardinalPoints,

  calculateWorldCardinalPoints: calculateCircleWorldCardinalPoints,

  calculateRadialDirection: calculateCircleRadialDirection,

  calculateTangentDirection: calculateCircleTangentDirection,

  calculatePointAngle: calculateCirclePointAngle,

  calculateSignedDistance: calculateCircleSignedDistance,

  classifyPoint: classifyPointRelativeToCircle,

  isPointOnCircle,

  calculateClosestPoint: calculateClosestPointOnCircle,

  localToWorld: circleLocalToWorld,

  worldToLocal: circleWorldToLocal,

  calculateWorldPointAtAngle: calculateCircleWorldPointAtAngle,

  calculateBoundingBox2D: calculateCircleBoundingBox2D,

  calculateBoundingBox3D: calculateCircleBoundingBox3D,

  validateSegmentCount: validateCircleSegmentCount,

  calculatePreviewChordLength: calculateCirclePreviewChordLength,

  calculatePreviewSagitta: calculateCirclePreviewSagitta,

  calculatePreviewPerimeter: calculateCirclePreviewPerimeter,

  calculatePreviewArea: calculateCirclePreviewArea,

  calculateRequiredSegments: calculateCircleRequiredSegments,

  normalizeSamplingOptions: normalizeCircleSamplingOptions,

  samplePoints: sampleCirclePoints,

  sampleWorldPoints: sampleCircleWorldPoints,

  createPreviewIndices: createCirclePreviewIndices,

  create: createCircle,

  tryCreate: tryCreateCircle,

  createFromRadius: createCircleFromRadius,

  tryCreateFromRadius: tryCreateCircleFromRadius,

  createFromDiameter: createCircleFromDiameter,

  tryCreateFromDiameter: tryCreateCircleFromDiameter,

  createFromCenterAndPoint: createCircleFromCenterAndPoint,

  tryCreateFromCenterAndPoint: tryCreateCircleFromCenterAndPoint,

  createFromThreePoints: createCircleFromThreePoints,

  tryCreateFromThreePoints: tryCreateCircleFromThreePoints,

  tryCreateFromWorldPoints: tryCreateCircleFromWorldPoints,

  isDescriptor: isCircleDescriptor,

  validateDescriptor: validateCircleDescriptor,

  tryUpdate: tryUpdateCircle,

  trySetRadius: trySetCircleRadius,

  trySetDiameter: trySetCircleDiameter,

  trySetCenter: trySetCircleCenter,

  tryTranslate: tryTranslateCircle,

  toSketchTypesParameters: toSketchTypesCircleParameters,

  toSketchUtilsParameters: toSketchUtilsCircleParameters,

  normalizePreviewOptions: normalizeCirclePreviewOptions,

  validatePreviewResourceBudget: validateCirclePreviewResourceBudget,

  createPreviewDescriptor: createCirclePreviewDescriptor,

  tryCreatePreviewDescriptor: tryCreateCirclePreviewDescriptor,

  validatePreviewDescriptor: validateCirclePreviewDescriptor,

  isExecutionEnabled: isCirclePrimitiveExecutionEnabled,

  validateExecutionAvailability: validateCircleExecutionAvailability,

  validateCompatibility: validateCirclePrimitiveCompatibility,

  createDiagnostics: createCirclePrimitiveDiagnostics,

  runSelfChecks: runCirclePrimitiveSelfChecks,
});

export default circlePrimitiveService;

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
} from "../../utils/basicToolsUtils.js";

import {
  LINE_PRIMITIVE_VERSION,
  normalizeLinePoint,
  normalizeLineOrigin,
  toLinePointTuple,
  isValidLineIdentifier,
  validateLineEndpoints,
  calculateLineLength,
  calculateLineDirection,
  calculateLineAngle,
  calculateLineMidpoint,
  calculateClosestPointOnLine,
  isPointOnLineSegment,
  areLineEndpointsEqual,
  lineLocalToWorld,
  lineWorldToLocal,
  calculateLineWorldDirection,
  validateLinePrimitiveCompatibility,
} from "./line.js";

import * as sketchTypes from "../sketchTypes.js";
import * as sketchUtils from "../sketchUtils.js";

const VALIDATION_CODE = Object.freeze({
  DEGENERATE_GEOMETRY: sketchTypes.SKETCH_VALIDATION_CODE.DEGENERATE_GEOMETRY,
  DUPLICATE_POINT: sketchTypes.SKETCH_VALIDATION_CODE.DUPLICATE_POINT,
  EXECUTION_DISABLED: sketchTypes.SKETCH_VALIDATION_CODE.EXECUTION_DISABLED,
  INVALID_IDENTIFIER: sketchTypes.SKETCH_VALIDATION_CODE.INVALID_IDENTIFIER,
  INVALID_PAYLOAD: sketchTypes.SKETCH_VALIDATION_CODE.INVALID_INPUT,
  INVALID_TYPE: sketchTypes.SKETCH_VALIDATION_CODE.INVALID_ENTITY_TYPE,
  INVALID_VECTOR: sketchTypes.SKETCH_VALIDATION_CODE.INVALID_VECTOR,
  OUT_OF_RANGE: sketchTypes.SKETCH_VALIDATION_CODE.OUT_OF_RANGE,
  RESOURCE_LIMIT_EXCEEDED:
    sketchTypes.SKETCH_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
  UNSUPPORTED_COORDINATE_SPACE:
    sketchTypes.SKETCH_VALIDATION_CODE.COORDINATE_CONTRACT_MISMATCH,
  UNSUPPORTED_PLANE: sketchTypes.SKETCH_VALIDATION_CODE.INVALID_PLANE,
  UNSUPPORTED_PRIMITIVE: sketchTypes.SKETCH_VALIDATION_CODE.INVALID_PRIMITIVE,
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

export const POLYLINE_PRIMITIVE_VERSION = "1.0.0";

export const POLYLINE_PRIMITIVE_PHASE = "5.2.4";

export const POLYLINE_PRIMITIVE_TYPE = SKETCH_PRIMITIVE.POLYLINE;

export const POLYLINE_PRIMITIVE_METADATA = Object.freeze({
  name: "JewelCAD Studio Polyline Primitive",

  version: POLYLINE_PRIMITIVE_VERSION,

  phase: POLYLINE_PRIMITIVE_PHASE,

  type: POLYLINE_PRIMITIVE_TYPE,

  mode: "preview",

  implementationStatus: "descriptor-foundation",

  coordinateHandedness: "right",

  upAxis: "Y",

  lengthUnit: "mm",

  angleUnit: "rad",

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

const POLYLINE_CONFIG = BASIC_TOOLS_SKETCH_CONFIG.primitives.polyline;

export const POLYLINE_PRIMITIVE_CONFIG = Object.freeze({
  minimumOpenPoints: POLYLINE_CONFIG.minimumPoints,

  minimumClosedPoints: 3,

  maximumPoints: Math.min(
    POLYLINE_CONFIG.maximumPoints,
    BASIC_TOOLS_SKETCH_CONFIG.maximumPointsPerEntity,
  ),

  minimumSegmentLength: POLYLINE_CONFIG.minimumSegmentLength,

  maximumSegmentLength: BASIC_TOOLS_NUMERIC_CONFIG.maximumLength,

  maximumCoordinateMagnitude:
    BASIC_TOOLS_NUMERIC_CONFIG.maximumCoordinateMagnitude,

  minimumProfileArea: BASIC_TOOLS_TOLERANCES.minimumPreviewArea,

  linearTolerance: BASIC_TOOLS_TOLERANCES.linear,

  angularTolerance: BASIC_TOOLS_TOLERANCES.angular,

  pointTolerance: BASIC_TOOLS_TOLERANCES.pointEquality,

  intersectionTolerance: BASIC_TOOLS_TOLERANCES.intersection,

  zeroTolerance: BASIC_TOOLS_TOLERANCES.zeroLength,

  defaultPlane: BASIC_TOOLS_COORDINATES.defaultPlane,

  defaultClosed: POLYLINE_CONFIG.defaultClosed,

  allowClosed: POLYLINE_CONFIG.allowClosed,

  allowDuplicatePoints: false,

  allowDegenerateSegments: false,

  allowSelfIntersectingProfiles: false,

  allowRepeatedClosingPoint: false,

  maximumDiagnosticIssues: 250,

  maximumIntersectionReports: 250,

  maximumPreviewVertices: BASIC_TOOLS_PREVIEW_CONFIG.maximumVerticesPerEntity,

  maximumPreviewSegments: BASIC_TOOLS_PREVIEW_CONFIG.maximumPreviewSegments,

  previewTopology: "line-segments",

  allowInteractiveExecution: false,
});

/* =========================================================
 * CONSTANTS
 * ======================================================= */

export const POLYLINE_DESCRIPTOR_KIND = Object.freeze({
  POLYLINE: "sketch-polyline-descriptor",

  PREVIEW: "sketch-polyline-preview-descriptor",
});

export const POLYLINE_COORDINATE_SPACE = Object.freeze({
  LOCAL: "local",

  WORLD: "world",
});

export const POLYLINE_PROFILE_TYPE = Object.freeze({
  OPEN: "open",

  CLOSED: "closed",
});

export const POLYLINE_ORIENTATION = Object.freeze({
  CLOCKWISE: "clockwise",

  COUNTERCLOCKWISE: "counterclockwise",

  DEGENERATE: "degenerate",

  NOT_APPLICABLE: "not-applicable",
});

export const POLYLINE_INTERSECTION_TYPE = Object.freeze({
  NONE: "none",

  CROSSING: "crossing",

  TOUCHING: "touching",

  OVERLAPPING: "overlapping",
});

export const POLYLINE_PRIMITIVE_STATUS = Object.freeze({
  VALID: "valid",

  INVALID: "invalid",

  DEGENERATE: "degenerate",

  DISABLED: "disabled",
});

/* =========================================================
 * INTERNAL HELPERS
 * ======================================================= */

const hasOwn = (object, key) =>
  Object.prototype.hasOwnProperty.call(object, key);

const DEFAULT_ORIGIN = Object.freeze({
  ...BASIC_TOOLS_COORDINATES.origin,
});

const EMPTY_ARRAY = Object.freeze([]);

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
    value <= POLYLINE_PRIMITIVE_CONFIG.minimumSegmentLength
  );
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

function appendIssues(target, source) {
  const remaining =
    POLYLINE_PRIMITIVE_CONFIG.maximumDiagnosticIssues - target.length;

  if (remaining > 0) {
    target.push(...source.slice(0, remaining));
  }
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

/* =========================================================
 * POINT NORMALIZATION
 *
 * Accepted point formats:
 *
 * [u, v]
 * { x, y }
 * { u, v }
 *
 * Canonical internal format:
 * { x, y }
 * ======================================================= */

export function normalizePolylinePoint(point) {
  return normalizeLinePoint(point);
}

export function normalizePolylinePoints(points) {
  if (
    !Array.isArray(points) ||
    points.length === 0 ||
    points.length > POLYLINE_PRIMITIVE_CONFIG.maximumPoints
  ) {
    return null;
  }

  const normalized = [];

  for (let index = 0; index < points.length; index += 1) {
    if (!hasOwn(points, index)) {
      return null;
    }

    const point = normalizePolylinePoint(points[index]);

    if (!point) {
      return null;
    }

    normalized.push(point);
  }

  return Object.freeze(normalized);
}

export function toPolylinePointTuples(points) {
  const normalized = normalizePolylinePoints(points);

  if (!normalized) {
    return null;
  }

  return Object.freeze(normalized.map((point) => toLinePointTuple(point)));
}

/* =========================================================
 * POINT COUNT VALIDATION
 * ======================================================= */

export function getMinimumPolylinePointCount(closed = false) {
  if (typeof closed !== "boolean") {
    return null;
  }

  return closed
    ? POLYLINE_PRIMITIVE_CONFIG.minimumClosedPoints
    : POLYLINE_PRIMITIVE_CONFIG.minimumOpenPoints;
}

export function validatePolylinePointCount(points, closed = false) {
  const issues = [];

  if (!Array.isArray(points)) {
    return result([
      issue(
        VALIDATION_CODE.INVALID_TYPE,
        "points",
        "Polyline points must be an array.",
      ),
    ]);
  }

  if (typeof closed !== "boolean") {
    return result([
      issue(
        VALIDATION_CODE.INVALID_TYPE,
        "closed",
        "The closed flag must be boolean.",
      ),
    ]);
  }

  const minimum = getMinimumPolylinePointCount(closed);

  if (points.length < minimum) {
    issues.push(
      issue(
        VALIDATION_CODE.OUT_OF_RANGE,
        "points",
        `At least ${minimum} points are required.`,
      ),
    );
  }

  if (points.length > POLYLINE_PRIMITIVE_CONFIG.maximumPoints) {
    issues.push(
      issue(
        VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
        "points",
        `A polyline supports at most ${POLYLINE_PRIMITIVE_CONFIG.maximumPoints} points.`,
      ),
    );
  }

  if (closed && !POLYLINE_PRIMITIVE_CONFIG.allowClosed) {
    issues.push(
      issue(
        VALIDATION_CODE.UNSUPPORTED_PRIMITIVE,
        "closed",
        "Closed polylines are not supported.",
      ),
    );
  }

  return result(issues, {
    pointCount: points.length,
    minimumPointCount: minimum,
    maximumPointCount: POLYLINE_PRIMITIVE_CONFIG.maximumPoints,
  });
}

/* =========================================================
 * DUPLICATE-POINT DETECTION
 *
 * Spatial hash with neighboring-cell comparisons.
 * Duplicate points are never silently removed by factories.
 * ======================================================= */

export function findPolylineDuplicatePoints(
  points,
  tolerance = POLYLINE_PRIMITIVE_CONFIG.pointTolerance,
) {
  const normalized = normalizePolylinePoints(points);

  if (!normalized || !isValidTolerance(tolerance)) {
    return null;
  }

  const cells = new Map();
  const duplicates = [];

  const limit = POLYLINE_PRIMITIVE_CONFIG.maximumDiagnosticIssues;

  const cellSize = Math.max(tolerance, POLYLINE_PRIMITIVE_CONFIG.zeroTolerance);

  let complete = true;

  for (let index = 0; index < normalized.length; index += 1) {
    const point = normalized[index];

    const cellX = Math.floor(point.x / cellSize);
    const cellY = Math.floor(point.y / cellSize);

    for (let dx = -1; dx <= 1; dx += 1) {
      for (let dy = -1; dy <= 1; dy += 1) {
        const key = `${cellX + dx}:${cellY + dy}`;

        const candidates = cells.get(key) ?? EMPTY_ARRAY;

        for (const previousIndex of candidates) {
          if (
            areLineEndpointsEqual(normalized[previousIndex], point, tolerance)
          ) {
            duplicates.push(
              Object.freeze({
                firstIndex: previousIndex,

                duplicateIndex: index,

                distance: calculateLineLength(normalized[previousIndex], point),
              }),
            );

            if (duplicates.length >= limit) {
              complete = false;

              return Object.freeze({
                hasDuplicates: true,

                complete,

                duplicates: Object.freeze(duplicates),
              });
            }
          }
        }
      }
    }

    const key = `${cellX}:${cellY}`;

    if (!cells.has(key)) {
      cells.set(key, []);
    }

    cells.get(key).push(index);
  }

  return Object.freeze({
    hasDuplicates: duplicates.length > 0,

    complete,

    duplicates: Object.freeze(duplicates),
  });
}

export function hasPolylineDuplicatePoints(points) {
  const report = findPolylineDuplicatePoints(points);

  return report === null || report.hasDuplicates;
}

export function validatePolylineDuplicatePoints(points) {
  const report = findPolylineDuplicatePoints(points);

  if (!report) {
    return result([
      issue(
        VALIDATION_CODE.INVALID_VECTOR,
        "points",
        "Unable to validate polyline points.",
      ),
    ]);
  }

  const issues = report.duplicates.map((duplicate) =>
    issue(
      VALIDATION_CODE.DUPLICATE_POINT,
      `points[${duplicate.duplicateIndex}]`,
      `Point duplicates points[${duplicate.firstIndex}].`,
    ),
  );

  return result(issues, {
    duplicateReport: report,
  });
}

/* =========================================================
 * PROFILE CLOSURE
 * ======================================================= */

export function hasRepeatedPolylineClosingPoint(
  points,
  tolerance = POLYLINE_PRIMITIVE_CONFIG.pointTolerance,
) {
  const normalized = normalizePolylinePoints(points);

  if (!normalized || normalized.length < 2 || !isValidTolerance(tolerance)) {
    return false;
  }

  return areLineEndpointsEqual(
    normalized[0],
    normalized[normalized.length - 1],
    tolerance,
  );
}

export function getPolylineClosureDiagnostics(points, closed = false) {
  const normalized = normalizePolylinePoints(points);

  if (!normalized || typeof closed !== "boolean") {
    return null;
  }

  const repeatedClosingPoint = hasRepeatedPolylineClosingPoint(normalized);

  const enoughPoints =
    normalized.length >= getMinimumPolylinePointCount(closed);

  const endpointDistance =
    normalized.length >= 2
      ? calculateLineLength(normalized[0], normalized[normalized.length - 1])
      : null;

  return Object.freeze({
    closed,

    profileType: closed
      ? POLYLINE_PROFILE_TYPE.CLOSED
      : POLYLINE_PROFILE_TYPE.OPEN,

    pointCount: normalized.length,

    enoughPoints,

    repeatedClosingPoint,

    implicitClosure: closed,

    endpointDistance,

    validClosureContract:
      enoughPoints &&
      !repeatedClosingPoint &&
      (!closed || POLYLINE_PRIMITIVE_CONFIG.allowClosed),
  });
}

/* =========================================================
 * SEGMENT INDEX GENERATION
 * ======================================================= */

export function getPolylineSegmentCount(pointCount, closed = false) {
  if (
    !Number.isSafeInteger(pointCount) ||
    typeof closed !== "boolean" ||
    pointCount < getMinimumPolylinePointCount(closed) ||
    pointCount > POLYLINE_PRIMITIVE_CONFIG.maximumPoints
  ) {
    return null;
  }

  return closed ? pointCount : pointCount - 1;
}

export function createPolylineSegmentIndices(pointCount, closed = false) {
  const segmentCount = getPolylineSegmentCount(pointCount, closed);

  if (segmentCount === null) {
    return null;
  }

  const indices = [];

  for (let index = 0; index < segmentCount; index += 1) {
    indices.push(
      Object.freeze({
        index,

        startIndex: index,

        endIndex: (index + 1) % pointCount,

        closingSegment: closed && index === segmentCount - 1,
      }),
    );
  }

  return Object.freeze(indices);
}

export function createPolylinePreviewIndices(pointCount, closed = false) {
  const segments = createPolylineSegmentIndices(pointCount, closed);

  if (!segments) {
    return null;
  }

  return Object.freeze(
    segments.flatMap((segment) => [segment.startIndex, segment.endIndex]),
  );
}

/* =========================================================
 * SEGMENT VALIDATION
 * ======================================================= */

export function validatePolylineSegments(points, closed = false) {
  const countValidation = validatePolylinePointCount(points, closed);

  if (!countValidation.valid) {
    return result(countValidation.issues, {
      segments: EMPTY_ARRAY,
    });
  }

  const normalized = normalizePolylinePoints(points);

  if (!normalized) {
    return result(
      [
        issue(
          VALIDATION_CODE.INVALID_VECTOR,
          "points",
          "Invalid polyline point coordinates.",
        ),
      ],
      { segments: EMPTY_ARRAY },
    );
  }

  const indices = createPolylineSegmentIndices(normalized.length, closed);

  const issues = [];
  const segments = [];

  for (const index of indices) {
    const start = normalized[index.startIndex];
    const end = normalized[index.endIndex];

    const validation = validateLineEndpoints(start, end);

    if (!validation.valid) {
      appendIssues(
        issues,
        prefixIssues(validation.issues, `segments[${index.index}]`),
      );

      continue;
    }

    const length = validation.length;

    if (
      length < POLYLINE_PRIMITIVE_CONFIG.minimumSegmentLength ||
      length > POLYLINE_PRIMITIVE_CONFIG.maximumSegmentLength
    ) {
      appendIssues(issues, [
        issue(
          VALIDATION_CODE.OUT_OF_RANGE,
          `segments[${index.index}].length`,
          "Segment length is outside supported limits.",
        ),
      ]);

      continue;
    }

    segments.push(
      Object.freeze({
        ...index,

        start,

        end,

        length,

        direction: calculateLineDirection(start, end),

        angle: calculateLineAngle(start, end),

        midpoint: calculateLineMidpoint(start, end),
      }),
    );
  }

  return result(issues, {
    segments: Object.freeze(segments),

    segmentCount: indices.length,

    validSegmentCount: segments.length,
  });
}

export function isDegeneratePolylineSegment(start, end) {
  const validation = validateLineEndpoints(start, end);

  return (
    !validation.valid ||
    validation.length < POLYLINE_PRIMITIVE_CONFIG.minimumSegmentLength
  );
}

/* =========================================================
 * LENGTH AND PERIMETER CALCULATIONS
 * ======================================================= */

function sumSegmentLengths(segments) {
  // Compensated summation reduces cumulative error.

  let total = 0;
  let compensation = 0;

  for (const segment of segments) {
    const adjusted = segment.length - compensation;
    const next = total + adjusted;

    compensation = next - total - adjusted;
    total = next;
  }

  return total;
}

export function calculatePolylineLength(points, closed = false) {
  const validation = validatePolylineSegments(points, closed);

  if (!validation.valid) {
    return null;
  }

  return sumSegmentLengths(validation.segments);
}

export function calculatePolylinePerimeter(points, closed = false) {
  if (closed !== true) {
    return null;
  }

  return calculatePolylineLength(points, true);
}

export function calculatePolylineAverageSegmentLength(points, closed = false) {
  const validation = validatePolylineSegments(points, closed);

  if (!validation.valid || validation.segments.length === 0) {
    return null;
  }

  return sumSegmentLengths(validation.segments) / validation.segments.length;
}

/* =========================================================
 * SIGNED AREA AND ORIENTATION
 *
 * Area is measured in square millimeters.
 * Positive signed area indicates counterclockwise winding
 * relative to the positive construction-plane normal.
 * ======================================================= */

function signedAreaFromNormalizedPoints(points) {
  const origin = points[0];

  let sum = 0;
  let compensation = 0;

  for (let index = 0; index < points.length; index += 1) {
    const current = points[index];

    const next = points[(index + 1) % points.length];

    const ax = current.x - origin.x;
    const ay = current.y - origin.y;

    const bx = next.x - origin.x;
    const by = next.y - origin.y;

    const cross = ax * by - ay * bx;

    const adjusted = cross - compensation;
    const total = sum + adjusted;

    compensation = total - sum - adjusted;
    sum = total;
  }

  return sum / 2;
}

export function calculatePolylineSignedArea(points, closed = false) {
  if (closed !== true) {
    return null;
  }

  const normalized = normalizePolylinePoints(points);

  if (!normalized || normalized.length < 3) {
    return null;
  }

  return signedAreaFromNormalizedPoints(normalized);
}

export function calculatePolylineArea(points, closed = false) {
  const area = calculatePolylineSignedArea(points, closed);

  return area === null ? null : Math.abs(area);
}

export function getPolylineOrientation(points, closed = false) {
  if (closed === false) {
    return POLYLINE_ORIENTATION.NOT_APPLICABLE;
  }

  const area = calculatePolylineSignedArea(points, closed);

  if (area === null) {
    return null;
  }

  if (Math.abs(area) < POLYLINE_PRIMITIVE_CONFIG.minimumProfileArea) {
    return POLYLINE_ORIENTATION.DEGENERATE;
  }

  return area > 0
    ? POLYLINE_ORIENTATION.COUNTERCLOCKWISE
    : POLYLINE_ORIENTATION.CLOCKWISE;
}

/* =========================================================
 * SEGMENT INTERSECTION HELPERS
 * ======================================================= */

function cross2D(a, b, c) {
  return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
}

function orientationSign(a, b, c, tolerance) {
  const length = Math.hypot(b.x - a.x, b.y - a.y);

  const cross = cross2D(a, b, c);

  const threshold = tolerance * length;

  if (Math.abs(cross) <= threshold) {
    return 0;
  }

  return cross > 0 ? 1 : -1;
}

function segmentBoundsOverlap(a, b, c, d, tolerance) {
  return (
    Math.max(a.x, b.x) + tolerance >= Math.min(c.x, d.x) &&
    Math.max(c.x, d.x) + tolerance >= Math.min(a.x, b.x) &&
    Math.max(a.y, b.y) + tolerance >= Math.min(c.y, d.y) &&
    Math.max(c.y, d.y) + tolerance >= Math.min(a.y, b.y)
  );
}

function createIntersectionResult(type, points = EMPTY_ARRAY) {
  return Object.freeze({
    intersects: type !== POLYLINE_INTERSECTION_TYPE.NONE,

    type,

    points: Object.freeze(points.map((point) => freezePoint(point))),
  });
}

function calculateCrossingPoint(a, b, c, d) {
  const rx = b.x - a.x;
  const ry = b.y - a.y;

  const sx = d.x - c.x;
  const sy = d.y - c.y;

  const denominator = rx * sy - ry * sx;

  if (denominator === 0) {
    return null;
  }

  const qx = c.x - a.x;
  const qy = c.y - a.y;

  const parameter = (qx * sy - qy * sx) / denominator;

  const point = {
    x: a.x + parameter * rx,

    y: a.y + parameter * ry,
  };

  return normalizePolylinePoint(point);
}

function uniqueIntersectionPoints(points, tolerance) {
  const unique = [];

  for (const point of points) {
    if (
      !unique.some((existing) =>
        areLineEndpointsEqual(existing, point, tolerance),
      )
    ) {
      unique.push(point);
    }
  }

  return unique;
}

/* =========================================================
 * SEGMENT INTERSECTION CLASSIFICATION
 *
 * Detects:
 * - Proper crossing
 * - Endpoint touching
 * - Collinear overlapping
 * - No intersection
 *
 * Tolerance-based preview mathematics only.
 * Not an exact CAD kernel predicate.
 * ======================================================= */

export function classifyPolylineSegmentIntersection(
  startA,
  endA,
  startB,
  endB,
  tolerance = POLYLINE_PRIMITIVE_CONFIG.intersectionTolerance,
) {
  const a = normalizePolylinePoint(startA);
  const b = normalizePolylinePoint(endA);
  const c = normalizePolylinePoint(startB);
  const d = normalizePolylinePoint(endB);

  if (
    !a ||
    !b ||
    !c ||
    !d ||
    !isValidTolerance(tolerance) ||
    isDegeneratePolylineSegment(a, b) ||
    isDegeneratePolylineSegment(c, d)
  ) {
    return null;
  }

  if (!segmentBoundsOverlap(a, b, c, d, tolerance)) {
    return createIntersectionResult(POLYLINE_INTERSECTION_TYPE.NONE);
  }

  const o1 = orientationSign(a, b, c, tolerance);
  const o2 = orientationSign(a, b, d, tolerance);
  const o3 = orientationSign(c, d, a, tolerance);
  const o4 = orientationSign(c, d, b, tolerance);

  if (o1 * o2 < 0 && o3 * o4 < 0) {
    const point = calculateCrossingPoint(a, b, c, d);

    if (!point) {
      return null;
    }

    return createIntersectionResult(POLYLINE_INTERSECTION_TYPE.CROSSING, [
      point,
    ]);
  }

  const contacts = [];

  if (isPointOnLineSegment(a, c, d, tolerance)) {
    contacts.push(a);
  }

  if (isPointOnLineSegment(b, c, d, tolerance)) {
    contacts.push(b);
  }

  if (isPointOnLineSegment(c, a, b, tolerance)) {
    contacts.push(c);
  }

  if (isPointOnLineSegment(d, a, b, tolerance)) {
    contacts.push(d);
  }

  const unique = uniqueIntersectionPoints(contacts, tolerance);

  if (unique.length === 0) {
    return createIntersectionResult(POLYLINE_INTERSECTION_TYPE.NONE);
  }

  const collinear = o1 === 0 && o2 === 0 && o3 === 0 && o4 === 0;

  if (collinear && unique.length >= 2) {
    const useX = Math.abs(b.x - a.x) >= Math.abs(b.y - a.y);

    const axis = useX ? "x" : "y";

    unique.sort((first, second) => first[axis] - second[axis]);

    return createIntersectionResult(POLYLINE_INTERSECTION_TYPE.OVERLAPPING, [
      unique[0],
      unique[unique.length - 1],
    ]);
  }

  return createIntersectionResult(POLYLINE_INTERSECTION_TYPE.TOUCHING, unique);
}

/* =========================================================
 * ADJACENT SEGMENT DETECTION
 * ======================================================= */

function getSharedSegmentPoint(first, second) {
  if (first.startIndex === second.startIndex) {
    return first.start;
  }

  if (first.startIndex === second.endIndex) {
    return first.start;
  }

  if (first.endIndex === second.startIndex) {
    return first.end;
  }

  if (first.endIndex === second.endIndex) {
    return first.end;
  }

  return null;
}

function isAllowedAdjacentIntersection(first, second, intersection, tolerance) {
  const sharedPoint = getSharedSegmentPoint(first, second);

  if (!sharedPoint) {
    return false;
  }

  return (
    intersection.type === POLYLINE_INTERSECTION_TYPE.TOUCHING &&
    intersection.points.length === 1 &&
    areLineEndpointsEqual(sharedPoint, intersection.points[0], tolerance)
  );
}

/* =========================================================
 * SELF-INTERSECTION DIAGNOSTICS
 *
 * Adjacent segments may share one common endpoint.
 * Adjacent overlapping/backtracking segments are rejected.
 * Non-adjacent intersections are rejected.
 *
 * Pairwise search is bounded by maximumPoints.
 * ======================================================= */

export function findPolylineSelfIntersections(
  points,
  closed = false,
  tolerance = POLYLINE_PRIMITIVE_CONFIG.intersectionTolerance,
) {
  if (!isValidTolerance(tolerance)) {
    return null;
  }

  const validation = validatePolylineSegments(points, closed);

  if (!validation.valid) {
    return null;
  }

  const segments = validation.segments;

  const intersections = [];

  let checkedPairs = 0;

  for (let firstIndex = 0; firstIndex < segments.length; firstIndex += 1) {
    const first = segments[firstIndex];

    for (
      let secondIndex = firstIndex + 1;
      secondIndex < segments.length;
      secondIndex += 1
    ) {
      const second = segments[secondIndex];

      checkedPairs += 1;

      if (
        !segmentBoundsOverlap(
          first.start,
          first.end,
          second.start,
          second.end,
          tolerance,
        )
      ) {
        continue;
      }

      const intersection = classifyPolylineSegmentIntersection(
        first.start,
        first.end,
        second.start,
        second.end,
        tolerance,
      );

      if (!intersection) {
        return null;
      }

      if (!intersection.intersects) {
        continue;
      }

      if (
        isAllowedAdjacentIntersection(first, second, intersection, tolerance)
      ) {
        continue;
      }

      intersections.push(
        Object.freeze({
          firstSegmentIndex: firstIndex,

          secondSegmentIndex: secondIndex,

          adjacent: getSharedSegmentPoint(first, second) !== null,

          type: intersection.type,

          points: intersection.points,
        }),
      );

      if (
        intersections.length >=
        POLYLINE_PRIMITIVE_CONFIG.maximumIntersectionReports
      ) {
        return Object.freeze({
          hasSelfIntersections: true,

          complete: false,

          checkedPairs,

          intersections: Object.freeze(intersections),
        });
      }
    }
  }

  return Object.freeze({
    hasSelfIntersections: intersections.length > 0,

    complete: true,

    checkedPairs,

    intersections: Object.freeze(intersections),
  });
}

export function hasPolylineSelfIntersections(points, closed = false) {
  const report = findPolylineSelfIntersections(points, closed);

  return report === null || report.hasSelfIntersections;
}

export function validatePolylineSelfIntersections(points, closed = false) {
  const report = findPolylineSelfIntersections(points, closed);

  if (!report) {
    return result([
      issue(
        VALIDATION_CODE.INVALID_PAYLOAD,
        "segments",
        "Unable to complete self-intersection validation.",
      ),
    ]);
  }

  const issues = report.intersections.map((intersection) =>
    issue(
      VALIDATION_CODE.DEGENERATE_GEOMETRY,
      `segments[${intersection.secondSegmentIndex}]`,
      `Segment intersects segment ${intersection.firstSegmentIndex}: ${intersection.type}.`,
    ),
  );

  return result(issues, {
    intersectionReport: report,
  });
}

/* =========================================================
 * CENTRALIZED POINT AND PROFILE VALIDATION
 * ======================================================= */

export function validatePolylinePoints(points, closed = false) {
  const countValidation = validatePolylinePointCount(points, closed);

  if (!countValidation.valid) {
    return result(countValidation.issues, {
      points: null,
    });
  }

  const serialization = validateSerializablePayload(points);

  if (!serialization.valid) {
    return result(serialization.issues, {
      points: null,
    });
  }

  const normalized = normalizePolylinePoints(points);

  if (!normalized) {
    return result(
      [
        issue(
          VALIDATION_CODE.INVALID_VECTOR,
          "points",
          "Every polyline point must contain two finite bounded coordinates.",
        ),
      ],
      { points: null },
    );
  }

  const issues = [];

  const duplicateValidation = validatePolylineDuplicatePoints(normalized);

  appendIssues(issues, duplicateValidation.issues);

  const closure = getPolylineClosureDiagnostics(normalized, closed);

  if (!closure?.validClosureContract) {
    appendIssues(issues, [
      issue(
        VALIDATION_CODE.INVALID_PAYLOAD,
        "closed",
        "Invalid profile closure. Use implicit closure without repeating the first point.",
      ),
    ]);
  }

  const segmentValidation = validatePolylineSegments(normalized, closed);

  appendIssues(issues, segmentValidation.issues);

  if (issues.length > 0) {
    return result(issues, {
      points: null,

      closure,

      segments: EMPTY_ARRAY,
    });
  }

  const intersectionValidation = validatePolylineSelfIntersections(
    normalized,
    closed,
  );

  appendIssues(issues, intersectionValidation.issues);

  const signedArea = calculatePolylineSignedArea(normalized, closed);

  if (
    closed &&
    (signedArea === null ||
      Math.abs(signedArea) < POLYLINE_PRIMITIVE_CONFIG.minimumProfileArea)
  ) {
    appendIssues(issues, [
      issue(
        VALIDATION_CODE.DEGENERATE_GEOMETRY,
        "area",
        "Closed polyline does not enclose sufficient area.",
      ),
    ]);
  }

  if (issues.length > 0) {
    return result(issues, {
      points: null,

      closure,

      intersectionReport: intersectionValidation.intersectionReport ?? null,
    });
  }

  return result([], {
    points: normalized,

    closure,

    segments: segmentValidation.segments,

    signedArea,

    intersectionReport: intersectionValidation.intersectionReport,
  });
}

export function isDegeneratePolyline(points, closed = false) {
  return !validatePolylinePoints(points, closed).valid;
}

/* =========================================================
 * LOCAL BOUNDING BOX
 * ======================================================= */

export function calculatePolylineBoundingBox2D(points) {
  const normalized = normalizePolylinePoints(points);

  if (!normalized) {
    return null;
  }

  let minX = Infinity;
  let minY = Infinity;

  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const point of normalized) {
    minX = Math.min(minX, point.x);
    minY = Math.min(minY, point.y);

    maxX = Math.max(maxX, point.x);
    maxY = Math.max(maxY, point.y);
  }

  const width = maxX - minX;
  const height = maxY - minY;

  return Object.freeze({
    min: freezePoint({
      x: minX,
      y: minY,
    }),

    max: freezePoint({
      x: maxX,
      y: maxY,
    }),

    size: freezePoint({
      x: width,
      y: height,
    }),

    center: freezePoint({
      x: minX + width / 2,
      y: minY + height / 2,
    }),

    width,

    height,
  });
}

/* =========================================================
 * CONSTRUCTION-PLANE COORDINATE CONVERSION
 * ======================================================= */

export function polylineLocalToWorld(
  points,
  plane = POLYLINE_PRIMITIVE_CONFIG.defaultPlane,
  origin = DEFAULT_ORIGIN,
) {
  const normalized = normalizePolylinePoints(points);

  const normalizedOrigin = normalizeLineOrigin(origin);

  if (!normalized || !normalizedOrigin || !isConstructionPlane(plane)) {
    return null;
  }

  const worldPoints = [];

  for (const point of normalized) {
    const converted = lineLocalToWorld(point, plane, normalizedOrigin);

    if (!converted) {
      return null;
    }

    worldPoints.push(converted);
  }

  return Object.freeze(worldPoints);
}

export function polylineWorldToLocal(
  points,
  plane = POLYLINE_PRIMITIVE_CONFIG.defaultPlane,
  origin = DEFAULT_ORIGIN,
  options = {},
) {
  if (
    !Array.isArray(points) ||
    points.length === 0 ||
    points.length > POLYLINE_PRIMITIVE_CONFIG.maximumPoints ||
    !isPlainObject(options)
  ) {
    return null;
  }

  const normalizedOrigin = normalizeLineOrigin(origin);

  if (!normalizedOrigin || !isConstructionPlane(plane)) {
    return null;
  }

  const allowedKeys = ["project", "tolerance"];

  if (Object.keys(options).some((key) => !allowedKeys.includes(key))) {
    return null;
  }

  const {
    project = false,

    tolerance = POLYLINE_PRIMITIVE_CONFIG.linearTolerance,
  } = options;

  if (typeof project !== "boolean" || !isValidTolerance(tolerance)) {
    return null;
  }

  const localPoints = [];

  for (const point of points) {
    const converted = lineWorldToLocal(point, plane, normalizedOrigin, {
      project,
      tolerance,
    });

    if (!converted) {
      return null;
    }

    localPoints.push(converted);
  }

  return Object.freeze(localPoints);
}

export function projectWorldPointsToPolylinePlane(
  points,
  plane = POLYLINE_PRIMITIVE_CONFIG.defaultPlane,
  origin = DEFAULT_ORIGIN,
) {
  const local = polylineWorldToLocal(points, plane, origin, { project: true });

  if (!local) {
    return null;
  }

  return polylineLocalToWorld(local, plane, origin);
}

export function calculatePolylineBoundingBox3D(
  points,
  plane = POLYLINE_PRIMITIVE_CONFIG.defaultPlane,
  origin = DEFAULT_ORIGIN,
) {
  const worldPoints = polylineLocalToWorld(points, plane, origin);

  return worldPoints ? createBoundingBox(worldPoints) : null;
}

/* =========================================================
 * DIMENSIONAL CALCULATIONS
 * ======================================================= */

function dimensionsFromValidation(validation, closed) {
  const segments = validation.segments;

  const length = sumSegmentLengths(segments);

  const lengths = segments.map((segment) => segment.length);

  const signedArea = validation.signedArea;

  const area = signedArea === null ? null : Math.abs(signedArea);

  const cumulativeLengths = [0];

  let runningLength = 0;

  for (const segment of segments) {
    runningLength += segment.length;

    cumulativeLengths.push(runningLength);
  }

  return Object.freeze({
    pointCount: validation.points.length,

    segmentCount: segments.length,

    length,

    perimeter: closed ? length : null,

    lengthUnit: "mm",

    area,

    signedArea,

    areaUnit: "mm2",

    angleUnit: "rad",

    minimumSegmentLength: Math.min(...lengths),

    maximumSegmentLength: Math.max(...lengths),

    averageSegmentLength: length / segments.length,

    cumulativeLengths: Object.freeze(cumulativeLengths),

    orientation: getPolylineOrientation(validation.points, closed),

    closed,

    profileType: closed
      ? POLYLINE_PROFILE_TYPE.CLOSED
      : POLYLINE_PROFILE_TYPE.OPEN,
  });
}

export function calculatePolylineDimensions(points, closed = false) {
  const validation = validatePolylinePoints(points, closed);

  if (!validation.valid) {
    return null;
  }

  return dimensionsFromValidation(validation, closed);
}

/* =========================================================
 * CLOSEST POINT ON POLYLINE
 * ======================================================= */

export function calculateClosestPointOnPolyline(point, points, closed = false) {
  const target = normalizePolylinePoint(point);

  if (!target) {
    return null;
  }

  const validation = validatePolylineSegments(points, closed);

  if (!validation.valid) {
    return null;
  }

  let closest = null;
  let cumulativeLength = 0;

  for (const segment of validation.segments) {
    const candidate = calculateClosestPointOnLine(
      target,
      segment.start,
      segment.end,
    );

    if (
      candidate &&
      (closest === null || candidate.distance < closest.distance)
    ) {
      closest = Object.freeze({
        point: candidate.point,

        distance: candidate.distance,

        segmentIndex: segment.index,

        segmentParameter: candidate.parameter,

        distanceAlongPolyline:
          cumulativeLength + segment.length * candidate.parameter,
      });
    }

    cumulativeLength += segment.length;
  }

  return closest;
}

export function isPointOnPolyline(
  point,
  points,
  closed = false,
  tolerance = POLYLINE_PRIMITIVE_CONFIG.linearTolerance,
) {
  if (!isValidTolerance(tolerance)) {
    return false;
  }

  const closest = calculateClosestPointOnPolyline(point, points, closed);

  return closest !== null && closest.distance <= tolerance;
}

/* =========================================================
 * POINT AT DISTANCE ALONG POLYLINE
 * ======================================================= */

export function calculatePolylinePointAtDistance(
  points,
  distance,
  closed = false,
) {
  if (!isFiniteNumber(distance) || distance < 0) {
    return null;
  }

  const validation = validatePolylineSegments(points, closed);

  if (!validation.valid) {
    return null;
  }

  const totalLength = sumSegmentLengths(validation.segments);

  if (distance > totalLength) {
    return null;
  }

  let remaining = distance;

  for (const segment of validation.segments) {
    if (
      remaining <= segment.length ||
      segment.index === validation.segments.length - 1
    ) {
      const parameter = Math.max(0, Math.min(1, remaining / segment.length));

      return Object.freeze({
        point: freezePoint({
          x: segment.start.x + (segment.end.x - segment.start.x) * parameter,

          y: segment.start.y + (segment.end.y - segment.start.y) * parameter,
        }),

        segmentIndex: segment.index,

        segmentParameter: parameter,

        distanceAlongPolyline: distance,
      });
    }

    remaining -= segment.length;
  }

  return null;
}

/* =========================================================
 * PREVIEW RESOURCE-BUDGET VALIDATION
 * ======================================================= */

export function validatePolylinePreviewResourceBudget(
  pointCount,
  closed = false,
  existing = {},
) {
  const segmentCount = getPolylineSegmentCount(pointCount, closed);

  if (segmentCount === null) {
    return result([
      issue(
        VALIDATION_CODE.OUT_OF_RANGE,
        "pointCount",
        "Invalid preview point or segment count.",
      ),
    ]);
  }

  if (!isPlainObject(existing)) {
    return result([
      issue(
        VALIDATION_CODE.INVALID_TYPE,
        "existing",
        "Expected existing preview resource counts.",
      ),
    ]);
  }

  const serialization = validateSerializablePayload(existing);

  if (!serialization.valid) {
    return result(serialization.issues);
  }

  const allowedKeys = ["previewObjects", "previewVertices"];

  const issues = [];

  for (const key of Object.keys(existing)) {
    if (!allowedKeys.includes(key)) {
      issues.push(
        issue(
          VALIDATION_CODE.INVALID_PAYLOAD,
          key,
          "Unsupported preview resource counter.",
        ),
      );
    }
  }

  const existingObjects = hasOwn(existing, "previewObjects")
    ? existing.previewObjects
    : 0;

  const existingVertices = hasOwn(existing, "previewVertices")
    ? existing.previewVertices
    : 0;

  for (const [key, value] of [
    ["previewObjects", existingObjects],
    ["previewVertices", existingVertices],
  ]) {
    if (!Number.isSafeInteger(value) || value < 0) {
      issues.push(
        issue(
          VALIDATION_CODE.OUT_OF_RANGE,
          key,
          "Resource counts must be non-negative safe integers.",
        ),
      );
    }
  }

  if (issues.length > 0) {
    return result(issues);
  }

  const resources = Object.freeze({
    previewObjects: existingObjects + 1,

    previewVertices: existingVertices + pointCount,

    verticesPerEntity: pointCount,

    previewSegments: segmentCount,
  });

  const validation = validateResourceBudget(resources);

  appendIssues(issues, validation.issues);

  if (pointCount > POLYLINE_PRIMITIVE_CONFIG.maximumPreviewVertices) {
    appendIssues(issues, [
      issue(
        VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
        "verticesPerEntity",
        "Polyline exceeds the preview vertex limit.",
      ),
    ]);
  }

  if (segmentCount > POLYLINE_PRIMITIVE_CONFIG.maximumPreviewSegments) {
    appendIssues(issues, [
      issue(
        VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
        "previewSegments",
        "Polyline exceeds the preview segment limit.",
      ),
    ]);
  }

  return result(issues, {
    resources,

    requiredResources: Object.freeze({
      previewObjects: 1,

      previewVertices: pointCount,

      verticesPerEntity: pointCount,

      previewSegments: segmentCount,
    }),
  });
}

/* =========================================================
 * INPUT NORMALIZATION
 * ======================================================= */

export function normalizePolylineParameters(input) {
  if (!isPlainObject(input)) {
    return result(
      [
        issue(
          VALIDATION_CODE.INVALID_TYPE,
          "input",
          "Polyline parameters must be a plain object.",
        ),
      ],
      { parameters: null },
    );
  }

  const serialization = validateSerializablePayload(input);

  if (!serialization.valid) {
    return result(serialization.issues, {
      parameters: null,
    });
  }

  const allowedKeys = [
    "id",
    "sketchId",
    "points",
    "closed",
    "plane",
    "origin",
    "construction",
  ];

  const issues = [];

  for (const key of Object.keys(input)) {
    if (!allowedKeys.includes(key)) {
      appendIssues(issues, [
        issue(
          VALIDATION_CODE.INVALID_PAYLOAD,
          key,
          "Unsupported polyline parameter.",
        ),
      ]);
    }
  }

  if (!isValidLineIdentifier(input.id)) {
    appendIssues(issues, [
      issue(
        VALIDATION_CODE.INVALID_IDENTIFIER,
        "id",
        "A valid polyline identifier is required.",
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

  const closed = hasOwn(input, "closed")
    ? input.closed
    : POLYLINE_PRIMITIVE_CONFIG.defaultClosed;

  const plane = hasOwn(input, "plane")
    ? input.plane
    : POLYLINE_PRIMITIVE_CONFIG.defaultPlane;

  const origin = normalizeLineOrigin(
    hasOwn(input, "origin") ? input.origin : DEFAULT_ORIGIN,
  );

  const construction = hasOwn(input, "construction")
    ? input.construction
    : false;

  if (typeof closed !== "boolean") {
    appendIssues(issues, [
      issue(
        VALIDATION_CODE.INVALID_TYPE,
        "closed",
        "The closed flag must be boolean.",
      ),
    ]);
  }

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
        "Construction geometry flag must be boolean.",
      ),
    ]);
  }

  if (issues.length > 0) {
    return result(issues, {
      parameters: null,
    });
  }

  const validation = validatePolylinePoints(input.points, closed);

  if (!validation.valid) {
    return result(validation.issues, {
      parameters: null,
    });
  }

  const worldPoints = polylineLocalToWorld(validation.points, plane, origin);

  if (!worldPoints) {
    return result(
      [
        issue(
          VALIDATION_CODE.OUT_OF_RANGE,
          "worldCoordinates",
          "Converted world coordinates exceed supported limits.",
        ),
      ],
      { parameters: null },
    );
  }

  return result([], {
    parameters: Object.freeze({
      id: input.id,

      sketchId: input.sketchId ?? null,

      type: POLYLINE_PRIMITIVE_TYPE,

      points: validation.points,

      closed,

      plane,

      origin,

      construction,

      worldPoints,
    }),

    pointValidation: validation,
  });
}

/* =========================================================
 * IMMUTABLE POLYLINE DESCRIPTOR FACTORY
 *
 * Creates serializable data only.
 * Does not modify workspace or sketch stores.
 * ======================================================= */

export function tryCreatePolyline(input) {
  const validation = normalizePolylineParameters(input);

  if (!validation.valid) {
    return result(validation.issues, {
      polyline: null,
    });
  }

  const parameters = validation.parameters;

  const pointValidation = validation.pointValidation;

  const dimensions = dimensionsFromValidation(
    pointValidation,
    parameters.closed,
  );

  const bounds2D = calculatePolylineBoundingBox2D(parameters.points);

  const bounds3D = createBoundingBox(parameters.worldPoints);

  if (!bounds2D || !bounds3D) {
    return result(
      [
        issue(
          VALIDATION_CODE.INVALID_VECTOR,
          "bounds",
          "Unable to calculate polyline bounds.",
        ),
      ],
      { polyline: null },
    );
  }

  const segments = Object.freeze(
    pointValidation.segments.map((segment) =>
      Object.freeze({
        ...segment,

        worldDirection: calculateLineWorldDirection(
          segment.start,
          segment.end,
          parameters.plane,
        ),
      }),
    ),
  );

  const polyline = Object.freeze({
    kind: POLYLINE_DESCRIPTOR_KIND.POLYLINE,

    version: POLYLINE_PRIMITIVE_VERSION,

    id: parameters.id,

    sketchId: parameters.sketchId,

    type: POLYLINE_PRIMITIVE_TYPE,

    mode: "preview",

    status: POLYLINE_PRIMITIVE_STATUS.VALID,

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
      points: parameters.points,

      closed: parameters.closed,
    }),

    dimensions,

    segments,

    world: Object.freeze({
      points: parameters.worldPoints,
    }),

    bounds: Object.freeze({
      local: bounds2D,

      world: bounds3D,
    }),

    profile: Object.freeze({
      type: dimensions.profileType,

      closed: parameters.closed,

      simple: true,

      selfIntersecting: false,

      repeatedClosingPoint: false,

      implicitClosure: parameters.closed,

      orientation: dimensions.orientation,

      previewProfileValid: parameters.closed,

      exactProfileValidated: false,

      manufacturingValidated: false,
    }),

    flags: Object.freeze({
      immutable: true,

      serializable: true,

      previewOnly: true,

      closed: parameters.closed,

      degenerate: false,

      executionEnabled: false,

      exactGeometry: false,

      persistent: false,
    }),
  });

  const serialization = validateSerializablePayload(polyline);

  if (!serialization.valid) {
    return result(serialization.issues, {
      polyline: null,
    });
  }

  return result([], { polyline });
}

export function createPolyline(input) {
  const creation = tryCreatePolyline(input);

  if (!creation.valid) {
    throwValidationError(creation);
  }

  return creation.polyline;
}

/* =========================================================
 * OPEN AND CLOSED POLYLINE FACTORIES
 * ======================================================= */

export function tryCreateOpenPolyline(input) {
  if (!isPlainObject(input)) {
    return tryCreatePolyline(input);
  }

  const serialization = validateSerializablePayload(input);

  if (!serialization.valid) {
    return result(serialization.issues, {
      polyline: null,
    });
  }

  if (hasOwn(input, "closed") && input.closed !== false) {
    return result(
      [
        issue(
          VALIDATION_CODE.INVALID_PAYLOAD,
          "closed",
          "Open polyline factory requires closed=false.",
        ),
      ],
      { polyline: null },
    );
  }

  return tryCreatePolyline({
    ...input,
    closed: false,
  });
}

export function createOpenPolyline(input) {
  const creation = tryCreateOpenPolyline(input);

  if (!creation.valid) {
    throwValidationError(creation);
  }

  return creation.polyline;
}

export function tryCreateClosedPolyline(input) {
  if (!isPlainObject(input)) {
    return tryCreatePolyline(input);
  }

  const serialization = validateSerializablePayload(input);

  if (!serialization.valid) {
    return result(serialization.issues, {
      polyline: null,
    });
  }

  if (hasOwn(input, "closed") && input.closed !== true) {
    return result(
      [
        issue(
          VALIDATION_CODE.INVALID_PAYLOAD,
          "closed",
          "Closed polyline factory requires closed=true.",
        ),
      ],
      { polyline: null },
    );
  }

  return tryCreatePolyline({
    ...input,
    closed: true,
  });
}

export function createClosedPolyline(input) {
  const creation = tryCreateClosedPolyline(input);

  if (!creation.valid) {
    throwValidationError(creation);
  }

  return creation.polyline;
}

/* =========================================================
 * DESCRIPTOR VALIDATION
 * ======================================================= */

export function isPolylineDescriptor(value) {
  return (
    isPlainObject(value) &&
    value.kind === POLYLINE_DESCRIPTOR_KIND.POLYLINE &&
    value.version === POLYLINE_PRIMITIVE_VERSION &&
    value.type === POLYLINE_PRIMITIVE_TYPE &&
    value.mode === "preview" &&
    isPlainObject(value.parameters)
  );
}

function descriptorToInput(polyline) {
  return {
    id: polyline.id,

    ...(polyline.sketchId === null ? {} : { sketchId: polyline.sketchId }),

    points: polyline.parameters.points,

    closed: polyline.parameters.closed,

    plane: polyline.plane,

    origin: polyline.origin,

    construction: polyline.construction,
  };
}

export function validatePolylineDescriptor(polyline) {
  const serialization = validateSerializablePayload(polyline);

  if (!serialization.valid) {
    return result(serialization.issues);
  }

  if (!isPolylineDescriptor(polyline)) {
    return result([
      issue(
        VALIDATION_CODE.INVALID_PAYLOAD,
        "polyline",
        "Invalid polyline descriptor.",
      ),
    ]);
  }

  const rebuilt = tryCreatePolyline(descriptorToInput(polyline));

  if (!rebuilt.valid) {
    return result(rebuilt.issues);
  }

  if (!compareSerializableValues(polyline, rebuilt.polyline)) {
    return result([
      issue(
        VALIDATION_CODE.INVALID_PAYLOAD,
        "polyline",
        "Polyline descriptor contains inconsistent or unsupported data.",
      ),
    ]);
  }

  return result([], {
    normalizedPolyline: rebuilt.polyline,
  });
}

/* =========================================================
 * IMMUTABLE DESCRIPTOR UPDATES
 *
 * These functions return new descriptors.
 * They do not execute commands or mutate workspace state.
 * ======================================================= */

export function tryUpdatePolyline(polyline, changes = {}) {
  const validation = validatePolylineDescriptor(polyline);

  if (!validation.valid) {
    return result(validation.issues, {
      polyline: null,
    });
  }

  if (!isPlainObject(changes)) {
    return result(
      [
        issue(
          VALIDATION_CODE.INVALID_TYPE,
          "changes",
          "Expected a plain changes object.",
        ),
      ],
      { polyline: null },
    );
  }

  const serialization = validateSerializablePayload(changes);

  if (!serialization.valid) {
    return result(serialization.issues, {
      polyline: null,
    });
  }

  const allowedKeys = ["points", "closed", "construction"];

  for (const key of Object.keys(changes)) {
    if (!allowedKeys.includes(key)) {
      return result(
        [
          issue(
            VALIDATION_CODE.INVALID_PAYLOAD,
            key,
            "This descriptor property cannot be updated.",
          ),
        ],
        { polyline: null },
      );
    }
  }

  return tryCreatePolyline({
    ...descriptorToInput(polyline),
    ...changes,
  });
}

export function tryAppendPolylinePoint(polyline, point) {
  const validation = validatePolylineDescriptor(polyline);

  if (!validation.valid) {
    return result(validation.issues, {
      polyline: null,
    });
  }

  if (polyline.parameters.closed) {
    return result(
      [
        issue(
          VALIDATION_CODE.INVALID_PAYLOAD,
          "closed",
          "Open the polyline before appending a point.",
        ),
      ],
      { polyline: null },
    );
  }

  return tryCreatePolyline({
    ...descriptorToInput(polyline),

    points: [...polyline.parameters.points, point],
  });
}

export function tryInsertPolylinePoint(polyline, index, point) {
  const validation = validatePolylineDescriptor(polyline);

  if (!validation.valid) {
    return result(validation.issues, {
      polyline: null,
    });
  }

  const points = [...polyline.parameters.points];

  if (!Number.isSafeInteger(index) || index < 0 || index > points.length) {
    return result(
      [
        issue(
          VALIDATION_CODE.OUT_OF_RANGE,
          "index",
          "Invalid insertion index.",
        ),
      ],
      { polyline: null },
    );
  }

  points.splice(index, 0, point);

  return tryCreatePolyline({
    ...descriptorToInput(polyline),
    points,
  });
}

export function tryReplacePolylinePoint(polyline, index, point) {
  const validation = validatePolylineDescriptor(polyline);

  if (!validation.valid) {
    return result(validation.issues, {
      polyline: null,
    });
  }

  const points = [...polyline.parameters.points];

  if (!Number.isSafeInteger(index) || index < 0 || index >= points.length) {
    return result(
      [issue(VALIDATION_CODE.OUT_OF_RANGE, "index", "Invalid point index.")],
      { polyline: null },
    );
  }

  points[index] = point;

  return tryCreatePolyline({
    ...descriptorToInput(polyline),
    points,
  });
}

export function tryRemovePolylinePoint(polyline, index) {
  const validation = validatePolylineDescriptor(polyline);

  if (!validation.valid) {
    return result(validation.issues, {
      polyline: null,
    });
  }

  const points = [...polyline.parameters.points];

  if (!Number.isSafeInteger(index) || index < 0 || index >= points.length) {
    return result(
      [issue(VALIDATION_CODE.OUT_OF_RANGE, "index", "Invalid removal index.")],
      { polyline: null },
    );
  }

  points.splice(index, 1);

  return tryCreatePolyline({
    ...descriptorToInput(polyline),
    points,
  });
}

export function closePolyline(polyline) {
  return tryUpdatePolyline(polyline, {
    closed: true,
  });
}

export function openPolyline(polyline) {
  return tryUpdatePolyline(polyline, {
    closed: false,
  });
}

export function reversePolyline(polyline) {
  const validation = validatePolylineDescriptor(polyline);

  if (!validation.valid) {
    return result(validation.issues, {
      polyline: null,
    });
  }

  return tryCreatePolyline({
    ...descriptorToInput(polyline),

    points: [...polyline.parameters.points].reverse(),
  });
}

/* =========================================================
 * SKETCH TYPES / SKETCH UTILS POINT ADAPTERS
 *
 * No unverified upstream factory calls.
 * ======================================================= */

export function toSketchTypesPolylineParameters(polyline) {
  const validation = validatePolylineDescriptor(polyline);

  if (!validation.valid) {
    return null;
  }

  return Object.freeze({
    points: toPolylinePointTuples(polyline.parameters.points),

    closed: polyline.parameters.closed,
  });
}

export function toSketchUtilsPolylineParameters(polyline) {
  const validation = validatePolylineDescriptor(polyline);

  if (!validation.valid) {
    return null;
  }

  return Object.freeze({
    points: Object.freeze(
      polyline.parameters.points.map((point) => freezePoint(point)),
    ),

    closed: polyline.parameters.closed,
  });
}

/* =========================================================
 * SERIALIZABLE PREVIEW DESCRIPTOR
 *
 * Uses indexed line segments.
 *
 * Open:
 * [0, 1, 1, 2, 2, 3]
 *
 * Closed:
 * [0, 1, 1, 2, 2, 3, 3, 0]
 *
 * No Three.js instances or native CAD handles.
 * ======================================================= */

export function tryCreatePolylinePreviewDescriptor(polyline, options = {}) {
  const validation = validatePolylineDescriptor(polyline);

  if (!validation.valid) {
    return result(validation.issues, {
      preview: null,
    });
  }

  if (!isPlainObject(options)) {
    return result(
      [
        issue(
          VALIDATION_CODE.INVALID_TYPE,
          "options",
          "Invalid preview options.",
        ),
      ],
      { preview: null },
    );
  }

  const serialization = validateSerializablePayload(options);

  if (!serialization.valid) {
    return result(serialization.issues, {
      preview: null,
    });
  }

  const allowedKeys = ["existingResources", "coordinateSpace"];

  for (const key of Object.keys(options)) {
    if (!allowedKeys.includes(key)) {
      return result(
        [
          issue(
            VALIDATION_CODE.INVALID_PAYLOAD,
            key,
            "Unsupported preview option.",
          ),
        ],
        { preview: null },
      );
    }
  }

  const coordinateSpace = hasOwn(options, "coordinateSpace")
    ? options.coordinateSpace
    : POLYLINE_COORDINATE_SPACE.WORLD;

  if (
    coordinateSpace !== POLYLINE_COORDINATE_SPACE.WORLD &&
    coordinateSpace !== POLYLINE_COORDINATE_SPACE.LOCAL
  ) {
    return result(
      [
        issue(
          VALIDATION_CODE.UNSUPPORTED_COORDINATE_SPACE,
          "coordinateSpace",
          "Unsupported preview coordinate space.",
        ),
      ],
      { preview: null },
    );
  }

  const normalized = validation.normalizedPolyline;

  const pointCount = normalized.parameters.points.length;

  const closed = normalized.parameters.closed;

  const budget = validatePolylinePreviewResourceBudget(
    pointCount,
    closed,
    hasOwn(options, "existingResources") ? options.existingResources : {},
  );

  if (!budget.valid) {
    return result(prefixIssues(budget.issues, "resources"), { preview: null });
  }

  const vertices =
    coordinateSpace === POLYLINE_COORDINATE_SPACE.WORLD
      ? Object.freeze(
          normalized.world.points.map((point) => freezeWorldPoint(point)),
        )
      : Object.freeze(
          normalized.parameters.points.map((point) =>
            freezeWorldPoint({
              x: point.x,

              y: point.y,

              z: 0,
            }),
          ),
        );

  const positions = Object.freeze(
    vertices.flatMap((vertex) => [vertex.x, vertex.y, vertex.z]),
  );

  const indices = createPolylinePreviewIndices(pointCount, closed);

  const bounds = createBoundingBox(vertices);

  if (!indices || !bounds) {
    return result(
      [
        issue(
          VALIDATION_CODE.INVALID_PAYLOAD,
          "preview",
          "Unable to create valid preview geometry data.",
        ),
      ],
      { preview: null },
    );
  }

  const preview = Object.freeze({
    kind: POLYLINE_DESCRIPTOR_KIND.PREVIEW,

    version: POLYLINE_PRIMITIVE_VERSION,

    sourceId: normalized.id,

    primitive: POLYLINE_PRIMITIVE_TYPE,

    mode: "preview",

    topology: POLYLINE_PRIMITIVE_CONFIG.previewTopology,

    coordinateSpace,

    coordinateConvention:
      coordinateSpace === POLYLINE_COORDINATE_SPACE.WORLD
        ? "world-xyz"
        : "plane-uvn",

    plane: normalized.plane,

    origin: normalized.origin,

    lengthUnit: "mm",

    closed,

    vertexCount: pointCount,

    segmentCount: normalized.dimensions.segmentCount,

    indexCount: indices.length,

    vertices,

    positions,

    indices,

    bounds,

    construction: normalized.construction,

    appearance: Object.freeze({
      useCentralizedTheme: true,

      semanticRole: normalized.construction
        ? "sketch-construction"
        : "sketch-polyline",
    }),

    resources: budget.requiredResources,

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

  const previewValidation = validateSerializablePayload(preview);

  if (!previewValidation.valid) {
    return result(previewValidation.issues, {
      preview: null,
    });
  }

  return result([], {
    preview,

    resourceBudget: budget.resources,
  });
}

export function createPolylinePreviewDescriptor(polyline, options = {}) {
  const creation = tryCreatePolylinePreviewDescriptor(polyline, options);

  if (!creation.valid) {
    throwValidationError(creation);
  }

  return creation.preview;
}

/* =========================================================
 * PREVIEW DESCRIPTOR VALIDATION
 * ======================================================= */

export function validatePolylinePreviewDescriptor(
  preview,
  sourcePolyline,
  existingResources = {},
) {
  const serialization = validateSerializablePayload(preview);

  if (!serialization.valid) {
    return result(serialization.issues);
  }

  if (
    !isPlainObject(preview) ||
    preview.kind !== POLYLINE_DESCRIPTOR_KIND.PREVIEW
  ) {
    return result([
      issue(
        VALIDATION_CODE.INVALID_PAYLOAD,
        "preview",
        "Invalid polyline preview descriptor.",
      ),
    ]);
  }

  const rebuilt = tryCreatePolylinePreviewDescriptor(sourcePolyline, {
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
        "Preview data does not match the source polyline.",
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

export function isPolylinePrimitiveExecutionEnabled() {
  return false;
}

export function isPolylineInteractiveDrawingEnabled() {
  return false;
}

export function isPolylineExactGeometryEnabled() {
  return false;
}

export function validatePolylineExecutionAvailability() {
  return result([
    issue(
      VALIDATION_CODE.EXECUTION_DISABLED,
      "execution",
      "Polyline execution remains disabled during the descriptor foundation phase.",
    ),
  ]);
}

/* =========================================================
 * COMPATIBILITY DIAGNOSTICS
 * ======================================================= */

export function validatePolylinePrimitiveCompatibility() {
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
    "line-primitive-version",
    LINE_PRIMITIVE_VERSION === "1.0.0",
    "Line primitive foundation version.",
  );

  addCheck(
    "primitive-identifier",
    POLYLINE_PRIMITIVE_TYPE === "polyline",
    "Polyline primitive identifier.",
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
    "default-plane",
    isConstructionPlane(POLYLINE_PRIMITIVE_CONFIG.defaultPlane),
    "Default construction plane.",
  );

  addCheck(
    "polyline-configuration",
    POLYLINE_CONFIG.planned === true &&
      POLYLINE_CONFIG.enabled === false &&
      POLYLINE_CONFIG.minimumPoints === 2 &&
      POLYLINE_CONFIG.maximumPoints >= 3 &&
      POLYLINE_CONFIG.minimumSegmentLength > 0,
    "Polyline configuration contract.",
  );

  addCheck(
    "closed-profile-configuration",
    POLYLINE_CONFIG.allowClosed === true &&
      POLYLINE_CONFIG.defaultClosed === false,
    "Explicit closed-profile configuration.",
  );

  addCheck(
    "intersection-tolerance",
    isValidTolerance(POLYLINE_PRIMITIVE_CONFIG.intersectionTolerance),
    "Intersection tolerance is within supported limits.",
  );

  addCheck(
    "preview-resource-limits",
    POLYLINE_PRIMITIVE_CONFIG.maximumPreviewVertices >= 3 &&
      POLYLINE_PRIMITIVE_CONFIG.maximumPreviewSegments >= 3,
    "Minimum closed polyline preview requirements.",
  );

  addCheck(
    "execution-disabled",
    BASIC_TOOLS_FEATURES.sketchPrimitiveExecution === false &&
      BASIC_TOOLS_FEATURES.sketchInteraction === false &&
      BASIC_TOOLS_FEATURES.commandExecution === false &&
      BASIC_TOOLS_FEATURES.previewGeometryExecution === false,
    "Primitive, command and preview execution restrictions.",
  );

  addCheck(
    "restricted-capabilities",
    BASIC_TOOLS_RESTRICTED_CAPABILITIES.every(
      (capability) => BASIC_TOOLS_FEATURES[capability] === false,
    ),
    "All restricted capabilities remain disabled.",
  );

  try {
    const compatibility = validateBasicToolsUtilsCompatibility();

    addCheck(
      "basic-utilities-compatibility",
      compatibility.valid === true,
      "Basic tools utilities compatibility.",
    );
  } catch (error) {
    addCheck("basic-utilities-compatibility", false, String(error.message));
  }

  try {
    const compatibility = validateLinePrimitiveCompatibility();

    addCheck(
      "line-primitive-compatibility",
      compatibility.valid === true,
      "Line primitive dependency compatibility.",
    );

    if (!compatibility.fullyVerified) {
      addUnverified(
        "line-primitive-full-integration",
        "Line primitive integration remains unverified.",
      );
    }
  } catch (error) {
    addCheck("line-primitive-compatibility", false, String(error.message));
  }

  addCheck(
    "line-mathematical-contract",
    calculateLineLength([0, 0], [3, 4]) === 5 &&
      validateLineEndpoints([0, 0], [3, 4]).valid,
    "Reused line mathematics and validation.",
  );

  addCheck(
    "sketch-types-module-available",
    Object.keys(sketchTypes).length > 0,
    "Sketch types module is available.",
  );

  addCheck(
    "sketch-utils-module-available",
    Object.keys(sketchUtils).length > 0,
    "Sketch utilities module is available.",
  );

  addCheck(
    "tuple-point-adapter",
    compareSerializableValues(
      toPolylinePointTuples([
        { x: 0, y: 0 },
        { x: 3, y: 4 },
      ]),
      [
        [0, 0],
        [3, 4],
      ],
    ),
    "Sketch types tuple coordinate adapter.",
  );

  addCheck(
    "object-point-adapter",
    compareSerializableValues(
      normalizePolylinePoints([
        [0, 0],
        [3, 4],
      ]),
      [
        { x: 0, y: 0 },
        { x: 3, y: 4 },
      ],
    ),
    "Sketch utilities object coordinate adapter.",
  );

  addUnverified(
    "sketch-types-factory-contract",
    "Complete upstream polyline factory signatures require repository verification.",
  );

  addUnverified(
    "sketch-utils-semantic-contract",
    "Upstream profile and intersection semantics require repository verification.",
  );

  addUnverified(
    "workspace-integration",
    "Polyline descriptors are not connected to workspace state.",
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

export function createPolylinePrimitiveDiagnostics() {
  return Object.freeze({
    metadata: POLYLINE_PRIMITIVE_METADATA,

    configuration: POLYLINE_PRIMITIVE_CONFIG,

    compatibility: validatePolylinePrimitiveCompatibility(),

    implementation: Object.freeze({
      immutableDescriptors: true,

      safeFactories: true,

      openProfiles: true,

      closedProfiles: true,

      segmentValidation: true,

      duplicatePointDetection: true,

      selfIntersectionDiagnostics: true,

      profileClosure: true,

      dimensionalCalculations: true,

      coordinateConversion: true,

      boundingBoxes: true,

      serializablePreviewDescriptors: true,

      resourceBudgetValidation: true,

      interactiveExecution: false,

      primitiveExecution: false,

      commandExecution: false,

      exactCadModeling: false,

      geometryWorkerExecution: false,

      projectPersistence: false,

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
      intersectionMethod: "tolerance-based-pairwise",

      exactIntersectionPredicates: false,

      selfIntersectionComplexity: "O(n^2)",

      previewMayRequireFutureSegmentation: true,

      manufacturingValidation: false,
    }),

    runtimeVerified: false,
  });
}

/* =========================================================
 * ISOLATED SELF-CHECKS
 *
 * No test framework.
 * No additional files.
 * No automatic execution during module import.
 * ======================================================= */

export function runPolylinePrimitiveSelfChecks() {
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

  const openPoints = [
    [0, 0],
    [3, 0],
    [3, 4],
  ];

  const squarePoints = [
    [0, 0],
    [10, 0],
    [10, 10],
    [0, 10],
  ];

  const openInput = {
    id: "polyline-open-001",

    points: openPoints,

    plane: "XZ",

    closed: false,
  };

  const closedInput = {
    id: "polyline-closed-001",

    points: squarePoints,

    plane: "XZ",

    closed: true,
  };

  /* -------------------------------------------------------
   * POINT VALIDATION
   * ----------------------------------------------------- */

  check("tuple-point-normalization", () => {
    const point = normalizePolylinePoint([3, 4]);

    return point.x === 3 && point.y === 4;
  });

  check("object-point-normalization", () => {
    const point = normalizePolylinePoint({
      x: 3,
      y: 4,
    });

    return point.x === 3 && point.y === 4;
  });

  check("uv-point-normalization", () => {
    const point = normalizePolylinePoint({
      u: 3,
      v: 4,
    });

    return point.x === 3 && point.y === 4;
  });

  check("invalid-point-rejected", () => {
    return normalizePolylinePoint([1, 2, 3]) === null;
  });

  check("non-finite-point-rejected", () => {
    return (
      normalizePolylinePoint([Infinity, 0]) === null &&
      normalizePolylinePoint([NaN, 0]) === null
    );
  });

  check("sparse-point-array-rejected", () => {
    const points = new Array(3);

    points[0] = [0, 0];
    points[2] = [10, 10];

    return normalizePolylinePoints(points) === null;
  });

  check("minimum-open-point-count", () => {
    return validatePolylinePointCount(
      [
        [0, 0],
        [1, 1],
      ],
      false,
    ).valid;
  });

  check("insufficient-open-points", () => {
    return !validatePolylinePointCount([[0, 0]], false).valid;
  });

  check("insufficient-closed-points", () => {
    return !validatePolylinePointCount(
      [
        [0, 0],
        [1, 1],
      ],
      true,
    ).valid;
  });

  check("maximum-point-count", () => {
    const points = Array.from(
      {
        length: POLYLINE_PRIMITIVE_CONFIG.maximumPoints + 1,
      },
      (_, index) => [index, 0],
    );

    return !validatePolylinePointCount(points, false).valid;
  });

  /* -------------------------------------------------------
   * DUPLICATE POINTS AND CLOSURE
   * ----------------------------------------------------- */

  check("unique-points", () => {
    return !findPolylineDuplicatePoints(squarePoints).hasDuplicates;
  });

  check("duplicate-points", () => {
    return findPolylineDuplicatePoints([
      [0, 0],
      [5, 0],
      [0, 0],
    ]).hasDuplicates;
  });

  check("near-duplicate-points", () => {
    return findPolylineDuplicatePoints([
      [0, 0],
      [5, 0],
      [POLYLINE_PRIMITIVE_CONFIG.pointTolerance / 2, 0],
    ]).hasDuplicates;
  });

  check("duplicate-neighbor-cell", () => {
    const tolerance = POLYLINE_PRIMITIVE_CONFIG.pointTolerance;

    return findPolylineDuplicatePoints([
      [tolerance * 0.9, 0],
      [tolerance * 1.1, 0],
    ]).hasDuplicates;
  });

  check("repeated-closing-point-rejected", () => {
    return !validatePolylinePoints([...squarePoints, squarePoints[0]], true)
      .valid;
  });

  check("implicit-profile-closure", () => {
    const closure = getPolylineClosureDiagnostics(squarePoints, true);

    return (
      closure.validClosureContract &&
      closure.implicitClosure &&
      !closure.repeatedClosingPoint
    );
  });

  /* -------------------------------------------------------
   * SEGMENT INDICES AND VALIDATION
   * ----------------------------------------------------- */

  check("open-segment-count", () => {
    return getPolylineSegmentCount(4, false) === 3;
  });

  check("closed-segment-count", () => {
    return getPolylineSegmentCount(4, true) === 4;
  });

  check("open-segment-indices", () => {
    return compareSerializableValues(
      createPolylinePreviewIndices(4, false),
      [0, 1, 1, 2, 2, 3],
    );
  });

  check("closed-segment-indices", () => {
    return compareSerializableValues(
      createPolylinePreviewIndices(4, true),
      [0, 1, 1, 2, 2, 3, 3, 0],
    );
  });

  check("closing-segment-flag", () => {
    const segments = createPolylineSegmentIndices(4, true);

    return segments[3].closingSegment && segments[3].endIndex === 0;
  });

  check("valid-segments", () => {
    return validatePolylineSegments(openPoints, false).valid;
  });

  check("zero-length-segment-rejected", () => {
    return !validatePolylineSegments(
      [
        [0, 0],
        [0, 0],
        [5, 0],
      ],
      false,
    ).valid;
  });

  check("short-segment-rejected", () => {
    return isDegeneratePolylineSegment(
      [0, 0],
      [POLYLINE_PRIMITIVE_CONFIG.minimumSegmentLength / 2, 0],
    );
  });

  /* -------------------------------------------------------
   * DIMENSIONS AND AREA
   * ----------------------------------------------------- */

  check("open-polyline-length", () => {
    return close(calculatePolylineLength(openPoints, false), 7);
  });

  check("closed-polyline-length", () => {
    return close(calculatePolylineLength(squarePoints, true), 40);
  });

  check("closed-perimeter", () => {
    return close(calculatePolylinePerimeter(squarePoints, true), 40);
  });

  check("open-perimeter-not-applicable", () => {
    return calculatePolylinePerimeter(openPoints, false) === null;
  });

  check("average-segment-length", () => {
    return close(calculatePolylineAverageSegmentLength(openPoints, false), 3.5);
  });

  check("closed-area", () => {
    return close(calculatePolylineArea(squarePoints, true), 100);
  });

  check("open-area-not-applicable", () => {
    return calculatePolylineArea(openPoints, false) === null;
  });

  check("counterclockwise-orientation", () => {
    return (
      getPolylineOrientation(squarePoints, true) ===
      POLYLINE_ORIENTATION.COUNTERCLOCKWISE
    );
  });

  check("clockwise-orientation", () => {
    return (
      getPolylineOrientation([...squarePoints].reverse(), true) ===
      POLYLINE_ORIENTATION.CLOCKWISE
    );
  });

  check("translated-profile-area", () => {
    const translated = squarePoints.map(([x, y]) => [x + 50000, y + 50000]);

    return close(calculatePolylineArea(translated, true), 100);
  });

  check("degenerate-closed-profile", () => {
    return isDegeneratePolyline(
      [
        [0, 0],
        [5, 0],
        [10, 0],
      ],
      true,
    );
  });

  check("open-collinear-profile-allowed", () => {
    return validatePolylinePoints(
      [
        [0, 0],
        [5, 0],
        [10, 0],
      ],
      false,
    ).valid;
  });

  /* -------------------------------------------------------
   * INTERSECTION DIAGNOSTICS
   * ----------------------------------------------------- */

  check("proper-crossing", () => {
    const intersection = classifyPolylineSegmentIntersection(
      [0, 0],
      [10, 10],
      [0, 10],
      [10, 0],
    );

    return (
      intersection.type === POLYLINE_INTERSECTION_TYPE.CROSSING &&
      close(intersection.points[0].x, 5) &&
      close(intersection.points[0].y, 5)
    );
  });

  check("endpoint-touching", () => {
    const intersection = classifyPolylineSegmentIntersection(
      [0, 0],
      [5, 0],
      [5, 0],
      [5, 5],
    );

    return intersection.type === POLYLINE_INTERSECTION_TYPE.TOUCHING;
  });

  check("collinear-overlapping", () => {
    const intersection = classifyPolylineSegmentIntersection(
      [0, 0],
      [10, 0],
      [5, 0],
      [15, 0],
    );

    return intersection.type === POLYLINE_INTERSECTION_TYPE.OVERLAPPING;
  });

  check("parallel-non-intersecting", () => {
    const intersection = classifyPolylineSegmentIntersection(
      [0, 0],
      [10, 0],
      [0, 5],
      [10, 5],
    );

    return intersection.type === POLYLINE_INTERSECTION_TYPE.NONE;
  });

  check("adjacent-segments-allowed", () => {
    return !hasPolylineSelfIntersections(openPoints, false);
  });

  check("closed-adjacent-segments-allowed", () => {
    return !hasPolylineSelfIntersections(squarePoints, true);
  });

  check("bow-tie-profile-rejected", () => {
    const points = [
      [0, 0],
      [10, 10],
      [0, 10],
      [10, 0],
    ];

    return (
      hasPolylineSelfIntersections(points, true) &&
      !validatePolylinePoints(points, true).valid
    );
  });

  check("open-self-intersection-rejected", () => {
    return !validatePolylinePoints(
      [
        [0, 0],
        [10, 10],
        [0, 10],
        [10, 0],
      ],
      false,
    ).valid;
  });

  check("adjacent-backtracking-rejected", () => {
    return hasPolylineSelfIntersections(
      [
        [0, 0],
        [10, 0],
        [5, 0],
      ],
      false,
    );
  });

  check("non-adjacent-touching-rejected", () => {
    return hasPolylineSelfIntersections(
      [
        [0, 0],
        [10, 0],
        [10, 10],
        [5, 0],
      ],
      false,
    );
  });

  /* -------------------------------------------------------
   * COORDINATE CONVERSION
   * ----------------------------------------------------- */

  check("xy-plane-conversion", () => {
    const points = polylineLocalToWorld(openPoints, "XY");

    return points[2].x === 3 && points[2].y === 4 && points[2].z === 0;
  });

  check("xz-plane-conversion", () => {
    const points = polylineLocalToWorld(openPoints, "XZ");

    return points[2].x === 3 && points[2].y === 0 && points[2].z === -4;
  });

  check("yz-plane-conversion", () => {
    const points = polylineLocalToWorld(openPoints, "YZ");

    return points[2].x === 0 && points[2].y === 3 && points[2].z === 4;
  });

  check("all-plane-round-trips", () => {
    return ["XY", "XZ", "YZ"].every((plane) => {
      const world = polylineLocalToWorld(openPoints, plane);

      const local = polylineWorldToLocal(world, plane);

      return compareSerializableValues(
        local,
        normalizePolylinePoints(openPoints),
      );
    });
  });

  check("translated-plane-round-trip", () => {
    const origin = {
      x: 10,
      y: 20,
      z: 30,
    };

    const world = polylineLocalToWorld(openPoints, "XZ", origin);

    const local = polylineWorldToLocal(world, "XZ", origin);

    return compareSerializableValues(
      local,
      normalizePolylinePoints(openPoints),
    );
  });

  check("non-planar-points-rejected", () => {
    return (
      polylineWorldToLocal(
        [
          { x: 0, y: 0, z: 0 },
          { x: 5, y: 2, z: 0 },
        ],
        "XZ",
      ) === null
    );
  });

  check("explicit-plane-projection", () => {
    const points = projectWorldPointsToPolylinePlane(
      [
        { x: 0, y: 5, z: 0 },
        { x: 5, y: 2, z: 3 },
      ],
      "XZ",
    );

    return points.every((point) => point.y === 0);
  });

  check("invalid-plane-rejected", () => {
    return polylineLocalToWorld(openPoints, "INVALID") === null;
  });

  /* -------------------------------------------------------
   * BOUNDING BOXES AND POINT QUERIES
   * ----------------------------------------------------- */

  check("local-bounding-box", () => {
    const bounds = calculatePolylineBoundingBox2D(squarePoints);

    return (
      bounds.min.x === 0 &&
      bounds.min.y === 0 &&
      bounds.width === 10 &&
      bounds.height === 10
    );
  });

  check("world-bounding-box", () => {
    const bounds = calculatePolylineBoundingBox3D(squarePoints, "XZ");

    return bounds.min.z === -10 && bounds.max.x === 10 && bounds.size.y === 0;
  });

  check("closest-point", () => {
    const closest = calculateClosestPointOnPolyline([1, 1], openPoints, false);

    return (
      close(closest.point.x, 1) &&
      close(closest.point.y, 0) &&
      close(closest.distance, 1)
    );
  });

  check("point-on-polyline", () => {
    return isPointOnPolyline([3, 2], openPoints, false);
  });

  check("point-outside-polyline", () => {
    return !isPointOnPolyline([1, 2], openPoints, false);
  });

  check("point-at-distance", () => {
    const point = calculatePolylinePointAtDistance(openPoints, 5, false);

    return close(point.point.x, 3) && close(point.point.y, 2);
  });

  check("closed-end-distance", () => {
    const point = calculatePolylinePointAtDistance(squarePoints, 40, true);

    return close(point.point.x, 0) && close(point.point.y, 0);
  });

  check("invalid-distance-rejected", () => {
    return calculatePolylinePointAtDistance(openPoints, 100, false) === null;
  });

  /* -------------------------------------------------------
   * FACTORIES AND IMMUTABILITY
   * ----------------------------------------------------- */

  check("safe-open-factory", () => {
    return tryCreateOpenPolyline(openInput).valid;
  });

  check("safe-closed-factory", () => {
    return tryCreateClosedPolyline(closedInput).valid;
  });

  check("strict-polyline-factory", () => {
    return createPolyline(openInput).type === "polyline";
  });

  check("conflicting-factory-flag-rejected", () => {
    return !tryCreateOpenPolyline(closedInput).valid;
  });

  check("invalid-identifier-rejected", () => {
    return !tryCreatePolyline({
      ...openInput,
      id: "invalid identifier",
    }).valid;
  });

  check("unsupported-property-rejected", () => {
    return !tryCreatePolyline({
      ...openInput,
      execute: true,
    }).valid;
  });

  check("invalid-factory-rejected", () => {
    return !tryCreatePolyline({
      ...openInput,
      points: [
        [0, 0],
        [0, 0],
      ],
    }).valid;
  });

  check("immutable-descriptor", () => {
    const polyline = createPolyline(openInput);

    return (
      Object.isFrozen(polyline) &&
      Object.isFrozen(polyline.parameters) &&
      Object.isFrozen(polyline.parameters.points) &&
      Object.isFrozen(polyline.parameters.points[0]) &&
      Object.isFrozen(polyline.segments) &&
      Object.isFrozen(polyline.segments[0]) &&
      Object.isFrozen(polyline.dimensions)
    );
  });

  check("input-mutation-isolation", () => {
    const points = [
      [0, 0],
      [5, 0],
    ];

    const polyline = createPolyline({
      id: "mutation-isolation",
      points,
    });

    points[1][0] = 100;

    return polyline.parameters.points[1].x === 5;
  });

  check("serializable-descriptor", () => {
    return validateSerializablePayload(createPolyline(closedInput)).valid;
  });

  check("descriptor-validation", () => {
    return validatePolylineDescriptor(createPolyline(closedInput)).valid;
  });

  check("json-round-trip", () => {
    const original = createPolyline(closedInput);

    const restored = JSON.parse(JSON.stringify(original));

    return validatePolylineDescriptor(restored).valid;
  });

  check("tampered-length-rejected", () => {
    const polyline = createPolyline(closedInput);

    return !validatePolylineDescriptor({
      ...polyline,

      dimensions: {
        ...polyline.dimensions,
        length: 999,
      },
    }).valid;
  });

  check("tampered-execution-flag-rejected", () => {
    const polyline = createPolyline(openInput);

    return !validatePolylineDescriptor({
      ...polyline,

      flags: {
        ...polyline.flags,
        executionEnabled: true,
      },
    }).valid;
  });

  /* -------------------------------------------------------
   * IMMUTABLE DESCRIPTOR OPERATIONS
   * ----------------------------------------------------- */

  check("append-point", () => {
    const original = createPolyline(openInput);

    const updated = tryAppendPolylinePoint(original, [6, 4]);

    return (
      updated.valid &&
      updated.polyline.dimensions.pointCount === 4 &&
      original.dimensions.pointCount === 3 &&
      close(updated.polyline.dimensions.length, 10)
    );
  });

  check("append-duplicate-rejected", () => {
    return !tryAppendPolylinePoint(createPolyline(openInput), [0, 0]).valid;
  });

  check("append-to-closed-rejected", () => {
    return !tryAppendPolylinePoint(createPolyline(closedInput), [15, 15]).valid;
  });

  check("insert-point", () => {
    const updated = tryInsertPolylinePoint(
      createPolyline(openInput),
      1,
      [1, 0],
    );

    return (
      updated.valid &&
      updated.polyline.dimensions.pointCount === 4 &&
      close(updated.polyline.dimensions.length, 7)
    );
  });

  check("replace-point", () => {
    const updated = tryReplacePolylinePoint(
      createPolyline(openInput),
      2,
      [3, 8],
    );

    return updated.valid && close(updated.polyline.dimensions.length, 11);
  });

  check("remove-point", () => {
    const updated = tryRemovePolylinePoint(createPolyline(openInput), 1);

    return (
      updated.valid &&
      updated.polyline.dimensions.pointCount === 2 &&
      close(updated.polyline.dimensions.length, 5)
    );
  });

  check("remove-below-minimum-rejected", () => {
    const polyline = createPolyline({
      id: "two-point-polyline",
      points: [
        [0, 0],
        [5, 0],
      ],
    });

    return !tryRemovePolylinePoint(polyline, 0).valid;
  });

  check("close-open-polyline", () => {
    const updated = closePolyline(createPolyline(openInput));

    return (
      updated.valid &&
      updated.polyline.parameters.closed &&
      close(updated.polyline.dimensions.perimeter, 12)
    );
  });

  check("open-closed-polyline", () => {
    const updated = openPolyline(createPolyline(closedInput));

    return (
      updated.valid &&
      !updated.polyline.parameters.closed &&
      close(updated.polyline.dimensions.length, 30) &&
      updated.polyline.dimensions.area === null
    );
  });

  check("reverse-profile-orientation", () => {
    const reversed = reversePolyline(createPolyline(closedInput));

    return (
      reversed.valid &&
      reversed.polyline.dimensions.orientation ===
        POLYLINE_ORIENTATION.CLOCKWISE &&
      close(reversed.polyline.dimensions.area, 100)
    );
  });

  check("construction-polyline", () => {
    const polyline = createPolyline({
      ...openInput,
      construction: true,
    });

    return polyline.construction === true;
  });

  /* -------------------------------------------------------
   * SKETCH MODULE ADAPTERS
   * ----------------------------------------------------- */

  check("sketch-types-point-adapter", () => {
    const parameters = toSketchTypesPolylineParameters(
      createPolyline(openInput),
    );

    return compareSerializableValues(parameters.points, openPoints);
  });

  check("sketch-utils-point-adapter", () => {
    const parameters = toSketchUtilsPolylineParameters(
      createPolyline(openInput),
    );

    return compareSerializableValues(
      parameters.points,
      normalizePolylinePoints(openPoints),
    );
  });

  /* -------------------------------------------------------
   * PREVIEW DESCRIPTORS
   * ----------------------------------------------------- */

  check("open-preview", () => {
    const preview = createPolylinePreviewDescriptor(createPolyline(openInput));

    return (
      preview.vertexCount === 3 &&
      preview.segmentCount === 2 &&
      preview.positions.length === 9 &&
      compareSerializableValues(preview.indices, [0, 1, 1, 2])
    );
  });

  check("closed-preview", () => {
    const preview = createPolylinePreviewDescriptor(
      createPolyline(closedInput),
    );

    return (
      preview.vertexCount === 4 &&
      preview.segmentCount === 4 &&
      preview.indexCount === 8 &&
      compareSerializableValues(preview.indices, [0, 1, 1, 2, 2, 3, 3, 0])
    );
  });

  check("world-preview-coordinates", () => {
    const preview = createPolylinePreviewDescriptor(createPolyline(openInput));

    return (
      preview.positions[6] === 3 &&
      preview.positions[7] === 0 &&
      preview.positions[8] === -4
    );
  });

  check("local-preview-coordinates", () => {
    const preview = createPolylinePreviewDescriptor(createPolyline(openInput), {
      coordinateSpace: "local",
    });

    return (
      preview.positions[6] === 3 &&
      preview.positions[7] === 4 &&
      preview.positions[8] === 0
    );
  });

  check("immutable-preview", () => {
    const preview = createPolylinePreviewDescriptor(
      createPolyline(closedInput),
    );

    return (
      Object.isFrozen(preview) &&
      Object.isFrozen(preview.vertices) &&
      Object.isFrozen(preview.positions) &&
      Object.isFrozen(preview.indices)
    );
  });

  check("serializable-preview", () => {
    return validateSerializablePayload(
      createPolylinePreviewDescriptor(createPolyline(closedInput)),
    ).valid;
  });

  check("preview-validation", () => {
    const polyline = createPolyline(closedInput);

    const preview = createPolylinePreviewDescriptor(polyline);

    return validatePolylinePreviewDescriptor(preview, polyline).valid;
  });

  check("tampered-preview-indices-rejected", () => {
    const polyline = createPolyline(closedInput);

    const preview = createPolylinePreviewDescriptor(polyline);

    return !validatePolylinePreviewDescriptor(
      {
        ...preview,
        indices: [0, 999],
      },
      polyline,
    ).valid;
  });

  check("invalid-preview-space-rejected", () => {
    return !tryCreatePolylinePreviewDescriptor(createPolyline(openInput), {
      coordinateSpace: "invalid",
    }).valid;
  });

  /* -------------------------------------------------------
   * RESOURCE LIMITS
   * ----------------------------------------------------- */

  check("valid-preview-resource-budget", () => {
    return validatePolylinePreviewResourceBudget(4, true).valid;
  });

  check("preview-object-limit", () => {
    return !validatePolylinePreviewResourceBudget(4, true, {
      previewObjects: BASIC_TOOLS_PREVIEW_CONFIG.maximumPreviewObjects,
    }).valid;
  });

  check("preview-vertex-limit", () => {
    return !validatePolylinePreviewResourceBudget(4, true, {
      previewVertices: BASIC_TOOLS_PREVIEW_CONFIG.maximumPreviewVertices,
    }).valid;
  });

  check("preview-segment-limit", () => {
    return !validatePolylinePreviewResourceBudget(
      POLYLINE_PRIMITIVE_CONFIG.maximumPreviewSegments + 2,
      false,
    ).valid;
  });

  check("negative-resource-count-rejected", () => {
    return !validatePolylinePreviewResourceBudget(4, true, {
      previewObjects: -1,
    }).valid;
  });

  check("null-resource-count-rejected", () => {
    return !validatePolylinePreviewResourceBudget(4, true, {
      previewVertices: null,
    }).valid;
  });

  check("unknown-resource-counter-rejected", () => {
    return !validatePolylinePreviewResourceBudget(4, true, {
      unknownResource: 1,
    }).valid;
  });

  /* -------------------------------------------------------
   * EXECUTION RESTRICTIONS
   * ----------------------------------------------------- */

  check("execution-disabled", () => {
    return (
      !isPolylinePrimitiveExecutionEnabled() &&
      !isPolylineInteractiveDrawingEnabled() &&
      !isPolylineExactGeometryEnabled() &&
      !validatePolylineExecutionAvailability().valid
    );
  });

  check("restricted-capabilities-disabled", () => {
    return BASIC_TOOLS_RESTRICTED_CAPABILITIES.every(
      (capability) => BASIC_TOOLS_FEATURES[capability] === false,
    );
  });

  check("manufacturing-not-validated", () => {
    const polyline = createPolyline(closedInput);

    return (
      polyline.profile.exactProfileValidated === false &&
      polyline.profile.manufacturingValidated === false
    );
  });

  const passed = checks.filter((item) => item.passed).length;

  const failed = checks.length - passed;

  return Object.freeze({
    version: POLYLINE_PRIMITIVE_VERSION,

    phase: POLYLINE_PRIMITIVE_PHASE,

    passed: failed === 0,

    scope: "isolated-polyline-descriptor-self-checks",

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
 * CENTRALIZED POLYLINE PRIMITIVE SERVICE
 * ======================================================= */

const polylinePrimitiveService = Object.freeze({
  version: POLYLINE_PRIMITIVE_VERSION,

  phase: POLYLINE_PRIMITIVE_PHASE,

  metadata: POLYLINE_PRIMITIVE_METADATA,

  config: POLYLINE_PRIMITIVE_CONFIG,

  type: POLYLINE_PRIMITIVE_TYPE,

  coordinateSpace: POLYLINE_COORDINATE_SPACE,

  profileType: POLYLINE_PROFILE_TYPE,

  orientation: POLYLINE_ORIENTATION,

  intersectionType: POLYLINE_INTERSECTION_TYPE,

  normalizePoint: normalizePolylinePoint,

  normalizePoints: normalizePolylinePoints,

  normalizeParameters: normalizePolylineParameters,

  toPointTuples: toPolylinePointTuples,

  validatePointCount: validatePolylinePointCount,

  validatePoints: validatePolylinePoints,

  findDuplicatePoints: findPolylineDuplicatePoints,

  hasDuplicatePoints: hasPolylineDuplicatePoints,

  validateDuplicatePoints: validatePolylineDuplicatePoints,

  hasRepeatedClosingPoint: hasRepeatedPolylineClosingPoint,

  getClosureDiagnostics: getPolylineClosureDiagnostics,

  getMinimumPointCount: getMinimumPolylinePointCount,

  getSegmentCount: getPolylineSegmentCount,

  createSegmentIndices: createPolylineSegmentIndices,

  createPreviewIndices: createPolylinePreviewIndices,

  validateSegments: validatePolylineSegments,

  isDegenerateSegment: isDegeneratePolylineSegment,

  isDegenerate: isDegeneratePolyline,

  calculateLength: calculatePolylineLength,

  calculatePerimeter: calculatePolylinePerimeter,

  calculateAverageSegmentLength: calculatePolylineAverageSegmentLength,

  calculateSignedArea: calculatePolylineSignedArea,

  calculateArea: calculatePolylineArea,

  getOrientation: getPolylineOrientation,

  calculateDimensions: calculatePolylineDimensions,

  classifySegmentIntersection: classifyPolylineSegmentIntersection,

  findSelfIntersections: findPolylineSelfIntersections,

  hasSelfIntersections: hasPolylineSelfIntersections,

  validateSelfIntersections: validatePolylineSelfIntersections,

  calculateBoundingBox2D: calculatePolylineBoundingBox2D,

  calculateBoundingBox3D: calculatePolylineBoundingBox3D,

  calculateClosestPoint: calculateClosestPointOnPolyline,

  isPointOnPolyline,

  calculatePointAtDistance: calculatePolylinePointAtDistance,

  localToWorld: polylineLocalToWorld,

  worldToLocal: polylineWorldToLocal,

  projectWorldPoints: projectWorldPointsToPolylinePlane,

  create: createPolyline,

  tryCreate: tryCreatePolyline,

  createOpen: createOpenPolyline,

  tryCreateOpen: tryCreateOpenPolyline,

  createClosed: createClosedPolyline,

  tryCreateClosed: tryCreateClosedPolyline,

  isDescriptor: isPolylineDescriptor,

  validateDescriptor: validatePolylineDescriptor,

  tryUpdate: tryUpdatePolyline,

  tryAppendPoint: tryAppendPolylinePoint,

  tryInsertPoint: tryInsertPolylinePoint,

  tryReplacePoint: tryReplacePolylinePoint,

  tryRemovePoint: tryRemovePolylinePoint,

  close: closePolyline,

  open: openPolyline,

  reverse: reversePolyline,

  toSketchTypesParameters: toSketchTypesPolylineParameters,

  toSketchUtilsParameters: toSketchUtilsPolylineParameters,

  createPreviewDescriptor: createPolylinePreviewDescriptor,

  tryCreatePreviewDescriptor: tryCreatePolylinePreviewDescriptor,

  validatePreviewDescriptor: validatePolylinePreviewDescriptor,

  validatePreviewResourceBudget: validatePolylinePreviewResourceBudget,

  isExecutionEnabled: isPolylinePrimitiveExecutionEnabled,

  validateExecutionAvailability: validatePolylineExecutionAvailability,

  validateCompatibility: validatePolylinePrimitiveCompatibility,

  createDiagnostics: createPolylinePrimitiveDiagnostics,

  runSelfChecks: runPolylinePrimitiveSelfChecks,
});

export default polylinePrimitiveService;

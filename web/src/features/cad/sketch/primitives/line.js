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
  validateBasicVector,
  validateBasicSerializablePayload as validateSerializablePayload,
  validateBasicResourceBudget,
  getBasicConfiguredPlaneFrame,
  basicLocalToWorld,
  basicWorldToLocal,
  createBasicBoundingBox,
  normalizeBasicUnsignedAngle as normalizeAngle,
  validateBasicUtilsConfiguration,
} from "../../utils/basicToolsUtils.js";

import * as sketchTypes from "../sketchTypes.js";
import * as sketchUtils from "../sketchUtils.js";

const VALIDATION_CODE = Object.freeze({
  INVALID_IDENTIFIER: sketchTypes.SKETCH_VALIDATION_CODE.INVALID_IDENTIFIER,
  INVALID_VECTOR: sketchTypes.SKETCH_VALIDATION_CODE.INVALID_VECTOR,
  DUPLICATE_POINT: sketchTypes.SKETCH_VALIDATION_CODE.DUPLICATE_POINT,
  DEGENERATE_GEOMETRY: sketchTypes.SKETCH_VALIDATION_CODE.DEGENERATE_GEOMETRY,
  OUT_OF_RANGE: sketchTypes.SKETCH_VALIDATION_CODE.OUT_OF_RANGE,
  INVALID_TYPE: sketchTypes.SKETCH_VALIDATION_CODE.INVALID_ENTITY_TYPE,
  INVALID_PAYLOAD: sketchTypes.SKETCH_VALIDATION_CODE.INVALID_INPUT,
  UNSUPPORTED_PLANE: sketchTypes.SKETCH_VALIDATION_CODE.INVALID_PLANE,
  UNSUPPORTED_COORDINATE_SPACE:
    sketchTypes.SKETCH_VALIDATION_CODE.COORDINATE_CONTRACT_MISMATCH,
  EXECUTION_DISABLED: sketchTypes.SKETCH_VALIDATION_CODE.EXECUTION_DISABLED,
  RESOURCE_LIMIT_EXCEEDED:
    sketchTypes.SKETCH_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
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

function validateVector3(value) {
  return validateBasicVector(value, 3);
}

function validateResourceBudget(usage) {
  return validateBasicResourceBudget(usage, {
    previewObjects: BASIC_TOOLS_PREVIEW_CONFIG.maximumPreviewObjects,
    previewVertices: BASIC_TOOLS_PREVIEW_CONFIG.maximumPreviewVertices,
    verticesPerEntity: BASIC_TOOLS_PREVIEW_CONFIG.maximumVerticesPerEntity,
    previewSegments: BASIC_TOOLS_PREVIEW_CONFIG.maximumPreviewSegments,
  });
}

function toCoordinateArray(point) {
  return Array.isArray(point) ? point : [point.x, point.y, point.z];
}

function toWorldPoint(coordinates) {
  return Object.freeze({
    x: coordinates[0],
    y: coordinates[1],
    z: coordinates[2],
  });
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

function toPlaneFrame(planeId, origin) {
  return getBasicConfiguredPlaneFrame(
    planeId,
    origin === undefined ? undefined : toCoordinateArray(origin),
  );
}

function getConstructionPlaneBasis(planeId) {
  const frame = getBasicConfiguredPlaneFrame(planeId);

  return Object.freeze({
    u: toWorldPoint(frame.uAxis),
    v: toWorldPoint(frame.vAxis),
    normal: toWorldPoint(frame.normal),
  });
}

function planeToWorld(localPoint, planeId, origin) {
  return toWorldPoint(
    basicLocalToWorld(
      [localPoint.u, localPoint.v, localPoint.distance ?? 0],
      toPlaneFrame(planeId, origin),
    ),
  );
}

function worldToPlane(worldPoint, planeId, origin) {
  const localPoint = basicWorldToLocal(
    toCoordinateArray(worldPoint),
    toPlaneFrame(planeId, origin),
  );

  return Object.freeze({
    u: localPoint[0],
    v: localPoint[1],
    distance: localPoint[2],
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

export const LINE_PRIMITIVE_VERSION = "1.0.0";

export const LINE_PRIMITIVE_PHASE = "5.2.3";

export const LINE_PRIMITIVE_TYPE = SKETCH_PRIMITIVE.LINE;

export const LINE_PRIMITIVE_METADATA = Object.freeze({
  name: "JewelCAD Studio Line Primitive",
  version: LINE_PRIMITIVE_VERSION,
  phase: LINE_PRIMITIVE_PHASE,
  type: LINE_PRIMITIVE_TYPE,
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
 * CONFIGURATION
 * ======================================================= */

const LINE_CONFIG = BASIC_TOOLS_SKETCH_CONFIG.primitives.line;

export const LINE_PRIMITIVE_CONFIG = Object.freeze({
  minimumPoints: 2,
  maximumPoints: 2,

  minimumLength: LINE_CONFIG.minimumLength,

  maximumLength: LINE_CONFIG.maximumLength,

  defaultLength: LINE_CONFIG.defaultLength,

  maximumCoordinateMagnitude:
    BASIC_TOOLS_NUMERIC_CONFIG.maximumCoordinateMagnitude,

  linearTolerance: BASIC_TOOLS_TOLERANCES.linear,

  angularTolerance: BASIC_TOOLS_TOLERANCES.angular,

  pointTolerance: BASIC_TOOLS_TOLERANCES.pointEquality,

  zeroTolerance: BASIC_TOOLS_TOLERANCES.zeroLength,

  defaultPlane: BASIC_TOOLS_COORDINATES.defaultPlane,

  maximumIdentifierLength: 128,

  previewVertexCount: 2,

  previewSegmentCount: 1,

  previewTopology: "line-segments",

  allowZeroLength: false,

  allowNonFiniteCoordinates: false,

  allowNonPlanarCoordinates: false,

  allowInteractiveExecution: false,
});

export const LINE_COORDINATE_SPACE = Object.freeze({
  LOCAL: "local",
  WORLD: "world",
});

export const LINE_ORIENTATION = Object.freeze({
  HORIZONTAL: "horizontal",
  VERTICAL: "vertical",
  DIAGONAL: "diagonal",
});

export const LINE_DESCRIPTOR_KIND = Object.freeze({
  LINE: "sketch-line-descriptor",
  PREVIEW: "sketch-line-preview-descriptor",
});

export const LINE_PRIMITIVE_STATUS = Object.freeze({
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
  x: BASIC_TOOLS_COORDINATES.origin.x,
  y: BASIC_TOOLS_COORDINATES.origin.y,
  z: BASIC_TOOLS_COORDINATES.origin.z,
});

const TWO_PI = Math.PI * 2;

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

function issue(code, path, message) {
  return createValidationIssue(code, path, message);
}

function result(issues = [], details = {}) {
  return createValidationResult(issues, details);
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

function isValidTolerance(value) {
  return (
    isFiniteNumber(value) &&
    value >= 0 &&
    value <= LINE_PRIMITIVE_CONFIG.maximumLength
  );
}

function isValidAngularTolerance(value) {
  return isFiniteNumber(value) && value >= 0 && value <= Math.PI / 2;
}

function isCoordinateInRange(value) {
  return (
    isFiniteNumber(value) &&
    Math.abs(value) <= LINE_PRIMITIVE_CONFIG.maximumCoordinateMagnitude
  );
}

function isValidLineLength(value) {
  return (
    isFiniteNumber(value) &&
    value >= LINE_PRIMITIVE_CONFIG.minimumLength &&
    value <= LINE_PRIMITIVE_CONFIG.maximumLength
  );
}

function normalizeZero(value) {
  return value === 0 ? 0 : value;
}

/* =========================================================
 * IDENTIFIER VALIDATION
 * ======================================================= */

export function isValidLineIdentifier(value) {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= LINE_PRIMITIVE_CONFIG.maximumIdentifierLength &&
    /^[A-Za-z0-9][A-Za-z0-9._:-]*$/.test(value)
  );
}

export function validateLineIdentifier(value, path = "id") {
  if (!isValidLineIdentifier(value)) {
    return result([
      issue(
        VALIDATION_CODE.INVALID_IDENTIFIER,
        path,
        "A valid non-empty line identifier is required.",
      ),
    ]);
  }

  return result();
}

/* =========================================================
 * LOCAL POINT FORMAT ADAPTER
 *
 * Accepted formats:
 * [u, v]
 * { x, y }
 * { u, v }
 *
 * Canonical internal format:
 * { x, y }
 *
 * x represents the construction-plane U coordinate.
 * y represents the construction-plane V coordinate.
 * ======================================================= */

export function normalizeLinePoint(value) {
  let x;
  let y;

  if (Array.isArray(value)) {
    if (value.length !== 2) {
      return null;
    }

    [x, y] = value;
  } else if (isPlainObject(value)) {
    const hasXY = hasOwn(value, "x") && hasOwn(value, "y");
    const hasUV = hasOwn(value, "u") && hasOwn(value, "v");

    if (hasXY && hasUV) {
      if (value.x !== value.u || value.y !== value.v) {
        return null;
      }
    }

    if (hasXY) {
      x = value.x;
      y = value.y;
    } else if (hasUV) {
      x = value.u;
      y = value.v;
    } else {
      return null;
    }
  } else {
    return null;
  }

  if (!isCoordinateInRange(x) || !isCoordinateInRange(y)) {
    return null;
  }

  return freezePoint({ x, y });
}

export function toLinePointTuple(value) {
  const point = normalizeLinePoint(value);

  if (!point) {
    return null;
  }

  return Object.freeze([point.x, point.y]);
}

export function toLinePlanePoint(value) {
  const point = normalizeLinePoint(value);

  if (!point) {
    return null;
  }

  return Object.freeze({
    u: point.x,
    v: point.y,
  });
}

export function validateLinePoint(value, path = "point") {
  const point = normalizeLinePoint(value);

  if (!point) {
    return result(
      [
        issue(
          VALIDATION_CODE.INVALID_VECTOR,
          path,
          "Expected two finite, bounded local coordinates.",
        ),
      ],
      { point: null },
    );
  }

  return result([], { point });
}

/* =========================================================
 * WORLD ORIGIN VALIDATION
 * ======================================================= */

export function normalizeLineOrigin(origin = DEFAULT_ORIGIN) {
  const validation = validateVector3(origin);

  if (!validation.valid) {
    return null;
  }

  const point = Array.isArray(origin)
    ? {
        x: origin[0],
        y: origin[1],
        z: origin[2],
      }
    : origin;

  return freezeWorldPoint(point);
}

/* =========================================================
 * POINT AND VECTOR OPERATIONS
 * ======================================================= */

export function subtractLinePoints(start, end) {
  const a = normalizeLinePoint(start);
  const b = normalizeLinePoint(end);

  if (!a || !b) {
    return null;
  }

  return freezePoint({
    x: b.x - a.x,
    y: b.y - a.y,
  });
}

export function calculateLineLength(start, end) {
  const delta = subtractLinePoints(start, end);

  if (!delta) {
    return null;
  }

  return Math.hypot(delta.x, delta.y);
}

export function calculateLineLengthSquared(start, end) {
  const delta = subtractLinePoints(start, end);

  if (!delta) {
    return null;
  }

  return delta.x ** 2 + delta.y ** 2;
}

export function calculateLineDirection(start, end) {
  const delta = subtractLinePoints(start, end);

  if (!delta) {
    return null;
  }

  const length = Math.hypot(delta.x, delta.y);

  if (length <= LINE_PRIMITIVE_CONFIG.zeroTolerance) {
    return null;
  }

  return freezePoint({
    x: delta.x / length,
    y: delta.y / length,
  });
}

export function calculateLineMidpoint(start, end) {
  const a = normalizeLinePoint(start);
  const b = normalizeLinePoint(end);

  if (!a || !b) {
    return null;
  }

  return freezePoint({
    x: a.x + (b.x - a.x) / 2,
    y: a.y + (b.y - a.y) / 2,
  });
}

export function calculateLinePointAt(start, end, parameter) {
  const a = normalizeLinePoint(start);
  const b = normalizeLinePoint(end);

  if (
    !a ||
    !b ||
    !isFiniteNumber(parameter) ||
    parameter < 0 ||
    parameter > 1
  ) {
    return null;
  }

  return freezePoint({
    x: a.x + (b.x - a.x) * parameter,
    y: a.y + (b.y - a.y) * parameter,
  });
}

export function calculateLineNormal(start, end) {
  const direction = calculateLineDirection(start, end);

  if (!direction) {
    return null;
  }

  // Counterclockwise perpendicular in the local UV plane.

  return freezePoint({
    x: -direction.y,
    y: direction.x,
  });
}

/* =========================================================
 * ANGLE CALCULATIONS
 *
 * All internal angles use radians.
 * Positive angles rotate counterclockwise from +U to +V.
 * ======================================================= */

export function calculateLineAngle(start, end) {
  const delta = subtractLinePoints(start, end);

  if (!delta) {
    return null;
  }

  const length = Math.hypot(delta.x, delta.y);

  if (length <= LINE_PRIMITIVE_CONFIG.zeroTolerance) {
    return null;
  }

  return normalizeZero(normalizeAngle(Math.atan2(delta.y, delta.x)));
}

export function calculateLineSignedAngle(start, end) {
  const angle = calculateLineAngle(start, end);

  if (angle === null) {
    return null;
  }

  return normalizeZero(angle >= Math.PI ? angle - TWO_PI : angle);
}

export function calculateLineAngleDegrees(start, end) {
  const angle = calculateLineAngle(start, end);

  if (angle === null) {
    return null;
  }

  // Display conversion only. Internal units remain radians.

  return (angle * 180) / Math.PI;
}

export function calculateLineEndFromDimensions(start, length, angle) {
  const point = normalizeLinePoint(start);

  if (
    !point ||
    !isValidLineLength(length) ||
    !isFiniteNumber(angle) ||
    angle < BASIC_TOOLS_NUMERIC_CONFIG.minimumAngle ||
    angle > BASIC_TOOLS_NUMERIC_CONFIG.maximumAngle
  ) {
    return null;
  }

  const normalizedAngle = normalizeAngle(angle);

  let cos = Math.cos(normalizedAngle);
  let sin = Math.sin(normalizedAngle);

  // Remove floating-point residue at cardinal angles.

  if (Math.abs(cos) <= Number.EPSILON * 8) {
    cos = 0;
  }

  if (Math.abs(sin) <= Number.EPSILON * 8) {
    sin = 0;
  }

  return normalizeLinePoint({
    x: point.x + length * cos,
    y: point.y + length * sin,
  });
}

/* =========================================================
 * DEGENERACY AND DUPLICATE-POINT DETECTION
 * ======================================================= */

export function areLineEndpointsEqual(
  start,
  end,
  tolerance = LINE_PRIMITIVE_CONFIG.pointTolerance,
) {
  if (!isValidTolerance(tolerance)) {
    return false;
  }

  const length = calculateLineLength(start, end);

  return length !== null && length <= tolerance;
}

export function isDegenerateLine(
  start,
  end,
  minimumLength = LINE_PRIMITIVE_CONFIG.minimumLength,
) {
  if (!isFiniteNumber(minimumLength) || minimumLength <= 0) {
    return true;
  }

  const length = calculateLineLength(start, end);

  return (
    length === null ||
    length <= LINE_PRIMITIVE_CONFIG.zeroTolerance ||
    length < minimumLength
  );
}

export function validateLineEndpoints(start, end) {
  const issues = [];

  const startValidation = validateLinePoint(start, "start");

  const endValidation = validateLinePoint(end, "end");

  issues.push(...startValidation.issues);
  issues.push(...endValidation.issues);

  if (issues.length > 0) {
    return result(issues, {
      start: null,
      end: null,
      length: null,
    });
  }

  const a = startValidation.point;
  const b = endValidation.point;

  const length = calculateLineLength(a, b);

  if (areLineEndpointsEqual(a, b)) {
    issues.push(
      issue(
        VALIDATION_CODE.DUPLICATE_POINT,
        "end",
        "Line start and end points must be different.",
      ),
    );
  }

  if (isDegenerateLine(a, b)) {
    issues.push(
      issue(
        VALIDATION_CODE.DEGENERATE_GEOMETRY,
        "length",
        `Line length must be at least ${LINE_PRIMITIVE_CONFIG.minimumLength} mm.`,
      ),
    );
  }

  if (length > LINE_PRIMITIVE_CONFIG.maximumLength) {
    issues.push(
      issue(
        VALIDATION_CODE.OUT_OF_RANGE,
        "length",
        `Line length exceeds ${LINE_PRIMITIVE_CONFIG.maximumLength} mm.`,
      ),
    );
  }

  return result(issues, {
    start: a,
    end: b,
    length,
  });
}

/* =========================================================
 * HORIZONTAL AND VERTICAL DETECTION
 *
 * Orientation is relative to the construction plane.
 * It is not necessarily relative to global X or Y.
 * ======================================================= */

export function isHorizontalLine(
  start,
  end,
  tolerance = LINE_PRIMITIVE_CONFIG.angularTolerance,
) {
  if (!isValidAngularTolerance(tolerance) || isDegenerateLine(start, end)) {
    return false;
  }

  const direction = calculateLineDirection(start, end);

  return direction !== null && Math.abs(direction.y) <= Math.sin(tolerance);
}

export function isVerticalLine(
  start,
  end,
  tolerance = LINE_PRIMITIVE_CONFIG.angularTolerance,
) {
  if (!isValidAngularTolerance(tolerance) || isDegenerateLine(start, end)) {
    return false;
  }

  const direction = calculateLineDirection(start, end);

  return direction !== null && Math.abs(direction.x) <= Math.sin(tolerance);
}

export function getLineOrientation(start, end) {
  if (isDegenerateLine(start, end)) {
    return null;
  }

  if (isHorizontalLine(start, end)) {
    return LINE_ORIENTATION.HORIZONTAL;
  }

  if (isVerticalLine(start, end)) {
    return LINE_ORIENTATION.VERTICAL;
  }

  return LINE_ORIENTATION.DIAGONAL;
}

/* =========================================================
 * CONSTRUCTION-PLANE COORDINATE CONVERSION
 * ======================================================= */

export function lineLocalToWorld(
  point,
  plane = LINE_PRIMITIVE_CONFIG.defaultPlane,
  origin = DEFAULT_ORIGIN,
) {
  const localPoint = normalizeLinePoint(point);
  const worldOrigin = normalizeLineOrigin(origin);

  if (!localPoint || !worldOrigin || !isConstructionPlane(plane)) {
    return null;
  }

  const worldPoint = planeToWorld(
    {
      u: localPoint.x,
      v: localPoint.y,
      distance: 0,
    },
    plane,
    worldOrigin,
  );

  if (!worldPoint || !validateVector3(worldPoint).valid) {
    return null;
  }

  return freezeWorldPoint(worldPoint);
}

export function lineWorldToLocal(
  point,
  plane = LINE_PRIMITIVE_CONFIG.defaultPlane,
  origin = DEFAULT_ORIGIN,
  options = {},
) {
  if (!isPlainObject(options)) {
    return null;
  }

  const { tolerance = LINE_PRIMITIVE_CONFIG.linearTolerance, project = false } =
    options;

  const worldOrigin = normalizeLineOrigin(origin);

  if (
    !worldOrigin ||
    !isConstructionPlane(plane) ||
    !validateVector3(point).valid ||
    !isValidTolerance(tolerance) ||
    typeof project !== "boolean"
  ) {
    return null;
  }

  const converted = worldToPlane(point, plane, worldOrigin);

  if (!converted) {
    return null;
  }

  if (!project && Math.abs(converted.distance) > tolerance) {
    return null;
  }

  return normalizeLinePoint({
    x: converted.u,
    y: converted.v,
  });
}

export function projectWorldPointToLinePlane(
  point,
  plane = LINE_PRIMITIVE_CONFIG.defaultPlane,
  origin = DEFAULT_ORIGIN,
) {
  const local = lineWorldToLocal(point, plane, origin, { project: true });

  if (!local) {
    return null;
  }

  return lineLocalToWorld(local, plane, origin);
}

export function calculateLineWorldDirection(
  start,
  end,
  plane = LINE_PRIMITIVE_CONFIG.defaultPlane,
) {
  const direction = calculateLineDirection(start, end);

  const basis = getConstructionPlaneBasis(plane);

  if (!direction || !basis) {
    return null;
  }

  return freezeWorldPoint({
    x: basis.u.x * direction.x + basis.v.x * direction.y,

    y: basis.u.y * direction.x + basis.v.y * direction.y,

    z: basis.u.z * direction.x + basis.v.z * direction.y,
  });
}

/* =========================================================
 * BOUNDING BOX CALCULATIONS
 * ======================================================= */

export function calculateLineBoundingBox2D(start, end) {
  const a = normalizeLinePoint(start);
  const b = normalizeLinePoint(end);

  if (!a || !b) {
    return null;
  }

  const min = freezePoint({
    x: Math.min(a.x, b.x),
    y: Math.min(a.y, b.y),
  });

  const max = freezePoint({
    x: Math.max(a.x, b.x),
    y: Math.max(a.y, b.y),
  });

  return Object.freeze({
    min,
    max,

    size: freezePoint({
      x: max.x - min.x,
      y: max.y - min.y,
    }),

    center: calculateLineMidpoint(a, b),

    width: max.x - min.x,

    height: max.y - min.y,
  });
}

export function calculateLineBoundingBox3D(
  start,
  end,
  plane = LINE_PRIMITIVE_CONFIG.defaultPlane,
  origin = DEFAULT_ORIGIN,
) {
  const worldStart = lineLocalToWorld(start, plane, origin);

  const worldEnd = lineLocalToWorld(end, plane, origin);

  if (!worldStart || !worldEnd) {
    return null;
  }

  return createBoundingBox([worldStart, worldEnd]);
}

/* =========================================================
 * POINT-ON-LINE SEGMENT OPERATIONS
 * ======================================================= */

export function calculateClosestPointOnLine(point, start, end) {
  const p = normalizeLinePoint(point);
  const a = normalizeLinePoint(start);
  const b = normalizeLinePoint(end);

  if (!p || !a || !b || isDegenerateLine(a, b)) {
    return null;
  }

  const dx = b.x - a.x;
  const dy = b.y - a.y;

  const lengthSquared = dx * dx + dy * dy;

  const rawParameter = ((p.x - a.x) * dx + (p.y - a.y) * dy) / lengthSquared;

  const parameter = Math.max(0, Math.min(1, rawParameter));

  const closestPoint = calculateLinePointAt(a, b, parameter);

  return Object.freeze({
    point: closestPoint,

    parameter,

    distance: Math.hypot(p.x - closestPoint.x, p.y - closestPoint.y),
  });
}

export function isPointOnLineSegment(
  point,
  start,
  end,
  tolerance = LINE_PRIMITIVE_CONFIG.linearTolerance,
) {
  if (!isValidTolerance(tolerance)) {
    return false;
  }

  const closest = calculateClosestPointOnLine(point, start, end);

  return closest !== null && closest.distance <= tolerance;
}

/* =========================================================
 * DIMENSIONAL PARAMETERS
 * ======================================================= */

export function calculateLineDimensions(start, end) {
  const validation = validateLineEndpoints(start, end);

  if (!validation.valid) {
    return null;
  }

  const a = validation.start;
  const b = validation.end;

  return Object.freeze({
    length: validation.length,

    lengthUnit: "mm",

    angle: calculateLineAngle(a, b),

    signedAngle: calculateLineSignedAngle(a, b),

    angleUnit: "rad",

    delta: subtractLinePoints(a, b),

    direction: calculateLineDirection(a, b),

    normal: calculateLineNormal(a, b),

    midpoint: calculateLineMidpoint(a, b),

    horizontal: isHorizontalLine(a, b),

    vertical: isVerticalLine(a, b),

    orientation: getLineOrientation(a, b),
  });
}

/* =========================================================
 * PREVIEW RESOURCE-BUDGET VALIDATION
 * ======================================================= */

export function validateLinePreviewResourceBudget(existing = {}) {
  if (!isPlainObject(existing)) {
    return result([
      issue(
        VALIDATION_CODE.INVALID_TYPE,
        "existing",
        "Expected existing preview resource counts.",
      ),
    ]);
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

  const previewObjects = existing.previewObjects ?? 0;
  const previewVertices = existing.previewVertices ?? 0;

  for (const [key, value] of [
    ["previewObjects", previewObjects],
    ["previewVertices", previewVertices],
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
    previewObjects: previewObjects + 1,

    previewVertices: previewVertices + LINE_PRIMITIVE_CONFIG.previewVertexCount,

    verticesPerEntity: LINE_PRIMITIVE_CONFIG.previewVertexCount,

    previewSegments: LINE_PRIMITIVE_CONFIG.previewSegmentCount,
  });

  const validation = validateResourceBudget(resources);

  return result(validation.issues, {
    resources,
  });
}

/* =========================================================
 * INPUT NORMALIZATION
 * ======================================================= */

export function normalizeLineParameters(input) {
  const issues = [];

  if (!isPlainObject(input)) {
    return result(
      [
        issue(
          VALIDATION_CODE.INVALID_TYPE,
          "input",
          "Line parameters must be a plain object.",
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
    "start",
    "end",
    "plane",
    "origin",
    "construction",
  ];

  for (const key of Object.keys(input)) {
    if (!allowedKeys.includes(key)) {
      issues.push(
        issue(
          VALIDATION_CODE.INVALID_PAYLOAD,
          key,
          "Unsupported line parameter.",
        ),
      );
    }
  }

  issues.push(...validateLineIdentifier(input.id, "id").issues);

  if (hasOwn(input, "sketchId")) {
    issues.push(...validateLineIdentifier(input.sketchId, "sketchId").issues);
  }

  const plane =
    input.plane === undefined
      ? LINE_PRIMITIVE_CONFIG.defaultPlane
      : input.plane;

  if (!isConstructionPlane(plane)) {
    issues.push(
      issue(
        VALIDATION_CODE.UNSUPPORTED_PLANE,
        "plane",
        "Unsupported construction plane.",
      ),
    );
  }

  const origin = normalizeLineOrigin(
    input.origin === undefined ? DEFAULT_ORIGIN : input.origin,
  );

  if (!origin) {
    issues.push(
      issue(
        VALIDATION_CODE.INVALID_VECTOR,
        "origin",
        "Invalid construction-plane origin.",
      ),
    );
  }

  const construction =
    input.construction === undefined ? false : input.construction;

  if (typeof construction !== "boolean") {
    issues.push(
      issue(
        VALIDATION_CODE.INVALID_TYPE,
        "construction",
        "Construction geometry flag must be boolean.",
      ),
    );
  }

  const endpoints = validateLineEndpoints(input.start, input.end);

  issues.push(...endpoints.issues);

  if (issues.length > 0) {
    return result(issues, {
      parameters: null,
    });
  }

  const worldStart = lineLocalToWorld(endpoints.start, plane, origin);

  const worldEnd = lineLocalToWorld(endpoints.end, plane, origin);

  if (!worldStart || !worldEnd) {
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

      type: LINE_PRIMITIVE_TYPE,

      start: endpoints.start,

      end: endpoints.end,

      plane,

      origin,

      construction,

      worldStart,

      worldEnd,
    }),
  });
}

/* =========================================================
 * IMMUTABLE LINE DESCRIPTOR FACTORY
 *
 * Creates data only.
 * Does not modify any workspace, store or geometry scene.
 * ======================================================= */

export function tryCreateLine(input) {
  const validation = normalizeLineParameters(input);

  if (!validation.valid) {
    return result(validation.issues, {
      line: null,
    });
  }

  const parameters = validation.parameters;

  const dimensions = calculateLineDimensions(parameters.start, parameters.end);

  const bounds2D = calculateLineBoundingBox2D(parameters.start, parameters.end);

  const bounds3D = calculateLineBoundingBox3D(
    parameters.start,
    parameters.end,
    parameters.plane,
    parameters.origin,
  );

  const worldDirection = calculateLineWorldDirection(
    parameters.start,
    parameters.end,
    parameters.plane,
  );

  if (!dimensions || !bounds2D || !bounds3D || !worldDirection) {
    return result(
      [
        issue(
          VALIDATION_CODE.DEGENERATE_GEOMETRY,
          "line",
          "Unable to calculate valid line dimensions.",
        ),
      ],
      { line: null },
    );
  }

  const line = Object.freeze({
    kind: LINE_DESCRIPTOR_KIND.LINE,

    version: LINE_PRIMITIVE_VERSION,

    id: parameters.id,

    sketchId: parameters.sketchId,

    type: LINE_PRIMITIVE_TYPE,

    mode: "preview",

    status: LINE_PRIMITIVE_STATUS.VALID,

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
      start: parameters.start,

      end: parameters.end,
    }),

    dimensions,

    world: Object.freeze({
      start: parameters.worldStart,

      end: parameters.worldEnd,

      direction: worldDirection,

      midpoint: lineLocalToWorld(
        dimensions.midpoint,
        parameters.plane,
        parameters.origin,
      ),
    }),

    bounds: Object.freeze({
      local: bounds2D,

      world: bounds3D,
    }),

    flags: Object.freeze({
      immutable: true,

      serializable: true,

      previewOnly: true,

      closed: false,

      degenerate: false,

      executionEnabled: false,

      exactGeometry: false,

      persistent: false,
    }),
  });

  const serialization = validateSerializablePayload(line);

  if (!serialization.valid) {
    return result(serialization.issues, {
      line: null,
    });
  }

  return result([], { line });
}

export function createLine(input) {
  const creation = tryCreateLine(input);

  if (!creation.valid) {
    const error = new TypeError(
      creation.issues.map((item) => `${item.path}: ${item.message}`).join("; "),
    );

    error.code = creation.code;
    error.issues = creation.issues;

    throw error;
  }

  return creation.line;
}

/* =========================================================
 * DIMENSION-BASED LINE FACTORY
 * ======================================================= */

export function tryCreateLineFromDimensions(input) {
  if (!isPlainObject(input)) {
    return result(
      [
        issue(
          VALIDATION_CODE.INVALID_TYPE,
          "input",
          "Expected line dimensional parameters.",
        ),
      ],
      { line: null },
    );
  }

  const serialization = validateSerializablePayload(input);

  if (!serialization.valid) {
    return result(serialization.issues, {
      line: null,
    });
  }

  const {
    length = LINE_PRIMITIVE_CONFIG.defaultLength,
    angle = 0,
    ...parameters
  } = input;

  if (hasOwn(parameters, "end")) {
    return result(
      [
        issue(
          VALIDATION_CODE.INVALID_PAYLOAD,
          "end",
          "Do not supply an end point with dimensional parameters.",
        ),
      ],
      { line: null },
    );
  }

  const end = calculateLineEndFromDimensions(parameters.start, length, angle);

  if (!end) {
    return result(
      [
        issue(
          VALIDATION_CODE.OUT_OF_RANGE,
          "dimensions",
          "Invalid start point, length, angle or resulting endpoint.",
        ),
      ],
      { line: null },
    );
  }

  return tryCreateLine({
    ...parameters,
    end,
  });
}

export function createLineFromDimensions(input) {
  const creation = tryCreateLineFromDimensions(input);

  if (!creation.valid) {
    const error = new TypeError(
      creation.issues.map((item) => `${item.path}: ${item.message}`).join("; "),
    );

    error.code = creation.code;
    error.issues = creation.issues;

    throw error;
  }

  return creation.line;
}

/* =========================================================
 * DESCRIPTOR VALIDATION
 * ======================================================= */

export function isLineDescriptor(value) {
  return (
    isPlainObject(value) &&
    value.kind === LINE_DESCRIPTOR_KIND.LINE &&
    value.version === LINE_PRIMITIVE_VERSION &&
    value.type === LINE_PRIMITIVE_TYPE &&
    value.mode === "preview" &&
    isPlainObject(value.parameters)
  );
}

function descriptorToInput(line) {
  return {
    id: line.id,

    ...(line.sketchId === null ? {} : { sketchId: line.sketchId }),

    start: line.parameters.start,

    end: line.parameters.end,

    plane: line.plane,

    origin: line.origin,

    construction: line.construction,
  };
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

  if (keysA.length !== keysB.length) {
    return false;
  }

  return keysA.every(
    (key) => hasOwn(b, key) && compareSerializableValues(a[key], b[key]),
  );
}

export function validateLineDescriptor(line) {
  const serialization = validateSerializablePayload(line);

  if (!serialization.valid) {
    return result(serialization.issues);
  }

  if (!isLineDescriptor(line)) {
    return result([
      issue(
        VALIDATION_CODE.INVALID_PAYLOAD,
        "line",
        "Invalid line descriptor.",
      ),
    ]);
  }

  const rebuilt = tryCreateLine(descriptorToInput(line));

  if (!rebuilt.valid) {
    return result(rebuilt.issues);
  }

  if (!compareSerializableValues(line, rebuilt.line)) {
    return result([
      issue(
        VALIDATION_CODE.INVALID_PAYLOAD,
        "line",
        "Line descriptor contains inconsistent or unsupported data.",
      ),
    ]);
  }

  return result([], {
    normalizedLine: rebuilt.line,
  });
}

/* =========================================================
 * IMMUTABLE DESCRIPTOR OPERATIONS
 *
 * These operations return new data.
 * They do not execute CAD commands.
 * ======================================================= */

export function tryUpdateLine(line, changes = {}) {
  const validation = validateLineDescriptor(line);

  if (!validation.valid) {
    return result(validation.issues, {
      line: null,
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
      { line: null },
    );
  }

  const serialization = validateSerializablePayload(changes);

  if (!serialization.valid) {
    return result(serialization.issues, {
      line: null,
    });
  }

  const allowedKeys = ["start", "end", "construction"];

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
        { line: null },
      );
    }
  }

  return tryCreateLine({
    ...descriptorToInput(line),
    ...changes,
  });
}

export function reverseLine(line) {
  const validation = validateLineDescriptor(line);

  if (!validation.valid) {
    return result(validation.issues, {
      line: null,
    });
  }

  return tryCreateLine({
    ...descriptorToInput(line),

    start: line.parameters.end,

    end: line.parameters.start,
  });
}

/* =========================================================
 * SKETCH TYPES / SKETCH UTILS POINT ADAPTERS
 *
 * These adapters expose the appropriate point format.
 * Unverified upstream factory signatures are not invoked.
 * ======================================================= */

export function toSketchTypesLineParameters(line) {
  const validation = validateLineDescriptor(line);

  if (!validation.valid) {
    return null;
  }

  return Object.freeze({
    start: toLinePointTuple(line.parameters.start),

    end: toLinePointTuple(line.parameters.end),
  });
}

export function toSketchUtilsLineParameters(line) {
  const validation = validateLineDescriptor(line);

  if (!validation.valid) {
    return null;
  }

  return Object.freeze({
    start: freezePoint(line.parameters.start),

    end: freezePoint(line.parameters.end),
  });
}

/* =========================================================
 * SERIALIZABLE PREVIEW DESCRIPTOR
 *
 * No Three.js geometry.
 * No BufferGeometry.
 * No typed arrays.
 * No native CAD handles.
 * No scene mutations.
 * ======================================================= */

export function tryCreateLinePreviewDescriptor(line, options = {}) {
  const validation = validateLineDescriptor(line);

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

  const coordinateSpace =
    options.coordinateSpace === undefined
      ? LINE_COORDINATE_SPACE.WORLD
      : options.coordinateSpace;

  if (
    coordinateSpace !== LINE_COORDINATE_SPACE.WORLD &&
    coordinateSpace !== LINE_COORDINATE_SPACE.LOCAL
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

  const budget = validateLinePreviewResourceBudget(
    options.existingResources ?? {},
  );

  if (!budget.valid) {
    return result(prefixIssues(budget.issues, "resources"), { preview: null });
  }

  const normalizedLine = validation.normalizedLine;

  const vertices =
    coordinateSpace === LINE_COORDINATE_SPACE.WORLD
      ? Object.freeze([
          freezeWorldPoint(normalizedLine.world.start),
          freezeWorldPoint(normalizedLine.world.end),
        ])
      : Object.freeze([
          freezeWorldPoint({
            x: normalizedLine.parameters.start.x,
            y: normalizedLine.parameters.start.y,
            z: 0,
          }),
          freezeWorldPoint({
            x: normalizedLine.parameters.end.x,
            y: normalizedLine.parameters.end.y,
            z: 0,
          }),
        ]);

  const positions = Object.freeze(
    vertices.flatMap((vertex) => [vertex.x, vertex.y, vertex.z]),
  );

  const preview = Object.freeze({
    kind: LINE_DESCRIPTOR_KIND.PREVIEW,

    version: LINE_PRIMITIVE_VERSION,

    sourceId: normalizedLine.id,

    primitive: LINE_PRIMITIVE_TYPE,

    mode: "preview",

    topology: LINE_PRIMITIVE_CONFIG.previewTopology,

    coordinateSpace,

    coordinateConvention:
      coordinateSpace === LINE_COORDINATE_SPACE.WORLD
        ? "world-xyz"
        : "plane-uvn",

    plane: normalizedLine.plane,

    origin: normalizedLine.origin,

    lengthUnit: "mm",

    vertexCount: 2,

    segmentCount: 1,

    vertices,

    positions,

    indices: Object.freeze([0, 1]),

    bounds: createBoundingBox(vertices),

    construction: normalizedLine.construction,

    appearance: Object.freeze({
      useCentralizedTheme: true,

      semanticRole: normalizedLine.construction
        ? "sketch-construction"
        : "sketch-line",
    }),

    resources: Object.freeze({
      previewObjects: 1,

      previewVertices: 2,

      verticesPerEntity: 2,

      previewSegments: 1,
    }),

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

export function createLinePreviewDescriptor(line, options = {}) {
  const creation = tryCreateLinePreviewDescriptor(line, options);

  if (!creation.valid) {
    const error = new TypeError(
      creation.issues.map((item) => `${item.path}: ${item.message}`).join("; "),
    );

    error.code = creation.code;
    error.issues = creation.issues;

    throw error;
  }

  return creation.preview;
}

/* =========================================================
 * PREVIEW DESCRIPTOR VALIDATION
 * ======================================================= */

export function validateLinePreviewDescriptor(
  preview,
  sourceLine,
  existingResources = {},
) {
  const serialization = validateSerializablePayload(preview);

  if (!serialization.valid) {
    return result(serialization.issues);
  }

  if (
    !isPlainObject(preview) ||
    preview.kind !== LINE_DESCRIPTOR_KIND.PREVIEW
  ) {
    return result([
      issue(
        VALIDATION_CODE.INVALID_PAYLOAD,
        "preview",
        "Invalid line preview descriptor.",
      ),
    ]);
  }

  const rebuilt = tryCreateLinePreviewDescriptor(sourceLine, {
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
        "Preview data does not match the source line.",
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

export function isLinePrimitiveExecutionEnabled() {
  return false;
}

export function isLineInteractiveDrawingEnabled() {
  return false;
}

export function isLineExactGeometryEnabled() {
  return false;
}

export function validateLineExecutionAvailability() {
  return result([
    issue(
      VALIDATION_CODE.EXECUTION_DISABLED,
      "execution",
      "Line primitive execution remains disabled during the descriptor foundation phase.",
    ),
  ]);
}

/* =========================================================
 * COMPATIBILITY DIAGNOSTICS
 * ======================================================= */

export function validateLinePrimitiveCompatibility() {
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
    "Basic tools mathematical utilities version.",
  );

  addCheck(
    "primitive-identifier",
    LINE_PRIMITIVE_TYPE === "line",
    "Line primitive identifier.",
  );

  addCheck(
    "coordinate-handedness",
    BASIC_TOOLS_COORDINATES.handedness === "right",
    "Right-handed coordinate system.",
  );

  addCheck(
    "coordinate-up-axis",
    BASIC_TOOLS_COORDINATES.upAxis === "Y",
    "Y-up coordinate system.",
  );

  addCheck(
    "length-unit",
    BASIC_TOOLS_COORDINATES.lengthUnit === "mm",
    "Millimeter length unit.",
  );

  addCheck(
    "angle-unit",
    BASIC_TOOLS_COORDINATES.angleUnit === "rad",
    "Radian angle unit.",
  );

  addCheck(
    "default-plane",
    isConstructionPlane(LINE_PRIMITIVE_CONFIG.defaultPlane),
    "Default construction plane.",
  );

  addCheck(
    "line-configuration",
    LINE_CONFIG.planned === true &&
      LINE_CONFIG.enabled === false &&
      LINE_CONFIG.minimumPoints === 2 &&
      LINE_CONFIG.maximumPoints === 2 &&
      LINE_CONFIG.minimumLength > 0 &&
      LINE_CONFIG.maximumLength >= LINE_CONFIG.minimumLength,
    "Line primitive configuration contract.",
  );

  addCheck(
    "preview-resource-limits",
    BASIC_TOOLS_PREVIEW_CONFIG.maximumPreviewObjects >= 1 &&
      BASIC_TOOLS_PREVIEW_CONFIG.maximumPreviewVertices >= 2 &&
      BASIC_TOOLS_PREVIEW_CONFIG.maximumVerticesPerEntity >= 2 &&
      BASIC_TOOLS_PREVIEW_CONFIG.maximumPreviewSegments >= 1,
    "Line preview resource requirements.",
  );

  addCheck(
    "execution-disabled",
    BASIC_TOOLS_FEATURES.sketchPrimitiveExecution === false &&
      BASIC_TOOLS_FEATURES.sketchInteraction === false &&
      BASIC_TOOLS_FEATURES.commandExecution === false &&
      BASIC_TOOLS_FEATURES.previewGeometryExecution === false,
    "Interactive and geometry execution remain disabled.",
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

  addCheck(
    "sketch-types-export-presence",
    typeof sketchTypes.createSketchLine === "function" &&
      typeof sketchTypes.tryCreateSketchLine === "function" &&
      typeof sketchTypes.validateSketchPrimitiveParameters === "function",
    "Previously documented sketch type exports.",
  );

  addCheck(
    "sketch-utils-export-presence",
    typeof sketchUtils.normalizeLineParameters === "function" &&
      typeof sketchUtils.sketchLocalToWorld === "function" &&
      typeof sketchUtils.worldToSketchLocal === "function" &&
      typeof sketchUtils.calculateBoundingBox2D === "function" &&
      typeof sketchUtils.validateSketchPreviewResourceBudget === "function",
    "Previously documented sketch utility exports.",
  );

  addCheck(
    "tuple-point-adapter",
    compareSerializableValues(toLinePointTuple({ x: 2, y: 3 }), [2, 3]),
    "Sketch types tuple coordinate adapter.",
  );

  addCheck(
    "object-point-adapter",
    compareSerializableValues(normalizeLinePoint([2, 3]), { x: 2, y: 3 }),
    "Sketch utilities object coordinate adapter.",
  );

  addUnverified(
    "sketch-types-factory-contract",
    "Factory signatures and complete entity schema require repository verification.",
  );

  addUnverified(
    "sketch-utils-runtime-contract",
    "Upstream normalization and preview validation signatures require repository verification.",
  );

  addUnverified(
    "workspace-integration",
    "Line descriptors are not integrated with the workspace.",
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
    "All five deferred Phase 3 steps remain unchanged.",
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

export function createLinePrimitiveDiagnostics() {
  return Object.freeze({
    metadata: LINE_PRIMITIVE_METADATA,

    configuration: LINE_PRIMITIVE_CONFIG,

    compatibility: validateLinePrimitiveCompatibility(),

    implementation: Object.freeze({
      immutableDescriptors: true,

      safeFactories: true,

      dimensionalCalculations: true,

      coordinateConversion: true,

      boundingBoxes: true,

      degeneracyDetection: true,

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

    runtimeVerified: false,
  });
}

/* =========================================================
 * ISOLATED SELF-CHECKS
 *
 * No test framework.
 * No additional files.
 * No application state changes.
 * No automatic execution during module import.
 * ======================================================= */

export function runLinePrimitiveSelfChecks() {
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

  const input = {
    id: "line-self-check-001",
    start: [0, 0],
    end: [3, 4],
    plane: "XZ",
  };

  check("tuple-point-normalization", () => {
    const point = normalizeLinePoint([3, 4]);

    return point.x === 3 && point.y === 4;
  });

  check("xy-point-normalization", () => {
    const point = normalizeLinePoint({ x: 3, y: 4 });

    return point.x === 3 && point.y === 4;
  });

  check("uv-point-normalization", () => {
    const point = normalizeLinePoint({ u: 3, v: 4 });

    return point.x === 3 && point.y === 4;
  });

  check("invalid-point-rejected", () => {
    return normalizeLinePoint([1, 2, 3]) === null;
  });

  check("non-finite-point-rejected", () => {
    return (
      normalizeLinePoint([Infinity, 0]) === null &&
      normalizeLinePoint([NaN, 0]) === null
    );
  });

  check("coordinate-limit", () => {
    return (
      normalizeLinePoint([
        LINE_PRIMITIVE_CONFIG.maximumCoordinateMagnitude + 1,
        0,
      ]) === null
    );
  });

  check("conflicting-point-formats", () => {
    return (
      normalizeLinePoint({
        x: 1,
        y: 2,
        u: 3,
        v: 4,
      }) === null
    );
  });

  check("valid-identifier", () => {
    return isValidLineIdentifier("line-001");
  });

  check("invalid-identifier", () => {
    return !isValidLineIdentifier("invalid id");
  });

  check("line-length", () => {
    return close(calculateLineLength([0, 0], [3, 4]), 5);
  });

  check("line-length-squared", () => {
    return close(calculateLineLengthSquared([0, 0], [3, 4]), 25);
  });

  check("line-direction", () => {
    const direction = calculateLineDirection([0, 0], [3, 4]);

    return close(direction.x, 0.6) && close(direction.y, 0.8);
  });

  check("line-midpoint", () => {
    const midpoint = calculateLineMidpoint([0, 0], [3, 4]);

    return close(midpoint.x, 1.5) && close(midpoint.y, 2);
  });

  check("line-interpolation", () => {
    const point = calculateLinePointAt([0, 0], [8, 4], 0.25);

    return close(point.x, 2) && close(point.y, 1);
  });

  check("invalid-interpolation", () => {
    return calculateLinePointAt([0, 0], [8, 4], 1.5) === null;
  });

  check("line-normal", () => {
    const normal = calculateLineNormal([0, 0], [5, 0]);

    return normal.x === 0 && normal.y === 1;
  });

  check("positive-angle", () => {
    return close(calculateLineAngle([0, 0], [0, 5]), Math.PI / 2);
  });

  check("normalized-negative-angle", () => {
    return close(calculateLineAngle([0, 0], [0, -5]), Math.PI * 1.5);
  });

  check("signed-angle", () => {
    return close(calculateLineSignedAngle([0, 0], [0, -5]), -Math.PI / 2);
  });

  check("degree-display-conversion", () => {
    return close(calculateLineAngleDegrees([0, 0], [0, 5]), 90);
  });

  check("horizontal-line", () => {
    return isHorizontalLine([0, 2], [10, 2]);
  });

  check("reverse-horizontal-line", () => {
    return isHorizontalLine([10, 2], [0, 2]);
  });

  check("vertical-line", () => {
    return isVerticalLine([2, 0], [2, 10]);
  });

  check("diagonal-line", () => {
    return getLineOrientation([0, 0], [3, 4]) === LINE_ORIENTATION.DIAGONAL;
  });

  check("duplicate-endpoints", () => {
    return areLineEndpointsEqual([1, 1], [1, 1]);
  });

  check("zero-length-rejected", () => {
    return !validateLineEndpoints([0, 0], [0, 0]).valid;
  });

  check("minimum-length-rejected", () => {
    return isDegenerateLine(
      [0, 0],
      [LINE_PRIMITIVE_CONFIG.minimumLength / 2, 0],
    );
  });

  check("maximum-length-rejected", () => {
    const max = LINE_PRIMITIVE_CONFIG.maximumCoordinateMagnitude;

    return !validateLineEndpoints([-max, 0], [max, 0]).valid;
  });

  check("xy-plane-conversion", () => {
    const point = lineLocalToWorld([2, 3], "XY");

    return point.x === 2 && point.y === 3 && point.z === 0;
  });

  check("xz-plane-conversion", () => {
    const point = lineLocalToWorld([2, 3], "XZ");

    return point.x === 2 && point.y === 0 && point.z === -3;
  });

  check("yz-plane-conversion", () => {
    const point = lineLocalToWorld([2, 3], "YZ");

    return point.x === 0 && point.y === 2 && point.z === 3;
  });

  check("world-local-round-trip", () => {
    return ["XY", "XZ", "YZ"].every((plane) => {
      const world = lineLocalToWorld([2, 3], plane);

      const local = lineWorldToLocal(world, plane);

      return close(local.x, 2) && close(local.y, 3);
    });
  });

  check("translated-origin", () => {
    const point = lineLocalToWorld([2, 3], "XZ", { x: 10, y: 20, z: 30 });

    return point.x === 12 && point.y === 20 && point.z === 27;
  });

  check("non-planar-point-rejected", () => {
    return lineWorldToLocal({ x: 2, y: 5, z: 3 }, "XZ") === null;
  });

  check("explicit-plane-projection", () => {
    const point = projectWorldPointToLinePlane({ x: 2, y: 5, z: 3 }, "XZ");

    return point.x === 2 && point.y === 0 && point.z === 3;
  });

  check("invalid-plane-rejected", () => {
    return lineLocalToWorld([2, 3], "INVALID") === null;
  });

  check("local-bounding-box", () => {
    const bounds = calculateLineBoundingBox2D([-2, 4], [3, -1]);

    return (
      bounds.min.x === -2 &&
      bounds.min.y === -1 &&
      bounds.max.x === 3 &&
      bounds.max.y === 4 &&
      bounds.width === 5 &&
      bounds.height === 5
    );
  });

  check("world-bounding-box", () => {
    const bounds = calculateLineBoundingBox3D([0, 0], [3, 4], "XZ");

    return bounds.min.z === -4 && bounds.max.x === 3 && bounds.size.y === 0;
  });

  check("point-on-segment", () => {
    return isPointOnLineSegment([2, 2], [0, 0], [4, 4]);
  });

  check("point-outside-segment", () => {
    return !isPointOnLineSegment([5, 5], [0, 0], [4, 4]);
  });

  check("closest-point", () => {
    const closest = calculateClosestPointOnLine([3, 4], [0, 0], [10, 0]);

    return (
      close(closest.point.x, 3) &&
      close(closest.point.y, 0) &&
      close(closest.distance, 4)
    );
  });

  check("safe-line-factory", () => {
    return tryCreateLine(input).valid;
  });

  check("strict-line-factory", () => {
    const line = createLine(input);

    return line.type === "line";
  });

  check("invalid-line-factory", () => {
    return !tryCreateLine({
      ...input,
      end: input.start,
    }).valid;
  });

  check("immutable-line-descriptor", () => {
    const line = createLine(input);

    return (
      Object.isFrozen(line) &&
      Object.isFrozen(line.parameters) &&
      Object.isFrozen(line.parameters.start) &&
      Object.isFrozen(line.dimensions) &&
      Object.isFrozen(line.world)
    );
  });

  check("serializable-line-descriptor", () => {
    return validateSerializablePayload(createLine(input)).valid;
  });

  check("descriptor-validation", () => {
    return validateLineDescriptor(createLine(input)).valid;
  });

  check("tampered-descriptor-rejected", () => {
    const line = createLine(input);

    const tampered = {
      ...line,

      dimensions: {
        ...line.dimensions,
        length: 999,
      },
    };

    return !validateLineDescriptor(tampered).valid;
  });

  check("dimensional-line-factory", () => {
    const line = createLineFromDimensions({
      id: "line-dimensional-001",
      start: [0, 0],
      length: 10,
      angle: Math.PI / 2,
    });

    return (
      close(line.parameters.end.x, 0) &&
      close(line.parameters.end.y, 10) &&
      close(line.dimensions.length, 10)
    );
  });

  check("immutable-line-update", () => {
    const original = createLine(input);

    const updated = tryUpdateLine(original, {
      end: [6, 8],
    });

    return (
      updated.valid &&
      close(original.dimensions.length, 5) &&
      close(updated.line.dimensions.length, 10) &&
      original !== updated.line
    );
  });

  check("line-reversal", () => {
    const original = createLine(input);
    const reversed = reverseLine(original);

    return (
      reversed.valid &&
      reversed.line.parameters.start.x === 3 &&
      reversed.line.parameters.end.x === 0 &&
      close(reversed.line.dimensions.length, 5)
    );
  });

  check("construction-line", () => {
    const line = createLine({
      ...input,
      construction: true,
    });

    return line.construction === true;
  });

  check("sketch-types-point-adapter", () => {
    const parameters = toSketchTypesLineParameters(createLine(input));

    return (
      Array.isArray(parameters.start) &&
      parameters.end[0] === 3 &&
      parameters.end[1] === 4
    );
  });

  check("sketch-utils-point-adapter", () => {
    const parameters = toSketchUtilsLineParameters(createLine(input));

    return parameters.start.x === 0 && parameters.end.y === 4;
  });

  check("world-preview-descriptor", () => {
    const preview = createLinePreviewDescriptor(createLine(input));

    return (
      preview.vertexCount === 2 &&
      preview.segmentCount === 1 &&
      preview.positions.length === 6 &&
      preview.positions[5] === -4
    );
  });

  check("local-preview-descriptor", () => {
    const preview = createLinePreviewDescriptor(createLine(input), {
      coordinateSpace: "local",
    });

    return (
      preview.positions[3] === 3 &&
      preview.positions[4] === 4 &&
      preview.positions[5] === 0
    );
  });

  check("immutable-preview", () => {
    const preview = createLinePreviewDescriptor(createLine(input));

    return (
      Object.isFrozen(preview) &&
      Object.isFrozen(preview.vertices) &&
      Object.isFrozen(preview.positions) &&
      Object.isFrozen(preview.indices)
    );
  });

  check("serializable-preview", () => {
    const preview = createLinePreviewDescriptor(createLine(input));

    return validateSerializablePayload(preview).valid;
  });

  check("preview-validation", () => {
    const line = createLine(input);
    const preview = createLinePreviewDescriptor(line);

    return validateLinePreviewDescriptor(preview, line).valid;
  });

  check("tampered-preview-rejected", () => {
    const line = createLine(input);
    const preview = createLinePreviewDescriptor(line);

    return !validateLinePreviewDescriptor(
      {
        ...preview,
        positions: [0, 0, 0, 99, 99, 99],
      },
      line,
    ).valid;
  });

  check("preview-resource-budget", () => {
    return validateLinePreviewResourceBudget().valid;
  });

  check("preview-object-limit", () => {
    return !validateLinePreviewResourceBudget({
      previewObjects: BASIC_TOOLS_PREVIEW_CONFIG.maximumPreviewObjects,
    }).valid;
  });

  check("preview-vertex-limit", () => {
    return !validateLinePreviewResourceBudget({
      previewVertices: BASIC_TOOLS_PREVIEW_CONFIG.maximumPreviewVertices,
    }).valid;
  });

  check("negative-resource-count", () => {
    return !validateLinePreviewResourceBudget({
      previewObjects: -1,
    }).valid;
  });

  check("unsupported-resource-counter", () => {
    return !validateLinePreviewResourceBudget({
      unknownResource: 1,
    }).valid;
  });

  check("execution-disabled", () => {
    return (
      !isLinePrimitiveExecutionEnabled() &&
      !isLineInteractiveDrawingEnabled() &&
      !isLineExactGeometryEnabled() &&
      !validateLineExecutionAvailability().valid
    );
  });

  check("restricted-capabilities-disabled", () => {
    return BASIC_TOOLS_RESTRICTED_CAPABILITIES.every(
      (capability) => BASIC_TOOLS_FEATURES[capability] === false,
    );
  });

  const passed = checks.filter((item) => item.passed).length;

  const failed = checks.length - passed;

  return Object.freeze({
    version: LINE_PRIMITIVE_VERSION,

    phase: LINE_PRIMITIVE_PHASE,

    passed: failed === 0,

    scope: "isolated-line-descriptor-self-checks",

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
 * CENTRALIZED LINE PRIMITIVE SERVICE
 * ======================================================= */

const linePrimitiveService = Object.freeze({
  version: LINE_PRIMITIVE_VERSION,

  phase: LINE_PRIMITIVE_PHASE,

  metadata: LINE_PRIMITIVE_METADATA,

  config: LINE_PRIMITIVE_CONFIG,

  type: LINE_PRIMITIVE_TYPE,

  coordinateSpace: LINE_COORDINATE_SPACE,

  orientation: LINE_ORIENTATION,

  normalizePoint: normalizeLinePoint,

  validatePoint: validateLinePoint,

  validateIdentifier: validateLineIdentifier,

  validateEndpoints: validateLineEndpoints,

  normalizeParameters: normalizeLineParameters,

  calculateLength: calculateLineLength,

  calculateLengthSquared: calculateLineLengthSquared,

  calculateDirection: calculateLineDirection,

  calculateNormal: calculateLineNormal,

  calculateAngle: calculateLineAngle,

  calculateSignedAngle: calculateLineSignedAngle,

  calculateAngleDegrees: calculateLineAngleDegrees,

  calculateMidpoint: calculateLineMidpoint,

  calculatePointAt: calculateLinePointAt,

  calculateDimensions: calculateLineDimensions,

  calculateEndFromDimensions: calculateLineEndFromDimensions,

  calculateBoundingBox2D: calculateLineBoundingBox2D,

  calculateBoundingBox3D: calculateLineBoundingBox3D,

  calculateWorldDirection: calculateLineWorldDirection,

  calculateClosestPoint: calculateClosestPointOnLine,

  isPointOnSegment: isPointOnLineSegment,

  isHorizontal: isHorizontalLine,

  isVertical: isVerticalLine,

  getOrientation: getLineOrientation,

  isDegenerate: isDegenerateLine,

  areEndpointsEqual: areLineEndpointsEqual,

  localToWorld: lineLocalToWorld,

  worldToLocal: lineWorldToLocal,

  projectWorldPoint: projectWorldPointToLinePlane,

  create: createLine,

  tryCreate: tryCreateLine,

  createFromDimensions: createLineFromDimensions,

  tryCreateFromDimensions: tryCreateLineFromDimensions,

  isDescriptor: isLineDescriptor,

  validateDescriptor: validateLineDescriptor,

  tryUpdate: tryUpdateLine,

  reverse: reverseLine,

  toSketchTypesParameters: toSketchTypesLineParameters,

  toSketchUtilsParameters: toSketchUtilsLineParameters,

  createPreviewDescriptor: createLinePreviewDescriptor,

  tryCreatePreviewDescriptor: tryCreateLinePreviewDescriptor,

  validatePreviewDescriptor: validateLinePreviewDescriptor,

  validatePreviewResourceBudget: validateLinePreviewResourceBudget,

  isExecutionEnabled: isLinePrimitiveExecutionEnabled,

  validateExecutionAvailability: validateLineExecutionAvailability,

  validateCompatibility: validateLinePrimitiveCompatibility,

  createDiagnostics: createLinePrimitiveDiagnostics,

  runSelfChecks: runLinePrimitiveSelfChecks,
});

export default linePrimitiveService;

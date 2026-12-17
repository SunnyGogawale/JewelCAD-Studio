import {
  BASIC_TOOLS_COORDINATES,
  BASIC_TOOLS_NUMERIC_CONFIG,
  BASIC_TOOLS_TOLERANCES,
  BASIC_TOOLS_SKETCH_CONFIG,
  BASIC_TOOLS_PREVIEW_CONFIG,
  BASIC_TOOLS_FEATURES,
} from "../config/basicToolsConfig.js";

/* =========================================================
 * 1. MODULE METADATA
 * ========================================================= */

export const SKETCH_UTILS_VERSION = "1.0.0";

export const SKETCH_UTILS_PHASE = "5.2.2";

export const SKETCH_UTILS_METADATA = Object.freeze({
  name: "JewelCAD Studio Sketch Utilities",
  version: SKETCH_UTILS_VERSION,
  phase: SKETCH_UTILS_PHASE,
  mode: "preview",
  handedness: "right",
  upAxis: "Y",
  lengthUnit: "mm",
  angleUnit: "rad",
  primitiveExecution: false,
  commandExecution: false,
  exactCadModeling: false,
  geometryWorkerExecution: false,
  projectPersistence: false,
  backendIntegration: false,
});

export const PI = Math.PI;

export const TWO_PI = Math.PI * 2;

export const HALF_PI = Math.PI / 2;

export const DEG_TO_RAD = Math.PI / 180;

export const RAD_TO_DEG = 180 / Math.PI;

export const SKETCH_EPSILON = BASIC_TOOLS_TOLERANCES.linear;

export const SKETCH_ANGULAR_EPSILON = BASIC_TOOLS_TOLERANCES.angular;

export const SKETCH_POINT_EPSILON = BASIC_TOOLS_TOLERANCES.pointEquality;

export const SKETCH_INTERSECTION_EPSILON = BASIC_TOOLS_TOLERANCES.intersection;

export const SKETCH_MINIMUM_LENGTH = BASIC_TOOLS_NUMERIC_CONFIG.minimumLength;

export const SKETCH_MAXIMUM_COORDINATE =
  BASIC_TOOLS_NUMERIC_CONFIG.maximumCoordinateMagnitude;

export const SKETCH_ORIENTATION = Object.freeze({
  CLOCKWISE: "clockwise",
  COUNTERCLOCKWISE: "counterclockwise",
  COLLINEAR: "collinear",
});

export const SKETCH_INTERSECTION_TYPE = Object.freeze({
  NONE: "none",
  POINT: "point",
  OVERLAP: "overlap",
  INVALID: "invalid",
});

export const SKETCH_VALIDATION_CODE = Object.freeze({
  INVALID_NUMBER: "INVALID_NUMBER",
  INVALID_POINT: "INVALID_POINT",
  INVALID_VECTOR: "INVALID_VECTOR",
  INVALID_PLANE: "INVALID_PLANE",
  INVALID_PARAMETER: "INVALID_PARAMETER",
  INVALID_PRIMITIVE: "INVALID_PRIMITIVE",
  INVALID_PROFILE: "INVALID_PROFILE",
  INVALID_TOLERANCE: "INVALID_TOLERANCE",
  INVALID_RESOURCE_COUNT: "INVALID_RESOURCE_COUNT",
  COORDINATE_LIMIT_EXCEEDED: "COORDINATE_LIMIT_EXCEEDED",
  DEGENERATE_GEOMETRY: "DEGENERATE_GEOMETRY",
  DUPLICATE_POINT: "DUPLICATE_POINT",
  ZERO_LENGTH_SEGMENT: "ZERO_LENGTH_SEGMENT",
  PROFILE_NOT_CLOSED: "PROFILE_NOT_CLOSED",
  SELF_INTERSECTION: "SELF_INTERSECTION",
  NON_SERIALIZABLE_VALUE: "NON_SERIALIZABLE_VALUE",
  RESOURCE_LIMIT_EXCEEDED: "RESOURCE_LIMIT_EXCEEDED",
  UNSUPPORTED_CAPABILITY: "UNSUPPORTED_CAPABILITY",
  ANALYSIS_LIMIT_EXCEEDED: "ANALYSIS_LIMIT_EXCEEDED",
});

export const SKETCH_UTILS_DEFAULTS = Object.freeze({
  tolerance: SKETCH_EPSILON,
  angularTolerance: SKETCH_ANGULAR_EPSILON,
  pointTolerance: SKETCH_POINT_EPSILON,
  intersectionTolerance: SKETCH_INTERSECTION_EPSILON,
  minimumLength: SKETCH_MINIMUM_LENGTH,
  maximumCoordinate: SKETCH_MAXIMUM_COORDINATE,
  maximumPoints: BASIC_TOOLS_SKETCH_CONFIG.maximumPointsPerEntity,
  maximumIntersectionChecks: 500000,
  maximumDiagnosticIssues: 250,
  maximumSerializationDepth: 20,
  maximumSerializationNodes: 100000,
  maximumSerializationBytes: 1048576,
  defaultPlane: BASIC_TOOLS_COORDINATES.defaultPlane,
});

const EMPTY_OBJECT = Object.freeze({});

const FORBIDDEN_KEYS = new Set(["__proto__", "prototype", "constructor"]);

/* =========================================================
 * 2. INTERNAL HELPERS
 * ========================================================= */

function isPlainObject(value) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function deepFreeze(value) {
  if (value === null || typeof value !== "object" || Object.isFrozen(value)) {
    return value;
  }

  for (const child of Object.values(value)) {
    deepFreeze(child);
  }

  return Object.freeze(value);
}

function normalizeZero(value) {
  return Object.is(value, -0) ? 0 : value;
}

function createIssue(code, message, path = "") {
  return Object.freeze({
    code,
    message,
    path,
  });
}

function createValidationResult(issues = [], details = EMPTY_OBJECT) {
  return deepFreeze({
    ...details,
    valid: issues.length === 0,
    issueCount: issues.length,
    issues: [...issues],
  });
}

function assertFiniteNumber(value, name = "value") {
  if (!isFiniteSketchNumber(value)) {
    throw new TypeError(`${name} must be a finite number.`);
  }

  return value;
}

function assertTolerance(value) {
  if (!isFiniteSketchNumber(value) || value <= 0 || value > 1) {
    throw new RangeError("Tolerance must be greater than 0 and at most 1.");
  }

  return value;
}

function assertPoint2D(point, name = "point") {
  if (!isSketchPoint2D(point)) {
    throw new TypeError(`${name} is not a valid 2D point.`);
  }

  return point;
}

function assertPoint3D(point, name = "point") {
  if (!isSketchPoint3D(point)) {
    throw new TypeError(`${name} is not a valid 3D point.`);
  }

  return point;
}

function assertPointArray(
  points,
  minimum = 0,
  maximum = SKETCH_UTILS_DEFAULTS.maximumPoints,
) {
  if (
    !Array.isArray(points) ||
    points.length < minimum ||
    points.length > maximum
  ) {
    throw new RangeError(`Expected between ${minimum} and ${maximum} points.`);
  }

  for (let index = 0; index < points.length; index += 1) {
    assertPoint2D(points[index], `points[${index}]`);
  }

  return points;
}

function getRequiredNumber(value, name, minimum, maximum) {
  assertFiniteNumber(value, name);

  if (value < minimum || value > maximum) {
    throw new RangeError(`${name} must be between ${minimum} and ${maximum}.`);
  }

  return normalizeZero(value);
}

/* =========================================================
 * 3. NUMERIC UTILITIES
 * ========================================================= */

export function isFiniteSketchNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

export function isValidSketchCoordinate(value) {
  return (
    isFiniteSketchNumber(value) && Math.abs(value) <= SKETCH_MAXIMUM_COORDINATE
  );
}

export function isValidSketchLength(value) {
  return (
    isFiniteSketchNumber(value) &&
    value >= BASIC_TOOLS_NUMERIC_CONFIG.minimumLength &&
    value <= BASIC_TOOLS_NUMERIC_CONFIG.maximumLength
  );
}

export function isValidSketchRadius(value) {
  return (
    isFiniteSketchNumber(value) &&
    value >= BASIC_TOOLS_NUMERIC_CONFIG.minimumRadius &&
    value <= BASIC_TOOLS_NUMERIC_CONFIG.maximumRadius
  );
}

export function clampSketchNumber(value, minimum, maximum) {
  assertFiniteNumber(value);
  assertFiniteNumber(minimum, "minimum");
  assertFiniteNumber(maximum, "maximum");

  if (minimum > maximum) {
    throw new RangeError("Invalid numeric range.");
  }

  return Math.min(maximum, Math.max(minimum, value));
}

export function approximatelyEqual(first, second, tolerance = SKETCH_EPSILON) {
  assertTolerance(tolerance);

  return (
    isFiniteSketchNumber(first) &&
    isFiniteSketchNumber(second) &&
    Math.abs(first - second) <= tolerance
  );
}

export function roundSketchNumber(value, precision = 6) {
  assertFiniteNumber(value);

  if (!Number.isInteger(precision) || precision < 0 || precision > 12) {
    throw new RangeError("Precision must be an integer between 0 and 12.");
  }

  return normalizeZero(Number(value.toFixed(precision)));
}

export function degreesToRadians(degrees) {
  return assertFiniteNumber(degrees) * DEG_TO_RAD;
}

export function radiansToDegrees(radians) {
  return assertFiniteNumber(radians) * RAD_TO_DEG;
}

export function interpolateNumber(start, end, amount) {
  assertFiniteNumber(start);
  assertFiniteNumber(end);
  assertFiniteNumber(amount);

  const result = start + (end - start) * amount;

  return assertFiniteNumber(result, "interpolated value");
}

/* =========================================================
 * 4. POINT CONTRACTS
 * ========================================================= */

export function isSketchPoint2D(point) {
  return (
    isPlainObject(point) &&
    isValidSketchCoordinate(point.x) &&
    isValidSketchCoordinate(point.y)
  );
}

export function isSketchPoint3D(point) {
  return (
    isPlainObject(point) &&
    isValidSketchCoordinate(point.x) &&
    isValidSketchCoordinate(point.y) &&
    isValidSketchCoordinate(point.z)
  );
}

export function createSketchPoint2D(x = 0, y = 0) {
  if (!isValidSketchCoordinate(x) || !isValidSketchCoordinate(y)) {
    throw new RangeError("Invalid sketch point coordinates.");
  }

  return Object.freeze({
    x: normalizeZero(x),
    y: normalizeZero(y),
  });
}

export function createSketchPoint3D(x = 0, y = 0, z = 0) {
  if (
    !isValidSketchCoordinate(x) ||
    !isValidSketchCoordinate(y) ||
    !isValidSketchCoordinate(z)
  ) {
    throw new RangeError("Invalid world point coordinates.");
  }

  return Object.freeze({
    x: normalizeZero(x),
    y: normalizeZero(y),
    z: normalizeZero(z),
  });
}

export function normalizeSketchPoint2D(point) {
  if (Array.isArray(point) && point.length === 2) {
    return createSketchPoint2D(point[0], point[1]);
  }

  assertPoint2D(point);

  return createSketchPoint2D(point.x, point.y);
}

export function normalizeSketchPoint3D(point) {
  if (Array.isArray(point) && point.length === 3) {
    return createSketchPoint3D(point[0], point[1], point[2]);
  }

  assertPoint3D(point);

  return createSketchPoint3D(point.x, point.y, point.z);
}

export function validateSketchPoint2D(point) {
  const issues = [];

  if (!isSketchPoint2D(point)) {
    issues.push(
      createIssue(
        SKETCH_VALIDATION_CODE.INVALID_POINT,
        "Expected finite, bounded x and y coordinates.",
      ),
    );
  }

  return createValidationResult(issues);
}

export function validateSketchPoint3D(point) {
  const issues = [];

  if (!isSketchPoint3D(point)) {
    issues.push(
      createIssue(
        SKETCH_VALIDATION_CODE.INVALID_POINT,
        "Expected finite, bounded x, y and z coordinates.",
      ),
    );
  }

  return createValidationResult(issues);
}

export function cloneSketchPoint2D(point) {
  return normalizeSketchPoint2D(point);
}

export function cloneSketchPoint3D(point) {
  return normalizeSketchPoint3D(point);
}

export function areSketchPointsEqual(
  first,
  second,
  tolerance = SKETCH_POINT_EPSILON,
) {
  assertTolerance(tolerance);

  if (!isSketchPoint2D(first) || !isSketchPoint2D(second)) {
    return false;
  }

  return Math.hypot(first.x - second.x, first.y - second.y) <= tolerance;
}

export function areWorldPointsEqual(
  first,
  second,
  tolerance = SKETCH_POINT_EPSILON,
) {
  assertTolerance(tolerance);

  if (!isSketchPoint3D(first) || !isSketchPoint3D(second)) {
    return false;
  }

  return (
    Math.hypot(first.x - second.x, first.y - second.y, first.z - second.z) <=
    tolerance
  );
}

/* =========================================================
 * 5. VECTOR CONTRACTS
 *
 * Vectors are finite mathematical quantities.
 * Unlike positions, vector components may exceed
 * the configured coordinate magnitude.
 * ========================================================= */

export function isSketchVector2D(vector) {
  return (
    isPlainObject(vector) &&
    isFiniteSketchNumber(vector.x) &&
    isFiniteSketchNumber(vector.y)
  );
}

export function isSketchVector3D(vector) {
  return (
    isPlainObject(vector) &&
    isFiniteSketchNumber(vector.x) &&
    isFiniteSketchNumber(vector.y) &&
    isFiniteSketchNumber(vector.z)
  );
}

export function createSketchVector2D(x = 0, y = 0) {
  assertFiniteNumber(x, "vector.x");
  assertFiniteNumber(y, "vector.y");

  return Object.freeze({
    x: normalizeZero(x),
    y: normalizeZero(y),
  });
}

export function createSketchVector3D(x = 0, y = 0, z = 0) {
  assertFiniteNumber(x, "vector.x");
  assertFiniteNumber(y, "vector.y");
  assertFiniteNumber(z, "vector.z");

  return Object.freeze({
    x: normalizeZero(x),
    y: normalizeZero(y),
    z: normalizeZero(z),
  });
}

function assertVector2D(vector) {
  if (!isSketchVector2D(vector)) {
    throw new TypeError("Invalid 2D vector.");
  }

  return vector;
}

function assertVector3D(vector) {
  if (!isSketchVector3D(vector)) {
    throw new TypeError("Invalid 3D vector.");
  }

  return vector;
}

export function addVectors2D(first, second) {
  assertVector2D(first);
  assertVector2D(second);

  return createSketchVector2D(first.x + second.x, first.y + second.y);
}

export function subtractVectors2D(first, second) {
  assertVector2D(first);
  assertVector2D(second);

  return createSketchVector2D(first.x - second.x, first.y - second.y);
}

export function scaleVector2D(vector, scalar) {
  assertVector2D(vector);
  assertFiniteNumber(scalar);

  return createSketchVector2D(vector.x * scalar, vector.y * scalar);
}

export function dotProduct2D(first, second) {
  assertVector2D(first);
  assertVector2D(second);

  return assertFiniteNumber(
    first.x * second.x + first.y * second.y,
    "dot product",
  );
}

export function crossProduct2D(first, second) {
  assertVector2D(first);
  assertVector2D(second);

  return assertFiniteNumber(
    first.x * second.y - first.y * second.x,
    "cross product",
  );
}

export function vectorLength2D(vector) {
  assertVector2D(vector);

  return assertFiniteNumber(Math.hypot(vector.x, vector.y), "vector length");
}

export function normalizeVector2D(vector, tolerance = SKETCH_EPSILON) {
  assertTolerance(tolerance);

  const length = vectorLength2D(vector);

  if (length <= tolerance) {
    throw new RangeError("Cannot normalize a zero-length vector.");
  }

  return scaleVector2D(vector, 1 / length);
}

export function perpendicularVector2D(vector) {
  assertVector2D(vector);

  return createSketchVector2D(-vector.y, vector.x);
}

export function addVectors3D(first, second) {
  assertVector3D(first);
  assertVector3D(second);

  return createSketchVector3D(
    first.x + second.x,
    first.y + second.y,
    first.z + second.z,
  );
}

export function subtractVectors3D(first, second) {
  assertVector3D(first);
  assertVector3D(second);

  return createSketchVector3D(
    first.x - second.x,
    first.y - second.y,
    first.z - second.z,
  );
}

export function scaleVector3D(vector, scalar) {
  assertVector3D(vector);
  assertFiniteNumber(scalar);

  return createSketchVector3D(
    vector.x * scalar,
    vector.y * scalar,
    vector.z * scalar,
  );
}

export function dotProduct3D(first, second) {
  assertVector3D(first);
  assertVector3D(second);

  return assertFiniteNumber(
    first.x * second.x + first.y * second.y + first.z * second.z,
    "dot product",
  );
}

export function crossProduct3D(first, second) {
  assertVector3D(first);
  assertVector3D(second);

  return createSketchVector3D(
    first.y * second.z - first.z * second.y,
    first.z * second.x - first.x * second.z,
    first.x * second.y - first.y * second.x,
  );
}

export function vectorLength3D(vector) {
  assertVector3D(vector);

  return assertFiniteNumber(
    Math.hypot(vector.x, vector.y, vector.z),
    "vector length",
  );
}

export function normalizeVector3D(vector, tolerance = SKETCH_EPSILON) {
  assertTolerance(tolerance);

  const length = vectorLength3D(vector);

  if (length <= tolerance) {
    throw new RangeError("Cannot normalize a zero-length vector.");
  }

  return scaleVector3D(vector, 1 / length);
}

/* =========================================================
 * 6. POINT OPERATIONS
 * ========================================================= */

export function distanceBetweenPoints2D(first, second) {
  assertPoint2D(first);
  assertPoint2D(second);

  return Math.hypot(second.x - first.x, second.y - first.y);
}

export function distanceBetweenPoints3D(first, second) {
  assertPoint3D(first);
  assertPoint3D(second);

  return Math.hypot(second.x - first.x, second.y - first.y, second.z - first.z);
}

export function midpoint2D(first, second) {
  assertPoint2D(first);
  assertPoint2D(second);

  return createSketchPoint2D(
    (first.x + second.x) / 2,
    (first.y + second.y) / 2,
  );
}

export function midpoint3D(first, second) {
  assertPoint3D(first);
  assertPoint3D(second);

  return createSketchPoint3D(
    (first.x + second.x) / 2,
    (first.y + second.y) / 2,
    (first.z + second.z) / 2,
  );
}

export function interpolatePoint2D(start, end, amount) {
  assertPoint2D(start);
  assertPoint2D(end);

  return createSketchPoint2D(
    interpolateNumber(start.x, end.x, amount),
    interpolateNumber(start.y, end.y, amount),
  );
}

export function interpolatePoint3D(start, end, amount) {
  assertPoint3D(start);
  assertPoint3D(end);

  return createSketchPoint3D(
    interpolateNumber(start.x, end.x, amount),
    interpolateNumber(start.y, end.y, amount),
    interpolateNumber(start.z, end.z, amount),
  );
}

export function translatePoint2D(point, vector) {
  assertPoint2D(point);
  assertVector2D(vector);

  return createSketchPoint2D(point.x + vector.x, point.y + vector.y);
}

export function translatePoint3D(point, vector) {
  assertPoint3D(point);
  assertVector3D(vector);

  return createSketchPoint3D(
    point.x + vector.x,
    point.y + vector.y,
    point.z + vector.z,
  );
}

export function rotatePoint2D(point, angle, origin = { x: 0, y: 0 }) {
  assertPoint2D(point);
  assertPoint2D(origin);
  assertFiniteNumber(angle);

  const cosine = Math.cos(angle);
  const sine = Math.sin(angle);

  const x = point.x - origin.x;
  const y = point.y - origin.y;

  return createSketchPoint2D(
    origin.x + x * cosine - y * sine,
    origin.y + x * sine + y * cosine,
  );
}

/* =========================================================
 * 7. CONSTRUCTION PLANES
 *
 * Local sketch coordinates:
 * x = U direction
 * y = V direction
 *
 * XY: U = +X, V = +Y, normal = +Z
 * XZ: U = +X, V = -Z, normal = +Y
 * YZ: U = +Y, V = +Z, normal = +X
 *
 * Every plane satisfies U × V = normal.
 * ========================================================= */

export const SKETCH_PLANE_IDS = Object.freeze(["XY", "XZ", "YZ"]);

function normalizePlaneVector(vector) {
  if (Array.isArray(vector) && vector.length === 3) {
    return createSketchVector3D(vector[0], vector[1], vector[2]);
  }

  assertVector3D(vector);

  return createSketchVector3D(vector.x, vector.y, vector.z);
}

export function isSupportedSketchPlane(planeId) {
  return SKETCH_PLANE_IDS.includes(planeId);
}

export function validateConstructionPlane(plane, tolerance = SKETCH_EPSILON) {
  assertTolerance(tolerance);

  const issues = [];

  if (
    !isPlainObject(plane) ||
    !isSupportedSketchPlane(plane.id) ||
    !isSketchPoint3D(plane.origin) ||
    !isSketchVector3D(plane.u) ||
    !isSketchVector3D(plane.v) ||
    !isSketchVector3D(plane.normal)
  ) {
    issues.push(
      createIssue(
        SKETCH_VALIDATION_CODE.INVALID_PLANE,
        "Invalid construction-plane structure.",
      ),
    );

    return createValidationResult(issues);
  }

  const basis = [plane.u, plane.v, plane.normal];

  for (const vector of basis) {
    if (!approximatelyEqual(vectorLength3D(vector), 1, tolerance)) {
      issues.push(
        createIssue(
          SKETCH_VALIDATION_CODE.INVALID_PLANE,
          "Plane basis vectors must have unit length.",
        ),
      );
    }
  }

  const dotProducts = [
    dotProduct3D(plane.u, plane.v),
    dotProduct3D(plane.u, plane.normal),
    dotProduct3D(plane.v, plane.normal),
  ];

  if (dotProducts.some((value) => Math.abs(value) > tolerance)) {
    issues.push(
      createIssue(
        SKETCH_VALIDATION_CODE.INVALID_PLANE,
        "Plane basis vectors must be orthogonal.",
      ),
    );
  }

  const expectedNormal = crossProduct3D(plane.u, plane.v);

  const difference = subtractVectors3D(expectedNormal, plane.normal);

  if (vectorLength3D(difference) > tolerance) {
    issues.push(
      createIssue(
        SKETCH_VALIDATION_CODE.INVALID_PLANE,
        "Plane basis must be right-handed.",
      ),
    );
  }

  const definition = BASIC_TOOLS_COORDINATES.planeDefinitions[plane.id];

  if (!definition) {
    issues.push(
      createIssue(
        SKETCH_VALIDATION_CODE.INVALID_PLANE,
        "Plane is missing from the configuration.",
      ),
    );
  } else {
    for (const [key, definitionKey] of [
      ["u", "uAxis"],
      ["v", "vAxis"],
      ["normal", "normal"],
    ]) {
      const expected = normalizePlaneVector(definition[definitionKey]);

      const delta = subtractVectors3D(plane[key], expected);

      if (vectorLength3D(delta) > tolerance) {
        issues.push(
          createIssue(
            SKETCH_VALIDATION_CODE.INVALID_PLANE,
            "Plane orientation differs from configuration.",
            key,
          ),
        );
      }
    }
  }

  return createValidationResult(issues);
}

export function createConstructionPlane(
  planeId = BASIC_TOOLS_COORDINATES.defaultPlane,
  origin = BASIC_TOOLS_COORDINATES.origin,
) {
  if (!isSupportedSketchPlane(planeId)) {
    throw new RangeError(`Unsupported construction plane: ${planeId}`);
  }

  const definition = BASIC_TOOLS_COORDINATES.planeDefinitions[planeId];

  if (!definition) {
    throw new Error(`Missing plane configuration: ${planeId}`);
  }

  const plane = {
    id: planeId,
    origin: normalizeSketchPoint3D(origin),
    u: normalizePlaneVector(definition.uAxis),
    v: normalizePlaneVector(definition.vAxis),
    normal: normalizePlaneVector(definition.normal),
  };

  const validation = validateConstructionPlane(plane);

  if (!validation.valid) {
    throw new Error(validation.issues.map((issue) => issue.message).join("; "));
  }

  return deepFreeze(plane);
}

export function resolveConstructionPlane(plane) {
  if (plane === undefined) {
    return createConstructionPlane();
  }

  if (typeof plane === "string") {
    return createConstructionPlane(plane);
  }

  const validation = validateConstructionPlane(plane);

  if (!validation.valid) {
    throw new TypeError("Invalid construction plane.");
  }

  return createConstructionPlane(plane.id, plane.origin);
}

/* =========================================================
 * 8. LOCAL / WORLD COORDINATE CONVERSION
 * ========================================================= */

export function sketchLocalToWorld(point, plane, normalOffset = 0) {
  assertPoint2D(point);
  assertFiniteNumber(normalOffset);

  const resolved = resolveConstructionPlane(plane);

  const u = scaleVector3D(resolved.u, point.x);
  const v = scaleVector3D(resolved.v, point.y);

  const normal = scaleVector3D(resolved.normal, normalOffset);

  const offset = addVectors3D(addVectors3D(u, v), normal);

  return translatePoint3D(resolved.origin, offset);
}

export function worldToSketchLocal(point, plane, tolerance = SKETCH_EPSILON) {
  assertPoint3D(point);
  assertTolerance(tolerance);

  const resolved = resolveConstructionPlane(plane);

  const relative = subtractVectors3D(point, resolved.origin);

  const x = dotProduct3D(relative, resolved.u);
  const y = dotProduct3D(relative, resolved.v);

  const signedDistance = dotProduct3D(relative, resolved.normal);

  return deepFreeze({
    point: createSketchPoint2D(x, y),
    signedDistance: normalizeZero(signedDistance),
    distance: Math.abs(signedDistance),
    onPlane: Math.abs(signedDistance) <= tolerance,
    planeId: resolved.id,
  });
}

export function projectWorldPointOntoPlane(point, plane) {
  const resolved = resolveConstructionPlane(plane);

  const local = worldToSketchLocal(point, resolved);

  return sketchLocalToWorld(local.point, resolved);
}

export function distanceFromConstructionPlane(point, plane) {
  return worldToSketchLocal(point, plane).distance;
}

export function isWorldPointOnConstructionPlane(
  point,
  plane,
  tolerance = SKETCH_EPSILON,
) {
  return worldToSketchLocal(point, plane, tolerance).onPlane;
}

export function convertSketchPointBetweenPlanes(
  point,
  sourcePlane,
  targetPlane,
) {
  const world = sketchLocalToWorld(point, sourcePlane);

  return worldToSketchLocal(world, targetPlane);
}

export function sketchPointsToWorld(points, plane) {
  assertPointArray(points);

  const resolved = resolveConstructionPlane(plane);

  return Object.freeze(
    points.map((point) => sketchLocalToWorld(point, resolved)),
  );
}

export function worldPointsToSketch(points, plane) {
  if (
    !Array.isArray(points) ||
    points.length > SKETCH_UTILS_DEFAULTS.maximumPoints
  ) {
    throw new RangeError("Invalid world-point collection.");
  }

  const resolved = resolveConstructionPlane(plane);

  return Object.freeze(
    Array.from(points, (point) => worldToSketchLocal(point, resolved)),
  );
}

/* =========================================================
 * 9. ANGLE UTILITIES
 * ========================================================= */

export function normalizeAnglePositive(angle) {
  assertFiniteNumber(angle, "angle");

  return normalizeZero(((angle % TWO_PI) + TWO_PI) % TWO_PI);
}

export function normalizeAngleSigned(angle) {
  const normalized = normalizeAnglePositive(angle);

  return normalizeZero(normalized >= PI ? normalized - TWO_PI : normalized);
}

export function calculatePointAngle(
  origin,
  target,
  tolerance = SKETCH_EPSILON,
) {
  assertPoint2D(origin);
  assertPoint2D(target);
  assertTolerance(tolerance);

  if (distanceBetweenPoints2D(origin, target) <= tolerance) {
    throw new RangeError("Angle is undefined for coincident points.");
  }

  return normalizeAnglePositive(
    Math.atan2(target.y - origin.y, target.x - origin.x),
  );
}

export function calculateSignedVectorAngle(first, second) {
  const a = normalizeVector2D(first);
  const b = normalizeVector2D(second);

  return normalizeAngleSigned(
    Math.atan2(crossProduct2D(a, b), dotProduct2D(a, b)),
  );
}

export function calculateUnsignedVectorAngle(first, second) {
  return Math.abs(calculateSignedVectorAngle(first, second));
}

export function calculateCounterclockwiseSweep(
  startAngle,
  endAngle,
  fullCircle = false,
) {
  assertFiniteNumber(startAngle);
  assertFiniteNumber(endAngle);

  if (typeof fullCircle !== "boolean") {
    throw new TypeError("fullCircle must be boolean.");
  }

  const sweep = normalizeAnglePositive(
    normalizeAnglePositive(endAngle) - normalizeAnglePositive(startAngle),
  );

  if (
    fullCircle &&
    (sweep <= SKETCH_ANGULAR_EPSILON ||
      TWO_PI - sweep <= SKETCH_ANGULAR_EPSILON)
  ) {
    return TWO_PI;
  }

  return sweep;
}

export function calculateClockwiseSweep(
  startAngle,
  endAngle,
  fullCircle = false,
) {
  return normalizeZero(
    -calculateCounterclockwiseSweep(endAngle, startAngle, fullCircle),
  );
}

export function calculateDirectedSweep(
  startAngle,
  endAngle,
  options = EMPTY_OBJECT,
) {
  const { clockwise = false, fullCircle = false } = options;

  if (typeof clockwise !== "boolean") {
    throw new TypeError("clockwise must be boolean.");
  }

  return clockwise
    ? calculateClockwiseSweep(startAngle, endAngle, fullCircle)
    : calculateCounterclockwiseSweep(startAngle, endAngle, fullCircle);
}

export function isAngleWithinSweep(
  angle,
  startAngle,
  sweepAngle,
  tolerance = SKETCH_ANGULAR_EPSILON,
) {
  assertFiniteNumber(angle);
  assertFiniteNumber(startAngle);
  assertFiniteNumber(sweepAngle);
  assertTolerance(tolerance);

  const magnitude = Math.abs(sweepAngle);

  if (magnitude > TWO_PI + tolerance) {
    throw new RangeError("Sweep cannot exceed one full revolution.");
  }

  if (magnitude >= TWO_PI - tolerance) {
    return true;
  }

  const offset =
    sweepAngle < 0
      ? Math.abs(calculateClockwiseSweep(startAngle, angle))
      : calculateCounterclockwiseSweep(startAngle, angle);

  return offset <= magnitude + tolerance || TWO_PI - offset <= tolerance;
}

/* =========================================================
 * 10. SEGMENT OPERATIONS
 * ========================================================= */

export function calculateSegmentLength(start, end) {
  return distanceBetweenPoints2D(start, end);
}

export function isDegenerateSegment(
  start,
  end,
  minimumLength = SKETCH_MINIMUM_LENGTH,
) {
  assertFiniteNumber(minimumLength);

  if (minimumLength <= 0) {
    throw new RangeError("Minimum segment length must be positive.");
  }

  return calculateSegmentLength(start, end) < minimumLength;
}

export function projectPointOntoSegment(point, start, end) {
  assertPoint2D(point);
  assertPoint2D(start);
  assertPoint2D(end);

  const direction = subtractVectors2D(end, start);

  const lengthSquared = dotProduct2D(direction, direction);

  if (lengthSquared <= SKETCH_EPSILON ** 2) {
    return deepFreeze({
      point: cloneSketchPoint2D(start),
      parameter: 0,
      unclampedParameter: 0,
      distance: distanceBetweenPoints2D(point, start),
      degenerate: true,
    });
  }

  const relative = subtractVectors2D(point, start);

  const rawParameter = dotProduct2D(relative, direction) / lengthSquared;

  const parameter = clampSketchNumber(rawParameter, 0, 1);

  const projected = interpolatePoint2D(start, end, parameter);

  return deepFreeze({
    point: projected,
    parameter,
    unclampedParameter: rawParameter,
    distance: distanceBetweenPoints2D(point, projected),
    degenerate: false,
  });
}

export function distancePointToSegment(point, start, end) {
  return projectPointOntoSegment(point, start, end).distance;
}

export function isPointOnSegment(
  point,
  start,
  end,
  tolerance = SKETCH_INTERSECTION_EPSILON,
) {
  assertTolerance(tolerance);

  return distancePointToSegment(point, start, end) <= tolerance;
}

export function calculatePointOrientation(
  first,
  second,
  third,
  tolerance = SKETCH_EPSILON,
) {
  assertPoint2D(first);
  assertPoint2D(second);
  assertPoint2D(third);
  assertTolerance(tolerance);

  const direction = subtractVectors2D(second, first);

  const relative = subtractVectors2D(third, first);

  const length = vectorLength2D(direction);

  if (length <= tolerance) {
    return SKETCH_ORIENTATION.COLLINEAR;
  }

  const signedDistance = crossProduct2D(direction, relative) / length;

  if (Math.abs(signedDistance) <= tolerance) {
    return SKETCH_ORIENTATION.COLLINEAR;
  }

  return signedDistance > 0
    ? SKETCH_ORIENTATION.COUNTERCLOCKWISE
    : SKETCH_ORIENTATION.CLOCKWISE;
}

/* =========================================================
 * 11. SEGMENT INTERSECTION
 * ========================================================= */

function createIntersectionResult(type, details = EMPTY_OBJECT) {
  return deepFreeze({
    ...details,
    type,
    intersects:
      type === SKETCH_INTERSECTION_TYPE.POINT ||
      type === SKETCH_INTERSECTION_TYPE.OVERLAP,
  });
}

export function intersectSketchSegments(
  firstStart,
  firstEnd,
  secondStart,
  secondEnd,
  tolerance = SKETCH_INTERSECTION_EPSILON,
) {
  assertTolerance(tolerance);

  const points = [firstStart, firstEnd, secondStart, secondEnd];

  if (!points.every(isSketchPoint2D)) {
    return createIntersectionResult(SKETCH_INTERSECTION_TYPE.INVALID, {
      reason: SKETCH_VALIDATION_CODE.INVALID_POINT,
    });
  }

  const p = firstStart;
  const q = secondStart;

  const r = subtractVectors2D(firstEnd, firstStart);
  const s = subtractVectors2D(secondEnd, secondStart);

  const rLength = vectorLength2D(r);
  const sLength = vectorLength2D(s);

  if (rLength <= tolerance || sLength <= tolerance) {
    return createIntersectionResult(SKETCH_INTERSECTION_TYPE.INVALID, {
      reason: SKETCH_VALIDATION_CODE.ZERO_LENGTH_SEGMENT,
    });
  }

  const difference = subtractVectors2D(q, p);

  const denominator = crossProduct2D(r, s);

  const normalizedCross = denominator / (rLength * sLength);

  const parameterToleranceR = tolerance / rLength;
  const parameterToleranceS = tolerance / sLength;

  const distanceToFirstLine = Math.abs(crossProduct2D(difference, r)) / rLength;

  const secondEndRelative = subtractVectors2D(secondEnd, firstStart);

  const secondEndDistance =
    Math.abs(crossProduct2D(secondEndRelative, r)) / rLength;

  const nearlyCollinear =
    Math.abs(normalizedCross) <= SKETCH_ANGULAR_EPSILON &&
    distanceToFirstLine <= tolerance &&
    secondEndDistance <= tolerance;

  if (nearlyCollinear) {
    const lengthSquared = dotProduct2D(r, r);

    const firstParameter = dotProduct2D(difference, r) / lengthSquared;

    const secondParameter = firstParameter + dotProduct2D(s, r) / lengthSquared;

    const lower = Math.max(0, Math.min(firstParameter, secondParameter));

    const upper = Math.min(1, Math.max(firstParameter, secondParameter));

    if (upper < lower - parameterToleranceR) {
      return createIntersectionResult(SKETCH_INTERSECTION_TYPE.NONE);
    }

    if (Math.abs(upper - lower) <= parameterToleranceR) {
      const parameter = clampSketchNumber((lower + upper) / 2, 0, 1);

      return createIntersectionResult(SKETCH_INTERSECTION_TYPE.POINT, {
        point: interpolatePoint2D(firstStart, firstEnd, parameter),
        collinear: true,
        endpoint: true,
      });
    }

    return createIntersectionResult(SKETCH_INTERSECTION_TYPE.OVERLAP, {
      start: interpolatePoint2D(firstStart, firstEnd, lower),
      end: interpolatePoint2D(firstStart, firstEnd, upper),
      collinear: true,
    });
  }

  if (denominator === 0) {
    return createIntersectionResult(SKETCH_INTERSECTION_TYPE.NONE);
  }

  const t = crossProduct2D(difference, s) / denominator;

  const u = crossProduct2D(difference, r) / denominator;

  if (
    !Number.isFinite(t) ||
    !Number.isFinite(u) ||
    t < -parameterToleranceR ||
    t > 1 + parameterToleranceR ||
    u < -parameterToleranceS ||
    u > 1 + parameterToleranceS
  ) {
    return createIntersectionResult(SKETCH_INTERSECTION_TYPE.NONE);
  }

  const clampedT = clampSketchNumber(t, 0, 1);
  const clampedU = clampSketchNumber(u, 0, 1);

  const firstPoint = interpolatePoint2D(firstStart, firstEnd, clampedT);

  const secondPoint = interpolatePoint2D(secondStart, secondEnd, clampedU);

  if (distanceBetweenPoints2D(firstPoint, secondPoint) > tolerance) {
    return createIntersectionResult(SKETCH_INTERSECTION_TYPE.NONE);
  }

  return createIntersectionResult(SKETCH_INTERSECTION_TYPE.POINT, {
    point: midpoint2D(firstPoint, secondPoint),
    firstParameter: clampedT,
    secondParameter: clampedU,
    collinear: false,
    endpoint:
      clampedT <= parameterToleranceR ||
      clampedT >= 1 - parameterToleranceR ||
      clampedU <= parameterToleranceS ||
      clampedU >= 1 - parameterToleranceS,
  });
}

/* =========================================================
 * 12. DUPLICATE POINT DETECTION
 * ========================================================= */

export function findDuplicateSketchPoints(
  points,
  tolerance = SKETCH_POINT_EPSILON,
) {
  assertPointArray(points);
  assertTolerance(tolerance);

  const duplicates = [];

  let totalDuplicates = 0;

  for (let firstIndex = 0; firstIndex < points.length; firstIndex += 1) {
    for (
      let secondIndex = firstIndex + 1;
      secondIndex < points.length;
      secondIndex += 1
    ) {
      if (
        areSketchPointsEqual(points[firstIndex], points[secondIndex], tolerance)
      ) {
        totalDuplicates += 1;

        if (duplicates.length < SKETCH_UTILS_DEFAULTS.maximumDiagnosticIssues) {
          duplicates.push({
            firstIndex,
            secondIndex,
            distance: distanceBetweenPoints2D(
              points[firstIndex],
              points[secondIndex],
            ),
          });
        }
      }
    }
  }

  return deepFreeze({
    hasDuplicates: totalDuplicates > 0,
    duplicateCount: totalDuplicates,
    truncated: totalDuplicates > duplicates.length,
    duplicates,
  });
}

export function removeConsecutiveDuplicatePoints(
  points,
  tolerance = SKETCH_POINT_EPSILON,
) {
  assertPointArray(points);
  assertTolerance(tolerance);

  const result = [];

  for (const point of points) {
    const previous = result[result.length - 1];

    if (!previous || !areSketchPointsEqual(previous, point, tolerance)) {
      result.push(cloneSketchPoint2D(point));
    }
  }

  return Object.freeze(result);
}

export function getUniqueSketchPoints(
  points,
  tolerance = SKETCH_POINT_EPSILON,
) {
  assertPointArray(points);
  assertTolerance(tolerance);

  const unique = [];

  for (const point of points) {
    const exists = unique.some((candidate) =>
      areSketchPointsEqual(candidate, point, tolerance),
    );

    if (!exists) {
      unique.push(cloneSketchPoint2D(point));
    }
  }

  return Object.freeze(unique);
}

export function canAppendSketchPoint(points, point, options = EMPTY_OBJECT) {
  const { tolerance = SKETCH_POINT_EPSILON, preventAllDuplicates = false } =
    options;

  assertPointArray(points);
  assertTolerance(tolerance);

  if (!isSketchPoint2D(point)) {
    return false;
  }

  if (points.length >= SKETCH_UTILS_DEFAULTS.maximumPoints) {
    return false;
  }

  if (points.length === 0) {
    return true;
  }

  const previous = points[points.length - 1];

  if (distanceBetweenPoints2D(previous, point) < SKETCH_MINIMUM_LENGTH) {
    return false;
  }

  if (preventAllDuplicates) {
    return !points.some((candidate) =>
      areSketchPointsEqual(candidate, point, tolerance),
    );
  }

  return !areSketchPointsEqual(previous, point, tolerance);
}

/* =========================================================
 * 13. PROFILE CLOSURE
 * ========================================================= */

export function isProfileClosed(points, tolerance = SKETCH_POINT_EPSILON) {
  assertPointArray(points);
  assertTolerance(tolerance);

  if (points.length < 4) {
    return false;
  }

  return areSketchPointsEqual(points[0], points[points.length - 1], tolerance);
}

export function getOpenProfileVertices(
  points,
  tolerance = SKETCH_POINT_EPSILON,
) {
  assertPointArray(points);
  assertTolerance(tolerance);

  const result = points.map(cloneSketchPoint2D);

  while (
    result.length > 1 &&
    areSketchPointsEqual(result[0], result[result.length - 1], tolerance)
  ) {
    result.pop();
  }

  return Object.freeze(result);
}

export function closeSketchProfile(points, tolerance = SKETCH_POINT_EPSILON) {
  const vertices = getOpenProfileVertices(points, tolerance);

  if (vertices.length < 3) {
    throw new RangeError("A closed profile requires at least three vertices.");
  }

  if (getUniqueSketchPoints(vertices, tolerance).length < 3) {
    throw new RangeError("A closed profile requires three distinct vertices.");
  }

  if (vertices.length + 1 > SKETCH_UTILS_DEFAULTS.maximumPoints) {
    throw new RangeError("Closed profile exceeds the point limit.");
  }

  return Object.freeze([...vertices, cloneSketchPoint2D(vertices[0])]);
}

export function calculateProfileLength(points, closed = false) {
  assertPointArray(points);

  let length = 0;

  for (let index = 1; index < points.length; index += 1) {
    length += distanceBetweenPoints2D(points[index - 1], points[index]);
  }

  if (closed && points.length > 2 && !isProfileClosed(points)) {
    length += distanceBetweenPoints2D(points[points.length - 1], points[0]);
  }

  return length;
}

export function createProfileSegments(points, closed = false) {
  assertPointArray(points);

  const vertices = closed
    ? getOpenProfileVertices(points)
    : points.map(cloneSketchPoint2D);

  const segments = [];

  for (let index = 1; index < vertices.length; index += 1) {
    segments.push({
      index: segments.length,
      start: vertices[index - 1],
      end: vertices[index],
    });
  }

  if (closed && vertices.length >= 3) {
    segments.push({
      index: segments.length,
      start: vertices[vertices.length - 1],
      end: vertices[0],
    });
  }

  return deepFreeze(segments);
}

/* =========================================================
 * 14. POLYGON AREA AND ORIENTATION
 * ========================================================= */

export function calculateSignedPolygonArea(points) {
  assertPointArray(points);

  const vertices = getOpenProfileVertices(points);

  if (vertices.length < 3) {
    return 0;
  }

  const origin = vertices[0];

  let doubledArea = 0;

  for (let index = 0; index < vertices.length; index += 1) {
    const nextIndex = (index + 1) % vertices.length;

    const first = subtractVectors2D(vertices[index], origin);

    const second = subtractVectors2D(vertices[nextIndex], origin);

    doubledArea += crossProduct2D(first, second);
  }

  return normalizeZero(doubledArea / 2);
}

export function calculatePolygonArea(points) {
  return Math.abs(calculateSignedPolygonArea(points));
}

export function calculatePolygonOrientation(
  points,
  areaTolerance = BASIC_TOOLS_TOLERANCES.minimumPreviewArea,
) {
  assertFiniteNumber(areaTolerance);

  if (areaTolerance <= 0) {
    throw new RangeError("Area tolerance must be positive.");
  }

  const area = calculateSignedPolygonArea(points);

  if (Math.abs(area) <= areaTolerance) {
    return SKETCH_ORIENTATION.COLLINEAR;
  }

  return area > 0
    ? SKETCH_ORIENTATION.COUNTERCLOCKWISE
    : SKETCH_ORIENTATION.CLOCKWISE;
}

export function calculatePolygonCentroid(points) {
  const vertices = getOpenProfileVertices(points);

  if (vertices.length < 3) {
    return null;
  }

  const origin = vertices[0];

  let crossSum = 0;
  let xSum = 0;
  let ySum = 0;

  for (let index = 0; index < vertices.length; index += 1) {
    const nextIndex = (index + 1) % vertices.length;

    const first = subtractVectors2D(vertices[index], origin);

    const second = subtractVectors2D(vertices[nextIndex], origin);

    const cross = crossProduct2D(first, second);

    crossSum += cross;
    xSum += (first.x + second.x) * cross;
    ySum += (first.y + second.y) * cross;
  }

  if (Math.abs(crossSum / 2) <= BASIC_TOOLS_TOLERANCES.minimumPreviewArea) {
    return null;
  }

  return createSketchPoint2D(
    origin.x + xSum / (3 * crossSum),
    origin.y + ySum / (3 * crossSum),
  );
}

export function ensurePolygonOrientation(
  points,
  orientation = SKETCH_ORIENTATION.COUNTERCLOCKWISE,
) {
  if (
    orientation !== SKETCH_ORIENTATION.CLOCKWISE &&
    orientation !== SKETCH_ORIENTATION.COUNTERCLOCKWISE
  ) {
    throw new RangeError("Unsupported polygon orientation.");
  }

  const vertices = getOpenProfileVertices(points);

  const current = calculatePolygonOrientation(vertices);

  if (current === SKETCH_ORIENTATION.COLLINEAR) {
    throw new RangeError("Cannot orient a zero-area polygon.");
  }

  return Object.freeze(
    current === orientation ? [...vertices] : [...vertices].reverse(),
  );
}

/* =========================================================
 * 15. BOUNDING BOX UTILITIES
 * ========================================================= */

export function calculateBoundingBox2D(points) {
  assertPointArray(points);

  if (points.length === 0) {
    return null;
  }

  let minimumX = Infinity;
  let minimumY = Infinity;
  let maximumX = -Infinity;
  let maximumY = -Infinity;

  for (const point of points) {
    minimumX = Math.min(minimumX, point.x);
    minimumY = Math.min(minimumY, point.y);
    maximumX = Math.max(maximumX, point.x);
    maximumY = Math.max(maximumY, point.y);
  }

  const minimum = createSketchPoint2D(minimumX, minimumY);

  const maximum = createSketchPoint2D(maximumX, maximumY);

  const width = maximumX - minimumX;
  const height = maximumY - minimumY;

  return deepFreeze({
    minimum,
    maximum,
    center: midpoint2D(minimum, maximum),
    width,
    height,
    area: width * height,
    diagonal: Math.hypot(width, height),
  });
}

export function calculateBoundingBox3D(points) {
  if (
    !Array.isArray(points) ||
    points.length > SKETCH_UTILS_DEFAULTS.maximumPoints
  ) {
    throw new RangeError("Invalid point collection.");
  }

  if (points.length === 0) {
    return null;
  }

  let minimumX = Infinity;
  let minimumY = Infinity;
  let minimumZ = Infinity;

  let maximumX = -Infinity;
  let maximumY = -Infinity;
  let maximumZ = -Infinity;

  for (const point of points) {
    assertPoint3D(point);

    minimumX = Math.min(minimumX, point.x);
    minimumY = Math.min(minimumY, point.y);
    minimumZ = Math.min(minimumZ, point.z);

    maximumX = Math.max(maximumX, point.x);
    maximumY = Math.max(maximumY, point.y);
    maximumZ = Math.max(maximumZ, point.z);
  }

  const minimum = createSketchPoint3D(minimumX, minimumY, minimumZ);

  const maximum = createSketchPoint3D(maximumX, maximumY, maximumZ);

  const width = maximumX - minimumX;
  const height = maximumY - minimumY;
  const depth = maximumZ - minimumZ;

  return deepFreeze({
    minimum,
    maximum,
    center: midpoint3D(minimum, maximum),
    width,
    height,
    depth,
    volume: width * height * depth,
    diagonal: Math.hypot(width, height, depth),
  });
}

function assertBoundingBox2D(box) {
  if (
    !isPlainObject(box) ||
    !isSketchPoint2D(box.minimum) ||
    !isSketchPoint2D(box.maximum) ||
    box.minimum.x > box.maximum.x ||
    box.minimum.y > box.maximum.y
  ) {
    throw new TypeError("Invalid 2D bounding box.");
  }

  return box;
}

export function isPointInsideBoundingBox2D(
  point,
  box,
  tolerance = SKETCH_EPSILON,
) {
  assertPoint2D(point);
  assertBoundingBox2D(box);
  assertTolerance(tolerance);

  return (
    point.x >= box.minimum.x - tolerance &&
    point.x <= box.maximum.x + tolerance &&
    point.y >= box.minimum.y - tolerance &&
    point.y <= box.maximum.y + tolerance
  );
}

export function doBoundingBoxesOverlap2D(
  first,
  second,
  tolerance = SKETCH_EPSILON,
) {
  assertBoundingBox2D(first);
  assertBoundingBox2D(second);
  assertTolerance(tolerance);

  return (
    first.minimum.x <= second.maximum.x + tolerance &&
    first.maximum.x >= second.minimum.x - tolerance &&
    first.minimum.y <= second.maximum.y + tolerance &&
    first.maximum.y >= second.minimum.y - tolerance
  );
}

/* =========================================================
 * 16. GEOMETRIC DEGENERACY
 * ========================================================= */

export function areSketchPointsCollinear(points, tolerance = SKETCH_EPSILON) {
  assertPointArray(points);
  assertTolerance(tolerance);

  if (points.length < 3) {
    return true;
  }

  const first = points[0];

  let second = null;

  for (const point of points.slice(1)) {
    if (distanceBetweenPoints2D(first, point) > tolerance) {
      second = point;
      break;
    }
  }

  if (!second) {
    return true;
  }

  return points.every(
    (point) =>
      calculatePointOrientation(first, second, point, tolerance) ===
      SKETCH_ORIENTATION.COLLINEAR,
  );
}

export function diagnoseDegenerateProfile(points, options = EMPTY_OBJECT) {
  const {
    closed = false,
    minimumLength = SKETCH_MINIMUM_LENGTH,
    minimumArea = BASIC_TOOLS_TOLERANCES.minimumPreviewArea,
  } = options;

  assertFiniteNumber(minimumLength);
  assertFiniteNumber(minimumArea);

  if (minimumLength <= 0 || minimumArea <= 0) {
    throw new RangeError("Minimum length and area must be positive.");
  }

  const issues = [];

  if (
    !Array.isArray(points) ||
    points.length > SKETCH_UTILS_DEFAULTS.maximumPoints ||
    Array.from(points).some((point) => !isSketchPoint2D(point))
  ) {
    issues.push(
      createIssue(
        SKETCH_VALIDATION_CODE.INVALID_PROFILE,
        "Profile contains invalid points.",
      ),
    );

    return createValidationResult(issues);
  }

  const vertices = closed ? getOpenProfileVertices(points) : points;

  if (vertices.length < (closed ? 3 : 2)) {
    issues.push(
      createIssue(
        SKETCH_VALIDATION_CODE.DEGENERATE_GEOMETRY,
        "Profile contains insufficient vertices.",
      ),
    );
  }

  const segments = createProfileSegments(vertices, closed);

  for (const segment of segments) {
    if (calculateSegmentLength(segment.start, segment.end) < minimumLength) {
      issues.push(
        createIssue(
          SKETCH_VALIDATION_CODE.ZERO_LENGTH_SEGMENT,
          "Segment is shorter than the minimum length.",
          `segments[${segment.index}]`,
        ),
      );
    }
  }

  if (closed && vertices.length >= 3) {
    if (areSketchPointsCollinear(vertices)) {
      issues.push(
        createIssue(
          SKETCH_VALIDATION_CODE.DEGENERATE_GEOMETRY,
          "Closed profile vertices are collinear.",
        ),
      );
    }

    if (calculatePolygonArea(vertices) <= minimumArea) {
      issues.push(
        createIssue(
          SKETCH_VALIDATION_CODE.DEGENERATE_GEOMETRY,
          "Closed profile area is below the minimum.",
        ),
      );
    }
  }

  return createValidationResult(issues, {
    closed,
    vertexCount: vertices.length,
    segmentCount: segments.length,
  });
}

/* =========================================================
 * 17. SELF-INTERSECTION DIAGNOSTICS
 * ========================================================= */

function areAdjacentSegments(firstIndex, secondIndex, segmentCount, closed) {
  if (Math.abs(firstIndex - secondIndex) === 1) {
    return true;
  }

  return closed && firstIndex === 0 && secondIndex === segmentCount - 1;
}

function getSharedAdjacentEndpoint(first, second, tolerance) {
  const firstPoints = [first.start, first.end];
  const secondPoints = [second.start, second.end];

  for (const firstPoint of firstPoints) {
    for (const secondPoint of secondPoints) {
      if (areSketchPointsEqual(firstPoint, secondPoint, tolerance)) {
        return firstPoint;
      }
    }
  }

  return null;
}

export function diagnoseProfileSelfIntersections(
  points,
  options = EMPTY_OBJECT,
) {
  const {
    closed = false,
    tolerance = SKETCH_INTERSECTION_EPSILON,
    maximumChecks = SKETCH_UTILS_DEFAULTS.maximumIntersectionChecks,
  } = options;

  assertPointArray(points);
  assertTolerance(tolerance);

  if (
    !Number.isInteger(maximumChecks) ||
    maximumChecks < 1 ||
    maximumChecks > SKETCH_UTILS_DEFAULTS.maximumIntersectionChecks
  ) {
    throw new RangeError("Invalid intersection analysis limit.");
  }

  const segments = createProfileSegments(points, closed);

  const boxes = segments.map((segment) =>
    calculateBoundingBox2D([segment.start, segment.end]),
  );

  const intersections = [];

  let intersectionCount = 0;
  let invalidSegmentPairCount = 0;
  let checks = 0;
  let complete = true;

  analysis: for (
    let firstIndex = 0;
    firstIndex < segments.length;
    firstIndex += 1
  ) {
    for (
      let secondIndex = firstIndex + 1;
      secondIndex < segments.length;
      secondIndex += 1
    ) {
      if (checks >= maximumChecks) {
        complete = false;
        break analysis;
      }

      checks += 1;

      if (
        !doBoundingBoxesOverlap2D(
          boxes[firstIndex],
          boxes[secondIndex],
          tolerance,
        )
      ) {
        continue;
      }

      const first = segments[firstIndex];
      const second = segments[secondIndex];

      const intersection = intersectSketchSegments(
        first.start,
        first.end,
        second.start,
        second.end,
        tolerance,
      );

      if (intersection.type === SKETCH_INTERSECTION_TYPE.INVALID) {
        invalidSegmentPairCount += 1;
        continue;
      }

      if (!intersection.intersects) {
        continue;
      }

      const adjacent = areAdjacentSegments(
        firstIndex,
        secondIndex,
        segments.length,
        closed,
      );

      if (adjacent && intersection.type === SKETCH_INTERSECTION_TYPE.POINT) {
        const shared = getSharedAdjacentEndpoint(first, second, tolerance);

        if (
          shared &&
          areSketchPointsEqual(shared, intersection.point, tolerance)
        ) {
          continue;
        }
      }

      intersectionCount += 1;

      if (
        intersections.length < SKETCH_UTILS_DEFAULTS.maximumDiagnosticIssues
      ) {
        intersections.push({
          firstSegmentIndex: firstIndex,
          secondSegmentIndex: secondIndex,
          intersection,
        });
      }
    }
  }

  return deepFreeze({
    valid: complete && intersectionCount === 0 && invalidSegmentPairCount === 0,
    complete,
    closed,
    checks,
    segmentCount: segments.length,
    hasSelfIntersections: intersectionCount > 0,
    intersectionCount,
    invalidSegmentPairCount,
    truncated: !complete || intersectionCount > intersections.length,
    intersections,
  });
}

/* =========================================================
 * 18. COMPLETE PROFILE VALIDATION
 * ========================================================= */

export function validateSketchProfile(points, options = EMPTY_OBJECT) {
  const {
    closed = false,
    requireClosed = false,
    preventDuplicateVertices = true,
    checkSelfIntersections = true,
  } = options;

  const issues = [];

  if (
    !Array.isArray(points) ||
    points.length > SKETCH_UTILS_DEFAULTS.maximumPoints ||
    Array.from(points).some((point) => !isSketchPoint2D(point))
  ) {
    issues.push(
      createIssue(
        SKETCH_VALIDATION_CODE.INVALID_PROFILE,
        "Invalid sketch profile points.",
      ),
    );

    return createValidationResult(issues);
  }

  const explicitClosure = isProfileClosed(points);

  const effectiveClosed = closed || explicitClosure;

  const vertices = effectiveClosed ? getOpenProfileVertices(points) : points;

  if (requireClosed && !effectiveClosed) {
    issues.push(
      createIssue(
        SKETCH_VALIDATION_CODE.PROFILE_NOT_CLOSED,
        "A closed profile is required.",
      ),
    );
  }

  const degeneracy = diagnoseDegenerateProfile(vertices, {
    closed: effectiveClosed,
  });

  issues.push(...degeneracy.issues);

  const duplicates = findDuplicateSketchPoints(vertices);

  if (preventDuplicateVertices && duplicates.hasDuplicates) {
    issues.push(
      createIssue(
        SKETCH_VALIDATION_CODE.DUPLICATE_POINT,
        "Profile contains repeated vertices.",
      ),
    );
  }

  let selfIntersections = null;

  if (checkSelfIntersections && vertices.length >= 2) {
    selfIntersections = diagnoseProfileSelfIntersections(vertices, {
      closed: effectiveClosed,
    });

    if (selfIntersections.hasSelfIntersections) {
      issues.push(
        createIssue(
          SKETCH_VALIDATION_CODE.SELF_INTERSECTION,
          "Profile contains intersecting segments.",
        ),
      );
    }

    if (selfIntersections.invalidSegmentPairCount > 0) {
      issues.push(
        createIssue(
          SKETCH_VALIDATION_CODE.DEGENERATE_GEOMETRY,
          "Intersection analysis encountered invalid segments.",
        ),
      );
    }

    if (!selfIntersections.complete) {
      issues.push(
        createIssue(
          SKETCH_VALIDATION_CODE.ANALYSIS_LIMIT_EXCEEDED,
          "Self-intersection analysis is incomplete.",
        ),
      );
    }
  }

  return createValidationResult(issues, {
    closed: effectiveClosed,
    explicitClosure,
    vertexCount: vertices.length,
    length: calculateProfileLength(vertices, effectiveClosed),
    area: effectiveClosed ? calculatePolygonArea(vertices) : null,
    orientation: effectiveClosed ? calculatePolygonOrientation(vertices) : null,
    boundingBox: calculateBoundingBox2D(vertices),
    degeneracy,
    duplicates,
    selfIntersections,
    selfIntersectionAnalysisComplete: selfIntersections?.complete === true,
    manufacturingValidated: false,
    exactGeometryValidated: false,
  });
}

/* =========================================================
 * 19. PRIMITIVE PARAMETER NORMALIZATION
 *
 * These functions normalize descriptors only.
 * They do not create geometry or execute tools.
 * ========================================================= */

function assertParameterObject(parameters) {
  if (!isPlainObject(parameters)) {
    throw new TypeError("Primitive parameters must be a plain object.");
  }

  return parameters;
}

function normalizeBoolean(value, fallback, name) {
  if (value === undefined) {
    return fallback;
  }

  if (typeof value !== "boolean") {
    throw new TypeError(`${name} must be boolean.`);
  }

  return value;
}

function normalizeSegmentCount(value, config) {
  const count = value ?? config.defaultSegments;

  if (
    !Number.isInteger(count) ||
    count < config.minimumSegments ||
    count > config.maximumSegments ||
    count > BASIC_TOOLS_PREVIEW_CONFIG.maximumPreviewSegments
  ) {
    throw new RangeError("Invalid preview segment count.");
  }

  return count;
}

function assertSupportedParameters(parameters, keys) {
  assertParameterObject(parameters);

  for (const key of Reflect.ownKeys(parameters)) {
    if (
      typeof key !== "string" ||
      FORBIDDEN_KEYS.has(key) ||
      !keys.includes(key)
    ) {
      throw new TypeError(`Unsupported primitive parameter: ${String(key)}`);
    }

    const descriptor = Object.getOwnPropertyDescriptor(parameters, key);

    if (!descriptor || !Object.hasOwn(descriptor, "value")) {
      throw new TypeError("Primitive parameter accessors are not supported.");
    }
  }
}

export function normalizeLineParameters(parameters) {
  assertSupportedParameters(parameters, ["start", "end"]);

  const config = BASIC_TOOLS_SKETCH_CONFIG.primitives.line;

  const start = normalizeSketchPoint2D(parameters.start);

  const end = normalizeSketchPoint2D(parameters.end);

  const length = distanceBetweenPoints2D(start, end);

  getRequiredNumber(
    length,
    "line length",
    config.minimumLength,
    config.maximumLength,
  );

  return deepFreeze({
    start,
    end,
    length,
    angle: calculatePointAngle(start, end),
  });
}

export function normalizePolylineParameters(parameters) {
  assertSupportedParameters(parameters, ["points", "closed"]);

  const config = BASIC_TOOLS_SKETCH_CONFIG.primitives.polyline;

  const closed = normalizeBoolean(
    parameters.closed,
    config.defaultClosed,
    "closed",
  );

  if (closed && !config.allowClosed) {
    throw new RangeError("Closed polylines are not supported.");
  }

  if (
    !Array.isArray(parameters.points) ||
    parameters.points.length > config.maximumPoints
  ) {
    throw new RangeError("Invalid polyline point collection.");
  }

  const normalized = Array.from(parameters.points, normalizeSketchPoint2D);

  const points = closed ? getOpenProfileVertices(normalized) : normalized;

  const minimumPoints = closed
    ? Math.max(3, config.minimumPoints)
    : config.minimumPoints;

  if (points.length < minimumPoints) {
    throw new RangeError("Polyline contains insufficient points.");
  }

  if (!closed && isProfileClosed(points)) {
    throw new RangeError("Open polyline cannot contain an explicit closure.");
  }

  const validation = validateSketchProfile(points, {
    closed,
    preventDuplicateVertices: true,
    checkSelfIntersections: true,
  });

  if (!validation.valid) {
    throw new RangeError(
      validation.issues.map((issue) => issue.message).join("; "),
    );
  }

  return deepFreeze({
    points,
    closed,
    pointCount: points.length,
    length: validation.length,
  });
}

export function normalizeCircleParameters(parameters) {
  assertSupportedParameters(parameters, ["center", "radius", "segments"]);

  const config = BASIC_TOOLS_SKETCH_CONFIG.primitives.circle;

  const center = normalizeSketchPoint2D(parameters.center);

  const radius = getRequiredNumber(
    parameters.radius ?? config.defaultRadius,
    "radius",
    config.minimumRadius,
    config.maximumRadius,
  );

  const segments = normalizeSegmentCount(parameters.segments, config);

  return deepFreeze({
    center,
    radius,
    diameter: radius * 2,
    circumference: TWO_PI * radius,
    area: PI * radius ** 2,
    segments,
  });
}

export function normalizeArcParameters(parameters) {
  assertSupportedParameters(parameters, [
    "center",
    "radius",
    "startAngle",
    "sweepAngle",
    "clockwise",
    "segments",
  ]);

  const config = BASIC_TOOLS_SKETCH_CONFIG.primitives.arc;

  const center = normalizeSketchPoint2D(parameters.center);

  const radius = getRequiredNumber(
    parameters.radius ?? config.defaultRadius,
    "radius",
    config.minimumRadius,
    config.maximumRadius,
  );

  const startAngle = normalizeAnglePositive(
    parameters.startAngle ?? config.defaultStartAngle,
  );

  const rawSweep = assertFiniteNumber(
    parameters.sweepAngle ?? config.defaultSweepAngle,
    "sweepAngle",
  );

  const clockwise = normalizeBoolean(
    parameters.clockwise,
    parameters.sweepAngle === undefined
      ? config.defaultClockwise
      : rawSweep < 0,
    "clockwise",
  );

  if (
    parameters.sweepAngle !== undefined &&
    parameters.clockwise !== undefined &&
    rawSweep < 0 !== clockwise
  ) {
    throw new RangeError("Sweep sign conflicts with clockwise direction.");
  }

  const sweepMagnitude = getRequiredNumber(
    Math.abs(rawSweep),
    "sweep magnitude",
    config.minimumSweepAngle,
    config.maximumSweepAngle,
  );

  const sweepAngle = clockwise ? -sweepMagnitude : sweepMagnitude;

  const endAngle = normalizeAnglePositive(startAngle + sweepAngle);

  const segments = normalizeSegmentCount(parameters.segments, config);

  return deepFreeze({
    center,
    radius,
    startAngle,
    endAngle,
    sweepAngle,
    clockwise,
    arcLength: radius * sweepMagnitude,
    fullCircle: approximatelyEqual(
      sweepMagnitude,
      TWO_PI,
      SKETCH_ANGULAR_EPSILON,
    ),
    segments,
  });
}

export function normalizeEllipseParameters(parameters) {
  assertSupportedParameters(parameters, [
    "center",
    "majorRadius",
    "minorRadius",
    "rotation",
    "segments",
  ]);

  const config = BASIC_TOOLS_SKETCH_CONFIG.primitives.ellipse;

  const center = normalizeSketchPoint2D(parameters.center);

  const majorRadius = getRequiredNumber(
    parameters.majorRadius ?? config.defaultMajorRadius,
    "majorRadius",
    config.minimumRadius,
    config.maximumRadius,
  );

  const minorRadius = getRequiredNumber(
    parameters.minorRadius ?? config.defaultMinorRadius,
    "minorRadius",
    config.minimumRadius,
    config.maximumRadius,
  );

  if (minorRadius > majorRadius) {
    throw new RangeError("Minor radius cannot exceed major radius.");
  }

  const rotation = normalizeAngleSigned(
    parameters.rotation ?? config.defaultRotation,
  );

  const segments = normalizeSegmentCount(parameters.segments, config);

  const eccentricity = Math.sqrt(
    Math.max(0, 1 - (minorRadius / majorRadius) ** 2),
  );

  return deepFreeze({
    center,
    majorRadius,
    minorRadius,
    rotation,
    eccentricity,
    area: PI * majorRadius * minorRadius,
    segments,
  });
}

export function normalizeSplineParameters(parameters) {
  assertSupportedParameters(parameters, [
    "controlPoints",
    "degree",
    "tension",
    "closed",
    "segments",
  ]);

  const config = BASIC_TOOLS_SKETCH_CONFIG.primitives.spline;

  if (
    !Array.isArray(parameters.controlPoints) ||
    parameters.controlPoints.length < config.minimumControlPoints ||
    parameters.controlPoints.length > config.maximumControlPoints
  ) {
    throw new RangeError("Invalid spline control-point count.");
  }

  const controlPoints = Array.from(
    parameters.controlPoints,
    normalizeSketchPoint2D,
  );

  const maximumDegree = Math.min(
    config.maximumDegree,
    controlPoints.length - 1,
  );

  const degree =
    parameters.degree ?? Math.min(config.defaultDegree, maximumDegree);

  if (
    !Number.isInteger(degree) ||
    degree < config.minimumDegree ||
    degree > maximumDegree
  ) {
    throw new RangeError(
      "Spline degree must be less than control-point count.",
    );
  }

  const tension = getRequiredNumber(
    parameters.tension ?? config.defaultTension,
    "tension",
    0,
    1,
  );

  const closed = normalizeBoolean(
    parameters.closed,
    config.defaultClosed,
    "closed",
  );

  if (closed && !config.allowClosed) {
    throw new RangeError("Closed splines are not supported.");
  }

  if (closed && controlPoints.length < 3) {
    throw new RangeError("Closed splines require three control points.");
  }

  for (let index = 1; index < controlPoints.length; index += 1) {
    if (
      distanceBetweenPoints2D(controlPoints[index - 1], controlPoints[index]) <
      SKETCH_MINIMUM_LENGTH
    ) {
      throw new RangeError("Consecutive spline control points are too close.");
    }
  }

  if (
    closed &&
    distanceBetweenPoints2D(
      controlPoints[0],
      controlPoints[controlPoints.length - 1],
    ) < SKETCH_MINIMUM_LENGTH
  ) {
    throw new RangeError(
      "Closed spline control points must not repeat the first point.",
    );
  }

  const segments = normalizeSegmentCount(parameters.segments, config);

  return deepFreeze({
    controlPoints,
    controlPointCount: controlPoints.length,
    degree,
    tension,
    closed,
    segments,
    curveEvaluated: false,
  });
}

export const SKETCH_PARAMETER_NORMALIZERS = Object.freeze({
  line: normalizeLineParameters,
  polyline: normalizePolylineParameters,
  circle: normalizeCircleParameters,
  arc: normalizeArcParameters,
  ellipse: normalizeEllipseParameters,
  spline: normalizeSplineParameters,
});

export function normalizeSketchPrimitiveParameters(primitive, parameters) {
  if (
    typeof primitive !== "string" ||
    !Object.hasOwn(SKETCH_PARAMETER_NORMALIZERS, primitive)
  ) {
    throw new RangeError(`Unsupported sketch primitive: ${String(primitive)}`);
  }

  const serialization = validateSerializableSketchData(parameters);

  if (!serialization.valid) {
    throw new TypeError("Primitive parameters must be serializable.");
  }

  return SKETCH_PARAMETER_NORMALIZERS[primitive](parameters);
}

export function tryNormalizeSketchPrimitiveParameters(primitive, parameters) {
  try {
    return deepFreeze({
      success: true,
      primitive,
      parameters: normalizeSketchPrimitiveParameters(primitive, parameters),
      issues: [],
      geometryCreated: false,
    });
  } catch (error) {
    return deepFreeze({
      success: false,
      primitive: typeof primitive === "string" ? primitive : null,
      parameters: null,
      issues: [
        createIssue(
          SKETCH_VALIDATION_CODE.INVALID_PARAMETER,
          error instanceof Error
            ? error.message
            : "Invalid primitive parameters.",
        ),
      ],
      geometryCreated: false,
    });
  }
}

/* =========================================================
 * 20. SERIALIZABLE SKETCH DATA VALIDATION
 * ========================================================= */

export function validateSerializableSketchData(value, options = EMPTY_OBJECT) {
  const {
    maximumDepth = SKETCH_UTILS_DEFAULTS.maximumSerializationDepth,
    maximumNodes = SKETCH_UTILS_DEFAULTS.maximumSerializationNodes,
    maximumBytes = SKETCH_UTILS_DEFAULTS.maximumSerializationBytes,
  } = options;

  const limits = [
    [maximumDepth, SKETCH_UTILS_DEFAULTS.maximumSerializationDepth],
    [maximumNodes, SKETCH_UTILS_DEFAULTS.maximumSerializationNodes],
    [maximumBytes, SKETCH_UTILS_DEFAULTS.maximumSerializationBytes],
  ];

  for (const [limit, maximum] of limits) {
    if (!Number.isSafeInteger(limit) || limit < 1 || limit > maximum) {
      throw new RangeError("Invalid serialization safety limit.");
    }
  }

  const issues = [];

  const ancestors = new WeakSet();

  let visitedNodes = 0;
  let totalIssues = 0;
  let complete = true;
  let estimatedBytes = 0;
  let serializedBytes = null;

  function report(message, path) {
    totalIssues += 1;

    if (issues.length < SKETCH_UTILS_DEFAULTS.maximumDiagnosticIssues) {
      issues.push(
        createIssue(
          SKETCH_VALIDATION_CODE.NON_SERIALIZABLE_VALUE,
          message,
          path,
        ),
      );
    }
  }

  function addBytes(count, path) {
    estimatedBytes += count;

    if (estimatedBytes > maximumBytes) {
      complete = false;

      report("Serialization byte limit exceeded.", path);

      return false;
    }

    return true;
  }

  function visit(current, path, depth) {
    if (!complete) {
      return;
    }

    visitedNodes += 1;

    if (visitedNodes > maximumNodes) {
      complete = false;
      report("Serialization node limit exceeded.", path);
      return;
    }

    if (depth > maximumDepth) {
      complete = false;
      report("Serialization depth limit exceeded.", path);
      return;
    }

    if (current === null) {
      addBytes(4, path);
      return;
    }

    const type = typeof current;

    if (type === "string") {
      if (current.length > maximumBytes) {
        complete = false;
        report("String exceeds the byte limit.", path);
        return;
      }

      addBytes(new TextEncoder().encode(JSON.stringify(current)).length, path);

      return;
    }

    if (type === "boolean") {
      addBytes(current ? 4 : 5, path);
      return;
    }

    if (type === "number") {
      if (!Number.isFinite(current)) {
        report("Non-finite numbers are not allowed.", path);
        return;
      }

      addBytes(String(current).length, path);
      return;
    }

    if (type !== "object") {
      report(`Unsupported value type: ${type}`, path);
      return;
    }

    if (!Array.isArray(current) && !isPlainObject(current)) {
      report("Only arrays and plain objects are allowed.", path);

      return;
    }

    if (ancestors.has(current)) {
      report("Circular reference detected.", path);
      return;
    }

    ancestors.add(current);

    addBytes(2, path);

    try {
      if (Array.isArray(current)) {
        if (current.length > maximumNodes) {
          complete = false;

          report("Array exceeds the node limit.", path);

          return;
        }

        const keys = Reflect.ownKeys(current);

        for (const key of keys) {
          if (key === "length") {
            continue;
          }

          if (
            typeof key !== "string" ||
            !/^(0|[1-9]\d*)$/.test(key) ||
            Number(key) >= current.length
          ) {
            report("Custom array properties are not supported.", path);
          }
        }

        for (let index = 0; index < current.length && complete; index += 1) {
          const descriptor = Object.getOwnPropertyDescriptor(
            current,
            String(index),
          );

          const childPath = `${path}[${index}]`;

          if (!descriptor || !Object.hasOwn(descriptor, "value")) {
            report("Sparse arrays and accessors are not allowed.", childPath);

            continue;
          }

          if (index > 0) {
            addBytes(1, childPath);
          }

          visit(descriptor.value, childPath, depth + 1);
        }

        return;
      }

      const keys = Reflect.ownKeys(current);

      if (keys.length > maximumNodes) {
        complete = false;
        report("Object exceeds the node limit.", path);
        return;
      }

      let index = 0;

      for (const key of keys) {
        if (!complete) {
          break;
        }

        if (typeof key !== "string" || FORBIDDEN_KEYS.has(key)) {
          report("Unsupported object key.", path);
          continue;
        }

        const descriptor = Object.getOwnPropertyDescriptor(current, key);

        const childPath = `${path}.${key}`;

        if (
          !descriptor ||
          !descriptor.enumerable ||
          !Object.hasOwn(descriptor, "value")
        ) {
          report("Hidden properties and accessors are not allowed.", childPath);

          continue;
        }

        if (key.length > maximumBytes) {
          complete = false;
          report("Object key exceeds the byte limit.", path);
          break;
        }

        addBytes(
          new TextEncoder().encode(JSON.stringify(key)).length +
            1 +
            (index > 0 ? 1 : 0),
          childPath,
        );

        index += 1;

        visit(descriptor.value, childPath, depth + 1);
      }
    } finally {
      ancestors.delete(current);
    }
  }

  try {
    visit(value, "$", 0);

    if (complete && totalIssues === 0) {
      const serialized = JSON.stringify(value);

      serializedBytes = new TextEncoder().encode(serialized).length;

      if (serializedBytes > maximumBytes) {
        report("Serialized data exceeds the byte limit.", "$");
      }
    }
  } catch {
    complete = false;

    report("Data could not be inspected safely.", "$");
  }

  return deepFreeze({
    valid: complete && totalIssues === 0,
    complete,
    visitedNodes,
    serializedBytes,
    estimatedBytes,
    issueCount: totalIssues,
    truncated: totalIssues > issues.length,
    issues,
  });
}

/* =========================================================
 * 21. PREVIEW RESOURCE BUDGET VALIDATION
 *
 * Validates resource estimates only.
 * Does not allocate or dispose rendering resources.
 * ========================================================= */

export const SKETCH_PREVIEW_RESOURCE_LIMITS = Object.freeze({
  maximumObjects: BASIC_TOOLS_PREVIEW_CONFIG.maximumPreviewObjects,
  maximumVertices: BASIC_TOOLS_PREVIEW_CONFIG.maximumPreviewVertices,
  maximumVerticesPerEntity: BASIC_TOOLS_PREVIEW_CONFIG.maximumVerticesPerEntity,
  maximumSegmentsPerEntity: BASIC_TOOLS_PREVIEW_CONFIG.maximumPreviewSegments,
  maximumUpdateRate: BASIC_TOOLS_PREVIEW_CONFIG.maximumPreviewUpdateRate,
});

export function validateSketchPreviewResourceBudget(resources) {
  const issues = [];

  const serialization = validateSerializableSketchData(resources);

  if (!serialization.valid) {
    issues.push(
      createIssue(
        SKETCH_VALIDATION_CODE.NON_SERIALIZABLE_VALUE,
        "Preview resource estimates must be serializable.",
      ),
    );

    return createValidationResult(issues, {
      serialization,
      allocationPerformed: false,
    });
  }

  if (!isPlainObject(resources) || !Array.isArray(resources.entities)) {
    issues.push(
      createIssue(
        SKETCH_VALIDATION_CODE.INVALID_PARAMETER,
        "Expected a preview resource entity collection.",
      ),
    );

    return createValidationResult(issues, {
      allocationPerformed: false,
    });
  }

  const limits = SKETCH_PREVIEW_RESOURCE_LIMITS;

  const entities = resources.entities;

  const identifiers = new Set();

  let totalObjects = 0;
  let totalVertices = 0;
  let totalSegments = 0;

  function readCount(value, path) {
    if (!Number.isSafeInteger(value) || value < 0) {
      issues.push(
        createIssue(
          SKETCH_VALIDATION_CODE.INVALID_RESOURCE_COUNT,
          "Resource count must be a nonnegative safe integer.",
          path,
        ),
      );

      return 0;
    }

    return value;
  }

  if (entities.length > limits.maximumObjects) {
    issues.push(
      createIssue(
        SKETCH_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
        "Preview entity count exceeds the limit.",
        "entities",
      ),
    );

    return createValidationResult(issues, {
      limits,
      entityCount: entities.length,
      allocationPerformed: false,
    });
  }

  for (let index = 0; index < entities.length; index += 1) {
    const entity = entities[index];

    const path = `entities[${index}]`;

    if (!isPlainObject(entity)) {
      issues.push(
        createIssue(
          SKETCH_VALIDATION_CODE.INVALID_PARAMETER,
          "Invalid preview entity estimate.",
          path,
        ),
      );

      continue;
    }

    const allowedKeys = ["id", "objectCount", "vertexCount", "segmentCount"];

    if (Object.keys(entity).some((key) => !allowedKeys.includes(key))) {
      issues.push(
        createIssue(
          SKETCH_VALIDATION_CODE.INVALID_PARAMETER,
          "Unsupported preview resource field.",
          path,
        ),
      );
    }

    if (
      typeof entity.id !== "string" ||
      entity.id.trim().length === 0 ||
      entity.id.length > 128 ||
      identifiers.has(entity.id)
    ) {
      issues.push(
        createIssue(
          SKETCH_VALIDATION_CODE.INVALID_PARAMETER,
          "Preview entity identifier must be unique and valid.",
          `${path}.id`,
        ),
      );
    } else {
      identifiers.add(entity.id);
    }

    const objects = readCount(entity.objectCount, `${path}.objectCount`);

    const vertices = readCount(entity.vertexCount, `${path}.vertexCount`);

    const segments = readCount(entity.segmentCount, `${path}.segmentCount`);

    totalObjects += objects;
    totalVertices += vertices;
    totalSegments += segments;

    if (vertices > limits.maximumVerticesPerEntity) {
      issues.push(
        createIssue(
          SKETCH_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
          "Entity exceeds the vertex budget.",
          `${path}.vertexCount`,
        ),
      );
    }

    if (segments > limits.maximumSegmentsPerEntity) {
      issues.push(
        createIssue(
          SKETCH_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
          "Entity exceeds the segment budget.",
          `${path}.segmentCount`,
        ),
      );
    }

    if (objects === 0 && (vertices > 0 || segments > 0)) {
      issues.push(
        createIssue(
          SKETCH_VALIDATION_CODE.INVALID_RESOURCE_COUNT,
          "Geometry estimates require at least one preview object.",
          path,
        ),
      );
    }
  }

  if (
    !Number.isSafeInteger(totalObjects) ||
    totalObjects > limits.maximumObjects
  ) {
    issues.push(
      createIssue(
        SKETCH_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
        "Total preview object budget exceeded.",
      ),
    );
  }

  if (
    !Number.isSafeInteger(totalVertices) ||
    totalVertices > limits.maximumVertices
  ) {
    issues.push(
      createIssue(
        SKETCH_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
        "Total preview vertex budget exceeded.",
      ),
    );
  }

  if (!Number.isSafeInteger(totalSegments)) {
    issues.push(
      createIssue(
        SKETCH_VALIDATION_CODE.INVALID_RESOURCE_COUNT,
        "Total segment count exceeds safe integer range.",
      ),
    );
  }

  const updateRate = resources.updateRate ?? 0;

  if (
    !isFiniteSketchNumber(updateRate) ||
    updateRate < 0 ||
    updateRate > limits.maximumUpdateRate
  ) {
    issues.push(
      createIssue(
        SKETCH_VALIDATION_CODE.RESOURCE_LIMIT_EXCEEDED,
        "Preview update rate exceeds the configured limit.",
        "updateRate",
      ),
    );
  }

  const allowedRootKeys = ["entities", "updateRate"];

  if (Object.keys(resources).some((key) => !allowedRootKeys.includes(key))) {
    issues.push(
      createIssue(
        SKETCH_VALIDATION_CODE.INVALID_PARAMETER,
        "Unsupported resource-budget field.",
      ),
    );
  }

  return createValidationResult(issues, {
    limits,
    entityCount: entities.length,
    totalObjects,
    totalVertices,
    totalSegments,
    updateRate,
    serialization,
    allocationPerformed: false,
    runtimeResourceUsageVerified: false,
  });
}

/* =========================================================
 * 22. COMPATIBILITY DIAGNOSTICS
 * ========================================================= */

export const SKETCH_UTILS_RESTRICTED_CAPABILITIES = Object.freeze([
  "sketchPrimitiveExecution",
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

export function diagnoseSketchConfigurationCompatibility() {
  const checks = [];

  function check(id, passed, message) {
    checks.push({
      id,
      status: passed ? "passed" : "failed",
      message,
    });
  }

  check(
    "coordinates.handedness",
    BASIC_TOOLS_COORDINATES.handedness === "right",
    "Right-handed coordinate system.",
  );

  check(
    "coordinates.upAxis",
    BASIC_TOOLS_COORDINATES.upAxis === "Y",
    "Y-up coordinate system.",
  );

  check(
    "coordinates.lengthUnit",
    BASIC_TOOLS_COORDINATES.lengthUnit === "mm",
    "Millimeter length units.",
  );

  check(
    "coordinates.angleUnit",
    BASIC_TOOLS_COORDINATES.angleUnit === "rad",
    "Radian angle units.",
  );

  for (const planeId of SKETCH_PLANE_IDS) {
    try {
      const plane = createConstructionPlane(planeId);

      check(
        `plane.${planeId}`,
        validateConstructionPlane(plane).valid,
        `${planeId} plane is right-handed and orthonormal.`,
      );
    } catch {
      check(
        `plane.${planeId}`,
        false,
        `${planeId} plane configuration is invalid.`,
      );
    }
  }

  check(
    "numeric.minimumLength",
    isFiniteSketchNumber(SKETCH_MINIMUM_LENGTH) && SKETCH_MINIMUM_LENGTH > 0,
    "Positive minimum sketch length.",
  );

  check(
    "numeric.maximumCoordinate",
    isFiniteSketchNumber(SKETCH_MAXIMUM_COORDINATE) &&
      SKETCH_MAXIMUM_COORDINATE > SKETCH_MINIMUM_LENGTH,
    "Valid coordinate magnitude limit.",
  );

  for (const capability of SKETCH_UTILS_RESTRICTED_CAPABILITIES) {
    check(
      `capability.${capability}`,
      BASIC_TOOLS_FEATURES[capability] === false,
      `${capability} must remain disabled.`,
    );
  }

  for (const primitive of Object.keys(SKETCH_PARAMETER_NORMALIZERS)) {
    const configuration = BASIC_TOOLS_SKETCH_CONFIG.primitives[primitive];

    check(
      `primitive.${primitive}`,
      configuration?.planned === true && configuration?.enabled === false,
      `${primitive} is planned but execution is disabled.`,
    );
  }

  for (const [name, value] of Object.entries(SKETCH_PREVIEW_RESOURCE_LIMITS)) {
    check(
      `preview.${name}`,
      Number.isSafeInteger(value) && value > 0,
      `${name} must be a positive integer.`,
    );
  }

  const passed = checks.filter((item) => item.status === "passed").length;

  return deepFreeze({
    compatible: passed === checks.length,
    status: passed === checks.length ? "passed" : "failed",
    total: checks.length,
    passed,
    failed: checks.length - passed,
    checks,
    runtimeVerified: false,
  });
}

export function diagnoseSketchDependencyCompatibility(
  dependencies = EMPTY_OBJECT,
) {
  const expectedModules = [
    "basicToolsConstants",
    "basicToolsUtils",
    "commandValidation",
    "sketchTypes",
  ];

  const checks = expectedModules.map((name) => {
    const dependency = dependencies[name];

    if (dependency === undefined || dependency === null) {
      return {
        id: `dependency.${name}`,
        status: "unverified",
        message: `${name} contract was not supplied.`,
      };
    }

    if (typeof dependency !== "object" || Array.isArray(dependency)) {
      return {
        id: `dependency.${name}`,
        status: "failed",
        message: `${name} must be a module namespace or adapter.`,
      };
    }

    const contract = dependency.contract;

    if (!isPlainObject(contract)) {
      return {
        id: `dependency.${name}`,
        status: "unverified",
        message: `${name} requires an explicit compatibility adapter.`,
      };
    }

    const expected = {
      handedness: "right",
      upAxis: "Y",
      lengthUnit: "mm",
      angleUnit: "rad",
    };

    const missing = Object.keys(expected).filter(
      (key) => contract[key] === undefined,
    );

    const conflicts = Object.keys(expected).filter(
      (key) => contract[key] !== undefined && contract[key] !== expected[key],
    );

    return {
      id: `dependency.${name}`,
      status:
        conflicts.length > 0
          ? "failed"
          : missing.length > 0
            ? "unverified"
            : "passed",
      missing,
      conflicts,
      message:
        conflicts.length > 0
          ? "Coordinate contract mismatch."
          : missing.length > 0
            ? "Coordinate contract is incomplete."
            : "Supplied coordinate contract is compatible.",
    };
  });

  const passed = checks.filter((check) => check.status === "passed").length;

  const failed = checks.filter((check) => check.status === "failed").length;

  const unverified = checks.filter(
    (check) => check.status === "unverified",
  ).length;

  return deepFreeze({
    compatible: failed === 0 && unverified === 0,
    status: failed > 0 ? "failed" : unverified > 0 ? "unverified" : "passed",
    total: checks.length,
    passed,
    failed,
    unverified,
    checks,
    actualSourceContractsVerified: false,
    runtimeVerified: false,
  });
}

export function createSketchUtilsDiagnostics(dependencies = EMPTY_OBJECT) {
  const configuration = diagnoseSketchConfigurationCompatibility();

  const compatibility = diagnoseSketchDependencyCompatibility(dependencies);

  const status =
    configuration.status === "failed" || compatibility.status === "failed"
      ? "failed"
      : compatibility.status === "unverified"
        ? "unverified"
        : "passed";

  return deepFreeze({
    version: SKETCH_UTILS_VERSION,
    phase: SKETCH_UTILS_PHASE,
    status,
    configuration,
    compatibility,
    implementation: {
      mathematicalUtilitiesDelivered: true,
      primitiveExecutionImplemented: false,
      commandExecutionImplemented: false,
      exactCadModelingImplemented: false,
      geometryWorkerExecutionImplemented: false,
      projectPersistenceImplemented: false,
      backendIntegrationImplemented: false,
    },
    phase4AcceptanceVerified: false,
    phase51AcceptanceVerified: false,
    deferredPhase3StepCount: 5,
    runtimeVerified: false,
  });
}

/* =========================================================
 * 23. ISOLATED SELF-CHECKS
 * ========================================================= */

export function runSketchUtilsSelfChecks() {
  const checks = [];

  function check(id, callback) {
    try {
      const passed = callback() === true;

      checks.push({
        id,
        passed,
        status: passed ? "passed" : "failed",
        message: passed ? "Self-check passed." : "Unexpected result.",
      });
    } catch (error) {
      checks.push({
        id,
        passed: false,
        status: "failed",
        message:
          error instanceof Error ? error.message : "Unknown self-check error.",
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

  const point = createSketchPoint2D;

  const square = [point(0, 0), point(10, 0), point(10, 10), point(0, 10)];

  const bowTie = [point(0, 0), point(10, 10), point(0, 10), point(10, 0)];

  /* Numeric validation */

  check("numeric.finite", () => isFiniteSketchNumber(10));

  check("numeric.nan", () => !isFiniteSketchNumber(NaN));

  check("numeric.infinity", () => !isFiniteSketchNumber(Infinity));

  check("numeric.stringRejected", () => !isFiniteSketchNumber("10"));

  check("numeric.clamp", () => clampSketchNumber(15, 0, 10) === 10);

  check("numeric.degreesToRadians", () =>
    approximatelyEqual(degreesToRadians(180), PI),
  );

  check("numeric.radiansToDegrees", () =>
    approximatelyEqual(radiansToDegrees(PI), 180),
  );

  /* Point validation */

  check("point.immutable", () => Object.isFrozen(point(1, 2)));

  check("point.coordinateLimit", () =>
    throws(() => point(SKETCH_MAXIMUM_COORDINATE + 1, 0)),
  );

  check("point.distance", () =>
    approximatelyEqual(distanceBetweenPoints2D(point(0, 0), point(3, 4)), 5),
  );

  check("point.midpoint", () =>
    areSketchPointsEqual(midpoint2D(point(0, 0), point(10, 10)), point(5, 5)),
  );

  check("point.rotation", () =>
    areSketchPointsEqual(rotatePoint2D(point(1, 0), HALF_PI), point(0, 1)),
  );

  check("point.interpolation", () =>
    areSketchPointsEqual(
      interpolatePoint2D(point(0, 0), point(10, 10), 0.25),
      point(2.5, 2.5),
    ),
  );

  /* Vector operations */

  check(
    "vector.dotProduct",
    () => dotProduct2D({ x: 1, y: 0 }, { x: 0, y: 1 }) === 0,
  );

  check(
    "vector.crossProduct",
    () => crossProduct2D({ x: 1, y: 0 }, { x: 0, y: 1 }) === 1,
  );

  check("vector.normalization", () =>
    approximatelyEqual(vectorLength2D(normalizeVector2D({ x: 3, y: 4 })), 1),
  );

  check("vector.zeroRejected", () =>
    throws(() => normalizeVector2D({ x: 0, y: 0 })),
  );

  check("vector.rightHandedCrossProduct", () =>
    areWorldPointsEqual(
      crossProduct3D({ x: 1, y: 0, z: 0 }, { x: 0, y: 1, z: 0 }),
      { x: 0, y: 0, z: 1 },
    ),
  );

  /* Construction planes */

  for (const planeId of SKETCH_PLANE_IDS) {
    check(
      `plane.${planeId}.validation`,
      () => validateConstructionPlane(createConstructionPlane(planeId)).valid,
    );

    check(`plane.${planeId}.roundTrip`, () => {
      const local = point(12, -8);

      const world = sketchLocalToWorld(local, planeId);

      const result = worldToSketchLocal(world, planeId);

      return result.onPlane && areSketchPointsEqual(local, result.point);
    });
  }

  check("plane.XZ.orientation", () =>
    areWorldPointsEqual(sketchLocalToWorld(point(2, 3), "XZ"), {
      x: 2,
      y: 0,
      z: -3,
    }),
  );

  check("plane.projection", () =>
    areWorldPointsEqual(
      projectWorldPointOntoPlane({ x: 3, y: 7, z: 4 }, "XZ"),
      { x: 3, y: 0, z: 4 },
    ),
  );

  check("plane.signedDistance", () =>
    approximatelyEqual(
      worldToSketchLocal({ x: 3, y: -7, z: 4 }, "XZ").signedDistance,
      -7,
    ),
  );

  check("plane.offsetOrigin", () => {
    const plane = createConstructionPlane("XY", { x: 10, y: 20, z: 30 });

    return areWorldPointsEqual(sketchLocalToWorld(point(2, 3), plane), {
      x: 12,
      y: 23,
      z: 30,
    });
  });

  check("plane.invalidRejected", () =>
    throws(() => createConstructionPlane("ABC")),
  );

  /* Angle operations */

  check("angle.positiveNormalization", () =>
    approximatelyEqual(normalizeAnglePositive(-HALF_PI), 3 * HALF_PI),
  );

  check("angle.signedNormalization", () =>
    approximatelyEqual(normalizeAngleSigned(3 * HALF_PI), -HALF_PI),
  );

  check("angle.fullCircleNormalization", () =>
    approximatelyEqual(normalizeAnglePositive(TWO_PI), 0),
  );

  check("angle.counterclockwiseSweep", () =>
    approximatelyEqual(calculateCounterclockwiseSweep(0, HALF_PI), HALF_PI),
  );

  check("angle.clockwiseSweep", () =>
    approximatelyEqual(calculateClockwiseSweep(0, -HALF_PI), -HALF_PI),
  );

  check("angle.fullCircleSweep", () =>
    approximatelyEqual(calculateCounterclockwiseSweep(0, TWO_PI, true), TWO_PI),
  );

  check("angle.withinSweep", () => isAngleWithinSweep(PI / 4, 0, HALF_PI));

  check("angle.outsideSweep", () => !isAngleWithinSweep(PI, 0, HALF_PI));

  check("angle.coincidentPointsRejected", () =>
    throws(() => calculatePointAngle(point(1, 1), point(1, 1))),
  );

  /* Segment operations */

  check("segment.pointOnSegment", () =>
    isPointOnSegment(point(5, 0), point(0, 0), point(10, 0)),
  );

  check(
    "segment.pointOutsideSegment",
    () => !isPointOnSegment(point(15, 0), point(0, 0), point(10, 0)),
  );

  check("segment.pointDistance", () =>
    approximatelyEqual(
      distancePointToSegment(point(5, 4), point(0, 0), point(10, 0)),
      4,
    ),
  );

  check("segment.crossingIntersection", () => {
    const result = intersectSketchSegments(
      point(0, 0),
      point(10, 10),
      point(0, 10),
      point(10, 0),
    );

    return (
      result.type === SKETCH_INTERSECTION_TYPE.POINT &&
      areSketchPointsEqual(result.point, point(5, 5))
    );
  });

  check(
    "segment.parallelIntersection",
    () =>
      intersectSketchSegments(
        point(0, 0),
        point(10, 0),
        point(0, 2),
        point(10, 2),
      ).type === SKETCH_INTERSECTION_TYPE.NONE,
  );

  check(
    "segment.collinearOverlap",
    () =>
      intersectSketchSegments(
        point(0, 0),
        point(10, 0),
        point(5, 0),
        point(15, 0),
      ).type === SKETCH_INTERSECTION_TYPE.OVERLAP,
  );

  check(
    "segment.endpointIntersection",
    () =>
      intersectSketchSegments(
        point(0, 0),
        point(10, 0),
        point(10, 0),
        point(10, 10),
      ).endpoint === true,
  );

  check(
    "segment.degenerateRejected",
    () =>
      intersectSketchSegments(
        point(0, 0),
        point(0, 0),
        point(0, 1),
        point(1, 1),
      ).type === SKETCH_INTERSECTION_TYPE.INVALID,
  );

  /* Duplicate points */

  check(
    "duplicates.detected",
    () =>
      findDuplicateSketchPoints([point(1, 1), point(2, 2), point(1, 1)])
        .duplicateCount === 1,
  );

  check(
    "duplicates.consecutiveRemoval",
    () =>
      removeConsecutiveDuplicatePoints([point(1, 1), point(1, 1), point(2, 2)])
        .length === 2,
  );

  check(
    "duplicates.appendRejected",
    () => !canAppendSketchPoint([point(1, 1)], point(1, 1)),
  );

  /* Polygon and profile */

  check("profile.closure", () => isProfileClosed(closeSketchProfile(square)));

  check("profile.area", () =>
    approximatelyEqual(calculatePolygonArea(square), 100),
  );

  check(
    "profile.counterclockwise",
    () =>
      calculatePolygonOrientation(square) ===
      SKETCH_ORIENTATION.COUNTERCLOCKWISE,
  );

  check(
    "profile.clockwise",
    () =>
      calculatePolygonOrientation([...square].reverse()) ===
      SKETCH_ORIENTATION.CLOCKWISE,
  );

  check("profile.centroid", () =>
    areSketchPointsEqual(calculatePolygonCentroid(square), point(5, 5)),
  );

  check("profile.perimeter", () =>
    approximatelyEqual(calculateProfileLength(square, true), 40),
  );

  check("profile.collinear", () =>
    areSketchPointsCollinear([point(0, 0), point(5, 5), point(10, 10)]),
  );

  check(
    "profile.validSquare",
    () =>
      validateSketchProfile(square, {
        closed: true,
      }).valid,
  );

  check(
    "profile.selfIntersection",
    () =>
      diagnoseProfileSelfIntersections(bowTie, {
        closed: true,
      }).hasSelfIntersections,
  );

  check(
    "profile.adjacentOverlap",
    () =>
      diagnoseProfileSelfIntersections([point(0, 0), point(10, 0), point(5, 0)])
        .hasSelfIntersections,
  );

  check(
    "profile.squareNoSelfIntersection",
    () =>
      diagnoseProfileSelfIntersections(square, {
        closed: true,
      }).valid,
  );

  check("profile.incompleteAnalysisRejected", () => {
    const result = diagnoseProfileSelfIntersections(square, {
      closed: true,
      maximumChecks: 1,
    });

    return !result.complete && !result.valid;
  });

  check(
    "profile.zeroAreaRejected",
    () =>
      !diagnoseDegenerateProfile([point(0, 0), point(5, 5), point(10, 10)], {
        closed: true,
      }).valid,
  );

  /* Bounding boxes */

  check("bounds.width", () => calculateBoundingBox2D(square).width === 10);

  check("bounds.height", () => calculateBoundingBox2D(square).height === 10);

  check("bounds.containsPoint", () =>
    isPointInsideBoundingBox2D(point(5, 5), calculateBoundingBox2D(square)),
  );

  check("bounds.emptyCollection", () => calculateBoundingBox2D([]) === null);

  check(
    "bounds.worldDepth",
    () =>
      calculateBoundingBox3D([
        { x: 0, y: 0, z: 0 },
        { x: 10, y: 20, z: 30 },
      ]).depth === 30,
  );

  /* Primitive parameters */

  check(
    "primitive.line",
    () =>
      normalizeLineParameters({
        start: point(0, 0),
        end: point(10, 0),
      }).length === 10,
  );

  check("primitive.zeroLengthLineRejected", () =>
    throws(() =>
      normalizeLineParameters({
        start: point(0, 0),
        end: point(0, 0),
      }),
    ),
  );

  check(
    "primitive.polyline",
    () =>
      normalizePolylineParameters({
        points: square,
        closed: true,
      }).pointCount === 4,
  );

  check(
    "primitive.circle",
    () =>
      normalizeCircleParameters({
        center: point(0, 0),
        radius: 5,
      }).diameter === 10,
  );

  check("primitive.invalidCircleRejected", () =>
    throws(() =>
      normalizeCircleParameters({
        center: point(0, 0),
        radius: -5,
      }),
    ),
  );

  check("primitive.arc", () =>
    approximatelyEqual(
      normalizeArcParameters({
        center: point(0, 0),
        radius: 10,
        startAngle: 0,
        sweepAngle: HALF_PI,
      }).arcLength,
      10 * HALF_PI,
    ),
  );

  check(
    "primitive.clockwiseArc",
    () =>
      normalizeArcParameters({
        center: point(0, 0),
        radius: 5,
        sweepAngle: -HALF_PI,
      }).clockwise,
  );

  check("primitive.ellipse", () =>
    approximatelyEqual(
      normalizeEllipseParameters({
        center: point(0, 0),
        majorRadius: 10,
        minorRadius: 5,
      }).area,
      50 * PI,
    ),
  );

  check("primitive.invalidEllipseRejected", () =>
    throws(() =>
      normalizeEllipseParameters({
        center: point(0, 0),
        majorRadius: 5,
        minorRadius: 10,
      }),
    ),
  );

  check(
    "primitive.splineDegree",
    () =>
      normalizeSplineParameters({
        controlPoints: [point(0, 0), point(10, 10)],
      }).degree === 1,
  );

  check("primitive.invalidSplineDegreeRejected", () =>
    throws(() =>
      normalizeSplineParameters({
        controlPoints: [point(0, 0), point(10, 10)],
        degree: 3,
      }),
    ),
  );

  check(
    "primitive.unsupportedRejected",
    () => !tryNormalizeSketchPrimitiveParameters("unsupported", {}).success,
  );

  /* Serialization */

  check(
    "serialization.valid",
    () =>
      validateSerializableSketchData({
        points: square,
        closed: true,
      }).valid,
  );

  check(
    "serialization.functionRejected",
    () =>
      !validateSerializableSketchData({
        callback: () => {},
      }).valid,
  );

  check(
    "serialization.nanRejected",
    () =>
      !validateSerializableSketchData({
        value: NaN,
      }).valid,
  );

  check(
    "serialization.typedArrayRejected",
    () => !validateSerializableSketchData(new Float32Array([1, 2, 3])).valid,
  );

  check("serialization.circularRejected", () => {
    const value = {};

    value.self = value;

    return !validateSerializableSketchData(value).valid;
  });

  check(
    "serialization.sparseArrayRejected",
    () => !validateSerializableSketchData(new Array(3)).valid,
  );

  check("serialization.accessorRejected", () => {
    let accessed = false;

    const value = {
      get point() {
        accessed = true;
        return 1;
      },
    };

    const result = validateSerializableSketchData(value);

    return !result.valid && !accessed;
  });

  check(
    "serialization.byteLimit",
    () =>
      !validateSerializableSketchData(
        { value: "a".repeat(100) },
        { maximumBytes: 32 },
      ).valid,
  );

  /* Preview resources */

  check(
    "preview.validBudget",
    () =>
      validateSketchPreviewResourceBudget({
        entities: [
          {
            id: "preview-1",
            objectCount: 1,
            vertexCount: 64,
            segmentCount: 63,
          },
        ],
        updateRate: 30,
      }).valid,
  );

  check(
    "preview.vertexLimit",
    () =>
      !validateSketchPreviewResourceBudget({
        entities: [
          {
            id: "preview-1",
            objectCount: 1,
            vertexCount:
              SKETCH_PREVIEW_RESOURCE_LIMITS.maximumVerticesPerEntity + 1,
            segmentCount: 10,
          },
        ],
      }).valid,
  );

  check(
    "preview.negativeCountRejected",
    () =>
      !validateSketchPreviewResourceBudget({
        entities: [
          {
            id: "preview-1",
            objectCount: -1,
            vertexCount: 10,
            segmentCount: 9,
          },
        ],
      }).valid,
  );

  check(
    "preview.duplicateIdentifierRejected",
    () =>
      !validateSketchPreviewResourceBudget({
        entities: [
          {
            id: "duplicate",
            objectCount: 1,
            vertexCount: 2,
            segmentCount: 1,
          },
          {
            id: "duplicate",
            objectCount: 1,
            vertexCount: 2,
            segmentCount: 1,
          },
        ],
      }).valid,
  );

  /* Compatibility */

  check(
    "compatibility.configuration",
    () => diagnoseSketchConfigurationCompatibility().compatible,
  );

  check(
    "compatibility.missingDependencies",
    () => diagnoseSketchDependencyCompatibility().status === "unverified",
  );

  check(
    "compatibility.coordinateConflict",
    () =>
      diagnoseSketchDependencyCompatibility({
        sketchTypes: {
          contract: {
            handedness: "right",
            upAxis: "Z",
            lengthUnit: "mm",
            angleUnit: "rad",
          },
        },
      }).status === "failed",
  );

  check("compatibility.restrictions", () =>
    SKETCH_UTILS_RESTRICTED_CAPABILITIES.every(
      (capability) => BASIC_TOOLS_FEATURES[capability] === false,
    ),
  );

  const passed = checks.filter((item) => item.passed).length;

  const failed = checks.length - passed;

  return deepFreeze({
    version: SKETCH_UTILS_VERSION,
    phase: SKETCH_UTILS_PHASE,
    diagnosticType: "isolated-sketch-mathematics",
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
    runtimeVerified: false,
    phase4AcceptanceVerified: false,
    phase51AcceptanceVerified: false,
    deferredPhase3StepCount: 5,
  });
}

/* =========================================================
 * 24. DEFAULT SERVICE
 * ========================================================= */

const sketchUtils = Object.freeze({
  version: SKETCH_UTILS_VERSION,
  phase: SKETCH_UTILS_PHASE,
  metadata: SKETCH_UTILS_METADATA,
  defaults: SKETCH_UTILS_DEFAULTS,
  orientation: SKETCH_ORIENTATION,
  intersectionTypes: SKETCH_INTERSECTION_TYPE,
  validationCodes: SKETCH_VALIDATION_CODE,
  planeIds: SKETCH_PLANE_IDS,
  previewResourceLimits: SKETCH_PREVIEW_RESOURCE_LIMITS,

  numeric: Object.freeze({
    isFinite: isFiniteSketchNumber,
    isCoordinate: isValidSketchCoordinate,
    isLength: isValidSketchLength,
    isRadius: isValidSketchRadius,
    clamp: clampSketchNumber,
    approximatelyEqual,
    round: roundSketchNumber,
    degreesToRadians,
    radiansToDegrees,
    interpolate: interpolateNumber,
  }),

  points: Object.freeze({
    create2D: createSketchPoint2D,
    create3D: createSketchPoint3D,
    isPoint2D: isSketchPoint2D,
    isPoint3D: isSketchPoint3D,
    normalize2D: normalizeSketchPoint2D,
    normalize3D: normalizeSketchPoint3D,
    validate2D: validateSketchPoint2D,
    validate3D: validateSketchPoint3D,
    clone2D: cloneSketchPoint2D,
    clone3D: cloneSketchPoint3D,
    equals2D: areSketchPointsEqual,
    equals3D: areWorldPointsEqual,
    distance2D: distanceBetweenPoints2D,
    distance3D: distanceBetweenPoints3D,
    midpoint2D,
    midpoint3D,
    interpolate2D: interpolatePoint2D,
    interpolate3D: interpolatePoint3D,
    translate2D: translatePoint2D,
    translate3D: translatePoint3D,
    rotate2D: rotatePoint2D,
  }),

  vectors: Object.freeze({
    create2D: createSketchVector2D,
    create3D: createSketchVector3D,
    add2D: addVectors2D,
    add3D: addVectors3D,
    subtract2D: subtractVectors2D,
    subtract3D: subtractVectors3D,
    scale2D: scaleVector2D,
    scale3D: scaleVector3D,
    dot2D: dotProduct2D,
    dot3D: dotProduct3D,
    cross2D: crossProduct2D,
    cross3D: crossProduct3D,
    length2D: vectorLength2D,
    length3D: vectorLength3D,
    normalize2D: normalizeVector2D,
    normalize3D: normalizeVector3D,
    perpendicular2D: perpendicularVector2D,
  }),

  planes: Object.freeze({
    isSupported: isSupportedSketchPlane,
    create: createConstructionPlane,
    validate: validateConstructionPlane,
    resolve: resolveConstructionPlane,
    localToWorld: sketchLocalToWorld,
    worldToLocal: worldToSketchLocal,
    project: projectWorldPointOntoPlane,
    distance: distanceFromConstructionPlane,
    containsPoint: isWorldPointOnConstructionPlane,
    convertPoint: convertSketchPointBetweenPlanes,
    pointsToWorld: sketchPointsToWorld,
    pointsToLocal: worldPointsToSketch,
  }),

  angles: Object.freeze({
    normalizePositive: normalizeAnglePositive,
    normalizeSigned: normalizeAngleSigned,
    pointAngle: calculatePointAngle,
    signedVectorAngle: calculateSignedVectorAngle,
    unsignedVectorAngle: calculateUnsignedVectorAngle,
    clockwiseSweep: calculateClockwiseSweep,
    counterclockwiseSweep: calculateCounterclockwiseSweep,
    directedSweep: calculateDirectedSweep,
    isWithinSweep: isAngleWithinSweep,
  }),

  segments: Object.freeze({
    length: calculateSegmentLength,
    isDegenerate: isDegenerateSegment,
    projectPoint: projectPointOntoSegment,
    distanceToPoint: distancePointToSegment,
    containsPoint: isPointOnSegment,
    orientation: calculatePointOrientation,
    intersect: intersectSketchSegments,
  }),

  duplicates: Object.freeze({
    find: findDuplicateSketchPoints,
    removeConsecutive: removeConsecutiveDuplicatePoints,
    unique: getUniqueSketchPoints,
    canAppend: canAppendSketchPoint,
  }),

  profiles: Object.freeze({
    isClosed: isProfileClosed,
    getVertices: getOpenProfileVertices,
    close: closeSketchProfile,
    length: calculateProfileLength,
    segments: createProfileSegments,
    signedArea: calculateSignedPolygonArea,
    area: calculatePolygonArea,
    orientation: calculatePolygonOrientation,
    centroid: calculatePolygonCentroid,
    ensureOrientation: ensurePolygonOrientation,
    areCollinear: areSketchPointsCollinear,
    diagnoseDegeneracy: diagnoseDegenerateProfile,
    diagnoseSelfIntersections: diagnoseProfileSelfIntersections,
    validate: validateSketchProfile,
  }),

  bounds: Object.freeze({
    calculate2D: calculateBoundingBox2D,
    calculate3D: calculateBoundingBox3D,
    containsPoint2D: isPointInsideBoundingBox2D,
    overlap2D: doBoundingBoxesOverlap2D,
  }),

  primitives: Object.freeze({
    normalizeLine: normalizeLineParameters,
    normalizePolyline: normalizePolylineParameters,
    normalizeCircle: normalizeCircleParameters,
    normalizeArc: normalizeArcParameters,
    normalizeEllipse: normalizeEllipseParameters,
    normalizeSpline: normalizeSplineParameters,
    normalize: normalizeSketchPrimitiveParameters,
    tryNormalize: tryNormalizeSketchPrimitiveParameters,
  }),

  validateSerializableData: validateSerializableSketchData,
  validatePreviewBudget: validateSketchPreviewResourceBudget,
  diagnoseConfiguration: diagnoseSketchConfigurationCompatibility,
  diagnoseDependencies: diagnoseSketchDependencyCompatibility,
  diagnose: createSketchUtilsDiagnostics,
  runSelfChecks: runSketchUtilsSelfChecks,
});

export default sketchUtils;

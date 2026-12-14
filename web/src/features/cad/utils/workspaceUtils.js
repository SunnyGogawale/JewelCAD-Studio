/**
 * =========================================================
 * JewelCAD Studio
 * Phase 4 — CAD Workspace & Geometry Foundation
 * Step 4.1.3 — CAD Workspace Utilities
 * =========================================================
 *
 * Coordinate system: Right-handed, Y-up.
 * Internal length unit: Millimeters.
 * Internal angular unit: Radians.
 *
 * Three.js calculations represent approximate preview geometry.
 * They must not be treated as exact CAD or manufacturing results.
 *
 * Integration limitations:
 * - Local repository source files were not available for inspection.
 * - Configuration imports follow previously delivered source contracts.
 * - Runtime integration and production build remain unverified.
 * - Resource disposal requires explicit exclusive ownership.
 * - Camera fitting supports standard symmetric Three.js cameras.
 * - All five unresolved Phase 3 integration steps remain deferred.
 *
 * No CAD kernel, worker, backend, persistence or project mutations
 * are initialized by this module.
 * =========================================================
 */

import {
  Box3,
  Vector2,
  Vector3,
  Quaternion,
  Euler,
  Plane,
  Ray,
  MathUtils,
} from "three";

import workspaceConfig from "../config/workspaceConfig.js";

import {
  WORKSPACE_CONSTANTS_VERSION,
  WORKSPACE_CONFIG_VERSION,
  WORKSPACE_COORDINATE_SYSTEM,
  WORKSPACE_AXES,
  WORKSPACE_AXIS_DIRECTIONS,
  WORKSPACE_PLANES,
  WORKSPACE_PLANE_NORMALS,
  WORKSPACE_CAMERA_VIEWS,
  WORKSPACE_GEOMETRY_TYPES,
  WORKSPACE_GEOMETRY_SOURCES,
  WORKSPACE_SELECTION_ACTIONS,
  WORKSPACE_TOOLS,
  WORKSPACE_WORKER_OPERATIONS,
  isWorkspaceTool,
  isWorkspaceCameraView,
  isWorkspaceConstructionPlane,
  isWorkspacePreviewGeometry,
  isWorkspaceExactGeometry,
  getWorkspaceToolAvailability,
  getWorkspaceWorkerOperationAvailability,
  validateWorkspaceConstants,
} from "../constants/workspaceConstants.js";

/* =========================================================
 * 1. Version and numerical safeguards
 * ======================================================= */

export const WORKSPACE_UTILS_VERSION = "1.0.0";

export const WORKSPACE_NUMERIC_LIMITS = Object.freeze({
  EPSILON: 1e-10,

  MIN_POSITIVE_SCALE: 1e-8,

  MAX_PREVIEW_COORDINATE: 1e9,

  MAX_PREVIEW_SCALE: 1e6,

  MAX_PREVIEW_ANGLE: 1e9,

  MAX_PREVIEW_OBJECTS: 10000,

  MAX_PREVIEW_VERTICES: 10000000,
});

/*
 * These are defensive JavaScript numerical limits.
 * They are not manufacturing tolerances or CAD kernel limits.
 */

const EMPTY_ARRAY = Object.freeze([]);

const VALID_EULER_ORDERS = Object.freeze([
  "XYZ",
  "XZY",
  "YXZ",
  "YZX",
  "ZXY",
  "ZYX",
]);

/* =========================================================
 * 2. Basic validation
 * ======================================================= */

export function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

export function isPositiveNumber(value) {
  return isFiniteNumber(value) && value > 0;
}

export function isNonNegativeNumber(value) {
  return isFiniteNumber(value) && value >= 0;
}

export function isPositiveInteger(value) {
  return Number.isSafeInteger(value) && value > 0;
}

export function isNonNegativeInteger(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

export function isPlainObject(value) {
  if (value === null || typeof value !== "object") {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

export function isValidIdentifier(value) {
  if (typeof value !== "string") {
    return false;
  }

  const hasControlCharacter = Array.from(value).some((character) => {
    const code = character.charCodeAt(0);
    return code <= 31 || code === 127;
  });

  return (
    value.length > 0 &&
    value.length <= 256 &&
    value.trim() === value &&
    !hasControlCharacter
  );
}

export function normalizeIdentifier(value) {
  return isValidIdentifier(value) ? value : null;
}

export function normalizeFiniteNumber(value, fallback = null) {
  if (isFiniteNumber(value)) {
    return value;
  }

  return isFiniteNumber(fallback) ? fallback : null;
}

export function parseFiniteNumber(value) {
  if (isFiniteNumber(value)) {
    return value;
  }

  if (typeof value !== "string" || value.trim() === "") {
    return null;
  }

  const normalized = value.trim();

  const decimalPattern = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/iu;

  if (!decimalPattern.test(normalized)) {
    return null;
  }

  const parsed = Number(normalized);

  return isFiniteNumber(parsed) ? parsed : null;
}

export function clampNumber(value, min, max) {
  if (
    !isFiniteNumber(value) ||
    !isFiniteNumber(min) ||
    !isFiniteNumber(max) ||
    min > max
  ) {
    return null;
  }

  return MathUtils.clamp(value, min, max);
}

export function roundNumber(value, precision = 6) {
  if (
    !isFiniteNumber(value) ||
    !Number.isInteger(precision) ||
    precision < 0 ||
    precision > 12
  ) {
    return null;
  }

  const result = Number(value.toFixed(precision));

  return isFiniteNumber(result) ? (Object.is(result, -0) ? 0 : result) : null;
}

export function approximatelyEqual(
  first,
  second,
  epsilon = WORKSPACE_NUMERIC_LIMITS.EPSILON,
) {
  if (
    !isFiniteNumber(first) ||
    !isFiniteNumber(second) ||
    !isNonNegativeNumber(epsilon)
  ) {
    return false;
  }

  return Math.abs(first - second) <= epsilon;
}

/* =========================================================
 * 3. Vector utilities
 * ======================================================= */

function readVectorComponents(value, dimensions) {
  if (Array.isArray(value)) {
    if (value.length !== dimensions) {
      return null;
    }

    return value.every(isFiniteNumber) ? [...value] : null;
  }

  if (value === null || typeof value !== "object") {
    return null;
  }

  const components =
    dimensions === 2 ? [value.x, value.y] : [value.x, value.y, value.z];

  return components.every(isFiniteNumber) ? components : null;
}

export function isValidVector2(value) {
  return readVectorComponents(value, 2) !== null;
}

export function isValidVector3(value) {
  return readVectorComponents(value, 3) !== null;
}

export function toVector2(value) {
  const components = readVectorComponents(value, 2);

  return components ? new Vector2(...components) : null;
}

export function toVector3(value) {
  const components = readVectorComponents(value, 3);

  return components ? new Vector3(...components) : null;
}

export function toVector2Array(value) {
  const components = readVectorComponents(value, 2);

  return components ? Object.freeze(components) : null;
}

export function toVector3Array(value) {
  const components = readVectorComponents(value, 3);

  return components ? Object.freeze(components) : null;
}

export function toVector3Object(value) {
  const components = readVectorComponents(value, 3);

  if (!components) {
    return null;
  }

  const [x, y, z] = components;

  return Object.freeze({ x, y, z });
}

export function normalizeVector3(value) {
  const vector = toVector3(value);

  if (!vector) {
    return null;
  }

  const length = Math.hypot(vector.x, vector.y, vector.z);

  if (!isFiniteNumber(length) || length <= WORKSPACE_NUMERIC_LIMITS.EPSILON) {
    return null;
  }

  return vector.divideScalar(length);
}

export function addVectors(first, second) {
  const a = toVector3(first);
  const b = toVector3(second);

  if (!a || !b) {
    return null;
  }

  const result = a.add(b);

  return isValidVector3(result) ? result : null;
}

export function subtractVectors(first, second) {
  const a = toVector3(first);
  const b = toVector3(second);

  if (!a || !b) {
    return null;
  }

  const result = a.sub(b);

  return isValidVector3(result) ? result : null;
}

export function multiplyVector(value, scalar) {
  const vector = toVector3(value);

  if (!vector || !isFiniteNumber(scalar)) {
    return null;
  }

  const result = vector.multiplyScalar(scalar);

  return isValidVector3(result) ? result : null;
}

export function calculateVectorLength(value) {
  const vector = toVector3(value);

  if (!vector) {
    return null;
  }

  const length = Math.hypot(vector.x, vector.y, vector.z);

  return isFiniteNumber(length) ? length : null;
}

export function calculateDistance(first, second) {
  const difference = subtractVectors(first, second);

  return difference ? calculateVectorLength(difference) : null;
}

export function calculateMidpoint(first, second) {
  const a = toVector3(first);
  const b = toVector3(second);

  if (!a || !b) {
    return null;
  }

  return new Vector3(a.x / 2 + b.x / 2, a.y / 2 + b.y / 2, a.z / 2 + b.z / 2);
}

export function calculateDotProduct(first, second) {
  const a = toVector3(first);
  const b = toVector3(second);

  if (!a || !b) {
    return null;
  }

  const result = a.dot(b);

  return isFiniteNumber(result) ? result : null;
}

export function calculateCrossProduct(first, second) {
  const a = toVector3(first);
  const b = toVector3(second);

  if (!a || !b) {
    return null;
  }

  const result = a.cross(b);

  return isValidVector3(result) ? result : null;
}

export function calculateAngleBetweenVectors(first, second) {
  const a = normalizeVector3(first);
  const b = normalizeVector3(second);

  if (!a || !b) {
    return null;
  }

  const cosine = MathUtils.clamp(a.dot(b), -1, 1);

  return Math.acos(cosine);
}

export function getWorkspaceAxisVector(axis) {
  if (!Object.values(WORKSPACE_AXES).includes(axis)) {
    return null;
  }

  return toVector3(WORKSPACE_AXIS_DIRECTIONS[axis]);
}

/* =========================================================
 * 4. Coordinate and unit conversion
 * ======================================================= */

function getLengthUnitFactors() {
  const factors = workspaceConfig.units?.lengthUnitFactors;

  if (!isPlainObject(factors)) {
    return null;
  }

  /*
   * Expected configuration contract:
   * Each factor represents millimeters per unit.
   *
   * No fallback conversion table is introduced because
   * workspaceConfig.js owns the centralized unit values.
   */

  if (factors.mm !== 1) {
    return null;
  }

  return factors;
}

export function getLengthUnitFactor(unit) {
  const factors = getLengthUnitFactors();

  if (
    !factors ||
    typeof unit !== "string" ||
    !Object.prototype.hasOwnProperty.call(factors, unit)
  ) {
    return null;
  }

  const factor = factors[unit];

  return isPositiveNumber(factor) ? factor : null;
}

export function convertLength(value, fromUnit, toUnit) {
  if (!isFiniteNumber(value)) {
    return null;
  }

  const fromFactor = getLengthUnitFactor(fromUnit);
  const toFactor = getLengthUnitFactor(toUnit);

  if (fromFactor === null || toFactor === null) {
    return null;
  }

  const result = (value * fromFactor) / toFactor;

  return isFiniteNumber(result) ? result : null;
}

export function toMillimeters(value, fromUnit) {
  return convertLength(
    value,
    fromUnit,
    WORKSPACE_COORDINATE_SYSTEM.LENGTH_UNIT,
  );
}

export function fromMillimeters(value, toUnit) {
  return convertLength(value, WORKSPACE_COORDINATE_SYSTEM.LENGTH_UNIT, toUnit);
}

export function degreesToRadians(value) {
  if (!isFiniteNumber(value)) {
    return null;
  }

  const result = MathUtils.degToRad(value);

  return isFiniteNumber(result) ? result : null;
}

export function radiansToDegrees(value) {
  if (!isFiniteNumber(value)) {
    return null;
  }

  const result = MathUtils.radToDeg(value);

  return isFiniteNumber(result) ? result : null;
}

export function convertAngle(value, fromUnit, toUnit) {
  if (!isFiniteNumber(value)) {
    return null;
  }

  const supportedUnits = ["rad", "deg"];

  if (!supportedUnits.includes(fromUnit) || !supportedUnits.includes(toUnit)) {
    return null;
  }

  if (fromUnit === toUnit) {
    return value;
  }

  return fromUnit === "deg" ? degreesToRadians(value) : radiansToDegrees(value);
}

export function normalizeAngleRadians(value) {
  if (!isFiniteNumber(value)) {
    return null;
  }

  const fullRotation = Math.PI * 2;

  return MathUtils.euclideanModulo(value + Math.PI, fullRotation) - Math.PI;
}

export function convertVectorLength(value, fromUnit, toUnit) {
  const components = toVector3Array(value);

  if (!components) {
    return null;
  }

  const converted = components.map((component) =>
    convertLength(component, fromUnit, toUnit),
  );

  return converted.every(isFiniteNumber) ? new Vector3(...converted) : null;
}

/* =========================================================
 * 5. Transform validation
 * ======================================================= */

export function isValidPosition(value) {
  const components = toVector3Array(value);

  return (
    components !== null &&
    components.every(
      (component) =>
        Math.abs(component) <= WORKSPACE_NUMERIC_LIMITS.MAX_PREVIEW_COORDINATE,
    )
  );
}

export function isValidRotation(value) {
  const components = toVector3Array(value);

  return (
    components !== null &&
    components.every(
      (component) =>
        Math.abs(component) <= WORKSPACE_NUMERIC_LIMITS.MAX_PREVIEW_ANGLE,
    )
  );
}

export function isValidScale(value, { allowNegative = false } = {}) {
  const components = toVector3Array(value);

  if (!components) {
    return false;
  }

  return components.every((component) => {
    const absolute = Math.abs(component);

    if (
      absolute < WORKSPACE_NUMERIC_LIMITS.MIN_POSITIVE_SCALE ||
      absolute > WORKSPACE_NUMERIC_LIMITS.MAX_PREVIEW_SCALE
    ) {
      return false;
    }

    return allowNegative || component > 0;
  });
}

export function normalizePosition(value) {
  return isValidPosition(value) ? toVector3Array(value) : null;
}

export function normalizeRotation(value, { wrap = false } = {}) {
  if (!isValidRotation(value)) {
    return null;
  }

  const components = toVector3Array(value);

  return wrap
    ? Object.freeze(components.map(normalizeAngleRadians))
    : components;
}

export function normalizeScale(value, options) {
  return isValidScale(value, options) ? toVector3Array(value) : null;
}

export function normalizeQuaternion(value) {
  let components;

  if (Array.isArray(value)) {
    components = [...value];
  } else if (value && typeof value === "object") {
    components = [value.x, value.y, value.z, value.w];
  } else {
    return null;
  }

  if (components.length !== 4 || !components.every(isFiniteNumber)) {
    return null;
  }

  const length = Math.hypot(...components);

  if (!isFiniteNumber(length) || length <= WORKSPACE_NUMERIC_LIMITS.EPSILON) {
    return null;
  }

  return new Quaternion(...components.map((component) => component / length));
}

export function createEulerRotation(value, order = "XYZ") {
  if (!isValidRotation(value) || !VALID_EULER_ORDERS.includes(order)) {
    return null;
  }

  const [x, y, z] = toVector3Array(value);

  return new Euler(x, y, z, order);
}

export function rotationToQuaternion(rotation, order = "XYZ") {
  const euler = createEulerRotation(rotation, order);

  return euler ? new Quaternion().setFromEuler(euler) : null;
}

export function quaternionToRotation(value, order = "XYZ") {
  const quaternion = normalizeQuaternion(value);

  if (!quaternion || !VALID_EULER_ORDERS.includes(order)) {
    return null;
  }

  const euler = new Euler().setFromQuaternion(quaternion, order);

  return Object.freeze([euler.x, euler.y, euler.z]);
}

export function createIdentityTransform() {
  return Object.freeze({
    position: Object.freeze([0, 0, 0]),

    rotation: Object.freeze([0, 0, 0]),

    scale: Object.freeze([1, 1, 1]),

    rotationOrder: "XYZ",
  });
}

export function validateWorkspaceTransform(value) {
  const errors = [];

  if (!isPlainObject(value)) {
    return Object.freeze({
      valid: false,

      errors: Object.freeze(["Transform must be a plain object."]),
    });
  }

  if (!isValidPosition(value.position)) {
    errors.push("Invalid transform position.");
  }

  if (!isValidRotation(value.rotation)) {
    errors.push("Invalid transform rotation.");
  }

  if (!isValidScale(value.scale)) {
    errors.push("Invalid transform scale.");
  }

  if (
    value.rotationOrder !== undefined &&
    !VALID_EULER_ORDERS.includes(value.rotationOrder)
  ) {
    errors.push("Invalid Euler rotation order.");
  }

  return Object.freeze({
    valid: errors.length === 0,

    errors: Object.freeze(errors),
  });
}

export function normalizeWorkspaceTransform(value) {
  const validation = validateWorkspaceTransform(value);

  if (!validation.valid) {
    return null;
  }

  return Object.freeze({
    position: normalizePosition(value.position),

    rotation: normalizeRotation(value.rotation),

    scale: normalizeScale(value.scale),

    rotationOrder: value.rotationOrder ?? "XYZ",
  });
}

export function transformsApproximatelyEqual(
  first,
  second,
  epsilon = WORKSPACE_NUMERIC_LIMITS.EPSILON,
) {
  const a = normalizeWorkspaceTransform(first);
  const b = normalizeWorkspaceTransform(second);

  if (!a || !b || !isNonNegativeNumber(epsilon)) {
    return false;
  }

  const positionEqual = a.position.every((component, index) =>
    approximatelyEqual(component, b.position[index], epsilon),
  );

  const scaleEqual = a.scale.every((component, index) =>
    approximatelyEqual(component, b.scale[index], epsilon),
  );

  const qa = rotationToQuaternion(a.rotation, a.rotationOrder);

  const qb = rotationToQuaternion(b.rotation, b.rotationOrder);

  const rotationEqual =
    qa !== null && qb !== null && Math.abs(1 - Math.abs(qa.dot(qb))) <= epsilon;

  return positionEqual && scaleEqual && rotationEqual;
}

/* =========================================================
 * 6. Preview geometry validation
 * ======================================================= */

export function isThreeObject(value) {
  return (
    value !== null &&
    typeof value === "object" &&
    value.isObject3D === true &&
    typeof value.traverse === "function"
  );
}

export function isThreeBufferGeometry(value) {
  return (
    value !== null &&
    typeof value === "object" &&
    value.isBufferGeometry === true &&
    typeof value.getAttribute === "function"
  );
}

export function isThreeMaterial(value) {
  return (
    value !== null &&
    typeof value === "object" &&
    value.isMaterial === true &&
    typeof value.dispose === "function"
  );
}

export function isThreeTexture(value) {
  return (
    value !== null &&
    typeof value === "object" &&
    value.isTexture === true &&
    typeof value.dispose === "function"
  );
}

export function validatePreviewGeometry(geometry) {
  const errors = [];

  if (!isThreeBufferGeometry(geometry)) {
    return Object.freeze({
      valid: false,

      previewOnly: true,

      exactGeometry: false,

      vertexCount: 0,

      errors: Object.freeze(["Expected Three.js BufferGeometry."]),
    });
  }

  const position = geometry.getAttribute("position");

  if (
    !position ||
    position.itemSize !== 3 ||
    !isPositiveInteger(position.count) ||
    position.count > WORKSPACE_NUMERIC_LIMITS.MAX_PREVIEW_VERTICES
  ) {
    errors.push("Invalid position attribute.");
  } else {
    for (let index = 0; index < position.count; index += 1) {
      const coordinates = [
        position.getX(index),
        position.getY(index),
        position.getZ(index),
      ];

      if (!isValidPosition(coordinates)) {
        errors.push(`Invalid vertex coordinates at index ${index}.`);

        break;
      }
    }
  }

  const geometryIndex = geometry.getIndex();

  if (geometryIndex) {
    if (
      geometryIndex.itemSize !== 1 ||
      !isPositiveInteger(geometryIndex.count) ||
      geometryIndex.count > WORKSPACE_NUMERIC_LIMITS.MAX_PREVIEW_VERTICES * 6
    ) {
      errors.push("Invalid geometry index.");
    } else if (position) {
      for (let index = 0; index < geometryIndex.count; index += 1) {
        const vertexIndex = geometryIndex.getX(index);

        if (
          !isNonNegativeInteger(vertexIndex) ||
          vertexIndex >= position.count
        ) {
          errors.push(`Invalid geometry index at ${index}.`);

          break;
        }
      }
    }
  }

  return Object.freeze({
    valid: errors.length === 0,

    previewOnly: true,

    exactGeometry: false,

    vertexCount: position?.count ?? 0,

    indexCount: geometryIndex?.count ?? 0,

    errors: Object.freeze(errors),
  });
}

/* =========================================================
 * 7. Bounding box calculations
 *
 * These calculations operate on preview vertices.
 * They do not establish exact CAD dimensions.
 * ======================================================= */

export function isValidBoundingBox(value) {
  if (
    !value ||
    value.isBox3 !== true ||
    !isValidVector3(value.min) ||
    !isValidVector3(value.max)
  ) {
    return false;
  }

  return (
    value.min.x <= value.max.x &&
    value.min.y <= value.max.y &&
    value.min.z <= value.max.z
  );
}

export function createBoundingBox(min, max) {
  const minimum = toVector3(min);
  const maximum = toVector3(max);

  if (!minimum || !maximum) {
    return null;
  }

  const box = new Box3(minimum, maximum);

  return isValidBoundingBox(box) ? box : null;
}

export function calculatePointsBoundingBox(points) {
  if (
    !Array.isArray(points) ||
    points.length === 0 ||
    points.length > WORKSPACE_NUMERIC_LIMITS.MAX_PREVIEW_VERTICES
  ) {
    return null;
  }

  const box = new Box3();

  for (const point of points) {
    if (!isValidPosition(point)) {
      return null;
    }

    box.expandByPoint(toVector3(point));
  }

  return isValidBoundingBox(box) ? box : null;
}

export function calculateGeometryBoundingBox(geometry) {
  const validation = validatePreviewGeometry(geometry);

  if (!validation.valid) {
    return null;
  }

  const position = geometry.getAttribute("position");

  const box = new Box3();

  const vertex = new Vector3();

  for (let index = 0; index < position.count; index += 1) {
    vertex.fromBufferAttribute(position, index);

    box.expandByPoint(vertex);
  }

  return isValidBoundingBox(box) ? box : null;
}

export function calculateObjectBoundingBox(
  object,
  { includeInvisible = false, includeHelpers = false } = {},
) {
  if (!isThreeObject(object)) {
    return null;
  }

  object.updateWorldMatrix(true, true);

  const box = new Box3();

  let visitedCount = 0;
  let vertexCount = 0;
  let invalid = false;

  function visit(node, parentVisible = true) {
    if (invalid) {
      return;
    }

    visitedCount += 1;

    if (visitedCount > WORKSPACE_NUMERIC_LIMITS.MAX_PREVIEW_OBJECTS) {
      invalid = true;

      return;
    }

    const visible = parentVisible && node.visible !== false;

    if (!includeInvisible && !visible) {
      return;
    }

    if (!includeHelpers && node.userData?.workspaceHelper === true) {
      return;
    }

    if (node.geometry) {
      /*
       * Instanced, skinned and morph-target geometry requires
       * dedicated bounds handling. Reject instead of returning
       * misleading static bounds.
       */

      if (
        node.isInstancedMesh ||
        node.isSkinnedMesh ||
        node.morphTargetInfluences?.length
      ) {
        invalid = true;

        return;
      }

      const localBox = calculateGeometryBoundingBox(node.geometry);

      if (!localBox) {
        invalid = true;

        return;
      }

      vertexCount += node.geometry.getAttribute("position").count;

      if (vertexCount > WORKSPACE_NUMERIC_LIMITS.MAX_PREVIEW_VERTICES) {
        invalid = true;

        return;
      }

      if (!node.matrixWorld?.elements?.every(isFiniteNumber)) {
        invalid = true;

        return;
      }

      const worldBox = localBox.applyMatrix4(node.matrixWorld);

      if (!isValidBoundingBox(worldBox)) {
        invalid = true;

        return;
      }

      box.union(worldBox);
    }

    for (const child of node.children) {
      visit(child, visible);
    }
  }

  let ancestorsVisible = true;

  for (let parent = object.parent; parent; parent = parent.parent) {
    if (parent.visible === false) {
      ancestorsVisible = false;

      break;
    }
  }

  visit(object, ancestorsVisible);

  return !invalid && isValidBoundingBox(box) ? box : null;
}

export function mergeBoundingBoxes(boxes) {
  if (
    !Array.isArray(boxes) ||
    boxes.length === 0 ||
    !boxes.every(isValidBoundingBox)
  ) {
    return null;
  }

  const result = new Box3();

  for (const box of boxes) {
    result.union(box);
  }

  return isValidBoundingBox(result) ? result : null;
}

export function getBoundingBoxCorners(box) {
  if (!isValidBoundingBox(box)) {
    return EMPTY_ARRAY;
  }

  const { min, max } = box;

  return [
    new Vector3(min.x, min.y, min.z),
    new Vector3(min.x, min.y, max.z),
    new Vector3(min.x, max.y, min.z),
    new Vector3(min.x, max.y, max.z),
    new Vector3(max.x, min.y, min.z),
    new Vector3(max.x, min.y, max.z),
    new Vector3(max.x, max.y, min.z),
    new Vector3(max.x, max.y, max.z),
  ];
}

export function getBoundingBoxDimensions(box) {
  if (!isValidBoundingBox(box)) {
    return null;
  }

  const size = box.getSize(new Vector3());

  if (!isValidVector3(size)) {
    return null;
  }

  return Object.freeze({
    width: size.x,

    height: size.y,

    depth: size.z,

    unit: WORKSPACE_COORDINATE_SYSTEM.LENGTH_UNIT,

    approximate: true,

    previewOnly: true,
  });
}

export function getBoundingBoxCenter(box) {
  if (!isValidBoundingBox(box)) {
    return null;
  }

  return calculateMidpoint(box.min, box.max);
}

export function getBoundingBoxDiagonal(box) {
  if (!isValidBoundingBox(box)) {
    return null;
  }

  return calculateDistance(box.min, box.max);
}

export function getBoundingBoxRadius(box) {
  const diagonal = getBoundingBoxDiagonal(box);

  return diagonal === null ? null : diagonal / 2;
}

export function getPreviewBoundingBoxMetadata(box) {
  if (!isValidBoundingBox(box)) {
    return null;
  }

  const center = getBoundingBoxCenter(box);
  const dimensions = getBoundingBoxDimensions(box);
  const diagonal = getBoundingBoxDiagonal(box);

  if (!center || !dimensions || diagonal === null) {
    return null;
  }

  return Object.freeze({
    min: toVector3Array(box.min),

    max: toVector3Array(box.max),

    center: toVector3Array(center),

    dimensions,

    diagonal,

    radius: diagonal / 2,

    approximate: true,

    previewOnly: true,

    exactGeometry: false,

    manufacturingValidated: false,
  });
}

/* =========================================================
 * 8. Camera utilities
 * ======================================================= */

export function isSupportedWorkspaceCamera(camera) {
  return Boolean(
    camera &&
    camera.isCamera === true &&
    (camera.isPerspectiveCamera === true ||
      camera.isOrthographicCamera === true),
  );
}

export function getCameraViewDirection(view) {
  if (!isWorkspaceCameraView(view)) {
    return null;
  }

  const directions = new Map([
    [WORKSPACE_CAMERA_VIEWS.FRONT, [0, 0, 1]],
    [WORKSPACE_CAMERA_VIEWS.BACK, [0, 0, -1]],
    [WORKSPACE_CAMERA_VIEWS.LEFT, [-1, 0, 0]],
    [WORKSPACE_CAMERA_VIEWS.RIGHT, [1, 0, 0]],
    [WORKSPACE_CAMERA_VIEWS.TOP, [0, 1, 0]],
    [WORKSPACE_CAMERA_VIEWS.BOTTOM, [0, -1, 0]],
    [WORKSPACE_CAMERA_VIEWS.PERSPECTIVE, [1, 0.75, 1]],
    [WORKSPACE_CAMERA_VIEWS.ISOMETRIC, [1, 1, 1]],
  ]);

  return normalizeVector3(directions.get(view));
}

export function getCameraViewUpVector(view) {
  if (!isWorkspaceCameraView(view)) {
    return null;
  }

  if (view === WORKSPACE_CAMERA_VIEWS.TOP) {
    return new Vector3(0, 0, -1);
  }

  if (view === WORKSPACE_CAMERA_VIEWS.BOTTOM) {
    return new Vector3(0, 0, 1);
  }

  return new Vector3(0, 1, 0);
}

export function calculateCameraPosition({ target, direction, distance }) {
  const center = toVector3(target);
  const normalized = normalizeVector3(direction);

  if (!center || !normalized || !isPositiveNumber(distance)) {
    return null;
  }

  const position = center.addScaledVector(normalized, distance);

  return isValidPosition(position) ? position : null;
}

export function createCameraBasis(direction, up = [0, 1, 0]) {
  const backward = normalizeVector3(direction);
  let upVector = normalizeVector3(up);

  if (!backward || !upVector) {
    return null;
  }

  if (Math.abs(backward.dot(upVector)) > 0.999999) {
    upVector =
      Math.abs(backward.z) < 0.9 ? new Vector3(0, 0, 1) : new Vector3(1, 0, 0);
  }

  const right = normalizeVector3(upVector.clone().cross(backward));

  if (!right) {
    return null;
  }

  const correctedUp = normalizeVector3(backward.clone().cross(right));

  if (!correctedUp) {
    return null;
  }

  return {
    right,

    up: correctedUp,

    backward,
  };
}

function calculateProjectedBounds(box, basis, center) {
  const corners = getBoundingBoxCorners(box);

  if (corners.length === 0) {
    return null;
  }

  let halfWidth = 0;
  let halfHeight = 0;
  let halfDepth = 0;

  const projectedCorners = [];

  for (const corner of corners) {
    const relative = corner.sub(center);

    const x = relative.dot(basis.right);
    const y = relative.dot(basis.up);
    const z = relative.dot(basis.backward);

    if (![x, y, z].every(isFiniteNumber)) {
      return null;
    }

    halfWidth = Math.max(halfWidth, Math.abs(x));

    halfHeight = Math.max(halfHeight, Math.abs(y));

    halfDepth = Math.max(halfDepth, Math.abs(z));

    projectedCorners.push({ x, y, z });
  }

  return {
    halfWidth,

    halfHeight,

    halfDepth,

    corners: projectedCorners,
  };
}

/* =========================================================
 * 9. Perspective viewport fitting
 * ======================================================= */

export function calculatePerspectiveCameraFit({
  camera,
  box,
  direction = [1, 0.75, 1],
  up = [0, 1, 0],
  padding = 1.2,
}) {
  if (
    !camera?.isPerspectiveCamera ||
    !isValidBoundingBox(box) ||
    !isFiniteNumber(camera.fov) ||
    camera.fov <= 0 ||
    camera.fov >= 180 ||
    !isPositiveNumber(camera.aspect) ||
    !isPositiveNumber(camera.zoom) ||
    !isFiniteNumber(padding) ||
    padding < 1 ||
    camera.view?.enabled ||
    camera.filmOffset !== 0
  ) {
    return null;
  }

  const center = getBoundingBoxCenter(box);

  const basis = createCameraBasis(direction, up);

  if (!center || !basis) {
    return null;
  }

  const projected = calculateProjectedBounds(box, basis, center);

  if (!projected) {
    return null;
  }

  const verticalTangent =
    Math.tan(MathUtils.degToRad(camera.fov) / 2) / camera.zoom;

  const horizontalTangent = verticalTangent * camera.aspect;

  if (
    !isPositiveNumber(verticalTangent) ||
    !isPositiveNumber(horizontalTangent)
  ) {
    return null;
  }

  let distance = 0;

  for (const corner of projected.corners) {
    const requiredHorizontal =
      corner.z + (Math.abs(corner.x) * padding) / horizontalTangent;

    const requiredVertical =
      corner.z + (Math.abs(corner.y) * padding) / verticalTangent;

    distance = Math.max(distance, requiredHorizontal, requiredVertical);
  }

  const diagonal = getBoundingBoxDiagonal(box);

  if (diagonal === null) {
    return null;
  }

  const minimumClearance = Math.max(diagonal * 0.01, 0.001);

  distance = Math.max(distance, projected.halfDepth + minimumClearance);

  const position = calculateCameraPosition({
    target: center,

    direction: basis.backward,

    distance,
  });

  if (!position) {
    return null;
  }

  const nearestDepth = distance - projected.halfDepth;

  const farthestDepth = distance + projected.halfDepth;

  const near = Math.max(nearestDepth * 0.5, 1e-6);

  const far = Math.max(farthestDepth * 1.5, near * 2);

  if (!isPositiveNumber(near) || !isPositiveNumber(far) || near >= far) {
    return null;
  }

  return Object.freeze({
    projection: "perspective",

    position: toVector3Array(position),

    target: toVector3Array(center),

    up: toVector3Array(basis.up),

    distance,

    near,

    far,

    zoom: camera.zoom,

    approximate: true,

    previewOnly: true,
  });
}

/* =========================================================
 * 10. Orthographic viewport fitting
 * ======================================================= */

export function calculateOrthographicCameraFit({
  camera,
  box,
  direction = [0, 0, 1],
  up = [0, 1, 0],
  padding = 1.2,
}) {
  if (
    !camera?.isOrthographicCamera ||
    !isValidBoundingBox(box) ||
    !isFiniteNumber(padding) ||
    padding < 1 ||
    camera.view?.enabled
  ) {
    return null;
  }

  const frustum = [camera.left, camera.right, camera.top, camera.bottom];

  if (!frustum.every(isFiniteNumber)) {
    return null;
  }

  /*
   * Asymmetric orthographic frustums require
   * additional projection offset handling.
   */

  if (
    !approximatelyEqual(camera.left, -camera.right) ||
    !approximatelyEqual(camera.top, -camera.bottom)
  ) {
    return null;
  }

  const frustumWidth = camera.right - camera.left;

  const frustumHeight = camera.top - camera.bottom;

  if (!isPositiveNumber(frustumWidth) || !isPositiveNumber(frustumHeight)) {
    return null;
  }

  const center = getBoundingBoxCenter(box);

  const basis = createCameraBasis(direction, up);

  if (!center || !basis) {
    return null;
  }

  const projected = calculateProjectedBounds(box, basis, center);

  if (!projected) {
    return null;
  }

  const width = Math.max(projected.halfWidth * 2 * padding, 0.001);

  const height = Math.max(projected.halfHeight * 2 * padding, 0.001);

  const zoom = Math.min(frustumWidth / width, frustumHeight / height);

  const diagonal = getBoundingBoxDiagonal(box);

  if (diagonal === null || !isPositiveNumber(zoom)) {
    return null;
  }

  const distance = projected.halfDepth + Math.max(diagonal, 1);

  const position = calculateCameraPosition({
    target: center,

    direction: basis.backward,

    distance,
  });

  if (!position) {
    return null;
  }

  const near = Math.max((distance - projected.halfDepth) * 0.5, 1e-6);

  const far = Math.max((distance + projected.halfDepth) * 1.5, near * 2);

  if (!isPositiveNumber(near) || !isPositiveNumber(far) || near >= far) {
    return null;
  }

  return Object.freeze({
    projection: "orthographic",

    position: toVector3Array(position),

    target: toVector3Array(center),

    up: toVector3Array(basis.up),

    distance,

    zoom,

    near,

    far,

    approximate: true,

    previewOnly: true,
  });
}

export function calculateWorkspaceCameraFit(options) {
  if (!options || !isSupportedWorkspaceCamera(options.camera)) {
    return null;
  }

  return options.camera.isPerspectiveCamera
    ? calculatePerspectiveCameraFit(options)
    : calculateOrthographicCameraFit(options);
}

/* =========================================================
 * 11. Camera fit application
 *
 * Only independent preview cameras are supported.
 * No project or geometry mutation is performed.
 * ======================================================= */

export function applyWorkspaceCameraFit(camera, fit, controls = null) {
  if (
    !isSupportedWorkspaceCamera(camera) ||
    !fit ||
    fit.previewOnly !== true ||
    !isValidPosition(fit.position) ||
    !isValidPosition(fit.target) ||
    !normalizeVector3(fit.up) ||
    !isPositiveNumber(fit.zoom) ||
    !isPositiveNumber(fit.near) ||
    !isPositiveNumber(fit.far) ||
    fit.near >= fit.far
  ) {
    return false;
  }

  const expectedProjection = camera.isPerspectiveCamera
    ? "perspective"
    : "orthographic";

  if (fit.projection !== expectedProjection) {
    return false;
  }

  /*
   * Reject transformed parent hierarchies because the fit
   * position and target are expressed in world coordinates.
   */

  if (camera.parent) {
    camera.parent.updateWorldMatrix(true, false);

    const identity = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];

    if (
      !camera.parent.matrixWorld.elements.every((value, index) =>
        approximatelyEqual(value, identity[index]),
      )
    ) {
      return false;
    }
  }

  const target = toVector3(fit.target);
  const position = toVector3(fit.position);
  const up = normalizeVector3(fit.up);

  const direction = normalizeVector3(position.clone().sub(target));

  if (!direction || Math.abs(direction.dot(up)) > 0.999999) {
    return false;
  }

  if (
    controls !== null &&
    (controls.object !== camera ||
      controls.target?.isVector3 !== true ||
      typeof controls.update !== "function")
  ) {
    return false;
  }

  /*
   * Respect existing OrbitControls limits.
   * Do not silently override centralized controls settings.
   */

  if (controls) {
    const distance = position.distanceTo(target);

    if (
      camera.isPerspectiveCamera &&
      (distance < (controls.minDistance ?? 0) ||
        distance > (controls.maxDistance ?? Infinity))
    ) {
      return false;
    }

    if (
      camera.isOrthographicCamera &&
      (fit.zoom < (controls.minZoom ?? 0) ||
        fit.zoom > (controls.maxZoom ?? Infinity))
    ) {
      return false;
    }
  }

  camera.position.copy(position);

  camera.up.copy(up);

  camera.near = fit.near;

  camera.far = fit.far;

  camera.zoom = fit.zoom;

  camera.lookAt(target);

  camera.updateProjectionMatrix();

  camera.updateMatrixWorld(true);

  if (controls) {
    controls.target.copy(target);

    controls.update();
  }

  return true;
}

/* =========================================================
 * 12. Viewport coordinate calculations
 * ======================================================= */

export function calculateViewportAspect(width, height) {
  if (!isPositiveNumber(width) || !isPositiveNumber(height)) {
    return null;
  }

  const aspect = width / height;

  return isPositiveNumber(aspect) ? aspect : null;
}

export function normalizePointerCoordinates({
  clientX,
  clientY,
  bounds,
  clamp = false,
}) {
  if (
    !bounds ||
    !isFiniteNumber(clientX) ||
    !isFiniteNumber(clientY) ||
    !isFiniteNumber(bounds.left) ||
    !isFiniteNumber(bounds.top) ||
    !isPositiveNumber(bounds.width) ||
    !isPositiveNumber(bounds.height)
  ) {
    return null;
  }

  let x = ((clientX - bounds.left) / bounds.width) * 2 - 1;

  let y = -((clientY - bounds.top) / bounds.height) * 2 + 1;

  if (![x, y].every(isFiniteNumber)) {
    return null;
  }

  if (clamp) {
    x = MathUtils.clamp(x, -1, 1);
    y = MathUtils.clamp(y, -1, 1);
  } else if (x < -1 || x > 1 || y < -1 || y > 1) {
    return null;
  }

  return new Vector2(x, y);
}

export function projectWorldPointToViewport({ point, camera, width, height }) {
  if (
    !isValidPosition(point) ||
    !isSupportedWorkspaceCamera(camera) ||
    !isPositiveNumber(width) ||
    !isPositiveNumber(height)
  ) {
    return null;
  }

  camera.updateWorldMatrix(true, false);

  const worldPoint = toVector3(point);

  const cameraPoint = worldPoint
    .clone()
    .applyMatrix4(camera.matrixWorldInverse);

  if (cameraPoint.z >= 0) {
    return null;
  }

  const projected = worldPoint.project(camera);

  if (!isValidVector3(projected)) {
    return null;
  }

  const x = ((projected.x + 1) / 2) * width;

  const y = ((1 - projected.y) / 2) * height;

  if (![x, y].every(isFiniteNumber)) {
    return null;
  }

  return Object.freeze({
    x,

    y,

    depth: projected.z,

    visible:
      Math.abs(projected.x) <= 1 &&
      Math.abs(projected.y) <= 1 &&
      Math.abs(projected.z) <= 1,

    previewOnly: true,
  });
}

/* =========================================================
 * 13. Construction plane utilities
 * ======================================================= */

export function getConstructionPlaneNormal(plane) {
  if (!isWorkspaceConstructionPlane(plane)) {
    return null;
  }

  return normalizeVector3(WORKSPACE_PLANE_NORMALS[plane]);
}

export function getConstructionPlaneBasis(plane) {
  if (!isWorkspaceConstructionPlane(plane)) {
    return null;
  }

  const normal = getConstructionPlaneNormal(plane);

  if (!normal) {
    return null;
  }

  let u;

  switch (plane) {
    case WORKSPACE_PLANES.XY:
    case WORKSPACE_PLANES.XZ:
      u = new Vector3(1, 0, 0);

      break;

    case WORKSPACE_PLANES.YZ:
      u = new Vector3(0, 1, 0);

      break;

    default:
      return null;
  }

  /*
   * u × v = normal.
   * XZ uses +X and -Z for a +Y plane normal.
   */

  const v = normalizeVector3(normal.clone().cross(u));

  if (!v) {
    return null;
  }

  return {
    u,

    v,

    normal,
  };
}

export function createConstructionPlane(plane, origin = [0, 0, 0]) {
  const normal = getConstructionPlaneNormal(plane);

  if (!normal || !isValidPosition(origin)) {
    return null;
  }

  return new Plane().setFromNormalAndCoplanarPoint(normal, toVector3(origin));
}

export function projectPointToConstructionPlane(
  point,
  plane,
  origin = [0, 0, 0],
) {
  if (!isValidPosition(point)) {
    return null;
  }

  const constructionPlane = createConstructionPlane(plane, origin);

  if (!constructionPlane) {
    return null;
  }

  const projected = constructionPlane.projectPoint(
    toVector3(point),
    new Vector3(),
  );

  return isValidPosition(projected) ? projected : null;
}

export function worldToPlaneCoordinates({ point, plane, origin = [0, 0, 0] }) {
  if (!isValidPosition(point) || !isValidPosition(origin)) {
    return null;
  }

  const basis = getConstructionPlaneBasis(plane);

  if (!basis) {
    return null;
  }

  const relative = toVector3(point).sub(toVector3(origin));

  const u = relative.dot(basis.u);
  const v = relative.dot(basis.v);

  const normalOffset = relative.dot(basis.normal);

  if (![u, v, normalOffset].every(isFiniteNumber)) {
    return null;
  }

  return Object.freeze({
    u,

    v,

    normalOffset,

    plane,

    unit: WORKSPACE_COORDINATE_SYSTEM.LENGTH_UNIT,
  });
}

export function planeToWorldCoordinates({
  u,
  v,
  plane,
  origin = [0, 0, 0],
  normalOffset = 0,
}) {
  if (
    !isFiniteNumber(u) ||
    !isFiniteNumber(v) ||
    !isFiniteNumber(normalOffset) ||
    !isValidPosition(origin)
  ) {
    return null;
  }

  const basis = getConstructionPlaneBasis(plane);

  if (!basis) {
    return null;
  }

  const point = toVector3(origin)
    .addScaledVector(basis.u, u)
    .addScaledVector(basis.v, v)
    .addScaledVector(basis.normal, normalOffset);

  return isValidPosition(point) ? point : null;
}

export function intersectRayWithConstructionPlane({
  rayOrigin,
  rayDirection,
  plane,
  planeOrigin = [0, 0, 0],
}) {
  if (!isValidPosition(rayOrigin)) {
    return null;
  }

  const direction = normalizeVector3(rayDirection);

  const constructionPlane = createConstructionPlane(plane, planeOrigin);

  if (!direction || !constructionPlane) {
    return null;
  }

  const denominator = constructionPlane.normal.dot(direction);

  if (Math.abs(denominator) <= WORKSPACE_NUMERIC_LIMITS.EPSILON) {
    return null;
  }

  const ray = new Ray(toVector3(rayOrigin), direction);

  const intersection = ray.intersectPlane(constructionPlane, new Vector3());

  return intersection && isValidPosition(intersection) ? intersection : null;
}

/* =========================================================
 * 14. Grid and snapping calculations
 *
 * Step sizes must be supplied from verified workspace
 * configuration or the future workspace store.
 * ======================================================= */

export function snapNumberToIncrement(value, increment, origin = 0) {
  if (
    !isFiniteNumber(value) ||
    !isPositiveNumber(increment) ||
    !isFiniteNumber(origin)
  ) {
    return null;
  }

  const ratio = (value - origin) / increment;

  if (!isFiniteNumber(ratio) || Math.abs(ratio) > Number.MAX_SAFE_INTEGER) {
    return null;
  }

  const result =
    origin + Math.sign(ratio) * Math.round(Math.abs(ratio)) * increment;

  return isFiniteNumber(result) ? (Object.is(result, -0) ? 0 : result) : null;
}

export function snapPositionToGrid(position, increment, origin = [0, 0, 0]) {
  if (
    !isValidPosition(position) ||
    !isValidPosition(origin) ||
    !isPositiveNumber(increment)
  ) {
    return null;
  }

  const coordinates = toVector3Array(position);
  const originCoordinates = toVector3Array(origin);

  const snapped = coordinates.map((coordinate, index) =>
    snapNumberToIncrement(coordinate, increment, originCoordinates[index]),
  );

  return isValidPosition(snapped) ? new Vector3(...snapped) : null;
}

export function snapPointToConstructionGrid({
  point,
  plane,
  increment,
  origin = [0, 0, 0],
  preserveNormalOffset = false,
}) {
  if (!isPositiveNumber(increment)) {
    return null;
  }

  const coordinates = worldToPlaneCoordinates({
    point,

    plane,

    origin,
  });

  if (!coordinates) {
    return null;
  }

  const u = snapNumberToIncrement(coordinates.u, increment);

  const v = snapNumberToIncrement(coordinates.v, increment);

  if (u === null || v === null) {
    return null;
  }

  return planeToWorldCoordinates({
    u,

    v,

    plane,

    origin,

    normalOffset: preserveNormalOffset ? coordinates.normalOffset : 0,
  });
}

export function snapRotationToIncrement(rotation, incrementRadians) {
  if (!isValidRotation(rotation) || !isPositiveNumber(incrementRadians)) {
    return null;
  }

  const components = toVector3Array(rotation);

  const snapped = components.map((component) =>
    snapNumberToIncrement(component, incrementRadians),
  );

  return isValidRotation(snapped) ? Object.freeze(snapped) : null;
}

export function snapScaleToIncrement(scale, increment) {
  if (!isValidScale(scale) || !isPositiveNumber(increment)) {
    return null;
  }

  const components = toVector3Array(scale);

  const snapped = components.map((component) =>
    snapNumberToIncrement(component, increment),
  );

  return isValidScale(snapped) ? Object.freeze(snapped) : null;
}

export function calculateAdaptiveGridIncrement({
  visibleWorldSize,
  targetDivisions,
  minimumIncrement,
  maximumIncrement,
}) {
  if (
    !isPositiveNumber(visibleWorldSize) ||
    !isPositiveInteger(targetDivisions) ||
    !isPositiveNumber(minimumIncrement) ||
    !isPositiveNumber(maximumIncrement) ||
    minimumIncrement > maximumIncrement
  ) {
    return null;
  }

  const rawIncrement = visibleWorldSize / targetDivisions;

  if (!isPositiveNumber(rawIncrement)) {
    return null;
  }

  const magnitude = 10 ** Math.floor(Math.log10(rawIncrement));

  if (!isPositiveNumber(magnitude)) {
    return null;
  }

  const normalized = rawIncrement / magnitude;

  let multiplier;

  if (normalized <= 1) {
    multiplier = 1;
  } else if (normalized <= 2) {
    multiplier = 2;
  } else if (normalized <= 5) {
    multiplier = 5;
  } else {
    multiplier = 10;
  }

  return clampNumber(
    magnitude * multiplier,
    minimumIncrement,
    maximumIncrement,
  );
}

/* =========================================================
 * 15. Preview object selection
 *
 * Selection helpers operate only on explicitly registered
 * preview objects. They do not authorize project access.
 * ======================================================= */

export function isPreviewObjectSelectable(record) {
  return Boolean(
    isPlainObject(record) &&
    isValidIdentifier(record.id) &&
    record.previewOnly === true &&
    record.exactGeometry === false &&
    record.selectable === true &&
    record.visible === true &&
    record.locked === false &&
    record.helper !== true &&
    record.disposed !== true,
  );
}

export function normalizeSelectionIds(ids) {
  if (
    !Array.isArray(ids) ||
    ids.length > WORKSPACE_NUMERIC_LIMITS.MAX_PREVIEW_OBJECTS
  ) {
    return EMPTY_ARRAY;
  }

  return Object.freeze([...new Set(ids.filter(isValidIdentifier))]);
}

export function createPreviewObjectIndex(records) {
  if (
    !Array.isArray(records) ||
    records.length > WORKSPACE_NUMERIC_LIMITS.MAX_PREVIEW_OBJECTS
  ) {
    return null;
  }

  const index = new Map();

  for (const record of records) {
    if (
      !isPlainObject(record) ||
      !isValidIdentifier(record.id) ||
      index.has(record.id)
    ) {
      return null;
    }

    index.set(record.id, record);
  }

  return index;
}

export function sanitizePreviewSelection(selectedIds, records) {
  const index = createPreviewObjectIndex(records);

  if (!index) {
    return EMPTY_ARRAY;
  }

  return Object.freeze(
    normalizeSelectionIds(selectedIds).filter((id) =>
      isPreviewObjectSelectable(index.get(id)),
    ),
  );
}

export function resolvePreviewSelection({
  selectedIds = [],
  targetIds = [],
  records,
  action = WORKSPACE_SELECTION_ACTIONS.REPLACE,
  allowMultiple = false,
}) {
  const index = createPreviewObjectIndex(records);

  if (!index) {
    return Object.freeze({
      success: false,

      selectedIds: EMPTY_ARRAY,

      reason: "Invalid preview object registry.",
    });
  }

  const current = sanitizePreviewSelection(selectedIds, records);

  if (!Object.values(WORKSPACE_SELECTION_ACTIONS).includes(action)) {
    return Object.freeze({
      success: false,

      selectedIds: current,

      reason: "Unknown selection action.",
    });
  }

  const targets = normalizeSelectionIds(targetIds).filter((id) =>
    isPreviewObjectSelectable(index.get(id)),
  );

  const result = new Set(current);

  switch (action) {
    case WORKSPACE_SELECTION_ACTIONS.REPLACE:
      result.clear();

      targets.forEach((id) => result.add(id));

      break;

    case WORKSPACE_SELECTION_ACTIONS.ADD:
      targets.forEach((id) => result.add(id));

      break;

    case WORKSPACE_SELECTION_ACTIONS.REMOVE:
      targets.forEach((id) => result.delete(id));

      break;

    case WORKSPACE_SELECTION_ACTIONS.TOGGLE:
      targets.forEach((id) => {
        if (result.has(id)) {
          result.delete(id);
        } else {
          result.add(id);
        }
      });

      break;

    case WORKSPACE_SELECTION_ACTIONS.CLEAR:
      result.clear();

      break;

    case WORKSPACE_SELECTION_ACTIONS.SELECT_ALL:
      if (!allowMultiple) {
        return Object.freeze({
          success: false,

          selectedIds: current,

          reason: "Multiple selection is disabled.",
        });
      }

      result.clear();

      for (const record of records) {
        if (isPreviewObjectSelectable(record)) {
          result.add(record.id);
        }
      }

      break;

    default:
      break;
  }

  let selection = [...result];

  if (!allowMultiple && selection.length > 1) {
    selection = selection.slice(-1);
  }

  return Object.freeze({
    success: true,

    selectedIds: Object.freeze(selection),

    primarySelectionId: selection.at(-1) ?? null,

    previewOnly: true,

    exactTopologySelection: false,
  });
}

export function resolvePreviewIntersection({
  intersections,
  registeredObjects,
}) {
  if (!Array.isArray(intersections) || !(registeredObjects instanceof Map)) {
    return null;
  }

  let nearest = null;

  for (const intersection of intersections) {
    if (
      !intersection ||
      !isNonNegativeNumber(intersection.distance) ||
      !isThreeObject(intersection.object) ||
      !isValidPosition(intersection.point)
    ) {
      continue;
    }

    let object = intersection.object;
    let candidate = null;
    let blocked = false;

    while (object) {
      if (
        object.visible === false ||
        object.userData?.workspaceHelper === true
      ) {
        blocked = true;

        break;
      }

      if (candidate === null && registeredObjects.has(object)) {
        candidate = registeredObjects.get(object);
      }

      object = object.parent;
    }

    if (blocked || !isPreviewObjectSelectable(candidate)) {
      continue;
    }

    if (nearest === null || intersection.distance < nearest.distance) {
      nearest = Object.freeze({
        objectId: candidate.id,

        point: toVector3Array(intersection.point),

        distance: intersection.distance,

        previewOnly: true,

        exactTopologySelection: false,
      });
    }
  }

  return nearest;
}

/* =========================================================
 * 16. Preview geometry metadata
 * ======================================================= */

export function validatePreviewGeometryMetadata(metadata) {
  const errors = [];

  if (!isPlainObject(metadata)) {
    return Object.freeze({
      valid: false,

      errors: Object.freeze(["Geometry metadata must be a plain object."]),
    });
  }

  if (!isValidIdentifier(metadata.id)) {
    errors.push("Invalid geometry identifier.");
  }

  if (!isWorkspacePreviewGeometry(metadata.type)) {
    errors.push("Unsupported preview geometry type.");
  }

  if (!Object.values(WORKSPACE_GEOMETRY_SOURCES).includes(metadata.source)) {
    errors.push("Unknown geometry source.");
  }

  if (metadata.previewOnly !== true) {
    errors.push("Preview-only marker is required.");
  }

  if (metadata.exactGeometry !== false) {
    errors.push("Exact geometry is not supported.");
  }

  if (metadata.manufacturingValidated !== false) {
    errors.push("Manufacturing validation is not available.");
  }

  if (metadata.unit !== WORKSPACE_COORDINATE_SYSTEM.LENGTH_UNIT) {
    errors.push("Invalid geometry length unit.");
  }

  if (
    !isPositiveInteger(metadata.vertexCount) ||
    metadata.vertexCount > WORKSPACE_NUMERIC_LIMITS.MAX_PREVIEW_VERTICES
  ) {
    errors.push("Invalid preview vertex count.");
  }

  if (
    metadata.indexCount !== undefined &&
    !isNonNegativeInteger(metadata.indexCount)
  ) {
    errors.push("Invalid preview index count.");
  }

  if (
    metadata.boundingBox !== undefined &&
    !createBoundingBox(metadata.boundingBox?.min, metadata.boundingBox?.max)
  ) {
    errors.push("Invalid preview bounding box.");
  }

  return Object.freeze({
    valid: errors.length === 0,

    errors: Object.freeze(errors),
  });
}

export function createPreviewGeometryMetadata({ id, geometry, source }) {
  const validation = validatePreviewGeometry(geometry);

  if (
    !validation.valid ||
    !isValidIdentifier(id) ||
    !Object.values(WORKSPACE_GEOMETRY_SOURCES).includes(source)
  ) {
    return null;
  }

  const box = calculateGeometryBoundingBox(geometry);

  if (!box) {
    return null;
  }

  const metadata = Object.freeze({
    id,

    type: WORKSPACE_GEOMETRY_TYPES.BUFFER_GEOMETRY,

    source,

    unit: WORKSPACE_COORDINATE_SYSTEM.LENGTH_UNIT,

    vertexCount: validation.vertexCount,

    indexCount: validation.indexCount,

    boundingBox: getPreviewBoundingBoxMetadata(box),

    approximate: true,

    previewOnly: true,

    exactGeometry: false,

    manufacturingValidated: false,

    exportable: false,
  });

  return validatePreviewGeometryMetadata(metadata).valid ? metadata : null;
}

export function classifyWorkspaceGeometry(type) {
  const preview = isWorkspacePreviewGeometry(type);

  const exact = isWorkspaceExactGeometry(type);

  return Object.freeze({
    type,

    recognized: preview || exact,

    previewGeometry: preview,

    exactGeometryType: exact,

    exactGeometryAvailable: false,

    manufacturingValidated: false,

    exportEnabled: false,
  });
}

/* =========================================================
 * 17. Three.js resource collection
 *
 * Collection does not dispose or modify resources.
 * ======================================================= */

export function collectThreeResources(root, { includeTextures = true } = {}) {
  const geometries = new Set();
  const materials = new Set();
  const textures = new Set();

  if (!isThreeObject(root)) {
    return {
      valid: false,

      geometries,

      materials,

      textures,
    };
  }

  let objectCount = 0;
  let valid = true;

  root.traverse((object) => {
    if (!valid) {
      return;
    }

    objectCount += 1;

    if (objectCount > WORKSPACE_NUMERIC_LIMITS.MAX_PREVIEW_OBJECTS) {
      valid = false;

      return;
    }

    if (isThreeBufferGeometry(object.geometry)) {
      geometries.add(object.geometry);
    }

    const objectMaterials = Array.isArray(object.material)
      ? object.material
      : [object.material];

    for (const material of objectMaterials) {
      if (!isThreeMaterial(material)) {
        continue;
      }

      materials.add(material);

      if (!includeTextures) {
        continue;
      }

      /*
       * Collect direct material textures.
       * Nested custom shader structures require their own
       * explicit resource lifecycle management.
       */

      for (const value of Object.values(material)) {
        if (isThreeTexture(value)) {
          textures.add(value);
        }
      }

      if (isPlainObject(material.uniforms)) {
        for (const uniform of Object.values(material.uniforms)) {
          const value = uniform?.value;

          if (isThreeTexture(value)) {
            textures.add(value);
          } else if (Array.isArray(value)) {
            for (const item of value) {
              if (isThreeTexture(item)) {
                textures.add(item);
              }
            }
          }
        }
      }
    }
  });

  return {
    valid,

    geometries,

    materials,

    textures,

    objectCount,
  };
}

/* =========================================================
 * 18. Explicit resource ownership registry
 *
 * All consumers of managed resources must register ownership.
 * Unknown or externally shared resources are never disposed.
 *
 * Do not register React Three Fiber-managed resources here
 * unless their automatic disposal is explicitly disabled.
 * ======================================================= */

const resourceRegistry = new WeakMap();

const disposedResources = new WeakSet();

function isSupportedThreeResource(resource) {
  return (
    isThreeBufferGeometry(resource) ||
    isThreeMaterial(resource) ||
    isThreeTexture(resource)
  );
}

export function registerThreeResourceOwner(
  resource,
  ownerId,
  { managed = false, exclusiveOwnershipConfirmed = false } = {},
) {
  if (
    !isSupportedThreeResource(resource) ||
    !isValidIdentifier(ownerId) ||
    disposedResources.has(resource)
  ) {
    return false;
  }

  const existing = resourceRegistry.get(resource);

  if (existing) {
    existing.owners.add(ownerId);

    /*
     * Ownership uncertainty permanently prevents automatic
     * disposal for this resource registration.
     */

    if (!managed || !exclusiveOwnershipConfirmed) {
      existing.disposable = false;
    }

    return true;
  }

  resourceRegistry.set(resource, {
    owners: new Set([ownerId]),

    disposable: managed === true && exclusiveOwnershipConfirmed === true,
  });

  return true;
}

export function markThreeResourceAsExternal(resource) {
  if (!isSupportedThreeResource(resource) || disposedResources.has(resource)) {
    return false;
  }

  const existing = resourceRegistry.get(resource);

  if (existing) {
    existing.disposable = false;
  } else {
    resourceRegistry.set(resource, {
      owners: new Set(),

      disposable: false,
    });
  }

  return true;
}

export function getThreeResourceOwnership(resource) {
  if (!isSupportedThreeResource(resource)) {
    return Object.freeze({
      registered: false,

      ownerCount: 0,

      disposable: false,

      disposed: false,
    });
  }

  const registration = resourceRegistry.get(resource);

  return Object.freeze({
    registered: Boolean(registration),

    ownerCount: registration?.owners.size ?? 0,

    disposable: registration?.disposable === true,

    disposed: disposedResources.has(resource),
  });
}

export function releaseThreeResourceOwner(
  resource,
  ownerId,
  { disposeWhenUnused = false } = {},
) {
  if (!isSupportedThreeResource(resource) || !isValidIdentifier(ownerId)) {
    return Object.freeze({
      success: false,

      disposed: false,

      reason: "Invalid resource or owner.",
    });
  }

  const registration = resourceRegistry.get(resource);

  if (!registration || !registration.owners.has(ownerId)) {
    return Object.freeze({
      success: false,

      disposed: false,

      reason: "Resource ownership is not registered.",
    });
  }

  registration.owners.delete(ownerId);

  if (registration.owners.size > 0) {
    return Object.freeze({
      success: true,

      disposed: false,

      remainingOwners: registration.owners.size,

      reason: "Resource is still shared.",
    });
  }

  if (
    !disposeWhenUnused ||
    !registration.disposable ||
    disposedResources.has(resource)
  ) {
    return Object.freeze({
      success: true,

      disposed: false,

      remainingOwners: 0,

      reason: "Automatic resource disposal is not permitted.",
    });
  }

  /*
   * Mark before disposal to prevent reentrant or duplicate
   * disposal through synchronous Three.js event listeners.
   */

  disposedResources.add(resource);

  resourceRegistry.delete(resource);

  try {
    resource.dispose();

    return Object.freeze({
      success: true,

      disposed: true,

      remainingOwners: 0,
    });
  } catch {
    /*
     * Disposal may have partially executed.
     * Do not retry automatically.
     */

    return Object.freeze({
      success: false,

      disposed: false,

      disposalAttempted: true,

      remainingOwners: 0,

      reason: "Three.js resource disposal failed.",
    });
  }
}

/* =========================================================
 * 19. Owned object resource lifecycle
 * ======================================================= */

export function registerOwnedObjectResources(
  root,
  ownerId,
  {
    managed = false,
    exclusiveOwnershipConfirmed = false,
    includeTextures = true,
  } = {},
) {
  if (!isValidIdentifier(ownerId)) {
    return null;
  }

  const resources = collectThreeResources(root, {
    includeTextures,
  });

  if (!resources.valid) {
    return null;
  }

  const allResources = new Set([
    ...resources.geometries,
    ...resources.materials,
    ...resources.textures,
  ]);

  /*
   * Validate all resources before registering any ownership.
   */

  for (const resource of allResources) {
    if (
      !isSupportedThreeResource(resource) ||
      disposedResources.has(resource)
    ) {
      return null;
    }
  }

  for (const resource of allResources) {
    registerThreeResourceOwner(resource, ownerId, {
      managed,

      exclusiveOwnershipConfirmed,
    });
  }

  /*
   * The returned handle captures the original resources.
   * Cleanup does not depend on later scene graph mutations.
   */

  let released = false;

  return Object.freeze({
    ownerId,

    resourceCount: allResources.size,

    geometryCount: resources.geometries.size,

    materialCount: resources.materials.size,

    textureCount: resources.textures.size,

    release({ disposeWhenUnused = false } = {}) {
      if (released) {
        return Object.freeze({
          success: true,

          alreadyReleased: true,

          disposedCount: 0,
        });
      }

      released = true;

      let disposedCount = 0;
      let retainedCount = 0;
      let failedCount = 0;

      for (const resource of allResources) {
        const result = releaseThreeResourceOwner(resource, ownerId, {
          disposeWhenUnused,
        });

        if (!result.success) {
          failedCount += 1;
        } else if (result.disposed) {
          disposedCount += 1;
        } else {
          retainedCount += 1;
        }
      }

      allResources.clear();

      resources.geometries.clear();
      resources.materials.clear();
      resources.textures.clear();

      return Object.freeze({
        success: failedCount === 0,

        alreadyReleased: false,

        disposedCount,

        retainedCount,

        failedCount,
      });
    },
  });
}

/* =========================================================
 * 20. Workspace operation availability
 *
 * Configuration does not establish implementation,
 * permission or runtime availability.
 * ======================================================= */

export function resolveWorkspaceToolState(tool) {
  if (!isWorkspaceTool(tool)) {
    return Object.freeze({
      recognized: false,

      tool: null,

      configured: false,

      implemented: false,

      enabled: false,

      reason: "Unknown workspace tool.",
    });
  }

  const availability = getWorkspaceToolAvailability(tool);

  return Object.freeze({
    ...availability,

    enabled: false,

    runtimeVerified: false,

    executable: false,
  });
}

export function canExecuteWorkspaceTool(tool) {
  const availability = resolveWorkspaceToolState(tool);

  return (
    availability.recognized === true &&
    availability.configured === true &&
    availability.implemented === true &&
    availability.runtimeVerified === true &&
    availability.enabled === true &&
    availability.executable === true
  );
}

export function resolveWorkspaceWorkerState(operation) {
  const availability = getWorkspaceWorkerOperationAvailability(operation);

  return Object.freeze({
    ...availability,

    enabled: false,

    executable: false,

    protocolVerified: false,

    runtimeVerified: false,
  });
}

export function canExecuteWorkspaceWorkerOperation(operation) {
  const availability = resolveWorkspaceWorkerState(operation);

  return (
    availability.recognized === true &&
    availability.implemented === true &&
    availability.protocolVerified === true &&
    availability.runtimeVerified === true &&
    availability.enabled === true &&
    availability.executable === true
  );
}

export function getWorkspaceOperationRestrictions() {
  return Object.freeze({
    independentPreviewUtilities: true,

    previewMeasurementsApproximate: true,

    exactCadModelling: false,

    exactTopologySelection: false,

    exactGeometryMeasurements: false,

    geometryWorkerExecution: false,

    cadKernelExecution: false,

    geometryImport: false,

    geometryExport: false,

    manufacturingValidation: false,

    manufacturingExport: false,

    weightCalculation: false,

    costCalculation: false,

    projectCreation: false,

    projectIntegration: false,

    projectSaving: false,

    templateApplication: false,

    projectWorkspaceNavigation: false,
  });
}

/* =========================================================
 * 21. Preview measurement utilities
 * ======================================================= */

export function createPreviewDistanceMeasurement(start, end) {
  if (!isValidPosition(start) || !isValidPosition(end)) {
    return null;
  }

  const distance = calculateDistance(start, end);

  if (distance === null) {
    return null;
  }

  return Object.freeze({
    type: "distance",

    start: toVector3Array(start),

    end: toVector3Array(end),

    value: distance,

    unit: WORKSPACE_COORDINATE_SYSTEM.LENGTH_UNIT,

    approximate: true,

    previewOnly: true,

    exactGeometry: false,

    manufacturingValidated: false,
  });
}

export function createPreviewAngleMeasurement(firstPoint, vertex, secondPoint) {
  if (
    !isValidPosition(firstPoint) ||
    !isValidPosition(vertex) ||
    !isValidPosition(secondPoint)
  ) {
    return null;
  }

  const firstDirection = subtractVectors(firstPoint, vertex);

  const secondDirection = subtractVectors(secondPoint, vertex);

  const angle = calculateAngleBetweenVectors(firstDirection, secondDirection);

  if (angle === null) {
    return null;
  }

  return Object.freeze({
    type: "angle",

    firstPoint: toVector3Array(firstPoint),

    vertex: toVector3Array(vertex),

    secondPoint: toVector3Array(secondPoint),

    value: angle,

    degrees: radiansToDegrees(angle),

    unit: WORKSPACE_COORDINATE_SYSTEM.ANGLE_UNIT,

    approximate: true,

    previewOnly: true,

    exactGeometry: false,

    manufacturingValidated: false,
  });
}

/* =========================================================
 * 22. Formatting utilities
 * ======================================================= */

export function formatWorkspaceNumber(
  value,
  {
    locale = "en-IN",
    minimumFractionDigits = 0,
    maximumFractionDigits = 3,
    fallback = "—",
  } = {},
) {
  if (
    !isFiniteNumber(value) ||
    !isNonNegativeInteger(minimumFractionDigits) ||
    !isNonNegativeInteger(maximumFractionDigits) ||
    minimumFractionDigits > maximumFractionDigits ||
    maximumFractionDigits > 12
  ) {
    return fallback;
  }

  try {
    return new Intl.NumberFormat(locale, {
      minimumFractionDigits,

      maximumFractionDigits,
    }).format(value);
  } catch {
    return fallback;
  }
}

export function formatWorkspaceLength(
  millimeters,
  {
    unit = WORKSPACE_COORDINATE_SYSTEM.LENGTH_UNIT,

    locale = "en-IN",

    precision = 3,

    approximate = false,

    fallback = "—",
  } = {},
) {
  const value = fromMillimeters(millimeters, unit);

  if (value === null) {
    return fallback;
  }

  const formatted = formatWorkspaceNumber(value, {
    locale,

    maximumFractionDigits: precision,

    fallback,
  });

  if (formatted === fallback) {
    return fallback;
  }

  return `${approximate ? "≈ " : ""}${formatted} ${unit}`;
}

export function formatWorkspaceAngle(
  radians,
  {
    unit = "deg",

    locale = "en-IN",

    precision = 2,

    approximate = false,

    fallback = "—",
  } = {},
) {
  const value = convertAngle(radians, "rad", unit);

  if (value === null) {
    return fallback;
  }

  const formatted = formatWorkspaceNumber(value, {
    locale,

    maximumFractionDigits: precision,

    fallback,
  });

  if (formatted === fallback) {
    return fallback;
  }

  const suffix = unit === "deg" ? "°" : " rad";

  return `${approximate ? "≈ " : ""}${formatted}${suffix}`;
}

export function formatWorkspaceVector(
  value,
  {
    locale = "en-IN",

    precision = 3,

    fallback = "—",
  } = {},
) {
  const components = toVector3Array(value);

  if (!components) {
    return fallback;
  }

  const formatted = components.map((component) =>
    formatWorkspaceNumber(component, {
      locale,

      maximumFractionDigits: precision,

      fallback,
    }),
  );

  if (formatted.includes(fallback)) {
    return fallback;
  }

  return `(${formatted.join(", ")})`;
}

/* =========================================================
 * 23. Integration validation
 * ======================================================= */

export function validateWorkspaceUtils() {
  const errors = [];

  if (WORKSPACE_COORDINATE_SYSTEM.HANDEDNESS !== "right-handed") {
    errors.push("Workspace must use right-handed coordinates.");
  }

  if (WORKSPACE_COORDINATE_SYSTEM.UP_AXIS !== "Y") {
    errors.push("Workspace must use Y-up coordinates.");
  }

  if (WORKSPACE_COORDINATE_SYSTEM.LENGTH_UNIT !== "mm") {
    errors.push("Internal length unit must be millimeters.");
  }

  if (WORKSPACE_COORDINATE_SYSTEM.ANGLE_UNIT !== "rad") {
    errors.push("Internal angular unit must be radians.");
  }

  const unitFactors = getLengthUnitFactors();

  if (!unitFactors) {
    errors.push(
      "Centralized length unit factor contract is unavailable. Inspect workspaceConfig.units.lengthUnitFactors.",
    );
  } else {
    for (const [unit, factor] of Object.entries(unitFactors)) {
      if (!isPositiveNumber(factor)) {
        errors.push(`Invalid centralized length factor: ${unit}`);
      }
    }
  }

  for (const plane of Object.values(WORKSPACE_PLANES)) {
    const basis = getConstructionPlaneBasis(plane);

    if (!basis) {
      errors.push(`Unsupported construction plane: ${plane}`);

      continue;
    }

    const cross = basis.u.clone().cross(basis.v);

    if (cross.distanceTo(basis.normal) > WORKSPACE_NUMERIC_LIMITS.EPSILON) {
      errors.push(`Invalid right-handed plane basis: ${plane}`);
    }
  }

  const constantsValidation = validateWorkspaceConstants();

  if (!constantsValidation.valid) {
    errors.push(...constantsValidation.errors);
  }

  for (const tool of Object.values(WORKSPACE_TOOLS)) {
    if (canExecuteWorkspaceTool(tool)) {
      errors.push(`Unverified tool must remain disabled: ${tool}`);
    }
  }

  for (const operation of Object.values(WORKSPACE_WORKER_OPERATIONS)) {
    if (canExecuteWorkspaceWorkerOperation(operation)) {
      errors.push(`Unverified worker operation: ${operation}`);
    }
  }

  return Object.freeze({
    valid: errors.length === 0,

    errors: Object.freeze(errors),
  });
}

/* =========================================================
 * 24. Integration diagnostics
 * ======================================================= */

export function getWorkspaceUtilsDiagnostics() {
  const validation = validateWorkspaceUtils();

  return Object.freeze({
    version: WORKSPACE_UTILS_VERSION,

    configVersion: WORKSPACE_CONFIG_VERSION,

    constantsVersion: WORKSPACE_CONSTANTS_VERSION,

    valid: validation.valid,

    errors: validation.errors,

    coordinateSystem: WORKSPACE_COORDINATE_SYSTEM,

    numericLimits: WORKSPACE_NUMERIC_LIMITS,

    utilities: Object.freeze({
      numericalValidation: true,

      vectorCalculations: true,

      lengthConversion: getLengthUnitFactors() !== null,

      angularConversion: true,

      transformValidation: true,

      previewGeometryValidation: true,

      previewBoundingBoxes: true,

      perspectiveCameraFit: true,

      orthographicCameraFit: true,

      viewportCoordinates: true,

      constructionPlanes: true,

      gridSnapping: true,

      previewSelection: true,

      previewMeasurements: true,

      resourceOwnershipRegistry: true,

      automaticUnknownResourceDisposal: false,
    }),

    verification: Object.freeze({
      existingRepositoryInspected: false,

      configurationContractVerified: false,

      constantsRuntimeVerified: false,

      threeJsRuntimeVerified: false,

      cameraControlsIntegrationVerified: false,

      workspaceStoreIntegrationVerified: false,

      reactThreeFiberLifecycleVerified: false,

      centralizedThemeIntegrationVerified: false,

      projectIntegrationVerified: false,

      kernelIntegrationVerified: false,

      productionBuildVerified: false,

      runtimeVerified: false,
    }),

    assumptions: Object.freeze([
      "Length unit factors represent millimeters per unit.",

      "Camera view directions use +Z as front.",

      "Preview object records use explicit selection flags.",

      "Workspace helper objects use userData.workspaceHelper.",

      "Resource ownership must be registered by every consumer.",

      "Camera fitting supports symmetric projection frustums.",

      "Preview bounds do not represent exact CAD geometry.",
    ]),

    restrictions: getWorkspaceOperationRestrictions(),
  });
}

/* =========================================================
 * 25. Default utilities registry
 * ======================================================= */

export const workspaceUtils = Object.freeze({
  version: WORKSPACE_UTILS_VERSION,

  numericLimits: WORKSPACE_NUMERIC_LIMITS,

  validation: Object.freeze({
    isFiniteNumber,
    isPositiveNumber,
    isNonNegativeNumber,
    isPositiveInteger,
    isNonNegativeInteger,
    isPlainObject,
    isValidIdentifier,
    normalizeIdentifier,
    normalizeFiniteNumber,
    parseFiniteNumber,
    clampNumber,
    roundNumber,
    approximatelyEqual,
  }),

  vectors: Object.freeze({
    isValidVector2,
    isValidVector3,
    toVector2,
    toVector3,
    toVector2Array,
    toVector3Array,
    toVector3Object,
    normalizeVector3,
    addVectors,
    subtractVectors,
    multiplyVector,
    calculateVectorLength,
    calculateDistance,
    calculateMidpoint,
    calculateDotProduct,
    calculateCrossProduct,
    calculateAngleBetweenVectors,
    getWorkspaceAxisVector,
  }),

  units: Object.freeze({
    getLengthUnitFactor,
    convertLength,
    toMillimeters,
    fromMillimeters,
    degreesToRadians,
    radiansToDegrees,
    convertAngle,
    normalizeAngleRadians,
    convertVectorLength,
  }),

  transforms: Object.freeze({
    isValidPosition,
    isValidRotation,
    isValidScale,
    normalizePosition,
    normalizeRotation,
    normalizeScale,
    normalizeQuaternion,
    createEulerRotation,
    rotationToQuaternion,
    quaternionToRotation,
    createIdentityTransform,
    validateWorkspaceTransform,
    normalizeWorkspaceTransform,
    transformsApproximatelyEqual,
  }),

  geometry: Object.freeze({
    isThreeObject,
    isThreeBufferGeometry,
    isThreeMaterial,
    isThreeTexture,
    validatePreviewGeometry,
    validatePreviewGeometryMetadata,
    createPreviewGeometryMetadata,
    classifyWorkspaceGeometry,
  }),

  boundingBoxes: Object.freeze({
    isValidBoundingBox,
    createBoundingBox,
    calculatePointsBoundingBox,
    calculateGeometryBoundingBox,
    calculateObjectBoundingBox,
    mergeBoundingBoxes,
    getBoundingBoxCorners,
    getBoundingBoxDimensions,
    getBoundingBoxCenter,
    getBoundingBoxDiagonal,
    getBoundingBoxRadius,
    getPreviewBoundingBoxMetadata,
  }),

  camera: Object.freeze({
    isSupportedWorkspaceCamera,
    getCameraViewDirection,
    getCameraViewUpVector,
    calculateCameraPosition,
    createCameraBasis,
    calculatePerspectiveCameraFit,
    calculateOrthographicCameraFit,
    calculateWorkspaceCameraFit,
    applyWorkspaceCameraFit,
  }),

  viewport: Object.freeze({
    calculateViewportAspect,
    normalizePointerCoordinates,
    projectWorldPointToViewport,
  }),

  constructionPlanes: Object.freeze({
    getConstructionPlaneNormal,
    getConstructionPlaneBasis,
    createConstructionPlane,
    projectPointToConstructionPlane,
    worldToPlaneCoordinates,
    planeToWorldCoordinates,
    intersectRayWithConstructionPlane,
  }),

  snapping: Object.freeze({
    snapNumberToIncrement,
    snapPositionToGrid,
    snapPointToConstructionGrid,
    snapRotationToIncrement,
    snapScaleToIncrement,
    calculateAdaptiveGridIncrement,
  }),

  selection: Object.freeze({
    isPreviewObjectSelectable,
    normalizeSelectionIds,
    createPreviewObjectIndex,
    sanitizePreviewSelection,
    resolvePreviewSelection,
    resolvePreviewIntersection,
  }),

  resources: Object.freeze({
    collectThreeResources,
    registerThreeResourceOwner,
    markThreeResourceAsExternal,
    getThreeResourceOwnership,
    releaseThreeResourceOwner,
    registerOwnedObjectResources,
  }),

  operations: Object.freeze({
    resolveWorkspaceToolState,
    canExecuteWorkspaceTool,
    resolveWorkspaceWorkerState,
    canExecuteWorkspaceWorkerOperation,
    getWorkspaceOperationRestrictions,
  }),

  measurements: Object.freeze({
    createPreviewDistanceMeasurement,
    createPreviewAngleMeasurement,
  }),

  formatting: Object.freeze({
    formatWorkspaceNumber,
    formatWorkspaceLength,
    formatWorkspaceAngle,
    formatWorkspaceVector,
  }),

  diagnostics: Object.freeze({
    validateWorkspaceUtils,
    getWorkspaceUtilsDiagnostics,
  }),
});

/* =========================================================
 * 26. Default export
 * ======================================================= */

export default workspaceUtils;

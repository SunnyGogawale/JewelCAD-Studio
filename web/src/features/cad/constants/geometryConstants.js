/**
 * JewelCAD Studio
 * Phase 6.2.2 - Geometry & Topology Constants
 *
 * Centralized immutable geometry and topology identifiers.
 *
 * Coordinate system:
 * - Right-handed
 * - Y-up
 * - Millimeters
 * - Radians
 *
 * Development mode: contract-only.
 *
 * No CAD kernel execution, native resource allocation,
 * geometry generation, topology generation, workspace
 * mutation, or persistence is permitted.
 */

import * as geometryConfig from "../config/geometryConfig.js";

/* =========================================================
 * 01. MODULE INFORMATION
 * ======================================================= */

export const GEOMETRY_CONSTANTS_VERSION = "1.0.0";

export const GEOMETRY_CONSTANTS_PHASE = "6.2.2";

export const GEOMETRY_CONSTANTS_CONTRACT_VERSION = 1;

export const GEOMETRY_CONSTANTS_MODE = "contract-only";

export const GEOMETRY_CONSTANTS_EXECUTION_ENABLED = false;

export const GEOMETRY_CONSTANTS_ACCEPTANCE_GRANTED = false;

/* =========================================================
 * 02. INTERNAL UTILITIES
 * ======================================================= */

function deepFreeze(value, visited = new WeakSet()) {
  if (value === null || typeof value !== "object" || visited.has(value)) {
    return value;
  }

  visited.add(value);

  for (const key of Reflect.ownKeys(value)) {
    const descriptor = Object.getOwnPropertyDescriptor(value, key);

    if (
      descriptor &&
      Object.prototype.hasOwnProperty.call(descriptor, "value")
    ) {
      deepFreeze(descriptor.value, visited);
    }
  }

  return Object.freeze(value);
}

function hasOwn(object, key) {
  return Object.prototype.hasOwnProperty.call(object, key);
}

function isPlainObject(value) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function readOwnDataProperty(object, key) {
  if (object === null || typeof object !== "object") {
    return undefined;
  }

  const descriptor = Object.getOwnPropertyDescriptor(object, key);

  return descriptor && hasOwn(descriptor, "value")
    ? descriptor.value
    : undefined;
}

function isSafeIdentifier(value) {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= 128 &&
    /^[A-Za-z0-9][A-Za-z0-9._:-]*$/.test(value) &&
    !["__proto__", "constructor", "prototype"].includes(value)
  );
}

const EMPTY_ARRAY = Object.freeze([]);

const MAXIMUM_ISSUES = 250;

const MAXIMUM_ENUM_ENTRIES = 256;

const MAXIMUM_DIAGNOSTIC_CHECKS = 250;

/* =========================================================
 * 03. COORDINATE CONSTANTS
 * ======================================================= */

export const GEOMETRY_COORDINATE_SYSTEM = deepFreeze({
  handedness: "right",
  upAxis: "Y",
  lengthUnit: "mm",
  angleUnit: "rad",
});

export const GEOMETRY_AXIS = deepFreeze({
  X: "X",
  Y: "Y",
  Z: "Z",
});

export const GEOMETRY_PLANE = deepFreeze({
  XY: "XY",
  XZ: "XZ",
  YZ: "YZ",
});

export const GEOMETRY_SPACE = deepFreeze({
  LOCAL: "local",
  WORLD: "world",
});

/* =========================================================
 * 04. GEOMETRY IDENTIFIERS
 * ======================================================= */

export const GEOMETRY_TYPE = deepFreeze({
  POINT: "point",
  CURVE: "curve",
  SURFACE: "surface",
  SOLID: "solid",
  COMPOUND: "compound",
});

/* =========================================================
 * 05. CURVE IDENTIFIERS
 * ======================================================= */

export const GEOMETRY_CURVE_TYPE = deepFreeze({
  LINE: "line",
  POLYLINE: "polyline",
  CIRCLE: "circle",
  ARC: "arc",
  ELLIPSE: "ellipse",
  SPLINE: "spline",
});

/* =========================================================
 * 06. SURFACE IDENTIFIERS
 * ======================================================= */

export const GEOMETRY_SURFACE_TYPE = deepFreeze({
  PLANE: "plane",
  CYLINDER: "cylinder",
  CONE: "cone",
  SPHERE: "sphere",
  TORUS: "torus",
  BSPLINE: "bspline",
});

/* =========================================================
 * 07. SOLID IDENTIFIERS
 * ======================================================= */

export const GEOMETRY_SOLID_TYPE = deepFreeze({
  BOX: "box",
  CYLINDER: "cylinder",
  CONE: "cone",
  SPHERE: "sphere",
  TORUS: "torus",
  FEATURE: "feature",
});

/* =========================================================
 * 08. PRIMITIVE IDENTIFIERS
 * ======================================================= */

export const GEOMETRY_PRIMITIVE_TYPE = deepFreeze({
  BOX: GEOMETRY_SOLID_TYPE.BOX,
  CYLINDER: GEOMETRY_SOLID_TYPE.CYLINDER,
  CONE: GEOMETRY_SOLID_TYPE.CONE,
  SPHERE: GEOMETRY_SOLID_TYPE.SPHERE,
  TORUS: GEOMETRY_SOLID_TYPE.TORUS,
});

/* =========================================================
 * 09. TOPOLOGY IDENTIFIERS
 * ======================================================= */

export const TOPOLOGY_TYPE = deepFreeze({
  VERTEX: "vertex",
  EDGE: "edge",
  WIRE: "wire",
  FACE: "face",
  SHELL: "shell",
  SOLID: "solid",
  COMPSOLID: "compsolid",
  COMPOUND: "compound",
});

/* =========================================================
 * 10. FEATURE IDENTIFIERS
 * ======================================================= */

export const GEOMETRY_FEATURE_TYPE = deepFreeze({
  PRIMITIVE: "primitive",
  EXTRUDE: "extrude",
  REVOLVE: "revolve",
  SWEEP: "sweep",
  LOFT: "loft",
  BOOLEAN: "boolean",
  FILLET: "fillet",
  CHAMFER: "chamfer",
  SHELL: "shell",
  OFFSET: "offset",
});

export const GEOMETRY_BOOLEAN_TYPE = deepFreeze({
  UNION: "union",
  SUBTRACT: "subtract",
  INTERSECT: "intersect",
});

/* =========================================================
 * 11. REPRESENTATION IDENTIFIERS
 * ======================================================= */

/**
 * Representation intent only.
 *
 * BREP and TESSELLATED do not imply that native geometry
 * or a mesh has been generated.
 */

export const GEOMETRY_REPRESENTATION_TYPE = deepFreeze({
  DESCRIPTOR: "descriptor",
  ANALYTIC: "analytic",
  BREP: "brep",
  TESSELLATED: "tessellated",
});

/* =========================================================
 * 12. GEOMETRY DESCRIPTOR STATUS
 * ======================================================= */

/**
 * Matches the previously delivered Phase 6.1
 * KERNEL_GEOMETRY_STATUS contract.
 */

export const GEOMETRY_STATUS = deepFreeze({
  DECLARED: "declared",
  UNVERIFIED: "unverified",
  INVALID: "invalid",
});

/**
 * Separate structural validation status.
 *
 * VALID does not mean that exact CAD geometry exists
 * or that native geometry has been validated.
 */

export const GEOMETRY_VALIDATION_STATUS = deepFreeze({
  VALID: "valid",
  INVALID: "invalid",
  BLOCKED: "blocked",
  STALE: "stale",
  UNVERIFIED: "unverified",
});

/* =========================================================
 * 13. GEOMETRY LIFECYCLE STATUS
 * ======================================================= */

/**
 * Proposed Phase 6.2 descriptor lifecycle.
 *
 * This is intentionally separate from:
 * - Kernel runtime lifecycle
 * - Native resource lifecycle
 * - GEOMETRY_STATUS
 *
 * Transitions describe detached descriptor intent only.
 */

export const GEOMETRY_LIFECYCLE_STATUS = deepFreeze({
  DRAFT: "draft",
  DECLARED: "declared",
  STRUCTURALLY_VALIDATED: "structurally-validated",
  INVALID: "invalid",
  STALE: "stale",
  ARCHIVED: "archived",
  DISPOSED: "disposed",
});

export const GEOMETRY_LIFECYCLE_TRANSITIONS = deepFreeze({
  [GEOMETRY_LIFECYCLE_STATUS.DRAFT]: [
    GEOMETRY_LIFECYCLE_STATUS.DECLARED,
    GEOMETRY_LIFECYCLE_STATUS.INVALID,
    GEOMETRY_LIFECYCLE_STATUS.DISPOSED,
  ],

  [GEOMETRY_LIFECYCLE_STATUS.DECLARED]: [
    GEOMETRY_LIFECYCLE_STATUS.STRUCTURALLY_VALIDATED,
    GEOMETRY_LIFECYCLE_STATUS.INVALID,
    GEOMETRY_LIFECYCLE_STATUS.STALE,
    GEOMETRY_LIFECYCLE_STATUS.ARCHIVED,
    GEOMETRY_LIFECYCLE_STATUS.DISPOSED,
  ],

  [GEOMETRY_LIFECYCLE_STATUS.STRUCTURALLY_VALIDATED]: [
    GEOMETRY_LIFECYCLE_STATUS.INVALID,
    GEOMETRY_LIFECYCLE_STATUS.STALE,
    GEOMETRY_LIFECYCLE_STATUS.ARCHIVED,
    GEOMETRY_LIFECYCLE_STATUS.DISPOSED,
  ],

  [GEOMETRY_LIFECYCLE_STATUS.INVALID]: [
    GEOMETRY_LIFECYCLE_STATUS.ARCHIVED,
    GEOMETRY_LIFECYCLE_STATUS.DISPOSED,
  ],

  [GEOMETRY_LIFECYCLE_STATUS.STALE]: [
    GEOMETRY_LIFECYCLE_STATUS.ARCHIVED,
    GEOMETRY_LIFECYCLE_STATUS.DISPOSED,
  ],

  [GEOMETRY_LIFECYCLE_STATUS.ARCHIVED]: [GEOMETRY_LIFECYCLE_STATUS.DISPOSED],

  [GEOMETRY_LIFECYCLE_STATUS.DISPOSED]: [],
});

/* =========================================================
 * 14. TOPOLOGY REFERENCE STATUS
 * ======================================================= */

export const TOPOLOGY_REFERENCE_STATUS = deepFreeze({
  DECLARED: "declared",
  UNRESOLVED: "unresolved",
  STRUCTURALLY_VALIDATED: "structurally-validated",
  INVALID: "invalid",
  STALE: "stale",
});

/* =========================================================
 * 15. TOPOLOGY RELATIONSHIP IDENTIFIERS
 * ======================================================= */

/**
 * Proposed descriptor-level relationships.
 *
 * These constants do not resolve native topology,
 * establish adjacency, or prove connectivity.
 */

export const TOPOLOGY_RELATIONSHIP_TYPE = deepFreeze({
  CONTAINS: "contains",
  CONTAINED_BY: "contained-by",

  PARENT_OF: "parent-of",
  CHILD_OF: "child-of",

  BOUNDS: "bounds",
  BOUNDED_BY: "bounded-by",

  ADJACENT_TO: "adjacent-to",
  CONNECTED_TO: "connected-to",

  REFERENCES: "references",
  REFERENCED_BY: "referenced-by",
});

export const TOPOLOGY_RELATIONSHIP_INVERSE = deepFreeze({
  [TOPOLOGY_RELATIONSHIP_TYPE.CONTAINS]:
    TOPOLOGY_RELATIONSHIP_TYPE.CONTAINED_BY,

  [TOPOLOGY_RELATIONSHIP_TYPE.CONTAINED_BY]:
    TOPOLOGY_RELATIONSHIP_TYPE.CONTAINS,

  [TOPOLOGY_RELATIONSHIP_TYPE.PARENT_OF]: TOPOLOGY_RELATIONSHIP_TYPE.CHILD_OF,

  [TOPOLOGY_RELATIONSHIP_TYPE.CHILD_OF]: TOPOLOGY_RELATIONSHIP_TYPE.PARENT_OF,

  [TOPOLOGY_RELATIONSHIP_TYPE.BOUNDS]: TOPOLOGY_RELATIONSHIP_TYPE.BOUNDED_BY,

  [TOPOLOGY_RELATIONSHIP_TYPE.BOUNDED_BY]: TOPOLOGY_RELATIONSHIP_TYPE.BOUNDS,

  [TOPOLOGY_RELATIONSHIP_TYPE.ADJACENT_TO]:
    TOPOLOGY_RELATIONSHIP_TYPE.ADJACENT_TO,

  [TOPOLOGY_RELATIONSHIP_TYPE.CONNECTED_TO]:
    TOPOLOGY_RELATIONSHIP_TYPE.CONNECTED_TO,

  [TOPOLOGY_RELATIONSHIP_TYPE.REFERENCES]:
    TOPOLOGY_RELATIONSHIP_TYPE.REFERENCED_BY,

  [TOPOLOGY_RELATIONSHIP_TYPE.REFERENCED_BY]:
    TOPOLOGY_RELATIONSHIP_TYPE.REFERENCES,
});

/* =========================================================
 * 16. ORIENTATION IDENTIFIERS
 * ======================================================= */

export const TOPOLOGY_ORIENTATION = deepFreeze({
  FORWARD: "forward",
  REVERSED: "reversed",
  INTERNAL: "internal",
  EXTERNAL: "external",
  UNKNOWN: "unknown",
});

export const GEOMETRY_CURVE_ORIENTATION = deepFreeze({
  CLOCKWISE: "clockwise",
  COUNTERCLOCKWISE: "counterclockwise",
  UNDEFINED: "undefined",
});

export const GEOMETRY_DIRECTION_TYPE = deepFreeze({
  POSITIVE: "positive",
  NEGATIVE: "negative",
  UNDEFINED: "undefined",
});

/**
 * Orientation identifiers are symbolic.
 * No OpenCascade enum mapping is authorized.
 */

export const TOPOLOGY_ORIENTATION_INVERSE = deepFreeze({
  [TOPOLOGY_ORIENTATION.FORWARD]: TOPOLOGY_ORIENTATION.REVERSED,

  [TOPOLOGY_ORIENTATION.REVERSED]: TOPOLOGY_ORIENTATION.FORWARD,

  [TOPOLOGY_ORIENTATION.INTERNAL]: null,

  [TOPOLOGY_ORIENTATION.EXTERNAL]: null,

  [TOPOLOGY_ORIENTATION.UNKNOWN]: null,
});

/* =========================================================
 * 17. GEOMETRY REFERENCE IDENTIFIERS
 * ======================================================= */

/**
 * Matches the previously delivered KERNEL_REFERENCE_TYPE
 * contract from Phase 6.1.
 */

export const GEOMETRY_REFERENCE_TYPE = deepFreeze({
  OBJECT: "object",
  SKETCH: "sketch",
  GEOMETRY: "geometry",
  TOPOLOGY: "topology",
  FEATURE: "feature",
});

export const GEOMETRY_REFERENCE_STATUS = deepFreeze({
  DECLARED: "declared",
  UNRESOLVED: "unresolved",
  STRUCTURALLY_VALIDATED: "structurally-validated",
  MISSING: "missing",
  STALE: "stale",
  INVALID: "invalid",
});

export const GEOMETRY_REFERENCE_SCOPE = deepFreeze({
  WORKSPACE: "workspace",
  GEOMETRY: "geometry",
  FEATURE: "feature",
});

/* =========================================================
 * 18. MEASUREMENT IDENTIFIERS
 * ======================================================= */

export const GEOMETRY_MEASUREMENT_TYPE = deepFreeze({
  LENGTH: "length",
  PERIMETER: "perimeter",
  AREA: "area",
  VOLUME: "volume",
  CENTROID: "centroid",
  DISTANCE: "distance",
  ANGLE: "angle",
});

export const GEOMETRY_MEASUREMENT_UNIT = deepFreeze({
  LENGTH: "mm",
  AREA: "mm2",
  VOLUME: "mm3",
  ANGLE: "rad",
});

export const GEOMETRY_MEASUREMENT_STATUS = deepFreeze({
  DECLARED: "declared",
  UNAVAILABLE: "unavailable",
  UNVERIFIED: "unverified",
  INVALID: "invalid",
  BLOCKED: "blocked",
});

export const GEOMETRY_MEASUREMENT_DEFINITIONS = deepFreeze({
  [GEOMETRY_MEASUREMENT_TYPE.LENGTH]: {
    unit: GEOMETRY_MEASUREMENT_UNIT.LENGTH,
    dimension: 1,
    valueType: "scalar",
    nonNegative: true,
    executionEnabled: false,
  },

  [GEOMETRY_MEASUREMENT_TYPE.PERIMETER]: {
    unit: GEOMETRY_MEASUREMENT_UNIT.LENGTH,
    dimension: 1,
    valueType: "scalar",
    nonNegative: true,
    executionEnabled: false,
  },

  [GEOMETRY_MEASUREMENT_TYPE.AREA]: {
    unit: GEOMETRY_MEASUREMENT_UNIT.AREA,
    dimension: 2,
    valueType: "scalar",
    nonNegative: true,
    executionEnabled: false,
  },

  [GEOMETRY_MEASUREMENT_TYPE.VOLUME]: {
    unit: GEOMETRY_MEASUREMENT_UNIT.VOLUME,
    dimension: 3,
    valueType: "scalar",
    nonNegative: true,
    executionEnabled: false,
  },

  [GEOMETRY_MEASUREMENT_TYPE.CENTROID]: {
    unit: GEOMETRY_MEASUREMENT_UNIT.LENGTH,
    dimension: 1,
    valueType: "vector3",
    nonNegative: false,
    executionEnabled: false,
  },

  [GEOMETRY_MEASUREMENT_TYPE.DISTANCE]: {
    unit: GEOMETRY_MEASUREMENT_UNIT.LENGTH,
    dimension: 1,
    valueType: "scalar",
    nonNegative: true,
    executionEnabled: false,
  },

  [GEOMETRY_MEASUREMENT_TYPE.ANGLE]: {
    unit: GEOMETRY_MEASUREMENT_UNIT.ANGLE,
    dimension: null,
    valueType: "scalar",
    nonNegative: null,
    executionEnabled: false,
  },
});

/* =========================================================
 * 19. BOUNDING BOX IDENTIFIERS
 * ======================================================= */

export const GEOMETRY_BOUNDS_TYPE = deepFreeze({
  AXIS_ALIGNED: "axis-aligned",
  ORIENTED: "oriented",
});

export const GEOMETRY_BOUNDS_STATUS = deepFreeze({
  DECLARED: "declared",
  EMPTY: "empty",
  DEGENERATE: "degenerate",
  UNVERIFIED: "unverified",
  INVALID: "invalid",
  BLOCKED: "blocked",
});

/* =========================================================
 * 20. GEOMETRY DIMENSIONS
 * ======================================================= */

export const GEOMETRY_DIMENSION = deepFreeze({
  ZERO: 0,
  ONE: 1,
  TWO: 2,
  THREE: 3,
  MIXED: null,
});

export const GEOMETRY_TYPE_DIMENSIONS = deepFreeze({
  [GEOMETRY_TYPE.POINT]: GEOMETRY_DIMENSION.ZERO,

  [GEOMETRY_TYPE.CURVE]: GEOMETRY_DIMENSION.ONE,

  [GEOMETRY_TYPE.SURFACE]: GEOMETRY_DIMENSION.TWO,

  [GEOMETRY_TYPE.SOLID]: GEOMETRY_DIMENSION.THREE,

  [GEOMETRY_TYPE.COMPOUND]: GEOMETRY_DIMENSION.MIXED,
});

export const TOPOLOGY_TYPE_DIMENSIONS = deepFreeze({
  [TOPOLOGY_TYPE.VERTEX]: GEOMETRY_DIMENSION.ZERO,

  [TOPOLOGY_TYPE.EDGE]: GEOMETRY_DIMENSION.ONE,

  [TOPOLOGY_TYPE.WIRE]: GEOMETRY_DIMENSION.ONE,

  [TOPOLOGY_TYPE.FACE]: GEOMETRY_DIMENSION.TWO,

  [TOPOLOGY_TYPE.SHELL]: GEOMETRY_DIMENSION.TWO,

  [TOPOLOGY_TYPE.SOLID]: GEOMETRY_DIMENSION.THREE,

  [TOPOLOGY_TYPE.COMPSOLID]: GEOMETRY_DIMENSION.THREE,

  [TOPOLOGY_TYPE.COMPOUND]: GEOMETRY_DIMENSION.MIXED,
});

/* =========================================================
 * 21. VALIDATION CODES
 * ======================================================= */

/**
 * Geometry-specific validation namespace.
 *
 * Shared code values do not imply identical report
 * schemas across geometry and kernel modules.
 */

export const GEOMETRY_VALIDATION_CODE = deepFreeze({
  OK: "OK",

  INVALID_TYPE: "INVALID_TYPE",
  INVALID_FIELD: "INVALID_FIELD",
  INVALID_IDENTIFIER: "INVALID_IDENTIFIER",
  INVALID_VERSION: "INVALID_VERSION",
  INVALID_COORDINATES: "INVALID_COORDINATES",
  INVALID_NUMBER: "INVALID_NUMBER",
  INVALID_RANGE: "INVALID_RANGE",
  INVALID_LENGTH: "INVALID_LENGTH",
  INVALID_RADIUS: "INVALID_RADIUS",
  INVALID_ANGLE: "INVALID_ANGLE",
  INVALID_VECTOR: "INVALID_VECTOR",
  INVALID_DIRECTION: "INVALID_DIRECTION",
  INVALID_TOLERANCE: "INVALID_TOLERANCE",

  INVALID_GEOMETRY: "INVALID_GEOMETRY",
  INVALID_GEOMETRY_TYPE: "INVALID_GEOMETRY_TYPE",
  INVALID_CURVE: "INVALID_CURVE",
  INVALID_SURFACE: "INVALID_SURFACE",
  INVALID_SOLID: "INVALID_SOLID",
  INVALID_PRIMITIVE: "INVALID_PRIMITIVE",
  INVALID_FEATURE: "INVALID_FEATURE",
  INVALID_TOPOLOGY: "INVALID_TOPOLOGY",
  INVALID_TOPOLOGY_TYPE: "INVALID_TOPOLOGY_TYPE",
  INVALID_REPRESENTATION: "INVALID_REPRESENTATION",
  INVALID_RELATIONSHIP: "INVALID_RELATIONSHIP",
  INVALID_ORIENTATION: "INVALID_ORIENTATION",

  INVALID_STATUS: "INVALID_STATUS",
  INVALID_TRANSITION: "INVALID_TRANSITION",
  INVALID_REFERENCE: "INVALID_REFERENCE",
  INVALID_REVISION: "INVALID_REVISION",
  INVALID_DEPENDENCY: "INVALID_DEPENDENCY",
  INVALID_BOUNDS: "INVALID_BOUNDS",
  INVALID_MEASUREMENT: "INVALID_MEASUREMENT",
  INVALID_RESOURCE_BUDGET: "INVALID_RESOURCE_BUDGET",
  INVALID_RESTRICTION: "INVALID_RESTRICTION",

  MISSING_FIELD: "MISSING_FIELD",
  MISSING_EXPORT: "MISSING_EXPORT",
  MISSING_REFERENCE: "MISSING_REFERENCE",
  MISSING_GEOMETRY: "MISSING_GEOMETRY",
  MISSING_TOPOLOGY: "MISSING_TOPOLOGY",

  DUPLICATE_IDENTIFIER: "DUPLICATE_IDENTIFIER",
  DUPLICATE_REFERENCE: "DUPLICATE_REFERENCE",
  DUPLICATE_RELATIONSHIP: "DUPLICATE_RELATIONSHIP",

  UNSUPPORTED_FIELD: "UNSUPPORTED_FIELD",
  UNSUPPORTED_CAPABILITY: "UNSUPPORTED_CAPABILITY",
  UNSUPPORTED_GEOMETRY: "UNSUPPORTED_GEOMETRY",
  UNSUPPORTED_TOPOLOGY: "UNSUPPORTED_TOPOLOGY",
  UNSUPPORTED_OPERATION: "UNSUPPORTED_OPERATION",

  SELF_DEPENDENCY: "SELF_DEPENDENCY",
  CYCLIC_DEPENDENCY: "CYCLIC_DEPENDENCY",
  DEPENDENCY_DEPTH_EXCEEDED: "DEPENDENCY_DEPTH_EXCEEDED",

  STALE_REVISION: "STALE_REVISION",
  WORKSPACE_MISMATCH: "WORKSPACE_MISMATCH",
  OWNER_MISMATCH: "OWNER_MISMATCH",
  RESOURCE_LIMIT_EXCEEDED: "RESOURCE_LIMIT_EXCEEDED",

  NON_SERIALIZABLE: "NON_SERIALIZABLE",
  CONTRACT_MISMATCH: "CONTRACT_MISMATCH",
  EXECUTION_DISABLED: "EXECUTION_DISABLED",
  INTEGRATION_UNVERIFIED: "INTEGRATION_UNVERIFIED",
  ACCEPTANCE_PENDING: "ACCEPTANCE_PENDING",
});

/* =========================================================
 * 22. DIAGNOSTIC IDENTIFIERS
 * ======================================================= */

export const GEOMETRY_DIAGNOSTIC_CODE = deepFreeze({
  CONSTANTS_VALID: "CONSTANTS_VALID",
  CONSTANTS_INVALID: "CONSTANTS_INVALID",

  CONFIGURATION_COMPATIBLE: "CONFIGURATION_COMPATIBLE",
  CONFIGURATION_MISMATCH: "CONFIGURATION_MISMATCH",

  CONTRACT_VERSION_MATCH: "CONTRACT_VERSION_MATCH",
  CONTRACT_VERSION_MISMATCH: "CONTRACT_VERSION_MISMATCH",

  COORDINATES_COMPATIBLE: "COORDINATES_COMPATIBLE",
  COORDINATES_MISMATCH: "COORDINATES_MISMATCH",

  IDENTIFIER_COVERAGE_COMPLETE: "IDENTIFIER_COVERAGE_COMPLETE",

  IDENTIFIER_COVERAGE_INCOMPLETE: "IDENTIFIER_COVERAGE_INCOMPLETE",

  DUPLICATE_IDENTIFIERS: "DUPLICATE_IDENTIFIERS",

  RESTRICTIONS_PRESERVED: "RESTRICTIONS_PRESERVED",
  RESTRICTIONS_VIOLATED: "RESTRICTIONS_VIOLATED",

  LIFECYCLE_VALID: "LIFECYCLE_VALID",
  LIFECYCLE_INVALID: "LIFECYCLE_INVALID",

  SELF_CHECKS_PASSED: "SELF_CHECKS_PASSED",
  SELF_CHECKS_FAILED: "SELF_CHECKS_FAILED",
  SELF_CHECKS_SKIPPED: "SELF_CHECKS_SKIPPED",

  UPSTREAM_UNVERIFIED: "UPSTREAM_UNVERIFIED",
  REPOSITORY_UNVERIFIED: "REPOSITORY_UNVERIFIED",
  INTEGRATION_UNVERIFIED: "INTEGRATION_UNVERIFIED",
  RUNTIME_BLOCKED: "RUNTIME_BLOCKED",
  ACCEPTANCE_PENDING: "ACCEPTANCE_PENDING",
});

export const GEOMETRY_DIAGNOSTIC_STATUS = deepFreeze({
  PASSED: "passed",
  FAILED: "failed",
  UNVERIFIED: "unverified",
  BLOCKED: "blocked",
  SKIPPED: "skipped",
});

export const GEOMETRY_DIAGNOSTIC_SEVERITY = deepFreeze({
  INFO: "info",
  WARNING: "warning",
  ERROR: "error",
  CRITICAL: "critical",
});

/* =========================================================
 * 23. CONSTANT GROUP IDENTIFIERS
 * ======================================================= */

export const GEOMETRY_CONSTANT_GROUP = deepFreeze({
  AXIS: "axis",
  PLANE: "plane",
  SPACE: "space",
  GEOMETRY: "geometry",
  CURVE: "curve",
  SURFACE: "surface",
  SOLID: "solid",
  PRIMITIVE: "primitive",
  TOPOLOGY: "topology",
  FEATURE: "feature",
  BOOLEAN: "boolean",
  REPRESENTATION: "representation",
  GEOMETRY_STATUS: "geometry-status",
  VALIDATION_STATUS: "validation-status",
  LIFECYCLE_STATUS: "lifecycle-status",
  TOPOLOGY_STATUS: "topology-status",
  RELATIONSHIP: "relationship",
  ORIENTATION: "orientation",
  CURVE_ORIENTATION: "curve-orientation",
  DIRECTION: "direction",
  REFERENCE: "reference",
  REFERENCE_STATUS: "reference-status",
  REFERENCE_SCOPE: "reference-scope",
  MEASUREMENT: "measurement",
  MEASUREMENT_UNIT: "measurement-unit",
  MEASUREMENT_STATUS: "measurement-status",
  BOUNDS: "bounds",
  BOUNDS_STATUS: "bounds-status",
  VALIDATION_CODE: "validation-code",
  DIAGNOSTIC_CODE: "diagnostic-code",
  DIAGNOSTIC_STATUS: "diagnostic-status",
  DIAGNOSTIC_SEVERITY: "diagnostic-severity",
});

export const GEOMETRY_CONSTANT_GROUPS = deepFreeze({
  [GEOMETRY_CONSTANT_GROUP.AXIS]: GEOMETRY_AXIS,

  [GEOMETRY_CONSTANT_GROUP.PLANE]: GEOMETRY_PLANE,

  [GEOMETRY_CONSTANT_GROUP.SPACE]: GEOMETRY_SPACE,

  [GEOMETRY_CONSTANT_GROUP.GEOMETRY]: GEOMETRY_TYPE,

  [GEOMETRY_CONSTANT_GROUP.CURVE]: GEOMETRY_CURVE_TYPE,

  [GEOMETRY_CONSTANT_GROUP.SURFACE]: GEOMETRY_SURFACE_TYPE,

  [GEOMETRY_CONSTANT_GROUP.SOLID]: GEOMETRY_SOLID_TYPE,

  [GEOMETRY_CONSTANT_GROUP.PRIMITIVE]: GEOMETRY_PRIMITIVE_TYPE,

  [GEOMETRY_CONSTANT_GROUP.TOPOLOGY]: TOPOLOGY_TYPE,

  [GEOMETRY_CONSTANT_GROUP.FEATURE]: GEOMETRY_FEATURE_TYPE,

  [GEOMETRY_CONSTANT_GROUP.BOOLEAN]: GEOMETRY_BOOLEAN_TYPE,

  [GEOMETRY_CONSTANT_GROUP.REPRESENTATION]: GEOMETRY_REPRESENTATION_TYPE,

  [GEOMETRY_CONSTANT_GROUP.GEOMETRY_STATUS]: GEOMETRY_STATUS,

  [GEOMETRY_CONSTANT_GROUP.VALIDATION_STATUS]: GEOMETRY_VALIDATION_STATUS,

  [GEOMETRY_CONSTANT_GROUP.LIFECYCLE_STATUS]: GEOMETRY_LIFECYCLE_STATUS,

  [GEOMETRY_CONSTANT_GROUP.TOPOLOGY_STATUS]: TOPOLOGY_REFERENCE_STATUS,

  [GEOMETRY_CONSTANT_GROUP.RELATIONSHIP]: TOPOLOGY_RELATIONSHIP_TYPE,

  [GEOMETRY_CONSTANT_GROUP.ORIENTATION]: TOPOLOGY_ORIENTATION,

  [GEOMETRY_CONSTANT_GROUP.CURVE_ORIENTATION]: GEOMETRY_CURVE_ORIENTATION,

  [GEOMETRY_CONSTANT_GROUP.DIRECTION]: GEOMETRY_DIRECTION_TYPE,

  [GEOMETRY_CONSTANT_GROUP.REFERENCE]: GEOMETRY_REFERENCE_TYPE,

  [GEOMETRY_CONSTANT_GROUP.REFERENCE_STATUS]: GEOMETRY_REFERENCE_STATUS,

  [GEOMETRY_CONSTANT_GROUP.REFERENCE_SCOPE]: GEOMETRY_REFERENCE_SCOPE,

  [GEOMETRY_CONSTANT_GROUP.MEASUREMENT]: GEOMETRY_MEASUREMENT_TYPE,

  [GEOMETRY_CONSTANT_GROUP.MEASUREMENT_UNIT]: GEOMETRY_MEASUREMENT_UNIT,

  [GEOMETRY_CONSTANT_GROUP.MEASUREMENT_STATUS]: GEOMETRY_MEASUREMENT_STATUS,

  [GEOMETRY_CONSTANT_GROUP.BOUNDS]: GEOMETRY_BOUNDS_TYPE,

  [GEOMETRY_CONSTANT_GROUP.BOUNDS_STATUS]: GEOMETRY_BOUNDS_STATUS,

  [GEOMETRY_CONSTANT_GROUP.VALIDATION_CODE]: GEOMETRY_VALIDATION_CODE,

  [GEOMETRY_CONSTANT_GROUP.DIAGNOSTIC_CODE]: GEOMETRY_DIAGNOSTIC_CODE,

  [GEOMETRY_CONSTANT_GROUP.DIAGNOSTIC_STATUS]: GEOMETRY_DIAGNOSTIC_STATUS,

  [GEOMETRY_CONSTANT_GROUP.DIAGNOSTIC_SEVERITY]: GEOMETRY_DIAGNOSTIC_SEVERITY,
});

/* =========================================================
 * 24. IMMUTABLE LOOKUP INDEXES
 * ======================================================= */

const GROUP_VALUES = Object.create(null);

const GROUP_IDENTIFIER_KEYS = Object.create(null);

for (const [group, constants] of Object.entries(GEOMETRY_CONSTANT_GROUPS)) {
  GROUP_VALUES[group] = Object.freeze(Object.values(constants));

  const identifierKeys = Object.create(null);

  for (const [key, identifier] of Object.entries(constants)) {
    /**
     * Do not silently overwrite an existing identifier.
     * Duplicate identifiers become ambiguous and cannot
     * be resolved through the reverse lookup.
     */

    identifierKeys[identifier] = hasOwn(identifierKeys, identifier)
      ? null
      : key;
  }

  GROUP_IDENTIFIER_KEYS[group] = Object.freeze(identifierKeys);
}

Object.freeze(GROUP_VALUES);

Object.freeze(GROUP_IDENTIFIER_KEYS);

/* =========================================================
 * 25. EXECUTION RESTRICTIONS
 * ======================================================= */

/**
 * Independent minimum restriction manifest.
 *
 * All configured upstream restriction fields are also
 * checked to ensure their values remain false.
 */

export const GEOMETRY_CONSTANTS_RESTRICTIONS = deepFreeze({
  kernelInitialization: false,
  kernelExecution: false,
  openCascadeInitialization: false,
  openCascadeExecution: false,
  wasmCompilation: false,
  wasmInstantiation: false,
  wasmExecution: false,
  geometryWorkerCreation: false,
  geometryWorkerExecution: false,
  nativeHandleAllocation: false,
  nativeHandleRelease: false,
  nativeResourceAllocation: false,
  nativeResourceRelease: false,
  runtimeSessionCreation: false,
  exactCadModeling: false,
  geometryGeneration: false,
  topologyGeneration: false,
  featureExecution: false,
  booleanExecution: false,
  tessellationExecution: false,
  geometryMaterialization: false,
  topologyMaterialization: false,
  geometryRegistryMutation: false,
  topologyRegistryMutation: false,
  workspaceMutation: false,
  zustandMutation: false,
  commandExecution: false,
  transactionExecution: false,
  historyRecording: false,
  undoExecution: false,
  redoExecution: false,
  geometryMeasurementExecution: false,
  boundsComputationExecution: false,
  persistentTopologyNaming: false,
  recoveryExecution: false,
  automaticRetry: false,
  geometryExport: false,
  manufacturingValidation: false,
  projectPersistence: false,
  projectIntegration: false,
  backendIntegration: false,
  runtimeAuthorization: false,
  technicalAcceptance: false,
});

/* =========================================================
 * 26. ACCEPTANCE GATES
 * ======================================================= */

export const GEOMETRY_CONSTANTS_ACCEPTANCE_GATES = deepFreeze({
  phase3DeferredSteps: 5,

  phase4TechnicalAcceptanceGranted: false,

  phase4ExactCadFeasibilityVerified: false,

  phase5TechnicalAcceptanceGranted: false,

  phase5CommandDiagnosticsComplete: false,

  phase5WorkspaceIntegrationVerified: false,

  phase61PreliminaryAuditFindings: 12,

  phase61RepositoryVerified: false,

  phase61IntegrationVerified: false,

  phase61TechnicalAcceptanceGranted: false,

  phase62ContractDevelopmentAuthorized: true,

  phase62RepositoryVerified: false,

  phase62IntegrationVerified: false,

  phase62RuntimeVerified: false,

  phase62TechnicalAcceptanceGranted: false,

  executionAuthorized: false,

  technicalAcceptanceGranted: false,
});

/* =========================================================
 * 27. SAFE CONSTANT ACCESSORS
 * ======================================================= */

export function getGeometryConstantGroups() {
  return GEOMETRY_CONSTANT_GROUPS;
}

export function getGeometryConstantGroup(group) {
  if (typeof group !== "string" || !hasOwn(GEOMETRY_CONSTANT_GROUPS, group)) {
    return null;
  }

  return GEOMETRY_CONSTANT_GROUPS[group];
}

export function getGeometryConstant(group, key) {
  const constants = getGeometryConstantGroup(group);

  if (
    constants === null ||
    typeof key !== "string" ||
    !hasOwn(constants, key)
  ) {
    return null;
  }

  return constants[key];
}

export function getGeometryConstantValues(group) {
  if (typeof group !== "string" || !hasOwn(GROUP_VALUES, group)) {
    return EMPTY_ARRAY;
  }

  return GROUP_VALUES[group];
}

export function getGeometryConstantKey(group, identifier) {
  if (
    typeof group !== "string" ||
    typeof identifier !== "string" ||
    !hasOwn(GROUP_IDENTIFIER_KEYS, group)
  ) {
    return null;
  }

  const index = GROUP_IDENTIFIER_KEYS[group];

  return hasOwn(index, identifier) ? index[identifier] : null;
}

export function isGeometryConstantIdentifier(group, identifier) {
  return getGeometryConstantKey(group, identifier) !== null;
}

/* =========================================================
 * 28. IDENTIFIER PREDICATES
 * ======================================================= */

export function isGeometryType(value) {
  return isGeometryConstantIdentifier("geometry", value);
}

export function isGeometryCurveType(value) {
  return isGeometryConstantIdentifier("curve", value);
}

export function isGeometrySurfaceType(value) {
  return isGeometryConstantIdentifier("surface", value);
}

export function isGeometrySolidType(value) {
  return isGeometryConstantIdentifier("solid", value);
}

export function isGeometryPrimitiveType(value) {
  return isGeometryConstantIdentifier("primitive", value);
}

export function isTopologyType(value) {
  return isGeometryConstantIdentifier("topology", value);
}

export function isGeometryFeatureType(value) {
  return isGeometryConstantIdentifier("feature", value);
}

export function isGeometryBooleanType(value) {
  return isGeometryConstantIdentifier("boolean", value);
}

export function isGeometryRepresentationType(value) {
  return isGeometryConstantIdentifier("representation", value);
}

export function isGeometryStatus(value) {
  return isGeometryConstantIdentifier("geometry-status", value);
}

export function isGeometryLifecycleStatus(value) {
  return isGeometryConstantIdentifier("lifecycle-status", value);
}

export function isTopologyReferenceStatus(value) {
  return isGeometryConstantIdentifier("topology-status", value);
}

export function isTopologyRelationshipType(value) {
  return isGeometryConstantIdentifier("relationship", value);
}

export function isTopologyOrientation(value) {
  return isGeometryConstantIdentifier("orientation", value);
}

export function isGeometryReferenceType(value) {
  return isGeometryConstantIdentifier("reference", value);
}

export function isGeometryReferenceStatus(value) {
  return isGeometryConstantIdentifier("reference-status", value);
}

export function isGeometryMeasurementType(value) {
  return isGeometryConstantIdentifier("measurement", value);
}

export function isGeometryBoundsType(value) {
  return isGeometryConstantIdentifier("bounds", value);
}

export function isGeometryValidationCode(value) {
  return isGeometryConstantIdentifier("validation-code", value);
}

export function isGeometryDiagnosticCode(value) {
  return isGeometryConstantIdentifier("diagnostic-code", value);
}

/* =========================================================
 * 29. DIMENSION ACCESSORS
 * ======================================================= */

export function getGeometryTypeDimension(type) {
  if (!isGeometryType(type)) {
    return undefined;
  }

  return GEOMETRY_TYPE_DIMENSIONS[type];
}

export function getTopologyTypeDimension(type) {
  if (!isTopologyType(type)) {
    return undefined;
  }

  return TOPOLOGY_TYPE_DIMENSIONS[type];
}

/* =========================================================
 * 30. LIFECYCLE ACCESSORS
 * ======================================================= */

export function getGeometryLifecycleTransitions(status) {
  if (!isGeometryLifecycleStatus(status)) {
    return EMPTY_ARRAY;
  }

  return GEOMETRY_LIFECYCLE_TRANSITIONS[status];
}

export function canTransitionGeometryLifecycle(currentStatus, nextStatus) {
  return (
    isGeometryLifecycleStatus(currentStatus) &&
    isGeometryLifecycleStatus(nextStatus) &&
    getGeometryLifecycleTransitions(currentStatus).includes(nextStatus)
  );
}

export function isTerminalGeometryLifecycleStatus(status) {
  return (
    isGeometryLifecycleStatus(status) &&
    getGeometryLifecycleTransitions(status).length === 0
  );
}

/* =========================================================
 * 31. TOPOLOGY RELATIONSHIP ACCESSORS
 * ======================================================= */

export function getInverseTopologyRelationship(type) {
  if (!isTopologyRelationshipType(type)) {
    return null;
  }

  return TOPOLOGY_RELATIONSHIP_INVERSE[type];
}

export function isSymmetricTopologyRelationship(type) {
  return (
    isTopologyRelationshipType(type) &&
    getInverseTopologyRelationship(type) === type
  );
}

export function getInverseTopologyOrientation(type) {
  if (!isTopologyOrientation(type)) {
    return null;
  }

  return TOPOLOGY_ORIENTATION_INVERSE[type];
}

/* =========================================================
 * 32. MEASUREMENT ACCESSORS
 * ======================================================= */

export function getGeometryMeasurementDefinition(type) {
  if (!isGeometryMeasurementType(type)) {
    return null;
  }

  return GEOMETRY_MEASUREMENT_DEFINITIONS[type];
}

export function getGeometryMeasurementUnit(type) {
  return getGeometryMeasurementDefinition(type)?.unit ?? null;
}

/* =========================================================
 * 33. EXECUTION STATUS ACCESSORS
 * ======================================================= */

export function isGeometryConstantExecutable() {
  return false;
}

export function isGeometryConstantsExecutionEnabled() {
  return false;
}

export function isGeometryConstantsAcceptanceGranted() {
  return false;
}

export function getGeometryConstantsRestrictions() {
  return GEOMETRY_CONSTANTS_RESTRICTIONS;
}

export function getGeometryConstantsAcceptanceGates() {
  return GEOMETRY_CONSTANTS_ACCEPTANCE_GATES;
}

export function getGeometryConstantsExecutionStatus() {
  return deepFreeze({
    mode: GEOMETRY_CONSTANTS_MODE,

    executionEnabled: false,

    executionAuthorized: false,

    kernelInitializationEnabled: false,

    nativeAllocationEnabled: false,

    geometryGenerationEnabled: false,

    topologyGenerationEnabled: false,

    lifecycleMutationEnabled: false,

    workspaceMutationEnabled: false,

    measurementExecutionEnabled: false,

    runtimeVerified: false,

    technicalAcceptanceGranted: false,
  });
}

/* =========================================================
 * 34. VALIDATION REPORT UTILITIES
 * ======================================================= */

const CODE = GEOMETRY_VALIDATION_CODE;

const DIAGNOSTIC = GEOMETRY_DIAGNOSTIC_CODE;

const STATUS = GEOMETRY_DIAGNOSTIC_STATUS;

function createIssue(code, path, message) {
  return deepFreeze({
    code,
    path,
    message,
    severity: "error",
  });
}

function createIssueCollector() {
  const issues = [];

  let issueCount = 0;

  return {
    add(code, path, message) {
      issueCount += 1;

      if (issues.length < MAXIMUM_ISSUES) {
        issues.push(createIssue(code, path, message));
      }
    },

    append(report) {
      for (const issue of report.issues) {
        this.add(issue.code, issue.path, issue.message);
      }

      issueCount += Math.max(0, report.issueCount - report.issues.length);
    },

    report() {
      return deepFreeze({
        version: GEOMETRY_CONSTANTS_VERSION,

        phase: GEOMETRY_CONSTANTS_PHASE,

        contractVersion: GEOMETRY_CONSTANTS_CONTRACT_VERSION,

        mode: GEOMETRY_CONSTANTS_MODE,

        valid: issueCount === 0,

        code:
          issueCount === 0 ? CODE.OK : (issues[0]?.code ?? CODE.INVALID_TYPE),

        issueCount,

        issues: [...issues],

        issuesTruncated: issueCount > issues.length,

        executionEnabled: false,

        executionAuthorized: false,

        geometryGenerated: false,

        topologyGenerated: false,

        workspaceMutated: false,

        runtimeVerified: false,

        technicalAcceptanceGranted: false,
      });
    },
  };
}

export class GeometryConstantsError extends Error {
  constructor(report) {
    super("Geometry constants validation failed.");

    this.name = "GeometryConstantsError";

    this.code = report.code;

    this.report = report;
  }
}

/* =========================================================
 * 35. CONSTANT ENUM VALIDATION
 * ======================================================= */

/**
 * Duplicate identifiers are prohibited within a group.
 *
 * Cross-group reuse is intentional:
 * geometry:solid and topology:solid are distinct
 * namespaced identifiers.
 *
 * This validator handles ordinary application objects,
 * not adversarial JavaScript proxies.
 */

export function validateGeometryConstantEnum(constants) {
  const collector = createIssueCollector();

  if (!isPlainObject(constants)) {
    collector.add(
      CODE.INVALID_TYPE,
      "constants",
      "Constant enumeration must be a plain data object.",
    );

    return collector.report();
  }

  const keys = Reflect.ownKeys(constants);

  if (keys.length === 0 || keys.length > MAXIMUM_ENUM_ENTRIES) {
    collector.add(
      CODE.RESOURCE_LIMIT_EXCEEDED,
      "constants",
      "Constant enumeration has an invalid entry count.",
    );

    return collector.report();
  }

  const identifiers = new Set();

  for (const key of keys) {
    if (
      typeof key !== "string" ||
      key.length > 128 ||
      !/^[A-Z][A-Z0-9_]*$/.test(key)
    ) {
      collector.add(
        CODE.INVALID_IDENTIFIER,
        "constants",
        "Constant key must be an uppercase identifier.",
      );

      continue;
    }

    const descriptor = Object.getOwnPropertyDescriptor(constants, key);

    if (!descriptor || !descriptor.enumerable || !hasOwn(descriptor, "value")) {
      collector.add(
        CODE.INVALID_FIELD,
        `constants.${key}`,
        "Constant must be an enumerable data property.",
      );

      continue;
    }

    const identifier = descriptor.value;

    if (!isSafeIdentifier(identifier)) {
      collector.add(
        CODE.INVALID_IDENTIFIER,
        `constants.${key}`,
        "Constant contains an invalid identifier.",
      );

      continue;
    }

    if (identifiers.has(identifier)) {
      collector.add(
        CODE.DUPLICATE_IDENTIFIER,
        `constants.${key}`,
        "Duplicate identifier within constant group.",
      );

      continue;
    }

    identifiers.add(identifier);
  }

  return collector.report();
}

/* =========================================================
 * 36. IDENTIFIER VALIDATION
 * ======================================================= */

export function validateGeometryConstantIdentifier(group, identifier) {
  const collector = createIssueCollector();

  if (getGeometryConstantGroup(group) === null) {
    collector.add(CODE.INVALID_TYPE, "group", "Unknown constant group.");
  } else if (!isGeometryConstantIdentifier(group, identifier)) {
    collector.add(
      CODE.INVALID_IDENTIFIER,
      "identifier",
      "Identifier is unknown or ambiguous.",
    );
  }

  return collector.report();
}

/* =========================================================
 * 37. LIFECYCLE CONTRACT VALIDATION
 * ======================================================= */

export function validateGeometryLifecycleTransition(currentStatus, nextStatus) {
  const collector = createIssueCollector();

  if (
    !isGeometryLifecycleStatus(currentStatus) ||
    !isGeometryLifecycleStatus(nextStatus)
  ) {
    collector.add(
      CODE.INVALID_STATUS,
      "lifecycle",
      "Unknown geometry lifecycle status.",
    );
  } else if (!canTransitionGeometryLifecycle(currentStatus, nextStatus)) {
    collector.add(
      CODE.INVALID_TRANSITION,
      "lifecycle",
      "Requested descriptor transition is not permitted.",
    );
  }

  return collector.report();
}

export function validateGeometryLifecycleConstants() {
  const collector = createIssueCollector();

  const statuses = Object.values(GEOMETRY_LIFECYCLE_STATUS);

  for (const status of statuses) {
    if (!hasOwn(GEOMETRY_LIFECYCLE_TRANSITIONS, status)) {
      collector.add(
        CODE.MISSING_FIELD,
        "lifecycle",
        "Lifecycle transition definition is missing.",
      );

      continue;
    }

    const transitions = GEOMETRY_LIFECYCLE_TRANSITIONS[status];

    if (
      !Array.isArray(transitions) ||
      new Set(transitions).size !== transitions.length
    ) {
      collector.add(
        CODE.INVALID_TRANSITION,
        "lifecycle",
        "Lifecycle transition collection is invalid.",
      );

      continue;
    }

    for (const nextStatus of transitions) {
      if (!statuses.includes(nextStatus) || nextStatus === status) {
        collector.add(
          CODE.INVALID_TRANSITION,
          "lifecycle",
          "Unknown or self-referencing lifecycle transition.",
        );
      }
    }
  }

  for (const status of Object.keys(GEOMETRY_LIFECYCLE_TRANSITIONS)) {
    if (!statuses.includes(status)) {
      collector.add(
        CODE.INVALID_STATUS,
        "lifecycle",
        "Unexpected lifecycle transition definition.",
      );
    }
  }

  // Verify that the proposed lifecycle is acyclic.

  const visiting = new Set();

  const visited = new Set();

  function visit(status) {
    if (visiting.has(status)) {
      return false;
    }

    if (visited.has(status)) {
      return true;
    }

    visiting.add(status);

    for (const nextStatus of GEOMETRY_LIFECYCLE_TRANSITIONS[status] ??
      EMPTY_ARRAY) {
      if (!statuses.includes(nextStatus) || !visit(nextStatus)) {
        return false;
      }
    }

    visiting.delete(status);

    visited.add(status);

    return true;
  }

  if (!statuses.every(visit)) {
    collector.add(
      CODE.CYCLIC_DEPENDENCY,
      "lifecycle",
      "Lifecycle transitions contain an invalid cycle.",
    );
  }

  if (!isTerminalGeometryLifecycleStatus(GEOMETRY_LIFECYCLE_STATUS.DISPOSED)) {
    collector.add(
      CODE.INVALID_TRANSITION,
      "lifecycle.disposed",
      "Disposed descriptor status must be terminal.",
    );
  }

  return collector.report();
}

/* =========================================================
 * 38. TOPOLOGY RELATIONSHIP VALIDATION
 * ======================================================= */

export function validateTopologyRelationshipConstants() {
  const collector = createIssueCollector();

  for (const relationship of Object.values(TOPOLOGY_RELATIONSHIP_TYPE)) {
    const inverse = getInverseTopologyRelationship(relationship);

    if (
      !isTopologyRelationshipType(inverse) ||
      getInverseTopologyRelationship(inverse) !== relationship
    ) {
      collector.add(
        CODE.INVALID_RELATIONSHIP,
        "topology.relationships",
        "Relationship inverse contract is inconsistent.",
      );
    }
  }

  for (const relationship of Object.keys(TOPOLOGY_RELATIONSHIP_INVERSE)) {
    if (!isTopologyRelationshipType(relationship)) {
      collector.add(
        CODE.INVALID_RELATIONSHIP,
        "topology.relationships",
        "Unexpected relationship inverse definition.",
      );
    }
  }

  return collector.report();
}

/* =========================================================
 * 39. CONSTANT GROUP COMPATIBILITY
 * ======================================================= */

function matchesIdentifierCollection(expected, actual) {
  if (
    !Array.isArray(expected) ||
    !Array.isArray(actual) ||
    actual.length > MAXIMUM_ENUM_ENTRIES ||
    expected.length !== actual.length
  ) {
    return false;
  }

  const values = [];

  for (let index = 0; index < actual.length; index += 1) {
    const descriptor = Object.getOwnPropertyDescriptor(actual, String(index));

    if (
      !descriptor ||
      !hasOwn(descriptor, "value") ||
      !isSafeIdentifier(descriptor.value)
    ) {
      return false;
    }

    values.push(descriptor.value);
  }

  return (
    new Set(values).size === values.length &&
    expected.every((value) => values.includes(value))
  );
}

const CONFIGURATION_COVERAGE_MANIFEST = deepFreeze([
  {
    group: "geometry",
    exportName: "GEOMETRY_SUPPORTED_TYPES",
  },
  {
    group: "curve",
    exportName: "GEOMETRY_SUPPORTED_CURVE_TYPES",
  },
  {
    group: "surface",
    exportName: "GEOMETRY_SUPPORTED_SURFACE_TYPES",
  },
  {
    group: "solid",
    exportName: "GEOMETRY_SUPPORTED_SOLID_TYPES",
  },
  {
    group: "primitive",
    exportName: "GEOMETRY_SUPPORTED_PRIMITIVES",
  },
  {
    group: "topology",
    exportName: "GEOMETRY_SUPPORTED_TOPOLOGY_TYPES",
  },
  {
    group: "feature",
    exportName: "GEOMETRY_SUPPORTED_FEATURE_TYPES",
  },
  {
    group: "representation",
    exportName: "GEOMETRY_SUPPORTED_REPRESENTATIONS",
  },
]);

export function inspectGeometryConstantCoverage() {
  const comparisons = CONFIGURATION_COVERAGE_MANIFEST.map(
    ({ group, exportName }) => {
      const expected = getGeometryConstantValues(group);

      const actual = geometryConfig[exportName];

      return {
        group,

        exportName,

        expectedCount: expected.length,

        actualCount: Array.isArray(actual) ? actual.length : 0,

        compatible: matchesIdentifierCollection(expected, actual),
      };
    },
  );

  const configuredBounds = readOwnDataProperty(
    geometryConfig.GEOMETRY_BOUNDS_CONFIG,
    "supportedTypes",
  );

  comparisons.push({
    group: "bounds",

    exportName: "GEOMETRY_BOUNDS_CONFIG.supportedTypes",

    expectedCount: Object.values(GEOMETRY_BOUNDS_TYPE).length,

    actualCount: Array.isArray(configuredBounds) ? configuredBounds.length : 0,

    compatible: matchesIdentifierCollection(
      Object.values(GEOMETRY_BOUNDS_TYPE),
      configuredBounds,
    ),
  });

  const configuredMetrics = readOwnDataProperty(
    geometryConfig.GEOMETRY_METRICS_CONFIG,
    "supportedMetrics",
  );

  comparisons.push({
    group: "measurement",

    exportName: "GEOMETRY_METRICS_CONFIG.supportedMetrics",

    expectedCount: Object.values(GEOMETRY_MEASUREMENT_TYPE).length,

    actualCount: Array.isArray(configuredMetrics)
      ? configuredMetrics.length
      : 0,

    compatible: matchesIdentifierCollection(
      Object.values(GEOMETRY_MEASUREMENT_TYPE),
      configuredMetrics,
    ),
  });

  return deepFreeze({
    comparisons,

    totalGroups: comparisons.length,

    compatibleGroups: comparisons.filter((item) => item.compatible).length,

    compatible: comparisons.every((item) => item.compatible),

    integrationVerified: false,

    runtimeVerified: false,

    executionAuthorized: false,

    technicalAcceptanceGranted: false,
  });
}

/* =========================================================
 * 40. REQUIRED CONFIGURATION EXPORTS
 * ======================================================= */

export const GEOMETRY_CONSTANTS_REQUIRED_EXPORTS = deepFreeze([
  "GEOMETRY_CONFIG_VERSION",
  "GEOMETRY_CONTRACT_VERSION",
  "GEOMETRY_CONFIG_MODE",
  "GEOMETRY_COORDINATES",
  "GEOMETRY_SUPPORTED_TYPES",
  "GEOMETRY_SUPPORTED_CURVE_TYPES",
  "GEOMETRY_SUPPORTED_SURFACE_TYPES",
  "GEOMETRY_SUPPORTED_SOLID_TYPES",
  "GEOMETRY_SUPPORTED_PRIMITIVES",
  "GEOMETRY_SUPPORTED_TOPOLOGY_TYPES",
  "GEOMETRY_SUPPORTED_FEATURE_TYPES",
  "GEOMETRY_SUPPORTED_REPRESENTATIONS",
  "GEOMETRY_TYPE_CONFIG",
  "GEOMETRY_TOPOLOGY_CONFIG",
  "GEOMETRY_TOPOLOGY_COMPATIBILITY",
  "GEOMETRY_BOUNDS_CONFIG",
  "GEOMETRY_METRICS_CONFIG",
  "GEOMETRY_RESTRICTIONS",
  "GEOMETRY_ACCEPTANCE_GATES",
  "GEOMETRY_CONFIG_VALIDATION_CODE",
  "GEOMETRY_CONFIG_DIAGNOSTIC_STATUS",
  "GEOMETRY_CONFIG_DIAGNOSTIC_SEVERITY",
  "validateGeometryConfig",
  "validateGeometryRestrictions",
  "validateGeometryConfigCompatibility",
  "inspectGeometryTypeCoverage",
]);

export function inspectGeometryConstantsDependencies() {
  const missingExports = GEOMETRY_CONSTANTS_REQUIRED_EXPORTS.filter(
    (name) => !hasOwn(geometryConfig, name),
  );

  const requiredFunctions = [
    "validateGeometryConfig",
    "validateGeometryRestrictions",
    "validateGeometryConfigCompatibility",
    "inspectGeometryTypeCoverage",
  ];

  const incompatibleExports = requiredFunctions.filter(
    (name) => typeof geometryConfig[name] !== "function",
  );

  return deepFreeze({
    module: "geometryConfig",

    moduleLoaded: true,

    requiredExportCount: GEOMETRY_CONSTANTS_REQUIRED_EXPORTS.length,

    missingExports,

    incompatibleExports,

    requiredExportsAvailable:
      missingExports.length === 0 && incompatibleExports.length === 0,

    sourceContractInspected: false,

    upstreamSideEffectsAudited: false,

    semanticCompatibilityVerified: false,

    repositoryVerified: false,

    integrationVerified: false,

    executionAuthorized: false,
  });
}

/* =========================================================
 * 41. COORDINATE COMPATIBILITY
 * ======================================================= */

export function validateGeometryConstantsCoordinates() {
  const collector = createIssueCollector();

  const coordinates = geometryConfig.GEOMETRY_COORDINATES;

  if (!isPlainObject(coordinates)) {
    collector.add(
      CODE.INVALID_COORDINATES,
      "coordinates",
      "Upstream coordinate contract is unavailable.",
    );

    return collector.report();
  }

  const expectedKeys = Object.keys(GEOMETRY_COORDINATE_SYSTEM);

  const actualKeys = Reflect.ownKeys(coordinates);

  if (actualKeys.length !== expectedKeys.length) {
    collector.add(
      CODE.INVALID_COORDINATES,
      "coordinates",
      "Coordinate field count is incompatible.",
    );
  }

  for (const key of expectedKeys) {
    if (
      readOwnDataProperty(coordinates, key) !== GEOMETRY_COORDINATE_SYSTEM[key]
    ) {
      collector.add(
        CODE.INVALID_COORDINATES,
        `coordinates.${key}`,
        "Coordinate convention mismatch.",
      );
    }
  }

  return collector.report();
}

/* =========================================================
 * 42. DIMENSION COMPATIBILITY
 * ======================================================= */

export function validateGeometryDimensionCompatibility() {
  const collector = createIssueCollector();

  for (const [type, dimension] of Object.entries(GEOMETRY_TYPE_DIMENSIONS)) {
    const definition = readOwnDataProperty(
      geometryConfig.GEOMETRY_TYPE_CONFIG,
      type,
    );

    if (readOwnDataProperty(definition, "dimension") !== dimension) {
      collector.add(
        CODE.CONTRACT_MISMATCH,
        `geometryTypes.${type}`,
        "Geometry dimension differs from configuration.",
      );
    }
  }

  for (const [type, dimension] of Object.entries(TOPOLOGY_TYPE_DIMENSIONS)) {
    const definition = readOwnDataProperty(
      geometryConfig.GEOMETRY_TOPOLOGY_CONFIG,
      type,
    );

    if (readOwnDataProperty(definition, "dimension") !== dimension) {
      collector.add(
        CODE.CONTRACT_MISMATCH,
        `topologyTypes.${type}`,
        "Topology dimension differs from configuration.",
      );
    }
  }

  return collector.report();
}

/* =========================================================
 * 43. TOPOLOGY COMPATIBILITY INSPECTION
 * ======================================================= */

export function validateGeometryTopologyCompatibility() {
  const collector = createIssueCollector();

  const compatibility = geometryConfig.GEOMETRY_TOPOLOGY_COMPATIBILITY;

  if (!isPlainObject(compatibility)) {
    collector.add(
      CODE.INVALID_TYPE,
      "topologyCompatibility",
      "Topology compatibility configuration is missing.",
    );

    return collector.report();
  }

  for (const type of Object.values(GEOMETRY_TYPE)) {
    const allowedTypes = readOwnDataProperty(compatibility, type);

    if (
      !Array.isArray(allowedTypes) ||
      allowedTypes.length === 0 ||
      allowedTypes.length > Object.values(TOPOLOGY_TYPE).length
    ) {
      collector.add(
        CODE.INVALID_TOPOLOGY,
        `topologyCompatibility.${type}`,
        "Topology compatibility collection is invalid.",
      );

      continue;
    }

    const identifiers = new Set();

    for (let index = 0; index < allowedTypes.length; index += 1) {
      const topologyType = readOwnDataProperty(allowedTypes, String(index));

      if (!isTopologyType(topologyType)) {
        collector.add(
          CODE.INVALID_TOPOLOGY_TYPE,
          `topologyCompatibility.${type}`,
          "Unknown topology identifier.",
        );

        continue;
      }

      if (identifiers.has(topologyType)) {
        collector.add(
          CODE.DUPLICATE_IDENTIFIER,
          `topologyCompatibility.${type}`,
          "Duplicate topology compatibility identifier.",
        );
      }

      identifiers.add(topologyType);

      const geometryDimension = getGeometryTypeDimension(type);

      const topologyDimension = getTopologyTypeDimension(topologyType);

      if (
        geometryDimension !== null &&
        (topologyDimension === null || topologyDimension > geometryDimension)
      ) {
        collector.add(
          CODE.CONTRACT_MISMATCH,
          `topologyCompatibility.${type}`,
          "Topology dimension exceeds geometry dimension.",
        );
      }
    }
  }

  for (const key of Reflect.ownKeys(compatibility)) {
    if (!isGeometryType(key)) {
      collector.add(
        CODE.INVALID_GEOMETRY_TYPE,
        "topologyCompatibility",
        "Unexpected geometry compatibility group.",
      );
    }
  }

  return collector.report();
}

/* =========================================================
 * 44. MEASUREMENT COMPATIBILITY
 * ======================================================= */

export function validateGeometryMeasurementCompatibility() {
  const collector = createIssueCollector();

  const units = readOwnDataProperty(
    geometryConfig.GEOMETRY_METRICS_CONFIG,
    "units",
  );

  for (const [type, definition] of Object.entries(
    GEOMETRY_MEASUREMENT_DEFINITIONS,
  )) {
    if (readOwnDataProperty(units, type) !== definition.unit) {
      collector.add(
        CODE.CONTRACT_MISMATCH,
        `measurements.${type}`,
        "Measurement unit differs from configuration.",
      );
    }

    if (definition.executionEnabled !== false) {
      collector.add(
        CODE.INVALID_RESTRICTION,
        `measurements.${type}`,
        "Measurement execution must remain disabled.",
      );
    }
  }

  return collector.report();
}

/* =========================================================
 * 45. RESTRICTION COMPATIBILITY
 * ======================================================= */

export function validateGeometryConstantsRestrictions() {
  const collector = createIssueCollector();

  const upstream = geometryConfig.GEOMETRY_RESTRICTIONS;

  const requiredKeys = [
    "kernelInitialization",
    "kernelExecution",
    "openCascadeExecution",
    "wasmExecution",
    "geometryWorkerExecution",
    "nativeHandleAllocation",
    "exactCadModeling",
    "geometryGeneration",
    "topologyGeneration",
    "workspaceMutation",
    "zustandMutation",
    "geometryExport",
    "manufacturingValidation",
    "projectPersistence",
    "projectIntegration",
    "backendIntegration",
    "technicalAcceptance",
    "runtimeAuthorization",
  ];

  if (!isPlainObject(upstream)) {
    collector.add(
      CODE.INVALID_RESTRICTION,
      "restrictions",
      "Upstream restriction manifest is unavailable.",
    );

    return collector.report();
  }

  for (const key of requiredKeys) {
    if (readOwnDataProperty(upstream, key) !== false) {
      collector.add(
        CODE.INVALID_RESTRICTION,
        `restrictions.${key}`,
        "Mandatory upstream restriction is missing or enabled.",
      );
    }
  }

  for (const key of Reflect.ownKeys(upstream)) {
    if (
      typeof key !== "string" ||
      !isSafeIdentifier(key) ||
      readOwnDataProperty(upstream, key) !== false
    ) {
      collector.add(
        CODE.INVALID_RESTRICTION,
        "restrictions",
        "Upstream restriction manifest contains an unsafe entry.",
      );
    }
  }

  for (const value of Object.values(GEOMETRY_CONSTANTS_RESTRICTIONS)) {
    if (value !== false) {
      collector.add(
        CODE.INVALID_RESTRICTION,
        "restrictions",
        "Local execution restriction has been enabled.",
      );
    }
  }

  return collector.report();
}

/* =========================================================
 * 46. ACCEPTANCE GATE COMPATIBILITY
 * ======================================================= */

export function validateGeometryConstantsAcceptanceGates() {
  const collector = createIssueCollector();

  const upstream = geometryConfig.GEOMETRY_ACCEPTANCE_GATES;

  if (!isPlainObject(upstream)) {
    collector.add(
      CODE.ACCEPTANCE_PENDING,
      "acceptanceGates",
      "Upstream acceptance gate contract is unavailable.",
    );

    return collector.report();
  }

  for (const [key, expected] of Object.entries(
    GEOMETRY_CONSTANTS_ACCEPTANCE_GATES,
  )) {
    if (readOwnDataProperty(upstream, key) !== expected) {
      collector.add(
        CODE.CONTRACT_MISMATCH,
        `acceptanceGates.${key}`,
        "Previous technical acceptance gate differs from the required contract.",
      );
    }
  }

  return collector.report();
}

/* =========================================================
 * 47. VALIDATION CODE COMPATIBILITY
 * ======================================================= */

export function validateGeometryValidationCodeCompatibility() {
  const collector = createIssueCollector();

  const upstream = geometryConfig.GEOMETRY_CONFIG_VALIDATION_CODE;

  if (!isPlainObject(upstream)) {
    collector.add(
      CODE.CONTRACT_MISMATCH,
      "validationCodes",
      "Upstream validation code enumeration is unavailable.",
    );

    return collector.report();
  }

  for (const key of Reflect.ownKeys(upstream)) {
    const value = readOwnDataProperty(upstream, key);

    if (
      typeof key !== "string" ||
      !hasOwn(GEOMETRY_VALIDATION_CODE, key) ||
      GEOMETRY_VALIDATION_CODE[key] !== value
    ) {
      collector.add(
        CODE.CONTRACT_MISMATCH,
        "validationCodes",
        "Upstream validation code is missing or incompatible.",
      );
    }
  }

  return collector.report();
}

/* =========================================================
 * 48. COMPLETE LOCAL CONSTANT VALIDATION
 * ======================================================= */

export function validateGeometryConstants() {
  const collector = createIssueCollector();

  collector.append(validateGeometryConstantEnum(GEOMETRY_CONSTANT_GROUP));

  for (const [group, constants] of Object.entries(GEOMETRY_CONSTANT_GROUPS)) {
    const report = validateGeometryConstantEnum(constants);

    if (!report.valid) {
      for (const issue of report.issues) {
        collector.add(issue.code, `${group}.${issue.path}`, issue.message);
      }

      if (report.issuesTruncated) {
        collector.add(
          CODE.RESOURCE_LIMIT_EXCEEDED,
          group,
          "Constant validation issue collection was truncated.",
        );
      }
    }

    if (!Object.isFrozen(constants)) {
      collector.add(
        CODE.INVALID_FIELD,
        group,
        "Constant group must be immutable.",
      );
    }
  }

  for (const group of Object.values(GEOMETRY_CONSTANT_GROUP)) {
    if (!hasOwn(GEOMETRY_CONSTANT_GROUPS, group)) {
      collector.add(
        CODE.MISSING_FIELD,
        "constantGroups",
        "Required constant group is missing.",
      );
    }
  }

  collector.append(validateGeometryLifecycleConstants());

  collector.append(validateTopologyRelationshipConstants());

  for (const primitive of Object.values(GEOMETRY_PRIMITIVE_TYPE)) {
    if (!isGeometrySolidType(primitive)) {
      collector.add(
        CODE.INVALID_PRIMITIVE,
        "primitives",
        "Primitive identifier is not a supported solid type.",
      );
    }
  }

  for (const value of Object.values(GEOMETRY_CONSTANTS_RESTRICTIONS)) {
    if (value !== false) {
      collector.add(
        CODE.INVALID_RESTRICTION,
        "restrictions",
        "Local execution restriction must remain false.",
      );
    }
  }

  return collector.report();
}

export function assertGeometryConstants() {
  const report = validateGeometryConstants();

  if (!report.valid) {
    throw new GeometryConstantsError(report);
  }

  return GEOMETRY_CONSTANT_GROUPS;
}

/* =========================================================
 * 49. CONFIGURATION COMPATIBILITY VALIDATION
 * ======================================================= */

/**
 * Structural configuration compatibility is separate
 * from full repository integration acceptance.
 */

export function validateGeometryConstantsConfigCompatibility() {
  const collector = createIssueCollector();

  const dependencies = inspectGeometryConstantsDependencies();

  if (!dependencies.requiredExportsAvailable) {
    collector.add(
      CODE.MISSING_EXPORT,
      "dependencies.geometryConfig",
      "Required configuration exports are missing or incompatible.",
    );
  }

  if (
    geometryConfig.GEOMETRY_CONTRACT_VERSION !==
    GEOMETRY_CONSTANTS_CONTRACT_VERSION
  ) {
    collector.add(
      CODE.INVALID_VERSION,
      "contractVersion",
      "Geometry configuration contract version mismatch.",
    );
  }

  if (geometryConfig.GEOMETRY_CONFIG_MODE !== GEOMETRY_CONSTANTS_MODE) {
    collector.add(
      CODE.CONTRACT_MISMATCH,
      "mode",
      "Geometry configuration must remain contract-only.",
    );
  }

  const coverage = inspectGeometryConstantCoverage();

  for (const comparison of coverage.comparisons) {
    if (!comparison.compatible) {
      collector.add(
        CODE.CONTRACT_MISMATCH,
        `coverage.${comparison.group}`,
        "Constant identifiers differ from configuration.",
      );
    }
  }

  const reports = [
    validateGeometryConstantsCoordinates(),

    validateGeometryDimensionCompatibility(),

    validateGeometryTopologyCompatibility(),

    validateGeometryMeasurementCompatibility(),

    validateGeometryConstantsRestrictions(),

    validateGeometryConstantsAcceptanceGates(),

    validateGeometryValidationCodeCompatibility(),
  ];

  for (const report of reports) {
    collector.append(report);
  }

  return collector.report();
}

/* =========================================================
 * 50. FULL INTEGRATION COMPATIBILITY
 * ======================================================= */

export function validateGeometryConstantsCompatibility() {
  const collector = createIssueCollector();

  collector.append(validateGeometryConstants());

  collector.append(validateGeometryConstantsConfigCompatibility());

  /**
   * Structural success must never grant technical
   * acceptance or authorize native CAD execution.
   */

  collector.add(
    CODE.INTEGRATION_UNVERIFIED,
    "integration",
    "Actual repository and Phase 6.1 integration contracts remain unverified.",
  );

  return collector.report();
}

/* =========================================================
 * 51. DIAGNOSTIC REPORT HELPERS
 * ======================================================= */

function createDiagnosticCheck(id, code, status, message, severity = "info") {
  return deepFreeze({
    id,
    code,
    status,
    message,
    severity,
  });
}

function createBooleanCheck(
  id,
  passed,
  successCode,
  failureCode,
  successMessage,
  failureMessage,
  failureSeverity = "error",
) {
  return createDiagnosticCheck(
    id,

    passed ? successCode : failureCode,

    passed ? STATUS.PASSED : STATUS.FAILED,

    passed ? successMessage : failureMessage,

    passed ? "info" : failureSeverity,
  );
}

function createDiagnosticStatistics(checks) {
  return deepFreeze({
    totalChecks: checks.length,

    passedChecks: checks.filter((check) => check.status === STATUS.PASSED)
      .length,

    failedChecks: checks.filter((check) => check.status === STATUS.FAILED)
      .length,

    unverifiedChecks: checks.filter(
      (check) => check.status === STATUS.UNVERIFIED,
    ).length,

    blockedChecks: checks.filter((check) => check.status === STATUS.BLOCKED)
      .length,

    skippedChecks: checks.filter((check) => check.status === STATUS.SKIPPED)
      .length,
  });
}

/* =========================================================
 * 52. STRUCTURAL SELF-CHECKS
 * ======================================================= */

export function runGeometryConstantsSelfChecks() {
  const checks = [];

  function check(id, callback) {
    if (checks.length >= MAXIMUM_DIAGNOSTIC_CHECKS) {
      return;
    }

    let passed = false;

    try {
      passed = callback() === true;
    } catch {
      passed = false;
    }

    checks.push(
      createBooleanCheck(
        id,

        passed,

        DIAGNOSTIC.SELF_CHECKS_PASSED,

        DIAGNOSTIC.SELF_CHECKS_FAILED,

        "Structural self-check passed.",

        "Structural self-check failed.",
      ),
    );
  }

  // Module contracts.

  check("local-constants-valid", () => validateGeometryConstants().valid);

  check("contract-version", () => GEOMETRY_CONSTANTS_CONTRACT_VERSION === 1);

  check(
    "contract-only-mode",
    () => GEOMETRY_CONSTANTS_MODE === "contract-only",
  );

  check("constant-groups-frozen", () =>
    Object.isFrozen(GEOMETRY_CONSTANT_GROUPS),
  );

  check("nested-constants-frozen", () => Object.isFrozen(GEOMETRY_TYPE));

  check(
    "group-count",
    () => Object.keys(GEOMETRY_CONSTANT_GROUPS).length === 32,
  );

  // Geometry identifiers.

  check("geometry-count", () => Object.values(GEOMETRY_TYPE).length === 5);

  check("curve-count", () => Object.values(GEOMETRY_CURVE_TYPE).length === 6);

  check(
    "surface-count",
    () => Object.values(GEOMETRY_SURFACE_TYPE).length === 6,
  );

  check("solid-count", () => Object.values(GEOMETRY_SOLID_TYPE).length === 6);

  check(
    "primitive-count",
    () => Object.values(GEOMETRY_PRIMITIVE_TYPE).length === 5,
  );

  check("topology-count", () => Object.values(TOPOLOGY_TYPE).length === 8);

  check(
    "feature-count",
    () => Object.values(GEOMETRY_FEATURE_TYPE).length === 10,
  );

  check(
    "representation-count",
    () => Object.values(GEOMETRY_REPRESENTATION_TYPE).length === 4,
  );

  check(
    "boolean-count",
    () => Object.values(GEOMETRY_BOOLEAN_TYPE).length === 3,
  );

  check(
    "geometry-status-count",
    () => Object.values(GEOMETRY_STATUS).length === 3,
  );

  check(
    "reference-count",
    () => Object.values(GEOMETRY_REFERENCE_TYPE).length === 5,
  );

  check(
    "measurement-count",
    () => Object.values(GEOMETRY_MEASUREMENT_TYPE).length === 7,
  );

  check("bounds-count", () => Object.values(GEOMETRY_BOUNDS_TYPE).length === 2);

  // Identifier validation.

  check("solid-identifier-valid", () => isGeometryType("solid"));

  check("unknown-geometry-rejected", () => !isGeometryType("unknown"));

  check("unknown-topology-rejected", () => !isTopologyType("unknown"));

  check(
    "primitive-feature-rejected",
    () => !isGeometryPrimitiveType("feature"),
  );

  check("feature-solid-recognized", () => isGeometrySolidType("feature"));

  check(
    "duplicate-identifiers-rejected",
    () =>
      !validateGeometryConstantEnum({
        FIRST: "duplicate",
        SECOND: "duplicate",
      }).valid,
  );

  check(
    "cross-group-reuse-valid",
    () => isGeometryType("solid") && isTopologyType("solid"),
  );

  check(
    "invalid-enum-key-rejected",
    () =>
      !validateGeometryConstantEnum({
        invalidKey: "valid",
      }).valid,
  );

  check(
    "invalid-enum-value-rejected",
    () =>
      !validateGeometryConstantEnum({
        VALID_KEY: 123,
      }).valid,
  );

  check("empty-enum-rejected", () => !validateGeometryConstantEnum({}).valid);

  check(
    "reserved-identifier-rejected",
    () =>
      !validateGeometryConstantEnum({
        RESERVED: "constructor",
      }).valid,
  );

  check("accessor-not-invoked", () => {
    let invoked = false;

    const candidate = {};

    Object.defineProperty(candidate, "VALUE", {
      enumerable: true,

      get() {
        invoked = true;

        return "value";
      },
    });

    return !validateGeometryConstantEnum(candidate).valid && invoked === false;
  });

  // Safe accessors.

  check(
    "constant-accessor",
    () => getGeometryConstant("geometry", "POINT") === "point",
  );

  check(
    "reverse-constant-accessor",
    () => getGeometryConstantKey("geometry", "point") === "POINT",
  );

  check(
    "unknown-group-safe",
    () => getGeometryConstantGroup("unknown") === null,
  );

  check(
    "prototype-group-safe",
    () => getGeometryConstantGroup("__proto__") === null,
  );

  check(
    "prototype-key-safe",
    () => getGeometryConstant("geometry", "constructor") === null,
  );

  check(
    "unknown-identifier-safe",
    () => getGeometryConstantKey("geometry", "unknown") === null,
  );

  check("constant-values-frozen", () =>
    Object.isFrozen(getGeometryConstantValues("geometry")),
  );

  // Coordinate and dimension contracts.

  check(
    "right-handed",
    () => GEOMETRY_COORDINATE_SYSTEM.handedness === "right",
  );

  check("y-up", () => GEOMETRY_COORDINATE_SYSTEM.upAxis === "Y");

  check("millimeters", () => GEOMETRY_COORDINATE_SYSTEM.lengthUnit === "mm");

  check("radians", () => GEOMETRY_COORDINATE_SYSTEM.angleUnit === "rad");

  check("point-dimension", () => getGeometryTypeDimension("point") === 0);

  check("solid-dimension", () => getGeometryTypeDimension("solid") === 3);

  check(
    "compound-dimension",
    () => getGeometryTypeDimension("compound") === null,
  );

  check(
    "unknown-dimension",
    () => getGeometryTypeDimension("unknown") === undefined,
  );

  check("face-dimension", () => getTopologyTypeDimension("face") === 2);

  // Lifecycle contracts.

  check("lifecycle-valid", () => validateGeometryLifecycleConstants().valid);

  check("draft-declared-transition", () =>
    canTransitionGeometryLifecycle("draft", "declared"),
  );

  check("declared-validated-transition", () =>
    canTransitionGeometryLifecycle("declared", "structurally-validated"),
  );

  check(
    "self-transition-rejected",
    () => !canTransitionGeometryLifecycle("declared", "declared"),
  );

  check("disposed-terminal", () =>
    isTerminalGeometryLifecycleStatus("disposed"),
  );

  check(
    "disposed-reactivation-rejected",
    () => !canTransitionGeometryLifecycle("disposed", "declared"),
  );

  check(
    "unknown-lifecycle-rejected",
    () => !validateGeometryLifecycleTransition("unknown", "declared").valid,
  );

  // Topology relationship contracts.

  check(
    "relationships-valid",
    () => validateTopologyRelationshipConstants().valid,
  );

  check(
    "contains-inverse",
    () => getInverseTopologyRelationship("contains") === "contained-by",
  );

  check("adjacency-symmetric", () =>
    isSymmetricTopologyRelationship("adjacent-to"),
  );

  check(
    "containment-not-symmetric",
    () => !isSymmetricTopologyRelationship("contains"),
  );

  check(
    "forward-reversed-orientation",
    () => getInverseTopologyOrientation("forward") === "reversed",
  );

  check(
    "unknown-orientation-safe",
    () => getInverseTopologyOrientation("unknown") === null,
  );

  // Measurement contracts.

  check("length-unit", () => getGeometryMeasurementUnit("length") === "mm");

  check("area-unit", () => getGeometryMeasurementUnit("area") === "mm2");

  check("volume-unit", () => getGeometryMeasurementUnit("volume") === "mm3");

  check("angle-unit", () => getGeometryMeasurementUnit("angle") === "rad");

  check(
    "centroid-vector",
    () => getGeometryMeasurementDefinition("centroid")?.valueType === "vector3",
  );

  check(
    "unknown-measurement-safe",
    () => getGeometryMeasurementDefinition("unknown") === null,
  );

  // Configuration compatibility.

  check(
    "required-exports-available",
    () => inspectGeometryConstantsDependencies().requiredExportsAvailable,
  );

  check(
    "configuration-coordinate-compatibility",
    () => validateGeometryConstantsCoordinates().valid,
  );

  check(
    "configuration-type-coverage",
    () => inspectGeometryConstantCoverage().compatible,
  );

  check(
    "configuration-dimensions-compatible",
    () => validateGeometryDimensionCompatibility().valid,
  );

  check(
    "configuration-topology-compatible",
    () => validateGeometryTopologyCompatibility().valid,
  );

  check(
    "configuration-measurements-compatible",
    () => validateGeometryMeasurementCompatibility().valid,
  );

  check(
    "configuration-restrictions-compatible",
    () => validateGeometryConstantsRestrictions().valid,
  );

  check(
    "configuration-acceptance-compatible",
    () => validateGeometryConstantsAcceptanceGates().valid,
  );

  check(
    "configuration-validation-codes-compatible",
    () => validateGeometryValidationCodeCompatibility().valid,
  );

  check(
    "configuration-compatible",
    () => validateGeometryConstantsConfigCompatibility().valid,
  );

  // Execution restrictions and previous gates.

  check("all-local-restrictions-disabled", () =>
    Object.values(GEOMETRY_CONSTANTS_RESTRICTIONS).every(
      (value) => value === false,
    ),
  );

  check("execution-disabled", () => !isGeometryConstantsExecutionEnabled());

  check(
    "constant-execution-disabled",
    () => !isGeometryConstantExecutable("solid"),
  );

  check("acceptance-disabled", () => !isGeometryConstantsAcceptanceGranted());

  check(
    "phase3-deferred-steps-preserved",
    () => GEOMETRY_CONSTANTS_ACCEPTANCE_GATES.phase3DeferredSteps === 5,
  );

  check(
    "phase4-acceptance-preserved",
    () =>
      GEOMETRY_CONSTANTS_ACCEPTANCE_GATES.phase4TechnicalAcceptanceGranted ===
      false,
  );

  check(
    "phase5-acceptance-preserved",
    () =>
      GEOMETRY_CONSTANTS_ACCEPTANCE_GATES.phase5TechnicalAcceptanceGranted ===
      false,
  );

  check(
    "phase61-findings-preserved",
    () =>
      GEOMETRY_CONSTANTS_ACCEPTANCE_GATES.phase61PreliminaryAuditFindings ===
      12,
  );

  check(
    "phase61-acceptance-preserved",
    () =>
      GEOMETRY_CONSTANTS_ACCEPTANCE_GATES.phase61TechnicalAcceptanceGranted ===
      false,
  );

  check(
    "integration-remains-blocked",
    () => !validateGeometryConstantsCompatibility().valid,
  );

  check(
    "runtime-authorization-disabled",
    () => getGeometryConstantsExecutionStatus().executionAuthorized === false,
  );

  const statistics = createDiagnosticStatistics(checks);

  return deepFreeze({
    version: GEOMETRY_CONSTANTS_VERSION,

    phase: GEOMETRY_CONSTANTS_PHASE,

    mode: GEOMETRY_CONSTANTS_MODE,

    ...statistics,

    passed: statistics.totalChecks > 0 && statistics.failedChecks === 0,

    checks,

    structuralChecksExecuted: true,

    repositoryVerified: false,

    integrationVerified: false,

    runtimeVerified: false,

    executionEnabled: false,

    executionAuthorized: false,

    technicalAcceptanceGranted: false,
  });
}

/* =========================================================
 * 53. CENTRALIZED INTEGRATION DIAGNOSTICS
 * ======================================================= */

export function createGeometryConstantsDiagnostics({
  includeSelfChecks = false,
} = {}) {
  const localValidation = validateGeometryConstants();

  const configCompatibility = validateGeometryConstantsConfigCompatibility();

  const integrationCompatibility = validateGeometryConstantsCompatibility();

  const dependencies = inspectGeometryConstantsDependencies();

  const coverage = inspectGeometryConstantCoverage();

  const selfChecks =
    includeSelfChecks === true ? runGeometryConstantsSelfChecks() : null;

  const checks = [
    createBooleanCheck(
      "local-constants",

      localValidation.valid,

      DIAGNOSTIC.CONSTANTS_VALID,

      DIAGNOSTIC.CONSTANTS_INVALID,

      "Local constant contracts are structurally valid.",

      "Local constant contracts are invalid.",
    ),

    createBooleanCheck(
      "configuration-compatibility",

      configCompatibility.valid,

      DIAGNOSTIC.CONFIGURATION_COMPATIBLE,

      DIAGNOSTIC.CONFIGURATION_MISMATCH,

      "Inspected configuration contracts are compatible.",

      "Configuration contract mismatch detected.",
    ),

    createBooleanCheck(
      "contract-version",

      geometryConfig.GEOMETRY_CONTRACT_VERSION ===
        GEOMETRY_CONSTANTS_CONTRACT_VERSION,

      DIAGNOSTIC.CONTRACT_VERSION_MATCH,

      DIAGNOSTIC.CONTRACT_VERSION_MISMATCH,

      "Geometry contract versions match.",

      "Geometry contract versions differ.",
    ),

    createBooleanCheck(
      "coordinates",

      validateGeometryConstantsCoordinates().valid,

      DIAGNOSTIC.COORDINATES_COMPATIBLE,

      DIAGNOSTIC.COORDINATES_MISMATCH,

      "Right-handed Y-up coordinates are preserved.",

      "Coordinate convention mismatch.",
    ),

    createBooleanCheck(
      "identifier-coverage",

      coverage.compatible,

      DIAGNOSTIC.IDENTIFIER_COVERAGE_COMPLETE,

      DIAGNOSTIC.IDENTIFIER_COVERAGE_INCOMPLETE,

      "Configuration identifier coverage is complete.",

      "Configuration identifier coverage is incomplete.",
    ),

    createBooleanCheck(
      "execution-restrictions",

      validateGeometryConstantsRestrictions().valid,

      DIAGNOSTIC.RESTRICTIONS_PRESERVED,

      DIAGNOSTIC.RESTRICTIONS_VIOLATED,

      "Execution restrictions remain disabled.",

      "Execution restriction mismatch detected.",

      "critical",
    ),

    createBooleanCheck(
      "lifecycle-contract",

      validateGeometryLifecycleConstants().valid,

      DIAGNOSTIC.LIFECYCLE_VALID,

      DIAGNOSTIC.LIFECYCLE_INVALID,

      "Descriptor lifecycle contracts are valid.",

      "Descriptor lifecycle contracts are invalid.",
    ),

    createDiagnosticCheck(
      "phase61-integration",

      DIAGNOSTIC.UPSTREAM_UNVERIFIED,

      STATUS.UNVERIFIED,

      "Phase 6.1 source compatibility and runtime safety remain unverified.",

      "warning",
    ),

    createDiagnosticCheck(
      "repository-verification",

      DIAGNOSTIC.REPOSITORY_UNVERIFIED,

      STATUS.UNVERIFIED,

      "Actual repository source audit remains outstanding.",

      "warning",
    ),

    createDiagnosticCheck(
      "runtime-execution",

      DIAGNOSTIC.RUNTIME_BLOCKED,

      STATUS.BLOCKED,

      "Native CAD execution is prohibited.",

      "info",
    ),

    createDiagnosticCheck(
      "technical-acceptance",

      DIAGNOSTIC.ACCEPTANCE_PENDING,

      STATUS.BLOCKED,

      "Previous technical acceptance gates remain unresolved.",

      "warning",
    ),
  ];

  checks.push(
    createDiagnosticCheck(
      "structural-self-checks",

      selfChecks === null
        ? DIAGNOSTIC.SELF_CHECKS_SKIPPED
        : selfChecks.passed
          ? DIAGNOSTIC.SELF_CHECKS_PASSED
          : DIAGNOSTIC.SELF_CHECKS_FAILED,

      selfChecks === null
        ? STATUS.SKIPPED
        : selfChecks.passed
          ? STATUS.PASSED
          : STATUS.FAILED,

      selfChecks === null
        ? "Structural self-checks were not requested."
        : selfChecks.passed
          ? "Structural self-checks passed."
          : "One or more structural self-checks failed.",

      selfChecks !== null && !selfChecks.passed ? "error" : "info",
    ),
  );

  const statistics = createDiagnosticStatistics(checks);

  return deepFreeze({
    version: GEOMETRY_CONSTANTS_VERSION,

    phase: GEOMETRY_CONSTANTS_PHASE,

    contractVersion: GEOMETRY_CONSTANTS_CONTRACT_VERSION,

    mode: GEOMETRY_CONSTANTS_MODE,

    diagnosticStatus: STATUS.BLOCKED,

    localConstantsValid: localValidation.valid,

    configurationCompatible: configCompatibility.valid,

    localValidation,

    configCompatibility,

    integrationCompatibility,

    dependencies,

    coverage,

    selfChecks,

    statistics,

    checks,

    acceptanceGates: GEOMETRY_CONSTANTS_ACCEPTANCE_GATES,

    executionStatus: getGeometryConstantsExecutionStatus(),

    structuralSelfChecksExecuted: selfChecks !== null,

    repositoryVerified: false,

    integrationVerified: false,

    runtimeVerified: false,

    executionEnabled: false,

    executionAuthorized: false,

    technicalAcceptanceGranted: false,
  });
}

/* =========================================================
 * 54. DIAGNOSTIC SELECTORS
 * ======================================================= */

export function getGeometryConstantsFailedChecks({
  includeSelfChecks = false,
} = {}) {
  const report = createGeometryConstantsDiagnostics({
    includeSelfChecks,
  });

  return deepFreeze(
    report.checks.filter((check) => check.status === STATUS.FAILED),
  );
}

export function getGeometryConstantsUnverifiedChecks() {
  const report = createGeometryConstantsDiagnostics();

  return deepFreeze(
    report.checks.filter((check) => check.status === STATUS.UNVERIFIED),
  );
}

export function getGeometryConstantsBlockedChecks() {
  const report = createGeometryConstantsDiagnostics();

  return deepFreeze(
    report.checks.filter((check) => check.status === STATUS.BLOCKED),
  );
}

/* =========================================================
 * 55. DIAGNOSTIC SERIALIZATION
 * ======================================================= */

/**
 * Serialize internally constructed diagnostic data only.
 * Arbitrary external reports are not accepted.
 */

export function serializeGeometryConstantsDiagnostics({
  includeSelfChecks = false,
} = {}) {
  return JSON.stringify(
    createGeometryConstantsDiagnostics({
      includeSelfChecks,
    }),
    null,
    2,
  );
}

export function printGeometryConstantsDiagnostics({
  includeSelfChecks = false,
} = {}) {
  const report = createGeometryConstantsDiagnostics({
    includeSelfChecks,
  });

  console.info("[JewelCAD Studio] Geometry constants diagnostics");

  console.table(report.checks);

  console.info("Statistics:", report.statistics);

  console.info("Execution status:", report.executionStatus);

  if (report.selfChecks !== null) {
    console.table(report.selfChecks.checks);
  }

  return report;
}

/* =========================================================
 * 56. CENTRALIZED CONSTANTS AGGREGATE
 * ======================================================= */

export const GEOMETRY_CONSTANTS = deepFreeze({
  version: GEOMETRY_CONSTANTS_VERSION,

  phase: GEOMETRY_CONSTANTS_PHASE,

  contractVersion: GEOMETRY_CONSTANTS_CONTRACT_VERSION,

  mode: GEOMETRY_CONSTANTS_MODE,

  coordinates: GEOMETRY_COORDINATE_SYSTEM,

  groups: GEOMETRY_CONSTANT_GROUPS,

  dimensions: {
    geometry: GEOMETRY_TYPE_DIMENSIONS,
    topology: TOPOLOGY_TYPE_DIMENSIONS,
  },

  lifecycleTransitions: GEOMETRY_LIFECYCLE_TRANSITIONS,

  relationshipInverses: TOPOLOGY_RELATIONSHIP_INVERSE,

  orientationInverses: TOPOLOGY_ORIENTATION_INVERSE,

  measurements: GEOMETRY_MEASUREMENT_DEFINITIONS,

  restrictions: GEOMETRY_CONSTANTS_RESTRICTIONS,

  acceptanceGates: GEOMETRY_CONSTANTS_ACCEPTANCE_GATES,

  executionEnabled: false,

  technicalAcceptanceGranted: false,
});

/* =========================================================
 * 57. CENTRALIZED CONSTANTS SERVICE
 * ======================================================= */

export const geometryConstantsService = Object.freeze({
  version: GEOMETRY_CONSTANTS_VERSION,

  phase: GEOMETRY_CONSTANTS_PHASE,

  contractVersion: GEOMETRY_CONSTANTS_CONTRACT_VERSION,

  mode: GEOMETRY_CONSTANTS_MODE,

  constants: GEOMETRY_CONSTANTS,

  getGroups: getGeometryConstantGroups,

  getGroup: getGeometryConstantGroup,

  getConstant: getGeometryConstant,

  getValues: getGeometryConstantValues,

  getKey: getGeometryConstantKey,

  isIdentifier: isGeometryConstantIdentifier,

  isGeometryType,

  isGeometryCurveType,

  isGeometrySurfaceType,

  isGeometrySolidType,

  isGeometryPrimitiveType,

  isTopologyType,

  isGeometryFeatureType,

  isGeometryBooleanType,

  isGeometryRepresentationType,

  isGeometryStatus,

  isGeometryLifecycleStatus,

  isTopologyReferenceStatus,

  isTopologyRelationshipType,

  isTopologyOrientation,

  isGeometryReferenceType,

  isGeometryReferenceStatus,

  isGeometryMeasurementType,

  isGeometryBoundsType,

  isGeometryValidationCode,

  isGeometryDiagnosticCode,

  getGeometryTypeDimension,

  getTopologyTypeDimension,

  getGeometryLifecycleTransitions,

  canTransitionGeometryLifecycle,

  isTerminalGeometryLifecycleStatus,

  getInverseTopologyRelationship,

  isSymmetricTopologyRelationship,

  getInverseTopologyOrientation,

  getGeometryMeasurementDefinition,

  getGeometryMeasurementUnit,

  getRestrictions: getGeometryConstantsRestrictions,

  getAcceptanceGates: getGeometryConstantsAcceptanceGates,

  getExecutionStatus: getGeometryConstantsExecutionStatus,

  isExecutable: isGeometryConstantExecutable,

  isExecutionEnabled: isGeometryConstantsExecutionEnabled,

  isAcceptanceGranted: isGeometryConstantsAcceptanceGranted,

  validateEnum: validateGeometryConstantEnum,

  validateIdentifier: validateGeometryConstantIdentifier,

  validateLifecycleTransition: validateGeometryLifecycleTransition,

  validateLifecycle: validateGeometryLifecycleConstants,

  validateRelationships: validateTopologyRelationshipConstants,

  validateCoordinates: validateGeometryConstantsCoordinates,

  validateDimensions: validateGeometryDimensionCompatibility,

  validateTopologyCompatibility: validateGeometryTopologyCompatibility,

  validateMeasurements: validateGeometryMeasurementCompatibility,

  validateRestrictions: validateGeometryConstantsRestrictions,

  validateAcceptanceGates: validateGeometryConstantsAcceptanceGates,

  validateValidationCodes: validateGeometryValidationCodeCompatibility,

  validateConstants: validateGeometryConstants,

  assertConstants: assertGeometryConstants,

  validateConfigCompatibility: validateGeometryConstantsConfigCompatibility,

  validateCompatibility: validateGeometryConstantsCompatibility,

  inspectDependencies: inspectGeometryConstantsDependencies,

  inspectCoverage: inspectGeometryConstantCoverage,

  runSelfChecks: runGeometryConstantsSelfChecks,

  createDiagnostics: createGeometryConstantsDiagnostics,

  getFailedChecks: getGeometryConstantsFailedChecks,

  getUnverifiedChecks: getGeometryConstantsUnverifiedChecks,

  getBlockedChecks: getGeometryConstantsBlockedChecks,

  serializeDiagnostics: serializeGeometryConstantsDiagnostics,

  printDiagnostics: printGeometryConstantsDiagnostics,
});

export default geometryConstantsService;

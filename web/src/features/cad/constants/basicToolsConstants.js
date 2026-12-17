/**
 * JewelCAD Studio
 * Phase 5 — Basic CAD Tools & Sketching
 * Step 5.1.2 — Centralized Basic CAD Tools Constants
 *
 * File:
 * web/src/features/cad/constants/basicToolsConstants.js
 *
 * Responsibilities:
 * - Immutable CAD tool identifiers.
 * - Sketch primitive identifiers.
 * - Transformation and object command identifiers.
 * - Command lifecycle statuses.
 * - Snapping and constraint identifiers.
 * - Construction plane and coordinate identifiers.
 * - Interaction and selection states.
 * - Validation and diagnostic identifiers.
 * - Safe constant accessors.
 * - Identifier validation.
 * - Duplicate prevention.
 * - Configuration compatibility diagnostics.
 * - Isolated self-checks.
 *
 * Restrictions:
 * - Preview-only development.
 * - No command execution.
 * - No exact CAD modelling.
 * - No OpenCascade initialization.
 * - No geometry worker execution.
 * - No geometry export.
 * - No manufacturing validation.
 * - No project persistence.
 * - No backend integration.
 */

import {
  BASIC_TOOLS_CONFIG_VERSION,
  BASIC_TOOLS_DEFAULT_CONFIG,
  BASIC_TOOLS_COORDINATES,
  BASIC_TOOLS_FEATURES,
  BASIC_TOOLS_SKETCH_CONFIG,
  BASIC_TOOLS_TRANSFORM_CONFIG,
  BASIC_TOOLS_SNAPPING_CONFIG,
  BASIC_TOOLS_CONSTRAINT_CONFIG,
  BASIC_TOOLS_COMMAND_CONFIG,
  BASIC_TOOLS_RESTRICTED_CAPABILITIES,
  validateBasicToolsConfig,
  validateBasicToolsWorkspaceCompatibility,
  isBasicToolsCapabilityEnabled,
  getPlannedSketchPrimitives,
  getEnabledSketchPrimitives,
} from "../config/basicToolsConfig.js";

/* =========================================================
   SECTION 1 — VERSION AND METADATA
   ========================================================= */

export const BASIC_TOOLS_CONSTANTS_VERSION = "1.0.0";

export const BASIC_TOOLS_CONSTANTS_PHASE = "5.1.2";

export const BASIC_TOOLS_CONSTANTS_METADATA = Object.freeze({
  name: "JewelCAD Studio Basic Tools Constants",

  version: BASIC_TOOLS_CONSTANTS_VERSION,

  configurationVersion: BASIC_TOOLS_CONFIG_VERSION,

  phase: 5,

  step: BASIC_TOOLS_CONSTANTS_PHASE,

  mode: "preview",

  executionImplemented: false,

  runtimeVerified: false,
});

/* =========================================================
   SECTION 2 — INTERNAL CONSTANT UTILITIES
   ========================================================= */

const EMPTY_OBJECT = Object.freeze({});

const EMPTY_ARRAY = Object.freeze([]);

const BLOCKED_KEYS = Object.freeze(["__proto__", "prototype", "constructor"]);

function hasOwn(object, key) {
  return Object.prototype.hasOwnProperty.call(object, key);
}

function isPlainObject(value) {
  if (value === null || typeof value !== "object") {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function isSafeKey(value) {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= 128 &&
    !BLOCKED_KEYS.includes(value)
  );
}

function isValidIdentifier(value) {
  return (
    isSafeKey(value) &&
    /^[A-Za-z][A-Za-z0-9]*(?:[._-][A-Za-z0-9]+)*$/.test(value)
  );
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

function createEnum(entries) {
  if (!isPlainObject(entries)) {
    throw new TypeError("Constant definitions must be a plain object.");
  }

  const usedValues = new Set();

  const result = Object.create(null);

  for (const key of Reflect.ownKeys(entries)) {
    if (!isSafeKey(key) || !/^[A-Z][A-Z0-9_]*$/.test(key)) {
      throw new TypeError(`Invalid constant key: ${String(key)}`);
    }

    const descriptor = Object.getOwnPropertyDescriptor(entries, key);

    if (!descriptor || !hasOwn(descriptor, "value") || !descriptor.enumerable) {
      throw new TypeError(`Invalid constant descriptor: ${key}`);
    }

    const value = descriptor.value;

    if (!isValidIdentifier(value)) {
      throw new TypeError(`Invalid constant identifier: ${key}`);
    }

    if (usedValues.has(value)) {
      throw new Error(`Duplicate constant identifier: ${value}`);
    }

    usedValues.add(value);

    result[key] = value;
  }

  return Object.freeze(result);
}

function createEnumFromValues(values) {
  if (!Array.isArray(values)) {
    throw new TypeError("Constant values must be an array.");
  }

  const entries = Object.create(null);

  for (const value of values) {
    if (!isValidIdentifier(value)) {
      throw new TypeError("Invalid identifier in constant values.");
    }

    const key = value
      .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
      .replace(/[.-]/g, "_")
      .toUpperCase();

    if (hasOwn(entries, key)) {
      throw new Error(`Duplicate generated constant key: ${key}`);
    }

    entries[key] = value;
  }

  return createEnum(entries);
}

function getOwnValue(object, key) {
  if (object === null || typeof object !== "object" || !isSafeKey(key)) {
    return undefined;
  }

  const descriptor = Object.getOwnPropertyDescriptor(object, key);

  if (!descriptor || !hasOwn(descriptor, "value")) {
    return undefined;
  }

  return descriptor.value;
}

function createDiagnosticCheck(id, status, message) {
  return Object.freeze({
    id,

    status,

    passed: status === "passed",

    message,
  });
}

function haveSameValues(first, second) {
  if (
    !Array.isArray(first) ||
    !Array.isArray(second) ||
    first.length !== second.length
  ) {
    return false;
  }

  const firstSet = new Set(first);

  const secondSet = new Set(second);

  return (
    firstSet.size === first.length &&
    secondSet.size === second.length &&
    first.every((value) => secondSet.has(value))
  );
}

/* =========================================================
   SECTION 3 — TOOL CATEGORIES
   ========================================================= */

export const BASIC_TOOL_CATEGORY = createEnum({
  GENERAL: "general",

  SKETCH: "sketch",

  TRANSFORM: "transform",

  OBJECT: "object",

  ARRAY: "array",

  SNAPPING: "snapping",

  CONSTRAINT: "constraint",

  HISTORY: "history",

  MEASUREMENT: "measurement",

  VIEWPORT: "viewport",
});

/* =========================================================
   SECTION 4 — GENERAL TOOL IDENTIFIERS
   ========================================================= */

export const BASIC_GENERAL_TOOL = createEnum({
  SELECT: "select",

  PAN: "pan",

  ORBIT: "orbit",

  ZOOM: "zoom",

  FIT_VIEW: "fit-view",

  MEASURE: "measure",

  CANCEL: "cancel",
});

/* =========================================================
   SECTION 5 — SKETCH PRIMITIVE IDENTIFIERS
   ========================================================= */

/**
 * Primitive identifiers are derived from the
 * centralized Step 5.1.1 configuration.
 *
 * This prevents the constants module from
 * independently defining another primitive list.
 */

export const BASIC_SKETCH_PRIMITIVE = createEnumFromValues(
  Object.keys(BASIC_TOOLS_SKETCH_CONFIG.primitives),
);

export const BASIC_SKETCH_TOOL = createEnum({
  LINE: "sketch.line",

  POLYLINE: "sketch.polyline",

  CIRCLE: "sketch.circle",

  ARC: "sketch.arc",

  ELLIPSE: "sketch.ellipse",

  SPLINE: "sketch.spline",

  CONSTRUCTION: "sketch.construction",

  TRIM: "sketch.trim",

  OFFSET: "sketch.offset",
});

/* =========================================================
   SECTION 6 — SKETCH ENTITY TYPES
   ========================================================= */

/**
 * Trim and offset are editing operations.
 * They are not persistent geometry entity types.
 *
 * Construction geometry is represented through
 * an entity role rather than a geometric shape.
 */

export const BASIC_SKETCH_ENTITY_TYPE = createEnum({
  LINE: BASIC_SKETCH_PRIMITIVE.LINE,

  POLYLINE: BASIC_SKETCH_PRIMITIVE.POLYLINE,

  CIRCLE: BASIC_SKETCH_PRIMITIVE.CIRCLE,

  ARC: BASIC_SKETCH_PRIMITIVE.ARC,

  ELLIPSE: BASIC_SKETCH_PRIMITIVE.ELLIPSE,

  SPLINE: BASIC_SKETCH_PRIMITIVE.SPLINE,
});

export const BASIC_SKETCH_ENTITY_ROLE = createEnum({
  STANDARD: "standard",

  CONSTRUCTION: "construction",

  REFERENCE: "reference",
});

export const BASIC_SKETCH_PROFILE_TYPE = createEnum({
  OPEN: "open",

  CLOSED: "closed",

  UNKNOWN: "unknown",
});

export const BASIC_SKETCH_STATUS = createEnum({
  DRAFT: "draft",

  ACTIVE: "active",

  COMPLETED: "completed",

  CANCELLED: "cancelled",

  INVALID: "invalid",
});

/* =========================================================
   SECTION 7 — TRANSFORMATION IDENTIFIERS
   ========================================================= */

export const BASIC_TRANSFORM_TYPE = createEnum({
  MOVE: "move",

  ROTATE: "rotate",

  SCALE: "scale",

  MIRROR: "mirror",
});

export const BASIC_TRANSFORM_TOOL = createEnum({
  MOVE: "transform.move",

  ROTATE: "transform.rotate",

  SCALE: "transform.scale",

  MIRROR: "transform.mirror",
});

export const BASIC_TRANSFORM_AXIS = createEnumFromValues(
  BASIC_TOOLS_TRANSFORM_CONFIG.rotate.supportedAxes,
);

export const BASIC_TRANSFORM_MODE = createEnum({
  ABSOLUTE: "absolute",

  RELATIVE: "relative",
});

export const BASIC_SCALE_MODE = createEnum({
  UNIFORM: "uniform",

  NON_UNIFORM: "non-uniform",
});

/* =========================================================
   SECTION 8 — OBJECT COMMAND IDENTIFIERS
   ========================================================= */

export const BASIC_OBJECT_COMMAND = createEnum({
  DUPLICATE: "object.duplicate",

  DELETE: "object.delete",

  RENAME: "object.rename",

  SHOW: "object.show",

  HIDE: "object.hide",

  LOCK: "object.lock",

  UNLOCK: "object.unlock",
});

export const BASIC_OBJECT_VISIBILITY = createEnum({
  VISIBLE: "visible",

  HIDDEN: "hidden",
});

export const BASIC_OBJECT_LOCK_STATE = createEnum({
  LOCKED: "locked",

  UNLOCKED: "unlocked",
});

/* =========================================================
   SECTION 9 — ARRAY COMMAND IDENTIFIERS
   ========================================================= */

export const BASIC_ARRAY_TYPE = createEnum({
  RECTANGULAR: "rectangular",

  POLAR: "polar",
});

export const BASIC_ARRAY_COMMAND = createEnum({
  RECTANGULAR: "array.rectangular",

  POLAR: "array.polar",
});

export const BASIC_ARRAY_SOURCE_MODE = createEnum({
  PRESERVE: "preserve",

  REPLACE: "replace",
});

/* =========================================================
   SECTION 10 — HISTORY COMMAND IDENTIFIERS
   ========================================================= */

export const BASIC_HISTORY_COMMAND = createEnum({
  UNDO: "history.undo",

  REDO: "history.redo",
});

export const BASIC_HISTORY_ACTION = createEnum({
  RECORD: "record",

  MERGE: "merge",

  UNDO: "undo",

  REDO: "redo",

  CLEAR: "clear",
});

export const BASIC_TRANSACTION_STATUS = createEnum({
  IDLE: "idle",

  OPEN: "open",

  COMMITTED: "committed",

  ROLLED_BACK: "rolled-back",

  FAILED: "failed",

  CANCELLED: "cancelled",
});

/* =========================================================
   SECTION 11 — COMMAND CATEGORIES
   ========================================================= */

export const BASIC_COMMAND_CATEGORY = createEnum({
  SKETCH: BASIC_TOOL_CATEGORY.SKETCH,

  TRANSFORM: BASIC_TOOL_CATEGORY.TRANSFORM,

  OBJECT: BASIC_TOOL_CATEGORY.OBJECT,

  ARRAY: BASIC_TOOL_CATEGORY.ARRAY,

  CONSTRAINT: BASIC_TOOL_CATEGORY.CONSTRAINT,

  HISTORY: BASIC_TOOL_CATEGORY.HISTORY,
});

/* =========================================================
   SECTION 12 — COMMAND LIFECYCLE STATUSES
   ========================================================= */

/**
 * Command lifecycle values are sourced directly
 * from basicToolsConfig.js.
 */

export const BASIC_COMMAND_STATUS = createEnumFromValues(
  BASIC_TOOLS_COMMAND_CONFIG.statuses,
);

export const BASIC_COMMAND_TERMINAL_STATUSES = Object.freeze([
  BASIC_COMMAND_STATUS.COMPLETED,

  BASIC_COMMAND_STATUS.FAILED,

  BASIC_COMMAND_STATUS.CANCELLED,

  BASIC_COMMAND_STATUS.ROLLED_BACK,
]);

/**
 * Proposed lifecycle contract.
 *
 * No execution or state mutation is performed
 * by this constants module.
 */

export const BASIC_COMMAND_STATUS_TRANSITIONS = deepFreeze({
  [BASIC_COMMAND_STATUS.IDLE]: [
    BASIC_COMMAND_STATUS.VALIDATING,

    BASIC_COMMAND_STATUS.CANCELLED,
  ],

  [BASIC_COMMAND_STATUS.VALIDATING]: [
    BASIC_COMMAND_STATUS.EXECUTING,

    BASIC_COMMAND_STATUS.FAILED,

    BASIC_COMMAND_STATUS.CANCELLED,
  ],

  [BASIC_COMMAND_STATUS.EXECUTING]: [
    BASIC_COMMAND_STATUS.COMPLETED,

    BASIC_COMMAND_STATUS.FAILED,

    BASIC_COMMAND_STATUS.CANCELLED,

    BASIC_COMMAND_STATUS.ROLLED_BACK,
  ],

  [BASIC_COMMAND_STATUS.COMPLETED]: [],

  [BASIC_COMMAND_STATUS.FAILED]: [],

  [BASIC_COMMAND_STATUS.CANCELLED]: [],

  [BASIC_COMMAND_STATUS.ROLLED_BACK]: [],
});

/* =========================================================
   SECTION 13 — COMMAND EXECUTION MODES
   ========================================================= */

export const BASIC_COMMAND_EXECUTION_MODE = createEnum({
  PREVIEW: "preview",

  VALIDATION_ONLY: "validation-only",
});

export const BASIC_COMMAND_SOURCE = createEnum({
  TOOLBAR: "toolbar",

  KEYBOARD: "keyboard",

  CONTEXT_MENU: "context-menu",

  PROPERTIES_PANEL: "properties-panel",

  OBJECT_EXPLORER: "object-explorer",

  COMMAND_PALETTE: "command-palette",

  INTERNAL: "internal",
});

export const BASIC_COMMAND_RESULT = createEnum({
  SUCCESS: "success",

  FAILURE: "failure",

  CANCELLED: "cancelled",

  UNSUPPORTED: "unsupported",

  DISABLED: "disabled",
});

/* =========================================================
   SECTION 14 — SNAPPING IDENTIFIERS
   ========================================================= */

export const BASIC_SNAP_MODE = createEnum({
  NONE: "none",

  GRID: "grid",

  ENDPOINT: "endpoint",

  MIDPOINT: "midpoint",

  CENTER: "center",

  INTERSECTION: "intersection",

  NEAREST: "nearest",

  PERPENDICULAR: "perpendicular",

  TANGENT: "tangent",

  ANGLE: "angle",
});

/**
 * Reuse configured priority.
 *
 * Angle snapping is treated as a separate
 * angular operation, not a point candidate.
 */

export const BASIC_SNAP_PRIORITY = BASIC_TOOLS_SNAPPING_CONFIG.priority;

export const BASIC_SNAP_CANDIDATE_TYPE = createEnum({
  GRID: BASIC_SNAP_MODE.GRID,

  ENDPOINT: BASIC_SNAP_MODE.ENDPOINT,

  MIDPOINT: BASIC_SNAP_MODE.MIDPOINT,

  CENTER: BASIC_SNAP_MODE.CENTER,

  INTERSECTION: BASIC_SNAP_MODE.INTERSECTION,

  NEAREST: BASIC_SNAP_MODE.NEAREST,

  PERPENDICULAR: BASIC_SNAP_MODE.PERPENDICULAR,

  TANGENT: BASIC_SNAP_MODE.TANGENT,
});

export const BASIC_SNAP_STATUS = createEnum({
  DISABLED: "disabled",

  IDLE: "idle",

  SEARCHING: "searching",

  CANDIDATE_FOUND: "candidate-found",

  SNAPPED: "snapped",

  NO_CANDIDATE: "no-candidate",

  INVALID: "invalid",
});

/* =========================================================
   SECTION 15 — CONSTRAINT IDENTIFIERS
   ========================================================= */

export const BASIC_CONSTRAINT_TYPE = createEnumFromValues(
  BASIC_TOOLS_CONSTRAINT_CONFIG.supportedTypes,
);

export const BASIC_CONSTRAINT_CATEGORY = createEnum({
  GEOMETRIC: "geometric",

  DIMENSIONAL: "dimensional",

  POSITIONAL: "positional",
});

export const BASIC_CONSTRAINT_STATUS = createEnum({
  PENDING: "pending",

  VALID: "valid",

  INVALID: "invalid",

  CONFLICTING: "conflicting",

  UNSUPPORTED: "unsupported",

  UNVERIFIED: "unverified",
});

export const BASIC_CONSTRAINT_COMMAND = createEnum({
  ADD: "constraint.add",

  REMOVE: "constraint.remove",

  VALIDATE: "constraint.validate",
});

export const BASIC_CONSTRAINT_CATEGORY_MAP = Object.freeze({
  [BASIC_CONSTRAINT_TYPE.COINCIDENT]: BASIC_CONSTRAINT_CATEGORY.GEOMETRIC,

  [BASIC_CONSTRAINT_TYPE.HORIZONTAL]: BASIC_CONSTRAINT_CATEGORY.GEOMETRIC,

  [BASIC_CONSTRAINT_TYPE.VERTICAL]: BASIC_CONSTRAINT_CATEGORY.GEOMETRIC,

  [BASIC_CONSTRAINT_TYPE.PARALLEL]: BASIC_CONSTRAINT_CATEGORY.GEOMETRIC,

  [BASIC_CONSTRAINT_TYPE.PERPENDICULAR]: BASIC_CONSTRAINT_CATEGORY.GEOMETRIC,

  [BASIC_CONSTRAINT_TYPE.EQUAL]: BASIC_CONSTRAINT_CATEGORY.GEOMETRIC,

  [BASIC_CONSTRAINT_TYPE.DISTANCE]: BASIC_CONSTRAINT_CATEGORY.DIMENSIONAL,

  [BASIC_CONSTRAINT_TYPE.ANGLE]: BASIC_CONSTRAINT_CATEGORY.DIMENSIONAL,

  [BASIC_CONSTRAINT_TYPE.RADIUS]: BASIC_CONSTRAINT_CATEGORY.DIMENSIONAL,

  [BASIC_CONSTRAINT_TYPE.FIXED]: BASIC_CONSTRAINT_CATEGORY.POSITIONAL,

  [BASIC_CONSTRAINT_TYPE.TANGENT]: BASIC_CONSTRAINT_CATEGORY.GEOMETRIC,
});

/* =========================================================
   SECTION 16 — CONSTRUCTION PLANES
   ========================================================= */

export const BASIC_CONSTRUCTION_PLANE = createEnumFromValues(
  BASIC_TOOLS_COORDINATES.supportedPlanes,
);

export const BASIC_DEFAULT_CONSTRUCTION_PLANE =
  BASIC_TOOLS_COORDINATES.defaultPlane;

export const BASIC_PLANE_DEFINITIONS = BASIC_TOOLS_COORDINATES.planeDefinitions;

/* =========================================================
   SECTION 17 — COORDINATE SYSTEM IDENTIFIERS
   ========================================================= */

export const BASIC_COORDINATE_SYSTEM = Object.freeze({
  HANDEDNESS: BASIC_TOOLS_COORDINATES.handedness,

  UP_AXIS: BASIC_TOOLS_COORDINATES.upAxis,

  LENGTH_UNIT: BASIC_TOOLS_COORDINATES.lengthUnit,

  ANGLE_UNIT: BASIC_TOOLS_COORDINATES.angleUnit,
});

export const BASIC_COORDINATE_SPACE = createEnumFromValues(
  BASIC_TOOLS_TRANSFORM_CONFIG.supportedCoordinateSpaces,
);

export const BASIC_PIVOT_MODE = createEnumFromValues(
  BASIC_TOOLS_TRANSFORM_CONFIG.supportedPivots,
);

export const BASIC_DEFAULT_COORDINATE_SPACE =
  BASIC_TOOLS_TRANSFORM_CONFIG.defaultCoordinateSpace;

export const BASIC_DEFAULT_PIVOT_MODE =
  BASIC_TOOLS_TRANSFORM_CONFIG.defaultPivot;

/* =========================================================
   SECTION 18 — INTERACTION STATES
   ========================================================= */

export const BASIC_INTERACTION_STATE = createEnum({
  IDLE: "idle",

  TOOL_SELECTED: "tool-selected",

  AWAITING_INPUT: "awaiting-input",

  DRAWING: "drawing",

  DRAGGING: "dragging",

  PREVIEWING: "previewing",

  VALIDATING: "validating",

  COMMITTING: "committing",

  COMPLETED: "completed",

  CANCELLED: "cancelled",

  ERROR: "error",
});

export const BASIC_POINTER_STATE = createEnum({
  IDLE: "idle",

  PRESSED: "pressed",

  MOVING: "moving",

  DRAGGING: "dragging",

  RELEASED: "released",

  CANCELLED: "cancelled",
});

export const BASIC_INPUT_MODE = createEnum({
  POINTER: "pointer",

  KEYBOARD: "keyboard",

  NUMERIC: "numeric",

  PROGRAMMATIC: "programmatic",
});

export const BASIC_NUMERIC_INPUT_STATUS = createEnum({
  EMPTY: "empty",

  EDITING: "editing",

  VALID: "valid",

  INVALID: "invalid",

  COMMITTED: "committed",

  CANCELLED: "cancelled",
});

/* =========================================================
   SECTION 19 — SELECTION IDENTIFIERS
   ========================================================= */

export const BASIC_SELECTION_MODE = createEnum({
  SINGLE: "single",

  MULTIPLE: "multiple",

  BOX: "box",
});

export const BASIC_SELECTION_ACTION = createEnum({
  REPLACE: "replace",

  ADD: "add",

  REMOVE: "remove",

  TOGGLE: "toggle",

  CLEAR: "clear",
});

export const BASIC_SELECTION_TARGET = createEnum({
  OBJECT: "object",

  SKETCH: "sketch",

  ENTITY: "entity",

  VERTEX: "vertex",

  EDGE: "edge",

  FACE: "face",
});

/**
 * Vertex, edge and face identifiers reserve
 * future contracts only.
 *
 * They do not enable topology selection.
 */

/* =========================================================
   SECTION 20 — PREVIEW IDENTIFIERS
   ========================================================= */

export const BASIC_PREVIEW_STATE = createEnum({
  IDLE: "idle",

  CREATING: "creating",

  ACTIVE: "active",

  UPDATING: "updating",

  VALID: "valid",

  INVALID: "invalid",

  CLEARING: "clearing",

  DISPOSED: "disposed",

  ERROR: "error",
});

export const BASIC_PREVIEW_TYPE = createEnum({
  SKETCH: "sketch",

  TRANSFORM: "transform",

  ARRAY: "array",

  SNAP_INDICATOR: "snap-indicator",

  CONSTRUCTION_GUIDE: "construction-guide",

  MEASUREMENT_GUIDE: "measurement-guide",

  SELECTION_GUIDE: "selection-guide",
});

export const BASIC_PREVIEW_RESOURCE_TYPE = createEnum({
  GEOMETRY: "geometry",

  MATERIAL: "material",

  TEXTURE: "texture",
});

export const BASIC_RESOURCE_OWNERSHIP = createEnum({
  EXCLUSIVE: "exclusive",

  SHARED: "shared",

  EXTERNAL: "external",
});

/* =========================================================
   SECTION 21 — MEASUREMENT IDENTIFIERS
   ========================================================= */

export const BASIC_MEASUREMENT_TYPE = createEnum({
  DISTANCE: "distance",

  ANGLE: "angle",

  RADIUS: "radius",

  DIAMETER: "diameter",

  LENGTH: "length",

  AREA: "area",
});

/**
 * These identifiers do not implement
 * measurement or manufacturing validation.
 */

/* =========================================================
   SECTION 22 — VALIDATION STATUS
   ========================================================= */

export const BASIC_VALIDATION_STATUS = createEnum({
  VALID: "valid",

  INVALID: "invalid",

  WARNING: "warning",

  UNSUPPORTED: "unsupported",

  UNVERIFIED: "unverified",
});

export const BASIC_VALIDATION_SEVERITY = createEnum({
  INFO: "info",

  WARNING: "warning",

  ERROR: "error",

  CRITICAL: "critical",
});

/* =========================================================
   SECTION 23 — VALIDATION ERROR CODES
   ========================================================= */

export const BASIC_VALIDATION_ERROR = createEnum({
  INVALID_IDENTIFIER: "BASIC_INVALID_IDENTIFIER",

  DUPLICATE_IDENTIFIER: "BASIC_DUPLICATE_IDENTIFIER",

  UNKNOWN_IDENTIFIER: "BASIC_UNKNOWN_IDENTIFIER",

  INVALID_CONFIGURATION: "BASIC_INVALID_CONFIGURATION",

  CONFIGURATION_MISMATCH: "BASIC_CONFIGURATION_MISMATCH",

  INVALID_TOOL: "BASIC_INVALID_TOOL",

  TOOL_DISABLED: "BASIC_TOOL_DISABLED",

  TOOL_UNSUPPORTED: "BASIC_TOOL_UNSUPPORTED",

  CAPABILITY_DISABLED: "BASIC_CAPABILITY_DISABLED",

  INVALID_COMMAND: "BASIC_INVALID_COMMAND",

  COMMAND_NOT_REGISTERED: "BASIC_COMMAND_NOT_REGISTERED",

  DUPLICATE_COMMAND: "BASIC_DUPLICATE_COMMAND",

  INVALID_COMMAND_STATUS: "BASIC_INVALID_COMMAND_STATUS",

  INVALID_COMMAND_TRANSITION: "BASIC_INVALID_COMMAND_TRANSITION",

  COMMAND_EXECUTION_DISABLED: "BASIC_COMMAND_EXECUTION_DISABLED",

  COMMAND_ALREADY_EXECUTING: "BASIC_COMMAND_ALREADY_EXECUTING",

  COMMAND_QUEUE_LIMIT: "BASIC_COMMAND_QUEUE_LIMIT",

  COMMAND_TIMEOUT: "BASIC_COMMAND_TIMEOUT",

  COMMAND_CANCELLED: "BASIC_COMMAND_CANCELLED",

  COMMAND_FAILED: "BASIC_COMMAND_FAILED",

  INVALID_PAYLOAD: "BASIC_INVALID_PAYLOAD",

  NON_SERIALIZABLE_PAYLOAD: "BASIC_NON_SERIALIZABLE_PAYLOAD",

  PAYLOAD_LIMIT_EXCEEDED: "BASIC_PAYLOAD_LIMIT_EXCEEDED",

  INVALID_RESULT: "BASIC_INVALID_RESULT",

  NON_SERIALIZABLE_RESULT: "BASIC_NON_SERIALIZABLE_RESULT",

  INVALID_POINT: "BASIC_INVALID_POINT",

  INVALID_VECTOR: "BASIC_INVALID_VECTOR",

  NON_FINITE_NUMBER: "BASIC_NON_FINITE_NUMBER",

  INVALID_LENGTH: "BASIC_INVALID_LENGTH",

  INVALID_RADIUS: "BASIC_INVALID_RADIUS",

  INVALID_ANGLE: "BASIC_INVALID_ANGLE",

  INVALID_SCALE: "BASIC_INVALID_SCALE",

  INVALID_SEGMENT_COUNT: "BASIC_INVALID_SEGMENT_COUNT",

  INVALID_CONTROL_POINTS: "BASIC_INVALID_CONTROL_POINTS",

  INVALID_SPLINE_DEGREE: "BASIC_INVALID_SPLINE_DEGREE",

  INVALID_PLANE: "BASIC_INVALID_PLANE",

  INVALID_COORDINATE_SPACE: "BASIC_INVALID_COORDINATE_SPACE",

  INVALID_PIVOT: "BASIC_INVALID_PIVOT",

  INVALID_TRANSFORM: "BASIC_INVALID_TRANSFORM",

  ZERO_LENGTH_ENTITY: "BASIC_ZERO_LENGTH_ENTITY",

  DUPLICATE_POINT: "BASIC_DUPLICATE_POINT",

  NON_PLANAR_ENTITY: "BASIC_NON_PLANAR_ENTITY",

  ENTITY_LIMIT_EXCEEDED: "BASIC_ENTITY_LIMIT_EXCEEDED",

  OBJECT_LIMIT_EXCEEDED: "BASIC_OBJECT_LIMIT_EXCEEDED",

  OBJECT_NOT_FOUND: "BASIC_OBJECT_NOT_FOUND",

  OBJECT_LOCKED: "BASIC_OBJECT_LOCKED",

  OBJECT_HIDDEN: "BASIC_OBJECT_HIDDEN",

  INVALID_SELECTION: "BASIC_INVALID_SELECTION",

  STALE_SELECTION: "BASIC_STALE_SELECTION",

  SELECTION_LIMIT_EXCEEDED: "BASIC_SELECTION_LIMIT_EXCEEDED",

  INVALID_ARRAY: "BASIC_INVALID_ARRAY",

  ARRAY_LIMIT_EXCEEDED: "BASIC_ARRAY_LIMIT_EXCEEDED",

  INVALID_SNAP_MODE: "BASIC_INVALID_SNAP_MODE",

  INVALID_SNAP_CANDIDATE: "BASIC_INVALID_SNAP_CANDIDATE",

  INVALID_CONSTRAINT: "BASIC_INVALID_CONSTRAINT",

  CONFLICTING_CONSTRAINT: "BASIC_CONFLICTING_CONSTRAINT",

  CONSTRAINT_SOLVER_DISABLED: "BASIC_CONSTRAINT_SOLVER_DISABLED",

  HISTORY_EMPTY: "BASIC_HISTORY_EMPTY",

  HISTORY_LIMIT_EXCEEDED: "BASIC_HISTORY_LIMIT_EXCEEDED",

  INVALID_TRANSACTION: "BASIC_INVALID_TRANSACTION",

  TRANSACTION_ALREADY_OPEN: "BASIC_TRANSACTION_ALREADY_OPEN",

  ROLLBACK_FAILED: "BASIC_ROLLBACK_FAILED",

  INVALID_PREVIEW: "BASIC_INVALID_PREVIEW",

  PREVIEW_LIMIT_EXCEEDED: "BASIC_PREVIEW_LIMIT_EXCEEDED",

  RESOURCE_LIMIT_EXCEEDED: "BASIC_RESOURCE_LIMIT_EXCEEDED",

  RESOURCE_DISPOSAL_FAILED: "BASIC_RESOURCE_DISPOSAL_FAILED",

  WORKSPACE_NOT_READY: "BASIC_WORKSPACE_NOT_READY",

  WORKSPACE_INCOMPATIBLE: "BASIC_WORKSPACE_INCOMPATIBLE",

  UNSUPPORTED_OPERATION: "BASIC_UNSUPPORTED_OPERATION",

  INTERNAL_ERROR: "BASIC_INTERNAL_ERROR",
});

/* =========================================================
   SECTION 24 — VALIDATION ERROR CATEGORIES
   ========================================================= */

export const BASIC_ERROR_CATEGORY = createEnum({
  CONFIGURATION: "configuration",

  IDENTIFIER: "identifier",

  TOOL: "tool",

  COMMAND: "command",

  GEOMETRY: "geometry",

  TRANSFORM: "transform",

  OBJECT: "object",

  SELECTION: "selection",

  ARRAY: "array",

  SNAPPING: "snapping",

  CONSTRAINT: "constraint",

  HISTORY: "history",

  PREVIEW: "preview",

  RESOURCE: "resource",

  WORKSPACE: "workspace",

  INTERNAL: "internal",
});

/* =========================================================
   SECTION 25 — DIAGNOSTIC IDENTIFIERS
   ========================================================= */

export const BASIC_DIAGNOSTIC_STATUS = createEnum({
  PASSED: "passed",

  FAILED: "failed",

  WARNING: "warning",

  SKIPPED: "skipped",

  UNVERIFIED: "unverified",
});

export const BASIC_DIAGNOSTIC_CATEGORY = createEnum({
  CONFIGURATION: "configuration",

  CONSTANTS: "constants",

  IDENTIFIERS: "identifiers",

  COORDINATES: "coordinates",

  SKETCH: "sketch",

  TRANSFORMS: "transforms",

  COMMANDS: "commands",

  SNAPPING: "snapping",

  CONSTRAINTS: "constraints",

  INTERACTION: "interaction",

  SELECTION: "selection",

  PREVIEW: "preview",

  HISTORY: "history",

  CAPABILITIES: "capabilities",

  WORKSPACE: "workspace",

  INTEGRATION: "integration",
});

export const BASIC_DIAGNOSTIC_ID = createEnum({
  CONFIGURATION_VALID: "basic.configuration.valid",

  CONSTANTS_IMMUTABLE: "basic.constants.immutable",

  IDENTIFIERS_UNIQUE: "basic.identifiers.unique",

  PRIMITIVES_COMPATIBLE: "basic.sketch.primitives-compatible",

  TRANSFORMS_COMPATIBLE: "basic.transforms.compatible",

  COMMAND_STATUSES_COMPATIBLE: "basic.commands.statuses-compatible",

  COMMAND_TRANSITIONS_VALID: "basic.commands.transitions-valid",

  COMMAND_REGISTRY_VALID: "basic.commands.registry-valid",

  SNAPPING_COMPATIBLE: "basic.snapping.compatible",

  SNAP_PRIORITY_COMPATIBLE: "basic.snapping.priority-compatible",

  CONSTRAINTS_COMPATIBLE: "basic.constraints.compatible",

  PLANES_COMPATIBLE: "basic.coordinates.planes-compatible",

  COORDINATES_COMPATIBLE: "basic.coordinates.compatible",

  COORDINATE_SPACES_COMPATIBLE: "basic.coordinates.spaces-compatible",

  PIVOTS_COMPATIBLE: "basic.coordinates.pivots-compatible",

  CAPABILITIES_DISABLED: "basic.capabilities.disabled",

  WORKSPACE_COMPATIBLE: "basic.workspace.compatible",

  RUNTIME_VERIFIED: "basic.integration.runtime-verified",
});

/* =========================================================
   SECTION 26 — CAPABILITY IDENTIFIERS
   ========================================================= */

export const BASIC_CAPABILITY = createEnumFromValues(
  Object.keys(BASIC_TOOLS_FEATURES),
);

export const BASIC_RESTRICTED_CAPABILITIES =
  BASIC_TOOLS_RESTRICTED_CAPABILITIES;

/* =========================================================
   SECTION 27 — CENTRAL TOOL IDENTIFIER REGISTRY
   ========================================================= */

export const BASIC_TOOL_ID = createEnum({
  SELECT: BASIC_GENERAL_TOOL.SELECT,

  PAN: BASIC_GENERAL_TOOL.PAN,

  ORBIT: BASIC_GENERAL_TOOL.ORBIT,

  ZOOM: BASIC_GENERAL_TOOL.ZOOM,

  FIT_VIEW: BASIC_GENERAL_TOOL.FIT_VIEW,

  MEASURE: BASIC_GENERAL_TOOL.MEASURE,

  CANCEL: BASIC_GENERAL_TOOL.CANCEL,

  LINE: BASIC_SKETCH_TOOL.LINE,

  POLYLINE: BASIC_SKETCH_TOOL.POLYLINE,

  CIRCLE: BASIC_SKETCH_TOOL.CIRCLE,

  ARC: BASIC_SKETCH_TOOL.ARC,

  ELLIPSE: BASIC_SKETCH_TOOL.ELLIPSE,

  SPLINE: BASIC_SKETCH_TOOL.SPLINE,

  CONSTRUCTION: BASIC_SKETCH_TOOL.CONSTRUCTION,

  TRIM: BASIC_SKETCH_TOOL.TRIM,

  OFFSET: BASIC_SKETCH_TOOL.OFFSET,

  MOVE: BASIC_TRANSFORM_TOOL.MOVE,

  ROTATE: BASIC_TRANSFORM_TOOL.ROTATE,

  SCALE: BASIC_TRANSFORM_TOOL.SCALE,

  MIRROR: BASIC_TRANSFORM_TOOL.MIRROR,

  DUPLICATE: BASIC_OBJECT_COMMAND.DUPLICATE,

  DELETE: BASIC_OBJECT_COMMAND.DELETE,

  RENAME: BASIC_OBJECT_COMMAND.RENAME,

  SHOW: BASIC_OBJECT_COMMAND.SHOW,

  HIDE: BASIC_OBJECT_COMMAND.HIDE,

  LOCK: BASIC_OBJECT_COMMAND.LOCK,

  UNLOCK: BASIC_OBJECT_COMMAND.UNLOCK,

  RECTANGULAR_ARRAY: BASIC_ARRAY_COMMAND.RECTANGULAR,

  POLAR_ARRAY: BASIC_ARRAY_COMMAND.POLAR,

  UNDO: BASIC_HISTORY_COMMAND.UNDO,

  REDO: BASIC_HISTORY_COMMAND.REDO,
});

export const BASIC_DEFAULT_TOOL = BASIC_TOOLS_SKETCH_CONFIG.defaultTool;

/* =========================================================
   SECTION 28 — CENTRAL COMMAND IDENTIFIER REGISTRY
   ========================================================= */

export const BASIC_COMMAND_ID = createEnum({
  CREATE_LINE: "sketch.create-line",

  CREATE_POLYLINE: "sketch.create-polyline",

  CREATE_CIRCLE: "sketch.create-circle",

  CREATE_ARC: "sketch.create-arc",

  CREATE_ELLIPSE: "sketch.create-ellipse",

  CREATE_SPLINE: "sketch.create-spline",

  SET_CONSTRUCTION: "sketch.set-construction",

  TRIM: "sketch.trim",

  OFFSET: "sketch.offset",

  MOVE: BASIC_TRANSFORM_TOOL.MOVE,

  ROTATE: BASIC_TRANSFORM_TOOL.ROTATE,

  SCALE: BASIC_TRANSFORM_TOOL.SCALE,

  MIRROR: BASIC_TRANSFORM_TOOL.MIRROR,

  DUPLICATE: BASIC_OBJECT_COMMAND.DUPLICATE,

  DELETE: BASIC_OBJECT_COMMAND.DELETE,

  RENAME: BASIC_OBJECT_COMMAND.RENAME,

  SHOW: BASIC_OBJECT_COMMAND.SHOW,

  HIDE: BASIC_OBJECT_COMMAND.HIDE,

  LOCK: BASIC_OBJECT_COMMAND.LOCK,

  UNLOCK: BASIC_OBJECT_COMMAND.UNLOCK,

  RECTANGULAR_ARRAY: BASIC_ARRAY_COMMAND.RECTANGULAR,

  POLAR_ARRAY: BASIC_ARRAY_COMMAND.POLAR,

  ADD_CONSTRAINT: BASIC_CONSTRAINT_COMMAND.ADD,

  REMOVE_CONSTRAINT: BASIC_CONSTRAINT_COMMAND.REMOVE,

  VALIDATE_CONSTRAINT: BASIC_CONSTRAINT_COMMAND.VALIDATE,

  UNDO: BASIC_HISTORY_COMMAND.UNDO,

  REDO: BASIC_HISTORY_COMMAND.REDO,
});

/* =========================================================
   SECTION 29 — SKETCH TOOL TO PRIMITIVE MAPPING
   ========================================================= */

export const BASIC_TOOL_PRIMITIVE_MAP = Object.freeze({
  [BASIC_TOOL_ID.LINE]: BASIC_SKETCH_PRIMITIVE.LINE,

  [BASIC_TOOL_ID.POLYLINE]: BASIC_SKETCH_PRIMITIVE.POLYLINE,

  [BASIC_TOOL_ID.CIRCLE]: BASIC_SKETCH_PRIMITIVE.CIRCLE,

  [BASIC_TOOL_ID.ARC]: BASIC_SKETCH_PRIMITIVE.ARC,

  [BASIC_TOOL_ID.ELLIPSE]: BASIC_SKETCH_PRIMITIVE.ELLIPSE,

  [BASIC_TOOL_ID.SPLINE]: BASIC_SKETCH_PRIMITIVE.SPLINE,

  [BASIC_TOOL_ID.CONSTRUCTION]: BASIC_SKETCH_PRIMITIVE.CONSTRUCTION,

  [BASIC_TOOL_ID.TRIM]: BASIC_SKETCH_PRIMITIVE.TRIM,

  [BASIC_TOOL_ID.OFFSET]: BASIC_SKETCH_PRIMITIVE.OFFSET,
});

/* =========================================================
   SECTION 30 — TOOL TO COMMAND MAPPING
   ========================================================= */

export const BASIC_TOOL_COMMAND_MAP = Object.freeze({
  [BASIC_TOOL_ID.LINE]: BASIC_COMMAND_ID.CREATE_LINE,

  [BASIC_TOOL_ID.POLYLINE]: BASIC_COMMAND_ID.CREATE_POLYLINE,

  [BASIC_TOOL_ID.CIRCLE]: BASIC_COMMAND_ID.CREATE_CIRCLE,

  [BASIC_TOOL_ID.ARC]: BASIC_COMMAND_ID.CREATE_ARC,

  [BASIC_TOOL_ID.ELLIPSE]: BASIC_COMMAND_ID.CREATE_ELLIPSE,

  [BASIC_TOOL_ID.SPLINE]: BASIC_COMMAND_ID.CREATE_SPLINE,

  [BASIC_TOOL_ID.CONSTRUCTION]: BASIC_COMMAND_ID.SET_CONSTRUCTION,

  [BASIC_TOOL_ID.TRIM]: BASIC_COMMAND_ID.TRIM,

  [BASIC_TOOL_ID.OFFSET]: BASIC_COMMAND_ID.OFFSET,

  [BASIC_TOOL_ID.MOVE]: BASIC_COMMAND_ID.MOVE,

  [BASIC_TOOL_ID.ROTATE]: BASIC_COMMAND_ID.ROTATE,

  [BASIC_TOOL_ID.SCALE]: BASIC_COMMAND_ID.SCALE,

  [BASIC_TOOL_ID.MIRROR]: BASIC_COMMAND_ID.MIRROR,

  [BASIC_TOOL_ID.DUPLICATE]: BASIC_COMMAND_ID.DUPLICATE,

  [BASIC_TOOL_ID.DELETE]: BASIC_COMMAND_ID.DELETE,

  [BASIC_TOOL_ID.RENAME]: BASIC_COMMAND_ID.RENAME,

  [BASIC_TOOL_ID.SHOW]: BASIC_COMMAND_ID.SHOW,

  [BASIC_TOOL_ID.HIDE]: BASIC_COMMAND_ID.HIDE,

  [BASIC_TOOL_ID.LOCK]: BASIC_COMMAND_ID.LOCK,

  [BASIC_TOOL_ID.UNLOCK]: BASIC_COMMAND_ID.UNLOCK,

  [BASIC_TOOL_ID.RECTANGULAR_ARRAY]: BASIC_COMMAND_ID.RECTANGULAR_ARRAY,

  [BASIC_TOOL_ID.POLAR_ARRAY]: BASIC_COMMAND_ID.POLAR_ARRAY,

  [BASIC_TOOL_ID.UNDO]: BASIC_COMMAND_ID.UNDO,

  [BASIC_TOOL_ID.REDO]: BASIC_COMMAND_ID.REDO,
});

/* =========================================================
   SECTION 31 — COMMAND CATEGORY MAPPING
   ========================================================= */

function createCommandCategoryMap() {
  const entries = Object.create(null);

  for (const command of Object.values(BASIC_COMMAND_ID)) {
    const category = command.split(".")[0];

    if (!Object.values(BASIC_COMMAND_CATEGORY).includes(category)) {
      throw new Error(`Unsupported command category: ${category}`);
    }

    entries[command] = category;
  }

  return Object.freeze(entries);
}

export const BASIC_COMMAND_CATEGORY_MAP = createCommandCategoryMap();

/* =========================================================
   SECTION 32 — COMMAND CAPABILITY MAPPING
   ========================================================= */

export const BASIC_COMMAND_CAPABILITY_MAP = Object.freeze({
  [BASIC_COMMAND_CATEGORY.SKETCH]: BASIC_CAPABILITY.SKETCH_PRIMITIVE_EXECUTION,

  [BASIC_COMMAND_CATEGORY.TRANSFORM]:
    BASIC_CAPABILITY.TRANSFORM_COMMAND_EXECUTION,

  [BASIC_COMMAND_CATEGORY.OBJECT]: BASIC_CAPABILITY.OBJECT_COMMAND_EXECUTION,

  [BASIC_COMMAND_CATEGORY.ARRAY]: BASIC_CAPABILITY.ARRAY_COMMAND_EXECUTION,

  [BASIC_COMMAND_CATEGORY.CONSTRAINT]: BASIC_CAPABILITY.CONSTRAINT_SOLVING,

  [BASIC_COMMAND_CATEGORY.HISTORY]: BASIC_CAPABILITY.COMMAND_HISTORY_EXECUTION,
});

/* =========================================================
   SECTION 33 — TOOL CATEGORY MAPPING
   ========================================================= */

function createToolCategoryMap() {
  const entries = Object.create(null);

  const generalTools = new Set(Object.values(BASIC_GENERAL_TOOL));

  for (const tool of Object.values(BASIC_TOOL_ID)) {
    if (generalTools.has(tool)) {
      entries[tool] =
        tool === BASIC_GENERAL_TOOL.MEASURE
          ? BASIC_TOOL_CATEGORY.MEASUREMENT
          : BASIC_TOOL_CATEGORY.GENERAL;

      continue;
    }

    const category = tool.split(".")[0];

    if (!Object.values(BASIC_TOOL_CATEGORY).includes(category)) {
      throw new Error(`Unsupported tool category: ${category}`);
    }

    entries[tool] = category;
  }

  return Object.freeze(entries);
}

export const BASIC_TOOL_CATEGORY_MAP = createToolCategoryMap();

/* =========================================================
   SECTION 34 — TOOL AVAILABILITY STATES
   ========================================================= */

export const BASIC_TOOL_AVAILABILITY = createEnum({
  AVAILABLE: "available",

  PLANNED: "planned",

  DISABLED: "disabled",

  UNSUPPORTED: "unsupported",

  UNVERIFIED: "unverified",
});

/**
 * All Phase 5 execution remains disabled.
 *
 * General workspace tools may already exist
 * in Phase 4, but their runtime availability
 * cannot be verified by this module.
 */

/* =========================================================
   SECTION 35 — CONSTANT GROUP IDENTIFIERS
   ========================================================= */

export const BASIC_CONSTANT_GROUP = createEnum({
  TOOL_CATEGORY: "toolCategory",

  TOOL_ID: "toolId",

  GENERAL_TOOL: "generalTool",

  SKETCH_TOOL: "sketchTool",

  SKETCH_PRIMITIVE: "sketchPrimitive",

  SKETCH_ENTITY_TYPE: "sketchEntityType",

  SKETCH_ENTITY_ROLE: "sketchEntityRole",

  SKETCH_PROFILE_TYPE: "sketchProfileType",

  SKETCH_STATUS: "sketchStatus",

  TRANSFORM_TYPE: "transformType",

  TRANSFORM_TOOL: "transformTool",

  TRANSFORM_AXIS: "transformAxis",

  TRANSFORM_MODE: "transformMode",

  SCALE_MODE: "scaleMode",

  OBJECT_COMMAND: "objectCommand",

  OBJECT_VISIBILITY: "objectVisibility",

  OBJECT_LOCK_STATE: "objectLockState",

  ARRAY_TYPE: "arrayType",

  ARRAY_COMMAND: "arrayCommand",

  ARRAY_SOURCE_MODE: "arraySourceMode",

  HISTORY_COMMAND: "historyCommand",

  HISTORY_ACTION: "historyAction",

  TRANSACTION_STATUS: "transactionStatus",

  COMMAND_ID: "commandId",

  COMMAND_CATEGORY: "commandCategory",

  COMMAND_STATUS: "commandStatus",

  COMMAND_EXECUTION_MODE: "commandExecutionMode",

  COMMAND_SOURCE: "commandSource",

  COMMAND_RESULT: "commandResult",

  SNAP_MODE: "snapMode",

  SNAP_CANDIDATE_TYPE: "snapCandidateType",

  SNAP_STATUS: "snapStatus",

  CONSTRAINT_TYPE: "constraintType",

  CONSTRAINT_CATEGORY: "constraintCategory",

  CONSTRAINT_STATUS: "constraintStatus",

  CONSTRAINT_COMMAND: "constraintCommand",

  CONSTRUCTION_PLANE: "constructionPlane",

  COORDINATE_SPACE: "coordinateSpace",

  PIVOT_MODE: "pivotMode",

  INTERACTION_STATE: "interactionState",

  POINTER_STATE: "pointerState",

  INPUT_MODE: "inputMode",

  NUMERIC_INPUT_STATUS: "numericInputStatus",

  SELECTION_MODE: "selectionMode",

  SELECTION_ACTION: "selectionAction",

  SELECTION_TARGET: "selectionTarget",

  PREVIEW_STATE: "previewState",

  PREVIEW_TYPE: "previewType",

  PREVIEW_RESOURCE_TYPE: "previewResourceType",

  RESOURCE_OWNERSHIP: "resourceOwnership",

  MEASUREMENT_TYPE: "measurementType",

  VALIDATION_STATUS: "validationStatus",

  VALIDATION_SEVERITY: "validationSeverity",

  VALIDATION_ERROR: "validationError",

  ERROR_CATEGORY: "errorCategory",

  DIAGNOSTIC_STATUS: "diagnosticStatus",

  DIAGNOSTIC_CATEGORY: "diagnosticCategory",

  DIAGNOSTIC_ID: "diagnosticId",

  CAPABILITY: "capability",

  TOOL_AVAILABILITY: "toolAvailability",
});

/* =========================================================
   SECTION 36 — CENTRAL CONSTANTS REGISTRY
   ========================================================= */

export const BASIC_TOOLS_CONSTANTS = Object.freeze({
  toolCategory: BASIC_TOOL_CATEGORY,

  toolId: BASIC_TOOL_ID,

  generalTool: BASIC_GENERAL_TOOL,

  sketchTool: BASIC_SKETCH_TOOL,

  sketchPrimitive: BASIC_SKETCH_PRIMITIVE,

  sketchEntityType: BASIC_SKETCH_ENTITY_TYPE,

  sketchEntityRole: BASIC_SKETCH_ENTITY_ROLE,

  sketchProfileType: BASIC_SKETCH_PROFILE_TYPE,

  sketchStatus: BASIC_SKETCH_STATUS,

  transformType: BASIC_TRANSFORM_TYPE,

  transformTool: BASIC_TRANSFORM_TOOL,

  transformAxis: BASIC_TRANSFORM_AXIS,

  transformMode: BASIC_TRANSFORM_MODE,

  scaleMode: BASIC_SCALE_MODE,

  objectCommand: BASIC_OBJECT_COMMAND,

  objectVisibility: BASIC_OBJECT_VISIBILITY,

  objectLockState: BASIC_OBJECT_LOCK_STATE,

  arrayType: BASIC_ARRAY_TYPE,

  arrayCommand: BASIC_ARRAY_COMMAND,

  arraySourceMode: BASIC_ARRAY_SOURCE_MODE,

  historyCommand: BASIC_HISTORY_COMMAND,

  historyAction: BASIC_HISTORY_ACTION,

  transactionStatus: BASIC_TRANSACTION_STATUS,

  commandId: BASIC_COMMAND_ID,

  commandCategory: BASIC_COMMAND_CATEGORY,

  commandStatus: BASIC_COMMAND_STATUS,

  commandExecutionMode: BASIC_COMMAND_EXECUTION_MODE,

  commandSource: BASIC_COMMAND_SOURCE,

  commandResult: BASIC_COMMAND_RESULT,

  snapMode: BASIC_SNAP_MODE,

  snapCandidateType: BASIC_SNAP_CANDIDATE_TYPE,

  snapStatus: BASIC_SNAP_STATUS,

  constraintType: BASIC_CONSTRAINT_TYPE,

  constraintCategory: BASIC_CONSTRAINT_CATEGORY,

  constraintStatus: BASIC_CONSTRAINT_STATUS,

  constraintCommand: BASIC_CONSTRAINT_COMMAND,

  constructionPlane: BASIC_CONSTRUCTION_PLANE,

  coordinateSpace: BASIC_COORDINATE_SPACE,

  pivotMode: BASIC_PIVOT_MODE,

  interactionState: BASIC_INTERACTION_STATE,

  pointerState: BASIC_POINTER_STATE,

  inputMode: BASIC_INPUT_MODE,

  numericInputStatus: BASIC_NUMERIC_INPUT_STATUS,

  selectionMode: BASIC_SELECTION_MODE,

  selectionAction: BASIC_SELECTION_ACTION,

  selectionTarget: BASIC_SELECTION_TARGET,

  previewState: BASIC_PREVIEW_STATE,

  previewType: BASIC_PREVIEW_TYPE,

  previewResourceType: BASIC_PREVIEW_RESOURCE_TYPE,

  resourceOwnership: BASIC_RESOURCE_OWNERSHIP,

  measurementType: BASIC_MEASUREMENT_TYPE,

  validationStatus: BASIC_VALIDATION_STATUS,

  validationSeverity: BASIC_VALIDATION_SEVERITY,

  validationError: BASIC_VALIDATION_ERROR,

  errorCategory: BASIC_ERROR_CATEGORY,

  diagnosticStatus: BASIC_DIAGNOSTIC_STATUS,

  diagnosticCategory: BASIC_DIAGNOSTIC_CATEGORY,

  diagnosticId: BASIC_DIAGNOSTIC_ID,

  capability: BASIC_CAPABILITY,

  toolAvailability: BASIC_TOOL_AVAILABILITY,
});

/* =========================================================
   SECTION 37 — CONSTANT LOOKUP INDEXES
   ========================================================= */

const CONSTANT_VALUE_INDEX = new Map();

const CONSTANT_KEY_INDEX = new Map();

for (const [group, constants] of Object.entries(BASIC_TOOLS_CONSTANTS)) {
  CONSTANT_VALUE_INDEX.set(group, new Set(Object.values(constants)));

  CONSTANT_KEY_INDEX.set(
    group,
    new Map(Object.entries(constants).map(([key, value]) => [value, key])),
  );
}

/**
 * Internal Map and Set instances are not exported.
 * Public consumers receive immutable values.
 */

/* =========================================================
   SECTION 38 — SAFE CONSTANT ACCESSORS
   ========================================================= */

export function getBasicToolsConstants() {
  return BASIC_TOOLS_CONSTANTS;
}

export function getBasicConstantGroups() {
  return Object.freeze(Object.keys(BASIC_TOOLS_CONSTANTS));
}

export function getBasicConstantGroup(group) {
  if (!isSafeKey(group)) {
    return null;
  }

  return getOwnValue(BASIC_TOOLS_CONSTANTS, group) ?? null;
}

export function getBasicConstantValue(group, key, fallback = undefined) {
  const constants = getBasicConstantGroup(group);

  if (!constants || !isSafeKey(key)) {
    return fallback;
  }

  return getOwnValue(constants, key) ?? fallback;
}

export function getBasicConstantValues(group) {
  const constants = getBasicConstantGroup(group);

  if (!constants) {
    return EMPTY_ARRAY;
  }

  return Object.freeze(Object.values(constants));
}

export function getBasicConstantKeys(group) {
  const constants = getBasicConstantGroup(group);

  if (!constants) {
    return EMPTY_ARRAY;
  }

  return Object.freeze(Object.keys(constants));
}

export function getBasicConstantKey(group, value) {
  if (!isSafeKey(group) || !isValidIdentifier(value)) {
    return null;
  }

  return CONSTANT_KEY_INDEX.get(group)?.get(value) ?? null;
}

export function getBasicConstantEntries(group) {
  const constants = getBasicConstantGroup(group);

  if (!constants) {
    return EMPTY_ARRAY;
  }

  return deepFreeze(
    Object.entries(constants).map(([key, value]) => ({
      key,
      value,
    })),
  );
}

/* =========================================================
   SECTION 39 — IDENTIFIER VALIDATION
   ========================================================= */

export function isBasicConstantGroup(group) {
  return isSafeKey(group) && hasOwn(BASIC_TOOLS_CONSTANTS, group);
}

export function isBasicConstantIdentifier(group, value) {
  if (!isSafeKey(group) || !isValidIdentifier(value)) {
    return false;
  }

  return CONSTANT_VALUE_INDEX.get(group)?.has(value) === true;
}

export function validateBasicIdentifier(group, value) {
  if (!isBasicConstantGroup(group)) {
    return Object.freeze({
      valid: false,

      code: BASIC_VALIDATION_ERROR.UNKNOWN_IDENTIFIER,

      message: "Unknown constant group.",
    });
  }

  if (!isValidIdentifier(value)) {
    return Object.freeze({
      valid: false,

      code: BASIC_VALIDATION_ERROR.INVALID_IDENTIFIER,

      message: "Invalid identifier format.",
    });
  }

  if (!isBasicConstantIdentifier(group, value)) {
    return Object.freeze({
      valid: false,

      code: BASIC_VALIDATION_ERROR.UNKNOWN_IDENTIFIER,

      message: "Identifier is not registered in this group.",
    });
  }

  return Object.freeze({
    valid: true,

    code: null,

    message: "Identifier is valid.",

    group,

    value,
  });
}

/* =========================================================
   SECTION 40 — DOMAIN IDENTIFIER VALIDATORS
   ========================================================= */

export function isBasicToolId(value) {
  return isBasicConstantIdentifier(BASIC_CONSTANT_GROUP.TOOL_ID, value);
}

export function isBasicSketchPrimitive(value) {
  return isBasicConstantIdentifier(
    BASIC_CONSTANT_GROUP.SKETCH_PRIMITIVE,
    value,
  );
}

export function isBasicSketchEntityType(value) {
  return isBasicConstantIdentifier(
    BASIC_CONSTANT_GROUP.SKETCH_ENTITY_TYPE,
    value,
  );
}

export function isBasicTransformType(value) {
  return isBasicConstantIdentifier(BASIC_CONSTANT_GROUP.TRANSFORM_TYPE, value);
}

export function isBasicCommandId(value) {
  return isBasicConstantIdentifier(BASIC_CONSTANT_GROUP.COMMAND_ID, value);
}

export function isBasicCommandStatus(value) {
  return isBasicConstantIdentifier(BASIC_CONSTANT_GROUP.COMMAND_STATUS, value);
}

export function isBasicSnapMode(value) {
  return isBasicConstantIdentifier(BASIC_CONSTANT_GROUP.SNAP_MODE, value);
}

export function isBasicConstraintType(value) {
  return isBasicConstantIdentifier(BASIC_CONSTANT_GROUP.CONSTRAINT_TYPE, value);
}

export function isBasicConstructionPlane(value) {
  return isBasicConstantIdentifier(
    BASIC_CONSTANT_GROUP.CONSTRUCTION_PLANE,
    value,
  );
}

export function isBasicCoordinateSpace(value) {
  return isBasicConstantIdentifier(
    BASIC_CONSTANT_GROUP.COORDINATE_SPACE,
    value,
  );
}

export function isBasicPivotMode(value) {
  return isBasicConstantIdentifier(BASIC_CONSTANT_GROUP.PIVOT_MODE, value);
}

export function isBasicInteractionState(value) {
  return isBasicConstantIdentifier(
    BASIC_CONSTANT_GROUP.INTERACTION_STATE,
    value,
  );
}

export function isBasicSelectionMode(value) {
  return isBasicConstantIdentifier(BASIC_CONSTANT_GROUP.SELECTION_MODE, value);
}

export function isBasicPreviewState(value) {
  return isBasicConstantIdentifier(BASIC_CONSTANT_GROUP.PREVIEW_STATE, value);
}

export function isBasicValidationError(value) {
  return isBasicConstantIdentifier(
    BASIC_CONSTANT_GROUP.VALIDATION_ERROR,
    value,
  );
}

export function isBasicCapability(value) {
  return isBasicConstantIdentifier(BASIC_CONSTANT_GROUP.CAPABILITY, value);
}

/* =========================================================
   SECTION 41 — IDENTIFIER NORMALIZATION
   ========================================================= */

/**
 * Normalization is explicit.
 *
 * Strict validation never silently changes
 * case, whitespace or identifier namespaces.
 */

export function normalizeBasicIdentifier(group, value) {
  if (typeof value !== "string" || value.length > 128) {
    return null;
  }

  const normalized = value.trim();

  if (isBasicConstantIdentifier(group, normalized)) {
    return normalized;
  }

  const constants = getBasicConstantGroup(group);

  if (!constants) {
    return null;
  }

  const matchingValues = Object.values(constants).filter(
    (identifier) => identifier.toLowerCase() === normalized.toLowerCase(),
  );

  return matchingValues.length === 1 ? matchingValues[0] : null;
}

/* =========================================================
   SECTION 42 — DUPLICATE IDENTIFIER VALIDATION
   ========================================================= */

export function findDuplicateBasicIdentifiers(identifiers) {
  if (!Array.isArray(identifiers)) {
    throw new TypeError("Identifiers must be an array.");
  }

  const seen = new Set();

  const duplicates = new Set();

  for (const identifier of identifiers) {
    if (!isValidIdentifier(identifier)) {
      continue;
    }

    if (seen.has(identifier)) {
      duplicates.add(identifier);
    }

    seen.add(identifier);
  }

  return Object.freeze(Array.from(duplicates));
}

export function validateBasicIdentifierList(group, identifiers) {
  if (!isBasicConstantGroup(group) || !Array.isArray(identifiers)) {
    return deepFreeze({
      valid: false,

      total: 0,

      duplicates: [],

      invalidIndexes: [],

      code: BASIC_VALIDATION_ERROR.INVALID_IDENTIFIER,
    });
  }

  const invalidIndexes = [];

  for (let index = 0; index < identifiers.length; index += 1) {
    const descriptor = Object.getOwnPropertyDescriptor(
      identifiers,
      String(index),
    );

    if (
      !descriptor ||
      !hasOwn(descriptor, "value") ||
      !isBasicConstantIdentifier(group, descriptor.value)
    ) {
      invalidIndexes.push(index);
    }
  }

  const validValues = [];

  for (let index = 0; index < identifiers.length; index += 1) {
    const descriptor = Object.getOwnPropertyDescriptor(
      identifiers,
      String(index),
    );

    if (
      descriptor &&
      hasOwn(descriptor, "value") &&
      isBasicConstantIdentifier(group, descriptor.value)
    ) {
      validValues.push(descriptor.value);
    }
  }

  const duplicates = findDuplicateBasicIdentifiers(validValues);

  const valid = invalidIndexes.length === 0 && duplicates.length === 0;

  return deepFreeze({
    valid,

    total: identifiers.length,

    duplicates,

    invalidIndexes,

    code: valid
      ? null
      : invalidIndexes.length > 0
        ? BASIC_VALIDATION_ERROR.INVALID_IDENTIFIER
        : BASIC_VALIDATION_ERROR.DUPLICATE_IDENTIFIER,
  });
}

/* =========================================================
   SECTION 43 — TOOL AND COMMAND ACCESSORS
   ========================================================= */

export function getBasicToolCategory(toolId) {
  if (!isBasicToolId(toolId)) {
    return null;
  }

  return getOwnValue(BASIC_TOOL_CATEGORY_MAP, toolId) ?? null;
}

export function getBasicCommandCategory(commandId) {
  if (!isBasicCommandId(commandId)) {
    return null;
  }

  return getOwnValue(BASIC_COMMAND_CATEGORY_MAP, commandId) ?? null;
}

export function getBasicToolCommand(toolId) {
  if (!isBasicToolId(toolId)) {
    return null;
  }

  return getOwnValue(BASIC_TOOL_COMMAND_MAP, toolId) ?? null;
}

export function getBasicToolPrimitive(toolId) {
  if (!isBasicToolId(toolId)) {
    return null;
  }

  return getOwnValue(BASIC_TOOL_PRIMITIVE_MAP, toolId) ?? null;
}

export function getBasicCommandCapability(commandId) {
  const category = getBasicCommandCategory(commandId);

  if (!category) {
    return null;
  }

  return getOwnValue(BASIC_COMMAND_CAPABILITY_MAP, category) ?? null;
}

export function getBasicConstraintCategory(constraintType) {
  if (!isBasicConstraintType(constraintType)) {
    return null;
  }

  return getOwnValue(BASIC_CONSTRAINT_CATEGORY_MAP, constraintType) ?? null;
}

/* =========================================================
   SECTION 44 — CATEGORY FILTERING
   ========================================================= */

export function getBasicToolsByCategory(category) {
  if (
    !isBasicConstantIdentifier(BASIC_CONSTANT_GROUP.TOOL_CATEGORY, category)
  ) {
    return EMPTY_ARRAY;
  }

  return Object.freeze(
    Object.values(BASIC_TOOL_ID).filter(
      (toolId) => getBasicToolCategory(toolId) === category,
    ),
  );
}

export function getBasicCommandsByCategory(category) {
  if (
    !isBasicConstantIdentifier(BASIC_CONSTANT_GROUP.COMMAND_CATEGORY, category)
  ) {
    return EMPTY_ARRAY;
  }

  return Object.freeze(
    Object.values(BASIC_COMMAND_ID).filter(
      (commandId) => getBasicCommandCategory(commandId) === category,
    ),
  );
}

/* =========================================================
   SECTION 45 — COMMAND LIFECYCLE VALIDATION
   ========================================================= */

export function getBasicAllowedCommandTransitions(status) {
  if (!isBasicCommandStatus(status)) {
    return EMPTY_ARRAY;
  }

  return getOwnValue(BASIC_COMMAND_STATUS_TRANSITIONS, status) ?? EMPTY_ARRAY;
}

export function isBasicTerminalCommandStatus(status) {
  return (
    isBasicCommandStatus(status) &&
    BASIC_COMMAND_TERMINAL_STATUSES.includes(status)
  );
}

export function canTransitionBasicCommandStatus(currentStatus, nextStatus) {
  if (
    !isBasicCommandStatus(currentStatus) ||
    !isBasicCommandStatus(nextStatus)
  ) {
    return false;
  }

  if (isBasicTerminalCommandStatus(currentStatus)) {
    return false;
  }

  return getBasicAllowedCommandTransitions(currentStatus).includes(nextStatus);
}

export function validateBasicCommandTransition(currentStatus, nextStatus) {
  if (
    !isBasicCommandStatus(currentStatus) ||
    !isBasicCommandStatus(nextStatus)
  ) {
    return Object.freeze({
      valid: false,

      code: BASIC_VALIDATION_ERROR.INVALID_COMMAND_STATUS,

      message: "Unknown command lifecycle status.",
    });
  }

  if (!canTransitionBasicCommandStatus(currentStatus, nextStatus)) {
    return Object.freeze({
      valid: false,

      code: BASIC_VALIDATION_ERROR.INVALID_COMMAND_TRANSITION,

      message: "Command lifecycle transition is not permitted.",
    });
  }

  return Object.freeze({
    valid: true,

    code: null,

    currentStatus,

    nextStatus,

    message: "Command lifecycle transition is permitted.",
  });
}

/* =========================================================
   SECTION 46 — CAPABILITY AND AVAILABILITY
   ========================================================= */

export function isBasicRestrictedCapability(capability) {
  return (
    isBasicCapability(capability) &&
    BASIC_RESTRICTED_CAPABILITIES.includes(capability)
  );
}

export function isBasicCommandExecutionEnabled(commandId) {
  if (!isBasicCommandId(commandId)) {
    return false;
  }

  /**
   * Step 5.1.2 does not implement execution.
   *
   * This hard gate prevents future configuration
   * changes from accidentally enabling execution
   * through this constants module.
   */

  return false;
}

export function getBasicToolAvailability(toolId) {
  if (!isBasicToolId(toolId)) {
    return Object.freeze({
      toolId: null,

      status: BASIC_TOOL_AVAILABILITY.UNSUPPORTED,

      enabled: false,

      reason: "Unknown tool identifier.",
    });
  }

  const commandId = getBasicToolCommand(toolId);

  if (!commandId) {
    return Object.freeze({
      toolId,

      status: BASIC_TOOL_AVAILABILITY.UNVERIFIED,

      enabled: false,

      reason:
        "Existing workspace tool availability requires runtime verification.",
    });
  }

  return Object.freeze({
    toolId,

    commandId,

    status: BASIC_TOOL_AVAILABILITY.PLANNED,

    enabled: false,

    reason: "Phase 5 command execution is not implemented.",
  });
}

export function getBasicEnabledCommandIds() {
  return Object.freeze(
    Object.values(BASIC_COMMAND_ID).filter(isBasicCommandExecutionEnabled),
  );
}

/* =========================================================
   SECTION 47 — CONSTRUCTION PLANE ACCESSORS
   ========================================================= */

export function getBasicConstructionPlaneDefinition(plane) {
  if (!isBasicConstructionPlane(plane)) {
    return null;
  }

  return getOwnValue(BASIC_PLANE_DEFINITIONS, plane) ?? null;
}

export function getBasicSnapPriority(mode) {
  if (!isBasicSnapMode(mode)) {
    return null;
  }

  const index = BASIC_SNAP_PRIORITY.indexOf(mode);

  return index >= 0 ? index : null;
}

/* =========================================================
   SECTION 48 — CONSTANT GROUP VALIDATION
   ========================================================= */

export function validateBasicConstantGroup(group) {
  const constants = getBasicConstantGroup(group);

  if (!constants) {
    return deepFreeze({
      valid: false,

      group: null,

      total: 0,

      issues: ["Unknown constant group."],
    });
  }

  const issues = [];

  const values = Object.values(constants);

  if (!Object.isFrozen(constants)) {
    issues.push("Constant group is not immutable.");
  }

  for (const [key, value] of Object.entries(constants)) {
    if (!/^[A-Z][A-Z0-9_]*$/.test(key)) {
      issues.push(`Invalid constant key: ${key}`);
    }

    if (!isValidIdentifier(value)) {
      issues.push(`Invalid constant value: ${key}`);
    }
  }

  const duplicates = findDuplicateBasicIdentifiers(values);

  for (const duplicate of duplicates) {
    issues.push(`Duplicate identifier: ${duplicate}`);
  }

  return deepFreeze({
    valid: issues.length === 0,

    group,

    total: values.length,

    duplicates,

    issues,
  });
}

/* =========================================================
   SECTION 49 — CONSTANTS REGISTRY VALIDATION
   ========================================================= */

export function validateBasicToolsConstants() {
  const groups = getBasicConstantGroups();

  const results = groups.map(validateBasicConstantGroup);

  const issues = [];

  if (!haveSameValues(groups, Object.values(BASIC_CONSTANT_GROUP))) {
    issues.push("Constant group identifiers do not match the registry.");
  }

  if (!Object.isFrozen(BASIC_TOOLS_CONSTANTS)) {
    issues.push("Central constants registry is not immutable.");
  }

  for (const result of results) {
    for (const issue of result.issues) {
      issues.push(`${result.group}: ${issue}`);
    }
  }

  return deepFreeze({
    valid: issues.length === 0,

    version: BASIC_TOOLS_CONSTANTS_VERSION,

    totalGroups: groups.length,

    totalIdentifiers: results.reduce(
      (total, result) => total + result.total,
      0,
    ),

    issueCount: issues.length,

    issues,

    groups: results,
  });
}

/* =========================================================
   SECTION 50 — COMMAND TRANSITION REGISTRY VALIDATION
   ========================================================= */

export function validateBasicCommandTransitionRegistry() {
  const issues = [];

  const statuses = Object.values(BASIC_COMMAND_STATUS);

  if (
    !haveSameValues(Object.keys(BASIC_COMMAND_STATUS_TRANSITIONS), statuses)
  ) {
    issues.push("Command transition registry does not cover all statuses.");
  }

  for (const status of statuses) {
    const transitions = getBasicAllowedCommandTransitions(status);

    const validation = validateBasicIdentifierList(
      BASIC_CONSTANT_GROUP.COMMAND_STATUS,
      transitions,
    );

    if (!validation.valid) {
      issues.push(`Invalid transitions for status: ${status}`);
    }

    if (isBasicTerminalCommandStatus(status) && transitions.length > 0) {
      issues.push(`Terminal status has outgoing transitions: ${status}`);
    }

    if (transitions.includes(status)) {
      issues.push(`Self-transition is not permitted: ${status}`);
    }

    if (!isBasicTerminalCommandStatus(status) && transitions.length === 0) {
      issues.push(`Non-terminal status has no outgoing transitions: ${status}`);
    }
  }

  return deepFreeze({
    valid: issues.length === 0,

    totalStatuses: statuses.length,

    totalTerminalStatuses: BASIC_COMMAND_TERMINAL_STATUSES.length,

    issueCount: issues.length,

    issues,
  });
}

/* =========================================================
   SECTION 51 — COMMAND MAPPING VALIDATION
   ========================================================= */

export function validateBasicCommandMappings() {
  const issues = [];

  for (const commandId of Object.values(BASIC_COMMAND_ID)) {
    const category = getBasicCommandCategory(commandId);

    const capability = getBasicCommandCapability(commandId);

    if (
      !isBasicConstantIdentifier(
        BASIC_CONSTANT_GROUP.COMMAND_CATEGORY,
        category,
      )
    ) {
      issues.push(`Missing command category: ${commandId}`);
    }

    if (!isBasicCapability(capability)) {
      issues.push(`Missing command capability: ${commandId}`);
    }
  }

  for (const [toolId, commandId] of Object.entries(BASIC_TOOL_COMMAND_MAP)) {
    if (!isBasicToolId(toolId)) {
      issues.push(`Unknown mapped tool: ${toolId}`);
    }

    if (!isBasicCommandId(commandId)) {
      issues.push(`Unknown mapped command: ${commandId}`);
    }

    if (getBasicToolCategory(toolId) !== getBasicCommandCategory(commandId)) {
      issues.push(`Tool and command category mismatch: ${toolId}`);
    }
  }

  for (const [toolId, primitive] of Object.entries(BASIC_TOOL_PRIMITIVE_MAP)) {
    if (!isBasicToolId(toolId) || !isBasicSketchPrimitive(primitive)) {
      issues.push(`Invalid primitive mapping: ${toolId}`);
    }

    if (getBasicToolCategory(toolId) !== BASIC_TOOL_CATEGORY.SKETCH) {
      issues.push(`Primitive mapped to non-sketch tool: ${toolId}`);
    }
  }

  if (
    !haveSameValues(
      Object.values(BASIC_TOOL_PRIMITIVE_MAP),
      Object.values(BASIC_SKETCH_PRIMITIVE),
    )
  ) {
    issues.push("Sketch tool mappings do not cover all primitives.");
  }

  for (const constraint of Object.values(BASIC_CONSTRAINT_TYPE)) {
    if (
      !isBasicConstantIdentifier(
        BASIC_CONSTANT_GROUP.CONSTRAINT_CATEGORY,
        getBasicConstraintCategory(constraint),
      )
    ) {
      issues.push(`Missing constraint category: ${constraint}`);
    }
  }

  return deepFreeze({
    valid: issues.length === 0,

    totalCommands: Object.keys(BASIC_COMMAND_ID).length,

    totalToolMappings: Object.keys(BASIC_TOOL_COMMAND_MAP).length,

    totalPrimitiveMappings: Object.keys(BASIC_TOOL_PRIMITIVE_MAP).length,

    issueCount: issues.length,

    issues,
  });
}

/* =========================================================
   SECTION 52 — CONFIGURATION COMPATIBILITY
   ========================================================= */

export function validateBasicConstantsConfigCompatibility(
  configuration = BASIC_TOOLS_DEFAULT_CONFIG,
) {
  const checks = [];

  function check(id, condition, message) {
    checks.push(
      createDiagnosticCheck(
        id,

        condition
          ? BASIC_DIAGNOSTIC_STATUS.PASSED
          : BASIC_DIAGNOSTIC_STATUS.FAILED,

        message,
      ),
    );
  }

  const validation = validateBasicToolsConfig(configuration);

  check(
    BASIC_DIAGNOSTIC_ID.CONFIGURATION_VALID,

    validation.valid,

    validation.valid
      ? "Basic tools configuration is valid."
      : "Basic tools configuration is invalid.",
  );

  /**
   * Do not access nested configuration values
   * after structural validation fails.
   */

  if (!validation.valid) {
    return deepFreeze({
      compatible: false,

      status: BASIC_DIAGNOSTIC_STATUS.FAILED,

      summary: {
        total: checks.length,

        passed: 0,

        failed: checks.length,
      },

      configurationValidation: validation,

      checks,

      runtimeVerified: false,
    });
  }

  check(
    BASIC_DIAGNOSTIC_ID.PRIMITIVES_COMPATIBLE,

    haveSameValues(
      Object.values(BASIC_SKETCH_PRIMITIVE),

      Object.keys(configuration.sketch.primitives),
    ),

    "Sketch primitive identifiers match configuration.",
  );

  check(
    BASIC_DIAGNOSTIC_ID.TRANSFORMS_COMPATIBLE,

    Object.values(BASIC_TRANSFORM_TYPE).every(
      (type) =>
        hasOwn(configuration.transforms, type) &&
        configuration.transforms[type].planned === true,
    ) &&
      haveSameValues(
        Object.values(BASIC_TRANSFORM_AXIS),

        configuration.transforms.rotate.supportedAxes,
      ),

    "Transformation identifiers match configuration.",
  );

  check(
    BASIC_DIAGNOSTIC_ID.COMMAND_STATUSES_COMPATIBLE,

    haveSameValues(
      Object.values(BASIC_COMMAND_STATUS),

      configuration.commands.statuses,
    ),

    "Command lifecycle statuses match configuration.",
  );

  check(
    BASIC_DIAGNOSTIC_ID.SNAPPING_COMPATIBLE,

    Object.values(BASIC_SNAP_MODE)
      .filter((mode) => mode !== BASIC_SNAP_MODE.NONE)
      .every(
        (mode) =>
          hasOwn(configuration.snapping, mode) &&
          configuration.snapping[mode].planned === true,
      ) && isBasicSnapMode(configuration.snapping.defaultMode),

    "Snapping identifiers match configuration.",
  );

  check(
    BASIC_DIAGNOSTIC_ID.SNAP_PRIORITY_COMPATIBLE,

    haveSameValues(
      BASIC_SNAP_PRIORITY,

      Object.values(BASIC_SNAP_CANDIDATE_TYPE),
    ) &&
      BASIC_SNAP_PRIORITY.every(
        (mode, index) => configuration.snapping.priority[index] === mode,
      ),

    "Snap candidate priority matches configuration.",
  );

  check(
    BASIC_DIAGNOSTIC_ID.CONSTRAINTS_COMPATIBLE,

    haveSameValues(
      Object.values(BASIC_CONSTRAINT_TYPE),

      configuration.constraints.supportedTypes,
    ),

    "Constraint identifiers match configuration.",
  );

  check(
    BASIC_DIAGNOSTIC_ID.PLANES_COMPATIBLE,

    haveSameValues(
      Object.values(BASIC_CONSTRUCTION_PLANE),

      configuration.coordinates.supportedPlanes,
    ) &&
      isBasicConstructionPlane(configuration.coordinates.defaultPlane) &&
      BASIC_DEFAULT_CONSTRUCTION_PLANE ===
        configuration.coordinates.defaultPlane,

    "Construction plane identifiers match configuration.",
  );

  check(
    BASIC_DIAGNOSTIC_ID.COORDINATES_COMPATIBLE,

    BASIC_COORDINATE_SYSTEM.HANDEDNESS ===
      configuration.coordinates.handedness &&
      BASIC_COORDINATE_SYSTEM.UP_AXIS === configuration.coordinates.upAxis &&
      BASIC_COORDINATE_SYSTEM.LENGTH_UNIT ===
        configuration.coordinates.lengthUnit &&
      BASIC_COORDINATE_SYSTEM.ANGLE_UNIT ===
        configuration.coordinates.angleUnit,

    "Coordinate system and units match configuration.",
  );

  check(
    BASIC_DIAGNOSTIC_ID.COORDINATE_SPACES_COMPATIBLE,

    haveSameValues(
      Object.values(BASIC_COORDINATE_SPACE),

      configuration.transforms.supportedCoordinateSpaces,
    ) &&
      BASIC_DEFAULT_COORDINATE_SPACE ===
        configuration.transforms.defaultCoordinateSpace,

    "Coordinate spaces match configuration.",
  );

  check(
    BASIC_DIAGNOSTIC_ID.PIVOTS_COMPATIBLE,

    haveSameValues(
      Object.values(BASIC_PIVOT_MODE),

      configuration.transforms.supportedPivots,
    ) && BASIC_DEFAULT_PIVOT_MODE === configuration.transforms.defaultPivot,

    "Pivot modes match configuration.",
  );

  check(
    BASIC_DIAGNOSTIC_ID.CAPABILITIES_DISABLED,

    BASIC_RESTRICTED_CAPABILITIES.every(
      (capability) =>
        configuration.features[capability] === false &&
        !isBasicToolsCapabilityEnabled(capability),
    ) &&
      configuration.features.commandExecution === false &&
      getBasicEnabledCommandIds().length === 0,

    "Restricted execution capabilities remain disabled.",
  );

  const passed = checks.filter((item) => item.passed).length;

  const failed = checks.length - passed;

  return deepFreeze({
    compatible: failed === 0,

    status:
      failed === 0
        ? BASIC_DIAGNOSTIC_STATUS.PASSED
        : BASIC_DIAGNOSTIC_STATUS.FAILED,

    summary: {
      total: checks.length,

      passed,

      failed,
    },

    configurationValidation: validation,

    checks,

    runtimeVerified: false,
  });
}

/* =========================================================
   SECTION 53 — WORKSPACE COMPATIBILITY
   ========================================================= */

export function validateBasicConstantsWorkspaceCompatibility(
  workspace = EMPTY_OBJECT,
) {
  const report = validateBasicToolsWorkspaceCompatibility(workspace);

  return deepFreeze({
    compatible: report.compatible,

    status: report.status,

    summary: report.summary,

    checks: report.checks,

    phase4AcceptanceVerified: false,

    runtimeVerified: false,
  });
}

/* =========================================================
   SECTION 54 — CENTRAL CONSTANTS DIAGNOSTICS
   ========================================================= */

export function createBasicToolsConstantsDiagnostics({
  configuration = BASIC_TOOLS_DEFAULT_CONFIG,

  workspace = EMPTY_OBJECT,
} = EMPTY_OBJECT) {
  const constants = validateBasicToolsConstants();

  const configurationCompatibility =
    validateBasicConstantsConfigCompatibility(configuration);

  const commandTransitions = validateBasicCommandTransitionRegistry();

  const commandMappings = validateBasicCommandMappings();

  const workspaceCompatibility =
    validateBasicConstantsWorkspaceCompatibility(workspace);

  const checks = [
    createDiagnosticCheck(
      BASIC_DIAGNOSTIC_ID.CONSTANTS_IMMUTABLE,

      constants.valid
        ? BASIC_DIAGNOSTIC_STATUS.PASSED
        : BASIC_DIAGNOSTIC_STATUS.FAILED,

      "Central constants registry validation.",
    ),

    createDiagnosticCheck(
      BASIC_DIAGNOSTIC_ID.IDENTIFIERS_UNIQUE,

      constants.groups.every((group) => group.duplicates?.length === 0)
        ? BASIC_DIAGNOSTIC_STATUS.PASSED
        : BASIC_DIAGNOSTIC_STATUS.FAILED,

      "Identifier uniqueness within constant groups.",
    ),

    ...configurationCompatibility.checks,

    createDiagnosticCheck(
      BASIC_DIAGNOSTIC_ID.COMMAND_TRANSITIONS_VALID,

      commandTransitions.valid
        ? BASIC_DIAGNOSTIC_STATUS.PASSED
        : BASIC_DIAGNOSTIC_STATUS.FAILED,

      "Command lifecycle transition registry validation.",
    ),

    createDiagnosticCheck(
      BASIC_DIAGNOSTIC_ID.COMMAND_REGISTRY_VALID,

      commandMappings.valid
        ? BASIC_DIAGNOSTIC_STATUS.PASSED
        : BASIC_DIAGNOSTIC_STATUS.FAILED,

      "Tool, command and capability mapping validation.",
    ),

    createDiagnosticCheck(
      BASIC_DIAGNOSTIC_ID.WORKSPACE_COMPATIBLE,

      workspaceCompatibility.status,

      "Phase 4 workspace compatibility evidence.",
    ),

    createDiagnosticCheck(
      BASIC_DIAGNOSTIC_ID.RUNTIME_VERIFIED,

      BASIC_DIAGNOSTIC_STATUS.UNVERIFIED,

      "Browser runtime integration has not been verified.",
    ),
  ];

  const summary = {
    total: checks.length,

    passed: checks.filter(
      (check) => check.status === BASIC_DIAGNOSTIC_STATUS.PASSED,
    ).length,

    failed: checks.filter(
      (check) => check.status === BASIC_DIAGNOSTIC_STATUS.FAILED,
    ).length,

    warnings: checks.filter(
      (check) => check.status === BASIC_DIAGNOSTIC_STATUS.WARNING,
    ).length,

    unverified: checks.filter(
      (check) => check.status === BASIC_DIAGNOSTIC_STATUS.UNVERIFIED,
    ).length,
  };

  return deepFreeze({
    version: BASIC_TOOLS_CONSTANTS_VERSION,

    phase: BASIC_TOOLS_CONSTANTS_PHASE,

    diagnosticType: "basic-tools-constants",

    status:
      summary.failed > 0
        ? BASIC_DIAGNOSTIC_STATUS.FAILED
        : summary.warnings > 0
          ? BASIC_DIAGNOSTIC_STATUS.WARNING
          : summary.unverified > 0
            ? BASIC_DIAGNOSTIC_STATUS.UNVERIFIED
            : BASIC_DIAGNOSTIC_STATUS.PASSED,

    summary,

    constants,

    configurationCompatibility,

    commandTransitions,

    commandMappings,

    workspaceCompatibility,

    checks,

    implementation: {
      constantsDelivered: true,

      commandExecutionImplemented: false,

      geometryExecutionImplemented: false,

      constraintSolverImplemented: false,

      runtimeVerified: false,
    },

    phase4AcceptanceVerified: false,

    deferredPhase3StepCount: 5,
  });
}

/* =========================================================
   SECTION 55 — DIAGNOSTIC REPORT ACCESSORS
   ========================================================= */

export function filterBasicConstantsDiagnostics(report, status) {
  if (
    !Array.isArray(report?.checks) ||
    !isBasicConstantIdentifier(BASIC_CONSTANT_GROUP.DIAGNOSTIC_STATUS, status)
  ) {
    return EMPTY_ARRAY;
  }

  return Object.freeze(
    report.checks.filter((check) => check?.status === status),
  );
}

export function createBasicConstantsDiagnosticRows(report) {
  if (!Array.isArray(report?.checks)) {
    return EMPTY_ARRAY;
  }

  return deepFreeze(
    report.checks.filter(isPlainObject).map((check) => ({
      id: typeof check.id === "string" ? check.id : "unknown",

      status: typeof check.status === "string" ? check.status : "unverified",

      message: typeof check.message === "string" ? check.message : "",
    })),
  );
}

export function serializeBasicConstantsDiagnostics(report, pretty = true) {
  return JSON.stringify(report, null, pretty ? 2 : 0);
}

export function printBasicConstantsDiagnostics(report, logger = console) {
  if (!logger || typeof logger.log !== "function") {
    return false;
  }

  logger.log("JewelCAD Studio — Basic Tools Constants");

  logger.log(report?.summary ?? EMPTY_OBJECT);

  const rows = createBasicConstantsDiagnosticRows(report);

  if (typeof logger.table === "function") {
    logger.table(rows);
  } else {
    logger.log(rows);
  }

  return true;
}

/* =========================================================
   SECTION 56 — ISOLATED SELF-CHECKS
   ========================================================= */

export function runBasicToolsConstantsSelfChecks() {
  const checks = [];

  function check(id, callback) {
    try {
      const passed = callback() === true;

      checks.push(
        createDiagnosticCheck(
          id,

          passed
            ? BASIC_DIAGNOSTIC_STATUS.PASSED
            : BASIC_DIAGNOSTIC_STATUS.FAILED,

          passed ? "Check passed." : "Expected condition was not satisfied.",
        ),
      );
    } catch (error) {
      checks.push(
        createDiagnosticCheck(
          id,

          BASIC_DIAGNOSTIC_STATUS.FAILED,

          error instanceof Error
            ? error.message
            : "Unexpected self-check error.",
        ),
      );
    }
  }

  function rejects(callback) {
    try {
      callback();

      return false;
    } catch {
      return true;
    }
  }

  /* -------------------------------------------------------
     Group 1 — Registry and immutability
     ------------------------------------------------------- */

  check(
    "registry.valid",

    () => validateBasicToolsConstants().valid,
  );

  check(
    "registry.root-frozen",

    () => Object.isFrozen(BASIC_TOOLS_CONSTANTS),
  );

  check(
    "registry.groups-frozen",

    () => Object.values(BASIC_TOOLS_CONSTANTS).every(Object.isFrozen),
  );

  check(
    "registry.transitions-frozen",

    () =>
      Object.isFrozen(BASIC_COMMAND_STATUS_TRANSITIONS) &&
      Object.values(BASIC_COMMAND_STATUS_TRANSITIONS).every(Object.isFrozen),
  );

  check(
    "registry.group-coverage",

    () =>
      haveSameValues(
        getBasicConstantGroups(),

        Object.values(BASIC_CONSTANT_GROUP),
      ),
  );

  check(
    "registry.reject-duplicate-values",

    () =>
      rejects(() =>
        createEnum({
          FIRST: "duplicate",

          SECOND: "duplicate",
        }),
      ),
  );

  check(
    "registry.reject-generated-key-collision",

    () => rejects(() => createEnumFromValues(["test-value", "testValue"])),
  );

  check(
    "registry.reject-invalid-key",

    () =>
      rejects(() =>
        createEnum({
          invalidKey: "valid",
        }),
      ),
  );

  check(
    "registry.reject-invalid-value",

    () =>
      rejects(() =>
        createEnum({
          INVALID: "invalid identifier",
        }),
      ),
  );

  check(
    "registry.reject-accessor",

    () => {
      let getterExecuted = false;

      const fixture = {};

      Object.defineProperty(fixture, "INVALID", {
        enumerable: true,

        get() {
          getterExecuted = true;

          return "invalid";
        },
      });

      return rejects(() => createEnum(fixture)) && getterExecuted === false;
    },
  );

  /* -------------------------------------------------------
     Group 2 — Safe accessors
     ------------------------------------------------------- */

  check(
    "accessor.valid-group",

    () => getBasicConstantGroup("toolId") === BASIC_TOOL_ID,
  );

  check(
    "accessor.unknown-group",

    () => getBasicConstantGroup("unknown") === null,
  );

  check(
    "accessor.blocked-group",

    () => getBasicConstantGroup("__proto__") === null,
  );

  check(
    "accessor.blocked-key",

    () =>
      getBasicConstantValue(
        "toolId",

        "constructor",

        null,
      ) === null,
  );

  check(
    "accessor.valid-value",

    () =>
      getBasicConstantValue(
        "toolId",

        "LINE",
      ) === BASIC_TOOL_ID.LINE,
  );

  check(
    "accessor.reverse-key",

    () =>
      getBasicConstantKey(
        "toolId",

        BASIC_TOOL_ID.CIRCLE,
      ) === "CIRCLE",
  );

  check(
    "accessor.fallback",

    () =>
      getBasicConstantValue(
        "toolId",

        "UNKNOWN",

        "fallback",
      ) === "fallback",
  );

  check(
    "accessor.unknown-values-empty",

    () => getBasicConstantValues("unknown").length === 0,
  );

  check(
    "accessor.values-immutable",

    () => Object.isFrozen(getBasicConstantValues("toolId")),
  );

  check(
    "accessor.entries-immutable",

    () => getBasicConstantEntries("toolId").every(Object.isFrozen),
  );

  /* -------------------------------------------------------
     Group 3 — Identifier validation
     ------------------------------------------------------- */

  check(
    "identifier.valid-tool",

    () => isBasicToolId("sketch.line"),
  );

  check(
    "identifier.unknown-tool",

    () => !isBasicToolId("unknown"),
  );

  check(
    "identifier.strict-case",

    () => !isBasicToolId("SKETCH.LINE"),
  );

  check(
    "identifier.strict-whitespace",

    () => !isBasicToolId(" sketch.line "),
  );

  check(
    "identifier.reject-non-string",

    () => !isBasicToolId(null) && !isBasicToolId(123),
  );

  check(
    "identifier.normalize-explicitly",

    () =>
      normalizeBasicIdentifier(
        "toolId",

        " SKETCH.LINE ",
      ) === BASIC_TOOL_ID.LINE,
  );

  check(
    "identifier.normalize-plane",

    () =>
      normalizeBasicIdentifier(
        "constructionPlane",

        "xz",
      ) === BASIC_CONSTRUCTION_PLANE.XZ,
  );

  check(
    "identifier.detect-duplicates",

    () =>
      findDuplicateBasicIdentifiers([
        "sketch.line",

        "sketch.circle",

        "sketch.line",
      ]).length === 1,
  );

  check(
    "identifier.reject-duplicate-list",

    () =>
      !validateBasicIdentifierList(
        "toolId",

        [BASIC_TOOL_ID.LINE, BASIC_TOOL_ID.LINE],
      ).valid,
  );

  check(
    "identifier.reject-sparse-list",

    () =>
      !validateBasicIdentifierList(
        "toolId",

        new Array(2),
      ).valid,
  );

  /* -------------------------------------------------------
     Group 4 — Sketch and transformation contracts
     ------------------------------------------------------- */

  check(
    "sketch.primitives-match-config",

    () =>
      haveSameValues(
        Object.values(BASIC_SKETCH_PRIMITIVE),

        getPlannedSketchPrimitives(),
      ),
  );

  check(
    "sketch.line-entity-valid",

    () => isBasicSketchEntityType(BASIC_SKETCH_PRIMITIVE.LINE),
  );

  check(
    "sketch.trim-not-entity",

    () => !isBasicSketchEntityType(BASIC_SKETCH_PRIMITIVE.TRIM),
  );

  check(
    "sketch.offset-not-entity",

    () => !isBasicSketchEntityType(BASIC_SKETCH_PRIMITIVE.OFFSET),
  );

  check(
    "sketch.tool-primitive-mapping",

    () =>
      getBasicToolPrimitive(BASIC_TOOL_ID.CIRCLE) ===
      BASIC_SKETCH_PRIMITIVE.CIRCLE,
  );

  check(
    "sketch.tool-command-mapping",

    () =>
      getBasicToolCommand(BASIC_TOOL_ID.LINE) === BASIC_COMMAND_ID.CREATE_LINE,
  );

  check(
    "transform.move-valid",

    () => isBasicTransformType(BASIC_TRANSFORM_TYPE.MOVE),
  );

  check(
    "transform.mirror-valid",

    () => isBasicTransformType(BASIC_TRANSFORM_TYPE.MIRROR),
  );

  check(
    "transform.category-valid",

    () =>
      getBasicToolCategory(BASIC_TOOL_ID.ROTATE) ===
      BASIC_TOOL_CATEGORY.TRANSFORM,
  );

  check(
    "transform.command-capability",

    () =>
      getBasicCommandCapability(BASIC_COMMAND_ID.MOVE) ===
      BASIC_CAPABILITY.TRANSFORM_COMMAND_EXECUTION,
  );

  /* -------------------------------------------------------
     Group 5 — Command lifecycle
     ------------------------------------------------------- */

  check(
    "command.mapping-registry-valid",

    () => validateBasicCommandMappings().valid,
  );

  check(
    "command.transition-registry-valid",

    () => validateBasicCommandTransitionRegistry().valid,
  );

  check(
    "command.statuses-match-config",

    () =>
      haveSameValues(
        Object.values(BASIC_COMMAND_STATUS),

        BASIC_TOOLS_COMMAND_CONFIG.statuses,
      ),
  );

  check(
    "command.idle-to-validating",

    () =>
      canTransitionBasicCommandStatus(
        BASIC_COMMAND_STATUS.IDLE,

        BASIC_COMMAND_STATUS.VALIDATING,
      ),
  );

  check(
    "command.validating-to-executing",

    () =>
      canTransitionBasicCommandStatus(
        BASIC_COMMAND_STATUS.VALIDATING,

        BASIC_COMMAND_STATUS.EXECUTING,
      ),
  );

  check(
    "command.executing-to-completed",

    () =>
      canTransitionBasicCommandStatus(
        BASIC_COMMAND_STATUS.EXECUTING,

        BASIC_COMMAND_STATUS.COMPLETED,
      ),
  );

  check(
    "command.reject-idle-to-completed",

    () =>
      !canTransitionBasicCommandStatus(
        BASIC_COMMAND_STATUS.IDLE,

        BASIC_COMMAND_STATUS.COMPLETED,
      ),
  );

  check(
    "command.reject-terminal-transition",

    () =>
      !canTransitionBasicCommandStatus(
        BASIC_COMMAND_STATUS.COMPLETED,

        BASIC_COMMAND_STATUS.EXECUTING,
      ),
  );

  check(
    "command.reject-self-transition",

    () =>
      !canTransitionBasicCommandStatus(
        BASIC_COMMAND_STATUS.EXECUTING,

        BASIC_COMMAND_STATUS.EXECUTING,
      ),
  );

  check(
    "command.reject-unknown-status",

    () =>
      !validateBasicCommandTransition(
        "unknown",

        BASIC_COMMAND_STATUS.EXECUTING,
      ).valid,
  );

  /* -------------------------------------------------------
     Group 6 — Snapping, constraints and coordinates
     ------------------------------------------------------- */

  check(
    "snapping.grid-valid",

    () => isBasicSnapMode(BASIC_SNAP_MODE.GRID),
  );

  check(
    "snapping.priority-matches-config",

    () => BASIC_SNAP_PRIORITY === BASIC_TOOLS_SNAPPING_CONFIG.priority,
  );

  check(
    "snapping.endpoint-priority",

    () =>
      getBasicSnapPriority(BASIC_SNAP_MODE.ENDPOINT) ===
      BASIC_TOOLS_SNAPPING_CONFIG.priority.indexOf("endpoint"),
  );

  check(
    "snapping.angle-not-point-priority",

    () => getBasicSnapPriority(BASIC_SNAP_MODE.ANGLE) === null,
  );

  check(
    "constraints.match-config",

    () =>
      haveSameValues(
        Object.values(BASIC_CONSTRAINT_TYPE),

        BASIC_TOOLS_CONSTRAINT_CONFIG.supportedTypes,
      ),
  );

  check(
    "constraints.radius-dimensional",

    () =>
      getBasicConstraintCategory(BASIC_CONSTRAINT_TYPE.RADIUS) ===
      BASIC_CONSTRAINT_CATEGORY.DIMENSIONAL,
  );

  check(
    "coordinates.right-handed-y-up",

    () =>
      BASIC_COORDINATE_SYSTEM.HANDEDNESS === "right" &&
      BASIC_COORDINATE_SYSTEM.UP_AXIS === "Y",
  );

  check(
    "coordinates.units-preserved",

    () =>
      BASIC_COORDINATE_SYSTEM.LENGTH_UNIT === "mm" &&
      BASIC_COORDINATE_SYSTEM.ANGLE_UNIT === "rad",
  );

  check(
    "coordinates.default-plane-preserved",

    () =>
      BASIC_DEFAULT_CONSTRUCTION_PLANE === BASIC_TOOLS_COORDINATES.defaultPlane,
  );

  check(
    "coordinates.plane-definition-reused",

    () =>
      getBasicConstructionPlaneDefinition(BASIC_CONSTRUCTION_PLANE.XZ) ===
      BASIC_TOOLS_COORDINATES.planeDefinitions.XZ,
  );

  /* -------------------------------------------------------
     Group 7 — Restrictions and diagnostics
     ------------------------------------------------------- */

  check(
    "capability.restrictions-disabled",

    () =>
      BASIC_RESTRICTED_CAPABILITIES.every(
        (capability) => !isBasicToolsCapabilityEnabled(capability),
      ),
  );

  check(
    "capability.commands-disabled",

    () => getBasicEnabledCommandIds().length === 0,
  );

  check(
    "capability.primitives-disabled",

    () => getEnabledSketchPrimitives().length === 0,
  );

  check(
    "capability.unknown-command-disabled",

    () => !isBasicCommandExecutionEnabled("unknown"),
  );

  check(
    "capability.planned-tool-not-enabled",

    () => {
      const availability = getBasicToolAvailability(BASIC_TOOL_ID.LINE);

      return (
        availability.enabled === false &&
        availability.status === BASIC_TOOL_AVAILABILITY.PLANNED
      );
    },
  );

  check(
    "capability.workspace-tool-unverified",

    () =>
      getBasicToolAvailability(BASIC_TOOL_ID.SELECT).status ===
      BASIC_TOOL_AVAILABILITY.UNVERIFIED,
  );

  check(
    "compatibility.configuration-valid",

    () => validateBasicConstantsConfigCompatibility().compatible,
  );

  check(
    "compatibility.invalid-config-rejected",

    () => !validateBasicConstantsConfigCompatibility({}).compatible,
  );

  check(
    "compatibility.workspace-unverified",

    () =>
      validateBasicConstantsWorkspaceCompatibility().status ===
      BASIC_DIAGNOSTIC_STATUS.UNVERIFIED,
  );

  check(
    "diagnostics.runtime-unverified",

    () => {
      const report = createBasicToolsConstantsDiagnostics();

      return (
        report.status === BASIC_DIAGNOSTIC_STATUS.UNVERIFIED &&
        report.implementation.runtimeVerified === false &&
        report.summary.failed === 0
      );
    },
  );

  const passed = checks.filter((item) => item.passed).length;

  const failed = checks.length - passed;

  return deepFreeze({
    version: BASIC_TOOLS_CONSTANTS_VERSION,

    phase: BASIC_TOOLS_CONSTANTS_PHASE,

    diagnosticType: "isolated-constants-self-checks",

    passed: failed === 0,

    summary: {
      total: checks.length,

      passed,

      failed,

      percentage: checks.length === 0 ? 0 : (passed / checks.length) * 100,
    },

    checks,

    runtimeVerified: false,

    phase4AcceptanceVerified: false,

    deferredPhase3StepCount: 5,
  });
}

/* =========================================================
   SECTION 57 — CENTRAL CONSTANTS SERVICE
   ========================================================= */

export const basicToolsConstantsService = Object.freeze({
  version: BASIC_TOOLS_CONSTANTS_VERSION,

  phase: BASIC_TOOLS_CONSTANTS_PHASE,

  metadata: BASIC_TOOLS_CONSTANTS_METADATA,

  constants: BASIC_TOOLS_CONSTANTS,

  groups: BASIC_CONSTANT_GROUP,

  tools: BASIC_TOOL_ID,

  toolCategories: BASIC_TOOL_CATEGORY,

  sketchPrimitives: BASIC_SKETCH_PRIMITIVE,

  sketchEntityTypes: BASIC_SKETCH_ENTITY_TYPE,

  sketchEntityRoles: BASIC_SKETCH_ENTITY_ROLE,

  transforms: BASIC_TRANSFORM_TYPE,

  commands: BASIC_COMMAND_ID,

  commandCategories: BASIC_COMMAND_CATEGORY,

  commandStatuses: BASIC_COMMAND_STATUS,

  commandTransitions: BASIC_COMMAND_STATUS_TRANSITIONS,

  terminalCommandStatuses: BASIC_COMMAND_TERMINAL_STATUSES,

  snappingModes: BASIC_SNAP_MODE,

  snapPriority: BASIC_SNAP_PRIORITY,

  constraints: BASIC_CONSTRAINT_TYPE,

  constructionPlanes: BASIC_CONSTRUCTION_PLANE,

  coordinateSystem: BASIC_COORDINATE_SYSTEM,

  coordinateSpaces: BASIC_COORDINATE_SPACE,

  pivotModes: BASIC_PIVOT_MODE,

  interactionStates: BASIC_INTERACTION_STATE,

  selectionModes: BASIC_SELECTION_MODE,

  previewStates: BASIC_PREVIEW_STATE,

  validationErrors: BASIC_VALIDATION_ERROR,

  diagnosticIds: BASIC_DIAGNOSTIC_ID,

  diagnosticStatuses: BASIC_DIAGNOSTIC_STATUS,

  capabilities: BASIC_CAPABILITY,

  restrictedCapabilities: BASIC_RESTRICTED_CAPABILITIES,

  defaultTool: BASIC_DEFAULT_TOOL,

  defaultConstructionPlane: BASIC_DEFAULT_CONSTRUCTION_PLANE,

  defaultCoordinateSpace: BASIC_DEFAULT_COORDINATE_SPACE,

  defaultPivotMode: BASIC_DEFAULT_PIVOT_MODE,

  get: getBasicToolsConstants,

  getGroups: getBasicConstantGroups,

  getGroup: getBasicConstantGroup,

  getValue: getBasicConstantValue,

  getValues: getBasicConstantValues,

  getKeys: getBasicConstantKeys,

  getKey: getBasicConstantKey,

  getEntries: getBasicConstantEntries,

  isGroup: isBasicConstantGroup,

  isIdentifier: isBasicConstantIdentifier,

  validateIdentifier: validateBasicIdentifier,

  normalizeIdentifier: normalizeBasicIdentifier,

  findDuplicates: findDuplicateBasicIdentifiers,

  validateIdentifierList: validateBasicIdentifierList,

  isTool: isBasicToolId,

  isPrimitive: isBasicSketchPrimitive,

  isEntityType: isBasicSketchEntityType,

  isTransform: isBasicTransformType,

  isCommand: isBasicCommandId,

  isCommandStatus: isBasicCommandStatus,

  isSnapMode: isBasicSnapMode,

  isConstraint: isBasicConstraintType,

  isPlane: isBasicConstructionPlane,

  isCoordinateSpace: isBasicCoordinateSpace,

  isPivot: isBasicPivotMode,

  isInteractionState: isBasicInteractionState,

  isSelectionMode: isBasicSelectionMode,

  isPreviewState: isBasicPreviewState,

  isValidationError: isBasicValidationError,

  isCapability: isBasicCapability,

  getToolCategory: getBasicToolCategory,

  getCommandCategory: getBasicCommandCategory,

  getToolCommand: getBasicToolCommand,

  getToolPrimitive: getBasicToolPrimitive,

  getCommandCapability: getBasicCommandCapability,

  getConstraintCategory: getBasicConstraintCategory,

  getToolsByCategory: getBasicToolsByCategory,

  getCommandsByCategory: getBasicCommandsByCategory,

  getAllowedCommandTransitions: getBasicAllowedCommandTransitions,

  isTerminalCommandStatus: isBasicTerminalCommandStatus,

  canTransitionCommandStatus: canTransitionBasicCommandStatus,

  validateCommandTransition: validateBasicCommandTransition,

  isRestrictedCapability: isBasicRestrictedCapability,

  isCommandExecutionEnabled: isBasicCommandExecutionEnabled,

  getToolAvailability: getBasicToolAvailability,

  getEnabledCommands: getBasicEnabledCommandIds,

  getPlaneDefinition: getBasicConstructionPlaneDefinition,

  getSnapPriority: getBasicSnapPriority,

  validateGroup: validateBasicConstantGroup,

  validate: validateBasicToolsConstants,

  validateCommandTransitions: validateBasicCommandTransitionRegistry,

  validateCommandMappings: validateBasicCommandMappings,

  validateConfiguration: validateBasicConstantsConfigCompatibility,

  validateWorkspace: validateBasicConstantsWorkspaceCompatibility,

  diagnose: createBasicToolsConstantsDiagnostics,

  filterDiagnostics: filterBasicConstantsDiagnostics,

  createDiagnosticRows: createBasicConstantsDiagnosticRows,

  serializeDiagnostics: serializeBasicConstantsDiagnostics,

  printDiagnostics: printBasicConstantsDiagnostics,

  runSelfChecks: runBasicToolsConstantsSelfChecks,
});

export default basicToolsConstantsService;

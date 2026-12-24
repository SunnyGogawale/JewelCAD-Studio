/**
 * JewelCAD Studio
 * Phase 6 — CAD Kernel & Feature Graph
 * Step 6.1.2 — CAD Kernel Constants
 *
 * Mode: Contract only
 *
 * Coordinate conventions:
 * - Right-handed
 * - Y-up
 * - Millimeters
 * - Radians
 *
 * All runtime execution remains disabled.
 */

import {
  CAD_KERNEL_CONFIG_VERSION,
  CAD_KERNEL_CONTRACT_VERSION,
  CAD_KERNEL_MODE,
  CAD_KERNEL_METADATA,
  CAD_KERNEL_COORDINATES,
  CAD_KERNEL_CAPABILITY,
  CAD_KERNEL_FEATURES,
  CAD_KERNEL_RESTRICTED_CAPABILITIES,
  CAD_KERNEL_ENGINE_CONFIG,
  CAD_KERNEL_WASM_CONFIG,
  CAD_KERNEL_WORKER_CONFIG,
  CAD_KERNEL_SOLID_PRIMITIVE_CONFIG,
  CAD_KERNEL_PROFILE_CONFIG,
  CAD_KERNEL_BOOLEAN_CONFIG,
  CAD_KERNEL_MODIFICATION_CONFIG,
  CAD_KERNEL_FEATURE_GRAPH_CONFIG,
  CAD_KERNEL_TOPOLOGY_CONFIG,
  CAD_KERNEL_TESSELLATION_CONFIG,
  CAD_KERNEL_ANALYSIS_CONFIG,
  CAD_KERNEL_EXCHANGE_CONFIG,
  CAD_KERNEL_REQUEST_CONFIG,
  CAD_KERNEL_RESOURCE_LIMITS,
  CAD_KERNEL_ACCEPTANCE_GATES,
  CAD_KERNEL_DEFAULT_CONFIG,
  validateCadKernelConfig,
  validateCadKernelConfigData,
} from "../config/cadKernelConfig.js";

/* -------------------------------------------------------------------------- */
/* 01. Module metadata                                                        */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_CONSTANTS_VERSION = "1.0.0";

export const CAD_KERNEL_CONSTANTS_PHASE = "6.1.2";

export const CAD_KERNEL_CONSTANTS_CONTRACT_VERSION =
  CAD_KERNEL_CONTRACT_VERSION;

export const CAD_KERNEL_CONSTANTS_MODE = CAD_KERNEL_MODE;

export const CAD_KERNEL_CONSTANTS_EXECUTION_ENABLED = false;

export const CAD_KERNEL_CONSTANTS_METADATA = Object.freeze({
  application: "JewelCAD Studio",
  module: "CAD Kernel Constants",
  version: CAD_KERNEL_CONSTANTS_VERSION,
  configVersion: CAD_KERNEL_CONFIG_VERSION,
  contractVersion: CAD_KERNEL_CONSTANTS_CONTRACT_VERSION,
  phase: CAD_KERNEL_CONSTANTS_PHASE,
  mode: CAD_KERNEL_CONSTANTS_MODE,
  executionEnabled: false,
  runtimeVerified: false,
  technicalAcceptancePassed: false,
});

/* -------------------------------------------------------------------------- */
/* 02. Internal utilities                                                     */
/* -------------------------------------------------------------------------- */

const FORBIDDEN_KEYS = Object.freeze(["__proto__", "prototype", "constructor"]);

const MAXIMUM_IDENTIFIER_LENGTH = 128;

const MAXIMUM_IDENTIFIER_COLLECTION = 10000;

const MAXIMUM_VALIDATION_ISSUES = 250;

function isPlainObject(value) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function deepFreeze(value) {
  if (value === null || typeof value !== "object") {
    return value;
  }

  for (const child of Object.values(value)) {
    deepFreeze(child);
  }

  return Object.freeze(value);
}

function cloneData(value) {
  return JSON.parse(JSON.stringify(value));
}

function hasOwn(value, key) {
  return (
    value !== null && typeof value === "object" && Object.hasOwn(value, key)
  );
}

function createEnumKey(value) {
  return value
    .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
    .replace(/[^a-zA-Z0-9]+/g, "_")
    .toUpperCase();
}

function createEnum(values) {
  const result = Object.create(null);
  const identifiers = new Set();

  for (const value of values) {
    if (!isCadKernelIdentifier(value)) {
      throw new TypeError("Invalid CAD kernel constant identifier.");
    }

    const key = createEnumKey(value);

    if (identifiers.has(value) || Object.hasOwn(result, key)) {
      throw new TypeError(`Duplicate CAD kernel constant: ${value}`);
    }

    identifiers.add(value);
    result[key] = value;
  }

  return Object.freeze(result);
}

function createIssue(code, path, message) {
  return Object.freeze({
    code,
    path,
    message,
    severity: "error",
  });
}

function createReport(issues = [], details = {}) {
  return deepFreeze({
    ...details,

    version: CAD_KERNEL_CONSTANTS_VERSION,
    contractVersion: CAD_KERNEL_CONSTANTS_CONTRACT_VERSION,

    valid: issues.length === 0,
    issueCount: issues.length,
    issues: [...issues],

    mode: CAD_KERNEL_CONSTANTS_MODE,

    executionEnabled: false,
    workspaceMutated: false,
    runtimeVerified: false,
    technicalAcceptancePassed: false,
  });
}

function isEnumValue(group, value) {
  return typeof value === "string" && Object.values(group).includes(value);
}

function haveSameValues(left, right) {
  if (
    !Array.isArray(left) ||
    !Array.isArray(right) ||
    left.length !== right.length
  ) {
    return false;
  }

  const leftSet = new Set(left);
  const rightSet = new Set(right);

  return (
    leftSet.size === left.length &&
    rightSet.size === right.length &&
    left.every((value) => rightSet.has(value))
  );
}

/* -------------------------------------------------------------------------- */
/* 03. Generic identifier validation                                          */
/* -------------------------------------------------------------------------- */

export function isCadKernelIdentifier(value) {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= MAXIMUM_IDENTIFIER_LENGTH &&
    /^[a-zA-Z0-9][a-zA-Z0-9._:-]*$/.test(value) &&
    !FORBIDDEN_KEYS.includes(value)
  );
}

export function isCadKernelRevision(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

export function isCadKernelContractVersion(value) {
  return value === CAD_KERNEL_CONSTANTS_CONTRACT_VERSION;
}

/* -------------------------------------------------------------------------- */
/* 04. Engine identifiers                                                     */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_ENGINE = createEnum([
  CAD_KERNEL_ENGINE_CONFIG.provider,
]);

export const CAD_KERNEL_ENGINE_PROVIDER = CAD_KERNEL_ENGINE_CONFIG.provider;

export const CAD_KERNEL_ENGINE_PACKAGE =
  CAD_KERNEL_ENGINE_CONFIG.plannedPackage;

export const CAD_KERNEL_INITIALIZATION_MODE = createEnum([
  CAD_KERNEL_ENGINE_CONFIG.initializationMode,
]);

export const CAD_KERNEL_WASM_LOADING_STRATEGY = createEnum([
  CAD_KERNEL_WASM_CONFIG.loadingStrategy,
]);

export const CAD_KERNEL_WORKER_TYPE = createEnum([
  CAD_KERNEL_WORKER_CONFIG.workerType,
]);

/* -------------------------------------------------------------------------- */
/* 05. Coordinate constants                                                   */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_HANDEDNESS = createEnum([
  CAD_KERNEL_COORDINATES.handedness,
]);

export const CAD_KERNEL_UP_AXIS = createEnum([CAD_KERNEL_COORDINATES.upAxis]);

export const CAD_KERNEL_LENGTH_UNIT = createEnum([
  CAD_KERNEL_COORDINATES.lengthUnit,
]);

export const CAD_KERNEL_ANGLE_UNIT = createEnum([
  CAD_KERNEL_COORDINATES.angleUnit,
]);

export const CAD_KERNEL_AREA_UNIT = createEnum([
  CAD_KERNEL_COORDINATES.areaUnit,
]);

export const CAD_KERNEL_VOLUME_UNIT = createEnum([
  CAD_KERNEL_COORDINATES.volumeUnit,
]);

export const CAD_KERNEL_CONSTRUCTION_PLANE = createEnum(
  CAD_KERNEL_COORDINATES.supportedPlanes,
);

export const CAD_KERNEL_DEFAULT_PLANE = CAD_KERNEL_COORDINATES.defaultPlane;

export const CAD_KERNEL_AXIS = createEnum(["X", "Y", "Z"]);

export const CAD_KERNEL_COORDINATE_SPACE = createEnum(["world", "local"]);

/* -------------------------------------------------------------------------- */
/* 06. Capability identifiers                                                 */
/* -------------------------------------------------------------------------- */

/**
 * Reuse the existing configuration capability identifiers.
 * Do not maintain a second independent capability registry.
 */

export const CAD_KERNEL_CAPABILITY_ID = CAD_KERNEL_CAPABILITY;

export const CAD_KERNEL_CAPABILITY_STATUS = createEnum([
  "enabled",
  "disabled",
  "unknown",
]);

export const CAD_KERNEL_ENABLED_CAPABILITY_IDS = Object.freeze(
  Object.keys(CAD_KERNEL_FEATURES).filter(
    (capability) => CAD_KERNEL_FEATURES[capability] === true,
  ),
);

export const CAD_KERNEL_RESTRICTED_CAPABILITY_IDS =
  CAD_KERNEL_RESTRICTED_CAPABILITIES;

/* -------------------------------------------------------------------------- */
/* 07. Kernel lifecycle states                                                */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_LIFECYCLE_STATE = createEnum(
  CAD_KERNEL_ENGINE_CONFIG.lifecycleStates,
);

export const CAD_KERNEL_INITIAL_LIFECYCLE_STATE =
  CAD_KERNEL_ENGINE_CONFIG.currentLifecycleState;

/**
 * Proposed future lifecycle transitions.
 *
 * These transitions describe permitted contract relationships.
 * They do not authorize or perform runtime transitions.
 */

export const CAD_KERNEL_LIFECYCLE_TRANSITIONS = deepFreeze({
  [CAD_KERNEL_LIFECYCLE_STATE.UNINITIALIZED]: [
    CAD_KERNEL_LIFECYCLE_STATE.INITIALIZING,
    CAD_KERNEL_LIFECYCLE_STATE.DISPOSED,
  ],

  [CAD_KERNEL_LIFECYCLE_STATE.INITIALIZING]: [
    CAD_KERNEL_LIFECYCLE_STATE.READY,
    CAD_KERNEL_LIFECYCLE_STATE.FAILED,
    CAD_KERNEL_LIFECYCLE_STATE.DISPOSING,
  ],

  [CAD_KERNEL_LIFECYCLE_STATE.READY]: [
    CAD_KERNEL_LIFECYCLE_STATE.BUSY,
    CAD_KERNEL_LIFECYCLE_STATE.FAILED,
    CAD_KERNEL_LIFECYCLE_STATE.DISPOSING,
  ],

  [CAD_KERNEL_LIFECYCLE_STATE.BUSY]: [
    CAD_KERNEL_LIFECYCLE_STATE.READY,
    CAD_KERNEL_LIFECYCLE_STATE.FAILED,
    CAD_KERNEL_LIFECYCLE_STATE.DISPOSING,
  ],

  [CAD_KERNEL_LIFECYCLE_STATE.FAILED]: [CAD_KERNEL_LIFECYCLE_STATE.DISPOSING],

  [CAD_KERNEL_LIFECYCLE_STATE.DISPOSING]: [
    CAD_KERNEL_LIFECYCLE_STATE.DISPOSED,
    CAD_KERNEL_LIFECYCLE_STATE.FAILED,
  ],

  [CAD_KERNEL_LIFECYCLE_STATE.DISPOSED]: [],
});

export const CAD_KERNEL_TERMINAL_LIFECYCLE_STATES = Object.freeze([
  CAD_KERNEL_LIFECYCLE_STATE.DISPOSED,
]);

/* -------------------------------------------------------------------------- */
/* 08. Request lifecycle constants                                            */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_REQUEST_STATUS = createEnum(
  CAD_KERNEL_REQUEST_CONFIG.statuses,
);

export const CAD_KERNEL_DEFAULT_REQUEST_STATUS =
  CAD_KERNEL_REQUEST_CONFIG.defaultStatus;

export const CAD_KERNEL_REQUEST_TRANSITIONS = deepFreeze({
  [CAD_KERNEL_REQUEST_STATUS.DEFINED]: [
    CAD_KERNEL_REQUEST_STATUS.VALIDATED,
    CAD_KERNEL_REQUEST_STATUS.BLOCKED,
    CAD_KERNEL_REQUEST_STATUS.FAILED,
    CAD_KERNEL_REQUEST_STATUS.CANCELLED,
  ],

  [CAD_KERNEL_REQUEST_STATUS.VALIDATED]: [
    CAD_KERNEL_REQUEST_STATUS.BLOCKED,
    CAD_KERNEL_REQUEST_STATUS.QUEUED,
    CAD_KERNEL_REQUEST_STATUS.FAILED,
    CAD_KERNEL_REQUEST_STATUS.CANCELLED,
  ],

  [CAD_KERNEL_REQUEST_STATUS.BLOCKED]: [CAD_KERNEL_REQUEST_STATUS.DISPOSED],

  [CAD_KERNEL_REQUEST_STATUS.QUEUED]: [
    CAD_KERNEL_REQUEST_STATUS.EXECUTING,
    CAD_KERNEL_REQUEST_STATUS.FAILED,
    CAD_KERNEL_REQUEST_STATUS.CANCELLED,
  ],

  [CAD_KERNEL_REQUEST_STATUS.EXECUTING]: [
    CAD_KERNEL_REQUEST_STATUS.COMPLETED,
    CAD_KERNEL_REQUEST_STATUS.FAILED,
    CAD_KERNEL_REQUEST_STATUS.CANCELLED,
  ],

  [CAD_KERNEL_REQUEST_STATUS.COMPLETED]: [CAD_KERNEL_REQUEST_STATUS.DISPOSED],

  [CAD_KERNEL_REQUEST_STATUS.FAILED]: [CAD_KERNEL_REQUEST_STATUS.DISPOSED],

  [CAD_KERNEL_REQUEST_STATUS.CANCELLED]: [CAD_KERNEL_REQUEST_STATUS.DISPOSED],

  [CAD_KERNEL_REQUEST_STATUS.DISPOSED]: [],
});

export const CAD_KERNEL_SETTLED_REQUEST_STATUSES = Object.freeze([
  CAD_KERNEL_REQUEST_STATUS.BLOCKED,
  CAD_KERNEL_REQUEST_STATUS.COMPLETED,
  CAD_KERNEL_REQUEST_STATUS.FAILED,
  CAD_KERNEL_REQUEST_STATUS.CANCELLED,
  CAD_KERNEL_REQUEST_STATUS.DISPOSED,
]);

export const CAD_KERNEL_TERMINAL_REQUEST_STATUSES = Object.freeze([
  CAD_KERNEL_REQUEST_STATUS.DISPOSED,
]);

/* -------------------------------------------------------------------------- */
/* 09. Request and response message identifiers                               */
/* -------------------------------------------------------------------------- */

/**
 * Provisional Phase 6 message identifiers.
 *
 * These are NOT registered worker protocol identifiers.
 * Existing Phase 1 protocol compatibility is unverified.
 */

export const CAD_KERNEL_MESSAGE_DIRECTION = createEnum([
  "request",
  "response",
  "event",
]);

export const CAD_KERNEL_REQUEST_TYPE = createEnum([
  "kernel.request.initialize",
  "kernel.request.execute",
  "kernel.request.cancel",
  "kernel.request.dispose",
  "kernel.request.diagnostics",
]);

export const CAD_KERNEL_RESPONSE_TYPE = createEnum([
  "kernel.response.initialized",
  "kernel.response.result",
  "kernel.response.error",
  "kernel.response.cancelled",
  "kernel.response.disposed",
  "kernel.response.diagnostics",
  "kernel.response.blocked",
]);

export const CAD_KERNEL_EVENT_TYPE = createEnum([
  "kernel.event.lifecycle",
  "kernel.event.progress",
  "kernel.event.resource-warning",
  "kernel.event.diagnostic",
]);

export const CAD_KERNEL_RESPONSE_STATUS = createEnum([
  "success",
  "failure",
  "blocked",
  "cancelled",
  "stale",
]);

export const CAD_KERNEL_REQUEST_RESPONSE_MAP = deepFreeze({
  [CAD_KERNEL_REQUEST_TYPE.KERNEL_REQUEST_INITIALIZE]: [
    CAD_KERNEL_RESPONSE_TYPE.KERNEL_RESPONSE_INITIALIZED,
    CAD_KERNEL_RESPONSE_TYPE.KERNEL_RESPONSE_ERROR,
    CAD_KERNEL_RESPONSE_TYPE.KERNEL_RESPONSE_BLOCKED,
  ],

  [CAD_KERNEL_REQUEST_TYPE.KERNEL_REQUEST_EXECUTE]: [
    CAD_KERNEL_RESPONSE_TYPE.KERNEL_RESPONSE_RESULT,
    CAD_KERNEL_RESPONSE_TYPE.KERNEL_RESPONSE_ERROR,
    CAD_KERNEL_RESPONSE_TYPE.KERNEL_RESPONSE_CANCELLED,
    CAD_KERNEL_RESPONSE_TYPE.KERNEL_RESPONSE_BLOCKED,
  ],

  [CAD_KERNEL_REQUEST_TYPE.KERNEL_REQUEST_CANCEL]: [
    CAD_KERNEL_RESPONSE_TYPE.KERNEL_RESPONSE_CANCELLED,
    CAD_KERNEL_RESPONSE_TYPE.KERNEL_RESPONSE_ERROR,
    CAD_KERNEL_RESPONSE_TYPE.KERNEL_RESPONSE_BLOCKED,
  ],

  [CAD_KERNEL_REQUEST_TYPE.KERNEL_REQUEST_DISPOSE]: [
    CAD_KERNEL_RESPONSE_TYPE.KERNEL_RESPONSE_DISPOSED,
    CAD_KERNEL_RESPONSE_TYPE.KERNEL_RESPONSE_ERROR,
    CAD_KERNEL_RESPONSE_TYPE.KERNEL_RESPONSE_BLOCKED,
  ],

  [CAD_KERNEL_REQUEST_TYPE.KERNEL_REQUEST_DIAGNOSTICS]: [
    CAD_KERNEL_RESPONSE_TYPE.KERNEL_RESPONSE_DIAGNOSTICS,
    CAD_KERNEL_RESPONSE_TYPE.KERNEL_RESPONSE_ERROR,
    CAD_KERNEL_RESPONSE_TYPE.KERNEL_RESPONSE_BLOCKED,
  ],
});

/* -------------------------------------------------------------------------- */
/* 10. Operation categories                                                   */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_OPERATION_CATEGORY = createEnum([
  "primitive",
  "profile",
  "boolean",
  "modification",
  "feature-graph",
  "topology",
  "tessellation",
  "analysis",
  "exchange",
  "resource",
]);

/* -------------------------------------------------------------------------- */
/* 11. Solid primitive identifiers                                            */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_SOLID_PRIMITIVE = createEnum(
  CAD_KERNEL_SOLID_PRIMITIVE_CONFIG.supportedTypes,
);

export const CAD_KERNEL_SOLID_PRIMITIVE_IDS =
  CAD_KERNEL_SOLID_PRIMITIVE_CONFIG.supportedTypes;

/* -------------------------------------------------------------------------- */
/* 12. Profile modelling identifiers                                         */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_PROFILE_OPERATION = createEnum(
  CAD_KERNEL_PROFILE_CONFIG.supportedOperations,
);

export const CAD_KERNEL_EXTRUSION_DIRECTION = createEnum(
  CAD_KERNEL_PROFILE_CONFIG.definitions.extrude.directionModes,
);

export const CAD_KERNEL_SWEEP_ORIENTATION = createEnum(
  CAD_KERNEL_PROFILE_CONFIG.definitions.sweep.orientationModes,
);

/* -------------------------------------------------------------------------- */
/* 13. Boolean operation identifiers                                         */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_BOOLEAN_OPERATION = createEnum(
  CAD_KERNEL_BOOLEAN_CONFIG.supportedOperations,
);

export const CAD_KERNEL_BOOLEAN_EMPTY_RESULT_POLICY = createEnum([
  CAD_KERNEL_BOOLEAN_CONFIG.emptyResultPolicy,
]);

/* -------------------------------------------------------------------------- */
/* 14. Solid modification identifiers                                        */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_SOLID_MODIFICATION = createEnum(
  CAD_KERNEL_MODIFICATION_CONFIG.supportedOperations,
);

/* -------------------------------------------------------------------------- */
/* 15. Feature graph constants                                                */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_FEATURE_GRAPH_TYPE = createEnum([
  CAD_KERNEL_FEATURE_GRAPH_CONFIG.graphType,
]);

export const CAD_KERNEL_FEATURE_TYPE = createEnum(
  CAD_KERNEL_FEATURE_GRAPH_CONFIG.supportedFeatureTypes,
);

export const CAD_KERNEL_FEATURE_STATUS = createEnum(
  CAD_KERNEL_FEATURE_GRAPH_CONFIG.featureStatuses,
);

export const CAD_KERNEL_DEFAULT_FEATURE_STATUS =
  CAD_KERNEL_FEATURE_GRAPH_CONFIG.defaultFeatureStatus;

export const CAD_KERNEL_FEATURE_OPERATION = createEnum([
  "create",
  "update",
  "delete",
  "suppress",
  "restore",
  "reorder",
  "rebuild",
  "regenerate",
]);

export const CAD_KERNEL_DEPENDENCY_TYPE = createEnum([
  "feature",
  "profile",
  "path",
  "shape",
  "topology",
  "parameter",
]);

export const CAD_KERNEL_DEPENDENCY_STATUS = createEnum([
  "resolved",
  "missing",
  "stale",
  "circular",
  "blocked",
]);

export const CAD_KERNEL_FEATURE_TRANSITIONS = deepFreeze({
  [CAD_KERNEL_FEATURE_STATUS.DEFINED]: [
    CAD_KERNEL_FEATURE_STATUS.PENDING,
    CAD_KERNEL_FEATURE_STATUS.DIRTY,
    CAD_KERNEL_FEATURE_STATUS.BLOCKED,
    CAD_KERNEL_FEATURE_STATUS.SUPPRESSED,
  ],

  [CAD_KERNEL_FEATURE_STATUS.PENDING]: [
    CAD_KERNEL_FEATURE_STATUS.READY,
    CAD_KERNEL_FEATURE_STATUS.DIRTY,
    CAD_KERNEL_FEATURE_STATUS.FAILED,
    CAD_KERNEL_FEATURE_STATUS.BLOCKED,
  ],

  [CAD_KERNEL_FEATURE_STATUS.DIRTY]: [
    CAD_KERNEL_FEATURE_STATUS.PENDING,
    CAD_KERNEL_FEATURE_STATUS.BLOCKED,
    CAD_KERNEL_FEATURE_STATUS.SUPPRESSED,
  ],

  [CAD_KERNEL_FEATURE_STATUS.BLOCKED]: [
    CAD_KERNEL_FEATURE_STATUS.DIRTY,
    CAD_KERNEL_FEATURE_STATUS.SUPPRESSED,
  ],

  [CAD_KERNEL_FEATURE_STATUS.FAILED]: [
    CAD_KERNEL_FEATURE_STATUS.DIRTY,
    CAD_KERNEL_FEATURE_STATUS.BLOCKED,
    CAD_KERNEL_FEATURE_STATUS.SUPPRESSED,
  ],

  [CAD_KERNEL_FEATURE_STATUS.SUPPRESSED]: [
    CAD_KERNEL_FEATURE_STATUS.DIRTY,
    CAD_KERNEL_FEATURE_STATUS.BLOCKED,
  ],

  [CAD_KERNEL_FEATURE_STATUS.READY]: [
    CAD_KERNEL_FEATURE_STATUS.DIRTY,
    CAD_KERNEL_FEATURE_STATUS.SUPPRESSED,
    CAD_KERNEL_FEATURE_STATUS.BLOCKED,
  ],
});

/* -------------------------------------------------------------------------- */
/* 16. Topology constants                                                     */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_SHAPE_TYPE = createEnum(
  CAD_KERNEL_TOPOLOGY_CONFIG.supportedShapeTypes,
);

export const CAD_KERNEL_TOPOLOGY_REFERENCE_TYPE = createEnum(
  CAD_KERNEL_TOPOLOGY_CONFIG.supportedReferenceTypes,
);

export const CAD_KERNEL_TOPOLOGY_REFERENCE_STRATEGY = createEnum([
  CAD_KERNEL_TOPOLOGY_CONFIG.referenceStrategy,
]);

export const CAD_KERNEL_TOPOLOGY_REFERENCE_STATUS = createEnum([
  "defined",
  "resolved",
  "unresolved",
  "missing",
  "stale",
  "invalid",
]);

export const CAD_KERNEL_TOPOLOGY_ORIENTATION = createEnum([
  "forward",
  "reversed",
  "internal",
  "external",
]);

export const CAD_KERNEL_TOPOLOGY_OPERATION = createEnum([
  "extract",
  "inspect",
  "resolve-reference",
  "validate-reference",
  "remap-reference",
]);

/* -------------------------------------------------------------------------- */
/* 17. Tessellation constants                                                 */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_TESSELLATION_QUALITY = createEnum(
  Object.keys(CAD_KERNEL_TESSELLATION_CONFIG.qualityPresets),
);

export const CAD_KERNEL_DEFAULT_TESSELLATION_QUALITY =
  CAD_KERNEL_TESSELLATION_CONFIG.defaultQuality;

export const CAD_KERNEL_TESSELLATION_STATUS = createEnum([
  "defined",
  "pending",
  "ready",
  "failed",
  "stale",
  "disposed",
]);

export const CAD_KERNEL_TESSELLATION_OPERATION = createEnum([
  "generate",
  "validate",
  "regenerate",
  "dispose",
]);

export const CAD_KERNEL_MESH_ATTRIBUTE = createEnum([
  "position",
  "normal",
  "index",
  "uv",
]);

export const CAD_KERNEL_MESH_INDEX_TYPE = createEnum(["uint16", "uint32"]);

export const CAD_KERNEL_MESH_COMPONENT_TYPE = createEnum([
  "float32",
  "float64",
  "uint16",
  "uint32",
]);

/* -------------------------------------------------------------------------- */
/* 18. Geometry analysis constants                                            */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_ANALYSIS_TYPE = createEnum(
  CAD_KERNEL_ANALYSIS_CONFIG.plannedAnalyses,
);

export const CAD_KERNEL_ANALYSIS_STATUS = createEnum([
  "defined",
  "valid",
  "invalid",
  "warning",
  "unverified",
  "blocked",
]);

/* -------------------------------------------------------------------------- */
/* 19. Geometry exchange constants                                            */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_IMPORT_FORMAT = createEnum(
  CAD_KERNEL_EXCHANGE_CONFIG.plannedImportFormats,
);

export const CAD_KERNEL_EXPORT_FORMAT = createEnum(
  CAD_KERNEL_EXCHANGE_CONFIG.plannedExportFormats,
);

export const CAD_KERNEL_EXCHANGE_DIRECTION = createEnum(["import", "export"]);

/* -------------------------------------------------------------------------- */
/* 20. Resource and ownership constants                                       */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_RESOURCE_TYPE = createEnum([
  "native-handle",
  "shape",
  "solid",
  "feature",
  "topology-reference",
  "geometry-buffer",
  "mesh-buffer",
  "wasm-memory",
  "worker",
  "request",
  "response",
]);

export const CAD_KERNEL_RESOURCE_STATUS = createEnum([
  "defined",
  "allocated",
  "active",
  "released",
  "disposed",
  "invalid",
]);

export const CAD_KERNEL_RESOURCE_OWNERSHIP = createEnum([
  "owned",
  "borrowed",
  "transferred",
]);

export const CAD_KERNEL_RESOURCE_OPERATION = createEnum([
  "inspect",
  "allocate",
  "release",
  "dispose",
]);

export const CAD_KERNEL_RESOURCE_LIMIT_ID = createEnum(
  Object.entries(CAD_KERNEL_RESOURCE_LIMITS)
    .filter(([, value]) => typeof value === "number")
    .map(([key]) => key),
);

/* -------------------------------------------------------------------------- */
/* 21. Validation codes                                                       */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_VALIDATION_CODE = createEnum([
  "OK",
  "INVALID_IDENTIFIER",
  "INVALID_REVISION",
  "INVALID_CONTRACT_VERSION",
  "INVALID_CONSTANT_GROUP",
  "INVALID_CONSTANT_VALUE",
  "UNKNOWN_CONSTANT",
  "UNKNOWN_OPERATION",
  "UNKNOWN_CAPABILITY",
  "UNKNOWN_LIFECYCLE_STATE",
  "UNKNOWN_REQUEST_STATUS",
  "UNKNOWN_FEATURE_STATUS",
  "DUPLICATE_IDENTIFIER",
  "DUPLICATE_OPERATION",
  "INVALID_IDENTIFIER_COLLECTION",
  "IDENTIFIER_BUDGET_EXCEEDED",
  "INVALID_TRANSITION",
  "TERMINAL_STATE_TRANSITION",
  "RESTRICTED_CAPABILITY",
  "EXECUTION_DISABLED",
  "INVALID_COORDINATES",
  "INVALID_UNIT",
  "INVALID_PARAMETER",
  "INVALID_DIMENSION",
  "INVALID_RADIUS",
  "INVALID_ANGLE",
  "INVALID_PROFILE",
  "INVALID_SHAPE",
  "INVALID_TOPOLOGY_REFERENCE",
  "STALE_REFERENCE",
  "STALE_REVISION",
  "MISSING_DEPENDENCY",
  "CIRCULAR_DEPENDENCY",
  "SELF_DEPENDENCY",
  "INVALID_FEATURE",
  "INVALID_RESOURCE_LIMIT",
  "RESOURCE_BUDGET_EXCEEDED",
  "INVALID_REQUEST",
  "INVALID_RESPONSE",
  "INVALID_RESPONSE_MAPPING",
  "NON_SERIALIZABLE_DATA",
  "CONFIGURATION_MISMATCH",
  "PROTOCOL_UNVERIFIED",
  "INTEGRATION_UNVERIFIED",
  "ACCEPTANCE_GATE_PENDING",
  "INCOMPLETE_VALIDATION",
]);

/* -------------------------------------------------------------------------- */
/* 22. Kernel error codes                                                     */
/* -------------------------------------------------------------------------- */

/**
 * Planned error vocabulary.
 *
 * No native kernel errors are generated by this module.
 */

export const CAD_KERNEL_ERROR_CODE = createEnum([
  "KERNEL_NOT_INITIALIZED",
  "KERNEL_INITIALIZATION_DISABLED",
  "KERNEL_INITIALIZATION_FAILED",
  "KERNEL_UNAVAILABLE",
  "KERNEL_BUSY",
  "KERNEL_DISPOSED",
  "WASM_LOADING_DISABLED",
  "WASM_LOADING_FAILED",
  "WASM_MEMORY_LIMIT_EXCEEDED",
  "WORKER_CREATION_DISABLED",
  "WORKER_EXECUTION_DISABLED",
  "WORKER_UNAVAILABLE",
  "WORKER_PROTOCOL_MISMATCH",
  "REQUEST_TIMEOUT",
  "REQUEST_CANCELLED",
  "REQUEST_REJECTED",
  "STALE_REQUEST",
  "STALE_RESPONSE",
  "DUPLICATE_REQUEST",
  "UNSUPPORTED_OPERATION",
  "GEOMETRY_EXECUTION_DISABLED",
  "GEOMETRY_GENERATION_FAILED",
  "INVALID_GEOMETRY_RESULT",
  "BOOLEAN_OPERATION_FAILED",
  "EMPTY_BOOLEAN_RESULT",
  "FEATURE_REBUILD_FAILED",
  "TOPOLOGY_RESOLUTION_FAILED",
  "TESSELLATION_FAILED",
  "NATIVE_HANDLE_INVALID",
  "NATIVE_HANDLE_DISPOSED",
  "NATIVE_HANDLE_BUDGET_EXCEEDED",
  "RESOURCE_DISPOSAL_FAILED",
  "RESOURCE_BUDGET_EXCEEDED",
  "MANUFACTURING_VALIDATION_DISABLED",
  "GEOMETRY_EXPORT_DISABLED",
  "PROJECT_PERSISTENCE_DISABLED",
  "TECHNICAL_ACCEPTANCE_PENDING",
  "UNKNOWN_KERNEL_ERROR",
]);

/* -------------------------------------------------------------------------- */
/* 23. Diagnostic constants                                                   */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_DIAGNOSTIC_STATUS = createEnum([
  "passed",
  "failed",
  "warning",
  "blocked",
  "unverified",
  "skipped",
]);

export const CAD_KERNEL_DIAGNOSTIC_SEVERITY = createEnum([
  "info",
  "warning",
  "error",
  "critical",
]);

export const CAD_KERNEL_DIAGNOSTIC_CATEGORY = createEnum([
  "configuration",
  "constants",
  "coordinates",
  "capabilities",
  "lifecycle",
  "protocol",
  "operations",
  "primitives",
  "profiles",
  "booleans",
  "modifications",
  "feature-graph",
  "topology",
  "tessellation",
  "analysis",
  "resources",
  "integration",
  "restrictions",
  "acceptance",
  "self-checks",
]);

/* -------------------------------------------------------------------------- */
/* 24. Operation identifier generation                                        */
/* -------------------------------------------------------------------------- */

/**
 * Kernel operation identifiers use a separate namespace.
 *
 * Examples:
 * kernel.primitive.box
 * kernel.profile.extrude
 * kernel.boolean.union
 *
 * These are not Phase 5 command registry identifiers.
 */

function createOperationId(category, operation) {
  if (!isCadKernelIdentifier(category) || !isCadKernelIdentifier(operation)) {
    throw new TypeError("Invalid kernel operation identifier components.");
  }

  const identifier = `kernel.${category}.${operation}`;

  if (!isCadKernelIdentifier(identifier)) {
    throw new TypeError("Generated kernel operation identifier is invalid.");
  }

  return identifier;
}

function createOperationIds(category, operations) {
  return operations.map((operation) => createOperationId(category, operation));
}

export const CAD_KERNEL_OPERATION_ID = createEnum([
  ...createOperationIds(
    CAD_KERNEL_OPERATION_CATEGORY.PRIMITIVE,
    Object.values(CAD_KERNEL_SOLID_PRIMITIVE),
  ),

  ...createOperationIds(
    CAD_KERNEL_OPERATION_CATEGORY.PROFILE,
    Object.values(CAD_KERNEL_PROFILE_OPERATION),
  ),

  ...createOperationIds(
    CAD_KERNEL_OPERATION_CATEGORY.BOOLEAN,
    Object.values(CAD_KERNEL_BOOLEAN_OPERATION),
  ),

  ...createOperationIds(
    CAD_KERNEL_OPERATION_CATEGORY.MODIFICATION,
    Object.values(CAD_KERNEL_SOLID_MODIFICATION),
  ),

  ...createOperationIds(
    CAD_KERNEL_OPERATION_CATEGORY.FEATURE_GRAPH,
    Object.values(CAD_KERNEL_FEATURE_OPERATION),
  ),

  ...createOperationIds(
    CAD_KERNEL_OPERATION_CATEGORY.TOPOLOGY,
    Object.values(CAD_KERNEL_TOPOLOGY_OPERATION),
  ),

  ...createOperationIds(
    CAD_KERNEL_OPERATION_CATEGORY.TESSELLATION,
    Object.values(CAD_KERNEL_TESSELLATION_OPERATION),
  ),

  ...createOperationIds(
    CAD_KERNEL_OPERATION_CATEGORY.ANALYSIS,
    Object.values(CAD_KERNEL_ANALYSIS_TYPE),
  ),

  ...createOperationIds(
    CAD_KERNEL_OPERATION_CATEGORY.EXCHANGE,
    Object.values(CAD_KERNEL_EXCHANGE_DIRECTION),
  ),

  ...createOperationIds(
    CAD_KERNEL_OPERATION_CATEGORY.RESOURCE,
    Object.values(CAD_KERNEL_RESOURCE_OPERATION),
  ),
]);

/* -------------------------------------------------------------------------- */
/* 25. Operation capability mapping                                           */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_OPERATION_CATEGORY_CAPABILITIES = deepFreeze({
  [CAD_KERNEL_OPERATION_CATEGORY.PRIMITIVE]:
    CAD_KERNEL_CAPABILITY.SOLID_PRIMITIVE_EXECUTION,

  [CAD_KERNEL_OPERATION_CATEGORY.PROFILE]:
    CAD_KERNEL_CAPABILITY.PROFILE_MODELING,

  [CAD_KERNEL_OPERATION_CATEGORY.BOOLEAN]:
    CAD_KERNEL_CAPABILITY.BOOLEAN_EXECUTION,

  [CAD_KERNEL_OPERATION_CATEGORY.MODIFICATION]:
    CAD_KERNEL_CAPABILITY.SOLID_MODIFICATION,

  [CAD_KERNEL_OPERATION_CATEGORY.FEATURE_GRAPH]:
    CAD_KERNEL_CAPABILITY.FEATURE_GRAPH_EXECUTION,

  [CAD_KERNEL_OPERATION_CATEGORY.TOPOLOGY]:
    CAD_KERNEL_CAPABILITY.TOPOLOGY_EXTRACTION,

  [CAD_KERNEL_OPERATION_CATEGORY.TESSELLATION]:
    CAD_KERNEL_CAPABILITY.TESSELLATION_EXECUTION,

  [CAD_KERNEL_OPERATION_CATEGORY.ANALYSIS]:
    CAD_KERNEL_CAPABILITY.GEOMETRY_ANALYSIS,

  [CAD_KERNEL_OPERATION_CATEGORY.RESOURCE]:
    CAD_KERNEL_CAPABILITY.GEOMETRY_EXECUTION,
});

function getRequiredOperationCapabilities(category, operation) {
  const capabilities = [
    CAD_KERNEL_CAPABILITY.KERNEL_INITIALIZATION,
    CAD_KERNEL_CAPABILITY.GEOMETRY_EXECUTION,
  ];

  if (hasOwn(CAD_KERNEL_OPERATION_CATEGORY_CAPABILITIES, category)) {
    capabilities.push(CAD_KERNEL_OPERATION_CATEGORY_CAPABILITIES[category]);
  }

  if (category === CAD_KERNEL_OPERATION_CATEGORY.FEATURE_GRAPH) {
    if (operation === "rebuild") {
      capabilities.push(CAD_KERNEL_CAPABILITY.FEATURE_REBUILDING);
    }

    if (operation === "regenerate") {
      capabilities.push(
        CAD_KERNEL_CAPABILITY.FEATURE_REBUILDING,
        CAD_KERNEL_CAPABILITY.PARAMETRIC_REGENERATION,
      );
    }
  }

  if (
    category === CAD_KERNEL_OPERATION_CATEGORY.TOPOLOGY &&
    operation === "remap-reference"
  ) {
    capabilities.push(CAD_KERNEL_CAPABILITY.TOPOLOGY_MUTATION);
  }

  if (
    category === CAD_KERNEL_OPERATION_CATEGORY.TESSELLATION &&
    ["generate", "regenerate"].includes(operation)
  ) {
    capabilities.push(CAD_KERNEL_CAPABILITY.MESH_GENERATION);
  }

  if (category === CAD_KERNEL_OPERATION_CATEGORY.EXCHANGE) {
    capabilities.push(
      operation === "import"
        ? CAD_KERNEL_CAPABILITY.GEOMETRY_IMPORT
        : CAD_KERNEL_CAPABILITY.GEOMETRY_EXPORT,
    );
  }

  return [...new Set(capabilities)];
}

/* -------------------------------------------------------------------------- */
/* 26. Immutable operation definitions                                        */
/* -------------------------------------------------------------------------- */

function buildOperationDefinitions() {
  const definitions = Object.create(null);

  for (const identifier of Object.values(CAD_KERNEL_OPERATION_ID)) {
    const [, category, operation] = identifier.split(".");

    definitions[identifier] = {
      id: identifier,
      category,
      operation,

      requiredCapabilities: getRequiredOperationCapabilities(
        category,
        operation,
      ),

      planned: true,
      enabled: false,

      executionMode: CAD_KERNEL_CONSTANTS_MODE,
      executionEnabled: false,

      registered: false,
      commandRegistryIntegrated: false,
      workerProtocolIntegrated: false,

      geometryGenerated: false,
      workspaceMutationEnabled: false,
    };
  }

  return deepFreeze(definitions);
}

export const CAD_KERNEL_OPERATION_DEFINITIONS = buildOperationDefinitions();

/* -------------------------------------------------------------------------- */
/* 27. Restricted identifiers                                                 */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_RESTRICTED_IDENTIFIERS = deepFreeze({
  capabilities: [...CAD_KERNEL_RESTRICTED_CAPABILITY_IDS],

  operations: Object.values(CAD_KERNEL_OPERATION_ID),

  runtimeRequests: [
    CAD_KERNEL_REQUEST_TYPE.KERNEL_REQUEST_INITIALIZE,
    CAD_KERNEL_REQUEST_TYPE.KERNEL_REQUEST_EXECUTE,
    CAD_KERNEL_REQUEST_TYPE.KERNEL_REQUEST_CANCEL,
    CAD_KERNEL_REQUEST_TYPE.KERNEL_REQUEST_DISPOSE,
  ],

  executionEnabled: false,
  runtimeAuthorizationRequired: true,
});

/* -------------------------------------------------------------------------- */
/* 28. Central constant registry                                              */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_CONSTANTS = deepFreeze({
  engine: CAD_KERNEL_ENGINE,
  initializationMode: CAD_KERNEL_INITIALIZATION_MODE,
  wasmLoadingStrategy: CAD_KERNEL_WASM_LOADING_STRATEGY,
  workerType: CAD_KERNEL_WORKER_TYPE,

  handedness: CAD_KERNEL_HANDEDNESS,
  upAxis: CAD_KERNEL_UP_AXIS,
  lengthUnit: CAD_KERNEL_LENGTH_UNIT,
  angleUnit: CAD_KERNEL_ANGLE_UNIT,
  areaUnit: CAD_KERNEL_AREA_UNIT,
  volumeUnit: CAD_KERNEL_VOLUME_UNIT,
  constructionPlane: CAD_KERNEL_CONSTRUCTION_PLANE,
  axis: CAD_KERNEL_AXIS,
  coordinateSpace: CAD_KERNEL_COORDINATE_SPACE,

  capability: CAD_KERNEL_CAPABILITY_ID,
  capabilityStatus: CAD_KERNEL_CAPABILITY_STATUS,

  lifecycleState: CAD_KERNEL_LIFECYCLE_STATE,
  requestStatus: CAD_KERNEL_REQUEST_STATUS,
  requestType: CAD_KERNEL_REQUEST_TYPE,
  responseType: CAD_KERNEL_RESPONSE_TYPE,
  responseStatus: CAD_KERNEL_RESPONSE_STATUS,
  eventType: CAD_KERNEL_EVENT_TYPE,
  messageDirection: CAD_KERNEL_MESSAGE_DIRECTION,

  operationCategory: CAD_KERNEL_OPERATION_CATEGORY,
  operationId: CAD_KERNEL_OPERATION_ID,

  solidPrimitive: CAD_KERNEL_SOLID_PRIMITIVE,
  profileOperation: CAD_KERNEL_PROFILE_OPERATION,
  extrusionDirection: CAD_KERNEL_EXTRUSION_DIRECTION,
  sweepOrientation: CAD_KERNEL_SWEEP_ORIENTATION,

  booleanOperation: CAD_KERNEL_BOOLEAN_OPERATION,
  booleanEmptyResultPolicy: CAD_KERNEL_BOOLEAN_EMPTY_RESULT_POLICY,

  solidModification: CAD_KERNEL_SOLID_MODIFICATION,

  featureGraphType: CAD_KERNEL_FEATURE_GRAPH_TYPE,
  featureType: CAD_KERNEL_FEATURE_TYPE,
  featureStatus: CAD_KERNEL_FEATURE_STATUS,
  featureOperation: CAD_KERNEL_FEATURE_OPERATION,
  dependencyType: CAD_KERNEL_DEPENDENCY_TYPE,
  dependencyStatus: CAD_KERNEL_DEPENDENCY_STATUS,

  shapeType: CAD_KERNEL_SHAPE_TYPE,
  topologyReferenceType: CAD_KERNEL_TOPOLOGY_REFERENCE_TYPE,

  topologyReferenceStrategy: CAD_KERNEL_TOPOLOGY_REFERENCE_STRATEGY,

  topologyReferenceStatus: CAD_KERNEL_TOPOLOGY_REFERENCE_STATUS,

  topologyOrientation: CAD_KERNEL_TOPOLOGY_ORIENTATION,

  topologyOperation: CAD_KERNEL_TOPOLOGY_OPERATION,

  tessellationQuality: CAD_KERNEL_TESSELLATION_QUALITY,

  tessellationStatus: CAD_KERNEL_TESSELLATION_STATUS,

  tessellationOperation: CAD_KERNEL_TESSELLATION_OPERATION,

  meshAttribute: CAD_KERNEL_MESH_ATTRIBUTE,
  meshIndexType: CAD_KERNEL_MESH_INDEX_TYPE,
  meshComponentType: CAD_KERNEL_MESH_COMPONENT_TYPE,

  analysisType: CAD_KERNEL_ANALYSIS_TYPE,
  analysisStatus: CAD_KERNEL_ANALYSIS_STATUS,

  importFormat: CAD_KERNEL_IMPORT_FORMAT,
  exportFormat: CAD_KERNEL_EXPORT_FORMAT,
  exchangeDirection: CAD_KERNEL_EXCHANGE_DIRECTION,

  resourceType: CAD_KERNEL_RESOURCE_TYPE,
  resourceStatus: CAD_KERNEL_RESOURCE_STATUS,
  resourceOwnership: CAD_KERNEL_RESOURCE_OWNERSHIP,
  resourceOperation: CAD_KERNEL_RESOURCE_OPERATION,
  resourceLimitId: CAD_KERNEL_RESOURCE_LIMIT_ID,

  validationCode: CAD_KERNEL_VALIDATION_CODE,
  errorCode: CAD_KERNEL_ERROR_CODE,

  diagnosticStatus: CAD_KERNEL_DIAGNOSTIC_STATUS,
  diagnosticSeverity: CAD_KERNEL_DIAGNOSTIC_SEVERITY,
  diagnosticCategory: CAD_KERNEL_DIAGNOSTIC_CATEGORY,
});

/* -------------------------------------------------------------------------- */
/* 29. Constant accessors                                                     */
/* -------------------------------------------------------------------------- */

export function getCadKernelConstantGroups() {
  return Object.freeze(Object.keys(CAD_KERNEL_CONSTANTS));
}

export function getCadKernelConstantGroup(group) {
  if (!isCadKernelIdentifier(group) || !hasOwn(CAD_KERNEL_CONSTANTS, group)) {
    return null;
  }

  return CAD_KERNEL_CONSTANTS[group];
}

export function getCadKernelConstantValues(group) {
  const constants = getCadKernelConstantGroup(group);

  return constants
    ? Object.freeze(Object.values(constants))
    : Object.freeze([]);
}

export function getCadKernelConstant(group, key) {
  const constants = getCadKernelConstantGroup(group);

  if (!constants || !isCadKernelIdentifier(key) || !hasOwn(constants, key)) {
    return null;
  }

  return constants[key];
}

export function hasCadKernelConstant(group, key) {
  return getCadKernelConstant(group, key) !== null;
}

export function isCadKernelConstantValue(group, value) {
  const constants = getCadKernelConstantGroup(group);

  return constants ? isEnumValue(constants, value) : false;
}

/* -------------------------------------------------------------------------- */
/* 30. Specialized identifier validators                                      */
/* -------------------------------------------------------------------------- */

export function isCadKernelEngine(value) {
  return isEnumValue(CAD_KERNEL_ENGINE, value);
}

export function isCadKernelCapabilityId(value) {
  return isEnumValue(CAD_KERNEL_CAPABILITY_ID, value);
}

export function isCadKernelLifecycleState(value) {
  return isEnumValue(CAD_KERNEL_LIFECYCLE_STATE, value);
}

export function isCadKernelRequestStatus(value) {
  return isEnumValue(CAD_KERNEL_REQUEST_STATUS, value);
}

export function isCadKernelRequestType(value) {
  return isEnumValue(CAD_KERNEL_REQUEST_TYPE, value);
}

export function isCadKernelResponseType(value) {
  return isEnumValue(CAD_KERNEL_RESPONSE_TYPE, value);
}

export function isCadKernelResponseStatus(value) {
  return isEnumValue(CAD_KERNEL_RESPONSE_STATUS, value);
}

export function isCadKernelEventType(value) {
  return isEnumValue(CAD_KERNEL_EVENT_TYPE, value);
}

export function isCadKernelOperationCategory(value) {
  return isEnumValue(CAD_KERNEL_OPERATION_CATEGORY, value);
}

export function isCadKernelOperationId(value) {
  return (
    isCadKernelIdentifier(value) &&
    hasOwn(CAD_KERNEL_OPERATION_DEFINITIONS, value)
  );
}

export function isCadKernelSolidPrimitive(value) {
  return isEnumValue(CAD_KERNEL_SOLID_PRIMITIVE, value);
}

export function isCadKernelProfileOperation(value) {
  return isEnumValue(CAD_KERNEL_PROFILE_OPERATION, value);
}

export function isCadKernelBooleanOperation(value) {
  return isEnumValue(CAD_KERNEL_BOOLEAN_OPERATION, value);
}

export function isCadKernelSolidModification(value) {
  return isEnumValue(CAD_KERNEL_SOLID_MODIFICATION, value);
}

export function isCadKernelFeatureType(value) {
  return isEnumValue(CAD_KERNEL_FEATURE_TYPE, value);
}

export function isCadKernelFeatureStatus(value) {
  return isEnumValue(CAD_KERNEL_FEATURE_STATUS, value);
}

export function isCadKernelDependencyType(value) {
  return isEnumValue(CAD_KERNEL_DEPENDENCY_TYPE, value);
}

export function isCadKernelShapeType(value) {
  return isEnumValue(CAD_KERNEL_SHAPE_TYPE, value);
}

export function isCadKernelTopologyReferenceType(value) {
  return isEnumValue(CAD_KERNEL_TOPOLOGY_REFERENCE_TYPE, value);
}

export function isCadKernelTessellationQuality(value) {
  return isEnumValue(CAD_KERNEL_TESSELLATION_QUALITY, value);
}

export function isCadKernelAnalysisType(value) {
  return isEnumValue(CAD_KERNEL_ANALYSIS_TYPE, value);
}

export function isCadKernelResourceType(value) {
  return isEnumValue(CAD_KERNEL_RESOURCE_TYPE, value);
}

export function isCadKernelResourceLimitId(value) {
  return isEnumValue(CAD_KERNEL_RESOURCE_LIMIT_ID, value);
}

export function isCadKernelImportFormat(value) {
  return isEnumValue(CAD_KERNEL_IMPORT_FORMAT, value);
}

export function isCadKernelExportFormat(value) {
  return isEnumValue(CAD_KERNEL_EXPORT_FORMAT, value);
}

export function isCadKernelValidationCode(value) {
  return isEnumValue(CAD_KERNEL_VALIDATION_CODE, value);
}

export function isCadKernelErrorCode(value) {
  return isEnumValue(CAD_KERNEL_ERROR_CODE, value);
}

export function isCadKernelDiagnosticStatus(value) {
  return isEnumValue(CAD_KERNEL_DIAGNOSTIC_STATUS, value);
}

/* -------------------------------------------------------------------------- */
/* 31. Duplicate identifier prevention                                        */
/* -------------------------------------------------------------------------- */

export function validateCadKernelIdentifierCollection(
  identifiers,
  { maximumIdentifiers = MAXIMUM_IDENTIFIER_COLLECTION } = {},
) {
  const issues = [];

  if (
    !Number.isSafeInteger(maximumIdentifiers) ||
    maximumIdentifiers < 1 ||
    maximumIdentifiers > MAXIMUM_IDENTIFIER_COLLECTION
  ) {
    return createReport(
      [
        createIssue(
          CAD_KERNEL_VALIDATION_CODE.IDENTIFIER_BUDGET_EXCEEDED,
          "maximumIdentifiers",
          "Invalid identifier collection limit.",
        ),
      ],
      {
        complete: false,
        duplicateIdentifiers: [],
      },
    );
  }

  if (!Array.isArray(identifiers) || identifiers.length > maximumIdentifiers) {
    return createReport(
      [
        createIssue(
          CAD_KERNEL_VALIDATION_CODE.INVALID_IDENTIFIER_COLLECTION,
          "identifiers",
          "Identifier collection is invalid or exceeds its limit.",
        ),
      ],
      {
        complete: false,
        duplicateIdentifiers: [],
      },
    );
  }

  const dataReport = validateCadKernelConfigData(identifiers);

  if (!dataReport.valid || !dataReport.complete) {
    return createReport(
      [
        createIssue(
          CAD_KERNEL_VALIDATION_CODE.NON_SERIALIZABLE_DATA,
          "identifiers",
          "Identifier collection must contain serializable data.",
        ),
      ],
      {
        complete: false,
        duplicateIdentifiers: [],
      },
    );
  }

  const seen = new Set();
  const duplicates = new Set();

  let complete = true;

  for (let index = 0; index < identifiers.length; index += 1) {
    if (issues.length >= MAXIMUM_VALIDATION_ISSUES) {
      complete = false;
      break;
    }

    const identifier = identifiers[index];

    if (!isCadKernelIdentifier(identifier)) {
      issues.push(
        createIssue(
          CAD_KERNEL_VALIDATION_CODE.INVALID_IDENTIFIER,
          `identifiers[${index}]`,
          "Invalid CAD kernel identifier.",
        ),
      );

      continue;
    }

    if (seen.has(identifier)) {
      duplicates.add(identifier);

      issues.push(
        createIssue(
          CAD_KERNEL_VALIDATION_CODE.DUPLICATE_IDENTIFIER,
          `identifiers[${index}]`,
          `Duplicate identifier: ${identifier}`,
        ),
      );
    }

    seen.add(identifier);
  }

  return createReport(issues, {
    complete,
    identifierCount: identifiers.length,
    uniqueIdentifierCount: seen.size,
    duplicateIdentifiers: [...duplicates].sort(),
  });
}

export function findCadKernelDuplicateIdentifiers(identifiers) {
  const report = validateCadKernelIdentifierCollection(identifiers);

  return Object.freeze({
    complete: report.complete === true,
    duplicateIdentifiers: report.duplicateIdentifiers,
    issues: report.issues,
  });
}

/* -------------------------------------------------------------------------- */
/* 32. Capability accessors                                                   */
/* -------------------------------------------------------------------------- */

export function getCadKernelCapabilityStatus(capability) {
  if (!isCadKernelCapabilityId(capability)) {
    return CAD_KERNEL_CAPABILITY_STATUS.UNKNOWN;
  }

  return CAD_KERNEL_FEATURES[capability] === true
    ? CAD_KERNEL_CAPABILITY_STATUS.ENABLED
    : CAD_KERNEL_CAPABILITY_STATUS.DISABLED;
}

export function isCadKernelConstantCapabilityEnabled(capability) {
  return (
    isCadKernelCapabilityId(capability) &&
    CAD_KERNEL_FEATURES[capability] === true
  );
}

export function isCadKernelConstantCapabilityRestricted(capability) {
  return (
    isCadKernelCapabilityId(capability) &&
    CAD_KERNEL_FEATURES[capability] === false
  );
}

/* -------------------------------------------------------------------------- */
/* 33. Operation accessors                                                    */
/* -------------------------------------------------------------------------- */

export function getCadKernelOperationDefinition(operationId) {
  return isCadKernelOperationId(operationId)
    ? CAD_KERNEL_OPERATION_DEFINITIONS[operationId]
    : null;
}

export function getCadKernelOperationId(category, operation) {
  if (
    !isCadKernelOperationCategory(category) ||
    !isCadKernelIdentifier(operation)
  ) {
    return null;
  }

  const identifier = `kernel.${category}.${operation}`;

  return isCadKernelOperationId(identifier) ? identifier : null;
}

export function getCadKernelOperationCategory(operationId) {
  return getCadKernelOperationDefinition(operationId)?.category ?? null;
}

export function getCadKernelOperationsByCategory(category) {
  if (!isCadKernelOperationCategory(category)) {
    return Object.freeze([]);
  }

  return Object.freeze(
    Object.values(CAD_KERNEL_OPERATION_DEFINITIONS).filter(
      (definition) => definition.category === category,
    ),
  );
}

export function getPlannedCadKernelOperations() {
  return Object.freeze(Object.values(CAD_KERNEL_OPERATION_DEFINITIONS));
}

export function getEnabledCadKernelOperations() {
  return Object.freeze([]);
}

export function isCadKernelOperationPlanned(operationId) {
  return getCadKernelOperationDefinition(operationId)?.planned === true;
}

export function isCadKernelOperationEnabled() {
  return false;
}

export function getCadKernelOperationCapabilities(operationId) {
  return (
    getCadKernelOperationDefinition(operationId)?.requiredCapabilities ??
    Object.freeze([])
  );
}

export function inspectCadKernelOperationEligibility(operationId) {
  const definition = getCadKernelOperationDefinition(operationId);

  if (!definition) {
    return createReport(
      [
        createIssue(
          CAD_KERNEL_VALIDATION_CODE.UNKNOWN_OPERATION,
          "operationId",
          "Unknown CAD kernel operation.",
        ),
      ],
      {
        status: "invalid",
        operationId: null,
        planned: false,
        eligibleForExecution: false,
      },
    );
  }

  const restrictedCapabilities = definition.requiredCapabilities.filter(
    isCadKernelConstantCapabilityRestricted,
  );

  return createReport(
    [
      createIssue(
        CAD_KERNEL_VALIDATION_CODE.EXECUTION_DISABLED,
        "operationId",
        "CAD kernel execution is disabled.",
      ),
    ],
    {
      status: "blocked",
      operationId,
      planned: true,
      restrictedCapabilities,
      eligibleForExecution: false,
      runtimeAuthorizationVerified: false,
    },
  );
}

/* -------------------------------------------------------------------------- */
/* 34. Lifecycle transition accessors                                         */
/* -------------------------------------------------------------------------- */

export function getAllowedCadKernelLifecycleTransitions(state) {
  if (!isCadKernelLifecycleState(state)) {
    return Object.freeze([]);
  }

  return CAD_KERNEL_LIFECYCLE_TRANSITIONS[state];
}

export function getAllowedCadKernelRequestTransitions(status) {
  if (!isCadKernelRequestStatus(status)) {
    return Object.freeze([]);
  }

  return CAD_KERNEL_REQUEST_TRANSITIONS[status];
}

export function getAllowedCadKernelFeatureTransitions(status) {
  if (!isCadKernelFeatureStatus(status)) {
    return Object.freeze([]);
  }

  return CAD_KERNEL_FEATURE_TRANSITIONS[status];
}

export function isTerminalCadKernelLifecycleState(state) {
  return CAD_KERNEL_TERMINAL_LIFECYCLE_STATES.includes(state);
}

export function isTerminalCadKernelRequestStatus(status) {
  return CAD_KERNEL_TERMINAL_REQUEST_STATUSES.includes(status);
}

export function isSettledCadKernelRequestStatus(status) {
  return CAD_KERNEL_SETTLED_REQUEST_STATUSES.includes(status);
}

/* -------------------------------------------------------------------------- */
/* 35. Structural transition validation                                       */
/* -------------------------------------------------------------------------- */

function validateTransition({ current, next, states, transitions, domain }) {
  const issues = [];

  if (!isEnumValue(states, current)) {
    issues.push(
      createIssue(
        CAD_KERNEL_VALIDATION_CODE.INVALID_CONSTANT_VALUE,
        `${domain}.current`,
        "Unknown current state.",
      ),
    );
  }

  if (!isEnumValue(states, next)) {
    issues.push(
      createIssue(
        CAD_KERNEL_VALIDATION_CODE.INVALID_CONSTANT_VALUE,
        `${domain}.next`,
        "Unknown destination state.",
      ),
    );
  }

  if (issues.length === 0 && !transitions[current]?.includes(next)) {
    issues.push(
      createIssue(
        CAD_KERNEL_VALIDATION_CODE.INVALID_TRANSITION,
        domain,
        `Transition from ${current} to ${next} is not permitted.`,
      ),
    );
  }

  return createReport(issues, {
    domain,

    current: isCadKernelIdentifier(current) ? current : null,

    next: isCadKernelIdentifier(next) ? next : null,

    structurallyAllowed: issues.length === 0,

    runtimeAllowed: false,
    transitionApplied: false,
    stateMutated: false,
  });
}

export function validateCadKernelLifecycleTransition(current, next) {
  return validateTransition({
    current,
    next,
    states: CAD_KERNEL_LIFECYCLE_STATE,
    transitions: CAD_KERNEL_LIFECYCLE_TRANSITIONS,
    domain: "kernel-lifecycle",
  });
}

export function validateCadKernelRequestTransition(current, next) {
  return validateTransition({
    current,
    next,
    states: CAD_KERNEL_REQUEST_STATUS,
    transitions: CAD_KERNEL_REQUEST_TRANSITIONS,
    domain: "kernel-request",
  });
}

export function validateCadKernelFeatureTransition(current, next) {
  return validateTransition({
    current,
    next,
    states: CAD_KERNEL_FEATURE_STATUS,
    transitions: CAD_KERNEL_FEATURE_TRANSITIONS,
    domain: "feature-status",
  });
}

export function canTransitionCadKernelLifecycle(current, next) {
  return validateCadKernelLifecycleTransition(current, next)
    .structurallyAllowed;
}

export function canTransitionCadKernelRequest(current, next) {
  return validateCadKernelRequestTransition(current, next).structurallyAllowed;
}

export function canTransitionCadKernelFeature(current, next) {
  return validateCadKernelFeatureTransition(current, next).structurallyAllowed;
}

/* -------------------------------------------------------------------------- */
/* 36. Request-response compatibility                                         */
/* -------------------------------------------------------------------------- */

export function getAllowedCadKernelResponseTypes(requestType) {
  if (!isCadKernelRequestType(requestType)) {
    return Object.freeze([]);
  }

  return CAD_KERNEL_REQUEST_RESPONSE_MAP[requestType] ?? Object.freeze([]);
}

export function validateCadKernelResponseMapping(requestType, responseType) {
  const issues = [];

  if (!isCadKernelRequestType(requestType)) {
    issues.push(
      createIssue(
        CAD_KERNEL_VALIDATION_CODE.INVALID_REQUEST,
        "requestType",
        "Unknown kernel request type.",
      ),
    );
  }

  if (!isCadKernelResponseType(responseType)) {
    issues.push(
      createIssue(
        CAD_KERNEL_VALIDATION_CODE.INVALID_RESPONSE,
        "responseType",
        "Unknown kernel response type.",
      ),
    );
  }

  if (
    issues.length === 0 &&
    !getAllowedCadKernelResponseTypes(requestType).includes(responseType)
  ) {
    issues.push(
      createIssue(
        CAD_KERNEL_VALIDATION_CODE.INVALID_RESPONSE_MAPPING,
        "responseType",
        "Response type does not match the request contract.",
      ),
    );
  }

  return createReport(issues, {
    structurallyCompatible: issues.length === 0,
    existingWorkerProtocolVerified: false,
    messageDispatched: false,
    responseProcessed: false,
  });
}

/* -------------------------------------------------------------------------- */
/* 37. Resource limit accessors                                               */
/* -------------------------------------------------------------------------- */

export function getCadKernelResourceLimit(resourceLimitId) {
  if (!isCadKernelResourceLimitId(resourceLimitId)) {
    return null;
  }

  return CAD_KERNEL_RESOURCE_LIMITS[resourceLimitId];
}

export function getCadKernelResourceLimitIdentifiers() {
  return Object.freeze(Object.values(CAD_KERNEL_RESOURCE_LIMIT_ID));
}

/* -------------------------------------------------------------------------- */
/* 38. Transition table integrity validation                                  */
/* -------------------------------------------------------------------------- */

function inspectTransitionTable({
  states,
  transitions,
  terminalStates = [],
  path,
}) {
  const issues = [];
  const knownStates = Object.values(states);

  for (const state of Object.keys(transitions)) {
    if (!knownStates.includes(state)) {
      issues.push(
        createIssue(
          CAD_KERNEL_VALIDATION_CODE.INVALID_CONSTANT_VALUE,
          `${path}.${state}`,
          "Transition table contains an unknown state.",
        ),
      );
    }
  }

  for (const state of knownStates) {
    const destinations = transitions[state];

    if (!Array.isArray(destinations)) {
      issues.push(
        createIssue(
          CAD_KERNEL_VALIDATION_CODE.INVALID_TRANSITION,
          `${path}.${state}`,
          "Transition list is missing.",
        ),
      );

      continue;
    }

    if (new Set(destinations).size !== destinations.length) {
      issues.push(
        createIssue(
          CAD_KERNEL_VALIDATION_CODE.DUPLICATE_IDENTIFIER,
          `${path}.${state}`,
          "Duplicate transition destination.",
        ),
      );
    }

    if (terminalStates.includes(state) && destinations.length > 0) {
      issues.push(
        createIssue(
          CAD_KERNEL_VALIDATION_CODE.TERMINAL_STATE_TRANSITION,
          `${path}.${state}`,
          "Terminal states cannot have outgoing transitions.",
        ),
      );
    }

    for (const destination of destinations) {
      if (!knownStates.includes(destination) || destination === state) {
        issues.push(
          createIssue(
            CAD_KERNEL_VALIDATION_CODE.INVALID_TRANSITION,
            `${path}.${state}`,
            "Invalid transition destination.",
          ),
        );
      }
    }
  }

  return issues;
}

export function validateCadKernelTransitionContracts() {
  const issues = [
    ...inspectTransitionTable({
      states: CAD_KERNEL_LIFECYCLE_STATE,
      transitions: CAD_KERNEL_LIFECYCLE_TRANSITIONS,
      terminalStates: CAD_KERNEL_TERMINAL_LIFECYCLE_STATES,
      path: "lifecycleTransitions",
    }),

    ...inspectTransitionTable({
      states: CAD_KERNEL_REQUEST_STATUS,
      transitions: CAD_KERNEL_REQUEST_TRANSITIONS,
      terminalStates: CAD_KERNEL_TERMINAL_REQUEST_STATUSES,
      path: "requestTransitions",
    }),

    ...inspectTransitionTable({
      states: CAD_KERNEL_FEATURE_STATUS,
      transitions: CAD_KERNEL_FEATURE_TRANSITIONS,
      path: "featureTransitions",
    }),
  ];

  return createReport(issues, {
    checkedTransitionTables: 3,
    runtimeTransitionsEnabled: false,
    existingLifecycleCompatibilityVerified: false,
  });
}

/* -------------------------------------------------------------------------- */
/* 39. Operation definition validation                                        */
/* -------------------------------------------------------------------------- */

export function validateCadKernelOperationDefinitions() {
  const issues = [];

  const operationIds = Object.values(CAD_KERNEL_OPERATION_ID);

  const definitionIds = Object.keys(CAD_KERNEL_OPERATION_DEFINITIONS);

  if (!haveSameValues(operationIds, definitionIds)) {
    issues.push(
      createIssue(
        CAD_KERNEL_VALIDATION_CODE.CONFIGURATION_MISMATCH,
        "operationDefinitions",
        "Operation identifiers and definitions differ.",
      ),
    );
  }

  for (const identifier of operationIds) {
    const definition = CAD_KERNEL_OPERATION_DEFINITIONS[identifier];

    if (!definition) {
      continue;
    }

    const expectedIdentifier = `kernel.${definition.category}.${definition.operation}`;

    if (
      definition.id !== identifier ||
      expectedIdentifier !== identifier ||
      !isCadKernelOperationCategory(definition.category)
    ) {
      issues.push(
        createIssue(
          CAD_KERNEL_VALIDATION_CODE.UNKNOWN_OPERATION,
          identifier,
          "Operation definition is inconsistent.",
        ),
      );
    }

    if (
      definition.enabled !== false ||
      definition.executionEnabled !== false ||
      definition.registered !== false ||
      definition.workspaceMutationEnabled !== false
    ) {
      issues.push(
        createIssue(
          CAD_KERNEL_VALIDATION_CODE.RESTRICTED_CAPABILITY,
          identifier,
          "Operation must remain unregistered and disabled.",
        ),
      );
    }

    const capabilities = definition.requiredCapabilities;

    if (
      !Array.isArray(capabilities) ||
      capabilities.length === 0 ||
      new Set(capabilities).size !== capabilities.length ||
      !capabilities.every(isCadKernelConstantCapabilityRestricted)
    ) {
      issues.push(
        createIssue(
          CAD_KERNEL_VALIDATION_CODE.UNKNOWN_CAPABILITY,
          `${identifier}.requiredCapabilities`,
          "Operation capability mapping is invalid.",
        ),
      );
    }
  }

  return createReport(issues, {
    operationCount: operationIds.length,
    definitionCount: definitionIds.length,
    enabledOperationCount: 0,
    registeredOperationCount: 0,
  });
}

/* -------------------------------------------------------------------------- */
/* 40. Protocol mapping integrity validation                                  */
/* -------------------------------------------------------------------------- */

export function validateCadKernelProtocolConstants() {
  const issues = [];

  const requestTypes = Object.values(CAD_KERNEL_REQUEST_TYPE);

  const responseTypes = Object.values(CAD_KERNEL_RESPONSE_TYPE);

  if (
    !haveSameValues(requestTypes, Object.keys(CAD_KERNEL_REQUEST_RESPONSE_MAP))
  ) {
    issues.push(
      createIssue(
        CAD_KERNEL_VALIDATION_CODE.INVALID_RESPONSE_MAPPING,
        "requestResponseMap",
        "Request-response mapping coverage is incomplete.",
      ),
    );
  }

  const coveredResponses = new Set();

  for (const requestType of requestTypes) {
    const allowedResponses = CAD_KERNEL_REQUEST_RESPONSE_MAP[requestType];

    if (!Array.isArray(allowedResponses) || allowedResponses.length === 0) {
      issues.push(
        createIssue(
          CAD_KERNEL_VALIDATION_CODE.INVALID_RESPONSE_MAPPING,
          requestType,
          "Request has no response mapping.",
        ),
      );

      continue;
    }

    if (new Set(allowedResponses).size !== allowedResponses.length) {
      issues.push(
        createIssue(
          CAD_KERNEL_VALIDATION_CODE.DUPLICATE_IDENTIFIER,
          requestType,
          "Duplicate response type.",
        ),
      );
    }

    for (const responseType of allowedResponses) {
      if (!isCadKernelResponseType(responseType)) {
        issues.push(
          createIssue(
            CAD_KERNEL_VALIDATION_CODE.INVALID_RESPONSE,
            requestType,
            "Unknown response identifier.",
          ),
        );
      }

      coveredResponses.add(responseType);
    }
  }

  for (const responseType of responseTypes) {
    if (!coveredResponses.has(responseType)) {
      issues.push(
        createIssue(
          CAD_KERNEL_VALIDATION_CODE.INVALID_RESPONSE_MAPPING,
          responseType,
          "Response has no associated request.",
        ),
      );
    }
  }

  const allMessageIdentifiers = [
    ...requestTypes,
    ...responseTypes,
    ...Object.values(CAD_KERNEL_EVENT_TYPE),
  ];

  const identifierReport = validateCadKernelIdentifierCollection(
    allMessageIdentifiers,
  );

  issues.push(...identifierReport.issues);

  return createReport(issues, {
    requestTypeCount: requestTypes.length,
    responseTypeCount: responseTypes.length,
    eventTypeCount: Object.keys(CAD_KERNEL_EVENT_TYPE).length,

    protocolContractOnly: true,
    existingProtocolVerified: false,
    workerExecutionEnabled: false,
  });
}

/* -------------------------------------------------------------------------- */
/* 41. Configuration compatibility validation                                 */
/* -------------------------------------------------------------------------- */

export function validateCadKernelConstantsCompatibility(
  configuration = CAD_KERNEL_DEFAULT_CONFIG,
) {
  const configReport = validateCadKernelConfig(configuration);

  if (!configReport.valid || !configReport.complete) {
    return createReport(
      [
        createIssue(
          CAD_KERNEL_VALIDATION_CODE.CONFIGURATION_MISMATCH,
          "configuration",
          "CAD kernel configuration is invalid.",
        ),
      ],
      {
        configurationValid: false,
        configurationIssues: configReport.issues,
        complete: false,
        sourceCompatibilityVerified: false,
      },
    );
  }

  const issues = [];

  const comparisons = [
    [
      "engine.lifecycleStates",
      Object.values(CAD_KERNEL_LIFECYCLE_STATE),
      configuration.engine.lifecycleStates,
    ],

    [
      "requests.statuses",
      Object.values(CAD_KERNEL_REQUEST_STATUS),
      configuration.requests.statuses,
    ],

    [
      "coordinates.supportedPlanes",
      Object.values(CAD_KERNEL_CONSTRUCTION_PLANE),
      configuration.coordinates.supportedPlanes,
    ],

    [
      "features",
      Object.values(CAD_KERNEL_CAPABILITY_ID),
      Object.keys(configuration.features),
    ],

    [
      "primitives.supportedTypes",
      Object.values(CAD_KERNEL_SOLID_PRIMITIVE),
      configuration.primitives.supportedTypes,
    ],

    [
      "profiles.supportedOperations",
      Object.values(CAD_KERNEL_PROFILE_OPERATION),
      configuration.profiles.supportedOperations,
    ],

    [
      "booleans.supportedOperations",
      Object.values(CAD_KERNEL_BOOLEAN_OPERATION),
      configuration.booleans.supportedOperations,
    ],

    [
      "modifications.supportedOperations",
      Object.values(CAD_KERNEL_SOLID_MODIFICATION),
      configuration.modifications.supportedOperations,
    ],

    [
      "featureGraph.supportedFeatureTypes",
      Object.values(CAD_KERNEL_FEATURE_TYPE),
      configuration.featureGraph.supportedFeatureTypes,
    ],

    [
      "featureGraph.featureStatuses",
      Object.values(CAD_KERNEL_FEATURE_STATUS),
      configuration.featureGraph.featureStatuses,
    ],

    [
      "topology.supportedShapeTypes",
      Object.values(CAD_KERNEL_SHAPE_TYPE),
      configuration.topology.supportedShapeTypes,
    ],

    [
      "topology.supportedReferenceTypes",
      Object.values(CAD_KERNEL_TOPOLOGY_REFERENCE_TYPE),
      configuration.topology.supportedReferenceTypes,
    ],

    [
      "tessellation.qualityPresets",
      Object.values(CAD_KERNEL_TESSELLATION_QUALITY),
      Object.keys(configuration.tessellation.qualityPresets),
    ],

    [
      "analysis.plannedAnalyses",
      Object.values(CAD_KERNEL_ANALYSIS_TYPE),
      configuration.analysis.plannedAnalyses,
    ],

    [
      "exchange.plannedImportFormats",
      Object.values(CAD_KERNEL_IMPORT_FORMAT),
      configuration.exchange.plannedImportFormats,
    ],

    [
      "exchange.plannedExportFormats",
      Object.values(CAD_KERNEL_EXPORT_FORMAT),
      configuration.exchange.plannedExportFormats,
    ],

    [
      "resources",
      Object.values(CAD_KERNEL_RESOURCE_LIMIT_ID),
      Object.entries(configuration.resources)
        .filter(([, value]) => typeof value === "number")
        .map(([key]) => key),
    ],
  ];

  for (const [path, constants, configValues] of comparisons) {
    if (!haveSameValues(constants, configValues)) {
      issues.push(
        createIssue(
          CAD_KERNEL_VALIDATION_CODE.CONFIGURATION_MISMATCH,
          path,
          "Constant identifiers differ from configuration.",
        ),
      );
    }
  }

  const scalarComparisons = [
    [
      "metadata.contractVersion",
      CAD_KERNEL_CONSTANTS_CONTRACT_VERSION,
      configuration.metadata.contractVersion,
    ],

    ["metadata.mode", CAD_KERNEL_CONSTANTS_MODE, configuration.metadata.mode],

    [
      "engine.provider",
      CAD_KERNEL_ENGINE_PROVIDER,
      configuration.engine.provider,
    ],

    [
      "engine.currentLifecycleState",
      CAD_KERNEL_INITIAL_LIFECYCLE_STATE,
      configuration.engine.currentLifecycleState,
    ],

    [
      "requests.defaultStatus",
      CAD_KERNEL_DEFAULT_REQUEST_STATUS,
      configuration.requests.defaultStatus,
    ],

    [
      "featureGraph.defaultFeatureStatus",
      CAD_KERNEL_DEFAULT_FEATURE_STATUS,
      configuration.featureGraph.defaultFeatureStatus,
    ],
  ];

  for (const [path, actual, expected] of scalarComparisons) {
    if (actual !== expected) {
      issues.push(
        createIssue(
          CAD_KERNEL_VALIDATION_CODE.CONFIGURATION_MISMATCH,
          path,
          "Constant value differs from configuration.",
        ),
      );
    }
  }

  for (const capability of CAD_KERNEL_RESTRICTED_CAPABILITY_IDS) {
    if (configuration.features[capability] !== false) {
      issues.push(
        createIssue(
          CAD_KERNEL_VALIDATION_CODE.RESTRICTED_CAPABILITY,
          `features.${capability}`,
          "Restricted capability must remain disabled.",
        ),
      );
    }
  }

  return createReport(issues, {
    complete: true,
    configurationValid: true,

    checkedGroups: comparisons.length,
    checkedScalarValues: scalarComparisons.length,

    configurationVersion: CAD_KERNEL_CONFIG_VERSION,

    sourceCompatibilityVerified: false,
    phase1ProtocolCompatibilityVerified: false,
    phase5CommandCompatibilityVerified: false,
  });
}

/* -------------------------------------------------------------------------- */
/* 42. Existing integration compatibility inspection                          */
/* -------------------------------------------------------------------------- */

/**
 * This inspects a caller-supplied projection only.
 *
 * No Phase 1 or Phase 5 module is imported.
 * No identifier aliases are automatically created.
 */

export function inspectCadKernelExistingIdentifiers(projection = null) {
  if (projection === null) {
    return createReport([], {
      status: "unverified",
      complete: false,
      projectionProvided: false,

      overlappingIdentifiers: [],

      existingKernelProtocolVerified: false,
      existingCommandRegistryVerified: false,

      integrationReady: false,
      automaticAliasesEnabled: false,
    });
  }

  const dataReport = validateCadKernelConfigData(projection);

  if (!dataReport.valid || !dataReport.complete || !isPlainObject(projection)) {
    return createReport(
      [
        createIssue(
          CAD_KERNEL_VALIDATION_CODE.NON_SERIALIZABLE_DATA,
          "projection",
          "Invalid integration identifier projection.",
        ),
      ],
      {
        status: "invalid",
        complete: false,
        integrationReady: false,
      },
    );
  }

  const issues = [];

  const requiredGroups = [
    "commandIds",
    "requestTypes",
    "responseTypes",
    "eventTypes",
  ];

  for (const group of requiredGroups) {
    const report = validateCadKernelIdentifierCollection(projection[group]);

    if (!report.valid || !report.complete) {
      issues.push(
        createIssue(
          CAD_KERNEL_VALIDATION_CODE.INVALID_IDENTIFIER_COLLECTION,
          `projection.${group}`,
          "Identifier projection is incomplete or invalid.",
        ),
      );
    }
  }

  if (issues.length > 0) {
    return createReport(issues, {
      status: "invalid",
      complete: false,
      integrationReady: false,
    });
  }

  const existingIdentifiers = new Set(
    requiredGroups.flatMap((group) => projection[group]),
  );

  const currentIdentifiers = [
    ...Object.values(CAD_KERNEL_OPERATION_ID),
    ...Object.values(CAD_KERNEL_REQUEST_TYPE),
    ...Object.values(CAD_KERNEL_RESPONSE_TYPE),
    ...Object.values(CAD_KERNEL_EVENT_TYPE),
  ];

  const overlappingIdentifiers = currentIdentifiers
    .filter((identifier) => existingIdentifiers.has(identifier))
    .sort();

  return createReport([], {
    status:
      overlappingIdentifiers.length > 0
        ? "review-required"
        : "no-overlap-detected",

    complete: true,
    projectionProvided: true,
    projectionOnly: true,

    overlappingIdentifiers,

    existingKernelProtocolVerified: false,
    existingCommandRegistryVerified: false,

    semanticCompatibilityVerified: false,
    payloadCompatibilityVerified: false,
    lifecycleCompatibilityVerified: false,

    integrationReady: false,
    automaticAliasesEnabled: false,
  });
}

/* -------------------------------------------------------------------------- */
/* 43. Central constants validation                                           */
/* -------------------------------------------------------------------------- */

export function validateCadKernelConstants() {
  const issues = [];

  const groups = Object.entries(CAD_KERNEL_CONSTANTS);

  for (const [group, constants] of groups) {
    if (!isPlainObject(constants)) {
      issues.push(
        createIssue(
          CAD_KERNEL_VALIDATION_CODE.INVALID_CONSTANT_GROUP,
          group,
          "Constant group must be an object.",
        ),
      );

      continue;
    }

    if (!Object.isFrozen(constants)) {
      issues.push(
        createIssue(
          CAD_KERNEL_VALIDATION_CODE.INVALID_CONSTANT_GROUP,
          group,
          "Constant group must be immutable.",
        ),
      );
    }

    const identifierReport = validateCadKernelIdentifierCollection(
      Object.values(constants),
    );

    if (!identifierReport.valid || !identifierReport.complete) {
      issues.push(
        createIssue(
          CAD_KERNEL_VALIDATION_CODE.INVALID_CONSTANT_GROUP,
          group,
          "Constant group contains invalid identifiers.",
        ),
      );
    }
  }

  const reports = [
    validateCadKernelConstantsCompatibility(),
    validateCadKernelTransitionContracts(),
    validateCadKernelOperationDefinitions(),
    validateCadKernelProtocolConstants(),
  ];

  for (const report of reports) {
    issues.push(...report.issues);

    if (!report.valid && report.issues.length === 0) {
      issues.push(
        createIssue(
          CAD_KERNEL_VALIDATION_CODE.INCOMPLETE_VALIDATION,
          "constants",
          "A dependent validation did not complete.",
        ),
      );
    }
  }

  if (
    CAD_KERNEL_CONSTANTS_EXECUTION_ENABLED !== false ||
    CAD_KERNEL_METADATA.executionEnabled !== false
  ) {
    issues.push(
      createIssue(
        CAD_KERNEL_VALIDATION_CODE.RESTRICTED_CAPABILITY,
        "executionEnabled",
        "CAD kernel execution must remain disabled.",
      ),
    );
  }

  return createReport(issues.slice(0, MAXIMUM_VALIDATION_ISSUES), {
    complete:
      issues.length <= MAXIMUM_VALIDATION_ISSUES &&
      reports.every((report) => report.complete !== false),

    constantGroupCount: groups.length,

    constantCount: groups.reduce(
      (total, [, group]) => total + Object.keys(group).length,
      0,
    ),

    operationCount: Object.keys(CAD_KERNEL_OPERATION_DEFINITIONS).length,

    restrictedCapabilityCount: CAD_KERNEL_RESTRICTED_CAPABILITY_IDS.length,

    enabledOperationCount: 0,
  });
}

/* -------------------------------------------------------------------------- */
/* 44. Execution and acceptance restrictions                                  */
/* -------------------------------------------------------------------------- */

export const CAD_KERNEL_CONSTANTS_RESTRICTIONS = deepFreeze({
  kernelInitialization: false,
  wasmLoading: false,
  workerCreation: false,
  workerExecution: false,

  geometryExecution: false,
  exactCadModeling: false,
  solidPrimitiveExecution: false,
  booleanExecution: false,

  featureGraphExecution: false,
  featureRebuilding: false,

  topologyExtraction: false,
  topologyMutation: false,
  tessellationExecution: false,

  commandRegistration: false,
  commandExecution: false,
  transactionExecution: false,
  transactionCommit: false,
  transactionRollback: false,
  proposalApplication: false,

  undoExecution: false,
  redoExecution: false,
  historyRecording: false,

  snappingExecution: false,
  constraintSolving: false,

  workspaceMutation: false,
  geometryExport: false,
  manufacturingValidation: false,
  projectPersistence: false,
  projectIntegration: false,
  backendIntegration: false,
});

export function isCadKernelConstantsExecutionEnabled() {
  return false;
}

export function isCadKernelRuntimeTransitionEnabled() {
  return false;
}

export function getCadKernelConstantsAcceptanceStatus() {
  return deepFreeze({
    phase3DeferredStepCount:
      CAD_KERNEL_ACCEPTANCE_GATES.phase3DeferredStepCount,

    phase4TechnicalAcceptancePassed: false,
    phase5TechnicalAcceptancePassed: false,
    phase6TechnicalAcceptancePassed: false,

    blockedStep: CAD_KERNEL_ACCEPTANCE_GATES.blockedStep,

    blockedStepStatus: CAD_KERNEL_ACCEPTANCE_GATES.blockedStepStatus,

    contractDevelopmentAuthorized: true,
    runtimeDevelopmentAuthorized: false,

    executionEnabled: false,
    technicalAcceptancePassed: false,
  });
}

/* -------------------------------------------------------------------------- */
/* 45. Isolated self-checks                                                    */
/* -------------------------------------------------------------------------- */

export function runCadKernelConstantsSelfChecks() {
  const checks = [];

  function check(id, label, verify) {
    try {
      const passed = verify() === true;

      checks.push({
        id,
        label,
        passed,
        status: passed ? "passed" : "failed",
      });
    } catch {
      checks.push({
        id,
        label,
        passed: false,
        status: "failed",
        error: "Isolated check raised an exception.",
      });
    }
  }

  check("constants.01", "Constants validation", () => {
    const report = validateCadKernelConstants();

    return report.valid && report.complete;
  });

  check(
    "constants.02",
    "Configuration compatibility",
    () => validateCadKernelConstantsCompatibility().valid,
  );

  check("constants.03", "Immutable constant registry", () =>
    Object.isFrozen(CAD_KERNEL_CONSTANTS),
  );

  check("constants.04", "Immutable constant groups", () =>
    Object.values(CAD_KERNEL_CONSTANTS).every(Object.isFrozen),
  );

  check(
    "constants.05",
    "Engine identifier reused",
    () => CAD_KERNEL_ENGINE.OPENCASCADE === CAD_KERNEL_ENGINE_CONFIG.provider,
  );

  check(
    "constants.06",
    "Right-handed coordinates",
    () => CAD_KERNEL_HANDEDNESS.RIGHT === "right",
  );

  check("constants.07", "Y-up coordinates", () => CAD_KERNEL_UP_AXIS.Y === "Y");

  check(
    "constants.08",
    "Millimeter units",
    () => CAD_KERNEL_LENGTH_UNIT.MM === "mm",
  );

  check(
    "constants.09",
    "Radian units",
    () => CAD_KERNEL_ANGLE_UNIT.RAD === "rad",
  );

  check(
    "constants.10",
    "Default construction plane",
    () => CAD_KERNEL_DEFAULT_PLANE === "XZ",
  );

  check(
    "constants.11",
    "Known constant group",
    () => getCadKernelConstantGroup("solidPrimitive") !== null,
  );

  check(
    "constants.12",
    "Unknown constant group rejected",
    () => getCadKernelConstantGroup("unknown") === null,
  );

  check(
    "constants.13",
    "Known constant lookup",
    () => getCadKernelConstant("solidPrimitive", "BOX") === "box",
  );

  check(
    "constants.14",
    "Unknown constant lookup",
    () => getCadKernelConstant("solidPrimitive", "UNKNOWN") === null,
  );

  check(
    "constants.15",
    "Prototype key rejected",
    () => getCadKernelConstantGroup("__proto__") === null,
  );

  check("constants.16", "Valid identifier accepted", () =>
    isCadKernelIdentifier("kernel.primitive.box"),
  );

  check(
    "constants.17",
    "Invalid identifier rejected",
    () => !isCadKernelIdentifier("invalid identifier"),
  );

  check(
    "constants.18",
    "Empty identifier rejected",
    () => !isCadKernelIdentifier(""),
  );

  check(
    "constants.19",
    "Oversized identifier rejected",
    () => !isCadKernelIdentifier("a".repeat(129)),
  );

  check("constants.20", "Duplicate identifiers detected", () => {
    const report = validateCadKernelIdentifierCollection([
      "box",
      "sphere",
      "box",
    ]);

    return !report.valid && report.duplicateIdentifiers.includes("box");
  });

  check(
    "constants.21",
    "Unique identifiers accepted",
    () => validateCadKernelIdentifierCollection(["box", "sphere"]).valid,
  );

  check(
    "constants.22",
    "Sparse collection rejected",
    () => !validateCadKernelIdentifierCollection(new Array(3)).valid,
  );

  check(
    "constants.23",
    "Identifier budget enforced",
    () =>
      !validateCadKernelIdentifierCollection(["a", "b"], {
        maximumIdentifiers: 1,
      }).valid,
  );

  check("constants.24", "Valid revision accepted", () =>
    isCadKernelRevision(0),
  );

  check(
    "constants.25",
    "Negative revision rejected",
    () => !isCadKernelRevision(-1),
  );

  check("constants.26", "Contract version preserved", () =>
    isCadKernelContractVersion(CAD_KERNEL_CONTRACT_VERSION),
  );

  check("constants.27", "Known capability recognized", () =>
    isCadKernelCapabilityId(CAD_KERNEL_CAPABILITY.GEOMETRY_EXECUTION),
  );

  check(
    "constants.28",
    "Unknown capability rejected",
    () => !isCadKernelCapabilityId("unknownCapability"),
  );

  check("constants.29", "Configuration capability enabled", () =>
    isCadKernelConstantCapabilityEnabled(CAD_KERNEL_CAPABILITY.CONFIGURATION),
  );

  check("constants.30", "Geometry capability restricted", () =>
    isCadKernelConstantCapabilityRestricted(
      CAD_KERNEL_CAPABILITY.GEOMETRY_EXECUTION,
    ),
  );

  check("constants.31", "Restricted capabilities disabled", () =>
    CAD_KERNEL_RESTRICTED_CAPABILITY_IDS.every(
      isCadKernelConstantCapabilityRestricted,
    ),
  );

  check(
    "constants.32",
    "Lifecycle contracts valid",
    () => validateCadKernelTransitionContracts().valid,
  );

  check("constants.33", "Structural lifecycle transition", () =>
    canTransitionCadKernelLifecycle("uninitialized", "initializing"),
  );

  check(
    "constants.34",
    "Invalid lifecycle transition",
    () => !canTransitionCadKernelLifecycle("uninitialized", "busy"),
  );

  check(
    "constants.35",
    "Disposed lifecycle terminal",
    () =>
      isTerminalCadKernelLifecycleState("disposed") &&
      getAllowedCadKernelLifecycleTransitions("disposed").length === 0,
  );

  check(
    "constants.36",
    "Runtime transition prohibited",
    () =>
      validateCadKernelLifecycleTransition("uninitialized", "initializing")
        .runtimeAllowed === false,
  );

  check("constants.37", "Request transition contract", () =>
    canTransitionCadKernelRequest("defined", "validated"),
  );

  check(
    "constants.38",
    "Invalid request transition rejected",
    () => !canTransitionCadKernelRequest("defined", "completed"),
  );

  check("constants.39", "Completed request is settled", () =>
    isSettledCadKernelRequestStatus("completed"),
  );

  check("constants.40", "Disposed request is terminal", () =>
    isTerminalCadKernelRequestStatus("disposed"),
  );

  check("constants.41", "Feature transition contract", () =>
    canTransitionCadKernelFeature("ready", "dirty"),
  );

  check(
    "constants.42",
    "Invalid feature transition rejected",
    () => !canTransitionCadKernelFeature("defined", "ready"),
  );

  check(
    "constants.43",
    "Protocol mappings valid",
    () => validateCadKernelProtocolConstants().valid,
  );

  check(
    "constants.44",
    "Request-response mapping accepted",
    () =>
      validateCadKernelResponseMapping(
        CAD_KERNEL_REQUEST_TYPE.KERNEL_REQUEST_EXECUTE,
        CAD_KERNEL_RESPONSE_TYPE.KERNEL_RESPONSE_RESULT,
      ).valid,
  );

  check(
    "constants.45",
    "Incorrect response mapping rejected",
    () =>
      !validateCadKernelResponseMapping(
        CAD_KERNEL_REQUEST_TYPE.KERNEL_REQUEST_EXECUTE,
        CAD_KERNEL_RESPONSE_TYPE.KERNEL_RESPONSE_INITIALIZED,
      ).valid,
  );

  check("constants.46", "Known primitive recognized", () =>
    isCadKernelSolidPrimitive("cylinder"),
  );

  check(
    "constants.47",
    "Unknown primitive rejected",
    () => !isCadKernelSolidPrimitive("unknown"),
  );

  check("constants.48", "Profile operation recognized", () =>
    isCadKernelProfileOperation("extrude"),
  );

  check("constants.49", "Boolean operation recognized", () =>
    isCadKernelBooleanOperation("union"),
  );

  check("constants.50", "Solid modification recognized", () =>
    isCadKernelSolidModification("fillet"),
  );

  check("constants.51", "Feature type recognized", () =>
    isCadKernelFeatureType("sketch"),
  );

  check("constants.52", "Topology type recognized", () =>
    isCadKernelShapeType("face"),
  );

  check("constants.53", "Topology reference recognized", () =>
    isCadKernelTopologyReferenceType("edge"),
  );

  check("constants.54", "Tessellation quality recognized", () =>
    isCadKernelTessellationQuality("high"),
  );

  check("constants.55", "Geometry analysis recognized", () =>
    isCadKernelAnalysisType("volume"),
  );

  check(
    "constants.56",
    "Operation definitions valid",
    () => validateCadKernelOperationDefinitions().valid,
  );

  check(
    "constants.57",
    "Operation identifier generated",
    () =>
      getCadKernelOperationId("primitive", "box") === "kernel.primitive.box",
  );

  check(
    "constants.58",
    "Unknown operation rejected",
    () => getCadKernelOperationId("primitive", "unknown") === null,
  );

  check(
    "constants.59",
    "Operation category lookup",
    () => getCadKernelOperationCategory("kernel.boolean.union") === "boolean",
  );

  check(
    "constants.60",
    "Primitive category coverage",
    () =>
      getCadKernelOperationsByCategory("primitive").length ===
      CAD_KERNEL_SOLID_PRIMITIVE_CONFIG.supportedTypes.length,
  );

  check(
    "constants.61",
    "Operations remain disabled",
    () =>
      getEnabledCadKernelOperations().length === 0 &&
      getPlannedCadKernelOperations().every(
        (operation) => operation.executionEnabled === false,
      ),
  );

  check(
    "constants.62",
    "Operation eligibility blocked",
    () =>
      inspectCadKernelOperationEligibility("kernel.primitive.box")
        .eligibleForExecution === false,
  );

  check("constants.63", "Export capability mapping", () =>
    getCadKernelOperationCapabilities("kernel.exchange.export").includes(
      CAD_KERNEL_CAPABILITY.GEOMETRY_EXPORT,
    ),
  );

  check(
    "constants.64",
    "Resource limit lookup",
    () =>
      getCadKernelResourceLimit("maximumShapes") ===
      CAD_KERNEL_RESOURCE_LIMITS.maximumShapes,
  );

  check(
    "constants.65",
    "Unknown resource limit rejected",
    () => getCadKernelResourceLimit("unknown") === null,
  );

  check(
    "constants.66",
    "Existing integration unverified",
    () => inspectCadKernelExistingIdentifiers().status === "unverified",
  );

  check("constants.67", "Identifier overlap detected", () => {
    const report = inspectCadKernelExistingIdentifiers({
      commandIds: ["kernel.primitive.box"],
      requestTypes: [],
      responseTypes: [],
      eventTypes: [],
    });

    return (
      report.status === "review-required" &&
      report.overlappingIdentifiers.includes("kernel.primitive.box") &&
      report.integrationReady === false
    );
  });

  check(
    "constants.68",
    "Deferred Phase 3 steps preserved",
    () => getCadKernelConstantsAcceptanceStatus().phase3DeferredStepCount === 5,
  );

  check(
    "constants.69",
    "Phase 4 acceptance pending",
    () =>
      getCadKernelConstantsAcceptanceStatus()
        .phase4TechnicalAcceptancePassed === false,
  );

  check(
    "constants.70",
    "Phase 5 acceptance pending",
    () =>
      getCadKernelConstantsAcceptanceStatus()
        .phase5TechnicalAcceptancePassed === false,
  );

  check("constants.71", "Step 5.7.4 remains blocked", () => {
    const status = getCadKernelConstantsAcceptanceStatus();

    return (
      status.blockedStep === "5.7.4" && status.blockedStepStatus === "blocked"
    );
  });

  check("constants.72", "All execution restrictions preserved", () =>
    Object.values(CAD_KERNEL_CONSTANTS_RESTRICTIONS).every(
      (value) => value === false,
    ),
  );

  check(
    "constants.73",
    "Runtime execution disabled",
    () => !isCadKernelConstantsExecutionEnabled(),
  );

  check(
    "constants.74",
    "Runtime transitions disabled",
    () => !isCadKernelRuntimeTransitionEnabled(),
  );

  check(
    "constants.75",
    "Phase 6 acceptance pending",
    () =>
      getCadKernelConstantsAcceptanceStatus()
        .phase6TechnicalAcceptancePassed === false,
  );

  const passed = checks.filter((item) => item.passed).length;

  const failed = checks.length - passed;

  return deepFreeze({
    version: CAD_KERNEL_CONSTANTS_VERSION,
    phase: CAD_KERNEL_CONSTANTS_PHASE,
    mode: CAD_KERNEL_CONSTANTS_MODE,

    passed: checks.length > 0 && failed === 0,

    summary: {
      total: checks.length,
      passed,
      failed,

      percentage: Number(((passed / checks.length) * 100).toFixed(2)),
    },

    checks,

    isolatedChecksOnly: true,

    kernelInitialized: false,
    wasmLoaded: false,
    workerCreated: false,
    geometryGenerated: false,
    workspaceMutated: false,

    runtimeVerified: false,
    executionEnabled: false,
    technicalAcceptancePassed: false,
  });
}

/* -------------------------------------------------------------------------- */
/* 46. Constants diagnostics                                                  */
/* -------------------------------------------------------------------------- */

export function createCadKernelConstantsDiagnostics({
  includeSelfChecks = true,
} = {}) {
  if (typeof includeSelfChecks !== "boolean") {
    throw new TypeError("includeSelfChecks must be a boolean.");
  }

  const validation = validateCadKernelConstants();

  const compatibility = validateCadKernelConstantsCompatibility();

  const transitions = validateCadKernelTransitionContracts();

  const operations = validateCadKernelOperationDefinitions();

  const protocol = validateCadKernelProtocolConstants();

  const selfChecks = includeSelfChecks
    ? runCadKernelConstantsSelfChecks()
    : null;

  const valid =
    validation.valid &&
    validation.complete &&
    compatibility.valid &&
    transitions.valid &&
    operations.valid &&
    protocol.valid &&
    (!selfChecks || selfChecks.passed);

  return deepFreeze({
    version: CAD_KERNEL_CONSTANTS_VERSION,
    phase: CAD_KERNEL_CONSTANTS_PHASE,
    contractVersion: CAD_KERNEL_CONSTANTS_CONTRACT_VERSION,

    mode: CAD_KERNEL_CONSTANTS_MODE,

    status: valid ? "contract-ready" : "contract-invalid",

    valid,

    metadata: CAD_KERNEL_CONSTANTS_METADATA,

    summary: {
      constantGroups: Object.keys(CAD_KERNEL_CONSTANTS).length,

      constants: Object.values(CAD_KERNEL_CONSTANTS).reduce(
        (total, group) => total + Object.keys(group).length,
        0,
      ),

      plannedOperations: Object.keys(CAD_KERNEL_OPERATION_DEFINITIONS).length,

      enabledOperations: 0,

      enabledCapabilities: CAD_KERNEL_ENABLED_CAPABILITY_IDS.length,

      restrictedCapabilities: CAD_KERNEL_RESTRICTED_CAPABILITY_IDS.length,
    },

    coordinates: CAD_KERNEL_COORDINATES,

    validation,
    compatibility,
    transitions,
    operations,
    protocol,
    selfChecks,

    restrictions: CAD_KERNEL_CONSTANTS_RESTRICTIONS,

    existingIntegration: inspectCadKernelExistingIdentifiers(),

    acceptance: getCadKernelConstantsAcceptanceStatus(),

    runtimeIntegrationReady: false,
    existingSourceCompatibilityVerified: false,

    kernelInitialized: false,
    wasmLoaded: false,
    workerCreated: false,
    geometryGenerated: false,
    workspaceMutated: false,

    executionEnabled: false,
    runtimeVerified: false,
    technicalAcceptancePassed: false,
  });
}

/* -------------------------------------------------------------------------- */
/* 47. Diagnostic selectors and serialization                                 */
/* -------------------------------------------------------------------------- */

export function getCadKernelConstantsFailedChecks(
  report = runCadKernelConstantsSelfChecks(),
) {
  const dataReport = validateCadKernelConfigData(report);

  if (
    !dataReport.valid ||
    !dataReport.complete ||
    !Array.isArray(report?.checks) ||
    report.checks.length > 75
  ) {
    return Object.freeze([]);
  }

  return deepFreeze(
    cloneData(report.checks.filter((check) => check?.passed === false)),
  );
}

export function getCadKernelConstantsStatus() {
  const validation = validateCadKernelConstants();

  return deepFreeze({
    version: CAD_KERNEL_CONSTANTS_VERSION,
    phase: CAD_KERNEL_CONSTANTS_PHASE,
    mode: CAD_KERNEL_CONSTANTS_MODE,

    constantsValid: validation.valid && validation.complete,

    constantGroupCount: Object.keys(CAD_KERNEL_CONSTANTS).length,

    plannedOperationCount: Object.keys(CAD_KERNEL_OPERATION_DEFINITIONS).length,

    enabledOperationCount: 0,

    runtimeDevelopmentAuthorized: false,
    runtimeIntegrationReady: false,

    executionEnabled: false,
    runtimeVerified: false,
    technicalAcceptancePassed: false,
  });
}

export function serializeCadKernelConstantsReport(
  report = createCadKernelConstantsDiagnostics(),
  { pretty = true } = {},
) {
  if (typeof pretty !== "boolean") {
    throw new TypeError("pretty must be a boolean.");
  }

  const validation = validateCadKernelConfigData(report);

  if (!validation.valid || !validation.complete) {
    throw new TypeError("Invalid diagnostic report data.");
  }

  const serialized = JSON.stringify(report, null, pretty ? 2 : 0);

  if (
    new TextEncoder().encode(serialized).length >
    CAD_KERNEL_RESOURCE_LIMITS.maximumConfigurationBytes
  ) {
    throw new RangeError("Diagnostic report exceeds its byte budget.");
  }

  return serialized;
}

export function printCadKernelConstantsDiagnostics() {
  return serializeCadKernelConstantsReport(
    createCadKernelConstantsDiagnostics(),
  );
}

/* -------------------------------------------------------------------------- */
/* 48. Default constants service                                              */
/* -------------------------------------------------------------------------- */

const cadKernelConstantsService = Object.freeze({
  version: CAD_KERNEL_CONSTANTS_VERSION,
  phase: CAD_KERNEL_CONSTANTS_PHASE,
  contractVersion: CAD_KERNEL_CONSTANTS_CONTRACT_VERSION,

  mode: CAD_KERNEL_CONSTANTS_MODE,

  constants: CAD_KERNEL_CONSTANTS,

  operationDefinitions: CAD_KERNEL_OPERATION_DEFINITIONS,

  restrictions: CAD_KERNEL_CONSTANTS_RESTRICTIONS,

  getGroups: getCadKernelConstantGroups,
  getGroup: getCadKernelConstantGroup,
  getValues: getCadKernelConstantValues,
  getConstant: getCadKernelConstant,
  hasConstant: hasCadKernelConstant,
  isConstantValue: isCadKernelConstantValue,

  isIdentifier: isCadKernelIdentifier,
  isRevision: isCadKernelRevision,
  isContractVersion: isCadKernelContractVersion,

  isEngine: isCadKernelEngine,
  isCapabilityId: isCadKernelCapabilityId,
  isLifecycleState: isCadKernelLifecycleState,
  isRequestStatus: isCadKernelRequestStatus,
  isRequestType: isCadKernelRequestType,
  isResponseType: isCadKernelResponseType,
  isResponseStatus: isCadKernelResponseStatus,

  isOperationId: isCadKernelOperationId,
  isOperationCategory: isCadKernelOperationCategory,

  isSolidPrimitive: isCadKernelSolidPrimitive,
  isProfileOperation: isCadKernelProfileOperation,
  isBooleanOperation: isCadKernelBooleanOperation,
  isSolidModification: isCadKernelSolidModification,

  isFeatureType: isCadKernelFeatureType,
  isFeatureStatus: isCadKernelFeatureStatus,

  isShapeType: isCadKernelShapeType,
  isTopologyReferenceType: isCadKernelTopologyReferenceType,

  isTessellationQuality: isCadKernelTessellationQuality,

  isAnalysisType: isCadKernelAnalysisType,

  isValidationCode: isCadKernelValidationCode,
  isErrorCode: isCadKernelErrorCode,

  validateIdentifiers: validateCadKernelIdentifierCollection,

  findDuplicateIdentifiers: findCadKernelDuplicateIdentifiers,

  getCapabilityStatus: getCadKernelCapabilityStatus,

  isCapabilityEnabled: isCadKernelConstantCapabilityEnabled,

  isCapabilityRestricted: isCadKernelConstantCapabilityRestricted,

  getOperationId: getCadKernelOperationId,

  getOperationDefinition: getCadKernelOperationDefinition,

  getOperationCategory: getCadKernelOperationCategory,

  getOperationsByCategory: getCadKernelOperationsByCategory,

  getOperationCapabilities: getCadKernelOperationCapabilities,

  getPlannedOperations: getPlannedCadKernelOperations,

  getEnabledOperations: getEnabledCadKernelOperations,

  isOperationPlanned: isCadKernelOperationPlanned,

  isOperationEnabled: isCadKernelOperationEnabled,

  inspectOperationEligibility: inspectCadKernelOperationEligibility,

  getAllowedLifecycleTransitions: getAllowedCadKernelLifecycleTransitions,

  getAllowedRequestTransitions: getAllowedCadKernelRequestTransitions,

  getAllowedFeatureTransitions: getAllowedCadKernelFeatureTransitions,

  validateLifecycleTransition: validateCadKernelLifecycleTransition,

  validateRequestTransition: validateCadKernelRequestTransition,

  validateFeatureTransition: validateCadKernelFeatureTransition,

  canTransitionLifecycle: canTransitionCadKernelLifecycle,

  canTransitionRequest: canTransitionCadKernelRequest,

  canTransitionFeature: canTransitionCadKernelFeature,

  getAllowedResponseTypes: getAllowedCadKernelResponseTypes,

  validateResponseMapping: validateCadKernelResponseMapping,

  getResourceLimit: getCadKernelResourceLimit,

  getResourceLimitIdentifiers: getCadKernelResourceLimitIdentifiers,

  validateConstants: validateCadKernelConstants,

  validateCompatibility: validateCadKernelConstantsCompatibility,

  validateTransitions: validateCadKernelTransitionContracts,

  validateOperations: validateCadKernelOperationDefinitions,

  validateProtocol: validateCadKernelProtocolConstants,

  inspectExistingIdentifiers: inspectCadKernelExistingIdentifiers,

  getAcceptanceStatus: getCadKernelConstantsAcceptanceStatus,

  runSelfChecks: runCadKernelConstantsSelfChecks,

  getFailedChecks: getCadKernelConstantsFailedChecks,

  createDiagnostics: createCadKernelConstantsDiagnostics,

  serializeReport: serializeCadKernelConstantsReport,

  printDiagnostics: printCadKernelConstantsDiagnostics,

  getStatus: getCadKernelConstantsStatus,

  isExecutionEnabled: isCadKernelConstantsExecutionEnabled,

  isRuntimeTransitionEnabled: isCadKernelRuntimeTransitionEnabled,
});

export default cadKernelConstantsService;

import * as basicToolsConfig from "../config/basicToolsConfig.js";
import * as basicToolsConstants from "../constants/basicToolsConstants.js";
import * as basicToolsUtils from "../utils/basicToolsUtils.js";

/* ==========================================================================
 * JewelCAD Studio
 * Phase 5.1.4 — Command Types and Contracts
 *
 * Responsibilities:
 * - Immutable command definitions
 * - Command descriptors and payload contracts
 * - Request and result contracts
 * - Metadata and context contracts
 * - Error and cancellation contracts
 * - Transaction descriptors
 * - Undo and redo descriptors
 * - History entry contracts
 * - Capability requirements
 * - Serializable payload validation
 * - Compatibility diagnostics
 * - Isolated self-checks
 *
 * Coordinate system: Right-handed Y-up
 * Length unit: Millimeters
 * Angle unit: Radians
 *
 * IMPORTANT:
 * This module defines contracts only.
 * Command execution remains disabled.
 * ========================================================================== */

/* ==========================================================================
 * 01. Module metadata
 * ========================================================================== */

export const COMMAND_TYPES_VERSION = "1.0.0";

export const COMMAND_TYPES_PHASE = "5.1.4";

export const COMMAND_CONTRACT_VERSION = 1;

export const COMMAND_EXECUTION_ENABLED = false;

export const COMMAND_TYPES_METADATA = Object.freeze({
  application: "JewelCAD Studio",
  module: "commandTypes",
  version: COMMAND_TYPES_VERSION,
  phase: COMMAND_TYPES_PHASE,
  contractVersion: COMMAND_CONTRACT_VERSION,
  coordinateSystem: "right-handed",
  upAxis: "Y",
  lengthUnit: "mm",
  angleUnit: "rad",
  executionEnabled: false,
  phase4TechnicalAcceptance: "pending",
  deferredPhase3Steps: 5,
});

/* ==========================================================================
 * 02. Command categories
 * ========================================================================== */

export const COMMAND_CATEGORY = Object.freeze({
  SKETCH: "sketch",
  TRANSFORM: "transform",
  OBJECT: "object",
  ARRAY: "array",
  CONSTRAINT: "constraint",
  WORKSPACE: "workspace",
  HISTORY: "history",
  TRANSACTION: "transaction",
});

/* ==========================================================================
 * 03. Command identifiers
 * ========================================================================== */

export const COMMAND_TYPE = Object.freeze({
  SKETCH_LINE: "sketch.line",
  SKETCH_POLYLINE: "sketch.polyline",
  SKETCH_CIRCLE: "sketch.circle",
  SKETCH_ARC: "sketch.arc",
  SKETCH_ELLIPSE: "sketch.ellipse",
  SKETCH_SPLINE: "sketch.spline",

  TRANSFORM_MOVE: "transform.move",
  TRANSFORM_ROTATE: "transform.rotate",
  TRANSFORM_SCALE: "transform.scale",
  TRANSFORM_MIRROR: "transform.mirror",

  OBJECT_CREATE: "object.create",
  OBJECT_DUPLICATE: "object.duplicate",
  OBJECT_DELETE: "object.delete",
  OBJECT_RENAME: "object.rename",
  OBJECT_VISIBILITY: "object.visibility",
  OBJECT_LOCK: "object.lock",

  ARRAY_RECTANGULAR: "array.rectangular",
  ARRAY_POLAR: "array.polar",

  CONSTRAINT_ADD: "constraint.add",
  CONSTRAINT_REMOVE: "constraint.remove",

  WORKSPACE_RESET: "workspace.reset",

  HISTORY_UNDO: "history.undo",
  HISTORY_REDO: "history.redo",

  TRANSACTION_BATCH: "transaction.batch",
});

export const COMMAND_TYPES = Object.freeze(Object.values(COMMAND_TYPE));

/* ==========================================================================
 * 04. Command lifecycle statuses
 * ========================================================================== */

export const COMMAND_STATUS = Object.freeze({
  DRAFT: "draft",
  VALIDATED: "validated",
  REJECTED: "rejected",
  BLOCKED: "blocked",
  QUEUED: "queued",
  EXECUTING: "executing",
  SUCCEEDED: "succeeded",
  FAILED: "failed",
  CANCELLED: "cancelled",
  ROLLED_BACK: "rolled-back",
});

export const COMMAND_TERMINAL_STATUSES = Object.freeze([
  COMMAND_STATUS.REJECTED,
  COMMAND_STATUS.BLOCKED,
  COMMAND_STATUS.SUCCEEDED,
  COMMAND_STATUS.FAILED,
  COMMAND_STATUS.CANCELLED,
  COMMAND_STATUS.ROLLED_BACK,
]);

export const COMMAND_STATUS_TRANSITIONS = Object.freeze({
  [COMMAND_STATUS.DRAFT]: Object.freeze([
    COMMAND_STATUS.VALIDATED,
    COMMAND_STATUS.REJECTED,
    COMMAND_STATUS.BLOCKED,
    COMMAND_STATUS.CANCELLED,
  ]),

  [COMMAND_STATUS.VALIDATED]: Object.freeze([
    COMMAND_STATUS.QUEUED,
    COMMAND_STATUS.BLOCKED,
    COMMAND_STATUS.CANCELLED,
  ]),

  [COMMAND_STATUS.QUEUED]: Object.freeze([
    COMMAND_STATUS.EXECUTING,
    COMMAND_STATUS.BLOCKED,
    COMMAND_STATUS.CANCELLED,
  ]),

  [COMMAND_STATUS.EXECUTING]: Object.freeze([
    COMMAND_STATUS.SUCCEEDED,
    COMMAND_STATUS.FAILED,
    COMMAND_STATUS.CANCELLED,
    COMMAND_STATUS.ROLLED_BACK,
  ]),

  [COMMAND_STATUS.REJECTED]: Object.freeze([]),
  [COMMAND_STATUS.BLOCKED]: Object.freeze([]),
  [COMMAND_STATUS.SUCCEEDED]: Object.freeze([]),
  [COMMAND_STATUS.FAILED]: Object.freeze([]),
  [COMMAND_STATUS.CANCELLED]: Object.freeze([]),
  [COMMAND_STATUS.ROLLED_BACK]: Object.freeze([]),
});

/* ==========================================================================
 * 05. Command execution modes
 * ========================================================================== */

export const COMMAND_EXECUTION_MODE = Object.freeze({
  CONTRACT_ONLY: "contract-only",
  VALIDATION_ONLY: "validation-only",
  PREVIEW: "preview",
  EXACT: "exact",
});

export const COMMAND_SOURCE = Object.freeze({
  TOOLBAR: "toolbar",
  SHORTCUT: "shortcut",
  CONTEXT_MENU: "context-menu",
  PROPERTIES: "properties",
  OBJECT_EXPLORER: "object-explorer",
  SKETCH_EDITOR: "sketch-editor",
  HISTORY: "history",
  SYSTEM: "system",
  DIAGNOSTICS: "diagnostics",
});

export const COMMAND_PRIORITY = Object.freeze({
  LOW: "low",
  NORMAL: "normal",
  HIGH: "high",
});

/* ==========================================================================
 * 06. Command error contracts
 * ========================================================================== */

export const COMMAND_ERROR_CODE = Object.freeze({
  UNKNOWN_COMMAND: "UNKNOWN_COMMAND",
  INVALID_DEFINITION: "INVALID_DEFINITION",
  INVALID_DESCRIPTOR: "INVALID_DESCRIPTOR",
  INVALID_PAYLOAD: "INVALID_PAYLOAD",
  INVALID_METADATA: "INVALID_METADATA",
  INVALID_CONTEXT: "INVALID_CONTEXT",
  INVALID_REQUEST: "INVALID_REQUEST",
  INVALID_RESULT: "INVALID_RESULT",
  INVALID_STATUS: "INVALID_STATUS",
  INVALID_TRANSITION: "INVALID_TRANSITION",
  INVALID_TRANSACTION: "INVALID_TRANSACTION",
  INVALID_HISTORY_ENTRY: "INVALID_HISTORY_ENTRY",
  INVALID_UNDO_DESCRIPTOR: "INVALID_UNDO_DESCRIPTOR",
  INVALID_REDO_DESCRIPTOR: "INVALID_REDO_DESCRIPTOR",
  INVALID_CANCELLATION: "INVALID_CANCELLATION",

  DUPLICATE_IDENTIFIER: "DUPLICATE_IDENTIFIER",
  MISSING_IDENTIFIER: "MISSING_IDENTIFIER",
  NON_SERIALIZABLE_PAYLOAD: "NON_SERIALIZABLE_PAYLOAD",
  RESOURCE_BUDGET_EXCEEDED: "RESOURCE_BUDGET_EXCEEDED",
  UNSUPPORTED_CONTRACT_VERSION: "UNSUPPORTED_CONTRACT_VERSION",

  CAPABILITY_UNAVAILABLE: "CAPABILITY_UNAVAILABLE",
  EXECUTION_DISABLED: "EXECUTION_DISABLED",
  PERMISSION_DENIED: "PERMISSION_DENIED",
  WORKSPACE_NOT_READY: "WORKSPACE_NOT_READY",
  STALE_WORKSPACE_REVISION: "STALE_WORKSPACE_REVISION",

  OBJECT_NOT_FOUND: "OBJECT_NOT_FOUND",
  OBJECT_LOCKED: "OBJECT_LOCKED",
  INVALID_SELECTION: "INVALID_SELECTION",
  INVALID_GEOMETRY: "INVALID_GEOMETRY",
  DEGENERATE_GEOMETRY: "DEGENERATE_GEOMETRY",

  TRANSACTION_CONFLICT: "TRANSACTION_CONFLICT",
  TRANSACTION_ABORTED: "TRANSACTION_ABORTED",
  ROLLBACK_FAILED: "ROLLBACK_FAILED",

  CANCELLED: "CANCELLED",
  TIMEOUT: "TIMEOUT",
  INTERNAL_ERROR: "INTERNAL_ERROR",
});

export const COMMAND_ERROR_SEVERITY = Object.freeze({
  INFO: "info",
  WARNING: "warning",
  ERROR: "error",
  CRITICAL: "critical",
});

export const COMMAND_CANCELLATION_REASON = Object.freeze({
  USER_REQUEST: "user-request",
  WORKSPACE_RESET: "workspace-reset",
  WORKSPACE_UNMOUNTED: "workspace-unmounted",
  SUPERSEDED: "superseded",
  TIMEOUT: "timeout",
  TRANSACTION_ABORTED: "transaction-aborted",
  CAPABILITY_DISABLED: "capability-disabled",
  SYSTEM_REQUEST: "system-request",
});

/* ==========================================================================
 * 07. Transaction and history constants
 * ========================================================================== */

export const COMMAND_TRANSACTION_STATUS = Object.freeze({
  DRAFT: "draft",
  VALIDATED: "validated",
  BLOCKED: "blocked",
  OPEN: "open",
  COMMITTED: "committed",
  ABORTED: "aborted",
  ROLLED_BACK: "rolled-back",
  FAILED: "failed",
});

export const COMMAND_TRANSACTION_POLICY = Object.freeze({
  ATOMIC: "atomic",
});

export const COMMAND_HISTORY_ACTION = Object.freeze({
  EXECUTE: "execute",
  UNDO: "undo",
  REDO: "redo",
});

export const COMMAND_HISTORY_STATUS = Object.freeze({
  PLANNED: "planned",
  APPLIED: "applied",
  UNDONE: "undone",
  INVALIDATED: "invalidated",
});

export const COMMAND_UNDO_STRATEGY = Object.freeze({
  NONE: "none",
  INVERSE_COMMAND: "inverse-command",
  SERIALIZABLE_PATCH: "serializable-patch",
});

export const COMMAND_COORDINATE_SPACE = Object.freeze({
  WORLD: "world",
  LOCAL: "local",
  CONSTRUCTION_PLANE: "construction-plane",
});

/* ==========================================================================
 * 08. Capability contracts
 * ========================================================================== */

export const COMMAND_CAPABILITY = Object.freeze({
  BASIC_TOOLS: "basicTools",
  SKETCH_TOOLS: "sketchTools",
  TRANSFORM_TOOLS: "transformTools",
  OBJECT_TOOLS: "objectTools",
  ARRAY_TOOLS: "arrayTools",
  CONSTRAINT_TOOLS: "constraintTools",
  COMMAND_HISTORY: "commandHistory",
  COMMAND_TRANSACTIONS: "commandTransactions",
  COMMAND_EXECUTION: "commandExecution",

  EXACT_CAD_MODELLING: "exactCadModelling",
  OPEN_CASCADE_EXECUTION: "openCascadeExecution",
  GEOMETRY_WORKER_EXECUTION: "geometryWorkerExecution",
  GEOMETRY_IMPORT: "geometryImport",
  GEOMETRY_EXPORT: "geometryExport",
  MANUFACTURING_VALIDATION: "manufacturingValidation",
  PROJECT_PERSISTENCE: "projectPersistence",
  PROJECT_INTEGRATION: "projectIntegration",
  BACKEND_INTEGRATION: "backendIntegration",
});

export const RESTRICTED_COMMAND_CAPABILITIES = Object.freeze([
  COMMAND_CAPABILITY.COMMAND_EXECUTION,
  COMMAND_CAPABILITY.EXACT_CAD_MODELLING,
  COMMAND_CAPABILITY.OPEN_CASCADE_EXECUTION,
  COMMAND_CAPABILITY.GEOMETRY_WORKER_EXECUTION,
  COMMAND_CAPABILITY.GEOMETRY_IMPORT,
  COMMAND_CAPABILITY.GEOMETRY_EXPORT,
  COMMAND_CAPABILITY.MANUFACTURING_VALIDATION,
  COMMAND_CAPABILITY.PROJECT_PERSISTENCE,
  COMMAND_CAPABILITY.PROJECT_INTEGRATION,
  COMMAND_CAPABILITY.BACKEND_INTEGRATION,
]);

export const DEFAULT_COMMAND_CAPABILITIES = Object.freeze(
  Object.fromEntries(
    Object.values(COMMAND_CAPABILITY).map((capability) => [capability, false]),
  ),
);

/* ==========================================================================
 * 09. Payload field types
 * ========================================================================== */

export const COMMAND_FIELD_TYPE = Object.freeze({
  STRING: "string",
  IDENTIFIER: "identifier",
  BOOLEAN: "boolean",
  NUMBER: "number",
  POSITIVE_NUMBER: "positive-number",
  INTEGER: "integer",
  POSITIVE_INTEGER: "positive-integer",
  VECTOR2: "vector2",
  VECTOR3: "vector3",
  POSITIVE_VECTOR3: "positive-vector3",
  NON_ZERO_VECTOR3: "non-zero-vector3",
  IDENTIFIER_ARRAY: "identifier-array",
  POINT2_ARRAY: "point2-array",
  ENUM: "enum",
  OBJECT: "object",
  ARRAY: "array",
});

export const COMMAND_PAYLOAD_CONTRACT_TYPE = Object.freeze({
  STRICT: "strict",
});

/* ==========================================================================
 * 10. Local defensive limits
 *
 * These limits are provisional command-contract safety limits.
 * Verified upstream limits may further restrict them.
 * ========================================================================== */

export const COMMAND_TYPES_DEFAULTS = Object.freeze({
  maximumIdentifierLength: 128,
  maximumStringLength: 4096,
  maximumMessageLength: 2048,
  maximumObjectKeys: 256,
  maximumArrayLength: 4096,
  maximumPayloadDepth: 24,
  maximumPayloadNodes: 20000,
  maximumPayloadBytes: 262144,
  maximumTargetObjects: 1000,
  maximumSketchPoints: 4096,
  maximumTransactionCommands: 100,
  maximumArrayInstances: 1000,
  maximumHistoryPatchOperations: 1000,

  minimumPositiveValue: 1e-9,
  maximumCoordinateMagnitude: 1000000,
  maximumAngleMagnitude: Math.PI * 2,
  maximumScaleFactor: 10000,
  geometricTolerance: 1e-7,

  defaultPriority: COMMAND_PRIORITY.NORMAL,
  defaultSource: COMMAND_SOURCE.SYSTEM,
  defaultExecutionMode: COMMAND_EXECUTION_MODE.CONTRACT_ONLY,

  allowUnknownPayloadFields: false,
  allowExecution: false,
  allowNestedTransactions: false,
});

const EMPTY_OBJECT = Object.freeze({});
const EMPTY_ARRAY = Object.freeze([]);

const UNSAFE_PROPERTY_NAMES = Object.freeze([
  "__proto__",
  "prototype",
  "constructor",
]);

const IDENTIFIER_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]*$/;

const VALID_COMMAND_CATEGORIES = Object.freeze(Object.values(COMMAND_CATEGORY));

const VALID_COMMAND_STATUSES = Object.freeze(Object.values(COMMAND_STATUS));

const VALID_COMMAND_SOURCES = Object.freeze(Object.values(COMMAND_SOURCE));

const VALID_COMMAND_PRIORITIES = Object.freeze(Object.values(COMMAND_PRIORITY));

const VALID_COORDINATE_SPACES = Object.freeze(
  Object.values(COMMAND_COORDINATE_SPACE),
);

/* ==========================================================================
 * 11. Primitive validation utilities
 * ========================================================================== */

export function isCommandPlainObject(value) {
  if (value === null || typeof value !== "object") {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

export function isCommandFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

export function isCommandSafeInteger(value) {
  return Number.isSafeInteger(value);
}

export function isCommandIdentifier(value) {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= COMMAND_TYPES_DEFAULTS.maximumIdentifierLength &&
    IDENTIFIER_PATTERN.test(value) &&
    !UNSAFE_PROPERTY_NAMES.includes(value)
  );
}

export function isKnownCommandType(value) {
  return COMMAND_TYPES.includes(value);
}

export function isKnownCommandCategory(value) {
  return VALID_COMMAND_CATEGORIES.includes(value);
}

export function isKnownCommandStatus(value) {
  return VALID_COMMAND_STATUSES.includes(value);
}

export function isTerminalCommandStatus(value) {
  return COMMAND_TERMINAL_STATUSES.includes(value);
}

export function isCommandStatusTransitionAllowed(currentStatus, nextStatus) {
  if (
    !isKnownCommandStatus(currentStatus) ||
    !isKnownCommandStatus(nextStatus)
  ) {
    return false;
  }

  return COMMAND_STATUS_TRANSITIONS[currentStatus].includes(nextStatus);
}

export function isCommandVector(value, dimensions = 3) {
  return (
    Array.isArray(value) &&
    value.length === dimensions &&
    Array.from(value).every(
      (component) =>
        isCommandFiniteNumber(component) &&
        Math.abs(component) <=
          COMMAND_TYPES_DEFAULTS.maximumCoordinateMagnitude,
    )
  );
}

export function isPositiveCommandVector(value) {
  return (
    isCommandVector(value, 3) &&
    value.every(
      (component) =>
        component >= COMMAND_TYPES_DEFAULTS.minimumPositiveValue &&
        component <= COMMAND_TYPES_DEFAULTS.maximumScaleFactor,
    )
  );
}

export function isNonZeroCommandVector(value) {
  if (!isCommandVector(value, 3)) {
    return false;
  }

  return Math.hypot(...value) > COMMAND_TYPES_DEFAULTS.geometricTolerance;
}

export function areCommandPointsEqual(
  first,
  second,
  tolerance = COMMAND_TYPES_DEFAULTS.geometricTolerance,
) {
  if (
    !Array.isArray(first) ||
    !Array.isArray(second) ||
    first.length !== second.length ||
    ![2, 3].includes(first.length) ||
    !isCommandVector(first, first.length) ||
    !isCommandVector(second, second.length) ||
    !isCommandFiniteNumber(tolerance) ||
    tolerance < 0
  ) {
    return false;
  }

  return (
    Math.hypot(...first.map((component, index) => component - second[index])) <=
    tolerance
  );
}

/* ==========================================================================
 * 12. Validation result helpers
 * ========================================================================== */

function createValidationIssue(code, path, message) {
  return Object.freeze({
    code,
    path,
    message,
  });
}

function createValidationResult(issues = EMPTY_ARRAY, details = EMPTY_OBJECT) {
  return Object.freeze({
    valid: issues.length === 0,
    issueCount: issues.length,
    issues: Object.freeze([...issues]),
    ...details,
  });
}

function invalidResult(code, path, message) {
  return createValidationResult([createValidationIssue(code, path, message)]);
}

function prefixValidationIssues(issues, prefix) {
  return issues.map((issue) =>
    createValidationIssue(
      issue.code,
      `${prefix}${issue.path.slice(1)}`,
      issue.message,
    ),
  );
}

function normalizeBoundedLimit(value, fallback) {
  if (!Number.isSafeInteger(value) || value <= 0) {
    return fallback;
  }

  return Math.min(value, fallback);
}

/* ==========================================================================
 * 13. Serializable payload validation
 *
 * Rejects:
 * - Functions and symbols
 * - Undefined values
 * - BigInt
 * - Non-finite numbers
 * - Circular references
 * - Sparse arrays
 * - Accessor properties
 * - Unsafe property names
 * - Class instances
 * - Three.js objects
 * - Native geometry handles
 * - Typed arrays and binary buffers
 *
 * No getters or toJSON methods are intentionally invoked.
 * ========================================================================== */

export function validateCommandSerializablePayload(
  value,
  options = EMPTY_OBJECT,
) {
  const settings = isCommandPlainObject(options) ? options : EMPTY_OBJECT;

  const limits = {
    maximumDepth: normalizeBoundedLimit(
      settings.maximumDepth,
      COMMAND_TYPES_DEFAULTS.maximumPayloadDepth,
    ),

    maximumNodes: normalizeBoundedLimit(
      settings.maximumNodes,
      COMMAND_TYPES_DEFAULTS.maximumPayloadNodes,
    ),

    maximumBytes: normalizeBoundedLimit(
      settings.maximumBytes,
      COMMAND_TYPES_DEFAULTS.maximumPayloadBytes,
    ),

    maximumArrayLength: normalizeBoundedLimit(
      settings.maximumArrayLength,
      COMMAND_TYPES_DEFAULTS.maximumArrayLength,
    ),

    maximumObjectKeys: normalizeBoundedLimit(
      settings.maximumObjectKeys,
      COMMAND_TYPES_DEFAULTS.maximumObjectKeys,
    ),
  };

  const issues = [];
  const ancestors = new WeakSet();

  let visitedNodes = 0;
  let estimatedBytes = 0;
  let budgetExceeded = false;

  function addIssue(code, path, message) {
    if (issues.length < 100) {
      issues.push(createValidationIssue(code, path, message));
    }
  }

  function addBytes(bytes, path) {
    estimatedBytes += bytes;

    if (estimatedBytes > limits.maximumBytes && !budgetExceeded) {
      budgetExceeded = true;

      addIssue(
        COMMAND_ERROR_CODE.RESOURCE_BUDGET_EXCEEDED,
        path,
        "Payload byte budget exceeded.",
      );
    }
  }

  function visit(current, path, depth) {
    if (budgetExceeded) {
      return;
    }

    visitedNodes += 1;

    if (visitedNodes > limits.maximumNodes) {
      budgetExceeded = true;

      addIssue(
        COMMAND_ERROR_CODE.RESOURCE_BUDGET_EXCEEDED,
        path,
        "Payload node budget exceeded.",
      );

      return;
    }

    if (depth > limits.maximumDepth) {
      addIssue(
        COMMAND_ERROR_CODE.RESOURCE_BUDGET_EXCEEDED,
        path,
        "Payload depth budget exceeded.",
      );

      return;
    }

    if (current === null) {
      addBytes(4, path);
      return;
    }

    const type = typeof current;

    if (type === "string") {
      if (current.length > COMMAND_TYPES_DEFAULTS.maximumStringLength) {
        addIssue(
          COMMAND_ERROR_CODE.RESOURCE_BUDGET_EXCEEDED,
          path,
          "String length exceeds the contract limit.",
        );

        return;
      }

      // Conservative upper bound including JSON escaping.
      addBytes(current.length * 6 + 2, path);
      return;
    }

    if (type === "boolean") {
      addBytes(5, path);
      return;
    }

    if (type === "number") {
      if (!Number.isFinite(current)) {
        addIssue(
          COMMAND_ERROR_CODE.NON_SERIALIZABLE_PAYLOAD,
          path,
          "Non-finite numbers are not allowed.",
        );
      } else {
        addBytes(32, path);
      }

      return;
    }

    if (type !== "object") {
      addIssue(
        COMMAND_ERROR_CODE.NON_SERIALIZABLE_PAYLOAD,
        path,
        `Unsupported value type: ${type}.`,
      );

      return;
    }

    if (ancestors.has(current)) {
      addIssue(
        COMMAND_ERROR_CODE.NON_SERIALIZABLE_PAYLOAD,
        path,
        "Circular references are not allowed.",
      );

      return;
    }

    const isArray = Array.isArray(current);

    if (!isArray && !isCommandPlainObject(current)) {
      addIssue(
        COMMAND_ERROR_CODE.NON_SERIALIZABLE_PAYLOAD,
        path,
        "Only plain objects and arrays are allowed.",
      );

      return;
    }

    ancestors.add(current);
    addBytes(2, path);

    try {
      if (isArray) {
        if (current.length > limits.maximumArrayLength) {
          addIssue(
            COMMAND_ERROR_CODE.RESOURCE_BUDGET_EXCEEDED,
            path,
            "Array length exceeds the contract limit.",
          );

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
            addIssue(
              COMMAND_ERROR_CODE.NON_SERIALIZABLE_PAYLOAD,
              path,
              "Custom array properties are not allowed.",
            );
          }
        }

        for (let index = 0; index < current.length; index += 1) {
          if (budgetExceeded) {
            break;
          }

          const descriptor = Object.getOwnPropertyDescriptor(
            current,
            String(index),
          );

          const childPath = `${path}[${index}]`;

          if (
            !descriptor ||
            !Object.hasOwn(descriptor, "value") ||
            !descriptor.enumerable
          ) {
            addIssue(
              COMMAND_ERROR_CODE.NON_SERIALIZABLE_PAYLOAD,
              childPath,
              "Sparse arrays and accessor entries are not allowed.",
            );

            continue;
          }

          addBytes(1, childPath);

          visit(descriptor.value, childPath, depth + 1);
        }

        return;
      }

      const keys = Reflect.ownKeys(current);

      if (keys.length > limits.maximumObjectKeys) {
        addIssue(
          COMMAND_ERROR_CODE.RESOURCE_BUDGET_EXCEEDED,
          path,
          "Object property budget exceeded.",
        );

        return;
      }

      for (const key of keys) {
        if (budgetExceeded) {
          break;
        }

        if (typeof key !== "string" || UNSAFE_PROPERTY_NAMES.includes(key)) {
          addIssue(
            COMMAND_ERROR_CODE.NON_SERIALIZABLE_PAYLOAD,
            path,
            "Unsafe or symbolic property name.",
          );

          continue;
        }

        if (key.length > COMMAND_TYPES_DEFAULTS.maximumIdentifierLength) {
          addIssue(
            COMMAND_ERROR_CODE.RESOURCE_BUDGET_EXCEEDED,
            path,
            "Property name is too long.",
          );

          continue;
        }

        const descriptor = Object.getOwnPropertyDescriptor(current, key);

        const childPath = `${path}.${key}`;

        if (
          !descriptor ||
          !Object.hasOwn(descriptor, "value") ||
          !descriptor.enumerable
        ) {
          addIssue(
            COMMAND_ERROR_CODE.NON_SERIALIZABLE_PAYLOAD,
            childPath,
            "Accessor and hidden properties are not allowed.",
          );

          continue;
        }

        addBytes(key.length * 6 + 4, childPath);

        visit(descriptor.value, childPath, depth + 1);
      }
    } finally {
      ancestors.delete(current);
    }
  }

  try {
    visit(value, "$", 0);
  } catch {
    addIssue(
      COMMAND_ERROR_CODE.NON_SERIALIZABLE_PAYLOAD,
      "$",
      "Payload inspection failed.",
    );
  }

  return createValidationResult(issues, {
    visitedNodes,
    estimatedBytes,
    byteEstimateIsConservative: true,
    budgetExceeded,
    limits: Object.freeze(limits),
  });
}

/* ==========================================================================
 * 14. Immutable serializable cloning
 * ========================================================================== */

function cloneSerializableValue(value) {
  if (value === null || typeof value !== "object") {
    return value;
  }

  if (Array.isArray(value)) {
    return Object.freeze(value.map(cloneSerializableValue));
  }

  return Object.freeze(
    Object.fromEntries(
      Object.keys(value).map((key) => [
        key,
        cloneSerializableValue(
          Object.getOwnPropertyDescriptor(value, key).value,
        ),
      ]),
    ),
  );
}

export function createImmutableCommandValue(value) {
  const validation = validateCommandSerializablePayload(value);

  if (!validation.valid) {
    return null;
  }

  try {
    return cloneSerializableValue(value);
  } catch {
    return null;
  }
}

/* ==========================================================================
 * 15. Error and factory results
 * ========================================================================== */

export function createCommandError({
  code = COMMAND_ERROR_CODE.INTERNAL_ERROR,
  message = "Command contract operation failed.",
  severity = COMMAND_ERROR_SEVERITY.ERROR,
  path = "$",
  details = null,
  recoverable = false,
} = EMPTY_OBJECT) {
  const safeCode = Object.values(COMMAND_ERROR_CODE).includes(code)
    ? code
    : COMMAND_ERROR_CODE.INTERNAL_ERROR;

  const safeSeverity = Object.values(COMMAND_ERROR_SEVERITY).includes(severity)
    ? severity
    : COMMAND_ERROR_SEVERITY.ERROR;

  return Object.freeze({
    code: safeCode,

    message:
      typeof message === "string" && message.trim().length > 0
        ? message.slice(0, COMMAND_TYPES_DEFAULTS.maximumMessageLength)
        : "Command contract operation failed.",

    severity: safeSeverity,

    path: typeof path === "string" ? path.slice(0, 512) : "$",

    details: createImmutableCommandValue(details),

    recoverable: recoverable === true,
  });
}

function factorySuccess(value) {
  return Object.freeze({
    ok: true,
    value,
    error: null,
    executionEnabled: false,
  });
}

function factoryFailure(code, message, details = null) {
  return Object.freeze({
    ok: false,
    value: null,

    error: createCommandError({
      code,
      message,
      details,
    }),

    executionEnabled: false,
  });
}

function validationFailure(code, message, validation) {
  return factoryFailure(code, message, {
    issues: validation.issues,
  });
}

/* ==========================================================================
 * 16. Safe input preparation
 * ========================================================================== */

function prepareFactoryInput(input, errorCode) {
  const validation = validateCommandSerializablePayload(input);

  if (!validation.valid) {
    return validationFailure(
      errorCode,
      "Input contains unsupported or oversized data.",
      validation,
    );
  }

  if (!isCommandPlainObject(input)) {
    return factoryFailure(errorCode, "Input must be a plain object.");
  }

  const value = createImmutableCommandValue(input);

  if (value === null) {
    return factoryFailure(
      errorCode,
      "Unable to create an immutable input snapshot.",
    );
  }

  return factorySuccess(value);
}

/* ==========================================================================
 * 17. Payload field descriptors
 * ========================================================================== */

function defineField(type, options = EMPTY_OBJECT) {
  return Object.freeze({
    type,
    required: true,
    ...options,
  });
}

function optionalField(type, options = EMPTY_OBJECT) {
  return defineField(type, {
    ...options,
    required: false,
  });
}

function enumField(values, required = true) {
  return defineField(COMMAND_FIELD_TYPE.ENUM, {
    required,
    values: Object.freeze([...values]),
  });
}

const TARGET_IDS_FIELD = defineField(COMMAND_FIELD_TYPE.IDENTIFIER_ARRAY, {
  minimumItems: 1,
  maximumItems: COMMAND_TYPES_DEFAULTS.maximumTargetObjects,
});

const PLANE_ID_FIELD = defineField(COMMAND_FIELD_TYPE.IDENTIFIER);

const POINT2_FIELD = defineField(COMMAND_FIELD_TYPE.VECTOR2);

const POINT3_FIELD = defineField(COMMAND_FIELD_TYPE.VECTOR3);

const POSITIVE_LENGTH_FIELD = defineField(COMMAND_FIELD_TYPE.POSITIVE_NUMBER, {
  minimum: COMMAND_TYPES_DEFAULTS.minimumPositiveValue,
  maximum: COMMAND_TYPES_DEFAULTS.maximumCoordinateMagnitude,
});

const ANGLE_FIELD = defineField(COMMAND_FIELD_TYPE.NUMBER, {
  minimum: -COMMAND_TYPES_DEFAULTS.maximumAngleMagnitude,
  maximum: COMMAND_TYPES_DEFAULTS.maximumAngleMagnitude,
});

const COORDINATE_SPACE_FIELD = enumField(VALID_COORDINATE_SPACES);

const AXIS_FIELD = defineField(COMMAND_FIELD_TYPE.NON_ZERO_VECTOR3);

const INSTANCE_COUNT_FIELD = defineField(COMMAND_FIELD_TYPE.POSITIVE_INTEGER, {
  minimum: 1,
  maximum: COMMAND_TYPES_DEFAULTS.maximumArrayInstances,
});

/* ==========================================================================
 * 18. Payload contract definitions
 * ========================================================================== */

function definePayloadContract(fields) {
  return Object.freeze({
    type: COMMAND_PAYLOAD_CONTRACT_TYPE.STRICT,
    allowUnknownFields: false,
    fields: Object.freeze(fields),
  });
}

export const COMMAND_PAYLOAD_CONTRACTS = Object.freeze({
  [COMMAND_TYPE.SKETCH_LINE]: definePayloadContract({
    planeId: PLANE_ID_FIELD,
    start: POINT2_FIELD,
    end: POINT2_FIELD,
  }),

  [COMMAND_TYPE.SKETCH_POLYLINE]: definePayloadContract({
    planeId: PLANE_ID_FIELD,

    points: defineField(COMMAND_FIELD_TYPE.POINT2_ARRAY, {
      minimumItems: 2,
      maximumItems: COMMAND_TYPES_DEFAULTS.maximumSketchPoints,
    }),

    closed: defineField(COMMAND_FIELD_TYPE.BOOLEAN),
  }),

  [COMMAND_TYPE.SKETCH_CIRCLE]: definePayloadContract({
    planeId: PLANE_ID_FIELD,
    center: POINT2_FIELD,
    radius: POSITIVE_LENGTH_FIELD,
  }),

  [COMMAND_TYPE.SKETCH_ARC]: definePayloadContract({
    planeId: PLANE_ID_FIELD,
    center: POINT2_FIELD,
    radius: POSITIVE_LENGTH_FIELD,
    startAngle: ANGLE_FIELD,
    sweepAngle: ANGLE_FIELD,
  }),

  [COMMAND_TYPE.SKETCH_ELLIPSE]: definePayloadContract({
    planeId: PLANE_ID_FIELD,
    center: POINT2_FIELD,
    radiusX: POSITIVE_LENGTH_FIELD,
    radiusY: POSITIVE_LENGTH_FIELD,
    rotation: ANGLE_FIELD,
  }),

  [COMMAND_TYPE.SKETCH_SPLINE]: definePayloadContract({
    planeId: PLANE_ID_FIELD,

    controlPoints: defineField(COMMAND_FIELD_TYPE.POINT2_ARRAY, {
      minimumItems: 2,
      maximumItems: COMMAND_TYPES_DEFAULTS.maximumSketchPoints,
    }),

    degree: defineField(COMMAND_FIELD_TYPE.POSITIVE_INTEGER, {
      minimum: 1,
      maximum: 5,
    }),

    closed: defineField(COMMAND_FIELD_TYPE.BOOLEAN),
  }),

  [COMMAND_TYPE.TRANSFORM_MOVE]: definePayloadContract({
    objectIds: TARGET_IDS_FIELD,
    offset: POINT3_FIELD,
    coordinateSpace: COORDINATE_SPACE_FIELD,
  }),

  [COMMAND_TYPE.TRANSFORM_ROTATE]: definePayloadContract({
    objectIds: TARGET_IDS_FIELD,
    axis: AXIS_FIELD,
    angle: ANGLE_FIELD,
    pivot: POINT3_FIELD,
    coordinateSpace: COORDINATE_SPACE_FIELD,
  }),

  [COMMAND_TYPE.TRANSFORM_SCALE]: definePayloadContract({
    objectIds: TARGET_IDS_FIELD,

    factors: defineField(COMMAND_FIELD_TYPE.POSITIVE_VECTOR3),

    pivot: POINT3_FIELD,
    coordinateSpace: COORDINATE_SPACE_FIELD,
  }),

  [COMMAND_TYPE.TRANSFORM_MIRROR]: definePayloadContract({
    objectIds: TARGET_IDS_FIELD,
    planeOrigin: POINT3_FIELD,
    planeNormal: AXIS_FIELD,

    createCopy: defineField(COMMAND_FIELD_TYPE.BOOLEAN),

    coordinateSpace: COORDINATE_SPACE_FIELD,
  }),

  [COMMAND_TYPE.OBJECT_CREATE]: definePayloadContract({
    objectId: defineField(COMMAND_FIELD_TYPE.IDENTIFIER),

    objectType: defineField(COMMAND_FIELD_TYPE.IDENTIFIER),

    name: defineField(COMMAND_FIELD_TYPE.STRING, {
      maximumLength: 128,
    }),

    position: POINT3_FIELD,
    rotation: POINT3_FIELD,

    scale: defineField(COMMAND_FIELD_TYPE.POSITIVE_VECTOR3),

    parameters: optionalField(COMMAND_FIELD_TYPE.OBJECT),
  }),

  [COMMAND_TYPE.OBJECT_DUPLICATE]: definePayloadContract({
    objectIds: TARGET_IDS_FIELD,
    offset: POINT3_FIELD,
    coordinateSpace: COORDINATE_SPACE_FIELD,
  }),

  [COMMAND_TYPE.OBJECT_DELETE]: definePayloadContract({
    objectIds: TARGET_IDS_FIELD,
  }),

  [COMMAND_TYPE.OBJECT_RENAME]: definePayloadContract({
    objectId: defineField(COMMAND_FIELD_TYPE.IDENTIFIER),

    name: defineField(COMMAND_FIELD_TYPE.STRING, {
      maximumLength: 128,
    }),
  }),

  [COMMAND_TYPE.OBJECT_VISIBILITY]: definePayloadContract({
    objectIds: TARGET_IDS_FIELD,

    visible: defineField(COMMAND_FIELD_TYPE.BOOLEAN),
  }),

  [COMMAND_TYPE.OBJECT_LOCK]: definePayloadContract({
    objectIds: TARGET_IDS_FIELD,

    locked: defineField(COMMAND_FIELD_TYPE.BOOLEAN),
  }),

  [COMMAND_TYPE.ARRAY_RECTANGULAR]: definePayloadContract({
    objectIds: TARGET_IDS_FIELD,

    countX: INSTANCE_COUNT_FIELD,
    countY: INSTANCE_COUNT_FIELD,
    countZ: INSTANCE_COUNT_FIELD,

    spacing: POINT3_FIELD,
    coordinateSpace: COORDINATE_SPACE_FIELD,
  }),

  [COMMAND_TYPE.ARRAY_POLAR]: definePayloadContract({
    objectIds: TARGET_IDS_FIELD,
    count: INSTANCE_COUNT_FIELD,
    center: POINT3_FIELD,
    axis: AXIS_FIELD,
    sweepAngle: ANGLE_FIELD,

    rotateInstances: defineField(COMMAND_FIELD_TYPE.BOOLEAN),

    coordinateSpace: COORDINATE_SPACE_FIELD,
  }),

  [COMMAND_TYPE.CONSTRAINT_ADD]: definePayloadContract({
    constraintId: defineField(COMMAND_FIELD_TYPE.IDENTIFIER),

    constraintType: defineField(COMMAND_FIELD_TYPE.IDENTIFIER),

    entityIds: TARGET_IDS_FIELD,

    parameters: optionalField(COMMAND_FIELD_TYPE.OBJECT),
  }),

  [COMMAND_TYPE.CONSTRAINT_REMOVE]: definePayloadContract({
    constraintIds: TARGET_IDS_FIELD,
  }),

  [COMMAND_TYPE.WORKSPACE_RESET]: definePayloadContract({
    confirmed: defineField(COMMAND_FIELD_TYPE.BOOLEAN),
  }),

  [COMMAND_TYPE.HISTORY_UNDO]: definePayloadContract({
    historyEntryId: defineField(COMMAND_FIELD_TYPE.IDENTIFIER),
  }),

  [COMMAND_TYPE.HISTORY_REDO]: definePayloadContract({
    historyEntryId: defineField(COMMAND_FIELD_TYPE.IDENTIFIER),
  }),

  [COMMAND_TYPE.TRANSACTION_BATCH]: definePayloadContract({
    transactionId: defineField(COMMAND_FIELD_TYPE.IDENTIFIER),

    commands: defineField(COMMAND_FIELD_TYPE.ARRAY, {
      minimumItems: 1,
      maximumItems: COMMAND_TYPES_DEFAULTS.maximumTransactionCommands,
    }),
  }),
});

/* ==========================================================================
 * 19. Immutable command definitions
 * ========================================================================== */

function defineCommand({
  type,
  category,
  label,
  description,
  capabilities = EMPTY_ARRAY,
  undoable = true,
  requiresSelection = false,
  destructive = false,
  transactional = true,
}) {
  return Object.freeze({
    type,
    category,
    label,
    description,

    contractVersion: COMMAND_CONTRACT_VERSION,

    payloadContract: COMMAND_PAYLOAD_CONTRACTS[type],

    requiredCapabilities: Object.freeze([
      ...new Set([
        COMMAND_CAPABILITY.BASIC_TOOLS,
        COMMAND_CAPABILITY.COMMAND_EXECUTION,
        ...capabilities,
      ]),
    ]),

    undoable,
    requiresSelection,
    destructive,
    transactional,

    executionEnabled: false,

    executionMode: COMMAND_EXECUTION_MODE.CONTRACT_ONLY,
  });
}

function defineSketchCommand(type, label, description) {
  return defineCommand({
    type,
    category: COMMAND_CATEGORY.SKETCH,
    label,
    description,

    capabilities: [COMMAND_CAPABILITY.SKETCH_TOOLS],
  });
}

function defineTransformCommand(type, label, description) {
  return defineCommand({
    type,
    category: COMMAND_CATEGORY.TRANSFORM,
    label,
    description,
    requiresSelection: true,

    capabilities: [COMMAND_CAPABILITY.TRANSFORM_TOOLS],
  });
}

function defineObjectCommand(type, label, description, options = EMPTY_OBJECT) {
  return defineCommand({
    type,
    category: COMMAND_CATEGORY.OBJECT,
    label,
    description,

    capabilities: [COMMAND_CAPABILITY.OBJECT_TOOLS],

    ...options,
  });
}

export const COMMAND_DEFINITIONS = Object.freeze({
  [COMMAND_TYPE.SKETCH_LINE]: defineSketchCommand(
    COMMAND_TYPE.SKETCH_LINE,
    "Line",
    "Describe a line on a construction plane.",
  ),

  [COMMAND_TYPE.SKETCH_POLYLINE]: defineSketchCommand(
    COMMAND_TYPE.SKETCH_POLYLINE,
    "Polyline",
    "Describe connected sketch segments.",
  ),

  [COMMAND_TYPE.SKETCH_CIRCLE]: defineSketchCommand(
    COMMAND_TYPE.SKETCH_CIRCLE,
    "Circle",
    "Describe a center-radius circle.",
  ),

  [COMMAND_TYPE.SKETCH_ARC]: defineSketchCommand(
    COMMAND_TYPE.SKETCH_ARC,
    "Arc",
    "Describe a circular arc using radians.",
  ),

  [COMMAND_TYPE.SKETCH_ELLIPSE]: defineSketchCommand(
    COMMAND_TYPE.SKETCH_ELLIPSE,
    "Ellipse",
    "Describe a rotated planar ellipse.",
  ),

  [COMMAND_TYPE.SKETCH_SPLINE]: defineSketchCommand(
    COMMAND_TYPE.SKETCH_SPLINE,
    "Spline",
    "Describe spline control points.",
  ),

  [COMMAND_TYPE.TRANSFORM_MOVE]: defineTransformCommand(
    COMMAND_TYPE.TRANSFORM_MOVE,
    "Move",
    "Describe a translation in millimeters.",
  ),

  [COMMAND_TYPE.TRANSFORM_ROTATE]: defineTransformCommand(
    COMMAND_TYPE.TRANSFORM_ROTATE,
    "Rotate",
    "Describe an axis-angle rotation.",
  ),

  [COMMAND_TYPE.TRANSFORM_SCALE]: defineTransformCommand(
    COMMAND_TYPE.TRANSFORM_SCALE,
    "Scale",
    "Describe positive scale factors.",
  ),

  [COMMAND_TYPE.TRANSFORM_MIRROR]: defineTransformCommand(
    COMMAND_TYPE.TRANSFORM_MIRROR,
    "Mirror",
    "Describe reflection across a plane.",
  ),

  [COMMAND_TYPE.OBJECT_CREATE]: defineObjectCommand(
    COMMAND_TYPE.OBJECT_CREATE,
    "Create Object",
    "Describe a new preview object.",
  ),

  [COMMAND_TYPE.OBJECT_DUPLICATE]: defineObjectCommand(
    COMMAND_TYPE.OBJECT_DUPLICATE,
    "Duplicate",
    "Describe duplication of preview objects.",
    {
      requiresSelection: true,
    },
  ),

  [COMMAND_TYPE.OBJECT_DELETE]: defineObjectCommand(
    COMMAND_TYPE.OBJECT_DELETE,
    "Delete",
    "Describe removal of preview objects.",
    {
      requiresSelection: true,
      destructive: true,
    },
  ),

  [COMMAND_TYPE.OBJECT_RENAME]: defineObjectCommand(
    COMMAND_TYPE.OBJECT_RENAME,
    "Rename",
    "Describe a preview object name change.",
  ),

  [COMMAND_TYPE.OBJECT_VISIBILITY]: defineObjectCommand(
    COMMAND_TYPE.OBJECT_VISIBILITY,
    "Visibility",
    "Describe object visibility changes.",
  ),

  [COMMAND_TYPE.OBJECT_LOCK]: defineObjectCommand(
    COMMAND_TYPE.OBJECT_LOCK,
    "Lock",
    "Describe object lock changes.",
  ),

  [COMMAND_TYPE.ARRAY_RECTANGULAR]: defineCommand({
    type: COMMAND_TYPE.ARRAY_RECTANGULAR,
    category: COMMAND_CATEGORY.ARRAY,
    label: "Rectangular Array",
    description: "Describe a three-axis rectangular array.",

    requiresSelection: true,

    capabilities: [COMMAND_CAPABILITY.ARRAY_TOOLS],
  }),

  [COMMAND_TYPE.ARRAY_POLAR]: defineCommand({
    type: COMMAND_TYPE.ARRAY_POLAR,
    category: COMMAND_CATEGORY.ARRAY,
    label: "Polar Array",
    description: "Describe instances around an axis.",

    requiresSelection: true,

    capabilities: [COMMAND_CAPABILITY.ARRAY_TOOLS],
  }),

  [COMMAND_TYPE.CONSTRAINT_ADD]: defineCommand({
    type: COMMAND_TYPE.CONSTRAINT_ADD,
    category: COMMAND_CATEGORY.CONSTRAINT,
    label: "Add Constraint",
    description: "Describe a geometric constraint.",

    capabilities: [COMMAND_CAPABILITY.CONSTRAINT_TOOLS],
  }),

  [COMMAND_TYPE.CONSTRAINT_REMOVE]: defineCommand({
    type: COMMAND_TYPE.CONSTRAINT_REMOVE,
    category: COMMAND_CATEGORY.CONSTRAINT,
    label: "Remove Constraint",
    description: "Describe constraint removal.",

    capabilities: [COMMAND_CAPABILITY.CONSTRAINT_TOOLS],
  }),

  [COMMAND_TYPE.WORKSPACE_RESET]: defineCommand({
    type: COMMAND_TYPE.WORKSPACE_RESET,
    category: COMMAND_CATEGORY.WORKSPACE,
    label: "Reset Workspace",
    description: "Describe an explicitly confirmed reset.",

    undoable: false,
    destructive: true,
    transactional: false,
  }),

  [COMMAND_TYPE.HISTORY_UNDO]: defineCommand({
    type: COMMAND_TYPE.HISTORY_UNDO,
    category: COMMAND_CATEGORY.HISTORY,
    label: "Undo",
    description: "Describe reversal of a history entry.",

    undoable: false,
    transactional: false,

    capabilities: [COMMAND_CAPABILITY.COMMAND_HISTORY],
  }),

  [COMMAND_TYPE.HISTORY_REDO]: defineCommand({
    type: COMMAND_TYPE.HISTORY_REDO,
    category: COMMAND_CATEGORY.HISTORY,
    label: "Redo",
    description: "Describe replay of a history entry.",

    undoable: false,
    transactional: false,

    capabilities: [COMMAND_CAPABILITY.COMMAND_HISTORY],
  }),

  [COMMAND_TYPE.TRANSACTION_BATCH]: defineCommand({
    type: COMMAND_TYPE.TRANSACTION_BATCH,
    category: COMMAND_CATEGORY.TRANSACTION,
    label: "Command Transaction",
    description: "Describe an atomic command group.",

    transactional: false,

    capabilities: [COMMAND_CAPABILITY.COMMAND_TRANSACTIONS],
  }),
});

/* ==========================================================================
 * 20. Command definition lookup
 * ========================================================================== */

export function getCommandDefinition(type) {
  if (!isKnownCommandType(type)) {
    return null;
  }

  return COMMAND_DEFINITIONS[type] ?? null;
}

export function getCommandDefinitions(category = null) {
  const definitions = Object.values(COMMAND_DEFINITIONS);

  if (category === null) {
    return Object.freeze(definitions);
  }

  if (!isKnownCommandCategory(category)) {
    return EMPTY_ARRAY;
  }

  return Object.freeze(
    definitions.filter((definition) => definition.category === category),
  );
}

export function getCommandPayloadContract(type) {
  return getCommandDefinition(type)?.payloadContract ?? null;
}

export function isUndoableCommand(type) {
  return getCommandDefinition(type)?.undoable === true;
}

export function isDestructiveCommand(type) {
  return getCommandDefinition(type)?.destructive === true;
}

export function isTransactionalCommand(type) {
  return getCommandDefinition(type)?.transactional === true;
}

export function getCommandRequiredCapabilities(type) {
  return getCommandDefinition(type)?.requiredCapabilities ?? EMPTY_ARRAY;
}

/* ==========================================================================
 * 21. Identifier and array validation
 * ========================================================================== */

function isUniqueIdentifierArray(
  value,
  minimumItems = 1,
  maximumItems = COMMAND_TYPES_DEFAULTS.maximumTargetObjects,
) {
  return (
    Array.isArray(value) &&
    value.length >= minimumItems &&
    value.length <= maximumItems &&
    Array.from(value).every(isCommandIdentifier) &&
    new Set(value).size === value.length
  );
}

function isValidPointArray(value, minimumItems, maximumItems) {
  return (
    Array.isArray(value) &&
    value.length >= minimumItems &&
    value.length <= maximumItems &&
    Array.from(value).every((point) => isCommandVector(point, 2))
  );
}

function hasAdjacentDuplicatePoints(points) {
  for (let index = 1; index < points.length; index += 1) {
    if (areCommandPointsEqual(points[index - 1], points[index])) {
      return true;
    }
  }

  return false;
}

function hasAnyDuplicatePoints(points) {
  const tolerance = COMMAND_TYPES_DEFAULTS.geometricTolerance;

  const buckets = new Map();

  for (const point of points) {
    const cellX = Math.floor(point[0] / tolerance);

    const cellY = Math.floor(point[1] / tolerance);

    for (let dx = -1; dx <= 1; dx += 1) {
      for (let dy = -1; dy <= 1; dy += 1) {
        const key = `${cellX + dx}:${cellY + dy}`;

        const nearby = buckets.get(key) ?? [];

        if (
          nearby.some((existing) =>
            areCommandPointsEqual(existing, point, tolerance),
          )
        ) {
          return true;
        }
      }
    }

    const key = `${cellX}:${cellY}`;
    const bucket = buckets.get(key) ?? [];

    bucket.push(point);
    buckets.set(key, bucket);
  }

  return false;
}

/* ==========================================================================
 * 22. Payload field validation
 * ========================================================================== */

function validateFieldValue(value, field) {
  const minimum = field.minimum ?? -Infinity;

  const maximum = field.maximum ?? Infinity;

  const minimumItems = field.minimumItems ?? 0;

  const maximumItems =
    field.maximumItems ?? COMMAND_TYPES_DEFAULTS.maximumArrayLength;

  switch (field.type) {
    case COMMAND_FIELD_TYPE.STRING:
      return (
        typeof value === "string" &&
        value.trim().length > 0 &&
        value.length <=
          (field.maximumLength ?? COMMAND_TYPES_DEFAULTS.maximumStringLength)
      );

    case COMMAND_FIELD_TYPE.IDENTIFIER:
      return isCommandIdentifier(value);

    case COMMAND_FIELD_TYPE.BOOLEAN:
      return typeof value === "boolean";

    case COMMAND_FIELD_TYPE.NUMBER:
      return (
        isCommandFiniteNumber(value) && value >= minimum && value <= maximum
      );

    case COMMAND_FIELD_TYPE.POSITIVE_NUMBER:
      return (
        isCommandFiniteNumber(value) &&
        value > 0 &&
        value >= minimum &&
        value <= maximum
      );

    case COMMAND_FIELD_TYPE.INTEGER:
      return (
        Number.isSafeInteger(value) && value >= minimum && value <= maximum
      );

    case COMMAND_FIELD_TYPE.POSITIVE_INTEGER:
      return (
        Number.isSafeInteger(value) &&
        value > 0 &&
        value >= minimum &&
        value <= maximum
      );

    case COMMAND_FIELD_TYPE.VECTOR2:
      return isCommandVector(value, 2);

    case COMMAND_FIELD_TYPE.VECTOR3:
      return isCommandVector(value, 3);

    case COMMAND_FIELD_TYPE.POSITIVE_VECTOR3:
      return isPositiveCommandVector(value);

    case COMMAND_FIELD_TYPE.NON_ZERO_VECTOR3:
      return isNonZeroCommandVector(value);

    case COMMAND_FIELD_TYPE.IDENTIFIER_ARRAY:
      return isUniqueIdentifierArray(value, minimumItems, maximumItems);

    case COMMAND_FIELD_TYPE.POINT2_ARRAY:
      return isValidPointArray(value, minimumItems, maximumItems);

    case COMMAND_FIELD_TYPE.ENUM:
      return field.values.includes(value);

    case COMMAND_FIELD_TYPE.OBJECT:
      return isCommandPlainObject(value);

    case COMMAND_FIELD_TYPE.ARRAY:
      return (
        Array.isArray(value) &&
        value.length >= minimumItems &&
        value.length <= maximumItems
      );

    default:
      return false;
  }
}

/* ==========================================================================
 * 23. Command-specific geometric validation
 * ========================================================================== */

function validateCommandPayloadSemantics(type, payload) {
  const issues = [];

  const tolerance = COMMAND_TYPES_DEFAULTS.geometricTolerance;

  function addIssue(path, message, code = COMMAND_ERROR_CODE.INVALID_PAYLOAD) {
    issues.push(createValidationIssue(code, path, message));
  }

  switch (type) {
    case COMMAND_TYPE.SKETCH_LINE: {
      if (areCommandPointsEqual(payload.start, payload.end)) {
        addIssue(
          "$.end",
          "Line endpoints must be distinct.",
          COMMAND_ERROR_CODE.DEGENERATE_GEOMETRY,
        );
      }

      break;
    }

    case COMMAND_TYPE.SKETCH_POLYLINE: {
      if (hasAnyDuplicatePoints(payload.points)) {
        addIssue(
          "$.points",
          "Duplicate polyline points are not allowed.",
          COMMAND_ERROR_CODE.DEGENERATE_GEOMETRY,
        );
      }

      if (payload.closed && payload.points.length < 3) {
        addIssue(
          "$.points",
          "A closed polyline requires at least three points.",
        );
      }

      break;
    }

    case COMMAND_TYPE.SKETCH_CIRCLE: {
      if (payload.radius <= tolerance) {
        addIssue(
          "$.radius",
          "Circle radius is below geometric tolerance.",
          COMMAND_ERROR_CODE.DEGENERATE_GEOMETRY,
        );
      }

      break;
    }

    case COMMAND_TYPE.SKETCH_ARC: {
      if (payload.radius <= tolerance) {
        addIssue(
          "$.radius",
          "Arc radius is below geometric tolerance.",
          COMMAND_ERROR_CODE.DEGENERATE_GEOMETRY,
        );
      }

      if (Math.abs(payload.sweepAngle) <= tolerance) {
        addIssue(
          "$.sweepAngle",
          "Arc sweep must be non-zero.",
          COMMAND_ERROR_CODE.DEGENERATE_GEOMETRY,
        );
      }

      if (Math.abs(payload.sweepAngle) >= Math.PI * 2 - tolerance) {
        addIssue(
          "$.sweepAngle",
          "Use a circle contract for a complete revolution.",
        );
      }

      break;
    }

    case COMMAND_TYPE.SKETCH_ELLIPSE: {
      if (payload.radiusX <= tolerance || payload.radiusY <= tolerance) {
        addIssue(
          "$",
          "Ellipse radii must exceed geometric tolerance.",
          COMMAND_ERROR_CODE.DEGENERATE_GEOMETRY,
        );
      }

      break;
    }

    case COMMAND_TYPE.SKETCH_SPLINE: {
      if (payload.degree >= payload.controlPoints.length) {
        addIssue(
          "$.degree",
          "Spline degree must be lower than the control-point count.",
        );
      }

      if (hasAdjacentDuplicatePoints(payload.controlPoints)) {
        addIssue(
          "$.controlPoints",
          "Adjacent duplicate control points are not allowed.",
          COMMAND_ERROR_CODE.DEGENERATE_GEOMETRY,
        );
      }

      if (
        payload.closed &&
        (payload.controlPoints.length < 3 ||
          areCommandPointsEqual(
            payload.controlPoints[0],
            payload.controlPoints[payload.controlPoints.length - 1],
          ))
      ) {
        addIssue(
          "$.controlPoints",
          "Closed splines require at least three points without a repeated closing point.",
        );
      }

      break;
    }

    case COMMAND_TYPE.TRANSFORM_MOVE: {
      if (Math.hypot(...payload.offset) <= tolerance) {
        addIssue("$.offset", "Move offset must be non-zero.");
      }

      break;
    }

    case COMMAND_TYPE.TRANSFORM_ROTATE: {
      if (Math.abs(payload.angle) <= tolerance) {
        addIssue("$.angle", "Rotation angle must be non-zero.");
      }

      break;
    }

    case COMMAND_TYPE.TRANSFORM_SCALE: {
      if (
        payload.factors.every((factor) => Math.abs(factor - 1) <= tolerance)
      ) {
        addIssue("$.factors", "Scale factors must describe a change.");
      }

      break;
    }

    case COMMAND_TYPE.OBJECT_CREATE: {
      if (
        payload.rotation.some(
          (angle) =>
            Math.abs(angle) > COMMAND_TYPES_DEFAULTS.maximumAngleMagnitude,
        )
      ) {
        addIssue("$.rotation", "Object rotation exceeds the radian limit.");
      }

      break;
    }

    case COMMAND_TYPE.ARRAY_RECTANGULAR: {
      const counts = [payload.countX, payload.countY, payload.countZ];

      const instances = counts[0] * counts[1] * counts[2];

      const outputCount = instances * payload.objectIds.length;

      if (instances < 2) {
        addIssue("$", "An array requires at least two instances.");
      }

      if (outputCount > COMMAND_TYPES_DEFAULTS.maximumArrayInstances) {
        addIssue(
          "$",
          "Rectangular array exceeds the instance budget.",
          COMMAND_ERROR_CODE.RESOURCE_BUDGET_EXCEEDED,
        );
      }

      counts.forEach((count, index) => {
        if (count > 1 && Math.abs(payload.spacing[index]) <= tolerance) {
          addIssue(
            `$.spacing[${index}]`,
            "Repeated instances require non-zero spacing.",
          );
        }
      });

      break;
    }

    case COMMAND_TYPE.ARRAY_POLAR: {
      if (payload.count < 2) {
        addIssue("$.count", "A polar array requires at least two instances.");
      }

      if (
        payload.count * payload.objectIds.length >
        COMMAND_TYPES_DEFAULTS.maximumArrayInstances
      ) {
        addIssue(
          "$.count",
          "Polar array exceeds the instance budget.",
          COMMAND_ERROR_CODE.RESOURCE_BUDGET_EXCEEDED,
        );
      }

      if (Math.abs(payload.sweepAngle) <= tolerance) {
        addIssue("$.sweepAngle", "Polar array sweep must be non-zero.");
      }

      break;
    }

    case COMMAND_TYPE.WORKSPACE_RESET: {
      if (payload.confirmed !== true) {
        addIssue(
          "$.confirmed",
          "Workspace reset requires explicit confirmation.",
        );
      }

      break;
    }

    case COMMAND_TYPE.TRANSACTION_BATCH: {
      const identifiers = new Set();

      payload.commands.forEach((descriptor, index) => {
        const path = `$.commands[${index}]`;

        if (
          !isCommandPlainObject(descriptor) ||
          !isKnownCommandType(descriptor.type)
        ) {
          addIssue(path, "Invalid transaction command.");

          return;
        }

        if (!isTransactionalCommand(descriptor.type)) {
          addIssue(
            path,
            "Nested or non-transactional commands are not allowed.",
          );

          return;
        }

        const validation = validateCommandDescriptor(descriptor);

        if (!validation.valid) {
          issues.push(...prefixValidationIssues(validation.issues, path));

          return;
        }

        if (identifiers.has(descriptor.id)) {
          addIssue(
            `${path}.id`,
            "Duplicate transaction command identifier.",
            COMMAND_ERROR_CODE.DUPLICATE_IDENTIFIER,
          );
        }

        identifiers.add(descriptor.id);
      });

      break;
    }

    default:
      break;
  }

  return issues;
}

/* ==========================================================================
 * 24. Complete payload validation
 * ========================================================================== */

export function validateCommandPayload(type, payload) {
  const contract = getCommandPayloadContract(type);

  if (!contract) {
    return invalidResult(
      COMMAND_ERROR_CODE.UNKNOWN_COMMAND,
      "$.type",
      "Unknown command type.",
    );
  }

  const serializable = validateCommandSerializablePayload(payload);

  if (!serializable.valid) {
    return serializable;
  }

  if (!isCommandPlainObject(payload)) {
    return invalidResult(
      COMMAND_ERROR_CODE.INVALID_PAYLOAD,
      "$",
      "Command payload must be a plain object.",
    );
  }

  const issues = [];
  const fields = contract.fields;

  for (const key of Object.keys(payload)) {
    if (!Object.hasOwn(fields, key)) {
      issues.push(
        createValidationIssue(
          COMMAND_ERROR_CODE.INVALID_PAYLOAD,
          `$.${key}`,
          "Unknown payload field.",
        ),
      );
    }
  }

  for (const [key, field] of Object.entries(fields)) {
    const exists = Object.hasOwn(payload, key);

    if (!exists) {
      if (field.required) {
        issues.push(
          createValidationIssue(
            COMMAND_ERROR_CODE.INVALID_PAYLOAD,
            `$.${key}`,
            "Required payload field is missing.",
          ),
        );
      }

      continue;
    }

    if (!validateFieldValue(payload[key], field)) {
      issues.push(
        createValidationIssue(
          COMMAND_ERROR_CODE.INVALID_PAYLOAD,
          `$.${key}`,
          `Invalid field value. Expected ${field.type}.`,
        ),
      );
    }
  }

  if (issues.length === 0) {
    issues.push(...validateCommandPayloadSemantics(type, payload));
  }

  return createValidationResult(issues, {
    type,
    estimatedBytes: serializable.estimatedBytes,
  });
}

/* ==========================================================================
 * 25. Timestamp validation
 *
 * Timestamps are supplied by the caller.
 * Factories do not generate timestamps or random identifiers.
 * ========================================================================== */

export function isCommandTimestamp(value) {
  if (typeof value !== "string" || value.length > 35) {
    return false;
  }

  const timestamp = Date.parse(value);

  if (!Number.isFinite(timestamp)) {
    return false;
  }

  try {
    return new Date(timestamp).toISOString() === value;
  } catch {
    return false;
  }
}

/* ==========================================================================
 * 26. Metadata contracts
 * ========================================================================== */

export function createCommandMetadata(input = EMPTY_OBJECT) {
  const prepared = prepareFactoryInput(
    input,
    COMMAND_ERROR_CODE.INVALID_METADATA,
  );

  if (!prepared.ok) {
    return prepared;
  }

  const {
    source = COMMAND_SOURCE.SYSTEM,
    priority = COMMAND_PRIORITY.NORMAL,
    createdAt = null,
    correlationId = null,
    parentCommandId = null,
    description = "",
    tags = EMPTY_ARRAY,
  } = prepared.value;

  if (
    !VALID_COMMAND_SOURCES.includes(source) ||
    !VALID_COMMAND_PRIORITIES.includes(priority) ||
    (createdAt !== null && !isCommandTimestamp(createdAt)) ||
    (correlationId !== null && !isCommandIdentifier(correlationId)) ||
    (parentCommandId !== null && !isCommandIdentifier(parentCommandId)) ||
    typeof description !== "string" ||
    description.length > COMMAND_TYPES_DEFAULTS.maximumMessageLength ||
    !isUniqueIdentifierArray(tags, 0, 32)
  ) {
    return factoryFailure(
      COMMAND_ERROR_CODE.INVALID_METADATA,
      "Invalid command metadata.",
    );
  }

  return factorySuccess(
    Object.freeze({
      source,
      priority,
      createdAt,
      correlationId,
      parentCommandId,
      description: description.trim(),
      tags: Object.freeze([...tags]),
    }),
  );
}

/* ==========================================================================
 * 27. Capability normalization
 * ========================================================================== */

export function normalizeCommandCapabilities(capabilities = EMPTY_OBJECT) {
  const validation = validateCommandSerializablePayload(capabilities);

  if (!validation.valid || !isCommandPlainObject(capabilities)) {
    return DEFAULT_COMMAND_CAPABILITIES;
  }

  const normalized = {};

  for (const capability of Object.values(COMMAND_CAPABILITY)) {
    normalized[capability] =
      !RESTRICTED_COMMAND_CAPABILITIES.includes(capability) &&
      Object.hasOwn(capabilities, capability) &&
      capabilities[capability] === true;
  }

  return Object.freeze(normalized);
}

export function validateCommandCapabilityRequirements(
  type,
  capabilities = EMPTY_OBJECT,
) {
  const definition = getCommandDefinition(type);

  if (!definition) {
    return Object.freeze({
      valid: false,
      executable: false,
      required: EMPTY_ARRAY,
      missing: EMPTY_ARRAY,
      restricted: EMPTY_ARRAY,
      reason: COMMAND_ERROR_CODE.UNKNOWN_COMMAND,
    });
  }

  const normalized = normalizeCommandCapabilities(capabilities);

  const required = definition.requiredCapabilities;

  const missing = required.filter(
    (capability) => normalized[capability] !== true,
  );

  const restricted = required.filter((capability) =>
    RESTRICTED_COMMAND_CAPABILITIES.includes(capability),
  );

  return Object.freeze({
    valid: missing.length === 0,
    executable: false,

    required,
    missing: Object.freeze(missing),
    restricted: Object.freeze(restricted),

    reason: COMMAND_ERROR_CODE.EXECUTION_DISABLED,
  });
}

/* ==========================================================================
 * 28. Context contracts
 * ========================================================================== */

export function createCommandContext(input = EMPTY_OBJECT) {
  const prepared = prepareFactoryInput(
    input,
    COMMAND_ERROR_CODE.INVALID_CONTEXT,
  );

  if (!prepared.ok) {
    return prepared;
  }

  const {
    workspaceId = null,
    workspaceRevision = 0,
    projectId = null,
    actorId = null,
    selectedObjectIds = EMPTY_ARRAY,
    activeObjectId = null,
    constructionPlaneId = null,
    coordinateSpace = COMMAND_COORDINATE_SPACE.WORLD,
    capabilities = EMPTY_OBJECT,
  } = prepared.value;

  const optionalIdentifiers = [
    workspaceId,
    projectId,
    actorId,
    activeObjectId,
    constructionPlaneId,
  ];

  if (
    optionalIdentifiers.some(
      (identifier) => identifier !== null && !isCommandIdentifier(identifier),
    ) ||
    !Number.isSafeInteger(workspaceRevision) ||
    workspaceRevision < 0 ||
    !isUniqueIdentifierArray(selectedObjectIds, 0) ||
    !VALID_COORDINATE_SPACES.includes(coordinateSpace) ||
    !isCommandPlainObject(capabilities)
  ) {
    return factoryFailure(
      COMMAND_ERROR_CODE.INVALID_CONTEXT,
      "Invalid command context.",
    );
  }

  if (activeObjectId !== null && !selectedObjectIds.includes(activeObjectId)) {
    return factoryFailure(
      COMMAND_ERROR_CODE.INVALID_SELECTION,
      "Active object must belong to the selection.",
    );
  }

  if (
    coordinateSpace === COMMAND_COORDINATE_SPACE.CONSTRUCTION_PLANE &&
    constructionPlaneId === null
  ) {
    return factoryFailure(
      COMMAND_ERROR_CODE.INVALID_CONTEXT,
      "Construction-plane context requires a plane identifier.",
    );
  }

  return factorySuccess(
    Object.freeze({
      workspaceId,
      workspaceRevision,
      projectId,
      actorId,

      selectedObjectIds: Object.freeze([...selectedObjectIds]),

      activeObjectId,
      constructionPlaneId,
      coordinateSpace,

      coordinateSystem: "right-handed",
      upAxis: "Y",
      lengthUnit: "mm",
      angleUnit: "rad",

      capabilities: normalizeCommandCapabilities(capabilities),

      executionEnabled: false,
    }),
  );
}

/* ==========================================================================
 * 29. Command descriptor validation
 * ========================================================================== */

export function validateCommandDescriptor(descriptor) {
  const serializable = validateCommandSerializablePayload(descriptor);

  if (!serializable.valid) {
    return serializable;
  }

  if (!isCommandPlainObject(descriptor)) {
    return invalidResult(
      COMMAND_ERROR_CODE.INVALID_DESCRIPTOR,
      "$",
      "Command descriptor must be a plain object.",
    );
  }

  const issues = [];

  const allowedFields = [
    "id",
    "type",
    "category",
    "contractVersion",
    "payload",
    "metadata",
    "executionMode",
    "executionEnabled",
  ];

  for (const key of Object.keys(descriptor)) {
    if (!allowedFields.includes(key)) {
      issues.push(
        createValidationIssue(
          COMMAND_ERROR_CODE.INVALID_DESCRIPTOR,
          `$.${key}`,
          "Unknown command descriptor field.",
        ),
      );
    }
  }

  if (!isCommandIdentifier(descriptor.id)) {
    issues.push(
      createValidationIssue(
        COMMAND_ERROR_CODE.MISSING_IDENTIFIER,
        "$.id",
        "A valid command identifier is required.",
      ),
    );
  }

  const definition = getCommandDefinition(descriptor.type);

  if (!definition) {
    issues.push(
      createValidationIssue(
        COMMAND_ERROR_CODE.UNKNOWN_COMMAND,
        "$.type",
        "Unknown command type.",
      ),
    );
  }

  if (descriptor.contractVersion !== COMMAND_CONTRACT_VERSION) {
    issues.push(
      createValidationIssue(
        COMMAND_ERROR_CODE.UNSUPPORTED_CONTRACT_VERSION,
        "$.contractVersion",
        "Unsupported command contract version.",
      ),
    );
  }

  if (definition && descriptor.category !== definition.category) {
    issues.push(
      createValidationIssue(
        COMMAND_ERROR_CODE.INVALID_DESCRIPTOR,
        "$.category",
        "Command category does not match its definition.",
      ),
    );
  }

  if (
    descriptor.executionEnabled !== false ||
    descriptor.executionMode !== COMMAND_EXECUTION_MODE.CONTRACT_ONLY
  ) {
    issues.push(
      createValidationIssue(
        COMMAND_ERROR_CODE.EXECUTION_DISABLED,
        "$.executionEnabled",
        "Only disabled contract descriptors are permitted.",
      ),
    );
  }

  if (definition) {
    const payloadValidation = validateCommandPayload(
      descriptor.type,
      descriptor.payload,
    );

    issues.push(
      ...prefixValidationIssues(payloadValidation.issues, "$.payload"),
    );
  }

  if (!isCommandPlainObject(descriptor.metadata)) {
    issues.push(
      createValidationIssue(
        COMMAND_ERROR_CODE.INVALID_METADATA,
        "$.metadata",
        "Command metadata is required.",
      ),
    );
  } else {
    const metadata = createCommandMetadata(descriptor.metadata);

    if (!metadata.ok) {
      issues.push(
        createValidationIssue(
          COMMAND_ERROR_CODE.INVALID_METADATA,
          "$.metadata",
          metadata.error.message,
        ),
      );
    } else {
      const actualKeys = Object.keys(descriptor.metadata);

      const expectedKeys = Object.keys(metadata.value);

      if (
        actualKeys.length !== expectedKeys.length ||
        expectedKeys.some((key) => !Object.hasOwn(descriptor.metadata, key))
      ) {
        issues.push(
          createValidationIssue(
            COMMAND_ERROR_CODE.INVALID_METADATA,
            "$.metadata",
            "Metadata must use the complete canonical contract.",
          ),
        );
      }
    }
  }

  return createValidationResult(issues);
}

/* ==========================================================================
 * 30. Safe command descriptor factory
 * ========================================================================== */

export function createCommandDescriptor(input) {
  const prepared = prepareFactoryInput(
    input,
    COMMAND_ERROR_CODE.INVALID_DESCRIPTOR,
  );

  if (!prepared.ok) {
    return prepared;
  }

  const { id, type, payload, metadata = EMPTY_OBJECT } = prepared.value;

  if (!isCommandIdentifier(id)) {
    return factoryFailure(
      COMMAND_ERROR_CODE.MISSING_IDENTIFIER,
      "A valid command identifier is required.",
    );
  }

  const definition = getCommandDefinition(type);

  if (!definition) {
    return factoryFailure(
      COMMAND_ERROR_CODE.UNKNOWN_COMMAND,
      "Unknown command type.",
    );
  }

  const payloadValidation = validateCommandPayload(type, payload);

  if (!payloadValidation.valid) {
    return validationFailure(
      COMMAND_ERROR_CODE.INVALID_PAYLOAD,
      "Command payload validation failed.",
      payloadValidation,
    );
  }

  const metadataResult = createCommandMetadata(metadata);

  if (!metadataResult.ok) {
    return metadataResult;
  }

  const descriptor = createImmutableCommandValue({
    id,
    type,
    category: definition.category,

    contractVersion: COMMAND_CONTRACT_VERSION,

    payload,
    metadata: metadataResult.value,

    executionMode: COMMAND_EXECUTION_MODE.CONTRACT_ONLY,

    executionEnabled: false,
  });

  if (!descriptor) {
    return factoryFailure(
      COMMAND_ERROR_CODE.RESOURCE_BUDGET_EXCEEDED,
      "Descriptor exceeds the contract resource budget.",
    );
  }

  return factorySuccess(descriptor);
}

/* ==========================================================================
 * 31. Command request factory
 * ========================================================================== */

export function createCommandRequest(input) {
  const prepared = prepareFactoryInput(
    input,
    COMMAND_ERROR_CODE.INVALID_REQUEST,
  );

  if (!prepared.ok) {
    return prepared;
  }

  const {
    requestId,
    descriptor,
    context = EMPTY_OBJECT,
    requestedAt = null,
  } = prepared.value;

  if (
    !isCommandIdentifier(requestId) ||
    (requestedAt !== null && !isCommandTimestamp(requestedAt))
  ) {
    return factoryFailure(
      COMMAND_ERROR_CODE.INVALID_REQUEST,
      "Invalid command request identifier or timestamp.",
    );
  }

  const descriptorValidation = validateCommandDescriptor(descriptor);

  if (!descriptorValidation.valid) {
    return validationFailure(
      COMMAND_ERROR_CODE.INVALID_DESCRIPTOR,
      "Invalid command descriptor.",
      descriptorValidation,
    );
  }

  const contextResult = createCommandContext(context);

  if (!contextResult.ok) {
    return contextResult;
  }

  const requirements = validateCommandCapabilityRequirements(
    descriptor.type,
    contextResult.value.capabilities,
  );

  const request = createImmutableCommandValue({
    requestId,

    contractVersion: COMMAND_CONTRACT_VERSION,

    descriptor,
    context: contextResult.value,
    requestedAt,

    status: COMMAND_STATUS.BLOCKED,

    executionMode: COMMAND_EXECUTION_MODE.CONTRACT_ONLY,

    executionEnabled: false,
    executable: false,

    capabilityRequirements: requirements,

    blockedReason: COMMAND_ERROR_CODE.EXECUTION_DISABLED,
  });

  if (!request) {
    return factoryFailure(
      COMMAND_ERROR_CODE.RESOURCE_BUDGET_EXCEEDED,
      "Request exceeds the contract resource budget.",
    );
  }

  return factorySuccess(request);
}

/* ==========================================================================
 * 32. Command result factory
 *
 * Successful execution results cannot be created in this phase.
 * ========================================================================== */

export function createCommandResult(input) {
  const prepared = prepareFactoryInput(
    input,
    COMMAND_ERROR_CODE.INVALID_RESULT,
  );

  if (!prepared.ok) {
    return prepared;
  }

  const {
    requestId,
    commandId,
    status = COMMAND_STATUS.BLOCKED,
    message = "Command execution is disabled.",
    completedAt = null,
    diagnostics = EMPTY_ARRAY,
  } = prepared.value;

  const allowedStatuses = [
    COMMAND_STATUS.BLOCKED,
    COMMAND_STATUS.REJECTED,
    COMMAND_STATUS.CANCELLED,
  ];

  if (
    !isCommandIdentifier(requestId) ||
    !isCommandIdentifier(commandId) ||
    !allowedStatuses.includes(status) ||
    typeof message !== "string" ||
    message.trim().length === 0 ||
    message.length > COMMAND_TYPES_DEFAULTS.maximumMessageLength ||
    (completedAt !== null && !isCommandTimestamp(completedAt)) ||
    !Array.isArray(diagnostics)
  ) {
    return factoryFailure(
      COMMAND_ERROR_CODE.INVALID_RESULT,
      "Invalid or unsupported command result.",
    );
  }

  const errorCode =
    status === COMMAND_STATUS.CANCELLED
      ? COMMAND_ERROR_CODE.CANCELLED
      : status === COMMAND_STATUS.REJECTED
        ? COMMAND_ERROR_CODE.INVALID_REQUEST
        : COMMAND_ERROR_CODE.EXECUTION_DISABLED;

  const result = createImmutableCommandValue({
    requestId,
    commandId,
    status,
    message,
    completedAt,
    diagnostics,

    success: false,
    executed: false,
    stateChanged: false,

    executionEnabled: false,

    output: null,
    historyEntry: null,

    affectedObjectIds: EMPTY_ARRAY,
    createdObjectIds: EMPTY_ARRAY,
    removedObjectIds: EMPTY_ARRAY,

    error: createCommandError({
      code: errorCode,
      message,
    }),
  });

  if (!result) {
    return factoryFailure(
      COMMAND_ERROR_CODE.RESOURCE_BUDGET_EXCEEDED,
      "Result exceeds the contract resource budget.",
    );
  }

  return factorySuccess(result);
}

export function createBlockedCommandResult(request) {
  const prepared = prepareFactoryInput(
    request,
    COMMAND_ERROR_CODE.INVALID_REQUEST,
  );

  if (!prepared.ok) {
    return prepared;
  }

  return createCommandResult({
    requestId: prepared.value.requestId,
    commandId: prepared.value.descriptor?.id ?? null,

    status: COMMAND_STATUS.BLOCKED,

    message: "Command execution remains disabled in Phase 5.1.4.",
  });
}

/* ==========================================================================
 * 33. Cancellation contract
 * ========================================================================== */

export function createCommandCancellation(input) {
  const prepared = prepareFactoryInput(
    input,
    COMMAND_ERROR_CODE.INVALID_CANCELLATION,
  );

  if (!prepared.ok) {
    return prepared;
  }

  const {
    cancellationId,
    requestId,
    commandId,
    reason = COMMAND_CANCELLATION_REASON.USER_REQUEST,
    requestedAt = null,
    message = "",
  } = prepared.value;

  if (
    !isCommandIdentifier(cancellationId) ||
    !isCommandIdentifier(requestId) ||
    !isCommandIdentifier(commandId) ||
    !Object.values(COMMAND_CANCELLATION_REASON).includes(reason) ||
    (requestedAt !== null && !isCommandTimestamp(requestedAt)) ||
    typeof message !== "string" ||
    message.length > COMMAND_TYPES_DEFAULTS.maximumMessageLength
  ) {
    return factoryFailure(
      COMMAND_ERROR_CODE.INVALID_CANCELLATION,
      "Invalid command cancellation descriptor.",
    );
  }

  return factorySuccess(
    Object.freeze({
      cancellationId,
      requestId,
      commandId,
      reason,
      requestedAt,
      message,

      cancellationRequested: true,
      cancellationPerformed: false,

      executionEnabled: false,
    }),
  );
}

/* ==========================================================================
 * 34. Transaction descriptors
 * ========================================================================== */

export function createCommandTransaction(input) {
  const prepared = prepareFactoryInput(
    input,
    COMMAND_ERROR_CODE.INVALID_TRANSACTION,
  );

  if (!prepared.ok) {
    return prepared;
  }

  const {
    transactionId,
    label,
    commands,
    workspaceRevision = 0,
    createdAt = null,
  } = prepared.value;

  if (
    !isCommandIdentifier(transactionId) ||
    typeof label !== "string" ||
    label.trim().length === 0 ||
    label.length > 128 ||
    !Number.isSafeInteger(workspaceRevision) ||
    workspaceRevision < 0 ||
    (createdAt !== null && !isCommandTimestamp(createdAt))
  ) {
    return factoryFailure(
      COMMAND_ERROR_CODE.INVALID_TRANSACTION,
      "Invalid transaction metadata.",
    );
  }

  const validation = validateCommandPayload(COMMAND_TYPE.TRANSACTION_BATCH, {
    transactionId,
    commands,
  });

  if (!validation.valid) {
    return validationFailure(
      COMMAND_ERROR_CODE.INVALID_TRANSACTION,
      "Transaction command validation failed.",
      validation,
    );
  }

  const transaction = createImmutableCommandValue({
    transactionId,
    label: label.trim(),
    commands,
    workspaceRevision,
    createdAt,

    policy: COMMAND_TRANSACTION_POLICY.ATOMIC,

    status: COMMAND_TRANSACTION_STATUS.BLOCKED,

    commandCount: commands.length,

    rollbackRequiredOnFailure: true,

    nestedTransactionsAllowed: false,

    executionEnabled: false,
    executed: false,
    committed: false,
    rolledBack: false,
  });

  if (!transaction) {
    return factoryFailure(
      COMMAND_ERROR_CODE.RESOURCE_BUDGET_EXCEEDED,
      "Transaction exceeds the contract resource budget.",
    );
  }

  return factorySuccess(transaction);
}

/* ==========================================================================
 * 35. Serializable patch contracts
 *
 * These patches are data descriptors only.
 * This module never applies patches to application state.
 * ========================================================================== */

export const COMMAND_PATCH_OPERATION = Object.freeze({
  ADD: "add",
  REMOVE: "remove",
  REPLACE: "replace",
});

export function isSafeCommandPatchPath(path) {
  if (
    !Array.isArray(path) ||
    path.length === 0 ||
    path.length > COMMAND_TYPES_DEFAULTS.maximumPayloadDepth
  ) {
    return false;
  }

  return Array.from(path).every((segment) => {
    if (typeof segment === "number") {
      return (
        Number.isSafeInteger(segment) &&
        segment >= 0 &&
        segment < COMMAND_TYPES_DEFAULTS.maximumArrayLength
      );
    }

    return (
      typeof segment === "string" &&
      segment.length > 0 &&
      segment.length <= COMMAND_TYPES_DEFAULTS.maximumIdentifierLength &&
      !UNSAFE_PROPERTY_NAMES.includes(segment)
    );
  });
}

export function validateCommandPatches(patches) {
  const serializable = validateCommandSerializablePayload(patches);

  if (!serializable.valid) {
    return serializable;
  }

  if (
    !Array.isArray(patches) ||
    patches.length === 0 ||
    patches.length > COMMAND_TYPES_DEFAULTS.maximumHistoryPatchOperations
  ) {
    return invalidResult(
      COMMAND_ERROR_CODE.INVALID_PAYLOAD,
      "$",
      "Invalid patch collection.",
    );
  }

  const issues = [];

  patches.forEach((patch, index) => {
    const path = `$[${index}]`;

    if (
      !isCommandPlainObject(patch) ||
      !Object.values(COMMAND_PATCH_OPERATION).includes(patch.operation) ||
      !isSafeCommandPatchPath(patch.path)
    ) {
      issues.push(
        createValidationIssue(
          COMMAND_ERROR_CODE.INVALID_PAYLOAD,
          path,
          "Invalid patch operation or path.",
        ),
      );

      return;
    }

    const requiresValue = patch.operation !== COMMAND_PATCH_OPERATION.REMOVE;

    const allowedFields = requiresValue
      ? ["operation", "path", "value"]
      : ["operation", "path"];

    if (
      Object.keys(patch).some((key) => !allowedFields.includes(key)) ||
      (requiresValue && !Object.hasOwn(patch, "value"))
    ) {
      issues.push(
        createValidationIssue(
          COMMAND_ERROR_CODE.INVALID_PAYLOAD,
          path,
          "Patch fields do not match the operation.",
        ),
      );
    }
  });

  return createValidationResult(issues);
}

/* ==========================================================================
 * 36. Undo descriptor factory
 * ========================================================================== */

export function createCommandUndoDescriptor(input) {
  const prepared = prepareFactoryInput(
    input,
    COMMAND_ERROR_CODE.INVALID_UNDO_DESCRIPTOR,
  );

  if (!prepared.ok) {
    return prepared;
  }

  const {
    undoId,
    commandId,
    strategy = COMMAND_UNDO_STRATEGY.NONE,
    inverseCommand = null,
    patches = EMPTY_ARRAY,
    expectedWorkspaceRevision = 0,
  } = prepared.value;

  if (
    !isCommandIdentifier(undoId) ||
    !isCommandIdentifier(commandId) ||
    !Object.values(COMMAND_UNDO_STRATEGY).includes(strategy) ||
    !Number.isSafeInteger(expectedWorkspaceRevision) ||
    expectedWorkspaceRevision < 0 ||
    !Array.isArray(patches)
  ) {
    return factoryFailure(
      COMMAND_ERROR_CODE.INVALID_UNDO_DESCRIPTOR,
      "Invalid undo descriptor.",
    );
  }

  if (
    strategy === COMMAND_UNDO_STRATEGY.NONE &&
    (inverseCommand !== null || patches.length !== 0)
  ) {
    return factoryFailure(
      COMMAND_ERROR_CODE.INVALID_UNDO_DESCRIPTOR,
      "A non-undoable descriptor cannot contain inverse data.",
    );
  }

  if (strategy === COMMAND_UNDO_STRATEGY.INVERSE_COMMAND) {
    const validation = validateCommandDescriptor(inverseCommand);

    if (
      !validation.valid ||
      inverseCommand.id === commandId ||
      !isTransactionalCommand(inverseCommand.type) ||
      patches.length !== 0
    ) {
      return factoryFailure(
        COMMAND_ERROR_CODE.INVALID_UNDO_DESCRIPTOR,
        "Invalid inverse command descriptor.",
      );
    }
  }

  if (strategy === COMMAND_UNDO_STRATEGY.SERIALIZABLE_PATCH) {
    const validation = validateCommandPatches(patches);

    if (!validation.valid || inverseCommand !== null) {
      return factoryFailure(
        COMMAND_ERROR_CODE.INVALID_UNDO_DESCRIPTOR,
        "Invalid inverse patch descriptor.",
      );
    }
  }

  const descriptor = createImmutableCommandValue({
    undoId,
    commandId,
    strategy,
    inverseCommand,
    patches,
    expectedWorkspaceRevision,

    available: strategy !== COMMAND_UNDO_STRATEGY.NONE,

    executionEnabled: false,
    executed: false,
  });

  if (!descriptor) {
    return factoryFailure(
      COMMAND_ERROR_CODE.RESOURCE_BUDGET_EXCEEDED,
      "Undo descriptor exceeds the resource budget.",
    );
  }

  return factorySuccess(descriptor);
}

/* ==========================================================================
 * 37. Redo descriptor factory
 * ========================================================================== */

export function createCommandRedoDescriptor(input) {
  const prepared = prepareFactoryInput(
    input,
    COMMAND_ERROR_CODE.INVALID_REDO_DESCRIPTOR,
  );

  if (!prepared.ok) {
    return prepared;
  }

  const {
    redoId,
    commandId,
    descriptor,
    expectedWorkspaceRevision = 0,
  } = prepared.value;

  const validation = validateCommandDescriptor(descriptor);

  if (
    !isCommandIdentifier(redoId) ||
    !isCommandIdentifier(commandId) ||
    !validation.valid ||
    descriptor.id !== commandId ||
    !isUndoableCommand(descriptor.type) ||
    !Number.isSafeInteger(expectedWorkspaceRevision) ||
    expectedWorkspaceRevision < 0
  ) {
    return factoryFailure(
      COMMAND_ERROR_CODE.INVALID_REDO_DESCRIPTOR,
      "Invalid redo descriptor.",
    );
  }

  const redoDescriptor = createImmutableCommandValue({
    redoId,
    commandId,
    descriptor,
    expectedWorkspaceRevision,

    available: true,
    executionEnabled: false,
    executed: false,
  });

  if (!redoDescriptor) {
    return factoryFailure(
      COMMAND_ERROR_CODE.RESOURCE_BUDGET_EXCEEDED,
      "Redo descriptor exceeds the resource budget.",
    );
  }

  return factorySuccess(redoDescriptor);
}

/* ==========================================================================
 * 38. History entry factory
 *
 * Only planned history entries are permitted.
 * No real execution history is generated.
 * ========================================================================== */

export function createCommandHistoryEntry(input) {
  const prepared = prepareFactoryInput(
    input,
    COMMAND_ERROR_CODE.INVALID_HISTORY_ENTRY,
  );

  if (!prepared.ok) {
    return prepared;
  }

  const {
    historyEntryId,
    descriptor,
    transactionId = null,
    workspaceRevision = 0,
    undoDescriptor = null,
    redoDescriptor = null,
    createdAt = null,
  } = prepared.value;

  const validation = validateCommandDescriptor(descriptor);

  if (
    !isCommandIdentifier(historyEntryId) ||
    !validation.valid ||
    (transactionId !== null && !isCommandIdentifier(transactionId)) ||
    !Number.isSafeInteger(workspaceRevision) ||
    workspaceRevision < 0 ||
    (createdAt !== null && !isCommandTimestamp(createdAt))
  ) {
    return factoryFailure(
      COMMAND_ERROR_CODE.INVALID_HISTORY_ENTRY,
      "Invalid command history entry.",
    );
  }

  if (
    !isUndoableCommand(descriptor.type) &&
    (undoDescriptor !== null || redoDescriptor !== null)
  ) {
    return factoryFailure(
      COMMAND_ERROR_CODE.INVALID_HISTORY_ENTRY,
      "Non-undoable commands cannot contain undo or redo descriptors.",
    );
  }

  let normalizedUndo = null;
  let normalizedRedo = null;

  if (undoDescriptor !== null) {
    const result = createCommandUndoDescriptor(undoDescriptor);

    if (!result.ok || result.value.commandId !== descriptor.id) {
      return factoryFailure(
        COMMAND_ERROR_CODE.INVALID_UNDO_DESCRIPTOR,
        "Undo descriptor does not match the history command.",
      );
    }

    normalizedUndo = result.value;
  }

  if (redoDescriptor !== null) {
    const result = createCommandRedoDescriptor(redoDescriptor);

    if (
      !result.ok ||
      result.value.commandId !== descriptor.id ||
      result.value.descriptor.type !== descriptor.type ||
      JSON.stringify(result.value.descriptor.payload) !==
        JSON.stringify(descriptor.payload)
    ) {
      return factoryFailure(
        COMMAND_ERROR_CODE.INVALID_REDO_DESCRIPTOR,
        "Redo descriptor does not match the history command.",
      );
    }

    normalizedRedo = result.value;
  }

  const entry = createImmutableCommandValue({
    historyEntryId,
    commandId: descriptor.id,
    commandType: descriptor.type,
    descriptor,
    transactionId,
    workspaceRevision,
    createdAt,

    action: COMMAND_HISTORY_ACTION.EXECUTE,
    status: COMMAND_HISTORY_STATUS.PLANNED,

    undoDescriptor: normalizedUndo,
    redoDescriptor: normalizedRedo,

    undoable: isUndoableCommand(descriptor.type),

    applied: false,
    executionEnabled: false,
  });

  if (!entry) {
    return factoryFailure(
      COMMAND_ERROR_CODE.RESOURCE_BUDGET_EXCEEDED,
      "History entry exceeds the resource budget.",
    );
  }

  return factorySuccess(entry);
}

/* ==========================================================================
 * 39. Execution readiness
 *
 * Always fails closed until an explicitly approved future phase.
 * ========================================================================== */

export function evaluateCommandExecutionReadiness(
  descriptor,
  context = EMPTY_OBJECT,
) {
  const descriptorValidation = validateCommandDescriptor(descriptor);

  const contextResult = createCommandContext(context);

  const reasons = [COMMAND_ERROR_CODE.EXECUTION_DISABLED];

  if (!descriptorValidation.valid) {
    reasons.push(COMMAND_ERROR_CODE.INVALID_DESCRIPTOR);
  }

  if (!contextResult.ok) {
    reasons.push(COMMAND_ERROR_CODE.INVALID_CONTEXT);
  }

  let requirements = null;

  if (descriptorValidation.valid && contextResult.ok) {
    requirements = validateCommandCapabilityRequirements(
      descriptor.type,
      contextResult.value.capabilities,
    );

    if (!requirements.valid) {
      reasons.push(COMMAND_ERROR_CODE.CAPABILITY_UNAVAILABLE);
    }

    if (contextResult.value.workspaceId === null) {
      reasons.push(COMMAND_ERROR_CODE.WORKSPACE_NOT_READY);
    }

    const definition = getCommandDefinition(descriptor.type);

    if (
      definition.requiresSelection &&
      contextResult.value.selectedObjectIds.length === 0
    ) {
      reasons.push(COMMAND_ERROR_CODE.INVALID_SELECTION);
    }
  }

  return Object.freeze({
    valid: descriptorValidation.valid && contextResult.ok,

    ready: false,
    executable: false,
    executionEnabled: false,

    reasons: Object.freeze([...new Set(reasons)]),

    capabilityRequirements: requirements,

    phase4TechnicalAcceptance: "pending",
    deferredPhase3Steps: 5,
  });
}

/* ==========================================================================
 * 40. Definition registry validation
 * ========================================================================== */

export function validateCommandDefinitions() {
  const issues = [];
  const types = new Set();

  for (const [key, definition] of Object.entries(COMMAND_DEFINITIONS)) {
    if (
      !isKnownCommandType(key) ||
      definition.type !== key ||
      types.has(definition.type)
    ) {
      issues.push(
        createValidationIssue(
          COMMAND_ERROR_CODE.INVALID_DEFINITION,
          `$.${key}`,
          "Invalid or duplicate command definition.",
        ),
      );
    }

    types.add(definition.type);

    if (
      !isKnownCommandCategory(definition.category) ||
      definition.contractVersion !== COMMAND_CONTRACT_VERSION ||
      definition.executionEnabled !== false ||
      !definition.payloadContract ||
      !Object.isFrozen(definition) ||
      !Object.isFrozen(definition.payloadContract.fields)
    ) {
      issues.push(
        createValidationIssue(
          COMMAND_ERROR_CODE.INVALID_DEFINITION,
          `$.${key}`,
          "Command definition contract is incomplete.",
        ),
      );
    }

    if (
      !definition.requiredCapabilities.includes(
        COMMAND_CAPABILITY.COMMAND_EXECUTION,
      )
    ) {
      issues.push(
        createValidationIssue(
          COMMAND_ERROR_CODE.INVALID_DEFINITION,
          `$.${key}.requiredCapabilities`,
          "Execution capability requirement is missing.",
        ),
      );
    }

    for (const field of Object.values(definition.payloadContract.fields)) {
      if (
        !Object.values(COMMAND_FIELD_TYPE).includes(field.type) ||
        !Object.isFrozen(field)
      ) {
        issues.push(
          createValidationIssue(
            COMMAND_ERROR_CODE.INVALID_DEFINITION,
            `$.${key}.payloadContract`,
            "Invalid or mutable field descriptor.",
          ),
        );
      }
    }
  }

  for (const type of COMMAND_TYPES) {
    if (!types.has(type)) {
      issues.push(
        createValidationIssue(
          COMMAND_ERROR_CODE.INVALID_DEFINITION,
          `$.${type}`,
          "Command definition is missing.",
        ),
      );
    }
  }

  return createValidationResult(issues, {
    totalDefinitions: types.size,
    expectedDefinitions: COMMAND_TYPES.length,
  });
}

/* ==========================================================================
 * 41. Upstream dependency contracts
 *
 * Candidate export names must be reconciled with the actual
 * Phase 5.1.1–5.1.3 source files.
 *
 * No unknown upstream function is automatically executed.
 * ========================================================================== */

export const COMMAND_DEPENDENCY_CONTRACTS = Object.freeze({
  config: Object.freeze({
    module: "basicToolsConfig.js",

    candidateExports: Object.freeze([
      "BASIC_TOOLS_CONFIG",
      "basicToolsConfig",
      "getBasicToolsConfig",
      "default",
    ]),
  }),

  constants: Object.freeze({
    module: "basicToolsConstants.js",

    candidateExports: Object.freeze([
      "BASIC_TOOLS_CONSTANTS",
      "basicToolsConstants",
      "BASIC_TOOL_TYPE",
      "BASIC_TOOL_TYPES",
      "default",
    ]),
  }),

  utils: Object.freeze({
    module: "basicToolsUtils.js",

    candidateExports: Object.freeze([
      "validateSerializablePayload",
      "validateBasicToolsSerializablePayload",
      "validateResourceBudget",
      "validateBasicToolsResourceBudget",
      "isFiniteNumber",
      "default",
    ]),
  }),
});

function inspectDependency(namespace, contract) {
  const availableExports = Object.keys(namespace).sort();

  const matchingExports = contract.candidateExports.filter((name) =>
    Object.hasOwn(namespace, name),
  );

  return Object.freeze({
    module: contract.module,

    imported: true,

    availableExports: Object.freeze(availableExports),

    matchingExports: Object.freeze(matchingExports),

    candidateContractFound: matchingExports.length > 0,

    semanticCompatibilityVerified: false,

    status: "unverified",
  });
}

export function inspectCommandDependencyContracts() {
  const dependencies = Object.freeze([
    inspectDependency(basicToolsConfig, COMMAND_DEPENDENCY_CONTRACTS.config),

    inspectDependency(
      basicToolsConstants,
      COMMAND_DEPENDENCY_CONTRACTS.constants,
    ),

    inspectDependency(basicToolsUtils, COMMAND_DEPENDENCY_CONTRACTS.utils),
  ]);

  return Object.freeze({
    imported: true,

    candidateContractsFound: dependencies.every(
      (dependency) => dependency.candidateContractFound,
    ),

    compatible: false,

    compatibilityStatus: "unverified",

    dependencies,

    upstreamUtilitiesExecuted: false,

    message:
      "Inspect the actual upstream exports and verify their semantic contracts before integration.",
  });
}

/* ==========================================================================
 * 42. Coordinate compatibility diagnostics
 * ========================================================================== */

export function validateCommandCoordinateContract(observed) {
  const prepared = prepareFactoryInput(
    observed,
    COMMAND_ERROR_CODE.INVALID_CONTEXT,
  );

  if (!prepared.ok) {
    return Object.freeze({
      valid: false,
      status: "unverified",
      issues: Object.freeze([prepared.error.message]),
    });
  }

  const value = prepared.value;
  const issues = [];

  const handedness = value.handedness ?? value.coordinateSystem;

  if (!["right", "right-handed"].includes(handedness)) {
    issues.push("Coordinate system must be right-handed.");
  }

  if (value.upAxis !== "Y") {
    issues.push("Up axis must be Y.");
  }

  if (value.lengthUnit !== "mm") {
    issues.push("Length unit must be millimeters.");
  }

  if (value.angleUnit !== "rad") {
    issues.push("Angle unit must be radians.");
  }

  return Object.freeze({
    valid: issues.length === 0,

    status: issues.length === 0 ? "passed" : "failed",

    issues: Object.freeze(issues),
  });
}

/* ==========================================================================
 * 43. Restriction diagnostics
 * ========================================================================== */

export function inspectCommandRestrictions() {
  const capabilities = normalizeCommandCapabilities(
    Object.fromEntries(
      Object.values(COMMAND_CAPABILITY).map((capability) => [capability, true]),
    ),
  );

  const restrictedCapabilitiesDisabled = RESTRICTED_COMMAND_CAPABILITIES.every(
    (capability) => capabilities[capability] === false,
  );

  const allDefinitionsDisabled = Object.values(COMMAND_DEFINITIONS).every(
    (definition) => definition.executionEnabled === false,
  );

  return Object.freeze({
    valid:
      COMMAND_EXECUTION_ENABLED === false &&
      restrictedCapabilitiesDisabled &&
      allDefinitionsDisabled,

    commandExecutionEnabled: false,

    restrictedCapabilitiesDisabled,
    allDefinitionsDisabled,

    workspaceStateModified: false,
    geometryEngineInitialized: false,
    geometryWorkerExecuted: false,

    phase4TechnicalAcceptance: "pending",
    deferredPhase3Steps: 5,

    applicationWideRestrictionsVerified: false,
  });
}

/* ==========================================================================
 * 44. Compatibility report
 * ========================================================================== */

export function runCommandTypesDiagnostics(observedCoordinates = null) {
  const definitions = validateCommandDefinitions();

  const dependencies = inspectCommandDependencyContracts();

  const restrictions = inspectCommandRestrictions();

  const coordinates =
    observedCoordinates === null
      ? Object.freeze({
          valid: false,
          status: "unverified",
          issues: Object.freeze([
            "Actual upstream coordinate evidence was not supplied.",
          ]),
        })
      : validateCommandCoordinateContract(observedCoordinates);

  const checks = Object.freeze([
    Object.freeze({
      id: "command-types.definitions",
      status: definitions.valid ? "passed" : "failed",
      details: definitions,
    }),

    Object.freeze({
      id: "command-types.dependencies",
      status: "unverified",
      details: dependencies,
    }),

    Object.freeze({
      id: "command-types.coordinates",
      status: coordinates.status,
      details: coordinates,
    }),

    Object.freeze({
      id: "command-types.restrictions",
      status: restrictions.valid ? "passed" : "failed",
      details: restrictions,
    }),

    Object.freeze({
      id: "command-types.phase4-acceptance",
      status: "unverified",
      details: Object.freeze({
        technicalAcceptance: "pending",
      }),
    }),

    Object.freeze({
      id: "command-types.phase3-deferred",
      status: "unverified",
      details: Object.freeze({
        deferredStepCount: 5,
        exactDeferredIdentitiesVerified: false,
      }),
    }),
  ]);

  const summary = Object.freeze({
    total: checks.length,

    passed: checks.filter((check) => check.status === "passed").length,

    failed: checks.filter((check) => check.status === "failed").length,

    unverified: checks.filter((check) => check.status === "unverified").length,
  });

  return Object.freeze({
    version: COMMAND_TYPES_VERSION,
    phase: COMMAND_TYPES_PHASE,

    status:
      summary.failed > 0
        ? "failed"
        : summary.unverified > 0
          ? "unverified"
          : "passed",

    summary,
    checks,

    executionEnabled: false,
    integrationVerified: false,
  });
}

/* ==========================================================================
 * 45. Isolated self-check fixtures
 * ========================================================================== */

function createSelfCheckLineInput() {
  return {
    id: "command-fixture-line-001",
    type: COMMAND_TYPE.SKETCH_LINE,

    payload: {
      planeId: "plane-xz",
      start: [0, 0],
      end: [10, 5],
    },

    metadata: {
      source: COMMAND_SOURCE.DIAGNOSTICS,
      createdAt: "2026-01-01T00:00:00.000Z",
    },
  };
}

function createSelfCheckMoveInput() {
  return {
    id: "command-fixture-move-001",
    type: COMMAND_TYPE.TRANSFORM_MOVE,

    payload: {
      objectIds: ["object-001"],
      offset: [10, 0, 0],

      coordinateSpace: COMMAND_COORDINATE_SPACE.WORLD,
    },
  };
}

/* ==========================================================================
 * 46. Isolated self-check runner
 *
 * Does not access the workspace store, DOM, worker or CAD kernel.
 * ========================================================================== */

export function runCommandTypesSelfChecks() {
  const checks = [];

  function check(id, callback) {
    try {
      const passed = callback() === true;

      checks.push(
        Object.freeze({
          id,
          passed,
          status: passed ? "passed" : "failed",

          message: passed
            ? "Isolated contract check passed."
            : "Isolated contract check failed.",
        }),
      );
    } catch (error) {
      checks.push(
        Object.freeze({
          id,
          passed: false,
          status: "failed",

          message:
            error instanceof Error
              ? error.message
              : "Unexpected self-check error.",
        }),
      );
    }
  }

  check("definitions.complete", () => validateCommandDefinitions().valid);

  check(
    "definitions.count",
    () => Object.keys(COMMAND_DEFINITIONS).length === COMMAND_TYPES.length,
  );

  check("definitions.immutable", () => Object.isFrozen(COMMAND_DEFINITIONS));

  check("definitions.unknown", () => getCommandDefinition("unknown") === null);

  check(
    "definitions.category",
    () => getCommandDefinitions(COMMAND_CATEGORY.SKETCH).length === 6,
  );

  check("identifier.valid", () => isCommandIdentifier("command-001"));

  check("identifier.empty", () => !isCommandIdentifier(""));

  check("identifier.unsafe", () => !isCommandIdentifier("__proto__"));

  check("number.non-finite", () => !isCommandFiniteNumber(Infinity));

  check("vector.valid", () => isCommandVector([1, 2, 3]));

  check("vector.invalid-dimension", () => !isCommandVector([1, 2]));

  check("vector.sparse", () => !isCommandVector(new Array(3)));

  check("vector.negative-scale", () => !isPositiveCommandVector([1, -1, 1]));

  check("vector.zero-axis", () => !isNonZeroCommandVector([0, 0, 0]));

  check(
    "serializable.valid",
    () =>
      validateCommandSerializablePayload({
        name: "Ring",
        position: [0, 1, 2],
        visible: true,
      }).valid,
  );

  check(
    "serializable.undefined",
    () =>
      !validateCommandSerializablePayload({
        value: undefined,
      }).valid,
  );

  check(
    "serializable.function",
    () =>
      !validateCommandSerializablePayload({
        callback: () => true,
      }).valid,
  );

  check(
    "serializable.bigint",
    () =>
      !validateCommandSerializablePayload({
        value: 1n,
      }).valid,
  );

  check(
    "serializable.nan",
    () =>
      !validateCommandSerializablePayload({
        value: NaN,
      }).valid,
  );

  check("serializable.circular", () => {
    const value = {};
    value.self = value;

    return !validateCommandSerializablePayload(value).valid;
  });

  check(
    "serializable.sparse-array",
    () => !validateCommandSerializablePayload(new Array(3)).valid,
  );

  check(
    "serializable.class-instance",
    () => !validateCommandSerializablePayload(new Date()).valid,
  );

  check(
    "serializable.typed-array",
    () => !validateCommandSerializablePayload(new Float32Array(3)).valid,
  );

  check("serializable.accessor", () => {
    let invoked = false;

    const value = {};

    Object.defineProperty(value, "unsafe", {
      enumerable: true,

      get() {
        invoked = true;
        return 10;
      },
    });

    const validation = validateCommandSerializablePayload(value);

    return !validation.valid && !invoked;
  });

  check(
    "serializable.unsafe-key",
    () =>
      !validateCommandSerializablePayload(
        JSON.parse('{"__proto__":{"unsafe":true}}'),
      ).valid,
  );

  check(
    "serializable.budget",
    () =>
      !validateCommandSerializablePayload(
        { value: "123456789" },
        { maximumBytes: 10 },
      ).valid,
  );

  check(
    "serializable.depth",
    () =>
      !validateCommandSerializablePayload(
        {
          first: {
            second: {
              third: true,
            },
          },
        },
        {
          maximumDepth: 1,
        },
      ).valid,
  );

  check("serializable.immutable-clone", () => {
    const original = {
      position: [1, 2, 3],
    };

    const clone = createImmutableCommandValue(original);

    return (
      clone !== original &&
      clone.position !== original.position &&
      Object.isFrozen(clone) &&
      Object.isFrozen(clone.position) &&
      !Object.isFrozen(original)
    );
  });

  check(
    "payload.line.valid",
    () =>
      validateCommandPayload(
        COMMAND_TYPE.SKETCH_LINE,
        createSelfCheckLineInput().payload,
      ).valid,
  );

  check(
    "payload.line.degenerate",
    () =>
      !validateCommandPayload(COMMAND_TYPE.SKETCH_LINE, {
        planeId: "plane-xz",
        start: [0, 0],
        end: [0, 0],
      }).valid,
  );

  check(
    "payload.line.unknown-field",
    () =>
      !validateCommandPayload(COMMAND_TYPE.SKETCH_LINE, {
        ...createSelfCheckLineInput().payload,
        unknown: true,
      }).valid,
  );

  check(
    "payload.polyline.duplicate",
    () =>
      !validateCommandPayload(COMMAND_TYPE.SKETCH_POLYLINE, {
        planeId: "plane-xz",

        points: [
          [0, 0],
          [10, 0],
          [0, 0],
        ],

        closed: true,
      }).valid,
  );

  check(
    "payload.circle.negative-radius",
    () =>
      !validateCommandPayload(COMMAND_TYPE.SKETCH_CIRCLE, {
        planeId: "plane-xz",
        center: [0, 0],
        radius: -5,
      }).valid,
  );

  check(
    "payload.arc.zero-sweep",
    () =>
      !validateCommandPayload(COMMAND_TYPE.SKETCH_ARC, {
        planeId: "plane-xz",
        center: [0, 0],
        radius: 5,
        startAngle: 0,
        sweepAngle: 0,
      }).valid,
  );

  check(
    "payload.spline.invalid-degree",
    () =>
      !validateCommandPayload(COMMAND_TYPE.SKETCH_SPLINE, {
        planeId: "plane-xz",

        controlPoints: [
          [0, 0],
          [5, 5],
        ],

        degree: 3,
        closed: false,
      }).valid,
  );

  check(
    "payload.move.valid",
    () =>
      validateCommandPayload(
        COMMAND_TYPE.TRANSFORM_MOVE,
        createSelfCheckMoveInput().payload,
      ).valid,
  );

  check(
    "payload.move.duplicate-targets",
    () =>
      !validateCommandPayload(COMMAND_TYPE.TRANSFORM_MOVE, {
        ...createSelfCheckMoveInput().payload,

        objectIds: ["object-001", "object-001"],
      }).valid,
  );

  check(
    "payload.move.zero-offset",
    () =>
      !validateCommandPayload(COMMAND_TYPE.TRANSFORM_MOVE, {
        ...createSelfCheckMoveInput().payload,
        offset: [0, 0, 0],
      }).valid,
  );

  check(
    "payload.array.budget",
    () =>
      !validateCommandPayload(COMMAND_TYPE.ARRAY_RECTANGULAR, {
        objectIds: ["object-001"],
        countX: 100,
        countY: 100,
        countZ: 1,
        spacing: [2, 2, 0],
        coordinateSpace: "world",
      }).valid,
  );

  check(
    "payload.reset.confirmation",
    () =>
      !validateCommandPayload(COMMAND_TYPE.WORKSPACE_RESET, {
        confirmed: false,
      }).valid,
  );

  check(
    "metadata.valid",
    () =>
      createCommandMetadata({
        source: COMMAND_SOURCE.TOOLBAR,
      }).ok,
  );

  check(
    "metadata.invalid-source",
    () =>
      !createCommandMetadata({
        source: "unknown-source",
      }).ok,
  );

  check(
    "metadata.invalid-timestamp",
    () =>
      !createCommandMetadata({
        createdAt: "not-a-date",
      }).ok,
  );

  check(
    "context.active-selection",
    () =>
      !createCommandContext({
        selectedObjectIds: ["object-001"],
        activeObjectId: "object-002",
      }).ok,
  );

  check(
    "context.valid-selection",
    () =>
      createCommandContext({
        selectedObjectIds: ["object-001"],
        activeObjectId: "object-001",
      }).ok,
  );

  check(
    "context.restricted-capability",
    () =>
      createCommandContext({
        capabilities: {
          commandExecution: true,
        },
      }).value.capabilities.commandExecution === false,
  );

  check(
    "descriptor.valid",
    () => createCommandDescriptor(createSelfCheckLineInput()).ok,
  );

  check("descriptor.immutable", () => {
    const result = createCommandDescriptor(createSelfCheckLineInput());

    return (
      result.ok &&
      Object.isFrozen(result.value) &&
      Object.isFrozen(result.value.payload) &&
      Object.isFrozen(result.value.payload.start)
    );
  });

  check(
    "descriptor.execution-disabled",
    () =>
      createCommandDescriptor(createSelfCheckLineInput()).value
        .executionEnabled === false,
  );

  check("descriptor.version-rejected", () => {
    const descriptor = createCommandDescriptor(
      createSelfCheckLineInput(),
    ).value;

    return !validateCommandDescriptor({
      ...descriptor,
      contractVersion: 999,
    }).valid;
  });

  check("descriptor.enabled-rejected", () => {
    const descriptor = createCommandDescriptor(
      createSelfCheckLineInput(),
    ).value;

    return !validateCommandDescriptor({
      ...descriptor,
      executionEnabled: true,
    }).valid;
  });

  check("request.blocked", () => {
    const descriptor = createCommandDescriptor(
      createSelfCheckLineInput(),
    ).value;

    const request = createCommandRequest({
      requestId: "request-001",
      descriptor,
    });

    return (
      request.ok &&
      request.value.status === COMMAND_STATUS.BLOCKED &&
      request.value.executable === false
    );
  });

  check(
    "result.success-rejected",
    () =>
      !createCommandResult({
        requestId: "request-001",
        commandId: "command-001",
        status: COMMAND_STATUS.SUCCEEDED,
      }).ok,
  );

  check(
    "result.blocked",
    () =>
      createCommandResult({
        requestId: "request-001",
        commandId: "command-001",
      }).value.executed === false,
  );

  check("cancellation.descriptor-only", () => {
    const result = createCommandCancellation({
      cancellationId: "cancel-001",
      requestId: "request-001",
      commandId: "command-001",
    });

    return (
      result.ok &&
      result.value.cancellationRequested &&
      !result.value.cancellationPerformed
    );
  });

  check("transaction.valid", () => {
    const descriptor = createCommandDescriptor(
      createSelfCheckLineInput(),
    ).value;

    const result = createCommandTransaction({
      transactionId: "transaction-001",
      label: "Sketch transaction",
      commands: [descriptor],
    });

    return result.ok && result.value.committed === false;
  });

  check("transaction.duplicate-command", () => {
    const descriptor = createCommandDescriptor(
      createSelfCheckLineInput(),
    ).value;

    return !createCommandTransaction({
      transactionId: "transaction-001",
      label: "Duplicate transaction",
      commands: [descriptor, descriptor],
    }).ok;
  });

  check("transaction.non-transactional", () => {
    const descriptor = createCommandDescriptor({
      id: "reset-001",
      type: COMMAND_TYPE.WORKSPACE_RESET,
      payload: {
        confirmed: true,
      },
    }).value;

    return !createCommandTransaction({
      transactionId: "transaction-001",
      label: "Invalid transaction",
      commands: [descriptor],
    }).ok;
  });

  check(
    "patch.unsafe-path",
    () =>
      !validateCommandPatches([
        {
          operation: "replace",
          path: ["__proto__", "value"],
          value: true,
        },
      ]).valid,
  );

  check(
    "patch.valid",
    () =>
      validateCommandPatches([
        {
          operation: "replace",
          path: ["objects", "object-001", "visible"],
          value: false,
        },
      ]).valid,
  );

  check(
    "undo.valid",
    () =>
      createCommandUndoDescriptor({
        undoId: "undo-001",
        commandId: "command-001",

        strategy: COMMAND_UNDO_STRATEGY.SERIALIZABLE_PATCH,

        patches: [
          {
            operation: "replace",
            path: ["objects", "visible"],
            value: true,
          },
        ],
      }).ok,
  );

  check(
    "undo.invalid-strategy",
    () =>
      !createCommandUndoDescriptor({
        undoId: "undo-001",
        commandId: "command-001",
        strategy: "unsupported",
      }).ok,
  );

  check("redo.valid", () => {
    const descriptor = createCommandDescriptor(
      createSelfCheckLineInput(),
    ).value;

    return createCommandRedoDescriptor({
      redoId: "redo-001",
      commandId: descriptor.id,
      descriptor,
    }).ok;
  });

  check("history.planned", () => {
    const descriptor = createCommandDescriptor(
      createSelfCheckLineInput(),
    ).value;

    const result = createCommandHistoryEntry({
      historyEntryId: "history-001",
      descriptor,
    });

    return (
      result.ok &&
      result.value.status === COMMAND_HISTORY_STATUS.PLANNED &&
      result.value.applied === false
    );
  });

  check("status.valid-transition", () =>
    isCommandStatusTransitionAllowed(
      COMMAND_STATUS.DRAFT,
      COMMAND_STATUS.VALIDATED,
    ),
  );

  check(
    "status.invalid-transition",
    () =>
      !isCommandStatusTransitionAllowed(
        COMMAND_STATUS.BLOCKED,
        COMMAND_STATUS.EXECUTING,
      ),
  );

  check(
    "coordinates.valid",
    () =>
      validateCommandCoordinateContract({
        handedness: "right-handed",
        upAxis: "Y",
        lengthUnit: "mm",
        angleUnit: "rad",
      }).valid,
  );

  check(
    "coordinates.invalid",
    () =>
      !validateCommandCoordinateContract({
        handedness: "right-handed",
        upAxis: "Z",
        lengthUnit: "mm",
        angleUnit: "rad",
      }).valid,
  );

  check("execution.fail-closed", () => {
    const descriptor = createCommandDescriptor(
      createSelfCheckLineInput(),
    ).value;

    const readiness = evaluateCommandExecutionReadiness(descriptor, {
      workspaceId: "workspace-001",

      capabilities: {
        basicTools: true,
        sketchTools: true,
        commandExecution: true,
      },
    });

    return readiness.executable === false && readiness.ready === false;
  });

  check("restrictions.disabled", () => inspectCommandRestrictions().valid);

  const passed = checks.filter((result) => result.passed).length;

  const failed = checks.length - passed;

  return Object.freeze({
    version: COMMAND_TYPES_VERSION,
    phase: COMMAND_TYPES_PHASE,

    diagnosticType: "isolated-command-contract-self-checks",

    passed: failed === 0,

    summary: Object.freeze({
      total: checks.length,
      passed,
      failed,
    }),

    checks: Object.freeze(checks),

    executionEnabled: false,
    workspaceStateModified: false,
    integrationVerified: false,
  });
}

/* ==========================================================================
 * 47. Diagnostic formatting
 * ========================================================================== */

export function createCommandDiagnosticRows(report) {
  if (!Array.isArray(report?.checks)) {
    return EMPTY_ARRAY;
  }

  return Object.freeze(
    report.checks.map((check) =>
      Object.freeze({
        id: check.id,
        status: check.status,

        message: check.message ?? check.details?.message ?? "",
      }),
    ),
  );
}

export function serializeCommandDiagnosticReport(report, pretty = true) {
  const validation = validateCommandSerializablePayload(report);

  if (!validation.valid) {
    return null;
  }

  return JSON.stringify(report, null, pretty ? 2 : 0);
}

export function printCommandDiagnosticReport(report, logger = console) {
  if (!report || typeof logger?.log !== "function") {
    return false;
  }

  logger.log("JewelCAD Studio — Command Types Diagnostics");

  logger.log("Version:", COMMAND_TYPES_VERSION);

  logger.log("Summary:", report.summary ?? EMPTY_OBJECT);

  if (typeof logger.table === "function") {
    logger.table(createCommandDiagnosticRows(report));
  }

  return true;
}

/* ==========================================================================
 * 48. Centralized command types service
 * ========================================================================== */

export const commandTypesService = Object.freeze({
  version: COMMAND_TYPES_VERSION,
  phase: COMMAND_TYPES_PHASE,
  metadata: COMMAND_TYPES_METADATA,

  contractVersion: COMMAND_CONTRACT_VERSION,
  executionEnabled: COMMAND_EXECUTION_ENABLED,

  categories: COMMAND_CATEGORY,
  types: COMMAND_TYPE,
  statuses: COMMAND_STATUS,
  executionModes: COMMAND_EXECUTION_MODE,
  sources: COMMAND_SOURCE,
  priorities: COMMAND_PRIORITY,

  errors: COMMAND_ERROR_CODE,
  errorSeverities: COMMAND_ERROR_SEVERITY,

  cancellationReasons: COMMAND_CANCELLATION_REASON,

  transactionStatuses: COMMAND_TRANSACTION_STATUS,

  transactionPolicies: COMMAND_TRANSACTION_POLICY,

  historyActions: COMMAND_HISTORY_ACTION,

  historyStatuses: COMMAND_HISTORY_STATUS,

  undoStrategies: COMMAND_UNDO_STRATEGY,

  coordinateSpaces: COMMAND_COORDINATE_SPACE,

  capabilities: COMMAND_CAPABILITY,

  restrictedCapabilities: RESTRICTED_COMMAND_CAPABILITIES,

  fieldTypes: COMMAND_FIELD_TYPE,
  payloadContracts: COMMAND_PAYLOAD_CONTRACTS,
  definitions: COMMAND_DEFINITIONS,
  defaults: COMMAND_TYPES_DEFAULTS,

  isIdentifier: isCommandIdentifier,
  isKnownType: isKnownCommandType,
  isKnownStatus: isKnownCommandStatus,
  isTerminalStatus: isTerminalCommandStatus,

  isTransitionAllowed: isCommandStatusTransitionAllowed,

  getDefinition: getCommandDefinition,
  getDefinitions: getCommandDefinitions,
  getPayloadContract: getCommandPayloadContract,

  isUndoable: isUndoableCommand,
  isDestructive: isDestructiveCommand,
  isTransactional: isTransactionalCommand,

  validateSerializablePayload: validateCommandSerializablePayload,

  createImmutableValue: createImmutableCommandValue,

  validatePayload: validateCommandPayload,

  validateDescriptor: validateCommandDescriptor,

  createError: createCommandError,

  createMetadata: createCommandMetadata,

  createContext: createCommandContext,

  createDescriptor: createCommandDescriptor,

  createRequest: createCommandRequest,

  createResult: createCommandResult,

  createBlockedResult: createBlockedCommandResult,

  createCancellation: createCommandCancellation,

  createTransaction: createCommandTransaction,

  validatePatches: validateCommandPatches,

  createUndoDescriptor: createCommandUndoDescriptor,

  createRedoDescriptor: createCommandRedoDescriptor,

  createHistoryEntry: createCommandHistoryEntry,

  normalizeCapabilities: normalizeCommandCapabilities,

  getRequiredCapabilities: getCommandRequiredCapabilities,

  validateCapabilityRequirements: validateCommandCapabilityRequirements,

  evaluateExecutionReadiness: evaluateCommandExecutionReadiness,

  validateDefinitions: validateCommandDefinitions,

  inspectDependencyContracts: inspectCommandDependencyContracts,

  validateCoordinates: validateCommandCoordinateContract,

  inspectRestrictions: inspectCommandRestrictions,

  runDiagnostics: runCommandTypesDiagnostics,

  runSelfChecks: runCommandTypesSelfChecks,

  createDiagnosticRows: createCommandDiagnosticRows,

  serializeReport: serializeCommandDiagnosticReport,

  printReport: printCommandDiagnosticReport,
});

export default commandTypesService;

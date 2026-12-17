import * as basicToolsConfig from "../config/basicToolsConfig.js";
import * as basicToolsConstants from "../constants/basicToolsConstants.js";
import * as basicToolsUtils from "../utils/basicToolsUtils.js";
import * as commandTypes from "./commandTypes.js";

import {
  commandRegistry,
  COMMAND_REGISTRY_INITIALIZATION,
  COMMAND_REGISTRY_VERSION,
  inspectCommandRegistryDependencies,
  inspectCommandRegistryRestrictions,
} from "./commandRegistry.js";

/* ==========================================================================
 * JewelCAD Studio
 * Phase 5.1.6 — Centralized Command Validation Engine
 *
 * Responsibilities:
 * - Command descriptor and payload validation
 * - Registered command validation
 * - Request and context validation
 * - Read-only workspace snapshot validation
 * - Workspace revision validation
 * - Object reference validation
 * - Object locking validation
 * - Selection validation
 * - Permission validation
 * - Capability validation
 * - Resource budget validation
 * - Transaction validation
 * - Undo/redo compatibility validation
 * - Structured validation reports
 * - Dependency compatibility diagnostics
 * - Isolated self-checks
 *
 * Coordinate system: Right-handed Y-up
 * Length unit: Millimeters
 * Angle unit: Radians
 *
 * IMPORTANT:
 * This module validates command contracts only.
 * No command execution or live workspace mutation is permitted.
 * ========================================================================== */

/* ==========================================================================
 * 01. Module metadata
 * ========================================================================== */

export const COMMAND_VALIDATION_VERSION = "1.0.0";

export const COMMAND_VALIDATION_PHASE = "5.1.6";

export const COMMAND_VALIDATION_EXECUTION_ENABLED = false;

export const COMMAND_VALIDATION_METADATA = Object.freeze({
  application: "JewelCAD Studio",
  module: "commandValidation",
  version: COMMAND_VALIDATION_VERSION,
  phase: COMMAND_VALIDATION_PHASE,

  commandTypesVersion: commandTypes.COMMAND_TYPES_VERSION,

  commandRegistryVersion: COMMAND_REGISTRY_VERSION,

  contractVersion: commandTypes.COMMAND_CONTRACT_VERSION,

  coordinateSystem: "right-handed",
  upAxis: "Y",
  lengthUnit: "mm",
  angleUnit: "rad",

  executionEnabled: false,
  phase4TechnicalAcceptance: "pending",
  deferredPhase3Steps: 5,
});

/* ==========================================================================
 * 02. Validation statuses
 * ========================================================================== */

export const COMMAND_VALIDATION_STATUS = Object.freeze({
  VALID: "valid",
  INVALID: "invalid",
  BLOCKED: "blocked",
  UNVERIFIED: "unverified",
});

export const COMMAND_VALIDATION_SEVERITY = Object.freeze({
  ERROR: "error",
  WARNING: "warning",
  INFO: "info",
});

export const COMMAND_VALIDATION_MODE = Object.freeze({
  CONTRACT_ONLY: "contract-only",
  WORKSPACE_CONTEXT: "workspace-context",
  TRANSACTION: "transaction",
  HISTORY: "history",
});

/* ==========================================================================
 * 03. Validation categories
 * ========================================================================== */

export const COMMAND_VALIDATION_CATEGORY = Object.freeze({
  CONFIGURATION: "configuration",
  DESCRIPTOR: "descriptor",
  PAYLOAD: "payload",
  REQUEST: "request",
  CONTEXT: "context",
  WORKSPACE: "workspace",
  REVISION: "revision",
  OBJECT: "object",
  SELECTION: "selection",
  PERMISSION: "permission",
  CAPABILITY: "capability",
  RESOURCE: "resource",
  TRANSACTION: "transaction",
  HISTORY: "history",
  COMPATIBILITY: "compatibility",
  RESTRICTION: "restriction",
  INTEGRATION: "integration",
});

/* ==========================================================================
 * 04. Validation issue codes
 * ========================================================================== */

export const COMMAND_VALIDATION_CODE = Object.freeze({
  INVALID_INPUT: "INVALID_INPUT",
  INVALID_CONFIGURATION: "INVALID_CONFIGURATION",
  INVALID_DESCRIPTOR: "INVALID_DESCRIPTOR",
  INVALID_PAYLOAD: "INVALID_PAYLOAD",
  INVALID_REQUEST: "INVALID_REQUEST",
  INVALID_CONTEXT: "INVALID_CONTEXT",
  INVALID_WORKSPACE_SNAPSHOT: "INVALID_WORKSPACE_SNAPSHOT",

  UNKNOWN_COMMAND: "UNKNOWN_COMMAND",
  COMMAND_NOT_REGISTERED: "COMMAND_NOT_REGISTERED",
  COMMAND_DISABLED: "COMMAND_DISABLED",

  INVALID_IDENTIFIER: "INVALID_IDENTIFIER",
  INVALID_NUMBER: "INVALID_NUMBER",
  INVALID_VECTOR: "INVALID_VECTOR",
  INVALID_TRANSFORM: "INVALID_TRANSFORM",

  CONTRACT_VERSION_MISMATCH: "CONTRACT_VERSION_MISMATCH",

  WORKSPACE_ID_MISMATCH: "WORKSPACE_ID_MISMATCH",

  WORKSPACE_REVISION_MISMATCH: "WORKSPACE_REVISION_MISMATCH",

  OBJECT_NOT_FOUND: "OBJECT_NOT_FOUND",
  OBJECT_LOCKED: "OBJECT_LOCKED",
  DUPLICATE_OBJECT_ID: "DUPLICATE_OBJECT_ID",
  INVALID_OBJECT_REFERENCE: "INVALID_OBJECT_REFERENCE",

  INVALID_SELECTION: "INVALID_SELECTION",
  EMPTY_SELECTION: "EMPTY_SELECTION",
  STALE_SELECTION: "STALE_SELECTION",
  DUPLICATE_SELECTION: "DUPLICATE_SELECTION",
  ACTIVE_SELECTION_MISMATCH: "ACTIVE_SELECTION_MISMATCH",

  INVALID_PERMISSION: "INVALID_PERMISSION",
  PERMISSION_DENIED: "PERMISSION_DENIED",
  PERMISSION_UNVERIFIED: "PERMISSION_UNVERIFIED",

  CAPABILITY_UNAVAILABLE: "CAPABILITY_UNAVAILABLE",
  RESTRICTED_CAPABILITY: "RESTRICTED_CAPABILITY",

  NON_SERIALIZABLE_PAYLOAD: "NON_SERIALIZABLE_PAYLOAD",

  RESOURCE_BUDGET_EXCEEDED: "RESOURCE_BUDGET_EXCEEDED",

  INVALID_RESOURCE_BUDGET: "INVALID_RESOURCE_BUDGET",

  INVALID_TRANSACTION: "INVALID_TRANSACTION",
  DUPLICATE_COMMAND_ID: "DUPLICATE_COMMAND_ID",
  TRANSACTION_COMMAND_LIMIT: "TRANSACTION_COMMAND_LIMIT",
  TRANSACTION_COMMAND_UNSUPPORTED: "TRANSACTION_COMMAND_UNSUPPORTED",

  TRANSACTION_NESTING_UNSUPPORTED: "TRANSACTION_NESTING_UNSUPPORTED",

  TRANSACTION_CONFLICT: "TRANSACTION_CONFLICT",

  INVALID_HISTORY: "INVALID_HISTORY",
  HISTORY_ENTRY_NOT_FOUND: "HISTORY_ENTRY_NOT_FOUND",
  HISTORY_REVISION_MISMATCH: "HISTORY_REVISION_MISMATCH",
  UNDO_UNAVAILABLE: "UNDO_UNAVAILABLE",
  REDO_UNAVAILABLE: "REDO_UNAVAILABLE",

  DEPENDENCY_UNAVAILABLE: "DEPENDENCY_UNAVAILABLE",
  DEPENDENCY_CONTRACT_MISMATCH: "DEPENDENCY_CONTRACT_MISMATCH",

  SEMANTIC_VALIDATION_UNVERIFIED: "SEMANTIC_VALIDATION_UNVERIFIED",

  EXECUTION_DISABLED: "EXECUTION_DISABLED",
  INTERNAL_VALIDATION_ERROR: "INTERNAL_VALIDATION_ERROR",
});

/* ==========================================================================
 * 05. Permission contracts
 *
 * These are validation-layer permissions, not application RBAC roles.
 * Permission claims must eventually come from a trusted application adapter.
 * ========================================================================== */

export const COMMAND_VALIDATION_PERMISSION = Object.freeze({
  INSPECT: "command.inspect",
  SKETCH: "command.sketch",
  TRANSFORM: "command.transform",
  OBJECT_CREATE: "command.object.create",
  OBJECT_UPDATE: "command.object.update",
  OBJECT_DELETE: "command.object.delete",
  OBJECT_UNLOCK: "command.object.unlock",
  ARRAY: "command.array",
  CONSTRAINT: "command.constraint",
  WORKSPACE_RESET: "command.workspace.reset",
  HISTORY: "command.history",
  TRANSACTION: "command.transaction",
});

export const COMMAND_PERMISSION_BY_CATEGORY = Object.freeze({
  sketch: COMMAND_VALIDATION_PERMISSION.SKETCH,
  transform: COMMAND_VALIDATION_PERMISSION.TRANSFORM,
  array: COMMAND_VALIDATION_PERMISSION.ARRAY,
  constraint: COMMAND_VALIDATION_PERMISSION.CONSTRAINT,
  workspace: COMMAND_VALIDATION_PERMISSION.WORKSPACE_RESET,
  history: COMMAND_VALIDATION_PERMISSION.HISTORY,
  transaction: COMMAND_VALIDATION_PERMISSION.TRANSACTION,
});

/* ==========================================================================
 * 06. Validation defaults
 *
 * Local limits are conservative validation ceilings.
 * Existing upstream payload validation remains mandatory.
 * ========================================================================== */

export const COMMAND_VALIDATION_DEFAULTS = Object.freeze({
  maximumIssues: 250,
  maximumDepth: 32,
  maximumNodes: 50000,
  maximumPayloadBytes: 262144,
  maximumSnapshotBytes: 4194304,
  maximumWorkspaceObjects: 10000,
  maximumSelectedObjects: 1000,
  maximumTransactionCommands: 100,
  maximumHistoryEntries: 100,
  maximumIdentifierLength: 128,
  maximumStringLength: 65536,
  maximumArrayLength: 10000,
  maximumGeneratedObjects: 1000,

  requireWorkspaceRevision: true,
  requireExplicitPermissions: true,
  requireObjectExistence: true,
  requireUnlockedObjects: true,

  allowNestedTransactions: false,
  allowExecution: false,
});

const EMPTY_OBJECT = Object.freeze({});
const EMPTY_ARRAY = Object.freeze([]);

const FORBIDDEN_KEYS = Object.freeze(["__proto__", "prototype", "constructor"]);

const KNOWN_PERMISSIONS = Object.freeze(
  Object.values(COMMAND_VALIDATION_PERMISSION),
);

const KNOWN_CODES = Object.freeze(Object.values(COMMAND_VALIDATION_CODE));

const KNOWN_CATEGORIES = Object.freeze(
  Object.values(COMMAND_VALIDATION_CATEGORY),
);

const KNOWN_SEVERITIES = Object.freeze(
  Object.values(COMMAND_VALIDATION_SEVERITY),
);

const REQUIRED_COMMAND_TYPE_EXPORTS = Object.freeze([
  "getCommandDefinition",
  "isKnownCommandType",
  "isCommandIdentifier",
  "createCommandDescriptor",
  "validateCommandDescriptor",
  "validateCommandSerializablePayload",
  "normalizeCommandCapabilities",
  "validateCommandCapabilityRequirements",
  "evaluateCommandExecutionReadiness",
]);

const REQUIRED_REGISTRY_METHODS = Object.freeze([
  "get",
  "has",
  "getAll",
  "getAvailability",
  "getExecutableCommands",
  "validateDescriptorCompatibility",
  "validateIntegrity",
]);

/* ==========================================================================
 * 07. General-purpose safe helpers
 * ========================================================================== */

function isPlainObject(value) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function hasOwn(value, key) {
  return Object.prototype.hasOwnProperty.call(value, key);
}

function isSafeRevision(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

function isSafeIdentifier(value) {
  if (
    typeof value !== "string" ||
    value.length === 0 ||
    value.length > COMMAND_VALIDATION_DEFAULTS.maximumIdentifierLength ||
    FORBIDDEN_KEYS.includes(value)
  ) {
    return false;
  }

  if (typeof commandTypes.isCommandIdentifier !== "function") {
    return false;
  }

  try {
    return commandTypes.isCommandIdentifier(value) === true;
  } catch {
    return false;
  }
}

function isLocalIdentifier(value) {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= COMMAND_VALIDATION_DEFAULTS.maximumIdentifierLength &&
    /^[A-Za-z0-9][A-Za-z0-9._:-]*$/.test(value) &&
    !FORBIDDEN_KEYS.includes(value)
  );
}

function freezeSerializableValue(value) {
  if (value === null || typeof value !== "object") {
    return value;
  }

  if (Array.isArray(value)) {
    return Object.freeze(value.map(freezeSerializableValue));
  }

  return Object.freeze(
    Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        freezeSerializableValue(item),
      ]),
    ),
  );
}

function uniqueValues(values) {
  return Object.freeze(Array.from(new Set(values)));
}

function safeText(value, fallback) {
  return typeof value === "string" && value.trim().length > 0
    ? value.slice(0, 2048)
    : fallback;
}

/* ==========================================================================
 * 08. Structured validation issues
 * ========================================================================== */

export function createCommandValidationIssue({
  code = COMMAND_VALIDATION_CODE.INVALID_INPUT,
  category = COMMAND_VALIDATION_CATEGORY.PAYLOAD,
  severity = COMMAND_VALIDATION_SEVERITY.ERROR,
  path = "$",
  message = "Command validation failed.",
} = EMPTY_OBJECT) {
  return Object.freeze({
    code: KNOWN_CODES.includes(code)
      ? code
      : COMMAND_VALIDATION_CODE.INVALID_INPUT,

    category: KNOWN_CATEGORIES.includes(category)
      ? category
      : COMMAND_VALIDATION_CATEGORY.PAYLOAD,

    severity: KNOWN_SEVERITIES.includes(severity)
      ? severity
      : COMMAND_VALIDATION_SEVERITY.ERROR,

    path: safeText(path, "$"),

    message: safeText(message, "Command validation failed."),
  });
}

function issue(
  code,
  category,
  path,
  message,
  severity = COMMAND_VALIDATION_SEVERITY.ERROR,
) {
  return createCommandValidationIssue({
    code,
    category,
    path,
    message,
    severity,
  });
}

/* ==========================================================================
 * 09. Validation report factory
 * ========================================================================== */

export function createCommandValidationReport({
  mode = COMMAND_VALIDATION_MODE.CONTRACT_ONLY,
  commandType = null,
  issues = EMPTY_ARRAY,
  checks = EMPTY_ARRAY,
  complete = true,
  metadata = EMPTY_OBJECT,
} = EMPTY_OBJECT) {
  const errors = issues.filter((item) => item.severity === "error");

  const warnings = issues.filter((item) => item.severity === "warning");

  const information = issues.filter((item) => item.severity === "info");

  const valid = complete && errors.length === 0 && warnings.length === 0;

  const status =
    errors.length > 0
      ? COMMAND_VALIDATION_STATUS.INVALID
      : !complete || warnings.length > 0
        ? COMMAND_VALIDATION_STATUS.UNVERIFIED
        : COMMAND_VALIDATION_STATUS.VALID;

  return Object.freeze({
    version: COMMAND_VALIDATION_VERSION,
    phase: COMMAND_VALIDATION_PHASE,

    mode,
    commandType,
    status,
    valid,
    complete,

    executable: false,
    executionEnabled: false,

    executionStatus: COMMAND_VALIDATION_STATUS.BLOCKED,

    executionBlockReason: COMMAND_VALIDATION_CODE.EXECUTION_DISABLED,

    summary: Object.freeze({
      totalIssues: issues.length,
      errors: errors.length,
      warnings: warnings.length,
      information: information.length,
      totalChecks: checks.length,
    }),

    issues: Object.freeze([...issues]),
    checks: Object.freeze([...checks]),

    metadata: freezeSerializableValue(metadata),

    restrictions: Object.freeze({
      commandExecuted: false,
      workspaceStateModified: false,
      geometryEngineInitialized: false,
      geometryWorkerExecuted: false,
      backendRequestPerformed: false,
      phase4TechnicalAcceptance: "pending",
      deferredPhase3Steps: 5,
    }),
  });
}

/* ==========================================================================
 * 10. Bounded issue collector
 * ========================================================================== */

function createIssueCollector(
  maximumIssues = COMMAND_VALIDATION_DEFAULTS.maximumIssues,
) {
  const issues = [];
  let truncated = false;

  function add(value) {
    if (issues.length >= maximumIssues) {
      truncated = true;
      return;
    }

    issues.push(value);
  }

  function merge(values) {
    for (const value of values) {
      add(value);
    }
  }

  return Object.freeze({
    add,
    merge,

    getIssues: () => Object.freeze([...issues]),

    isComplete: () => !truncated,

    hasErrors: () => issues.some((value) => value.severity === "error"),
  });
}

/* ==========================================================================
 * 11. Serializable data inspection
 *
 * Rejects:
 * - Functions and symbols
 * - Undefined values
 * - Non-finite numbers
 * - Native class instances
 * - Accessor properties
 * - Sparse arrays
 * - Circular references
 * - Prototype-pollution keys
 * - Oversized data
 *
 * This is not a security sandbox for hostile JavaScript Proxy objects.
 * ========================================================================== */

export function inspectCommandValidationData(
  value,
  {
    maximumBytes = COMMAND_VALIDATION_DEFAULTS.maximumPayloadBytes,
  } = EMPTY_OBJECT,
) {
  const collector = createIssueCollector();

  const ancestors = new WeakSet();

  let visitedNodes = 0;
  let complete = true;
  let estimatedBytes = 0;

  const defaults = COMMAND_VALIDATION_DEFAULTS;

  function addError(code, path, message) {
    collector.add(
      issue(code, COMMAND_VALIDATION_CATEGORY.RESOURCE, path, message),
    );
  }

  function addBytes(amount, path) {
    estimatedBytes += amount;

    if (estimatedBytes > maximumBytes) {
      complete = false;

      addError(
        COMMAND_VALIDATION_CODE.RESOURCE_BUDGET_EXCEEDED,
        path,
        "Data exceeds the configured byte budget.",
      );

      return false;
    }

    return true;
  }

  function visit(item, path, depth) {
    if (!complete) {
      return;
    }

    visitedNodes += 1;

    if (visitedNodes > defaults.maximumNodes || depth > defaults.maximumDepth) {
      complete = false;

      addError(
        COMMAND_VALIDATION_CODE.RESOURCE_BUDGET_EXCEEDED,
        path,
        "Data exceeds traversal limits.",
      );

      return;
    }

    if (item === null) {
      addBytes(4, path);
      return;
    }

    const type = typeof item;

    if (type === "boolean") {
      addBytes(item ? 4 : 5, path);
      return;
    }

    if (type === "number") {
      if (!Number.isFinite(item)) {
        addError(
          COMMAND_VALIDATION_CODE.INVALID_NUMBER,
          path,
          "Numbers must be finite.",
        );

        return;
      }

      addBytes(String(item).length, path);
      return;
    }

    if (type === "string") {
      if (item.length > defaults.maximumStringLength) {
        addError(
          COMMAND_VALIDATION_CODE.RESOURCE_BUDGET_EXCEEDED,
          path,
          "String exceeds its length limit.",
        );

        return;
      }

      addBytes(new TextEncoder().encode(JSON.stringify(item)).byteLength, path);

      return;
    }

    if (type !== "object") {
      addError(
        COMMAND_VALIDATION_CODE.NON_SERIALIZABLE_PAYLOAD,
        path,
        `Unsupported value type: ${type}.`,
      );

      return;
    }

    if (ancestors.has(item)) {
      addError(
        COMMAND_VALIDATION_CODE.NON_SERIALIZABLE_PAYLOAD,
        path,
        "Circular references are not permitted.",
      );

      return;
    }

    const array = Array.isArray(item);

    if (!array && !isPlainObject(item)) {
      addError(
        COMMAND_VALIDATION_CODE.NON_SERIALIZABLE_PAYLOAD,
        path,
        "Only plain objects and arrays are permitted.",
      );

      return;
    }

    ancestors.add(item);

    try {
      const keys = Reflect.ownKeys(item);

      if (keys.length > defaults.maximumNodes) {
        complete = false;

        addError(
          COMMAND_VALIDATION_CODE.RESOURCE_BUDGET_EXCEEDED,
          path,
          "Object property limit exceeded.",
        );

        return;
      }

      if (!addBytes(2, path)) {
        return;
      }

      if (array) {
        if (item.length > defaults.maximumArrayLength) {
          complete = false;

          addError(
            COMMAND_VALIDATION_CODE.RESOURCE_BUDGET_EXCEEDED,
            path,
            "Array length limit exceeded.",
          );

          return;
        }

        for (const key of keys) {
          if (key === "length") {
            continue;
          }

          if (
            typeof key !== "string" ||
            !/^(0|[1-9]\d*)$/.test(key) ||
            Number(key) >= item.length
          ) {
            addError(
              COMMAND_VALIDATION_CODE.NON_SERIALIZABLE_PAYLOAD,
              path,
              "Unsupported array property.",
            );
          }
        }

        for (let index = 0; index < item.length && complete; index += 1) {
          const descriptor = Object.getOwnPropertyDescriptor(
            item,
            String(index),
          );

          const childPath = `${path}[${index}]`;

          if (
            !descriptor ||
            !hasOwn(descriptor, "value") ||
            !descriptor.enumerable
          ) {
            addError(
              COMMAND_VALIDATION_CODE.NON_SERIALIZABLE_PAYLOAD,
              childPath,
              "Sparse arrays and accessor values are not permitted.",
            );

            continue;
          }

          if (index > 0) {
            addBytes(1, childPath);
          }

          visit(descriptor.value, childPath, depth + 1);
        }

        return;
      }

      let propertyCount = 0;

      for (const key of keys) {
        if (!complete) {
          break;
        }

        if (typeof key !== "string" || FORBIDDEN_KEYS.includes(key)) {
          addError(
            COMMAND_VALIDATION_CODE.NON_SERIALIZABLE_PAYLOAD,
            path,
            "Unsupported object property.",
          );

          continue;
        }

        const descriptor = Object.getOwnPropertyDescriptor(item, key);

        const childPath = `${path}.${key}`;

        if (
          !descriptor ||
          !hasOwn(descriptor, "value") ||
          !descriptor.enumerable
        ) {
          addError(
            COMMAND_VALIDATION_CODE.NON_SERIALIZABLE_PAYLOAD,
            childPath,
            "Accessor and hidden properties are not permitted.",
          );

          continue;
        }

        const keyBytes = new TextEncoder().encode(
          JSON.stringify(key),
        ).byteLength;

        addBytes(keyBytes + 1 + (propertyCount > 0 ? 1 : 0), childPath);

        propertyCount += 1;

        visit(descriptor.value, childPath, depth + 1);
      }
    } finally {
      ancestors.delete(item);
    }
  }

  if (
    !Number.isSafeInteger(maximumBytes) ||
    maximumBytes <= 0 ||
    maximumBytes > defaults.maximumSnapshotBytes
  ) {
    addError(
      COMMAND_VALIDATION_CODE.INVALID_RESOURCE_BUDGET,
      "$",
      "Invalid maximum byte budget.",
    );

    complete = false;
  } else {
    try {
      visit(value, "$", 0);
    } catch {
      complete = false;

      addError(
        COMMAND_VALIDATION_CODE.NON_SERIALIZABLE_PAYLOAD,
        "$",
        "Data inspection could not be completed safely.",
      );
    }
  }

  const issues = collector.getIssues();

  complete = complete && collector.isComplete();

  return Object.freeze({
    valid: complete && issues.length === 0,

    complete,
    visitedNodes,
    estimatedBytes,
    maximumBytes,
    issues,
  });
}

/* ==========================================================================
 * 12. Immutable input preparation
 * ========================================================================== */

function prepareInput(
  value,
  maximumBytes = COMMAND_VALIDATION_DEFAULTS.maximumPayloadBytes,
) {
  const inspection = inspectCommandValidationData(value, {
    maximumBytes,
  });

  if (!inspection.valid) {
    return Object.freeze({
      ok: false,
      value: null,
      issues: inspection.issues,
    });
  }

  try {
    return Object.freeze({
      ok: true,

      value: freezeSerializableValue(value),

      issues: EMPTY_ARRAY,
    });
  } catch {
    return Object.freeze({
      ok: false,
      value: null,

      issues: Object.freeze([
        issue(
          COMMAND_VALIDATION_CODE.NON_SERIALIZABLE_PAYLOAD,
          COMMAND_VALIDATION_CATEGORY.PAYLOAD,
          "$",
          "Unable to create immutable validation input.",
        ),
      ]),
    });
  }
}

/* ==========================================================================
 * 13. Upstream validation adapter
 *
 * Unknown or incompatible result contracts fail closed.
 * ========================================================================== */

function invokeUpstreamValidator(validator, args, category, path) {
  if (typeof validator !== "function") {
    return Object.freeze({
      valid: false,

      issues: Object.freeze([
        issue(
          COMMAND_VALIDATION_CODE.DEPENDENCY_UNAVAILABLE,
          category,
          path,
          "Required upstream validator is unavailable.",
        ),
      ]),
    });
  }

  try {
    const result = validator(...args);

    if (!isPlainObject(result) || typeof result.valid !== "boolean") {
      return Object.freeze({
        valid: false,

        issues: Object.freeze([
          issue(
            COMMAND_VALIDATION_CODE.DEPENDENCY_CONTRACT_MISMATCH,
            category,
            path,
            "Unsupported upstream validation result.",
          ),
        ]),
      });
    }

    if (result.valid === true) {
      return Object.freeze({
        valid: true,
        issues: EMPTY_ARRAY,
      });
    }

    const upstreamIssues = Array.isArray(result.issues)
      ? result.issues.slice(0, COMMAND_VALIDATION_DEFAULTS.maximumIssues)
      : EMPTY_ARRAY;

    const normalizedIssues = upstreamIssues.map((item) =>
      issue(
        COMMAND_VALIDATION_CODE.INVALID_INPUT,
        category,

        typeof item?.path === "string"
          ? `${path}${item.path.replace(/^\$/, "")}`
          : path,

        safeText(item?.message, "Upstream validation rejected the input."),
      ),
    );

    if (normalizedIssues.length === 0) {
      normalizedIssues.push(
        issue(
          COMMAND_VALIDATION_CODE.INVALID_INPUT,
          category,
          path,
          "Upstream validation rejected the input.",
        ),
      );
    }

    return Object.freeze({
      valid: false,

      issues: Object.freeze(normalizedIssues),
    });
  } catch {
    return Object.freeze({
      valid: false,

      issues: Object.freeze([
        issue(
          COMMAND_VALIDATION_CODE.INTERNAL_VALIDATION_ERROR,
          category,
          path,
          "Upstream validator failed.",
        ),
      ]),
    });
  }
}

/* ==========================================================================
 * 14. Resource budget configuration
 * ========================================================================== */

export function normalizeCommandResourceBudget(input = EMPTY_OBJECT) {
  const prepared = prepareInput(input);

  const defaults = COMMAND_VALIDATION_DEFAULTS;

  const limits = {
    maximumPayloadBytes: defaults.maximumPayloadBytes,

    maximumWorkspaceObjects: defaults.maximumWorkspaceObjects,

    maximumSelectedObjects: defaults.maximumSelectedObjects,

    maximumTransactionCommands: defaults.maximumTransactionCommands,

    maximumHistoryEntries: defaults.maximumHistoryEntries,

    maximumGeneratedObjects: defaults.maximumGeneratedObjects,
  };

  const issues = [];

  if (!prepared.ok || !isPlainObject(prepared.value)) {
    return Object.freeze({
      valid: false,
      value: null,

      issues: Object.freeze([
        ...prepared.issues,

        issue(
          COMMAND_VALIDATION_CODE.INVALID_RESOURCE_BUDGET,
          COMMAND_VALIDATION_CATEGORY.RESOURCE,
          "$.budget",
          "Resource budget must be a plain object.",
        ),
      ]),
    });
  }

  for (const [key, value] of Object.entries(prepared.value)) {
    if (
      !hasOwn(limits, key) ||
      !Number.isSafeInteger(value) ||
      value <= 0 ||
      value > limits[key]
    ) {
      issues.push(
        issue(
          COMMAND_VALIDATION_CODE.INVALID_RESOURCE_BUDGET,
          COMMAND_VALIDATION_CATEGORY.RESOURCE,
          `$.budget.${key}`,
          "Resource limits may only reduce the configured ceiling.",
        ),
      );

      continue;
    }

    limits[key] = value;
  }

  return Object.freeze({
    valid: issues.length === 0,

    value: issues.length === 0 ? Object.freeze(limits) : null,

    issues: Object.freeze(issues),
  });
}

/* ==========================================================================
 * 15. Vector validation
 * ========================================================================== */

export function validateCommandVector(
  vector,
  { dimensions = 3, positiveOnly = false, path = "$.vector" } = EMPTY_OBJECT,
) {
  const prepared = prepareInput(vector);

  if (!prepared.ok) {
    return createCommandValidationReport({
      issues: prepared.issues,
    });
  }

  let values = null;

  if (Array.isArray(prepared.value)) {
    values = prepared.value;
  } else if (isPlainObject(prepared.value)) {
    const keys = dimensions === 2 ? ["x", "y"] : ["x", "y", "z"];

    if (
      Object.keys(prepared.value).length === dimensions &&
      keys.every((key) => hasOwn(prepared.value, key))
    ) {
      values = keys.map((key) => prepared.value[key]);
    }
  }

  const valid =
    [2, 3].includes(dimensions) &&
    Array.isArray(values) &&
    values.length === dimensions &&
    values.every(
      (value) => isFiniteNumber(value) && (!positiveOnly || value > 0),
    );

  return createCommandValidationReport({
    issues: valid
      ? EMPTY_ARRAY
      : [
          issue(
            COMMAND_VALIDATION_CODE.INVALID_VECTOR,
            COMMAND_VALIDATION_CATEGORY.PAYLOAD,
            path,
            "Vector contains invalid dimensions or numeric values.",
          ),
        ],
  });
}

/* ==========================================================================
 * 16. Transform validation
 * ========================================================================== */

export function validateCommandTransform(transform, path = "$.transform") {
  const prepared = prepareInput(transform);

  if (!prepared.ok || !isPlainObject(prepared.value)) {
    return createCommandValidationReport({
      issues: [
        ...prepared.issues,

        issue(
          COMMAND_VALIDATION_CODE.INVALID_TRANSFORM,
          COMMAND_VALIDATION_CATEGORY.PAYLOAD,
          path,
          "Transform must be a plain object.",
        ),
      ],
    });
  }

  const collector = createIssueCollector();

  for (const key of ["position", "rotation", "scale"]) {
    const report = validateCommandVector(prepared.value[key], {
      dimensions: 3,
      positiveOnly: key === "scale",
      path: `${path}.${key}`,
    });

    collector.merge(report.issues);
  }

  return createCommandValidationReport({
    issues: collector.getIssues(),
    complete: collector.isComplete(),
  });
}

/* ==========================================================================
 * 17. Command payload validation
 *
 * Descriptor schemas remain authoritative in commandTypes.js.
 * No independent replacement payload catalog is introduced.
 * ========================================================================== */

export function validateCommandPayload(descriptor, options = EMPTY_OBJECT) {
  const budget = normalizeCommandResourceBudget(options.budget ?? EMPTY_OBJECT);

  if (!budget.valid) {
    return createCommandValidationReport({
      issues: budget.issues,
    });
  }

  const prepared = prepareInput(descriptor, budget.value.maximumPayloadBytes);

  if (!prepared.ok || !isPlainObject(prepared.value)) {
    return createCommandValidationReport({
      issues: [
        ...prepared.issues,

        issue(
          COMMAND_VALIDATION_CODE.INVALID_DESCRIPTOR,
          COMMAND_VALIDATION_CATEGORY.DESCRIPTOR,
          "$",
          "Command descriptor must be a plain object.",
        ),
      ],
    });
  }

  const value = prepared.value;

  const collector = createIssueCollector();

  if (!isPlainObject(value.payload)) {
    collector.add(
      issue(
        COMMAND_VALIDATION_CODE.INVALID_PAYLOAD,
        COMMAND_VALIDATION_CATEGORY.PAYLOAD,
        "$.payload",
        "Command payload must be a plain object.",
      ),
    );
  } else {
    const serializable = invokeUpstreamValidator(
      commandTypes.validateCommandSerializablePayload,
      [value.payload],
      COMMAND_VALIDATION_CATEGORY.PAYLOAD,
      "$.payload",
    );

    collector.merge(serializable.issues);
  }

  const descriptorValidation = invokeUpstreamValidator(
    commandTypes.validateCommandDescriptor,
    [value],
    COMMAND_VALIDATION_CATEGORY.DESCRIPTOR,
    "$",
  );

  collector.merge(descriptorValidation.issues);

  return createCommandValidationReport({
    commandType: typeof value.type === "string" ? value.type : null,

    issues: collector.getIssues(),
    complete: collector.isComplete(),
  });
}

/* ==========================================================================
 * 18. Registered descriptor validation
 * ========================================================================== */

export function validateRegisteredCommand(descriptor, options = EMPTY_OBJECT) {
  const payloadReport = validateCommandPayload(descriptor, options);

  if (!payloadReport.valid) {
    return payloadReport;
  }

  const prepared = prepareInput(descriptor);

  if (!prepared.ok) {
    return createCommandValidationReport({
      issues: prepared.issues,
    });
  }

  const value = prepared.value;

  const collector = createIssueCollector();

  if (!COMMAND_REGISTRY_INITIALIZATION.initialized) {
    collector.add(
      issue(
        COMMAND_VALIDATION_CODE.DEPENDENCY_UNAVAILABLE,
        COMMAND_VALIDATION_CATEGORY.COMPATIBILITY,
        "$.registry",
        "Centralized command registry is unavailable.",
      ),
    );
  } else {
    const registration = commandRegistry.get(value.type);

    if (!registration) {
      collector.add(
        issue(
          COMMAND_VALIDATION_CODE.COMMAND_NOT_REGISTERED,
          COMMAND_VALIDATION_CATEGORY.DESCRIPTOR,
          "$.type",
          "Command is not registered.",
        ),
      );
    } else {
      if (!registration.enabled) {
        collector.add(
          issue(
            COMMAND_VALIDATION_CODE.COMMAND_DISABLED,
            COMMAND_VALIDATION_CATEGORY.DESCRIPTOR,
            "$.type",
            "Command registration is disabled.",
          ),
        );
      }

      if (value.contractVersion !== registration.contractVersion) {
        collector.add(
          issue(
            COMMAND_VALIDATION_CODE.CONTRACT_VERSION_MISMATCH,
            COMMAND_VALIDATION_CATEGORY.DESCRIPTOR,
            "$.contractVersion",
            "Command contract version does not match the registry.",
          ),
        );
      }

      const compatibility = invokeUpstreamValidator(
        commandRegistry.validateDescriptorCompatibility,
        [value],
        COMMAND_VALIDATION_CATEGORY.COMPATIBILITY,
        "$",
      );

      collector.merge(compatibility.issues);
    }
  }

  if (
    value.executionEnabled !== false ||
    value.executionMode !== commandTypes.COMMAND_EXECUTION_MODE?.CONTRACT_ONLY
  ) {
    collector.add(
      issue(
        COMMAND_VALIDATION_CODE.EXECUTION_DISABLED,
        COMMAND_VALIDATION_CATEGORY.RESTRICTION,
        "$.executionEnabled",
        "Only non-executable command descriptors are permitted.",
      ),
    );
  }

  return createCommandValidationReport({
    commandType: value.type,
    issues: collector.getIssues(),
    complete: collector.isComplete(),
  });
}

/* ==========================================================================
 * 19. Workspace snapshot contract
 *
 * Explicit adapter input:
 *
 * {
 *   workspaceId: string,
 *   revision: non-negative safe integer,
 *   objects: [
 *     {
 *       id: string,
 *       locked: boolean,
 *       visible: boolean,
 *       transform?: {
 *         position: [x, y, z],
 *         rotation: [x, y, z],
 *         scale: [x, y, z]
 *       }
 *     }
 *   ],
 *   selectedIds: string[],
 *   activeId: string | null,
 *   history?: {
 *     past: [],
 *     future: []
 *   }
 * }
 *
 * This is a proposed validation adapter contract.
 * It is not assumed to be the existing Zustand store shape.
 * ========================================================================== */

export function validateCommandWorkspaceSnapshot(
  snapshot,
  options = EMPTY_OBJECT,
) {
  const budget = normalizeCommandResourceBudget(options.budget ?? EMPTY_OBJECT);

  if (!budget.valid) {
    return createCommandValidationReport({
      mode: COMMAND_VALIDATION_MODE.WORKSPACE_CONTEXT,
      issues: budget.issues,
    });
  }

  const prepared = prepareInput(
    snapshot,
    COMMAND_VALIDATION_DEFAULTS.maximumSnapshotBytes,
  );

  const collector = createIssueCollector();

  if (!prepared.ok || !isPlainObject(prepared.value)) {
    return createCommandValidationReport({
      mode: COMMAND_VALIDATION_MODE.WORKSPACE_CONTEXT,

      issues: [
        ...prepared.issues,

        issue(
          COMMAND_VALIDATION_CODE.INVALID_WORKSPACE_SNAPSHOT,
          COMMAND_VALIDATION_CATEGORY.WORKSPACE,
          "$.workspace",
          "A serializable workspace snapshot is required.",
        ),
      ],
    });
  }

  const value = prepared.value;

  if (!isLocalIdentifier(value.workspaceId)) {
    collector.add(
      issue(
        COMMAND_VALIDATION_CODE.INVALID_IDENTIFIER,
        COMMAND_VALIDATION_CATEGORY.WORKSPACE,
        "$.workspace.workspaceId",
        "Invalid workspace identifier.",
      ),
    );
  }

  if (!isSafeRevision(value.revision)) {
    collector.add(
      issue(
        COMMAND_VALIDATION_CODE.INVALID_WORKSPACE_SNAPSHOT,
        COMMAND_VALIDATION_CATEGORY.REVISION,
        "$.workspace.revision",
        "Workspace revision must be a non-negative safe integer.",
      ),
    );
  }

  if (
    !Array.isArray(value.objects) ||
    value.objects.length > budget.value.maximumWorkspaceObjects
  ) {
    collector.add(
      issue(
        COMMAND_VALIDATION_CODE.RESOURCE_BUDGET_EXCEEDED,
        COMMAND_VALIDATION_CATEGORY.WORKSPACE,
        "$.workspace.objects",
        "Invalid or oversized workspace object collection.",
      ),
    );

    return createCommandValidationReport({
      mode: COMMAND_VALIDATION_MODE.WORKSPACE_CONTEXT,
      issues: collector.getIssues(),
      complete: collector.isComplete(),
    });
  }

  const objectIds = new Set();

  value.objects.forEach((object, index) => {
    const path = `$.workspace.objects[${index}]`;

    if (!isPlainObject(object) || !isLocalIdentifier(object.id)) {
      collector.add(
        issue(
          COMMAND_VALIDATION_CODE.INVALID_OBJECT_REFERENCE,
          COMMAND_VALIDATION_CATEGORY.OBJECT,
          path,
          "Invalid workspace object.",
        ),
      );

      return;
    }

    if (objectIds.has(object.id)) {
      collector.add(
        issue(
          COMMAND_VALIDATION_CODE.DUPLICATE_OBJECT_ID,
          COMMAND_VALIDATION_CATEGORY.OBJECT,
          `${path}.id`,
          "Duplicate workspace object identifier.",
        ),
      );
    }

    objectIds.add(object.id);

    if (
      typeof object.locked !== "boolean" ||
      typeof object.visible !== "boolean"
    ) {
      collector.add(
        issue(
          COMMAND_VALIDATION_CODE.INVALID_WORKSPACE_SNAPSHOT,
          COMMAND_VALIDATION_CATEGORY.OBJECT,
          path,
          "Object visibility and locking must be explicit booleans.",
        ),
      );
    }

    if (hasOwn(object, "transform")) {
      collector.merge(
        validateCommandTransform(object.transform, `${path}.transform`).issues,
      );
    }
  });

  const selection = validateSelectionAgainstIds(
    value.selectedIds,
    value.activeId,
    objectIds,
    budget.value.maximumSelectedObjects,
  );

  collector.merge(selection.issues);

  return createCommandValidationReport({
    mode: COMMAND_VALIDATION_MODE.WORKSPACE_CONTEXT,
    issues: collector.getIssues(),
    complete: collector.isComplete(),

    metadata: {
      objectCount: value.objects.length,

      selectionCount: Array.isArray(value.selectedIds)
        ? value.selectedIds.length
        : 0,
    },
  });
}

/* ==========================================================================
 * 20. Safe workspace snapshot factory
 * ========================================================================== */

export function createCommandWorkspaceSnapshot(input, options = EMPTY_OBJECT) {
  const prepared = prepareInput(
    input,
    COMMAND_VALIDATION_DEFAULTS.maximumSnapshotBytes,
  );

  if (!prepared.ok) {
    return Object.freeze({
      ok: false,
      value: null,

      report: createCommandValidationReport({
        mode: COMMAND_VALIDATION_MODE.WORKSPACE_CONTEXT,

        issues: prepared.issues,
      }),
    });
  }

  const report = validateCommandWorkspaceSnapshot(prepared.value, options);

  return Object.freeze({
    ok: report.valid,

    value: report.valid ? prepared.value : null,

    report,
  });
}

/* ==========================================================================
 * 21. Workspace revision validation
 * ========================================================================== */

export function validateCommandWorkspaceRevision(context, snapshot) {
  const collector = createIssueCollector();

  if (!isPlainObject(context) || !isPlainObject(snapshot)) {
    return createCommandValidationReport({
      issues: [
        issue(
          COMMAND_VALIDATION_CODE.INVALID_CONTEXT,
          COMMAND_VALIDATION_CATEGORY.CONTEXT,
          "$.context",
          "Context and workspace snapshot are required.",
        ),
      ],
    });
  }

  if (
    !isLocalIdentifier(context.workspaceId) ||
    context.workspaceId !== snapshot.workspaceId
  ) {
    collector.add(
      issue(
        COMMAND_VALIDATION_CODE.WORKSPACE_ID_MISMATCH,
        COMMAND_VALIDATION_CATEGORY.REVISION,
        "$.context.workspaceId",
        "Command belongs to a different workspace.",
      ),
    );
  }

  if (
    !isSafeRevision(context.expectedRevision) ||
    !isSafeRevision(snapshot.revision) ||
    context.expectedRevision !== snapshot.revision
  ) {
    collector.add(
      issue(
        COMMAND_VALIDATION_CODE.WORKSPACE_REVISION_MISMATCH,
        COMMAND_VALIDATION_CATEGORY.REVISION,
        "$.context.expectedRevision",
        "Command references a stale or invalid workspace revision.",
      ),
    );
  }

  return createCommandValidationReport({
    mode: COMMAND_VALIDATION_MODE.WORKSPACE_CONTEXT,
    issues: collector.getIssues(),
    complete: collector.isComplete(),
  });
}

/* ==========================================================================
 * 22. Selection validation
 * ========================================================================== */

function validateSelectionAgainstIds(
  selectedIds,
  activeId,
  objectIds,
  maximumSelectedObjects,
) {
  const collector = createIssueCollector();

  if (
    !Array.isArray(selectedIds) ||
    selectedIds.length > maximumSelectedObjects
  ) {
    return createCommandValidationReport({
      issues: [
        issue(
          COMMAND_VALIDATION_CODE.INVALID_SELECTION,
          COMMAND_VALIDATION_CATEGORY.SELECTION,
          "$.workspace.selectedIds",
          "Invalid or oversized selection collection.",
        ),
      ],
    });
  }

  const selected = new Set();

  selectedIds.forEach((id, index) => {
    const path = `$.workspace.selectedIds[${index}]`;

    if (!isLocalIdentifier(id)) {
      collector.add(
        issue(
          COMMAND_VALIDATION_CODE.INVALID_IDENTIFIER,
          COMMAND_VALIDATION_CATEGORY.SELECTION,
          path,
          "Invalid selected object identifier.",
        ),
      );

      return;
    }

    if (selected.has(id)) {
      collector.add(
        issue(
          COMMAND_VALIDATION_CODE.DUPLICATE_SELECTION,
          COMMAND_VALIDATION_CATEGORY.SELECTION,
          path,
          "Duplicate selected object.",
        ),
      );
    }

    if (!objectIds.has(id)) {
      collector.add(
        issue(
          COMMAND_VALIDATION_CODE.STALE_SELECTION,
          COMMAND_VALIDATION_CATEGORY.SELECTION,
          path,
          "Selected object no longer exists.",
        ),
      );
    }

    selected.add(id);
  });

  if (
    activeId !== null &&
    (!isLocalIdentifier(activeId) ||
      !selected.has(activeId) ||
      !objectIds.has(activeId))
  ) {
    collector.add(
      issue(
        COMMAND_VALIDATION_CODE.ACTIVE_SELECTION_MISMATCH,
        COMMAND_VALIDATION_CATEGORY.SELECTION,
        "$.workspace.activeId",
        "Active object must exist in the current selection.",
      ),
    );
  }

  return createCommandValidationReport({
    issues: collector.getIssues(),
    complete: collector.isComplete(),
  });
}

export function validateCommandSelection(
  snapshot,
  { requireSelection = false } = EMPTY_OBJECT,
) {
  const workspace = createCommandWorkspaceSnapshot(snapshot);

  if (!workspace.ok) {
    return workspace.report;
  }

  const selectedIds = workspace.value.selectedIds;

  if (requireSelection && selectedIds.length === 0) {
    return createCommandValidationReport({
      issues: [
        issue(
          COMMAND_VALIDATION_CODE.EMPTY_SELECTION,
          COMMAND_VALIDATION_CATEGORY.SELECTION,
          "$.workspace.selectedIds",
          "At least one selected object is required.",
        ),
      ],
    });
  }

  return createCommandValidationReport({
    metadata: {
      selectionCount: selectedIds.length,
    },
  });
}

/* ==========================================================================
 * 23. Explicit object-reference contracts
 *
 * Reference roles are supplied by a trusted command-specific adapter.
 * Arbitrary payload fields are not guessed to be object references.
 * ========================================================================== */

export const COMMAND_OBJECT_REFERENCE_ROLE = Object.freeze({
  READ: "read",
  MODIFY: "modify",
  DELETE: "delete",
  UNLOCK: "unlock",
  CREATE: "create",
});

const REFERENCE_ROLES = Object.freeze(
  Object.values(COMMAND_OBJECT_REFERENCE_ROLE),
);

export function validateCommandObjectReferences(references, snapshot) {
  const workspace = createCommandWorkspaceSnapshot(snapshot);

  if (!workspace.ok) {
    return workspace.report;
  }

  const prepared = prepareInput(references);

  if (!prepared.ok || !Array.isArray(prepared.value)) {
    return createCommandValidationReport({
      issues: [
        ...prepared.issues,

        issue(
          COMMAND_VALIDATION_CODE.INVALID_OBJECT_REFERENCE,
          COMMAND_VALIDATION_CATEGORY.OBJECT,
          "$.references",
          "Explicit object references are required.",
        ),
      ],
    });
  }

  const collector = createIssueCollector();

  const objectIndex = new Map(
    workspace.value.objects.map((object) => [object.id, object]),
  );

  const referenceIds = new Set();

  prepared.value.forEach((reference, index) => {
    const path = `$.references[${index}]`;

    if (
      !isPlainObject(reference) ||
      !isLocalIdentifier(reference.id) ||
      !REFERENCE_ROLES.includes(reference.role)
    ) {
      collector.add(
        issue(
          COMMAND_VALIDATION_CODE.INVALID_OBJECT_REFERENCE,
          COMMAND_VALIDATION_CATEGORY.OBJECT,
          path,
          "Invalid object reference contract.",
        ),
      );

      return;
    }

    if (referenceIds.has(reference.id)) {
      collector.add(
        issue(
          COMMAND_VALIDATION_CODE.DUPLICATE_OBJECT_ID,
          COMMAND_VALIDATION_CATEGORY.OBJECT,
          path,
          "Duplicate command object reference.",
        ),
      );
    }

    referenceIds.add(reference.id);

    const object = objectIndex.get(reference.id);

    if (reference.role === COMMAND_OBJECT_REFERENCE_ROLE.CREATE) {
      if (object) {
        collector.add(
          issue(
            COMMAND_VALIDATION_CODE.DUPLICATE_OBJECT_ID,
            COMMAND_VALIDATION_CATEGORY.OBJECT,
            path,
            "New object identifier already exists.",
          ),
        );
      }

      return;
    }

    if (!object) {
      collector.add(
        issue(
          COMMAND_VALIDATION_CODE.OBJECT_NOT_FOUND,
          COMMAND_VALIDATION_CATEGORY.OBJECT,
          path,
          "Referenced object does not exist.",
        ),
      );

      return;
    }

    const requiresUnlocked = [
      COMMAND_OBJECT_REFERENCE_ROLE.MODIFY,
      COMMAND_OBJECT_REFERENCE_ROLE.DELETE,
    ].includes(reference.role);

    if (requiresUnlocked && object.locked) {
      collector.add(
        issue(
          COMMAND_VALIDATION_CODE.OBJECT_LOCKED,
          COMMAND_VALIDATION_CATEGORY.OBJECT,
          path,
          "Locked objects cannot be modified or deleted.",
        ),
      );
    }
  });

  return createCommandValidationReport({
    issues: collector.getIssues(),
    complete: collector.isComplete(),

    metadata: {
      referenceCount: prepared.value.length,
    },
  });
}

/* ==========================================================================
 * 24. Permission normalization
 * ========================================================================== */

export function normalizeCommandPermissions(permissions) {
  const prepared = prepareInput(permissions);

  const collector = createIssueCollector();

  if (!prepared.ok || !isPlainObject(prepared.value)) {
    return Object.freeze({
      valid: false,
      permissions: EMPTY_OBJECT,

      issues: Object.freeze([
        ...prepared.issues,

        issue(
          COMMAND_VALIDATION_CODE.INVALID_PERMISSION,
          COMMAND_VALIDATION_CATEGORY.PERMISSION,
          "$.permissions",
          "Explicit permission claims are required.",
        ),
      ]),
    });
  }

  const normalized = Object.fromEntries(
    KNOWN_PERMISSIONS.map((permission) => [permission, false]),
  );

  for (const [key, value] of Object.entries(prepared.value)) {
    if (!KNOWN_PERMISSIONS.includes(key) || typeof value !== "boolean") {
      collector.add(
        issue(
          COMMAND_VALIDATION_CODE.INVALID_PERMISSION,
          COMMAND_VALIDATION_CATEGORY.PERMISSION,
          `$.permissions.${key}`,
          "Unknown or invalid permission claim.",
        ),
      );

      continue;
    }

    normalized[key] = value;
  }

  return Object.freeze({
    valid: !collector.hasErrors(),

    permissions: Object.freeze(normalized),

    issues: collector.getIssues(),
  });
}

/* ==========================================================================
 * 25. Command permission requirements
 * ========================================================================== */

export function getCommandRequiredPermissions(type) {
  const registration = commandRegistry.get(type);

  if (!registration) {
    return null;
  }

  const required = [COMMAND_VALIDATION_PERMISSION.INSPECT];

  if (registration.category === "object") {
    switch (type) {
      case commandTypes.COMMAND_TYPE?.OBJECT_CREATE:
      case commandTypes.COMMAND_TYPE?.OBJECT_DUPLICATE:
        required.push(COMMAND_VALIDATION_PERMISSION.OBJECT_CREATE);

        break;

      case commandTypes.COMMAND_TYPE?.OBJECT_DELETE:
        required.push(COMMAND_VALIDATION_PERMISSION.OBJECT_DELETE);

        break;

      case commandTypes.COMMAND_TYPE?.OBJECT_RENAME:
      case commandTypes.COMMAND_TYPE?.OBJECT_VISIBILITY:
        required.push(COMMAND_VALIDATION_PERMISSION.OBJECT_UPDATE);

        break;

      case commandTypes.COMMAND_TYPE?.OBJECT_LOCK:
        required.push(
          COMMAND_VALIDATION_PERMISSION.OBJECT_UPDATE,
          COMMAND_VALIDATION_PERMISSION.OBJECT_UNLOCK,
        );

        break;

      default:
        return null;
    }
  } else {
    const permission = COMMAND_PERMISSION_BY_CATEGORY[registration.category];

    if (!permission) {
      return null;
    }

    required.push(permission);
  }

  return uniqueValues(required);
}

/* ==========================================================================
 * 26. Permission validation
 * ========================================================================== */

export function validateCommandPermissions(
  type,
  permissions,
  references = EMPTY_ARRAY,
) {
  const normalized = normalizeCommandPermissions(permissions);

  const collector = createIssueCollector();

  collector.merge(normalized.issues);

  const required = getCommandRequiredPermissions(type);

  if (!required) {
    collector.add(
      issue(
        COMMAND_VALIDATION_CODE.PERMISSION_UNVERIFIED,
        COMMAND_VALIDATION_CATEGORY.PERMISSION,
        "$.permissions",
        "No verified permission mapping exists for this command.",
        COMMAND_VALIDATION_SEVERITY.WARNING,
      ),
    );

    return createCommandValidationReport({
      issues: collector.getIssues(),
      complete: false,
    });
  }

  const requirements = new Set(required);

  if (Array.isArray(references)) {
    for (const reference of references) {
      switch (reference?.role) {
        case COMMAND_OBJECT_REFERENCE_ROLE.CREATE:
          requirements.add(COMMAND_VALIDATION_PERMISSION.OBJECT_CREATE);

          break;

        case COMMAND_OBJECT_REFERENCE_ROLE.MODIFY:
          requirements.add(COMMAND_VALIDATION_PERMISSION.OBJECT_UPDATE);

          break;

        case COMMAND_OBJECT_REFERENCE_ROLE.DELETE:
          requirements.add(COMMAND_VALIDATION_PERMISSION.OBJECT_DELETE);

          break;

        case COMMAND_OBJECT_REFERENCE_ROLE.UNLOCK:
          requirements.add(COMMAND_VALIDATION_PERMISSION.OBJECT_UNLOCK);

          break;

        default:
          break;
      }
    }
  }

  for (const permission of requirements) {
    if (normalized.permissions[permission] !== true) {
      collector.add(
        issue(
          COMMAND_VALIDATION_CODE.PERMISSION_DENIED,
          COMMAND_VALIDATION_CATEGORY.PERMISSION,
          `$.permissions.${permission}`,
          "Required permission has not been granted.",
        ),
      );
    }
  }

  return createCommandValidationReport({
    commandType: type,
    issues: collector.getIssues(),
    complete: collector.isComplete(),

    metadata: {
      requiredPermissions: Array.from(requirements),

      permissionClaimsAuthenticated: false,
    },
  });
}

/* ==========================================================================
 * 27. Capability validation
 * ========================================================================== */

export function validateCommandCapabilities(type, capabilities = EMPTY_OBJECT) {
  const prepared = prepareInput(capabilities);

  const collector = createIssueCollector();

  if (!prepared.ok || !isPlainObject(prepared.value)) {
    return createCommandValidationReport({
      issues: [
        ...prepared.issues,

        issue(
          COMMAND_VALIDATION_CODE.INVALID_CONTEXT,
          COMMAND_VALIDATION_CATEGORY.CAPABILITY,
          "$.capabilities",
          "Invalid capability collection.",
        ),
      ],
    });
  }

  const knownCapabilities = Object.values(
    commandTypes.COMMAND_CAPABILITY ?? EMPTY_OBJECT,
  );

  for (const [key, value] of Object.entries(prepared.value)) {
    if (!knownCapabilities.includes(key) || typeof value !== "boolean") {
      collector.add(
        issue(
          COMMAND_VALIDATION_CODE.INVALID_CONTEXT,
          COMMAND_VALIDATION_CATEGORY.CAPABILITY,
          `$.capabilities.${key}`,
          "Unknown or invalid capability.",
        ),
      );
    }
  }

  if (collector.hasErrors()) {
    return createCommandValidationReport({
      issues: collector.getIssues(),
    });
  }

  try {
    const normalized = commandTypes.normalizeCommandCapabilities(
      prepared.value,
    );

    const requirements = commandTypes.validateCommandCapabilityRequirements(
      type,
      normalized,
    );

    if (
      !isPlainObject(requirements) ||
      !Array.isArray(requirements.required) ||
      !Array.isArray(requirements.missing) ||
      !Array.isArray(requirements.restricted)
    ) {
      throw new Error("Unsupported capability report.");
    }

    const executionCapability =
      commandTypes.COMMAND_CAPABILITY?.COMMAND_EXECUTION;

    const restrictedCapabilities = commandTypes.RESTRICTED_COMMAND_CAPABILITIES;

    if (
      typeof executionCapability !== "string" ||
      !Array.isArray(restrictedCapabilities)
    ) {
      throw new Error("Unsupported restricted capability contract.");
    }

    for (const capability of restrictedCapabilities) {
      if (normalized[capability] !== false) {
        collector.add(
          issue(
            COMMAND_VALIDATION_CODE.RESTRICTED_CAPABILITY,
            COMMAND_VALIDATION_CATEGORY.RESTRICTION,
            `$.capabilities.${capability}`,
            "Restricted capability must remain disabled.",
          ),
        );
      }

      if (
        prepared.value[capability] === true &&
        capability !== executionCapability
      ) {
        collector.add(
          issue(
            COMMAND_VALIDATION_CODE.RESTRICTED_CAPABILITY,
            COMMAND_VALIDATION_CATEGORY.CAPABILITY,
            `$.capabilities.${capability}`,
            "Restricted capability cannot be requested.",
          ),
        );
      }
    }

    for (const capability of uniqueValues([
      ...requirements.missing,
      ...requirements.restricted,
    ])) {
      if (capability === executionCapability) {
        continue;
      }

      collector.add(
        issue(
          COMMAND_VALIDATION_CODE.CAPABILITY_UNAVAILABLE,
          COMMAND_VALIDATION_CATEGORY.CAPABILITY,
          `$.capabilities.${capability}`,
          "Required non-execution capability is unavailable.",
        ),
      );
    }

    collector.add(
      issue(
        COMMAND_VALIDATION_CODE.EXECUTION_DISABLED,
        COMMAND_VALIDATION_CATEGORY.RESTRICTION,
        "$.execution",
        "Command execution remains disabled.",
        COMMAND_VALIDATION_SEVERITY.INFO,
      ),
    );
  } catch {
    collector.add(
      issue(
        COMMAND_VALIDATION_CODE.DEPENDENCY_CONTRACT_MISMATCH,
        COMMAND_VALIDATION_CATEGORY.COMPATIBILITY,
        "$.capabilities",
        "Capability validation contract is unavailable or incompatible.",
      ),
    );
  }

  return createCommandValidationReport({
    commandType: type,
    issues: collector.getIssues(),
    complete: collector.isComplete(),
  });
}

/* ==========================================================================
 * 28. Resource usage validation
 * ========================================================================== */

export function validateCommandResourceUsage(usage, budget = EMPTY_OBJECT) {
  const normalized = normalizeCommandResourceBudget(budget);

  if (!normalized.valid) {
    return createCommandValidationReport({
      issues: normalized.issues,
    });
  }

  const prepared = prepareInput(usage);

  if (!prepared.ok || !isPlainObject(prepared.value)) {
    return createCommandValidationReport({
      issues: [
        ...prepared.issues,

        issue(
          COMMAND_VALIDATION_CODE.INVALID_RESOURCE_BUDGET,
          COMMAND_VALIDATION_CATEGORY.RESOURCE,
          "$.usage",
          "Explicit resource usage is required.",
        ),
      ],
    });
  }

  const collector = createIssueCollector();

  const mappings = {
    payloadBytes: "maximumPayloadBytes",
    workspaceObjects: "maximumWorkspaceObjects",
    selectedObjects: "maximumSelectedObjects",
    transactionCommands: "maximumTransactionCommands",
    historyEntries: "maximumHistoryEntries",
    generatedObjects: "maximumGeneratedObjects",
  };

  for (const [key, value] of Object.entries(prepared.value)) {
    if (!hasOwn(mappings, key) || !Number.isSafeInteger(value) || value < 0) {
      collector.add(
        issue(
          COMMAND_VALIDATION_CODE.INVALID_RESOURCE_BUDGET,
          COMMAND_VALIDATION_CATEGORY.RESOURCE,
          `$.usage.${key}`,
          "Invalid resource usage value.",
        ),
      );

      continue;
    }

    if (value > normalized.value[mappings[key]]) {
      collector.add(
        issue(
          COMMAND_VALIDATION_CODE.RESOURCE_BUDGET_EXCEEDED,
          COMMAND_VALIDATION_CATEGORY.RESOURCE,
          `$.usage.${key}`,
          "Resource usage exceeds its configured limit.",
        ),
      );
    }
  }

  return createCommandValidationReport({
    issues: collector.getIssues(),
    complete: collector.isComplete(),
  });
}

/* ==========================================================================
 * 29. Command context validation
 *
 * Proposed read-only adapter context:
 *
 * {
 *   workspaceId: string,
 *   expectedRevision: number,
 *   permissions: {},
 *   capabilities: {}
 * }
 * ========================================================================== */

export function validateCommandContext(context, snapshot) {
  const prepared = prepareInput(context);

  const collector = createIssueCollector();

  if (!prepared.ok || !isPlainObject(prepared.value)) {
    return createCommandValidationReport({
      mode: COMMAND_VALIDATION_MODE.WORKSPACE_CONTEXT,

      issues: [
        ...prepared.issues,

        issue(
          COMMAND_VALIDATION_CODE.INVALID_CONTEXT,
          COMMAND_VALIDATION_CATEGORY.CONTEXT,
          "$.context",
          "Invalid command context.",
        ),
      ],
    });
  }

  const value = prepared.value;

  const workspace = createCommandWorkspaceSnapshot(snapshot);

  if (!workspace.ok) {
    return workspace.report;
  }

  collector.merge(
    validateCommandWorkspaceRevision(value, workspace.value).issues,
  );

  collector.merge(normalizeCommandPermissions(value.permissions).issues);

  if (!isPlainObject(value.capabilities)) {
    collector.add(
      issue(
        COMMAND_VALIDATION_CODE.INVALID_CONTEXT,
        COMMAND_VALIDATION_CATEGORY.CAPABILITY,
        "$.context.capabilities",
        "Explicit capability claims are required.",
      ),
    );
  }

  if (hasOwn(value, "executionEnabled") && value.executionEnabled !== false) {
    collector.add(
      issue(
        COMMAND_VALIDATION_CODE.EXECUTION_DISABLED,
        COMMAND_VALIDATION_CATEGORY.RESTRICTION,
        "$.context.executionEnabled",
        "Context cannot enable command execution.",
      ),
    );
  }

  return createCommandValidationReport({
    mode: COMMAND_VALIDATION_MODE.WORKSPACE_CONTEXT,
    issues: collector.getIssues(),
    complete: collector.isComplete(),
  });
}

/* ==========================================================================
 * 30. Command-specific semantic adapter
 *
 * Command schemas alone cannot establish complete semantic validity.
 *
 * A future command-specific adapter must derive:
 * - All affected object references
 * - Selection requirements
 * - Generated object estimates
 * - Additional geometric validation issues
 *
 * No adapter is automatically trusted or executed by this module.
 * ========================================================================== */

export function validateCommandSemanticEvidence(
  evidence,
  descriptor,
  snapshot,
) {
  const prepared = prepareInput(evidence);

  if (!prepared.ok || !isPlainObject(prepared.value)) {
    return createCommandValidationReport({
      complete: false,

      issues: [
        ...prepared.issues,

        issue(
          COMMAND_VALIDATION_CODE.SEMANTIC_VALIDATION_UNVERIFIED,
          COMMAND_VALIDATION_CATEGORY.COMPATIBILITY,
          "$.semanticEvidence",
          "Command-specific semantic evidence is unavailable.",
          COMMAND_VALIDATION_SEVERITY.WARNING,
        ),
      ],
    });
  }

  const value = prepared.value;

  const collector = createIssueCollector();

  if (
    value.commandId !== descriptor.id ||
    value.commandType !== descriptor.type ||
    value.workspaceRevision !== snapshot.revision
  ) {
    collector.add(
      issue(
        COMMAND_VALIDATION_CODE.INVALID_CONTEXT,
        COMMAND_VALIDATION_CATEGORY.COMPATIBILITY,
        "$.semanticEvidence",
        "Semantic evidence does not match the command or workspace revision.",
      ),
    );
  }

  if (
    !Array.isArray(value.references) ||
    typeof value.requireSelection !== "boolean" ||
    !Number.isSafeInteger(value.generatedObjects) ||
    value.generatedObjects < 0
  ) {
    collector.add(
      issue(
        COMMAND_VALIDATION_CODE.INVALID_INPUT,
        COMMAND_VALIDATION_CATEGORY.COMPATIBILITY,
        "$.semanticEvidence",
        "Semantic evidence contract is incomplete.",
      ),
    );
  }

  /*
   * Caller-supplied evidence cannot establish trusted semantic validity.
   * Keep this result unverified until an approved command adapter exists.
   */

  collector.add(
    issue(
      COMMAND_VALIDATION_CODE.SEMANTIC_VALIDATION_UNVERIFIED,
      COMMAND_VALIDATION_CATEGORY.COMPATIBILITY,
      "$.semanticEvidence",
      "Command-specific evidence has not been independently verified.",
      COMMAND_VALIDATION_SEVERITY.WARNING,
    ),
  );

  return createCommandValidationReport({
    commandType: descriptor.type,
    issues: collector.getIssues(),
    complete: false,
  });
}

/* ==========================================================================
 * 31. Centralized command request validation
 *
 * Proposed request envelope:
 *
 * {
 *   descriptor: canonical command descriptor,
 *   context: validation adapter context,
 *   semanticEvidence?: {
 *     commandId: string,
 *     commandType: string,
 *     workspaceRevision: number,
 *     references: [],
 *     requireSelection: boolean,
 *     generatedObjects: number
 *   }
 * }
 *
 * Request validation does not dispatch or execute a command.
 * ========================================================================== */

export function validateCommandRequest(
  request,
  snapshot,
  options = EMPTY_OBJECT,
) {
  const collector = createIssueCollector();

  const checks = [];

  let complete = true;

  function mergeReport(name, report) {
    collector.merge(report.issues);

    checks.push(
      Object.freeze({
        name,
        valid: report.valid,
        status: report.status,
      }),
    );

    if (!report.complete) {
      complete = false;
    }
  }

  const budget = normalizeCommandResourceBudget(options.budget ?? EMPTY_OBJECT);

  if (!budget.valid) {
    return createCommandValidationReport({
      issues: budget.issues,
    });
  }

  const prepared = prepareInput(request, budget.value.maximumPayloadBytes);

  if (!prepared.ok || !isPlainObject(prepared.value)) {
    return createCommandValidationReport({
      mode: COMMAND_VALIDATION_MODE.WORKSPACE_CONTEXT,

      issues: [
        ...prepared.issues,

        issue(
          COMMAND_VALIDATION_CODE.INVALID_REQUEST,
          COMMAND_VALIDATION_CATEGORY.REQUEST,
          "$.request",
          "Invalid command request.",
        ),
      ],
    });
  }

  const value = prepared.value;

  const allowedFields = ["descriptor", "context", "semanticEvidence"];

  for (const key of Object.keys(value)) {
    if (!allowedFields.includes(key)) {
      collector.add(
        issue(
          COMMAND_VALIDATION_CODE.INVALID_REQUEST,
          COMMAND_VALIDATION_CATEGORY.REQUEST,
          `$.request.${key}`,
          "Unsupported command request field.",
        ),
      );
    }
  }

  const descriptorReport = validateRegisteredCommand(value.descriptor, options);

  mergeReport("registered-descriptor", descriptorReport);

  const workspace = createCommandWorkspaceSnapshot(snapshot, options);

  mergeReport("workspace-snapshot", workspace.report);

  if (!descriptorReport.valid || !workspace.ok || collector.hasErrors()) {
    return createCommandValidationReport({
      mode: COMMAND_VALIDATION_MODE.WORKSPACE_CONTEXT,

      issues: collector.getIssues(),
      checks,

      complete: complete && collector.isComplete(),
    });
  }

  const descriptor = value.descriptor;
  const context = value.context;
  const workspaceSnapshot = workspace.value;

  const contextReport = validateCommandContext(context, workspaceSnapshot);

  mergeReport("command-context", contextReport);

  if (!contextReport.valid) {
    return createCommandValidationReport({
      mode: COMMAND_VALIDATION_MODE.WORKSPACE_CONTEXT,
      commandType: descriptor.type,
      issues: collector.getIssues(),
      checks,

      complete: complete && collector.isComplete(),
    });
  }

  const evidence = value.semanticEvidence ?? null;

  const semanticReport = validateCommandSemanticEvidence(
    evidence,
    descriptor,
    workspaceSnapshot,
  );

  mergeReport("command-semantic-evidence", semanticReport);

  const references = Array.isArray(evidence?.references)
    ? evidence.references
    : EMPTY_ARRAY;

  mergeReport(
    "object-references",

    validateCommandObjectReferences(references, workspaceSnapshot),
  );

  mergeReport(
    "selection",

    validateCommandSelection(workspaceSnapshot, {
      requireSelection: evidence?.requireSelection === true,
    }),
  );

  mergeReport(
    "permissions",

    validateCommandPermissions(
      descriptor.type,
      context.permissions,
      references,
    ),
  );

  mergeReport(
    "capabilities",

    validateCommandCapabilities(descriptor.type, context.capabilities),
  );

  const usage = {
    workspaceObjects: workspaceSnapshot.objects.length,

    selectedObjects: workspaceSnapshot.selectedIds.length,
  };

  if (
    Number.isSafeInteger(evidence?.generatedObjects) &&
    evidence.generatedObjects >= 0
  ) {
    usage.generatedObjects = evidence.generatedObjects;

    usage.workspaceObjects += evidence.generatedObjects;
  }

  mergeReport(
    "resource-budget",

    validateCommandResourceUsage(usage, options.budget ?? EMPTY_OBJECT),
  );

  collector.add(
    issue(
      COMMAND_VALIDATION_CODE.EXECUTION_DISABLED,
      COMMAND_VALIDATION_CATEGORY.RESTRICTION,
      "$.execution",
      "Validation does not authorize command execution.",
      COMMAND_VALIDATION_SEVERITY.INFO,
    ),
  );

  return createCommandValidationReport({
    mode: COMMAND_VALIDATION_MODE.WORKSPACE_CONTEXT,
    commandType: descriptor.type,

    issues: collector.getIssues(),
    checks,

    complete: complete && collector.isComplete(),

    metadata: {
      workspaceId: workspaceSnapshot.workspaceId,

      workspaceRevision: workspaceSnapshot.revision,

      commandId: descriptor.id,

      permissionClaimsAuthenticated: false,
      liveWorkspaceRevisionVerified: false,
      semanticAdapterVerified: false,
    },
  });
}

/* ==========================================================================
 * 32. Transaction validation
 *
 * Transactions are inspected against one immutable baseline.
 * Sequential state simulation and atomic execution remain disabled.
 * ========================================================================== */

export function validateCommandTransaction(
  transaction,
  snapshot,
  options = EMPTY_OBJECT,
) {
  const collector = createIssueCollector();

  const budget = normalizeCommandResourceBudget(options.budget ?? EMPTY_OBJECT);

  if (!budget.valid) {
    return createCommandValidationReport({
      mode: COMMAND_VALIDATION_MODE.TRANSACTION,
      issues: budget.issues,
    });
  }

  const prepared = prepareInput(transaction, budget.value.maximumPayloadBytes);

  if (!prepared.ok || !isPlainObject(prepared.value)) {
    return createCommandValidationReport({
      mode: COMMAND_VALIDATION_MODE.TRANSACTION,

      issues: [
        ...prepared.issues,

        issue(
          COMMAND_VALIDATION_CODE.INVALID_TRANSACTION,
          COMMAND_VALIDATION_CATEGORY.TRANSACTION,
          "$.transaction",
          "Invalid transaction descriptor.",
        ),
      ],
    });
  }

  const value = prepared.value;

  const workspace = createCommandWorkspaceSnapshot(snapshot, options);

  if (!workspace.ok) {
    return workspace.report;
  }

  if (!isLocalIdentifier(value.id)) {
    collector.add(
      issue(
        COMMAND_VALIDATION_CODE.INVALID_IDENTIFIER,
        COMMAND_VALIDATION_CATEGORY.TRANSACTION,
        "$.transaction.id",
        "Invalid transaction identifier.",
      ),
    );
  }

  if (
    value.workspaceId !== workspace.value.workspaceId ||
    value.expectedRevision !== workspace.value.revision
  ) {
    collector.add(
      issue(
        COMMAND_VALIDATION_CODE.WORKSPACE_REVISION_MISMATCH,
        COMMAND_VALIDATION_CATEGORY.TRANSACTION,
        "$.transaction.expectedRevision",
        "Transaction workspace or revision is inconsistent.",
      ),
    );
  }

  if (
    !Array.isArray(value.requests) ||
    value.requests.length === 0 ||
    value.requests.length > budget.value.maximumTransactionCommands
  ) {
    collector.add(
      issue(
        COMMAND_VALIDATION_CODE.TRANSACTION_COMMAND_LIMIT,
        COMMAND_VALIDATION_CATEGORY.TRANSACTION,
        "$.transaction.requests",
        "Invalid transaction command collection.",
      ),
    );

    return createCommandValidationReport({
      mode: COMMAND_VALIDATION_MODE.TRANSACTION,
      issues: collector.getIssues(),
      complete: collector.isComplete(),
    });
  }

  const commandIds = new Set();
  const mutatedObjectIds = new Set();
  const checks = [];

  let generatedObjects = 0;

  value.requests.forEach((request, index) => {
    const path = `$.transaction.requests[${index}]`;

    const descriptor = request?.descriptor;

    if (!isPlainObject(descriptor) || !isSafeIdentifier(descriptor.id)) {
      collector.add(
        issue(
          COMMAND_VALIDATION_CODE.INVALID_DESCRIPTOR,
          COMMAND_VALIDATION_CATEGORY.TRANSACTION,
          path,
          "Invalid transaction command descriptor.",
        ),
      );

      return;
    }

    if (commandIds.has(descriptor.id)) {
      collector.add(
        issue(
          COMMAND_VALIDATION_CODE.DUPLICATE_COMMAND_ID,
          COMMAND_VALIDATION_CATEGORY.TRANSACTION,
          `${path}.descriptor.id`,
          "Duplicate command identifier in transaction.",
        ),
      );
    }

    commandIds.add(descriptor.id);

    const registration = commandRegistry.get(descriptor.type);

    if (!registration) {
      collector.add(
        issue(
          COMMAND_VALIDATION_CODE.COMMAND_NOT_REGISTERED,
          COMMAND_VALIDATION_CATEGORY.TRANSACTION,
          path,
          "Transaction contains an unregistered command.",
        ),
      );

      return;
    }

    if (registration.category === "transaction") {
      collector.add(
        issue(
          COMMAND_VALIDATION_CODE.TRANSACTION_NESTING_UNSUPPORTED,
          COMMAND_VALIDATION_CATEGORY.TRANSACTION,
          path,
          "Nested transactions are not supported.",
        ),
      );

      return;
    }

    if (
      registration.category === "history" ||
      registration.definition.transactional !== true
    ) {
      collector.add(
        issue(
          COMMAND_VALIDATION_CODE.TRANSACTION_COMMAND_UNSUPPORTED,
          COMMAND_VALIDATION_CATEGORY.TRANSACTION,
          path,
          "Command is incompatible with transaction contracts.",
        ),
      );

      return;
    }

    if (
      request.context?.permissions?.[
        COMMAND_VALIDATION_PERMISSION.TRANSACTION
      ] !== true
    ) {
      collector.add(
        issue(
          COMMAND_VALIDATION_CODE.PERMISSION_DENIED,
          COMMAND_VALIDATION_CATEGORY.PERMISSION,
          `${path}.context.permissions`,
          "Transaction permission is required.",
        ),
      );
    }

    const report = validateCommandRequest(request, workspace.value, options);

    checks.push(
      Object.freeze({
        commandId: descriptor.id,
        commandType: descriptor.type,
        valid: report.valid,
        status: report.status,
      }),
    );

    collector.merge(
      report.issues.map((item) =>
        createCommandValidationIssue({
          ...item,

          path: `${path}${item.path.replace(/^\$/, "")}`,
        }),
      ),
    );

    const evidence = request.semanticEvidence;

    if (
      Number.isSafeInteger(evidence?.generatedObjects) &&
      evidence.generatedObjects >= 0
    ) {
      generatedObjects += evidence.generatedObjects;
    }

    if (Array.isArray(evidence?.references)) {
      for (const reference of evidence.references) {
        if (
          !isPlainObject(reference) ||
          reference.role === COMMAND_OBJECT_REFERENCE_ROLE.READ
        ) {
          continue;
        }

        if (mutatedObjectIds.has(reference.id)) {
          collector.add(
            issue(
              COMMAND_VALIDATION_CODE.TRANSACTION_CONFLICT,
              COMMAND_VALIDATION_CATEGORY.TRANSACTION,
              path,
              "Multiple commands affect the same object without verified sequential simulation.",
            ),
          );
        }

        mutatedObjectIds.add(reference.id);
      }
    }
  });

  collector.merge(
    validateCommandResourceUsage(
      {
        transactionCommands: value.requests.length,

        generatedObjects,

        workspaceObjects: workspace.value.objects.length + generatedObjects,
      },
      options.budget ?? EMPTY_OBJECT,
    ).issues,
  );

  collector.add(
    issue(
      COMMAND_VALIDATION_CODE.SEMANTIC_VALIDATION_UNVERIFIED,
      COMMAND_VALIDATION_CATEGORY.TRANSACTION,
      "$.transaction",
      "Sequential transaction effects and atomic rollback have not been verified.",
      COMMAND_VALIDATION_SEVERITY.WARNING,
    ),
  );

  return createCommandValidationReport({
    mode: COMMAND_VALIDATION_MODE.TRANSACTION,

    issues: collector.getIssues(),
    checks,

    complete: false,

    metadata: {
      transactionId: value.id ?? null,

      commandCount: value.requests.length,

      generatedObjects,

      atomicExecutionEnabled: false,
      sequentialSimulationPerformed: false,
      rollbackPerformed: false,
    },
  });
}

/* ==========================================================================
 * 33. History contract validation
 *
 * Proposed history adapter entry:
 *
 * {
 *   id: string,
 *   commandType: string,
 *   beforeRevision: number,
 *   afterRevision: number,
 *   undoable: boolean
 * }
 *
 * History arrays use the last item as the stack top.
 * ========================================================================== */

export function validateCommandHistory(history, options = EMPTY_OBJECT) {
  const budget = normalizeCommandResourceBudget(options.budget ?? EMPTY_OBJECT);

  if (!budget.valid) {
    return createCommandValidationReport({
      mode: COMMAND_VALIDATION_MODE.HISTORY,
      issues: budget.issues,
    });
  }

  const prepared = prepareInput(
    history,
    COMMAND_VALIDATION_DEFAULTS.maximumSnapshotBytes,
  );

  const collector = createIssueCollector();

  if (
    !prepared.ok ||
    !isPlainObject(prepared.value) ||
    !Array.isArray(prepared.value.past) ||
    !Array.isArray(prepared.value.future)
  ) {
    return createCommandValidationReport({
      mode: COMMAND_VALIDATION_MODE.HISTORY,

      issues: [
        ...prepared.issues,

        issue(
          COMMAND_VALIDATION_CODE.INVALID_HISTORY,
          COMMAND_VALIDATION_CATEGORY.HISTORY,
          "$.history",
          "Invalid undo/redo history contract.",
        ),
      ],
    });
  }

  const value = prepared.value;

  const total = value.past.length + value.future.length;

  if (total > budget.value.maximumHistoryEntries) {
    collector.add(
      issue(
        COMMAND_VALIDATION_CODE.RESOURCE_BUDGET_EXCEEDED,
        COMMAND_VALIDATION_CATEGORY.HISTORY,
        "$.history",
        "History entry limit exceeded.",
      ),
    );
  }

  const entryIds = new Set();

  for (const stackName of ["past", "future"]) {
    value[stackName].forEach((entry, index) => {
      const path = `$.history.${stackName}[${index}]`;

      if (
        !isPlainObject(entry) ||
        !isLocalIdentifier(entry.id) ||
        !isSafeRevision(entry.beforeRevision) ||
        !isSafeRevision(entry.afterRevision) ||
        entry.afterRevision <= entry.beforeRevision ||
        typeof entry.undoable !== "boolean"
      ) {
        collector.add(
          issue(
            COMMAND_VALIDATION_CODE.INVALID_HISTORY,
            COMMAND_VALIDATION_CATEGORY.HISTORY,
            path,
            "Invalid command history entry.",
          ),
        );

        return;
      }

      if (entryIds.has(entry.id)) {
        collector.add(
          issue(
            COMMAND_VALIDATION_CODE.DUPLICATE_COMMAND_ID,
            COMMAND_VALIDATION_CATEGORY.HISTORY,
            path,
            "Duplicate history entry identifier.",
          ),
        );
      }

      entryIds.add(entry.id);

      const registration = commandRegistry.get(entry.commandType);

      if (
        !registration ||
        registration.definition.undoable !== entry.undoable
      ) {
        collector.add(
          issue(
            COMMAND_VALIDATION_CODE.INVALID_HISTORY,
            COMMAND_VALIDATION_CATEGORY.HISTORY,
            path,
            "History entry is incompatible with its command definition.",
          ),
        );
      }
    });
  }

  return createCommandValidationReport({
    mode: COMMAND_VALIDATION_MODE.HISTORY,

    issues: collector.getIssues(),
    complete: collector.isComplete(),

    metadata: {
      pastCount: value.past.length,
      futureCount: value.future.length,
      totalEntries: total,
    },
  });
}

/* ==========================================================================
 * 34. Undo/redo compatibility validation
 * ========================================================================== */

export function validateCommandUndoRedo(
  request,
  snapshot,
  options = EMPTY_OBJECT,
) {
  const prepared = prepareInput(request);

  const collector = createIssueCollector();

  if (!prepared.ok || !isPlainObject(prepared.value)) {
    return createCommandValidationReport({
      mode: COMMAND_VALIDATION_MODE.HISTORY,

      issues: [
        ...prepared.issues,

        issue(
          COMMAND_VALIDATION_CODE.INVALID_REQUEST,
          COMMAND_VALIDATION_CATEGORY.HISTORY,
          "$.request",
          "Invalid undo/redo request.",
        ),
      ],
    });
  }

  const value = prepared.value;

  const workspace = createCommandWorkspaceSnapshot(snapshot, options);

  if (!workspace.ok) {
    return workspace.report;
  }

  const history = workspace.value.history;

  const historyReport = validateCommandHistory(history, options);

  if (!historyReport.valid) {
    return historyReport;
  }

  if (!["undo", "redo"].includes(value.operation)) {
    collector.add(
      issue(
        COMMAND_VALIDATION_CODE.INVALID_REQUEST,
        COMMAND_VALIDATION_CATEGORY.HISTORY,
        "$.request.operation",
        "Unsupported history operation.",
      ),
    );
  }

  if (
    value.workspaceId !== workspace.value.workspaceId ||
    value.expectedRevision !== workspace.value.revision
  ) {
    collector.add(
      issue(
        COMMAND_VALIDATION_CODE.HISTORY_REVISION_MISMATCH,
        COMMAND_VALIDATION_CATEGORY.HISTORY,
        "$.request.expectedRevision",
        "Undo/redo request references a stale workspace revision.",
      ),
    );
  }

  const permissions = normalizeCommandPermissions(value.permissions);

  collector.merge(permissions.issues);

  if (permissions.permissions[COMMAND_VALIDATION_PERMISSION.HISTORY] !== true) {
    collector.add(
      issue(
        COMMAND_VALIDATION_CODE.PERMISSION_DENIED,
        COMMAND_VALIDATION_CATEGORY.PERMISSION,
        "$.request.permissions",
        "History permission is required.",
      ),
    );
  }

  const stack = value.operation === "undo" ? history.past : history.future;

  const entry = stack.length > 0 ? stack[stack.length - 1] : null;

  if (!entry) {
    collector.add(
      issue(
        value.operation === "undo"
          ? COMMAND_VALIDATION_CODE.UNDO_UNAVAILABLE
          : COMMAND_VALIDATION_CODE.REDO_UNAVAILABLE,

        COMMAND_VALIDATION_CATEGORY.HISTORY,
        "$.history",
        "No compatible history entry is available.",
      ),
    );
  } else {
    if (value.entryId !== entry.id || entry.undoable !== true) {
      collector.add(
        issue(
          COMMAND_VALIDATION_CODE.HISTORY_ENTRY_NOT_FOUND,
          COMMAND_VALIDATION_CATEGORY.HISTORY,
          "$.request.entryId",
          "Requested history entry is not the current compatible stack entry.",
        ),
      );
    }
  }

  collector.add(
    issue(
      COMMAND_VALIDATION_CODE.SEMANTIC_VALIDATION_UNVERIFIED,
      COMMAND_VALIDATION_CATEGORY.HISTORY,
      "$.history",
      "Inverse operations, history lineage and restoration semantics remain unverified.",
      COMMAND_VALIDATION_SEVERITY.WARNING,
    ),
  );

  return createCommandValidationReport({
    mode: COMMAND_VALIDATION_MODE.HISTORY,

    issues: collector.getIssues(),
    complete: false,

    metadata: {
      operation: value.operation ?? null,

      entryId: entry?.id ?? null,

      undoExecuted: false,
      redoExecuted: false,
    },
  });
}

/* ==========================================================================
 * 35. Dependency compatibility inspection
 * ========================================================================== */

export function inspectCommandValidationDependencies() {
  const missingCommandTypesExports = REQUIRED_COMMAND_TYPE_EXPORTS.filter(
    (name) => typeof commandTypes[name] !== "function",
  );

  const missingRegistryMethods = REQUIRED_REGISTRY_METHODS.filter(
    (name) => typeof commandRegistry[name] !== "function",
  );

  const namespaces = [
    {
      module: "basicToolsConfig.js",

      exports: Object.keys(basicToolsConfig).sort(),
    },

    {
      module: "basicToolsConstants.js",

      exports: Object.keys(basicToolsConstants).sort(),
    },

    {
      module: "basicToolsUtils.js",

      exports: Object.keys(basicToolsUtils).sort(),
    },

    {
      module: "commandTypes.js",

      exports: Object.keys(commandTypes).sort(),
    },
  ];

  let upstream = null;

  try {
    upstream = inspectCommandRegistryDependencies();
  } catch {
    upstream = null;
  }

  const compatible =
    missingCommandTypesExports.length === 0 &&
    missingRegistryMethods.length === 0 &&
    COMMAND_REGISTRY_INITIALIZATION.initialized &&
    upstream !== null;

  return freezeSerializableValue({
    compatible,

    missingCommandTypesExports,
    missingRegistryMethods,
    namespaces,

    commandTypesVersion: commandTypes.COMMAND_TYPES_VERSION ?? null,

    commandRegistryVersion: COMMAND_REGISTRY_VERSION,

    upstreamRegistryInspectionAvailable: upstream !== null,

    directCommandTypesReuse: true,
    directCommandRegistryReuse: true,

    upstreamConfigSemanticReuseVerified: false,
    upstreamConstantsSemanticReuseVerified: false,
    upstreamUtilitiesSemanticReuseVerified: false,

    workspaceAdapterVerified: false,
    applicationIntegrationVerified: false,

    status: compatible ? "unverified" : "failed",
  });
}

/* ==========================================================================
 * 36. Restriction inspection
 * ========================================================================== */

export function inspectCommandValidationRestrictions() {
  let registryRestrictionsValid = false;

  try {
    registryRestrictionsValid =
      inspectCommandRegistryRestrictions().valid === true;
  } catch {
    registryRestrictionsValid = false;
  }

  const executionDisabled =
    COMMAND_VALIDATION_EXECUTION_ENABLED === false &&
    commandTypes.COMMAND_EXECUTION_ENABLED === false &&
    commandRegistry.executionEnabled === false &&
    commandRegistry.getExecutableCommands().length === 0;

  return Object.freeze({
    valid: executionDisabled && registryRestrictionsValid,

    executionDisabled,
    registryRestrictionsValid,

    commandExecutionEnabled: false,
    workspaceMutationEnabled: false,
    transactionExecutionEnabled: false,
    historyExecutionEnabled: false,

    geometryEngineInitialized: false,
    geometryWorkerExecuted: false,

    projectPersistenceEnabled: false,
    backendIntegrationEnabled: false,

    phase4TechnicalAcceptance: "pending",
    deferredPhase3Steps: 5,

    applicationWideRestrictionsVerified: false,
  });
}

/* ==========================================================================
 * 37. Diagnostic report helpers
 * ========================================================================== */

function createDiagnosticCheck(id, category, status, message) {
  return Object.freeze({
    id,
    category,
    status,
    passed: status === "passed",
    message,
  });
}

function createDiagnosticReport(checks, diagnosticType) {
  const passed = checks.filter((check) => check.status === "passed").length;

  const failed = checks.filter((check) => check.status === "failed").length;

  const unverified = checks.filter(
    (check) => check.status === "unverified",
  ).length;

  return Object.freeze({
    version: COMMAND_VALIDATION_VERSION,
    phase: COMMAND_VALIDATION_PHASE,
    diagnosticType,

    status: failed > 0 ? "failed" : unverified > 0 ? "unverified" : "passed",

    passed: checks.length > 0 && passed === checks.length,

    summary: Object.freeze({
      total: checks.length,
      passed,
      failed,
      unverified,
    }),

    checks: Object.freeze([...checks]),

    executionEnabled: false,
    integrationVerified: false,
    phase4TechnicalAcceptance: "pending",
    deferredPhase3Steps: 5,
  });
}

/* ==========================================================================
 * 38. Complete compatibility diagnostics
 * ========================================================================== */

export function runCommandValidationDiagnostics() {
  const checks = [];

  const dependencies = inspectCommandValidationDependencies();

  const restrictions = inspectCommandValidationRestrictions();

  checks.push(
    createDiagnosticCheck(
      "validation.dependencies",
      COMMAND_VALIDATION_CATEGORY.COMPATIBILITY,

      dependencies.compatible ? "passed" : "failed",

      "Required upstream exports and registry methods.",
    ),
  );

  checks.push(
    createDiagnosticCheck(
      "validation.restrictions",
      COMMAND_VALIDATION_CATEGORY.RESTRICTION,

      restrictions.valid ? "passed" : "failed",

      "Command execution restrictions.",
    ),
  );

  checks.push(
    createDiagnosticCheck(
      "validation.registry-integrity",
      COMMAND_VALIDATION_CATEGORY.COMPATIBILITY,

      commandRegistry.validateIntegrity().valid ? "passed" : "failed",

      "Centralized command registry integrity.",
    ),
  );

  const unverifiedChecks = [
    [
      "validation.config-reuse",
      "Upstream configuration semantics require source verification.",
    ],

    [
      "validation.constants-reuse",
      "Upstream constant mappings require source verification.",
    ],

    [
      "validation.utilities-reuse",
      "Direct utility reuse requires confirmed utility signatures.",
    ],

    [
      "validation.workspace-adapter",
      "Live workspace snapshot adapter remains unverified.",
    ],

    [
      "validation.semantic-adapters",
      "Command-specific semantic adapters are not implemented.",
    ],

    [
      "validation.permission-authority",
      "Trusted permission and application RBAC integration is pending.",
    ],

    [
      "validation.transaction-simulation",
      "Sequential transaction simulation and rollback remain disabled.",
    ],

    [
      "validation.history-lineage",
      "Undo/redo restoration and history lineage remain unverified.",
    ],

    ["validation.phase4", "Phase 4 technical acceptance remains pending."],

    ["validation.phase3", "Five Phase 3 steps remain deferred."],
  ];

  for (const [id, message] of unverifiedChecks) {
    checks.push(
      createDiagnosticCheck(
        id,
        COMMAND_VALIDATION_CATEGORY.INTEGRATION,
        "unverified",
        message,
      ),
    );
  }

  return createDiagnosticReport(checks, "command-validation-compatibility");
}

/* ==========================================================================
 * 39. Isolated workspace fixtures
 * ========================================================================== */

function createWorkspaceFixture(overrides = EMPTY_OBJECT) {
  return {
    workspaceId: "workspace-fixture",
    revision: 10,

    objects: [
      {
        id: "object-001",
        locked: false,
        visible: true,

        transform: {
          position: [0, 0, 0],
          rotation: [0, 0, 0],
          scale: [1, 1, 1],
        },
      },

      {
        id: "object-002",
        locked: true,
        visible: true,
      },
    ],

    selectedIds: ["object-001"],
    activeId: "object-001",

    history: {
      past: [],
      future: [],
    },

    ...overrides,
  };
}

function createPermissionFixture() {
  return Object.fromEntries(
    KNOWN_PERMISSIONS.map((permission) => [permission, true]),
  );
}

function createLineDescriptorFixture() {
  const result = commandRegistry.createDescriptor({
    id: "fixture-command-line-001",

    type: commandTypes.COMMAND_TYPE?.SKETCH_LINE,

    payload: {
      planeId: "plane-xz",
      start: [0, 0],
      end: [10, 5],
    },
  });

  if (!result.ok) {
    throw new Error("Canonical line descriptor fixture could not be created.");
  }

  return result.value;
}

function createContextFixture() {
  const capabilities = Object.fromEntries(
    Object.values(commandTypes.COMMAND_CAPABILITY ?? EMPTY_OBJECT).map(
      (capability) => [
        capability,
        !(commandTypes.RESTRICTED_COMMAND_CAPABILITIES ?? EMPTY_ARRAY).includes(
          capability,
        ),
      ],
    ),
  );

  return {
    workspaceId: "workspace-fixture",
    expectedRevision: 10,

    permissions: createPermissionFixture(),

    capabilities,
  };
}

function containsIssue(report, code) {
  return report.issues.some((item) => item.code === code);
}

/* ==========================================================================
 * 40. Isolated self-check runner
 *
 * No live workspace store is imported or mutated.
 * ========================================================================== */

export function runCommandValidationSelfChecks() {
  const checks = [];

  function check(id, category, callback) {
    try {
      const passed = callback() === true;

      checks.push(
        createDiagnosticCheck(
          id,
          category,
          passed ? "passed" : "failed",

          passed
            ? "Isolated validation check passed."
            : "Isolated validation check failed.",
        ),
      );
    } catch (error) {
      checks.push(
        createDiagnosticCheck(
          id,
          category,
          "failed",

          error instanceof Error
            ? error.message
            : "Unexpected validation error.",
        ),
      );
    }
  }

  const category = COMMAND_VALIDATION_CATEGORY;

  /* Serializable payload checks */

  check(
    "data.valid-object",
    category.PAYLOAD,
    () =>
      inspectCommandValidationData({
        id: "fixture",
        values: [1, 2, 3],
      }).valid,
  );

  check(
    "data.nan-rejected",
    category.PAYLOAD,
    () =>
      !inspectCommandValidationData({
        value: NaN,
      }).valid,
  );

  check(
    "data.infinity-rejected",
    category.PAYLOAD,
    () =>
      !inspectCommandValidationData({
        value: Infinity,
      }).valid,
  );

  check(
    "data.function-rejected",
    category.PAYLOAD,
    () =>
      !inspectCommandValidationData({
        handler: () => true,
      }).valid,
  );

  check(
    "data.undefined-rejected",
    category.PAYLOAD,
    () =>
      !inspectCommandValidationData({
        value: undefined,
      }).valid,
  );

  check(
    "data.bigint-rejected",
    category.PAYLOAD,
    () =>
      !inspectCommandValidationData({
        value: 1n,
      }).valid,
  );

  check(
    "data.native-object-rejected",
    category.PAYLOAD,
    () => !inspectCommandValidationData(new Date()).valid,
  );

  check("data.circular-reference", category.PAYLOAD, () => {
    const fixture = {};

    fixture.self = fixture;

    return !inspectCommandValidationData(fixture).valid;
  });

  check("data.accessor-not-invoked", category.PAYLOAD, () => {
    let invoked = false;

    const fixture = Object.defineProperty({}, "value", {
      enumerable: true,

      get() {
        invoked = true;
        return 10;
      },
    });

    return !inspectCommandValidationData(fixture).valid && invoked === false;
  });

  check(
    "data.sparse-array-rejected",
    category.PAYLOAD,
    () => !inspectCommandValidationData(new Array(3)).valid,
  );

  check(
    "data.prototype-key-rejected",
    category.PAYLOAD,
    () =>
      !inspectCommandValidationData(JSON.parse('{"__proto__":{"unsafe":true}}'))
        .valid,
  );

  check(
    "data.byte-budget",
    category.RESOURCE,
    () =>
      !inspectCommandValidationData(
        {
          value: "1234567890",
        },
        {
          maximumBytes: 5,
        },
      ).valid,
  );

  /* Numeric and transform checks */

  check(
    "vector.valid",
    category.PAYLOAD,
    () => validateCommandVector([1, 2, 3]).valid,
  );

  check(
    "vector.invalid-dimensions",
    category.PAYLOAD,
    () => !validateCommandVector([1, 2]).valid,
  );

  check(
    "vector.negative-scale",
    category.PAYLOAD,
    () =>
      !validateCommandVector([-1, 1, 1], {
        positiveOnly: true,
      }).valid,
  );

  check(
    "transform.valid",
    category.PAYLOAD,
    () =>
      validateCommandTransform({
        position: [0, 0, 0],
        rotation: [0, Math.PI, 0],
        scale: [1, 1, 1],
      }).valid,
  );

  check(
    "transform.zero-scale",
    category.PAYLOAD,
    () =>
      !validateCommandTransform({
        position: [0, 0, 0],
        rotation: [0, 0, 0],
        scale: [0, 1, 1],
      }).valid,
  );

  /* Resource budget checks */

  check(
    "budget.defaults",
    category.RESOURCE,
    () => normalizeCommandResourceBudget().valid,
  );

  check(
    "budget.reduced-limit",
    category.RESOURCE,
    () =>
      normalizeCommandResourceBudget({
        maximumWorkspaceObjects: 100,
      }).valid,
  );

  check(
    "budget.increase-rejected",
    category.RESOURCE,
    () =>
      !normalizeCommandResourceBudget({
        maximumWorkspaceObjects: 1000000,
      }).valid,
  );

  check(
    "budget.unknown-field",
    category.RESOURCE,
    () =>
      !normalizeCommandResourceBudget({
        allowExecution: true,
      }).valid,
  );

  check(
    "budget.usage-exceeded",
    category.RESOURCE,
    () =>
      !validateCommandResourceUsage(
        {
          generatedObjects: 101,
        },
        {
          maximumGeneratedObjects: 100,
        },
      ).valid,
  );

  /* Workspace checks */

  check(
    "workspace.valid",
    category.WORKSPACE,
    () => validateCommandWorkspaceSnapshot(createWorkspaceFixture()).valid,
  );

  check("workspace.immutable-snapshot", category.WORKSPACE, () => {
    const source = createWorkspaceFixture();

    const result = createCommandWorkspaceSnapshot(source);

    return (
      result.ok &&
      result.value !== source &&
      Object.isFrozen(result.value) &&
      Object.isFrozen(result.value.objects) &&
      Object.isFrozen(result.value.objects[0]) &&
      !Object.isFrozen(source)
    );
  });

  check(
    "workspace.duplicate-object",
    category.OBJECT,
    () =>
      !validateCommandWorkspaceSnapshot(
        createWorkspaceFixture({
          objects: [
            {
              id: "duplicate",
              locked: false,
              visible: true,
            },

            {
              id: "duplicate",
              locked: false,
              visible: true,
            },
          ],

          selectedIds: [],
          activeId: null,
        }),
      ).valid,
  );

  check(
    "workspace.invalid-revision",
    category.REVISION,
    () =>
      !validateCommandWorkspaceSnapshot(
        createWorkspaceFixture({
          revision: -1,
        }),
      ).valid,
  );

  check("workspace.stale-revision", category.REVISION, () =>
    containsIssue(
      validateCommandWorkspaceRevision(
        {
          workspaceId: "workspace-fixture",
          expectedRevision: 9,
        },

        createWorkspaceFixture(),
      ),

      COMMAND_VALIDATION_CODE.WORKSPACE_REVISION_MISMATCH,
    ),
  );

  check(
    "workspace.id-mismatch",
    category.REVISION,
    () =>
      !validateCommandWorkspaceRevision(
        {
          workspaceId: "different-workspace",
          expectedRevision: 10,
        },

        createWorkspaceFixture(),
      ).valid,
  );

  /* Selection checks */

  check(
    "selection.valid",
    category.SELECTION,
    () => validateCommandSelection(createWorkspaceFixture()).valid,
  );

  check(
    "selection.duplicate",
    category.SELECTION,
    () =>
      !validateCommandSelection(
        createWorkspaceFixture({
          selectedIds: ["object-001", "object-001"],
        }),
      ).valid,
  );

  check(
    "selection.stale",
    category.SELECTION,
    () =>
      !validateCommandSelection(
        createWorkspaceFixture({
          selectedIds: ["missing-object"],

          activeId: "missing-object",
        }),
      ).valid,
  );

  check(
    "selection.active-mismatch",
    category.SELECTION,
    () =>
      !validateCommandSelection(
        createWorkspaceFixture({
          activeId: "object-002",
        }),
      ).valid,
  );

  check(
    "selection.required",
    category.SELECTION,
    () =>
      !validateCommandSelection(
        createWorkspaceFixture({
          selectedIds: [],
          activeId: null,
        }),

        {
          requireSelection: true,
        },
      ).valid,
  );

  /* Object reference checks */

  check(
    "objects.existing-unlocked",
    category.OBJECT,
    () =>
      validateCommandObjectReferences(
        [
          {
            id: "object-001",
            role: "modify",
          },
        ],

        createWorkspaceFixture(),
      ).valid,
  );

  check("objects.missing", category.OBJECT, () =>
    containsIssue(
      validateCommandObjectReferences(
        [
          {
            id: "missing-object",
            role: "modify",
          },
        ],

        createWorkspaceFixture(),
      ),

      COMMAND_VALIDATION_CODE.OBJECT_NOT_FOUND,
    ),
  );

  check("objects.locked", category.OBJECT, () =>
    containsIssue(
      validateCommandObjectReferences(
        [
          {
            id: "object-002",
            role: "modify",
          },
        ],

        createWorkspaceFixture(),
      ),

      COMMAND_VALIDATION_CODE.OBJECT_LOCKED,
    ),
  );

  check(
    "objects.locked-read",
    category.OBJECT,
    () =>
      validateCommandObjectReferences(
        [
          {
            id: "object-002",
            role: "read",
          },
        ],

        createWorkspaceFixture(),
      ).valid,
  );

  check(
    "objects.create-duplicate",
    category.OBJECT,
    () =>
      !validateCommandObjectReferences(
        [
          {
            id: "object-001",
            role: "create",
          },
        ],

        createWorkspaceFixture(),
      ).valid,
  );

  /* Permission checks */

  check("permissions.default-deny", category.PERMISSION, () => {
    const normalized = normalizeCommandPermissions({});

    return (
      normalized.valid &&
      Object.values(normalized.permissions).every((value) => value === false)
    );
  });

  check(
    "permissions.unknown-rejected",
    category.PERMISSION,
    () =>
      !normalizeCommandPermissions({
        administrator: true,
      }).valid,
  );

  check(
    "permissions.invalid-boolean",
    category.PERMISSION,
    () =>
      !normalizeCommandPermissions({
        "command.inspect": "true",
      }).valid,
  );

  check(
    "permissions.sketch-allowed",
    category.PERMISSION,
    () =>
      validateCommandPermissions(
        commandTypes.COMMAND_TYPE.SKETCH_LINE,

        createPermissionFixture(),
      ).valid,
  );

  check(
    "permissions.sketch-denied",
    category.PERMISSION,
    () =>
      !validateCommandPermissions(
        commandTypes.COMMAND_TYPE.SKETCH_LINE,

        {},
      ).valid,
  );

  /* Registered descriptor checks */

  check(
    "descriptor.canonical",
    category.DESCRIPTOR,
    () => validateRegisteredCommand(createLineDescriptorFixture()).valid,
  );

  check(
    "descriptor.invalid-version",
    category.DESCRIPTOR,
    () =>
      !validateRegisteredCommand({
        ...createLineDescriptorFixture(),

        contractVersion: 999,
      }).valid,
  );

  check(
    "descriptor.execution-rejected",
    category.RESTRICTION,
    () =>
      !validateRegisteredCommand({
        ...createLineDescriptorFixture(),

        executionEnabled: true,
      }).valid,
  );

  /* Context checks */

  check(
    "context.valid",
    category.CONTEXT,
    () =>
      validateCommandContext(createContextFixture(), createWorkspaceFixture())
        .valid,
  );

  check(
    "context.stale",
    category.CONTEXT,
    () =>
      !validateCommandContext(
        {
          ...createContextFixture(),
          expectedRevision: 5,
        },

        createWorkspaceFixture(),
      ).valid,
  );

  /* Request checks */

  check("request.unverified-semantics", category.REQUEST, () => {
    const descriptor = createLineDescriptorFixture();

    const report = validateCommandRequest(
      {
        descriptor,

        context: createContextFixture(),
      },

      createWorkspaceFixture(),
    );

    return (
      !report.valid &&
      !report.executable &&
      containsIssue(
        report,
        COMMAND_VALIDATION_CODE.SEMANTIC_VALIDATION_UNVERIFIED,
      )
    );
  });

  check("request.execution-disabled", category.RESTRICTION, () => {
    const report = validateCommandRequest(
      {
        descriptor: createLineDescriptorFixture(),

        context: createContextFixture(),
      },

      createWorkspaceFixture(),
    );

    return (
      report.executionEnabled === false &&
      report.executable === false &&
      report.executionStatus === "blocked"
    );
  });

  check("request.workspace-not-mutated", category.WORKSPACE, () => {
    const snapshot = createWorkspaceFixture();

    const before = JSON.stringify(snapshot);

    validateCommandRequest(
      {
        descriptor: createLineDescriptorFixture(),

        context: createContextFixture(),
      },

      snapshot,
    );

    return JSON.stringify(snapshot) === before;
  });

  /* Transaction checks */

  check(
    "transaction.empty-rejected",
    category.TRANSACTION,
    () =>
      !validateCommandTransaction(
        {
          id: "transaction-001",
          workspaceId: "workspace-fixture",
          expectedRevision: 10,
          requests: [],
        },

        createWorkspaceFixture(),
      ).valid,
  );

  check("transaction.duplicate-command-id", category.TRANSACTION, () => {
    const request = {
      descriptor: createLineDescriptorFixture(),

      context: createContextFixture(),
    };

    const report = validateCommandTransaction(
      {
        id: "transaction-001",
        workspaceId: "workspace-fixture",
        expectedRevision: 10,

        requests: [request, request],
      },

      createWorkspaceFixture(),
    );

    return containsIssue(report, COMMAND_VALIDATION_CODE.DUPLICATE_COMMAND_ID);
  });

  check(
    "transaction.execution-disabled",
    category.TRANSACTION,
    () =>
      validateCommandTransaction(
        {
          id: "transaction-001",
          workspaceId: "workspace-fixture",
          expectedRevision: 10,

          requests: [
            {
              descriptor: createLineDescriptorFixture(),

              context: createContextFixture(),
            },
          ],
        },

        createWorkspaceFixture(),
      ).executable === false,
  );

  /* History checks */

  check(
    "history.empty-valid",
    category.HISTORY,
    () =>
      validateCommandHistory({
        past: [],
        future: [],
      }).valid,
  );

  check(
    "history.invalid-stack",
    category.HISTORY,
    () =>
      !validateCommandHistory({
        past: null,
        future: [],
      }).valid,
  );

  check("history.undo-unavailable", category.HISTORY, () =>
    containsIssue(
      validateCommandUndoRedo(
        {
          operation: "undo",
          entryId: "history-001",
          workspaceId: "workspace-fixture",
          expectedRevision: 10,

          permissions: createPermissionFixture(),
        },

        createWorkspaceFixture(),
      ),

      COMMAND_VALIDATION_CODE.UNDO_UNAVAILABLE,
    ),
  );

  check("history.redo-unavailable", category.HISTORY, () =>
    containsIssue(
      validateCommandUndoRedo(
        {
          operation: "redo",
          entryId: "history-001",
          workspaceId: "workspace-fixture",
          expectedRevision: 10,

          permissions: createPermissionFixture(),
        },

        createWorkspaceFixture(),
      ),

      COMMAND_VALIDATION_CODE.REDO_UNAVAILABLE,
    ),
  );

  /* Compatibility and restriction checks */

  check(
    "compatibility.required-exports",
    category.COMPATIBILITY,
    () => inspectCommandValidationDependencies().compatible,
  );

  check(
    "restrictions.execution-disabled",
    category.RESTRICTION,
    () => inspectCommandValidationRestrictions().valid,
  );

  check("report.immutable", category.COMPATIBILITY, () => {
    const report = createCommandValidationReport();

    return (
      Object.isFrozen(report) &&
      Object.isFrozen(report.issues) &&
      Object.isFrozen(report.summary) &&
      report.executable === false
    );
  });

  return createDiagnosticReport(
    checks,
    "isolated-command-validation-self-checks",
  );
}

/* ==========================================================================
 * 41. Validation report filtering
 * ========================================================================== */

export function filterCommandValidationIssues(
  report,
  { category = null, severity = null, code = null } = EMPTY_OBJECT,
) {
  if (!Array.isArray(report?.issues)) {
    return EMPTY_ARRAY;
  }

  return Object.freeze(
    report.issues.filter(
      (item) =>
        (category === null || item.category === category) &&
        (severity === null || item.severity === severity) &&
        (code === null || item.code === code),
    ),
  );
}

/* ==========================================================================
 * 42. Validation issue grouping
 * ========================================================================== */

export function groupCommandValidationIssues(report) {
  if (!Array.isArray(report?.issues)) {
    return EMPTY_OBJECT;
  }

  return Object.freeze(
    Object.fromEntries(
      KNOWN_CATEGORIES.map((category) => [
        category,

        Object.freeze(
          report.issues.filter((item) => item.category === category),
        ),
      ]),
    ),
  );
}

/* ==========================================================================
 * 43. Validation report serialization
 * ========================================================================== */

export function serializeCommandValidationReport(report, pretty = true) {
  const inspection = inspectCommandValidationData(report, {
    maximumBytes: COMMAND_VALIDATION_DEFAULTS.maximumSnapshotBytes,
  });

  if (!inspection.valid) {
    return null;
  }

  try {
    return JSON.stringify(report, null, pretty ? 2 : 0);
  } catch {
    return null;
  }
}

/* ==========================================================================
 * 44. Validation report printing
 * ========================================================================== */

export function printCommandValidationReport(report, logger = console) {
  if (!report || typeof logger?.log !== "function") {
    return false;
  }

  logger.log("JewelCAD Studio — Command Validation");

  logger.log("Version:", COMMAND_VALIDATION_VERSION);

  logger.log("Phase:", COMMAND_VALIDATION_PHASE);

  logger.log("Status:", report.status);

  logger.log("Summary:", report.summary);

  if (typeof logger.table === "function") {
    logger.table(report.issues ?? report.checks ?? EMPTY_ARRAY);
  }

  return true;
}

/* ==========================================================================
 * 45. Centralized validation service
 * ========================================================================== */

export const commandValidationService = Object.freeze({
  version: COMMAND_VALIDATION_VERSION,

  phase: COMMAND_VALIDATION_PHASE,

  metadata: COMMAND_VALIDATION_METADATA,

  defaults: COMMAND_VALIDATION_DEFAULTS,

  statuses: COMMAND_VALIDATION_STATUS,

  severities: COMMAND_VALIDATION_SEVERITY,

  modes: COMMAND_VALIDATION_MODE,

  categories: COMMAND_VALIDATION_CATEGORY,

  codes: COMMAND_VALIDATION_CODE,

  permissions: COMMAND_VALIDATION_PERMISSION,

  referenceRoles: COMMAND_OBJECT_REFERENCE_ROLE,

  executionEnabled: false,

  createIssue: createCommandValidationIssue,

  createReport: createCommandValidationReport,

  inspectData: inspectCommandValidationData,

  normalizeBudget: normalizeCommandResourceBudget,

  validateVector: validateCommandVector,

  validateTransform: validateCommandTransform,

  validatePayload: validateCommandPayload,

  validateDescriptor: validateRegisteredCommand,

  validateWorkspace: validateCommandWorkspaceSnapshot,

  createWorkspaceSnapshot: createCommandWorkspaceSnapshot,

  validateRevision: validateCommandWorkspaceRevision,

  validateSelection: validateCommandSelection,

  validateObjectReferences: validateCommandObjectReferences,

  normalizePermissions: normalizeCommandPermissions,

  getRequiredPermissions: getCommandRequiredPermissions,

  validatePermissions: validateCommandPermissions,

  validateCapabilities: validateCommandCapabilities,

  validateResourceUsage: validateCommandResourceUsage,

  validateContext: validateCommandContext,

  validateSemanticEvidence: validateCommandSemanticEvidence,

  validateRequest: validateCommandRequest,

  validateTransaction: validateCommandTransaction,

  validateHistory: validateCommandHistory,

  validateUndoRedo: validateCommandUndoRedo,

  inspectDependencies: inspectCommandValidationDependencies,

  inspectRestrictions: inspectCommandValidationRestrictions,

  runDiagnostics: runCommandValidationDiagnostics,

  runSelfChecks: runCommandValidationSelfChecks,

  filterIssues: filterCommandValidationIssues,

  groupIssues: groupCommandValidationIssues,

  serializeReport: serializeCommandValidationReport,

  printReport: printCommandValidationReport,
});

export default commandValidationService;

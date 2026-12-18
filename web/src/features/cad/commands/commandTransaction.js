import {
  BASIC_TOOLS_DEFAULT_CONFIG,
  BASIC_TOOLS_COORDINATES,
} from "../config/basicToolsConfig.js";

import { BASIC_COMMAND_ID as COMMAND_ID } from "../constants/basicToolsConstants.js";

import { validateBasicSerializablePayload as validateSerializablePayload } from "../utils/basicToolsUtils.js";

import { isSketchIdentifier } from "../sketch/sketchTypes.js";

import {
  COMMAND_EXECUTOR_VERSION,
  COMMAND_EXECUTOR_CONTRACT_VERSION,
  EXECUTOR_STATUS,
  EXECUTOR_LIMITS,
  EXECUTOR_COORDINATES,
  validateExecutorData,
  validateExecutorRequest,
  validateExecutorContext,
  validateExecutorWorkspaceSnapshot,
  validateExecutorSnapshotFreshness,
  validateExecutorPreflight,
  validateExecutorResult,
  validateExecutorBudget,
  createExecutorSnapshotToken,
  createExecutorExecutionPlan,
  resolveExecutorCommandRoute,
  inspectExecutorRestrictions,
  validateCommandExecutorCompatibility,
  getCommandExecutorStatus,
} from "./commandExecutor.js";

// ============================================================
// 1. MODULE METADATA
// ============================================================

export const COMMAND_TRANSACTION_VERSION = "1.0.0";

export const COMMAND_TRANSACTION_PHASE = "5.6.3";

export const COMMAND_TRANSACTION_CONTRACT_VERSION = 1;

export const COMMAND_TRANSACTION_MODE = "preview-only";

export const COMMAND_TRANSACTION_ENABLED = false;

export const COMMAND_TRANSACTION_COMMIT_ENABLED = false;

export const COMMAND_TRANSACTION_ROLLBACK_ENABLED = false;

export const COMMAND_TRANSACTION_SIMULATION_ENABLED = false;

const config = BASIC_TOOLS_DEFAULT_CONFIG;

// ============================================================
// 2. TRANSACTION COORDINATES
// ============================================================

export const TRANSACTION_COORDINATES = Object.freeze({
  handedness: "right",
  upAxis: "Y",
  lengthUnit: "mm",
  angleUnit: "rad",
});

// ============================================================
// 3. TRANSACTION STATUS
// ============================================================

export const TRANSACTION_STATUS = Object.freeze({
  DRAFT: "draft",
  VALIDATING: "validating",
  PLANNED: "planned",
  AGGREGATING: "aggregating",
  READY: "ready",
  INVALID: "invalid",
  BLOCKED: "blocked",
  STALE: "stale",
  CONFLICTED: "conflicted",
  CANCELLED: "cancelled",
  TIMED_OUT: "timed-out",
  FAILED: "failed",
});

const STATUS = TRANSACTION_STATUS;

export const TRANSACTION_TERMINAL_STATUSES = Object.freeze([
  STATUS.READY,
  STATUS.INVALID,
  STATUS.BLOCKED,
  STATUS.STALE,
  STATUS.CONFLICTED,
  STATUS.CANCELLED,
  STATUS.TIMED_OUT,
  STATUS.FAILED,
]);

const failureStatuses = Object.freeze([
  STATUS.INVALID,
  STATUS.BLOCKED,
  STATUS.STALE,
  STATUS.CONFLICTED,
  STATUS.CANCELLED,
  STATUS.TIMED_OUT,
  STATUS.FAILED,
]);

export const TRANSACTION_STATUS_TRANSITIONS = Object.freeze({
  [STATUS.DRAFT]: Object.freeze([STATUS.VALIDATING, STATUS.CANCELLED]),

  [STATUS.VALIDATING]: Object.freeze([STATUS.PLANNED, ...failureStatuses]),

  [STATUS.PLANNED]: Object.freeze([STATUS.AGGREGATING, ...failureStatuses]),

  [STATUS.AGGREGATING]: Object.freeze([STATUS.READY, ...failureStatuses]),

  ...Object.fromEntries(
    TRANSACTION_TERMINAL_STATUSES.map((status) => [status, Object.freeze([])]),
  ),
});

// ============================================================
// 4. VALIDATION CODES
// ============================================================

export const TRANSACTION_CODE = Object.freeze({
  OK: "ok",

  INVALID_DATA: "invalid-data",

  INVALID_IDENTIFIER: "invalid-identifier",

  INVALID_DESCRIPTOR: "invalid-descriptor",

  INVALID_REQUEST: "invalid-request",

  INVALID_RESULT: "invalid-result",

  INVALID_CONTEXT: "invalid-context",

  INVALID_PLAN: "invalid-plan",

  INVALID_SNAPSHOT: "invalid-snapshot",

  INVALID_REVISION: "invalid-revision",

  INVALID_DEPENDENCY: "invalid-dependency",

  INVALID_TRANSITION: "invalid-transition",

  INVALID_TIMEOUT: "invalid-timeout",

  INVALID_PROPOSAL: "invalid-proposal",

  DUPLICATE_TRANSACTION: "duplicate-transaction",

  DUPLICATE_REQUEST: "duplicate-request",

  DUPLICATE_COMMAND: "duplicate-command",

  DUPLICATE_DEPENDENCY: "duplicate-dependency",

  DUPLICATE_PROPOSAL: "duplicate-proposal",

  CYCLIC_DEPENDENCY: "cyclic-dependency",

  MISSING_DEPENDENCY: "missing-dependency",

  DEPENDENCY_ORDER: "dependency-order",

  UNSUPPORTED_COMMAND: "unsupported-command",

  UNSUPPORTED_PROVIDER: "unsupported-provider",

  NESTED_TRANSACTION: "nested-transaction",

  WORKSPACE_MISMATCH: "workspace-mismatch",

  STALE_WORKSPACE: "stale-workspace",

  STALE_OBJECT: "stale-object",

  STALE_SNAPSHOT: "stale-snapshot",

  OBJECT_CONFLICT: "object-conflict",

  WORKSPACE_BUSY: "workspace-busy",

  CONCURRENT_TRANSACTION: "concurrent-transaction",

  SEQUENTIAL_SIMULATION_REQUIRED: "sequential-simulation-required",

  NON_ATOMIC_PROPOSAL: "non-atomic-proposal",

  RESOURCE_LIMIT: "resource-limit",

  CANCELLED: "cancelled",

  TIMED_OUT: "timed-out",

  RESTRICTED_CAPABILITY: "restricted-capability",

  EXECUTION_DISABLED: "execution-disabled",

  INTEGRATION_UNVERIFIED: "integration-unverified",

  INTERNAL_FAILURE: "internal-failure",
});

const CODE = TRANSACTION_CODE;

// ============================================================
// 5. RESOURCE LIMITS
// ============================================================

export const TRANSACTION_LIMITS = Object.freeze({
  minimumCommands: 1,

  maximumCommands: Math.min(
    config.commands.maximumCommandsPerTransaction,
    EXECUTOR_LIMITS.maximumBatchRequests,
  ),

  maximumAffectedObjects: EXECUTOR_LIMITS.maximumAffectedObjects,

  maximumWorkspaceObjects: EXECUTOR_LIMITS.maximumWorkspaceObjects,

  maximumPayloadBytes: EXECUTOR_LIMITS.maximumPayloadBytes,

  maximumTimeoutMs: EXECUTOR_LIMITS.maximumTimeoutMs,

  minimumTimeoutMs: 1,

  maximumIdentifierLength: 128,

  maximumDependenciesPerCommand: 100,

  maximumDependencyEdges: 10000,

  maximumActiveTransactions: 100,

  maximumCompletedTransactions: 100,

  maximumCancelledTransactions: 100,

  maximumLifecycleEntries: 16,

  maximumIssues: 250,

  maximumConcurrentTransactionsPerWorkspace: 1,
});

const LIMITS = TRANSACTION_LIMITS;

// ============================================================
// 6. TRANSACTION POLICIES
// ============================================================

export const TRANSACTION_POLICY = Object.freeze({
  previewOnly: true,

  requireAtomicAggregation: true,

  requireExplicitCommandOrder: true,

  requireUniqueRequestIds: true,

  requireUniqueCommandIds: true,

  requireSingleWorkspace: true,

  requireOriginalSnapshot: true,

  requireExecutorResultValidation: true,

  rejectCyclicDependencies: true,

  rejectMissingDependencies: true,

  rejectOverlappingAffectedObjects: true,

  rejectNestedTransactions: true,

  rejectConcurrentTransactions: true,

  allowImplicitCommandReordering: false,

  allowAutomaticDependencyResolution: false,

  allowSequentialWorkspaceMutation: false,

  allowSequentialRevisionApplication: false,

  allowPartialProposalResults: false,

  allowAutomaticCommit: false,

  allowAutomaticRollback: false,

  allowUndo: false,

  allowRedo: false,

  allowPersistence: false,

  executionEnabled: false,
});

export const TRANSACTION_DEPENDENCY_TYPE = Object.freeze({
  ORDER_ONLY: "order-only",

  REQUIRES_PRIOR_PROPOSAL: "requires-prior-proposal",
});

export const TRANSACTION_REVISION_MODE = Object.freeze({
  ORIGINAL_SNAPSHOT: "original-snapshot",

  SEQUENTIAL_METADATA_ONLY: "sequential-metadata-only",
});

// Only existing object metadata operations are admitted.
//
// Object creation and other geometry/topology-changing
// operations are blocked until their complete read/write
// dependency contracts are verified.

export const TRANSACTION_SUPPORTED_COMMAND_TYPES = Object.freeze([
  "object.rename",
  "object.visibility",
  "object.lock",
]);

export const TRANSACTION_BLOCKED_COMMAND_FAMILIES = Object.freeze([
  "history",
  "transaction",
  "workspace",
  "constraint",
]);

// ============================================================
// 7. GENERAL UTILITIES
// ============================================================

function isPlainObject(value) {
  if (value === null || typeof value !== "object") {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function isIdentifier(value) {
  return (
    typeof value === "string" &&
    value.length <= LIMITS.maximumIdentifierLength &&
    isSketchIdentifier(value)
  );
}

function isRevision(value) {
  return (
    Number.isSafeInteger(value) && value >= 0 && value < Number.MAX_SAFE_INTEGER
  );
}

function isTimestamp(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function compareText(first, second) {
  return first === second ? 0 : first < second ? -1 : 1;
}

function deepFreeze(value) {
  if (value !== null && typeof value === "object") {
    for (const child of Object.values(value)) {
      deepFreeze(child);
    }

    Object.freeze(value);
  }

  return value;
}

function cloneData(value) {
  return JSON.parse(JSON.stringify(value));
}

function immutableData(value) {
  return deepFreeze(cloneData(value));
}

function canonicalize(value) {
  if (Array.isArray(value)) {
    return value.map(canonicalize);
  }

  if (isPlainObject(value)) {
    return Object.fromEntries(
      Object.keys(value)
        .sort(compareText)
        .map((key) => [key, canonicalize(value[key])]),
    );
  }

  return Object.is(value, -0) ? 0 : value;
}

function canonicalString(value) {
  return JSON.stringify(canonicalize(value));
}

function sameData(first, second) {
  return canonicalString(first) === canonicalString(second);
}

function hasExactKeys(value, keys) {
  return (
    isPlainObject(value) &&
    Object.keys(value).length === keys.length &&
    keys.every((key) => Object.prototype.hasOwnProperty.call(value, key))
  );
}

function getByteLength(value) {
  const serialized = JSON.stringify(value);

  if (typeof serialized !== "string") {
    return Infinity;
  }

  return typeof TextEncoder !== "undefined"
    ? new TextEncoder().encode(serialized).length
    : serialized.length * 3;
}

// Non-cryptographic deterministic identifier hash.
//
// Full canonical descriptor comparison remains the
// authoritative identity check. Hashes are not used
// as authentication or collision-proof identity.

function hashText(text) {
  let first = 2166136261;
  let second = 2246822519;

  for (let index = 0; index < text.length; index += 1) {
    const code = text.charCodeAt(index);

    first = Math.imul(first ^ code, 16777619);

    second = Math.imul(second ^ code, 3266489917);
  }

  return (
    (first >>> 0).toString(16).padStart(8, "0") +
    (second >>> 0).toString(16).padStart(8, "0")
  );
}

// ============================================================
// 8. VALIDATION REPORT FOUNDATION
// ============================================================

export function createTransactionIssue(code, path, message) {
  return Object.freeze({
    code,
    path,
    message,
    severity: "error",
  });
}

function createCollector() {
  const issues = [];

  let truncated = false;

  return {
    add(code, path, message) {
      if (issues.length >= LIMITS.maximumIssues) {
        truncated = true;
        return;
      }

      issues.push(createTransactionIssue(code, path, message));
    },

    append(report, prefix = "") {
      if (report?.valid !== true) {
        if (!Array.isArray(report?.issues) || report.issues.length === 0) {
          this.add(
            CODE.INVALID_DATA,
            prefix || "validation",
            "Upstream validation failed.",
          );
        } else {
          for (const issue of report.issues) {
            this.add(
              typeof issue.code === "string" ? issue.code : CODE.INVALID_DATA,

              prefix
                ? `${prefix}.${issue.path ?? "value"}`
                : (issue.path ?? "value"),

              typeof issue.message === "string"
                ? issue.message
                : "Validation failed.",
            );
          }
        }
      }

      if (report?.complete === false || report?.issuesTruncated === true) {
        truncated = true;
      }
    },

    get valid() {
      return issues.length === 0 && !truncated;
    },

    get issues() {
      return issues;
    },

    get truncated() {
      return truncated;
    },
  };
}

function createReport(collector, details = {}) {
  return deepFreeze({
    ...details,

    version: COMMAND_TRANSACTION_VERSION,

    contractVersion: COMMAND_TRANSACTION_CONTRACT_VERSION,

    valid: collector.valid,

    code: collector.valid
      ? CODE.OK
      : (collector.issues[0]?.code ?? CODE.RESOURCE_LIMIT),

    issueCount: collector.issues.length,

    issues: [...collector.issues],

    complete: !collector.truncated,

    issuesTruncated: collector.truncated,

    executionEnabled: false,

    transactionEnabled: false,

    commitEnabled: false,

    rollbackEnabled: false,

    workspaceMutated: false,

    geometryGenerated: false,

    technicalAcceptancePassed: false,
  });
}

function failure(code, path, message) {
  const collector = createCollector();

  collector.add(code, path, message);

  return createReport(collector);
}

export class CommandTransactionError extends Error {
  constructor(message, report) {
    super(message);

    this.name = "CommandTransactionError";

    this.report = report;

    this.issues = report?.issues ?? [];
  }
}

function requireValid(report, message) {
  if (!report.valid) {
    throw new CommandTransactionError(message, report);
  }
}

function safeFactory(factory, input) {
  try {
    return deepFreeze({
      ok: true,

      value: factory(input),

      issues: [],

      executionEnabled: false,
    });
  } catch (error) {
    return deepFreeze({
      ok: false,

      value: null,

      issues: error.issues ?? [
        createTransactionIssue(
          CODE.INVALID_DATA,
          "input",
          "Transaction factory rejected its input.",
        ),
      ],

      executionEnabled: false,
    });
  }
}

// ============================================================
// 9. SERIALIZATION VALIDATION
// ============================================================

export function validateTransactionData(value) {
  try {
    const shared = validateSerializablePayload(value);

    if (shared.valid !== true || shared.complete === false) {
      return failure(
        CODE.INVALID_DATA,
        "data",
        "Transaction data must be serializable.",
      );
    }

    const executorReport = validateExecutorData(value);

    if (!executorReport.valid) {
      return executorReport;
    }

    const byteLength = getByteLength(value);

    if (byteLength > LIMITS.maximumPayloadBytes) {
      return failure(
        CODE.RESOURCE_LIMIT,
        "data",
        "Transaction payload exceeds its byte budget.",
      );
    }

    return createReport(createCollector(), { byteLength });
  } catch {
    return failure(
      CODE.INVALID_DATA,
      "data",
      "Transaction serialization validation failed.",
    );
  }
}

function validateIdentifierList(values, maximum, path) {
  if (!Array.isArray(values) || values.length > maximum) {
    return failure(
      CODE.RESOURCE_LIMIT,
      path,
      "Identifier collection exceeds its supported bounds.",
    );
  }

  const collector = createCollector();

  const seen = new Set();

  for (const value of values) {
    if (!isIdentifier(value)) {
      collector.add(CODE.INVALID_IDENTIFIER, path, "Invalid identifier.");

      continue;
    }

    if (seen.has(value)) {
      collector.add(CODE.DUPLICATE_REQUEST, path, "Duplicate identifier.");
    }

    seen.add(value);
  }

  return createReport(collector);
}

// ============================================================
// 10. RESOURCE BUDGET
// ============================================================

export function validateTransactionBudget({
  commands = 0,

  dependencyEdges = 0,

  affectedObjects = 0,

  workspaceObjects = 0,

  activeTransactions = 0,

  payloadBytes = 0,
} = {}) {
  const collector = createCollector();

  const resources = [
    ["commands", commands, LIMITS.maximumCommands],

    ["dependencyEdges", dependencyEdges, LIMITS.maximumDependencyEdges],

    ["affectedObjects", affectedObjects, LIMITS.maximumAffectedObjects],

    ["workspaceObjects", workspaceObjects, LIMITS.maximumWorkspaceObjects],

    [
      "activeTransactions",
      activeTransactions,
      LIMITS.maximumActiveTransactions,
    ],

    ["payloadBytes", payloadBytes, LIMITS.maximumPayloadBytes],
  ];

  for (const [path, count, maximum] of resources) {
    if (!Number.isSafeInteger(count) || count < 0 || count > maximum) {
      collector.add(
        CODE.RESOURCE_LIMIT,
        path,
        "Transaction resource budget exceeded.",
      );
    }
  }

  collector.append(
    validateExecutorBudget({
      batchRequests: commands,

      affectedObjects,

      workspaceObjects,

      payloadBytes,
    }),
  );

  return createReport(collector);
}

// ============================================================
// 11. LIFECYCLE VALIDATION
// ============================================================

export function isTransactionStatus(status) {
  return Object.values(STATUS).includes(status);
}

export function isTransactionTerminalStatus(status) {
  return TRANSACTION_TERMINAL_STATUSES.includes(status);
}

export function getTransactionAllowedTransitions(status) {
  return isTransactionStatus(status)
    ? TRANSACTION_STATUS_TRANSITIONS[status]
    : Object.freeze([]);
}

export function canTransitionTransactionStatus(from, to) {
  return (
    isTransactionStatus(from) &&
    isTransactionStatus(to) &&
    getTransactionAllowedTransitions(from).includes(to)
  );
}

export function validateTransactionStatusTransition(from, to) {
  return canTransitionTransactionStatus(from, to)
    ? createReport(createCollector(), { from, to })
    : failure(
        CODE.INVALID_TRANSITION,
        "lifecycle",
        "Invalid transaction status transition.",
      );
}

export function validateTransactionLifecycle(lifecycle) {
  const dataReport = validateTransactionData(lifecycle);

  if (!dataReport.valid) {
    return dataReport;
  }

  if (
    !Array.isArray(lifecycle) ||
    lifecycle.length === 0 ||
    lifecycle.length > LIMITS.maximumLifecycleEntries ||
    lifecycle[0] !== STATUS.DRAFT
  ) {
    return failure(
      CODE.INVALID_TRANSITION,
      "lifecycle",
      "Invalid transaction lifecycle.",
    );
  }

  const collector = createCollector();

  for (let index = 1; index < lifecycle.length; index += 1) {
    collector.append(
      validateTransactionStatusTransition(
        lifecycle[index - 1],
        lifecycle[index],
      ),
    );
  }

  return createReport(collector, {
    finalStatus: lifecycle[lifecycle.length - 1],
  });
}

// ============================================================
// 12. RESTRICTED CAPABILITIES
// ============================================================

export function inspectTransactionRestrictions() {
  const collector = createCollector();

  collector.append(inspectExecutorRestrictions());

  const executorStatus = getCommandExecutorStatus();

  const requiredDisabledFlags = [
    "executionEnabled",
    "registrationEnabled",
    "commitEnabled",
    "transactionEnabled",
    "rollbackEnabled",
    "undoEnabled",
    "redoEnabled",
    "workspaceMutationEnabled",
    "geometryExecutionEnabled",
    "workerExecutionEnabled",
    "snappingExecutionEnabled",
    "constraintSolvingEnabled",
    "persistenceEnabled",
  ];

  for (const field of requiredDisabledFlags) {
    if (executorStatus[field] !== false) {
      collector.add(
        CODE.RESTRICTED_CAPABILITY,
        `executor.${field}`,
        "Restricted executor capability must remain disabled.",
      );
    }
  }

  for (const [path, value] of [
    ["commands.enabled", config.commands.enabled],

    [
      "commands.allowNestedTransactions",
      config.commands.allowNestedTransactions,
    ],

    ["history.enabled", config.history.enabled],

    ["constraints.solverEnabled", config.constraints.solverEnabled],
  ]) {
    if (value !== false) {
      collector.add(
        CODE.RESTRICTED_CAPABILITY,
        path,
        "Restricted transaction capability must remain disabled.",
      );
    }
  }

  return createReport(collector, {
    transactionExecutionEnabled: false,

    nestedTransactionsEnabled: false,

    commitEnabled: false,

    rollbackEnabled: false,

    sequentialSimulationEnabled: false,

    undoEnabled: false,

    redoEnabled: false,

    persistenceEnabled: false,
  });
}

// ============================================================
// 13. COMMAND COMPATIBILITY
// ============================================================

export function validateTransactionCommandType(type) {
  if (typeof type !== "string") {
    return failure(
      CODE.UNSUPPORTED_COMMAND,
      "commandType",
      "Invalid transaction command type.",
    );
  }

  const family = type.split(".")[0];

  if (TRANSACTION_BLOCKED_COMMAND_FAMILIES.includes(family)) {
    return failure(
      family === "transaction"
        ? CODE.NESTED_TRANSACTION
        : CODE.RESTRICTED_CAPABILITY,

      "commandType",

      "This command family is forbidden inside preview transactions.",
    );
  }

  if (!TRANSACTION_SUPPORTED_COMMAND_TYPES.includes(type)) {
    return failure(
      CODE.UNSUPPORTED_COMMAND,
      "commandType",
      "Command dependency and conflict contracts are not verified.",
    );
  }

  const route = resolveExecutorCommandRoute(type);

  if (!route.valid) {
    return failure(
      CODE.UNSUPPORTED_PROVIDER,
      "provider",
      "No compatible executor preview provider is available.",
    );
  }

  return createReport(createCollector(), {
    commandType: type,

    providerId: route.providerId,

    providerVersion: route.providerVersion,

    knownToSharedConstants: Object.values(COMMAND_ID).includes(type),

    aliasApplied: false,
  });
}

// ============================================================
// 14. WORKSPACE SNAPSHOT FOUNDATION
// ============================================================

export function validateTransactionSnapshot(snapshot) {
  const dataReport = validateTransactionData(snapshot);

  if (!dataReport.valid) {
    return dataReport;
  }

  const collector = createCollector();

  collector.append(validateExecutorWorkspaceSnapshot(snapshot));

  if (!collector.valid) {
    return createReport(collector);
  }

  for (const [key, expected] of Object.entries(TRANSACTION_COORDINATES)) {
    if (snapshot[key] !== expected) {
      collector.add(
        CODE.INVALID_SNAPSHOT,
        `snapshot.${key}`,
        "Workspace coordinate contract mismatch.",
      );
    }
  }

  collector.append(
    validateTransactionBudget({
      workspaceObjects: snapshot.objects.length,

      payloadBytes: getByteLength(snapshot),
    }),
  );

  return createReport(collector, {
    workspaceId: snapshot.workspaceId,

    workspaceRevision: snapshot.revision,

    objectCount: snapshot.objects.length,

    liveWorkspaceVerified: false,
  });
}

export function createTransactionSnapshot(snapshot) {
  requireValid(
    validateTransactionSnapshot(snapshot),
    "Invalid transaction snapshot.",
  );

  return immutableData(snapshot);
}

export function createTransactionSnapshotToken(snapshot) {
  requireValid(
    validateTransactionSnapshot(snapshot),
    "Invalid transaction snapshot token source.",
  );

  return createExecutorSnapshotToken(snapshot);
}

function getObjectRevisionEntries(snapshot) {
  return snapshot.objects
    .map((object) => ({
      objectId: object.id,

      revision: object.revision,
    }))
    .sort((first, second) => compareText(first.objectId, second.objectId));
}

// ============================================================
// 15. DEPENDENCY CONTRACT
// ============================================================

const DEPENDENCY_KEYS = Object.freeze(["requestId", "type"]);

export function validateTransactionDependency(dependency) {
  if (
    !hasExactKeys(dependency, DEPENDENCY_KEYS) ||
    !isIdentifier(dependency.requestId) ||
    !Object.values(TRANSACTION_DEPENDENCY_TYPE).includes(dependency.type)
  ) {
    return failure(
      CODE.INVALID_DEPENDENCY,
      "dependency",
      "Invalid transaction dependency descriptor.",
    );
  }

  return createReport(createCollector());
}

export function createTransactionDependency({
  requestId,

  type = TRANSACTION_DEPENDENCY_TYPE.ORDER_ONLY,
}) {
  const dependency = {
    requestId,
    type,
  };

  requireValid(
    validateTransactionDependency(dependency),
    "Invalid transaction dependency.",
  );

  return immutableData(dependency);
}

// ============================================================
// 16. ORDERED COMMAND ENTRY
// ============================================================

const ENTRY_KEYS = Object.freeze(["order", "request", "dependencies"]);

export function validateTransactionCommandEntry(entry) {
  const dataReport = validateTransactionData(entry);

  if (!dataReport.valid) {
    return dataReport;
  }

  if (!hasExactKeys(entry, ENTRY_KEYS)) {
    return failure(
      CODE.INVALID_DESCRIPTOR,
      "entry",
      "Invalid transaction command entry.",
    );
  }

  const collector = createCollector();

  if (
    !Number.isSafeInteger(entry.order) ||
    entry.order < 0 ||
    entry.order >= LIMITS.maximumCommands
  ) {
    collector.add(
      CODE.DEPENDENCY_ORDER,
      "entry.order",
      "Invalid command order.",
    );
  }

  const requestReport = validateExecutorRequest(entry.request);

  collector.append(requestReport, "entry.request");

  if (requestReport.valid) {
    collector.append(
      validateTransactionCommandType(entry.request.descriptor.type),
    );
  }

  if (
    !Array.isArray(entry.dependencies) ||
    entry.dependencies.length > LIMITS.maximumDependenciesPerCommand
  ) {
    collector.add(
      CODE.RESOURCE_LIMIT,
      "entry.dependencies",
      "Dependency collection exceeds its budget.",
    );

    return createReport(collector);
  }

  const seen = new Set();

  for (const dependency of entry.dependencies) {
    const report = validateTransactionDependency(dependency);

    collector.append(report);

    if (!report.valid) {
      continue;
    }

    if (seen.has(dependency.requestId)) {
      collector.add(
        CODE.DUPLICATE_DEPENDENCY,
        "entry.dependencies",
        "Duplicate command dependency.",
      );
    }

    seen.add(dependency.requestId);

    if (dependency.requestId === entry.request?.requestId) {
      collector.add(
        CODE.CYCLIC_DEPENDENCY,
        "entry.dependencies",
        "A command cannot depend on itself.",
      );
    }
  }

  return createReport(collector);
}

export function createTransactionCommandEntry({
  order,

  request,

  dependencies = [],
}) {
  const entry = {
    order,

    request,

    dependencies,
  };

  requireValid(
    validateTransactionCommandEntry(entry),
    "Invalid transaction command entry.",
  );

  return immutableData(entry);
}

// ============================================================
// 17. DUPLICATE COMMAND PROTECTION
// ============================================================

export function validateTransactionCommandCollection(entries) {
  const dataReport = validateTransactionData(entries);

  if (!dataReport.valid) {
    return dataReport;
  }

  if (
    !Array.isArray(entries) ||
    entries.length < LIMITS.minimumCommands ||
    entries.length > LIMITS.maximumCommands
  ) {
    return failure(
      CODE.RESOURCE_LIMIT,
      "entries",
      "Invalid transaction command count.",
    );
  }

  const collector = createCollector();

  const requestIds = new Set();

  const commandIds = new Set();

  let dependencyEdges = 0;

  for (let index = 0; index < entries.length; index += 1) {
    const entry = entries[index];

    const report = validateTransactionCommandEntry(entry);

    collector.append(report, `entries.${index}`);

    if (!report.valid) {
      continue;
    }

    if (entry.order !== index) {
      collector.add(
        CODE.DEPENDENCY_ORDER,
        `entries.${index}.order`,
        "Command order must match its collection position.",
      );
    }

    const requestId = entry.request.requestId;

    const commandId = entry.request.descriptor.id;

    if (requestIds.has(requestId)) {
      collector.add(
        CODE.DUPLICATE_REQUEST,
        `entries.${index}.request`,
        "Duplicate executor request identifier.",
      );
    }

    if (commandIds.has(commandId)) {
      collector.add(
        CODE.DUPLICATE_COMMAND,
        `entries.${index}.request`,
        "Duplicate command descriptor identifier.",
      );
    }

    requestIds.add(requestId);

    commandIds.add(commandId);

    dependencyEdges += entry.dependencies.length;
  }

  collector.append(
    validateTransactionBudget({
      commands: entries.length,

      dependencyEdges,

      payloadBytes: getByteLength(entries),
    }),
  );

  return createReport(collector, {
    commandCount: entries.length,

    uniqueRequestCount: requestIds.size,

    uniqueCommandCount: commandIds.size,

    dependencyEdges,
  });
}

// ============================================================
// 18. DEPENDENCY GRAPH
// ============================================================

function buildDependencyGraph(entries) {
  const graph = new Map();

  for (const entry of entries) {
    graph.set(
      entry.request.requestId,

      entry.dependencies.map((dependency) => dependency.requestId),
    );
  }

  return graph;
}

function findCycle(graph) {
  const visiting = new Set();

  const visited = new Set();

  const path = [];

  function visit(id) {
    if (visiting.has(id)) {
      const start = path.indexOf(id);

      return [...path.slice(start), id];
    }

    if (visited.has(id)) {
      return null;
    }

    visiting.add(id);

    path.push(id);

    for (const dependency of graph.get(id) ?? []) {
      if (!graph.has(dependency)) {
        continue;
      }

      const cycle = visit(dependency);

      if (cycle) {
        return cycle;
      }
    }

    path.pop();

    visiting.delete(id);

    visited.add(id);

    return null;
  }

  for (const id of graph.keys()) {
    const cycle = visit(id);

    if (cycle) {
      return cycle;
    }
  }

  return null;
}

export function validateTransactionDependencies(entries) {
  const collection = validateTransactionCommandCollection(entries);

  if (!collection.valid) {
    return collection;
  }

  const collector = createCollector();

  const orderByRequest = new Map(
    entries.map((entry) => [entry.request.requestId, entry.order]),
  );

  const graph = buildDependencyGraph(entries);

  const cycle = findCycle(graph);

  if (cycle) {
    collector.add(
      CODE.CYCLIC_DEPENDENCY,
      "dependencies",
      "Transaction dependency graph contains a cycle.",
    );
  }

  for (const entry of entries) {
    for (const dependency of entry.dependencies) {
      if (!orderByRequest.has(dependency.requestId)) {
        collector.add(
          CODE.MISSING_DEPENDENCY,
          `entries.${entry.order}.dependencies`,
          "Dependency references a missing request.",
        );

        continue;
      }

      if (orderByRequest.get(dependency.requestId) >= entry.order) {
        collector.add(
          CODE.DEPENDENCY_ORDER,
          `entries.${entry.order}.dependencies`,
          "Dependencies must precede dependent commands.",
        );
      }
    }
  }

  return createReport(collector, {
    cycle,

    graphNodeCount: graph.size,

    dependencyEdgeCount: collection.dependencyEdges,

    orderedRequestIds: entries.map((entry) => entry.request.requestId),

    automaticReorderingEnabled: false,
  });
}

// ============================================================
// 19. SEQUENTIAL REVISION CONTRACT
// ============================================================

export function createTransactionRevisionSimulation({
  baseRevision,

  commandCount,

  revisionMode = TRANSACTION_REVISION_MODE.ORIGINAL_SNAPSHOT,
}) {
  if (
    !isRevision(baseRevision) ||
    !Number.isSafeInteger(commandCount) ||
    commandCount < LIMITS.minimumCommands ||
    commandCount > LIMITS.maximumCommands ||
    !Object.values(TRANSACTION_REVISION_MODE).includes(revisionMode) ||
    !isRevision(baseRevision + commandCount)
  ) {
    throw new CommandTransactionError(
      "Invalid revision simulation contract.",

      failure(
        CODE.INVALID_REVISION,
        "simulation",
        "Invalid base revision or command count.",
      ),
    );
  }

  const sequential =
    revisionMode === TRANSACTION_REVISION_MODE.SEQUENTIAL_METADATA_ONLY;

  return immutableData({
    mode: revisionMode,

    baseRevision,

    entries: Array.from(
      { length: commandCount },

      (_, order) => ({
        order,

        actualExpectedRevision: baseRevision,

        hypotheticalInputRevision: sequential ? baseRevision + order : null,

        hypotheticalOutputRevision: sequential
          ? baseRevision + order + 1
          : null,

        revisionApplied: false,

        proposalApplied: false,

        verifiedRevisionTransition: false,
      }),
    ),

    hypotheticalFinalRevision: sequential ? baseRevision + commandCount : null,

    actualFinalRevision: baseRevision,

    revisionIncrementPolicy: "illustrative-one-per-command",

    revisionSimulationExecuted: false,

    sequentialSnapshotGenerated: false,

    actualRevisionChanged: false,

    executionEnabled: false,

    commitEnabled: false,
  });
}

export function validateTransactionRevisionSimulation(simulation, input) {
  const report = validateTransactionData(simulation);

  if (!report.valid) {
    return report;
  }

  try {
    return sameData(
      simulation,

      createTransactionRevisionSimulation(input),
    )
      ? createReport(createCollector())
      : failure(
          CODE.INVALID_REVISION,
          "simulation",
          "Revision simulation metadata differs from its source.",
        );
  } catch {
    return failure(
      CODE.INVALID_REVISION,
      "simulation",
      "Invalid revision simulation metadata.",
    );
  }
}

// ============================================================
// 20. TRANSACTION IDENTIFIER
// ============================================================

export function createDeterministicTransactionId({
  workspaceId,

  baseRevision,

  entries,

  revisionMode = TRANSACTION_REVISION_MODE.ORIGINAL_SNAPSHOT,
}) {
  requireValid(
    validateTransactionCommandCollection(entries),
    "Invalid transaction identifier source.",
  );

  if (
    !isIdentifier(workspaceId) ||
    !isRevision(baseRevision) ||
    !Object.values(TRANSACTION_REVISION_MODE).includes(revisionMode)
  ) {
    throw new CommandTransactionError(
      "Invalid transaction identity.",

      failure(
        CODE.INVALID_IDENTIFIER,
        "transactionId",
        "Invalid transaction identifier source.",
      ),
    );
  }

  const signature = canonicalString({
    workspaceId,

    baseRevision,

    revisionMode,

    entries,
  });

  return `txn-${hashText(signature)}`;
}

// ============================================================
// 21. IMMUTABLE TRANSACTION DESCRIPTOR
// ============================================================

const DESCRIPTOR_KEYS = Object.freeze([
  "id",

  "contractVersion",

  "mode",

  "workspaceId",

  "baseRevision",

  "revisionMode",

  "entries",

  "commandCount",

  "atomic",

  "parentTransactionId",

  "executionEnabled",

  "commitEnabled",

  "rollbackEnabled",
]);

export function validateTransactionDescriptor(descriptor) {
  const dataReport = validateTransactionData(descriptor);

  if (!dataReport.valid) {
    return dataReport;
  }

  if (!hasExactKeys(descriptor, DESCRIPTOR_KEYS)) {
    return failure(
      CODE.INVALID_DESCRIPTOR,
      "descriptor",
      "Invalid transaction descriptor structure.",
    );
  }

  const collector = createCollector();

  if (
    !isIdentifier(descriptor.id) ||
    !isIdentifier(descriptor.workspaceId) ||
    !isRevision(descriptor.baseRevision)
  ) {
    collector.add(
      CODE.INVALID_DESCRIPTOR,
      "descriptor",
      "Invalid transaction identity or revision.",
    );
  }

  if (
    descriptor.contractVersion !== COMMAND_TRANSACTION_CONTRACT_VERSION ||
    descriptor.mode !== COMMAND_TRANSACTION_MODE
  ) {
    collector.add(
      CODE.INVALID_DESCRIPTOR,
      "descriptor",
      "Transaction contract version mismatch.",
    );
  }

  if (
    !Object.values(TRANSACTION_REVISION_MODE).includes(descriptor.revisionMode)
  ) {
    collector.add(
      CODE.INVALID_REVISION,
      "descriptor.revisionMode",
      "Unsupported revision mode.",
    );
  }

  if (descriptor.parentTransactionId !== null) {
    collector.add(
      CODE.NESTED_TRANSACTION,
      "descriptor.parentTransactionId",
      "Nested transactions are disabled.",
    );
  }

  if (
    descriptor.atomic !== true ||
    descriptor.executionEnabled !== false ||
    descriptor.commitEnabled !== false ||
    descriptor.rollbackEnabled !== false
  ) {
    collector.add(
      CODE.RESTRICTED_CAPABILITY,
      "descriptor",
      "Transaction must remain atomic and preview-only.",
    );
  }

  collector.append(validateTransactionDependencies(descriptor.entries));

  if (!collector.valid) {
    return createReport(collector);
  }

  if (descriptor.commandCount !== descriptor.entries.length) {
    collector.add(
      CODE.INVALID_DESCRIPTOR,
      "descriptor.commandCount",
      "Transaction command count mismatch.",
    );
  }

  for (const entry of descriptor.entries) {
    if (entry.request.workspaceId !== descriptor.workspaceId) {
      collector.add(
        CODE.WORKSPACE_MISMATCH,
        `entries.${entry.order}`,
        "All commands must target the same workspace.",
      );
    }

    if (entry.request.expectedWorkspaceRevision !== descriptor.baseRevision) {
      collector.add(
        CODE.STALE_WORKSPACE,
        `entries.${entry.order}`,
        "Command revision differs from the original transaction revision.",
      );
    }
  }

  if (collector.valid) {
    const expectedId = createDeterministicTransactionId({
      workspaceId: descriptor.workspaceId,

      baseRevision: descriptor.baseRevision,

      entries: descriptor.entries,

      revisionMode: descriptor.revisionMode,
    });

    if (descriptor.id !== expectedId) {
      collector.add(
        CODE.INVALID_IDENTIFIER,
        "descriptor.id",
        "Transaction identifier differs from its deterministic source.",
      );
    }
  }

  return createReport(collector, {
    commandCount: descriptor.commandCount,

    atomic: collector.valid,
  });
}

export function createTransactionDescriptor({
  workspaceId,

  baseRevision,

  entries,

  revisionMode = TRANSACTION_REVISION_MODE.ORIGINAL_SNAPSHOT,

  parentTransactionId = null,
}) {
  const id = createDeterministicTransactionId({
    workspaceId,

    baseRevision,

    entries,

    revisionMode,
  });

  const descriptor = {
    id,

    contractVersion: COMMAND_TRANSACTION_CONTRACT_VERSION,

    mode: COMMAND_TRANSACTION_MODE,

    workspaceId,

    baseRevision,

    revisionMode,

    entries,

    commandCount: entries.length,

    atomic: true,

    parentTransactionId,

    executionEnabled: false,

    commitEnabled: false,

    rollbackEnabled: false,
  };

  requireValid(
    validateTransactionDescriptor(descriptor),
    "Invalid transaction descriptor.",
  );

  return immutableData(descriptor);
}

export function tryCreateTransactionDescriptor(input) {
  return safeFactory(createTransactionDescriptor, input);
}

// ============================================================
// 22. SNAPSHOT COMPATIBILITY
// ============================================================

export function validateTransactionDescriptorSnapshot(descriptor, snapshot) {
  const collector = createCollector();

  collector.append(validateTransactionDescriptor(descriptor));

  collector.append(validateTransactionSnapshot(snapshot));

  if (!collector.valid) {
    return createReport(collector);
  }

  if (descriptor.workspaceId !== snapshot.workspaceId) {
    collector.add(
      CODE.WORKSPACE_MISMATCH,
      "snapshot.workspaceId",
      "Transaction workspace identity mismatch.",
    );
  }

  if (descriptor.baseRevision !== snapshot.revision) {
    collector.add(
      CODE.STALE_WORKSPACE,
      "snapshot.revision",
      "Transaction workspace revision changed.",
    );
  }

  for (const entry of descriptor.entries) {
    collector.append(
      validateExecutorSnapshotFreshness(entry.request, snapshot),

      `entries.${entry.order}`,
    );
  }

  return createReport(collector, {
    originalSnapshotVerified: collector.valid,

    objectRevisionsVerified: collector.valid,

    liveWorkspaceVerified: false,
  });
}

// ============================================================
// 23. TRANSACTION REQUEST CONTRACT
// ============================================================

const REQUEST_KEYS = Object.freeze([
  "requestId",

  "descriptor",

  "workspaceId",

  "expectedWorkspaceRevision",

  "expectedObjectRevisions",

  "expectedSnapshotToken",

  "requestedAtMs",

  "timeoutMs",

  "deadlineAtMs",

  "contractVersion",

  "mode",

  "executionEnabled",

  "commitEnabled",

  "rollbackEnabled",
]);

function validateObjectRevisionEntries(entries) {
  if (
    !Array.isArray(entries) ||
    entries.length > LIMITS.maximumWorkspaceObjects
  ) {
    return failure(
      CODE.RESOURCE_LIMIT,
      "expectedObjectRevisions",
      "Invalid object revision collection.",
    );
  }

  const collector = createCollector();

  let previousId = null;

  for (const entry of entries) {
    if (
      !hasExactKeys(entry, ["objectId", "revision"]) ||
      !isIdentifier(entry.objectId) ||
      !isRevision(entry.revision)
    ) {
      collector.add(
        CODE.INVALID_REVISION,
        "expectedObjectRevisions",
        "Invalid object revision descriptor.",
      );

      continue;
    }

    if (previousId !== null && compareText(previousId, entry.objectId) >= 0) {
      collector.add(
        CODE.INVALID_REVISION,
        "expectedObjectRevisions",
        "Object revision identifiers must be unique and sorted.",
      );
    }

    previousId = entry.objectId;
  }

  return createReport(collector);
}

export function validateTransactionRequest(request) {
  const dataReport = validateTransactionData(request);

  if (!dataReport.valid) {
    return dataReport;
  }

  if (!hasExactKeys(request, REQUEST_KEYS)) {
    return failure(
      CODE.INVALID_REQUEST,
      "request",
      "Invalid transaction request structure.",
    );
  }

  const collector = createCollector();

  collector.append(validateTransactionDescriptor(request.descriptor));

  if (
    !isIdentifier(request.requestId) ||
    !isIdentifier(request.workspaceId) ||
    !isRevision(request.expectedWorkspaceRevision)
  ) {
    collector.add(
      CODE.INVALID_REQUEST,
      "request",
      "Invalid transaction request identity.",
    );
  }

  collector.append(
    validateObjectRevisionEntries(request.expectedObjectRevisions),
  );

  if (
    typeof request.expectedSnapshotToken !== "string" ||
    request.expectedSnapshotToken.length === 0
  ) {
    collector.add(
      CODE.INVALID_SNAPSHOT,
      "request.expectedSnapshotToken",
      "Original snapshot token is required.",
    );
  }

  if (
    !isTimestamp(request.requestedAtMs) ||
    !Number.isSafeInteger(request.timeoutMs) ||
    request.timeoutMs < LIMITS.minimumTimeoutMs ||
    request.timeoutMs > LIMITS.maximumTimeoutMs ||
    !isTimestamp(request.deadlineAtMs) ||
    request.deadlineAtMs !== request.requestedAtMs + request.timeoutMs
  ) {
    collector.add(
      CODE.INVALID_TIMEOUT,
      "request.timeoutMs",
      "Invalid transaction timeout contract.",
    );
  }

  if (
    request.contractVersion !== COMMAND_TRANSACTION_CONTRACT_VERSION ||
    request.mode !== COMMAND_TRANSACTION_MODE
  ) {
    collector.add(
      CODE.INVALID_REQUEST,
      "request",
      "Transaction request contract mismatch.",
    );
  }

  if (
    request.executionEnabled !== false ||
    request.commitEnabled !== false ||
    request.rollbackEnabled !== false
  ) {
    collector.add(
      CODE.RESTRICTED_CAPABILITY,
      "request",
      "Active transaction execution is forbidden.",
    );
  }

  if (!collector.valid) {
    return createReport(collector);
  }

  if (
    request.workspaceId !== request.descriptor.workspaceId ||
    request.expectedWorkspaceRevision !== request.descriptor.baseRevision
  ) {
    collector.add(
      CODE.INVALID_REQUEST,
      "request",
      "Transaction request and descriptor identity mismatch.",
    );
  }

  for (const entry of request.descriptor.entries) {
    const commandRequest = entry.request;

    if (commandRequest.requestId === request.requestId) {
      collector.add(
        CODE.DUPLICATE_REQUEST,
        "request.requestId",
        "Transaction and command request identifiers must differ.",
      );
    }

    if (
      commandRequest.expectedSnapshotToken !== request.expectedSnapshotToken ||
      !sameData(
        commandRequest.expectedObjectRevisions,
        request.expectedObjectRevisions,
      )
    ) {
      collector.add(
        CODE.STALE_SNAPSHOT,
        `entries.${entry.order}`,
        "Command and transaction snapshot contracts differ.",
      );
    }

    if (commandRequest.requestedAtMs > request.requestedAtMs) {
      collector.add(
        CODE.INVALID_TIMEOUT,
        `entries.${entry.order}`,
        "Transaction cannot precede a contained command request.",
      );
    }

    if (commandRequest.deadlineAtMs <= request.requestedAtMs) {
      collector.add(
        CODE.TIMED_OUT,
        `entries.${entry.order}`,
        "Contained command was already expired when the transaction was requested.",
      );
    }
  }

  return createReport(collector);
}

export function createTransactionRequest({
  requestId,

  descriptor,

  snapshot,

  requestedAtMs = 0,

  timeoutMs = LIMITS.maximumTimeoutMs,
}) {
  requireValid(
    inspectTransactionRestrictions(),
    "Transaction restrictions are not satisfied.",
  );

  requireValid(
    validateTransactionDescriptorSnapshot(descriptor, snapshot),
    "Transaction snapshot compatibility failed.",
  );

  const request = {
    requestId,

    descriptor,

    workspaceId: snapshot.workspaceId,

    expectedWorkspaceRevision: snapshot.revision,

    expectedObjectRevisions: getObjectRevisionEntries(snapshot),

    expectedSnapshotToken: createTransactionSnapshotToken(snapshot),

    requestedAtMs,

    timeoutMs,

    deadlineAtMs: requestedAtMs + timeoutMs,

    contractVersion: COMMAND_TRANSACTION_CONTRACT_VERSION,

    mode: COMMAND_TRANSACTION_MODE,

    executionEnabled: false,

    commitEnabled: false,

    rollbackEnabled: false,
  };

  requireValid(
    validateTransactionRequest(request),
    "Invalid transaction request.",
  );

  return immutableData(request);
}

export function tryCreateTransactionRequest(input) {
  return safeFactory(createTransactionRequest, input);
}

// ============================================================
// 24. STALE REQUEST PROTECTION
// ============================================================

export function validateTransactionSnapshotFreshness(request, snapshot) {
  const collector = createCollector();

  collector.append(validateTransactionRequest(request));

  collector.append(validateTransactionSnapshot(snapshot));

  if (!collector.valid) {
    return createReport(collector);
  }

  if (
    request.workspaceId !== snapshot.workspaceId ||
    request.expectedWorkspaceRevision !== snapshot.revision
  ) {
    collector.add(
      CODE.STALE_WORKSPACE,
      "snapshot.revision",
      "Workspace identity or revision changed.",
    );
  }

  if (
    !sameData(
      request.expectedObjectRevisions,

      getObjectRevisionEntries(snapshot),
    )
  ) {
    collector.add(
      CODE.STALE_OBJECT,
      "snapshot.objects",
      "Object revisions changed.",
    );
  }

  if (
    request.expectedSnapshotToken !== createTransactionSnapshotToken(snapshot)
  ) {
    collector.add(
      CODE.STALE_SNAPSHOT,
      "snapshot",
      "Workspace snapshot contents changed.",
    );
  }

  collector.append(
    validateTransactionDescriptorSnapshot(request.descriptor, snapshot),
  );

  return createReport(collector, {
    freshnessVerified: collector.valid,
  });
}

// ============================================================
// 25. TRANSACTION CONTEXT
// ============================================================

const CONTEXT_KEYS = Object.freeze([
  "observedAtMs",

  "cancelledTransactionIds",

  "completedTransactionIds",

  "activeTransactions",

  "executorContext",

  "parentTransactionId",
]);

export function validateTransactionContext(context) {
  const dataReport = validateTransactionData(context);

  if (!dataReport.valid) {
    return dataReport;
  }

  if (!hasExactKeys(context, CONTEXT_KEYS)) {
    return failure(
      CODE.INVALID_CONTEXT,
      "context",
      "Invalid transaction context.",
    );
  }

  const collector = createCollector();

  if (!isTimestamp(context.observedAtMs)) {
    collector.add(
      CODE.INVALID_CONTEXT,
      "context.observedAtMs",
      "Invalid observation timestamp.",
    );
  }

  collector.append(
    validateIdentifierList(
      context.cancelledTransactionIds,

      LIMITS.maximumCancelledTransactions,

      "context.cancelledTransactionIds",
    ),
  );

  collector.append(
    validateIdentifierList(
      context.completedTransactionIds,

      LIMITS.maximumCompletedTransactions,

      "context.completedTransactionIds",
    ),
  );

  collector.append(validateExecutorContext(context.executorContext));

  if (context.executorContext?.observedAtMs !== context.observedAtMs) {
    collector.add(
      CODE.INVALID_CONTEXT,
      "context.executorContext.observedAtMs",
      "Transaction and executor observation timestamps must match.",
    );
  }

  if (context.parentTransactionId !== null) {
    collector.add(
      CODE.NESTED_TRANSACTION,
      "context.parentTransactionId",
      "Nested transaction contexts are disabled.",
    );
  }

  if (
    !Array.isArray(context.activeTransactions) ||
    context.activeTransactions.length > LIMITS.maximumActiveTransactions
  ) {
    collector.add(
      CODE.RESOURCE_LIMIT,
      "context.activeTransactions",
      "Active transaction budget exceeded.",
    );

    return createReport(collector);
  }

  const transactionIds = new Set();

  const requestIds = new Set();

  const workspaceIds = new Set();

  for (const active of context.activeTransactions) {
    if (
      !hasExactKeys(active, ["transactionId", "requestId", "workspaceId"]) ||
      !isIdentifier(active.transactionId) ||
      !isIdentifier(active.requestId) ||
      !isIdentifier(active.workspaceId)
    ) {
      collector.add(
        CODE.INVALID_CONTEXT,
        "context.activeTransactions",
        "Invalid active transaction descriptor.",
      );

      continue;
    }

    if (
      transactionIds.has(active.transactionId) ||
      requestIds.has(active.requestId)
    ) {
      collector.add(
        CODE.DUPLICATE_TRANSACTION,
        "context.activeTransactions",
        "Duplicate active transaction identity.",
      );
    }

    if (workspaceIds.has(active.workspaceId)) {
      collector.add(
        CODE.CONCURRENT_TRANSACTION,
        "context.activeTransactions",
        "Multiple active transactions target the same workspace.",
      );
    }

    transactionIds.add(active.transactionId);

    requestIds.add(active.requestId);

    workspaceIds.add(active.workspaceId);
  }

  return createReport(collector, {
    actualLockAcquired: false,

    activeTransactionCount: context.activeTransactions.length,
  });
}

export function createTransactionContext({
  observedAtMs = 0,

  cancelledTransactionIds = [],

  completedTransactionIds = [],

  activeTransactions = [],

  executorContext = {
    observedAtMs,

    cancelledRequestIds: [],

    activeRequests: [],

    completedRequestIds: [],

    transactionActive: false,
  },

  parentTransactionId = null,
} = {}) {
  const context = {
    observedAtMs,

    cancelledTransactionIds,

    completedTransactionIds,

    activeTransactions,

    executorContext,

    parentTransactionId,
  };

  requireValid(
    validateTransactionContext(context),
    "Invalid transaction context.",
  );

  return immutableData(context);
}

// ============================================================
// 26. CANCELLATION CONTRACT
// ============================================================

export function validateTransactionCancellation(request, context) {
  const collector = createCollector();

  collector.append(validateTransactionRequest(request));

  collector.append(validateTransactionContext(context));

  if (!collector.valid) {
    return createReport(collector);
  }

  if (context.cancelledTransactionIds.includes(request.descriptor.id)) {
    collector.add(
      CODE.CANCELLED,
      "request.descriptor.id",
      "Transaction has been cancelled.",
    );
  }

  if (context.executorContext.cancelledRequestIds.includes(request.requestId)) {
    collector.add(
      CODE.CANCELLED,
      "request.requestId",
      "Transaction request has been cancelled.",
    );
  }

  for (const entry of request.descriptor.entries) {
    if (
      context.executorContext.cancelledRequestIds.includes(
        entry.request.requestId,
      )
    ) {
      collector.add(
        CODE.CANCELLED,
        `entries.${entry.order}`,
        "A contained command request has been cancelled.",
      );
    }
  }

  return createReport(collector, {
    cancellationInterruptEnabled: false,
  });
}

// ============================================================
// 27. TIMEOUT CONTRACT
// ============================================================

export function validateTransactionTimeout(request, context) {
  const collector = createCollector();

  collector.append(validateTransactionRequest(request));

  collector.append(validateTransactionContext(context));

  if (!collector.valid) {
    return createReport(collector);
  }

  if (context.observedAtMs < request.requestedAtMs) {
    collector.add(
      CODE.INVALID_TIMEOUT,
      "context.observedAtMs",
      "Observation precedes transaction creation.",
    );
  }

  const effectiveDeadlineAtMs = Math.min(
    request.deadlineAtMs,

    ...request.descriptor.entries.map((entry) => entry.request.deadlineAtMs),
  );

  const timedOut = context.observedAtMs >= effectiveDeadlineAtMs;

  if (timedOut) {
    collector.add(
      CODE.TIMED_OUT,
      "request.deadlineAtMs",
      "Transaction or contained command deadline expired.",
    );
  }

  return createReport(collector, {
    elapsedMs: context.observedAtMs - request.requestedAtMs,

    effectiveDeadlineAtMs,

    remainingMs: Math.max(
      0,

      effectiveDeadlineAtMs - context.observedAtMs,
    ),

    timedOut,

    timerScheduled: false,

    hardTimeoutEnforced: false,
  });
}

// ============================================================
// 28. CONCURRENCY PROTECTION
// ============================================================

export function validateTransactionConcurrency(request, context) {
  const collector = createCollector();

  collector.append(validateTransactionRequest(request));

  collector.append(validateTransactionContext(context));

  if (!collector.valid) {
    return createReport(collector);
  }

  if (context.completedTransactionIds.includes(request.descriptor.id)) {
    collector.add(
      CODE.DUPLICATE_TRANSACTION,
      "request.descriptor.id",
      "Transaction identifier already completed.",
    );
  }

  const containedRequestIds = new Set([
    request.requestId,

    ...request.descriptor.entries.map((entry) => entry.request.requestId),
  ]);

  for (const active of context.activeTransactions) {
    if (
      active.transactionId === request.descriptor.id ||
      containedRequestIds.has(active.requestId)
    ) {
      collector.add(
        CODE.DUPLICATE_TRANSACTION,
        "context.activeTransactions",
        "Transaction or request is already active.",
      );
    }

    if (active.workspaceId === request.workspaceId) {
      collector.add(
        CODE.WORKSPACE_BUSY,
        "context.activeTransactions",
        "Another transaction targets this workspace.",
      );
    }
  }

  for (const active of context.executorContext.activeRequests) {
    if (active.workspaceId === request.workspaceId) {
      collector.add(
        CODE.WORKSPACE_BUSY,
        "context.executorContext.activeRequests",
        "An executor request is active for this workspace.",
      );
    }

    if (containedRequestIds.has(active.requestId)) {
      collector.add(
        CODE.DUPLICATE_REQUEST,
        "context.executorContext.activeRequests",
        "A transaction request identifier is already active.",
      );
    }
  }

  for (const id of context.executorContext.completedRequestIds) {
    if (containedRequestIds.has(id)) {
      collector.add(
        CODE.DUPLICATE_REQUEST,
        "context.executorContext.completedRequestIds",
        "A transaction request identifier already completed.",
      );
    }
  }

  return createReport(collector, {
    actualLockAcquired: false,

    transactionReserved: false,

    concurrencyEnforcementEnabled: false,
  });
}

// ============================================================
// 29. SEQUENTIAL DEPENDENCY PROTECTION
// ============================================================

export function validateTransactionSequentialEligibility(descriptor) {
  const report = validateTransactionDescriptor(descriptor);

  if (!report.valid) {
    return report;
  }

  const collector = createCollector();

  for (const entry of descriptor.entries) {
    for (const dependency of entry.dependencies) {
      if (
        dependency.type === TRANSACTION_DEPENDENCY_TYPE.REQUIRES_PRIOR_PROPOSAL
      ) {
        collector.add(
          CODE.SEQUENTIAL_SIMULATION_REQUIRED,
          `entries.${entry.order}.dependencies`,
          "This command requires an earlier proposal to be applied.",
        );
      }
    }
  }

  return createReport(collector, {
    originalSnapshotEvaluationOnly: true,

    sequentialApplicationEnabled: false,
  });
}

// ============================================================
// 30. CENTRALIZED PREFLIGHT
// ============================================================

export function validateTransactionPreflight(
  request,

  snapshot,

  context,
) {
  const collector = createCollector();

  collector.append(inspectTransactionRestrictions());

  collector.append(validateTransactionRequest(request));

  collector.append(validateTransactionSnapshot(snapshot));

  collector.append(validateTransactionContext(context));

  if (!collector.valid) {
    return createReport(collector);
  }

  collector.append(validateTransactionCancellation(request, context));

  collector.append(validateTransactionTimeout(request, context));

  collector.append(validateTransactionConcurrency(request, context));

  collector.append(validateTransactionSnapshotFreshness(request, snapshot));

  collector.append(
    validateTransactionSequentialEligibility(request.descriptor),
  );

  if (!collector.valid) {
    return createReport(collector);
  }

  for (const entry of request.descriptor.entries) {
    collector.append(
      validateExecutorPreflight(
        entry.request,

        snapshot,

        context.executorContext,
      ),

      `entries.${entry.order}`,
    );
  }

  return createReport(collector, {
    preflightPassed: collector.valid,

    commandCount: request.descriptor.commandCount,

    originalSnapshotOnly: true,
  });
}

// ============================================================
// 31. DISABLED COMMIT AND ROLLBACK METADATA
// ============================================================

export function createTransactionCommitMetadata(transactionId = null) {
  return deepFreeze({
    transactionId,

    transactionStarted: false,

    transactionExecuted: false,

    transactionCommitted: false,

    commitEnabled: false,

    commitAuthorized: false,

    committedObjectCount: 0,

    committedOperations: [],

    rollbackEnabled: false,

    rollbackRequired: false,

    rollbackPerformed: false,

    rollbackOperations: [],

    workspaceMutated: false,

    nestedTransactionsEnabled: false,
  });
}

// ============================================================
// 32. DISABLED HISTORY METADATA
// ============================================================

export function createTransactionHistoryMetadata(transactionId = null) {
  return deepFreeze({
    transactionId,

    historyEntryId: null,

    recordable: false,

    recorded: false,

    atomicHistoryEntryRequired: true,

    undoEnabled: false,

    redoEnabled: false,

    undoOperations: [],

    redoOperations: [],

    persistenceEnabled: false,
  });
}

// ============================================================
// 33. DETERMINISTIC TRANSACTION PLAN
// ============================================================

function buildTransactionPlan(request, snapshot, context) {
  const descriptor = request.descriptor;

  const revisionSimulation = createTransactionRevisionSimulation({
    baseRevision: descriptor.baseRevision,

    commandCount: descriptor.commandCount,

    revisionMode: descriptor.revisionMode,
  });

  return {
    contractVersion: COMMAND_TRANSACTION_CONTRACT_VERSION,

    mode: COMMAND_TRANSACTION_MODE,

    transactionId: descriptor.id,

    requestId: request.requestId,

    workspaceId: request.workspaceId,

    baseRevision: descriptor.baseRevision,

    commandCount: descriptor.commandCount,

    atomic: true,

    effectiveDeadlineAtMs: Math.min(
      request.deadlineAtMs,

      ...descriptor.entries.map((entry) => entry.request.deadlineAtMs),
    ),

    entries: descriptor.entries.map((entry) => ({
      order: entry.order,

      requestId: entry.request.requestId,

      commandId: entry.request.descriptor.id,

      commandType: entry.request.descriptor.type,

      dependencies: entry.dependencies,

      executorPlan: createExecutorExecutionPlan({
        request: entry.request,

        snapshot,

        context: context.executorContext,
      }),
    })),

    revisionSimulation,

    conflictPolicy: "reject-all-overlapping-object-targets",

    evaluationPolicy: "original-snapshot-only",

    proposalSource: "supplied-validated-executor-results",

    commit: createTransactionCommitMetadata(descriptor.id),

    history: createTransactionHistoryMetadata(descriptor.id),

    executionEnabled: false,

    transactionEnabled: false,

    commitEnabled: false,

    rollbackEnabled: false,

    workspaceMutationEnabled: false,
  };
}

export function createTransactionPlan({
  request,

  snapshot,

  context,
}) {
  requireValid(
    validateTransactionPreflight(request, snapshot, context),
    "Transaction preflight failed.",
  );

  const plan = buildTransactionPlan(
    immutableData(request),

    immutableData(snapshot),

    immutableData(context),
  );

  requireValid(
    validateTransactionData(plan),
    "Transaction plan exceeds its data budget.",
  );

  return immutableData(plan);
}

export function tryCreateTransactionPlan(input) {
  return safeFactory(createTransactionPlan, input);
}

export function validateTransactionPlan(
  plan,

  {
    request,

    snapshot,

    context,
  },
) {
  const report = validateTransactionData(plan);

  if (!report.valid) {
    return report;
  }

  try {
    const expected = createTransactionPlan({
      request,

      snapshot,

      context,
    });

    if (!sameData(plan, expected)) {
      return failure(
        CODE.INVALID_PLAN,
        "plan",
        "Transaction plan differs from its deterministic source.",
      );
    }

    return createReport(createCollector(), {
      planVerified: true,

      atomic: true,
    });
  } catch (error) {
    return (
      error.report ??
      failure(CODE.INVALID_PLAN, "plan", "Transaction plan validation failed.")
    );
  }
}

// ============================================================
// 34. EXECUTOR RESULT ENVELOPE
// ============================================================

function validateExecutorPreviewEnvelope(result, entry, snapshot) {
  if (
    !isPlainObject(result) ||
    result.valid !== true ||
    result.status !== EXECUTOR_STATUS.READY ||
    result.atomic !== true ||
    !isPlainObject(result.proposal) ||
    !Array.isArray(result.proposal.proposals)
  ) {
    return failure(
      CODE.NON_ATOMIC_PROPOSAL,
      "executorResult",
      "A complete atomic executor preview is required.",
    );
  }

  const collector = createCollector();

  if (
    result.requestId !== entry.request.requestId ||
    result.commandId !== entry.request.descriptor.id ||
    result.commandType !== entry.request.descriptor.type ||
    result.workspaceId !== snapshot.workspaceId ||
    result.expectedWorkspaceRevision !== snapshot.revision ||
    result.providerId !== entry.request.providerId
  ) {
    collector.add(
      CODE.INVALID_PROPOSAL,
      "executorResult",
      "Executor result identity mismatch.",
    );
  }

  for (const field of [
    "executionEnabled",

    "commitEnabled",

    "committed",

    "workspaceMutated",

    "geometryGenerated",

    "workerInvoked",

    "constraintsSolved",

    "snappingExecuted",

    "persistenceEnabled",
  ]) {
    if (result[field] !== false) {
      collector.add(
        CODE.RESTRICTED_CAPABILITY,
        `executorResult.${field}`,
        "Executor result contains an active capability.",
      );
    }
  }

  if (
    result.proposalCount !== result.proposal.proposals.length ||
    result.affectedObjectCount !== result.proposal.proposals.length
  ) {
    collector.add(
      CODE.INVALID_PROPOSAL,
      "executorResult.proposalCount",
      "Executor proposal count mismatch.",
    );
  }

  if (
    result.history?.recordable !== false ||
    result.history?.undoEnabled !== false ||
    result.history?.redoEnabled !== false ||
    result.transaction?.transactionEnabled !== false ||
    result.transaction?.rollbackEnabled !== false
  ) {
    collector.add(
      CODE.RESTRICTED_CAPABILITY,
      "executorResult",
      "Executor transaction or history capability is active.",
    );
  }

  return createReport(collector);
}

// ============================================================
// 35. PROPOSAL TARGET VALIDATION
// ============================================================
//
// Only metadata changes to existing objects are
// admitted by the transaction layer.
//
// No object creation, deletion or topology changes
// are accepted by this provisional adapter.
// ============================================================

function validateProposalTarget(proposal, snapshotObject, commandType) {
  if (
    !isPlainObject(proposal) ||
    !isIdentifier(proposal.objectId) ||
    typeof proposal.changed !== "boolean" ||
    !isPlainObject(proposal.before) ||
    !isPlainObject(proposal.after)
  ) {
    return failure(
      CODE.INVALID_PROPOSAL,
      "proposal",
      "Invalid object metadata proposal.",
    );
  }

  const collector = createCollector();

  if (
    !snapshotObject ||
    proposal.objectId !== snapshotObject.id ||
    proposal.before.id !== snapshotObject.id ||
    proposal.after.id !== snapshotObject.id
  ) {
    collector.add(
      CODE.INVALID_PROPOSAL,
      "proposal.objectId",
      "Proposal must target an existing workspace object.",
    );

    return createReport(collector);
  }

  if (!sameData(proposal.before, snapshotObject)) {
    collector.add(
      CODE.STALE_OBJECT,
      "proposal.before",
      "Proposal source differs from the original workspace object.",
    );
  }

  const allowedFieldByCommand = {
    "object.rename": "name",

    "object.visibility": "visible",

    "object.lock": "locked",
  };

  const allowedField = allowedFieldByCommand[commandType];

  if (!allowedField) {
    collector.add(
      CODE.UNSUPPORTED_COMMAND,
      "proposal",
      "Unsupported metadata proposal type.",
    );

    return createReport(collector);
  }

  const allowedFields = new Set([allowedField, "revision"]);

  const keys = new Set([
    ...Object.keys(proposal.before),

    ...Object.keys(proposal.after),
  ]);

  for (const key of keys) {
    if (
      !allowedFields.has(key) &&
      !sameData(proposal.before[key], proposal.after[key])
    ) {
      collector.add(
        CODE.INVALID_PROPOSAL,
        `proposal.after.${key}`,
        "Proposal modifies a field outside its allowed command contract.",
      );
    }
  }

  const fieldChanged = !sameData(
    proposal.before[allowedField],

    proposal.after[allowedField],
  );

  if (proposal.changed !== fieldChanged) {
    collector.add(
      CODE.INVALID_PROPOSAL,
      "proposal.changed",
      "Proposal change flag does not match the metadata change.",
    );
  }

  const beforeRevision = proposal.before.revision;

  const afterRevision = proposal.after.revision;

  if (
    !isRevision(beforeRevision) ||
    !isRevision(afterRevision) ||
    (fieldChanged
      ? afterRevision !== beforeRevision && afterRevision !== beforeRevision + 1
      : afterRevision !== beforeRevision)
  ) {
    collector.add(
      CODE.INVALID_REVISION,
      "proposal.after.revision",
      "Invalid proposed object revision metadata.",
    );
  }

  if (
    allowedField === "name" &&
    (typeof proposal.after.name !== "string" ||
      proposal.after.name.trim().length === 0 ||
      proposal.after.name.length > config.objects.maximumObjectNameLength)
  ) {
    collector.add(
      CODE.INVALID_PROPOSAL,
      "proposal.after.name",
      "Invalid proposed object name.",
    );
  }

  if (
    ["visible", "locked"].includes(allowedField) &&
    typeof proposal.after[allowedField] !== "boolean"
  ) {
    collector.add(
      CODE.INVALID_PROPOSAL,
      `proposal.after.${allowedField}`,
      "Invalid proposed object metadata value.",
    );
  }

  for (const field of [
    "committed",

    "executionEnabled",

    "materializationEnabled",

    "geometryGenerated",
  ]) {
    if (proposal[field] !== false) {
      collector.add(
        CODE.RESTRICTED_CAPABILITY,
        `proposal.${field}`,
        "Object proposal violates preview restrictions.",
      );
    }
  }

  return createReport(collector, {
    objectId: proposal.objectId,

    changed: proposal.changed,

    proposedRevision: afterRevision,

    actualRevisionChanged: false,
  });
}

// ============================================================
// 36. SUPPLIED EXECUTOR RESULT VALIDATION
// ============================================================

export function validateTransactionExecutorResults({
  request,

  snapshot,

  context,

  executorResults,
}) {
  const collector = createCollector();

  collector.append(validateTransactionPreflight(request, snapshot, context));

  collector.append(validateTransactionData(executorResults));

  if (!collector.valid) {
    return createReport(collector);
  }

  const entries = request.descriptor.entries;

  if (
    !Array.isArray(executorResults) ||
    executorResults.length !== entries.length ||
    executorResults.length > LIMITS.maximumCommands
  ) {
    return failure(
      CODE.NON_ATOMIC_PROPOSAL,
      "executorResults",
      "Exactly one executor result per transaction command is required.",
    );
  }

  const snapshotObjects = new Map(
    snapshot.objects.map((object) => [object.id, object]),
  );

  const seenRequestIds = new Set();

  let totalAffectedObjects = 0;

  for (let index = 0; index < entries.length; index += 1) {
    const entry = entries[index];

    const result = executorResults[index];

    const envelopeReport = validateExecutorPreviewEnvelope(
      result,
      entry,
      snapshot,
    );

    collector.append(envelopeReport, `executorResults.${index}`);

    if (!envelopeReport.valid) {
      continue;
    }

    if (seenRequestIds.has(result.requestId)) {
      collector.add(
        CODE.DUPLICATE_PROPOSAL,
        `executorResults.${index}`,
        "Duplicate executor result.",
      );
    }

    seenRequestIds.add(result.requestId);

    totalAffectedObjects += result.proposal.proposals.length;

    if (totalAffectedObjects > LIMITS.maximumAffectedObjects) {
      collector.add(
        CODE.RESOURCE_LIMIT,
        "executorResults",
        "Total affected object budget exceeded.",
      );

      return createReport(collector);
    }

    const localTargets = new Set();

    let changedCount = 0;

    for (const proposal of result.proposal.proposals) {
      const targetReport = validateProposalTarget(
        proposal,

        snapshotObjects.get(proposal?.objectId),

        entry.request.descriptor.type,
      );

      collector.append(
        targetReport,

        `executorResults.${index}.proposal`,
      );

      if (!targetReport.valid) {
        continue;
      }

      if (localTargets.has(proposal.objectId)) {
        collector.add(
          CODE.DUPLICATE_PROPOSAL,
          `executorResults.${index}.proposal`,
          "Duplicate object target inside one command.",
        );
      }

      localTargets.add(proposal.objectId);

      if (proposal.changed) {
        changedCount += 1;
      }
    }

    if (result.changedObjectCount !== changedCount) {
      collector.add(
        CODE.INVALID_PROPOSAL,
        `executorResults.${index}.changedObjectCount`,
        "Changed object count mismatch.",
      );
    }

    if (!collector.valid) {
      continue;
    }

    try {
      // Step 5.6.2 validates results by deterministic
      // preview reevaluation. This does not execute
      // active CAD commands or apply proposals.

      collector.append(
        validateExecutorResult(
          immutableData(result),

          {
            request: immutableData(entry.request),

            snapshot: immutableData(snapshot),

            context: immutableData(context.executorContext),
          },
        ),

        `executorResults.${index}`,
      );
    } catch {
      collector.add(
        CODE.INVALID_PROPOSAL,
        `executorResults.${index}`,
        "Executor result validation failed safely.",
      );
    }
  }

  return createReport(collector, {
    resultCount: executorResults.length,

    totalAffectedObjects,

    allResultsVerified: collector.valid,

    activeCommandExecuted: false,
  });
}

// ============================================================
// 37. OVERLAPPING OBJECT CONFLICT DETECTION
// ============================================================

export function detectTransactionObjectConflicts(executorResults) {
  const dataReport = validateTransactionData(executorResults);

  if (!dataReport.valid) {
    return dataReport;
  }

  if (
    !Array.isArray(executorResults) ||
    executorResults.length > LIMITS.maximumCommands
  ) {
    return failure(
      CODE.RESOURCE_LIMIT,
      "executorResults",
      "Invalid executor result collection.",
    );
  }

  const collector = createCollector();

  const ownerByObject = new Map();

  const conflicts = [];

  let affectedObjects = 0;

  for (const result of executorResults) {
    if (
      !isIdentifier(result?.requestId) ||
      !Array.isArray(result?.proposal?.proposals)
    ) {
      collector.add(
        CODE.INVALID_PROPOSAL,
        "executorResults",
        "Invalid proposal target collection.",
      );

      continue;
    }

    for (const proposal of result.proposal.proposals) {
      affectedObjects += 1;

      if (affectedObjects > LIMITS.maximumAffectedObjects) {
        collector.add(
          CODE.RESOURCE_LIMIT,
          "executorResults",
          "Affected object budget exceeded.",
        );

        return createReport(collector, {
          conflicts,
        });
      }

      if (!isIdentifier(proposal?.objectId)) {
        collector.add(
          CODE.INVALID_IDENTIFIER,
          "proposal.objectId",
          "Invalid proposal target identifier.",
        );

        continue;
      }

      const previous = ownerByObject.get(proposal.objectId);

      if (previous !== undefined) {
        conflicts.push({
          objectId: proposal.objectId,

          firstRequestId: previous,

          secondRequestId: result.requestId,

          resolution: "reject-transaction",

          automaticallyResolved: false,
        });

        collector.add(
          CODE.OBJECT_CONFLICT,
          "executorResults",
          "Multiple proposals target the same workspace object.",
        );
      } else {
        ownerByObject.set(
          proposal.objectId,

          result.requestId,
        );
      }
    }
  }

  return createReport(collector, {
    conflicts,

    conflictCount: conflicts.length,

    uniqueAffectedObjects: ownerByObject.size,

    conflictFree: collector.valid,

    semanticConflictCoverageVerified: false,

    automaticMergeEnabled: false,
  });
}

// ============================================================
// 38. ATOMIC PROPOSAL AGGREGATION
// ============================================================

export function validateTransactionAtomicAggregation(input) {
  const collector = createCollector();

  collector.append(validateTransactionExecutorResults(input));

  if (!collector.valid) {
    return createReport(collector);
  }

  const conflicts = detectTransactionObjectConflicts(input.executorResults);

  collector.append(conflicts);

  return createReport(collector, {
    atomic: collector.valid,

    conflictCount: conflicts.conflictCount,

    conflicts: conflicts.conflicts,

    uniqueAffectedObjects: conflicts.uniqueAffectedObjects,

    partialAggregationAllowed: false,

    proposalsApplied: false,
  });
}

function buildProposalAggregation(request, executorResults) {
  const groups = executorResults.map((result, order) => ({
    order,

    requestId: result.requestId,

    commandId: result.commandId,

    commandType: result.commandType,

    providerId: result.providerId,

    affectedObjectIds: result.proposal.proposals
      .map((proposal) => proposal.objectId)
      .sort(compareText),

    proposalCount: result.proposalCount,

    changedObjectCount: result.changedObjectCount,

    proposals: result.proposal.proposals,
  }));

  const affectedObjectIds = [
    ...new Set(groups.flatMap((group) => group.affectedObjectIds)),
  ].sort(compareText);

  return {
    transactionId: request.descriptor.id,

    requestId: request.requestId,

    workspaceId: request.workspaceId,

    baseRevision: request.expectedWorkspaceRevision,

    atomic: true,

    groupCount: groups.length,

    groups,

    affectedObjectIds,

    affectedObjectCount: affectedObjectIds.length,

    proposalCount: groups.reduce(
      (total, group) => total + group.proposalCount,

      0,
    ),

    changedObjectCount: groups.reduce(
      (total, group) => total + group.changedObjectCount,

      0,
    ),

    conflictCount: 0,

    proposalApplicationEnabled: false,

    proposalsApplied: false,

    executionEnabled: false,

    commitEnabled: false,

    workspaceMutated: false,

    geometryGenerated: false,
  };
}

export function createTransactionProposalAggregation(input) {
  requireValid(
    validateTransactionAtomicAggregation(input),
    "Atomic transaction aggregation failed.",
  );

  const aggregation = buildProposalAggregation(
    input.request,

    input.executorResults,
  );

  requireValid(
    validateTransactionData(aggregation),
    "Transaction aggregation exceeds its data budget.",
  );

  return immutableData(aggregation);
}

export function validateTransactionProposalAggregation(aggregation, input) {
  const report = validateTransactionData(aggregation);

  if (!report.valid) {
    return report;
  }

  try {
    const expected = createTransactionProposalAggregation(input);

    if (!sameData(aggregation, expected)) {
      return failure(
        CODE.INVALID_PROPOSAL,
        "aggregation",
        "Aggregation differs from its validated source.",
      );
    }

    return createReport(createCollector(), {
      aggregationVerified: true,

      atomic: true,
    });
  } catch (error) {
    return (
      error.report ??
      failure(
        CODE.INVALID_PROPOSAL,
        "aggregation",
        "Transaction aggregation validation failed.",
      )
    );
  }
}

// ============================================================
// 39. FAILURE STATUS RESOLUTION
// ============================================================

function resolveFailureStatus(report) {
  const codes = new Set((report?.issues ?? []).map((issue) => issue.code));

  if (codes.has(CODE.CANCELLED)) {
    return STATUS.CANCELLED;
  }

  if (codes.has(CODE.TIMED_OUT)) {
    return STATUS.TIMED_OUT;
  }

  if (
    codes.has(CODE.STALE_WORKSPACE) ||
    codes.has(CODE.STALE_OBJECT) ||
    codes.has(CODE.STALE_SNAPSHOT)
  ) {
    return STATUS.STALE;
  }

  if (codes.has(CODE.OBJECT_CONFLICT)) {
    return STATUS.CONFLICTED;
  }

  if (
    codes.has(CODE.RESTRICTED_CAPABILITY) ||
    codes.has(CODE.UNSUPPORTED_COMMAND) ||
    codes.has(CODE.UNSUPPORTED_PROVIDER) ||
    codes.has(CODE.NESTED_TRANSACTION) ||
    codes.has(CODE.WORKSPACE_BUSY) ||
    codes.has(CODE.CONCURRENT_TRANSACTION) ||
    codes.has(CODE.SEQUENTIAL_SIMULATION_REQUIRED) ||
    codes.has(CODE.EXECUTION_DISABLED) ||
    codes.has(CODE.INTEGRATION_UNVERIFIED) ||
    codes.has("provider-unavailable")
  ) {
    return STATUS.BLOCKED;
  }

  if (codes.has(CODE.INTERNAL_FAILURE) || codes.has("provider-failed")) {
    return STATUS.FAILED;
  }

  return STATUS.INVALID;
}

// ============================================================
// 40. IMMUTABLE TRANSACTION RESULT
// ============================================================

function buildTransactionResult({
  request = null,

  status,

  lifecycle,

  plan = null,

  aggregation = null,

  issues = [],
}) {
  const valid = status === STATUS.READY;

  const transactionId = isIdentifier(request?.descriptor?.id)
    ? request.descriptor.id
    : null;

  return {
    version: COMMAND_TRANSACTION_VERSION,

    contractVersion: COMMAND_TRANSACTION_CONTRACT_VERSION,

    mode: COMMAND_TRANSACTION_MODE,

    transactionId,

    requestId: isIdentifier(request?.requestId) ? request.requestId : null,

    workspaceId: isIdentifier(request?.workspaceId)
      ? request.workspaceId
      : null,

    baseRevision: isRevision(request?.expectedWorkspaceRevision)
      ? request.expectedWorkspaceRevision
      : null,

    status,

    valid,

    atomic: true,

    lifecycle,

    commandCount: valid ? request.descriptor.commandCount : 0,

    plan: valid ? plan : null,

    aggregation: valid ? aggregation : null,

    proposalCount: valid ? aggregation.proposalCount : 0,

    affectedObjectCount: valid ? aggregation.affectedObjectCount : 0,

    changedObjectCount: valid ? aggregation.changedObjectCount : 0,

    issues,

    commit: createTransactionCommitMetadata(transactionId),

    history: createTransactionHistoryMetadata(transactionId),

    executionEnabled: false,

    transactionEnabled: false,

    commitEnabled: false,

    rollbackEnabled: false,

    committed: false,

    rollbackPerformed: false,

    workspaceMutated: false,

    geometryGenerated: false,

    workerInvoked: false,

    constraintsSolved: false,

    snappingExecuted: false,

    sequentialSimulationExecuted: false,

    persistenceEnabled: false,

    runtimeVerified: false,
  };
}

function createFailedTransactionResult(
  request,

  report,

  lifecycle = [STATUS.DRAFT, STATUS.VALIDATING],
) {
  let status = resolveFailureStatus(report);

  const previous = lifecycle[lifecycle.length - 1];

  if (!canTransitionTransactionStatus(previous, status)) {
    status = STATUS.FAILED;
  }

  const result = buildTransactionResult({
    request,

    status,

    lifecycle: [...lifecycle, status],

    issues: report?.issues?.length
      ? report.issues
      : [
          createTransactionIssue(
            CODE.INVALID_DATA,
            "transaction",
            "Transaction validation failed.",
          ),
        ],
  });

  if (!validateTransactionData(result).valid) {
    return immutableData(
      buildTransactionResult({
        status: STATUS.FAILED,

        lifecycle: [STATUS.DRAFT, STATUS.VALIDATING, STATUS.FAILED],

        issues: [
          createTransactionIssue(
            CODE.RESOURCE_LIMIT,
            "result",
            "Transaction failure result exceeded its data budget.",
          ),
        ],
      }),
    );
  }

  return immutableData(result);
}

// ============================================================
// 41. PURE TRANSACTION PREVIEW
// ============================================================
//
// This function consumes supplied executor results.
//
// It does not dispatch commands, invoke the executor's
// active execution entry point or apply proposals.
//
// Upstream result validation may rebuild pure preview
// proposals for deterministic verification.
// ============================================================

export function evaluateTransactionPreview({
  request,

  snapshot,

  context,

  executorResults,
} = {}) {
  const lifecycle = [STATUS.DRAFT, STATUS.VALIDATING];

  let safeRequest = null;

  try {
    const requestReport = validateTransactionRequest(request);

    if (!requestReport.valid) {
      return createFailedTransactionResult(
        null,

        requestReport,

        lifecycle,
      );
    }

    safeRequest = immutableData(request);

    const collector = createCollector();

    collector.append(validateTransactionSnapshot(snapshot));

    collector.append(validateTransactionContext(context));

    collector.append(validateTransactionData(executorResults));

    if (!collector.valid) {
      return createFailedTransactionResult(
        safeRequest,

        createReport(collector),

        lifecycle,
      );
    }

    const source = immutableData(snapshot);

    const observation = immutableData(context);

    const suppliedResults = immutableData(executorResults);

    const preflight = validateTransactionPreflight(
      safeRequest,

      source,

      observation,
    );

    if (!preflight.valid) {
      return createFailedTransactionResult(
        safeRequest,

        preflight,

        lifecycle,
      );
    }

    const plan = buildTransactionPlan(
      safeRequest,

      source,

      observation,
    );

    const planReport = validateTransactionData(plan);

    if (!planReport.valid) {
      return createFailedTransactionResult(
        safeRequest,

        planReport,

        lifecycle,
      );
    }

    lifecycle.push(STATUS.PLANNED);

    lifecycle.push(STATUS.AGGREGATING);

    const aggregationReport = validateTransactionAtomicAggregation({
      request: safeRequest,

      snapshot: source,

      context: observation,

      executorResults: suppliedResults,
    });

    if (!aggregationReport.valid) {
      return createFailedTransactionResult(
        safeRequest,

        aggregationReport,

        lifecycle,
      );
    }

    const aggregation = buildProposalAggregation(
      safeRequest,

      suppliedResults,
    );

    const result = buildTransactionResult({
      request: safeRequest,

      status: STATUS.READY,

      lifecycle: [...lifecycle, STATUS.READY],

      plan,

      aggregation,
    });

    const resultReport = validateTransactionData(result);

    if (!resultReport.valid) {
      return createFailedTransactionResult(
        safeRequest,

        resultReport,

        lifecycle,
      );
    }

    return immutableData(result);
  } catch {
    return createFailedTransactionResult(
      safeRequest,

      failure(
        CODE.INTERNAL_FAILURE,
        "transaction",
        "Transaction preview failed safely.",
      ),

      lifecycle,
    );
  }
}

// ============================================================
// 42. TRANSACTION RESULT VALIDATION
// ============================================================

export function validateTransactionResult(
  result,

  input,
) {
  const dataReport = validateTransactionData(result);

  if (!dataReport.valid) {
    return dataReport;
  }

  if (!isPlainObject(result)) {
    return failure(
      CODE.INVALID_RESULT,
      "result",
      "Invalid transaction result structure.",
    );
  }

  const collector = createCollector();

  collector.append(validateTransactionLifecycle(result.lifecycle));

  if (
    !isTransactionTerminalStatus(result.status) ||
    !Array.isArray(result.lifecycle) ||
    result.lifecycle.at(-1) !== result.status
  ) {
    collector.add(
      CODE.INVALID_RESULT,
      "result.status",
      "Transaction status and lifecycle mismatch.",
    );
  }

  if (result.valid !== (result.status === STATUS.READY)) {
    collector.add(
      CODE.INVALID_RESULT,
      "result.valid",
      "Transaction validity and status mismatch.",
    );
  }

  if (result.atomic !== true) {
    collector.add(
      CODE.NON_ATOMIC_PROPOSAL,
      "result.atomic",
      "Transaction result must be atomic.",
    );
  }

  for (const field of [
    "executionEnabled",

    "transactionEnabled",

    "commitEnabled",

    "rollbackEnabled",

    "committed",

    "rollbackPerformed",

    "workspaceMutated",

    "geometryGenerated",

    "workerInvoked",

    "constraintsSolved",

    "snappingExecuted",

    "sequentialSimulationExecuted",

    "persistenceEnabled",
  ]) {
    if (result[field] !== false) {
      collector.add(
        CODE.RESTRICTED_CAPABILITY,
        `result.${field}`,
        "Transaction result contains an active capability.",
      );
    }
  }

  if (
    result.valid === false &&
    (result.plan !== null ||
      result.aggregation !== null ||
      result.proposalCount !== 0 ||
      result.affectedObjectCount !== 0 ||
      result.changedObjectCount !== 0)
  ) {
    collector.add(
      CODE.NON_ATOMIC_PROPOSAL,
      "result",
      "Failed transactions must not expose partial proposals.",
    );
  }

  if (!collector.valid) {
    return createReport(collector);
  }

  try {
    const expected = evaluateTransactionPreview(input);

    if (!sameData(result, expected)) {
      collector.add(
        CODE.INVALID_RESULT,
        "result",
        "Transaction result differs from deterministic validation.",
      );
    }
  } catch {
    collector.add(
      CODE.INVALID_RESULT,
      "result",
      "Transaction result validation failed.",
    );
  }

  return createReport(collector, {
    resultVerified: collector.valid,

    previewReady: collector.valid && result.status === STATUS.READY,
  });
}

// ============================================================
// 43. SUPPLIED TRANSACTION BATCH VALIDATION
// ============================================================
//
// Validation only. No transaction queue is created.
// ============================================================

export function validateTransactionRequestBatch(requests) {
  const dataReport = validateTransactionData(requests);

  if (!dataReport.valid) {
    return dataReport;
  }

  if (
    !Array.isArray(requests) ||
    requests.length === 0 ||
    requests.length > LIMITS.maximumActiveTransactions
  ) {
    return failure(
      CODE.RESOURCE_LIMIT,
      "requests",
      "Invalid transaction request batch size.",
    );
  }

  const collector = createCollector();

  const transactionIds = new Set();

  const requestIds = new Set();

  const commandIds = new Set();

  const workspaceIds = new Set();

  let totalCommands = 0;

  function addRequestId(id) {
    if (requestIds.has(id)) {
      collector.add(
        CODE.DUPLICATE_REQUEST,
        "requests",
        "Duplicate transaction or command request identifier.",
      );
    }

    requestIds.add(id);
  }

  for (const request of requests) {
    const report = validateTransactionRequest(request);

    collector.append(report);

    if (!report.valid) {
      continue;
    }

    if (transactionIds.has(request.descriptor.id)) {
      collector.add(
        CODE.DUPLICATE_TRANSACTION,
        "requests",
        "Duplicate transaction identifier.",
      );
    }

    transactionIds.add(request.descriptor.id);

    addRequestId(request.requestId);

    if (workspaceIds.has(request.workspaceId)) {
      collector.add(
        CODE.CONCURRENT_TRANSACTION,
        "requests",
        "Multiple supplied transactions target the same workspace.",
      );
    }

    workspaceIds.add(request.workspaceId);

    for (const entry of request.descriptor.entries) {
      totalCommands += 1;

      addRequestId(entry.request.requestId);

      const commandId = entry.request.descriptor.id;

      if (commandIds.has(commandId)) {
        collector.add(
          CODE.DUPLICATE_COMMAND,
          "requests",
          "Duplicate command identifier across transactions.",
        );
      }

      commandIds.add(commandId);
    }
  }

  collector.append(
    validateTransactionBudget({
      commands: totalCommands,

      activeTransactions: requests.length,
    }),
  );

  return createReport(collector, {
    transactionCount: requests.length,

    totalCommands,

    uniqueRequestCount: requestIds.size,

    uniqueCommandCount: commandIds.size,

    workspaceCount: workspaceIds.size,

    batchExecutionEnabled: false,
  });
}

// ============================================================
// 44. ACTIVE TRANSACTION BLOCKERS
// ============================================================

export function isCommandTransactionEnabled() {
  return false;
}

export function isTransactionCommitEnabled() {
  return false;
}

export function isTransactionRollbackEnabled() {
  return false;
}

export function getCommandTransactionStatus() {
  return deepFreeze({
    mode: COMMAND_TRANSACTION_MODE,

    descriptorValidationSupported: true,

    dependencyValidationSupported: true,

    transactionPlanningSupported: true,

    proposalAggregationSupported: true,

    revisionMetadataSupported: true,

    executionEnabled: false,

    registrationEnabled: false,

    transactionEnabled: false,

    commitEnabled: false,

    rollbackEnabled: false,

    undoEnabled: false,

    redoEnabled: false,

    sequentialSimulationEnabled: false,

    nestedTransactionsEnabled: false,

    workspaceMutationEnabled: false,

    geometryExecutionEnabled: false,

    workerExecutionEnabled: false,

    snappingExecutionEnabled: false,

    constraintSolvingEnabled: false,

    persistenceEnabled: false,

    actualConcurrencyLockEnabled: false,

    hardTimeoutEnforcementEnabled: false,
  });
}

function blockedOperation(path, message) {
  return createFailedTransactionResult(
    null,

    failure(CODE.EXECUTION_DISABLED, path, message),
  );
}

export function beginTransaction() {
  return blockedOperation(
    "transaction.begin",
    "Active transaction creation is disabled.",
  );
}

export function executeTransaction() {
  return blockedOperation(
    "transaction.execute",
    "Active transaction execution is disabled.",
  );
}

export function commitTransaction() {
  return blockedOperation(
    "transaction.commit",
    "Transaction commit is disabled.",
  );
}

export function rollbackTransaction() {
  return blockedOperation(
    "transaction.rollback",
    "Transaction rollback is disabled.",
  );
}

export function executeTransactionBatch() {
  return blockedOperation(
    "transaction.batch",
    "Transaction batch execution is disabled.",
  );
}

export function applyTransactionRevisionSimulation() {
  return blockedOperation(
    "transaction.simulation",
    "Sequential revision application is disabled.",
  );
}

// ============================================================
// 45. COMMAND COVERAGE DIAGNOSTICS
// ============================================================

export function getTransactionCommandCoverage() {
  const commandTypes = [
    ...new Set([
      ...Object.values(COMMAND_ID),

      ...TRANSACTION_SUPPORTED_COMMAND_TYPES,
    ]),
  ].sort(compareText);

  return immutableData(
    commandTypes.map((type) => {
      const report = validateTransactionCommandType(type);

      return {
        type,

        supported: report.valid,

        providerId: report.valid ? report.providerId : null,

        status: report.valid ? "preview-contract-available" : "blocked",

        aliasApplied: false,

        executionEnabled: false,
      };
    }),
  );
}

// ============================================================
// 46. INTEGRATION COMPATIBILITY
// ============================================================

export function validateCommandTransactionCompatibility() {
  const collector = createCollector();

  for (const [key, expected] of Object.entries(TRANSACTION_COORDINATES)) {
    if (
      BASIC_TOOLS_COORDINATES[key] !== expected ||
      EXECUTOR_COORDINATES[key] !== expected
    ) {
      collector.add(
        CODE.INVALID_SNAPSHOT,
        `coordinates.${key}`,
        "Shared coordinate contract mismatch.",
      );
    }
  }

  if (COMMAND_EXECUTOR_CONTRACT_VERSION !== 1) {
    collector.add(
      CODE.INTEGRATION_UNVERIFIED,
      "commandExecutor.contractVersion",
      "Unsupported executor contract version.",
    );
  }

  if (
    LIMITS.maximumCommands > EXECUTOR_LIMITS.maximumBatchRequests ||
    LIMITS.maximumAffectedObjects > EXECUTOR_LIMITS.maximumAffectedObjects
  ) {
    collector.add(
      CODE.RESOURCE_LIMIT,
      "limits",
      "Transaction limits exceed executor limits.",
    );
  }

  collector.append(inspectTransactionRestrictions());

  const executorCompatibility = validateCommandExecutorCompatibility();

  // Preserve earlier unresolved compatibility issues.
  // Do not silently convert them into passing checks.

  collector.append(executorCompatibility, "commandExecutor");

  const coverage = getTransactionCommandCoverage();

  const supportedCoverage = coverage.filter((entry) => entry.supported);

  return createReport(collector, {
    executorVersion: COMMAND_EXECUTOR_VERSION,

    executorContractVersion: COMMAND_EXECUTOR_CONTRACT_VERSION,

    supportedCommandCount: supportedCoverage.length,

    commandCoverage: coverage,

    executorCompatibility,

    sharedConfigReused: true,

    sharedConstantsReused: true,

    sharedSerializationReused: true,

    executorContractsReused: true,

    objectProviderReusedIndirectly: true,

    commandRegistryIntegrationVerified: false,

    commandValidationIntegrationVerified: false,

    objectProviderRuntimeVerified: false,

    transformProvidersVerified: false,

    arrayProvidersVerified: false,

    duplicateProviderVerified: false,

    deleteProviderVerified: false,

    sketchProvidersVerified: false,

    workspaceStoreIntegrationVerified: false,

    semanticReadWriteSetsVerified: false,

    sequentialSimulationVerified: false,

    actualTransactionExecutionVerified: false,

    historyIntegrationVerified: false,

    runtimeVerified: false,
  });
}

// ============================================================
// 47. CENTRALIZED DIAGNOSTICS
// ============================================================

export function createCommandTransactionDiagnostics() {
  return deepFreeze({
    version: COMMAND_TRANSACTION_VERSION,

    phase: COMMAND_TRANSACTION_PHASE,

    mode: COMMAND_TRANSACTION_MODE,

    coordinates: TRANSACTION_COORDINATES,

    limits: LIMITS,

    policy: TRANSACTION_POLICY,

    lifecycle: TRANSACTION_STATUS_TRANSITIONS,

    commandCoverage: getTransactionCommandCoverage(),

    restrictions: inspectTransactionRestrictions(),

    compatibility: validateCommandTransactionCompatibility(),

    execution: getCommandTransactionStatus(),

    acceptance: {
      phase4: "pending",

      phase5_1: "pending",

      phase5_2: "pending",

      phase5_3: "pending",

      phase5_4: "pending",

      phase5_5: "pending",

      phase5_6: "unverified",

      deferredPhase3Steps: 5,
    },

    runtimeVerified: false,

    technicalAcceptancePassed: false,
  });
}

// ============================================================
// 48. ISOLATED PURE-FUNCTION SELF-CHECKS
// ============================================================
//
// These checks do not create workspace objects,
// execute commands or invoke preview providers.
//
// Provider-dependent integration checks are exposed
// separately through supplied fixtures.
// ============================================================

export function runCommandTransactionSelfChecks() {
  const checks = [];

  function check(name, callback) {
    try {
      const passed = callback() === true;

      checks.push({
        name,

        passed,

        status: passed ? "passed" : "failed",
      });
    } catch (error) {
      checks.push({
        name,

        passed: false,

        status: "failed",

        message: String(error.message),
      });
    }
  }

  check(
    "Transaction execution disabled",

    () => !isCommandTransactionEnabled(),
  );

  check(
    "Transaction commit disabled",

    () => !isTransactionCommitEnabled(),
  );

  check(
    "Transaction rollback disabled",

    () => !isTransactionRollbackEnabled(),
  );

  check(
    "Restricted capabilities preserved",

    () => inspectTransactionRestrictions().valid,
  );

  check(
    "Valid lifecycle transition accepted",

    () => canTransitionTransactionStatus(STATUS.DRAFT, STATUS.VALIDATING),
  );

  check(
    "Invalid lifecycle transition rejected",

    () => !canTransitionTransactionStatus(STATUS.DRAFT, STATUS.READY),
  );

  check(
    "Terminal lifecycle cannot restart",

    () => !canTransitionTransactionStatus(STATUS.READY, STATUS.AGGREGATING),
  );

  check(
    "Complete successful lifecycle accepted",

    () =>
      validateTransactionLifecycle([
        STATUS.DRAFT,

        STATUS.VALIDATING,

        STATUS.PLANNED,

        STATUS.AGGREGATING,

        STATUS.READY,
      ]).valid,
  );

  check(
    "Invalid lifecycle rejected",

    () => !validateTransactionLifecycle([STATUS.DRAFT, STATUS.READY]).valid,
  );

  check(
    "Unknown lifecycle status rejected",

    () => !isTransactionStatus("unknown"),
  );

  check(
    "Serializable descriptor accepted",

    () =>
      validateTransactionData({
        id: "fixture-1",

        revision: 1,

        executionEnabled: false,
      }).valid,
  );

  check(
    "Non-finite number rejected",

    () =>
      !validateTransactionData({
        revision: Infinity,
      }).valid,
  );

  check(
    "Circular data rejected",

    () => {
      const value = {};

      value.self = value;

      return !validateTransactionData(value).valid;
    },
  );

  check(
    "Function payload rejected",

    () =>
      !validateTransactionData({
        callback: () => true,
      }).valid,
  );

  check(
    "Valid resource budget accepted",

    () =>
      validateTransactionBudget({
        commands: 2,

        affectedObjects: 2,

        dependencyEdges: 1,
      }).valid,
  );

  check(
    "Excessive command count rejected",

    () =>
      !validateTransactionBudget({
        commands: LIMITS.maximumCommands + 1,
      }).valid,
  );

  check(
    "Excessive affected object count rejected",

    () =>
      !validateTransactionBudget({
        affectedObjects: LIMITS.maximumAffectedObjects + 1,
      }).valid,
  );

  check(
    "Negative resource count rejected",

    () =>
      !validateTransactionBudget({
        commands: -1,
      }).valid,
  );

  check(
    "Unknown command blocked",

    () => !validateTransactionCommandType("unknown.command").valid,
  );

  check(
    "Nested transaction command blocked",

    () => !validateTransactionCommandType("transaction.batch").valid,
  );

  check(
    "History command blocked",

    () => !validateTransactionCommandType("history.undo").valid,
  );

  check(
    "Unverified transform command blocked",

    () => !validateTransactionCommandType("transform.move").valid,
  );

  check(
    "Object creation blocked",

    () => !validateTransactionCommandType("object.create").valid,
  );

  check(
    "Order-only dependency accepted",

    () =>
      validateTransactionDependency(
        createTransactionDependency({
          requestId: "request-1",
        }),
      ).valid,
  );

  check(
    "Dependency descriptor immutable",

    () =>
      Object.isFrozen(
        createTransactionDependency({
          requestId: "request-1",
        }),
      ),
  );

  check(
    "Unsupported dependency type rejected",

    () =>
      !validateTransactionDependency({
        requestId: "request-1",

        type: "unknown",
      }).valid,
  );

  check(
    "Acyclic dependency graph accepted",

    () => {
      const graph = new Map([
        ["request-1", []],

        ["request-2", ["request-1"]],

        ["request-3", ["request-2"]],
      ]);

      return findCycle(graph) === null;
    },
  );

  check(
    "Cyclic dependency graph detected",

    () => {
      const graph = new Map([
        ["request-1", ["request-2"]],

        ["request-2", ["request-1"]],
      ]);

      return Array.isArray(findCycle(graph));
    },
  );

  check(
    "Self dependency detected",

    () => {
      const graph = new Map([["request-1", ["request-1"]]]);

      return Array.isArray(findCycle(graph));
    },
  );

  check(
    "Canonical signature independent of key order",

    () =>
      canonicalString({
        first: 1,
        second: 2,
      }) ===
      canonicalString({
        second: 2,
        first: 1,
      }),
  );

  check(
    "Deterministic identifier hash",

    () => hashText("transaction-fixture") === hashText("transaction-fixture"),
  );

  check(
    "Original snapshot revision remains unchanged",

    () => {
      const simulation = createTransactionRevisionSimulation({
        baseRevision: 5,

        commandCount: 3,
      });

      return (
        simulation.actualFinalRevision === 5 &&
        simulation.actualRevisionChanged === false &&
        simulation.hypotheticalFinalRevision === null
      );
    },
  );

  check(
    "Sequential revision metadata generated",

    () => {
      const simulation = createTransactionRevisionSimulation({
        baseRevision: 5,

        commandCount: 3,

        revisionMode: TRANSACTION_REVISION_MODE.SEQUENTIAL_METADATA_ONLY,
      });

      return (
        simulation.hypotheticalFinalRevision === 8 &&
        simulation.actualFinalRevision === 5 &&
        simulation.revisionSimulationExecuted === false
      );
    },
  );

  check(
    "Revision simulation remains immutable",

    () => {
      const simulation = createTransactionRevisionSimulation({
        baseRevision: 1,

        commandCount: 2,
      });

      return (
        Object.isFrozen(simulation) &&
        Object.isFrozen(simulation.entries) &&
        Object.isFrozen(simulation.entries[0])
      );
    },
  );

  check(
    "Tampered revision metadata rejected",

    () => {
      const input = {
        baseRevision: 1,

        commandCount: 2,
      };

      const simulation = cloneData(createTransactionRevisionSimulation(input));

      simulation.actualFinalRevision = 3;

      return !validateTransactionRevisionSimulation(
        simulation,

        input,
      ).valid;
    },
  );

  check(
    "Revision overflow rejected",

    () => {
      try {
        createTransactionRevisionSimulation({
          baseRevision: Number.MAX_SAFE_INTEGER - 1,

          commandCount: 2,
        });

        return false;
      } catch {
        return true;
      }
    },
  );

  check(
    "Valid transaction context accepted",

    () =>
      validateTransactionContext(
        createTransactionContext({
          observedAtMs: 1000,
        }),
      ).valid,
  );

  check(
    "Nested transaction context rejected",

    () =>
      !validateTransactionContext({
        ...createTransactionContext(),

        parentTransactionId: "parent-transaction",
      }).valid,
  );

  check(
    "Mismatched observation timestamps rejected",

    () =>
      !validateTransactionContext({
        ...createTransactionContext(),

        observedAtMs: 1000,
      }).valid,
  );

  check(
    "Duplicate cancelled transaction rejected",

    () =>
      !validateTransactionContext({
        ...createTransactionContext(),

        cancelledTransactionIds: ["txn-1", "txn-1"],
      }).valid,
  );

  check(
    "Concurrent workspace transactions rejected",

    () =>
      !validateTransactionContext({
        ...createTransactionContext(),

        activeTransactions: [
          {
            transactionId: "txn-1",

            requestId: "request-1",

            workspaceId: "workspace-1",
          },

          {
            transactionId: "txn-2",

            requestId: "request-2",

            workspaceId: "workspace-1",
          },
        ],
      }).valid,
  );

  check(
    "Independent proposal targets accepted",

    () =>
      detectTransactionObjectConflicts([
        {
          requestId: "request-1",

          proposal: {
            proposals: [{ objectId: "object-1" }],
          },
        },

        {
          requestId: "request-2",

          proposal: {
            proposals: [{ objectId: "object-2" }],
          },
        },
      ]).valid,
  );

  check(
    "Overlapping proposal targets rejected",

    () => {
      const report = detectTransactionObjectConflicts([
        {
          requestId: "request-1",

          proposal: {
            proposals: [{ objectId: "object-1" }],
          },
        },

        {
          requestId: "request-2",

          proposal: {
            proposals: [{ objectId: "object-1" }],
          },
        },
      ]);

      return !report.valid && report.conflictCount === 1;
    },
  );

  check(
    "Commit metadata remains disabled",

    () => {
      const metadata = createTransactionCommitMetadata("txn-1");

      return (
        metadata.commitEnabled === false &&
        metadata.rollbackEnabled === false &&
        metadata.transactionCommitted === false &&
        metadata.committedOperations.length === 0
      );
    },
  );

  check(
    "History metadata remains disabled",

    () => {
      const metadata = createTransactionHistoryMetadata("txn-1");

      return (
        metadata.recordable === false &&
        metadata.undoEnabled === false &&
        metadata.redoEnabled === false
      );
    },
  );

  check(
    "Active transaction begin blocked",

    () => beginTransaction().status === STATUS.BLOCKED,
  );

  check(
    "Active transaction execution blocked",

    () => executeTransaction().status === STATUS.BLOCKED,
  );

  check(
    "Active transaction commit blocked",

    () => commitTransaction().status === STATUS.BLOCKED,
  );

  check(
    "Active rollback blocked",

    () => rollbackTransaction().status === STATUS.BLOCKED,
  );

  check(
    "Active transaction batch blocked",

    () => executeTransactionBatch().status === STATUS.BLOCKED,
  );

  check(
    "Sequential revision application blocked",

    () => applyTransactionRevisionSimulation().status === STATUS.BLOCKED,
  );

  check(
    "Blocked result contains no partial proposals",

    () => {
      const result = executeTransaction();

      return (
        result.valid === false &&
        result.plan === null &&
        result.aggregation === null &&
        result.proposalCount === 0 &&
        result.workspaceMutated === false
      );
    },
  );

  check(
    "Blocked result immutable",

    () => Object.isFrozen(executeTransaction()),
  );

  const passed = checks.filter((entry) => entry.passed).length;

  const failed = checks.length - passed;

  return deepFreeze({
    version: COMMAND_TRANSACTION_VERSION,

    phase: COMMAND_TRANSACTION_PHASE,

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

    isolatedChecksExecuted: true,

    providerIntegrationChecksExecuted: false,

    runtimeVerified: false,

    technicalAcceptancePassed: false,
  });
}

// ============================================================
// 49. SUPPLIED INTEGRATION FIXTURE CHECKS
// ============================================================
//
// Accepts a caller-supplied valid transaction request,
// original snapshot, context and executor results.
//
// No fabricated workspace or provider fixture is
// silently substituted.
// ============================================================

export function runTransactionIntegrationChecks(input) {
  const checks = [];

  function check(name, callback) {
    try {
      const passed = callback() === true;

      checks.push({
        name,

        passed,

        status: passed ? "passed" : "failed",
      });
    } catch (error) {
      checks.push({
        name,

        passed: false,

        status: "failed",

        message: String(error.message),
      });
    }
  }

  const inputReport = validateTransactionData(input);

  if (!inputReport.valid) {
    return deepFreeze({
      passed: false,

      checks: [],

      issues: inputReport.issues,

      integrationChecksExecuted: false,

      runtimeVerified: false,
    });
  }

  const source = immutableData(input);

  const { request, snapshot, context, executorResults } = source;

  const originalSnapshot = canonicalString(snapshot);

  const result = evaluateTransactionPreview(source);

  check(
    "Supplied transaction request accepted",

    () => validateTransactionRequest(request).valid,
  );

  check(
    "Original snapshot freshness verified",

    () => validateTransactionSnapshotFreshness(request, snapshot).valid,
  );

  check(
    "Transaction preflight accepted",

    () => validateTransactionPreflight(request, snapshot, context).valid,
  );

  check(
    "Supplied executor results verified",

    () =>
      validateTransactionExecutorResults({
        request,

        snapshot,

        context,

        executorResults,
      }).valid,
  );

  check(
    "Atomic transaction preview ready",

    () => result.valid && result.status === STATUS.READY,
  );

  check(
    "Original snapshot preserved",

    () =>
      canonicalString(snapshot) === originalSnapshot &&
      result.workspaceMutated === false,
  );

  check(
    "Deterministic transaction result",

    () => result.valid && validateTransactionResult(result, source).valid,
  );

  check(
    "Tampered result rejected",

    () => {
      if (!result.valid) {
        return false;
      }

      const modified = cloneData(result);

      modified.commitEnabled = true;

      return !validateTransactionResult(
        modified,

        source,
      ).valid;
    },
  );

  check(
    "Stale workspace revision rejected",

    () =>
      !validateTransactionSnapshotFreshness(
        request,

        {
          ...snapshot,

          revision: snapshot.revision + 1,
        },
      ).valid,
  );

  check(
    "Stale object revision rejected",

    () => {
      if (!Array.isArray(snapshot.objects) || snapshot.objects.length === 0) {
        return false;
      }

      const modified = cloneData(snapshot);

      modified.objects[0].revision += 1;

      return !validateTransactionSnapshotFreshness(
        request,

        modified,
      ).valid;
    },
  );

  check(
    "Cancellation prevents aggregation",

    () => {
      const cancelled = evaluateTransactionPreview({
        ...source,

        context: {
          ...context,

          cancelledTransactionIds: [
            ...new Set([
              ...context.cancelledTransactionIds,

              request.descriptor.id,
            ]),
          ],
        },
      });

      return (
        cancelled.status === STATUS.CANCELLED && cancelled.aggregation === null
      );
    },
  );

  check(
    "Deadline prevents aggregation",

    () => {
      const expired = evaluateTransactionPreview({
        ...source,

        context: {
          ...context,

          observedAtMs: request.deadlineAtMs,

          executorContext: {
            ...context.executorContext,

            observedAtMs: request.deadlineAtMs,
          },
        },
      });

      return (
        expired.status === STATUS.TIMED_OUT && expired.aggregation === null
      );
    },
  );

  check(
    "Missing executor results rejected",

    () =>
      !evaluateTransactionPreview({
        ...source,

        executorResults: [],
      }).valid,
  );

  check(
    "Duplicate transaction batch rejected",

    () => !validateTransactionRequestBatch([request, request]).valid,
  );

  check(
    "Ready result does not authorize commit",

    () =>
      result.valid &&
      result.commitEnabled === false &&
      result.committed === false &&
      result.history.recordable === false,
  );

  const passed = checks.filter((entry) => entry.passed).length;

  return deepFreeze({
    passed: passed === checks.length,

    summary: {
      total: checks.length,

      passed,

      failed: checks.length - passed,
    },

    checks,

    integrationChecksExecuted: true,

    suppliedFixtureOnly: true,

    actualWorkspaceIntegrationVerified: false,

    runtimeVerified: false,

    technicalAcceptancePassed: false,
  });
}

// ============================================================
// 50. DIAGNOSTIC REPORT HELPERS
// ============================================================

export function getCommandTransactionFailedChecks(report) {
  return immutableData(
    (report?.checks ?? []).filter((entry) => entry.passed === false),
  );
}

export function serializeCommandTransactionReport(report) {
  return JSON.stringify(report, null, 2);
}

export function printCommandTransactionReport(
  report = runCommandTransactionSelfChecks(),
) {
  console.table(report.checks ?? []);

  console.log(report.summary ?? report);

  return report;
}

// ============================================================
// 51. CENTRALIZED TRANSACTION SERVICE
// ============================================================

export const commandTransactionService = Object.freeze({
  version: COMMAND_TRANSACTION_VERSION,

  phase: COMMAND_TRANSACTION_PHASE,

  mode: COMMAND_TRANSACTION_MODE,

  statuses: STATUS,

  codes: CODE,

  limits: LIMITS,

  policy: TRANSACTION_POLICY,

  coordinates: TRANSACTION_COORDINATES,

  dependencyTypes: TRANSACTION_DEPENDENCY_TYPE,

  revisionModes: TRANSACTION_REVISION_MODE,

  validateData: validateTransactionData,

  validateBudget: validateTransactionBudget,

  isStatus: isTransactionStatus,

  isTerminalStatus: isTransactionTerminalStatus,

  getAllowedTransitions: getTransactionAllowedTransitions,

  canTransition: canTransitionTransactionStatus,

  validateTransition: validateTransactionStatusTransition,

  validateLifecycle: validateTransactionLifecycle,

  inspectRestrictions: inspectTransactionRestrictions,

  validateCommandType: validateTransactionCommandType,

  validateSnapshot: validateTransactionSnapshot,

  createSnapshot: createTransactionSnapshot,

  createSnapshotToken: createTransactionSnapshotToken,

  createDependency: createTransactionDependency,

  validateDependency: validateTransactionDependency,

  createCommandEntry: createTransactionCommandEntry,

  validateCommandEntry: validateTransactionCommandEntry,

  validateCommandCollection: validateTransactionCommandCollection,

  validateDependencies: validateTransactionDependencies,

  createRevisionSimulation: createTransactionRevisionSimulation,

  validateRevisionSimulation: validateTransactionRevisionSimulation,

  createDeterministicId: createDeterministicTransactionId,

  createDescriptor: createTransactionDescriptor,

  tryCreateDescriptor: tryCreateTransactionDescriptor,

  validateDescriptor: validateTransactionDescriptor,

  validateDescriptorSnapshot: validateTransactionDescriptorSnapshot,

  createRequest: createTransactionRequest,

  tryCreateRequest: tryCreateTransactionRequest,

  validateRequest: validateTransactionRequest,

  validateSnapshotFreshness: validateTransactionSnapshotFreshness,

  createContext: createTransactionContext,

  validateContext: validateTransactionContext,

  validateCancellation: validateTransactionCancellation,

  validateTimeout: validateTransactionTimeout,

  validateConcurrency: validateTransactionConcurrency,

  validateSequentialEligibility: validateTransactionSequentialEligibility,

  validatePreflight: validateTransactionPreflight,

  createCommitMetadata: createTransactionCommitMetadata,

  createHistoryMetadata: createTransactionHistoryMetadata,

  createPlan: createTransactionPlan,

  tryCreatePlan: tryCreateTransactionPlan,

  validatePlan: validateTransactionPlan,

  validateExecutorResults: validateTransactionExecutorResults,

  detectObjectConflicts: detectTransactionObjectConflicts,

  validateAtomicAggregation: validateTransactionAtomicAggregation,

  createProposalAggregation: createTransactionProposalAggregation,

  validateProposalAggregation: validateTransactionProposalAggregation,

  evaluatePreview: evaluateTransactionPreview,

  validateResult: validateTransactionResult,

  validateRequestBatch: validateTransactionRequestBatch,

  getExecutionStatus: getCommandTransactionStatus,

  begin: beginTransaction,

  execute: executeTransaction,

  commit: commitTransaction,

  rollback: rollbackTransaction,

  executeBatch: executeTransactionBatch,

  applyRevisionSimulation: applyTransactionRevisionSimulation,

  getCommandCoverage: getTransactionCommandCoverage,

  validateCompatibility: validateCommandTransactionCompatibility,

  diagnostics: createCommandTransactionDiagnostics,

  selfChecks: runCommandTransactionSelfChecks,

  integrationChecks: runTransactionIntegrationChecks,

  getFailedChecks: getCommandTransactionFailedChecks,

  serializeReport: serializeCommandTransactionReport,

  printReport: printCommandTransactionReport,
});

export default commandTransactionService;

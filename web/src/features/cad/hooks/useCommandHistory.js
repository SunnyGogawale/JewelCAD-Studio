/**
 * JewelCAD Studio
 *
 * Phase 5 — Basic CAD Tools
 * Step 5.6.5 — Command History Hook
 *
 * File:
 * web/src/features/cad/hooks/useCommandHistory.js
 *
 * Implementation:
 * Read-only, preview-only React hook.
 *
 * Responsibilities:
 * - Immutable history snapshot access
 * - Memoized history presentation models
 * - Past and future collection access
 * - History cursor access
 * - Command and transaction grouping
 * - History statistics and capacity diagnostics
 * - Workspace identity and revision protection
 * - Object revision compatibility
 * - Stale history detection
 * - Revision token validation
 * - Undo and redo eligibility diagnostics
 * - Disabled operation descriptors
 * - Branching and redo invalidation diagnostics
 * - Continuous command merge eligibility
 * - Stable callbacks
 * - Safe fallback states
 * - Integration diagnostics
 * - Isolated pure-function self-checks
 *
 * Restrictions:
 * - No actual history recording
 * - No command execution
 * - No undo or redo execution
 * - No transaction execution
 * - No proposal application
 * - No commit or rollback
 * - No Zustand mutation
 * - No workspace mutation
 * - No geometry generation
 * - No worker execution
 * - No constraint solving
 * - No snapping execution
 * - No project persistence
 */

import { useMemo, useCallback } from "react";

import {
  BASIC_TOOLS_HISTORY_CONFIG,
  BASIC_TOOLS_COORDINATES,
  BASIC_TOOLS_FEATURES,
  BASIC_TOOLS_RESTRICTED_CAPABILITIES,
} from "../config/basicToolsConfig.js";

import { isBasicPlainObject as isPlainObject } from "../utils/basicToolsUtils.js";

import {
  COMMAND_HISTORY_VERSION,
  COMMAND_HISTORY_CONTRACT_VERSION,
  COMMAND_HISTORY_ENTRY_TYPE,
  COMMAND_HISTORY_OPERATION,
  COMMAND_HISTORY_LIMITS,
  COMMAND_HISTORY_COORDINATES,
  COMMAND_HISTORY_MODE,
  validateCommandHistorySerializableData,
  validateCommandHistorySnapshot,
  validateCommandHistoryWorkspaceSnapshot,
  validateCommandHistoryCompatibility,
  validateCommandHistoryRevisionToken,
  validateCommandHistoryCapacity,
  validateCommandHistoryEntry,
  createCommandHistoryRevisionToken,
  createCommandHistorySnapshot,
  createCommandHistoryCommandEntry,
  createCommandHistoryTransactionEntry,
  createCommandHistoryWorkspaceSnapshot,
  createCommandHistoryUndoDescriptor,
  createCommandHistoryRedoDescriptor,
  createCommandHistoryBranchDescriptor,
  inspectCommandHistoryUndoEligibility,
  inspectCommandHistoryRedoEligibility,
  inspectCommandHistoryRedoInvalidation,
  inspectCommandHistoryMergeEligibility,
  inspectCommandHistoryDependencies,
  inspectCommandHistoryRestrictions,
  inspectCommandHistoryConfiguration,
  getCommandHistoryStatistics,
  isCommandHistoryIdentifier,
  isCommandHistoryExecutionEnabled,
  isCommandHistoryRecordingEnabled,
  isCommandHistoryUndoEnabled,
  isCommandHistoryRedoEnabled,
} from "../commands/commandHistory.js";

/* =========================================================
 * 01. MODULE METADATA
 * ======================================================= */

export const COMMAND_HISTORY_HOOK_VERSION = "1.0.0";

export const COMMAND_HISTORY_HOOK_PHASE = "5.6.5";

export const COMMAND_HISTORY_HOOK_CONTRACT_VERSION = 1;

export const COMMAND_HISTORY_HOOK_MODE = "read-only-preview";

export const COMMAND_HISTORY_HOOK_EXECUTION_ENABLED = false;

export const COMMAND_HISTORY_HOOK_MUTATION_ENABLED = false;

export const COMMAND_HISTORY_HOOK_PERSISTENCE_ENABLED = false;

/* =========================================================
 * 02. IMMUTABILITY UTILITIES
 * ======================================================= */

function deepFreeze(value) {
  if (value === null || typeof value !== "object") {
    return value;
  }

  for (const child of Object.values(value)) {
    deepFreeze(child);
  }

  return Object.freeze(value);
}

/**
 * Only use after successful serialization validation.
 *
 * Copies supplied data before freezing so that
 * caller-owned objects are never frozen or mutated.
 */
function immutableCopy(value) {
  return deepFreeze(JSON.parse(JSON.stringify(value)));
}

function hasOwn(value, key) {
  return Object.prototype.hasOwnProperty.call(value, key);
}

function compareStrings(first, second) {
  if (first === second) {
    return 0;
  }

  return first < second ? -1 : 1;
}

const EMPTY_ARRAY = Object.freeze([]);

const EMPTY_OBJECT = Object.freeze({});

/* =========================================================
 * 03. HOOK CONSTANTS
 * ======================================================= */

export const COMMAND_HISTORY_HOOK_STATUS = deepFreeze({
  DISABLED: "disabled",
  EMPTY: "empty",
  READY: "ready",
  INVALID: "invalid",
  STALE: "stale",
  BUSY: "busy",
  BLOCKED: "blocked",
});

export const COMMAND_HISTORY_HOOK_ERROR = deepFreeze({
  INVALID_INPUT: "invalid-input",
  INVALID_OPTIONS: "invalid-options",
  INVALID_HISTORY: "invalid-history",
  INVALID_WORKSPACE: "invalid-workspace",
  INVALID_IDENTIFIER: "invalid-identifier",
  INVALID_ENTRY: "invalid-entry",
  INVALID_REVISION_TOKEN: "invalid-revision-token",
  STALE_HISTORY: "stale-history",
  WORKSPACE_MISMATCH: "workspace-mismatch",
  RESOURCE_LIMIT: "resource-limit",
  CONCURRENT_OPERATION: "concurrent-operation",
  ENTRY_NOT_FOUND: "entry-not-found",
  UNSUPPORTED_OPERATION: "unsupported-operation",
  EXECUTION_DISABLED: "execution-disabled",
  INTEGRATION_UNVERIFIED: "integration-unverified",
  DIAGNOSTIC_FAILURE: "diagnostic-failure",
});

export const COMMAND_HISTORY_HOOK_DIRECTION = deepFreeze({
  PAST: "past",
  FUTURE: "future",
  ALL: "all",
});

export const COMMAND_HISTORY_HOOK_FILTER = deepFreeze({
  ALL: "all",
  COMMAND: "command",
  TRANSACTION: "transaction",
});

export const COMMAND_HISTORY_HOOK_LIMITS = deepFreeze({
  maximumEntries: COMMAND_HISTORY_LIMITS.maximumEntries,

  maximumTransactionEntries: COMMAND_HISTORY_LIMITS.maximumTransactionEntries,

  maximumHistoryBytes: COMMAND_HISTORY_LIMITS.maximumHistoryBytes,

  maximumIssues: 250,

  maximumSearchLength: 128,

  maximumVisibleEntries: 100,

  maximumIdentifierLength: COMMAND_HISTORY_LIMITS.maximumIdentifierLength,

  mergeWindowMs: COMMAND_HISTORY_LIMITS.mergeWindowMs,
});

export const COMMAND_HISTORY_HOOK_DEFAULT_OPTIONS = deepFreeze({
  enabled: true,

  busy: false,

  includePast: true,

  includeFuture: true,

  filter: COMMAND_HISTORY_HOOK_FILTER.ALL,

  search: "",

  maximumVisibleEntries: COMMAND_HISTORY_HOOK_LIMITS.maximumVisibleEntries,
});

/* =========================================================
 * 04. RESTRICTED CAPABILITIES
 * ======================================================= */

export const COMMAND_HISTORY_HOOK_RESTRICTIONS = deepFreeze({
  historyRecording: false,
  historyMutation: false,
  historyCursorMutation: false,
  undoExecution: false,
  redoExecution: false,
  commandExecution: false,
  commandRegistration: false,
  transactionExecution: false,
  transactionCommit: false,
  transactionRollback: false,
  proposalApplication: false,
  historyMergeExecution: false,
  historyBranchExecution: false,
  redoInvalidationExecution: false,
  workspaceMutation: false,
  zustandMutation: false,
  geometryGeneration: false,
  exactCadModeling: false,
  geometryWorkerExecution: false,
  openCascadeExecution: false,
  geometryExport: false,
  manufacturingValidation: false,
  constraintSolving: false,
  snappingExecution: false,
  projectPersistence: false,
  projectIntegration: false,
  backendIntegration: false,
});

/* =========================================================
 * 05. VALIDATION REPORTS
 * ======================================================= */

export function createCommandHistoryHookIssue(code, path, message) {
  return Object.freeze({
    code,
    path,
    message,
    severity: "error",
  });
}

function addIssue(issues, code, path, message) {
  if (issues.length >= COMMAND_HISTORY_HOOK_LIMITS.maximumIssues) {
    return;
  }

  issues.push(createCommandHistoryHookIssue(code, path, message));
}

function appendIssues(target, source, prefix = "") {
  if (!Array.isArray(source)) {
    return;
  }

  for (const issue of source) {
    addIssue(
      target,
      issue.code,
      prefix ? `${prefix}.${issue.path}` : issue.path,
      issue.message,
    );
  }
}

function createReport(issues = [], details = {}) {
  return deepFreeze({
    ...details,

    version: COMMAND_HISTORY_HOOK_VERSION,

    contractVersion: COMMAND_HISTORY_HOOK_CONTRACT_VERSION,

    valid: issues.length === 0,

    issueCount: issues.length,

    issues: [...issues],

    mode: COMMAND_HISTORY_HOOK_MODE,

    executionEnabled: false,

    mutationEnabled: false,

    recordingEnabled: false,

    undoEnabled: false,

    redoEnabled: false,

    workspaceMutated: false,

    historyMutated: false,

    persistenceEnabled: false,

    runtimeIntegrationVerified: false,
  });
}

export class CommandHistoryHookError extends Error {
  constructor(message, report) {
    super(message);

    this.name = "CommandHistoryHookError";

    this.report = report;

    this.issues = report?.issues ?? EMPTY_ARRAY;
  }
}

/* =========================================================
 * 06. OPTIONS VALIDATION
 * ======================================================= */

export function isCommandHistoryHookFilter(value) {
  return Object.values(COMMAND_HISTORY_HOOK_FILTER).includes(value);
}

export function isCommandHistoryHookDirection(value) {
  return Object.values(COMMAND_HISTORY_HOOK_DIRECTION).includes(value);
}

export function validateCommandHistoryHookOptions(options) {
  const issues = [];

  if (!isPlainObject(options)) {
    addIssue(
      issues,
      COMMAND_HISTORY_HOOK_ERROR.INVALID_OPTIONS,
      "options",
      "Hook options must be a plain object.",
    );

    return createReport(issues);
  }

  const serializable = validateCommandHistorySerializableData(options, {
    maximumBytes: 8192,
  });

  if (!serializable.valid) {
    appendIssues(issues, serializable.issues, "options");

    return createReport(issues);
  }

  const allowedKeys = Object.keys(COMMAND_HISTORY_HOOK_DEFAULT_OPTIONS);

  for (const key of Object.keys(options)) {
    if (!allowedKeys.includes(key)) {
      addIssue(
        issues,
        COMMAND_HISTORY_HOOK_ERROR.INVALID_OPTIONS,
        `options.${key}`,
        "Unsupported hook option.",
      );
    }
  }

  for (const key of ["enabled", "busy", "includePast", "includeFuture"]) {
    if (hasOwn(options, key) && typeof options[key] !== "boolean") {
      addIssue(
        issues,
        COMMAND_HISTORY_HOOK_ERROR.INVALID_OPTIONS,
        `options.${key}`,
        "Boolean value required.",
      );
    }
  }

  if (
    hasOwn(options, "filter") &&
    !isCommandHistoryHookFilter(options.filter)
  ) {
    addIssue(
      issues,
      COMMAND_HISTORY_HOOK_ERROR.INVALID_OPTIONS,
      "options.filter",
      "Unsupported history filter.",
    );
  }

  if (
    hasOwn(options, "search") &&
    (typeof options.search !== "string" ||
      options.search.length > COMMAND_HISTORY_HOOK_LIMITS.maximumSearchLength)
  ) {
    addIssue(
      issues,
      COMMAND_HISTORY_HOOK_ERROR.INVALID_OPTIONS,
      "options.search",
      "Invalid history search value.",
    );
  }

  if (
    hasOwn(options, "maximumVisibleEntries") &&
    (!Number.isSafeInteger(options.maximumVisibleEntries) ||
      options.maximumVisibleEntries < 1 ||
      options.maximumVisibleEntries >
        COMMAND_HISTORY_HOOK_LIMITS.maximumVisibleEntries)
  ) {
    addIssue(
      issues,
      COMMAND_HISTORY_HOOK_ERROR.RESOURCE_LIMIT,
      "options.maximumVisibleEntries",
      "Visible history entry limit exceeded.",
    );
  }

  return createReport(issues);
}

export function createCommandHistoryHookOptions(options = EMPTY_OBJECT) {
  const report = validateCommandHistoryHookOptions(options);

  if (!report.valid) {
    throw new CommandHistoryHookError(
      "Invalid command history hook options.",
      report,
    );
  }

  return immutableCopy({
    ...COMMAND_HISTORY_HOOK_DEFAULT_OPTIONS,

    ...options,

    search: (options.search ?? "").trim(),
  });
}

export function tryCreateCommandHistoryHookOptions(options) {
  try {
    return deepFreeze({
      ok: true,

      value: createCommandHistoryHookOptions(options),

      issues: [],
    });
  } catch (error) {
    return deepFreeze({
      ok: false,

      value: null,

      issues:
        error instanceof CommandHistoryHookError
          ? [...error.issues]
          : [
              createCommandHistoryHookIssue(
                COMMAND_HISTORY_HOOK_ERROR.INVALID_OPTIONS,
                "options",
                "Unable to normalize hook options.",
              ),
            ],
    });
  }
}

/* =========================================================
 * 07. SAFE FALLBACK CONTRACTS
 * ======================================================= */

const EMPTY_STATISTICS = deepFreeze({
  valid: false,

  pastCount: 0,

  futureCount: 0,

  totalEntries: 0,

  commandEntries: 0,

  transactionEntries: 0,

  totalContainedCommands: 0,

  cursorIndex: 0,

  byteLength: 0,

  undoCandidateAvailable: false,

  redoCandidateAvailable: false,

  undoEnabled: false,

  redoEnabled: false,

  recordingEnabled: false,
});

const EMPTY_CAPACITY = deepFreeze({
  valid: false,

  pastCount: 0,

  futureCount: 0,

  totalEntries: 0,

  maximumEntries: COMMAND_HISTORY_HOOK_LIMITS.maximumEntries,

  remainingEntries: null,

  byteLength: null,

  maximumHistoryBytes: COMMAND_HISTORY_HOOK_LIMITS.maximumHistoryBytes,

  automaticEvictionEnabled: false,
});

function createBlockedEligibility(operation, reason) {
  return deepFreeze({
    operation,

    valid: false,

    status: COMMAND_HISTORY_HOOK_STATUS.BLOCKED,

    candidateAvailable: false,

    candidateId: null,

    candidateType: null,

    structurallyEligible: false,

    eligibleForExecution: false,

    executionEnabled: false,

    reason,

    issues: [],
  });
}

function createBlockedOperation(operation, reason) {
  return deepFreeze({
    operation,

    status: COMMAND_HISTORY_HOOK_STATUS.BLOCKED,

    executable: false,

    executed: false,

    executionEnabled: false,

    candidateId: null,

    revisionToken: null,

    cursorMovementEnabled: false,

    workspaceMutated: false,

    historyMutated: false,

    persistenceEnabled: false,

    reason,
  });
}

export function createCommandHistoryHookFallback({
  status = COMMAND_HISTORY_HOOK_STATUS.EMPTY,

  issues = [],

  reason = COMMAND_HISTORY_HOOK_ERROR.INVALID_HISTORY,

  busy = false,
} = {}) {
  return deepFreeze({
    version: COMMAND_HISTORY_HOOK_VERSION,

    contractVersion: COMMAND_HISTORY_HOOK_CONTRACT_VERSION,

    mode: COMMAND_HISTORY_HOOK_MODE,

    status,

    valid: false,

    ready: false,

    empty: status === COMMAND_HISTORY_HOOK_STATUS.EMPTY,

    stale: status === COMMAND_HISTORY_HOOK_STATUS.STALE,

    busy: busy === true,

    history: null,

    workspace: null,

    workspaceId: null,

    historyId: null,

    branchId: null,

    historyRevision: null,

    workspaceRevision: null,

    revisionToken: null,

    revisionTokenVerified: false,

    cursor: null,

    past: [],

    future: [],

    entries: [],

    commandEntries: [],

    transactionEntries: [],

    undoCandidate: null,

    redoCandidate: null,

    statistics: EMPTY_STATISTICS,

    capacity: EMPTY_CAPACITY,

    compatibility: null,

    undoEligibility: createBlockedEligibility(
      COMMAND_HISTORY_OPERATION.UNDO,
      reason,
    ),

    redoEligibility: createBlockedEligibility(
      COMMAND_HISTORY_OPERATION.REDO,
      reason,
    ),

    undoDescriptor: createBlockedOperation(
      COMMAND_HISTORY_OPERATION.UNDO,
      reason,
    ),

    redoDescriptor: createBlockedOperation(
      COMMAND_HISTORY_OPERATION.REDO,
      reason,
    ),

    issues: [...issues],

    issueCount: issues.length,

    canUndo: false,

    canRedo: false,

    executionEnabled: false,

    recordingEnabled: false,

    mutationEnabled: false,

    persistenceEnabled: false,

    workspaceMutated: false,

    historyMutated: false,

    runtimeIntegrationVerified: false,
  });
}

const DEFAULT_EMPTY_MODEL = createCommandHistoryHookFallback();

/* =========================================================
 * 08. SNAPSHOT INPUT VALIDATION
 * ======================================================= */

export function validateCommandHistoryHookInput({
  history = null,

  workspace = null,

  expectedToken = null,
} = {}) {
  const issues = [];

  if (history === null || workspace === null) {
    addIssue(
      issues,
      COMMAND_HISTORY_HOOK_ERROR.INVALID_INPUT,
      "input",
      "Both history and workspace snapshots are required.",
    );

    return createReport(issues, {
      stale: false,
      compatibility: null,
      revisionTokenVerified: false,
    });
  }

  const historyReport = validateCommandHistorySnapshot(history);

  const workspaceReport = validateCommandHistoryWorkspaceSnapshot(workspace);

  appendIssues(issues, historyReport.issues, "history");

  appendIssues(issues, workspaceReport.issues, "workspace");

  if (issues.length > 0) {
    return createReport(issues, {
      stale: false,
      compatibility: null,
      revisionTokenVerified: false,
    });
  }

  const compatibility = validateCommandHistoryCompatibility(history, workspace);

  appendIssues(issues, compatibility.issues, "compatibility");

  let revisionTokenVerified = false;

  let tokenMismatch = false;

  if (expectedToken !== null) {
    const tokenReport = validateCommandHistoryRevisionToken(
      expectedToken,
      history,
    );

    revisionTokenVerified = tokenReport.valid;

    tokenMismatch = !tokenReport.valid;

    appendIssues(issues, tokenReport.issues, "expectedToken");
  }

  return createReport(issues, {
    stale: !compatibility.valid || tokenMismatch,

    compatibility,

    revisionTokenVerified,

    workspaceIdentityVerified: compatibility.workspaceIdentityVerified === true,

    workspaceRevisionVerified: compatibility.workspaceRevisionVerified === true,

    liveWorkspaceVerified: false,
  });
}

/* =========================================================
 * 09. PRESENTATION ENTRY CONTRACTS
 * ======================================================= */

function getContainedCommands(entry) {
  return entry.type === COMMAND_HISTORY_ENTRY_TYPE.TRANSACTION
    ? entry.source.commands
    : [entry.source];
}

function createPresentationEntryUnchecked(entry, direction, index) {
  const commands = getContainedCommands(entry);

  return deepFreeze({
    id: entry.id,

    workspaceId: entry.workspaceId,

    branchId: entry.branchId,

    sequence: entry.sequence,

    type: entry.type,

    direction,

    index,

    label: entry.metadata.label,

    description: entry.metadata.description,

    timestampMs: entry.metadata.timestampMs,

    actorId: entry.metadata.actorId,

    commandCount: commands.length,

    commandTypes: [...new Set(commands.map((command) => command.commandType))],

    commandIds: commands.map((command) => command.commandId),

    requestIds: commands.map((command) => command.requestId),

    transactionId:
      entry.type === COMMAND_HISTORY_ENTRY_TYPE.TRANSACTION
        ? entry.source.transactionId
        : null,

    beforeRevision: entry.beforeRevision,

    afterRevision: entry.afterRevision,

    affectedObjectCount: entry.objectRevisions.length,

    affectedObjectIds: entry.objectRevisions.map(
      (revision) => revision.objectId,
    ),

    atomic: entry.atomic === true,

    grouped: entry.type === COMMAND_HISTORY_ENTRY_TYPE.TRANSACTION,

    status: entry.status,

    recorded: false,

    selectableForExecution: false,

    executionEnabled: false,

    undoEnabled: false,

    redoEnabled: false,
  });
}

export function createCommandHistoryPresentationEntry(
  entry,
  direction,
  index = 0,
) {
  const issues = [];

  const report = validateCommandHistoryEntry(entry);

  appendIssues(issues, report.issues, "entry");

  if (
    direction !== COMMAND_HISTORY_HOOK_DIRECTION.PAST &&
    direction !== COMMAND_HISTORY_HOOK_DIRECTION.FUTURE
  ) {
    addIssue(
      issues,
      COMMAND_HISTORY_HOOK_ERROR.INVALID_INPUT,
      "direction",
      "Presentation direction must be past or future.",
    );
  }

  if (
    !Number.isSafeInteger(index) ||
    index < 0 ||
    index >= COMMAND_HISTORY_HOOK_LIMITS.maximumEntries
  ) {
    addIssue(
      issues,
      COMMAND_HISTORY_HOOK_ERROR.INVALID_INPUT,
      "index",
      "Invalid history presentation index.",
    );
  }

  if (issues.length > 0) {
    throw new CommandHistoryHookError(
      "Invalid history presentation entry.",
      createReport(issues),
    );
  }

  return createPresentationEntryUnchecked(entry, direction, index);
}

/* =========================================================
 * 10. ATOMIC TRANSACTION GROUPS
 * ======================================================= */

export function createCommandHistoryTransactionGroup(entry) {
  const report = validateCommandHistoryEntry(entry);

  if (!report.valid || entry.type !== COMMAND_HISTORY_ENTRY_TYPE.TRANSACTION) {
    return null;
  }

  return deepFreeze({
    id: entry.id,

    transactionId: entry.source.transactionId,

    label: entry.metadata.label,

    commandCount: entry.source.commands.length,

    beforeRevision: entry.beforeRevision,

    afterRevision: entry.afterRevision,

    atomic: true,

    commands: entry.source.commands.map((command, index) => ({
      index,

      commandId: command.commandId,

      requestId: command.requestId,

      commandType: command.commandType,

      beforeRevision: command.beforeRevision,

      afterRevision: command.afterRevision,

      affectedObjectCount: command.objectRevisions.length,

      independentlyExecutable: false,

      executionEnabled: false,
    })),

    executionEnabled: false,

    partialUndoEnabled: false,

    partialRedoEnabled: false,

    transactionCommitEnabled: false,
  });
}

/* =========================================================
 * 11. READ-ONLY PRESENTATION FILTERS
 * ======================================================= */

function normalizeSearch(value) {
  return value.trim().toLowerCase();
}

function matchesPresentationSearch(entry, search) {
  if (search.length === 0) {
    return true;
  }

  const searchable = [
    entry.id,
    entry.label,
    entry.description,
    entry.type,
    entry.direction,
    entry.transactionId ?? "",
    ...entry.commandTypes,
    ...entry.commandIds,
    ...entry.affectedObjectIds,
  ];

  return searchable.some((value) => value.toLowerCase().includes(search));
}

function filterPresentationEntriesUnchecked(entries, options) {
  const search = normalizeSearch(options.search);

  const filtered = entries.filter((entry) => {
    if (
      !options.includePast &&
      entry.direction === COMMAND_HISTORY_HOOK_DIRECTION.PAST
    ) {
      return false;
    }

    if (
      !options.includeFuture &&
      entry.direction === COMMAND_HISTORY_HOOK_DIRECTION.FUTURE
    ) {
      return false;
    }

    if (
      options.filter !== COMMAND_HISTORY_HOOK_FILTER.ALL &&
      entry.type !== options.filter
    ) {
      return false;
    }

    return matchesPresentationSearch(entry, search);
  });

  return deepFreeze({
    entries: filtered.slice(0, options.maximumVisibleEntries),

    matchedCount: filtered.length,

    visibleCount: Math.min(filtered.length, options.maximumVisibleEntries),

    truncated: filtered.length > options.maximumVisibleEntries,
  });
}

/* =========================================================
 * 12. HISTORY CAPACITY PRESENTATION
 * ======================================================= */

function createCapacityPresentation(history) {
  const capacity = validateCommandHistoryCapacity({
    past: history.past,

    future: history.future,
  });

  const entryPercentage = capacity.valid
    ? (capacity.totalEntries / capacity.maximumEntries) * 100
    : null;

  const bytePercentage =
    capacity.valid && Number.isFinite(capacity.byteLength)
      ? (capacity.byteLength / capacity.maximumHistoryBytes) * 100
      : null;

  return deepFreeze({
    ...capacity,

    entryUtilizationPercentage:
      entryPercentage === null ? null : Number(entryPercentage.toFixed(2)),

    byteUtilizationPercentage:
      bytePercentage === null ? null : Number(bytePercentage.toFixed(2)),

    entryCapacityReached: capacity.valid && capacity.remainingEntries === 0,

    byteCapacityReached:
      capacity.valid && capacity.byteLength >= capacity.maximumHistoryBytes,

    automaticEvictionEnabled: false,

    automaticHistoryTrimmingEnabled: false,
  });
}

/* =========================================================
 * 13. BASE PRESENTATION MODEL
 * ======================================================= */

/**
 * Pure function.
 *
 * No React hooks, subscriptions, timers,
 * browser listeners or store mutations.
 *
 * The supplied snapshots are validated and copied.
 * Invalid or stale snapshots are not exposed
 * through the returned presentation model.
 */
export function createCommandHistoryHookBaseModel({
  history = null,

  workspace = null,

  expectedToken = null,

  enabled = true,

  busy = false,
} = {}) {
  if (typeof enabled !== "boolean" || typeof busy !== "boolean") {
    return createCommandHistoryHookFallback({
      status: COMMAND_HISTORY_HOOK_STATUS.INVALID,

      reason: COMMAND_HISTORY_HOOK_ERROR.INVALID_OPTIONS,

      issues: [
        createCommandHistoryHookIssue(
          COMMAND_HISTORY_HOOK_ERROR.INVALID_OPTIONS,
          "options",
          "Invalid enabled or busy state.",
        ),
      ],
    });
  }

  if (!enabled) {
    return createCommandHistoryHookFallback({
      status: COMMAND_HISTORY_HOOK_STATUS.DISABLED,

      reason: COMMAND_HISTORY_HOOK_ERROR.EXECUTION_DISABLED,

      busy,
    });
  }

  if (history === null && workspace === null) {
    return busy
      ? createCommandHistoryHookFallback({
          busy: true,
        })
      : DEFAULT_EMPTY_MODEL;
  }

  try {
    const validation = validateCommandHistoryHookInput({
      history,
      workspace,
      expectedToken,
    });

    if (!validation.valid) {
      return createCommandHistoryHookFallback({
        status: validation.stale
          ? COMMAND_HISTORY_HOOK_STATUS.STALE
          : COMMAND_HISTORY_HOOK_STATUS.INVALID,

        reason: validation.stale
          ? COMMAND_HISTORY_HOOK_ERROR.STALE_HISTORY
          : COMMAND_HISTORY_HOOK_ERROR.INVALID_INPUT,

        issues: validation.issues,

        busy,
      });
    }

    const safeHistory = immutableCopy(history);

    const safeWorkspace = immutableCopy(workspace);

    const revisionToken = createCommandHistoryRevisionToken(safeHistory);

    const past = safeHistory.past.map((entry, index) =>
      createPresentationEntryUnchecked(
        entry,
        COMMAND_HISTORY_HOOK_DIRECTION.PAST,
        index,
      ),
    );

    const future = safeHistory.future.map((entry, index) =>
      createPresentationEntryUnchecked(
        entry,
        COMMAND_HISTORY_HOOK_DIRECTION.FUTURE,
        index,
      ),
    );

    const entries = [...past, ...future];

    const undoCandidate = past.length > 0 ? past[past.length - 1] : null;

    const redoCandidate = future.length > 0 ? future[0] : null;

    const undoEligibility = inspectCommandHistoryUndoEligibility(
      safeHistory,
      safeWorkspace,
      {
        busy,
        expectedToken: revisionToken,
      },
    );

    const redoEligibility = inspectCommandHistoryRedoEligibility(
      safeHistory,
      safeWorkspace,
      {
        busy,
        expectedToken: revisionToken,
      },
    );

    const undoDescriptor = createCommandHistoryUndoDescriptor({
      history: safeHistory,
      workspace: safeWorkspace,
      busy,
    });

    const redoDescriptor = createCommandHistoryRedoDescriptor({
      history: safeHistory,
      workspace: safeWorkspace,
      busy,
    });

    const statistics = getCommandHistoryStatistics(safeHistory);

    const capacity = createCapacityPresentation(safeHistory);

    if (!statistics.valid || !capacity.valid) {
      return createCommandHistoryHookFallback({
        status: COMMAND_HISTORY_HOOK_STATUS.INVALID,

        reason: COMMAND_HISTORY_HOOK_ERROR.RESOURCE_LIMIT,

        issues: capacity.issues ?? [],

        busy,
      });
    }

    const empty = entries.length === 0;

    return deepFreeze({
      version: COMMAND_HISTORY_HOOK_VERSION,

      contractVersion: COMMAND_HISTORY_HOOK_CONTRACT_VERSION,

      mode: COMMAND_HISTORY_HOOK_MODE,

      status: busy
        ? COMMAND_HISTORY_HOOK_STATUS.BUSY
        : empty
          ? COMMAND_HISTORY_HOOK_STATUS.EMPTY
          : COMMAND_HISTORY_HOOK_STATUS.READY,

      valid: true,

      ready: !busy,

      empty,

      stale: false,

      busy,

      history: safeHistory,

      workspace: safeWorkspace,

      historyId: safeHistory.id,

      workspaceId: safeHistory.workspaceId,

      branchId: safeHistory.branchId,

      historyRevision: safeHistory.historyRevision,

      workspaceRevision: safeHistory.workspaceRevision,

      revisionToken,

      revisionTokenVerified: validation.revisionTokenVerified,

      cursor: safeHistory.cursor,

      past,

      future,

      entries,

      commandEntries: entries.filter(
        (entry) => entry.type === COMMAND_HISTORY_ENTRY_TYPE.COMMAND,
      ),

      transactionEntries: entries.filter(
        (entry) => entry.type === COMMAND_HISTORY_ENTRY_TYPE.TRANSACTION,
      ),

      undoCandidate,

      redoCandidate,

      statistics,

      capacity,

      compatibility: validation.compatibility,

      undoEligibility,

      redoEligibility,

      undoDescriptor,

      redoDescriptor,

      issues: [],

      issueCount: 0,

      hasUndoCandidate: undoCandidate !== null,

      hasRedoCandidate: redoCandidate !== null,

      canUndo: false,

      canRedo: false,

      executionEnabled: false,

      recordingEnabled: false,

      mutationEnabled: false,

      persistenceEnabled: false,

      workspaceMutated: false,

      historyMutated: false,

      runtimeIntegrationVerified: false,
    });
  } catch {
    return createCommandHistoryHookFallback({
      status: COMMAND_HISTORY_HOOK_STATUS.INVALID,

      reason: COMMAND_HISTORY_HOOK_ERROR.DIAGNOSTIC_FAILURE,

      issues: [
        createCommandHistoryHookIssue(
          COMMAND_HISTORY_HOOK_ERROR.DIAGNOSTIC_FAILURE,
          "model",
          "Unable to construct a validated history model.",
        ),
      ],

      busy,
    });
  }
}

/* =========================================================
 * 14. FILTERED VIEW MODEL
 * ======================================================= */

function createFilteredViewUnchecked(baseModel, options) {
  if (!baseModel.valid) {
    return deepFreeze({
      visibleEntries: [],

      visiblePast: [],

      visibleFuture: [],

      visibleCount: 0,

      matchedCount: 0,

      truncated: false,

      filter: options.filter,

      search: options.search,
    });
  }

  const filtered = filterPresentationEntriesUnchecked(
    baseModel.entries,
    options,
  );

  return deepFreeze({
    visibleEntries: filtered.entries,

    visiblePast: filtered.entries.filter(
      (entry) => entry.direction === COMMAND_HISTORY_HOOK_DIRECTION.PAST,
    ),

    visibleFuture: filtered.entries.filter(
      (entry) => entry.direction === COMMAND_HISTORY_HOOK_DIRECTION.FUTURE,
    ),

    visibleCount: filtered.visibleCount,

    matchedCount: filtered.matchedCount,

    truncated: filtered.truncated,

    filter: options.filter,

    search: options.search,
  });
}

export function createCommandHistoryHookModel({
  history = null,

  workspace = null,

  expectedToken = null,

  options = EMPTY_OBJECT,
} = {}) {
  const normalized = tryCreateCommandHistoryHookOptions(options);

  if (!normalized.ok) {
    const fallback = createCommandHistoryHookFallback({
      status: COMMAND_HISTORY_HOOK_STATUS.INVALID,

      issues: normalized.issues,

      reason: COMMAND_HISTORY_HOOK_ERROR.INVALID_OPTIONS,
    });

    return deepFreeze({
      ...fallback,

      ...createFilteredViewUnchecked(
        fallback,
        COMMAND_HISTORY_HOOK_DEFAULT_OPTIONS,
      ),
    });
  }

  const baseModel = createCommandHistoryHookBaseModel({
    history,

    workspace,

    expectedToken,

    enabled: normalized.value.enabled,

    busy: normalized.value.busy,
  });

  return deepFreeze({
    ...baseModel,

    ...createFilteredViewUnchecked(baseModel, normalized.value),
  });
}

/* =========================================================
 * 15. READ-ONLY SELECTORS
 * ======================================================= */

export function selectCommandHistoryStatus(model) {
  return model?.status ?? COMMAND_HISTORY_HOOK_STATUS.EMPTY;
}

export function selectCommandHistoryPast(model) {
  return model?.valid ? model.past : EMPTY_ARRAY;
}

export function selectCommandHistoryFuture(model) {
  return model?.valid ? model.future : EMPTY_ARRAY;
}

export function selectCommandHistoryEntries(model) {
  return model?.valid ? model.entries : EMPTY_ARRAY;
}

export function selectCommandHistoryCursor(model) {
  return model?.valid ? model.cursor : null;
}

export function selectCommandHistoryStatistics(model) {
  return model?.valid ? model.statistics : EMPTY_STATISTICS;
}

export function selectCommandHistoryCapacity(model) {
  return model?.valid ? model.capacity : EMPTY_CAPACITY;
}

export function selectCommandHistoryUndoCandidate(model) {
  return model?.valid ? model.undoCandidate : null;
}

export function selectCommandHistoryRedoCandidate(model) {
  return model?.valid ? model.redoCandidate : null;
}

export function selectCommandHistoryEntryById(model, entryId) {
  if (!model?.valid || !isCommandHistoryIdentifier(entryId)) {
    return null;
  }

  return model.entries.find((entry) => entry.id === entryId) ?? null;
}

export function selectCommandHistoryRawEntryById(model, entryId) {
  if (!model?.valid || !isCommandHistoryIdentifier(entryId)) {
    return null;
  }

  return (
    model.history.past.find((entry) => entry.id === entryId) ??
    model.history.future.find((entry) => entry.id === entryId) ??
    null
  );
}

export function selectCommandHistoryEntriesByType(model, type) {
  if (!model?.valid || !isCommandHistoryHookFilter(type)) {
    return EMPTY_ARRAY;
  }

  if (type === COMMAND_HISTORY_HOOK_FILTER.ALL) {
    return model.entries;
  }

  return type === COMMAND_HISTORY_HOOK_FILTER.COMMAND
    ? model.commandEntries
    : model.transactionEntries;
}

export function selectCommandHistoryTransactionGroup(model, entryId) {
  const entry = selectCommandHistoryRawEntryById(model, entryId);

  if (entry === null) {
    return null;
  }

  return createCommandHistoryTransactionGroup(entry);
}

/* =========================================================
 * 16. DISABLED OPERATION RESULTS
 * ======================================================= */

export function createCommandHistoryHookBlockedResult(
  operation,
  reason = COMMAND_HISTORY_HOOK_ERROR.EXECUTION_DISABLED,
) {
  const safeOperation =
    typeof operation === "string" &&
    Object.values(COMMAND_HISTORY_OPERATION).includes(operation)
      ? operation
      : null;

  return deepFreeze({
    valid: false,

    operation: safeOperation,

    status: COMMAND_HISTORY_HOOK_STATUS.BLOCKED,

    reason,

    executed: false,

    recorded: false,

    undoApplied: false,

    redoApplied: false,

    branchCreated: false,

    mergeApplied: false,

    cursorMoved: false,

    proposalApplied: false,

    workspaceMutated: false,

    historyMutated: false,

    executionEnabled: false,

    persistenceEnabled: false,
  });
}

function getModelBlockReason(model) {
  if (!model?.valid) {
    return model?.stale
      ? COMMAND_HISTORY_HOOK_ERROR.STALE_HISTORY
      : COMMAND_HISTORY_HOOK_ERROR.INVALID_HISTORY;
  }

  if (model.busy) {
    return COMMAND_HISTORY_HOOK_ERROR.CONCURRENT_OPERATION;
  }

  return null;
}

/* =========================================================
 * 17. BRANCH AND REDO INVALIDATION DIAGNOSTICS
 * ======================================================= */

export function inspectCommandHistoryHookBranch(model, proposedEntry) {
  const reason = getModelBlockReason(model);

  if (reason !== null) {
    return createCommandHistoryHookBlockedResult(
      COMMAND_HISTORY_OPERATION.BRANCH,
      reason,
    );
  }

  try {
    return createCommandHistoryBranchDescriptor(model.history, proposedEntry);
  } catch {
    return createCommandHistoryHookBlockedResult(
      COMMAND_HISTORY_OPERATION.BRANCH,
      COMMAND_HISTORY_HOOK_ERROR.DIAGNOSTIC_FAILURE,
    );
  }
}

export function inspectCommandHistoryHookRedoInvalidation(
  model,
  proposedEntry,
) {
  const reason = getModelBlockReason(model);

  if (reason !== null) {
    return deepFreeze({
      valid: false,

      status: COMMAND_HISTORY_HOOK_STATUS.BLOCKED,

      reason,

      wouldInvalidateFuture: false,

      affectedEntryIds: [],

      affectedEntryCount: 0,

      invalidationApplied: false,

      futureCleared: false,

      historyMutated: false,

      executionEnabled: false,
    });
  }

  try {
    return inspectCommandHistoryRedoInvalidation(model.history, proposedEntry);
  } catch {
    return deepFreeze({
      valid: false,

      status: COMMAND_HISTORY_HOOK_STATUS.BLOCKED,

      reason: COMMAND_HISTORY_HOOK_ERROR.DIAGNOSTIC_FAILURE,

      wouldInvalidateFuture: false,

      affectedEntryIds: [],

      affectedEntryCount: 0,

      invalidationApplied: false,

      futureCleared: false,

      historyMutated: false,

      executionEnabled: false,
    });
  }
}

/* =========================================================
 * 18. CONTINUOUS MERGE ELIGIBILITY
 * ======================================================= */

function createMergeFallback(reason) {
  return deepFreeze({
    valid: false,

    structurallyEligible: false,

    snapshotAdjacencyVerified: false,

    reason,

    mergeEnabled: false,

    mergeApplied: false,

    historyMutated: false,

    executionEnabled: false,
  });
}

/**
 * Only adjacent entries on the past side
 * are considered for merge diagnostics.
 *
 * Future entries cannot be merged.
 *
 * Atomic transaction entries cannot be merged.
 */
export function inspectCommandHistoryHookMerge(
  model,
  previousEntryId,
  nextEntryId,
  options = EMPTY_OBJECT,
) {
  const reason = getModelBlockReason(model);

  if (reason !== null) {
    return createMergeFallback(reason);
  }

  if (
    !isCommandHistoryIdentifier(previousEntryId) ||
    !isCommandHistoryIdentifier(nextEntryId)
  ) {
    return createMergeFallback(COMMAND_HISTORY_HOOK_ERROR.INVALID_IDENTIFIER);
  }

  const previousIndex = model.history.past.findIndex(
    (entry) => entry.id === previousEntryId,
  );

  const nextIndex = model.history.past.findIndex(
    (entry) => entry.id === nextEntryId,
  );

  if (previousIndex < 0 || nextIndex !== previousIndex + 1) {
    return createMergeFallback(COMMAND_HISTORY_HOOK_ERROR.INVALID_ENTRY);
  }

  const optionReport = validateCommandHistorySerializableData(options, {
    maximumBytes: 8192,
  });

  if (
    !optionReport.valid ||
    !isPlainObject(options) ||
    Object.keys(options).some((key) => key !== "mergeWindowMs")
  ) {
    return createMergeFallback(COMMAND_HISTORY_HOOK_ERROR.INVALID_OPTIONS);
  }

  try {
    const report = inspectCommandHistoryMergeEligibility(
      model.history.past[previousIndex],

      model.history.past[nextIndex],

      options,
    );

    return deepFreeze({
      ...report,

      snapshotAdjacencyVerified: true,

      mergeEnabled: false,

      mergeApplied: false,

      executionEnabled: false,
    });
  } catch {
    return createMergeFallback(COMMAND_HISTORY_HOOK_ERROR.DIAGNOSTIC_FAILURE);
  }
}

/* =========================================================
 * 19. REVISION TOKEN DIAGNOSTICS
 * ======================================================= */

export function inspectCommandHistoryHookRevisionToken(model, token) {
  if (!model?.valid) {
    return createReport([
      createCommandHistoryHookIssue(
        COMMAND_HISTORY_HOOK_ERROR.INVALID_HISTORY,
        "history",
        "No validated history snapshot is available.",
      ),
    ]);
  }

  try {
    const report = validateCommandHistoryRevisionToken(token, model.history);

    return createReport(report.issues ?? [], {
      revisionTokenVerified: report.valid,

      stale: !report.valid,

      liveWorkspaceVerified: false,
    });
  } catch {
    return createReport([
      createCommandHistoryHookIssue(
        COMMAND_HISTORY_HOOK_ERROR.INVALID_REVISION_TOKEN,
        "token",
        "Unable to validate revision token.",
      ),
    ]);
  }
}

/* =========================================================
 * 20. SNAPSHOT ENTRY INDEX
 * ======================================================= */

/**
 * Internal read-only lookup closure.
 *
 * The Map remains private and is never
 * returned as part of the serializable model.
 */
function createEntryLookup(model) {
  const presentationIndex = new Map();

  const rawIndex = new Map();

  if (model.valid) {
    for (const entry of model.entries) {
      presentationIndex.set(entry.id, entry);
    }

    for (const entry of [...model.history.past, ...model.history.future]) {
      rawIndex.set(entry.id, entry);
    }
  }

  return Object.freeze({
    getPresentationEntry(entryId) {
      if (!isCommandHistoryIdentifier(entryId)) {
        return null;
      }

      return presentationIndex.get(entryId) ?? null;
    },

    getRawEntry(entryId) {
      if (!isCommandHistoryIdentifier(entryId)) {
        return null;
      }

      return rawIndex.get(entryId) ?? null;
    },
  });
}

/* =========================================================
 * 21. PRIMARY REACT HOOK
 * ======================================================= */

/**
 * Usage:
 *
 * const history = useCommandHistory({
 *   history: suppliedHistorySnapshot,
 *   workspace: suppliedWorkspaceSnapshot,
 *   expectedToken: suppliedRevisionToken,
 *   options: {
 *     enabled: true,
 *     busy: false,
 *     filter: "all",
 *     search: "",
 *     includePast: true,
 *     includeFuture: true,
 *     maximumVisibleEntries: 100
 *   }
 * });
 *
 * Snapshot identity contract:
 *
 * Callers must replace snapshots immutably whenever
 * their contents change.
 *
 * In-place mutations are unsupported and cannot
 * reliably invalidate React memoization.
 *
 * This hook performs no subscriptions or effects.
 */

export function useCommandHistory({
  history = null,

  workspace = null,

  expectedToken = null,

  options = EMPTY_OBJECT,
} = {}) {
  const normalizedOptions = useMemo(
    () => tryCreateCommandHistoryHookOptions(options),
    [options],
  );

  const optionsValid = normalizedOptions.ok;

  const enabled = optionsValid ? normalizedOptions.value.enabled : false;

  const busy = optionsValid ? normalizedOptions.value.busy : false;

  const includePast = optionsValid ? normalizedOptions.value.includePast : true;

  const includeFuture = optionsValid
    ? normalizedOptions.value.includeFuture
    : true;

  const filter = optionsValid
    ? normalizedOptions.value.filter
    : COMMAND_HISTORY_HOOK_FILTER.ALL;

  const search = optionsValid ? normalizedOptions.value.search : "";

  const maximumVisibleEntries = optionsValid
    ? normalizedOptions.value.maximumVisibleEntries
    : COMMAND_HISTORY_HOOK_LIMITS.maximumVisibleEntries;

  /*
   * Heavy snapshot validation is independent
   * of search and presentation filters.
   */
  const validatedBaseModel = useMemo(
    () =>
      createCommandHistoryHookBaseModel({
        history,

        workspace,

        expectedToken,

        enabled,

        busy,
      }),
    [history, workspace, expectedToken, enabled, busy],
  );

  const baseModel = useMemo(() => {
    if (optionsValid) {
      return validatedBaseModel;
    }

    return createCommandHistoryHookFallback({
      status: COMMAND_HISTORY_HOOK_STATUS.INVALID,

      issues: normalizedOptions.issues,

      reason: COMMAND_HISTORY_HOOK_ERROR.INVALID_OPTIONS,
    });
  }, [optionsValid, normalizedOptions.issues, validatedBaseModel]);

  /*
   * Lightweight presentation filtering.
   *
   * Changing search text does not require
   * rebuilding validated snapshots.
   */
  const filteredView = useMemo(
    () =>
      createFilteredViewUnchecked(baseModel, {
        includePast,

        includeFuture,

        filter,

        search,

        maximumVisibleEntries,
      }),
    [
      baseModel,
      includePast,
      includeFuture,
      filter,
      search,
      maximumVisibleEntries,
    ],
  );

  /*
   * Constant-time entry lookup after indexing.
   */
  const entryLookup = useMemo(() => createEntryLookup(baseModel), [baseModel]);

  const getEntryById = useCallback(
    (entryId) => entryLookup.getPresentationEntry(entryId),
    [entryLookup],
  );

  const getRawEntryById = useCallback(
    (entryId) => entryLookup.getRawEntry(entryId),
    [entryLookup],
  );

  const getEntriesByType = useCallback(
    (type) => selectCommandHistoryEntriesByType(baseModel, type),
    [baseModel],
  );

  const getTransactionGroup = useCallback(
    (entryId) => {
      const entry = entryLookup.getRawEntry(entryId);

      return entry === null
        ? null
        : createCommandHistoryTransactionGroup(entry);
    },
    [entryLookup],
  );

  const getUndoDescriptor = useCallback(
    () => baseModel.undoDescriptor,
    [baseModel.undoDescriptor],
  );

  const getRedoDescriptor = useCallback(
    () => baseModel.redoDescriptor,
    [baseModel.redoDescriptor],
  );

  const inspectBranch = useCallback(
    (proposedEntry) =>
      inspectCommandHistoryHookBranch(baseModel, proposedEntry),
    [baseModel],
  );

  const inspectRedoInvalidation = useCallback(
    (proposedEntry) =>
      inspectCommandHistoryHookRedoInvalidation(baseModel, proposedEntry),
    [baseModel],
  );

  const inspectMerge = useCallback(
    (previousEntryId, nextEntryId, mergeOptions = EMPTY_OBJECT) =>
      inspectCommandHistoryHookMerge(
        baseModel,

        previousEntryId,

        nextEntryId,

        mergeOptions,
      ),
    [baseModel],
  );

  const inspectRevisionToken = useCallback(
    (token) => inspectCommandHistoryHookRevisionToken(baseModel, token),
    [baseModel],
  );

  /*
   * Stable disabled callbacks.
   *
   * These callbacks never capture a mutable store,
   * execute a command or alter a history cursor.
   */
  const requestUndo = useCallback(
    () => createCommandHistoryHookBlockedResult(COMMAND_HISTORY_OPERATION.UNDO),
    [],
  );

  const requestRedo = useCallback(
    () => createCommandHistoryHookBlockedResult(COMMAND_HISTORY_OPERATION.REDO),
    [],
  );

  const requestRecord = useCallback(
    () =>
      createCommandHistoryHookBlockedResult(COMMAND_HISTORY_OPERATION.RECORD),
    [],
  );

  const requestClear = useCallback(
    () =>
      createCommandHistoryHookBlockedResult(COMMAND_HISTORY_OPERATION.CLEAR),
    [],
  );

  const requestMerge = useCallback(
    () =>
      createCommandHistoryHookBlockedResult(COMMAND_HISTORY_OPERATION.MERGE),
    [],
  );

  const requestBranch = useCallback(
    () =>
      createCommandHistoryHookBlockedResult(COMMAND_HISTORY_OPERATION.BRANCH),
    [],
  );

  /*
   * No useEffect is necessary.
   *
   * There are no listeners, subscriptions,
   * timers, asynchronous tasks or external
   * resources requiring cleanup.
   *
   * React releases memoized references when
   * the consuming component is unmounted.
   */

  return useMemo(
    () =>
      Object.freeze({
        ...baseModel,

        ...filteredView,

        getEntryById,

        getRawEntryById,

        getEntriesByType,

        getTransactionGroup,

        getUndoDescriptor,

        getRedoDescriptor,

        inspectBranch,

        inspectRedoInvalidation,

        inspectMerge,

        inspectRevisionToken,

        requestUndo,

        requestRedo,

        requestRecord,

        requestClear,

        requestMerge,

        requestBranch,

        executionEnabled: false,

        mutationEnabled: false,

        recordingEnabled: false,

        canUndo: false,

        canRedo: false,

        persistenceEnabled: false,
      }),
    [
      baseModel,
      filteredView,
      getEntryById,
      getRawEntryById,
      getEntriesByType,
      getTransactionGroup,
      getUndoDescriptor,
      getRedoDescriptor,
      inspectBranch,
      inspectRedoInvalidation,
      inspectMerge,
      inspectRevisionToken,
      requestUndo,
      requestRedo,
      requestRecord,
      requestClear,
      requestMerge,
      requestBranch,
    ],
  );
}

/* =========================================================
 * 22. SPECIALIZED REACT HOOKS
 * ======================================================= */

export function useCommandHistoryEntries(input) {
  const history = useCommandHistory(input);

  return useMemo(
    () =>
      Object.freeze({
        status: history.status,

        valid: history.valid,

        past: history.past,

        future: history.future,

        entries: history.entries,

        visibleEntries: history.visibleEntries,

        visiblePast: history.visiblePast,

        visibleFuture: history.visibleFuture,

        visibleCount: history.visibleCount,

        matchedCount: history.matchedCount,

        truncated: history.truncated,

        getEntryById: history.getEntryById,

        getTransactionGroup: history.getTransactionGroup,

        executionEnabled: false,
      }),
    [
      history.status,
      history.valid,
      history.past,
      history.future,
      history.entries,
      history.visibleEntries,
      history.visiblePast,
      history.visibleFuture,
      history.visibleCount,
      history.matchedCount,
      history.truncated,
      history.getEntryById,
      history.getTransactionGroup,
    ],
  );
}

export function useCommandHistoryStatistics(input) {
  const history = useCommandHistory(input);

  return useMemo(
    () =>
      Object.freeze({
        status: history.status,

        valid: history.valid,

        statistics: history.statistics,

        capacity: history.capacity,

        cursor: history.cursor,

        executionEnabled: false,
      }),
    [
      history.status,
      history.valid,
      history.statistics,
      history.capacity,
      history.cursor,
    ],
  );
}

export function useCommandHistoryEligibility(input) {
  const history = useCommandHistory(input);

  return useMemo(
    () =>
      Object.freeze({
        status: history.status,

        valid: history.valid,

        busy: history.busy,

        stale: history.stale,

        undoCandidate: history.undoCandidate,

        redoCandidate: history.redoCandidate,

        undoEligibility: history.undoEligibility,

        redoEligibility: history.redoEligibility,

        undoDescriptor: history.undoDescriptor,

        redoDescriptor: history.redoDescriptor,

        requestUndo: history.requestUndo,

        requestRedo: history.requestRedo,

        canUndo: false,

        canRedo: false,

        executionEnabled: false,
      }),
    [
      history.status,
      history.valid,
      history.busy,
      history.stale,
      history.undoCandidate,
      history.redoCandidate,
      history.undoEligibility,
      history.redoEligibility,
      history.undoDescriptor,
      history.redoDescriptor,
      history.requestUndo,
      history.requestRedo,
    ],
  );
}

/* =========================================================
 * 23. EXECUTION STATUS
 * ======================================================= */

export function isCommandHistoryHookExecutionEnabled() {
  return false;
}

export function isCommandHistoryHookMutationEnabled() {
  return false;
}

export function getCommandHistoryHookExecutionStatus() {
  return deepFreeze({
    mode: COMMAND_HISTORY_HOOK_MODE,

    status: COMMAND_HISTORY_HOOK_STATUS.BLOCKED,

    executionEnabled: false,

    recordingEnabled: false,

    mutationEnabled: false,

    undoEnabled: false,

    redoEnabled: false,

    branchExecutionEnabled: false,

    mergeExecutionEnabled: false,

    persistenceEnabled: false,

    restrictions: COMMAND_HISTORY_HOOK_RESTRICTIONS,
  });
}

/* =========================================================
 * 24. INTEGRATION DIAGNOSTICS
 * ======================================================= */

function createDiagnosticCheck(id, label, status, details = null) {
  return deepFreeze({
    id,
    label,
    status,
    details,
  });
}

export function inspectCommandHistoryHookDependencies() {
  return deepFreeze([
    createDiagnosticCheck(
      "react-use-memo",

      "React useMemo availability",

      typeof useMemo === "function" ? "passed" : "failed",
    ),

    createDiagnosticCheck(
      "react-use-callback",

      "React useCallback availability",

      typeof useCallback === "function" ? "passed" : "failed",
    ),

    createDiagnosticCheck(
      "history-version",

      "Command history contract version",

      COMMAND_HISTORY_VERSION === "1.0.0" &&
        COMMAND_HISTORY_CONTRACT_VERSION === 1
        ? "passed"
        : "failed",

      {
        version: COMMAND_HISTORY_VERSION,

        contractVersion: COMMAND_HISTORY_CONTRACT_VERSION,
      },
    ),

    createDiagnosticCheck(
      "history-mode",

      "Preview-only history mode",

      COMMAND_HISTORY_MODE === "preview-only" ? "passed" : "failed",
    ),

    createDiagnosticCheck(
      "workspace-store-adapter",

      "Live workspaceStore integration",

      "unverified",

      "Externally supplied immutable snapshots only.",
    ),

    createDiagnosticCheck(
      "sketch-store-adapter",

      "Live sketchStore integration",

      "unverified",

      "No direct sketch store subscription.",
    ),

    createDiagnosticCheck(
      "executor-transaction-adapters",

      "Executor and transaction semantic compatibility",

      "unverified",

      "Delegated to the command history foundation.",
    ),

    createDiagnosticCheck(
      "react-render-verification",

      "React render and StrictMode behavior",

      "unverified",

      "Pure-function checks do not mount React components.",
    ),

    createDiagnosticCheck(
      "history-panel-integration",

      "Command History Panel integration",

      "unverified",

      "Deferred to Phase 5.6.6.",
    ),
  ]);
}

export function inspectCommandHistoryHookConfiguration() {
  return deepFreeze([
    createDiagnosticCheck(
      "coordinate-compatibility",

      "Right-handed Y-up coordinate compatibility",

      Object.entries(COMMAND_HISTORY_COORDINATES).every(
        ([key, value]) => BASIC_TOOLS_COORDINATES[key] === value,
      )
        ? "passed"
        : "failed",
    ),

    createDiagnosticCheck(
      "history-capacity",

      "Centralized history capacity compatibility",

      COMMAND_HISTORY_HOOK_LIMITS.maximumEntries ===
        BASIC_TOOLS_HISTORY_CONFIG.maximumEntries &&
        COMMAND_HISTORY_HOOK_LIMITS.maximumHistoryBytes ===
          BASIC_TOOLS_HISTORY_CONFIG.maximumHistoryBytes
        ? "passed"
        : "failed",
    ),

    createDiagnosticCheck(
      "merge-window",

      "Centralized continuous merge window",

      COMMAND_HISTORY_HOOK_LIMITS.mergeWindowMs ===
        BASIC_TOOLS_HISTORY_CONFIG.mergeWindowMs
        ? "passed"
        : "failed",
    ),

    createDiagnosticCheck(
      "atomic-grouping",

      "Atomic transaction preservation",

      BASIC_TOOLS_HISTORY_CONFIG.preserveAtomicTransactions === true
        ? "passed"
        : "failed",
    ),

    createDiagnosticCheck(
      "history-disabled",

      "History execution configuration disabled",

      BASIC_TOOLS_HISTORY_CONFIG.enabled === false ? "passed" : "failed",
    ),

    createDiagnosticCheck(
      "history-persistence",

      "History persistence configuration disabled",

      BASIC_TOOLS_HISTORY_CONFIG.persistHistory === false ? "passed" : "failed",
    ),
  ]);
}

export function inspectCommandHistoryHookRestrictions() {
  const checks = [];

  for (const [capability, enabled] of Object.entries(
    COMMAND_HISTORY_HOOK_RESTRICTIONS,
  )) {
    checks.push(
      createDiagnosticCheck(
        `hook-restriction-${capability}`,

        `${capability} remains disabled`,

        enabled === false ? "passed" : "failed",
      ),
    );
  }

  for (const capability of BASIC_TOOLS_RESTRICTED_CAPABILITIES) {
    checks.push(
      createDiagnosticCheck(
        `upstream-restriction-${capability}`,

        `Upstream ${capability} disabled`,

        BASIC_TOOLS_FEATURES[capability] === false ? "passed" : "failed",
      ),
    );
  }

  checks.push(
    createDiagnosticCheck(
      "history-execution-boundary",

      "Upstream history execution boundary",

      !isCommandHistoryExecutionEnabled() &&
        !isCommandHistoryRecordingEnabled() &&
        !isCommandHistoryUndoEnabled() &&
        !isCommandHistoryRedoEnabled()
        ? "passed"
        : "failed",
    ),
  );

  return deepFreeze(checks);
}

/* =========================================================
 * 25. PURE DIAGNOSTIC FIXTURES
 * ======================================================= */

function createHookFixtures() {
  const workspaceId = "history-hook-workspace";

  const branchId = "main";

  function createMoveEntry(index, beforeRevision, afterRevision, timestampMs) {
    return createCommandHistoryCommandEntry({
      workspaceId,

      branchId,

      sequence: index,

      source: {
        commandId: `command-${index}`,

        requestId: `request-${index}`,

        commandType: "transform.move",

        beforeRevision,

        afterRevision,

        objectRevisions: [
          {
            objectId: "object-1",

            beforeRevision,

            afterRevision,
          },
        ],
      },

      metadata: {
        label: `Move preview ${index}`,

        actorId: "fixture-user",

        mergeKey: "gesture-1",

        timestampMs,
      },
    });
  }

  const first = createMoveEntry(0, 0, 1, 1000);

  const second = createMoveEntry(1, 1, 2, 1100);

  const transaction = createCommandHistoryTransactionEntry({
    workspaceId,

    branchId,

    sequence: 2,

    source: {
      transactionId: "transaction-1",

      requestId: "transaction-request-1",

      atomic: true,

      commands: [
        {
          commandId: "command-2",

          requestId: "request-2",

          commandType: "transform.rotate",

          beforeRevision: 2,

          afterRevision: 3,

          objectRevisions: [
            {
              objectId: "object-1",

              beforeRevision: 2,

              afterRevision: 3,
            },
          ],
        },

        {
          commandId: "command-3",

          requestId: "request-3",

          commandType: "transform.scale",

          beforeRevision: 3,

          afterRevision: 4,

          objectRevisions: [
            {
              objectId: "object-1",

              beforeRevision: 3,

              afterRevision: 4,
            },
          ],
        },
      ],
    },

    metadata: {
      label: "Atomic transform transaction",
    },
  });

  const history = createCommandHistorySnapshot({
    id: "history-hook-fixture",

    workspaceId,

    branchId,

    historyRevision: 1,

    baseRevision: 0,

    workspaceRevision: 2,

    past: [first, second],

    future: [transaction],
  });

  const workspace = createCommandHistoryWorkspaceSnapshot({
    workspaceId,

    revision: 2,

    coordinates: COMMAND_HISTORY_COORDINATES,

    objects: [
      {
        id: "object-1",

        revision: 2,
      },
    ],
  });

  const proposedEntry = createCommandHistoryCommandEntry({
    workspaceId,

    branchId,

    sequence: 2,

    source: {
      commandId: "alternative-command",

      requestId: "alternative-request",

      commandType: "transform.move",

      beforeRevision: 2,

      afterRevision: 3,

      objectRevisions: [
        {
          objectId: "object-1",

          beforeRevision: 2,

          afterRevision: 3,
        },
      ],
    },

    metadata: {
      label: "Alternative move preview",
    },
  });

  return deepFreeze({
    first,

    second,

    transaction,

    history,

    workspace,

    proposedEntry,

    token: createCommandHistoryRevisionToken(history),
  });
}

/* =========================================================
 * 26. ISOLATED PURE-FUNCTION SELF-CHECKS
 * ======================================================= */

export function runCommandHistoryHookSelfChecks() {
  const checks = [];

  function check(id, label, callback) {
    try {
      const passed = callback() === true;

      checks.push(
        createDiagnosticCheck(
          id,

          label,

          passed ? "passed" : "failed",
        ),
      );
    } catch (error) {
      checks.push(
        createDiagnosticCheck(
          id,

          label,

          "failed",

          error instanceof Error
            ? error.message
            : "Unexpected diagnostic failure.",
        ),
      );
    }
  }

  let fixtures;

  try {
    fixtures = createHookFixtures();
  } catch (error) {
    return deepFreeze({
      passed: false,

      checks: [
        createDiagnosticCheck(
          "fixture-creation",

          "History fixture creation",

          "failed",

          error instanceof Error ? error.message : "Unable to create fixtures.",
        ),
      ],

      summary: {
        total: 1,

        passed: 0,

        failed: 1,

        percentage: 0,
      },

      reactRuntimeVerified: false,
    });
  }

  const {
    first,
    second,
    transaction,
    history,
    workspace,
    proposedEntry,
    token,
  } = fixtures;

  const input = {
    history,
    workspace,
    expectedToken: token,
  };

  const model = createCommandHistoryHookModel(input);

  check(
    "default-options",
    "Default hook options are valid",
    () =>
      validateCommandHistoryHookOptions(COMMAND_HISTORY_HOOK_DEFAULT_OPTIONS)
        .valid,
  );

  check(
    "invalid-options",
    "Invalid boolean option rejected",
    () =>
      !validateCommandHistoryHookOptions({
        enabled: "true",
      }).valid,
  );

  check(
    "unsupported-options",
    "Unknown hook options rejected",
    () =>
      !validateCommandHistoryHookOptions({
        execute: true,
      }).valid,
  );

  check(
    "invalid-filter",
    "Unsupported history filter rejected",
    () =>
      !validateCommandHistoryHookOptions({
        filter: "unsupported",
      }).valid,
  );

  check(
    "search-limit",
    "Search resource limit enforced",
    () =>
      !validateCommandHistoryHookOptions({
        search: "x".repeat(129),
      }).valid,
  );

  check(
    "visible-limit",
    "Visible entry resource limit enforced",
    () =>
      !validateCommandHistoryHookOptions({
        maximumVisibleEntries: 101,
      }).valid,
  );

  check(
    "safe-options",
    "Invalid option factory fails safely",
    () => !tryCreateCommandHistoryHookOptions(null).ok,
  );

  check(
    "valid-model",
    "Valid history presentation model created",
    () =>
      model.valid &&
      model.ready &&
      model.status === COMMAND_HISTORY_HOOK_STATUS.READY,
  );

  check(
    "immutable-model",
    "Presentation model is immutable",
    () =>
      Object.isFrozen(model) &&
      Object.isFrozen(model.entries) &&
      Object.isFrozen(model.entries[0]) &&
      Object.isFrozen(model.history),
  );

  check("caller-ownership", "Caller-owned input is not frozen", () => {
    const callerHistory = JSON.parse(JSON.stringify(history));

    const result = createCommandHistoryHookModel({
      ...input,

      history: callerHistory,
    });

    return (
      result.valid &&
      !Object.isFrozen(callerHistory) &&
      !Object.isFrozen(callerHistory.past) &&
      result.history !== callerHistory
    );
  });

  check(
    "past-collection",
    "Past collection is preserved",
    () => model.past.length === 2 && model.past[0].id === first.id,
  );

  check(
    "future-collection",
    "Future collection is preserved",
    () => model.future.length === 1 && model.future[0].id === transaction.id,
  );

  check(
    "cursor",
    "History cursor is preserved",
    () => model.cursor.index === 2 && model.cursor.workspaceRevision === 2,
  );

  check(
    "statistics",
    "History statistics are consistent",
    () =>
      model.statistics.totalEntries === 3 &&
      model.statistics.totalContainedCommands === 4,
  );

  check(
    "capacity",
    "History capacity diagnostics are valid",
    () =>
      model.capacity.valid &&
      model.capacity.remainingEntries ===
        COMMAND_HISTORY_HOOK_LIMITS.maximumEntries - 3,
  );

  check("transaction-group", "Transaction grouping remains atomic", () => {
    const group = selectCommandHistoryTransactionGroup(model, transaction.id);

    return (
      group.atomic &&
      group.commandCount === 2 &&
      !group.partialUndoEnabled &&
      !group.partialRedoEnabled
    );
  });

  check(
    "entry-lookup",
    "Entry lookup returns the expected entry",
    () => selectCommandHistoryEntryById(model, second.id).id === second.id,
  );

  check(
    "invalid-lookup",
    "Invalid identifier lookup returns null",
    () => selectCommandHistoryEntryById(model, "__proto__") === null,
  );

  check(
    "missing-lookup",
    "Missing entry lookup returns null",
    () => selectCommandHistoryEntryById(model, "missing-entry") === null,
  );

  check("raw-entry", "Raw history entry remains immutable", () =>
    Object.isFrozen(selectCommandHistoryRawEntryById(model, first.id)),
  );

  check(
    "command-filter",
    "Command-only presentation filter",
    () =>
      createCommandHistoryHookModel({
        ...input,

        options: {
          filter: "command",
        },
      }).visibleCount === 2,
  );

  check(
    "transaction-filter",
    "Transaction-only presentation filter",
    () =>
      createCommandHistoryHookModel({
        ...input,

        options: {
          filter: "transaction",
        },
      }).visibleCount === 1,
  );

  check(
    "search-filter",
    "Case-insensitive history search",
    () =>
      createCommandHistoryHookModel({
        ...input,

        options: {
          search: "ATOMIC",
        },
      }).visibleCount === 1,
  );

  check(
    "past-filter",
    "Past entries can be hidden",
    () =>
      createCommandHistoryHookModel({
        ...input,

        options: {
          includePast: false,
        },
      }).visibleCount === 1,
  );

  check(
    "future-filter",
    "Future entries can be hidden",
    () =>
      createCommandHistoryHookModel({
        ...input,

        options: {
          includeFuture: false,
        },
      }).visibleCount === 2,
  );

  check(
    "presentation-budget",
    "Presentation truncation preserves full history",
    () => {
      const result = createCommandHistoryHookModel({
        ...input,

        options: {
          maximumVisibleEntries: 1,
        },
      });

      return (
        result.visibleCount === 1 &&
        result.truncated &&
        result.entries.length === 3
      );
    },
  );

  check(
    "undo-candidate",
    "Latest past entry is undo candidate",
    () => model.undoCandidate.id === second.id,
  );

  check(
    "redo-candidate",
    "First future entry is redo candidate",
    () => model.redoCandidate.id === transaction.id,
  );

  check(
    "undo-disabled",
    "Undo eligibility does not enable execution",
    () =>
      model.undoEligibility.structurallyEligible &&
      !model.canUndo &&
      !model.undoDescriptor.executable,
  );

  check(
    "redo-disabled",
    "Redo eligibility does not enable execution",
    () =>
      model.redoEligibility.structurallyEligible &&
      !model.canRedo &&
      !model.redoDescriptor.executable,
  );

  check(
    "workspace-revision",
    "Stale workspace revision rejected",
    () =>
      createCommandHistoryHookModel({
        ...input,

        workspace: {
          ...workspace,

          revision: 99,
        },
      }).stale,
  );

  check(
    "object-revision",
    "Stale object revision rejected",
    () =>
      createCommandHistoryHookModel({
        ...input,

        workspace: {
          ...workspace,

          objects: [
            {
              id: "object-1",

              revision: 99,
            },
          ],
        },
      }).stale,
  );

  check(
    "workspace-identity",
    "Different workspace identity rejected",
    () =>
      !createCommandHistoryHookModel({
        ...input,

        workspace: {
          ...workspace,

          workspaceId: "another-workspace",
        },
      }).valid,
  );

  check(
    "valid-token",
    "Expected revision token is verified",
    () => model.revisionTokenVerified,
  );

  check(
    "stale-token",
    "Stale history token rejected",
    () =>
      createCommandHistoryHookModel({
        ...input,

        expectedToken: {
          ...token,

          historyRevision: 99,
        },
      }).stale,
  );

  check("busy-state", "Busy state blocks structural eligibility", () => {
    const result = createCommandHistoryHookModel({
      ...input,

      options: {
        busy: true,
      },
    });

    return (
      result.busy &&
      !result.ready &&
      !result.undoEligibility.structurallyEligible &&
      !result.redoEligibility.structurallyEligible
    );
  });

  check("disabled-state", "Disabled hook hides history snapshots", () => {
    const result = createCommandHistoryHookModel({
      ...input,

      options: {
        enabled: false,
      },
    });

    return (
      result.status === COMMAND_HISTORY_HOOK_STATUS.DISABLED &&
      result.history === null &&
      result.entries.length === 0
    );
  });

  check(
    "empty-state",
    "Missing snapshots produce empty fallback",
    () =>
      createCommandHistoryHookModel().status ===
      COMMAND_HISTORY_HOOK_STATUS.EMPTY,
  );

  check(
    "partial-input",
    "Incomplete snapshot input rejected",
    () =>
      !createCommandHistoryHookModel({
        history,
      }).valid,
  );

  check("branch-preview", "Branch diagnostics do not create a branch", () => {
    const report = inspectCommandHistoryHookBranch(model, proposedEntry);

    return report.valid && !report.branchCreated;
  });

  check(
    "redo-invalidation",
    "Redo invalidation remains diagnostic only",
    () => {
      const report = inspectCommandHistoryHookRedoInvalidation(
        model,
        proposedEntry,
      );

      return (
        report.valid &&
        report.wouldInvalidateFuture &&
        report.affectedEntryCount === 1 &&
        !report.invalidationApplied
      );
    },
  );

  check(
    "merge-eligibility",
    "Adjacent past entries support merge diagnostics",
    () => {
      const report = inspectCommandHistoryHookMerge(
        model,

        first.id,

        second.id,
      );

      return (
        report.structurallyEligible &&
        report.snapshotAdjacencyVerified &&
        !report.mergeApplied
      );
    },
  );

  check(
    "future-merge-blocked",
    "Future entries cannot participate in merge",
    () =>
      !inspectCommandHistoryHookMerge(
        model,

        second.id,

        transaction.id,
      ).structurallyEligible,
  );

  check(
    "reverse-merge-blocked",
    "Reverse merge order rejected",
    () =>
      !inspectCommandHistoryHookMerge(
        model,

        second.id,

        first.id,
      ).structurallyEligible,
  );

  check("busy-branch-blocked", "Busy state blocks branch diagnostics", () => {
    const busyModel = createCommandHistoryHookModel({
      ...input,

      options: {
        busy: true,
      },
    });

    return (
      inspectCommandHistoryHookBranch(busyModel, proposedEntry).valid === false
    );
  });

  check("execution-boundary", "All operation requests remain blocked", () =>
    Object.values(COMMAND_HISTORY_OPERATION).every((operation) => {
      const result = createCommandHistoryHookBlockedResult(operation);

      return (
        !result.executed && !result.workspaceMutated && !result.historyMutated
      );
    }),
  );

  check(
    "history-preservation",
    "Diagnostic operations preserve history",
    () =>
      history.past.length === 2 &&
      history.future.length === 1 &&
      history.cursor.index === 2,
  );

  check(
    "serializable-model",
    "Pure presentation model is serializable",
    () =>
      validateCommandHistorySerializableData(model, {
        maximumBytes: COMMAND_HISTORY_HOOK_LIMITS.maximumHistoryBytes,
      }).valid,
  );

  const passed = checks.filter((item) => item.status === "passed").length;

  const failed = checks.filter((item) => item.status === "failed").length;

  return deepFreeze({
    version: COMMAND_HISTORY_HOOK_VERSION,

    phase: COMMAND_HISTORY_HOOK_PHASE,

    passed: failed === 0,

    checks,

    summary: {
      total: checks.length,

      passed,

      failed,

      percentage:
        checks.length === 0
          ? 0
          : Number(((passed / checks.length) * 100).toFixed(2)),
    },

    executionEnabled: false,

    workspaceMutated: false,

    historyMutated: false,

    reactRuntimeVerified: false,

    runtimeIntegrationVerified: false,
  });
}

/* =========================================================
 * 27. COMBINED DIAGNOSTICS
 * ======================================================= */

export function createCommandHistoryHookDiagnostics() {
  const dependencies = inspectCommandHistoryHookDependencies();

  const configuration = inspectCommandHistoryHookConfiguration();

  const restrictions = inspectCommandHistoryHookRestrictions();

  const upstreamDependencies = inspectCommandHistoryDependencies();

  const upstreamConfiguration = inspectCommandHistoryConfiguration();

  const upstreamRestrictions = inspectCommandHistoryRestrictions();

  const selfChecks = runCommandHistoryHookSelfChecks();

  const checks = [
    ...dependencies,

    ...configuration,

    ...restrictions,

    ...upstreamConfiguration.map((check) => ({
      ...check,

      id: `upstream-config-${check.id}`,
    })),

    ...upstreamRestrictions.map((check) => ({
      ...check,

      id: `upstream-restriction-${check.id}`,
    })),

    ...upstreamDependencies.map((dependency) =>
      createDiagnosticCheck(
        `upstream-dependency-${dependency.name}`,

        `${dependency.name} compatibility`,

        dependency.imported ? "unverified" : "failed",

        dependency,
      ),
    ),

    ...selfChecks.checks,
  ];

  const summary = {
    total: checks.length,

    passed: 0,

    failed: 0,

    unverified: 0,

    warning: 0,

    skipped: 0,
  };

  for (const check of checks) {
    if (hasOwn(summary, check.status)) {
      summary[check.status] += 1;
    }
  }

  return deepFreeze({
    module: "useCommandHistory",

    version: COMMAND_HISTORY_HOOK_VERSION,

    phase: COMMAND_HISTORY_HOOK_PHASE,

    contractVersion: COMMAND_HISTORY_HOOK_CONTRACT_VERSION,

    mode: COMMAND_HISTORY_HOOK_MODE,

    passed: summary.failed === 0,

    technicallyAccepted: false,

    checks,

    summary,

    selfChecks: selfChecks.summary,

    limits: COMMAND_HISTORY_HOOK_LIMITS,

    restrictions: COMMAND_HISTORY_HOOK_RESTRICTIONS,

    executionEnabled: false,

    recordingEnabled: false,

    mutationEnabled: false,

    persistenceEnabled: false,

    reactRuntimeVerified: false,

    runtimeIntegrationVerified: false,
  });
}

export function getCommandHistoryHookFailedChecks(report) {
  if (!Array.isArray(report?.checks)) {
    return EMPTY_ARRAY;
  }

  return immutableCopy(
    report.checks.filter((check) => check.status === "failed"),
  );
}

export function getCommandHistoryHookUnverifiedChecks(report) {
  if (!Array.isArray(report?.checks)) {
    return EMPTY_ARRAY;
  }

  return immutableCopy(
    report.checks.filter((check) => check.status === "unverified"),
  );
}

export function serializeCommandHistoryHookReport(report) {
  return JSON.stringify(report, null, 2);
}

export function printCommandHistoryHookReport(
  report = createCommandHistoryHookDiagnostics(),
) {
  return serializeCommandHistoryHookReport(report);
}

/* =========================================================
 * 28. PUBLIC SERVICE
 * ======================================================= */

export const commandHistoryHookService = Object.freeze({
  version: COMMAND_HISTORY_HOOK_VERSION,

  phase: COMMAND_HISTORY_HOOK_PHASE,

  mode: COMMAND_HISTORY_HOOK_MODE,

  limits: COMMAND_HISTORY_HOOK_LIMITS,

  restrictions: COMMAND_HISTORY_HOOK_RESTRICTIONS,

  validateOptions: validateCommandHistoryHookOptions,

  createOptions: createCommandHistoryHookOptions,

  tryCreateOptions: tryCreateCommandHistoryHookOptions,

  validateInput: validateCommandHistoryHookInput,

  createFallback: createCommandHistoryHookFallback,

  createBaseModel: createCommandHistoryHookBaseModel,

  createModel: createCommandHistoryHookModel,

  createPresentationEntry: createCommandHistoryPresentationEntry,

  createTransactionGroup: createCommandHistoryTransactionGroup,

  selectStatus: selectCommandHistoryStatus,

  selectPast: selectCommandHistoryPast,

  selectFuture: selectCommandHistoryFuture,

  selectEntries: selectCommandHistoryEntries,

  selectCursor: selectCommandHistoryCursor,

  selectStatistics: selectCommandHistoryStatistics,

  selectCapacity: selectCommandHistoryCapacity,

  selectUndoCandidate: selectCommandHistoryUndoCandidate,

  selectRedoCandidate: selectCommandHistoryRedoCandidate,

  selectEntryById: selectCommandHistoryEntryById,

  selectRawEntryById: selectCommandHistoryRawEntryById,

  selectEntriesByType: selectCommandHistoryEntriesByType,

  selectTransactionGroup: selectCommandHistoryTransactionGroup,

  inspectBranch: inspectCommandHistoryHookBranch,

  inspectRedoInvalidation: inspectCommandHistoryHookRedoInvalidation,

  inspectMerge: inspectCommandHistoryHookMerge,

  inspectRevisionToken: inspectCommandHistoryHookRevisionToken,

  createBlockedResult: createCommandHistoryHookBlockedResult,

  isExecutionEnabled: isCommandHistoryHookExecutionEnabled,

  isMutationEnabled: isCommandHistoryHookMutationEnabled,

  getExecutionStatus: getCommandHistoryHookExecutionStatus,

  inspectDependencies: inspectCommandHistoryHookDependencies,

  inspectConfiguration: inspectCommandHistoryHookConfiguration,

  inspectRestrictions: inspectCommandHistoryHookRestrictions,

  runSelfChecks: runCommandHistoryHookSelfChecks,

  createDiagnostics: createCommandHistoryHookDiagnostics,

  getFailedChecks: getCommandHistoryHookFailedChecks,

  getUnverifiedChecks: getCommandHistoryHookUnverifiedChecks,

  serializeReport: serializeCommandHistoryHookReport,

  printReport: printCommandHistoryHookReport,
});

/* =========================================================
 * 29. DEFAULT EXPORT
 * ======================================================= */

export default useCommandHistory;

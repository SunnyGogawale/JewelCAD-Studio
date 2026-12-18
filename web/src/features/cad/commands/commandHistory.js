/**
 * JewelCAD Studio
 *
 * Phase 5 — Basic CAD Tools
 * Step 5.6.4 — Command History Foundation
 *
 * File:
 * web/src/features/cad/commands/commandHistory.js
 *
 * Responsibilities:
 * - Immutable history entry descriptors
 * - Command and transaction history metadata
 * - Deterministic history identifiers
 * - Bounded history snapshots
 * - Past and future collection contracts
 * - History cursor validation
 * - Workspace and object revision protection
 * - Atomic transaction grouping
 * - Undo and redo eligibility diagnostics
 * - History branching and redo invalidation contracts
 * - Continuous command merge eligibility
 * - Capacity and byte-budget validation
 * - Integration diagnostics
 * - Isolated pure-function self-checks
 *
 * Restrictions:
 * - No actual history recording
 * - No command execution
 * - No transaction execution
 * - No undo or redo execution
 * - No commit or rollback execution
 * - No workspace mutations
 * - No Zustand mutations
 * - No geometry generation
 * - No worker execution
 * - No constraint solving
 * - No snapping execution
 * - No project persistence
 */

import {
  BASIC_TOOLS_HISTORY_CONFIG,
  BASIC_TOOLS_COORDINATES,
  BASIC_TOOLS_FEATURES,
  BASIC_TOOLS_RESTRICTED_CAPABILITIES,
} from "../config/basicToolsConfig.js";

import {
  isBasicPlainObject as isPlainObject,
  validateBasicSerializablePayload as validateSerializablePayload,
} from "../utils/basicToolsUtils.js";

import * as basicToolsConstants from "../constants/basicToolsConstants.js";
import * as commandTypes from "./commandTypes.js";
import * as commandRegistry from "./commandRegistry.js";
import * as commandValidation from "./commandValidation.js";
import * as commandExecutor from "./commandExecutor.js";
import * as commandTransaction from "./commandTransaction.js";
import * as objectCommands from "./objects/objectCommands.js";
import * as sketchTypes from "../sketch/sketchTypes.js";
import * as sketchUtils from "../sketch/sketchUtils.js";

/* =========================================================
 * 01. MODULE METADATA
 * ======================================================= */

export const COMMAND_HISTORY_VERSION = "1.0.0";

export const COMMAND_HISTORY_PHASE = "5.6.4";

export const COMMAND_HISTORY_CONTRACT_VERSION = 1;

export const COMMAND_HISTORY_MODE = "preview-only";

export const COMMAND_HISTORY_EXECUTION_ENABLED = false;

export const COMMAND_HISTORY_RECORDING_ENABLED = false;

export const COMMAND_HISTORY_UNDO_ENABLED = false;

export const COMMAND_HISTORY_REDO_ENABLED = false;

export const COMMAND_HISTORY_PERSISTENCE_ENABLED = false;

/* =========================================================
 * 02. INTERNAL IMMUTABILITY UTILITIES
 * ======================================================= */

function deepFreeze(value) {
  if (value === null || typeof value !== "object" || Object.isFrozen(value)) {
    return value;
  }

  Object.values(value).forEach(deepFreeze);

  return Object.freeze(value);
}

function cloneSerializable(value) {
  return JSON.parse(JSON.stringify(value));
}

function immutableCopy(value) {
  return deepFreeze(cloneSerializable(value));
}

function hasOwn(value, key) {
  return Object.prototype.hasOwnProperty.call(value, key);
}

function hasExactKeys(value, keys) {
  if (!isPlainObject(value)) {
    return false;
  }

  const actualKeys = Object.keys(value);

  return (
    actualKeys.length === keys.length && keys.every((key) => hasOwn(value, key))
  );
}

function compareStrings(first, second) {
  if (first === second) {
    return 0;
  }

  return first < second ? -1 : 1;
}

/* =========================================================
 * 03. HISTORY CONSTANTS
 * ======================================================= */

export const COMMAND_HISTORY_ENTRY_TYPE = deepFreeze({
  COMMAND: "command",
  TRANSACTION: "transaction",
});

export const COMMAND_HISTORY_ENTRY_STATUS = deepFreeze({
  PREVIEW_VALIDATED: "preview-validated",
});

export const COMMAND_HISTORY_OPERATION = deepFreeze({
  UNDO: "undo",
  REDO: "redo",
  RECORD: "record",
  CLEAR: "clear",
  MERGE: "merge",
  BRANCH: "branch",
});

export const COMMAND_HISTORY_STATUS = deepFreeze({
  READY: "ready",
  EMPTY: "empty",
  INVALID: "invalid",
  STALE: "stale",
  BLOCKED: "blocked",
});

export const COMMAND_HISTORY_DIRECTION = deepFreeze({
  PAST: "past",
  FUTURE: "future",
});

export const COMMAND_HISTORY_BRANCH_POLICY = deepFreeze({
  INVALIDATE_FUTURE: "invalidate-future",
});

export const COMMAND_HISTORY_MERGE_POLICY = deepFreeze({
  DISABLED: "disabled",
  CONTINUOUS_TRANSFORM: "continuous-transform",
});

export const COMMAND_HISTORY_ERROR = deepFreeze({
  INVALID_TYPE: "invalid-type",
  INVALID_IDENTIFIER: "invalid-identifier",
  INVALID_ENTRY: "invalid-entry",
  INVALID_SNAPSHOT: "invalid-snapshot",
  INVALID_CURSOR: "invalid-cursor",
  INVALID_REVISION: "invalid-revision",
  INVALID_TIMESTAMP: "invalid-timestamp",
  INVALID_METADATA: "invalid-metadata",
  INVALID_OPERATION: "invalid-operation",
  INVALID_GROUP: "invalid-group",
  INVALID_BRANCH: "invalid-branch",
  DUPLICATE_IDENTIFIER: "duplicate-identifier",
  DUPLICATE_COMMAND: "duplicate-command",
  DUPLICATE_REQUEST: "duplicate-request",
  DUPLICATE_OBJECT: "duplicate-object",
  WORKSPACE_MISMATCH: "workspace-mismatch",
  REVISION_MISMATCH: "revision-mismatch",
  OBJECT_REVISION_MISMATCH: "object-revision-mismatch",
  STALE_HISTORY: "stale-history",
  INVALID_SEQUENCE: "invalid-sequence",
  CAPACITY_EXCEEDED: "capacity-exceeded",
  BYTE_BUDGET_EXCEEDED: "byte-budget-exceeded",
  NON_SERIALIZABLE: "non-serializable",
  UNSUPPORTED_OPERATION: "unsupported-operation",
  EXECUTION_DISABLED: "execution-disabled",
  CONCURRENT_OPERATION: "concurrent-operation",
  MERGE_NOT_ELIGIBLE: "merge-not-eligible",
  INTEGRATION_UNVERIFIED: "integration-unverified",
});

export const COMMAND_HISTORY_COORDINATES = deepFreeze({
  handedness: "right",
  upAxis: "Y",
  lengthUnit: "mm",
  angleUnit: "rad",
});

/* =========================================================
 * 04. RESOURCE LIMITS
 * ======================================================= */

export const COMMAND_HISTORY_LIMITS = deepFreeze({
  maximumEntries: BASIC_TOOLS_HISTORY_CONFIG.maximumEntries,

  maximumTransactionEntries:
    BASIC_TOOLS_HISTORY_CONFIG.maximumTransactionEntries,

  maximumHistoryBytes: BASIC_TOOLS_HISTORY_CONFIG.maximumHistoryBytes,

  maximumIdentifierLength: 128,

  maximumLabelLength: 256,

  maximumDescriptionLength: 2048,

  maximumAffectedObjects: 1000,

  maximumObjectRevisions: 10000,

  maximumEntryBytes: 1048576,

  maximumIssues: 250,

  mergeWindowMs: BASIC_TOOLS_HISTORY_CONFIG.mergeWindowMs,
});

/* =========================================================
 * 05. RESTRICTED CAPABILITIES
 * ======================================================= */

export const COMMAND_HISTORY_RESTRICTIONS = deepFreeze({
  historyRecording: false,
  historyMutation: false,
  undoExecution: false,
  redoExecution: false,
  commandExecution: false,
  transactionExecution: false,
  transactionCommit: false,
  transactionRollback: false,
  proposalApplication: false,
  commandRegistration: false,
  workspaceMutation: false,
  zustandMutation: false,
  exactCadModeling: false,
  geometryGeneration: false,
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
 * 06. VALIDATION REPORTS
 * ======================================================= */

export function createCommandHistoryIssue(code, path, message) {
  return Object.freeze({
    code,
    path,
    message,
    severity: "error",
  });
}

function addIssue(issues, code, path, message) {
  if (issues.length < COMMAND_HISTORY_LIMITS.maximumIssues) {
    issues.push(createCommandHistoryIssue(code, path, message));
  }
}

function appendIssues(target, source, prefix = "") {
  for (const issue of source ?? []) {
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

    version: COMMAND_HISTORY_VERSION,

    contractVersion: COMMAND_HISTORY_CONTRACT_VERSION,

    valid: issues.length === 0,

    status:
      issues.length === 0
        ? COMMAND_HISTORY_STATUS.READY
        : COMMAND_HISTORY_STATUS.INVALID,

    issueCount: issues.length,

    issues: [...issues],

    mode: COMMAND_HISTORY_MODE,

    executionEnabled: false,

    recordingEnabled: false,

    undoEnabled: false,

    redoEnabled: false,

    workspaceMutated: false,

    historyMutated: false,

    persistenceEnabled: false,

    runtimeVerified: false,
  });
}

export class CommandHistoryError extends Error {
  constructor(message, report) {
    super(message);

    this.name = "CommandHistoryError";

    this.report = report;

    this.issues = report?.issues ?? [];
  }
}

function requireValid(report, message) {
  if (!report.valid) {
    throw new CommandHistoryError(message, report);
  }
}

function tryFactory(factory, input) {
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

      issues:
        error instanceof CommandHistoryError
          ? [...error.issues]
          : [
              createCommandHistoryIssue(
                COMMAND_HISTORY_ERROR.INVALID_TYPE,
                "input",
                "Descriptor creation failed.",
              ),
            ],

      executionEnabled: false,
    });
  }
}

/* =========================================================
 * 07. IDENTIFIER VALIDATION
 * ======================================================= */

const RESERVED_IDENTIFIERS = new Set(["__proto__", "prototype", "constructor"]);

export function isCommandHistoryIdentifier(value) {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= COMMAND_HISTORY_LIMITS.maximumIdentifierLength &&
    /^[A-Za-z0-9][A-Za-z0-9._:-]*$/.test(value) &&
    !RESERVED_IDENTIFIERS.has(value)
  );
}

export function isCommandHistoryRevision(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

export function isCommandHistoryTimestamp(value) {
  return Number.isSafeInteger(value) && value >= 0 && value <= 8640000000000000;
}

export function isCommandHistoryEntryType(value) {
  return Object.values(COMMAND_HISTORY_ENTRY_TYPE).includes(value);
}

export function isCommandHistoryOperation(value) {
  return Object.values(COMMAND_HISTORY_OPERATION).includes(value);
}

function validateIdentifier(value, path, issues) {
  if (!isCommandHistoryIdentifier(value)) {
    addIssue(
      issues,
      COMMAND_HISTORY_ERROR.INVALID_IDENTIFIER,
      path,
      "A valid bounded identifier is required.",
    );
  }
}

function validateRevision(value, path, issues) {
  if (!isCommandHistoryRevision(value)) {
    addIssue(
      issues,
      COMMAND_HISTORY_ERROR.INVALID_REVISION,
      path,
      "Revision must be a non-negative safe integer.",
    );
  }
}

/* =========================================================
 * 08. CANONICAL SERIALIZATION
 * ======================================================= */

function canonicalize(value) {
  if (Array.isArray(value)) {
    return value.map(canonicalize);
  }

  if (isPlainObject(value)) {
    return Object.fromEntries(
      Object.keys(value)
        .sort(compareStrings)
        .map((key) => [key, canonicalize(value[key])]),
    );
  }

  return value;
}

function utf8ByteLength(value) {
  if (typeof TextEncoder !== "undefined") {
    return new TextEncoder().encode(value).length;
  }

  let bytes = 0;

  for (const character of value) {
    const code = character.codePointAt(0);

    if (code <= 0x7f) {
      bytes += 1;
    } else if (code <= 0x7ff) {
      bytes += 2;
    } else if (code <= 0xffff) {
      bytes += 3;
    } else {
      bytes += 4;
    }
  }

  return bytes;
}

export function validateCommandHistorySerializableData(
  value,
  { maximumBytes = COMMAND_HISTORY_LIMITS.maximumEntryBytes } = {},
) {
  const issues = [];

  if (
    !Number.isSafeInteger(maximumBytes) ||
    maximumBytes < 1 ||
    maximumBytes > COMMAND_HISTORY_LIMITS.maximumHistoryBytes
  ) {
    addIssue(
      issues,
      COMMAND_HISTORY_ERROR.BYTE_BUDGET_EXCEEDED,
      "maximumBytes",
      "Invalid serialization byte budget.",
    );

    return createReport(issues, {
      byteLength: null,
    });
  }

  const validation = validateSerializablePayload(value, {
    maximumBytes,
  });

  if (!validation.valid) {
    appendIssues(issues, validation.issues, "payload");

    if (issues.length === 0) {
      addIssue(
        issues,
        COMMAND_HISTORY_ERROR.NON_SERIALIZABLE,
        "payload",
        "Payload failed shared serialization validation.",
      );
    }

    return createReport(issues, {
      byteLength: null,
    });
  }

  let byteLength = null;

  try {
    byteLength = utf8ByteLength(JSON.stringify(value));
  } catch {
    addIssue(
      issues,
      COMMAND_HISTORY_ERROR.NON_SERIALIZABLE,
      "payload",
      "Unable to serialize history payload.",
    );
  }

  if (byteLength !== null && byteLength > maximumBytes) {
    addIssue(
      issues,
      COMMAND_HISTORY_ERROR.BYTE_BUDGET_EXCEEDED,
      "payload",
      "History payload exceeds its byte budget.",
    );
  }

  return createReport(issues, {
    byteLength,
    maximumBytes,
  });
}

export function createCommandHistorySignature(value) {
  const report = validateCommandHistorySerializableData(value);

  requireValid(report, "Invalid history signature payload.");

  return JSON.stringify(canonicalize(value));
}

function hashSignature(signature) {
  let first = 2166136261;

  let second = 2246822519;

  for (let index = 0; index < signature.length; index += 1) {
    const code = signature.charCodeAt(index);

    first = Math.imul(first ^ code, 16777619);

    second = Math.imul(second ^ code, 3266489917);
  }

  return (
    (first >>> 0).toString(16).padStart(8, "0") +
    (second >>> 0).toString(16).padStart(8, "0")
  );
}

/**
 * Deterministic, non-cryptographic identifier.
 *
 * Identifier collisions are explicitly rejected
 * during collection validation.
 *
 * This is not a security or authenticity token.
 */
export function createCommandHistoryIdentifier(identity) {
  return `history-${hashSignature(createCommandHistorySignature(identity))}`;
}

/* =========================================================
 * 09. OBJECT REVISION CONTRACTS
 * ======================================================= */

/**
 * Object revision state:
 *
 * {
 *   objectId: "object-1",
 *   beforeRevision: 1,
 *   afterRevision: 2
 * }
 *
 * null represents object absence.
 *
 * Creation:
 * beforeRevision = null
 *
 * Deletion:
 * afterRevision = null
 *
 * These are supplied preview revision contracts.
 * They do not prove that an operation occurred.
 */

export function validateCommandHistoryObjectRevision(value) {
  const issues = [];

  const serializable = validateCommandHistorySerializableData(value);

  if (!serializable.valid) {
    return serializable;
  }

  if (!hasExactKeys(value, ["objectId", "beforeRevision", "afterRevision"])) {
    addIssue(
      issues,
      COMMAND_HISTORY_ERROR.INVALID_TYPE,
      "objectRevision",
      "Invalid object revision contract.",
    );

    return createReport(issues);
  }

  validateIdentifier(value.objectId, "objectId", issues);

  if (value.beforeRevision !== null) {
    validateRevision(value.beforeRevision, "beforeRevision", issues);
  }

  if (value.afterRevision !== null) {
    validateRevision(value.afterRevision, "afterRevision", issues);
  }

  if (value.beforeRevision === null && value.afterRevision === null) {
    addIssue(
      issues,
      COMMAND_HISTORY_ERROR.INVALID_REVISION,
      "objectRevision",
      "Object cannot be absent on both sides.",
    );
  }

  if (
    value.beforeRevision !== null &&
    value.afterRevision !== null &&
    value.afterRevision <= value.beforeRevision
  ) {
    addIssue(
      issues,
      COMMAND_HISTORY_ERROR.INVALID_REVISION,
      "afterRevision",
      "Object revision must advance.",
    );
  }

  return createReport(issues);
}

export function createCommandHistoryObjectRevision(input) {
  requireValid(
    validateCommandHistoryObjectRevision(input),
    "Invalid object revision descriptor.",
  );

  return immutableCopy(input);
}

export function validateCommandHistoryObjectRevisions(revisions) {
  const issues = [];

  if (!Array.isArray(revisions)) {
    addIssue(
      issues,
      COMMAND_HISTORY_ERROR.INVALID_TYPE,
      "objectRevisions",
      "Object revisions must be an array.",
    );

    return createReport(issues);
  }

  if (revisions.length > COMMAND_HISTORY_LIMITS.maximumAffectedObjects) {
    addIssue(
      issues,
      COMMAND_HISTORY_ERROR.CAPACITY_EXCEEDED,
      "objectRevisions",
      "Affected-object limit exceeded.",
    );

    return createReport(issues);
  }

  const identifiers = new Set();

  revisions.forEach((revision, index) => {
    const report = validateCommandHistoryObjectRevision(revision);

    appendIssues(issues, report.issues, `objectRevisions[${index}]`);

    if (!report.valid) {
      return;
    }

    if (identifiers.has(revision.objectId)) {
      addIssue(
        issues,
        COMMAND_HISTORY_ERROR.DUPLICATE_OBJECT,
        `objectRevisions[${index}].objectId`,
        "Duplicate affected-object identifier.",
      );
    }

    identifiers.add(revision.objectId);
  });

  return createReport(issues);
}

function sortObjectRevisions(revisions) {
  return [...revisions].sort((first, second) =>
    compareStrings(first.objectId, second.objectId),
  );
}

/* =========================================================
 * 10. COMMAND METADATA
 * ======================================================= */

/**
 * Explicit history adapter contract.
 *
 * Does not execute or register a command.
 *
 * Source descriptor compatibility must be verified
 * before live integration is enabled.
 */

export function validateCommandHistoryCommandMetadata(metadata) {
  const issues = [];

  const serializable = validateCommandHistorySerializableData(metadata);

  if (!serializable.valid) {
    return serializable;
  }

  if (
    !hasExactKeys(metadata, [
      "commandId",
      "requestId",
      "commandType",
      "beforeRevision",
      "afterRevision",
      "objectRevisions",
    ])
  ) {
    addIssue(
      issues,
      COMMAND_HISTORY_ERROR.INVALID_METADATA,
      "command",
      "Invalid command history metadata.",
    );

    return createReport(issues);
  }

  validateIdentifier(metadata.commandId, "commandId", issues);

  validateIdentifier(metadata.requestId, "requestId", issues);

  validateIdentifier(metadata.commandType, "commandType", issues);

  validateRevision(metadata.beforeRevision, "beforeRevision", issues);

  validateRevision(metadata.afterRevision, "afterRevision", issues);

  if (
    !Number.isSafeInteger(metadata.beforeRevision + 1) ||
    metadata.afterRevision !== metadata.beforeRevision + 1
  ) {
    addIssue(
      issues,
      COMMAND_HISTORY_ERROR.INVALID_SEQUENCE,
      "afterRevision",
      "A command must describe one simulated revision step.",
    );
  }

  const revisionReport = validateCommandHistoryObjectRevisions(
    metadata.objectRevisions,
  );

  appendIssues(issues, revisionReport.issues);

  return createReport(issues);
}

export function createCommandHistoryCommandMetadata(input) {
  requireValid(
    validateCommandHistoryCommandMetadata(input),
    "Invalid command history metadata.",
  );

  return immutableCopy({
    ...input,

    objectRevisions: sortObjectRevisions(input.objectRevisions),
  });
}

/* =========================================================
 * 11. ATOMIC TRANSACTION METADATA
 * ======================================================= */

export function validateCommandHistoryTransactionMetadata(metadata) {
  const issues = [];

  const serializable = validateCommandHistorySerializableData(metadata);

  if (!serializable.valid) {
    return serializable;
  }

  if (
    !hasExactKeys(metadata, [
      "transactionId",
      "requestId",
      "atomic",
      "commands",
    ])
  ) {
    addIssue(
      issues,
      COMMAND_HISTORY_ERROR.INVALID_METADATA,
      "transaction",
      "Invalid transaction history metadata.",
    );

    return createReport(issues);
  }

  validateIdentifier(metadata.transactionId, "transactionId", issues);

  validateIdentifier(metadata.requestId, "requestId", issues);

  if (metadata.atomic !== true) {
    addIssue(
      issues,
      COMMAND_HISTORY_ERROR.INVALID_GROUP,
      "atomic",
      "Transaction history must be atomic.",
    );
  }

  if (
    !Array.isArray(metadata.commands) ||
    metadata.commands.length === 0 ||
    metadata.commands.length > COMMAND_HISTORY_LIMITS.maximumTransactionEntries
  ) {
    addIssue(
      issues,
      COMMAND_HISTORY_ERROR.CAPACITY_EXCEEDED,
      "commands",
      "Invalid transaction command count.",
    );

    return createReport(issues);
  }

  const commandIds = new Set();

  const requestIds = new Set([metadata.requestId]);

  const objectStates = new Map();

  let previousRevision = null;

  metadata.commands.forEach((command, index) => {
    const report = validateCommandHistoryCommandMetadata(command);

    appendIssues(issues, report.issues, `commands[${index}]`);

    if (!report.valid) {
      return;
    }

    if (commandIds.has(command.commandId)) {
      addIssue(
        issues,
        COMMAND_HISTORY_ERROR.DUPLICATE_COMMAND,
        `commands[${index}].commandId`,
        "Duplicate transaction command.",
      );
    }

    if (requestIds.has(command.requestId)) {
      addIssue(
        issues,
        COMMAND_HISTORY_ERROR.DUPLICATE_REQUEST,
        `commands[${index}].requestId`,
        "Duplicate transaction request.",
      );
    }

    commandIds.add(command.commandId);

    requestIds.add(command.requestId);

    if (
      previousRevision !== null &&
      command.beforeRevision !== previousRevision
    ) {
      addIssue(
        issues,
        COMMAND_HISTORY_ERROR.INVALID_SEQUENCE,
        `commands[${index}].beforeRevision`,
        "Transaction revision sequence is discontinuous.",
      );
    }

    previousRevision = command.afterRevision;

    for (const revision of command.objectRevisions) {
      if (
        objectStates.has(revision.objectId) &&
        objectStates.get(revision.objectId) !== revision.beforeRevision
      ) {
        addIssue(
          issues,
          COMMAND_HISTORY_ERROR.OBJECT_REVISION_MISMATCH,
          `commands[${index}].objectRevisions`,
          "Sequential object revision mismatch.",
        );
      }

      objectStates.set(revision.objectId, revision.afterRevision);
    }
  });

  if (objectStates.size > COMMAND_HISTORY_LIMITS.maximumAffectedObjects) {
    addIssue(
      issues,
      COMMAND_HISTORY_ERROR.CAPACITY_EXCEEDED,
      "commands",
      "Transaction affected-object limit exceeded.",
    );
  }

  return createReport(issues);
}

export function createCommandHistoryTransactionMetadata(input) {
  requireValid(
    validateCommandHistoryTransactionMetadata(input),
    "Invalid atomic transaction metadata.",
  );

  return immutableCopy({
    ...input,

    commands: input.commands.map(createCommandHistoryCommandMetadata),
  });
}

/* =========================================================
 * 12. ATOMIC REVISION AGGREGATION
 * ======================================================= */

export function aggregateCommandHistoryObjectRevisions(commands) {
  const issues = [];

  if (
    !Array.isArray(commands) ||
    commands.length === 0 ||
    commands.length > COMMAND_HISTORY_LIMITS.maximumTransactionEntries
  ) {
    addIssue(
      issues,
      COMMAND_HISTORY_ERROR.INVALID_GROUP,
      "commands",
      "Invalid command collection.",
    );

    return createReport(issues, {
      objectRevisions: [],
    });
  }

  const revisions = new Map();

  commands.forEach((command, index) => {
    const report = validateCommandHistoryCommandMetadata(command);

    appendIssues(issues, report.issues, `commands[${index}]`);

    if (!report.valid) {
      return;
    }

    for (const revision of command.objectRevisions) {
      const existing = revisions.get(revision.objectId);

      if (!existing) {
        revisions.set(revision.objectId, { ...revision });

        continue;
      }

      if (existing.afterRevision !== revision.beforeRevision) {
        addIssue(
          issues,
          COMMAND_HISTORY_ERROR.OBJECT_REVISION_MISMATCH,
          `commands[${index}].objectRevisions`,
          "Cannot aggregate discontinuous object revisions.",
        );
      }

      revisions.set(revision.objectId, {
        objectId: revision.objectId,

        beforeRevision: existing.beforeRevision,

        afterRevision: revision.afterRevision,
      });
    }
  });

  if (revisions.size > COMMAND_HISTORY_LIMITS.maximumAffectedObjects) {
    addIssue(
      issues,
      COMMAND_HISTORY_ERROR.CAPACITY_EXCEEDED,
      "objectRevisions",
      "Aggregated object limit exceeded.",
    );
  }

  const result = sortObjectRevisions(
    [...revisions.values()].filter(
      (revision) =>
        !(revision.beforeRevision === null && revision.afterRevision === null),
    ),
  );

  const revisionReport = validateCommandHistoryObjectRevisions(result);

  appendIssues(issues, revisionReport.issues);

  return createReport(issues, {
    objectRevisions: issues.length === 0 ? result : [],

    atomic: true,

    proposalsApplied: false,
  });
}

/* =========================================================
 * 13. HISTORY ENTRY METADATA
 * ======================================================= */

export const COMMAND_HISTORY_METADATA_DEFAULTS = deepFreeze({
  label: "Preview history entry",

  description: "",

  timestampMs: null,

  actorId: null,

  mergeKey: null,

  source: "preview",
});

export function validateCommandHistoryMetadata(metadata) {
  const issues = [];

  const serializable = validateCommandHistorySerializableData(metadata);

  if (!serializable.valid) {
    return serializable;
  }

  if (!hasExactKeys(metadata, Object.keys(COMMAND_HISTORY_METADATA_DEFAULTS))) {
    addIssue(
      issues,
      COMMAND_HISTORY_ERROR.INVALID_METADATA,
      "metadata",
      "Invalid history metadata structure.",
    );

    return createReport(issues);
  }

  if (
    typeof metadata.label !== "string" ||
    metadata.label.trim().length === 0 ||
    metadata.label.length > COMMAND_HISTORY_LIMITS.maximumLabelLength
  ) {
    addIssue(
      issues,
      COMMAND_HISTORY_ERROR.INVALID_METADATA,
      "label",
      "Invalid history entry label.",
    );
  }

  if (
    typeof metadata.description !== "string" ||
    metadata.description.length >
      COMMAND_HISTORY_LIMITS.maximumDescriptionLength
  ) {
    addIssue(
      issues,
      COMMAND_HISTORY_ERROR.INVALID_METADATA,
      "description",
      "Invalid history description.",
    );
  }

  if (
    metadata.timestampMs !== null &&
    !isCommandHistoryTimestamp(metadata.timestampMs)
  ) {
    addIssue(
      issues,
      COMMAND_HISTORY_ERROR.INVALID_TIMESTAMP,
      "timestampMs",
      "Invalid supplied timestamp.",
    );
  }

  for (const key of ["actorId", "mergeKey"]) {
    if (metadata[key] !== null) {
      validateIdentifier(metadata[key], key, issues);
    }
  }

  if (metadata.source !== "preview") {
    addIssue(
      issues,
      COMMAND_HISTORY_ERROR.INVALID_METADATA,
      "source",
      "Only preview history metadata is supported.",
    );
  }

  return createReport(issues);
}

export function createCommandHistoryMetadata(input = {}) {
  requireValid(
    validateCommandHistorySerializableData(input),
    "Invalid history metadata input.",
  );

  const metadata = {
    ...COMMAND_HISTORY_METADATA_DEFAULTS,
    ...input,
  };

  requireValid(
    validateCommandHistoryMetadata(metadata),
    "Invalid history metadata.",
  );

  return immutableCopy(metadata);
}

/* =========================================================
 * 14. HISTORY ENTRY IDENTITY
 * ======================================================= */

function getEntryIdentity(entry) {
  return {
    workspaceId: entry.workspaceId,

    branchId: entry.branchId,

    sequence: entry.sequence,

    type: entry.type,

    source: entry.source,
  };
}

function getEntryCommands(entry) {
  if (entry.type === COMMAND_HISTORY_ENTRY_TYPE.COMMAND) {
    return [entry.source];
  }

  return entry.source.commands;
}

/* =========================================================
 * 15. HISTORY ENTRY VALIDATION
 * ======================================================= */

export function validateCommandHistoryEntry(entry) {
  const issues = [];

  const serializable = validateCommandHistorySerializableData(entry);

  if (!serializable.valid) {
    return serializable;
  }

  const requiredKeys = [
    "id",
    "contractVersion",
    "workspaceId",
    "branchId",
    "sequence",
    "type",
    "status",
    "beforeRevision",
    "afterRevision",
    "source",
    "objectRevisions",
    "metadata",
    "atomic",
    "mode",
    "recorded",
    "executionEnabled",
    "undoEnabled",
    "redoEnabled",
    "commitEnabled",
    "rollbackEnabled",
    "persistenceEnabled",
  ];

  if (!hasExactKeys(entry, requiredKeys)) {
    addIssue(
      issues,
      COMMAND_HISTORY_ERROR.INVALID_ENTRY,
      "entry",
      "Invalid history entry structure.",
    );

    return createReport(issues);
  }

  for (const key of ["id", "workspaceId", "branchId"]) {
    validateIdentifier(entry[key], key, issues);
  }

  for (const key of ["sequence", "beforeRevision", "afterRevision"]) {
    validateRevision(entry[key], key, issues);
  }

  if (
    entry.contractVersion !== COMMAND_HISTORY_CONTRACT_VERSION ||
    entry.mode !== COMMAND_HISTORY_MODE ||
    entry.status !== COMMAND_HISTORY_ENTRY_STATUS.PREVIEW_VALIDATED
  ) {
    addIssue(
      issues,
      COMMAND_HISTORY_ERROR.INVALID_ENTRY,
      "entry",
      "Unsupported history entry contract.",
    );
  }

  if (!isCommandHistoryEntryType(entry.type)) {
    addIssue(
      issues,
      COMMAND_HISTORY_ERROR.INVALID_TYPE,
      "type",
      "Unsupported history entry type.",
    );

    return createReport(issues);
  }

  if (entry.atomic !== true) {
    addIssue(
      issues,
      COMMAND_HISTORY_ERROR.INVALID_GROUP,
      "atomic",
      "History entries must remain atomic.",
    );
  }

  for (const key of [
    "recorded",
    "executionEnabled",
    "undoEnabled",
    "redoEnabled",
    "commitEnabled",
    "rollbackEnabled",
    "persistenceEnabled",
  ]) {
    if (entry[key] !== false) {
      addIssue(
        issues,
        COMMAND_HISTORY_ERROR.EXECUTION_DISABLED,
        key,
        "Restricted history capability must remain disabled.",
      );
    }
  }

  const sourceReport =
    entry.type === COMMAND_HISTORY_ENTRY_TYPE.COMMAND
      ? validateCommandHistoryCommandMetadata(entry.source)
      : validateCommandHistoryTransactionMetadata(entry.source);

  appendIssues(issues, sourceReport.issues, "source");

  const metadataReport = validateCommandHistoryMetadata(entry.metadata);

  appendIssues(issues, metadataReport.issues, "metadata");

  const objectReport = validateCommandHistoryObjectRevisions(
    entry.objectRevisions,
  );

  appendIssues(issues, objectReport.issues);

  if (sourceReport.valid) {
    const commands = getEntryCommands(entry);

    const first = commands[0];

    const last = commands[commands.length - 1];

    if (
      entry.beforeRevision !== first.beforeRevision ||
      entry.afterRevision !== last.afterRevision
    ) {
      addIssue(
        issues,
        COMMAND_HISTORY_ERROR.REVISION_MISMATCH,
        "entry",
        "Entry revisions do not match its source.",
      );
    }

    const aggregation = aggregateCommandHistoryObjectRevisions(commands);

    appendIssues(issues, aggregation.issues);

    if (
      aggregation.valid &&
      objectReport.valid &&
      createCommandHistorySignature(aggregation.objectRevisions) !==
        createCommandHistorySignature(
          sortObjectRevisions(entry.objectRevisions),
        )
    ) {
      addIssue(
        issues,
        COMMAND_HISTORY_ERROR.OBJECT_REVISION_MISMATCH,
        "objectRevisions",
        "Entry revisions do not match source aggregation.",
      );
    }
  }

  if (issues.length === 0) {
    const expectedId = createCommandHistoryIdentifier(getEntryIdentity(entry));

    if (entry.id !== expectedId) {
      addIssue(
        issues,
        COMMAND_HISTORY_ERROR.INVALID_IDENTIFIER,
        "id",
        "History entry identity is not canonical.",
      );
    }
  }

  return createReport(issues, {
    byteLength: serializable.byteLength,
  });
}

/* =========================================================
 * 16. SAFE HISTORY ENTRY FACTORIES
 * ======================================================= */

export function createCommandHistoryEntry(input) {
  requireValid(
    validateCommandHistorySerializableData(input),
    "Invalid history entry input.",
  );

  const {
    workspaceId,
    branchId,
    sequence,
    type,
    source,
    metadata = {},
  } = input;

  const allowedKeys = [
    "workspaceId",
    "branchId",
    "sequence",
    "type",
    "source",
    "metadata",
  ];

  if (
    !isPlainObject(input) ||
    Object.keys(input).some((key) => !allowedKeys.includes(key)) ||
    !isCommandHistoryEntryType(type)
  ) {
    throw new CommandHistoryError(
      "Unsupported history entry input.",
      createReport([
        createCommandHistoryIssue(
          COMMAND_HISTORY_ERROR.INVALID_ENTRY,
          "input",
          "Unsupported history entry fields or type.",
        ),
      ]),
    );
  }

  const normalizedSource =
    type === COMMAND_HISTORY_ENTRY_TYPE.COMMAND
      ? createCommandHistoryCommandMetadata(source)
      : createCommandHistoryTransactionMetadata(source);

  const commands =
    type === COMMAND_HISTORY_ENTRY_TYPE.COMMAND
      ? [normalizedSource]
      : normalizedSource.commands;

  const aggregation = aggregateCommandHistoryObjectRevisions(commands);

  requireValid(aggregation, "Invalid history revision aggregation.");

  const entry = {
    contractVersion: COMMAND_HISTORY_CONTRACT_VERSION,

    workspaceId,

    branchId,

    sequence,

    type,

    status: COMMAND_HISTORY_ENTRY_STATUS.PREVIEW_VALIDATED,

    beforeRevision: commands[0].beforeRevision,

    afterRevision: commands[commands.length - 1].afterRevision,

    source: normalizedSource,

    objectRevisions: aggregation.objectRevisions,

    metadata: createCommandHistoryMetadata(metadata),

    atomic: true,

    mode: COMMAND_HISTORY_MODE,

    recorded: false,

    executionEnabled: false,

    undoEnabled: false,

    redoEnabled: false,

    commitEnabled: false,

    rollbackEnabled: false,

    persistenceEnabled: false,
  };

  const result = {
    id: createCommandHistoryIdentifier(getEntryIdentity(entry)),

    ...entry,
  };

  requireValid(validateCommandHistoryEntry(result), "Invalid history entry.");

  return immutableCopy(result);
}

export function tryCreateCommandHistoryEntry(input) {
  return tryFactory(createCommandHistoryEntry, input);
}

export function createCommandHistoryCommandEntry(input) {
  requireValid(
    validateCommandHistorySerializableData(input),
    "Invalid command entry input.",
  );

  return createCommandHistoryEntry({
    ...input,

    type: COMMAND_HISTORY_ENTRY_TYPE.COMMAND,
  });
}

export function createCommandHistoryTransactionEntry(input) {
  requireValid(
    validateCommandHistorySerializableData(input),
    "Invalid transaction entry input.",
  );

  return createCommandHistoryEntry({
    ...input,

    type: COMMAND_HISTORY_ENTRY_TYPE.TRANSACTION,
  });
}

/* =========================================================
 * 17. HISTORY CAPACITY
 * ======================================================= */

export function validateCommandHistoryCapacity({
  past = [],
  future = [],
} = {}) {
  const issues = [];

  if (!Array.isArray(past) || !Array.isArray(future)) {
    addIssue(
      issues,
      COMMAND_HISTORY_ERROR.INVALID_TYPE,
      "history",
      "Past and future must be arrays.",
    );

    return createReport(issues);
  }

  const totalEntries = past.length + future.length;

  if (totalEntries > COMMAND_HISTORY_LIMITS.maximumEntries) {
    addIssue(
      issues,
      COMMAND_HISTORY_ERROR.CAPACITY_EXCEEDED,
      "history",
      "Combined history entry limit exceeded.",
    );

    return createReport(issues, {
      totalEntries,
      byteLength: null,
    });
  }

  const serializable = validateCommandHistorySerializableData(
    { past, future },
    {
      maximumBytes: COMMAND_HISTORY_LIMITS.maximumHistoryBytes,
    },
  );

  appendIssues(issues, serializable.issues);

  return createReport(issues, {
    pastCount: past.length,

    futureCount: future.length,

    totalEntries,

    maximumEntries: COMMAND_HISTORY_LIMITS.maximumEntries,

    remainingEntries: Math.max(
      0,
      COMMAND_HISTORY_LIMITS.maximumEntries - totalEntries,
    ),

    byteLength: serializable.byteLength,

    maximumHistoryBytes: COMMAND_HISTORY_LIMITS.maximumHistoryBytes,

    automaticEvictionEnabled: false,
  });
}

/* =========================================================
 * 18. HISTORY CURSOR CONTRACT
 * ======================================================= */

/**
 * Ordering:
 *
 * past:
 * oldest -> newest
 *
 * future:
 * next redo -> latest redo
 *
 * cursor:
 * number of entries on the past side
 *
 * The cursor is descriptive and cannot be moved
 * through an executable operation.
 */

export function createCommandHistoryCursor({
  pastCount = 0,
  futureCount = 0,
  workspaceRevision = 0,
} = {}) {
  const cursor = {
    index: pastCount,

    pastCount,

    futureCount,

    totalEntries: pastCount + futureCount,

    workspaceRevision,

    movable: false,
  };

  requireValid(validateCommandHistoryCursor(cursor), "Invalid history cursor.");

  return immutableCopy(cursor);
}

export function validateCommandHistoryCursor(cursor) {
  const issues = [];

  if (
    !hasExactKeys(cursor, [
      "index",
      "pastCount",
      "futureCount",
      "totalEntries",
      "workspaceRevision",
      "movable",
    ])
  ) {
    addIssue(
      issues,
      COMMAND_HISTORY_ERROR.INVALID_CURSOR,
      "cursor",
      "Invalid history cursor structure.",
    );

    return createReport(issues);
  }

  for (const key of [
    "index",
    "pastCount",
    "futureCount",
    "totalEntries",
    "workspaceRevision",
  ]) {
    validateRevision(cursor[key], key, issues);
  }

  if (
    cursor.index !== cursor.pastCount ||
    cursor.totalEntries !== cursor.pastCount + cursor.futureCount ||
    cursor.totalEntries > COMMAND_HISTORY_LIMITS.maximumEntries ||
    cursor.movable !== false
  ) {
    addIssue(
      issues,
      COMMAND_HISTORY_ERROR.INVALID_CURSOR,
      "cursor",
      "History cursor invariants failed.",
    );
  }

  return createReport(issues);
}

/* =========================================================
 * 19. HISTORY COLLECTION VALIDATION
 * ======================================================= */

export function validateCommandHistoryCollections({
  workspaceId,
  branchId,
  past = [],
  future = [],
  baseRevision = 0,
  workspaceRevision = 0,
} = {}) {
  const issues = [];

  const capacity = validateCommandHistoryCapacity({
    past,
    future,
  });

  appendIssues(issues, capacity.issues);

  validateIdentifier(workspaceId, "workspaceId", issues);

  validateIdentifier(branchId, "branchId", issues);

  validateRevision(baseRevision, "baseRevision", issues);

  validateRevision(workspaceRevision, "workspaceRevision", issues);

  if (issues.length > 0) {
    return createReport(issues);
  }

  const entries = [...past, ...future];

  const historyIds = new Set();

  const commandIds = new Set();

  const requestIds = new Set();

  const transactionIds = new Set();

  const objectStates = new Map();

  let previousRevision = baseRevision;

  let previousSequence = null;

  entries.forEach((entry, index) => {
    const report = validateCommandHistoryEntry(entry);

    appendIssues(issues, report.issues, `entries[${index}]`);

    if (!report.valid) {
      return;
    }

    if (entry.workspaceId !== workspaceId) {
      addIssue(
        issues,
        COMMAND_HISTORY_ERROR.WORKSPACE_MISMATCH,
        `entries[${index}].workspaceId`,
        "Entry belongs to a different workspace.",
      );
    }

    if (entry.branchId !== branchId) {
      addIssue(
        issues,
        COMMAND_HISTORY_ERROR.INVALID_BRANCH,
        `entries[${index}].branchId`,
        "Entry belongs to a different branch.",
      );
    }

    if (historyIds.has(entry.id)) {
      addIssue(
        issues,
        COMMAND_HISTORY_ERROR.DUPLICATE_IDENTIFIER,
        `entries[${index}].id`,
        "Duplicate history entry identifier.",
      );
    }

    historyIds.add(entry.id);

    if (previousSequence !== null && entry.sequence !== previousSequence + 1) {
      addIssue(
        issues,
        COMMAND_HISTORY_ERROR.INVALID_SEQUENCE,
        `entries[${index}].sequence`,
        "History entry sequence is discontinuous.",
      );
    }

    if (entry.beforeRevision !== previousRevision) {
      addIssue(
        issues,
        COMMAND_HISTORY_ERROR.REVISION_MISMATCH,
        `entries[${index}].beforeRevision`,
        "History workspace revision chain is discontinuous.",
      );
    }

    previousSequence = entry.sequence;

    previousRevision = entry.afterRevision;

    if (entry.type === COMMAND_HISTORY_ENTRY_TYPE.TRANSACTION) {
      if (transactionIds.has(entry.source.transactionId)) {
        addIssue(
          issues,
          COMMAND_HISTORY_ERROR.DUPLICATE_IDENTIFIER,
          `entries[${index}].source.transactionId`,
          "Duplicate transaction identifier.",
        );
      }

      if (requestIds.has(entry.source.requestId)) {
        addIssue(
          issues,
          COMMAND_HISTORY_ERROR.DUPLICATE_REQUEST,
          `entries[${index}].source.requestId`,
          "Duplicate transaction request identifier.",
        );
      }

      transactionIds.add(entry.source.transactionId);

      requestIds.add(entry.source.requestId);
    }

    for (const command of getEntryCommands(entry)) {
      if (commandIds.has(command.commandId)) {
        addIssue(
          issues,
          COMMAND_HISTORY_ERROR.DUPLICATE_COMMAND,
          `entries[${index}].source`,
          "Command already exists in history.",
        );
      }

      if (requestIds.has(command.requestId)) {
        addIssue(
          issues,
          COMMAND_HISTORY_ERROR.DUPLICATE_REQUEST,
          `entries[${index}].source`,
          "Request already exists in history.",
        );
      }

      commandIds.add(command.commandId);

      requestIds.add(command.requestId);

      for (const revision of command.objectRevisions) {
        if (
          objectStates.has(revision.objectId) &&
          objectStates.get(revision.objectId) !== revision.beforeRevision
        ) {
          addIssue(
            issues,
            COMMAND_HISTORY_ERROR.OBJECT_REVISION_MISMATCH,
            `entries[${index}].objectRevisions`,
            "History object revision chain is discontinuous.",
          );
        }

        objectStates.set(revision.objectId, revision.afterRevision);
      }
    }
  });

  const expectedCursorRevision =
    past.length > 0 ? past[past.length - 1]?.afterRevision : baseRevision;

  if (expectedCursorRevision !== workspaceRevision) {
    addIssue(
      issues,
      COMMAND_HISTORY_ERROR.STALE_HISTORY,
      "workspaceRevision",
      "Workspace revision does not match history cursor.",
    );
  }

  return createReport(issues, {
    totalEntries: entries.length,

    uniqueHistoryEntries: historyIds.size,

    uniqueCommands: commandIds.size,

    uniqueRequests: requestIds.size,

    uniqueTransactions: transactionIds.size,
  });
}

/* =========================================================
 * 20. IMMUTABLE HISTORY SNAPSHOTS
 * ======================================================= */

export function validateCommandHistorySnapshot(snapshot) {
  const issues = [];

  const serializable = validateCommandHistorySerializableData(snapshot, {
    maximumBytes: COMMAND_HISTORY_LIMITS.maximumHistoryBytes,
  });

  if (!serializable.valid) {
    return serializable;
  }

  if (
    !hasExactKeys(snapshot, [
      "id",
      "contractVersion",
      "workspaceId",
      "branchId",
      "historyRevision",
      "baseRevision",
      "workspaceRevision",
      "coordinates",
      "past",
      "future",
      "cursor",
      "mode",
      "recordingEnabled",
      "executionEnabled",
      "undoEnabled",
      "redoEnabled",
      "persistenceEnabled",
    ])
  ) {
    addIssue(
      issues,
      COMMAND_HISTORY_ERROR.INVALID_SNAPSHOT,
      "snapshot",
      "Invalid history snapshot structure.",
    );

    return createReport(issues);
  }

  for (const key of ["id", "workspaceId", "branchId"]) {
    validateIdentifier(snapshot[key], key, issues);
  }

  validateRevision(snapshot.historyRevision, "historyRevision", issues);

  if (
    snapshot.contractVersion !== COMMAND_HISTORY_CONTRACT_VERSION ||
    snapshot.mode !== COMMAND_HISTORY_MODE
  ) {
    addIssue(
      issues,
      COMMAND_HISTORY_ERROR.INVALID_SNAPSHOT,
      "snapshot",
      "Unsupported history snapshot contract.",
    );
  }

  if (
    !hasExactKeys(
      snapshot.coordinates,
      Object.keys(COMMAND_HISTORY_COORDINATES),
    ) ||
    Object.entries(COMMAND_HISTORY_COORDINATES).some(
      ([key, value]) => snapshot.coordinates?.[key] !== value,
    )
  ) {
    addIssue(
      issues,
      COMMAND_HISTORY_ERROR.INVALID_SNAPSHOT,
      "coordinates",
      "History coordinate contract mismatch.",
    );
  }

  for (const key of [
    "recordingEnabled",
    "executionEnabled",
    "undoEnabled",
    "redoEnabled",
    "persistenceEnabled",
  ]) {
    if (snapshot[key] !== false) {
      addIssue(
        issues,
        COMMAND_HISTORY_ERROR.EXECUTION_DISABLED,
        key,
        "Restricted history capability is enabled.",
      );
    }
  }

  const collections = validateCommandHistoryCollections(snapshot);

  appendIssues(issues, collections.issues);

  const cursorReport = validateCommandHistoryCursor(snapshot.cursor);

  appendIssues(issues, cursorReport.issues, "cursor");

  if (
    cursorReport.valid &&
    collections.valid &&
    (snapshot.cursor.pastCount !== snapshot.past.length ||
      snapshot.cursor.futureCount !== snapshot.future.length ||
      snapshot.cursor.workspaceRevision !== snapshot.workspaceRevision)
  ) {
    addIssue(
      issues,
      COMMAND_HISTORY_ERROR.INVALID_CURSOR,
      "cursor",
      "Cursor does not match snapshot collections.",
    );
  }

  return createReport(issues, {
    byteLength: serializable.byteLength,
  });
}

export function createCommandHistorySnapshot(input = {}) {
  requireValid(
    validateCommandHistorySerializableData(input, {
      maximumBytes: COMMAND_HISTORY_LIMITS.maximumHistoryBytes,
    }),
    "Invalid history snapshot input.",
  );

  const {
    id,
    workspaceId,
    branchId = "main",
    historyRevision = 0,
    baseRevision = 0,
    workspaceRevision = baseRevision,
    past = [],
    future = [],
  } = input;

  requireValid(
    validateCommandHistoryCollections({
      workspaceId,
      branchId,
      past,
      future,
      baseRevision,
      workspaceRevision,
    }),
    "Invalid history collections.",
  );

  const snapshot = {
    id,

    contractVersion: COMMAND_HISTORY_CONTRACT_VERSION,

    workspaceId,

    branchId,

    historyRevision,

    baseRevision,

    workspaceRevision,

    coordinates: COMMAND_HISTORY_COORDINATES,

    past,

    future,

    cursor: createCommandHistoryCursor({
      pastCount: past.length,

      futureCount: future.length,

      workspaceRevision,
    }),

    mode: COMMAND_HISTORY_MODE,

    recordingEnabled: false,

    executionEnabled: false,

    undoEnabled: false,

    redoEnabled: false,

    persistenceEnabled: false,
  };

  requireValid(
    validateCommandHistorySnapshot(snapshot),
    "Invalid history snapshot.",
  );

  return immutableCopy(snapshot);
}

export function tryCreateCommandHistorySnapshot(input) {
  return tryFactory(createCommandHistorySnapshot, input);
}

export function createEmptyCommandHistorySnapshot({
  id,
  workspaceId,
  branchId = "main",
  workspaceRevision = 0,
} = {}) {
  return createCommandHistorySnapshot({
    id,

    workspaceId,

    branchId,

    historyRevision: 0,

    baseRevision: workspaceRevision,

    workspaceRevision,

    past: [],

    future: [],
  });
}

/* =========================================================
 * 21. READ-ONLY WORKSPACE REVISION SNAPSHOT
 * ======================================================= */

/**
 * Explicit adapter contract:
 *
 * {
 *   workspaceId: string,
 *   revision: number,
 *   coordinates: {
 *     handedness: "right",
 *     upAxis: "Y",
 *     lengthUnit: "mm",
 *     angleUnit: "rad"
 *   },
 *   objects: [
 *     { id: string, revision: number }
 *   ]
 * }
 *
 * The supplied object collection must be complete.
 * Missing objects are interpreted as absent.
 *
 * No live workspaceStore access is performed.
 */

export function validateCommandHistoryWorkspaceSnapshot(snapshot) {
  const issues = [];

  const serializable = validateCommandHistorySerializableData(snapshot);

  if (!serializable.valid) {
    return serializable;
  }

  if (
    !hasExactKeys(snapshot, [
      "workspaceId",
      "revision",
      "coordinates",
      "objects",
    ])
  ) {
    addIssue(
      issues,
      COMMAND_HISTORY_ERROR.INVALID_SNAPSHOT,
      "workspace",
      "Invalid workspace history adapter.",
    );

    return createReport(issues);
  }

  validateIdentifier(snapshot.workspaceId, "workspaceId", issues);

  validateRevision(snapshot.revision, "revision", issues);

  if (
    !hasExactKeys(
      snapshot.coordinates,
      Object.keys(COMMAND_HISTORY_COORDINATES),
    ) ||
    Object.entries(COMMAND_HISTORY_COORDINATES).some(
      ([key, value]) => snapshot.coordinates?.[key] !== value,
    )
  ) {
    addIssue(
      issues,
      COMMAND_HISTORY_ERROR.INVALID_SNAPSHOT,
      "coordinates",
      "Workspace coordinate contract mismatch.",
    );
  }

  if (
    !Array.isArray(snapshot.objects) ||
    snapshot.objects.length > COMMAND_HISTORY_LIMITS.maximumObjectRevisions
  ) {
    addIssue(
      issues,
      COMMAND_HISTORY_ERROR.CAPACITY_EXCEEDED,
      "objects",
      "Invalid workspace object collection.",
    );

    return createReport(issues);
  }

  const ids = new Set();

  snapshot.objects.forEach((object, index) => {
    if (!hasExactKeys(object, ["id", "revision"])) {
      addIssue(
        issues,
        COMMAND_HISTORY_ERROR.INVALID_TYPE,
        `objects[${index}]`,
        "Invalid object revision adapter.",
      );

      return;
    }

    validateIdentifier(object.id, `objects[${index}].id`, issues);

    validateRevision(object.revision, `objects[${index}].revision`, issues);

    if (ids.has(object.id)) {
      addIssue(
        issues,
        COMMAND_HISTORY_ERROR.DUPLICATE_OBJECT,
        `objects[${index}].id`,
        "Duplicate workspace object.",
      );
    }

    ids.add(object.id);
  });

  return createReport(issues);
}

export function createCommandHistoryWorkspaceSnapshot(input) {
  requireValid(
    validateCommandHistoryWorkspaceSnapshot(input),
    "Invalid workspace revision snapshot.",
  );

  return immutableCopy({
    ...input,

    objects: [...input.objects].sort((first, second) =>
      compareStrings(first.id, second.id),
    ),
  });
}

/* =========================================================
 * 22. STALE HISTORY DETECTION
 * ======================================================= */

function getExpectedCursorObjectRevisions(history) {
  const revisions = new Map();

  for (const entry of history.past) {
    for (const command of getEntryCommands(entry)) {
      for (const revision of command.objectRevisions) {
        revisions.set(revision.objectId, revision.afterRevision);
      }
    }
  }

  for (const entry of history.future) {
    for (const command of getEntryCommands(entry)) {
      for (const revision of command.objectRevisions) {
        if (!revisions.has(revision.objectId)) {
          revisions.set(revision.objectId, revision.beforeRevision);
        }
      }
    }
  }

  return revisions;
}

export function validateCommandHistoryCompatibility(history, workspace) {
  const issues = [];

  const historyReport = validateCommandHistorySnapshot(history);

  const workspaceReport = validateCommandHistoryWorkspaceSnapshot(workspace);

  appendIssues(issues, historyReport.issues, "history");

  appendIssues(issues, workspaceReport.issues, "workspace");

  if (issues.length > 0) {
    return createReport(issues, {
      stale: true,
      checkedObjects: 0,
    });
  }

  if (history.workspaceId !== workspace.workspaceId) {
    addIssue(
      issues,
      COMMAND_HISTORY_ERROR.WORKSPACE_MISMATCH,
      "workspaceId",
      "History belongs to another workspace.",
    );
  }

  if (history.workspaceRevision !== workspace.revision) {
    addIssue(
      issues,
      COMMAND_HISTORY_ERROR.STALE_HISTORY,
      "revision",
      "History workspace revision is stale.",
    );
  }

  const currentObjects = new Map(
    workspace.objects.map((object) => [object.id, object.revision]),
  );

  const expectedObjects = getExpectedCursorObjectRevisions(history);

  for (const [objectId, expectedRevision] of expectedObjects) {
    const currentRevision = currentObjects.has(objectId)
      ? currentObjects.get(objectId)
      : null;

    if (currentRevision !== expectedRevision) {
      addIssue(
        issues,
        COMMAND_HISTORY_ERROR.OBJECT_REVISION_MISMATCH,
        `objects.${objectId}`,
        "Object revision does not match history cursor.",
      );
    }
  }

  return createReport(issues, {
    stale: issues.length > 0,

    checkedObjects: expectedObjects.size,

    workspaceIdentityVerified: history.workspaceId === workspace.workspaceId,

    workspaceRevisionVerified: history.workspaceRevision === workspace.revision,

    liveWorkspaceVerified: false,
  });
}

/* =========================================================
 * 23. HISTORY REVISION TOKEN
 * ======================================================= */

export function createCommandHistoryRevisionToken(history) {
  requireValid(
    validateCommandHistorySnapshot(history),
    "Invalid history revision token source.",
  );

  return immutableCopy({
    historyId: history.id,

    workspaceId: history.workspaceId,

    branchId: history.branchId,

    historyRevision: history.historyRevision,

    workspaceRevision: history.workspaceRevision,

    cursorIndex: history.cursor.index,

    pastIds: history.past.map((entry) => entry.id),

    futureIds: history.future.map((entry) => entry.id),
  });
}

export function validateCommandHistoryRevisionToken(token, history) {
  const issues = [];

  const tokenReport = validateCommandHistorySerializableData(token);

  const historyReport = validateCommandHistorySnapshot(history);

  appendIssues(issues, tokenReport.issues, "token");

  appendIssues(issues, historyReport.issues, "history");

  if (issues.length === 0) {
    const expected = createCommandHistoryRevisionToken(history);

    if (
      createCommandHistorySignature(token) !==
      createCommandHistorySignature(expected)
    ) {
      addIssue(
        issues,
        COMMAND_HISTORY_ERROR.STALE_HISTORY,
        "token",
        "History revision token is stale.",
      );
    }
  }

  return createReport(issues);
}

/* =========================================================
 * 24. READ-ONLY HISTORY SELECTORS
 * ======================================================= */

export function getCommandHistoryPast(history) {
  if (!validateCommandHistorySnapshot(history).valid) {
    return Object.freeze([]);
  }

  return immutableCopy(history.past);
}

export function getCommandHistoryFuture(history) {
  if (!validateCommandHistorySnapshot(history).valid) {
    return Object.freeze([]);
  }

  return immutableCopy(history.future);
}

export function getCommandHistoryEntryById(history, entryId) {
  if (
    !isCommandHistoryIdentifier(entryId) ||
    !validateCommandHistorySnapshot(history).valid
  ) {
    return null;
  }

  const entry = [...history.past, ...history.future].find(
    (item) => item.id === entryId,
  );

  return entry ? immutableCopy(entry) : null;
}

export function getCommandHistoryUndoEntry(history) {
  if (!validateCommandHistorySnapshot(history).valid) {
    return null;
  }

  const entry = history.past[history.past.length - 1];

  return entry ? immutableCopy(entry) : null;
}

export function getCommandHistoryRedoEntry(history) {
  if (!validateCommandHistorySnapshot(history).valid) {
    return null;
  }

  return history.future.length > 0 ? immutableCopy(history.future[0]) : null;
}

export function getCommandHistoryStatistics(history) {
  const report = validateCommandHistorySnapshot(history);

  if (!report.valid) {
    return deepFreeze({
      valid: false,

      pastCount: 0,

      futureCount: 0,

      totalEntries: 0,

      commandEntries: 0,

      transactionEntries: 0,

      undoEnabled: false,

      redoEnabled: false,
    });
  }

  const entries = [...history.past, ...history.future];

  return deepFreeze({
    valid: true,

    pastCount: history.past.length,

    futureCount: history.future.length,

    totalEntries: entries.length,

    commandEntries: entries.filter(
      (entry) => entry.type === COMMAND_HISTORY_ENTRY_TYPE.COMMAND,
    ).length,

    transactionEntries: entries.filter(
      (entry) => entry.type === COMMAND_HISTORY_ENTRY_TYPE.TRANSACTION,
    ).length,

    totalContainedCommands: entries.reduce(
      (total, entry) => total + getEntryCommands(entry).length,
      0,
    ),

    cursorIndex: history.cursor.index,

    byteLength: report.byteLength,

    undoCandidateAvailable: history.past.length > 0,

    redoCandidateAvailable: history.future.length > 0,

    undoEnabled: false,

    redoEnabled: false,

    recordingEnabled: false,
  });
}

/* =========================================================
 * 25. UNDO AND REDO ELIGIBILITY
 * ======================================================= */

function inspectHistoryOperationEligibility(
  operation,
  history,
  workspace,
  { busy = false, expectedToken = null } = {},
) {
  const issues = [];

  const compatibility = validateCommandHistoryCompatibility(history, workspace);

  appendIssues(issues, compatibility.issues);

  if (busy !== false) {
    addIssue(
      issues,
      COMMAND_HISTORY_ERROR.CONCURRENT_OPERATION,
      "busy",
      "Another operation is active or concurrency state is invalid.",
    );
  }

  if (expectedToken !== null) {
    const tokenReport = validateCommandHistoryRevisionToken(
      expectedToken,
      history,
    );

    appendIssues(issues, tokenReport.issues);
  }

  let candidate = null;

  if (
    operation !== COMMAND_HISTORY_OPERATION.UNDO &&
    operation !== COMMAND_HISTORY_OPERATION.REDO
  ) {
    addIssue(
      issues,
      COMMAND_HISTORY_ERROR.UNSUPPORTED_OPERATION,
      "operation",
      "Unsupported history eligibility operation.",
    );
  } else if (compatibility.valid) {
    candidate =
      operation === COMMAND_HISTORY_OPERATION.UNDO
        ? getCommandHistoryUndoEntry(history)
        : getCommandHistoryRedoEntry(history);
  }

  if (candidate === null) {
    addIssue(
      issues,
      COMMAND_HISTORY_ERROR.INVALID_OPERATION,
      "candidate",
      "No eligible history entry is available.",
    );
  }

  return deepFreeze({
    operation,

    valid: issues.length === 0,

    candidateAvailable: candidate !== null,

    structurallyEligible: issues.length === 0,

    candidateId: candidate?.id ?? null,

    candidateType: candidate?.type ?? null,

    atomic: candidate?.atomic ?? false,

    status: COMMAND_HISTORY_STATUS.BLOCKED,

    issues,

    executionEnabled: false,

    eligibleForExecution: false,

    inverseProposalVerified: false,

    forwardProposalVerified: false,

    authorizationVerified: false,

    liveWorkspaceVerified: false,

    workspaceMutated: false,

    historyMutated: false,

    reason: COMMAND_HISTORY_ERROR.EXECUTION_DISABLED,
  });
}

export function inspectCommandHistoryUndoEligibility(
  history,
  workspace,
  options = {},
) {
  return inspectHistoryOperationEligibility(
    COMMAND_HISTORY_OPERATION.UNDO,
    history,
    workspace,
    options,
  );
}

export function inspectCommandHistoryRedoEligibility(
  history,
  workspace,
  options = {},
) {
  return inspectHistoryOperationEligibility(
    COMMAND_HISTORY_OPERATION.REDO,
    history,
    workspace,
    options,
  );
}

/* =========================================================
 * 26. DISABLED OPERATION DESCRIPTORS
 * ======================================================= */

export function createCommandHistoryOperationDescriptor({
  operation,
  history,
  workspace,
  busy = false,
} = {}) {
  const eligibility = inspectHistoryOperationEligibility(
    operation,
    history,
    workspace,
    { busy },
  );

  const historyReport = validateCommandHistorySnapshot(history);

  return deepFreeze({
    contractVersion: COMMAND_HISTORY_CONTRACT_VERSION,

    operation: isCommandHistoryOperation(operation) ? operation : null,

    historyId: historyReport.valid ? history.id : null,

    candidateId: eligibility.candidateId,

    revisionToken: historyReport.valid
      ? createCommandHistoryRevisionToken(history)
      : null,

    eligibility,

    status: COMMAND_HISTORY_STATUS.BLOCKED,

    mode: COMMAND_HISTORY_MODE,

    executable: false,

    executionEnabled: false,

    cursorMovementEnabled: false,

    proposalApplicationEnabled: false,

    commitEnabled: false,

    rollbackEnabled: false,

    workspaceMutationEnabled: false,

    historyMutationEnabled: false,

    persistenceEnabled: false,
  });
}

export function createCommandHistoryUndoDescriptor(input = {}) {
  return createCommandHistoryOperationDescriptor({
    ...input,

    operation: COMMAND_HISTORY_OPERATION.UNDO,
  });
}

export function createCommandHistoryRedoDescriptor(input = {}) {
  return createCommandHistoryOperationDescriptor({
    ...input,

    operation: COMMAND_HISTORY_OPERATION.REDO,
  });
}

/* =========================================================
 * 27. REDO INVALIDATION CONTRACT
 * ======================================================= */

export function inspectCommandHistoryRedoInvalidation(history, proposedEntry) {
  const issues = [];

  const historyReport = validateCommandHistorySnapshot(history);

  const entryReport = validateCommandHistoryEntry(proposedEntry);

  appendIssues(issues, historyReport.issues, "history");

  appendIssues(issues, entryReport.issues, "proposedEntry");

  if (issues.length === 0) {
    if (history.workspaceId !== proposedEntry.workspaceId) {
      addIssue(
        issues,
        COMMAND_HISTORY_ERROR.WORKSPACE_MISMATCH,
        "workspaceId",
        "Proposed entry belongs to another workspace.",
      );
    }

    if (proposedEntry.branchId !== history.branchId) {
      addIssue(
        issues,
        COMMAND_HISTORY_ERROR.INVALID_BRANCH,
        "branchId",
        "Proposed entry branch mismatch.",
      );
    }

    if (proposedEntry.beforeRevision !== history.workspaceRevision) {
      addIssue(
        issues,
        COMMAND_HISTORY_ERROR.STALE_HISTORY,
        "beforeRevision",
        "Proposed entry starts from a stale revision.",
      );
    }

    const existingEntries = [...history.past, ...history.future];

    const existingCommands = existingEntries.flatMap(getEntryCommands);

    const proposedCommands = getEntryCommands(proposedEntry);

    const existingCommandIds = new Set(
      existingCommands.map((command) => command.commandId),
    );

    const existingRequestIds = new Set(
      existingCommands.map((command) => command.requestId),
    );

    const existingTransactionIds = new Set();

    for (const entry of existingEntries) {
      if (entry.type === COMMAND_HISTORY_ENTRY_TYPE.TRANSACTION) {
        existingTransactionIds.add(entry.source.transactionId);

        existingRequestIds.add(entry.source.requestId);
      }
    }

    for (const command of proposedCommands) {
      if (
        existingCommandIds.has(command.commandId) ||
        existingRequestIds.has(command.requestId)
      ) {
        addIssue(
          issues,
          COMMAND_HISTORY_ERROR.DUPLICATE_IDENTIFIER,
          "proposedEntry.source",
          "Proposed command or request already exists.",
        );
      }
    }

    if (
      proposedEntry.type === COMMAND_HISTORY_ENTRY_TYPE.TRANSACTION &&
      (existingTransactionIds.has(proposedEntry.source.transactionId) ||
        existingRequestIds.has(proposedEntry.source.requestId))
    ) {
      addIssue(
        issues,
        COMMAND_HISTORY_ERROR.DUPLICATE_IDENTIFIER,
        "proposedEntry.source",
        "Proposed transaction identity already exists.",
      );
    }

    if (existingEntries.some((entry) => entry.id === proposedEntry.id)) {
      addIssue(
        issues,
        COMMAND_HISTORY_ERROR.DUPLICATE_IDENTIFIER,
        "proposedEntry.id",
        "Proposed history entry already exists.",
      );
    }

    const projectedCollections = validateCommandHistoryCollections({
      workspaceId: history.workspaceId,

      branchId: history.branchId,

      baseRevision: history.baseRevision,

      workspaceRevision: proposedEntry.afterRevision,

      past: [...history.past, proposedEntry],

      future: [],
    });

    appendIssues(issues, projectedCollections.issues, "projectedCollections");
  }

  const futureIds = historyReport.valid
    ? history.future.map((entry) => entry.id)
    : [];

  return deepFreeze({
    valid: issues.length === 0,

    policy: COMMAND_HISTORY_BRANCH_POLICY.INVALIDATE_FUTURE,

    wouldInvalidateFuture: issues.length === 0 && futureIds.length > 0,

    affectedEntryIds: issues.length === 0 ? futureIds : [],

    affectedEntryCount: issues.length === 0 ? futureIds.length : 0,

    issues,

    invalidationApplied: false,

    futureCleared: false,

    historyMutated: false,

    executionEnabled: false,
  });
}

/* =========================================================
 * 28. HISTORY BRANCHING CONTRACT
 * ======================================================= */

export function createCommandHistoryBranchDescriptor(history, proposedEntry) {
  const invalidation = inspectCommandHistoryRedoInvalidation(
    history,
    proposedEntry,
  );

  const valid = invalidation.valid;

  const proposedBranchId =
    valid && invalidation.wouldInvalidateFuture
      ? `branch-${hashSignature(
          createCommandHistorySignature({
            workspaceId: history.workspaceId,

            previousBranchId: history.branchId,

            historyRevision: history.historyRevision,

            proposedEntryId: proposedEntry.id,
          }),
        )}`
      : null;

  return deepFreeze({
    contractVersion: COMMAND_HISTORY_CONTRACT_VERSION,

    valid,

    operation: COMMAND_HISTORY_OPERATION.BRANCH,

    currentBranchId: valid ? history.branchId : null,

    proposedBranchId,

    proposedEntryId: valid ? proposedEntry.id : null,

    retainedPastIds: valid ? history.past.map((entry) => entry.id) : [],

    redoInvalidation: invalidation,

    status: COMMAND_HISTORY_STATUS.BLOCKED,

    branchCreated: false,

    entriesRewritten: false,

    historyMutated: false,

    executionEnabled: false,
  });
}

/* =========================================================
 * 29. CONTINUOUS COMMAND MERGE CONTRACT
 * ======================================================= */

const MERGEABLE_COMMAND_TYPES = new Set([
  "transform.move",
  "transform.rotate",
  "transform.scale",
]);

export function inspectCommandHistoryMergeEligibility(
  previousEntry,
  nextEntry,
  { mergeWindowMs = COMMAND_HISTORY_LIMITS.mergeWindowMs } = {},
) {
  const issues = [];

  const previousReport = validateCommandHistoryEntry(previousEntry);

  const nextReport = validateCommandHistoryEntry(nextEntry);

  appendIssues(issues, previousReport.issues, "previousEntry");

  appendIssues(issues, nextReport.issues, "nextEntry");

  if (
    !Number.isSafeInteger(mergeWindowMs) ||
    mergeWindowMs < 0 ||
    mergeWindowMs > COMMAND_HISTORY_LIMITS.mergeWindowMs
  ) {
    addIssue(
      issues,
      COMMAND_HISTORY_ERROR.MERGE_NOT_ELIGIBLE,
      "mergeWindowMs",
      "Invalid continuous merge window.",
    );
  }

  let elapsedMs = null;

  if (issues.length === 0) {
    if (
      previousEntry.type !== COMMAND_HISTORY_ENTRY_TYPE.COMMAND ||
      nextEntry.type !== COMMAND_HISTORY_ENTRY_TYPE.COMMAND
    ) {
      addIssue(
        issues,
        COMMAND_HISTORY_ERROR.MERGE_NOT_ELIGIBLE,
        "type",
        "Atomic transactions cannot be merged.",
      );
    }

    if (
      previousEntry.workspaceId !== nextEntry.workspaceId ||
      previousEntry.branchId !== nextEntry.branchId
    ) {
      addIssue(
        issues,
        COMMAND_HISTORY_ERROR.WORKSPACE_MISMATCH,
        "workspace",
        "Merge entries must share workspace and branch.",
      );
    }

    if (
      previousEntry.afterRevision !== nextEntry.beforeRevision ||
      nextEntry.sequence !== previousEntry.sequence + 1
    ) {
      addIssue(
        issues,
        COMMAND_HISTORY_ERROR.INVALID_SEQUENCE,
        "sequence",
        "Merge entries must be consecutive.",
      );
    }

    if (
      previousEntry.id === nextEntry.id ||
      previousEntry.source.commandId === nextEntry.source.commandId ||
      previousEntry.source.requestId === nextEntry.source.requestId
    ) {
      addIssue(
        issues,
        COMMAND_HISTORY_ERROR.DUPLICATE_IDENTIFIER,
        "source",
        "Duplicate history, command or request identity.",
      );
    }

    if (
      !MERGEABLE_COMMAND_TYPES.has(previousEntry.source.commandType) ||
      previousEntry.source.commandType !== nextEntry.source.commandType
    ) {
      addIssue(
        issues,
        COMMAND_HISTORY_ERROR.MERGE_NOT_ELIGIBLE,
        "commandType",
        "Command types are not merge-compatible.",
      );
    }

    const previousMetadata = previousEntry.metadata;

    const nextMetadata = nextEntry.metadata;

    if (
      previousMetadata.mergeKey === null ||
      previousMetadata.mergeKey !== nextMetadata.mergeKey ||
      previousMetadata.actorId === null ||
      previousMetadata.actorId !== nextMetadata.actorId
    ) {
      addIssue(
        issues,
        COMMAND_HISTORY_ERROR.MERGE_NOT_ELIGIBLE,
        "metadata",
        "Merge requires the same explicit gesture key and actor.",
      );
    }

    if (
      previousMetadata.timestampMs === null ||
      nextMetadata.timestampMs === null
    ) {
      addIssue(
        issues,
        COMMAND_HISTORY_ERROR.INVALID_TIMESTAMP,
        "timestampMs",
        "Merge requires supplied timestamps.",
      );
    } else {
      elapsedMs = nextMetadata.timestampMs - previousMetadata.timestampMs;

      if (elapsedMs < 0 || elapsedMs > mergeWindowMs) {
        addIssue(
          issues,
          COMMAND_HISTORY_ERROR.MERGE_NOT_ELIGIBLE,
          "timestampMs",
          "Entries are outside the merge window.",
        );
      }
    }

    const previousObjects = sortObjectRevisions(previousEntry.objectRevisions);

    const nextObjects = sortObjectRevisions(nextEntry.objectRevisions);

    if (
      previousObjects.length === 0 ||
      previousObjects.length !== nextObjects.length
    ) {
      addIssue(
        issues,
        COMMAND_HISTORY_ERROR.MERGE_NOT_ELIGIBLE,
        "objectRevisions",
        "Merge requires identical non-empty affected-object sets.",
      );
    } else {
      previousObjects.forEach((revision, index) => {
        const next = nextObjects[index];

        if (
          revision.objectId !== next.objectId ||
          revision.beforeRevision === null ||
          revision.afterRevision === null ||
          next.beforeRevision === null ||
          next.afterRevision === null ||
          revision.afterRevision !== next.beforeRevision
        ) {
          addIssue(
            issues,
            COMMAND_HISTORY_ERROR.OBJECT_REVISION_MISMATCH,
            `objectRevisions[${index}]`,
            "Merge object revision chain is incompatible.",
          );
        }
      });
    }
  }

  return deepFreeze({
    valid: issues.length === 0,

    policy: COMMAND_HISTORY_MERGE_POLICY.CONTINUOUS_TRANSFORM,

    structurallyEligible: issues.length === 0,

    elapsedMs,

    mergeWindowMs,

    issues,

    payloadCompositionVerified: false,

    inverseCompositionVerified: false,

    gestureAuthenticityVerified: false,

    snapshotAdjacencyVerified: false,

    mergeEnabled: false,

    mergeApplied: false,

    historyMutated: false,

    executionEnabled: false,
  });
}

/* =========================================================
 * 30. DISABLED EXECUTION API
 * ======================================================= */

function createBlockedOperationResult(operation) {
  return deepFreeze({
    valid: false,

    operation,

    status: COMMAND_HISTORY_STATUS.BLOCKED,

    code: COMMAND_HISTORY_ERROR.EXECUTION_DISABLED,

    message: "Command history execution is disabled during Phase 5.6.4.",

    executed: false,

    recorded: false,

    undoApplied: false,

    redoApplied: false,

    mergeApplied: false,

    branchCreated: false,

    commitApplied: false,

    rollbackApplied: false,

    cursorMoved: false,

    workspaceMutated: false,

    historyMutated: false,

    persistenceEnabled: false,
  });
}

export function isCommandHistoryExecutionEnabled() {
  return false;
}

export function isCommandHistoryRecordingEnabled() {
  return false;
}

export function isCommandHistoryUndoEnabled() {
  return false;
}

export function isCommandHistoryRedoEnabled() {
  return false;
}

export function recordCommandHistory() {
  return createBlockedOperationResult(COMMAND_HISTORY_OPERATION.RECORD);
}

export function executeCommandHistoryUndo() {
  return createBlockedOperationResult(COMMAND_HISTORY_OPERATION.UNDO);
}

export function executeCommandHistoryRedo() {
  return createBlockedOperationResult(COMMAND_HISTORY_OPERATION.REDO);
}

export function clearCommandHistory() {
  return createBlockedOperationResult(COMMAND_HISTORY_OPERATION.CLEAR);
}

export function mergeCommandHistoryEntries() {
  return createBlockedOperationResult(COMMAND_HISTORY_OPERATION.MERGE);
}

export function executeCommandHistoryBranch() {
  return createBlockedOperationResult(COMMAND_HISTORY_OPERATION.BRANCH);
}

/* =========================================================
 * 31. INTEGRATION COMPATIBILITY DIAGNOSTICS
 * ======================================================= */

function createDiagnosticCheck(id, label, status, details = null) {
  return deepFreeze({
    id,
    label,
    status,
    details,
  });
}

export function inspectCommandHistoryDependencies() {
  const dependencies = [
    ["basicToolsConstants", basicToolsConstants],
    ["commandTypes", commandTypes],
    ["commandRegistry", commandRegistry],
    ["commandValidation", commandValidation],
    ["commandExecutor", commandExecutor],
    ["commandTransaction", commandTransaction],
    ["objectCommands", objectCommands],
    ["sketchTypes", sketchTypes],
    ["sketchUtils", sketchUtils],
  ];

  return deepFreeze(
    dependencies.map(([name, module]) => ({
      name,

      imported: Object.keys(module).length > 0,

      exportCount: Object.keys(module).length,

      semanticCompatibilityVerified: false,

      executionInvoked: false,
    })),
  );
}

export function inspectCommandHistoryRestrictions() {
  const checks = [];

  Object.entries(COMMAND_HISTORY_RESTRICTIONS).forEach(
    ([capability, enabled]) => {
      checks.push(
        createDiagnosticCheck(
          `restriction-${capability}`,

          `${capability} remains disabled`,

          enabled === false ? "passed" : "failed",
        ),
      );
    },
  );

  for (const capability of BASIC_TOOLS_RESTRICTED_CAPABILITIES) {
    checks.push(
      createDiagnosticCheck(
        `upstream-${capability}`,

        `Upstream ${capability} disabled`,

        BASIC_TOOLS_FEATURES[capability] === false ? "passed" : "failed",
      ),
    );
  }

  for (const capability of [
    "commandExecution",
    "commandHistoryExecution",
    "constraintSolving",
    "snappingExecution",
    "geometryWorkerExecution",
  ]) {
    checks.push(
      createDiagnosticCheck(
        `upstream-history-${capability}`,

        `Upstream ${capability} disabled`,

        BASIC_TOOLS_FEATURES[capability] === false ? "passed" : "failed",
      ),
    );
  }

  return deepFreeze(checks);
}

export function inspectCommandHistoryConfiguration() {
  return deepFreeze([
    createDiagnosticCheck(
      "history-disabled",

      "Upstream history configuration disabled",

      BASIC_TOOLS_HISTORY_CONFIG.enabled === false ? "passed" : "failed",
    ),

    createDiagnosticCheck(
      "history-persistence-disabled",

      "History persistence disabled",

      BASIC_TOOLS_HISTORY_CONFIG.persistHistory === false ? "passed" : "failed",
    ),

    createDiagnosticCheck(
      "atomic-transactions",

      "Atomic transaction preservation",

      BASIC_TOOLS_HISTORY_CONFIG.preserveAtomicTransactions === true
        ? "passed"
        : "failed",
    ),

    createDiagnosticCheck(
      "coordinate-system",

      "Right-handed Y-up coordinate compatibility",

      Object.entries(COMMAND_HISTORY_COORDINATES).every(
        ([key, value]) => BASIC_TOOLS_COORDINATES[key] === value,
      )
        ? "passed"
        : "failed",
    ),

    createDiagnosticCheck(
      "history-limits",

      "Bounded history configuration",

      [
        COMMAND_HISTORY_LIMITS.maximumEntries,
        COMMAND_HISTORY_LIMITS.maximumTransactionEntries,
        COMMAND_HISTORY_LIMITS.maximumHistoryBytes,
      ].every((value) => Number.isSafeInteger(value) && value > 0)
        ? "passed"
        : "failed",
    ),

    createDiagnosticCheck(
      "workspace-adapter",

      "Live workspace revision adapter",

      "unverified",

      "No live Zustand store is imported.",
    ),

    createDiagnosticCheck(
      "executor-adapter",

      "Executor proposal semantic compatibility",

      "unverified",

      "No command execution or proposal consumption.",
    ),

    createDiagnosticCheck(
      "transaction-adapter",

      "Transaction plan semantic compatibility",

      "unverified",

      "Explicit provisional history metadata adapter.",
    ),

    createDiagnosticCheck(
      "undo-redo-payloads",

      "Forward and inverse proposal compatibility",

      "unverified",

      "History contains revision metadata only.",
    ),
  ]);
}

/* =========================================================
 * 32. PURE DIAGNOSTIC FIXTURES
 * ======================================================= */

function createHistoryFixtures() {
  const workspaceId = "history-fixture-workspace";

  const branchId = "main";

  const first = createCommandHistoryCommandEntry({
    workspaceId,

    branchId,

    sequence: 0,

    source: {
      commandId: "command-1",

      requestId: "request-1",

      commandType: "transform.move",

      beforeRevision: 0,

      afterRevision: 1,

      objectRevisions: [
        {
          objectId: "object-1",

          beforeRevision: 0,

          afterRevision: 1,
        },
      ],
    },

    metadata: {
      label: "Move preview 1",

      actorId: "fixture-user",

      mergeKey: "gesture-1",

      timestampMs: 1000,
    },
  });

  const second = createCommandHistoryCommandEntry({
    workspaceId,

    branchId,

    sequence: 1,

    source: {
      commandId: "command-2",

      requestId: "request-2",

      commandType: "transform.move",

      beforeRevision: 1,

      afterRevision: 2,

      objectRevisions: [
        {
          objectId: "object-1",

          beforeRevision: 1,

          afterRevision: 2,
        },
      ],
    },

    metadata: {
      label: "Move preview 2",

      actorId: "fixture-user",

      mergeKey: "gesture-1",

      timestampMs: 1100,
    },
  });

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
          commandId: "command-3",

          requestId: "request-3",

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
          commandId: "command-4",

          requestId: "request-4",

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
      label: "Atomic transform preview",
    },
  });

  const history = createCommandHistorySnapshot({
    id: "fixture-history",

    workspaceId,

    branchId,

    historyRevision: 1,

    baseRevision: 0,

    workspaceRevision: 1,

    past: [first],

    future: [second, transaction],
  });

  const workspace = createCommandHistoryWorkspaceSnapshot({
    workspaceId,

    revision: 1,

    coordinates: COMMAND_HISTORY_COORDINATES,

    objects: [
      {
        id: "object-1",

        revision: 1,
      },
    ],
  });

  const proposed = createCommandHistoryCommandEntry({
    workspaceId,

    branchId,

    sequence: 1,

    source: {
      commandId: "command-new",

      requestId: "request-new",

      commandType: "transform.rotate",

      beforeRevision: 1,

      afterRevision: 2,

      objectRevisions: [
        {
          objectId: "object-1",

          beforeRevision: 1,

          afterRevision: 2,
        },
      ],
    },

    metadata: {
      label: "Alternative branch preview",
    },
  });

  return deepFreeze({
    first,

    second,

    transaction,

    history,

    workspace,

    proposed,
  });
}

/* =========================================================
 * 33. ISOLATED PURE-FUNCTION SELF-CHECKS
 * ======================================================= */

export function runCommandHistorySelfChecks() {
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
    fixtures = createHistoryFixtures();
  } catch (error) {
    checks.push(
      createDiagnosticCheck(
        "fixture-creation",

        "History fixture creation",

        "failed",

        error.message,
      ),
    );

    return deepFreeze({
      passed: false,

      checks,

      summary: {
        total: 1,

        passed: 0,

        failed: 1,

        percentage: 0,
      },

      runtimeIntegrationVerified: false,
    });
  }

  const { first, second, transaction, history, workspace, proposed } = fixtures;

  check(
    "history-entry-valid",
    "Canonical command entry is valid",
    () => validateCommandHistoryEntry(first).valid,
  );

  check(
    "transaction-entry-valid",
    "Atomic transaction entry is valid",
    () => validateCommandHistoryEntry(transaction).valid,
  );

  check(
    "history-immutable",
    "History snapshot is deeply immutable",
    () =>
      Object.isFrozen(history) &&
      Object.isFrozen(history.past) &&
      Object.isFrozen(history.past[0]) &&
      Object.isFrozen(history.past[0].source.objectRevisions),
  );

  check(
    "deterministic-signature",
    "Object key order does not affect signatures",
    () =>
      createCommandHistorySignature({
        a: 1,
        b: 2,
      }) ===
      createCommandHistorySignature({
        b: 2,
        a: 1,
      }),
  );

  check(
    "deterministic-identifier",
    "History identifiers are deterministic",
    () => createCommandHistoryIdentifier(getEntryIdentity(first)) === first.id,
  );

  check(
    "invalid-identifier",
    "Reserved identifiers are rejected",
    () => !isCommandHistoryIdentifier("__proto__"),
  );

  check(
    "invalid-revision",
    "Negative revisions are rejected",
    () => !isCommandHistoryRevision(-1),
  );

  check(
    "unsafe-revision",
    "Unsafe integer revisions are rejected",
    () => !isCommandHistoryRevision(Number.MAX_SAFE_INTEGER + 1),
  );

  check(
    "non-serializable",
    "Native objects are rejected",
    () => !validateCommandHistorySerializableData(new Date(0)).valid,
  );

  check("cyclic-payload", "Cyclic payloads are rejected", () => {
    const value = {};

    value.self = value;

    return !validateCommandHistorySerializableData(value).valid;
  });

  check(
    "byte-budget",
    "Byte budget overflow is rejected",
    () =>
      !validateCommandHistorySerializableData(
        { value: "large-value" },
        { maximumBytes: 2 },
      ).valid,
  );

  check(
    "history-capacity",
    "History capacity overflow is rejected",
    () =>
      !validateCommandHistoryCapacity({
        past: Array(COMMAND_HISTORY_LIMITS.maximumEntries + 1).fill(first),

        future: [],
      }).valid,
  );

  check(
    "duplicate-history-id",
    "Duplicate history identifiers are rejected",
    () =>
      !validateCommandHistoryCollections({
        ...history,

        past: [first, first],

        future: [],
      }).valid,
  );

  check(
    "duplicate-object",
    "Duplicate object revisions are rejected",
    () =>
      !validateCommandHistoryObjectRevisions([
        first.objectRevisions[0],
        first.objectRevisions[0],
      ]).valid,
  );

  check(
    "transaction-aggregation",
    "Transaction revisions aggregate atomically",
    () =>
      transaction.objectRevisions.length === 1 &&
      transaction.objectRevisions[0].beforeRevision === 2 &&
      transaction.objectRevisions[0].afterRevision === 4,
  );

  check(
    "transaction-duplicate-command",
    "Duplicate transaction commands are rejected",
    () =>
      !validateCommandHistoryTransactionMetadata({
        ...transaction.source,

        commands: [
          transaction.source.commands[0],
          transaction.source.commands[0],
        ],
      }).valid,
  );

  check(
    "transaction-revision-gap",
    "Transaction revision gaps are rejected",
    () =>
      !validateCommandHistoryTransactionMetadata({
        ...transaction.source,

        commands: [
          transaction.source.commands[0],

          {
            ...transaction.source.commands[1],

            beforeRevision: 4,

            afterRevision: 5,
          },
        ],
      }).valid,
  );

  check(
    "snapshot-valid",
    "History snapshot is valid",
    () => validateCommandHistorySnapshot(history).valid,
  );

  check(
    "cursor-valid",
    "History cursor matches past and future",
    () =>
      history.cursor.index === 1 &&
      history.cursor.pastCount === 1 &&
      history.cursor.futureCount === 2,
  );

  check(
    "cursor-invalid",
    "Invalid history cursor is rejected",
    () =>
      !validateCommandHistoryCursor({
        ...history.cursor,

        index: 99,
      }).valid,
  );

  check(
    "workspace-compatible",
    "Supplied workspace revisions match history",
    () => validateCommandHistoryCompatibility(history, workspace).valid,
  );

  check(
    "workspace-mismatch",
    "Different workspace identity is rejected",
    () =>
      !validateCommandHistoryCompatibility(history, {
        ...workspace,

        workspaceId: "different-workspace",
      }).valid,
  );

  check(
    "stale-workspace",
    "Stale workspace revision is rejected",
    () =>
      !validateCommandHistoryCompatibility(history, {
        ...workspace,

        revision: 2,
      }).valid,
  );

  check(
    "stale-object",
    "Stale object revision is rejected",
    () =>
      !validateCommandHistoryCompatibility(history, {
        ...workspace,

        objects: [
          {
            id: "object-1",

            revision: 99,
          },
        ],
      }).valid,
  );

  check(
    "revision-token",
    "Matching history revision token is valid",
    () =>
      validateCommandHistoryRevisionToken(
        createCommandHistoryRevisionToken(history),
        history,
      ).valid,
  );

  check(
    "stale-token",
    "Stale history token is rejected",
    () =>
      !validateCommandHistoryRevisionToken(
        {
          ...createCommandHistoryRevisionToken(history),

          historyRevision: 99,
        },
        history,
      ).valid,
  );

  check(
    "undo-candidate",
    "Latest past entry is undo candidate",
    () => getCommandHistoryUndoEntry(history).id === first.id,
  );

  check(
    "redo-candidate",
    "First future entry is redo candidate",
    () => getCommandHistoryRedoEntry(history).id === second.id,
  );

  check("undo-eligibility", "Undo eligibility remains non-executable", () => {
    const report = inspectCommandHistoryUndoEligibility(history, workspace);

    return report.structurallyEligible && !report.eligibleForExecution;
  });

  check("redo-eligibility", "Redo eligibility remains non-executable", () => {
    const report = inspectCommandHistoryRedoEligibility(history, workspace);

    return report.structurallyEligible && !report.eligibleForExecution;
  });

  check(
    "concurrent-operation",
    "Busy history operation is rejected",
    () =>
      !inspectCommandHistoryUndoEligibility(history, workspace, { busy: true })
        .structurallyEligible,
  );

  check(
    "redo-invalidation",
    "Branch proposal identifies future entries",
    () => {
      const report = inspectCommandHistoryRedoInvalidation(history, proposed);

      return (
        report.valid &&
        report.wouldInvalidateFuture &&
        report.affectedEntryCount === 2 &&
        !report.invalidationApplied
      );
    },
  );

  check("branch-descriptor", "Branch remains a disabled descriptor", () => {
    const report = createCommandHistoryBranchDescriptor(history, proposed);

    return (
      report.valid && report.proposedBranchId !== null && !report.branchCreated
    );
  });

  check(
    "merge-eligible",
    "Consecutive transform metadata is merge-eligible",
    () =>
      inspectCommandHistoryMergeEligibility(first, second).structurallyEligible,
  );

  check(
    "merge-window",
    "Entries outside merge window are rejected",
    () =>
      !inspectCommandHistoryMergeEligibility(first, second, {
        mergeWindowMs: 10,
      }).structurallyEligible,
  );

  check(
    "transaction-merge-blocked",
    "Atomic transaction merge is rejected",
    () =>
      !inspectCommandHistoryMergeEligibility(second, transaction)
        .structurallyEligible,
  );

  check(
    "undo-disabled",
    "Undo execution is blocked",
    () => executeCommandHistoryUndo().executed === false,
  );

  check(
    "redo-disabled",
    "Redo execution is blocked",
    () => executeCommandHistoryRedo().executed === false,
  );

  check(
    "record-disabled",
    "Actual history recording is blocked",
    () => recordCommandHistory().recorded === false,
  );

  check(
    "merge-disabled",
    "Actual history merge is blocked",
    () => mergeCommandHistoryEntries().mergeApplied === false,
  );

  check(
    "branch-disabled",
    "Actual history branching is blocked",
    () => executeCommandHistoryBranch().branchCreated === false,
  );

  check(
    "clear-disabled",
    "Actual history clearing is blocked",
    () => clearCommandHistory().historyMutated === false,
  );

  check(
    "history-preserved",
    "Diagnostic operations preserve supplied history",
    () =>
      history.past.length === 1 &&
      history.future.length === 2 &&
      history.cursor.index === 1,
  );

  check(
    "safe-factory",
    "Invalid factory input returns safe failure",
    () => !tryCreateCommandHistoryEntry({}).ok,
  );

  check("empty-history", "Empty history has no undo or redo candidate", () => {
    const empty = createEmptyCommandHistorySnapshot({
      id: "empty-history",

      workspaceId: workspace.workspaceId,

      workspaceRevision: workspace.revision,
    });

    return (
      getCommandHistoryUndoEntry(empty) === null &&
      getCommandHistoryRedoEntry(empty) === null
    );
  });

  const passed = checks.filter((item) => item.status === "passed").length;

  const failed = checks.filter((item) => item.status === "failed").length;

  return deepFreeze({
    version: COMMAND_HISTORY_VERSION,

    phase: COMMAND_HISTORY_PHASE,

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

    runtimeIntegrationVerified: false,
  });
}

/* =========================================================
 * 34. COMBINED DIAGNOSTICS
 * ======================================================= */

export function createCommandHistoryDiagnostics() {
  const configuration = inspectCommandHistoryConfiguration();

  const restrictions = inspectCommandHistoryRestrictions();

  const dependencies = inspectCommandHistoryDependencies();

  const selfChecks = runCommandHistorySelfChecks();

  const checks = [
    ...configuration,

    ...restrictions,

    ...selfChecks.checks,

    ...dependencies.map((dependency) =>
      createDiagnosticCheck(
        `dependency-${dependency.name}`,

        `${dependency.name} semantic compatibility`,

        dependency.imported ? "unverified" : "failed",

        dependency,
      ),
    ),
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
    module: "commandHistory",

    version: COMMAND_HISTORY_VERSION,

    phase: COMMAND_HISTORY_PHASE,

    contractVersion: COMMAND_HISTORY_CONTRACT_VERSION,

    mode: COMMAND_HISTORY_MODE,

    passed: summary.failed === 0,

    technicallyAccepted: false,

    checks,

    summary,

    selfChecks: selfChecks.summary,

    limits: COMMAND_HISTORY_LIMITS,

    restrictions: COMMAND_HISTORY_RESTRICTIONS,

    executionEnabled: false,

    recordingEnabled: false,

    undoEnabled: false,

    redoEnabled: false,

    persistenceEnabled: false,

    runtimeIntegrationVerified: false,
  });
}

export function getCommandHistoryFailedChecks(report) {
  if (!Array.isArray(report?.checks)) {
    return Object.freeze([]);
  }

  return immutableCopy(
    report.checks.filter((check) => check.status === "failed"),
  );
}

export function getCommandHistoryUnverifiedChecks(report) {
  if (!Array.isArray(report?.checks)) {
    return Object.freeze([]);
  }

  return immutableCopy(
    report.checks.filter((check) => check.status === "unverified"),
  );
}

export function serializeCommandHistoryReport(report) {
  return JSON.stringify(report, null, 2);
}

export function printCommandHistoryReport(
  report = createCommandHistoryDiagnostics(),
) {
  return serializeCommandHistoryReport(report);
}

/* =========================================================
 * 35. PUBLIC SERVICE
 * ======================================================= */

const commandHistoryService = Object.freeze({
  version: COMMAND_HISTORY_VERSION,

  phase: COMMAND_HISTORY_PHASE,

  mode: COMMAND_HISTORY_MODE,

  limits: COMMAND_HISTORY_LIMITS,

  restrictions: COMMAND_HISTORY_RESTRICTIONS,

  createIdentifier: createCommandHistoryIdentifier,

  createSignature: createCommandHistorySignature,

  validateSerializableData: validateCommandHistorySerializableData,

  createObjectRevision: createCommandHistoryObjectRevision,

  validateObjectRevision: validateCommandHistoryObjectRevision,

  validateObjectRevisions: validateCommandHistoryObjectRevisions,

  createCommandMetadata: createCommandHistoryCommandMetadata,

  validateCommandMetadata: validateCommandHistoryCommandMetadata,

  createTransactionMetadata: createCommandHistoryTransactionMetadata,

  validateTransactionMetadata: validateCommandHistoryTransactionMetadata,

  aggregateObjectRevisions: aggregateCommandHistoryObjectRevisions,

  createMetadata: createCommandHistoryMetadata,

  validateMetadata: validateCommandHistoryMetadata,

  createEntry: createCommandHistoryEntry,

  tryCreateEntry: tryCreateCommandHistoryEntry,

  createCommandEntry: createCommandHistoryCommandEntry,

  createTransactionEntry: createCommandHistoryTransactionEntry,

  validateEntry: validateCommandHistoryEntry,

  validateCapacity: validateCommandHistoryCapacity,

  createCursor: createCommandHistoryCursor,

  validateCursor: validateCommandHistoryCursor,

  validateCollections: validateCommandHistoryCollections,

  createSnapshot: createCommandHistorySnapshot,

  tryCreateSnapshot: tryCreateCommandHistorySnapshot,

  createEmptySnapshot: createEmptyCommandHistorySnapshot,

  validateSnapshot: validateCommandHistorySnapshot,

  createWorkspaceSnapshot: createCommandHistoryWorkspaceSnapshot,

  validateWorkspaceSnapshot: validateCommandHistoryWorkspaceSnapshot,

  validateCompatibility: validateCommandHistoryCompatibility,

  createRevisionToken: createCommandHistoryRevisionToken,

  validateRevisionToken: validateCommandHistoryRevisionToken,

  getPast: getCommandHistoryPast,

  getFuture: getCommandHistoryFuture,

  getEntryById: getCommandHistoryEntryById,

  getUndoEntry: getCommandHistoryUndoEntry,

  getRedoEntry: getCommandHistoryRedoEntry,

  getStatistics: getCommandHistoryStatistics,

  inspectUndoEligibility: inspectCommandHistoryUndoEligibility,

  inspectRedoEligibility: inspectCommandHistoryRedoEligibility,

  createOperationDescriptor: createCommandHistoryOperationDescriptor,

  createUndoDescriptor: createCommandHistoryUndoDescriptor,

  createRedoDescriptor: createCommandHistoryRedoDescriptor,

  inspectRedoInvalidation: inspectCommandHistoryRedoInvalidation,

  createBranchDescriptor: createCommandHistoryBranchDescriptor,

  inspectMergeEligibility: inspectCommandHistoryMergeEligibility,

  isExecutionEnabled: isCommandHistoryExecutionEnabled,

  isRecordingEnabled: isCommandHistoryRecordingEnabled,

  isUndoEnabled: isCommandHistoryUndoEnabled,

  isRedoEnabled: isCommandHistoryRedoEnabled,

  record: recordCommandHistory,

  undo: executeCommandHistoryUndo,

  redo: executeCommandHistoryRedo,

  clear: clearCommandHistory,

  merge: mergeCommandHistoryEntries,

  branch: executeCommandHistoryBranch,

  inspectDependencies: inspectCommandHistoryDependencies,

  inspectRestrictions: inspectCommandHistoryRestrictions,

  inspectConfiguration: inspectCommandHistoryConfiguration,

  runSelfChecks: runCommandHistorySelfChecks,

  createDiagnostics: createCommandHistoryDiagnostics,

  getFailedChecks: getCommandHistoryFailedChecks,

  getUnverifiedChecks: getCommandHistoryUnverifiedChecks,

  serializeReport: serializeCommandHistoryReport,

  printReport: printCommandHistoryReport,
});

export default commandHistoryService;

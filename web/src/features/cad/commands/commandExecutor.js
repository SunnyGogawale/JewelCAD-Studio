import {
  BASIC_TOOLS_DEFAULT_CONFIG,
  BASIC_TOOLS_COORDINATES,
  BASIC_TOOLS_RESTRICTED_CAPABILITIES,
} from "../config/basicToolsConfig.js";

import { BASIC_COMMAND_ID as COMMAND_ID } from "../constants/basicToolsConstants.js";

import { validateBasicSerializablePayload as validateSerializablePayload } from "../utils/basicToolsUtils.js";

import { isSketchIdentifier } from "../sketch/sketchTypes.js";

import * as commandTypes from "./commandTypes.js";
import * as commandRegistry from "./commandRegistry.js";
import * as commandValidation from "./commandValidation.js";

import {
  OBJECT_COMMAND_SUPPORTED_TYPES,
  OBJECT_COMMAND_COORDINATES,
  createObjectCommandObject,
  createObjectRenameDescriptor,
  validateObjectCommandDescriptor,
  validateObjectCommandSnapshot,
  validateObjectCommandEligibility,
  createObjectCommandRequest,
  createObjectCommandProposal,
  validateObjectCommandBatchProposal,
  inspectObjectCommandRestrictions,
} from "./objects/objectCommands.js";

// ============================================================
// 1. MODULE METADATA
// ============================================================

export const COMMAND_EXECUTOR_VERSION = "1.0.0";

export const COMMAND_EXECUTOR_PHASE = "5.6.2";

export const COMMAND_EXECUTOR_CONTRACT_VERSION = 1;

export const COMMAND_EXECUTOR_MODE = "preview-only";

export const COMMAND_EXECUTOR_ENABLED = false;

export const COMMAND_EXECUTOR_COMMIT_ENABLED = false;

export const COMMAND_EXECUTOR_TRANSACTION_ENABLED = false;

const config = BASIC_TOOLS_DEFAULT_CONFIG;

// ============================================================
// 2. EXECUTOR LIFECYCLE
// ============================================================

export const EXECUTOR_STATUS = Object.freeze({
  IDLE: "idle",
  VALIDATING: "validating",
  PLANNED: "planned",
  EVALUATING: "evaluating",
  READY: "ready",
  INVALID: "invalid",
  BLOCKED: "blocked",
  STALE: "stale",
  CANCELLED: "cancelled",
  TIMED_OUT: "timed-out",
  FAILED: "failed",
});

const STATUS = EXECUTOR_STATUS;

export const EXECUTOR_TERMINAL_STATUSES = Object.freeze([
  STATUS.READY,
  STATUS.INVALID,
  STATUS.BLOCKED,
  STATUS.STALE,
  STATUS.CANCELLED,
  STATUS.TIMED_OUT,
  STATUS.FAILED,
]);

export const EXECUTOR_STATUS_TRANSITIONS = Object.freeze({
  [STATUS.IDLE]: Object.freeze([STATUS.VALIDATING, STATUS.CANCELLED]),

  [STATUS.VALIDATING]: Object.freeze([
    STATUS.PLANNED,
    STATUS.INVALID,
    STATUS.BLOCKED,
    STATUS.STALE,
    STATUS.CANCELLED,
    STATUS.TIMED_OUT,
    STATUS.FAILED,
  ]),

  [STATUS.PLANNED]: Object.freeze([
    STATUS.EVALUATING,
    STATUS.BLOCKED,
    STATUS.STALE,
    STATUS.CANCELLED,
    STATUS.TIMED_OUT,
    STATUS.FAILED,
  ]),

  [STATUS.EVALUATING]: Object.freeze([
    STATUS.READY,
    STATUS.INVALID,
    STATUS.BLOCKED,
    STATUS.STALE,
    STATUS.CANCELLED,
    STATUS.TIMED_OUT,
    STATUS.FAILED,
  ]),

  ...Object.fromEntries(
    EXECUTOR_TERMINAL_STATUSES.map((status) => [status, Object.freeze([])]),
  ),
});

// ============================================================
// 3. VALIDATION CODES
// ============================================================

export const EXECUTOR_CODE = Object.freeze({
  OK: "ok",

  INVALID_DATA: "invalid-data",

  INVALID_IDENTIFIER: "invalid-identifier",

  INVALID_REQUEST: "invalid-request",

  INVALID_DESCRIPTOR: "invalid-descriptor",

  INVALID_SNAPSHOT: "invalid-snapshot",

  INVALID_PROVIDER: "invalid-provider",

  INVALID_CONTEXT: "invalid-context",

  INVALID_PLAN: "invalid-plan",

  INVALID_PROPOSAL: "invalid-proposal",

  INVALID_RESULT: "invalid-result",

  INVALID_TRANSITION: "invalid-transition",

  INVALID_REVISION: "invalid-revision",

  INVALID_TIMEOUT: "invalid-timeout",

  UNSUPPORTED_COMMAND: "unsupported-command",

  UNRESOLVED_COMMAND_ALIAS: "unresolved-command-alias",

  PROVIDER_UNAVAILABLE: "provider-unavailable",

  PROVIDER_UNVERIFIED: "provider-unverified",

  PROVIDER_FAILED: "provider-failed",

  DUPLICATE_PROVIDER: "duplicate-provider",

  DUPLICATE_REQUEST: "duplicate-request",

  DUPLICATE_COMMAND: "duplicate-command",

  DUPLICATE_OBJECT: "duplicate-object",

  CONCURRENT_REQUEST: "concurrent-request",

  WORKSPACE_BUSY: "workspace-busy",

  STALE_WORKSPACE: "stale-workspace",

  STALE_OBJECT: "stale-object",

  STALE_SNAPSHOT: "stale-snapshot",

  RESOURCE_LIMIT: "resource-limit",

  CANCELLED: "cancelled",

  TIMED_OUT: "timed-out",

  NON_ATOMIC_PROPOSAL: "non-atomic-proposal",

  RESTRICTED_CAPABILITY: "restricted-capability",

  EXECUTION_DISABLED: "execution-disabled",

  INTEGRATION_UNVERIFIED: "integration-unverified",
});

const CODE = EXECUTOR_CODE;

// ============================================================
// 4. RESOURCE LIMITS
// ============================================================

export const EXECUTOR_LIMITS = Object.freeze({
  maximumProviders: config.commands.maximumRegisteredCommands,

  maximumBatchRequests: config.commands.maximumCommandsPerTransaction,

  maximumQueuedRequests: config.commands.maximumQueuedCommands,

  maximumAffectedObjects: config.commands.maximumAffectedObjects,

  maximumWorkspaceObjects: config.objects.maximumObjects,

  maximumPayloadBytes: config.commands.maximumPayloadBytes,

  maximumTimeoutMs: config.commands.executionTimeoutMs,

  minimumTimeoutMs: 1,

  maximumIdentifierLength: 128,

  maximumIssues: 250,

  maximumLifecycleEntries: 16,

  maximumEvaluationPasses: 1,

  maximumConcurrentRequestsPerWorkspace: 1,
});

const LIMITS = EXECUTOR_LIMITS;

// ============================================================
// 5. COORDINATE CONTRACT
// ============================================================

export const EXECUTOR_COORDINATES = Object.freeze({
  handedness: "right",
  upAxis: "Y",
  lengthUnit: "mm",
  angleUnit: "rad",
});

export const EXECUTOR_POLICY = Object.freeze({
  previewOnly: true,

  requireSerializableRequests: true,

  requireSerializableResults: true,

  requireExplicitProvider: true,

  requireSnapshotFreshness: true,

  requireAtomicProposals: true,

  requireDeterministicPlans: true,

  allowUnknownCommands: false,

  allowImplicitAliases: false,

  allowConcurrentWorkspaceRequests: false,

  allowDuplicateRequestIds: false,

  allowDuplicateCommandIds: false,

  allowAutomaticCommit: false,

  allowActiveRegistration: false,

  allowNestedTransactions: false,

  allowAutomaticRollback: false,

  allowWorkspaceMutation: false,

  allowNativeGeometry: false,

  allowWorkerExecution: false,

  allowPersistence: false,

  executionEnabled: false,
});

// ============================================================
// 6. COMMAND FAMILIES
// ============================================================

export const EXECUTOR_COMMAND_FAMILY = Object.freeze({
  OBJECT: "object",

  TRANSFORM: "transform",

  ARRAY: "array",

  SKETCH: "sketch",

  CONSTRAINT: "constraint",

  HISTORY: "history",

  TRANSACTION: "transaction",

  WORKSPACE: "workspace",
});

export const EXECUTOR_PROVIDER_ID = Object.freeze({
  OBJECT_COMMANDS: "object-commands-preview",

  MOVE: "move-preview",

  ROTATE: "rotate-preview",

  SCALE: "scale-preview",

  MIRROR: "mirror-preview",

  DUPLICATE: "duplicate-preview",

  DELETE: "delete-preview",

  RECTANGULAR_ARRAY: "rectangular-array-preview",

  POLAR_ARRAY: "polar-array-preview",

  SKETCH: "sketch-preview",
});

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

// ============================================================
// 8. VALIDATION REPORTS
// ============================================================

export function createExecutorIssue(code, path, message) {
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

      issues.push(createExecutorIssue(code, path, message));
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

    version: COMMAND_EXECUTOR_VERSION,

    contractVersion: COMMAND_EXECUTOR_CONTRACT_VERSION,

    valid: collector.valid,

    code: collector.valid
      ? CODE.OK
      : (collector.issues[0]?.code ?? CODE.RESOURCE_LIMIT),

    issueCount: collector.issues.length,

    issues: [...collector.issues],

    issuesTruncated: collector.truncated,

    complete: !collector.truncated,

    previewOnly: true,

    executionEnabled: false,

    commitEnabled: false,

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

export class CommandExecutorError extends Error {
  constructor(message, report) {
    super(message);

    this.name = "CommandExecutorError";

    this.report = report;

    this.issues = report?.issues ?? [];
  }
}

function requireValid(report, message) {
  if (!report.valid) {
    throw new CommandExecutorError(message, report);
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
        createExecutorIssue(
          CODE.INVALID_DATA,
          "input",
          "Executor factory rejected its input.",
        ),
      ],

      executionEnabled: false,
    });
  }
}

// ============================================================
// 9. SERIALIZABLE DATA CONTRACT
// ============================================================

export function validateExecutorData(value) {
  try {
    const report = validateSerializablePayload(value);

    if (report.valid !== true || report.complete === false) {
      return failure(
        CODE.INVALID_DATA,
        "data",
        "Executor data must satisfy the shared serialization contract.",
      );
    }

    const byteLength = getByteLength(value);

    if (byteLength > LIMITS.maximumPayloadBytes) {
      return failure(
        CODE.RESOURCE_LIMIT,
        "data",
        "Executor payload exceeds its byte budget.",
      );
    }

    return createReport(createCollector(), { byteLength });
  } catch {
    return failure(
      CODE.INVALID_DATA,
      "data",
      "Executor data could not be validated.",
    );
  }
}

function validateIdentifierList(values, maximum, path) {
  const collector = createCollector();

  if (!Array.isArray(values) || values.length > maximum) {
    return failure(
      CODE.RESOURCE_LIMIT,
      path,
      "Identifier collection exceeds its supported bounds.",
    );
  }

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
// 10. COMMAND IDENTIFIER COMPATIBILITY
// ============================================================

const sharedCommandIds = new Set(Object.values(COMMAND_ID));

const commandTypeIds = new Set(Object.values(commandTypes.COMMAND_TYPE ?? {}));

export function getExecutorCommandFamily(type) {
  if (typeof type !== "string") {
    return null;
  }

  const family = type.split(".")[0];

  return Object.values(EXECUTOR_COMMAND_FAMILY).includes(family)
    ? family
    : null;
}

export function inspectExecutorCommandIdentifier(type) {
  const knownToConstants = sharedCommandIds.has(type);

  const knownToCommandTypes = commandTypeIds.has(type);

  const knownToObjectCommands = OBJECT_COMMAND_SUPPORTED_TYPES.includes(type);

  return deepFreeze({
    type,

    family: getExecutorCommandFamily(type),

    knownToConstants,

    knownToCommandTypes,

    knownToObjectCommands,

    known: knownToConstants || knownToCommandTypes || knownToObjectCommands,

    fullyAligned: knownToConstants && knownToCommandTypes,

    aliasApplied: false,

    registryIntegrationVerified: false,

    executionEnabled: false,
  });
}

export function validateExecutorCommandIdentifier(type) {
  const compatibility = inspectExecutorCommandIdentifier(type);

  if (
    typeof type !== "string" ||
    !compatibility.family ||
    !compatibility.known
  ) {
    return failure(
      CODE.UNSUPPORTED_COMMAND,
      "commandType",
      "Unknown command identifier.",
    );
  }

  if (
    [
      EXECUTOR_COMMAND_FAMILY.HISTORY,

      EXECUTOR_COMMAND_FAMILY.TRANSACTION,

      EXECUTOR_COMMAND_FAMILY.WORKSPACE,

      EXECUTOR_COMMAND_FAMILY.CONSTRAINT,
    ].includes(compatibility.family)
  ) {
    return failure(
      CODE.RESTRICTED_CAPABILITY,
      "commandType",
      "This command family is disabled.",
    );
  }

  if (
    type === "sketch.trim" ||
    type === "sketch.offset" ||
    type === "sketch.construction"
  ) {
    return failure(
      CODE.UNSUPPORTED_COMMAND,
      "commandType",
      "This sketch operation requires a later verified implementation.",
    );
  }

  return createReport(createCollector(), { compatibility });
}

// ============================================================
// 11. LIFECYCLE VALIDATION
// ============================================================

export function isExecutorStatus(status) {
  return Object.values(STATUS).includes(status);
}

export function isExecutorTerminalStatus(status) {
  return EXECUTOR_TERMINAL_STATUSES.includes(status);
}

export function getExecutorAllowedTransitions(status) {
  return EXECUTOR_STATUS_TRANSITIONS[status] ?? Object.freeze([]);
}

export function canTransitionExecutorStatus(from, to) {
  return (
    isExecutorStatus(from) &&
    isExecutorStatus(to) &&
    getExecutorAllowedTransitions(from).includes(to)
  );
}

export function validateExecutorStatusTransition(from, to) {
  return canTransitionExecutorStatus(from, to)
    ? createReport(createCollector(), { from, to })
    : failure(
        CODE.INVALID_TRANSITION,
        "lifecycle",
        "Invalid executor lifecycle transition.",
      );
}

export function validateExecutorLifecycle(lifecycle) {
  const serialization = validateExecutorData(lifecycle);

  if (!serialization.valid) {
    return serialization;
  }

  if (
    !Array.isArray(lifecycle) ||
    lifecycle.length === 0 ||
    lifecycle.length > LIMITS.maximumLifecycleEntries ||
    lifecycle[0] !== STATUS.IDLE
  ) {
    return failure(
      CODE.INVALID_TRANSITION,
      "lifecycle",
      "Invalid executor lifecycle sequence.",
    );
  }

  const collector = createCollector();

  for (let index = 1; index < lifecycle.length; index += 1) {
    collector.append(
      validateExecutorStatusTransition(lifecycle[index - 1], lifecycle[index]),
    );
  }

  return createReport(collector, {
    finalStatus: lifecycle[lifecycle.length - 1],
  });
}

// ============================================================
// 12. RESTRICTED CAPABILITY GUARD
// ============================================================

export function inspectExecutorRestrictions() {
  const collector = createCollector();

  const restrictedCapabilities = [
    ...new Set([
      ...BASIC_TOOLS_RESTRICTED_CAPABILITIES,

      "commandExecution",

      "commandHistoryExecution",

      "objectCommandExecution",

      "transformCommandExecution",

      "arrayCommandExecution",

      "sketchPrimitiveExecution",

      "previewGeometryExecution",

      "workspaceIntegration",

      "snappingExecution",

      "constraintSolving",
    ]),
  ];

  const capabilities = restrictedCapabilities.map((capability) => ({
    capability,

    disabled: config.features[capability] === false,
  }));

  for (const entry of capabilities) {
    if (!entry.disabled) {
      collector.add(
        CODE.RESTRICTED_CAPABILITY,
        `features.${entry.capability}`,
        "Restricted capability must remain disabled.",
      );
    }
  }

  for (const [path, value] of [
    ["commands.enabled", config.commands.enabled],

    ["history.enabled", config.history.enabled],

    ["constraints.solverEnabled", config.constraints.solverEnabled],
  ]) {
    if (value !== false) {
      collector.add(
        CODE.RESTRICTED_CAPABILITY,
        path,
        "Active execution is forbidden.",
      );
    }
  }

  collector.append(inspectObjectCommandRestrictions());

  return createReport(collector, {
    capabilities,

    registrationEnabled: false,

    transactionsEnabled: false,

    rollbackEnabled: false,

    undoEnabled: false,

    redoEnabled: false,

    persistenceEnabled: false,
  });
}

// ============================================================
// 13. GENERIC READ-ONLY SNAPSHOT VALIDATION
// ============================================================
//
// This validates the common executor envelope.
//
// Each provider must additionally validate its
// complete native snapshot contract.
// ============================================================

export function validateExecutorWorkspaceSnapshot(snapshot) {
  const serialization = validateExecutorData(snapshot);

  if (!serialization.valid) {
    return serialization;
  }

  if (!isPlainObject(snapshot)) {
    return failure(
      CODE.INVALID_SNAPSHOT,
      "snapshot",
      "Workspace snapshot must be a plain object.",
    );
  }

  const collector = createCollector();

  if (!isIdentifier(snapshot.workspaceId)) {
    collector.add(
      CODE.INVALID_IDENTIFIER,
      "snapshot.workspaceId",
      "Invalid workspace identifier.",
    );
  }

  if (!isRevision(snapshot.revision)) {
    collector.add(
      CODE.INVALID_REVISION,
      "snapshot.revision",
      "Invalid workspace revision.",
    );
  }

  for (const [key, value] of Object.entries(EXECUTOR_COORDINATES)) {
    if (snapshot[key] !== value) {
      collector.add(
        CODE.INVALID_SNAPSHOT,
        `snapshot.${key}`,
        "Workspace coordinate contract mismatch.",
      );
    }
  }

  if (
    !Array.isArray(snapshot.objects) ||
    snapshot.objects.length > LIMITS.maximumWorkspaceObjects
  ) {
    collector.add(
      CODE.RESOURCE_LIMIT,
      "snapshot.objects",
      "Invalid workspace object collection.",
    );

    return createReport(collector);
  }

  const objectIds = new Set();

  for (const object of snapshot.objects) {
    if (
      !isPlainObject(object) ||
      !isIdentifier(object.id) ||
      !isRevision(object.revision)
    ) {
      collector.add(
        CODE.INVALID_SNAPSHOT,
        "snapshot.objects",
        "Invalid object identity or revision.",
      );

      continue;
    }

    if (objectIds.has(object.id)) {
      collector.add(
        CODE.DUPLICATE_OBJECT,
        "snapshot.objects",
        "Duplicate workspace object identifier.",
      );
    }

    objectIds.add(object.id);
  }

  collector.append(
    validateIdentifierList(
      snapshot.selectedIds,
      LIMITS.maximumAffectedObjects,
      "snapshot.selectedIds",
    ),
  );

  if (!collector.valid) {
    return createReport(collector);
  }

  for (const id of snapshot.selectedIds) {
    if (!objectIds.has(id)) {
      collector.add(
        CODE.INVALID_SNAPSHOT,
        "snapshot.selectedIds",
        "Selection references a missing object.",
      );
    }
  }

  if (
    Object.prototype.hasOwnProperty.call(snapshot, "activeId") &&
    snapshot.activeId !== null &&
    !snapshot.selectedIds.includes(snapshot.activeId)
  ) {
    collector.add(
      CODE.INVALID_SNAPSHOT,
      "snapshot.activeId",
      "Active object must belong to selection.",
    );
  }

  return createReport(collector, {
    objectCount: snapshot.objects.length,

    selectedCount: snapshot.selectedIds.length,

    providerValidationRequired: true,

    actualWorkspaceIntegrationVerified: false,
  });
}

export function createExecutorWorkspaceSnapshot(snapshot) {
  requireValid(
    validateExecutorWorkspaceSnapshot(snapshot),
    "Invalid executor workspace snapshot.",
  );

  return immutableData(snapshot);
}

function getObjectRevisions(snapshot) {
  return snapshot.objects
    .map((object) => ({
      objectId: object.id,

      revision: object.revision,
    }))
    .sort((first, second) => compareText(first.objectId, second.objectId));
}

export function createExecutorSnapshotToken(snapshot) {
  requireValid(
    validateExecutorWorkspaceSnapshot(snapshot),
    "Invalid snapshot token source.",
  );

  return canonicalString(snapshot);
}

// ============================================================
// 14. PROVIDER CONTRACT
// ============================================================
//
// Provider manifests are serializable.
//
// Provider functions are module-local trusted
// code references, never stored in requests,
// Zustand, snapshots or serialized results.
//
// No mutable provider registry is created.
// ============================================================

const PROVIDER_MANIFEST_KEYS = Object.freeze([
  "id",

  "version",

  "commandTypes",

  "mode",

  "contractVersion",

  "executionEnabled",

  "commitEnabled",

  "registrationEnabled",
]);

const PROVIDER_FUNCTION_KEYS = Object.freeze([
  "validateDescriptor",

  "validateSnapshot",

  "validateEligibility",

  "createRequest",

  "createProposal",

  "validateProposal",
]);

export function validateExecutorProviderManifest(manifest) {
  const serialization = validateExecutorData(manifest);

  if (!serialization.valid) {
    return serialization;
  }

  if (!hasExactKeys(manifest, PROVIDER_MANIFEST_KEYS)) {
    return failure(
      CODE.INVALID_PROVIDER,
      "manifest",
      "Invalid provider manifest structure.",
    );
  }

  const collector = createCollector();

  if (!isIdentifier(manifest.id)) {
    collector.add(
      CODE.INVALID_IDENTIFIER,
      "manifest.id",
      "Invalid provider identifier.",
    );
  }

  if (
    typeof manifest.version !== "string" ||
    !/^\d+\.\d+\.\d+$/.test(manifest.version)
  ) {
    collector.add(
      CODE.INVALID_PROVIDER,
      "manifest.version",
      "Invalid provider version.",
    );
  }

  if (
    manifest.mode !== COMMAND_EXECUTOR_MODE ||
    manifest.contractVersion !== COMMAND_EXECUTOR_CONTRACT_VERSION
  ) {
    collector.add(
      CODE.INVALID_PROVIDER,
      "manifest",
      "Provider contract version mismatch.",
    );
  }

  if (
    manifest.executionEnabled !== false ||
    manifest.commitEnabled !== false ||
    manifest.registrationEnabled !== false
  ) {
    collector.add(
      CODE.RESTRICTED_CAPABILITY,
      "manifest",
      "Provider must remain preview-only.",
    );
  }

  if (
    !Array.isArray(manifest.commandTypes) ||
    manifest.commandTypes.length === 0 ||
    manifest.commandTypes.length > LIMITS.maximumProviders
  ) {
    collector.add(
      CODE.INVALID_PROVIDER,
      "manifest.commandTypes",
      "Invalid provider command collection.",
    );

    return createReport(collector);
  }

  const seen = new Set();

  for (const type of manifest.commandTypes) {
    collector.append(validateExecutorCommandIdentifier(type));

    if (seen.has(type)) {
      collector.add(
        CODE.DUPLICATE_COMMAND,
        "manifest.commandTypes",
        "Duplicate provider command identifier.",
      );
    }

    seen.add(type);
  }

  return createReport(collector);
}

export function createExecutorProviderManifest({
  id,
  version = "1.0.0",
  commandTypes: supportedTypes,
}) {
  const manifest = {
    id,

    version,

    commandTypes: supportedTypes,

    mode: COMMAND_EXECUTOR_MODE,

    contractVersion: COMMAND_EXECUTOR_CONTRACT_VERSION,

    executionEnabled: false,

    commitEnabled: false,

    registrationEnabled: false,
  };

  requireValid(
    validateExecutorProviderManifest(manifest),
    "Invalid executor provider manifest.",
  );

  return immutableData(manifest);
}

export function validateExecutorProviderContract(provider) {
  if (!hasExactKeys(provider, ["manifest", ...PROVIDER_FUNCTION_KEYS])) {
    return failure(
      CODE.INVALID_PROVIDER,
      "provider",
      "Invalid provider contract structure.",
    );
  }

  const collector = createCollector();

  collector.append(validateExecutorProviderManifest(provider.manifest));

  for (const name of PROVIDER_FUNCTION_KEYS) {
    if (typeof provider[name] !== "function") {
      collector.add(
        CODE.INVALID_PROVIDER,
        `provider.${name}`,
        "Required provider function is missing.",
      );
    }
  }

  return createReport(collector, {
    structuralCompatibilityVerified: collector.valid,

    providerPurityIndependentlyVerified: false,
  });
}

// ============================================================
// 15. BUILT-IN OBJECT COMMAND PROVIDER
// ============================================================
//
// Confirmed against the previously delivered
// Step 5.6.1 source contract.
//
// Only these functions are callable through
// the current executor implementation.
// ============================================================

const OBJECT_PROVIDER = Object.freeze({
  manifest: createExecutorProviderManifest({
    id: EXECUTOR_PROVIDER_ID.OBJECT_COMMANDS,

    version: "1.0.0",

    commandTypes: OBJECT_COMMAND_SUPPORTED_TYPES,
  }),

  validateDescriptor: validateObjectCommandDescriptor,

  validateSnapshot: validateObjectCommandSnapshot,

  validateEligibility: validateObjectCommandEligibility,

  createRequest: createObjectCommandRequest,

  createProposal: createObjectCommandProposal,

  validateProposal: validateObjectCommandBatchProposal,
});

const BUILT_IN_PROVIDERS = Object.freeze([OBJECT_PROVIDER]);

export function getExecutorProviderManifests() {
  return immutableData(BUILT_IN_PROVIDERS.map((provider) => provider.manifest));
}

export function validateExecutorProviderCollection(manifests) {
  const serialization = validateExecutorData(manifests);

  if (!serialization.valid) {
    return serialization;
  }

  if (!Array.isArray(manifests) || manifests.length > LIMITS.maximumProviders) {
    return failure(
      CODE.RESOURCE_LIMIT,
      "providers",
      "Provider collection exceeds its bounds.",
    );
  }

  const collector = createCollector();

  const providerIds = new Set();

  const routedTypes = new Set();

  for (const manifest of manifests) {
    const report = validateExecutorProviderManifest(manifest);

    collector.append(report);

    if (!report.valid) {
      continue;
    }

    if (providerIds.has(manifest.id)) {
      collector.add(
        CODE.DUPLICATE_PROVIDER,
        "providers",
        "Duplicate provider identifier.",
      );
    }

    providerIds.add(manifest.id);

    for (const type of manifest.commandTypes) {
      if (routedTypes.has(type)) {
        collector.add(
          CODE.DUPLICATE_COMMAND,
          "providers",
          "Multiple providers claim the same command.",
        );
      }

      routedTypes.add(type);
    }
  }

  return createReport(collector, {
    providerCount: manifests.length,

    routedCommandCount: routedTypes.size,

    registrationEnabled: false,
  });
}

// ============================================================
// 16. COMMAND ROUTING
// ============================================================

function resolveBuiltInProvider(type) {
  return (
    BUILT_IN_PROVIDERS.find((provider) =>
      provider.manifest.commandTypes.includes(type),
    ) ?? null
  );
}

export function resolveExecutorCommandRoute(type) {
  const validation = validateExecutorCommandIdentifier(type);

  if (!validation.valid) {
    return deepFreeze({
      valid: false,

      type,

      providerId: null,

      providerVersion: null,

      status: STATUS.BLOCKED,

      issues: validation.issues,

      executionEnabled: false,
    });
  }

  const provider = resolveBuiltInProvider(type);

  if (!provider) {
    return deepFreeze({
      valid: false,

      type,

      providerId: null,

      providerVersion: null,

      status: STATUS.BLOCKED,

      issues: [
        createExecutorIssue(
          CODE.PROVIDER_UNAVAILABLE,
          "provider",
          "No confirmed built-in preview provider is available.",
        ),
      ],

      executionEnabled: false,
    });
  }

  const report = validateExecutorProviderContract(provider);

  return deepFreeze({
    valid: report.valid,

    type,

    providerId: provider.manifest.id,

    providerVersion: provider.manifest.version,

    status: report.valid ? STATUS.PLANNED : STATUS.BLOCKED,

    issues: report.issues,

    executionEnabled: false,
  });
}

// ============================================================
// 17. GENERIC DESCRIPTOR VALIDATION
// ============================================================

export function validateExecutorDescriptor(descriptor) {
  const serialization = validateExecutorData(descriptor);

  if (!serialization.valid) {
    return serialization;
  }

  if (
    !isPlainObject(descriptor) ||
    !isIdentifier(descriptor.id) ||
    descriptor.executionEnabled !== false
  ) {
    return failure(
      CODE.INVALID_DESCRIPTOR,
      "descriptor",
      "Invalid preview command descriptor.",
    );
  }

  const collector = createCollector();

  collector.append(validateExecutorCommandIdentifier(descriptor.type));

  if (
    descriptor.materializationEnabled === true ||
    descriptor.commitEnabled === true
  ) {
    collector.add(
      CODE.RESTRICTED_CAPABILITY,
      "descriptor",
      "Active materialization or commit is forbidden.",
    );
  }

  return createReport(collector);
}

// ============================================================
// 18. EXECUTOR REQUEST CONTRACT
// ============================================================

const REQUEST_KEYS = Object.freeze([
  "requestId",

  "descriptor",

  "workspaceId",

  "expectedWorkspaceRevision",

  "expectedObjectRevisions",

  "expectedSnapshotToken",

  "providerId",

  "providerVersion",

  "requestedAtMs",

  "timeoutMs",

  "deadlineAtMs",

  "contractVersion",

  "mode",

  "executionEnabled",

  "commitEnabled",
]);

function validateExpectedObjectRevisions(entries) {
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

  const seen = new Set();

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
        "Invalid object revision entry.",
      );

      continue;
    }

    if (
      seen.has(entry.objectId) ||
      (previousId !== null && compareText(previousId, entry.objectId) >= 0)
    ) {
      collector.add(
        CODE.INVALID_REVISION,
        "expectedObjectRevisions",
        "Object revisions must be unique and canonically ordered.",
      );
    }

    seen.add(entry.objectId);

    previousId = entry.objectId;
  }

  return createReport(collector);
}

export function validateExecutorRequest(request) {
  const serialization = validateExecutorData(request);

  if (!serialization.valid) {
    return serialization;
  }

  if (!hasExactKeys(request, REQUEST_KEYS)) {
    return failure(
      CODE.INVALID_REQUEST,
      "request",
      "Invalid executor request structure.",
    );
  }

  const collector = createCollector();

  for (const field of ["requestId", "workspaceId", "providerId"]) {
    if (!isIdentifier(request[field])) {
      collector.add(
        CODE.INVALID_IDENTIFIER,
        `request.${field}`,
        "Invalid executor identifier.",
      );
    }
  }

  collector.append(validateExecutorDescriptor(request.descriptor));

  if (!isRevision(request.expectedWorkspaceRevision)) {
    collector.add(
      CODE.INVALID_REVISION,
      "request.expectedWorkspaceRevision",
      "Invalid expected workspace revision.",
    );
  }

  collector.append(
    validateExpectedObjectRevisions(request.expectedObjectRevisions),
  );

  if (
    typeof request.expectedSnapshotToken !== "string" ||
    request.expectedSnapshotToken.length === 0
  ) {
    collector.add(
      CODE.INVALID_REQUEST,
      "request.expectedSnapshotToken",
      "Canonical snapshot token is required.",
    );
  }

  if (
    typeof request.providerVersion !== "string" ||
    !/^\d+\.\d+\.\d+$/.test(request.providerVersion)
  ) {
    collector.add(
      CODE.INVALID_PROVIDER,
      "request.providerVersion",
      "Invalid provider version.",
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
      "Invalid request timeout contract.",
    );
  }

  if (
    request.contractVersion !== COMMAND_EXECUTOR_CONTRACT_VERSION ||
    request.mode !== COMMAND_EXECUTOR_MODE
  ) {
    collector.add(
      CODE.INVALID_REQUEST,
      "request",
      "Executor request contract mismatch.",
    );
  }

  if (request.executionEnabled !== false || request.commitEnabled !== false) {
    collector.add(
      CODE.RESTRICTED_CAPABILITY,
      "request",
      "Active execution and commit are forbidden.",
    );
  }

  return createReport(collector);
}

// ============================================================
// 19. SNAPSHOT FRESHNESS VALIDATION
// ============================================================

export function validateExecutorSnapshotFreshness(request, snapshot) {
  const collector = createCollector();

  collector.append(validateExecutorRequest(request));

  collector.append(validateExecutorWorkspaceSnapshot(snapshot));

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
    !sameData(request.expectedObjectRevisions, getObjectRevisions(snapshot))
  ) {
    collector.add(
      CODE.STALE_OBJECT,
      "snapshot.objects",
      "Workspace object revisions changed.",
    );
  }

  if (request.expectedSnapshotToken !== canonicalString(snapshot)) {
    collector.add(
      CODE.STALE_SNAPSHOT,
      "snapshot",
      "Workspace snapshot contents changed.",
    );
  }

  return createReport(collector, {
    freshnessVerified: collector.valid,
  });
}

// ============================================================
// 20. IMMUTABLE REQUEST FACTORY
// ============================================================

export function createExecutorRequest({
  requestId,

  descriptor,

  snapshot,

  requestedAtMs = 0,

  timeoutMs = LIMITS.maximumTimeoutMs,
}) {
  requireValid(
    inspectExecutorRestrictions(),
    "Executor restrictions are not satisfied.",
  );

  requireValid(
    validateExecutorDescriptor(descriptor),
    "Invalid command descriptor.",
  );

  requireValid(
    validateExecutorWorkspaceSnapshot(snapshot),
    "Invalid workspace snapshot.",
  );

  const route = resolveExecutorCommandRoute(descriptor.type);

  if (!route.valid) {
    throw new CommandExecutorError("Command provider is unavailable.", route);
  }

  const provider = resolveBuiltInProvider(descriptor.type);

  const source = immutableData(snapshot);

  const command = immutableData(descriptor);

  requireValid(
    provider.validateDescriptor(command),
    "Provider rejected command descriptor.",
  );

  requireValid(
    provider.validateSnapshot(source),
    "Provider rejected workspace snapshot.",
  );

  requireValid(
    provider.validateEligibility(command, source),
    "Provider rejected command eligibility.",
  );

  const request = {
    requestId,

    descriptor: command,

    workspaceId: source.workspaceId,

    expectedWorkspaceRevision: source.revision,

    expectedObjectRevisions: getObjectRevisions(source),

    expectedSnapshotToken: canonicalString(source),

    providerId: route.providerId,

    providerVersion: route.providerVersion,

    requestedAtMs,

    timeoutMs,

    deadlineAtMs: requestedAtMs + timeoutMs,

    contractVersion: COMMAND_EXECUTOR_CONTRACT_VERSION,

    mode: COMMAND_EXECUTOR_MODE,

    executionEnabled: false,

    commitEnabled: false,
  };

  requireValid(validateExecutorRequest(request), "Invalid executor request.");

  return immutableData(request);
}

export function tryCreateExecutorRequest(input) {
  return safeFactory(createExecutorRequest, input);
}

// ============================================================
// 21. CANCELLATION AND CONCURRENCY CONTEXT
// ============================================================
//
// No AbortController, timers, global queue,
// mutable lock or asynchronous worker is used.
//
// Context is supplied explicitly by the caller.
// ============================================================

const CONTEXT_KEYS = Object.freeze([
  "observedAtMs",

  "cancelledRequestIds",

  "activeRequests",

  "completedRequestIds",

  "transactionActive",
]);

export function createExecutorContext({
  observedAtMs = 0,

  cancelledRequestIds = [],

  activeRequests = [],

  completedRequestIds = [],

  transactionActive = false,
} = {}) {
  const context = {
    observedAtMs,

    cancelledRequestIds,

    activeRequests,

    completedRequestIds,

    transactionActive,
  };

  requireValid(validateExecutorContext(context), "Invalid executor context.");

  return immutableData(context);
}

export function validateExecutorContext(context) {
  const serialization = validateExecutorData(context);

  if (!serialization.valid) {
    return serialization;
  }

  if (!hasExactKeys(context, CONTEXT_KEYS)) {
    return failure(
      CODE.INVALID_CONTEXT,
      "context",
      "Invalid executor context structure.",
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

  for (const field of ["cancelledRequestIds", "completedRequestIds"]) {
    collector.append(
      validateIdentifierList(
        context[field],

        LIMITS.maximumQueuedRequests,

        `context.${field}`,
      ),
    );
  }

  if (context.transactionActive !== false) {
    collector.add(
      CODE.RESTRICTED_CAPABILITY,
      "context.transactionActive",
      "Active transactions are unsupported.",
    );
  }

  if (
    !Array.isArray(context.activeRequests) ||
    context.activeRequests.length > LIMITS.maximumQueuedRequests
  ) {
    collector.add(
      CODE.RESOURCE_LIMIT,
      "context.activeRequests",
      "Active request budget exceeded.",
    );

    return createReport(collector);
  }

  const requestIds = new Set();

  const workspaceIds = new Set();

  for (const entry of context.activeRequests) {
    if (
      !hasExactKeys(entry, ["requestId", "workspaceId"]) ||
      !isIdentifier(entry.requestId) ||
      !isIdentifier(entry.workspaceId)
    ) {
      collector.add(
        CODE.INVALID_CONTEXT,
        "context.activeRequests",
        "Invalid active request descriptor.",
      );

      continue;
    }

    if (requestIds.has(entry.requestId)) {
      collector.add(
        CODE.DUPLICATE_REQUEST,
        "context.activeRequests",
        "Duplicate active request identifier.",
      );
    }

    if (workspaceIds.has(entry.workspaceId)) {
      collector.add(
        CODE.CONCURRENT_REQUEST,
        "context.activeRequests",
        "Multiple active requests target the same workspace.",
      );
    }

    requestIds.add(entry.requestId);

    workspaceIds.add(entry.workspaceId);
  }

  return createReport(collector, {
    activeRequestCount: context.activeRequests.length,

    actualLockAcquired: false,

    concurrencyEnforcementEnabled: false,
  });
}

// ============================================================
// 22. CANCELLATION VALIDATION
// ============================================================

export function validateExecutorCancellation(request, context) {
  const collector = createCollector();

  collector.append(validateExecutorRequest(request));

  collector.append(validateExecutorContext(context));

  if (!collector.valid) {
    return createReport(collector);
  }

  if (context.cancelledRequestIds.includes(request.requestId)) {
    collector.add(
      CODE.CANCELLED,
      "request.requestId",
      "Preview request has been cancelled.",
    );
  }

  return createReport(collector, {
    cancelled: context.cancelledRequestIds.includes(request.requestId),
  });
}

// ============================================================
// 23. TIMEOUT CONTRACT
// ============================================================
//
// Time is caller-supplied for deterministic
// evaluation.
//
// This does not interrupt running JavaScript.
// ============================================================

export function validateExecutorTimeout(request, context) {
  const collector = createCollector();

  collector.append(validateExecutorRequest(request));

  collector.append(validateExecutorContext(context));

  if (!collector.valid) {
    return createReport(collector);
  }

  const elapsedMs = context.observedAtMs - request.requestedAtMs;

  if (elapsedMs < 0) {
    collector.add(
      CODE.INVALID_TIMEOUT,
      "context.observedAtMs",
      "Observation precedes request creation.",
    );
  }

  const timedOut = context.observedAtMs >= request.deadlineAtMs;

  if (timedOut) {
    collector.add(
      CODE.TIMED_OUT,
      "request.deadlineAtMs",
      "Preview request deadline has expired.",
    );
  }

  return createReport(collector, {
    elapsedMs,

    remainingMs: Math.max(
      0,

      request.deadlineAtMs - context.observedAtMs,
    ),

    timedOut,

    timerScheduled: false,

    hardTimeoutEnforced: false,
  });
}

// ============================================================
// 24. CONCURRENCY CONTRACT
// ============================================================

export function validateExecutorConcurrency(request, context) {
  const collector = createCollector();

  collector.append(validateExecutorRequest(request));

  collector.append(validateExecutorContext(context));

  if (!collector.valid) {
    return createReport(collector);
  }

  if (context.completedRequestIds.includes(request.requestId)) {
    collector.add(
      CODE.DUPLICATE_REQUEST,
      "request.requestId",
      "Request identifier has already completed.",
    );
  }

  for (const active of context.activeRequests) {
    if (active.requestId === request.requestId) {
      collector.add(
        CODE.DUPLICATE_REQUEST,
        "context.activeRequests",
        "Request identifier is already active.",
      );
    }

    if (active.workspaceId === request.workspaceId) {
      collector.add(
        CODE.WORKSPACE_BUSY,
        "context.activeRequests",
        "Another request is active for this workspace.",
      );
    }
  }

  return createReport(collector, {
    actualLockAcquired: false,

    requestReservationCreated: false,
  });
}

// ============================================================
// 25. RESOURCE BUDGET
// ============================================================

export function validateExecutorBudget({
  providers = 0,

  queuedRequests = 0,

  batchRequests = 0,

  affectedObjects = 0,

  workspaceObjects = 0,

  evaluationPasses = 0,

  payloadBytes = 0,
} = {}) {
  const collector = createCollector();

  const resources = [
    ["providers", providers, LIMITS.maximumProviders],

    ["queuedRequests", queuedRequests, LIMITS.maximumQueuedRequests],

    ["batchRequests", batchRequests, LIMITS.maximumBatchRequests],

    ["affectedObjects", affectedObjects, LIMITS.maximumAffectedObjects],

    ["workspaceObjects", workspaceObjects, LIMITS.maximumWorkspaceObjects],

    ["evaluationPasses", evaluationPasses, LIMITS.maximumEvaluationPasses],

    ["payloadBytes", payloadBytes, LIMITS.maximumPayloadBytes],
  ];

  for (const [path, count, maximum] of resources) {
    if (!Number.isSafeInteger(count) || count < 0 || count > maximum) {
      collector.add(
        CODE.RESOURCE_LIMIT,
        path,
        "Executor resource budget exceeded.",
      );
    }
  }

  return createReport(collector);
}

// ============================================================
// 26. CENTRALIZED PREFLIGHT VALIDATION
// ============================================================

export function validateExecutorPreflight(request, snapshot, context) {
  const collector = createCollector();

  collector.append(inspectExecutorRestrictions());

  collector.append(validateExecutorRequest(request));

  collector.append(validateExecutorWorkspaceSnapshot(snapshot));

  collector.append(validateExecutorContext(context));

  if (!collector.valid) {
    return createReport(collector);
  }

  collector.append(validateExecutorCancellation(request, context));

  collector.append(validateExecutorTimeout(request, context));

  collector.append(validateExecutorConcurrency(request, context));

  collector.append(validateExecutorSnapshotFreshness(request, snapshot));

  if (!collector.valid) {
    return createReport(collector);
  }

  const route = resolveExecutorCommandRoute(request.descriptor.type);

  collector.append(route);

  if (!collector.valid) {
    return createReport(collector);
  }

  if (
    route.providerId !== request.providerId ||
    route.providerVersion !== request.providerVersion
  ) {
    collector.add(
      CODE.INVALID_PROVIDER,
      "request.providerId",
      "Provider identity or version changed.",
    );

    return createReport(collector);
  }

  const provider = resolveBuiltInProvider(request.descriptor.type);

  try {
    const source = immutableData(snapshot);

    const descriptor = immutableData(request.descriptor);

    collector.append(
      provider.validateDescriptor(descriptor),
      "provider.descriptor",
    );

    collector.append(provider.validateSnapshot(source), "provider.snapshot");

    if (collector.valid) {
      collector.append(
        provider.validateEligibility(descriptor, source),
        "provider.eligibility",
      );
    }
  } catch {
    collector.add(
      CODE.PROVIDER_FAILED,
      "provider",
      "Provider preflight validation failed.",
    );
  }

  return createReport(collector, {
    providerId: route.providerId,

    providerVersion: route.providerVersion,

    preflightPassed: collector.valid,
  });
}

// ============================================================
// 27. DISABLED TRANSACTION FOUNDATION
// ============================================================

export function createExecutorTransactionMetadata(requestId = null) {
  return deepFreeze({
    requestId,

    transactionId: null,

    atomicProposalRequired: true,

    transactionEnabled: false,

    transactionStarted: false,

    transactionCommitted: false,

    rollbackEnabled: false,

    rollbackRequired: false,

    rollbackPerformed: false,

    rollbackOperations: [],

    nestedTransactionsEnabled: false,
  });
}

// ============================================================
// 28. DISABLED HISTORY FOUNDATION
// ============================================================

export function createExecutorHistoryMetadata(requestId = null) {
  return deepFreeze({
    requestId,

    historyEntryId: null,

    recordable: false,

    recorded: false,

    undoEnabled: false,

    redoEnabled: false,

    undoOperations: [],

    redoOperations: [],

    persistenceEnabled: false,
  });
}

// ============================================================
// 29. DETERMINISTIC EXECUTION PLAN
// ============================================================

function buildExecutionPlan(request) {
  return {
    contractVersion: COMMAND_EXECUTOR_CONTRACT_VERSION,

    requestId: request.requestId,

    commandId: request.descriptor.id,

    commandType: request.descriptor.type,

    workspaceId: request.workspaceId,

    expectedWorkspaceRevision: request.expectedWorkspaceRevision,

    providerId: request.providerId,

    providerVersion: request.providerVersion,

    deadlineAtMs: request.deadlineAtMs,

    mode: COMMAND_EXECUTOR_MODE,

    steps: [
      "validate-request",

      "validate-restrictions",

      "validate-context",

      "validate-snapshot-freshness",

      "resolve-provider",

      "validate-provider-eligibility",

      "build-provider-request",

      "evaluate-preview-proposal",

      "validate-atomic-proposal",

      "return-immutable-result",
    ],

    maximumProposalEvaluations: LIMITS.maximumEvaluationPasses,

    atomic: true,

    executionEnabled: false,

    commitEnabled: false,

    workspaceMutationEnabled: false,

    transaction: createExecutorTransactionMetadata(request.requestId),

    history: createExecutorHistoryMetadata(request.requestId),
  };
}

export function createExecutorExecutionPlan({
  request,

  snapshot,

  context,
}) {
  requireValid(
    validateExecutorPreflight(request, snapshot, context),
    "Executor preflight failed.",
  );

  const plan = buildExecutionPlan(request);

  requireValid(
    validateExecutorData(plan),
    "Execution plan exceeds its data budget.",
  );

  return immutableData(plan);
}

export function tryCreateExecutorExecutionPlan(input) {
  return safeFactory(createExecutorExecutionPlan, input);
}

export function validateExecutorExecutionPlan(
  plan,

  request,

  snapshot,

  context,
) {
  const serialization = validateExecutorData(plan);

  if (!serialization.valid) {
    return serialization;
  }

  const preflight = validateExecutorPreflight(request, snapshot, context);

  if (!preflight.valid) {
    return preflight;
  }

  if (!sameData(plan, buildExecutionPlan(request))) {
    return failure(
      CODE.INVALID_PLAN,
      "plan",
      "Execution plan differs from its deterministic source.",
    );
  }

  return createReport(createCollector(), {
    planVerified: true,

    atomic: true,
  });
}

// ============================================================
// 30. ATOMIC PROVIDER PROPOSAL VALIDATION
// ============================================================

function validateProposalEnvelope(proposal, request) {
  const serialization = validateExecutorData(proposal);

  if (!serialization.valid) {
    return serialization;
  }

  if (
    !isPlainObject(proposal) ||
    proposal.valid !== true ||
    proposal.atomic !== true ||
    proposal.status !== "ready" ||
    !Array.isArray(proposal.proposals)
  ) {
    return failure(
      CODE.NON_ATOMIC_PROPOSAL,
      "proposal",
      "Provider did not return a valid atomic preview proposal.",
    );
  }

  const collector = createCollector();

  if (
    proposal.requestId !== request.requestId ||
    proposal.commandId !== request.descriptor.id ||
    proposal.commandType !== request.descriptor.type ||
    proposal.workspaceId !== request.workspaceId ||
    proposal.expectedWorkspaceRevision !== request.expectedWorkspaceRevision
  ) {
    collector.add(
      CODE.INVALID_PROPOSAL,
      "proposal",
      "Provider proposal identity mismatch.",
    );
  }

  for (const field of [
    "committed",

    "executionEnabled",

    "materializationEnabled",

    "workspaceMutated",

    "geometryGenerated",

    "persistenceEnabled",
  ]) {
    if (proposal[field] !== false) {
      collector.add(
        CODE.RESTRICTED_CAPABILITY,
        `proposal.${field}`,
        "Provider proposal contains an active capability.",
      );
    }
  }

  if (
    proposal.proposalCount !== proposal.proposals.length ||
    proposal.affectedObjectCount !== proposal.proposals.length
  ) {
    collector.add(
      CODE.INVALID_PROPOSAL,
      "proposal.proposalCount",
      "Provider proposal count mismatch.",
    );
  }

  if (
    !Number.isSafeInteger(proposal.changedObjectCount) ||
    proposal.changedObjectCount < 0 ||
    proposal.changedObjectCount > proposal.proposals.length
  ) {
    collector.add(
      CODE.INVALID_PROPOSAL,
      "proposal.changedObjectCount",
      "Invalid changed object count.",
    );
  }

  collector.append(
    validateExecutorBudget({
      affectedObjects: proposal.proposals.length,

      payloadBytes: getByteLength(proposal),
    }),
  );

  const objectIds = new Set();

  let changedCount = 0;

  for (const item of proposal.proposals) {
    if (
      !isPlainObject(item) ||
      !isIdentifier(item.objectId) ||
      typeof item.changed !== "boolean"
    ) {
      collector.add(
        CODE.INVALID_PROPOSAL,
        "proposal.proposals",
        "Invalid individual object proposal.",
      );

      continue;
    }

    if (objectIds.has(item.objectId)) {
      collector.add(
        CODE.DUPLICATE_OBJECT,
        "proposal.proposals",
        "Duplicate proposed object identifier.",
      );
    }

    objectIds.add(item.objectId);

    if (item.changed) {
      changedCount += 1;
    }

    if (
      item.committed !== false ||
      item.executionEnabled !== false ||
      item.materializationEnabled !== false ||
      item.geometryGenerated !== false
    ) {
      collector.add(
        CODE.RESTRICTED_CAPABILITY,
        "proposal.proposals",
        "Individual proposal violates preview restrictions.",
      );
    }
  }

  if (changedCount !== proposal.changedObjectCount) {
    collector.add(
      CODE.INVALID_PROPOSAL,
      "proposal.changedObjectCount",
      "Changed object count does not match individual proposals.",
    );
  }

  if (
    !isPlainObject(proposal.history) ||
    proposal.history.recordable !== false ||
    proposal.history.undoEnabled !== false ||
    proposal.history.redoEnabled !== false ||
    !Array.isArray(proposal.history.undoOperations) ||
    proposal.history.undoOperations.length !== 0 ||
    !Array.isArray(proposal.history.redoOperations) ||
    proposal.history.redoOperations.length !== 0
  ) {
    collector.add(
      CODE.RESTRICTED_CAPABILITY,
      "proposal.history",
      "Provider history must remain disabled.",
    );
  }

  return createReport(collector, {
    proposalCount: proposal.proposals.length,

    atomic: collector.valid,
  });
}

export function validateExecutorAtomicProposal({
  proposal,

  request,

  providerRequest,

  snapshot,
}) {
  const collector = createCollector();

  collector.append(validateExecutorRequest(request));

  collector.append(validateExecutorSnapshotFreshness(request, snapshot));

  collector.append(validateExecutorData(providerRequest));

  if (!collector.valid) {
    return createReport(collector);
  }

  collector.append(validateProposalEnvelope(proposal, request));

  if (!collector.valid) {
    return createReport(collector);
  }

  const provider = resolveBuiltInProvider(request.descriptor.type);

  if (
    !provider ||
    provider.manifest.id !== request.providerId ||
    provider.manifest.version !== request.providerVersion
  ) {
    collector.add(
      CODE.INVALID_PROVIDER,
      "provider",
      "Proposal provider identity mismatch.",
    );

    return createReport(collector);
  }

  try {
    const expectedProviderRequest = provider.createRequest({
      requestId: request.requestId,

      descriptor: immutableData(request.descriptor),

      snapshot: immutableData(snapshot),
    });

    if (!sameData(providerRequest, expectedProviderRequest)) {
      collector.add(
        CODE.INVALID_REQUEST,
        "providerRequest",
        "Provider request does not match its executor source.",
      );

      return createReport(collector);
    }

    collector.append(
      provider.validateProposal(
        immutableData(proposal),

        immutableData(providerRequest),

        immutableData(snapshot),
      ),
      "provider.proposal",
    );
  } catch {
    collector.add(
      CODE.PROVIDER_FAILED,
      "provider",
      "Atomic provider proposal validation failed.",
    );
  }

  return createReport(collector, {
    atomicProposalVerified: collector.valid,

    executionAuthorized: false,

    committed: false,
  });
}

// ============================================================
// 31. RESULT STATUS RESOLUTION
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

  if (
    codes.has(CODE.RESTRICTED_CAPABILITY) ||
    codes.has(CODE.UNSUPPORTED_COMMAND) ||
    codes.has(CODE.PROVIDER_UNAVAILABLE) ||
    codes.has(CODE.PROVIDER_UNVERIFIED) ||
    codes.has(CODE.EXECUTION_DISABLED) ||
    codes.has(CODE.WORKSPACE_BUSY) ||
    codes.has(CODE.CONCURRENT_REQUEST) ||
    codes.has(CODE.INTEGRATION_UNVERIFIED)
  ) {
    return STATUS.BLOCKED;
  }

  if (codes.has(CODE.PROVIDER_FAILED)) {
    return STATUS.FAILED;
  }

  return STATUS.INVALID;
}

// ============================================================
// 32. IMMUTABLE EXECUTOR RESULT
// ============================================================

function buildResult({
  request = null,

  status,

  lifecycle,

  plan = null,

  proposal = null,

  issues = [],

  evaluated = false,
}) {
  const valid = status === STATUS.READY;

  const requestId = isIdentifier(request?.requestId) ? request.requestId : null;

  const commandId = isIdentifier(request?.descriptor?.id)
    ? request.descriptor.id
    : null;

  return {
    version: COMMAND_EXECUTOR_VERSION,

    contractVersion: COMMAND_EXECUTOR_CONTRACT_VERSION,

    mode: COMMAND_EXECUTOR_MODE,

    requestId,

    commandId,

    commandType:
      typeof request?.descriptor?.type === "string"
        ? request.descriptor.type
        : null,

    workspaceId: isIdentifier(request?.workspaceId)
      ? request.workspaceId
      : null,

    expectedWorkspaceRevision: isRevision(request?.expectedWorkspaceRevision)
      ? request.expectedWorkspaceRevision
      : null,

    providerId: isIdentifier(request?.providerId) ? request.providerId : null,

    status,

    valid,

    atomic: true,

    lifecycle,

    plan: valid ? plan : null,

    proposal: valid ? proposal : null,

    proposalCount: valid ? proposal.proposalCount : 0,

    affectedObjectCount: valid ? proposal.affectedObjectCount : 0,

    changedObjectCount: valid ? proposal.changedObjectCount : 0,

    evaluationCount: evaluated ? 1 : 0,

    issues,

    transaction: createExecutorTransactionMetadata(requestId),

    history: createExecutorHistoryMetadata(requestId),

    executionEnabled: false,

    commitEnabled: false,

    committed: false,

    workspaceMutated: false,

    geometryGenerated: false,

    workerInvoked: false,

    constraintsSolved: false,

    snappingExecuted: false,

    persistenceEnabled: false,
  };
}

function createFailedResult(
  request,

  report,

  lifecycle = [STATUS.IDLE, STATUS.VALIDATING],

  evaluated = false,
) {
  let status = resolveFailureStatus(report);

  const previous = lifecycle[lifecycle.length - 1];

  if (!canTransitionExecutorStatus(previous, status)) {
    status = STATUS.FAILED;
  }

  const result = buildResult({
    request,

    status,

    lifecycle: [...lifecycle, status],

    issues: report.issues?.length
      ? report.issues
      : [
          createExecutorIssue(
            CODE.INVALID_DATA,
            "result",
            "Preview evaluation failed.",
          ),
        ],

    evaluated,
  });

  // Invalid caller-controlled data must not
  // cause an oversized failure result.
  const validation = validateExecutorData(result);

  if (!validation.valid) {
    return immutableData(
      buildResult({
        status: STATUS.FAILED,

        lifecycle: [STATUS.IDLE, STATUS.VALIDATING, STATUS.FAILED],

        issues: [
          createExecutorIssue(
            CODE.RESOURCE_LIMIT,
            "result",
            "Failure result exceeded its data budget.",
          ),
        ],

        evaluated,
      }),
    );
  }

  return immutableData(result);
}

// ============================================================
// 33. PURE PREVIEW EVALUATION
// ============================================================
//
// This is the only evaluation entry point.
//
// It never dispatches an active CAD command,
// writes Zustand state or commits a proposal.
// ============================================================

export function evaluateExecutorPreview({
  request,

  snapshot,

  context,
} = {}) {
  const lifecycle = [STATUS.IDLE, STATUS.VALIDATING];

  let safeRequest = null;

  let evaluated = false;

  try {
    const requestReport = validateExecutorRequest(request);

    if (!requestReport.valid) {
      return createFailedResult(null, requestReport, lifecycle);
    }

    safeRequest = immutableData(request);

    const sourceReport = validateExecutorWorkspaceSnapshot(snapshot);

    if (!sourceReport.valid) {
      return createFailedResult(safeRequest, sourceReport, lifecycle);
    }

    const contextReport = validateExecutorContext(context);

    if (!contextReport.valid) {
      return createFailedResult(safeRequest, contextReport, lifecycle);
    }

    const source = immutableData(snapshot);

    const observation = immutableData(context);

    const preflight = validateExecutorPreflight(
      safeRequest,
      source,
      observation,
    );

    if (!preflight.valid) {
      return createFailedResult(safeRequest, preflight, lifecycle);
    }

    const plan = immutableData(buildExecutionPlan(safeRequest));

    lifecycle.push(STATUS.PLANNED);

    const budget = validateExecutorBudget({
      providers: BUILT_IN_PROVIDERS.length,

      workspaceObjects: source.objects.length,

      evaluationPasses: 1,

      payloadBytes: getByteLength(plan),
    });

    if (!budget.valid) {
      return createFailedResult(safeRequest, budget, lifecycle);
    }

    const provider = resolveBuiltInProvider(safeRequest.descriptor.type);

    if (!provider) {
      return createFailedResult(
        safeRequest,

        failure(
          CODE.PROVIDER_UNAVAILABLE,
          "provider",
          "Preview provider is unavailable.",
        ),

        lifecycle,
      );
    }

    lifecycle.push(STATUS.EVALUATING);

    const providerRequest = provider.createRequest({
      requestId: safeRequest.requestId,

      descriptor: safeRequest.descriptor,

      snapshot: source,
    });

    const providerRequestReport = validateExecutorData(providerRequest);

    if (!providerRequestReport.valid) {
      return createFailedResult(
        safeRequest,

        providerRequestReport,

        lifecycle,
      );
    }

    evaluated = true;

    const proposal = provider.createProposal(
      immutableData(providerRequest),

      source,
    );

    const proposalReport = validateExecutorAtomicProposal({
      proposal,

      request: safeRequest,

      providerRequest,

      snapshot: source,
    });

    if (!proposalReport.valid) {
      return createFailedResult(
        safeRequest,

        proposalReport,

        lifecycle,

        evaluated,
      );
    }

    const result = buildResult({
      request: safeRequest,

      status: STATUS.READY,

      lifecycle: [...lifecycle, STATUS.READY],

      plan,

      proposal,

      evaluated,
    });

    const resultReport = validateExecutorData(result);

    if (!resultReport.valid) {
      return createFailedResult(
        safeRequest,

        resultReport,

        lifecycle,

        evaluated,
      );
    }

    return immutableData(result);
  } catch {
    return createFailedResult(
      safeRequest,

      failure(
        CODE.PROVIDER_FAILED,
        "evaluation",
        "Preview evaluation failed safely.",
      ),

      lifecycle,

      evaluated,
    );
  }
}

// ============================================================
// 34. RESULT VALIDATION
// ============================================================
//
// Deterministic reevaluation is used to detect
// modified or forged result contents.
//
// Reevaluation is pure and does not commit.
// ============================================================

export function validateExecutorResult(
  result,

  {
    request,

    snapshot,

    context,
  },
) {
  const serialization = validateExecutorData(result);

  if (!serialization.valid) {
    return serialization;
  }

  if (!isPlainObject(result)) {
    return failure(
      CODE.INVALID_RESULT,
      "result",
      "Invalid executor result structure.",
    );
  }

  const collector = createCollector();

  collector.append(validateExecutorLifecycle(result.lifecycle));

  if (
    !isExecutorTerminalStatus(result.status) ||
    result.lifecycle?.[result.lifecycle.length - 1] !== result.status
  ) {
    collector.add(
      CODE.INVALID_RESULT,
      "result.status",
      "Result status and lifecycle mismatch.",
    );
  }

  if (result.valid !== (result.status === STATUS.READY)) {
    collector.add(
      CODE.INVALID_RESULT,
      "result.valid",
      "Result validity and status mismatch.",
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
        `result.${field}`,
        "Executor result contains an active capability.",
      );
    }
  }

  if (
    result.valid === false &&
    (result.proposal !== null ||
      result.proposalCount !== 0 ||
      result.affectedObjectCount !== 0 ||
      result.changedObjectCount !== 0)
  ) {
    collector.add(
      CODE.NON_ATOMIC_PROPOSAL,
      "result",
      "Failed result must not contain partial proposals.",
    );
  }

  if (!collector.valid) {
    return createReport(collector);
  }

  const expected = evaluateExecutorPreview({
    request,

    snapshot,

    context,
  });

  if (!sameData(result, expected)) {
    collector.add(
      CODE.INVALID_RESULT,
      "result",
      "Executor result differs from deterministic reevaluation.",
    );
  }

  return createReport(collector, {
    resultVerified: collector.valid,

    previewReady: collector.valid && result.status === STATUS.READY,
  });
}

// ============================================================
// 35. SUPPLIED BATCH VALIDATION
// ============================================================
//
// Batch validation does not execute a batch.
//
// Multiple requests targeting one workspace
// are rejected because sequential revision
// simulation belongs to the transaction layer.
// ============================================================

export function validateExecutorRequestBatch(requests) {
  const serialization = validateExecutorData(requests);

  if (!serialization.valid) {
    return serialization;
  }

  if (
    !Array.isArray(requests) ||
    requests.length === 0 ||
    requests.length > LIMITS.maximumBatchRequests
  ) {
    return failure(
      CODE.RESOURCE_LIMIT,
      "requests",
      "Invalid executor request batch size.",
    );
  }

  const collector = createCollector();

  const requestIds = new Set();

  const commandIds = new Set();

  const workspaceIds = new Set();

  for (const request of requests) {
    const report = validateExecutorRequest(request);

    collector.append(report);

    if (!report.valid) {
      continue;
    }

    if (requestIds.has(request.requestId)) {
      collector.add(
        CODE.DUPLICATE_REQUEST,
        "requests",
        "Duplicate request identifier in supplied batch.",
      );
    }

    requestIds.add(request.requestId);

    if (commandIds.has(request.descriptor.id)) {
      collector.add(
        CODE.DUPLICATE_COMMAND,
        "requests",
        "Duplicate command identifier in supplied batch.",
      );
    }

    commandIds.add(request.descriptor.id);

    if (workspaceIds.has(request.workspaceId)) {
      collector.add(
        CODE.CONCURRENT_REQUEST,
        "requests",
        "Multiple batch requests target the same workspace.",
      );
    }

    workspaceIds.add(request.workspaceId);
  }

  return createReport(collector, {
    requestCount: requests.length,

    uniqueRequestCount: requestIds.size,

    uniqueCommandCount: commandIds.size,

    workspaceCount: workspaceIds.size,

    batchExecutionEnabled: false,

    transactionEnabled: false,
  });
}

// ============================================================
// 36. BATCH PLAN DESCRIPTOR
// ============================================================

export function createExecutorBatchPlan(requests) {
  requireValid(
    validateExecutorRequestBatch(requests),
    "Invalid executor request batch.",
  );

  const plan = {
    contractVersion: COMMAND_EXECUTOR_CONTRACT_VERSION,

    mode: COMMAND_EXECUTOR_MODE,

    requestCount: requests.length,

    entries: requests.map((request, index) => ({
      order: index,

      requestId: request.requestId,

      commandId: request.descriptor.id,

      commandType: request.descriptor.type,

      workspaceId: request.workspaceId,

      expectedWorkspaceRevision: request.expectedWorkspaceRevision,

      providerId: request.providerId,

      providerVersion: request.providerVersion,

      deadlineAtMs: request.deadlineAtMs,
    })),

    atomicExecutionEnabled: false,

    transactionEnabled: false,

    executionEnabled: false,

    commitEnabled: false,

    workspaceMutationEnabled: false,

    requiresIndividualPreflight: true,
  };

  requireValid(validateExecutorData(plan), "Invalid executor batch plan.");

  return immutableData(plan);
}

export function validateExecutorBatchPlan(
  plan,

  requests,
) {
  const serialization = validateExecutorData(plan);

  if (!serialization.valid) {
    return serialization;
  }

  const validation = validateExecutorRequestBatch(requests);

  if (!validation.valid) {
    return validation;
  }

  try {
    if (!sameData(plan, createExecutorBatchPlan(requests))) {
      return failure(
        CODE.INVALID_PLAN,
        "batchPlan",
        "Batch plan differs from its deterministic source.",
      );
    }

    return createReport(createCollector(), {
      planVerified: true,

      batchExecutionEnabled: false,
    });
  } catch {
    return failure(
      CODE.INVALID_PLAN,
      "batchPlan",
      "Batch plan validation failed.",
    );
  }
}

// ============================================================
// 37. ACTIVE EXECUTION BLOCKERS
// ============================================================

export function isCommandExecutorEnabled() {
  return false;
}

export function isCommandCommitEnabled() {
  return false;
}

export function getCommandExecutorStatus() {
  return deepFreeze({
    mode: COMMAND_EXECUTOR_MODE,

    previewEvaluationSupported: true,

    requestValidationSupported: true,

    planCreationSupported: true,

    atomicProposalValidationSupported: true,

    executionEnabled: false,

    registrationEnabled: false,

    commitEnabled: false,

    transactionEnabled: false,

    rollbackEnabled: false,

    undoEnabled: false,

    redoEnabled: false,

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

export function executeCommand() {
  return createFailedResult(
    null,

    failure(
      CODE.EXECUTION_DISABLED,
      "execution",
      "Active CAD command execution is disabled.",
    ),
  );
}

export function commitCommandProposal() {
  return createFailedResult(
    null,

    failure(
      CODE.EXECUTION_DISABLED,
      "commit",
      "Command proposal commit is disabled.",
    ),
  );
}

export function executeCommandBatch() {
  return createFailedResult(
    null,

    failure(
      CODE.EXECUTION_DISABLED,
      "batch",
      "Active command batch execution is disabled.",
    ),
  );
}

export function rollbackCommandExecution() {
  return createFailedResult(
    null,

    failure(
      CODE.EXECUTION_DISABLED,
      "rollback",
      "Command rollback execution is disabled.",
    ),
  );
}

// ============================================================
// 38. PROVIDER INTEGRATION DIAGNOSTICS
// ============================================================

export function getExecutorProviderCoverage() {
  const types = [
    ...new Set([
      ...sharedCommandIds,

      ...commandTypeIds,

      ...OBJECT_COMMAND_SUPPORTED_TYPES,
    ]),
  ].sort(compareText);

  return immutableData(
    types.map((type) => {
      const compatibility = inspectExecutorCommandIdentifier(type);

      const route = resolveExecutorCommandRoute(type);

      return {
        type,

        family: compatibility.family,

        knownToConstants: compatibility.knownToConstants,

        knownToCommandTypes: compatibility.knownToCommandTypes,

        identifierAligned: compatibility.fullyAligned,

        providerAvailable: route.valid,

        providerId: route.providerId,

        status: route.valid ? "preview-provider-available" : "blocked",

        executionEnabled: false,
      };
    }),
  );
}

export function validateCommandExecutorCompatibility() {
  const collector = createCollector();

  for (const [key, expected] of Object.entries(EXECUTOR_COORDINATES)) {
    if (BASIC_TOOLS_COORDINATES[key] !== expected) {
      collector.add(
        CODE.INVALID_SNAPSHOT,
        `coordinates.${key}`,
        "Shared coordinate contract mismatch.",
      );
    }

    if (OBJECT_COMMAND_COORDINATES[key] !== expected) {
      collector.add(
        CODE.INVALID_SNAPSHOT,
        `objectCommands.${key}`,
        "Object provider coordinate mismatch.",
      );
    }
  }

  collector.append(
    validateExecutorProviderCollection(getExecutorProviderManifests()),
  );

  for (const provider of BUILT_IN_PROVIDERS) {
    collector.append(validateExecutorProviderContract(provider));
  }

  collector.append(inspectExecutorRestrictions());

  const coverage = getExecutorProviderCoverage();

  const unresolvedIdentifiers = coverage
    .filter((entry) => !entry.identifierAligned)
    .map((entry) => entry.type);

  for (const type of unresolvedIdentifiers) {
    collector.add(
      CODE.UNRESOLVED_COMMAND_ALIAS,
      `commands.${type}`,
      "Shared command identifier alignment remains unresolved.",
    );
  }

  const dependencies = [
    {
      module: "commandTypes.js",

      available: Object.keys(commandTypes).length > 0,
    },

    {
      module: "commandRegistry.js",

      available: Object.keys(commandRegistry).length > 0,
    },

    {
      module: "commandValidation.js",

      available: Object.keys(commandValidation).length > 0,
    },

    {
      module: "objectCommands.js",

      available: validateExecutorProviderContract(OBJECT_PROVIDER).valid,
    },
  ];

  for (const entry of dependencies) {
    if (!entry.available) {
      collector.add(
        CODE.INTEGRATION_UNVERIFIED,
        entry.module,
        "Required dependency contract is unavailable.",
      );
    }
  }

  return createReport(collector, {
    dependencies,

    coverage,

    unresolvedIdentifiers,

    availableProviderCount: BUILT_IN_PROVIDERS.length,

    activeRegistryIntegrationVerified: false,

    commandValidationIntegrationVerified: false,

    workspaceStoreIntegrationVerified: false,

    transformProvidersVerified: false,

    arrayProvidersVerified: false,

    duplicateProviderVerified: false,

    deleteProviderVerified: false,

    sketchProvidersVerified: false,

    snappingIntegrationVerified: false,

    constraintIntegrationVerified: false,

    transactionIntegrationVerified: false,

    historyIntegrationVerified: false,

    runtimeVerified: false,
  });
}

// ============================================================
// 39. CENTRALIZED DIAGNOSTICS
// ============================================================

export function createCommandExecutorDiagnostics() {
  return deepFreeze({
    version: COMMAND_EXECUTOR_VERSION,

    phase: COMMAND_EXECUTOR_PHASE,

    mode: COMMAND_EXECUTOR_MODE,

    limits: LIMITS,

    policy: EXECUTOR_POLICY,

    coordinates: EXECUTOR_COORDINATES,

    lifecycle: EXECUTOR_STATUS_TRANSITIONS,

    providers: getExecutorProviderManifests(),

    providerCoverage: getExecutorProviderCoverage(),

    restrictions: inspectExecutorRestrictions(),

    compatibility: validateCommandExecutorCompatibility(),

    execution: getCommandExecutorStatus(),

    runtimeVerified: false,

    technicalAcceptancePassed: false,
  });
}

// ============================================================
// 40. ISOLATED FIXTURE FOUNDATION
// ============================================================

function fixtureSnapshot(overrides = {}) {
  return {
    workspaceId: "executor-workspace-1",

    revision: 1,

    ...OBJECT_COMMAND_COORDINATES,

    objects: [
      createObjectCommandObject({
        id: "object-1",

        name: "Ring Base",

        revision: 1,
      }),

      createObjectCommandObject({
        id: "object-2",

        name: "Gemstone Preview",

        revision: 1,
      }),
    ],

    selectedIds: ["object-1"],

    activeId: "object-1",

    referenceCoverage: "object-id-references-only",

    ...overrides,
  };
}

function fixtureDescriptor() {
  return createObjectRenameDescriptor({
    id: "rename-command-1",

    renames: [
      {
        objectId: "object-1",

        name: "Updated Ring Base",
      },
    ],
  });
}

function fixtureRequest(
  snapshot = fixtureSnapshot(),

  overrides = {},
) {
  return createExecutorRequest({
    requestId: "executor-request-1",

    descriptor: fixtureDescriptor(),

    snapshot,

    requestedAtMs: 1000,

    timeoutMs: 1000,

    ...overrides,
  });
}

function fixtureContext(overrides = {}) {
  return createExecutorContext({
    observedAtMs: 1100,

    ...overrides,
  });
}

function fixtureEvaluation() {
  const snapshot = fixtureSnapshot();

  const request = fixtureRequest(snapshot);

  const context = fixtureContext();

  return {
    request,

    snapshot,

    context,

    result: evaluateExecutorPreview({
      request,

      snapshot,

      context,
    }),
  };
}

// ============================================================
// 41. ISOLATED PURE-FUNCTION SELF-CHECKS
// ============================================================

export function runCommandExecutorSelfChecks() {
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

        message: error.message,
      });
    }
  }

  check(
    "Restricted capabilities remain disabled",
    () => inspectExecutorRestrictions().valid,
  );

  check("Active command execution disabled", () => !isCommandExecutorEnabled());

  check("Active commit disabled", () => !isCommandCommitEnabled());

  check("Valid lifecycle transition accepted", () =>
    canTransitionExecutorStatus(STATUS.IDLE, STATUS.VALIDATING),
  );

  check(
    "Invalid lifecycle transition rejected",
    () => !canTransitionExecutorStatus(STATUS.IDLE, STATUS.READY),
  );

  check(
    "Terminal lifecycle cannot restart",
    () => !canTransitionExecutorStatus(STATUS.READY, STATUS.EVALUATING),
  );

  check(
    "Unknown command rejected",
    () => !validateExecutorCommandIdentifier("unknown.command").valid,
  );

  check(
    "History command blocked",
    () => !validateExecutorCommandIdentifier("history.undo").valid,
  );

  check(
    "Unverified transform provider blocked",
    () => !resolveExecutorCommandRoute("transform.move").valid,
  );

  check(
    "Object rename provider available",
    () => resolveExecutorCommandRoute("object.rename").valid,
  );

  check(
    "Built-in provider contract accepted",
    () => validateExecutorProviderContract(OBJECT_PROVIDER).valid,
  );

  check("Duplicate provider rejected", () => {
    const manifest = OBJECT_PROVIDER.manifest;

    return !validateExecutorProviderCollection([manifest, manifest]).valid;
  });

  check(
    "Canonical snapshot accepted",
    () => validateExecutorWorkspaceSnapshot(fixtureSnapshot()).valid,
  );

  check("Duplicate snapshot object rejected", () => {
    const snapshot = fixtureSnapshot();

    return !validateExecutorWorkspaceSnapshot({
      ...snapshot,

      objects: [snapshot.objects[0], snapshot.objects[0]],
    }).valid;
  });

  check(
    "Invalid coordinate convention rejected",
    () =>
      !validateExecutorWorkspaceSnapshot(
        fixtureSnapshot({
          upAxis: "Z",
        }),
      ).valid,
  );

  check(
    "Stale selection rejected",
    () =>
      !validateExecutorWorkspaceSnapshot(
        fixtureSnapshot({
          selectedIds: ["missing-object"],
        }),
      ).valid,
  );

  check(
    "Executor request accepted",
    () => validateExecutorRequest(fixtureRequest()).valid,
  );

  check("Executor request deeply immutable", () => {
    const request = fixtureRequest();

    return (
      Object.isFrozen(request) &&
      Object.isFrozen(request.descriptor) &&
      Object.isFrozen(request.expectedObjectRevisions)
    );
  });

  check(
    "Active request execution flag rejected",
    () =>
      !validateExecutorRequest({
        ...fixtureRequest(),

        executionEnabled: true,
      }).valid,
  );

  check("Stale workspace revision rejected", () => {
    const snapshot = fixtureSnapshot();

    const request = fixtureRequest(snapshot);

    return !validateExecutorSnapshotFreshness(
      request,

      {
        ...snapshot,

        revision: 2,
      },
    ).valid;
  });

  check("Stale object revision rejected", () => {
    const snapshot = fixtureSnapshot();

    const request = fixtureRequest(snapshot);

    const modified = cloneData(snapshot);

    modified.objects[0].revision += 1;

    return !validateExecutorSnapshotFreshness(request, modified).valid;
  });

  check("Changed content without revision increment rejected", () => {
    const snapshot = fixtureSnapshot();

    const request = fixtureRequest(snapshot);

    const modified = cloneData(snapshot);

    modified.objects[0].name = "Unexpected Name";

    return !validateExecutorSnapshotFreshness(request, modified).valid;
  });

  check("Canonical token ignores object key order", () => {
    const snapshot = fixtureSnapshot();

    const reordered = Object.fromEntries(Object.entries(snapshot).reverse());

    return (
      createExecutorSnapshotToken(snapshot) ===
      createExecutorSnapshotToken(reordered)
    );
  });

  check("Cancellation detected", () => {
    const request = fixtureRequest();

    return !validateExecutorCancellation(
      request,

      fixtureContext({
        cancelledRequestIds: [request.requestId],
      }),
    ).valid;
  });

  check("Timeout detected at deadline", () => {
    const request = fixtureRequest();

    return !validateExecutorTimeout(
      request,

      fixtureContext({
        observedAtMs: request.deadlineAtMs,
      }),
    ).valid;
  });

  check(
    "Observation before request rejected",
    () =>
      !validateExecutorTimeout(
        fixtureRequest(),

        fixtureContext({
          observedAtMs: 999,
        }),
      ).valid,
  );

  check("Duplicate active request rejected", () => {
    const request = fixtureRequest();

    return !validateExecutorConcurrency(
      request,

      fixtureContext({
        activeRequests: [
          {
            requestId: request.requestId,

            workspaceId: request.workspaceId,
          },
        ],
      }),
    ).valid;
  });

  check("Busy workspace rejected", () => {
    const request = fixtureRequest();

    return !validateExecutorConcurrency(
      request,

      fixtureContext({
        activeRequests: [
          {
            requestId: "another-request",

            workspaceId: request.workspaceId,
          },
        ],
      }),
    ).valid;
  });

  check("Completed request identifier rejected", () => {
    const request = fixtureRequest();

    return !validateExecutorConcurrency(
      request,

      fixtureContext({
        completedRequestIds: [request.requestId],
      }),
    ).valid;
  });

  check(
    "Active transaction context rejected",
    () =>
      !validateExecutorContext({
        ...fixtureContext(),

        transactionActive: true,
      }).valid,
  );

  check(
    "Resource budget enforced",
    () =>
      !validateExecutorBudget({
        affectedObjects: LIMITS.maximumAffectedObjects + 1,
      }).valid,
  );

  check("Deterministic execution plan", () => {
    const snapshot = fixtureSnapshot();

    const request = fixtureRequest(snapshot);

    const context = fixtureContext();

    const input = {
      request,
      snapshot,
      context,
    };

    return sameData(
      createExecutorExecutionPlan(input),

      createExecutorExecutionPlan(input),
    );
  });

  check("Tampered execution plan rejected", () => {
    const snapshot = fixtureSnapshot();

    const request = fixtureRequest(snapshot);

    const context = fixtureContext();

    const plan = cloneData(
      createExecutorExecutionPlan({
        request,
        snapshot,
        context,
      }),
    );

    plan.commitEnabled = true;

    return !validateExecutorExecutionPlan(
      plan,

      request,

      snapshot,

      context,
    ).valid;
  });

  check("Object rename preview evaluates successfully", () => {
    const { result } = fixtureEvaluation();

    return (
      result.valid &&
      result.status === STATUS.READY &&
      result.proposal.proposals[0].after.name === "Updated Ring Base"
    );
  });

  check("Preview preserves source workspace", () => {
    const { snapshot, result } = fixtureEvaluation();

    return (
      result.valid &&
      snapshot.objects[0].name === "Ring Base" &&
      snapshot.revision === 1 &&
      result.workspaceMutated === false
    );
  });

  check("Preview result deeply immutable", () => {
    const { result } = fixtureEvaluation();

    return (
      result.valid &&
      Object.isFrozen(result) &&
      Object.isFrozen(result.proposal) &&
      Object.isFrozen(result.proposal.proposals[0].after)
    );
  });

  check("Executor result deterministically validated", () => {
    const input = fixtureEvaluation();

    return validateExecutorResult(
      input.result,

      input,
    ).valid;
  });

  check("Tampered result rejected", () => {
    const input = fixtureEvaluation();

    const result = cloneData(input.result);

    result.proposal.proposals[0].after.name = "Tampered Name";

    return !validateExecutorResult(
      result,

      input,
    ).valid;
  });

  check("Cancelled evaluation returns no proposals", () => {
    const snapshot = fixtureSnapshot();

    const request = fixtureRequest(snapshot);

    const result = evaluateExecutorPreview({
      request,

      snapshot,

      context: fixtureContext({
        cancelledRequestIds: [request.requestId],
      }),
    });

    return (
      !result.valid &&
      result.status === STATUS.CANCELLED &&
      result.proposal === null &&
      result.evaluationCount === 0
    );
  });

  check("Expired evaluation returns no proposals", () => {
    const snapshot = fixtureSnapshot();

    const request = fixtureRequest(snapshot);

    const result = evaluateExecutorPreview({
      request,

      snapshot,

      context: fixtureContext({
        observedAtMs: request.deadlineAtMs,
      }),
    });

    return (
      !result.valid &&
      result.status === STATUS.TIMED_OUT &&
      result.proposal === null
    );
  });

  check("Stale evaluation returns no proposals", () => {
    const snapshot = fixtureSnapshot();

    const request = fixtureRequest(snapshot);

    const result = evaluateExecutorPreview({
      request,

      snapshot: {
        ...snapshot,

        revision: 2,
      },

      context: fixtureContext(),
    });

    return (
      !result.valid &&
      result.status === STATUS.STALE &&
      result.proposal === null
    );
  });

  check("Duplicate batch request rejected", () => {
    const request = fixtureRequest();

    return !validateExecutorRequestBatch([request, request]).valid;
  });

  check("Same-workspace batch requests rejected", () => {
    const first = fixtureRequest();

    const second = fixtureRequest(
      fixtureSnapshot(),

      {
        requestId: "executor-request-2",
      },
    );

    return !validateExecutorRequestBatch([first, second]).valid;
  });

  check("Independent workspace batch plan accepted", () => {
    const first = fixtureRequest();

    const snapshot = fixtureSnapshot({
      workspaceId: "executor-workspace-2",
    });

    const second = fixtureRequest(
      snapshot,

      {
        requestId: "executor-request-2",

        descriptor: createObjectRenameDescriptor({
          id: "rename-command-2",

          renames: [
            {
              objectId: "object-1",

              name: "Second Ring",
            },
          ],
        }),
      },
    );

    const requests = [first, second];

    const plan = createExecutorBatchPlan(requests);

    return (
      plan.requestCount === 2 &&
      validateExecutorBatchPlan(plan, requests).valid &&
      plan.executionEnabled === false
    );
  });

  check("Transaction metadata remains disabled", () => {
    const { result } = fixtureEvaluation();

    return (
      result.valid &&
      result.transaction.transactionEnabled === false &&
      result.transaction.rollbackEnabled === false
    );
  });

  check("History metadata remains disabled", () => {
    const { result } = fixtureEvaluation();

    return (
      result.valid &&
      result.history.recordable === false &&
      result.history.undoEnabled === false &&
      result.history.redoEnabled === false
    );
  });

  check(
    "Active command execution returns blocked result",
    () => executeCommand().status === STATUS.BLOCKED,
  );

  check(
    "Commit returns blocked result",
    () => commitCommandProposal().status === STATUS.BLOCKED,
  );

  check(
    "Batch execution returns blocked result",
    () => executeCommandBatch().status === STATUS.BLOCKED,
  );

  check(
    "Rollback returns blocked result",
    () => rollbackCommandExecution().status === STATUS.BLOCKED,
  );

  const passed = checks.filter((entry) => entry.passed).length;

  const failed = checks.length - passed;

  return deepFreeze({
    version: COMMAND_EXECUTOR_VERSION,

    phase: COMMAND_EXECUTOR_PHASE,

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

    compatibility: validateCommandExecutorCompatibility(),

    isolatedChecksExecuted: true,

    runtimeVerified: false,

    actualWorkspaceIntegrationVerified: false,

    technicalAcceptancePassed: false,
  });
}

// ============================================================
// 42. DIAGNOSTIC REPORT HELPERS
// ============================================================

export function getCommandExecutorFailedChecks(report) {
  return immutableData(
    (report?.checks ?? []).filter((entry) => entry.passed === false),
  );
}

export function serializeCommandExecutorReport(report) {
  return JSON.stringify(report, null, 2);
}

export function printCommandExecutorReport(
  report = runCommandExecutorSelfChecks(),
) {
  console.table(report.checks ?? []);

  console.log(report.summary ?? report);

  return report;
}

// ============================================================
// 43. CENTRALIZED EXECUTOR SERVICE
// ============================================================

export const commandExecutorService = Object.freeze({
  version: COMMAND_EXECUTOR_VERSION,

  phase: COMMAND_EXECUTOR_PHASE,

  mode: COMMAND_EXECUTOR_MODE,

  statuses: STATUS,

  codes: CODE,

  limits: LIMITS,

  policy: EXECUTOR_POLICY,

  coordinates: EXECUTOR_COORDINATES,

  validateData: validateExecutorData,

  getCommandFamily: getExecutorCommandFamily,

  inspectCommandIdentifier: inspectExecutorCommandIdentifier,

  validateCommandIdentifier: validateExecutorCommandIdentifier,

  isStatus: isExecutorStatus,

  isTerminalStatus: isExecutorTerminalStatus,

  getAllowedTransitions: getExecutorAllowedTransitions,

  canTransition: canTransitionExecutorStatus,

  validateTransition: validateExecutorStatusTransition,

  validateLifecycle: validateExecutorLifecycle,

  validateSnapshot: validateExecutorWorkspaceSnapshot,

  createSnapshot: createExecutorWorkspaceSnapshot,

  createSnapshotToken: createExecutorSnapshotToken,

  validateSnapshotFreshness: validateExecutorSnapshotFreshness,

  createProviderManifest: createExecutorProviderManifest,

  validateProviderManifest: validateExecutorProviderManifest,

  validateProviderContract: validateExecutorProviderContract,

  validateProviderCollection: validateExecutorProviderCollection,

  getProviderManifests: getExecutorProviderManifests,

  getProviderCoverage: getExecutorProviderCoverage,

  resolveRoute: resolveExecutorCommandRoute,

  validateDescriptor: validateExecutorDescriptor,

  createRequest: createExecutorRequest,

  tryCreateRequest: tryCreateExecutorRequest,

  validateRequest: validateExecutorRequest,

  createContext: createExecutorContext,

  validateContext: validateExecutorContext,

  validateCancellation: validateExecutorCancellation,

  validateTimeout: validateExecutorTimeout,

  validateConcurrency: validateExecutorConcurrency,

  validateBudget: validateExecutorBudget,

  validatePreflight: validateExecutorPreflight,

  createExecutionPlan: createExecutorExecutionPlan,

  tryCreateExecutionPlan: tryCreateExecutorExecutionPlan,

  validateExecutionPlan: validateExecutorExecutionPlan,

  validateAtomicProposal: validateExecutorAtomicProposal,

  evaluatePreview: evaluateExecutorPreview,

  validateResult: validateExecutorResult,

  validateRequestBatch: validateExecutorRequestBatch,

  createBatchPlan: createExecutorBatchPlan,

  validateBatchPlan: validateExecutorBatchPlan,

  createTransactionMetadata: createExecutorTransactionMetadata,

  createHistoryMetadata: createExecutorHistoryMetadata,

  inspectRestrictions: inspectExecutorRestrictions,

  getExecutionStatus: getCommandExecutorStatus,

  execute: executeCommand,

  commit: commitCommandProposal,

  executeBatch: executeCommandBatch,

  rollback: rollbackCommandExecution,

  validateCompatibility: validateCommandExecutorCompatibility,

  diagnostics: createCommandExecutorDiagnostics,

  selfChecks: runCommandExecutorSelfChecks,

  getFailedChecks: getCommandExecutorFailedChecks,

  serializeReport: serializeCommandExecutorReport,

  printReport: printCommandExecutorReport,
});

export default commandExecutorService;

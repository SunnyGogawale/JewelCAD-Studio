/**
 * JewelCAD Studio
 *
 * Phase 5 — Basic CAD Tools
 * Step 5.7.3 — Command Diagnostics
 *
 * Read-only diagnostic foundation.
 *
 * Coordinate system:
 * - Right-handed
 * - Y-up
 * - Millimeters
 * - Radians
 *
 * This module must never execute commands, mutate
 * workspace state, commit proposals, execute transactions,
 * record history, perform undo/redo or generate geometry.
 */

import * as config from "../config/basicToolsConfig.js";
import * as constants from "../constants/basicToolsConstants.js";
import * as utils from "./basicToolsUtils.js";
import * as workspaceUtils from "./workspaceUtils.js";

import * as basicDiagnostics from "./basicToolsDiagnostics.js";
import * as sketchDiagnostics from "./sketchDiagnostics.js";

import * as commandTypes from "../commands/commandTypes.js";
import * as commandRegistry from "../commands/commandRegistry.js";
import * as commandValidation from "../commands/commandValidation.js";
import * as commandExecutor from "../commands/commandExecutor.js";
import * as commandTransaction from "../commands/commandTransaction.js";
import * as commandHistory from "../commands/commandHistory.js";

import * as objectCommands from "../commands/objects/objectCommands.js";
import * as duplicateCommand from "../commands/objects/duplicateCommand.js";
import * as deleteCommand from "../commands/objects/deleteCommand.js";

import * as moveCommand from "../commands/transforms/moveCommand.js";
import * as rotateCommand from "../commands/transforms/rotateCommand.js";
import * as scaleCommand from "../commands/transforms/scaleCommand.js";
import * as mirrorCommand from "../commands/transforms/mirrorCommand.js";

import * as rectangularArrayCommand from "../commands/arrays/rectangularArrayCommand.js";

import * as polarArrayCommand from "../commands/arrays/polarArrayCommand.js";

/* =========================================================
 * 01. MODULE METADATA
 * ======================================================= */

export const COMMAND_DIAGNOSTICS_VERSION = "1.0.0";

export const COMMAND_DIAGNOSTICS_PHASE = "5.7.3";

export const COMMAND_DIAGNOSTICS_CONTRACT_VERSION = 1;

export const COMMAND_DIAGNOSTICS_MODE = "read-only-preview";

export const COMMAND_DIAGNOSTICS_EXECUTION_ENABLED = false;

export const COMMAND_DIAGNOSTICS_MUTATION_ENABLED = false;

export const COMMAND_DIAGNOSTICS_ACCEPTANCE_ENABLED = false;

/* =========================================================
 * 02. DIAGNOSTIC STATUS
 * ======================================================= */

export const COMMAND_DIAGNOSTIC_STATUS = Object.freeze({
  PASSED: "passed",
  FAILED: "failed",
  WARNING: "warning",
  SKIPPED: "skipped",
  UNVERIFIED: "unverified",
});

export const COMMAND_DIAGNOSTIC_CATEGORY = Object.freeze({
  DEPENDENCIES: "dependencies",
  CONFIGURATION: "configuration",
  IDENTIFIERS: "identifiers",
  REGISTRY: "registry",
  PAYLOAD: "payload",
  LIFECYCLE: "lifecycle",
  REQUEST: "request",
  RESULT: "result",
  EXECUTOR: "executor",
  TRANSFORM: "transform",
  OBJECT: "object",
  ARRAY: "array",
  REVISION: "revision",
  SELECTION: "selection",
  TRANSACTION: "transaction",
  HISTORY: "history",
  UNDO_REDO: "undo-redo",
  CONCURRENCY: "concurrency",
  CANCELLATION: "cancellation",
  RESOURCES: "resources",
  RESTRICTIONS: "restrictions",
  INTEGRATION: "integration",
  ACCEPTANCE: "acceptance",
  SELF_CHECKS: "self-checks",
});

export const COMMAND_DIAGNOSTIC_ERROR = Object.freeze({
  INVALID_INPUT: "invalid-input",
  INVALID_IDENTIFIER: "invalid-identifier",
  INVALID_DESCRIPTOR: "invalid-descriptor",
  INVALID_PAYLOAD: "invalid-payload",
  INVALID_REQUEST: "invalid-request",
  INVALID_RESULT: "invalid-result",
  INVALID_SNAPSHOT: "invalid-snapshot",
  INVALID_REVISION: "invalid-revision",
  INVALID_SELECTION: "invalid-selection",
  INVALID_TRANSFORM: "invalid-transform",
  INVALID_TRANSACTION: "invalid-transaction",
  INVALID_HISTORY: "invalid-history",
  INVALID_TRANSITION: "invalid-transition",
  DUPLICATE_IDENTIFIER: "duplicate-identifier",
  MISSING_REFERENCE: "missing-reference",
  CYCLIC_DEPENDENCY: "cyclic-dependency",
  OBJECT_CONFLICT: "object-conflict",
  STALE_REVISION: "stale-revision",
  STALE_SNAPSHOT: "stale-snapshot",
  LOCKED_OBJECT: "locked-object",
  HIDDEN_OBJECT: "hidden-object",
  RESOURCE_LIMIT: "resource-limit",
  NON_SERIALIZABLE: "non-serializable",
  CONTRACT_MISMATCH: "contract-mismatch",
  RESTRICTED_CAPABILITY: "restricted-capability",
  INTEGRATION_UNVERIFIED: "integration-unverified",
  DIAGNOSTIC_EXCEPTION: "diagnostic-exception",
});

const STATUS_VALUES = Object.freeze(Object.values(COMMAND_DIAGNOSTIC_STATUS));

const CATEGORY_VALUES = Object.freeze(
  Object.values(COMMAND_DIAGNOSTIC_CATEGORY),
);

/* =========================================================
 * 03. RESOURCE LIMITS
 * ======================================================= */

export const COMMAND_DIAGNOSTICS_LIMITS = Object.freeze({
  maximumDiagnostics: 250,
  maximumIssues: 250,
  maximumIdentifierLength: 128,
  maximumCommands: 256,
  maximumRequests: 100,
  maximumCommandsPerTransaction: 100,
  maximumDependencyEdges: 10000,
  maximumAffectedObjects: 1000,
  maximumWorkspaceObjects: 10000,
  maximumSelectedObjects: 1000,
  maximumGeneratedObjects: 1000,
  maximumHistoryEntries: 100,
  maximumHistoryBytes: 16777216,
  maximumPayloadBytes: 1048576,
  maximumReportBytes: 1048576,
  maximumDetailsBytes: 16384,
  maximumTimeoutMs: 5000,
  maximumSelfChecks: 100,
  minimumScale: 0.0001,
  maximumScale: 10000,
  maximumCoordinateMagnitude: 100000,
});

export const COMMAND_DIAGNOSTICS_COORDINATES = Object.freeze({
  handedness: "right",
  upAxis: "Y",
  lengthUnit: "mm",
  angleUnit: "rad",
});

/* =========================================================
 * 04. RESTRICTED CAPABILITIES
 * ======================================================= */

export const COMMAND_DIAGNOSTICS_RESTRICTIONS = Object.freeze({
  commandExecution: false,
  commandRegistration: false,
  commandCommit: false,
  commandHistoryExecution: false,
  transactionExecution: false,
  transactionCommit: false,
  rollbackExecution: false,
  undoExecution: false,
  redoExecution: false,
  historyRecording: false,
  workspaceMutation: false,
  zustandMutation: false,
  geometryGeneration: false,
  previewGeometryExecution: false,
  exactCadModeling: false,
  geometryWorkerExecution: false,
  openCascadeExecution: false,
  geometryExport: false,
  manufacturingValidation: false,
  snappingExecution: false,
  constraintSolving: false,
  projectPersistence: false,
  projectIntegration: false,
  backendIntegration: false,
  automaticTechnicalAcceptance: false,
});

const REQUIRED_CONFIG_FLAGS = Object.freeze([
  "commandExecution",
  "commandHistoryExecution",
  "transformCommandExecution",
  "objectCommandExecution",
  "arrayCommandExecution",
  "sketchPrimitiveExecution",
  "workspaceIntegration",
  "previewGeometryExecution",
  "exactCadModeling",
  "geometryWorkerExecution",
  "openCascadeExecution",
  "geometryExport",
  "manufacturingValidation",
  "snappingExecution",
  "constraintSolving",
  "projectPersistence",
  "projectIntegration",
  "backendIntegration",
]);

/* =========================================================
 * 05. COMMAND GROUPS
 * ======================================================= */

export const COMMAND_DIAGNOSTIC_GROUPS = Object.freeze({
  sketch: Object.freeze([
    "sketch.line",
    "sketch.polyline",
    "sketch.circle",
    "sketch.arc",
    "sketch.ellipse",
    "sketch.spline",
  ]),

  transform: Object.freeze([
    "transform.move",
    "transform.rotate",
    "transform.scale",
    "transform.mirror",
  ]),

  object: Object.freeze([
    "object.create",
    "object.rename",
    "object.visibility",
    "object.lock",
    "object.duplicate",
    "object.delete",
  ]),

  array: Object.freeze(["array.rectangular", "array.polar"]),

  history: Object.freeze(["history.undo", "history.redo"]),
});

const KNOWN_COMMANDS = Object.freeze(
  Object.values(COMMAND_DIAGNOSTIC_GROUPS).flat(),
);

/* =========================================================
 * 06. DIAGNOSTIC OPTIONS
 * ======================================================= */

export const COMMAND_DIAGNOSTICS_DEFAULT_OPTIONS = Object.freeze({
  includeDependencies: true,
  includeIdentifiers: true,
  includeLifecycle: true,
  includePayload: true,
  includeSnapshot: true,
  includeRequests: true,
  includeProposals: true,
  includeTransactions: true,
  includeHistory: true,
  includeIntegration: true,
  includeSelfChecks: true,
  maximumDiagnostics: 250,
});

/* =========================================================
 * 07. BASIC HELPERS
 * ======================================================= */

function hasOwn(value, key) {
  return Object.prototype.hasOwnProperty.call(value, key);
}

function isPlainObject(value) {
  if (value === null || typeof value !== "object") {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

function isRevision(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function compareText(first, second) {
  return first < second ? -1 : first > second ? 1 : 0;
}

function freezeOwned(value) {
  if (value !== null && typeof value === "object") {
    for (const key of Object.keys(value)) {
      freezeOwned(value[key]);
    }

    Object.freeze(value);
  }

  return value;
}

function byteLength(value) {
  return new TextEncoder().encode(value).byteLength;
}

function safeMessage(error) {
  return String(
    error instanceof Error ? error.message : "Unexpected diagnostic error.",
  ).slice(0, 1024);
}

function boundedText(value, maximum = 1024) {
  return (
    typeof value === "string" &&
    value.trim().length > 0 &&
    value.length <= maximum
  );
}

export function isCommandDiagnosticIdentifier(value) {
  return (
    typeof value === "string" &&
    /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(value) &&
    !["__proto__", "constructor", "prototype"].includes(value)
  );
}

function exactKeys(value, keys) {
  return (
    isPlainObject(value) &&
    Object.keys(value).length === keys.length &&
    keys.every((key) => hasOwn(value, key))
  );
}

/* =========================================================
 * 08. SERIALIZABLE DATA
 * ======================================================= */

export class CommandDiagnosticError extends Error {
  constructor(code, message) {
    super(message);

    this.name = "CommandDiagnosticError";
    this.code = code;
  }
}

export function validateCommandDiagnosticData(
  value,
  maximumBytes = COMMAND_DIAGNOSTICS_LIMITS.maximumPayloadBytes,
) {
  try {
    if (
      !Number.isSafeInteger(maximumBytes) ||
      maximumBytes <= 0 ||
      maximumBytes > COMMAND_DIAGNOSTICS_LIMITS.maximumPayloadBytes
    ) {
      return false;
    }

    if (typeof utils.validateBasicSerializablePayload !== "function") {
      return false;
    }

    const report = utils.validateBasicSerializablePayload(value, {
      maximumBytes,
    });

    if (report?.valid !== true || report?.complete === false) {
      return false;
    }

    const serialized = JSON.stringify(value);

    return (
      typeof serialized === "string" && byteLength(serialized) <= maximumBytes
    );
  } catch {
    return false;
  }
}

function cloneData(value, maximumBytes) {
  if (!validateCommandDiagnosticData(value, maximumBytes)) {
    throw new CommandDiagnosticError(
      "non-serializable",
      "Invalid or oversized diagnostic data.",
    );
  }

  return freezeOwned(JSON.parse(JSON.stringify(value)));
}

/* =========================================================
 * 09. CANONICAL COMPARISON
 * ======================================================= */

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

  return value;
}

function canonicalString(value) {
  return JSON.stringify(canonicalize(value));
}

function sameData(first, second) {
  return canonicalString(first) === canonicalString(second);
}

/* =========================================================
 * 10. ERROR CONTRACT
 * ======================================================= */

export function createCommandDiagnosticIssue(code, path, message) {
  return Object.freeze({
    code,
    path,
    message,
    severity: "error",
  });
}

function createValidationReport(issues = [], details = {}) {
  const maximum = COMMAND_DIAGNOSTICS_LIMITS.maximumIssues;

  return freezeOwned({
    ...details,

    valid: issues.length === 0,

    complete: issues.length <= maximum,

    issueCount: issues.length,

    issues: issues.slice(0, maximum),

    issuesTruncated: issues.length > maximum,

    executionEnabled: false,

    workspaceMutated: false,

    geometryGenerated: false,

    technicallyAccepted: false,
  });
}

function invalidReport(code, path, message) {
  return createValidationReport([
    createCommandDiagnosticIssue(code, path, message),
  ]);
}

/* =========================================================
 * 11. DIAGNOSTIC IDENTIFIERS
 * ======================================================= */

export function createCommandDiagnosticIdentifier(category, key) {
  if (
    !CATEGORY_VALUES.includes(category) ||
    !isCommandDiagnosticIdentifier(key)
  ) {
    throw new CommandDiagnosticError(
      "invalid-identifier",
      "Invalid diagnostic category or key.",
    );
  }

  const id = `command:${category}:${key}`;

  if (!isCommandDiagnosticIdentifier(id)) {
    throw new CommandDiagnosticError(
      "invalid-identifier",
      "Diagnostic identifier exceeds its limit.",
    );
  }

  return id;
}

/* =========================================================
 * 12. DIAGNOSTIC DESCRIPTOR
 * ======================================================= */

export function validateCommandDiagnosticDescriptor(descriptor) {
  if (
    !validateCommandDiagnosticData(descriptor, 20480) ||
    !exactKeys(descriptor, [
      "id",
      "phase",
      "contractVersion",
      "category",
      "label",
      "status",
      "severity",
      "message",
      "verificationLevel",
      "details",
      "executionEnabled",
      "mutationEnabled",
      "technicalAcceptanceGranted",
    ])
  ) {
    return false;
  }

  return (
    isCommandDiagnosticIdentifier(descriptor.id) &&
    descriptor.id.startsWith(`command:${descriptor.category}:`) &&
    descriptor.phase === COMMAND_DIAGNOSTICS_PHASE &&
    descriptor.contractVersion === 1 &&
    CATEGORY_VALUES.includes(descriptor.category) &&
    STATUS_VALUES.includes(descriptor.status) &&
    ["info", "warning", "error", "critical"].includes(descriptor.severity) &&
    [
      "contract",
      "pure-function",
      "integration",
      "browser-runtime",
      "technical-acceptance",
    ].includes(descriptor.verificationLevel) &&
    !(
      descriptor.status === "passed" &&
      ["browser-runtime", "technical-acceptance"].includes(
        descriptor.verificationLevel,
      )
    ) &&
    boundedText(descriptor.label, 160) &&
    boundedText(descriptor.message) &&
    validateCommandDiagnosticData(
      descriptor.details,
      COMMAND_DIAGNOSTICS_LIMITS.maximumDetailsBytes,
    ) &&
    descriptor.executionEnabled === false &&
    descriptor.mutationEnabled === false &&
    descriptor.technicalAcceptanceGranted === false
  );
}

export function createCommandDiagnosticDescriptor({
  category,
  key,
  label,
  status,
  message,
  severity,
  verificationLevel = "contract",
  details = null,
} = {}) {
  const descriptor = {
    id: createCommandDiagnosticIdentifier(category, key),

    phase: COMMAND_DIAGNOSTICS_PHASE,

    contractVersion: COMMAND_DIAGNOSTICS_CONTRACT_VERSION,

    category,
    label,
    status,

    severity:
      severity ??
      (status === "failed"
        ? "error"
        : status === "warning"
          ? "warning"
          : "info"),

    message,
    verificationLevel,
    details,

    executionEnabled: false,

    mutationEnabled: false,

    technicalAcceptanceGranted: false,
  };

  if (!validateCommandDiagnosticDescriptor(descriptor)) {
    throw new CommandDiagnosticError(
      "invalid-descriptor",
      "Invalid command diagnostic descriptor.",
    );
  }

  return cloneData(descriptor, 20480);
}

export function tryCreateCommandDiagnosticDescriptor(input) {
  try {
    return Object.freeze({
      ok: true,
      value: createCommandDiagnosticDescriptor(input),
      error: null,
    });
  } catch (error) {
    return Object.freeze({
      ok: false,
      value: null,
      error: safeMessage(error),
    });
  }
}

/* =========================================================
 * 13. SHARED DIAGNOSTIC ADAPTER
 * ======================================================= */

export function toBasicToolsCommandDiagnostic(diagnostic) {
  if (!validateCommandDiagnosticDescriptor(diagnostic)) {
    throw new CommandDiagnosticError(
      "invalid-descriptor",
      "Invalid command diagnostic.",
    );
  }

  const category = ["restrictions", "acceptance", "self-checks"].includes(
    diagnostic.category,
  )
    ? diagnostic.category
    : "integration";

  return basicDiagnostics.createDiagnosticDescriptor({
    key: diagnostic.id.toLowerCase(),

    category,

    label: diagnostic.label,

    status: diagnostic.status,

    severity: diagnostic.severity,

    message: diagnostic.message,

    verificationLevel: diagnostic.verificationLevel,

    details: {
      sourcePhase: COMMAND_DIAGNOSTICS_PHASE,

      sourceId: diagnostic.id,

      sourceCategory: diagnostic.category,
    },
  });
}

/* =========================================================
 * 14. SAFE DIAGNOSTIC EVALUATION
 * ======================================================= */

function runCheck(
  category,
  key,
  label,
  evaluator,
  verificationLevel = "contract",
) {
  const base = {
    category,
    key,
    label,
    verificationLevel,
  };

  try {
    const result = evaluator();

    if (typeof result === "boolean") {
      return createCommandDiagnosticDescriptor({
        ...base,

        status: result ? "passed" : "failed",

        message: result
          ? "Diagnostic condition satisfied."
          : "Diagnostic condition failed.",
      });
    }

    if (!isPlainObject(result) || !STATUS_VALUES.includes(result.status)) {
      return createCommandDiagnosticDescriptor({
        ...base,

        status: "unverified",

        message: "Unsupported diagnostic result.",
      });
    }

    return createCommandDiagnosticDescriptor({
      ...base,

      status: result.status,

      severity: result.severity,

      message: result.message ?? "Diagnostic completed.",

      details: result.details ?? null,
    });
  } catch (error) {
    return createCommandDiagnosticDescriptor({
      ...base,

      status: "failed",

      message: safeMessage(error),
    });
  }
}

function unverified(
  category,
  key,
  label,
  message,
  verificationLevel = "integration",
) {
  return createCommandDiagnosticDescriptor({
    category,
    key,
    label,
    message,
    verificationLevel,
    status: "unverified",
  });
}

function skipped(category, key, label) {
  return createCommandDiagnosticDescriptor({
    category,
    key,
    label,
    status: "skipped",
    message: "Diagnostic omitted by options.",
  });
}

function validationOutcome(report, successMessage, failureMessage) {
  return {
    status:
      report?.valid !== true
        ? "failed"
        : report.complete === false
          ? "unverified"
          : "passed",

    message: report?.valid === true ? successMessage : failureMessage,

    details: {
      issueCount: report?.issueCount ?? null,

      complete: report?.complete !== false,

      semanticIntegrationVerified: false,
    },
  };
}

/* =========================================================
 * 15. OPTIONS VALIDATION
 * ======================================================= */

export function normalizeCommandDiagnosticOptions(options = {}) {
  if (
    !isPlainObject(options) ||
    !validateCommandDiagnosticData(options, 16384)
  ) {
    throw new CommandDiagnosticError(
      "invalid-input",
      "Invalid diagnostic options.",
    );
  }

  const normalized = {
    ...COMMAND_DIAGNOSTICS_DEFAULT_OPTIONS,
  };

  for (const [key, value] of Object.entries(options)) {
    if (!hasOwn(normalized, key)) {
      throw new CommandDiagnosticError(
        "invalid-input",
        `Unknown option: ${key}`,
      );
    }

    if (key === "maximumDiagnostics") {
      if (
        !Number.isSafeInteger(value) ||
        value < 1 ||
        value > COMMAND_DIAGNOSTICS_LIMITS.maximumDiagnostics
      ) {
        throw new CommandDiagnosticError(
          "resource-limit",
          "Invalid diagnostic capacity.",
        );
      }
    } else if (typeof value !== "boolean") {
      throw new CommandDiagnosticError(
        "invalid-input",
        `${key} must be boolean.`,
      );
    }

    normalized[key] = value;
  }

  return Object.freeze(normalized);
}

/* =========================================================
 * 16. DEPENDENCY CONTRACTS
 * ======================================================= */

const DEPENDENCIES = Object.freeze([
  {
    id: "basic-tools-config",
    module: config,
    required: ["BASIC_TOOLS_FEATURES", "BASIC_TOOLS_COORDINATES"],
  },

  {
    id: "basic-tools-constants",
    module: constants,
    required: [
      "BASIC_COMMAND_ID",
      "BASIC_COMMAND_STATUS",
      "canTransitionBasicCommandStatus",
    ],
  },

  {
    id: "basic-tools-utils",
    module: utils,
    required: [
      "validateBasicSerializablePayload",
      "validateBasicResourceBudget",
    ],
  },

  {
    id: "workspace-utils",
    module: workspaceUtils,
    required: ["validateWorkspaceTransform"],
  },

  {
    id: "basic-tools-diagnostics",
    module: basicDiagnostics,
    required: ["createDiagnosticDescriptor", "validateDiagnosticDescriptor"],
  },

  {
    id: "sketch-diagnostics",
    module: sketchDiagnostics,
    required: ["createSketchDiagnostics", "validateSketchDiagnosticReport"],
  },

  {
    id: "command-types",
    module: commandTypes,
    required: [
      "COMMAND_TYPE",
      "COMMAND_STATUS",
      "validateCommandDescriptor",
      "validateCommandPayload",
    ],
  },

  {
    id: "command-registry",
    module: commandRegistry,
    required: ["commandRegistry"],
  },

  {
    id: "command-validation",
    module: commandValidation,
    required: [
      "validateCommandPayload",
      "validateRegisteredCommand",
      "validateCommandWorkspaceSnapshot",
    ],
  },

  {
    id: "command-executor",
    module: commandExecutor,
    required: [],
  },

  {
    id: "command-transaction",
    module: commandTransaction,
    required: [],
  },

  {
    id: "command-history",
    module: commandHistory,
    required: [],
  },

  {
    id: "object-commands",
    module: objectCommands,
    required: [
      "validateObjectCommandSnapshot",
      "validateObjectCommandDescriptor",
      "validateObjectCommandRequest",
    ],
  },

  {
    id: "move-command",
    module: moveCommand,
    required: [],
  },

  {
    id: "rotate-command",
    module: rotateCommand,
    required: ["validateRotateTransform", "validateRotateWorkspaceSnapshot"],
  },

  {
    id: "scale-command",
    module: scaleCommand,
    required: [],
  },

  {
    id: "mirror-command",
    module: mirrorCommand,
    required: [],
  },

  {
    id: "duplicate-command",
    module: duplicateCommand,
    required: [],
  },

  {
    id: "delete-command",
    module: deleteCommand,
    required: [],
  },

  {
    id: "rectangular-array",
    module: rectangularArrayCommand,
    required: [],
  },

  {
    id: "polar-array",
    module: polarArrayCommand,
    required: [],
  },
]);

export function inspectCommandDiagnosticDependencies() {
  return Object.freeze(
    DEPENDENCIES.map((dependency) =>
      runCheck(
        "dependencies",

        dependency.id,

        `${dependency.id} dependency`,

        () => {
          const missing = dependency.required.filter(
            (key) => !hasOwn(dependency.module, key),
          );

          return {
            status:
              missing.length > 0
                ? "failed"
                : dependency.required.length === 0
                  ? "unverified"
                  : "passed",

            message:
              missing.length > 0
                ? "Required exports are missing."
                : dependency.required.length === 0
                  ? "Module loaded; semantic contract remains unverified."
                  : "Expected exports are available.",

            details: {
              missingExports: missing,

              exportCount: Object.keys(dependency.module).length,

              semanticCompatibilityVerified: false,
            },
          };
        },
      ),
    ),
  );
}

/* =========================================================
 * 17. COMMAND IDENTIFIER COMPATIBILITY
 * ======================================================= */

function enumValues(value) {
  if (!isPlainObject(value)) {
    return [];
  }

  return [
    ...new Set(Object.values(value).filter((item) => typeof item === "string")),
  ].sort(compareText);
}

export function inspectCommandIdentifierCompatibility() {
  const shared = enumValues(constants.COMMAND_ID);

  const typed = enumValues(commandTypes.COMMAND_TYPE);

  const sharedSet = new Set(shared);

  const typedSet = new Set(typed);

  const sharedOnly = shared.filter((id) => !typedSet.has(id));

  const typedOnly = typed.filter((id) => !sharedSet.has(id));

  const common = shared.filter((id) => typedSet.has(id));

  return freezeOwned({
    valid:
      shared.length > 0 &&
      typed.length > 0 &&
      sharedOnly.length === 0 &&
      typedOnly.length === 0,

    sharedCount: shared.length,

    typedCount: typed.length,

    commonCount: common.length,

    common,

    sharedOnly,

    typedOnly,

    aliasesCreated: false,

    knownLockMismatch:
      sharedSet.has("object.locking") && typedSet.has("object.lock"),

    registryModified: false,

    compatibilityAutomaticallyResolved: false,
  });
}

/* =========================================================
 * 18. REGISTRY PROJECTION
 * ======================================================= */

/**
 * Diagnostic-only registry projection:
 *
 * [
 *   {
 *     id: "transform.move",
 *     enabled: false,
 *     executionEnabled: false
 *   }
 * ]
 *
 * This does not replace commandRegistry.js.
 */

export function validateCommandRegistryProjection(entries) {
  if (
    !Array.isArray(entries) ||
    entries.length > COMMAND_DIAGNOSTICS_LIMITS.maximumCommands ||
    !validateCommandDiagnosticData(entries)
  ) {
    return invalidReport(
      "invalid-input",
      "registry",
      "Invalid registry projection.",
    );
  }

  const issues = [];

  const seen = new Set();

  const supported = new Set(enumValues(commandTypes.COMMAND_TYPE));

  for (const entry of entries) {
    if (
      !exactKeys(entry, ["id", "enabled", "executionEnabled"]) ||
      !isCommandDiagnosticIdentifier(entry.id) ||
      !supported.has(entry.id)
    ) {
      issues.push(
        createCommandDiagnosticIssue(
          "invalid-identifier",
          "registry",
          "Unknown or invalid command identifier.",
        ),
      );

      continue;
    }

    if (seen.has(entry.id)) {
      issues.push(
        createCommandDiagnosticIssue(
          "duplicate-identifier",
          "registry",
          `Duplicate command: ${entry.id}`,
        ),
      );
    }

    seen.add(entry.id);

    if (entry.enabled !== false || entry.executionEnabled !== false) {
      issues.push(
        createCommandDiagnosticIssue(
          "restricted-capability",
          entry.id,
          "Active command registration is prohibited.",
        ),
      );
    }
  }

  return createValidationReport(issues, {
    commandCount: entries.length,

    liveRegistryVerified: false,

    registrationPerformed: false,
  });
}

/* =========================================================
 * 19. LIFECYCLE COMPATIBILITY
 * ======================================================= */

export function inspectCommandLifecycleCompatibility() {
  const shared = enumValues(constants.COMMAND_STATUS);

  const typed = enumValues(commandTypes.COMMAND_STATUS);

  return freezeOwned({
    valid: shared.length > 0 && typed.length > 0 && sameData(shared, typed),

    sharedStatuses: shared,

    typedStatuses: typed,

    sharedOnly: shared.filter((status) => !typed.includes(status)),

    typedOnly: typed.filter((status) => !shared.includes(status)),

    automaticMappingEnabled: false,

    executionLifecycleVerified: false,
  });
}

export function validateDiagnosticLifecycleTransition(from, to) {
  const shared = enumValues(constants.COMMAND_STATUS);

  if (!shared.includes(from) || !shared.includes(to)) {
    return invalidReport(
      "invalid-transition",
      "lifecycle",
      "Status does not belong to the shared lifecycle.",
    );
  }

  if (typeof constants.canTransitionCommandStatus !== "function") {
    return freezeOwned({
      valid: false,

      complete: false,

      status: "unverified",

      executionEnabled: false,
    });
  }

  const allowed = constants.canTransitionCommandStatus(from, to) === true;

  return createValidationReport(
    allowed
      ? []
      : [
          createCommandDiagnosticIssue(
            "invalid-transition",
            "lifecycle",
            `Transition ${from} -> ${to} is not allowed.`,
          ),
        ],
    {
      from,
      to,

      contract: "basic-tools-constants",

      transitionApplied: false,

      typedLifecycleVerified: false,
    },
  );
}

/* =========================================================
 * 20. CANONICAL COMMAND DESCRIPTOR
 * ======================================================= */

export function inspectCanonicalCommandDescriptor(descriptor) {
  if (!validateCommandDiagnosticData(descriptor)) {
    return invalidReport(
      "non-serializable",
      "descriptor",
      "Invalid command descriptor data.",
    );
  }

  try {
    const result = commandTypes.validateCommandDescriptor(descriptor);

    if (typeof result?.valid !== "boolean") {
      return freezeOwned({
        valid: false,
        complete: false,
        status: "unverified",
        executionEnabled: false,
      });
    }

    return createValidationReport(
      result.valid && descriptor.executionEnabled === false
        ? []
        : [
            createCommandDiagnosticIssue(
              "invalid-descriptor",
              "descriptor",
              "Canonical command validation failed.",
            ),
          ],
      {
        upstreamIssueCount: result.issueCount ?? null,

        commandType: descriptor.type ?? null,

        registryCompatibilityVerified: false,
      },
    );
  } catch (error) {
    return invalidReport(
      "invalid-descriptor",
      "descriptor",
      safeMessage(error),
    );
  }
}

/* =========================================================
 * 21. COMMAND PAYLOAD VALIDATION
 * ======================================================= */

export function inspectCanonicalCommandPayload(type, payload) {
  if (
    !enumValues(commandTypes.COMMAND_TYPE).includes(type) ||
    !validateCommandDiagnosticData(payload)
  ) {
    return invalidReport(
      "invalid-payload",
      "payload",
      "Unsupported command type or payload.",
    );
  }

  try {
    /*
     * Step 5.1.4 contract:
     * validateCommandPayload(type, payload)
     *
     * Do not confuse this with the Step 5.1.6
     * descriptor-based validator.
     */

    const result = commandTypes.validateCommandPayload(type, payload);

    if (typeof result?.valid !== "boolean") {
      return freezeOwned({
        valid: false,
        complete: false,
        status: "unverified",
        executionEnabled: false,
      });
    }

    return createValidationReport(
      result.valid
        ? []
        : [
            createCommandDiagnosticIssue(
              "invalid-payload",
              "payload",
              "Command payload rejected.",
            ),
          ],
      {
        commandType: type,

        upstreamIssueCount: result.issueCount ?? null,

        validator: "commandTypes.validateCommandPayload",

        executorCompatibilityVerified: false,
      },
    );
  } catch (error) {
    return invalidReport("invalid-payload", "payload", safeMessage(error));
  }
}

/* =========================================================
 * 22. IDENTIFIER COLLECTION VALIDATION
 * ======================================================= */

function validateIdentifierList(
  values,
  maximum = COMMAND_DIAGNOSTICS_LIMITS.maximumAffectedObjects,
) {
  if (!Array.isArray(values) || values.length > maximum) {
    return false;
  }

  const seen = new Set();

  for (let index = 0; index < values.length; index++) {
    const id = values[index];

    if (
      !hasOwn(values, index) ||
      !isCommandDiagnosticIdentifier(id) ||
      seen.has(id)
    ) {
      return false;
    }

    seen.add(id);
  }

  return true;
}

/* =========================================================
 * 23. TRANSFORM VALIDATION
 * ======================================================= */

export function validateCommandDiagnosticTransform(transform) {
  if (
    !validateCommandDiagnosticData(transform, 16384) ||
    !exactKeys(transform, ["position", "rotation", "scale", "rotationOrder"]) ||
    !["XYZ", "XZY", "YXZ", "YZX", "ZXY", "ZYX"].includes(
      transform.rotationOrder,
    )
  ) {
    return invalidReport(
      "invalid-transform",
      "transform",
      "Invalid transform descriptor.",
    );
  }

  for (const key of ["position", "rotation", "scale"]) {
    if (
      !exactKeys(transform[key], ["x", "y", "z"]) ||
      !Object.values(transform[key]).every(isFiniteNumber)
    ) {
      return invalidReport(
        "invalid-transform",
        key,
        "Invalid transform vector.",
      );
    }
  }

  const sharedResult = workspaceUtils.validateWorkspaceTransform({
    position: transform.position,
    rotation: transform.rotation,
    scale: transform.scale,
  });

  const positiveScale = Object.values(transform.scale).every(
    (value) =>
      value >= COMMAND_DIAGNOSTICS_LIMITS.minimumScale &&
      value <= COMMAND_DIAGNOSTICS_LIMITS.maximumScale,
  );

  return createValidationReport(
    sharedResult?.valid === true && positiveScale
      ? []
      : [
          createCommandDiagnosticIssue(
            "invalid-transform",
            "transform",
            "Transform exceeds permitted bounds.",
          ),
        ],
    {
      rotationOrder: transform.rotationOrder,

      reflectionRepresentableAsTRS: false,

      exactGeometryVerified: false,
    },
  );
}

/* =========================================================
 * 24. WORKSPACE SNAPSHOT PROJECTION
 * ======================================================= */

/**
 * Diagnostic-only projection:
 *
 * {
 *   workspaceId: string,
 *   revision: number,
 *   handedness: "right",
 *   upAxis: "Y",
 *   lengthUnit: "mm",
 *   angleUnit: "rad",
 *   objects: [
 *     {
 *       id: string,
 *       revision: number,
 *       visible: boolean,
 *       locked: boolean,
 *       transform: {
 *         position: { x, y, z },
 *         rotation: { x, y, z },
 *         scale: { x, y, z },
 *         rotationOrder: "XYZ"
 *       }
 *     }
 *   ],
 *   selectedIds: [],
 *   activeId: null
 * }
 *
 * No live Zustand store is accessed.
 */

export function validateCommandDiagnosticSnapshot(snapshot) {
  if (
    !validateCommandDiagnosticData(snapshot) ||
    !exactKeys(snapshot, [
      "workspaceId",
      "revision",
      "handedness",
      "upAxis",
      "lengthUnit",
      "angleUnit",
      "objects",
      "selectedIds",
      "activeId",
    ]) ||
    !isCommandDiagnosticIdentifier(snapshot.workspaceId) ||
    !isRevision(snapshot.revision) ||
    !Array.isArray(snapshot.objects) ||
    snapshot.objects.length >
      COMMAND_DIAGNOSTICS_LIMITS.maximumWorkspaceObjects ||
    !validateIdentifierList(
      snapshot.selectedIds,
      COMMAND_DIAGNOSTICS_LIMITS.maximumSelectedObjects,
    )
  ) {
    return invalidReport(
      "invalid-snapshot",
      "snapshot",
      "Invalid workspace diagnostic projection.",
    );
  }

  const issues = [];

  const objects = new Map();

  for (const [key, value] of Object.entries(COMMAND_DIAGNOSTICS_COORDINATES)) {
    if (snapshot[key] !== value) {
      issues.push(
        createCommandDiagnosticIssue(
          "contract-mismatch",
          key,
          "Workspace coordinate contract mismatch.",
        ),
      );
    }
  }

  for (const object of snapshot.objects) {
    if (
      !exactKeys(object, [
        "id",
        "revision",
        "visible",
        "locked",
        "transform",
      ]) ||
      !isCommandDiagnosticIdentifier(object.id) ||
      !isRevision(object.revision) ||
      typeof object.visible !== "boolean" ||
      typeof object.locked !== "boolean"
    ) {
      issues.push(
        createCommandDiagnosticIssue(
          "invalid-snapshot",
          "objects",
          "Invalid workspace object projection.",
        ),
      );

      continue;
    }

    if (objects.has(object.id)) {
      issues.push(
        createCommandDiagnosticIssue(
          "duplicate-identifier",
          "objects",
          `Duplicate object: ${object.id}`,
        ),
      );
    }

    objects.set(object.id, object);

    if (!validateCommandDiagnosticTransform(object.transform).valid) {
      issues.push(
        createCommandDiagnosticIssue(
          "invalid-transform",
          object.id,
          "Invalid object transform.",
        ),
      );
    }
  }

  for (const id of snapshot.selectedIds) {
    const object = objects.get(id);

    if (!object || object.visible === false) {
      issues.push(
        createCommandDiagnosticIssue(
          "invalid-selection",
          "selectedIds",
          `Missing or hidden selected object: ${id}`,
        ),
      );
    }
  }

  if (
    snapshot.activeId !== null &&
    !snapshot.selectedIds.includes(snapshot.activeId)
  ) {
    issues.push(
      createCommandDiagnosticIssue(
        "invalid-selection",
        "activeId",
        "Active object must belong to selection.",
      ),
    );
  }

  return createValidationReport(issues, {
    workspaceId: snapshot.workspaceId,

    workspaceRevision: snapshot.revision,

    objectCount: snapshot.objects.length,

    selectionCount: snapshot.selectedIds.length,

    hierarchyVerified: false,

    dependenciesVerified: false,

    liveStoreVerified: false,
  });
}

/* =========================================================
 * 25. SNAPSHOT REVISION TOKEN
 * ======================================================= */

export function createCommandDiagnosticRevisionToken(snapshot) {
  if (!validateCommandDiagnosticSnapshot(snapshot).valid) {
    throw new CommandDiagnosticError(
      "invalid-snapshot",
      "Cannot create revision token.",
    );
  }

  return freezeOwned({
    workspaceId: snapshot.workspaceId,

    workspaceRevision: snapshot.revision,

    objectRevisions: snapshot.objects
      .map((object) => ({
        objectId: object.id,

        revision: object.revision,
      }))
      .sort((first, second) => compareText(first.objectId, second.objectId)),

    snapshotToken: canonicalString(snapshot),
  });
}

export function validateCommandDiagnosticRevision(token, snapshot) {
  try {
    if (!validateCommandDiagnosticData(token)) {
      return invalidReport(
        "invalid-revision",
        "token",
        "Invalid revision token.",
      );
    }

    const expected = createCommandDiagnosticRevisionToken(snapshot);

    return createValidationReport(
      sameData(token, expected)
        ? []
        : [
            createCommandDiagnosticIssue(
              "stale-snapshot",
              "token",
              "Workspace content or revision changed.",
            ),
          ],
      {
        contentCompared: true,

        originAuthenticated: false,

        liveStoreVerified: false,
      },
    );
  } catch (error) {
    return invalidReport("invalid-revision", "token", safeMessage(error));
  }
}

/* =========================================================
 * 26. SELECTION ELIGIBILITY
 * ======================================================= */

export function validateCommandDiagnosticSelection(
  objectIds,
  snapshot,
  { requireUnlocked = true, requireVisible = true } = {},
) {
  if (
    !validateCommandDiagnosticSnapshot(snapshot).valid ||
    !validateIdentifierList(objectIds) ||
    typeof requireUnlocked !== "boolean" ||
    typeof requireVisible !== "boolean"
  ) {
    return invalidReport(
      "invalid-selection",
      "objectIds",
      "Invalid selection diagnostic input.",
    );
  }

  const objects = new Map(
    snapshot.objects.map((object) => [object.id, object]),
  );

  const selected = new Set(snapshot.selectedIds);

  const issues = [];

  for (const id of objectIds) {
    const object = objects.get(id);

    if (!object || !selected.has(id)) {
      issues.push(
        createCommandDiagnosticIssue(
          "invalid-selection",
          id,
          "Object is missing or not selected.",
        ),
      );

      continue;
    }

    if (requireUnlocked && object.locked) {
      issues.push(
        createCommandDiagnosticIssue(
          "locked-object",
          id,
          "Locked object is not eligible.",
        ),
      );
    }

    if (requireVisible && !object.visible) {
      issues.push(
        createCommandDiagnosticIssue(
          "hidden-object",
          id,
          "Hidden object is not eligible.",
        ),
      );
    }
  }

  return createValidationReport(issues, {
    objectCount: objectIds.length,

    selectionChanged: false,

    permissionVerified: false,

    ancestorEligibilityVerified: false,
  });
}

/* =========================================================
 * 27. REQUEST PROJECTION
 * ======================================================= */

/**
 * Diagnostic-only request projection.
 *
 * This is not the canonical executor request.
 */

export function validateCommandDiagnosticRequest(request, snapshot) {
  if (
    !validateCommandDiagnosticData(request) ||
    !exactKeys(request, [
      "requestId",
      "commandId",
      "commandType",
      "workspaceId",
      "expectedRevision",
      "revisionToken",
      "objectIds",
      "timeoutMs",
      "executionEnabled",
      "commitEnabled",
    ]) ||
    !isCommandDiagnosticIdentifier(request.requestId) ||
    !isCommandDiagnosticIdentifier(request.commandId) ||
    !enumValues(commandTypes.COMMAND_TYPE).includes(request.commandType) ||
    !isRevision(request.expectedRevision) ||
    !validateIdentifierList(request.objectIds) ||
    !Number.isSafeInteger(request.timeoutMs) ||
    request.timeoutMs <= 0 ||
    request.timeoutMs > COMMAND_DIAGNOSTICS_LIMITS.maximumTimeoutMs ||
    request.executionEnabled !== false ||
    request.commitEnabled !== false
  ) {
    return invalidReport(
      "invalid-request",
      "request",
      "Invalid or active command request projection.",
    );
  }

  const snapshotReport = validateCommandDiagnosticSnapshot(snapshot);

  if (!snapshotReport.valid) {
    return snapshotReport;
  }

  const issues = [];

  if (
    request.workspaceId !== snapshot.workspaceId ||
    request.expectedRevision !== snapshot.revision ||
    !validateCommandDiagnosticRevision(request.revisionToken, snapshot).valid
  ) {
    issues.push(
      createCommandDiagnosticIssue(
        "stale-revision",
        "request",
        "Request references stale workspace data.",
      ),
    );
  }

  const existing = new Set(snapshot.objects.map((object) => object.id));

  for (const id of request.objectIds) {
    if (!existing.has(id)) {
      issues.push(
        createCommandDiagnosticIssue(
          "missing-reference",
          id,
          "Requested object does not exist.",
        ),
      );
    }
  }

  return createValidationReport(issues, {
    requestId: request.requestId,

    commandType: request.commandType,

    requestExecuted: false,

    canonicalExecutorContractVerified: false,
  });
}

/* =========================================================
 * 28. DUPLICATE REQUEST PROTECTION
 * ======================================================= */

export function inspectCommandRequestBatch(requests, snapshot) {
  if (
    !Array.isArray(requests) ||
    requests.length > COMMAND_DIAGNOSTICS_LIMITS.maximumRequests ||
    !validateCommandDiagnosticData(requests)
  ) {
    return invalidReport(
      "resource-limit",
      "requests",
      "Invalid or oversized request batch.",
    );
  }

  const issues = [];

  const requestIds = new Set();

  const commandIds = new Set();

  const objectOwners = new Map();

  let overlappingObjects = 0;

  for (const request of requests) {
    const validation = validateCommandDiagnosticRequest(request, snapshot);

    if (!validation.valid) {
      issues.push(
        createCommandDiagnosticIssue(
          "invalid-request",
          "requests",
          "Request validation failed.",
        ),
      );

      continue;
    }

    if (
      requestIds.has(request.requestId) ||
      commandIds.has(request.commandId)
    ) {
      issues.push(
        createCommandDiagnosticIssue(
          "duplicate-identifier",
          request.requestId,
          "Duplicate request or command identifier.",
        ),
      );
    }

    requestIds.add(request.requestId);

    commandIds.add(request.commandId);

    for (const id of request.objectIds) {
      if (objectOwners.has(id)) {
        overlappingObjects++;
      }

      objectOwners.set(id, request.requestId);
    }
  }

  return createValidationReport(issues, {
    requestCount: requests.length,

    overlappingObjects,

    parallelExecutionEligible: issues.length === 0 && overlappingObjects === 0,

    concurrencyVerified: false,

    requestsExecuted: false,
  });
}

/* =========================================================
 * 29. CANCELLATION AND TIMEOUT PROJECTION
 * ======================================================= */

export function inspectCommandCancellation({
  cancelled,
  elapsedMs,
  timeoutMs,
} = {}) {
  if (
    typeof cancelled !== "boolean" ||
    !isFiniteNumber(elapsedMs) ||
    elapsedMs < 0 ||
    !Number.isSafeInteger(timeoutMs) ||
    timeoutMs <= 0 ||
    timeoutMs > COMMAND_DIAGNOSTICS_LIMITS.maximumTimeoutMs
  ) {
    return invalidReport(
      "invalid-input",
      "cancellation",
      "Invalid cancellation or timeout evidence.",
    );
  }

  const timedOut = elapsedMs >= timeoutMs;

  return createValidationReport([], {
    cancelled,

    timedOut,

    elapsedMs,

    timeoutMs,

    blocked: cancelled || timedOut,

    reason: cancelled ? "cancelled" : timedOut ? "timed-out" : null,

    timerStarted: false,

    cancellationDispatched: false,

    actualExecutorTimingVerified: false,
  });
}

/* =========================================================
 * 30. TRANSFORM PROPOSAL DIAGNOSTICS
 * ======================================================= */

/**
 * Diagnostic-only transform proposal:
 *
 * {
 *   objectId,
 *   expectedRevision,
 *   before,
 *   after,
 *   committed: false,
 *   executionEnabled: false
 * }
 *
 * before and after are TRS descriptors.
 * Reflected affine transforms are excluded.
 */

export function validateTransformDiagnosticProposal(proposal, snapshot) {
  if (
    !validateCommandDiagnosticSnapshot(snapshot).valid ||
    !validateCommandDiagnosticData(proposal) ||
    !exactKeys(proposal, [
      "objectId",
      "expectedRevision",
      "before",
      "after",
      "committed",
      "executionEnabled",
    ]) ||
    !isCommandDiagnosticIdentifier(proposal.objectId) ||
    !isRevision(proposal.expectedRevision) ||
    proposal.committed !== false ||
    proposal.executionEnabled !== false
  ) {
    return invalidReport(
      "invalid-result",
      "proposal",
      "Invalid transform proposal.",
    );
  }

  const object = snapshot.objects.find((item) => item.id === proposal.objectId);

  const issues = [];

  if (
    !object ||
    object.revision !== proposal.expectedRevision ||
    !sameData(object.transform, proposal.before)
  ) {
    issues.push(
      createCommandDiagnosticIssue(
        "stale-revision",
        "proposal",
        "Transform proposal source is stale.",
      ),
    );
  }

  if (
    object &&
    (object.locked ||
      !object.visible ||
      !snapshot.selectedIds.includes(object.id))
  ) {
    issues.push(
      createCommandDiagnosticIssue(
        "invalid-selection",
        "proposal",
        "Object is not eligible for transformation.",
      ),
    );
  }

  if (
    !validateCommandDiagnosticTransform(proposal.before).valid ||
    !validateCommandDiagnosticTransform(proposal.after).valid
  ) {
    issues.push(
      createCommandDiagnosticIssue(
        "invalid-transform",
        "proposal",
        "Invalid before or after transform.",
      ),
    );
  }

  return createValidationReport(issues, {
    objectId: proposal.objectId,

    changed: !sameData(proposal.before, proposal.after),

    committed: false,

    transformMathematicsVerified: false,

    reflectionVerified: false,
  });
}

/* =========================================================
 * 31. OBJECT COMMAND PROPOSAL DIAGNOSTICS
 * ======================================================= */

export function inspectObjectCommandDiagnosticProposal(proposal) {
  if (
    !isPlainObject(proposal) ||
    !validateCommandDiagnosticData(proposal) ||
    proposal.valid !== true ||
    proposal.status !== "ready" ||
    proposal.atomic !== true ||
    proposal.committed !== false ||
    proposal.executionEnabled !== false ||
    proposal.materializationEnabled !== false ||
    proposal.workspaceMutated !== false ||
    proposal.geometryGenerated !== false ||
    proposal.persistenceEnabled !== false ||
    !Array.isArray(proposal.proposals) ||
    proposal.proposals.length >
      COMMAND_DIAGNOSTICS_LIMITS.maximumAffectedObjects ||
    proposal.proposalCount !== proposal.proposals.length
  ) {
    return invalidReport(
      "invalid-result",
      "objectProposal",
      "Invalid or active object proposal.",
    );
  }

  const issues = [];

  const ids = new Set();

  let changedCount = 0;

  for (const item of proposal.proposals) {
    if (
      !isPlainObject(item) ||
      !isCommandDiagnosticIdentifier(item.objectId) ||
      ids.has(item.objectId) ||
      item.committed !== false ||
      item.executionEnabled !== false ||
      item.materializationEnabled !== false ||
      item.geometryGenerated !== false ||
      typeof item.changed !== "boolean"
    ) {
      issues.push(
        createCommandDiagnosticIssue(
          "invalid-result",
          "objectProposal.proposals",
          "Invalid or duplicate object proposal.",
        ),
      );

      continue;
    }

    ids.add(item.objectId);

    if (item.changed) {
      changedCount++;
    }

    const after = objectCommands.validateObjectCommandObject(item.after);

    const before =
      item.before === null
        ? null
        : objectCommands.validateObjectCommandObject(item.before);

    if (
      after?.valid !== true ||
      item.after.id !== item.objectId ||
      (item.before !== null &&
        (before?.valid !== true || item.before.id !== item.objectId))
    ) {
      issues.push(
        createCommandDiagnosticIssue(
          "invalid-result",
          item.objectId,
          "Object descriptor validation failed.",
        ),
      );
    }
  }

  if (changedCount !== proposal.changedObjectCount) {
    issues.push(
      createCommandDiagnosticIssue(
        "invalid-result",
        "changedObjectCount",
        "Changed object count is inconsistent.",
      ),
    );
  }

  return createValidationReport(issues, {
    proposalCount: proposal.proposals.length,

    changedCount,

    committed: false,

    sourceSnapshotVerified: false,

    operationSemanticsVerified: false,

    deterministicReevaluationPerformed: false,
  });
}

/* =========================================================
 * 32. ARRAY RESOURCE DIAGNOSTICS
 * ======================================================= */

export function inspectRectangularArrayBudget({
  rows,
  columns,
  layers = 1,
  sourceCount = 1,
} = {}) {
  const values = [rows, columns, layers, sourceCount];

  if (
    !values.every((value) => Number.isSafeInteger(value) && value > 0) ||
    rows > 100 ||
    columns > 100 ||
    layers > 100 ||
    sourceCount > COMMAND_DIAGNOSTICS_LIMITS.maximumSelectedObjects
  ) {
    return invalidReport(
      "resource-limit",
      "rectangularArray",
      "Invalid rectangular array dimensions.",
    );
  }

  const positions = rows * columns * layers;

  /*
   * Diagnostic convention:
   * source position is included in the grid.
   */

  const generatedObjects = (positions - 1) * sourceCount;

  const valid =
    Number.isSafeInteger(generatedObjects) &&
    generatedObjects <= COMMAND_DIAGNOSTICS_LIMITS.maximumGeneratedObjects;

  return createValidationReport(
    valid
      ? []
      : [
          createCommandDiagnosticIssue(
            "resource-limit",
            "rectangularArray",
            "Generated object budget exceeded.",
          ),
        ],
    {
      rows,
      columns,
      layers,
      sourceCount,
      positions,
      generatedObjects,

      sourcePositionIncluded: true,

      actualArrayContractVerified: false,

      objectsCreated: false,
    },
  );
}

export function inspectPolarArrayBudget({
  count,
  sourceCount = 1,
  sweepAngle = Math.PI * 2,
} = {}) {
  if (
    !Number.isSafeInteger(count) ||
    count < 2 ||
    count > 360 ||
    !Number.isSafeInteger(sourceCount) ||
    sourceCount < 1 ||
    sourceCount > COMMAND_DIAGNOSTICS_LIMITS.maximumSelectedObjects ||
    !isFiniteNumber(sweepAngle) ||
    sweepAngle < 0.000001 ||
    sweepAngle > Math.PI * 2
  ) {
    return invalidReport(
      "resource-limit",
      "polarArray",
      "Invalid polar array parameters.",
    );
  }

  const generatedObjects = (count - 1) * sourceCount;

  const fullCircle = Math.abs(sweepAngle - Math.PI * 2) <= 1e-6;

  return createValidationReport(
    generatedObjects <= COMMAND_DIAGNOSTICS_LIMITS.maximumGeneratedObjects
      ? []
      : [
          createCommandDiagnosticIssue(
            "resource-limit",
            "polarArray",
            "Generated object budget exceeded.",
          ),
        ],
    {
      count,
      sourceCount,
      sweepAngle,
      generatedObjects,
      fullCircle,

      sourcePositionIncluded: true,

      duplicateEndpointPolicy: "exclude-for-full-circle",

      actualArrayContractVerified: false,

      objectsCreated: false,
    },
  );
}

/* =========================================================
 * 33. TRANSACTION DEPENDENCY PROJECTION
 * ======================================================= */

/**
 * Diagnostic-only transaction projection:
 *
 * {
 *   id: string,
 *   atomic: true,
 *   executionEnabled: false,
 *   commitEnabled: false,
 *   rollbackEnabled: false,
 *   commands: [
 *     {
 *       id: string,
 *       dependsOn: [],
 *       affectedObjectIds: []
 *     }
 *   ]
 * }
 */

export function validateTransactionDiagnosticProjection(transaction) {
  if (
    !validateCommandDiagnosticData(transaction) ||
    !exactKeys(transaction, [
      "id",
      "atomic",
      "executionEnabled",
      "commitEnabled",
      "rollbackEnabled",
      "commands",
    ]) ||
    !isCommandDiagnosticIdentifier(transaction.id) ||
    transaction.atomic !== true ||
    transaction.executionEnabled !== false ||
    transaction.commitEnabled !== false ||
    transaction.rollbackEnabled !== false ||
    !Array.isArray(transaction.commands) ||
    transaction.commands.length === 0 ||
    transaction.commands.length >
      COMMAND_DIAGNOSTICS_LIMITS.maximumCommandsPerTransaction
  ) {
    return invalidReport(
      "invalid-transaction",
      "transaction",
      "Invalid transaction projection.",
    );
  }

  const issues = [];

  const ids = new Set();

  const affected = new Set();

  let edgeCount = 0;

  for (const command of transaction.commands) {
    if (
      !exactKeys(command, ["id", "dependsOn", "affectedObjectIds"]) ||
      !isCommandDiagnosticIdentifier(command.id) ||
      !validateIdentifierList(
        command.dependsOn,
        COMMAND_DIAGNOSTICS_LIMITS.maximumCommandsPerTransaction,
      ) ||
      !validateIdentifierList(command.affectedObjectIds)
    ) {
      issues.push(
        createCommandDiagnosticIssue(
          "invalid-transaction",
          "commands",
          "Invalid transaction command projection.",
        ),
      );

      continue;
    }

    if (ids.has(command.id)) {
      issues.push(
        createCommandDiagnosticIssue(
          "duplicate-identifier",
          command.id,
          "Duplicate transaction command.",
        ),
      );
    }

    ids.add(command.id);

    edgeCount += command.dependsOn.length;

    for (const id of command.affectedObjectIds) {
      affected.add(id);
    }
  }

  if (issues.length === 0) {
    for (const command of transaction.commands) {
      for (const dependency of command.dependsOn) {
        if (!ids.has(dependency) || dependency === command.id) {
          issues.push(
            createCommandDiagnosticIssue(
              dependency === command.id
                ? "cyclic-dependency"
                : "missing-reference",
              command.id,
              `Invalid dependency: ${dependency}`,
            ),
          );
        }
      }
    }
  }

  if (
    edgeCount > COMMAND_DIAGNOSTICS_LIMITS.maximumDependencyEdges ||
    affected.size > COMMAND_DIAGNOSTICS_LIMITS.maximumAffectedObjects
  ) {
    issues.push(
      createCommandDiagnosticIssue(
        "resource-limit",
        "transaction",
        "Transaction resource budget exceeded.",
      ),
    );
  }

  return createValidationReport(issues, {
    commandCount: transaction.commands.length,

    affectedObjectCount: affected.size,

    dependencyEdgeCount: edgeCount,

    transactionExecuted: false,

    canonicalTransactionContractVerified: false,
  });
}

/* =========================================================
 * 34. DETERMINISTIC TOPOLOGICAL ORDER
 * ======================================================= */

export function inspectTransactionDependencyOrder(transaction) {
  const validation = validateTransactionDiagnosticProjection(transaction);

  if (!validation.valid) {
    return freezeOwned({
      valid: false,

      complete: false,

      order: [],

      issues: validation.issues,

      transactionExecuted: false,
    });
  }

  const indegree = new Map();

  const outgoing = new Map();

  for (const command of transaction.commands) {
    indegree.set(command.id, command.dependsOn.length);

    outgoing.set(command.id, []);
  }

  for (const command of transaction.commands) {
    for (const dependency of command.dependsOn) {
      outgoing.get(dependency).push(command.id);
    }
  }

  const ready = [...indegree.entries()]
    .filter(([, count]) => count === 0)
    .map(([id]) => id)
    .sort(compareText);

  const order = [];

  while (ready.length > 0) {
    const id = ready.shift();

    order.push(id);

    for (const dependent of outgoing.get(id)) {
      const next = indegree.get(dependent) - 1;

      indegree.set(dependent, next);

      if (next === 0) {
        ready.push(dependent);
      }
    }

    ready.sort(compareText);
  }

  const cyclic = order.length !== transaction.commands.length;

  return freezeOwned({
    valid: !cyclic,

    complete: true,

    cyclic,

    order: cyclic ? [] : order,

    unresolvedIds: cyclic
      ? [...indegree.entries()]
          .filter(([, count]) => count > 0)
          .map(([id]) => id)
          .sort(compareText)
      : [],

    transactionExecuted: false,

    executionPlanAuthorized: false,
  });
}

/* =========================================================
 * 35. TRANSACTION OBJECT CONFLICTS
 * ======================================================= */

export function inspectTransactionObjectConflicts(transaction) {
  const topology = inspectTransactionDependencyOrder(transaction);

  if (!topology.valid) {
    return freezeOwned({
      valid: false,

      complete: false,

      conflicts: [],

      transactionExecuted: false,
    });
  }

  const commands = new Map(
    transaction.commands.map((command) => [command.id, command]),
  );

  const ancestors = new Map();

  for (const id of topology.order) {
    const dependencies = new Set();

    for (const dependency of commands.get(id).dependsOn) {
      dependencies.add(dependency);

      for (const ancestor of ancestors.get(dependency)) {
        dependencies.add(ancestor);
      }
    }

    ancestors.set(id, dependencies);
  }

  const owners = new Map();

  for (const command of transaction.commands) {
    for (const id of command.affectedObjectIds) {
      if (!owners.has(id)) {
        owners.set(id, []);
      }

      owners.get(id).push(command.id);
    }
  }

  const conflicts = [];

  let conflictCount = 0;

  let comparisons = 0;

  for (const [objectId, ids] of owners) {
    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < ids.length; j++) {
        comparisons++;

        if (comparisons > 100000) {
          return freezeOwned({
            valid: false,

            complete: false,

            conflicts: [],

            reason: "comparison-budget-exceeded",

            transactionExecuted: false,
          });
        }

        const first = ids[i];

        const second = ids[j];

        const ordered =
          ancestors.get(first).has(second) || ancestors.get(second).has(first);

        if (!ordered) {
          conflictCount++;

          if (conflicts.length < 100) {
            conflicts.push({
              objectId,

              firstCommandId: first,

              secondCommandId: second,

              reason: "unordered-overlapping-object",
            });
          }
        }
      }
    }
  }

  return freezeOwned({
    valid: conflictCount === 0,

    complete: true,

    conflictCount,

    conflicts,

    comparisons,

    findingsTruncated: conflictCount > conflicts.length,

    orderedWritesSemanticallyVerified: false,

    transactionExecuted: false,
  });
}

/* =========================================================
 * 36. ATOMIC RESULT PROJECTION
 * ======================================================= */

export function validateAtomicCommandDiagnosticResult(result) {
  if (
    !validateCommandDiagnosticData(result) ||
    !exactKeys(result, [
      "requestId",
      "status",
      "valid",
      "atomic",
      "proposals",
      "committed",
      "executionEnabled",
      "workspaceMutated",
      "rollbackPerformed",
    ]) ||
    !isCommandDiagnosticIdentifier(result.requestId) ||
    ![
      "ready",
      "invalid",
      "blocked",
      "cancelled",
      "timed-out",
      "stale",
      "failed",
    ].includes(result.status) ||
    typeof result.valid !== "boolean" ||
    result.atomic !== true ||
    result.committed !== false ||
    result.executionEnabled !== false ||
    result.workspaceMutated !== false ||
    result.rollbackPerformed !== false ||
    !Array.isArray(result.proposals) ||
    result.proposals.length > COMMAND_DIAGNOSTICS_LIMITS.maximumAffectedObjects
  ) {
    return invalidReport(
      "invalid-result",
      "result",
      "Invalid atomic result projection.",
    );
  }

  const ready = result.status === "ready";

  if (result.valid !== ready || (!ready && result.proposals.length !== 0)) {
    return invalidReport(
      "invalid-result",
      "result",
      "Failed result contains partial proposals.",
    );
  }

  const ids = new Set();

  for (const proposal of result.proposals) {
    if (
      !isPlainObject(proposal) ||
      !isCommandDiagnosticIdentifier(proposal.objectId) ||
      ids.has(proposal.objectId) ||
      proposal.committed !== false ||
      proposal.executionEnabled !== false
    ) {
      return invalidReport(
        "invalid-result",
        "proposals",
        "Invalid or duplicate proposal.",
      );
    }

    ids.add(proposal.objectId);
  }

  return createValidationReport([], {
    status: result.status,

    proposalCount: result.proposals.length,

    structuralAtomicityVerified: true,

    proposalSemanticsVerified: false,

    actualRollbackVerified: false,
  });
}

/* =========================================================
 * 37. HISTORY ENTRY PROJECTION
 * ======================================================= */

/**
 * Diagnostic-only history entry:
 *
 * {
 *   id,
 *   commandId,
 *   commandType,
 *   transactionId: null,
 *   beforeRevision,
 *   afterRevision,
 *   affectedObjectIds: [],
 *   mergeKey: null,
 *   timestampMs,
 *   recorded: false,
 *   undoEnabled: false,
 *   redoEnabled: false
 * }
 */

export function validateCommandDiagnosticHistoryEntry(entry) {
  if (
    !validateCommandDiagnosticData(entry) ||
    !exactKeys(entry, [
      "id",
      "commandId",
      "commandType",
      "transactionId",
      "beforeRevision",
      "afterRevision",
      "affectedObjectIds",
      "mergeKey",
      "timestampMs",
      "recorded",
      "undoEnabled",
      "redoEnabled",
    ]) ||
    !isCommandDiagnosticIdentifier(entry.id) ||
    !isCommandDiagnosticIdentifier(entry.commandId) ||
    !enumValues(commandTypes.COMMAND_TYPE).includes(entry.commandType) ||
    !(
      entry.transactionId === null ||
      isCommandDiagnosticIdentifier(entry.transactionId)
    ) ||
    !isRevision(entry.beforeRevision) ||
    !isRevision(entry.afterRevision) ||
    entry.afterRevision <= entry.beforeRevision ||
    !validateIdentifierList(entry.affectedObjectIds) ||
    !(entry.mergeKey === null || boundedText(entry.mergeKey, 128)) ||
    !isRevision(entry.timestampMs) ||
    entry.recorded !== false ||
    entry.undoEnabled !== false ||
    entry.redoEnabled !== false
  ) {
    return invalidReport(
      "invalid-history",
      "entry",
      "Invalid history entry projection.",
    );
  }

  return createValidationReport([], {
    entryId: entry.id,

    affectedObjectCount: entry.affectedObjectIds.length,

    canonicalHistoryContractVerified: false,

    inverseOperationsVerified: false,
  });
}

/* =========================================================
 * 38. HISTORY COLLECTION AND CURSOR
 * ======================================================= */

/**
 * Diagnostic convention:
 *
 * past: oldest -> newest
 * future: next redo -> latest redo
 *
 * cursor === past.length
 *
 * These revisions describe logical history states,
 * not necessarily live monotonic store revisions.
 */

export function validateCommandDiagnosticHistory(history) {
  if (
    !validateCommandDiagnosticData(history) ||
    !exactKeys(history, [
      "past",
      "future",
      "cursor",
      "baseRevision",
      "logicalRevision",
      "executionEnabled",
      "persistenceEnabled",
    ]) ||
    !Array.isArray(history.past) ||
    !Array.isArray(history.future) ||
    history.past.length + history.future.length >
      COMMAND_DIAGNOSTICS_LIMITS.maximumHistoryEntries ||
    history.cursor !== history.past.length ||
    !isRevision(history.baseRevision) ||
    !isRevision(history.logicalRevision) ||
    history.executionEnabled !== false ||
    history.persistenceEnabled !== false
  ) {
    return invalidReport(
      "invalid-history",
      "history",
      "Invalid history projection or cursor.",
    );
  }

  const issues = [];

  const entries = [...history.past, ...history.future];

  const ids = new Set();

  const commandIds = new Set();

  let expectedRevision = history.baseRevision;

  let chainComplete = true;

  for (const entry of entries) {
    const validation = validateCommandDiagnosticHistoryEntry(entry);

    if (!validation.valid) {
      issues.push(
        createCommandDiagnosticIssue(
          "invalid-history",
          "entries",
          "Invalid history entry.",
        ),
      );

      chainComplete = false;

      continue;
    }

    if (ids.has(entry.id) || commandIds.has(entry.commandId)) {
      issues.push(
        createCommandDiagnosticIssue(
          "duplicate-identifier",
          entry.id,
          "Duplicate history entry or command.",
        ),
      );
    }

    ids.add(entry.id);

    commandIds.add(entry.commandId);

    if (entry.beforeRevision !== expectedRevision) {
      issues.push(
        createCommandDiagnosticIssue(
          "invalid-revision",
          entry.id,
          "History revision chain is discontinuous.",
        ),
      );
    }

    expectedRevision = entry.afterRevision;
  }

  if (chainComplete) {
    const currentRevision =
      history.past.length === 0
        ? history.baseRevision
        : history.past[history.past.length - 1].afterRevision;

    if (currentRevision !== history.logicalRevision) {
      issues.push(
        createCommandDiagnosticIssue(
          "invalid-revision",
          "logicalRevision",
          "History cursor revision mismatch.",
        ),
      );
    }
  }

  return createValidationReport(issues, {
    pastCount: history.past.length,

    futureCount: history.future.length,

    cursor: history.cursor,

    logicalRevision: history.logicalRevision,

    historyBytes: byteLength(JSON.stringify(history)),

    liveHistoryVerified: false,

    actualUndoRedoVerified: false,
  });
}

/* =========================================================
 * 39. UNDO AND REDO ELIGIBILITY
 * ======================================================= */

export function inspectCommandUndoRedoEligibility(
  history,
  { busy = false } = {},
) {
  const validation = validateCommandDiagnosticHistory(history);

  if (!validation.valid || typeof busy !== "boolean") {
    return freezeOwned({
      valid: false,

      undoCandidateAvailable: false,

      redoCandidateAvailable: false,

      canUndo: false,

      canRedo: false,

      executionEnabled: false,
    });
  }

  return freezeOwned({
    valid: true,

    busy,

    undoCandidateAvailable: !busy && history.past.length > 0,

    redoCandidateAvailable: !busy && history.future.length > 0,

    undoCandidateId:
      !busy && history.past.length > 0
        ? history.past[history.past.length - 1].id
        : null,

    redoCandidateId:
      !busy && history.future.length > 0 ? history.future[0].id : null,

    canUndo: false,

    canRedo: false,

    undoExecuted: false,

    redoExecuted: false,

    executionEnabled: false,

    inverseOperationsVerified: false,
  });
}

/* =========================================================
 * 40. HISTORY BRANCH DIAGNOSTICS
 * ======================================================= */

export function inspectCommandHistoryBranch(history, nextEntry) {
  if (
    !validateCommandDiagnosticHistory(history).valid ||
    !validateCommandDiagnosticHistoryEntry(nextEntry).valid
  ) {
    return invalidReport(
      "invalid-history",
      "branch",
      "Invalid history branch input.",
    );
  }

  const duplicate = [...history.past, ...history.future].some(
    (entry) =>
      entry.id === nextEntry.id || entry.commandId === nextEntry.commandId,
  );

  const revisionMatches = nextEntry.beforeRevision === history.logicalRevision;

  return createValidationReport(
    !duplicate && revisionMatches
      ? []
      : [
          createCommandDiagnosticIssue(
            duplicate ? "duplicate-identifier" : "stale-revision",
            "branch",
            "Invalid branch identifier or revision.",
          ),
        ],
    {
      branchCandidate: !duplicate && revisionMatches,

      futureEntriesAffected: history.future.length,

      futureClearRequired: history.future.length > 0,

      futureCleared: false,

      entryRecorded: false,

      branchApplied: false,
    },
  );
}

/* =========================================================
 * 41. HISTORY MERGE ELIGIBILITY
 * ======================================================= */

export function inspectCommandHistoryMerge(
  first,
  second,
  { mergeWindowMs = 250 } = {},
) {
  if (
    !validateCommandDiagnosticHistoryEntry(first).valid ||
    !validateCommandDiagnosticHistoryEntry(second).valid ||
    !Number.isSafeInteger(mergeWindowMs) ||
    mergeWindowMs < 0 ||
    mergeWindowMs > 5000
  ) {
    return invalidReport(
      "invalid-history",
      "merge",
      "Invalid history merge input.",
    );
  }

  const elapsedMs = second.timestampMs - first.timestampMs;

  const sameObjects = sameData(
    [...first.affectedObjectIds].sort(compareText),

    [...second.affectedObjectIds].sort(compareText),
  );

  const eligible =
    first.id !== second.id &&
    first.commandId !== second.commandId &&
    ["transform.move", "transform.rotate", "transform.scale"].includes(
      first.commandType,
    ) &&
    first.commandType === second.commandType &&
    first.mergeKey !== null &&
    first.mergeKey === second.mergeKey &&
    first.transactionId === null &&
    second.transactionId === null &&
    first.afterRevision === second.beforeRevision &&
    sameObjects &&
    elapsedMs >= 0 &&
    elapsedMs <= mergeWindowMs;

  return createValidationReport([], {
    mergeCandidate: eligible,

    elapsedMs,

    mergeWindowMs,

    sameObjects,

    merged: false,

    mergeAuthorized: false,

    inverseCompositionVerified: false,
  });
}

/* =========================================================
 * 42. TRANSACTION GROUPING IN HISTORY
 * ======================================================= */

export function inspectHistoryTransactionGroups(history) {
  if (!validateCommandDiagnosticHistory(history).valid) {
    return invalidReport(
      "invalid-history",
      "history",
      "Invalid history projection.",
    );
  }

  const entries = [...history.past, ...history.future];

  const closed = new Set();

  let previous = null;

  const issues = [];

  const groups = new Map();

  for (const entry of entries) {
    const current = entry.transactionId;

    if (current !== previous) {
      if (previous !== null) {
        closed.add(previous);
      }

      if (current !== null && closed.has(current)) {
        issues.push(
          createCommandDiagnosticIssue(
            "invalid-history",
            current,
            "Transaction history group is not contiguous.",
          ),
        );
      }
    }

    if (current !== null) {
      groups.set(current, (groups.get(current) ?? 0) + 1);
    }

    previous = current;
  }

  const pastGroups = new Set(
    history.past
      .map((entry) => entry.transactionId)
      .filter((id) => id !== null),
  );

  for (const entry of history.future) {
    if (entry.transactionId !== null && pastGroups.has(entry.transactionId)) {
      issues.push(
        createCommandDiagnosticIssue(
          "invalid-history",
          entry.transactionId,
          "History cursor splits an atomic transaction group.",
        ),
      );
    }
  }

  return createValidationReport(issues, {
    transactionGroupCount: groups.size,

    groupingModified: false,

    atomicUndoVerified: false,
  });
}

/* =========================================================
 * 43. GENERAL RESOURCE BUDGET
 * ======================================================= */

export function validateCommandDiagnosticResources(resources) {
  const limits = {
    commands: COMMAND_DIAGNOSTICS_LIMITS.maximumCommands,

    requests: COMMAND_DIAGNOSTICS_LIMITS.maximumRequests,

    transactionCommands:
      COMMAND_DIAGNOSTICS_LIMITS.maximumCommandsPerTransaction,

    affectedObjects: COMMAND_DIAGNOSTICS_LIMITS.maximumAffectedObjects,

    generatedObjects: COMMAND_DIAGNOSTICS_LIMITS.maximumGeneratedObjects,

    historyEntries: COMMAND_DIAGNOSTICS_LIMITS.maximumHistoryEntries,

    payloadBytes: COMMAND_DIAGNOSTICS_LIMITS.maximumPayloadBytes,

    historyBytes: COMMAND_DIAGNOSTICS_LIMITS.maximumHistoryBytes,
  };

  if (
    !isPlainObject(resources) ||
    !validateCommandDiagnosticData(resources, 16384)
  ) {
    return invalidReport(
      "invalid-input",
      "resources",
      "Invalid resource descriptor.",
    );
  }

  const issues = [];

  for (const [key, value] of Object.entries(resources)) {
    if (
      !hasOwn(limits, key) ||
      !Number.isSafeInteger(value) ||
      value < 0 ||
      value > limits[key]
    ) {
      issues.push(
        createCommandDiagnosticIssue(
          "resource-limit",
          key,
          "Unknown resource or exceeded limit.",
        ),
      );
    }
  }

  return createValidationReport(issues, {
    checkedResources: Object.keys(resources).length,

    completeResourceInventoryVerified: false,

    resourcesAllocated: false,
  });
}

/* =========================================================
 * 44. CONFIGURATION DIAGNOSTICS
 * ======================================================= */

export function inspectCommandConfiguration() {
  return Object.freeze([
    runCheck(
      "configuration",
      "coordinates",
      "Command coordinate compatibility",
      () =>
        Object.entries(COMMAND_DIAGNOSTICS_COORDINATES).every(
          ([key, value]) => config.BASIC_TOOLS_COORDINATES?.[key] === value,
        ),
    ),

    runCheck(
      "configuration",
      "atomic-policy",
      "Atomic command policy",
      () =>
        config.BASIC_TOOLS_DEFAULT_CONFIG?.commands?.atomicExecution === true,
    ),

    runCheck(
      "configuration",
      "history-disabled",
      "History execution disabled",
      () => config.BASIC_TOOLS_DEFAULT_CONFIG?.history?.enabled === false,
    ),

    runCheck(
      "configuration",
      "nested-transactions",
      "Nested transactions prohibited",
      () =>
        config.BASIC_TOOLS_DEFAULT_CONFIG?.commands?.allowNestedTransactions ===
        false,
    ),
  ]);
}

/* =========================================================
 * 45. IDENTIFIER DIAGNOSTIC GROUP
 * ======================================================= */

export function inspectCommandIdentifiers(registry = null) {
  return Object.freeze([
    runCheck(
      "identifiers",
      "shared-type-compatibility",
      "Shared and typed command identifiers",
      () => {
        const result = inspectCommandIdentifierCompatibility();

        return {
          status: result.valid ? "passed" : "warning",

          message: result.valid
            ? "Command identifiers match."
            : "Command identifier contracts differ.",

          details: result,
        };
      },
    ),

    registry === null
      ? unverified(
          "registry",
          "registry-projection",
          "Command registry compatibility",
          "No registry projection was supplied.",
        )
      : runCheck(
          "registry",
          "registry-projection",
          "Command registry projection",
          () =>
            validationOutcome(
              validateCommandRegistryProjection(registry),
              "Registry projection accepted.",
              "Registry projection rejected.",
            ),
        ),

    unverified(
      "registry",
      "live-registry",
      "Live registry semantics",
      "Registry lookup, indexing and lifecycle integration require repository verification.",
    ),
  ]);
}

/* =========================================================
 * 46. LIFECYCLE DIAGNOSTIC GROUP
 * ======================================================= */

export function inspectCommandLifecycles() {
  return Object.freeze([
    runCheck(
      "lifecycle",
      "status-compatibility",
      "Command lifecycle compatibility",
      () => {
        const result = inspectCommandLifecycleCompatibility();

        return {
          status: result.valid ? "passed" : "warning",

          message: result.valid
            ? "Lifecycle status contracts match."
            : "Lifecycle contracts differ; no automatic mapping is applied.",

          details: result,
        };
      },
    ),

    unverified(
      "lifecycle",
      "executor-transition",
      "Executor lifecycle transitions",
      "Canonical executor transition semantics remain unverified.",
    ),
  ]);
}

/* =========================================================
 * 47. PAYLOAD DIAGNOSTIC GROUP
 * ======================================================= */

export function inspectCommandPayloads(descriptor = null) {
  if (descriptor === null) {
    return Object.freeze([
      unverified(
        "payload",
        "command-descriptor",
        "Command descriptor validation",
        "No canonical command descriptor supplied.",
      ),
    ]);
  }

  return Object.freeze([
    runCheck(
      "payload",
      "command-descriptor",
      "Canonical command descriptor",
      () =>
        validationOutcome(
          inspectCanonicalCommandDescriptor(descriptor),
          "Descriptor contract accepted.",
          "Descriptor contract rejected.",
        ),
    ),

    runCheck("payload", "command-payload", "Canonical command payload", () =>
      validationOutcome(
        inspectCanonicalCommandPayload(descriptor.type, descriptor.payload),
        "Payload contract accepted.",
        "Payload contract rejected.",
      ),
    ),

    unverified(
      "payload",
      "validation-adapter",
      "Command validation adapter",
      "Descriptor-based and type/payload validators require semantic reconciliation.",
    ),
  ]);
}

/* =========================================================
 * 48. SNAPSHOT DIAGNOSTIC GROUP
 * ======================================================= */

export function inspectCommandSnapshot(snapshot = null, revisionToken = null) {
  if (snapshot === null) {
    return Object.freeze([
      unverified(
        "revision",
        "workspace-snapshot",
        "Workspace snapshot compatibility",
        "No workspace projection was supplied.",
      ),
    ]);
  }

  return Object.freeze([
    runCheck(
      "revision",
      "workspace-snapshot",
      "Workspace snapshot integrity",
      () =>
        validationOutcome(
          validateCommandDiagnosticSnapshot(snapshot),
          "Workspace projection accepted.",
          "Workspace projection rejected.",
        ),
    ),

    revisionToken === null
      ? unverified(
          "revision",
          "snapshot-token",
          "Workspace revision protection",
          "No expected revision token supplied.",
        )
      : runCheck(
          "revision",
          "snapshot-token",
          "Workspace revision protection",
          () =>
            validationOutcome(
              validateCommandDiagnosticRevision(revisionToken, snapshot),
              "Revision and content match.",
              "Revision or content is stale.",
            ),
        ),
  ]);
}

/* =========================================================
 * 49. REQUEST DIAGNOSTIC GROUP
 * ======================================================= */

export function inspectCommandRequests(requests = null, snapshot = null) {
  if (requests === null || snapshot === null) {
    return Object.freeze([
      unverified(
        "request",
        "request-batch",
        "Command request compatibility",
        "No request batch and workspace projection supplied.",
      ),
    ]);
  }

  return Object.freeze([
    runCheck("request", "request-batch", "Request batch integrity", () => {
      const result = inspectCommandRequestBatch(requests, snapshot);

      return {
        ...validationOutcome(
          result,
          "Request projections accepted.",
          "Request batch rejected.",
        ),

        details: {
          requestCount: result.requestCount ?? null,

          overlappingObjects: result.overlappingObjects ?? null,

          actualConcurrencyVerified: false,
        },
      };
    }),

    unverified(
      "concurrency",
      "executor-lock",
      "Executor concurrency protection",
      "Live executor locking and race conditions require runtime verification.",
      "browser-runtime",
    ),
  ]);
}

/* =========================================================
 * 50. PROPOSAL DIAGNOSTIC GROUP
 * ======================================================= */

export function inspectCommandProposals({
  snapshot = null,
  transformProposal = null,
  objectProposal = null,
  atomicResult = null,
  rectangularArray = null,
  polarArray = null,
} = {}) {
  const checks = [];

  function add(category, key, label, available, evaluator) {
    checks.push(
      available
        ? runCheck(category, key, label, () =>
            validationOutcome(
              evaluator(),
              "Diagnostic projection accepted.",
              "Diagnostic projection rejected.",
            ),
          )
        : unverified(
            category,
            key,
            label,
            "Required diagnostic projection not supplied.",
          ),
    );
  }

  add(
    "transform",
    "transform-proposal",
    "Transform proposal integrity",
    transformProposal !== null && snapshot !== null,
    () => validateTransformDiagnosticProposal(transformProposal, snapshot),
  );

  add(
    "object",
    "object-proposal",
    "Object proposal integrity",
    objectProposal !== null,
    () => inspectObjectCommandDiagnosticProposal(objectProposal),
  );

  add(
    "result",
    "atomic-result",
    "Atomic result integrity",
    atomicResult !== null,
    () => validateAtomicCommandDiagnosticResult(atomicResult),
  );

  add(
    "array",
    "rectangular-budget",
    "Rectangular array resource budget",
    rectangularArray !== null,
    () => inspectRectangularArrayBudget(rectangularArray),
  );

  add(
    "array",
    "polar-budget",
    "Polar array resource budget",
    polarArray !== null,
    () => inspectPolarArrayBudget(polarArray),
  );

  checks.push(
    unverified(
      "transform",
      "mirror-affine",
      "Mirror affine representation",
      "Reflection parity and affine transformation semantics require provider-specific verification.",
    ),

    unverified(
      "object",
      "duplicate-delete",
      "Duplicate and delete provider compatibility",
      "Provider-specific dependencies and proposal semantics remain unverified.",
    ),
  );

  return Object.freeze(checks);
}

/* =========================================================
 * 51. TRANSACTION DIAGNOSTIC GROUP
 * ======================================================= */

export function inspectCommandTransactions(transaction = null) {
  if (transaction === null) {
    return Object.freeze([
      unverified(
        "transaction",
        "transaction-projection",
        "Transaction diagnostics",
        "No transaction projection supplied.",
      ),
    ]);
  }

  return Object.freeze([
    runCheck(
      "transaction",
      "transaction-projection",
      "Transaction descriptor integrity",
      () =>
        validationOutcome(
          validateTransactionDiagnosticProjection(transaction),
          "Transaction projection accepted.",
          "Transaction projection rejected.",
        ),
    ),

    runCheck(
      "transaction",
      "dependency-order",
      "Transaction dependency ordering",
      () => {
        const result = inspectTransactionDependencyOrder(transaction);

        return {
          status: result.valid ? "passed" : "failed",

          message: result.valid
            ? "Acyclic dependency order established."
            : "Invalid or cyclic transaction dependencies.",

          details: {
            order: result.order,

            cyclic: result.cyclic ?? null,

            executionAuthorized: false,
          },
        };
      },
      "pure-function",
    ),

    runCheck(
      "transaction",
      "object-conflicts",
      "Overlapping transaction objects",
      () => {
        const result = inspectTransactionObjectConflicts(transaction);

        return {
          status: !result.complete
            ? "unverified"
            : result.valid
              ? "passed"
              : "failed",

          message: "Unordered object overlap analysis completed.",

          details: {
            conflictCount: result.conflictCount ?? null,

            complete: result.complete,

            orderedWritesVerified: false,
          },
        };
      },
      "pure-function",
    ),
  ]);
}

/* =========================================================
 * 52. HISTORY DIAGNOSTIC GROUP
 * ======================================================= */

export function inspectCommandHistory(history = null) {
  if (history === null) {
    return Object.freeze([
      unverified(
        "history",
        "history-projection",
        "Command history diagnostics",
        "No history projection supplied.",
      ),
    ]);
  }

  return Object.freeze([
    runCheck(
      "history",
      "history-projection",
      "History entries and cursor",
      () =>
        validationOutcome(
          validateCommandDiagnosticHistory(history),
          "History projection accepted.",
          "History projection rejected.",
        ),
    ),

    runCheck(
      "history",
      "transaction-groups",
      "History transaction grouping",
      () =>
        validationOutcome(
          inspectHistoryTransactionGroups(history),
          "Transaction groups are contiguous.",
          "Invalid transaction history grouping.",
        ),
    ),

    runCheck(
      "undo-redo",
      "eligibility",
      "Undo and redo candidate availability",
      () => {
        const result = inspectCommandUndoRedoEligibility(history);

        return {
          status: result.valid ? "passed" : "failed",

          message:
            "Candidate availability inspected; execution remains disabled.",

          details: result,
        };
      },
    ),

    unverified(
      "history",
      "inverse-operations",
      "History inverse operations",
      "Exact inverse operation and atomic restoration semantics remain unverified.",
    ),
  ]);
}

/* =========================================================
 * 53. RESTRICTION DIAGNOSTICS
 * ======================================================= */

export function inspectCommandDiagnosticRestrictions() {
  const features = config.BASIC_TOOLS_FEATURES;

  return Object.freeze([
    ...REQUIRED_CONFIG_FLAGS.map((key) =>
      runCheck(
        "restrictions",

        key.toLowerCase(),

        `${key} disabled`,

        () => ({
          status:
            features?.[key] === false
              ? "passed"
              : features?.[key] === undefined
                ? "unverified"
                : "failed",

          severity: features?.[key] === false ? "info" : "critical",

          message:
            features?.[key] === false
              ? "Capability explicitly disabled."
              : "Disabled capability not established.",
        }),
      ),
    ),

    runCheck(
      "restrictions",
      "object-execution",
      "Object command execution boundary",
      () =>
        objectCommands.OBJECT_COMMANDS_EXECUTION_ENABLED === false &&
        objectCommands.OBJECT_COMMANDS_MATERIALIZATION_ENABLED === false,
    ),

    runCheck(
      "restrictions",
      "diagnostic-boundary",
      "Local diagnostic restrictions",
      () =>
        Object.values(COMMAND_DIAGNOSTICS_RESTRICTIONS).every(
          (value) => value === false,
        ),
    ),

    unverified(
      "restrictions",
      "executor-boundary",
      "Executor execution boundary",
      "Executor, transaction and history module side effects require source and runtime verification.",
    ),
  ]);
}

/* =========================================================
 * 54. INTEGRATION DIAGNOSTICS
 * ======================================================= */

export const COMMAND_UI_INTEGRATION_CONTRACTS = freezeOwned([
  {
    key: "workspace-store",
    path: "../store/workspaceStore.js",
    label: "Workspace Zustand store",
  },

  {
    key: "history-hook",
    path: "../hooks/useCommandHistory.js",
    label: "Command history hook",
  },

  {
    key: "history-panel",
    path: "../components/history/CommandHistoryPanel.jsx",
    label: "Command history panel",
  },

  {
    key: "workspace-page",
    path: "../pages/WorkspacePage.jsx",
    label: "Workspace page integration",
  },
]);

export function inspectCommandUIIntegration() {
  return Object.freeze([
    ...COMMAND_UI_INTEGRATION_CONTRACTS.map((item) =>
      unverified(
        "integration",

        item.key,

        item.label,

        `Repository verification required: ${item.path}`,
      ),
    ),

    unverified(
      "integration",
      "executor-routing",
      "Command provider routing",
      "Provider request and result adapters remain unverified.",
    ),

    unverified(
      "integration",
      "transaction-adapter",
      "Transaction integration",
      "Diagnostic transaction projections are not canonical transaction contracts.",
    ),

    unverified(
      "integration",
      "history-adapter",
      "History integration",
      "History projection ordering and logical revisions require reconciliation.",
    ),

    unverified(
      "integration",
      "centralized-theme",
      "Centralized Material UI theme",
      "History panel styling and workspace tokens require browser verification.",
      "browser-runtime",
    ),

    unverified(
      "integration",
      "selector-performance",
      "Optimized workspace selectors",
      "Live subscriptions and re-render performance remain unverified.",
      "browser-runtime",
    ),

    unverified(
      "integration",
      "scrollbar-policy",
      "Workspace scrollbar policy",
      "Hidden scrollbar styling and retained scrolling require browser verification.",
      "browser-runtime",
    ),
  ]);
}

/* =========================================================
 * 55. TECHNICAL ACCEPTANCE GATES
 * ======================================================= */

export function inspectCommandAcceptanceGates() {
  const gates = [
    [
      "phase-four",
      "Phase 4 technical acceptance",
      "Workspace and exact CAD feasibility gates remain pending.",
    ],

    [
      "phase-five",
      "Phase 5 technical acceptance",
      "Phase 5.1 through Phase 5.6 acceptance remains pending.",
    ],

    [
      "command-execution",
      "Active command execution",
      "Active command execution is prohibited.",
    ],

    [
      "atomic-commit",
      "Atomic command commit",
      "No actual workspace commit is performed.",
    ],

    ["rollback", "Transaction rollback", "Actual rollback remains disabled."],

    [
      "undo-redo",
      "Deterministic undo and redo",
      "Actual undo and redo remain disabled.",
    ],

    [
      "exact-geometry",
      "Exact CAD geometry",
      "Exact geometry remains unverified.",
    ],

    [
      "manufacturing",
      "Manufacturing feasibility",
      "Manufacturing validation remains disabled.",
    ],

    [
      "phase-three",
      "Deferred Phase 3 steps",
      "All five unresolved Phase 3 steps remain deferred.",
    ],
  ];

  return Object.freeze(
    gates.map(([key, label, message]) =>
      unverified("acceptance", key, label, message, "technical-acceptance"),
    ),
  );
}

/* =========================================================
 * 56. COLLECTION VALIDATION
 * ======================================================= */

export function validateCommandDiagnosticCollection(diagnostics) {
  if (
    !Array.isArray(diagnostics) ||
    diagnostics.length > COMMAND_DIAGNOSTICS_LIMITS.maximumDiagnostics ||
    !validateCommandDiagnosticData(diagnostics)
  ) {
    return false;
  }

  const ids = new Set();

  for (const item of diagnostics) {
    if (!validateCommandDiagnosticDescriptor(item) || ids.has(item.id)) {
      return false;
    }

    ids.add(item.id);
  }

  return true;
}

/* =========================================================
 * 57. DIAGNOSTIC SUMMARY
 * ======================================================= */

function summarizeValidated(diagnostics) {
  const summary = {
    total: diagnostics.length,

    passed: 0,

    failed: 0,

    warning: 0,

    skipped: 0,

    unverified: 0,

    criticalFailures: 0,

    evaluated: 0,

    passPercentage: null,

    coveragePercentage: 0,
  };

  for (const item of diagnostics) {
    summary[item.status]++;

    if (item.status === "failed" && item.severity === "critical") {
      summary.criticalFailures++;
    }
  }

  summary.evaluated = summary.passed + summary.failed + summary.warning;

  if (summary.evaluated > 0) {
    summary.passPercentage = Number(
      ((summary.passed / summary.evaluated) * 100).toFixed(2),
    );
  }

  if (summary.total > 0) {
    summary.coveragePercentage = Number(
      ((summary.evaluated / summary.total) * 100).toFixed(2),
    );
  }

  return Object.freeze(summary);
}

export function summarizeCommandDiagnostics(diagnostics) {
  if (!validateCommandDiagnosticCollection(diagnostics)) {
    throw new CommandDiagnosticError(
      "invalid-input",
      "Invalid diagnostic collection.",
    );
  }

  return summarizeValidated(diagnostics);
}

export function summarizeCommandDiagnosticsByCategory(diagnostics) {
  if (!validateCommandDiagnosticCollection(diagnostics)) {
    throw new CommandDiagnosticError(
      "invalid-input",
      "Invalid diagnostic collection.",
    );
  }

  return Object.freeze(
    CATEGORY_VALUES.map((category) =>
      Object.freeze({
        category,

        ...summarizeValidated(
          diagnostics.filter((item) => item.category === category),
        ),
      }),
    ),
  );
}

/* =========================================================
 * 58. ISOLATED FIXTURES
 * ======================================================= */

function fixtureTransform() {
  return {
    position: {
      x: 0,
      y: 0,
      z: 0,
    },

    rotation: {
      x: 0,
      y: 0,
      z: 0,
    },

    scale: {
      x: 1,
      y: 1,
      z: 1,
    },

    rotationOrder: "XYZ",
  };
}

function fixtureSnapshot() {
  return {
    workspaceId: "fixture-workspace",

    revision: 1,

    ...COMMAND_DIAGNOSTICS_COORDINATES,

    objects: [
      {
        id: "object-001",

        revision: 1,

        visible: true,

        locked: false,

        transform: fixtureTransform(),
      },
    ],

    selectedIds: ["object-001"],

    activeId: "object-001",
  };
}

function fixtureTransaction(commands) {
  return {
    id: "fixture-transaction",

    atomic: true,

    executionEnabled: false,

    commitEnabled: false,

    rollbackEnabled: false,

    commands,
  };
}

function fixtureHistoryEntry(overrides = {}) {
  return {
    id: "history-001",

    commandId: "command-001",

    commandType: "transform.move",

    transactionId: null,

    beforeRevision: 1,

    afterRevision: 2,

    affectedObjectIds: ["object-001"],

    mergeKey: "move-object-001",

    timestampMs: 1000,

    recorded: false,

    undoEnabled: false,

    redoEnabled: false,

    ...overrides,
  };
}

function fixtureHistory() {
  return {
    past: [fixtureHistoryEntry()],

    future: [],

    cursor: 1,

    baseRevision: 1,

    logicalRevision: 2,

    executionEnabled: false,

    persistenceEnabled: false,
  };
}

function fixtureDiagnostic(overrides = {}) {
  return createCommandDiagnosticDescriptor({
    category: "configuration",

    key: "fixture",

    label: "Command diagnostic fixture",

    status: "passed",

    message: "Fixture accepted.",

    ...overrides,
  });
}

function fixtureRequest(snapshot) {
  return {
    requestId: "request-001",

    commandId: "command-001",

    commandType: "transform.move",

    workspaceId: snapshot.workspaceId,

    expectedRevision: snapshot.revision,

    revisionToken: createCommandDiagnosticRevisionToken(snapshot),

    objectIds: ["object-001"],

    timeoutMs: 5000,

    executionEnabled: false,

    commitEnabled: false,
  };
}

/* =========================================================
 * 59. ISOLATED PURE-FUNCTION SELF-CHECKS
 * ======================================================= */

export function runCommandDiagnosticsSelfChecks() {
  const checks = [];

  function check(key, label, evaluator) {
    if (checks.length >= COMMAND_DIAGNOSTICS_LIMITS.maximumSelfChecks) {
      throw new CommandDiagnosticError(
        "resource-limit",
        "Self-check budget exceeded.",
      );
    }

    checks.push(
      runCheck("self-checks", key, label, evaluator, "pure-function"),
    );
  }

  check(
    "identifier",
    "Deterministic diagnostic identifier",
    () =>
      createCommandDiagnosticIdentifier("history", "fixture") ===
      "command:history:fixture",
  );

  check(
    "reserved-id",
    "Reserved identifier rejected",
    () => !isCommandDiagnosticIdentifier("constructor"),
  );

  check("descriptor", "Immutable diagnostic descriptor", () => {
    const item = fixtureDiagnostic();

    return Object.isFrozen(item) && validateCommandDiagnosticDescriptor(item);
  });

  check(
    "execution-flag",
    "Active diagnostic execution rejected",
    () =>
      !validateCommandDiagnosticDescriptor({
        ...fixtureDiagnostic(),

        executionEnabled: true,
      }),
  );

  check(
    "acceptance-flag",
    "Automatic acceptance rejected",
    () =>
      !validateCommandDiagnosticDescriptor({
        ...fixtureDiagnostic(),

        technicalAcceptanceGranted: true,
      }),
  );

  check(
    "runtime-claim",
    "Unsupported runtime certification rejected",
    () =>
      !validateCommandDiagnosticDescriptor({
        ...fixtureDiagnostic(),

        verificationLevel: "browser-runtime",
      }),
  );

  check(
    "duplicate-diagnostic",
    "Duplicate diagnostic identifiers rejected",
    () => {
      const item = fixtureDiagnostic();

      return !validateCommandDiagnosticCollection([item, item]);
    },
  );

  check("serializable-cycle", "Cyclic data rejected", () => {
    const value = {};

    value.self = value;

    return !validateCommandDiagnosticData(value);
  });

  check(
    "transform-valid",
    "Valid transform accepted",
    () => validateCommandDiagnosticTransform(fixtureTransform()).valid,
  );

  check("transform-negative-scale", "Negative scale rejected", () => {
    const transform = fixtureTransform();

    transform.scale.x = -1;

    return !validateCommandDiagnosticTransform(transform).valid;
  });

  check(
    "snapshot",
    "Valid workspace projection",
    () => validateCommandDiagnosticSnapshot(fixtureSnapshot()).valid,
  );

  check("snapshot-duplicate", "Duplicate workspace object rejected", () => {
    const snapshot = fixtureSnapshot();

    snapshot.objects.push(snapshot.objects[0]);

    return !validateCommandDiagnosticSnapshot(snapshot).valid;
  });

  check("snapshot-stale-selection", "Stale selection rejected", () => {
    const snapshot = fixtureSnapshot();

    snapshot.selectedIds = ["missing"];

    return !validateCommandDiagnosticSnapshot(snapshot).valid;
  });

  check("revision-match", "Matching revision token", () => {
    const snapshot = fixtureSnapshot();

    const token = createCommandDiagnosticRevisionToken(snapshot);

    return validateCommandDiagnosticRevision(token, snapshot).valid;
  });

  check("revision-stale", "Stale workspace revision rejected", () => {
    const snapshot = fixtureSnapshot();

    const token = createCommandDiagnosticRevisionToken(snapshot);

    snapshot.revision++;

    return !validateCommandDiagnosticRevision(token, snapshot).valid;
  });

  check("content-change", "Same-revision content change rejected", () => {
    const snapshot = fixtureSnapshot();

    const token = createCommandDiagnosticRevisionToken(snapshot);

    snapshot.objects[0].transform.position.x = 10;

    return !validateCommandDiagnosticRevision(token, snapshot).valid;
  });

  check("selection-locked", "Locked object eligibility rejected", () => {
    const snapshot = fixtureSnapshot();

    snapshot.objects[0].locked = true;

    return !validateCommandDiagnosticSelection(["object-001"], snapshot).valid;
  });

  check("request-valid", "Valid request projection", () => {
    const snapshot = fixtureSnapshot();

    return validateCommandDiagnosticRequest(fixtureRequest(snapshot), snapshot)
      .valid;
  });

  check("request-duplicate", "Duplicate request rejected", () => {
    const snapshot = fixtureSnapshot();

    const request = fixtureRequest(snapshot);

    return !inspectCommandRequestBatch([request, request], snapshot).valid;
  });

  check(
    "cancelled",
    "Cancelled request blocked",
    () =>
      inspectCommandCancellation({
        cancelled: true,
        elapsedMs: 10,
        timeoutMs: 5000,
      }).blocked,
  );

  check(
    "timeout",
    "Timeout boundary detected",
    () =>
      inspectCommandCancellation({
        cancelled: false,
        elapsedMs: 5000,
        timeoutMs: 5000,
      }).timedOut,
  );

  check(
    "rectangular-budget",
    "Rectangular array budget",
    () =>
      inspectRectangularArrayBudget({
        rows: 2,
        columns: 3,
        layers: 1,
      }).generatedObjects === 5,
  );

  check(
    "rectangular-overflow",
    "Oversized rectangular array rejected",
    () =>
      !inspectRectangularArrayBudget({
        rows: 100,
        columns: 100,
        layers: 100,
      }).valid,
  );

  check(
    "polar-budget",
    "Polar array budget",
    () =>
      inspectPolarArrayBudget({
        count: 6,
      }).generatedObjects === 5,
  );

  check(
    "polar-invalid",
    "Invalid polar count rejected",
    () =>
      !inspectPolarArrayBudget({
        count: 1,
      }).valid,
  );

  check("transaction-order", "Deterministic transaction ordering", () => {
    const transaction = fixtureTransaction([
      {
        id: "b",
        dependsOn: ["a"],
        affectedObjectIds: [],
      },
      {
        id: "a",
        dependsOn: [],
        affectedObjectIds: [],
      },
    ]);

    return sameData(inspectTransactionDependencyOrder(transaction).order, [
      "a",
      "b",
    ]);
  });

  check(
    "transaction-cycle",
    "Cyclic dependencies rejected",
    () =>
      inspectTransactionDependencyOrder(
        fixtureTransaction([
          {
            id: "a",
            dependsOn: ["b"],
            affectedObjectIds: [],
          },
          {
            id: "b",
            dependsOn: ["a"],
            affectedObjectIds: [],
          },
        ]),
      ).cyclic === true,
  );

  check(
    "transaction-missing",
    "Missing dependency rejected",
    () =>
      !validateTransactionDiagnosticProjection(
        fixtureTransaction([
          {
            id: "a",
            dependsOn: ["missing"],
            affectedObjectIds: [],
          },
        ]),
      ).valid,
  );

  check(
    "transaction-conflict",
    "Unordered object conflict detected",
    () =>
      inspectTransactionObjectConflicts(
        fixtureTransaction([
          {
            id: "a",
            dependsOn: [],
            affectedObjectIds: ["object-001"],
          },
          {
            id: "b",
            dependsOn: [],
            affectedObjectIds: ["object-001"],
          },
        ]),
      ).conflictCount === 1,
  );

  check(
    "transaction-ordered",
    "Ordered overlap is not an unordered conflict",
    () =>
      inspectTransactionObjectConflicts(
        fixtureTransaction([
          {
            id: "a",
            dependsOn: [],
            affectedObjectIds: ["object-001"],
          },
          {
            id: "b",
            dependsOn: ["a"],
            affectedObjectIds: ["object-001"],
          },
        ]),
      ).valid,
  );

  check(
    "atomic-failure",
    "Partial failed result rejected",
    () =>
      !validateAtomicCommandDiagnosticResult({
        requestId: "request-001",

        status: "failed",

        valid: false,

        atomic: true,

        proposals: [
          {
            objectId: "object-001",
            committed: false,
            executionEnabled: false,
          },
        ],

        committed: false,

        executionEnabled: false,

        workspaceMutated: false,

        rollbackPerformed: false,
      }).valid,
  );

  check(
    "history-entry",
    "Valid history entry projection",
    () => validateCommandDiagnosticHistoryEntry(fixtureHistoryEntry()).valid,
  );

  check(
    "history-cursor",
    "Valid history cursor",
    () => validateCommandDiagnosticHistory(fixtureHistory()).valid,
  );

  check("history-invalid-cursor", "Invalid history cursor rejected", () => {
    const history = fixtureHistory();

    history.cursor = 2;

    return !validateCommandDiagnosticHistory(history).valid;
  });

  check("undo-disabled", "Undo candidate does not authorize undo", () => {
    const result = inspectCommandUndoRedoEligibility(fixtureHistory());

    return result.undoCandidateAvailable && result.canUndo === false;
  });

  check(
    "history-merge",
    "Continuous transform merge candidate",
    () =>
      inspectCommandHistoryMerge(
        fixtureHistoryEntry(),

        fixtureHistoryEntry({
          id: "history-002",
          commandId: "command-002",
          beforeRevision: 2,
          afterRevision: 3,
          timestampMs: 1100,
        }),
      ).mergeCandidate,
  );

  check(
    "history-merge-expired",
    "Expired merge window rejected",
    () =>
      !inspectCommandHistoryMerge(
        fixtureHistoryEntry(),

        fixtureHistoryEntry({
          id: "history-002",
          commandId: "command-002",
          beforeRevision: 2,
          afterRevision: 3,
          timestampMs: 2000,
        }),
      ).mergeCandidate,
  );

  check("history-branch", "History branch remains unapplied", () => {
    const result = inspectCommandHistoryBranch(
      fixtureHistory(),

      fixtureHistoryEntry({
        id: "history-002",
        commandId: "command-002",
        beforeRevision: 2,
        afterRevision: 3,
      }),
    );

    return result.branchCandidate && result.branchApplied === false;
  });

  check(
    "history-group",
    "Transaction grouping validation",
    () => inspectHistoryTransactionGroups(fixtureHistory()).valid,
  );

  check(
    "resource-budget",
    "Command resource limit enforced",
    () =>
      !validateCommandDiagnosticResources({
        affectedObjects: 1001,
      }).valid,
  );

  check("input-preservation", "Caller-owned data remains unchanged", () => {
    const details = {
      nested: {
        value: 1,
      },
    };

    const item = fixtureDiagnostic({ details });

    return (
      !Object.isFrozen(details) &&
      !Object.isFrozen(details.nested) &&
      Object.isFrozen(item.details.nested)
    );
  });

  check("summary", "Diagnostic summary accuracy", () => {
    const summary = summarizeCommandDiagnostics([
      fixtureDiagnostic({
        key: "pass",
      }),

      fixtureDiagnostic({
        key: "unknown",
        status: "unverified",
      }),
    ]);

    return (
      summary.total === 2 &&
      summary.passed === 1 &&
      summary.unverified === 1 &&
      summary.coveragePercentage === 50
    );
  });

  check("restrictions", "All local restricted capabilities disabled", () =>
    Object.values(COMMAND_DIAGNOSTICS_RESTRICTIONS).every(
      (value) => value === false,
    ),
  );

  check("acceptance", "Technical acceptance remains pending", () =>
    inspectCommandAcceptanceGates().every(
      (item) => item.status === "unverified",
    ),
  );

  const summary = summarizeValidated(checks);

  return freezeOwned({
    version: COMMAND_DIAGNOSTICS_VERSION,

    phase: COMMAND_DIAGNOSTICS_PHASE,

    passed: summary.total > 0 && summary.passed === summary.total,

    checks,

    summary,

    executionEnabled: false,

    browserRuntimeVerified: false,

    technicallyAccepted: false,
  });
}

/* =========================================================
 * 60. ATOMIC DIAGNOSTIC COLLECTOR
 * ======================================================= */

function createCollector(maximum) {
  const items = [];

  const ids = new Set();

  function append(collection) {
    if (
      !Array.isArray(collection) ||
      items.length + collection.length > maximum
    ) {
      throw new CommandDiagnosticError(
        "resource-limit",
        "Diagnostic collection limit exceeded.",
      );
    }

    const pending = new Set();

    for (const item of collection) {
      if (
        !validateCommandDiagnosticDescriptor(item) ||
        ids.has(item.id) ||
        pending.has(item.id)
      ) {
        throw new CommandDiagnosticError(
          "invalid-descriptor",
          "Invalid or duplicate diagnostic.",
        );
      }

      pending.add(item.id);
    }

    for (const item of collection) {
      ids.add(item.id);

      items.push(item);
    }
  }

  function collect() {
    return Object.freeze(
      [...items].sort((first, second) => compareText(first.id, second.id)),
    );
  }

  return Object.freeze({
    append,
    collect,
  });
}

/* =========================================================
 * 61. REPORT STATUS
 * ======================================================= */

function resolveStatus(summary) {
  if (summary.failed > 0) {
    return "failed";
  }

  if (summary.warning > 0) {
    return "warning";
  }

  if (summary.unverified > 0 || summary.skipped > 0 || summary.total === 0) {
    return "unverified";
  }

  return "passed";
}

function reportBase() {
  return {
    version: COMMAND_DIAGNOSTICS_VERSION,

    phase: COMMAND_DIAGNOSTICS_PHASE,

    contractVersion: COMMAND_DIAGNOSTICS_CONTRACT_VERSION,

    mode: COMMAND_DIAGNOSTICS_MODE,

    atomic: true,

    coordinates: COMMAND_DIAGNOSTICS_COORDINATES,

    restrictions: COMMAND_DIAGNOSTICS_RESTRICTIONS,

    executionEnabled: false,

    mutationEnabled: false,

    commandsExecuted: false,

    transactionsExecuted: false,

    rollbackPerformed: false,

    historyRecorded: false,

    undoExecuted: false,

    redoExecuted: false,

    workspaceMutated: false,

    geometryGenerated: false,

    integrationVerified: false,

    browserRuntimeVerified: false,

    exactGeometryVerified: false,

    manufacturingVerified: false,

    projectPersistenceEnabled: false,

    technicallyAccepted: false,

    deferredPhaseThreeSteps: 5,
  };
}

function failedReport(error) {
  return freezeOwned({
    ...reportBase(),

    status: "failed",

    valid: false,

    complete: false,

    passed: false,

    noDetectedFailures: false,

    diagnostics: [],

    summary: summarizeValidated([]),

    categories: [],

    error: {
      code:
        typeof error?.code === "string"
          ? error.code.slice(0, 128)
          : "diagnostic-exception",

      message: safeMessage(error),
    },
  });
}

/* =========================================================
 * 62. CENTRALIZED COMMAND DIAGNOSTIC REPORT
 * ======================================================= */

export function createCommandDiagnostics({
  options = {},
  registry = null,
  descriptor = null,
  snapshot = null,
  revisionToken = null,
  requests = null,
  transformProposal = null,
  objectProposal = null,
  atomicResult = null,
  rectangularArray = null,
  polarArray = null,
  transaction = null,
  history = null,
} = {}) {
  try {
    const normalized = normalizeCommandDiagnosticOptions(options);

    const collector = createCollector(normalized.maximumDiagnostics);

    function include(enabled, category, key, label, provider) {
      collector.append(enabled ? provider() : [skipped(category, key, label)]);
    }

    include(
      normalized.includeDependencies,
      "dependencies",
      "dependency-group",
      "Command dependencies",
      inspectCommandDiagnosticDependencies,
    );

    collector.append(inspectCommandConfiguration());

    include(
      normalized.includeIdentifiers,
      "identifiers",
      "identifier-group",
      "Command identifiers",
      () => inspectCommandIdentifiers(registry),
    );

    include(
      normalized.includeLifecycle,
      "lifecycle",
      "lifecycle-group",
      "Command lifecycle",
      inspectCommandLifecycles,
    );

    include(
      normalized.includePayload,
      "payload",
      "payload-group",
      "Command payloads",
      () => inspectCommandPayloads(descriptor),
    );

    include(
      normalized.includeSnapshot,
      "revision",
      "snapshot-group",
      "Workspace snapshot",
      () => inspectCommandSnapshot(snapshot, revisionToken),
    );

    include(
      normalized.includeRequests,
      "request",
      "request-group",
      "Command requests",
      () => inspectCommandRequests(requests, snapshot),
    );

    include(
      normalized.includeProposals,
      "result",
      "proposal-group",
      "Command proposals",
      () =>
        inspectCommandProposals({
          snapshot,
          transformProposal,
          objectProposal,
          atomicResult,
          rectangularArray,
          polarArray,
        }),
    );

    include(
      normalized.includeTransactions,
      "transaction",
      "transaction-group",
      "Command transactions",
      () => inspectCommandTransactions(transaction),
    );

    include(
      normalized.includeHistory,
      "history",
      "history-group",
      "Command history",
      () => inspectCommandHistory(history),
    );

    include(
      normalized.includeIntegration,
      "integration",
      "integration-group",
      "Command integration",
      inspectCommandUIIntegration,
    );

    /*
     * Restrictions and acceptance gates
     * cannot be disabled through options.
     */

    collector.append(inspectCommandDiagnosticRestrictions());

    collector.append(inspectCommandAcceptanceGates());

    include(
      normalized.includeSelfChecks,
      "self-checks",
      "self-check-group",
      "Command diagnostic self-checks",
      () => runCommandDiagnosticsSelfChecks().checks,
    );

    const diagnostics = collector.collect();

    const summary = summarizeCommandDiagnostics(diagnostics);

    const status = resolveStatus(summary);

    return cloneData({
      ...reportBase(),

      status,

      valid: true,

      complete: true,

      passed: status === "passed",

      noDetectedFailures: summary.failed === 0,

      diagnostics,

      summary,

      categories: summarizeCommandDiagnosticsByCategory(diagnostics),

      options: normalized,

      error: null,
    });
  } catch (error) {
    return failedReport(error);
  }
}

/* =========================================================
 * 63. REPORT VALIDATION
 * ======================================================= */

export function validateCommandDiagnosticReport(report) {
  const rejected = Object.freeze({
    valid: false,

    technicallyAccepted: false,

    originAuthenticated: false,
  });

  if (!isPlainObject(report) || !validateCommandDiagnosticData(report)) {
    return rejected;
  }

  const base = reportBase();

  if (
    !Object.entries(base).every(
      ([key, value]) => hasOwn(report, key) && sameData(report[key], value),
    ) ||
    !validateCommandDiagnosticCollection(report.diagnostics)
  ) {
    return rejected;
  }

  const summary = summarizeValidated(report.diagnostics);

  if (!sameData(report.summary, summary)) {
    return rejected;
  }

  if (report.valid === false && report.complete === false) {
    return Object.freeze({
      valid:
        report.status === "failed" &&
        report.passed === false &&
        report.noDetectedFailures === false &&
        report.diagnostics.length === 0 &&
        Array.isArray(report.categories) &&
        report.categories.length === 0 &&
        isPlainObject(report.error),

      complete: false,

      technicallyAccepted: false,

      originAuthenticated: false,
    });
  }

  const items = new Map(report.diagnostics.map((item) => [item.id, item]));

  const gatesValid = inspectCommandAcceptanceGates().every(
    (gate) =>
      items.get(gate.id)?.status === "unverified" &&
      items.get(gate.id)?.verificationLevel === "technical-acceptance",
  );

  const restrictionsValid = inspectCommandDiagnosticRestrictions().every(
    (check) => items.get(check.id)?.status === check.status,
  );

  const status = resolveStatus(summary);

  let optionsValid = false;

  try {
    optionsValid = sameData(
      report.options,
      normalizeCommandDiagnosticOptions(report.options),
    );
  } catch {
    optionsValid = false;
  }

  return Object.freeze({
    valid:
      report.valid === true &&
      report.complete === true &&
      report.error === null &&
      report.status === status &&
      report.passed === (status === "passed") &&
      report.noDetectedFailures === (summary.failed === 0) &&
      gatesValid &&
      restrictionsValid &&
      optionsValid &&
      report.diagnostics.length <= report.options.maximumDiagnostics &&
      sameData(
        report.categories,
        summarizeCommandDiagnosticsByCategory(report.diagnostics),
      ),

    complete: report.complete === true,

    technicallyAccepted: false,

    originAuthenticated: false,
  });
}

/* =========================================================
 * 64. DIAGNOSTIC FILTERING
 * ======================================================= */

export function filterCommandDiagnostics(
  diagnostics,
  { statuses = null, categories = null, search = "" } = {},
) {
  if (
    !validateCommandDiagnosticCollection(diagnostics) ||
    (statuses !== null &&
      (!Array.isArray(statuses) ||
        statuses.length > STATUS_VALUES.length ||
        !statuses.every((value) => STATUS_VALUES.includes(value)))) ||
    (categories !== null &&
      (!Array.isArray(categories) ||
        categories.length > CATEGORY_VALUES.length ||
        !categories.every((value) => CATEGORY_VALUES.includes(value)))) ||
    typeof search !== "string" ||
    search.length > 256
  ) {
    throw new CommandDiagnosticError(
      "invalid-input",
      "Invalid diagnostic filter.",
    );
  }

  const query = search.trim().toLowerCase();

  return cloneData(
    diagnostics.filter((item) => {
      const statusMatches = statuses === null || statuses.includes(item.status);

      const categoryMatches =
        categories === null || categories.includes(item.category);

      const searchMatches =
        query.length === 0 ||
        [item.id, item.label, item.message, item.category].some((value) =>
          value.toLowerCase().includes(query),
        );

      return statusMatches && categoryMatches && searchMatches;
    }),
  );
}

export function getFailedCommandDiagnostics(report) {
  return filterCommandDiagnostics(report?.diagnostics ?? [], {
    statuses: ["failed"],
  });
}

export function getUnverifiedCommandDiagnostics(report) {
  return filterCommandDiagnostics(report?.diagnostics ?? [], {
    statuses: ["unverified"],
  });
}

export function getCommandDiagnosticWarnings(report) {
  return filterCommandDiagnostics(report?.diagnostics ?? [], {
    statuses: ["warning"],
  });
}

/* =========================================================
 * 65. REPORT SERIALIZATION
 * ======================================================= */

export function serializeCommandDiagnosticReport(
  report,
  { pretty = true } = {},
) {
  if (
    typeof pretty !== "boolean" ||
    !validateCommandDiagnosticReport(report).valid
  ) {
    throw new CommandDiagnosticError(
      "invalid-input",
      "Invalid diagnostic report.",
    );
  }

  const serialized = JSON.stringify(report, null, pretty ? 2 : 0);

  if (byteLength(serialized) > COMMAND_DIAGNOSTICS_LIMITS.maximumReportBytes) {
    throw new CommandDiagnosticError(
      "resource-limit",
      "Serialized report exceeds byte limit.",
    );
  }

  return serialized;
}

/* =========================================================
 * 66. CONSOLE REPORT
 * ======================================================= */

export function createCommandDiagnosticConsoleRows(report) {
  if (!validateCommandDiagnosticReport(report).valid) {
    throw new CommandDiagnosticError(
      "invalid-input",
      "Invalid diagnostic report.",
    );
  }

  return freezeOwned(
    report.diagnostics.map((item) => ({
      category: item.category,

      label: item.label,

      status: item.status,

      severity: item.severity,

      verification: item.verificationLevel,

      message: item.message,
    })),
  );
}

export function printCommandDiagnosticReport(report) {
  if (!validateCommandDiagnosticReport(report).valid) {
    throw new CommandDiagnosticError(
      "invalid-input",
      "Invalid diagnostic report.",
    );
  }

  const summary = report.summary;

  return [
    "JewelCAD Studio — Command Diagnostics",

    `Version: ${report.version}`,

    `Phase: ${report.phase}`,

    `Status: ${report.status}`,

    `Complete: ${report.complete}`,

    `Total: ${summary.total}`,

    `Passed: ${summary.passed}`,

    `Failed: ${summary.failed}`,

    `Warnings: ${summary.warning}`,

    `Skipped: ${summary.skipped}`,

    `Unverified: ${summary.unverified}`,

    `Coverage: ${summary.coveragePercentage}%`,

    "Command execution: Disabled",

    "Transaction execution: Disabled",

    "Rollback execution: Disabled",

    "Undo/redo execution: Disabled",

    "Workspace mutation: Disabled",

    "Geometry generation: Disabled",

    "Project persistence: Disabled",

    "Technical acceptance: Pending",

    "Phase 3 deferred steps: 5",

    ...(report.error ? [`Error: ${report.error.message}`] : []),
  ].join("\n");
}

/* =========================================================
 * 67. EXECUTION BOUNDARY
 * ======================================================= */

export function isCommandDiagnosticExecutionEnabled() {
  return false;
}

export function isCommandDiagnosticMutationEnabled() {
  return false;
}

export function getCommandDiagnosticExecutionStatus() {
  return Object.freeze({
    version: COMMAND_DIAGNOSTICS_VERSION,

    phase: COMMAND_DIAGNOSTICS_PHASE,

    mode: COMMAND_DIAGNOSTICS_MODE,

    diagnosticEvaluationEnabled: true,

    commandExecutionEnabled: false,

    commandRegistrationEnabled: false,

    transactionExecutionEnabled: false,

    rollbackExecutionEnabled: false,

    historyRecordingEnabled: false,

    undoEnabled: false,

    redoEnabled: false,

    workspaceMutationEnabled: false,

    geometryGenerationEnabled: false,

    persistenceEnabled: false,

    automaticAcceptanceEnabled: false,

    restrictions: COMMAND_DIAGNOSTICS_RESTRICTIONS,
  });
}

/* =========================================================
 * 68. PUBLIC SERVICE
 * ======================================================= */

export const commandDiagnosticsService = Object.freeze({
  version: COMMAND_DIAGNOSTICS_VERSION,

  phase: COMMAND_DIAGNOSTICS_PHASE,

  contractVersion: COMMAND_DIAGNOSTICS_CONTRACT_VERSION,

  mode: COMMAND_DIAGNOSTICS_MODE,

  limits: COMMAND_DIAGNOSTICS_LIMITS,

  coordinates: COMMAND_DIAGNOSTICS_COORDINATES,

  restrictions: COMMAND_DIAGNOSTICS_RESTRICTIONS,

  commandGroups: COMMAND_DIAGNOSTIC_GROUPS,

  knownCommands: KNOWN_COMMANDS,

  normalizeOptions: normalizeCommandDiagnosticOptions,

  createIdentifier: createCommandDiagnosticIdentifier,

  createDescriptor: createCommandDiagnosticDescriptor,

  tryCreateDescriptor: tryCreateCommandDiagnosticDescriptor,

  validateDescriptor: validateCommandDiagnosticDescriptor,

  validateData: validateCommandDiagnosticData,

  toBasicToolsDiagnostic: toBasicToolsCommandDiagnostic,

  inspectDependencies: inspectCommandDiagnosticDependencies,

  inspectConfiguration: inspectCommandConfiguration,

  inspectIdentifierCompatibility: inspectCommandIdentifierCompatibility,

  validateRegistryProjection: validateCommandRegistryProjection,

  inspectLifecycleCompatibility: inspectCommandLifecycleCompatibility,

  validateLifecycleTransition: validateDiagnosticLifecycleTransition,

  inspectCanonicalDescriptor: inspectCanonicalCommandDescriptor,

  inspectCanonicalPayload: inspectCanonicalCommandPayload,

  validateTransform: validateCommandDiagnosticTransform,

  validateSnapshot: validateCommandDiagnosticSnapshot,

  createRevisionToken: createCommandDiagnosticRevisionToken,

  validateRevision: validateCommandDiagnosticRevision,

  validateSelection: validateCommandDiagnosticSelection,

  validateRequest: validateCommandDiagnosticRequest,

  inspectRequestBatch: inspectCommandRequestBatch,

  inspectCancellation: inspectCommandCancellation,

  validateTransformProposal: validateTransformDiagnosticProposal,

  inspectObjectProposal: inspectObjectCommandDiagnosticProposal,

  inspectRectangularArrayBudget,

  inspectPolarArrayBudget,

  validateTransaction: validateTransactionDiagnosticProjection,

  inspectTransactionDependencyOrder,

  inspectTransactionObjectConflicts,

  validateAtomicResult: validateAtomicCommandDiagnosticResult,

  validateHistoryEntry: validateCommandDiagnosticHistoryEntry,

  validateHistory: validateCommandDiagnosticHistory,

  inspectUndoRedoEligibility: inspectCommandUndoRedoEligibility,

  inspectHistoryBranch: inspectCommandHistoryBranch,

  inspectHistoryMerge: inspectCommandHistoryMerge,

  inspectHistoryTransactionGroups,

  validateResources: validateCommandDiagnosticResources,

  inspectUIIntegration: inspectCommandUIIntegration,

  inspectRestrictions: inspectCommandDiagnosticRestrictions,

  inspectAcceptanceGates: inspectCommandAcceptanceGates,

  validateCollection: validateCommandDiagnosticCollection,

  summarize: summarizeCommandDiagnostics,

  summarizeByCategory: summarizeCommandDiagnosticsByCategory,

  runSelfChecks: runCommandDiagnosticsSelfChecks,

  createReport: createCommandDiagnostics,

  validateReport: validateCommandDiagnosticReport,

  filter: filterCommandDiagnostics,

  getFailed: getFailedCommandDiagnostics,

  getUnverified: getUnverifiedCommandDiagnostics,

  getWarnings: getCommandDiagnosticWarnings,

  serializeReport: serializeCommandDiagnosticReport,

  createConsoleRows: createCommandDiagnosticConsoleRows,

  printReport: printCommandDiagnosticReport,

  isExecutionEnabled: isCommandDiagnosticExecutionEnabled,

  isMutationEnabled: isCommandDiagnosticMutationEnabled,

  getExecutionStatus: getCommandDiagnosticExecutionStatus,
});

/* =========================================================
 * 69. DEFAULT EXPORT
 * ======================================================= */

export default commandDiagnosticsService;

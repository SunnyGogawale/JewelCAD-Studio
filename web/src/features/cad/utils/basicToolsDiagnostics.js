/**
 * JewelCAD Studio
 *
 * Phase 5 — Basic CAD Tools
 * Step 5.7.1 — Basic Tools Diagnostics
 *
 * Centralized, pure, read-only diagnostic foundation.
 *
 * Coordinate system:
 * - Right-handed
 * - Y-up
 * - Millimeters
 * - Radians
 *
 * This module does not execute CAD commands, mutate
 * workspace state, generate geometry, invoke workers,
 * persist data or grant technical acceptance.
 */

import * as basicToolsConfig from "../config/basicToolsConfig.js";

import * as basicToolsConstants from "../constants/basicToolsConstants.js";

import * as basicToolsUtils from "./basicToolsUtils.js";

import * as commandTypes from "../commands/commandTypes.js";

import * as commandRegistry from "../commands/commandRegistry.js";

import * as commandValidation from "../commands/commandValidation.js";

/* =========================================================
 * 01. MODULE METADATA
 * ======================================================= */

export const BASIC_TOOLS_DIAGNOSTICS_VERSION = "1.0.0";

export const BASIC_TOOLS_DIAGNOSTICS_PHASE = "5.7.1";

export const BASIC_TOOLS_DIAGNOSTICS_CONTRACT_VERSION = 1;

export const BASIC_TOOLS_DIAGNOSTICS_MODE = "read-only-preview";

export const BASIC_TOOLS_DIAGNOSTICS_EXECUTION_ENABLED = false;

export const BASIC_TOOLS_DIAGNOSTICS_MUTATION_ENABLED = false;

export const BASIC_TOOLS_DIAGNOSTICS_ACCEPTANCE_ENABLED = false;

/* =========================================================
 * 02. CENTRALIZED DIAGNOSTIC CONSTANTS
 * ======================================================= */

export const DIAGNOSTIC_STATUS = Object.freeze({
  PASSED: "passed",
  FAILED: "failed",
  WARNING: "warning",
  SKIPPED: "skipped",
  UNVERIFIED: "unverified",
});

export const DIAGNOSTIC_SEVERITY = Object.freeze({
  INFO: "info",
  WARNING: "warning",
  ERROR: "error",
  CRITICAL: "critical",
});

export const DIAGNOSTIC_CATEGORY = Object.freeze({
  CONFIGURATION: "configuration",
  CONSTANTS: "constants",
  UTILITIES: "utilities",
  COORDINATES: "coordinates",
  CONSTRUCTION_PLANES: "construction-planes",
  NUMERIC_TOLERANCES: "numeric-tolerances",
  RESOURCE_BUDGETS: "resource-budgets",
  COMMAND_TYPES: "command-types",
  COMMAND_REGISTRY: "command-registry",
  COMMAND_VALIDATION: "command-validation",
  WORKSPACE: "workspace",
  DEPENDENCIES: "dependencies",
  VERSION: "version",
  RESTRICTIONS: "restrictions",
  INTEGRATION: "integration",
  ACCEPTANCE: "acceptance",
  SELF_CHECKS: "self-checks",
});

export const DIAGNOSTIC_VERIFICATION_LEVEL = Object.freeze({
  SOURCE_DELIVERY: "source-delivery",
  PURE_FUNCTION: "pure-function",
  CONTRACT: "contract",
  INTEGRATION: "integration",
  BROWSER_RUNTIME: "browser-runtime",
  TECHNICAL_ACCEPTANCE: "technical-acceptance",
});

export const DIAGNOSTIC_ERROR = Object.freeze({
  INVALID_DESCRIPTOR: "invalid-descriptor",
  INVALID_IDENTIFIER: "invalid-identifier",
  DUPLICATE_IDENTIFIER: "duplicate-identifier",
  INVALID_STATUS: "invalid-status",
  INVALID_CATEGORY: "invalid-category",
  INVALID_SEVERITY: "invalid-severity",
  INVALID_REPORT: "invalid-report",
  INVALID_OPTIONS: "invalid-options",
  INVALID_RESOURCE_BUDGET: "invalid-resource-budget",
  RESOURCE_LIMIT_EXCEEDED: "resource-limit-exceeded",
  NON_SERIALIZABLE_DATA: "non-serializable-data",
  MISSING_DEPENDENCY: "missing-dependency",
  UNSUPPORTED_CONTRACT: "unsupported-contract",
  VERSION_MISMATCH: "version-mismatch",
  CONFIGURATION_MISMATCH: "configuration-mismatch",
  RESTRICTED_CAPABILITY: "restricted-capability",
  DIAGNOSTIC_EXCEPTION: "diagnostic-exception",
  INTEGRATION_UNVERIFIED: "integration-unverified",
});

const EMPTY_ARRAY = Object.freeze([]);

const STATUS_VALUES = Object.freeze(Object.values(DIAGNOSTIC_STATUS));

const CATEGORY_VALUES = Object.freeze(Object.values(DIAGNOSTIC_CATEGORY));

const SEVERITY_VALUES = Object.freeze(Object.values(DIAGNOSTIC_SEVERITY));

const VERIFICATION_VALUES = Object.freeze(
  Object.values(DIAGNOSTIC_VERIFICATION_LEVEL),
);

/* =========================================================
 * 03. RESOURCE LIMITS
 * ======================================================= */

const configuration = basicToolsConfig.BASIC_TOOLS_DEFAULT_CONFIG;

const configuredMaximumIssues =
  configuration?.performance?.maximumDiagnosticIssues;

const maximumDiagnostics =
  Number.isSafeInteger(configuredMaximumIssues) &&
  configuredMaximumIssues >= 128 &&
  configuredMaximumIssues <= 1000
    ? configuredMaximumIssues
    : 250;

export const BASIC_TOOLS_DIAGNOSTICS_LIMITS = Object.freeze({
  maximumDiagnostics,

  maximumIdentifierLength: 128,

  maximumLabelLength: 160,

  maximumMessageLength: 1024,

  maximumDetailsBytes: 16384,

  maximumReportBytes: 1048576,

  maximumPayloadDepth: 20,

  maximumPayloadNodes: 100000,

  maximumWorkspaceObjects: 10000,

  maximumSelectionSize: 1000,

  maximumDependencyExports: 256,

  maximumSelfChecks: 100,

  maximumFilterValues: 32,
});

export const BASIC_TOOLS_DIAGNOSTICS_DEFAULTS = Object.freeze({
  includeConfiguration: true,

  includeConstants: true,

  includeUtilities: true,

  includeCommands: true,

  includeWorkspace: true,

  includeDependencies: true,

  includeRestrictions: true,

  includeSelfChecks: true,

  includeUpstreamSelfChecks: false,

  maximumDiagnostics: BASIC_TOOLS_DIAGNOSTICS_LIMITS.maximumDiagnostics,
});

/* =========================================================
 * 04. COORDINATE CONTRACT
 * ======================================================= */

export const BASIC_TOOLS_DIAGNOSTICS_COORDINATES = Object.freeze({
  handedness: "right",

  upAxis: "Y",

  lengthUnit: "mm",

  angleUnit: "rad",

  defaultPlane: "XZ",

  supportedPlanes: Object.freeze(["XY", "XZ", "YZ"]),
});

/* =========================================================
 * 05. RESTRICTED CAPABILITIES
 * ======================================================= */

export const BASIC_TOOLS_DIAGNOSTICS_RESTRICTIONS = Object.freeze({
  commandExecution: false,

  commandRegistration: false,

  sketchPrimitiveExecution: false,

  sketchInteraction: false,

  transformCommandExecution: false,

  objectCommandExecution: false,

  arrayCommandExecution: false,

  snappingExecution: false,

  constraintSolving: false,

  commandHistoryExecution: false,

  transactionExecution: false,

  transactionCommit: false,

  transactionRollback: false,

  undoExecution: false,

  redoExecution: false,

  workspaceMutation: false,

  zustandMutation: false,

  previewGeometryExecution: false,

  exactCadModeling: false,

  geometryWorkerExecution: false,

  openCascadeExecution: false,

  geometryExport: false,

  manufacturingValidation: false,

  projectPersistence: false,

  projectIntegration: false,

  backendIntegration: false,

  automaticTechnicalAcceptance: false,
});

const EXPECTED_DISABLED_FEATURES = Object.freeze([
  "sketchPrimitiveExecution",
  "sketchInteraction",
  "transformCommandExecution",
  "objectCommandExecution",
  "arrayCommandExecution",
  "snappingExecution",
  "constraintSolving",
  "commandExecution",
  "commandHistoryExecution",
  "workspaceIntegration",
  "previewGeometryExecution",
  "exactCadModeling",
  "geometryWorkerExecution",
  "openCascadeExecution",
  "geometryExport",
  "manufacturingValidation",
  "projectPersistence",
  "projectIntegration",
  "backendIntegration",
]);

/* =========================================================
 * 06. BASIC VALIDATION UTILITIES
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

function isPositiveInteger(value) {
  return Number.isSafeInteger(value) && value > 0;
}

function isBoundedString(value, maximumLength) {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= maximumLength &&
    value.trim().length > 0
  );
}

function safeErrorMessage(error) {
  return String(
    error instanceof Error ? error.message : "Unexpected diagnostic error",
  ).slice(0, BASIC_TOOLS_DIAGNOSTICS_LIMITS.maximumMessageLength);
}

function freezeOwnedData(value) {
  if (value !== null && typeof value === "object" && !Object.isFrozen(value)) {
    for (const key of Object.keys(value)) {
      freezeOwnedData(value[key]);
    }

    Object.freeze(value);
  }

  return value;
}

function compareText(first, second) {
  if (first < second) return -1;
  if (first > second) return 1;

  return 0;
}

function getByteLength(value) {
  return new TextEncoder().encode(value).byteLength;
}

/* =========================================================
 * 07. SERIALIZABLE DATA PROTECTION
 * ======================================================= */

export function validateDiagnosticSerializableData(
  value,
  { maximumBytes = BASIC_TOOLS_DIAGNOSTICS_LIMITS.maximumDetailsBytes } = {},
) {
  if (
    !isPositiveInteger(maximumBytes) ||
    maximumBytes > BASIC_TOOLS_DIAGNOSTICS_LIMITS.maximumReportBytes
  ) {
    return Object.freeze({
      valid: false,

      byteLength: null,

      code: DIAGNOSTIC_ERROR.INVALID_RESOURCE_BUDGET,
    });
  }

  if (typeof basicToolsUtils.validateBasicSerializablePayload !== "function") {
    return Object.freeze({
      valid: false,

      byteLength: null,

      code: DIAGNOSTIC_ERROR.MISSING_DEPENDENCY,
    });
  }

  try {
    const report = basicToolsUtils.validateBasicSerializablePayload(value, {
      maximumDepth: BASIC_TOOLS_DIAGNOSTICS_LIMITS.maximumPayloadDepth,

      maximumNodes: BASIC_TOOLS_DIAGNOSTICS_LIMITS.maximumPayloadNodes,

      maximumBytes,
    });

    if (report?.valid !== true || report?.complete === false) {
      return Object.freeze({
        valid: false,

        byteLength: null,

        code: DIAGNOSTIC_ERROR.NON_SERIALIZABLE_DATA,
      });
    }

    const serialized = JSON.stringify(value);

    if (typeof serialized !== "string") {
      return Object.freeze({
        valid: false,

        byteLength: null,

        code: DIAGNOSTIC_ERROR.NON_SERIALIZABLE_DATA,
      });
    }

    const byteLength = getByteLength(serialized);

    return Object.freeze({
      valid: byteLength <= maximumBytes,

      byteLength,

      code:
        byteLength <= maximumBytes
          ? null
          : DIAGNOSTIC_ERROR.RESOURCE_LIMIT_EXCEEDED,
    });
  } catch {
    return Object.freeze({
      valid: false,

      byteLength: null,

      code: DIAGNOSTIC_ERROR.NON_SERIALIZABLE_DATA,
    });
  }
}

function cloneSerializableData(value, maximumBytes) {
  const validation = validateDiagnosticSerializableData(value, {
    maximumBytes,
  });

  if (!validation.valid) {
    throw new TypeError(validation.code);
  }

  return freezeOwnedData(JSON.parse(JSON.stringify(value)));
}

/* =========================================================
 * 08. DIAGNOSTIC IDENTIFIERS
 * ======================================================= */

export function isDiagnosticIdentifier(value) {
  return (
    typeof value === "string" &&
    value.length <= BASIC_TOOLS_DIAGNOSTICS_LIMITS.maximumIdentifierLength &&
    /^[a-z0-9][a-z0-9._:-]*$/.test(value) &&
    !["__proto__", "prototype", "constructor"].includes(value)
  );
}

export function createDiagnosticIdentifier(category, key) {
  if (!CATEGORY_VALUES.includes(category) || !isDiagnosticIdentifier(key)) {
    throw new TypeError(DIAGNOSTIC_ERROR.INVALID_IDENTIFIER);
  }

  const identifier = `basic-tools:${category}:${key}`;

  if (!isDiagnosticIdentifier(identifier)) {
    throw new TypeError(DIAGNOSTIC_ERROR.INVALID_IDENTIFIER);
  }

  return identifier;
}

export function findDuplicateDiagnosticIdentifiers(diagnostics) {
  if (
    !Array.isArray(diagnostics) ||
    diagnostics.length > BASIC_TOOLS_DIAGNOSTICS_LIMITS.maximumDiagnostics
  ) {
    throw new TypeError(DIAGNOSTIC_ERROR.RESOURCE_LIMIT_EXCEEDED);
  }

  const seen = new Set();

  const duplicates = new Set();

  for (const diagnostic of diagnostics) {
    const id = diagnostic?.id;

    if (!isDiagnosticIdentifier(id)) {
      throw new TypeError(DIAGNOSTIC_ERROR.INVALID_IDENTIFIER);
    }

    if (seen.has(id)) {
      duplicates.add(id);
    }

    seen.add(id);
  }

  return Object.freeze([...duplicates].sort(compareText));
}

/* =========================================================
 * 09. DIAGNOSTIC ERROR CLASS
 * ======================================================= */

export class BasicToolsDiagnosticError extends Error {
  constructor(code, message, details = null) {
    super(message);

    this.name = "BasicToolsDiagnosticError";

    this.code = code;

    this.details = details;
  }
}

/* =========================================================
 * 10. DIAGNOSTIC DESCRIPTOR VALIDATION
 * ======================================================= */

export function validateDiagnosticDescriptor(descriptor) {
  const issues = [];

  const issue = (code, path, message) => {
    issues.push(
      Object.freeze({
        code,
        path,
        message,
      }),
    );
  };

  const serializable = validateDiagnosticSerializableData(descriptor, {
    maximumBytes: BASIC_TOOLS_DIAGNOSTICS_LIMITS.maximumDetailsBytes + 4096,
  });

  if (!serializable.valid || !isPlainObject(descriptor)) {
    issue(
      DIAGNOSTIC_ERROR.INVALID_DESCRIPTOR,
      "descriptor",
      "A serializable plain diagnostic object is required.",
    );
  } else {
    const allowedKeys = [
      "id",
      "contractVersion",
      "phase",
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
    ];

    for (const key of Object.keys(descriptor)) {
      if (!allowedKeys.includes(key)) {
        issue(
          DIAGNOSTIC_ERROR.INVALID_DESCRIPTOR,
          key,
          "Unknown diagnostic descriptor property.",
        );
      }
    }

    for (const key of allowedKeys) {
      if (!hasOwn(descriptor, key)) {
        issue(
          DIAGNOSTIC_ERROR.INVALID_DESCRIPTOR,
          key,
          "Required property is missing.",
        );
      }
    }

    if (
      !isDiagnosticIdentifier(descriptor.id) ||
      !descriptor.id.startsWith(`basic-tools:${descriptor.category}:`)
    ) {
      issue(
        DIAGNOSTIC_ERROR.INVALID_IDENTIFIER,
        "id",
        "Invalid deterministic diagnostic identifier.",
      );
    }

    if (
      descriptor.contractVersion !== BASIC_TOOLS_DIAGNOSTICS_CONTRACT_VERSION
    ) {
      issue(
        DIAGNOSTIC_ERROR.VERSION_MISMATCH,
        "contractVersion",
        "Unsupported diagnostic contract version.",
      );
    }

    if (descriptor.phase !== BASIC_TOOLS_DIAGNOSTICS_PHASE) {
      issue(
        DIAGNOSTIC_ERROR.INVALID_DESCRIPTOR,
        "phase",
        "Unexpected diagnostic phase.",
      );
    }

    if (!CATEGORY_VALUES.includes(descriptor.category)) {
      issue(
        DIAGNOSTIC_ERROR.INVALID_CATEGORY,
        "category",
        "Unsupported diagnostic category.",
      );
    }

    if (!STATUS_VALUES.includes(descriptor.status)) {
      issue(
        DIAGNOSTIC_ERROR.INVALID_STATUS,
        "status",
        "Unsupported diagnostic status.",
      );
    }

    if (!SEVERITY_VALUES.includes(descriptor.severity)) {
      issue(
        DIAGNOSTIC_ERROR.INVALID_SEVERITY,
        "severity",
        "Unsupported diagnostic severity.",
      );
    }

    if (!VERIFICATION_VALUES.includes(descriptor.verificationLevel)) {
      issue(
        DIAGNOSTIC_ERROR.INVALID_DESCRIPTOR,
        "verificationLevel",
        "Unsupported verification level.",
      );
    }

    if (
      !isBoundedString(
        descriptor.label,
        BASIC_TOOLS_DIAGNOSTICS_LIMITS.maximumLabelLength,
      )
    ) {
      issue(
        DIAGNOSTIC_ERROR.INVALID_DESCRIPTOR,
        "label",
        "Invalid diagnostic label.",
      );
    }

    if (
      !isBoundedString(
        descriptor.message,
        BASIC_TOOLS_DIAGNOSTICS_LIMITS.maximumMessageLength,
      )
    ) {
      issue(
        DIAGNOSTIC_ERROR.INVALID_DESCRIPTOR,
        "message",
        "Invalid diagnostic message.",
      );
    }

    if (!validateDiagnosticSerializableData(descriptor.details).valid) {
      issue(
        DIAGNOSTIC_ERROR.NON_SERIALIZABLE_DATA,
        "details",
        "Invalid or oversized diagnostic details.",
      );
    }

    if (
      descriptor.executionEnabled !== false ||
      descriptor.mutationEnabled !== false ||
      descriptor.technicalAcceptanceGranted !== false
    ) {
      issue(
        DIAGNOSTIC_ERROR.RESTRICTED_CAPABILITY,
        "capabilities",
        "Diagnostic execution boundaries must remain disabled.",
      );
    }

    if (
      descriptor.status === "passed" &&
      ["browser-runtime", "technical-acceptance"].includes(
        descriptor.verificationLevel,
      )
    ) {
      issue(
        DIAGNOSTIC_ERROR.UNSUPPORTED_CONTRACT,
        "verificationLevel",
        "This module cannot certify browser runtime or technical acceptance.",
      );
    }
  }

  return Object.freeze({
    valid: issues.length === 0,

    issueCount: issues.length,

    issues: Object.freeze(issues),
  });
}

/* =========================================================
 * 11. IMMUTABLE DESCRIPTOR FACTORIES
 * ======================================================= */

export function createDiagnosticDescriptor({
  key,
  category,
  label,
  status,
  severity,
  message,
  verificationLevel = DIAGNOSTIC_VERIFICATION_LEVEL.CONTRACT,
  details = null,
} = {}) {
  const descriptor = {
    id: createDiagnosticIdentifier(category, key),

    contractVersion: BASIC_TOOLS_DIAGNOSTICS_CONTRACT_VERSION,

    phase: BASIC_TOOLS_DIAGNOSTICS_PHASE,

    category,

    label,

    status,

    severity:
      severity ??
      (status === DIAGNOSTIC_STATUS.FAILED
        ? DIAGNOSTIC_SEVERITY.ERROR
        : status === DIAGNOSTIC_STATUS.WARNING
          ? DIAGNOSTIC_SEVERITY.WARNING
          : DIAGNOSTIC_SEVERITY.INFO),

    message,

    verificationLevel,

    details,

    executionEnabled: false,

    mutationEnabled: false,

    technicalAcceptanceGranted: false,
  };

  const validation = validateDiagnosticDescriptor(descriptor);

  if (!validation.valid) {
    throw new BasicToolsDiagnosticError(
      DIAGNOSTIC_ERROR.INVALID_DESCRIPTOR,
      "Diagnostic descriptor validation failed.",
      validation,
    );
  }

  return cloneSerializableData(
    descriptor,
    BASIC_TOOLS_DIAGNOSTICS_LIMITS.maximumDetailsBytes + 4096,
  );
}

export function tryCreateDiagnosticDescriptor(input) {
  try {
    return Object.freeze({
      ok: true,

      value: createDiagnosticDescriptor(input),

      error: null,
    });
  } catch (error) {
    return Object.freeze({
      ok: false,

      value: null,

      error: Object.freeze({
        code: error?.code ?? DIAGNOSTIC_ERROR.INVALID_DESCRIPTOR,

        message: safeErrorMessage(error),
      }),
    });
  }
}

/* =========================================================
 * 12. SAFE SYNCHRONOUS CHECK WRAPPER
 * ======================================================= */

export function runSafeDiagnostic(
  {
    key,
    category,
    label,
    verificationLevel = DIAGNOSTIC_VERIFICATION_LEVEL.CONTRACT,
    failureSeverity = DIAGNOSTIC_SEVERITY.ERROR,
  },
  callback,
) {
  const base = {
    key,
    category,
    label,
    verificationLevel,
  };

  try {
    if (typeof callback !== "function") {
      return createDiagnosticDescriptor({
        ...base,

        status: "unverified",

        message: "Diagnostic callback is unavailable.",
      });
    }

    const result = callback();

    if (typeof result === "boolean") {
      return createDiagnosticDescriptor({
        ...base,

        status: result ? "passed" : "failed",

        severity: result ? "info" : failureSeverity,

        message: result
          ? "Diagnostic condition satisfied."
          : "Diagnostic condition failed.",
      });
    }

    if (!isPlainObject(result) || !STATUS_VALUES.includes(result.status)) {
      return createDiagnosticDescriptor({
        ...base,

        status: "unverified",

        message: "Diagnostic returned an unsupported result contract.",
      });
    }

    return createDiagnosticDescriptor({
      ...base,

      status: result.status,

      severity:
        result.severity ??
        (result.status === "failed" ? failureSeverity : undefined),

      message: result.message ?? "Diagnostic completed.",

      details: result.details ?? null,
    });
  } catch (error) {
    return createDiagnosticDescriptor({
      ...base,

      status: "failed",

      severity: failureSeverity,

      message: safeErrorMessage(error),

      details: {
        code: DIAGNOSTIC_ERROR.DIAGNOSTIC_EXCEPTION,
      },
    });
  }
}

function createUnverifiedDiagnostic(
  category,
  key,
  label,
  message,
  verificationLevel = "integration",
) {
  return createDiagnosticDescriptor({
    category,
    key,
    label,
    message,
    verificationLevel,
    status: "unverified",
  });
}

function createSkippedDiagnostic(category, key, label) {
  return createDiagnosticDescriptor({
    category,
    key,
    label,

    status: "skipped",

    message: "Diagnostic omitted by supplied options.",
  });
}

/* =========================================================
 * 13. DIAGNOSTIC OPTIONS
 * ======================================================= */

export function normalizeBasicToolsDiagnosticOptions(options = {}) {
  if (
    !isPlainObject(options) ||
    !validateDiagnosticSerializableData(options).valid
  ) {
    throw new BasicToolsDiagnosticError(
      DIAGNOSTIC_ERROR.INVALID_OPTIONS,
      "Invalid diagnostic options.",
    );
  }

  const result = {
    ...BASIC_TOOLS_DIAGNOSTICS_DEFAULTS,
  };

  for (const key of Object.keys(options)) {
    if (!hasOwn(result, key)) {
      throw new BasicToolsDiagnosticError(
        DIAGNOSTIC_ERROR.INVALID_OPTIONS,
        `Unsupported diagnostic option: ${key}`,
      );
    }

    if (key === "maximumDiagnostics") {
      if (
        !isPositiveInteger(options[key]) ||
        options[key] > BASIC_TOOLS_DIAGNOSTICS_LIMITS.maximumDiagnostics
      ) {
        throw new BasicToolsDiagnosticError(
          DIAGNOSTIC_ERROR.INVALID_RESOURCE_BUDGET,
          "Invalid maximum diagnostic count.",
        );
      }
    } else if (typeof options[key] !== "boolean") {
      throw new BasicToolsDiagnosticError(
        DIAGNOSTIC_ERROR.INVALID_OPTIONS,
        `${key} must be a boolean.`,
      );
    }

    result[key] = options[key];
  }

  return Object.freeze(result);
}

/* =========================================================
 * 14. DEPENDENCY CONTRACTS
 * ======================================================= */

const REQUIRED_DEPENDENCIES = Object.freeze(
  [
    {
      id: "basic-tools-config",

      module: basicToolsConfig,

      versionExport: "BASIC_TOOLS_CONFIG_VERSION",

      requiredExports: [
        "BASIC_TOOLS_DEFAULT_CONFIG",
        "BASIC_TOOLS_COORDINATES",
        "BASIC_TOOLS_FEATURES",
        "validateBasicToolsConfig",
      ],
    },

    {
      id: "basic-tools-constants",

      module: basicToolsConstants,

      versionExport: "BASIC_TOOLS_CONSTANTS_VERSION",

      requiredExports: [
        "BASIC_COMMAND_ID",
        "BASIC_COMMAND_STATUS",
        "BASIC_CONSTRUCTION_PLANE",
        "BASIC_VALIDATION_ERROR",
        "validateBasicToolsConstants",
      ],
    },

    {
      id: "basic-tools-utils",

      module: basicToolsUtils,

      versionExport: "BASIC_TOOLS_UTILS_VERSION",

      requiredExports: [
        "validateBasicSerializablePayload",
        "validateBasicResourceBudget",
        "createBasicPlaneFrame",
        "validateBasicPlaneFrame",
        "runBasicToolsUtilsSelfChecks",
      ],
    },

    {
      id: "command-types",

      module: commandTypes,

      versionExport: "COMMAND_TYPES_VERSION",

      requiredExports: [
        "COMMAND_TYPE",
        "createCommandDescriptor",
        "validateCommandDescriptor",
      ],
    },

    {
      id: "command-registry",

      module: commandRegistry,

      versionExport: "COMMAND_REGISTRY_VERSION",

      requiredExports: ["commandRegistry"],
    },

    {
      id: "command-validation",

      module: commandValidation,

      versionExport: "COMMAND_VALIDATION_VERSION",

      requiredExports: [
        "validateRegisteredCommand",
        "validateCommandWorkspaceSnapshot",
        "validateCommandContext",
      ],
    },
  ].map((dependency) =>
    Object.freeze({
      ...dependency,

      requiredExports: Object.freeze(dependency.requiredExports),
    }),
  ),
);

export function inspectBasicToolsDependencies() {
  const checks = [];

  for (const dependency of REQUIRED_DEPENDENCIES) {
    checks.push(
      runSafeDiagnostic(
        {
          key: dependency.id,

          category: "dependencies",

          label: `${dependency.id} public exports`,
        },
        () => {
          const missing = dependency.requiredExports.filter(
            (name) => !hasOwn(dependency.module, name),
          );

          return {
            status: missing.length === 0 ? "passed" : "failed",

            message:
              missing.length === 0
                ? "Expected exports are available."
                : "Required exports are missing.",

            details: {
              requiredExports: dependency.requiredExports,

              missingExports: missing,

              semanticCompatibilityVerified: false,
            },
          };
        },
      ),
    );

    checks.push(
      runSafeDiagnostic(
        {
          key: dependency.id,

          category: "version",

          label: `${dependency.id} version`,
        },
        () => {
          const version = dependency.module[dependency.versionExport];

          if (typeof version !== "string") {
            return {
              status: "unverified",

              message: "Expected version export is unavailable.",
            };
          }

          return {
            status: version === "1.0.0" ? "passed" : "warning",

            message:
              version === "1.0.0"
                ? "Expected version is available."
                : "Version differs from the delivered foundation contract.",

            details: {
              expected: "1.0.0",
              actual: version,
            },
          };
        },
      ),
    );
  }

  return Object.freeze(checks);
}

/* =========================================================
 * 15. UPSTREAM VALIDATOR RESULT ADAPTER
 * ======================================================= */

function inspectValidatorResult(validator, ...args) {
  if (typeof validator !== "function") {
    return {
      status: "unverified",

      message: "Upstream validator is unavailable.",
    };
  }

  const result = validator(...args);

  if (typeof result?.valid !== "boolean") {
    return {
      status: "unverified",

      message: "Upstream validation result contract is not confirmed.",
    };
  }

  return {
    status: result.valid ? "passed" : "failed",

    message: result.valid
      ? "Upstream validator accepted the supplied contract."
      : "Upstream validator rejected the supplied contract.",

    details: {
      valid: result.valid,

      issueCount: Number.isSafeInteger(result.issueCount)
        ? result.issueCount
        : null,

      complete: typeof result.complete === "boolean" ? result.complete : null,
    },
  };
}

/* =========================================================
 * 16. CONFIGURATION DIAGNOSTICS
 * ======================================================= */

export function inspectBasicToolsConfiguration() {
  const config = basicToolsConfig.BASIC_TOOLS_DEFAULT_CONFIG;

  return Object.freeze([
    runSafeDiagnostic(
      {
        key: "root-contract",

        category: "configuration",

        label: "Basic tools configuration",
      },
      () =>
        inspectValidatorResult(
          basicToolsConfig.validateBasicToolsConfig,
          config,
        ),
    ),

    runSafeDiagnostic(
      {
        key: "immutable-root",

        category: "configuration",

        label: "Immutable configuration root",
      },
      () => isPlainObject(config) && Object.isFrozen(config),
    ),

    runSafeDiagnostic(
      {
        key: "preview-mode",

        category: "configuration",

        label: "Preview-only mode",
      },
      () =>
        config?.metadata?.mode === "preview" &&
        config?.metadata?.exactGeometrySupported === false,
    ),

    runSafeDiagnostic(
      {
        key: "configuration-sections",

        category: "configuration",

        label: "Required configuration sections",
      },
      () => {
        const sections = [
          "metadata",
          "coordinates",
          "numeric",
          "tolerances",
          "features",
          "sketch",
          "transforms",
          "objects",
          "arrays",
          "snapping",
          "constraints",
          "commands",
          "history",
          "interaction",
          "preview",
          "performance",
        ];

        const missing = sections.filter((key) => !isPlainObject(config?.[key]));

        return {
          status: missing.length === 0 ? "passed" : "failed",

          message:
            missing.length === 0
              ? "All required sections are available."
              : "Configuration sections are missing.",

          details: {
            missingSections: missing,
          },
        };
      },
    ),

    runSafeDiagnostic(
      {
        key: "configuration-serializable",

        category: "configuration",

        label: "Serializable configuration contract",
      },
      () =>
        validateDiagnosticSerializableData(config, {
          maximumBytes: 262144,
        }).valid,
    ),
  ]);
}

/* =========================================================
 * 17. CONSTANTS DIAGNOSTICS
 * ======================================================= */

export function inspectBasicToolsConstants() {
  return Object.freeze([
    runSafeDiagnostic(
      {
        key: "constants-contract",

        category: "constants",

        label: "Basic tools constants validation",
      },
      () =>
        inspectValidatorResult(basicToolsConstants.validateBasicToolsConstants),
    ),

    runSafeDiagnostic(
      {
        key: "command-identifiers",

        category: "constants",

        label: "Unique canonical command identifiers",
      },
      () => {
        const source = basicToolsConstants.BASIC_COMMAND_ID;

        if (!isPlainObject(source)) {
          return false;
        }

        const values = Object.values(source);

        return (
          values.length > 0 &&
          values.every((value) => typeof value === "string") &&
          new Set(values).size === values.length
        );
      },
    ),

    runSafeDiagnostic(
      {
        key: "construction-plane-values",

        category: "constants",

        label: "Construction plane identifiers",
      },
      () => {
        const values = Object.values(
          basicToolsConstants.BASIC_CONSTRUCTION_PLANE ?? {},
        ).sort(compareText);

        return JSON.stringify(values) === JSON.stringify(["XY", "XZ", "YZ"]);
      },
    ),

    runSafeDiagnostic(
      {
        key: "validation-code-uniqueness",

        category: "constants",

        label: "Unique validation error codes",
      },
      () => {
        const values = Object.values(
          basicToolsConstants.BASIC_VALIDATION_ERROR ?? {},
        );

        return (
          values.length > 0 &&
          values.every((value) => typeof value === "string") &&
          new Set(values).size === values.length
        );
      },
    ),
  ]);
}

/* =========================================================
 * 18. COORDINATE DIAGNOSTICS
 * ======================================================= */

export function inspectBasicToolsCoordinates() {
  const coordinates = basicToolsConfig.BASIC_TOOLS_COORDINATES;

  const expected = BASIC_TOOLS_DIAGNOSTICS_COORDINATES;

  return Object.freeze([
    ...[
      ["handedness", "Right-handed coordinates"],
      ["upAxis", "Y-up coordinate system"],
      ["lengthUnit", "Millimeter length unit"],
      ["angleUnit", "Radian angle unit"],
      ["defaultPlane", "Default construction plane"],
    ].map(([key, label]) =>
      runSafeDiagnostic(
        {
          key: key.toLowerCase(),

          category: "coordinates",

          label,

          failureSeverity: "critical",
        },
        () => ({
          status: coordinates?.[key] === expected[key] ? "passed" : "failed",

          message:
            coordinates?.[key] === expected[key]
              ? "Coordinate contract matches."
              : "Coordinate contract mismatch.",

          details: {
            expected: expected[key],

            actual: coordinates?.[key] ?? null,
          },
        }),
      ),
    ),

    runSafeDiagnostic(
      {
        key: "supported-planes",

        category: "coordinates",

        label: "Supported construction planes",
      },
      () => {
        if (!Array.isArray(coordinates?.supportedPlanes)) {
          return false;
        }

        return (
          JSON.stringify([...coordinates.supportedPlanes].sort(compareText)) ===
          JSON.stringify(["XY", "XZ", "YZ"])
        );
      },
    ),
  ]);
}

/* =========================================================
 * 19. CONSTRUCTION PLANE DIAGNOSTICS
 * ======================================================= */

function toVectorArray(value) {
  if (
    Array.isArray(value) &&
    value.length === 3 &&
    value.every(isFiniteNumber)
  ) {
    return [...value];
  }

  if (
    isPlainObject(value) &&
    [value.x, value.y, value.z].every(isFiniteNumber)
  ) {
    return [value.x, value.y, value.z];
  }

  return null;
}

function dot(first, second) {
  return first[0] * second[0] + first[1] * second[1] + first[2] * second[2];
}

function cross(first, second) {
  return [
    first[1] * second[2] - first[2] * second[1],

    first[2] * second[0] - first[0] * second[2],

    first[0] * second[1] - first[1] * second[0],
  ];
}

export function validateDiagnosticPlaneBasis(basis, tolerance = 0.000001) {
  if (
    !isPlainObject(basis) ||
    !isFiniteNumber(tolerance) ||
    tolerance <= 0 ||
    tolerance > 0.001
  ) {
    return false;
  }

  const u = toVectorArray(basis.u);

  const v = toVectorArray(basis.v);

  const normal = toVectorArray(basis.normal);

  if (!u || !v || !normal) {
    return false;
  }

  const rightHanded = cross(u, v);

  return (
    Math.abs(dot(u, u) - 1) <= tolerance &&
    Math.abs(dot(v, v) - 1) <= tolerance &&
    Math.abs(dot(normal, normal) - 1) <= tolerance &&
    Math.abs(dot(u, v)) <= tolerance &&
    Math.abs(dot(u, normal)) <= tolerance &&
    Math.abs(dot(v, normal)) <= tolerance &&
    rightHanded.every(
      (value, index) => Math.abs(value - normal[index]) <= tolerance,
    )
  );
}

export function inspectBasicToolsConstructionPlanes() {
  const expectedBases = {
    XY: {
      u: [1, 0, 0],
      v: [0, 1, 0],
      normal: [0, 0, 1],
    },

    XZ: {
      u: [1, 0, 0],
      v: [0, 0, -1],
      normal: [0, 1, 0],
    },

    YZ: {
      u: [0, 1, 0],
      v: [0, 0, 1],
      normal: [1, 0, 0],
    },
  };

  return Object.freeze(
    Object.entries(expectedBases).map(([plane, expected]) =>
      runSafeDiagnostic(
        {
          key: plane.toLowerCase(),

          category: "construction-planes",

          label: `${plane} construction plane basis`,

          failureSeverity: "critical",
        },
        () => {
          const getter = basicToolsUtils.getConstructionPlaneBasis;

          if (typeof getter !== "function") {
            return {
              status: "unverified",

              message: "Construction plane basis accessor unavailable.",
            };
          }

          const basis = getter(plane);

          const normalized = {
            u: toVectorArray(basis?.u),

            v: toVectorArray(basis?.v),

            normal: toVectorArray(basis?.normal),
          };

          const orthonormal = validateDiagnosticPlaneBasis(normalized);

          const canonical =
            JSON.stringify(normalized) === JSON.stringify(expected);

          return {
            status: orthonormal && canonical ? "passed" : "failed",

            message:
              orthonormal && canonical
                ? "Canonical right-handed plane basis verified."
                : "Plane basis is incompatible.",

            details: {
              plane,
              orthonormal,
              canonical,
              expected,
              actual: normalized,
            },
          };
        },
      ),
    ),
  );
}

/* =========================================================
 * 20. NUMERIC AND TOLERANCE DIAGNOSTICS
 * ======================================================= */

export function inspectBasicToolsNumericTolerances() {
  const numeric = configuration?.numeric;

  const tolerances = configuration?.tolerances;

  return Object.freeze([
    runSafeDiagnostic(
      {
        key: "length-range",

        category: "numeric-tolerances",

        label: "Valid millimeter length range",
      },
      () =>
        isFiniteNumber(numeric?.minimumLength) &&
        isFiniteNumber(numeric?.maximumLength) &&
        numeric.minimumLength > 0 &&
        numeric.maximumLength >= numeric.minimumLength,
    ),

    runSafeDiagnostic(
      {
        key: "radius-range",

        category: "numeric-tolerances",

        label: "Valid radius range",
      },
      () =>
        isFiniteNumber(numeric?.minimumRadius) &&
        isFiniteNumber(numeric?.maximumRadius) &&
        numeric.minimumRadius > 0 &&
        numeric.maximumRadius >= numeric.minimumRadius,
    ),

    runSafeDiagnostic(
      {
        key: "angle-range",

        category: "numeric-tolerances",

        label: "Radian angle compatibility",
      },
      () =>
        numeric?.minimumAngle === -2 * Math.PI &&
        numeric?.maximumAngle === 2 * Math.PI &&
        numeric?.fullCircleAngle === 2 * Math.PI,
    ),

    runSafeDiagnostic(
      {
        key: "scale-range",

        category: "numeric-tolerances",

        label: "Positive finite scale limits",
      },
      () =>
        isFiniteNumber(numeric?.minimumScale) &&
        isFiniteNumber(numeric?.maximumScale) &&
        numeric.minimumScale > 0 &&
        numeric.maximumScale >= numeric.minimumScale &&
        numeric.allowNegativeScale === false &&
        numeric.allowZeroScale === false &&
        numeric.allowNonFiniteValues === false,
    ),

    runSafeDiagnostic(
      {
        key: "positive-tolerances",

        category: "numeric-tolerances",

        label: "Finite positive tolerances",
      },
      () =>
        [
          "linear",
          "angular",
          "pointEquality",
          "vectorEquality",
          "collinearity",
          "matrixComparison",
          "intersection",
          "snapComparison",
          "minimumSegmentLength",
          "minimumCurveLength",
          "minimumPreviewArea",
          "zeroLength",
        ].every(
          (key) => isFiniteNumber(tolerances?.[key]) && tolerances[key] > 0,
        ),
    ),

    runSafeDiagnostic(
      {
        key: "tolerance-ordering",

        category: "numeric-tolerances",

        label: "Compatible tolerance ordering",
      },
      () =>
        tolerances?.zeroLength < tolerances?.linear &&
        tolerances?.linear <= tolerances?.minimumSegmentLength &&
        tolerances?.pointEquality <= tolerances?.minimumSegmentLength,
    ),

    runSafeDiagnostic(
      {
        key: "manufacturing-tolerance",

        category: "numeric-tolerances",

        label: "Manufacturing tolerance remains unverified",
      },
      () =>
        tolerances?.manufacturingTolerance === null &&
        tolerances?.exactKernelTolerance === null,
    ),
  ]);
}

/* =========================================================
 * 21. RESOURCE BUDGET DIAGNOSTICS
 * ======================================================= */

export function inspectBasicToolsResourceBudgets() {
  const config = configuration;

  return Object.freeze([
    runSafeDiagnostic(
      {
        key: "sketch-limits",

        category: "resource-budgets",

        label: "Bounded sketch resources",
      },
      () =>
        [
          config?.sketch?.maximumSketches,
          config?.sketch?.maximumEntities,
          config?.sketch?.maximumEntitiesPerSketch,
          config?.sketch?.maximumPointsPerEntity,
        ].every(isPositiveInteger) &&
        config.sketch.maximumEntitiesPerSketch <= config.sketch.maximumEntities,
    ),

    runSafeDiagnostic(
      {
        key: "object-limits",

        category: "resource-budgets",

        label: "Bounded object resources",
      },
      () =>
        isPositiveInteger(config?.objects?.maximumObjects) &&
        isPositiveInteger(config?.objects?.maximumSelectionSize) &&
        config.objects.maximumSelectionSize <= config.objects.maximumObjects,
    ),

    runSafeDiagnostic(
      {
        key: "preview-limits",

        category: "resource-budgets",

        label: "Bounded preview resources",
      },
      () =>
        [
          config?.preview?.maximumPreviewObjects,
          config?.preview?.maximumPreviewVertices,
          config?.preview?.maximumVerticesPerEntity,
          config?.preview?.maximumPreviewSegments,
        ].every(isPositiveInteger) &&
        config.preview.maximumVerticesPerEntity <=
          config.preview.maximumPreviewVertices,
    ),

    runSafeDiagnostic(
      {
        key: "command-limits",

        category: "resource-budgets",

        label: "Bounded command resources",
      },
      () =>
        [
          config?.commands?.maximumRegisteredCommands,
          config?.commands?.maximumQueuedCommands,
          config?.commands?.maximumCommandsPerTransaction,
          config?.commands?.maximumAffectedObjects,
          config?.commands?.maximumPayloadDepth,
          config?.commands?.maximumPayloadNodes,
          config?.commands?.maximumPayloadBytes,
          config?.commands?.executionTimeoutMs,
        ].every(isPositiveInteger),
    ),

    runSafeDiagnostic(
      {
        key: "history-limits",

        category: "resource-budgets",

        label: "Bounded history resources",
      },
      () =>
        [
          config?.history?.maximumEntries,
          config?.history?.maximumTransactionEntries,
          config?.history?.maximumHistoryBytes,
        ].every(isPositiveInteger),
    ),

    runSafeDiagnostic(
      {
        key: "valid-resource-fixture",

        category: "resource-budgets",

        label: "Valid resource fixture accepted",

        verificationLevel: "pure-function",
      },
      () =>
        inspectValidatorResult(basicToolsUtils.validateResourceBudget, {
          objects: 1,
          selectedObjects: 1,
          previewVertices: 16,
        }),
    ),

    runSafeDiagnostic(
      {
        key: "oversized-resource-fixture",

        category: "resource-budgets",

        label: "Oversized resource fixture rejected",

        verificationLevel: "pure-function",
      },
      () => {
        const validator = basicToolsUtils.validateResourceBudget;

        if (typeof validator !== "function") {
          return {
            status: "unverified",

            message: "Resource validator unavailable.",
          };
        }

        const result = validator({
          objects: Number.MAX_SAFE_INTEGER,
        });

        return result?.valid === false;
      },
    ),
  ]);
}

/* =========================================================
 * 22. BASIC UTILITIES DIAGNOSTICS
 * ======================================================= */

export function inspectBasicToolsUtilities() {
  return Object.freeze([
    runSafeDiagnostic(
      {
        key: "utility-compatibility",

        category: "utilities",

        label: "Basic tools utility compatibility",
      },
      () =>
        inspectValidatorResult(
          basicToolsUtils.validateBasicToolsUtilsCompatibility,
        ),
    ),

    runSafeDiagnostic(
      {
        key: "degree-radian-conversion",

        category: "utilities",

        label: "Degree to radian conversion",

        verificationLevel: "pure-function",
      },
      () =>
        typeof basicToolsUtils.basicDegreesToRadians === "function" &&
        Math.abs(basicToolsUtils.basicDegreesToRadians(180) - Math.PI) <=
          0.000001,
    ),

    runSafeDiagnostic(
      {
        key: "radian-degree-conversion",

        category: "utilities",

        label: "Radian to degree conversion",

        verificationLevel: "pure-function",
      },
      () =>
        typeof basicToolsUtils.basicRadiansToDegrees === "function" &&
        Math.abs(basicToolsUtils.basicRadiansToDegrees(Math.PI) - 180) <=
          0.000001,
    ),

    runSafeDiagnostic(
      {
        key: "non-finite-rejection",

        category: "utilities",

        label: "Non-finite values rejected",

        verificationLevel: "pure-function",
      },
      () =>
        !validateDiagnosticSerializableData({
          value: Infinity,
        }).valid,
    ),

    runSafeDiagnostic(
      {
        key: "cyclic-data-rejection",

        category: "utilities",

        label: "Cyclic payload rejected",

        verificationLevel: "pure-function",
      },
      () => {
        const cyclic = {};

        cyclic.self = cyclic;

        return !validateDiagnosticSerializableData(cyclic).valid;
      },
    ),

    runSafeDiagnostic(
      {
        key: "native-object-rejection",

        category: "utilities",

        label: "Non-plain native object rejected",

        verificationLevel: "pure-function",
      },
      () => !validateDiagnosticSerializableData(new Date(0)).valid,
    ),
  ]);
}

/* =========================================================
 * 23. COMMAND IDENTIFIER COMPATIBILITY
 * ======================================================= */

export function compareBasicToolsCommandIdentifiers(
  canonicalIdentifiers,
  commandIdentifiers,
) {
  if (
    !Array.isArray(canonicalIdentifiers) ||
    !Array.isArray(commandIdentifiers) ||
    canonicalIdentifiers.length > 256 ||
    commandIdentifiers.length > 256 ||
    !canonicalIdentifiers.every(isDiagnosticIdentifier) ||
    !commandIdentifiers.every(isDiagnosticIdentifier)
  ) {
    throw new BasicToolsDiagnosticError(
      DIAGNOSTIC_ERROR.INVALID_DESCRIPTOR,
      "Invalid command identifier collections.",
    );
  }

  const canonical = new Set(canonicalIdentifiers);

  const actual = new Set(commandIdentifiers);

  const missing = [...canonical]
    .filter((id) => !actual.has(id))
    .sort(compareText);

  const additional = [...actual]
    .filter((id) => !canonical.has(id))
    .sort(compareText);

  const shared = [...canonical]
    .filter((id) => actual.has(id))
    .sort(compareText);

  const duplicates =
    canonical.size !== canonicalIdentifiers.length ||
    actual.size !== commandIdentifiers.length;

  return freezeOwnedData({
    compatible: missing.length === 0 && additional.length === 0 && !duplicates,

    canonicalCount: canonical.size,

    commandTypeCount: actual.size,

    sharedCount: shared.length,

    missingIdentifiers: missing,

    additionalIdentifiers: additional,

    sharedIdentifiers: shared,

    duplicateIdentifiersDetected: duplicates,

    aliasesAutomaticallyApplied: false,

    semanticCompatibilityVerified: false,
  });
}

export function inspectBasicToolsCommandTypes() {
  return Object.freeze([
    runSafeDiagnostic(
      {
        key: "identifier-compatibility",

        category: "command-types",

        label: "Canonical command identifier compatibility",
      },
      () => {
        const canonical = basicToolsConstants.COMMAND_ID;

        const actual = commandTypes.COMMAND_TYPE;

        if (!isPlainObject(canonical) || !isPlainObject(actual)) {
          return {
            status: "unverified",

            message: "Command identifier contracts unavailable.",
          };
        }

        const comparison = compareBasicToolsCommandIdentifiers(
          Object.values(canonical),
          Object.values(actual),
        );

        return {
          status: comparison.compatible ? "passed" : "failed",

          message: comparison.compatible
            ? "Command identifiers match."
            : "Command identifier mismatch requires explicit reconciliation.",

          details: comparison,
        };
      },
    ),

    runSafeDiagnostic(
      {
        key: "descriptor-factory",

        category: "command-types",

        label: "Command descriptor factory available",
      },
      () =>
        typeof commandTypes.createCommandDescriptor === "function" &&
        typeof commandTypes.validateCommandDescriptor === "function",
    ),

    createUnverifiedDiagnostic(
      "command-types",

      "lifecycle-compatibility",

      "Command lifecycle compatibility",

      "Command lifecycle transitions require cross-module semantic verification.",
    ),

    createUnverifiedDiagnostic(
      "command-types",

      "payload-compatibility",

      "Command payload compatibility",

      "Command payload adapters must be reconciled with sketch and transform contracts.",
    ),
  ]);
}

/* =========================================================
 * 24. COMMAND REGISTRY DIAGNOSTICS
 * ======================================================= */

export function inspectBasicToolsCommandRegistry() {
  return Object.freeze([
    runSafeDiagnostic(
      {
        key: "registry-availability",

        category: "command-registry",

        label: "Command registry facade availability",
      },
      () =>
        commandRegistry.commandRegistry !== null &&
        typeof commandRegistry.commandRegistry === "object",
    ),

    runSafeDiagnostic(
      {
        key: "registry-immutability",

        category: "command-registry",

        label: "Registry facade immutability",
      },
      () =>
        Boolean(commandRegistry.commandRegistry) &&
        Object.isFrozen(commandRegistry.commandRegistry),
    ),

    createUnverifiedDiagnostic(
      "command-registry",

      "registry-semantic-contract",

      "Registry semantic compatibility",

      "Registry lookup and descriptor compatibility require confirmed integration fixtures.",
    ),

    createUnverifiedDiagnostic(
      "command-registry",

      "registry-registration-boundary",

      "Registry registration boundary",

      "No registry registration or mutation method is invoked by diagnostics.",
    ),
  ]);
}

/* =========================================================
 * 25. COMMAND VALIDATION DIAGNOSTICS
 * ======================================================= */

export function inspectBasicToolsCommandValidation() {
  return Object.freeze([
    runSafeDiagnostic(
      {
        key: "registered-command-validator",

        category: "command-validation",

        label: "Registered command validator availability",
      },
      () => typeof commandValidation.validateRegisteredCommand === "function",
    ),

    runSafeDiagnostic(
      {
        key: "workspace-validator",

        category: "command-validation",

        label: "Workspace snapshot validator availability",
      },
      () =>
        typeof commandValidation.validateCommandWorkspaceSnapshot ===
        "function",
    ),

    runSafeDiagnostic(
      {
        key: "context-validator",

        category: "command-validation",

        label: "Command context validator availability",
      },
      () => typeof commandValidation.validateCommandContext === "function",
    ),

    createUnverifiedDiagnostic(
      "command-validation",

      "payload-adapter",

      "Command validation payload adapter",

      "Descriptor-based and type-plus-payload validator signatures require explicit compatibility verification.",
    ),

    createUnverifiedDiagnostic(
      "command-validation",

      "transaction-adapter",

      "Transaction validation compatibility",

      "Transaction, executor and history integration fixtures remain pending.",
    ),
  ]);
}

/* =========================================================
 * 26. READ-ONLY WORKSPACE SNAPSHOT CONTRACT
 * ======================================================= */

export function validateDiagnosticWorkspaceSnapshot(snapshot) {
  const issues = [];

  const issue = (path, message) => {
    if (issues.length < 100) {
      issues.push({
        path,
        message,
      });
    }
  };

  const serializable = validateDiagnosticSerializableData(snapshot, {
    maximumBytes: 1048576,
  });

  if (!serializable.valid || !isPlainObject(snapshot)) {
    issue("snapshot", "A bounded serializable workspace snapshot is required.");

    return freezeOwnedData({
      valid: false,
      issueCount: issues.length,
      issues,
    });
  }

  if (
    typeof snapshot.workspaceId !== "string" ||
    !/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(snapshot.workspaceId)
  ) {
    issue("workspaceId", "Invalid workspace identifier.");
  }

  if (!isRevision(snapshot.revision)) {
    issue("revision", "Invalid workspace revision.");
  }

  for (const [key, expected] of [
    ["handedness", "right"],
    ["upAxis", "Y"],
    ["lengthUnit", "mm"],
    ["angleUnit", "rad"],
  ]) {
    if (snapshot[key] !== expected) {
      issue(key, `Expected ${expected}.`);
    }
  }

  const objects = snapshot.objects;

  const selectedIds = snapshot.selectedIds;

  if (
    !Array.isArray(objects) ||
    objects.length > BASIC_TOOLS_DIAGNOSTICS_LIMITS.maximumWorkspaceObjects
  ) {
    issue("objects", "Invalid workspace object collection.");
  }

  if (
    !Array.isArray(selectedIds) ||
    selectedIds.length > BASIC_TOOLS_DIAGNOSTICS_LIMITS.maximumSelectionSize
  ) {
    issue("selectedIds", "Invalid workspace selection collection.");
  }

  if (issues.length > 0) {
    return freezeOwnedData({
      valid: false,
      issueCount: issues.length,
      issues,
    });
  }

  const registry = new Map();

  for (let index = 0; index < objects.length; index++) {
    const object = objects[index];

    const path = `objects[${index}]`;

    if (
      !isPlainObject(object) ||
      typeof object.id !== "string" ||
      !/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(object.id)
    ) {
      issue(path, "Invalid object descriptor.");

      continue;
    }

    if (registry.has(object.id)) {
      issue(`${path}.id`, "Duplicate object identifier.");
    }

    registry.set(object.id, object);

    if (!isRevision(object.revision)) {
      issue(`${path}.revision`, "Invalid object revision.");
    }

    if (
      typeof object.visible !== "boolean" ||
      typeof object.locked !== "boolean"
    ) {
      issue(path, "Object visibility and locking must be explicit booleans.");
    }
  }

  const seenSelection = new Set();

  for (const id of selectedIds) {
    if (typeof id !== "string" || !registry.has(id)) {
      issue(
        "selectedIds",
        "Selection contains a stale or invalid object identifier.",
      );

      continue;
    }

    if (seenSelection.has(id)) {
      issue("selectedIds", "Selection contains duplicate identifiers.");
    }

    seenSelection.add(id);

    if (registry.get(id).visible !== true) {
      issue("selectedIds", "Selection contains a hidden object.");
    }
  }

  return freezeOwnedData({
    valid: issues.length === 0,

    issueCount: issues.length,

    issues,

    objectCount: objects.length,

    selectionCount: selectedIds.length,

    workspaceRevision: snapshot.revision,

    liveStoreVerified: false,

    workspaceMutated: false,
  });
}

/* =========================================================
 * 27. WORKSPACE REVISION COMPATIBILITY
 * ======================================================= */

export function validateDiagnosticWorkspaceRevision(snapshot, expectedToken) {
  const validation = validateDiagnosticWorkspaceSnapshot(snapshot);

  if (!validation.valid) {
    return Object.freeze({
      valid: false,

      status: "invalid",

      stale: null,
    });
  }

  if (
    !isPlainObject(expectedToken) ||
    !validateDiagnosticSerializableData(expectedToken).valid ||
    typeof expectedToken.workspaceId !== "string" ||
    !isRevision(expectedToken.revision)
  ) {
    return Object.freeze({
      valid: false,

      status: "unverified",

      stale: null,
    });
  }

  const compatible =
    snapshot.workspaceId === expectedToken.workspaceId &&
    snapshot.revision === expectedToken.revision;

  return Object.freeze({
    valid: compatible,

    status: compatible ? "compatible" : "stale",

    stale: !compatible,

    contentAuthenticated: false,

    liveStoreVerified: false,
  });
}

export function inspectBasicToolsWorkspace({
  workspace = null,
  expectedWorkspaceToken = null,
} = {}) {
  if (workspace === null) {
    return Object.freeze([
      createUnverifiedDiagnostic(
        "workspace",

        "snapshot",

        "Workspace snapshot compatibility",

        "No external workspace snapshot was supplied.",
      ),

      createUnverifiedDiagnostic(
        "workspace",

        "revision",

        "Workspace revision compatibility",

        "No external revision token was supplied.",
      ),
    ]);
  }

  return Object.freeze([
    runSafeDiagnostic(
      {
        key: "snapshot",

        category: "workspace",

        label: "Supplied workspace snapshot validation",
      },
      () => {
        const result = validateDiagnosticWorkspaceSnapshot(workspace);

        return {
          status: result.valid ? "passed" : "failed",

          message: result.valid
            ? "Supplied diagnostic snapshot is valid."
            : "Supplied diagnostic snapshot is invalid.",

          details: {
            issueCount: result.issueCount,

            issues: result.issues.slice(0, 10),

            liveStoreVerified: false,
          },
        };
      },
    ),

    runSafeDiagnostic(
      {
        key: "revision",

        category: "workspace",

        label: "Workspace revision compatibility",
      },
      () => {
        const result = validateDiagnosticWorkspaceRevision(
          workspace,
          expectedWorkspaceToken,
        );

        return {
          status: result.valid
            ? "passed"
            : result.status === "unverified"
              ? "unverified"
              : "failed",

          message: result.valid
            ? "Supplied workspace revision matches."
            : result.status === "stale"
              ? "Workspace revision is stale."
              : "Workspace revision compatibility is not established.",

          details: result,
        };
      },
    ),
  ]);
}

/* =========================================================
 * 28. RESTRICTED CAPABILITY DIAGNOSTICS
 * ======================================================= */

export function inspectBasicToolsRestrictions() {
  const features = basicToolsConfig.BASIC_TOOLS_FEATURES;

  const checks = EXPECTED_DISABLED_FEATURES.map((capability) =>
    runSafeDiagnostic(
      {
        key: capability.toLowerCase(),

        category: "restrictions",

        label: `${capability} remains disabled`,

        failureSeverity: "critical",
      },
      () => {
        const actual = features?.[capability];

        return {
          status:
            actual === false
              ? "passed"
              : actual === undefined
                ? "unverified"
                : "failed",

          severity:
            actual === false
              ? "info"
              : actual === undefined
                ? "warning"
                : "critical",

          message:
            actual === false
              ? "Upstream capability is explicitly disabled."
              : actual === undefined
                ? "Upstream capability flag is unavailable."
                : "Restricted capability is not disabled.",

          details: {
            capability,

            expected: false,

            actual: actual ?? null,
          },
        };
      },
    ),
  );

  checks.push(
    runSafeDiagnostic(
      {
        key: "local-boundary",

        category: "restrictions",

        label: "Local diagnostic execution boundary",

        failureSeverity: "critical",
      },
      () =>
        Object.values(BASIC_TOOLS_DIAGNOSTICS_RESTRICTIONS).every(
          (value) => value === false,
        ),
    ),
  );

  checks.push(
    runSafeDiagnostic(
      {
        key: "history-persistence",

        category: "restrictions",

        label: "History persistence disabled",

        failureSeverity: "critical",
      },
      () => configuration?.history?.persistHistory === false,
    ),
  );

  checks.push(
    runSafeDiagnostic(
      {
        key: "solver-boundary",

        category: "restrictions",

        label: "Constraint solver disabled",

        failureSeverity: "critical",
      },
      () => configuration?.constraints?.solverEnabled === false,
    ),
  );

  checks.push(
    runSafeDiagnostic(
      {
        key: "native-resource-storage",

        category: "restrictions",

        label: "Native geometry storage disabled",

        failureSeverity: "critical",
      },
      () =>
        configuration?.preview?.storeGeometryInZustand === false &&
        configuration?.preview?.storeMaterialsInZustand === false &&
        configuration?.preview?.storeTexturesInZustand === false &&
        configuration?.preview?.storeNativeHandlesInZustand === false,
    ),
  );

  return Object.freeze(checks);
}

/* =========================================================
 * 29. WORKSPACE INTEGRATION GATES
 * ======================================================= */

export function inspectBasicToolsIntegrationGates() {
  return Object.freeze([
    createUnverifiedDiagnostic(
      "integration",
      "workspace-config",
      "Workspace configuration compatibility",
      "Actual workspaceConfig.js exports require repository verification.",
    ),

    createUnverifiedDiagnostic(
      "integration",
      "workspace-constants",
      "Workspace constants compatibility",
      "Actual workspaceConstants.js contracts remain unverified.",
    ),

    createUnverifiedDiagnostic(
      "integration",
      "workspace-utils",
      "Workspace utility compatibility",
      "Workspace utility integration fixtures remain pending.",
    ),

    createUnverifiedDiagnostic(
      "integration",
      "workspace-store",
      "Workspace Zustand integration",
      "No live workspace store is imported or subscribed to.",
    ),

    createUnverifiedDiagnostic(
      "integration",
      "workspace-tokens",
      "Centralized workspace design tokens",
      "workspaceTokens.js exports and theme integration require verification.",
    ),

    createUnverifiedDiagnostic(
      "integration",
      "workspace-preview",
      "Workspace preview diagnostics",
      "Phase 4 preview diagnostic reports require reconciliation.",
    ),

    createUnverifiedDiagnostic(
      "integration",
      "workspace-performance",
      "Workspace performance verification",
      "Actual frame-time and resource measurements remain pending.",
      "browser-runtime",
    ),

    createUnverifiedDiagnostic(
      "integration",
      "workspace-acceptance",
      "Phase 4 technical acceptance",
      "Existing workspace acceptance gates remain pending.",
      "technical-acceptance",
    ),

    createUnverifiedDiagnostic(
      "integration",
      "workspace-page",
      "Phase 5 workspace integration",
      "Controlled integration is deferred to Step 5.7.4.",
    ),

    createUnverifiedDiagnostic(
      "acceptance",
      "exact-cad-feasibility",
      "Exact CAD feasibility gate",
      "Exact kernel round-trip and manufacturing feasibility are not verified.",
      "technical-acceptance",
    ),

    createUnverifiedDiagnostic(
      "acceptance",
      "phase-three-deferred",
      "Five deferred Phase 3 steps",
      "All five unresolved Phase 3 steps remain deferred.",
      "technical-acceptance",
    ),
  ]);
}

/* =========================================================
 * 30. OPTIONAL UPSTREAM PURE SELF-CHECKS
 * ======================================================= */

export function inspectUpstreamBasicToolsSelfChecks() {
  const providers = [
    ["configuration", basicToolsConfig.runBasicToolsConfigSelfChecks],

    ["constants", basicToolsConstants.runBasicToolsConstantsSelfChecks],

    ["utilities", basicToolsUtils.runBasicToolsUtilsSelfChecks],
  ];

  return Object.freeze(
    providers.map(([key, provider]) =>
      runSafeDiagnostic(
        {
          key: `upstream-${key}`,

          category: "self-checks",

          label: `Upstream ${key} self-checks`,

          verificationLevel: "pure-function",
        },
        () => {
          if (typeof provider !== "function") {
            return {
              status: "unverified",

              message: "Upstream self-check provider unavailable.",
            };
          }

          const result = provider();

          const summary = result?.summary;

          if (
            typeof result?.passed !== "boolean" ||
            !isPlainObject(summary) ||
            !isPositiveInteger(summary.total) ||
            !isRevision(summary.passed) ||
            !isRevision(summary.failed) ||
            summary.passed + summary.failed !== summary.total ||
            result.passed !== (summary.failed === 0)
          ) {
            return {
              status: "unverified",

              message:
                "Upstream self-check result contract is unsupported or inconsistent.",
            };
          }

          return {
            status: result.passed ? "passed" : "failed",

            message: result.passed
              ? "Upstream pure self-checks passed."
              : "Upstream pure self-checks failed.",

            details: {
              total: summary.total,

              passed: summary.passed,

              failed: summary.failed,

              runtimeVerified: false,
            },
          };
        },
      ),
    ),
  );
}

/* =========================================================
 * 31. DIAGNOSTIC COLLECTION VALIDATION
 * ======================================================= */

export function validateDiagnosticCollection(diagnostics) {
  const issues = [];

  if (
    !Array.isArray(diagnostics) ||
    diagnostics.length > BASIC_TOOLS_DIAGNOSTICS_LIMITS.maximumDiagnostics
  ) {
    return freezeOwnedData({
      valid: false,

      issueCount: 1,

      issues: [
        {
          code: DIAGNOSTIC_ERROR.RESOURCE_LIMIT_EXCEEDED,

          message: "Invalid or oversized diagnostic collection.",
        },
      ],
    });
  }

  const identifiers = new Set();

  for (let index = 0; index < diagnostics.length; index++) {
    const diagnostic = diagnostics[index];

    const validation = validateDiagnosticDescriptor(diagnostic);

    if (!validation.valid) {
      issues.push({
        code: DIAGNOSTIC_ERROR.INVALID_DESCRIPTOR,

        index,

        message: "Invalid diagnostic descriptor.",
      });

      continue;
    }

    if (identifiers.has(diagnostic.id)) {
      issues.push({
        code: DIAGNOSTIC_ERROR.DUPLICATE_IDENTIFIER,

        index,

        message: `Duplicate diagnostic: ${diagnostic.id}`,
      });
    }

    identifiers.add(diagnostic.id);
  }

  return freezeOwnedData({
    valid: issues.length === 0,

    issueCount: issues.length,

    issues,
  });
}

/* =========================================================
 * 32. DIAGNOSTIC SUMMARIES
 * ======================================================= */

function summarizeValidatedDiagnostics(diagnostics) {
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

  for (const diagnostic of diagnostics) {
    summary[diagnostic.status] += 1;

    if (diagnostic.status === "failed" && diagnostic.severity === "critical") {
      summary.criticalFailures += 1;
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

export function summarizeBasicToolsDiagnostics(diagnostics) {
  const validation = validateDiagnosticCollection(diagnostics);

  if (!validation.valid) {
    throw new BasicToolsDiagnosticError(
      DIAGNOSTIC_ERROR.INVALID_REPORT,
      "Cannot summarize an invalid diagnostic collection.",
      validation,
    );
  }

  return summarizeValidatedDiagnostics(diagnostics);
}

export function summarizeDiagnosticsByCategory(diagnostics) {
  const validation = validateDiagnosticCollection(diagnostics);

  if (!validation.valid) {
    throw new BasicToolsDiagnosticError(
      DIAGNOSTIC_ERROR.INVALID_REPORT,
      "Invalid diagnostic collection.",
      validation,
    );
  }

  return Object.freeze(
    CATEGORY_VALUES.map((category) =>
      Object.freeze({
        category,

        ...summarizeValidatedDiagnostics(
          diagnostics.filter((item) => item.category === category),
        ),
      }),
    ),
  );
}

/* =========================================================
 * 33. PHASE-WISE VERIFICATION CONTRACT
 * ======================================================= */

export function createBasicToolsPhaseSummary() {
  const phases = [
    {
      phase: "3",

      name: "Project UI",

      planned: null,

      sourceDelivered: null,

      deferredSteps: 5,

      acceptance: "deferred",
    },

    {
      phase: "4",

      name: "Workspace and CAD Feasibility",

      planned: 28,

      sourceDelivered: 28,

      deferredSteps: null,

      acceptance: "pending",
    },

    {
      phase: "5.1",

      name: "Basic Tool Foundation",

      planned: 6,

      sourceDelivered: 6,

      deferredSteps: 0,

      acceptance: "pending",
    },

    {
      phase: "5.2",

      name: "Sketch Primitive Engine",

      planned: 8,

      sourceDelivered: 8,

      deferredSteps: 0,

      acceptance: "pending",
    },

    {
      phase: "5.3",

      name: "Sketch Workspace UI",

      planned: 6,

      sourceDelivered: 6,

      deferredSteps: 0,

      acceptance: "pending",
    },

    {
      phase: "5.4",

      name: "Transform Commands",

      planned: 8,

      sourceDelivered: 8,

      deferredSteps: 0,

      acceptance: "pending",
    },

    {
      phase: "5.5",

      name: "Snapping and Constraints",

      planned: 6,

      sourceDelivered: 6,

      deferredSteps: 0,

      acceptance: "pending",
    },

    {
      phase: "5.6",

      name: "Object Tree and Command History",

      planned: 6,

      sourceDelivered: 6,

      deferredSteps: 0,

      acceptance: "pending",
    },

    {
      phase: "5.7",

      name: "Integration and Acceptance",

      planned: 5,

      sourceDelivered: 1,

      deferredSteps: 0,

      acceptance: "pending",
    },
  ];

  return freezeOwnedData(
    phases.map((phase) => ({
      ...phase,

      sourcePercentage:
        phase.planned === null
          ? null
          : Number(((phase.sourceDelivered / phase.planned) * 100).toFixed(2)),

      progressBasis: "roadmap-at-step-5.7.1-source-delivery",

      repositoryVerified: false,

      pureFunctionVerification: "not-established-phase-wide",

      integrationVerified: false,

      browserRuntimeVerified: false,

      technicallyAccepted: false,
    })),
  );
}

/* =========================================================
 * 34. ISOLATED PURE-FUNCTION SELF-CHECKS
 * ======================================================= */

export function runBasicToolsDiagnosticsSelfChecks() {
  const checks = [];

  function check(key, label, callback) {
    if (checks.length >= BASIC_TOOLS_DIAGNOSTICS_LIMITS.maximumSelfChecks) {
      throw new BasicToolsDiagnosticError(
        DIAGNOSTIC_ERROR.RESOURCE_LIMIT_EXCEEDED,
        "Self-check budget exceeded.",
      );
    }

    checks.push(
      runSafeDiagnostic(
        {
          key,

          category: "self-checks",

          label,

          verificationLevel: "pure-function",
        },
        callback,
      ),
    );
  }

  function fixture(overrides = {}) {
    return createDiagnosticDescriptor({
      key: "fixture",

      category: "configuration",

      label: "Diagnostic fixture",

      status: "passed",

      message: "Fixture accepted.",

      ...overrides,
    });
  }

  function workspaceFixture() {
    return {
      workspaceId: "workspace-fixture",

      revision: 1,

      handedness: "right",

      upAxis: "Y",

      lengthUnit: "mm",

      angleUnit: "rad",

      objects: [
        {
          id: "object-001",

          revision: 1,

          visible: true,

          locked: false,
        },
      ],

      selectedIds: ["object-001"],
    };
  }

  check("identifier-valid", "Valid diagnostic identifier", () =>
    isDiagnosticIdentifier("basic-tools:configuration:fixture"),
  );

  check(
    "identifier-invalid",
    "Invalid diagnostic identifier rejected",
    () => !isDiagnosticIdentifier("invalid identifier"),
  );

  check(
    "identifier-reserved",
    "Reserved identifier rejected",
    () => !isDiagnosticIdentifier("constructor"),
  );

  check(
    "identifier-deterministic",
    "Deterministic identifier creation",
    () =>
      createDiagnosticIdentifier("configuration", "fixture") ===
      createDiagnosticIdentifier("configuration", "fixture"),
  );

  check(
    "descriptor-valid",
    "Valid descriptor accepted",
    () => validateDiagnosticDescriptor(fixture()).valid,
  );

  check("descriptor-immutable", "Descriptor is immutable", () =>
    Object.isFrozen(fixture()),
  );

  check("details-immutable", "Nested details are immutable", () =>
    Object.isFrozen(
      fixture({
        details: {
          nested: {
            value: 1,
          },
        },
      }).details.nested,
    ),
  );

  check("input-preserved", "Caller data is not frozen or mutated", () => {
    const details = {
      nested: {
        value: 1,
      },
    };

    const original = JSON.stringify(details);

    fixture({ details });

    return (
      JSON.stringify(details) === original &&
      !Object.isFrozen(details) &&
      !Object.isFrozen(details.nested)
    );
  });

  check(
    "invalid-status",
    "Unsupported status rejected",
    () =>
      !tryCreateDiagnosticDescriptor({
        key: "invalid-status",

        category: "configuration",

        label: "Invalid status",

        status: "completed",

        message: "Invalid fixture.",
      }).ok,
  );

  check(
    "invalid-category",
    "Unsupported category rejected",
    () =>
      !tryCreateDiagnosticDescriptor({
        key: "invalid-category",

        category: "unknown",

        label: "Invalid category",

        status: "passed",

        message: "Invalid fixture.",
      }).ok,
  );

  check(
    "unknown-property",
    "Unknown descriptor property rejected",
    () =>
      !validateDiagnosticDescriptor({
        ...fixture(),

        unsupportedProperty: true,
      }).valid,
  );

  check(
    "execution-protection",
    "Execution flag cannot be enabled",
    () =>
      !validateDiagnosticDescriptor({
        ...fixture(),

        executionEnabled: true,
      }).valid,
  );

  check(
    "acceptance-protection",
    "Automatic acceptance rejected",
    () =>
      !validateDiagnosticDescriptor({
        ...fixture(),

        technicalAcceptanceGranted: true,
      }).valid,
  );

  check(
    "browser-certification-protection",
    "Browser certification cannot be fabricated",
    () =>
      !validateDiagnosticDescriptor({
        ...fixture(),

        verificationLevel: "browser-runtime",
      }).valid,
  );

  check(
    "serializable-data",
    "Plain serializable data accepted",
    () =>
      validateDiagnosticSerializableData({
        value: 1,

        points: [
          [0, 0],
          [1, 1],
        ],
      }).valid,
  );

  check(
    "non-finite-data",
    "Non-finite data rejected",
    () =>
      !validateDiagnosticSerializableData({
        value: NaN,
      }).valid,
  );

  check("cyclic-data", "Cyclic data rejected", () => {
    const cyclic = {};

    cyclic.self = cyclic;

    return !validateDiagnosticSerializableData(cyclic).valid;
  });

  check(
    "byte-budget",
    "Diagnostic byte budget enforced",
    () =>
      !validateDiagnosticSerializableData(
        {
          value: "a".repeat(1024),
        },
        {
          maximumBytes: 64,
        },
      ).valid,
  );

  check(
    "duplicate-identifiers",
    "Duplicate diagnostic identifiers rejected",
    () => {
      const item = fixture();

      return !validateDiagnosticCollection([item, item]).valid;
    },
  );

  check(
    "collection-limit",
    "Oversized collection rejected",
    () =>
      !validateDiagnosticCollection(
        Array(BASIC_TOOLS_DIAGNOSTICS_LIMITS.maximumDiagnostics + 1).fill(null),
      ).valid,
  );

  check(
    "safe-wrapper-pass",
    "Safe diagnostic wrapper handles success",
    () =>
      runSafeDiagnostic(
        {
          key: "safe-pass",

          category: "configuration",

          label: "Safe pass",
        },
        () => true,
      ).status === "passed",
  );

  check(
    "safe-wrapper-failure",
    "Safe diagnostic wrapper handles failure",
    () =>
      runSafeDiagnostic(
        {
          key: "safe-fail",

          category: "configuration",

          label: "Safe failure",
        },
        () => false,
      ).status === "failed",
  );

  check(
    "safe-wrapper-exception",
    "Diagnostic exception safely captured",
    () =>
      runSafeDiagnostic(
        {
          key: "safe-exception",

          category: "configuration",

          label: "Safe exception",
        },
        () => {
          throw new Error("Expected fixture error.");
        },
      ).status === "failed",
  );

  check(
    "safe-wrapper-unknown",
    "Unknown result remains unverified",
    () =>
      runSafeDiagnostic(
        {
          key: "safe-unknown",

          category: "configuration",

          label: "Unknown result",
        },
        () => null,
      ).status === "unverified",
  );

  check("summary-counters", "Diagnostic summary counts correctly", () => {
    const diagnostics = [
      fixture({
        key: "passed",
      }),

      fixture({
        key: "failed",

        status: "failed",
      }),

      fixture({
        key: "unverified",

        status: "unverified",
      }),
    ];

    const summary = summarizeBasicToolsDiagnostics(diagnostics);

    return (
      summary.total === 3 &&
      summary.passed === 1 &&
      summary.failed === 1 &&
      summary.unverified === 1 &&
      summary.passPercentage === 50
    );
  });

  check(
    "empty-summary",
    "Empty summary cannot claim full success",
    () => summarizeBasicToolsDiagnostics([]).passPercentage === null,
  );

  check(
    "options-defaults",
    "Default diagnostic options",
    () => normalizeBasicToolsDiagnosticOptions().includeRestrictions === true,
  );

  check("options-immutable", "Diagnostic options are immutable", () =>
    Object.isFrozen(normalizeBasicToolsDiagnosticOptions()),
  );

  check("invalid-options", "Invalid options rejected", () => {
    try {
      normalizeBasicToolsDiagnosticOptions({
        maximumDiagnostics: -1,
      });

      return false;
    } catch {
      return true;
    }
  });

  check("plane-valid", "Right-handed plane basis accepted", () =>
    validateDiagnosticPlaneBasis({
      u: [1, 0, 0],

      v: [0, 0, -1],

      normal: [0, 1, 0],
    }),
  );

  check(
    "plane-reflection",
    "Incorrect handedness rejected",
    () =>
      !validateDiagnosticPlaneBasis({
        u: [1, 0, 0],

        v: [0, 0, 1],

        normal: [0, 1, 0],
      }),
  );

  check(
    "plane-non-unit",
    "Non-unit plane basis rejected",
    () =>
      !validateDiagnosticPlaneBasis({
        u: [2, 0, 0],

        v: [0, 1, 0],

        normal: [0, 0, 1],
      }),
  );

  check(
    "command-identifiers-compatible",
    "Matching command identifiers accepted",
    () =>
      compareBasicToolsCommandIdentifiers(
        ["transform.move"],
        ["transform.move"],
      ).compatible,
  );

  check(
    "command-identifiers-mismatch",
    "Command identifier mismatch detected",
    () =>
      !compareBasicToolsCommandIdentifiers(["object.locking"], ["object.lock"])
        .compatible,
  );

  check(
    "command-identifiers-duplicate",
    "Duplicate command identifiers detected",
    () =>
      compareBasicToolsCommandIdentifiers(
        ["transform.move"],
        ["transform.move", "transform.move"],
      ).duplicateIdentifiersDetected,
  );

  check(
    "workspace-valid",
    "Valid workspace snapshot accepted",
    () => validateDiagnosticWorkspaceSnapshot(workspaceFixture()).valid,
  );

  check(
    "workspace-invalid-unit",
    "Incompatible workspace units rejected",
    () =>
      !validateDiagnosticWorkspaceSnapshot({
        ...workspaceFixture(),

        lengthUnit: "cm",
      }).valid,
  );

  check(
    "workspace-stale-selection",
    "Stale workspace selection rejected",
    () =>
      !validateDiagnosticWorkspaceSnapshot({
        ...workspaceFixture(),

        selectedIds: ["missing-object"],
      }).valid,
  );

  check(
    "workspace-duplicate-selection",
    "Duplicate selection rejected",
    () =>
      !validateDiagnosticWorkspaceSnapshot({
        ...workspaceFixture(),

        selectedIds: ["object-001", "object-001"],
      }).valid,
  );

  check(
    "workspace-duplicate-object",
    "Duplicate workspace object rejected",
    () => {
      const workspace = workspaceFixture();

      workspace.objects.push({
        ...workspace.objects[0],
      });

      return !validateDiagnosticWorkspaceSnapshot(workspace).valid;
    },
  );

  check(
    "workspace-hidden-selection",
    "Hidden object selection rejected",
    () => {
      const workspace = workspaceFixture();

      workspace.objects[0].visible = false;

      return !validateDiagnosticWorkspaceSnapshot(workspace).valid;
    },
  );

  check(
    "workspace-revision-valid",
    "Matching workspace revision accepted",
    () =>
      validateDiagnosticWorkspaceRevision(workspaceFixture(), {
        workspaceId: "workspace-fixture",

        revision: 1,
      }).valid,
  );

  check(
    "workspace-revision-stale",
    "Stale workspace revision detected",
    () =>
      validateDiagnosticWorkspaceRevision(workspaceFixture(), {
        workspaceId: "workspace-fixture",

        revision: 0,
      }).stale === true,
  );

  check(
    "workspace-revision-unverified",
    "Missing revision token remains unverified",
    () =>
      validateDiagnosticWorkspaceRevision(workspaceFixture(), null).status ===
      "unverified",
  );

  check(
    "workspace-input-preservation",
    "Workspace snapshot remains unchanged",
    () => {
      const workspace = workspaceFixture();

      const original = JSON.stringify(workspace);

      validateDiagnosticWorkspaceSnapshot(workspace);

      return (
        JSON.stringify(workspace) === original && !Object.isFrozen(workspace)
      );
    },
  );

  check("phase-acceptance-pending", "No phase is automatically accepted", () =>
    createBasicToolsPhaseSummary().every(
      (phase) => phase.technicallyAccepted === false,
    ),
  );

  check(
    "phase-three-deferred",
    "Five Phase 3 steps remain deferred",
    () =>
      createBasicToolsPhaseSummary().find((phase) => phase.phase === "3")
        ?.deferredSteps === 5,
  );

  check("restrictions-disabled", "All local restrictions remain disabled", () =>
    Object.values(BASIC_TOOLS_DIAGNOSTICS_RESTRICTIONS).every(
      (value) => value === false,
    ),
  );

  check("diagnostic-filter", "Diagnostic filtering preserves status", () => {
    const items = [
      fixture({
        key: "first",
      }),

      fixture({
        key: "second",

        status: "failed",
      }),
    ];

    const filtered = filterBasicToolsDiagnostics(items, {
      statuses: ["failed"],
    });

    return filtered.length === 1 && filtered[0].status === "failed";
  });

  const summary = summarizeValidatedDiagnostics(checks);

  return freezeOwnedData({
    version: BASIC_TOOLS_DIAGNOSTICS_VERSION,

    phase: BASIC_TOOLS_DIAGNOSTICS_PHASE,

    passed: summary.total > 0 && summary.passed === summary.total,

    checks,

    summary,

    executionEnabled: false,

    workspaceMutated: false,

    integrationVerified: false,

    browserRuntimeVerified: false,

    technicallyAccepted: false,
  });
}

/* =========================================================
 * 35. BOUNDED REPORT COLLECTION
 * ======================================================= */

function createDiagnosticCollector(maximumDiagnosticCount) {
  const diagnostics = [];

  const identifiers = new Set();

  function append(items) {
    if (!Array.isArray(items)) {
      throw new BasicToolsDiagnosticError(
        DIAGNOSTIC_ERROR.INVALID_REPORT,
        "Diagnostic provider must return an array.",
      );
    }

    if (diagnostics.length + items.length > maximumDiagnosticCount) {
      throw new BasicToolsDiagnosticError(
        DIAGNOSTIC_ERROR.RESOURCE_LIMIT_EXCEEDED,
        "Diagnostic collection budget exceeded.",
      );
    }

    for (const item of items) {
      const validation = validateDiagnosticDescriptor(item);

      if (!validation.valid) {
        throw new BasicToolsDiagnosticError(
          DIAGNOSTIC_ERROR.INVALID_DESCRIPTOR,
          "Invalid diagnostic provider result.",
          validation,
        );
      }

      if (identifiers.has(item.id)) {
        throw new BasicToolsDiagnosticError(
          DIAGNOSTIC_ERROR.DUPLICATE_IDENTIFIER,
          `Duplicate diagnostic: ${item.id}`,
        );
      }

      identifiers.add(item.id);

      diagnostics.push(item);
    }
  }

  function getDiagnostics() {
    return Object.freeze(
      [...diagnostics].sort((first, second) =>
        compareText(first.id, second.id),
      ),
    );
  }

  return Object.freeze({
    append,
    getDiagnostics,
  });
}

/* =========================================================
 * 36. REPORT STATUS CLASSIFICATION
 * ======================================================= */

function resolveReportStatus(summary) {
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

function createFailedReport(error) {
  return freezeOwnedData({
    version: BASIC_TOOLS_DIAGNOSTICS_VERSION,

    contractVersion: BASIC_TOOLS_DIAGNOSTICS_CONTRACT_VERSION,

    phase: BASIC_TOOLS_DIAGNOSTICS_PHASE,

    mode: BASIC_TOOLS_DIAGNOSTICS_MODE,

    status: "failed",

    valid: false,

    complete: false,

    passed: false,

    atomic: true,

    diagnostics: [],

    summary: summarizeValidatedDiagnostics([]),

    categories: [],

    phaseSummary: createBasicToolsPhaseSummary(),

    error: {
      code: error?.code ?? DIAGNOSTIC_ERROR.DIAGNOSTIC_EXCEPTION,

      message: safeErrorMessage(error),
    },

    executionEnabled: false,

    mutationEnabled: false,

    integrationVerified: false,

    browserRuntimeVerified: false,

    technicallyAccepted: false,

    restrictions: BASIC_TOOLS_DIAGNOSTICS_RESTRICTIONS,
  });
}

/* =========================================================
 * 37. CENTRALIZED DIAGNOSTIC REPORT
 * ======================================================= */

export function createBasicToolsDiagnostics({
  options = {},
  workspace = null,
  expectedWorkspaceToken = null,
} = {}) {
  try {
    const normalized = normalizeBasicToolsDiagnosticOptions(options);

    const collector = createDiagnosticCollector(normalized.maximumDiagnostics);

    function include(enabled, category, key, label, provider) {
      collector.append(
        enabled ? provider() : [createSkippedDiagnostic(category, key, label)],
      );
    }

    include(
      normalized.includeDependencies,
      "dependencies",
      "dependency-group",
      "Dependency diagnostics",
      inspectBasicToolsDependencies,
    );

    include(
      normalized.includeConfiguration,
      "configuration",
      "configuration-group",
      "Configuration diagnostics",
      () => [
        ...inspectBasicToolsConfiguration(),

        ...inspectBasicToolsCoordinates(),

        ...inspectBasicToolsConstructionPlanes(),

        ...inspectBasicToolsNumericTolerances(),

        ...inspectBasicToolsResourceBudgets(),
      ],
    );

    include(
      normalized.includeConstants,
      "constants",
      "constants-group",
      "Constants diagnostics",
      inspectBasicToolsConstants,
    );

    include(
      normalized.includeUtilities,
      "utilities",
      "utilities-group",
      "Utility diagnostics",
      inspectBasicToolsUtilities,
    );

    include(
      normalized.includeCommands,
      "command-types",
      "command-group",
      "Command diagnostics",
      () => [
        ...inspectBasicToolsCommandTypes(),

        ...inspectBasicToolsCommandRegistry(),

        ...inspectBasicToolsCommandValidation(),
      ],
    );

    include(
      normalized.includeWorkspace,
      "workspace",
      "workspace-group",
      "Workspace diagnostics",
      () =>
        inspectBasicToolsWorkspace({
          workspace,
          expectedWorkspaceToken,
        }),
    );

    include(
      normalized.includeRestrictions,
      "restrictions",
      "restriction-group",
      "Restricted capability diagnostics",
      inspectBasicToolsRestrictions,
    );

    /*
     * Acceptance gates are always included.
     * Options cannot remove pending phase gates.
     */

    collector.append(inspectBasicToolsIntegrationGates());

    include(
      normalized.includeSelfChecks,
      "self-checks",
      "local-self-check-group",
      "Local pure-function self-checks",
      () => runBasicToolsDiagnosticsSelfChecks().checks,
    );

    include(
      normalized.includeUpstreamSelfChecks,
      "self-checks",
      "upstream-self-check-group",
      "Upstream pure-function self-checks",
      inspectUpstreamBasicToolsSelfChecks,
    );

    const diagnostics = collector.getDiagnostics();

    const summary = summarizeValidatedDiagnostics(diagnostics);

    const status = resolveReportStatus(summary);

    const report = {
      version: BASIC_TOOLS_DIAGNOSTICS_VERSION,

      contractVersion: BASIC_TOOLS_DIAGNOSTICS_CONTRACT_VERSION,

      phase: BASIC_TOOLS_DIAGNOSTICS_PHASE,

      mode: BASIC_TOOLS_DIAGNOSTICS_MODE,

      status,

      valid: true,

      complete: true,

      atomic: true,

      passed: status === "passed",

      noDetectedFailures: summary.failed === 0,

      diagnostics,

      summary,

      categories: summarizeDiagnosticsByCategory(diagnostics),

      phaseSummary: createBasicToolsPhaseSummary(),

      options: normalized,

      coordinates: BASIC_TOOLS_DIAGNOSTICS_COORDINATES,

      restrictions: BASIC_TOOLS_DIAGNOSTICS_RESTRICTIONS,

      limits: BASIC_TOOLS_DIAGNOSTICS_LIMITS,

      error: null,

      executionEnabled: false,

      mutationEnabled: false,

      workspaceMutated: false,

      integrationVerified: false,

      browserRuntimeVerified: false,

      exactGeometryVerified: false,

      manufacturingVerified: false,

      technicallyAccepted: false,

      projectPersistenceEnabled: false,

      deferredPhaseThreeSteps: 5,
    };

    return cloneSerializableData(
      report,
      BASIC_TOOLS_DIAGNOSTICS_LIMITS.maximumReportBytes,
    );
  } catch (error) {
    return createFailedReport(error);
  }
}

/* =========================================================
 * 38. REPORT VALIDATION
 * ======================================================= */

export function validateBasicToolsDiagnosticReport(report) {
  if (
    !isPlainObject(report) ||
    !validateDiagnosticSerializableData(report, {
      maximumBytes: BASIC_TOOLS_DIAGNOSTICS_LIMITS.maximumReportBytes,
    }).valid
  ) {
    return Object.freeze({
      valid: false,

      code: DIAGNOSTIC_ERROR.INVALID_REPORT,
    });
  }

  if (
    report.version !== BASIC_TOOLS_DIAGNOSTICS_VERSION ||
    report.contractVersion !== BASIC_TOOLS_DIAGNOSTICS_CONTRACT_VERSION ||
    report.phase !== BASIC_TOOLS_DIAGNOSTICS_PHASE ||
    report.mode !== BASIC_TOOLS_DIAGNOSTICS_MODE ||
    report.executionEnabled !== false ||
    report.mutationEnabled !== false ||
    report.integrationVerified !== false ||
    report.browserRuntimeVerified !== false ||
    report.technicallyAccepted !== false ||
    report.atomic !== true
  ) {
    return Object.freeze({
      valid: false,

      code: DIAGNOSTIC_ERROR.CONFIGURATION_MISMATCH,
    });
  }

  if (
    !isPlainObject(report.restrictions) ||
    Object.keys(report.restrictions).length !==
      Object.keys(BASIC_TOOLS_DIAGNOSTICS_RESTRICTIONS).length ||
    !Object.keys(BASIC_TOOLS_DIAGNOSTICS_RESTRICTIONS).every(
      (key) => report.restrictions[key] === false,
    )
  ) {
    return Object.freeze({
      valid: false,

      code: DIAGNOSTIC_ERROR.RESTRICTED_CAPABILITY,
    });
  }

  const collection = validateDiagnosticCollection(report.diagnostics);

  if (!collection.valid) {
    return Object.freeze({
      valid: false,

      code: DIAGNOSTIC_ERROR.INVALID_REPORT,
    });
  }

  const expectedSummary = summarizeValidatedDiagnostics(report.diagnostics);

  const summaryCompatible =
    isPlainObject(report.summary) &&
    Object.keys(expectedSummary).every(
      (key) => report.summary[key] === expectedSummary[key],
    );

  if (!summaryCompatible) {
    return Object.freeze({
      valid: false,

      code: DIAGNOSTIC_ERROR.INVALID_REPORT,
    });
  }

  if (report.valid === false && report.complete === false) {
    return Object.freeze({
      valid:
        report.status === "failed" &&
        report.passed === false &&
        report.diagnostics.length === 0 &&
        isPlainObject(report.error),

      code: null,

      complete: false,

      technicallyAccepted: false,
    });
  }

  const expectedStatus = resolveReportStatus(expectedSummary);

  const valid =
    report.valid === true &&
    report.complete === true &&
    report.error === null &&
    report.status === expectedStatus &&
    report.passed === (expectedStatus === "passed") &&
    report.noDetectedFailures === (expectedSummary.failed === 0);

  return Object.freeze({
    valid,

    code: valid ? null : DIAGNOSTIC_ERROR.INVALID_REPORT,

    complete: report.complete === true,

    technicallyAccepted: false,
  });
}

/* =========================================================
 * 39. DIAGNOSTIC FILTERING
 * ======================================================= */

function normalizeFilterValues(values, allowedValues) {
  if (values === undefined) {
    return null;
  }

  if (
    !Array.isArray(values) ||
    values.length > BASIC_TOOLS_DIAGNOSTICS_LIMITS.maximumFilterValues ||
    !values.every((value) => allowedValues.includes(value))
  ) {
    throw new BasicToolsDiagnosticError(
      DIAGNOSTIC_ERROR.INVALID_OPTIONS,
      "Unsupported diagnostic filter.",
    );
  }

  return new Set(values);
}

export function filterBasicToolsDiagnostics(
  diagnostics,
  { statuses, categories, severities, verificationLevels } = {},
) {
  const validation = validateDiagnosticCollection(diagnostics);

  if (!validation.valid) {
    throw new BasicToolsDiagnosticError(
      DIAGNOSTIC_ERROR.INVALID_REPORT,
      "Cannot filter invalid diagnostics.",
      validation,
    );
  }

  const statusFilter = normalizeFilterValues(statuses, STATUS_VALUES);

  const categoryFilter = normalizeFilterValues(categories, CATEGORY_VALUES);

  const severityFilter = normalizeFilterValues(severities, SEVERITY_VALUES);

  const verificationFilter = normalizeFilterValues(
    verificationLevels,
    VERIFICATION_VALUES,
  );

  const filtered = diagnostics.filter(
    (item) =>
      (statusFilter === null || statusFilter.has(item.status)) &&
      (categoryFilter === null || categoryFilter.has(item.category)) &&
      (severityFilter === null || severityFilter.has(item.severity)) &&
      (verificationFilter === null ||
        verificationFilter.has(item.verificationLevel)),
  );

  return cloneSerializableData(
    filtered,
    BASIC_TOOLS_DIAGNOSTICS_LIMITS.maximumReportBytes,
  );
}

export function getFailedBasicToolsDiagnostics(report) {
  return filterBasicToolsDiagnostics(report?.diagnostics ?? EMPTY_ARRAY, {
    statuses: ["failed"],
  });
}

export function getUnverifiedBasicToolsDiagnostics(report) {
  return filterBasicToolsDiagnostics(report?.diagnostics ?? EMPTY_ARRAY, {
    statuses: ["unverified"],
  });
}

export function getCriticalBasicToolsDiagnostics(report) {
  return filterBasicToolsDiagnostics(report?.diagnostics ?? EMPTY_ARRAY, {
    statuses: ["failed"],

    severities: ["critical"],
  });
}

export function getWarningBasicToolsDiagnostics(report) {
  return filterBasicToolsDiagnostics(report?.diagnostics ?? EMPTY_ARRAY, {
    statuses: ["warning"],
  });
}

/* =========================================================
 * 40. JSON REPORT SERIALIZATION
 * ======================================================= */

export function serializeBasicToolsDiagnosticReport(
  report,
  { pretty = true } = {},
) {
  const validation = validateBasicToolsDiagnosticReport(report);

  if (!validation.valid) {
    throw new BasicToolsDiagnosticError(
      DIAGNOSTIC_ERROR.INVALID_REPORT,
      "Cannot serialize an invalid diagnostic report.",
    );
  }

  const serialized = JSON.stringify(report, null, pretty === true ? 2 : 0);

  if (
    getByteLength(serialized) >
    BASIC_TOOLS_DIAGNOSTICS_LIMITS.maximumReportBytes
  ) {
    throw new BasicToolsDiagnosticError(
      DIAGNOSTIC_ERROR.RESOURCE_LIMIT_EXCEEDED,
      "Serialized report exceeds its byte budget.",
    );
  }

  return serialized;
}

/* =========================================================
 * 41. PURE CONSOLE REPORTING CONTRACT
 * ======================================================= */

export function createBasicToolsDiagnosticConsoleRows(report) {
  if (!validateBasicToolsDiagnosticReport(report).valid) {
    throw new BasicToolsDiagnosticError(
      DIAGNOSTIC_ERROR.INVALID_REPORT,
      "Invalid diagnostic report.",
    );
  }

  return freezeOwnedData(
    report.diagnostics.map((diagnostic) => ({
      category: diagnostic.category,

      label: diagnostic.label,

      status: diagnostic.status,

      severity: diagnostic.severity,

      verification: diagnostic.verificationLevel,

      message: diagnostic.message,
    })),
  );
}

export function printBasicToolsDiagnosticReport(report) {
  /*
   * Returns formatted text.
   * Does not write to console automatically.
   */

  if (!validateBasicToolsDiagnosticReport(report).valid) {
    throw new BasicToolsDiagnosticError(
      DIAGNOSTIC_ERROR.INVALID_REPORT,
      "Invalid diagnostic report.",
    );
  }

  const summary = report.summary;

  return [
    "JewelCAD Studio — Basic Tools Diagnostics",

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

    `Critical failures: ${summary.criticalFailures}`,

    `Evaluated pass percentage: ${summary.passPercentage ?? "N/A"}`,

    `Diagnostic coverage: ${summary.coveragePercentage}%`,

    "Integration verification: Pending",

    "Browser runtime verification: Pending",

    "Technical acceptance: Pending",

    "CAD execution: Disabled",

    "Workspace mutation: Disabled",

    "Phase 3 deferred steps: 5",

    ...(report.error ? [`Report error: ${report.error.message}`] : []),
  ].join("\n");
}

/* =========================================================
 * 42. EXECUTION BOUNDARY
 * ======================================================= */

export function isBasicToolsDiagnosticExecutionEnabled() {
  return false;
}

export function isBasicToolsDiagnosticMutationEnabled() {
  return false;
}

export function isBasicToolsAutomaticAcceptanceEnabled() {
  return false;
}

export function getBasicToolsDiagnosticExecutionStatus() {
  return Object.freeze({
    version: BASIC_TOOLS_DIAGNOSTICS_VERSION,

    mode: BASIC_TOOLS_DIAGNOSTICS_MODE,

    diagnosticEvaluationEnabled: true,

    cadExecutionEnabled: false,

    commandExecutionEnabled: false,

    workspaceMutationEnabled: false,

    geometryGenerationEnabled: false,

    persistenceEnabled: false,

    automaticAcceptanceEnabled: false,

    restrictions: BASIC_TOOLS_DIAGNOSTICS_RESTRICTIONS,
  });
}

/* =========================================================
 * 43. PUBLIC DIAGNOSTICS SERVICE
 * ======================================================= */

export const basicToolsDiagnosticsService = Object.freeze({
  version: BASIC_TOOLS_DIAGNOSTICS_VERSION,

  phase: BASIC_TOOLS_DIAGNOSTICS_PHASE,

  mode: BASIC_TOOLS_DIAGNOSTICS_MODE,

  contractVersion: BASIC_TOOLS_DIAGNOSTICS_CONTRACT_VERSION,

  limits: BASIC_TOOLS_DIAGNOSTICS_LIMITS,

  defaults: BASIC_TOOLS_DIAGNOSTICS_DEFAULTS,

  coordinates: BASIC_TOOLS_DIAGNOSTICS_COORDINATES,

  restrictions: BASIC_TOOLS_DIAGNOSTICS_RESTRICTIONS,

  normalizeOptions: normalizeBasicToolsDiagnosticOptions,

  createIdentifier: createDiagnosticIdentifier,

  validateSerializableData: validateDiagnosticSerializableData,

  validateDescriptor: validateDiagnosticDescriptor,

  createDescriptor: createDiagnosticDescriptor,

  tryCreateDescriptor: tryCreateDiagnosticDescriptor,

  validateCollection: validateDiagnosticCollection,

  findDuplicateIdentifiers: findDuplicateDiagnosticIdentifiers,

  runSafeDiagnostic,

  inspectDependencies: inspectBasicToolsDependencies,

  inspectConfiguration: inspectBasicToolsConfiguration,

  inspectConstants: inspectBasicToolsConstants,

  inspectCoordinates: inspectBasicToolsCoordinates,

  inspectConstructionPlanes: inspectBasicToolsConstructionPlanes,

  inspectNumericTolerances: inspectBasicToolsNumericTolerances,

  inspectResourceBudgets: inspectBasicToolsResourceBudgets,

  inspectUtilities: inspectBasicToolsUtilities,

  inspectCommandTypes: inspectBasicToolsCommandTypes,

  inspectCommandRegistry: inspectBasicToolsCommandRegistry,

  inspectCommandValidation: inspectBasicToolsCommandValidation,

  inspectWorkspace: inspectBasicToolsWorkspace,

  inspectRestrictions: inspectBasicToolsRestrictions,

  inspectIntegrationGates: inspectBasicToolsIntegrationGates,

  inspectUpstreamSelfChecks: inspectUpstreamBasicToolsSelfChecks,

  validateWorkspaceSnapshot: validateDiagnosticWorkspaceSnapshot,

  validateWorkspaceRevision: validateDiagnosticWorkspaceRevision,

  compareCommandIdentifiers: compareBasicToolsCommandIdentifiers,

  summarize: summarizeBasicToolsDiagnostics,

  summarizeByCategory: summarizeDiagnosticsByCategory,

  createPhaseSummary: createBasicToolsPhaseSummary,

  runSelfChecks: runBasicToolsDiagnosticsSelfChecks,

  createReport: createBasicToolsDiagnostics,

  validateReport: validateBasicToolsDiagnosticReport,

  filter: filterBasicToolsDiagnostics,

  getFailed: getFailedBasicToolsDiagnostics,

  getUnverified: getUnverifiedBasicToolsDiagnostics,

  getCritical: getCriticalBasicToolsDiagnostics,

  getWarnings: getWarningBasicToolsDiagnostics,

  serializeReport: serializeBasicToolsDiagnosticReport,

  createConsoleRows: createBasicToolsDiagnosticConsoleRows,

  printReport: printBasicToolsDiagnosticReport,

  isExecutionEnabled: isBasicToolsDiagnosticExecutionEnabled,

  isMutationEnabled: isBasicToolsDiagnosticMutationEnabled,

  isAutomaticAcceptanceEnabled: isBasicToolsAutomaticAcceptanceEnabled,

  getExecutionStatus: getBasicToolsDiagnosticExecutionStatus,
});

/* =========================================================
 * 44. DEFAULT EXPORT
 * ======================================================= */

export default basicToolsDiagnosticsService;

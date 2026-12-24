/**
 * JewelCAD Studio
 * Phase 6 - CAD Kernel Foundation
 * Step 6.1.12 - Kernel Integration Diagnostics
 *
 * Centralized contract-only diagnostics.
 *
 * IMPORTANT:
 * - Structural validation is not runtime verification.
 * - Successful self-checks do not authorize execution.
 * - Technical acceptance remains blocked.
 * - No kernel initialization or workspace mutation.
 */

import * as kernelConfig from "../config/cadKernelConfig.js";
import * as kernelConstants from "../constants/cadKernelConstants.js";
import * as kernelUtils from "../utils/cadKernelUtils.js";
import * as kernelTypes from "./kernelTypes.js";
import * as kernelValidation from "./kernelValidation.js";
import * as kernelRegistry from "./kernelRegistry.js";
import * as kernelCapabilities from "./kernelCapabilities.js";
import * as kernelLifecycle from "./kernelLifecycle.js";
import * as kernelSession from "./kernelSession.js";
import * as kernelResources from "./kernelResources.js";
import * as kernelErrors from "./kernelErrors.js";

/* =========================================================
 * 01. VERSION AND MODE
 * ========================================================= */

export const KERNEL_DIAGNOSTICS_VERSION = "1.0.0";

export const KERNEL_DIAGNOSTICS_PHASE = "6.1.12";

export const KERNEL_DIAGNOSTICS_CONTRACT_VERSION = 1;

export const KERNEL_DIAGNOSTICS_MODE = "contract-only";

export const KERNEL_DIAGNOSTICS_EXECUTION_ENABLED = false;

export const KERNEL_DIAGNOSTICS_RUNTIME_VERIFIED = false;

export const KERNEL_DIAGNOSTICS_ACCEPTANCE_GRANTED = false;

export const KERNEL_DIAGNOSTICS_COORDINATES = Object.freeze({
  handedness: "right",
  upAxis: "Y",
  lengthUnit: "mm",
  angleUnit: "rad",
});

/* =========================================================
 * 02. INTERNAL UTILITIES
 * ========================================================= */

function deepFreeze(value) {
  if (value === null || typeof value !== "object") {
    return value;
  }

  for (const key of Object.keys(value)) {
    deepFreeze(value[key]);
  }

  return Object.freeze(value);
}

function immutable(value) {
  return deepFreeze(value);
}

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

function readData(value, key) {
  if (value === null || typeof value !== "object") {
    return undefined;
  }

  try {
    const descriptor = Object.getOwnPropertyDescriptor(value, key);

    return descriptor && hasOwn(descriptor, "value")
      ? descriptor.value
      : undefined;
  } catch {
    return undefined;
  }
}

function compareStrings(first, second) {
  return first < second ? -1 : first > second ? 1 : 0;
}

function isSafeCount(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function hasExactKeys(value, keys) {
  if (!isPlainObject(value)) {
    return false;
  }

  const actualKeys = Reflect.ownKeys(value);

  return (
    actualKeys.length === keys.length &&
    keys.every((key) => {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);

      return (
        descriptor &&
        hasOwn(descriptor, "value") &&
        descriptor.enumerable === true
      );
    })
  );
}

function sameStringSet(first, second) {
  if (!Array.isArray(first) || !Array.isArray(second)) {
    return false;
  }

  const left = [...new Set(first)].sort(compareStrings);
  const right = [...new Set(second)].sort(compareStrings);

  return (
    left.length === first.length &&
    right.length === second.length &&
    left.length === right.length &&
    left.every((value, index) => value === right[index])
  );
}

function safeCall(callback) {
  try {
    return {
      ok: true,
      value: callback(),
    };
  } catch {
    return {
      ok: false,
      value: null,
    };
  }
}

/* =========================================================
 * 03. DIAGNOSTIC RESOURCE LIMITS
 * ========================================================= */

export const KERNEL_DIAGNOSTICS_LIMITS = Object.freeze({
  maximumModules: 11,
  maximumChecks: 250,
  maximumExportsPerModule: 512,
  maximumSelfChecksPerModule: 250,
  maximumConsolidatedSelfChecks: 2750,
  maximumReportBytes: 1048576,
  maximumIdentifierLength: 128,
  maximumMessageLength: 512,
});

/* =========================================================
 * 04. DIAGNOSTIC STATUS
 * ========================================================= */

export const KERNEL_DIAGNOSTIC_STATUS = Object.freeze({
  PASSED: "passed",
  FAILED: "failed",
  BLOCKED: "blocked",
  UNVERIFIED: "unverified",
  SKIPPED: "skipped",
});

export const KERNEL_DIAGNOSTIC_SEVERITY = Object.freeze({
  INFO: "info",
  WARNING: "warning",
  ERROR: "error",
  CRITICAL: "critical",
});

export const KERNEL_DIAGNOSTIC_CATEGORY = Object.freeze({
  SOURCE: "source",
  DEPENDENCY: "dependency",
  EXPORT: "export",
  VERSION: "version",
  COORDINATES: "coordinates",
  OPERATION: "operation",
  PRIMITIVE: "primitive",
  FEATURE: "feature",
  GEOMETRY: "geometry",
  TOPOLOGY: "topology",
  CAPABILITY: "capability",
  LIFECYCLE: "lifecycle",
  SESSION: "session",
  RESOURCE: "resource",
  ERROR: "error",
  SERIALIZATION: "serialization",
  REVISION: "revision",
  SELF_CHECK: "self-check",
  RESTRICTION: "restriction",
  INTEGRATION: "integration",
  ACCEPTANCE: "acceptance",
});

export const KERNEL_DIAGNOSTIC_CODE = Object.freeze({
  OK: "OK",
  SOURCE_UNVERIFIED: "SOURCE_UNVERIFIED",
  MISSING_EXPORT: "MISSING_EXPORT",
  INVALID_EXPORT: "INVALID_EXPORT",
  VERSION_MISMATCH: "VERSION_MISMATCH",
  COORDINATE_MISMATCH: "COORDINATE_MISMATCH",
  COVERAGE_INCOMPLETE: "COVERAGE_INCOMPLETE",
  CONTRACT_UNVERIFIED: "CONTRACT_UNVERIFIED",
  CONTRACT_INVALID: "CONTRACT_INVALID",
  SERIALIZATION_FAILED: "SERIALIZATION_FAILED",
  RESOURCE_LIMIT_EXCEEDED: "RESOURCE_LIMIT_EXCEEDED",
  STALE_REVISION_ACCEPTED: "STALE_REVISION_ACCEPTED",
  SELF_CHECK_FAILED: "SELF_CHECK_FAILED",
  SELF_CHECK_UNVERIFIED: "SELF_CHECK_UNVERIFIED",
  SELF_CHECK_SKIPPED: "SELF_CHECK_SKIPPED",
  UNAUTHORIZED_ACTIVATION: "UNAUTHORIZED_ACTIVATION",
  INTEGRATION_UNVERIFIED: "INTEGRATION_UNVERIFIED",
  RUNTIME_UNVERIFIED: "RUNTIME_UNVERIFIED",
  EXECUTION_DISABLED: "EXECUTION_DISABLED",
  ACCEPTANCE_PENDING: "ACCEPTANCE_PENDING",
});

const STATUS = KERNEL_DIAGNOSTIC_STATUS;
const SEVERITY = KERNEL_DIAGNOSTIC_SEVERITY;
const CATEGORY = KERNEL_DIAGNOSTIC_CATEGORY;
const CODE = KERNEL_DIAGNOSTIC_CODE;
const LIMITS = KERNEL_DIAGNOSTICS_LIMITS;

/* =========================================================
 * 05. APPROVED DIAGNOSTIC MESSAGES
 *
 * Raw upstream messages, stack traces, metadata and
 * arbitrary exception properties are not retained.
 * ========================================================= */

export const KERNEL_DIAGNOSTIC_MESSAGES = Object.freeze({
  [CODE.OK]: "The declared structural diagnostic check passed.",

  [CODE.SOURCE_UNVERIFIED]: "The actual repository source remains unverified.",

  [CODE.MISSING_EXPORT]: "A required upstream export is unavailable.",

  [CODE.INVALID_EXPORT]:
    "An upstream export does not satisfy its expected contract.",

  [CODE.VERSION_MISMATCH]: "The declared contract versions are incompatible.",

  [CODE.COORDINATE_MISMATCH]:
    "The declared coordinate conventions are incompatible.",

  [CODE.COVERAGE_INCOMPLETE]: "The declared contract coverage is incomplete.",

  [CODE.CONTRACT_UNVERIFIED]:
    "The upstream semantic contract remains unverified.",

  [CODE.CONTRACT_INVALID]: "A declared structural contract is invalid.",

  [CODE.SERIALIZATION_FAILED]: "The bounded serialization contract failed.",

  [CODE.RESOURCE_LIMIT_EXCEEDED]:
    "A declared diagnostic resource limit was exceeded.",

  [CODE.STALE_REVISION_ACCEPTED]: "A stale revision was incorrectly accepted.",

  [CODE.SELF_CHECK_FAILED]: "An upstream structural self-check failed.",

  [CODE.SELF_CHECK_UNVERIFIED]:
    "The upstream self-check contract remains unverified.",

  [CODE.SELF_CHECK_SKIPPED]: "The upstream self-check was not executed.",

  [CODE.UNAUTHORIZED_ACTIVATION]:
    "A restricted execution capability is not disabled.",

  [CODE.INTEGRATION_UNVERIFIED]:
    "Repository-level semantic integration remains unverified.",

  [CODE.RUNTIME_UNVERIFIED]:
    "Actual browser and CAD kernel runtime behavior remains unverified.",

  [CODE.EXECUTION_DISABLED]:
    "Runtime execution is disabled in contract-only mode.",

  [CODE.ACCEPTANCE_PENDING]:
    "The required technical acceptance gates remain pending.",
});

/* =========================================================
 * 06. EXECUTION RESTRICTIONS
 * ========================================================= */

export const KERNEL_DIAGNOSTICS_RESTRICTIONS = Object.freeze({
  kernelInitialization: false,
  kernelExecution: false,
  openCascadeInitialization: false,
  openCascadeExecution: false,
  wasmCompilation: false,
  wasmInstantiation: false,
  wasmExecution: false,
  geometryWorkerCreation: false,
  geometryWorkerExecution: false,
  nativeHandleAllocation: false,
  nativeHandleRelease: false,
  runtimeSessionCreation: false,
  resourceAllocation: false,
  resourceRelease: false,
  exactCadModeling: false,
  geometryGeneration: false,
  topologyGeneration: false,
  featureExecution: false,
  booleanExecution: false,
  tessellationExecution: false,
  workspaceMutation: false,
  zustandMutation: false,
  commandExecution: false,
  transactionExecution: false,
  historyRecording: false,
  undoExecution: false,
  redoExecution: false,
  recoveryExecution: false,
  automaticRetry: false,
  manualRetryExecution: false,
  geometryExport: false,
  manufacturingValidation: false,
  projectPersistence: false,
  projectIntegration: false,
  backendIntegration: false,
  technicalAcceptance: false,
});

/* =========================================================
 * 07. MODULE REGISTRY
 *
 * Namespace imports avoid assuming that every upstream
 * module exposes the same named exports.
 *
 * Static imports still require all files to exist and
 * execute their module-level code successfully.
 * ========================================================= */

export const KERNEL_DIAGNOSTIC_MODULE_ID = Object.freeze({
  CONFIG: "cadKernelConfig",
  CONSTANTS: "cadKernelConstants",
  UTILS: "cadKernelUtils",
  TYPES: "kernelTypes",
  VALIDATION: "kernelValidation",
  REGISTRY: "kernelRegistry",
  CAPABILITIES: "kernelCapabilities",
  LIFECYCLE: "kernelLifecycle",
  SESSION: "kernelSession",
  RESOURCES: "kernelResources",
  ERRORS: "kernelErrors",
});

const MODULE = KERNEL_DIAGNOSTIC_MODULE_ID;

const MODULES = Object.freeze({
  [MODULE.CONFIG]: kernelConfig,
  [MODULE.CONSTANTS]: kernelConstants,
  [MODULE.UTILS]: kernelUtils,
  [MODULE.TYPES]: kernelTypes,
  [MODULE.VALIDATION]: kernelValidation,
  [MODULE.REGISTRY]: kernelRegistry,
  [MODULE.CAPABILITIES]: kernelCapabilities,
  [MODULE.LIFECYCLE]: kernelLifecycle,
  [MODULE.SESSION]: kernelSession,
  [MODULE.RESOURCES]: kernelResources,
  [MODULE.ERRORS]: kernelErrors,
});

export const KERNEL_DIAGNOSTIC_MODULE_ORDER = Object.freeze([
  MODULE.CONFIG,
  MODULE.CONSTANTS,
  MODULE.UTILS,
  MODULE.TYPES,
  MODULE.VALIDATION,
  MODULE.REGISTRY,
  MODULE.CAPABILITIES,
  MODULE.LIFECYCLE,
  MODULE.SESSION,
  MODULE.RESOURCES,
  MODULE.ERRORS,
]);

/* =========================================================
 * 08. REQUIRED EXPORT CONTRACTS
 *
 * Known contracts are reused directly.
 * Candidate names for unavailable upstream source files
 * remain provisional and must be verified locally.
 * ========================================================= */

export const KERNEL_DIAGNOSTIC_EXPORT_CONTRACTS = immutable({
  [MODULE.CONFIG]: [
    {
      names: ["CAD_KERNEL_CONFIG", "cadKernelConfig"],
      type: "object",
      confirmed: false,
    },
  ],

  [MODULE.CONSTANTS]: [
    {
      names: ["CAD_KERNEL_CONSTANTS", "cadKernelConstants"],
      type: "object",
      confirmed: false,
    },
  ],

  [MODULE.UTILS]: [
    {
      names: [
        "validateCadKernelUtilsCompatibility",
        "runCadKernelUtilsSelfChecks",
      ],
      type: "function",
      confirmed: false,
    },
  ],

  [MODULE.TYPES]: [
    {
      names: ["KERNEL_CONTRACT_VERSION"],
      type: "number",
      confirmed: true,
    },
    {
      names: ["KERNEL_TYPE_COORDINATES"],
      type: "object",
      confirmed: true,
    },
    {
      names: ["KERNEL_OPERATION_TYPE"],
      type: "object",
      confirmed: true,
    },
    {
      names: ["KERNEL_OPERATION_DEFINITIONS"],
      type: "object",
      confirmed: true,
    },
    {
      names: ["validateKernelSerializableData"],
      type: "function",
      confirmed: true,
    },
    {
      names: ["validateKernelCoordinates"],
      type: "function",
      confirmed: true,
    },
    {
      names: ["validateKernelRequestRevision"],
      type: "function",
      confirmed: true,
    },
    {
      names: ["createKernelRequest"],
      type: "function",
      confirmed: true,
    },
    {
      names: ["runKernelTypesSelfChecks"],
      type: "function",
      confirmed: true,
    },
  ],

  [MODULE.VALIDATION]: [
    {
      names: ["KERNEL_OPERATION_PAYLOAD_CONTRACTS"],
      type: "object",
      confirmed: true,
    },
    {
      names: ["KERNEL_PRIMITIVE_PAYLOAD_CONTRACTS"],
      type: "object",
      confirmed: true,
    },
    {
      names: ["validateKernelOperationContract"],
      type: "function",
      confirmed: true,
    },
    {
      names: ["validateKernelRequestContract"],
      type: "function",
      confirmed: true,
    },
    {
      names: ["validateKernelResourceBudget"],
      type: "function",
      confirmed: true,
    },
    {
      names: ["validateKernelFeatureDependencies"],
      type: "function",
      confirmed: true,
    },
    {
      names: ["runKernelValidationSelfChecks"],
      type: "function",
      confirmed: true,
    },
  ],

  [MODULE.REGISTRY]: [
    {
      names: ["validateKernelRegistrySnapshot", "validateKernelRegistry"],
      type: "function",
      confirmed: false,
    },
  ],

  [MODULE.CAPABILITIES]: [
    {
      names: [
        "validateKernelCapabilitySnapshot",
        "validateKernelCapabilitiesSnapshot",
      ],
      type: "function",
      confirmed: false,
    },
  ],

  [MODULE.LIFECYCLE]: [
    {
      names: [
        "validateKernelLifecycleDescriptor",
        "validateKernelLifecycleSnapshot",
      ],
      type: "function",
      confirmed: false,
    },
  ],

  [MODULE.SESSION]: [
    {
      names: [
        "validateKernelSessionDescriptor",
        "validateKernelSessionSnapshot",
      ],
      type: "function",
      confirmed: false,
    },
  ],

  [MODULE.RESOURCES]: [
    {
      names: [
        "validateKernelResourceDescriptor",
        "validateKernelResourceSnapshot",
      ],
      type: "function",
      confirmed: false,
    },
  ],

  [MODULE.ERRORS]: [
    {
      names: ["KERNEL_ERROR_DEFINITIONS"],
      type: "object",
      confirmed: true,
    },
    {
      names: ["normalizeKernelError"],
      type: "function",
      confirmed: true,
    },
    {
      names: ["validateKernelErrorDescriptor"],
      type: "function",
      confirmed: true,
    },
    {
      names: ["inspectKernelErrorCodeCoverage"],
      type: "function",
      confirmed: true,
    },
    {
      names: ["runKernelErrorsSelfChecks"],
      type: "function",
      confirmed: true,
    },
  ],
});

/* =========================================================
 * 09. EXPECTED CONTRACT COVERAGE
 * ========================================================= */

export const KERNEL_DIAGNOSTIC_EXPECTED_OPERATIONS = Object.freeze([
  "kernel.create-primitive",
  "kernel.extrude",
  "kernel.revolve",
  "kernel.sweep",
  "kernel.loft",
  "kernel.boolean-union",
  "kernel.boolean-subtract",
  "kernel.boolean-intersect",
  "kernel.fillet",
  "kernel.chamfer",
  "kernel.shell",
  "kernel.offset",
  "kernel.tessellate",
  "kernel.inspect-topology",
  "kernel.validate-geometry",
]);

export const KERNEL_DIAGNOSTIC_EXPECTED_PRIMITIVES = Object.freeze([
  "box",
  "cylinder",
  "cone",
  "sphere",
  "torus",
]);

export const KERNEL_DIAGNOSTIC_EXPECTED_FEATURES = Object.freeze([
  "primitive",
  "extrude",
  "revolve",
  "sweep",
  "loft",
  "boolean",
  "fillet",
  "chamfer",
  "shell",
  "offset",
]);

export const KERNEL_DIAGNOSTIC_EXPECTED_GEOMETRY = Object.freeze([
  "point",
  "curve",
  "surface",
  "solid",
  "compound",
]);

export const KERNEL_DIAGNOSTIC_EXPECTED_TOPOLOGY = Object.freeze([
  "vertex",
  "edge",
  "wire",
  "face",
  "shell",
  "solid",
  "compsolid",
  "compound",
]);

/* =========================================================
 * 10. DIAGNOSTIC CHECK DEFINITIONS
 *
 * Fixed identifiers prevent arbitrary diagnostic messages
 * or untrusted identifiers from entering reports.
 * ========================================================= */

const CHECK_DEFINITIONS = immutable({
  source: {
    category: CATEGORY.SOURCE,
    severity: SEVERITY.WARNING,
  },

  exports: {
    category: CATEGORY.EXPORT,
    severity: SEVERITY.ERROR,
  },

  version: {
    category: CATEGORY.VERSION,
    severity: SEVERITY.ERROR,
  },

  coordinates: {
    category: CATEGORY.COORDINATES,
    severity: SEVERITY.ERROR,
  },

  operations: {
    category: CATEGORY.OPERATION,
    severity: SEVERITY.ERROR,
  },

  primitives: {
    category: CATEGORY.PRIMITIVE,
    severity: SEVERITY.ERROR,
  },

  features: {
    category: CATEGORY.FEATURE,
    severity: SEVERITY.ERROR,
  },

  geometry: {
    category: CATEGORY.GEOMETRY,
    severity: SEVERITY.ERROR,
  },

  topology: {
    category: CATEGORY.TOPOLOGY,
    severity: SEVERITY.ERROR,
  },

  registry: {
    category: CATEGORY.DEPENDENCY,
    severity: SEVERITY.ERROR,
  },

  capabilities: {
    category: CATEGORY.CAPABILITY,
    severity: SEVERITY.CRITICAL,
  },

  lifecycle: {
    category: CATEGORY.LIFECYCLE,
    severity: SEVERITY.ERROR,
  },

  session: {
    category: CATEGORY.SESSION,
    severity: SEVERITY.ERROR,
  },

  resources: {
    category: CATEGORY.RESOURCE,
    severity: SEVERITY.ERROR,
  },

  errors: {
    category: CATEGORY.ERROR,
    severity: SEVERITY.ERROR,
  },

  serialization: {
    category: CATEGORY.SERIALIZATION,
    severity: SEVERITY.ERROR,
  },

  budgets: {
    category: CATEGORY.RESOURCE,
    severity: SEVERITY.ERROR,
  },

  revisions: {
    category: CATEGORY.REVISION,
    severity: SEVERITY.ERROR,
  },

  restrictions: {
    category: CATEGORY.RESTRICTION,
    severity: SEVERITY.CRITICAL,
  },

  selfChecks: {
    category: CATEGORY.SELF_CHECK,
    severity: SEVERITY.ERROR,
  },

  integration: {
    category: CATEGORY.INTEGRATION,
    severity: SEVERITY.WARNING,
  },

  runtime: {
    category: CATEGORY.INTEGRATION,
    severity: SEVERITY.WARNING,
  },

  acceptance: {
    category: CATEGORY.ACCEPTANCE,
    severity: SEVERITY.WARNING,
  },
});

const ALLOWED_CHECK_CODES = immutable({
  [STATUS.PASSED]: [CODE.OK],

  [STATUS.FAILED]: [
    CODE.MISSING_EXPORT,
    CODE.INVALID_EXPORT,
    CODE.VERSION_MISMATCH,
    CODE.COORDINATE_MISMATCH,
    CODE.COVERAGE_INCOMPLETE,
    CODE.CONTRACT_INVALID,
    CODE.SERIALIZATION_FAILED,
    CODE.RESOURCE_LIMIT_EXCEEDED,
    CODE.STALE_REVISION_ACCEPTED,
    CODE.SELF_CHECK_FAILED,
    CODE.UNAUTHORIZED_ACTIVATION,
  ],

  [STATUS.UNVERIFIED]: [
    CODE.SOURCE_UNVERIFIED,
    CODE.CONTRACT_UNVERIFIED,
    CODE.SELF_CHECK_UNVERIFIED,
    CODE.INTEGRATION_UNVERIFIED,
    CODE.RUNTIME_UNVERIFIED,
  ],

  [STATUS.SKIPPED]: [CODE.SELF_CHECK_SKIPPED],

  [STATUS.BLOCKED]: [CODE.EXECUTION_DISABLED, CODE.ACCEPTANCE_PENDING],
});

export function createKernelDiagnosticCheck({
  type,
  moduleId = null,
  status,
  code,
} = {}) {
  if (typeof type !== "string" || !hasOwn(CHECK_DEFINITIONS, type)) {
    throw new TypeError("Unsupported diagnostic check type.");
  }

  if (moduleId !== null && !KERNEL_DIAGNOSTIC_MODULE_ORDER.includes(moduleId)) {
    throw new TypeError("Unsupported diagnostic module.");
  }

  if (
    !Object.values(STATUS).includes(status) ||
    !ALLOWED_CHECK_CODES[status].includes(code)
  ) {
    throw new TypeError("Invalid diagnostic status or code.");
  }

  const definition = CHECK_DEFINITIONS[type];

  return immutable({
    id: `kernel-diagnostic:${type}:${moduleId ?? "global"}`,
    type,
    moduleId,
    category: definition.category,
    severity:
      status === STATUS.PASSED || status === STATUS.SKIPPED
        ? SEVERITY.INFO
        : definition.severity,
    status,
    code,
    message: KERNEL_DIAGNOSTIC_MESSAGES[code],
    structuralCheckPassed: status === STATUS.PASSED,
    integrationVerified: false,
    runtimeVerified: false,
    executionAuthorized: false,
    technicalAcceptanceGranted: false,
  });
}

function pass(type, moduleId = null) {
  return createKernelDiagnosticCheck({
    type,
    moduleId,
    status: STATUS.PASSED,
    code: CODE.OK,
  });
}

function fail(type, code, moduleId = null) {
  return createKernelDiagnosticCheck({
    type,
    moduleId,
    status: STATUS.FAILED,
    code,
  });
}

function unverified(type, moduleId = null, code = CODE.CONTRACT_UNVERIFIED) {
  return createKernelDiagnosticCheck({
    type,
    moduleId,
    status: STATUS.UNVERIFIED,
    code,
  });
}

/* =========================================================
 * 11. MODULE DEPENDENCY INSPECTION
 * ========================================================= */

export function inspectKernelDiagnosticModule(moduleId) {
  if (!KERNEL_DIAGNOSTIC_MODULE_ORDER.includes(moduleId)) {
    return null;
  }

  const module = MODULES[moduleId];
  const exportCount = Object.keys(module).length;

  const contracts = KERNEL_DIAGNOSTIC_EXPORT_CONTRACTS[moduleId];

  const requirements = contracts.map((contract, index) => {
    const available = contract.names.some((name) => {
      const value = readData(module, name);

      return typeof value === contract.type && value !== null;
    });

    return {
      requirementIndex: index,
      expectedNames: [...contract.names],
      expectedType: contract.type,
      available,
      contractPreviouslyDeclared: contract.confirmed,
      semanticCompatibilityVerified: false,
    };
  });

  return immutable({
    moduleId,
    sourcePreviouslyDelivered: true,
    imported: true,
    exportCount,
    exportLimitExceeded: exportCount > LIMITS.maximumExportsPerModule,
    requirements,
    requiredExportCount: requirements.length,
    availableRequirementCount: requirements.filter((item) => item.available)
      .length,
    confirmedRequirementsAvailable: requirements
      .filter((item) => item.contractPreviouslyDeclared)
      .every((item) => item.available),
    provisionalRequirementsPresent: requirements.some(
      (item) => !item.contractPreviouslyDeclared,
    ),
    sourceInspected: false,
    semanticCompatibilityVerified: false,
    runtimeVerified: false,
  });
}

export function inspectAllKernelDiagnosticModules() {
  return immutable(
    KERNEL_DIAGNOSTIC_MODULE_ORDER.map(inspectKernelDiagnosticModule),
  );
}

export function diagnoseKernelRequiredExports() {
  return immutable(
    inspectAllKernelDiagnosticModules().map((module) => {
      if (module.exportLimitExceeded) {
        return fail("exports", CODE.RESOURCE_LIMIT_EXCEEDED, module.moduleId);
      }

      if (!module.confirmedRequirementsAvailable) {
        return fail("exports", CODE.MISSING_EXPORT, module.moduleId);
      }

      if (module.provisionalRequirementsPresent) {
        return unverified("exports", module.moduleId);
      }

      return pass("exports", module.moduleId);
    }),
  );
}

/* =========================================================
 * 12. CONTRACT VERSION COMPATIBILITY
 * ========================================================= */

const VERSION_EXPORTS = Object.freeze({
  [MODULE.TYPES]: "KERNEL_CONTRACT_VERSION",
  [MODULE.VALIDATION]: "KERNEL_VALIDATION_CONTRACT_VERSION",
  [MODULE.ERRORS]: "KERNEL_ERROR_CONTRACT_VERSION",
});

export function diagnoseKernelContractVersions() {
  return immutable(
    KERNEL_DIAGNOSTIC_MODULE_ORDER.map((moduleId) => {
      const exportName = VERSION_EXPORTS[moduleId];

      if (!exportName) {
        return unverified("version", moduleId);
      }

      const version = readData(MODULES[moduleId], exportName);

      if (version === undefined) {
        return fail("version", CODE.MISSING_EXPORT, moduleId);
      }

      return version === KERNEL_DIAGNOSTICS_CONTRACT_VERSION
        ? pass("version", moduleId)
        : fail("version", CODE.VERSION_MISMATCH, moduleId);
    }),
  );
}

/* =========================================================
 * 13. COORDINATE COMPATIBILITY
 * ========================================================= */

const COORDINATE_EXPORTS = Object.freeze({
  [MODULE.TYPES]: "KERNEL_TYPE_COORDINATES",
  [MODULE.VALIDATION]: "KERNEL_VALIDATION_COORDINATES",
  [MODULE.ERRORS]: "KERNEL_ERROR_COORDINATES",
});

export function diagnoseKernelCoordinates() {
  return immutable(
    KERNEL_DIAGNOSTIC_MODULE_ORDER.map((moduleId) => {
      const exportName = COORDINATE_EXPORTS[moduleId];

      if (!exportName) {
        return unverified("coordinates", moduleId);
      }

      const coordinates = readData(MODULES[moduleId], exportName);

      if (coordinates === undefined) {
        return fail("coordinates", CODE.MISSING_EXPORT, moduleId);
      }

      const result = safeCall(() =>
        kernelTypes.validateKernelCoordinates(coordinates),
      );

      const compatible =
        result.ok &&
        result.value?.valid === true &&
        Object.entries(KERNEL_DIAGNOSTICS_COORDINATES).every(
          ([key, value]) => coordinates[key] === value,
        );

      return compatible
        ? pass("coordinates", moduleId)
        : fail("coordinates", CODE.COORDINATE_MISMATCH, moduleId);
    }),
  );
}

/* =========================================================
 * 14. CONTRACT COVERAGE HELPERS
 * ========================================================= */

function inspectCoverage(expected, actual) {
  const available = Array.isArray(actual)
    ? actual.filter((value) => typeof value === "string")
    : [];

  const actualSet = new Set(available);
  const expectedSet = new Set(expected);

  return immutable({
    expectedCount: expected.length,
    availableCount: available.length,
    matchedCount: expected.filter((value) => actualSet.has(value)).length,
    missing: expected.filter((value) => !actualSet.has(value)),
    unexpectedCount: available.filter((value) => !expectedSet.has(value))
      .length,
    duplicateCount: available.length - actualSet.size,
    complete: sameStringSet(expected, available),
    semanticCoverageVerified: false,
    runtimeCoverageVerified: false,
  });
}

function enumValues(module, exportName) {
  const value = readData(module, exportName);

  return isPlainObject(value) ? Object.values(value) : [];
}

function objectKeys(module, exportName) {
  const value = readData(module, exportName);

  return isPlainObject(value) ? Object.keys(value) : [];
}

/* =========================================================
 * 15. OPERATION COVERAGE
 * ========================================================= */

export function inspectKernelOperationCoverage() {
  const declared = inspectCoverage(
    KERNEL_DIAGNOSTIC_EXPECTED_OPERATIONS,
    enumValues(kernelTypes, "KERNEL_OPERATION_TYPE"),
  );

  const definitions = inspectCoverage(
    KERNEL_DIAGNOSTIC_EXPECTED_OPERATIONS,
    objectKeys(kernelTypes, "KERNEL_OPERATION_DEFINITIONS"),
  );

  const expectedPayloadOperations =
    KERNEL_DIAGNOSTIC_EXPECTED_OPERATIONS.filter(
      (type) => type !== "kernel.create-primitive",
    );

  const payloadContracts = inspectCoverage(
    expectedPayloadOperations,
    objectKeys(kernelValidation, "KERNEL_OPERATION_PAYLOAD_CONTRACTS"),
  );

  const primitiveContracts = inspectKernelPrimitiveCoverage();

  return immutable({
    declared,
    definitions,
    payloadContracts,
    primitiveContracts,
    complete:
      declared.complete &&
      definitions.complete &&
      payloadContracts.complete &&
      primitiveContracts.complete,
    registryCoverageVerified: false,
    executableOperations: 0,
    executionEnabled: false,
  });
}

export function diagnoseKernelOperationCoverage() {
  return inspectKernelOperationCoverage().complete
    ? pass("operations")
    : fail("operations", CODE.COVERAGE_INCOMPLETE);
}

/* =========================================================
 * 16. PRIMITIVE COVERAGE
 * ========================================================= */

export function inspectKernelPrimitiveCoverage() {
  return inspectCoverage(
    KERNEL_DIAGNOSTIC_EXPECTED_PRIMITIVES,
    objectKeys(kernelValidation, "KERNEL_PRIMITIVE_PAYLOAD_CONTRACTS"),
  );
}

export function diagnoseKernelPrimitiveCoverage() {
  return inspectKernelPrimitiveCoverage().complete
    ? pass("primitives")
    : fail("primitives", CODE.COVERAGE_INCOMPLETE);
}

/* =========================================================
 * 17. FEATURE COVERAGE
 * ========================================================= */

export function inspectKernelFeatureCoverage() {
  return inspectCoverage(
    KERNEL_DIAGNOSTIC_EXPECTED_FEATURES,
    enumValues(kernelTypes, "KERNEL_FEATURE_TYPE"),
  );
}

export function diagnoseKernelFeatureCoverage() {
  return inspectKernelFeatureCoverage().complete
    ? pass("features")
    : fail("features", CODE.COVERAGE_INCOMPLETE);
}

/* =========================================================
 * 18. GEOMETRY AND TOPOLOGY COVERAGE
 * ========================================================= */

export function inspectKernelGeometryCoverage() {
  return inspectCoverage(
    KERNEL_DIAGNOSTIC_EXPECTED_GEOMETRY,
    enumValues(kernelTypes, "KERNEL_GEOMETRY_TYPE"),
  );
}

export function inspectKernelTopologyCoverage() {
  return inspectCoverage(
    KERNEL_DIAGNOSTIC_EXPECTED_TOPOLOGY,
    enumValues(kernelTypes, "KERNEL_TOPOLOGY_TYPE"),
  );
}

export function diagnoseKernelGeometryCoverage() {
  return inspectKernelGeometryCoverage().complete
    ? pass("geometry")
    : fail("geometry", CODE.COVERAGE_INCOMPLETE);
}

export function diagnoseKernelTopologyCoverage() {
  return inspectKernelTopologyCoverage().complete
    ? pass("topology")
    : fail("topology", CODE.COVERAGE_INCOMPLETE);
}

/* =========================================================
 * 19. REGISTRY AND FOUNDATION COMPATIBILITY
 *
 * These contracts require actual source inspection.
 * No guessed validator is invoked automatically.
 * ========================================================= */

function diagnoseProvisionalModule(type, moduleId) {
  const inspection = inspectKernelDiagnosticModule(moduleId);

  if (!inspection) {
    return fail(type, CODE.CONTRACT_INVALID, moduleId);
  }

  if (inspection.exportLimitExceeded) {
    return fail(type, CODE.RESOURCE_LIMIT_EXCEEDED, moduleId);
  }

  return unverified(type, moduleId);
}

export function diagnoseKernelRegistryCompatibility() {
  return diagnoseProvisionalModule("registry", MODULE.REGISTRY);
}

export function diagnoseKernelCapabilityCompatibility() {
  return diagnoseProvisionalModule("capabilities", MODULE.CAPABILITIES);
}

export function diagnoseKernelLifecycleCompatibility() {
  return diagnoseProvisionalModule("lifecycle", MODULE.LIFECYCLE);
}

export function diagnoseKernelSessionCompatibility() {
  return diagnoseProvisionalModule("session", MODULE.SESSION);
}

export function diagnoseKernelResourceCompatibility() {
  return diagnoseProvisionalModule("resources", MODULE.RESOURCES);
}

/* =========================================================
 * 20. ERROR CODE COVERAGE
 * ========================================================= */

export function inspectKernelDiagnosticErrorCoverage() {
  const result = safeCall(() => kernelErrors.inspectKernelErrorCodeCoverage());

  if (!result.ok || !isPlainObject(result.value)) {
    return immutable({
      available: false,
      structuralCoverageComplete: false,
      totalUnmappedCodes: null,
      semanticCoverageVerified: false,
    });
  }

  const coverage = result.value;

  return immutable({
    available: true,
    structuralCoverageComplete:
      readData(coverage, "structuralCoverageComplete") === true,
    totalUnmappedCodes: isSafeCount(readData(coverage, "totalUnmappedCodes"))
      ? readData(coverage, "totalUnmappedCodes")
      : null,
    semanticCoverageVerified: false,
  });
}

export function diagnoseKernelErrorCoverage() {
  const definitions = safeCall(() =>
    kernelErrors.validateKernelErrorDefinitions(),
  );

  if (!definitions.ok || definitions.value?.valid !== true) {
    return fail("errors", CODE.CONTRACT_INVALID, MODULE.ERRORS);
  }

  const coverage = inspectKernelDiagnosticErrorCoverage();

  if (!coverage.available) {
    return unverified("errors", MODULE.ERRORS);
  }

  if (coverage.totalUnmappedCodes !== null && coverage.totalUnmappedCodes > 0) {
    return fail("errors", CODE.COVERAGE_INCOMPLETE, MODULE.ERRORS);
  }

  return coverage.structuralCoverageComplete
    ? pass("errors", MODULE.ERRORS)
    : unverified("errors", MODULE.ERRORS);
}

/* =========================================================
 * 21. SERIALIZATION COMPATIBILITY
 * ========================================================= */

export function diagnoseKernelSerialization() {
  const result = safeCall(() => {
    const circular = {};
    circular.self = circular;

    const sparse = new Array(2);

    const validData = {
      id: "diagnostic-fixture",
      revision: 0,
      coordinates: KERNEL_DIAGNOSTICS_COORDINATES,
      values: [1, 2, 3],
    };

    const invalidData = [
      undefined,
      Number.NaN,
      Number.POSITIVE_INFINITY,
      circular,
      sparse,
      new Map(),
      new Date(0),
      { callback: () => false },
    ];

    const validReport = kernelTypes.validateKernelSerializableData(validData);

    const invalidRejected = invalidData.every(
      (value) =>
        kernelTypes.validateKernelSerializableData(value).valid === false,
    );

    const budgetRejected =
      kernelTypes.validateKernelSerializableData(
        { value: "diagnostic-budget-fixture" },
        { maximumBytes: 8 },
      ).valid === false;

    return validReport.valid === true && invalidRejected && budgetRejected;
  });

  return result.ok && result.value === true
    ? pass("serialization")
    : fail("serialization", CODE.SERIALIZATION_FAILED);
}

/* =========================================================
 * 22. RESOURCE BUDGET COMPATIBILITY
 * ========================================================= */

export function diagnoseKernelResourceBudgets() {
  const result = safeCall(() => {
    const budgets = kernelValidation.KERNEL_RESOURCE_BUDGET_LIMITS;

    if (!isPlainObject(budgets)) {
      return false;
    }

    const validLimits = Object.values(budgets).every(
      (value) => isSafeCount(value) && value > 0,
    );

    const validBudget = kernelValidation.validateKernelResourceBudget({
      features: 1,
      geometries: 1,
      vertices: 3,
      triangles: 1,
      indices: 3,
    });

    const negativeBudget = kernelValidation.validateKernelResourceBudget({
      features: -1,
    });

    const unsupportedBudget = kernelValidation.validateKernelResourceBudget({
      unsupportedResource: 1,
    });

    const oversizedBudget = kernelValidation.validateKernelResourceBudget({
      features: Number.MAX_SAFE_INTEGER,
    });

    const invalidMeshBudget = kernelValidation.validateKernelResourceBudget({
      vertices: 3,
      triangles: 1,
      indices: 2,
    });

    return (
      validLimits &&
      validBudget.valid === true &&
      negativeBudget.valid === false &&
      unsupportedBudget.valid === false &&
      oversizedBudget.valid === false &&
      invalidMeshBudget.valid === false
    );
  });

  return result.ok && result.value === true
    ? pass("budgets")
    : fail("budgets", CODE.CONTRACT_INVALID);
}

/* =========================================================
 * 23. REVISION CONTRACT COMPATIBILITY
 *
 * Detached fixtures only.
 * No actual workspace or session state is modified.
 * ========================================================= */

export function diagnoseKernelRevisionContracts() {
  const result = safeCall(() => {
    const reference = kernelTypes.createKernelReference({
      id: "diagnostic-sketch",
      type: "sketch",
      revision: 1,
    });

    const operation = kernelTypes.createKernelOperationDescriptor({
      id: "diagnostic-operation",
      type: "kernel.extrude",
      references: [reference],
      payload: {
        distance: 10,
        direction: { x: 0, y: 1, z: 0 },
        solid: true,
      },
    });

    const context = kernelTypes.createKernelRequestContext({
      workspaceId: "diagnostic-workspace",
      workspaceRevision: 1,
      requestSequence: 1,
      expectedReferences: [reference],
    });

    const request = kernelTypes.createKernelRequest({
      id: "diagnostic-request",
      operation,
      context,
    });

    const current = kernelTypes.validateKernelRequestRevision(request, context);

    const staleWorkspace = kernelTypes.validateKernelRequestRevision(request, {
      ...context,
      workspaceRevision: 2,
    });

    const staleSequence = kernelTypes.validateKernelRequestRevision(request, {
      ...context,
      requestSequence: 2,
    });

    const staleReference = kernelTypes.validateKernelRequestRevision(request, {
      ...context,
      expectedReferences: [
        {
          ...reference,
          revision: 2,
        },
      ],
    });

    return {
      currentAccepted: current.valid === true,
      staleWorkspaceRejected: staleWorkspace.valid === false,
      staleSequenceRejected: staleSequence.valid === false,
      staleReferenceRejected: staleReference.valid === false,
    };
  });

  if (!result.ok || !result.value?.currentAccepted) {
    return fail("revisions", CODE.CONTRACT_INVALID);
  }

  const staleRejected =
    result.value.staleWorkspaceRejected &&
    result.value.staleSequenceRejected &&
    result.value.staleReferenceRejected;

  return staleRejected
    ? pass("revisions")
    : fail("revisions", CODE.STALE_REVISION_ACCEPTED);
}

/* =========================================================
 * 24. EXECUTION RESTRICTION INSPECTION
 * ========================================================= */

const RESTRICTION_EXPORTS = immutable({
  [MODULE.TYPES]: ["KERNEL_TYPE_RESTRICTIONS"],

  [MODULE.VALIDATION]: ["KERNEL_VALIDATION_RESTRICTIONS"],

  [MODULE.REGISTRY]: ["KERNEL_REGISTRY_RESTRICTIONS"],

  [MODULE.CAPABILITIES]: [
    "KERNEL_CAPABILITY_RESTRICTIONS",
    "KERNEL_CAPABILITIES_RESTRICTIONS",
  ],

  [MODULE.LIFECYCLE]: ["KERNEL_LIFECYCLE_RESTRICTIONS"],

  [MODULE.SESSION]: ["KERNEL_SESSION_RESTRICTIONS"],

  [MODULE.RESOURCES]: [
    "KERNEL_RESOURCE_RESTRICTIONS",
    "KERNEL_RESOURCES_RESTRICTIONS",
  ],

  [MODULE.ERRORS]: ["KERNEL_ERROR_RESTRICTIONS"],
});

const CONFIRMED_RESTRICTION_MODULES = Object.freeze([
  MODULE.TYPES,
  MODULE.VALIDATION,
  MODULE.ERRORS,
]);

export function diagnoseKernelExecutionRestrictions() {
  const checks = [];

  const localRestrictionsDisabled = Object.values(
    KERNEL_DIAGNOSTICS_RESTRICTIONS,
  ).every((value) => value === false);

  checks.push(
    localRestrictionsDisabled
      ? pass("restrictions")
      : fail("restrictions", CODE.UNAUTHORIZED_ACTIVATION),
  );

  for (const moduleId of KERNEL_DIAGNOSTIC_MODULE_ORDER) {
    const candidates = RESTRICTION_EXPORTS[moduleId] ?? [];

    const declarations = candidates
      .map((name) => readData(MODULES[moduleId], name))
      .filter((value) => value !== undefined);

    if (declarations.length === 0) {
      checks.push(
        CONFIRMED_RESTRICTION_MODULES.includes(moduleId)
          ? fail("restrictions", CODE.MISSING_EXPORT, moduleId)
          : unverified("restrictions", moduleId),
      );

      continue;
    }

    const valid = declarations.every(
      (value) =>
        isPlainObject(value) &&
        Object.keys(value).length > 0 &&
        Object.values(value).every((enabled) => enabled === false),
    );

    checks.push(
      !valid
        ? fail("restrictions", CODE.UNAUTHORIZED_ACTIVATION, moduleId)
        : CONFIRMED_RESTRICTION_MODULES.includes(moduleId)
          ? pass("restrictions", moduleId)
          : unverified("restrictions", moduleId),
    );
  }

  return immutable(checks);
}

/* =========================================================
 * 25. CONSOLIDATED SELF-CHECK CONTRACTS
 *
 * Only previously established self-check functions are
 * invoked, and only when explicitly requested.
 *
 * Unverified candidate functions are never invoked.
 * ========================================================= */

const SELF_CHECK_EXPORTS = Object.freeze({
  [MODULE.TYPES]: "runKernelTypesSelfChecks",
  [MODULE.VALIDATION]: "runKernelValidationSelfChecks",
  [MODULE.ERRORS]: "runKernelErrorsSelfChecks",
});

export function inspectKernelSelfCheckAvailability() {
  return immutable(
    KERNEL_DIAGNOSTIC_MODULE_ORDER.map((moduleId) => {
      const exportName = SELF_CHECK_EXPORTS[moduleId];

      return {
        moduleId,
        approvedContractName: exportName ?? null,
        available:
          typeof readData(MODULES[moduleId], exportName) === "function",
        sourceSafetyAudited: false,
        runtimeExecutionAuthorized: false,
      };
    }),
  );
}

function normalizeSelfCheckResult(moduleId, result) {
  const checks = readData(result, "checks");

  if (
    !Array.isArray(checks) ||
    checks.length === 0 ||
    checks.length > LIMITS.maximumSelfChecksPerModule
  ) {
    return {
      moduleId,
      status: STATUS.FAILED,
      totalChecks: 0,
      passedChecks: 0,
      failedChecks: 0,
      resultContractValid: false,
      executionAuthorized: false,
    };
  }

  let passedChecks = 0;
  let failedChecks = 0;
  let resultContractValid = true;

  for (let index = 0; index < checks.length; index += 1) {
    const check = readData(checks, String(index));
    const passed = readData(check, "passed");

    if (passed === true) {
      passedChecks += 1;
    } else if (passed === false) {
      failedChecks += 1;
    } else {
      failedChecks += 1;
      resultContractValid = false;
    }
  }

  const reportedTotal = readData(result, "totalChecks");
  const reportedPassed = readData(result, "passedChecks");
  const reportedFailed = readData(result, "failedChecks");
  const reportedStatus = readData(result, "passed");

  if (
    reportedTotal !== checks.length ||
    reportedPassed !== passedChecks ||
    reportedFailed !== failedChecks ||
    reportedStatus !== (failedChecks === 0)
  ) {
    resultContractValid = false;
  }

  return {
    moduleId,
    status:
      resultContractValid && failedChecks === 0 ? STATUS.PASSED : STATUS.FAILED,
    totalChecks: checks.length,
    passedChecks,
    failedChecks,
    resultContractValid,
    executionAuthorized: false,
  };
}

export function runConsolidatedKernelSelfChecks({
  includeSelfChecks = false,
} = {}) {
  if (typeof includeSelfChecks !== "boolean") {
    throw new TypeError("Invalid self-check option.");
  }

  const modules = [];

  for (const moduleId of KERNEL_DIAGNOSTIC_MODULE_ORDER) {
    const exportName = SELF_CHECK_EXPORTS[moduleId];

    const base = {
      moduleId,
      totalChecks: 0,
      passedChecks: 0,
      failedChecks: 0,
      resultContractValid: false,
      executionAuthorized: false,
    };

    if (!includeSelfChecks) {
      modules.push({
        ...base,
        status: STATUS.SKIPPED,
      });

      continue;
    }

    if (!exportName) {
      modules.push({
        ...base,
        status: STATUS.UNVERIFIED,
      });

      continue;
    }

    const callback = readData(MODULES[moduleId], exportName);

    if (typeof callback !== "function") {
      modules.push({
        ...base,
        status: STATUS.FAILED,
      });

      continue;
    }

    const result = safeCall(() => callback());

    modules.push(
      result.ok
        ? normalizeSelfCheckResult(moduleId, result.value)
        : {
            ...base,
            status: STATUS.FAILED,
          },
    );
  }

  const totalChecks = modules.reduce(
    (total, module) => total + module.totalChecks,
    0,
  );

  const passedChecks = modules.reduce(
    (total, module) => total + module.passedChecks,
    0,
  );

  const failedChecks = modules.reduce(
    (total, module) => total + module.failedChecks,
    0,
  );

  const passedModules = modules.filter(
    (module) => module.status === STATUS.PASSED,
  ).length;

  const failedModules = modules.filter(
    (module) => module.status === STATUS.FAILED,
  ).length;

  return immutable({
    requested: includeSelfChecks,
    modules,
    totalModules: modules.length,
    passedModules,
    failedModules,
    totalChecks,
    passedChecks,
    failedChecks,
    skippedModules: modules.filter((module) => module.status === STATUS.SKIPPED)
      .length,
    unverifiedModules: modules.filter(
      (module) => module.status === STATUS.UNVERIFIED,
    ).length,
    resourceLimitExceeded: totalChecks > LIMITS.maximumConsolidatedSelfChecks,
    complete: includeSelfChecks && passedModules === modules.length,
    integrationVerified: false,
    runtimeVerified: false,
    executionAuthorized: false,
    technicalAcceptanceGranted: false,
  });
}

function createSelfCheckDiagnostics(summary) {
  return summary.modules.map((module) => {
    if (module.status === STATUS.PASSED) {
      return pass("selfChecks", module.moduleId);
    }

    if (module.status === STATUS.FAILED) {
      return fail("selfChecks", CODE.SELF_CHECK_FAILED, module.moduleId);
    }

    if (module.status === STATUS.SKIPPED) {
      return createKernelDiagnosticCheck({
        type: "selfChecks",
        moduleId: module.moduleId,
        status: STATUS.SKIPPED,
        code: CODE.SELF_CHECK_SKIPPED,
      });
    }

    return unverified(
      "selfChecks",
      module.moduleId,
      CODE.SELF_CHECK_UNVERIFIED,
    );
  });
}

/* =========================================================
 * 26. TECHNICAL ACCEPTANCE GATES
 * ========================================================= */

export function inspectKernelTechnicalAcceptanceGates() {
  return immutable({
    phase3: {
      deferredSteps: 5,
      deferredStepsResolved: false,
      technicalAcceptanceGranted: false,
    },

    phase4: {
      sourceStepsPreviouslyDelivered: 28,
      exactCadFeasibilityVerified: false,
      cylinderRoundTripVerified: false,
      ringRoundTripVerified: false,
      kernelBenchmarkVerified: false,
      technicalAcceptanceGranted: false,
    },

    phase5: {
      plannedSourceSteps: 45,
      completeSourceSteps: 43,
      incompleteSourceSteps: 1,
      blockedSourceSteps: 1,
      commandDiagnosticsComplete: false,
      workspaceIntegrationVerified: false,
      repositoryAuditVerified: false,
      technicalAcceptanceGranted: false,
    },

    phase6: {
      contractOnlyDevelopmentAuthorized: true,
      foundationSourceStepsDelivered: 12,
      repositoryIntegrationVerified: false,
      browserCompatibilityVerified: false,
      wasmFeasibilityVerified: false,
      openCascadeInitialized: false,
      geometryWorkerVerified: false,
      exactGeometryVerified: false,
      topologyVerified: false,
      manufacturingVerified: false,
      runtimeExecutionAuthorized: false,
      technicalAcceptanceGranted: false,
    },

    sourceDeliveryIsAcceptance: false,
    structuralValidationIsAcceptance: false,
    selfChecksGrantExecution: false,
    allRequiredGatesSatisfied: false,
    executionAuthorized: false,
    technicalAcceptanceGranted: false,
  });
}

/* =========================================================
 * 27. DIAGNOSTIC COLLECTION VALIDATION
 * ========================================================= */

const CHECK_KEYS = Object.freeze([
  "id",
  "type",
  "moduleId",
  "category",
  "severity",
  "status",
  "code",
  "message",
  "structuralCheckPassed",
  "integrationVerified",
  "runtimeVerified",
  "executionAuthorized",
  "technicalAcceptanceGranted",
]);

function validateAndCopyCheck(check) {
  if (!hasExactKeys(check, CHECK_KEYS)) {
    return null;
  }

  const expected = safeCall(() =>
    createKernelDiagnosticCheck({
      type: readData(check, "type"),
      moduleId: readData(check, "moduleId"),
      status: readData(check, "status"),
      code: readData(check, "code"),
    }),
  );

  if (!expected.ok) {
    return null;
  }

  const matches = CHECK_KEYS.every(
    (key) => readData(check, key) === expected.value[key],
  );

  return matches ? expected.value : null;
}

export function validateKernelDiagnosticCheck(check) {
  const result = safeCall(() => validateAndCopyCheck(check));

  return immutable({
    valid: result.ok && result.value !== null,
    executionAuthorized: false,
    technicalAcceptanceGranted: false,
  });
}

function copyDiagnosticCollection(checks) {
  if (!Array.isArray(checks) || checks.length > LIMITS.maximumChecks) {
    return null;
  }

  const identifiers = new Set();
  const copied = [];

  for (let index = 0; index < checks.length; index += 1) {
    const check = validateAndCopyCheck(readData(checks, String(index)));

    if (!check || identifiers.has(check.id)) {
      return null;
    }

    identifiers.add(check.id);
    copied.push(check);
  }

  return copied;
}

export function validateKernelDiagnosticCollection(checks) {
  const result = safeCall(() => copyDiagnosticCollection(checks));

  return immutable({
    valid: result.ok && result.value !== null,
    checkCount: result.ok && result.value ? result.value.length : 0,
    executionAuthorized: false,
    technicalAcceptanceGranted: false,
  });
}

/* =========================================================
 * 28. DIAGNOSTIC STATISTICS
 * ========================================================= */

function buildStatistics(checks) {
  const byStatus = Object.fromEntries(
    Object.values(STATUS).map((status) => [status, 0]),
  );

  const bySeverity = Object.fromEntries(
    Object.values(SEVERITY).map((severity) => [severity, 0]),
  );

  const byCategory = Object.fromEntries(
    Object.values(CATEGORY).map((category) => [category, 0]),
  );

  for (const check of checks) {
    byStatus[check.status] += 1;
    bySeverity[check.severity] += 1;
    byCategory[check.category] += 1;
  }

  const evaluatedChecks = byStatus.passed + byStatus.failed;

  return immutable({
    totalChecks: checks.length,
    passedChecks: byStatus.passed,
    failedChecks: byStatus.failed,
    blockedChecks: byStatus.blocked,
    unverifiedChecks: byStatus.unverified,
    skippedChecks: byStatus.skipped,
    evaluatedChecks,
    evaluatedPassRate:
      evaluatedChecks === 0
        ? null
        : Math.round((byStatus.passed / evaluatedChecks) * 10000) / 100,
    byStatus,
    bySeverity,
    byCategory,
    allChecksPassed: checks.length > 0 && byStatus.passed === checks.length,
    integrationVerified: false,
    runtimeVerified: false,
    technicalAcceptanceGranted: false,
  });
}

export function getKernelDiagnosticStatistics(checks) {
  const copied = copyDiagnosticCollection(checks);

  return copied ? buildStatistics(copied) : null;
}

/* =========================================================
 * 29. DIAGNOSTIC CHECK COLLECTION
 * ========================================================= */

function collectChecks(selfChecks) {
  return [
    unverified("source", null, CODE.SOURCE_UNVERIFIED),

    ...diagnoseKernelRequiredExports(),

    ...diagnoseKernelContractVersions(),

    ...diagnoseKernelCoordinates(),

    diagnoseKernelOperationCoverage(),

    diagnoseKernelPrimitiveCoverage(),

    diagnoseKernelFeatureCoverage(),

    diagnoseKernelGeometryCoverage(),

    diagnoseKernelTopologyCoverage(),

    diagnoseKernelRegistryCompatibility(),

    diagnoseKernelCapabilityCompatibility(),

    diagnoseKernelLifecycleCompatibility(),

    diagnoseKernelSessionCompatibility(),

    diagnoseKernelResourceCompatibility(),

    diagnoseKernelErrorCoverage(),

    diagnoseKernelSerialization(),

    diagnoseKernelResourceBudgets(),

    diagnoseKernelRevisionContracts(),

    ...diagnoseKernelExecutionRestrictions(),

    ...createSelfCheckDiagnostics(selfChecks),

    unverified("integration", null, CODE.INTEGRATION_UNVERIFIED),

    unverified("runtime", null, CODE.RUNTIME_UNVERIFIED),

    createKernelDiagnosticCheck({
      type: "acceptance",
      status: STATUS.BLOCKED,
      code: CODE.ACCEPTANCE_PENDING,
    }),
  ];
}

/* =========================================================
 * 30. STRUCTURED DIAGNOSTIC REPORT
 * ========================================================= */

export function createKernelDiagnostics({
  includeSelfChecks = false,
  revision = 0,
} = {}) {
  if (typeof includeSelfChecks !== "boolean" || !isSafeCount(revision)) {
    throw new TypeError("Invalid diagnostic options.");
  }

  const selfChecks = runConsolidatedKernelSelfChecks({
    includeSelfChecks,
  });

  const checks = copyDiagnosticCollection(collectChecks(selfChecks));

  if (!checks) {
    throw new Error("Invalid diagnostic collection.");
  }

  const statistics = buildStatistics(checks);

  const report = {
    id: `kernel-diagnostics:${revision}`,
    revision,
    module: "kernelDiagnostics",
    version: KERNEL_DIAGNOSTICS_VERSION,
    phase: KERNEL_DIAGNOSTICS_PHASE,
    contractVersion: KERNEL_DIAGNOSTICS_CONTRACT_VERSION,
    mode: KERNEL_DIAGNOSTICS_MODE,

    coordinates: KERNEL_DIAGNOSTICS_COORDINATES,

    limits: KERNEL_DIAGNOSTICS_LIMITS,

    modules: inspectAllKernelDiagnosticModules(),

    checks,

    statistics,

    coverage: {
      operations: inspectKernelOperationCoverage(),
      primitives: inspectKernelPrimitiveCoverage(),
      features: inspectKernelFeatureCoverage(),
      geometry: inspectKernelGeometryCoverage(),
      topology: inspectKernelTopologyCoverage(),
      errors: inspectKernelDiagnosticErrorCoverage(),
    },

    selfChecks,

    restrictions: KERNEL_DIAGNOSTICS_RESTRICTIONS,

    acceptanceGates: inspectKernelTechnicalAcceptanceGates(),

    implementationLevels: {
      sourceDelivered: true,
      structuralChecksEvaluated: statistics.evaluatedChecks > 0,
      allStructuralChecksPassed:
        statistics.failedChecks === 0 &&
        statistics.unverifiedChecks === 0 &&
        statistics.skippedChecks === 0,
      integrationVerified: false,
      runtimeVerified: false,
      executionAuthorized: false,
    },

    structuralFailuresDetected: statistics.failedChecks > 0,

    diagnosticStatus:
      statistics.failedChecks > 0 ? STATUS.FAILED : STATUS.BLOCKED,

    sourceAuditVerified: false,
    integrationVerified: false,
    runtimeVerified: false,
    executionAuthorized: false,
    executionEnabled: false,
    kernelInitialized: false,
    wasmInstantiated: false,
    geometryWorkerCreated: false,
    nativeResourcesAllocated: false,
    runtimeSessionCreated: false,
    geometryGenerated: false,
    topologyGenerated: false,
    workspaceMutated: false,
    recoveryExecuted: false,
    retryExecuted: false,
    persistenceEnabled: false,
    technicalAcceptanceGranted: false,
  };

  const validation = kernelTypes.validateKernelSerializableData(report, {
    maximumBytes: LIMITS.maximumReportBytes,
  });

  if (validation.valid !== true) {
    throw new Error("Diagnostic report exceeds its serialization contract.");
  }

  return immutable(report);
}

/* =========================================================
 * 31. SAFE DIAGNOSTIC REPORT PROJECTION
 *
 * Do not serialize arbitrary external report fields.
 * Reconstruct a restricted diagnostic summary instead.
 *
 * This verifies the summary shape, not its authenticity.
 * ========================================================= */

function projectDiagnosticReport(report) {
  if (!isPlainObject(report)) {
    return null;
  }

  const revision = readData(report, "revision");

  if (!isSafeCount(revision)) {
    return null;
  }

  if (
    readData(report, "id") !== `kernel-diagnostics:${revision}` ||
    readData(report, "module") !== "kernelDiagnostics" ||
    readData(report, "version") !== KERNEL_DIAGNOSTICS_VERSION ||
    readData(report, "phase") !== KERNEL_DIAGNOSTICS_PHASE ||
    readData(report, "contractVersion") !==
      KERNEL_DIAGNOSTICS_CONTRACT_VERSION ||
    readData(report, "mode") !== KERNEL_DIAGNOSTICS_MODE
  ) {
    return null;
  }

  const checks = copyDiagnosticCollection(readData(report, "checks"));

  if (!checks || checks.length === 0) {
    return null;
  }

  const restrictedFields = [
    "sourceAuditVerified",
    "integrationVerified",
    "runtimeVerified",
    "executionAuthorized",
    "executionEnabled",
    "kernelInitialized",
    "wasmInstantiated",
    "geometryWorkerCreated",
    "nativeResourcesAllocated",
    "runtimeSessionCreated",
    "geometryGenerated",
    "topologyGenerated",
    "workspaceMutated",
    "recoveryExecuted",
    "retryExecuted",
    "persistenceEnabled",
    "technicalAcceptanceGranted",
  ];

  if (restrictedFields.some((key) => readData(report, key) !== false)) {
    return null;
  }

  const requiredGateChecks = [
    {
      type: "source",
      status: STATUS.UNVERIFIED,
      code: CODE.SOURCE_UNVERIFIED,
    },
    {
      type: "integration",
      status: STATUS.UNVERIFIED,
      code: CODE.INTEGRATION_UNVERIFIED,
    },
    {
      type: "runtime",
      status: STATUS.UNVERIFIED,
      code: CODE.RUNTIME_UNVERIFIED,
    },
    {
      type: "acceptance",
      status: STATUS.BLOCKED,
      code: CODE.ACCEPTANCE_PENDING,
    },
  ];

  const gatesPresent = requiredGateChecks.every((gate) =>
    checks.some(
      (check) =>
        check.type === gate.type &&
        check.moduleId === null &&
        check.status === gate.status &&
        check.code === gate.code,
    ),
  );

  if (!gatesPresent) {
    return null;
  }

  const statistics = buildStatistics(checks);

  return immutable({
    id: `kernel-diagnostics:${revision}`,
    revision,
    module: "kernelDiagnostics",
    version: KERNEL_DIAGNOSTICS_VERSION,
    phase: KERNEL_DIAGNOSTICS_PHASE,
    contractVersion: KERNEL_DIAGNOSTICS_CONTRACT_VERSION,
    mode: KERNEL_DIAGNOSTICS_MODE,
    coordinates: KERNEL_DIAGNOSTICS_COORDINATES,
    checks,
    statistics,
    restrictions: KERNEL_DIAGNOSTICS_RESTRICTIONS,
    acceptanceGates: inspectKernelTechnicalAcceptanceGates(),
    diagnosticStatus:
      statistics.failedChecks > 0 ? STATUS.FAILED : STATUS.BLOCKED,
    reportAuthenticated: false,
    reportCompletenessVerified: false,
    integrationVerified: false,
    runtimeVerified: false,
    executionAuthorized: false,
    executionEnabled: false,
    technicalAcceptanceGranted: false,
  });
}

export function validateKernelDiagnosticsReport(report) {
  const result = safeCall(() => projectDiagnosticReport(report));

  if (!result.ok || !result.value) {
    return immutable({
      valid: false,
      code: CODE.CONTRACT_INVALID,
      reportCompletenessVerified: false,
      executionAuthorized: false,
      technicalAcceptanceGranted: false,
    });
  }

  const serialization = safeCall(() =>
    kernelTypes.validateKernelSerializableData(result.value, {
      maximumBytes: LIMITS.maximumReportBytes,
    }),
  );

  const valid = serialization.ok && serialization.value?.valid === true;

  return immutable({
    valid,
    code: valid ? CODE.OK : CODE.SERIALIZATION_FAILED,
    validationScope: "safe-report-projection",
    reportAuthenticated: false,
    reportCompletenessVerified: false,
    integrationVerified: false,
    runtimeVerified: false,
    executionAuthorized: false,
    technicalAcceptanceGranted: false,
  });
}

/* =========================================================
 * 32. SAFE DIAGNOSTIC SERIALIZATION
 * ========================================================= */

export function serializeKernelDiagnosticsReport(report) {
  const projection = projectDiagnosticReport(report);

  if (!projection) {
    throw new TypeError("Invalid diagnostic report projection.");
  }

  const serialized = JSON.stringify(projection);

  const byteLength = new TextEncoder().encode(serialized).length;

  if (byteLength > LIMITS.maximumReportBytes) {
    throw new RangeError("Diagnostic serialization limit exceeded.");
  }

  return serialized;
}

export function printKernelDiagnosticsReport(report) {
  const projection = projectDiagnosticReport(report);

  if (!projection) {
    throw new TypeError("Invalid diagnostic report.");
  }

  console.table(
    projection.checks.map((check) => ({
      id: check.id,
      category: check.category,
      status: check.status,
      severity: check.severity,
      code: check.code,
    })),
  );

  console.log(projection.statistics);

  return projection.statistics;
}

/* =========================================================
 * 33. READ-ONLY DIAGNOSTIC SELECTORS
 * ========================================================= */

function selectChecks(report, predicate) {
  const projection = projectDiagnosticReport(report);

  return immutable(projection ? projection.checks.filter(predicate) : []);
}

export function getKernelDiagnosticChecks(report) {
  return selectChecks(report, () => true);
}

export function getKernelDiagnosticChecksByStatus(report, status) {
  if (!Object.values(STATUS).includes(status)) {
    return Object.freeze([]);
  }

  return selectChecks(report, (check) => check.status === status);
}

export function getKernelDiagnosticChecksByCategory(report, category) {
  if (!Object.values(CATEGORY).includes(category)) {
    return Object.freeze([]);
  }

  return selectChecks(report, (check) => check.category === category);
}

export function getKernelDiagnosticChecksByModule(report, moduleId) {
  if (!KERNEL_DIAGNOSTIC_MODULE_ORDER.includes(moduleId)) {
    return Object.freeze([]);
  }

  return selectChecks(report, (check) => check.moduleId === moduleId);
}

export function getKernelDiagnosticChecksBySeverity(report, severity) {
  if (!Object.values(SEVERITY).includes(severity)) {
    return Object.freeze([]);
  }

  return selectChecks(report, (check) => check.severity === severity);
}

export function getKernelDiagnosticsFailedChecks(report) {
  return getKernelDiagnosticChecksByStatus(report, STATUS.FAILED);
}

export function getKernelDiagnosticsBlockedChecks(report) {
  return getKernelDiagnosticChecksByStatus(report, STATUS.BLOCKED);
}

export function getKernelDiagnosticsUnverifiedChecks(report) {
  return getKernelDiagnosticChecksByStatus(report, STATUS.UNVERIFIED);
}

/* =========================================================
 * 34. DIAGNOSTIC REVISION TOKENS
 *
 * Content equality only.
 * No authentication, atomic commit or workspace mutation.
 * ========================================================= */

export function createKernelDiagnosticsRevisionToken(report) {
  const projection = projectDiagnosticReport(report);

  if (!projection) {
    throw new TypeError("Invalid diagnostic report.");
  }

  return immutable({
    reportId: projection.id,
    revision: projection.revision,
    contentToken: serializeKernelDiagnosticsReport(report),
    authenticated: false,
    executionAuthorized: false,
  });
}

export function validateKernelDiagnosticsRevisionToken(token, report) {
  const expected = safeCall(() => createKernelDiagnosticsRevisionToken(report));

  if (!expected.ok || !hasExactKeys(token, Object.keys(expected.value))) {
    return immutable({
      valid: false,
      stale: true,
      authenticated: false,
      executionAuthorized: false,
    });
  }

  const valid = Object.keys(expected.value).every(
    (key) => readData(token, key) === expected.value[key],
  );

  return immutable({
    valid,
    stale: !valid,
    authenticated: false,
    executionAuthorized: false,
  });
}

/* =========================================================
 * 35. CENTRALIZED COMPATIBILITY REPORT
 * ========================================================= */

export function validateKernelDiagnosticsCompatibility() {
  const report = createKernelDiagnostics({
    includeSelfChecks: false,
  });

  return immutable({
    valid: false,
    code: CODE.INTEGRATION_UNVERIFIED,
    structuralFailuresDetected: report.structuralFailuresDetected,
    statistics: report.statistics,
    failedChecks: getKernelDiagnosticsFailedChecks(report),
    unverifiedChecks: getKernelDiagnosticsUnverifiedChecks(report),
    acceptanceGates: report.acceptanceGates,
    integrationVerified: false,
    runtimeVerified: false,
    executionAuthorized: false,
    technicalAcceptanceGranted: false,
  });
}

/* =========================================================
 * 36. EXECUTION STATUS SELECTORS
 * ========================================================= */

export function isKernelDiagnosticsExecutionEnabled() {
  return false;
}

export function isKernelDiagnosticsRuntimeVerified() {
  return false;
}

export function isKernelDiagnosticsAcceptanceGranted() {
  return false;
}

export function getKernelDiagnosticsRestrictions() {
  return KERNEL_DIAGNOSTICS_RESTRICTIONS;
}

export function getKernelDiagnosticsLimits() {
  return KERNEL_DIAGNOSTICS_LIMITS;
}

export function getKernelDiagnosticsExecutionStatus() {
  return immutable({
    mode: KERNEL_DIAGNOSTICS_MODE,
    structuralDiagnosticsSupported: true,
    contractSelfChecksSupported: true,
    integrationVerified: false,
    runtimeVerified: false,
    executionAuthorized: false,
    executionEnabled: false,
    technicalAcceptanceGranted: false,
  });
}

/* =========================================================
 * 37. LOCAL DIAGNOSTIC SELF-CHECKS
 *
 * These verify the diagnostics module itself.
 * They do not recursively execute consolidated self-checks.
 * ========================================================= */

export function runKernelDiagnosticsSelfChecks() {
  const checks = [];

  function check(id, callback) {
    const result = safeCall(callback);

    checks.push({
      id,
      passed: result.ok && result.value === true,
    });
  }

  function rejects(callback) {
    return safeCall(callback).ok === false;
  }

  const fixture = safeCall(() =>
    createKernelDiagnostics({
      includeSelfChecks: false,
      revision: 1,
    }),
  );

  if (!fixture.ok) {
    return immutable({
      totalChecks: 1,
      passedChecks: 0,
      failedChecks: 1,
      passed: false,
      checks: [
        {
          id: "KD-000",
          passed: false,
        },
      ],
      executionAuthorized: false,
      technicalAcceptanceGranted: false,
    });
  }

  const report = fixture.value;

  const sample = createKernelDiagnosticCheck({
    type: "operations",
    status: STATUS.PASSED,
    code: CODE.OK,
  });

  check("KD-001", () => KERNEL_DIAGNOSTIC_MODULE_ORDER.length === 11);

  check("KD-002", () => inspectAllKernelDiagnosticModules().length === 11);

  check("KD-003", () => inspectKernelDiagnosticModule("unsupported") === null);

  check("KD-004", () => Object.isFrozen(KERNEL_DIAGNOSTICS_COORDINATES));

  check(
    "KD-005",
    () =>
      KERNEL_DIAGNOSTICS_COORDINATES.handedness === "right" &&
      KERNEL_DIAGNOSTICS_COORDINATES.upAxis === "Y" &&
      KERNEL_DIAGNOSTICS_COORDINATES.lengthUnit === "mm" &&
      KERNEL_DIAGNOSTICS_COORDINATES.angleUnit === "rad",
  );

  check("KD-006", () => validateKernelDiagnosticCheck(sample).valid);

  check("KD-007", () => Object.isFrozen(sample));

  check("KD-008", () => sample.id === "kernel-diagnostic:operations:global");

  check("KD-009", () =>
    rejects(() =>
      createKernelDiagnosticCheck({
        type: "unsupported",
        status: STATUS.PASSED,
        code: CODE.OK,
      }),
    ),
  );

  check("KD-010", () =>
    rejects(() =>
      createKernelDiagnosticCheck({
        type: "operations",
        moduleId: "unsupported",
        status: STATUS.PASSED,
        code: CODE.OK,
      }),
    ),
  );

  check("KD-011", () =>
    rejects(() =>
      createKernelDiagnosticCheck({
        type: "operations",
        status: STATUS.PASSED,
        code: CODE.CONTRACT_INVALID,
      }),
    ),
  );

  check(
    "KD-012",
    () =>
      !validateKernelDiagnosticCheck({
        ...sample,
        message: "arbitrary-private-message",
      }).valid,
  );

  check(
    "KD-013",
    () =>
      !validateKernelDiagnosticCheck({
        ...sample,
        executionAuthorized: true,
      }).valid,
  );

  check(
    "KD-014",
    () =>
      !validateKernelDiagnosticCheck({
        ...sample,
        stack: "private-stack",
      }).valid,
  );

  check(
    "KD-015",
    () => !validateKernelDiagnosticCollection([sample, sample]).valid,
  );

  check(
    "KD-016",
    () =>
      !validateKernelDiagnosticCollection(
        Array(LIMITS.maximumChecks + 1).fill(sample),
      ).valid,
  );

  check(
    "KD-017",
    () => !validateKernelDiagnosticCollection(new Array(2)).valid,
  );

  check("KD-018", () => inspectKernelOperationCoverage().complete);

  check("KD-019", () => inspectKernelPrimitiveCoverage().complete);

  check("KD-020", () => inspectKernelFeatureCoverage().complete);

  check("KD-021", () => inspectKernelGeometryCoverage().complete);

  check("KD-022", () => inspectKernelTopologyCoverage().complete);

  check("KD-023", () => diagnoseKernelSerialization().status === STATUS.PASSED);

  check(
    "KD-024",
    () => diagnoseKernelResourceBudgets().status === STATUS.PASSED,
  );

  check(
    "KD-025",
    () => diagnoseKernelRevisionContracts().status === STATUS.PASSED,
  );

  check("KD-026", () =>
    Object.values(KERNEL_DIAGNOSTICS_RESTRICTIONS).every(
      (value) => value === false,
    ),
  );

  check(
    "KD-027",
    () =>
      report.selfChecks.requested === false &&
      report.selfChecks.totalChecks === 0,
  );

  check("KD-028", () => report.selfChecks.skippedModules === 11);

  check("KD-029", () => validateKernelDiagnosticsReport(report).valid);

  check(
    "KD-030",
    () =>
      Object.isFrozen(report) &&
      Object.isFrozen(report.checks) &&
      Object.isFrozen(report.statistics),
  );

  check("KD-031", () => report.statistics.totalChecks === report.checks.length);

  check(
    "KD-032",
    () =>
      Object.values(report.statistics.byStatus).reduce(
        (total, count) => total + count,
        0,
      ) === report.checks.length,
  );

  check("KD-033", () =>
    getKernelDiagnosticsBlockedChecks(report).some(
      (item) => item.type === "acceptance",
    ),
  );

  check("KD-034", () =>
    getKernelDiagnosticsUnverifiedChecks(report).some(
      (item) => item.type === "integration",
    ),
  );

  check("KD-035", () => Object.isFrozen(getKernelDiagnosticChecks(report)));

  check(
    "KD-036",
    () => getKernelDiagnosticChecksByModule(report, "unsupported").length === 0,
  );

  check(
    "KD-037",
    () =>
      !validateKernelDiagnosticsReport({
        ...report,
        executionAuthorized: true,
      }).valid,
  );

  check(
    "KD-038",
    () =>
      !validateKernelDiagnosticsReport({
        ...report,
        technicalAcceptanceGranted: true,
      }).valid,
  );

  check(
    "KD-039",
    () =>
      !validateKernelDiagnosticsReport({
        ...report,
        checks: report.checks.filter((item) => item.type !== "acceptance"),
      }).valid,
  );

  check("KD-040", () => {
    const serialized = serializeKernelDiagnosticsReport({
      ...report,
      metadata: {
        password: "diagnostic-private-secret",
      },
    });

    return !serialized.includes("diagnostic-private-secret");
  });

  check("KD-041", () => {
    const serialized = serializeKernelDiagnosticsReport(report);

    const parsed = JSON.parse(serialized);

    return (
      parsed.executionAuthorized === false &&
      parsed.technicalAcceptanceGranted === false
    );
  });

  check("KD-042", () => {
    const token = createKernelDiagnosticsRevisionToken(report);

    return validateKernelDiagnosticsRevisionToken(token, report).valid;
  });

  check("KD-043", () => {
    const token = createKernelDiagnosticsRevisionToken(report);

    return !validateKernelDiagnosticsRevisionToken(
      {
        ...token,
        revision: 2,
      },
      report,
    ).valid;
  });

  check(
    "KD-044",
    () => inspectKernelTechnicalAcceptanceGates().phase3.deferredSteps === 5,
  );

  check(
    "KD-045",
    () =>
      inspectKernelTechnicalAcceptanceGates().phase4
        .exactCadFeasibilityVerified === false,
  );

  check(
    "KD-046",
    () =>
      inspectKernelTechnicalAcceptanceGates().phase5
        .workspaceIntegrationVerified === false,
  );

  check("KD-047", () => !isKernelDiagnosticsExecutionEnabled());

  check("KD-048", () => !isKernelDiagnosticsRuntimeVerified());

  check("KD-049", () => !isKernelDiagnosticsAcceptanceGranted());

  check("KD-050", () => !validateKernelDiagnosticsCompatibility().valid);

  const passedChecks = checks.filter((item) => item.passed).length;

  return immutable({
    totalChecks: checks.length,
    passedChecks,
    failedChecks: checks.length - passedChecks,
    passed: passedChecks === checks.length,
    checks,
    mode: KERNEL_DIAGNOSTICS_MODE,
    integrationVerified: false,
    runtimeVerified: false,
    executionAuthorized: false,
    technicalAcceptanceGranted: false,
  });
}

/* =========================================================
 * 38. LOCAL SELF-CHECK SELECTORS
 * ========================================================= */

export function getKernelDiagnosticsFailedSelfChecks(
  report = runKernelDiagnosticsSelfChecks(),
) {
  const checks = readData(report, "checks");

  if (
    !Array.isArray(checks) ||
    checks.length > LIMITS.maximumSelfChecksPerModule
  ) {
    return Object.freeze([]);
  }

  const failed = [];

  for (let index = 0; index < checks.length; index += 1) {
    const check = readData(checks, String(index));
    const id = readData(check, "id");

    if (
      typeof id === "string" &&
      /^KD-\d{3}$/.test(id) &&
      readData(check, "passed") !== true
    ) {
      failed.push({
        id,
        passed: false,
      });
    }
  }

  return immutable(failed);
}

/* =========================================================
 * 39. SAFE DIAGNOSTIC FACTORY
 * ========================================================= */

export function tryCreateKernelDiagnostics(options) {
  const result = safeCall(() => createKernelDiagnostics(options));

  return immutable({
    ok: result.ok,
    value: result.ok ? result.value : null,
    code: result.ok ? CODE.OK : CODE.CONTRACT_INVALID,
    executionAuthorized: false,
    technicalAcceptanceGranted: false,
  });
}

/* =========================================================
 * 40. UNVERIFIED INTEGRATION ASSUMPTIONS
 * ========================================================= */

export const KERNEL_DIAGNOSTICS_ASSUMPTIONS = Object.freeze([
  "Actual repository source files require direct inspection.",

  "Previously declared kernelTypes contracts are expected to remain unchanged.",

  "Previously declared kernelValidation contracts are expected to remain unchanged.",

  "Previously declared kernelErrors contracts are expected to remain unchanged.",

  "Configuration, constants and utility export names remain provisional.",

  "Registry, capability, lifecycle, session and resource export contracts require confirmation.",

  "Static module imports may fail before diagnostics can execute.",

  "Imported modules must be independently audited for runtime side effects.",

  "Only previously identified structural self-check functions are invoked.",

  "Self-check count limits do not enforce execution time or native memory limits.",

  "Coverage checks establish declared identifiers, not exact CAD behavior.",

  "Restriction inspection does not prove that every upstream execution path is disabled.",

  "Diagnostic serialization emits a restricted projection rather than the full raw report.",

  "Diagnostic revision tokens compare projected content and are not authenticated.",

  "The diagnostics module is not a sandbox for hostile JavaScript objects.",

  "Source delivery counts do not establish repository implementation or technical acceptance.",

  "No structural diagnostic authorizes runtime execution.",
]);

/* =========================================================
 * 41. CENTRALIZED DIAGNOSTIC CONFIGURATION
 * ========================================================= */

export const KERNEL_DIAGNOSTICS = immutable({
  version: KERNEL_DIAGNOSTICS_VERSION,
  phase: KERNEL_DIAGNOSTICS_PHASE,
  contractVersion: KERNEL_DIAGNOSTICS_CONTRACT_VERSION,
  mode: KERNEL_DIAGNOSTICS_MODE,
  coordinates: KERNEL_DIAGNOSTICS_COORDINATES,
  limits: KERNEL_DIAGNOSTICS_LIMITS,
  statuses: KERNEL_DIAGNOSTIC_STATUS,
  severities: KERNEL_DIAGNOSTIC_SEVERITY,
  categories: KERNEL_DIAGNOSTIC_CATEGORY,
  codes: KERNEL_DIAGNOSTIC_CODE,
  messages: KERNEL_DIAGNOSTIC_MESSAGES,
  modules: KERNEL_DIAGNOSTIC_MODULE_ORDER,
  exportContracts: KERNEL_DIAGNOSTIC_EXPORT_CONTRACTS,
  restrictions: KERNEL_DIAGNOSTICS_RESTRICTIONS,
  assumptions: KERNEL_DIAGNOSTICS_ASSUMPTIONS,
});

/* =========================================================
 * 42. CENTRALIZED DIAGNOSTIC SERVICE
 * ========================================================= */

export const kernelDiagnosticsService = Object.freeze({
  version: KERNEL_DIAGNOSTICS_VERSION,
  phase: KERNEL_DIAGNOSTICS_PHASE,
  mode: KERNEL_DIAGNOSTICS_MODE,

  createCheck: createKernelDiagnosticCheck,

  validateCheck: validateKernelDiagnosticCheck,

  validateCollection: validateKernelDiagnosticCollection,

  inspectModule: inspectKernelDiagnosticModule,

  inspectModules: inspectAllKernelDiagnosticModules,

  diagnoseRequiredExports: diagnoseKernelRequiredExports,

  diagnoseVersions: diagnoseKernelContractVersions,

  diagnoseCoordinates: diagnoseKernelCoordinates,

  inspectOperationCoverage: inspectKernelOperationCoverage,

  inspectPrimitiveCoverage: inspectKernelPrimitiveCoverage,

  inspectFeatureCoverage: inspectKernelFeatureCoverage,

  inspectGeometryCoverage: inspectKernelGeometryCoverage,

  inspectTopologyCoverage: inspectKernelTopologyCoverage,

  inspectErrorCoverage: inspectKernelDiagnosticErrorCoverage,

  diagnoseRegistry: diagnoseKernelRegistryCompatibility,

  diagnoseCapabilities: diagnoseKernelCapabilityCompatibility,

  diagnoseLifecycle: diagnoseKernelLifecycleCompatibility,

  diagnoseSession: diagnoseKernelSessionCompatibility,

  diagnoseResources: diagnoseKernelResourceCompatibility,

  diagnoseSerialization: diagnoseKernelSerialization,

  diagnoseBudgets: diagnoseKernelResourceBudgets,

  diagnoseRevisions: diagnoseKernelRevisionContracts,

  diagnoseRestrictions: diagnoseKernelExecutionRestrictions,

  inspectSelfCheckAvailability: inspectKernelSelfCheckAvailability,

  runConsolidatedSelfChecks: runConsolidatedKernelSelfChecks,

  runSelfChecks: runKernelDiagnosticsSelfChecks,

  getFailedSelfChecks: getKernelDiagnosticsFailedSelfChecks,

  createReport: createKernelDiagnostics,

  tryCreateReport: tryCreateKernelDiagnostics,

  validateReport: validateKernelDiagnosticsReport,

  serializeReport: serializeKernelDiagnosticsReport,

  printReport: printKernelDiagnosticsReport,

  createRevisionToken: createKernelDiagnosticsRevisionToken,

  validateRevisionToken: validateKernelDiagnosticsRevisionToken,

  getChecks: getKernelDiagnosticChecks,

  getChecksByStatus: getKernelDiagnosticChecksByStatus,

  getChecksByCategory: getKernelDiagnosticChecksByCategory,

  getChecksByModule: getKernelDiagnosticChecksByModule,

  getChecksBySeverity: getKernelDiagnosticChecksBySeverity,

  getFailedChecks: getKernelDiagnosticsFailedChecks,

  getBlockedChecks: getKernelDiagnosticsBlockedChecks,

  getUnverifiedChecks: getKernelDiagnosticsUnverifiedChecks,

  getStatistics: getKernelDiagnosticStatistics,

  inspectAcceptanceGates: inspectKernelTechnicalAcceptanceGates,

  validateCompatibility: validateKernelDiagnosticsCompatibility,

  getRestrictions: getKernelDiagnosticsRestrictions,

  getLimits: getKernelDiagnosticsLimits,

  getExecutionStatus: getKernelDiagnosticsExecutionStatus,

  isExecutionEnabled: isKernelDiagnosticsExecutionEnabled,

  isRuntimeVerified: isKernelDiagnosticsRuntimeVerified,

  isAcceptanceGranted: isKernelDiagnosticsAcceptanceGranted,
});

export default kernelDiagnosticsService;

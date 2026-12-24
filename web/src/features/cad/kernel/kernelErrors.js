/**
 * JewelCAD Studio
 * Phase 6 - CAD Kernel Foundation
 * Step 6.1.11 - Kernel Error Management
 *
 * Centralized contract-only error management.
 *
 * Structural validation does not authorize runtime execution,
 * recovery, retries, native allocation or workspace mutation.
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

/* =========================================================
 * 01. VERSION AND EXECUTION CONTRACTS
 * ========================================================= */

export const KERNEL_ERRORS_VERSION = "1.0.0";

export const KERNEL_ERRORS_PHASE = "6.1.11";

export const KERNEL_ERROR_CONTRACT_VERSION = 1;

export const KERNEL_ERROR_MODE = "contract-only";

export const KERNEL_ERROR_RECOVERY_ENABLED = false;

export const KERNEL_ERROR_RETRY_ENABLED = false;

export const KERNEL_ERROR_EXECUTION_ENABLED = false;

export const KERNEL_ERROR_TECHNICAL_ACCEPTANCE_GRANTED = false;

export const KERNEL_ERROR_COORDINATES = Object.freeze({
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

function immutableData(value) {
  return deepFreeze(JSON.parse(JSON.stringify(value)));
}

function isPlainObject(value) {
  if (value === null || typeof value !== "object") {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function hasOwn(value, key) {
  return Object.prototype.hasOwnProperty.call(value, key);
}

/**
 * Read own data properties without invoking property getters.
 *
 * This is not a sandbox for hostile JavaScript Proxy objects.
 */
function readOwnData(value, key) {
  if (
    value === null ||
    (typeof value !== "object" && typeof value !== "function")
  ) {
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

function hasExactKeys(value, expectedKeys) {
  if (!isPlainObject(value)) {
    return false;
  }

  const actualKeys = Reflect.ownKeys(value);

  return (
    actualKeys.length === expectedKeys.length &&
    expectedKeys.every((key) => hasOwn(value, key))
  );
}

function compareStrings(first, second) {
  if (first < second) return -1;
  if (first > second) return 1;

  return 0;
}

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

function canonicalToken(value) {
  return JSON.stringify(canonicalize(value));
}

function isNonNegativeInteger(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function isPositiveInteger(value) {
  return Number.isSafeInteger(value) && value > 0;
}

/* =========================================================
 * 03. ERROR RESOURCE LIMITS
 * ========================================================= */

export const KERNEL_ERROR_LIMITS = Object.freeze({
  maximumIdentifierLength: 128,
  maximumErrors: 250,
  maximumValidationIssues: 250,
  maximumDescriptorBytes: 16384,
  maximumContextBytes: 8192,
  maximumReportBytes: 524288,
  maximumRevisionTokenBytes: 1048576,
  maximumSequence: Number.MAX_SAFE_INTEGER,
  maximumRetryAttempts: 0,
  maximumRecoveryActions: 8,
});

/* =========================================================
 * 04. RESTRICTED CAPABILITIES
 * ========================================================= */

export const KERNEL_ERROR_RESTRICTIONS = Object.freeze({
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
  resourceCleanupExecution: false,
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
  errorPersistence: false,
  externalErrorReporting: false,
  geometryExport: false,
  manufacturingValidation: false,
  projectPersistence: false,
  projectIntegration: false,
  backendIntegration: false,
  technicalAcceptance: false,
});

/* =========================================================
 * 05. ERROR CATEGORIES
 * ========================================================= */

export const KERNEL_ERROR_CATEGORY = Object.freeze({
  CONFIGURATION: "configuration",
  VALIDATION: "validation",
  SERIALIZATION: "serialization",
  COORDINATES: "coordinates",
  REGISTRY: "registry",
  CAPABILITY: "capability",
  LIFECYCLE: "lifecycle",
  SESSION: "session",
  RESOURCE: "resource",
  DEPENDENCY: "dependency",
  REVISION: "revision",
  OPERATION: "operation",
  GEOMETRY: "geometry",
  TOPOLOGY: "topology",
  REQUEST: "request",
  RESULT: "result",
  CONCURRENCY: "concurrency",
  TIMEOUT: "timeout",
  CANCELLATION: "cancellation",
  SECURITY: "security",
  RECOVERY: "recovery",
  INTEGRATION: "integration",
  ACCEPTANCE: "acceptance",
  UNKNOWN: "unknown",
});

/* =========================================================
 * 06. ERROR SEVERITY
 * ========================================================= */

export const KERNEL_ERROR_SEVERITY = Object.freeze({
  INFO: "info",
  WARNING: "warning",
  ERROR: "error",
  CRITICAL: "critical",
});

export const KERNEL_ERROR_SEVERITY_PRIORITY = Object.freeze({
  info: 0,
  warning: 1,
  error: 2,
  critical: 3,
});

/* =========================================================
 * 07. ERROR SOURCES
 * ========================================================= */

export const KERNEL_ERROR_SOURCE = Object.freeze({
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
  UNKNOWN: "unknown",
});

/* =========================================================
 * 08. ERROR CODES
 * ========================================================= */

export const KERNEL_ERROR_CODE = Object.freeze({
  UNKNOWN_ERROR: "UNKNOWN_ERROR",

  INVALID_CONFIGURATION: "INVALID_CONFIGURATION",
  INVALID_CONTRACT_VERSION: "INVALID_CONTRACT_VERSION",
  INVALID_INPUT: "INVALID_INPUT",
  INVALID_IDENTIFIER: "INVALID_IDENTIFIER",
  INVALID_PAYLOAD: "INVALID_PAYLOAD",
  INVALID_METADATA: "INVALID_METADATA",
  INVALID_CONTEXT: "INVALID_CONTEXT",
  INVALID_COORDINATES: "INVALID_COORDINATES",
  NON_SERIALIZABLE: "NON_SERIALIZABLE",

  REGISTRY_INVALID: "REGISTRY_INVALID",
  REGISTRY_STALE: "REGISTRY_STALE",
  DUPLICATE_REGISTRATION: "DUPLICATE_REGISTRATION",

  CAPABILITY_UNSUPPORTED: "CAPABILITY_UNSUPPORTED",
  CAPABILITY_UNAVAILABLE: "CAPABILITY_UNAVAILABLE",
  CAPABILITY_UNVERIFIED: "CAPABILITY_UNVERIFIED",
  CAPABILITY_UNAUTHORIZED: "CAPABILITY_UNAUTHORIZED",

  LIFECYCLE_INVALID: "LIFECYCLE_INVALID",
  LIFECYCLE_TRANSITION_INVALID: "LIFECYCLE_TRANSITION_INVALID",
  INITIALIZATION_BLOCKED: "INITIALIZATION_BLOCKED",
  DUPLICATE_INITIALIZATION: "DUPLICATE_INITIALIZATION",
  KERNEL_NOT_READY: "KERNEL_NOT_READY",
  KERNEL_SUSPENDED: "KERNEL_SUSPENDED",
  KERNEL_DISPOSED: "KERNEL_DISPOSED",

  SESSION_INVALID: "SESSION_INVALID",
  SESSION_NOT_FOUND: "SESSION_NOT_FOUND",
  SESSION_STALE: "SESSION_STALE",
  SESSION_CLOSED: "SESSION_CLOSED",
  DUPLICATE_SESSION: "DUPLICATE_SESSION",
  SESSION_ISOLATION_VIOLATION: "SESSION_ISOLATION_VIOLATION",

  RESOURCE_INVALID: "RESOURCE_INVALID",
  RESOURCE_NOT_FOUND: "RESOURCE_NOT_FOUND",
  RESOURCE_IN_USE: "RESOURCE_IN_USE",
  RESOURCE_LIMIT_EXCEEDED: "RESOURCE_LIMIT_EXCEEDED",
  RESOURCE_ALLOCATION_BLOCKED: "RESOURCE_ALLOCATION_BLOCKED",
  RESOURCE_RELEASE_BLOCKED: "RESOURCE_RELEASE_BLOCKED",
  RESOURCE_OWNERSHIP_MISMATCH: "RESOURCE_OWNERSHIP_MISMATCH",

  DEPENDENCY_MISSING: "DEPENDENCY_MISSING",
  DEPENDENCY_UNAVAILABLE: "DEPENDENCY_UNAVAILABLE",
  DEPENDENCY_CYCLE: "DEPENDENCY_CYCLE",
  DEPENDENCY_DEPTH_EXCEEDED: "DEPENDENCY_DEPTH_EXCEEDED",

  STALE_REVISION: "STALE_REVISION",
  STALE_REQUEST: "STALE_REQUEST",
  WORKSPACE_MISMATCH: "WORKSPACE_MISMATCH",
  REVISION_LIMIT_EXCEEDED: "REVISION_LIMIT_EXCEEDED",

  UNSUPPORTED_OPERATION: "UNSUPPORTED_OPERATION",
  UNSUPPORTED_PRIMITIVE: "UNSUPPORTED_PRIMITIVE",
  UNSUPPORTED_FEATURE: "UNSUPPORTED_FEATURE",
  INVALID_OPERATION: "INVALID_OPERATION",
  EXECUTION_DISABLED: "EXECUTION_DISABLED",

  INVALID_GEOMETRY: "INVALID_GEOMETRY",
  INVALID_TOPOLOGY: "INVALID_TOPOLOGY",
  INVALID_FEATURE: "INVALID_FEATURE",
  INVALID_BOOLEAN_OPERAND: "INVALID_BOOLEAN_OPERAND",

  INVALID_REQUEST: "INVALID_REQUEST",
  INVALID_RESULT: "INVALID_RESULT",
  DUPLICATE_REQUEST: "DUPLICATE_REQUEST",
  CONCURRENCY_CONFLICT: "CONCURRENCY_CONFLICT",

  REQUEST_CANCELLED: "REQUEST_CANCELLED",
  REQUEST_TIMEOUT: "REQUEST_TIMEOUT",

  SENSITIVE_DATA_REJECTED: "SENSITIVE_DATA_REJECTED",
  UNAUTHORIZED_ACTIVATION: "UNAUTHORIZED_ACTIVATION",

  RECOVERY_BLOCKED: "RECOVERY_BLOCKED",
  RETRY_BLOCKED: "RETRY_BLOCKED",

  INTEGRATION_UNVERIFIED: "INTEGRATION_UNVERIFIED",
  TECHNICAL_ACCEPTANCE_PENDING: "TECHNICAL_ACCEPTANCE_PENDING",
});

/* =========================================================
 * 09. RECOVERY CONTRACTS
 * ========================================================= */

export const KERNEL_ERROR_RECOVERY_ACTION = Object.freeze({
  NONE: "none",
  REVIEW_CONFIGURATION: "review-configuration",
  REVIEW_INPUT: "review-input",
  REFRESH_DECLARED_CONTEXT: "refresh-declared-context",
  REVIEW_DEPENDENCIES: "review-dependencies",
  REVIEW_CAPABILITIES: "review-capabilities",
  REVIEW_LIFECYCLE: "review-lifecycle",
  REVIEW_SESSION: "review-session",
  REVIEW_RESOURCES: "review-resources",
  REVIEW_INTEGRATION: "review-integration",
  REVIEW_ACCEPTANCE: "review-acceptance",
  STOP_OPERATION: "stop-operation",
});

export const KERNEL_ERROR_RECOVERY_STATUS = Object.freeze({
  NOT_APPLICABLE: "not-applicable",
  REVIEW_REQUIRED: "review-required",
  BLOCKED: "blocked",
});

const CODE = KERNEL_ERROR_CODE;
const CATEGORY = KERNEL_ERROR_CATEGORY;
const SEVERITY = KERNEL_ERROR_SEVERITY;
const SOURCE = KERNEL_ERROR_SOURCE;
const ACTION = KERNEL_ERROR_RECOVERY_ACTION;
const LIMITS = KERNEL_ERROR_LIMITS;

/* =========================================================
 * 10. APPROVED ERROR MESSAGE CATALOG
 *
 * Arbitrary exception messages are never copied.
 * ========================================================= */

function defineError(
  category,
  severity,
  message,
  recoveryAction = ACTION.NONE,
) {
  return {
    category,
    severity,
    message,
    recoveryAction,
    retryEnabled: false,
    recoveryExecutionEnabled: false,
  };
}

export const KERNEL_ERROR_DEFINITIONS = deepFreeze({
  [CODE.UNKNOWN_ERROR]: defineError(
    CATEGORY.UNKNOWN,
    SEVERITY.ERROR,
    "An unclassified CAD kernel contract error occurred.",
    ACTION.STOP_OPERATION,
  ),

  [CODE.INVALID_CONFIGURATION]: defineError(
    CATEGORY.CONFIGURATION,
    SEVERITY.ERROR,
    "The CAD kernel configuration is invalid.",
    ACTION.REVIEW_CONFIGURATION,
  ),

  [CODE.INVALID_CONTRACT_VERSION]: defineError(
    CATEGORY.CONFIGURATION,
    SEVERITY.ERROR,
    "The CAD kernel contract version is incompatible.",
    ACTION.REVIEW_CONFIGURATION,
  ),

  [CODE.INVALID_INPUT]: defineError(
    CATEGORY.VALIDATION,
    SEVERITY.ERROR,
    "The supplied input does not satisfy its contract.",
    ACTION.REVIEW_INPUT,
  ),

  [CODE.INVALID_IDENTIFIER]: defineError(
    CATEGORY.VALIDATION,
    SEVERITY.ERROR,
    "A supplied identifier is invalid.",
    ACTION.REVIEW_INPUT,
  ),

  [CODE.INVALID_PAYLOAD]: defineError(
    CATEGORY.VALIDATION,
    SEVERITY.ERROR,
    "The supplied operation payload is invalid.",
    ACTION.REVIEW_INPUT,
  ),

  [CODE.INVALID_METADATA]: defineError(
    CATEGORY.VALIDATION,
    SEVERITY.ERROR,
    "The supplied metadata is invalid.",
    ACTION.REVIEW_INPUT,
  ),

  [CODE.INVALID_CONTEXT]: defineError(
    CATEGORY.VALIDATION,
    SEVERITY.ERROR,
    "The supplied error or operation context is invalid.",
    ACTION.REVIEW_INPUT,
  ),

  [CODE.INVALID_COORDINATES]: defineError(
    CATEGORY.COORDINATES,
    SEVERITY.ERROR,
    "The coordinate convention is incompatible.",
    ACTION.REVIEW_CONFIGURATION,
  ),

  [CODE.NON_SERIALIZABLE]: defineError(
    CATEGORY.SERIALIZATION,
    SEVERITY.ERROR,
    "The supplied data violates serialization requirements.",
    ACTION.REVIEW_INPUT,
  ),

  [CODE.REGISTRY_INVALID]: defineError(
    CATEGORY.REGISTRY,
    SEVERITY.ERROR,
    "The kernel registry contract is invalid.",
    ACTION.REVIEW_CONFIGURATION,
  ),

  [CODE.REGISTRY_STALE]: defineError(
    CATEGORY.REGISTRY,
    SEVERITY.WARNING,
    "The declared kernel registry revision has changed.",
    ACTION.REFRESH_DECLARED_CONTEXT,
  ),

  [CODE.DUPLICATE_REGISTRATION]: defineError(
    CATEGORY.REGISTRY,
    SEVERITY.ERROR,
    "A duplicate kernel registration was rejected.",
    ACTION.REVIEW_CONFIGURATION,
  ),

  [CODE.CAPABILITY_UNSUPPORTED]: defineError(
    CATEGORY.CAPABILITY,
    SEVERITY.ERROR,
    "The requested capability is unsupported.",
    ACTION.REVIEW_CAPABILITIES,
  ),

  [CODE.CAPABILITY_UNAVAILABLE]: defineError(
    CATEGORY.CAPABILITY,
    SEVERITY.WARNING,
    "The requested capability is unavailable.",
    ACTION.REVIEW_CAPABILITIES,
  ),

  [CODE.CAPABILITY_UNVERIFIED]: defineError(
    CATEGORY.CAPABILITY,
    SEVERITY.WARNING,
    "The requested capability has not been runtime verified.",
    ACTION.REVIEW_CAPABILITIES,
  ),

  [CODE.CAPABILITY_UNAUTHORIZED]: defineError(
    CATEGORY.SECURITY,
    SEVERITY.CRITICAL,
    "The requested capability activation is unauthorized.",
    ACTION.STOP_OPERATION,
  ),

  [CODE.LIFECYCLE_INVALID]: defineError(
    CATEGORY.LIFECYCLE,
    SEVERITY.ERROR,
    "The kernel lifecycle descriptor is invalid.",
    ACTION.REVIEW_LIFECYCLE,
  ),

  [CODE.LIFECYCLE_TRANSITION_INVALID]: defineError(
    CATEGORY.LIFECYCLE,
    SEVERITY.ERROR,
    "The requested lifecycle transition is unsupported.",
    ACTION.REVIEW_LIFECYCLE,
  ),

  [CODE.INITIALIZATION_BLOCKED]: defineError(
    CATEGORY.LIFECYCLE,
    SEVERITY.WARNING,
    "Runtime kernel initialization is disabled.",
    ACTION.REVIEW_LIFECYCLE,
  ),

  [CODE.DUPLICATE_INITIALIZATION]: defineError(
    CATEGORY.CONCURRENCY,
    SEVERITY.ERROR,
    "A duplicate initialization request was rejected.",
    ACTION.REVIEW_LIFECYCLE,
  ),

  [CODE.KERNEL_NOT_READY]: defineError(
    CATEGORY.LIFECYCLE,
    SEVERITY.WARNING,
    "Runtime kernel readiness has not been established.",
    ACTION.REVIEW_LIFECYCLE,
  ),

  [CODE.KERNEL_SUSPENDED]: defineError(
    CATEGORY.LIFECYCLE,
    SEVERITY.WARNING,
    "The declared kernel lifecycle is suspended.",
    ACTION.REVIEW_LIFECYCLE,
  ),

  [CODE.KERNEL_DISPOSED]: defineError(
    CATEGORY.LIFECYCLE,
    SEVERITY.ERROR,
    "The declared kernel lifecycle is closed.",
    ACTION.REVIEW_LIFECYCLE,
  ),

  [CODE.SESSION_INVALID]: defineError(
    CATEGORY.SESSION,
    SEVERITY.ERROR,
    "The kernel session descriptor is invalid.",
    ACTION.REVIEW_SESSION,
  ),

  [CODE.SESSION_NOT_FOUND]: defineError(
    CATEGORY.SESSION,
    SEVERITY.ERROR,
    "The declared kernel session could not be found.",
    ACTION.REVIEW_SESSION,
  ),

  [CODE.SESSION_STALE]: defineError(
    CATEGORY.SESSION,
    SEVERITY.WARNING,
    "The declared kernel session revision is stale.",
    ACTION.REFRESH_DECLARED_CONTEXT,
  ),

  [CODE.SESSION_CLOSED]: defineError(
    CATEGORY.SESSION,
    SEVERITY.ERROR,
    "The declared kernel session is closed.",
    ACTION.REVIEW_SESSION,
  ),

  [CODE.DUPLICATE_SESSION]: defineError(
    CATEGORY.SESSION,
    SEVERITY.ERROR,
    "A duplicate session descriptor was rejected.",
    ACTION.REVIEW_SESSION,
  ),

  [CODE.SESSION_ISOLATION_VIOLATION]: defineError(
    CATEGORY.SECURITY,
    SEVERITY.CRITICAL,
    "A cross-session reference was rejected.",
    ACTION.STOP_OPERATION,
  ),

  [CODE.RESOURCE_INVALID]: defineError(
    CATEGORY.RESOURCE,
    SEVERITY.ERROR,
    "The kernel resource descriptor is invalid.",
    ACTION.REVIEW_RESOURCES,
  ),

  [CODE.RESOURCE_NOT_FOUND]: defineError(
    CATEGORY.RESOURCE,
    SEVERITY.ERROR,
    "The declared kernel resource could not be found.",
    ACTION.REVIEW_RESOURCES,
  ),

  [CODE.RESOURCE_IN_USE]: defineError(
    CATEGORY.RESOURCE,
    SEVERITY.WARNING,
    "The resource has dependent descriptors.",
    ACTION.REVIEW_RESOURCES,
  ),

  [CODE.RESOURCE_LIMIT_EXCEEDED]: defineError(
    CATEGORY.RESOURCE,
    SEVERITY.ERROR,
    "A declared resource budget has been exceeded.",
    ACTION.REVIEW_RESOURCES,
  ),

  [CODE.RESOURCE_ALLOCATION_BLOCKED]: defineError(
    CATEGORY.RESOURCE,
    SEVERITY.WARNING,
    "Native resource allocation is disabled.",
    ACTION.REVIEW_RESOURCES,
  ),

  [CODE.RESOURCE_RELEASE_BLOCKED]: defineError(
    CATEGORY.RESOURCE,
    SEVERITY.WARNING,
    "Native resource release is disabled.",
    ACTION.REVIEW_RESOURCES,
  ),

  [CODE.RESOURCE_OWNERSHIP_MISMATCH]: defineError(
    CATEGORY.SECURITY,
    SEVERITY.CRITICAL,
    "The declared resource ownership is incompatible.",
    ACTION.STOP_OPERATION,
  ),

  [CODE.DEPENDENCY_MISSING]: defineError(
    CATEGORY.DEPENDENCY,
    SEVERITY.ERROR,
    "A required contract dependency is missing.",
    ACTION.REVIEW_DEPENDENCIES,
  ),

  [CODE.DEPENDENCY_UNAVAILABLE]: defineError(
    CATEGORY.DEPENDENCY,
    SEVERITY.ERROR,
    "A required dependency is structurally unavailable.",
    ACTION.REVIEW_DEPENDENCIES,
  ),

  [CODE.DEPENDENCY_CYCLE]: defineError(
    CATEGORY.DEPENDENCY,
    SEVERITY.ERROR,
    "A cyclic dependency was detected.",
    ACTION.REVIEW_DEPENDENCIES,
  ),

  [CODE.DEPENDENCY_DEPTH_EXCEEDED]: defineError(
    CATEGORY.DEPENDENCY,
    SEVERITY.ERROR,
    "The declared dependency depth exceeds its limit.",
    ACTION.REVIEW_DEPENDENCIES,
  ),

  [CODE.STALE_REVISION]: defineError(
    CATEGORY.REVISION,
    SEVERITY.WARNING,
    "The supplied revision no longer matches its context.",
    ACTION.REFRESH_DECLARED_CONTEXT,
  ),

  [CODE.STALE_REQUEST]: defineError(
    CATEGORY.REQUEST,
    SEVERITY.WARNING,
    "The declared request is stale.",
    ACTION.REFRESH_DECLARED_CONTEXT,
  ),

  [CODE.WORKSPACE_MISMATCH]: defineError(
    CATEGORY.SECURITY,
    SEVERITY.ERROR,
    "The declared workspace association is incompatible.",
    ACTION.STOP_OPERATION,
  ),

  [CODE.REVISION_LIMIT_EXCEEDED]: defineError(
    CATEGORY.REVISION,
    SEVERITY.ERROR,
    "The supported revision limit has been reached.",
    ACTION.REVIEW_CONFIGURATION,
  ),

  [CODE.UNSUPPORTED_OPERATION]: defineError(
    CATEGORY.OPERATION,
    SEVERITY.ERROR,
    "The requested CAD operation is unsupported.",
    ACTION.REVIEW_INPUT,
  ),

  [CODE.UNSUPPORTED_PRIMITIVE]: defineError(
    CATEGORY.OPERATION,
    SEVERITY.ERROR,
    "The requested primitive type is unsupported.",
    ACTION.REVIEW_INPUT,
  ),

  [CODE.UNSUPPORTED_FEATURE]: defineError(
    CATEGORY.OPERATION,
    SEVERITY.ERROR,
    "The requested feature type is unsupported.",
    ACTION.REVIEW_INPUT,
  ),

  [CODE.INVALID_OPERATION]: defineError(
    CATEGORY.OPERATION,
    SEVERITY.ERROR,
    "The CAD operation contract is invalid.",
    ACTION.REVIEW_INPUT,
  ),

  [CODE.EXECUTION_DISABLED]: defineError(
    CATEGORY.OPERATION,
    SEVERITY.WARNING,
    "CAD kernel execution is disabled in contract-only mode.",
    ACTION.NONE,
  ),

  [CODE.INVALID_GEOMETRY]: defineError(
    CATEGORY.GEOMETRY,
    SEVERITY.ERROR,
    "The supplied geometry descriptor is invalid.",
    ACTION.REVIEW_INPUT,
  ),

  [CODE.INVALID_TOPOLOGY]: defineError(
    CATEGORY.TOPOLOGY,
    SEVERITY.ERROR,
    "The supplied topology reference is invalid.",
    ACTION.REVIEW_INPUT,
  ),

  [CODE.INVALID_FEATURE]: defineError(
    CATEGORY.GEOMETRY,
    SEVERITY.ERROR,
    "The supplied feature descriptor is invalid.",
    ACTION.REVIEW_INPUT,
  ),

  [CODE.INVALID_BOOLEAN_OPERAND]: defineError(
    CATEGORY.GEOMETRY,
    SEVERITY.ERROR,
    "A declared Boolean operand is incompatible.",
    ACTION.REVIEW_INPUT,
  ),

  [CODE.INVALID_REQUEST]: defineError(
    CATEGORY.REQUEST,
    SEVERITY.ERROR,
    "The CAD kernel request contract is invalid.",
    ACTION.REVIEW_INPUT,
  ),

  [CODE.INVALID_RESULT]: defineError(
    CATEGORY.RESULT,
    SEVERITY.ERROR,
    "The CAD kernel result contract is invalid.",
    ACTION.REVIEW_INPUT,
  ),

  [CODE.DUPLICATE_REQUEST]: defineError(
    CATEGORY.CONCURRENCY,
    SEVERITY.ERROR,
    "A duplicate request descriptor was rejected.",
    ACTION.REVIEW_INPUT,
  ),

  [CODE.CONCURRENCY_CONFLICT]: defineError(
    CATEGORY.CONCURRENCY,
    SEVERITY.ERROR,
    "A declared concurrency conflict was detected.",
    ACTION.REFRESH_DECLARED_CONTEXT,
  ),

  [CODE.REQUEST_CANCELLED]: defineError(
    CATEGORY.CANCELLATION,
    SEVERITY.INFO,
    "The request descriptor was declared cancelled.",
    ACTION.NONE,
  ),

  [CODE.REQUEST_TIMEOUT]: defineError(
    CATEGORY.TIMEOUT,
    SEVERITY.WARNING,
    "A declared request timeout condition was reported.",
    ACTION.REVIEW_INPUT,
  ),

  [CODE.SENSITIVE_DATA_REJECTED]: defineError(
    CATEGORY.SECURITY,
    SEVERITY.ERROR,
    "Unsupported or potentially sensitive data was rejected.",
    ACTION.REVIEW_INPUT,
  ),

  [CODE.UNAUTHORIZED_ACTIVATION]: defineError(
    CATEGORY.SECURITY,
    SEVERITY.CRITICAL,
    "An unauthorized runtime activation was rejected.",
    ACTION.STOP_OPERATION,
  ),

  [CODE.RECOVERY_BLOCKED]: defineError(
    CATEGORY.RECOVERY,
    SEVERITY.WARNING,
    "Runtime recovery execution is disabled.",
    ACTION.NONE,
  ),

  [CODE.RETRY_BLOCKED]: defineError(
    CATEGORY.RECOVERY,
    SEVERITY.WARNING,
    "Automatic and manual runtime retries are disabled.",
    ACTION.NONE,
  ),

  [CODE.INTEGRATION_UNVERIFIED]: defineError(
    CATEGORY.INTEGRATION,
    SEVERITY.WARNING,
    "Repository-level integration remains unverified.",
    ACTION.REVIEW_INTEGRATION,
  ),

  [CODE.TECHNICAL_ACCEPTANCE_PENDING]: defineError(
    CATEGORY.ACCEPTANCE,
    SEVERITY.WARNING,
    "The required technical acceptance gates remain pending.",
    ACTION.REVIEW_ACCEPTANCE,
  ),
});

/* =========================================================
 * 11. VALIDATION REPORT HELPERS
 * ========================================================= */

function createIssue(code, path, message) {
  return Object.freeze({
    code,
    path,
    message,
    severity: "error",
  });
}

function createValidationResult(issues = [], details = {}) {
  return immutableData({
    ...details,
    version: KERNEL_ERRORS_VERSION,
    contractVersion: KERNEL_ERROR_CONTRACT_VERSION,
    mode: KERNEL_ERROR_MODE,
    valid: issues.length === 0,
    code: issues[0]?.code ?? "OK",
    issueCount: issues.length,
    issues: issues.slice(0, LIMITS.maximumValidationIssues),
    issuesTruncated: issues.length > LIMITS.maximumValidationIssues,
    recoveryEnabled: false,
    retryEnabled: false,
    executionEnabled: false,
    runtimeVerified: false,
    workspaceMutated: false,
    technicalAcceptanceGranted: false,
  });
}

function invalid(code, path, message) {
  return createValidationResult([createIssue(code, path, message)]);
}

export class KernelErrorContractError extends Error {
  constructor(report) {
    super("CAD kernel error contract validation failed.");

    this.name = "KernelErrorContractError";
    this.code = CODE.INVALID_INPUT;
    this.report = report;
  }
}

function assertValid(report) {
  if (!report.valid) {
    throw new KernelErrorContractError(report);
  }
}

function validateData(value, maximumBytes) {
  try {
    const report = kernelTypes.validateKernelSerializableData(value, {
      maximumBytes,
    });

    return report.valid
      ? createValidationResult()
      : invalid(
          CODE.NON_SERIALIZABLE,
          "data",
          "Data violates the bounded serialization contract.",
        );
  } catch {
    return invalid(
      CODE.NON_SERIALIZABLE,
      "data",
      "Data serialization validation failed.",
    );
  }
}

/* =========================================================
 * 12. BASIC ERROR SELECTORS
 * ========================================================= */

export function isKernelErrorCode(value) {
  return typeof value === "string" && hasOwn(KERNEL_ERROR_DEFINITIONS, value);
}

export function isKernelErrorCategory(value) {
  return Object.values(CATEGORY).includes(value);
}

export function isKernelErrorSeverity(value) {
  return Object.values(SEVERITY).includes(value);
}

export function isKernelErrorSource(value) {
  return Object.values(SOURCE).includes(value);
}

export function getKernelErrorDefinition(code) {
  return isKernelErrorCode(code) ? KERNEL_ERROR_DEFINITIONS[code] : null;
}

export function getKernelErrorCodes() {
  return Object.freeze(Object.keys(KERNEL_ERROR_DEFINITIONS));
}

export function getKernelErrorMessage(code) {
  return (
    getKernelErrorDefinition(code)?.message ??
    KERNEL_ERROR_DEFINITIONS[CODE.UNKNOWN_ERROR].message
  );
}

export function getKernelErrorCodesByCategory(category) {
  if (!isKernelErrorCategory(category)) {
    return Object.freeze([]);
  }

  return Object.freeze(
    getKernelErrorCodes().filter(
      (code) => KERNEL_ERROR_DEFINITIONS[code].category === category,
    ),
  );
}

export function getKernelErrorCodesBySeverity(severity) {
  if (!isKernelErrorSeverity(severity)) {
    return Object.freeze([]);
  }

  return Object.freeze(
    getKernelErrorCodes().filter(
      (code) => KERNEL_ERROR_DEFINITIONS[code].severity === severity,
    ),
  );
}

/* =========================================================
 * 13. UPSTREAM ERROR CODE MAPPING
 * ========================================================= */

export const KERNEL_ERROR_CODE_ALIASES = Object.freeze({
  INVALID_TYPE: CODE.INVALID_INPUT,
  INVALID_FIELD: CODE.INVALID_INPUT,
  INVALID_NUMBER: CODE.INVALID_INPUT,
  INVALID_LENGTH: CODE.INVALID_PAYLOAD,
  INVALID_RADIUS: CODE.INVALID_PAYLOAD,
  INVALID_ANGLE: CODE.INVALID_PAYLOAD,
  INVALID_VECTOR: CODE.INVALID_PAYLOAD,
  INVALID_DIRECTION: CODE.INVALID_PAYLOAD,
  INVALID_CATEGORY: CODE.INVALID_INPUT,
  INVALID_SCOPE: CODE.RESOURCE_INVALID,
  INVALID_OWNER: CODE.RESOURCE_OWNERSHIP_MISMATCH,
  INVALID_STATE: CODE.INVALID_INPUT,
  INVALID_STATUS: CODE.INVALID_INPUT,
  INVALID_VERSION: CODE.INVALID_CONTRACT_VERSION,
  INVALID_REVISION: CODE.STALE_REVISION,
  INVALID_REFERENCE: CODE.INVALID_PAYLOAD,
  INVALID_DEPENDENCY: CODE.INVALID_PAYLOAD,
  INVALID_PRIMITIVE: CODE.INVALID_PAYLOAD,
  INVALID_TRANSITION: CODE.LIFECYCLE_TRANSITION_INVALID,
  INVALID_BUDGET: CODE.RESOURCE_INVALID,
  INVALID_TIMEOUT: CODE.INVALID_INPUT,
  INVALID_SNAPSHOT: CODE.INVALID_CONTEXT,
  INVALID_TOKEN: CODE.STALE_REVISION,

  MISSING_FIELD: CODE.INVALID_INPUT,
  MISSING_REFERENCE: CODE.DEPENDENCY_MISSING,
  MISSING_DEPENDENCY: CODE.DEPENDENCY_MISSING,
  DEPENDENCY_NOT_FOUND: CODE.DEPENDENCY_MISSING,
  SELF_DEPENDENCY: CODE.DEPENDENCY_CYCLE,
  CYCLIC_DEPENDENCY: CODE.DEPENDENCY_CYCLE,

  DUPLICATE_IDENTIFIER: CODE.DUPLICATE_REGISTRATION,
  DUPLICATE_REFERENCE: CODE.INVALID_PAYLOAD,
  DUPLICATE_DEPENDENCY: CODE.INVALID_PAYLOAD,

  UNSUPPORTED_FIELD: CODE.INVALID_INPUT,
  UNSUPPORTED_CAPABILITY: CODE.CAPABILITY_UNSUPPORTED,
  UNSUPPORTED_RESOURCE: CODE.RESOURCE_INVALID,
  UNAUTHORIZED_CAPABILITY: CODE.CAPABILITY_UNAUTHORIZED,

  CROSS_SESSION_REFERENCE: CODE.SESSION_ISOLATION_VIOLATION,
  OWNERSHIP_MISMATCH: CODE.RESOURCE_OWNERSHIP_MISMATCH,

  ACCEPTANCE_PENDING: CODE.TECHNICAL_ACCEPTANCE_PENDING,
  CANCELLED: CODE.REQUEST_CANCELLED,
  TIMEOUT: CODE.REQUEST_TIMEOUT,
});

/**
 * Source-specific mappings take precedence over generic
 * aliases where the same upstream code has different meanings.
 */
export const KERNEL_ERROR_SOURCE_ALIASES = deepFreeze({
  [SOURCE.REGISTRY]: {
    INVALID_INPUT: CODE.REGISTRY_INVALID,
    INVALID_SNAPSHOT: CODE.REGISTRY_INVALID,
    STALE_REVISION: CODE.REGISTRY_STALE,
    DUPLICATE_IDENTIFIER: CODE.DUPLICATE_REGISTRATION,
  },

  [SOURCE.CAPABILITIES]: {
    INVALID_INPUT: CODE.CAPABILITY_UNSUPPORTED,
    INVALID_STATE: CODE.CAPABILITY_UNAVAILABLE,
    UNAUTHORIZED_CAPABILITY: CODE.CAPABILITY_UNAUTHORIZED,
  },

  [SOURCE.LIFECYCLE]: {
    INVALID_INPUT: CODE.LIFECYCLE_INVALID,
    INVALID_STATE: CODE.LIFECYCLE_INVALID,
    INVALID_TRANSITION: CODE.LIFECYCLE_TRANSITION_INVALID,
    EXECUTION_DISABLED: CODE.INITIALIZATION_BLOCKED,
  },

  [SOURCE.SESSION]: {
    INVALID_INPUT: CODE.SESSION_INVALID,
    INVALID_STATE: CODE.SESSION_INVALID,
    INVALID_SNAPSHOT: CODE.SESSION_INVALID,
    STALE_REVISION: CODE.SESSION_STALE,
    DUPLICATE_IDENTIFIER: CODE.DUPLICATE_SESSION,
  },

  [SOURCE.RESOURCES]: {
    INVALID_INPUT: CODE.RESOURCE_INVALID,
    INVALID_STATE: CODE.RESOURCE_INVALID,
    INVALID_SNAPSHOT: CODE.RESOURCE_INVALID,
    INVALID_TRANSITION: CODE.RESOURCE_INVALID,
    INVALID_BUDGET: CODE.RESOURCE_INVALID,
    INVALID_OWNER: CODE.RESOURCE_OWNERSHIP_MISMATCH,
  },
});

export function mapKernelErrorCode(upstreamCode, source = SOURCE.UNKNOWN) {
  if (
    typeof upstreamCode !== "string" ||
    upstreamCode.length > LIMITS.maximumIdentifierLength
  ) {
    return CODE.UNKNOWN_ERROR;
  }

  const sourceAliases = hasOwn(KERNEL_ERROR_SOURCE_ALIASES, source)
    ? KERNEL_ERROR_SOURCE_ALIASES[source]
    : null;

  if (sourceAliases && hasOwn(sourceAliases, upstreamCode)) {
    return sourceAliases[upstreamCode];
  }

  if (isKernelErrorCode(upstreamCode)) {
    return upstreamCode;
  }

  if (hasOwn(KERNEL_ERROR_CODE_ALIASES, upstreamCode)) {
    return KERNEL_ERROR_CODE_ALIASES[upstreamCode];
  }

  return CODE.UNKNOWN_ERROR;
}

/* =========================================================
 * 14. ERROR CONTEXT CONTRACT
 *
 * No raw request IDs, workspace names, session tokens,
 * metadata, payloads, URLs or file paths are retained.
 *
 * Correlation uses caller-assigned numeric sequences.
 * ========================================================= */

const CONTEXT_KEYS = Object.freeze([
  "scopeSequence",
  "requestSequence",
  "operationType",
  "workspaceRevision",
  "registryRevision",
  "capabilityRevision",
  "lifecycleRevision",
  "sessionRevision",
  "resourceRevision",
  "coordinates",
  "contextVerified",
  "authorizationVerified",
]);

const REVISION_KEYS = Object.freeze([
  "workspaceRevision",
  "registryRevision",
  "capabilityRevision",
  "lifecycleRevision",
  "sessionRevision",
  "resourceRevision",
]);

export function validateKernelErrorContext(context) {
  const dataReport = validateData(context, LIMITS.maximumContextBytes);

  if (!dataReport.valid) {
    return dataReport;
  }

  if (!hasExactKeys(context, CONTEXT_KEYS)) {
    return invalid(
      CODE.INVALID_CONTEXT,
      "context",
      "Error context contains unsupported fields.",
    );
  }

  const issues = [];

  for (const key of ["scopeSequence", "requestSequence"]) {
    if (!isNonNegativeInteger(context[key])) {
      issues.push(
        createIssue(
          CODE.INVALID_CONTEXT,
          key,
          "Context sequence must be a non-negative safe integer.",
        ),
      );
    }
  }

  for (const key of REVISION_KEYS) {
    if (context[key] !== null && !kernelTypes.isKernelRevision(context[key])) {
      issues.push(
        createIssue(
          CODE.INVALID_CONTEXT,
          key,
          "Invalid declared context revision.",
        ),
      );
    }
  }

  if (
    context.operationType !== null &&
    !kernelTypes.isKernelOperationType(context.operationType)
  ) {
    issues.push(
      createIssue(
        CODE.UNSUPPORTED_OPERATION,
        "operationType",
        "Unsupported operation type in error context.",
      ),
    );
  }

  if (!kernelTypes.validateKernelCoordinates(context.coordinates).valid) {
    issues.push(
      createIssue(
        CODE.INVALID_COORDINATES,
        "coordinates",
        "Invalid error context coordinates.",
      ),
    );
  }

  if (
    context.contextVerified !== false ||
    context.authorizationVerified !== false
  ) {
    issues.push(
      createIssue(
        CODE.UNAUTHORIZED_ACTIVATION,
        "context",
        "Runtime context verification is not authorized.",
      ),
    );
  }

  return createValidationResult(issues);
}

export function createKernelErrorContext({
  scopeSequence = 0,
  requestSequence = 0,
  operationType = null,
  workspaceRevision = null,
  registryRevision = null,
  capabilityRevision = null,
  lifecycleRevision = null,
  sessionRevision = null,
  resourceRevision = null,
} = {}) {
  const context = {
    scopeSequence,
    requestSequence,
    operationType,
    workspaceRevision,
    registryRevision,
    capabilityRevision,
    lifecycleRevision,
    sessionRevision,
    resourceRevision,
    coordinates: KERNEL_ERROR_COORDINATES,
    contextVerified: false,
    authorizationVerified: false,
  };

  assertValid(validateKernelErrorContext(context));

  return immutableData(context);
}

export function validateKernelErrorContextCompatibility(expected, current) {
  const expectedReport = validateKernelErrorContext(expected);

  if (!expectedReport.valid) {
    return expectedReport;
  }

  const currentReport = validateKernelErrorContext(current);

  if (!currentReport.valid) {
    return currentReport;
  }

  if (canonicalToken(expected) !== canonicalToken(current)) {
    return createValidationResult(
      [
        createIssue(
          CODE.STALE_REVISION,
          "context",
          "The declared error context has changed.",
        ),
      ],
      {
        stale: true,
        liveContextVerified: false,
      },
    );
  }

  return createValidationResult([], {
    stale: false,
    liveContextVerified: false,
  });
}

/* =========================================================
 * 15. DETERMINISTIC ERROR IDENTIFIERS
 * ========================================================= */

export function createKernelErrorIdentifier({ scopeSequence, sequence } = {}) {
  if (!isNonNegativeInteger(scopeSequence) || !isPositiveInteger(sequence)) {
    throw new KernelErrorContractError(
      invalid(
        CODE.INVALID_IDENTIFIER,
        "identifier",
        "Invalid error identifier sequence.",
      ),
    );
  }

  return `kernel-error:${scopeSequence}:${sequence}`;
}

export function isKernelErrorIdentifier(value) {
  if (
    typeof value !== "string" ||
    value.length > LIMITS.maximumIdentifierLength
  ) {
    return false;
  }

  const match = /^kernel-error:(0|[1-9]\d*):([1-9]\d*)$/.exec(value);

  return Boolean(
    match &&
    isNonNegativeInteger(Number(match[1])) &&
    isPositiveInteger(Number(match[2])),
  );
}

/* =========================================================
 * 16. ERROR DESCRIPTOR CONTRACT
 * ========================================================= */

const ERROR_KEYS = Object.freeze([
  "id",
  "sequence",
  "code",
  "category",
  "severity",
  "source",
  "message",
  "context",
  "recoveryAction",
  "contractVersion",
  "mode",
  "retryEnabled",
  "recoveryEnabled",
  "executionEnabled",
  "runtimeVerified",
  "originAuthenticated",
  "rawDataIncluded",
  "stackIncluded",
  "technicalAcceptanceGranted",
]);

export function validateKernelErrorDescriptor(error) {
  const dataReport = validateData(error, LIMITS.maximumDescriptorBytes);

  if (!dataReport.valid) {
    return dataReport;
  }

  if (!hasExactKeys(error, ERROR_KEYS)) {
    return invalid(
      CODE.SENSITIVE_DATA_REJECTED,
      "error",
      "Error descriptor contains missing or unsupported fields.",
    );
  }

  const issues = [];

  if (!isKernelErrorCode(error.code)) {
    return invalid(
      CODE.INVALID_INPUT,
      "code",
      "Unsupported centralized error code.",
    );
  }

  const definition = KERNEL_ERROR_DEFINITIONS[error.code];

  const contextReport = validateKernelErrorContext(error.context);

  if (!contextReport.valid) {
    issues.push(...contextReport.issues);
  }

  if (
    !isKernelErrorIdentifier(error.id) ||
    !isPositiveInteger(error.sequence)
  ) {
    issues.push(
      createIssue(
        CODE.INVALID_IDENTIFIER,
        "id",
        "Invalid deterministic error identifier.",
      ),
    );
  } else if (
    contextReport.valid &&
    error.id !==
      createKernelErrorIdentifier({
        scopeSequence: error.context.scopeSequence,
        sequence: error.sequence,
      })
  ) {
    issues.push(
      createIssue(
        CODE.INVALID_IDENTIFIER,
        "id",
        "Error identifier does not match its declared sequence.",
      ),
    );
  }

  if (!isKernelErrorSource(error.source)) {
    issues.push(
      createIssue(CODE.INVALID_INPUT, "source", "Unsupported error source."),
    );
  }

  for (const key of ["category", "severity", "message", "recoveryAction"]) {
    if (error[key] !== definition[key]) {
      issues.push(
        createIssue(
          CODE.INVALID_INPUT,
          key,
          "Error field does not match its approved definition.",
        ),
      );
    }
  }

  if (
    error.contractVersion !== KERNEL_ERROR_CONTRACT_VERSION ||
    error.mode !== KERNEL_ERROR_MODE
  ) {
    issues.push(
      createIssue(
        CODE.INVALID_CONTRACT_VERSION,
        "contractVersion",
        "Unsupported error contract version or mode.",
      ),
    );
  }

  for (const key of [
    "retryEnabled",
    "recoveryEnabled",
    "executionEnabled",
    "runtimeVerified",
    "originAuthenticated",
    "rawDataIncluded",
    "stackIncluded",
    "technicalAcceptanceGranted",
  ]) {
    if (error[key] !== false) {
      issues.push(
        createIssue(
          CODE.UNAUTHORIZED_ACTIVATION,
          key,
          "Restricted error capability must remain disabled.",
        ),
      );
    }
  }

  return createValidationResult(issues);
}

export function createKernelErrorDescriptor({
  code,
  source = SOURCE.ERRORS,
  sequence,
  context = createKernelErrorContext(),
} = {}) {
  if (!isKernelErrorCode(code)) {
    throw new KernelErrorContractError(
      invalid(
        CODE.INVALID_INPUT,
        "code",
        "Unsupported centralized error code.",
      ),
    );
  }

  assertValid(validateKernelErrorContext(context));

  const definition = KERNEL_ERROR_DEFINITIONS[code];

  const error = {
    id: createKernelErrorIdentifier({
      scopeSequence: context.scopeSequence,
      sequence,
    }),
    sequence,
    code,
    category: definition.category,
    severity: definition.severity,
    source,
    message: definition.message,
    context,
    recoveryAction: definition.recoveryAction,
    contractVersion: KERNEL_ERROR_CONTRACT_VERSION,
    mode: KERNEL_ERROR_MODE,
    retryEnabled: false,
    recoveryEnabled: false,
    executionEnabled: false,
    runtimeVerified: false,
    originAuthenticated: false,
    rawDataIncluded: false,
    stackIncluded: false,
    technicalAcceptanceGranted: false,
  };

  assertValid(validateKernelErrorDescriptor(error));

  return immutableData(error);
}

/* =========================================================
 * 17. SAFE KERNEL ERROR CLASS
 * ========================================================= */

export class KernelContractError extends Error {
  constructor(descriptor) {
    assertValid(validateKernelErrorDescriptor(descriptor));

    super(descriptor.message);

    this.name = "KernelContractError";
    this.code = descriptor.code;
    this.descriptor = immutableData(descriptor);
  }

  toJSON() {
    return this.descriptor;
  }
}

/**
 * The JavaScript Error instance may have a local stack.
 * Only its validated descriptor is safe for serialization.
 */
export function createKernelContractError(input) {
  return new KernelContractError(createKernelErrorDescriptor(input));
}

/* =========================================================
 * 18. ERROR NORMALIZATION
 *
 * Do not read:
 * - message
 * - stack
 * - cause
 * - request
 * - response
 * - headers
 * - config
 * - metadata
 * - arbitrary exception properties
 * ========================================================= */

export function normalizeKernelError(
  input,
  {
    source = SOURCE.UNKNOWN,
    sequence,
    context = createKernelErrorContext(),
  } = {},
) {
  const safeSource = isKernelErrorSource(source) ? source : SOURCE.UNKNOWN;

  const upstreamCode =
    typeof input === "string" ? input : readOwnData(input, "code");

  const code = mapKernelErrorCode(upstreamCode, safeSource);

  return createKernelErrorDescriptor({
    code,
    source: safeSource,
    sequence,
    context,
  });
}

/* =========================================================
 * 19. VALIDATION ISSUE NORMALIZATION
 * ========================================================= */

export function normalizeKernelValidationIssue(
  issue,
  {
    source = SOURCE.VALIDATION,
    sequence,
    context = createKernelErrorContext(),
  } = {},
) {
  return normalizeKernelError(issue, {
    source,
    sequence,
    context,
  });
}

export function normalizeKernelValidationReport(
  report,
  {
    source = SOURCE.VALIDATION,
    startSequence = 1,
    context = createKernelErrorContext(),
  } = {},
) {
  assertValid(validateKernelErrorContext(context));

  if (
    !isPositiveInteger(startSequence) ||
    startSequence > Number.MAX_SAFE_INTEGER - LIMITS.maximumErrors
  ) {
    throw new KernelErrorContractError(
      invalid(
        CODE.REVISION_LIMIT_EXCEEDED,
        "startSequence",
        "Error sequence range exceeds supported limits.",
      ),
    );
  }

  const valid = readOwnData(report, "valid");
  const rawIssues = readOwnData(report, "issues");
  const reportedIssueCount = readOwnData(report, "issueCount");

  if (
    valid === true &&
    Array.isArray(rawIssues) &&
    rawIssues.length === 0 &&
    (reportedIssueCount === undefined || reportedIssueCount === 0)
  ) {
    return immutableData({
      errors: [],
      errorCount: 0,
      sourceIssueCount: 0,
      truncated: false,
      sourceReportVerified: false,
      executionEnabled: false,
    });
  }

  const errors = [];

  const availableCount = Array.isArray(rawIssues) ? rawIssues.length : 0;

  const count = Math.min(availableCount, LIMITS.maximumErrors);

  for (let index = 0; index < count; index += 1) {
    const issue = readOwnData(rawIssues, String(index));

    errors.push(
      normalizeKernelValidationIssue(issue, {
        source,
        sequence: startSequence + index,
        context,
      }),
    );
  }

  if (errors.length === 0) {
    errors.push(
      normalizeKernelError(report, {
        source,
        sequence: startSequence,
        context,
      }),
    );
  }

  const sourceIssueCount = Math.max(
    availableCount,
    isNonNegativeInteger(reportedIssueCount) ? reportedIssueCount : 0,
    errors.length,
  );

  return immutableData({
    errors,
    errorCount: errors.length,
    sourceIssueCount,
    truncated:
      sourceIssueCount > errors.length ||
      readOwnData(report, "issuesTruncated") === true,
    sourceReportVerified: false,
    executionEnabled: false,
  });
}

/* =========================================================
 * 20. ERROR COLLECTION VALIDATION
 * ========================================================= */

export function validateKernelErrorCollection(errors) {
  if (!Array.isArray(errors)) {
    return invalid(
      CODE.INVALID_INPUT,
      "errors",
      "Errors must be supplied as an array.",
    );
  }

  if (errors.length > LIMITS.maximumErrors) {
    return invalid(
      CODE.RESOURCE_LIMIT_EXCEEDED,
      "errors",
      "Maximum error collection size exceeded.",
    );
  }

  const dataReport = validateData(errors, LIMITS.maximumReportBytes);

  if (!dataReport.valid) {
    return dataReport;
  }

  const issues = [];
  const identifiers = new Set();

  errors.forEach((error, index) => {
    const report = validateKernelErrorDescriptor(error);

    if (!report.valid) {
      issues.push(
        createIssue(
          CODE.INVALID_INPUT,
          `errors[${index}]`,
          "Invalid error descriptor in collection.",
        ),
      );

      return;
    }

    if (identifiers.has(error.id)) {
      issues.push(
        createIssue(
          CODE.DUPLICATE_REGISTRATION,
          `errors[${index}].id`,
          "Duplicate error identifier.",
        ),
      );
    }

    identifiers.add(error.id);
  });

  return createValidationResult(issues, {
    errorCount: errors.length,
  });
}

/* =========================================================
 * 21. ERROR STATISTICS
 * ========================================================= */

function buildStatistics(errors) {
  const bySeverity = Object.fromEntries(
    Object.values(SEVERITY).map((severity) => [severity, 0]),
  );

  const byCategory = Object.fromEntries(
    Object.values(CATEGORY).map((category) => [category, 0]),
  );

  const bySource = Object.fromEntries(
    Object.values(SOURCE).map((source) => [source, 0]),
  );

  const byCode = {};

  let highestSeverity = null;

  for (const error of errors) {
    bySeverity[error.severity] += 1;
    byCategory[error.category] += 1;
    bySource[error.source] += 1;

    byCode[error.code] = (byCode[error.code] ?? 0) + 1;

    if (
      highestSeverity === null ||
      KERNEL_ERROR_SEVERITY_PRIORITY[error.severity] >
        KERNEL_ERROR_SEVERITY_PRIORITY[highestSeverity]
    ) {
      highestSeverity = error.severity;
    }
  }

  return immutableData({
    totalErrors: errors.length,
    bySeverity,
    byCategory,
    bySource,
    byCode,
    highestSeverity,
    hasCriticalErrors: bySeverity.critical > 0,
    hasErrors: bySeverity.error > 0 || bySeverity.critical > 0,
    hasWarnings: bySeverity.warning > 0,
    runtimeVerified: false,
    executionEnabled: false,
  });
}

export function getKernelErrorStatistics(errors) {
  if (!validateKernelErrorCollection(errors).valid) {
    return null;
  }

  return buildStatistics(errors);
}

/* =========================================================
 * 22. STRUCTURED ERROR REPORTS
 * ========================================================= */

const REPORT_KEYS = Object.freeze([
  "id",
  "reportSequence",
  "revision",
  "context",
  "errors",
  "statistics",
  "sourceIssueCount",
  "truncated",
  "contractVersion",
  "mode",
  "executionEnabled",
  "recoveryEnabled",
  "retryEnabled",
  "persistenceEnabled",
  "externalReportingEnabled",
  "runtimeVerified",
  "technicalAcceptanceGranted",
]);

function createReportIdentifier(context, reportSequence) {
  return ["kernel-error-report", context.scopeSequence, reportSequence].join(
    ":",
  );
}

export function validateKernelErrorReport(report) {
  const dataReport = validateData(report, LIMITS.maximumReportBytes);

  if (!dataReport.valid) {
    return dataReport;
  }

  if (!hasExactKeys(report, REPORT_KEYS)) {
    return invalid(
      CODE.INVALID_INPUT,
      "report",
      "Error report contains unsupported fields.",
    );
  }

  const contextReport = validateKernelErrorContext(report.context);

  if (!contextReport.valid) {
    return contextReport;
  }

  const collectionReport = validateKernelErrorCollection(report.errors);

  if (!collectionReport.valid) {
    return collectionReport;
  }

  const issues = [];

  if (
    !isPositiveInteger(report.reportSequence) ||
    report.id !== createReportIdentifier(report.context, report.reportSequence)
  ) {
    issues.push(
      createIssue(
        CODE.INVALID_IDENTIFIER,
        "id",
        "Invalid deterministic error report identifier.",
      ),
    );
  }

  if (!kernelTypes.isKernelRevision(report.revision)) {
    issues.push(
      createIssue(
        CODE.STALE_REVISION,
        "revision",
        "Invalid error report revision.",
      ),
    );
  }

  let previousSequence = 0;

  for (const error of report.errors) {
    if (canonicalToken(error.context) !== canonicalToken(report.context)) {
      issues.push(
        createIssue(
          CODE.INVALID_CONTEXT,
          "errors",
          "Error report contains incompatible contexts.",
        ),
      );
    }

    if (error.sequence <= previousSequence) {
      issues.push(
        createIssue(
          CODE.INVALID_INPUT,
          "errors",
          "Error sequences must be strictly increasing.",
        ),
      );
    }

    previousSequence = error.sequence;
  }

  if (
    !isNonNegativeInteger(report.sourceIssueCount) ||
    report.sourceIssueCount < report.errors.length ||
    typeof report.truncated !== "boolean" ||
    (report.sourceIssueCount > report.errors.length &&
      report.truncated !== true)
  ) {
    issues.push(
      createIssue(
        CODE.INVALID_INPUT,
        "sourceIssueCount",
        "Invalid error report completeness information.",
      ),
    );
  }

  if (
    canonicalToken(report.statistics) !==
    canonicalToken(buildStatistics(report.errors))
  ) {
    issues.push(
      createIssue(
        CODE.INVALID_INPUT,
        "statistics",
        "Error statistics do not match the collection.",
      ),
    );
  }

  if (
    report.contractVersion !== KERNEL_ERROR_CONTRACT_VERSION ||
    report.mode !== KERNEL_ERROR_MODE
  ) {
    issues.push(
      createIssue(
        CODE.INVALID_CONTRACT_VERSION,
        "contractVersion",
        "Unsupported error report contract.",
      ),
    );
  }

  for (const key of [
    "executionEnabled",
    "recoveryEnabled",
    "retryEnabled",
    "persistenceEnabled",
    "externalReportingEnabled",
    "runtimeVerified",
    "technicalAcceptanceGranted",
  ]) {
    if (report[key] !== false) {
      issues.push(
        createIssue(
          CODE.UNAUTHORIZED_ACTIVATION,
          key,
          "Restricted error report capability is enabled.",
        ),
      );
    }
  }

  return createValidationResult(issues);
}

export function createKernelErrorReport({
  reportSequence,
  revision = 0,
  context = createKernelErrorContext(),
  errors = [],
  sourceIssueCount = errors.length,
  truncated = sourceIssueCount > errors.length,
} = {}) {
  assertValid(validateKernelErrorContext(context));

  assertValid(validateKernelErrorCollection(errors));

  const orderedErrors = [...errors].sort(
    (first, second) => first.sequence - second.sequence,
  );

  const report = {
    id: createReportIdentifier(context, reportSequence),
    reportSequence,
    revision,
    context,
    errors: orderedErrors,
    statistics: buildStatistics(orderedErrors),
    sourceIssueCount,
    truncated,
    contractVersion: KERNEL_ERROR_CONTRACT_VERSION,
    mode: KERNEL_ERROR_MODE,
    executionEnabled: false,
    recoveryEnabled: false,
    retryEnabled: false,
    persistenceEnabled: false,
    externalReportingEnabled: false,
    runtimeVerified: false,
    technicalAcceptanceGranted: false,
  };

  assertValid(validateKernelErrorReport(report));

  return immutableData(report);
}

/* =========================================================
 * 23. UPSTREAM REPORT ADAPTER
 * ========================================================= */

export function createKernelErrorReportFromValidation(
  upstreamReport,
  {
    reportSequence,
    source = SOURCE.VALIDATION,
    startSequence = 1,
    context = createKernelErrorContext(),
  } = {},
) {
  const normalized = normalizeKernelValidationReport(upstreamReport, {
    source,
    startSequence,
    context,
  });

  return createKernelErrorReport({
    reportSequence,
    context,
    errors: normalized.errors,
    sourceIssueCount: normalized.sourceIssueCount,
    truncated: normalized.truncated,
  });
}

/* =========================================================
 * 24. ERROR REPORT REVISION TOKENS
 *
 * Content comparison only.
 * No authentication or atomic commit authorization.
 * ========================================================= */

export function createKernelErrorRevisionToken(report) {
  assertValid(validateKernelErrorReport(report));

  const token = {
    reportId: report.id,
    revision: report.revision,
    contentToken: canonicalToken(report),
    authenticated: false,
    contractVersion: KERNEL_ERROR_CONTRACT_VERSION,
  };

  assertValid(validateData(token, LIMITS.maximumRevisionTokenBytes));

  return immutableData(token);
}

export function validateKernelErrorRevisionToken(token, report) {
  const reportValidation = validateKernelErrorReport(report);

  if (!reportValidation.valid) {
    return reportValidation;
  }

  const tokenValidation = validateData(token, LIMITS.maximumRevisionTokenBytes);

  if (!tokenValidation.valid) {
    return tokenValidation;
  }

  const expected = createKernelErrorRevisionToken(report);

  if (
    !hasExactKeys(token, Object.keys(expected)) ||
    canonicalToken(token) !== canonicalToken(expected)
  ) {
    return createValidationResult(
      [
        createIssue(
          CODE.STALE_REVISION,
          "token",
          "Error report content or revision has changed.",
        ),
      ],
      {
        stale: true,
        authenticated: false,
      },
    );
  }

  return createValidationResult([], {
    stale: false,
    authenticated: false,
  });
}

/* =========================================================
 * 25. DETACHED ERROR REPORT APPEND PROPOSALS
 * ========================================================= */

export function createKernelErrorAppendProposal({
  report,
  error,
  expectedToken,
} = {}) {
  assertValid(validateKernelErrorReport(report));

  assertValid(validateKernelErrorRevisionToken(expectedToken, report));

  assertValid(validateKernelErrorDescriptor(error));

  assertValid(
    validateKernelErrorContextCompatibility(report.context, error.context),
  );

  if (report.errors.length >= LIMITS.maximumErrors) {
    throw new KernelErrorContractError(
      invalid(
        CODE.RESOURCE_LIMIT_EXCEEDED,
        "errors",
        "Error report capacity has been reached.",
      ),
    );
  }

  if (
    report.revision === Number.MAX_SAFE_INTEGER ||
    report.sourceIssueCount === Number.MAX_SAFE_INTEGER
  ) {
    throw new KernelErrorContractError(
      invalid(
        CODE.REVISION_LIMIT_EXCEEDED,
        "revision",
        "Error report counter limit has been reached.",
      ),
    );
  }

  const lastError = report.errors.at(-1);

  if (
    report.errors.some((item) => item.id === error.id) ||
    (lastError && error.sequence <= lastError.sequence)
  ) {
    throw new KernelErrorContractError(
      invalid(
        CODE.DUPLICATE_REGISTRATION,
        "error.sequence",
        "Duplicate or non-increasing error sequence.",
      ),
    );
  }

  const proposedReport = createKernelErrorReport({
    reportSequence: report.reportSequence,
    revision: report.revision + 1,
    context: report.context,
    errors: [...report.errors, error],
    sourceIssueCount: report.sourceIssueCount + 1,
    truncated: report.truncated,
  });

  return immutableData({
    type: "kernel-error-append-proposal",
    reportId: report.id,
    expectedRevision: report.revision,
    proposedReport,
    committed: false,
    persisted: false,
    executionEnabled: false,
  });
}

/* =========================================================
 * 26. READ-ONLY ERROR REPORT SELECTORS
 * ========================================================= */

export function getKernelErrorById(report, errorId) {
  if (
    !isKernelErrorIdentifier(errorId) ||
    !validateKernelErrorReport(report).valid
  ) {
    return null;
  }

  const error = report.errors.find((item) => item.id === errorId);

  return error ? immutableData(error) : null;
}

function selectErrors(report, predicate) {
  if (!validateKernelErrorReport(report).valid) {
    return Object.freeze([]);
  }

  return immutableData(report.errors.filter(predicate));
}

export function getKernelErrorsByCode(report, code) {
  if (!isKernelErrorCode(code)) {
    return Object.freeze([]);
  }

  return selectErrors(report, (error) => error.code === code);
}

export function getKernelErrorsByCategory(report, category) {
  if (!isKernelErrorCategory(category)) {
    return Object.freeze([]);
  }

  return selectErrors(report, (error) => error.category === category);
}

export function getKernelErrorsBySeverity(report, severity) {
  if (!isKernelErrorSeverity(severity)) {
    return Object.freeze([]);
  }

  return selectErrors(report, (error) => error.severity === severity);
}

export function getKernelErrorsBySource(report, source) {
  if (!isKernelErrorSource(source)) {
    return Object.freeze([]);
  }

  return selectErrors(report, (error) => error.source === source);
}

export function getKernelCriticalErrors(report) {
  return getKernelErrorsBySeverity(report, SEVERITY.CRITICAL);
}

export function getKernelBlockingErrors(report) {
  return selectErrors(
    report,
    (error) =>
      error.severity === SEVERITY.ERROR || error.severity === SEVERITY.CRITICAL,
  );
}

export function getKernelHighestSeverity(report) {
  return validateKernelErrorReport(report).valid
    ? report.statistics.highestSeverity
    : null;
}

/* =========================================================
 * 27. RETRY RESTRICTIONS
 * ========================================================= */

export function createKernelErrorRetryPolicy(error) {
  assertValid(validateKernelErrorDescriptor(error));

  return immutableData({
    errorId: error.id,
    errorCode: error.code,
    maximumAttempts: 0,
    attemptsPerformed: 0,
    remainingAttempts: 0,
    retryDelayMs: null,
    nextRetryAt: null,
    retryable: false,
    automaticRetryEnabled: false,
    manualRetryEnabled: false,
    timerCreated: false,
    dispatchEnabled: false,
    executionEnabled: false,
    code: CODE.RETRY_BLOCKED,
  });
}

export function validateKernelErrorRetryPolicy(policy, error) {
  const errorReport = validateKernelErrorDescriptor(error);

  if (!errorReport.valid) {
    return errorReport;
  }

  const dataReport = validateData(policy, LIMITS.maximumDescriptorBytes);

  if (!dataReport.valid) {
    return dataReport;
  }

  const expected = createKernelErrorRetryPolicy(error);

  if (canonicalToken(policy) !== canonicalToken(expected)) {
    return invalid(
      CODE.UNAUTHORIZED_ACTIVATION,
      "retryPolicy",
      "Retry policy does not preserve execution restrictions.",
    );
  }

  return createValidationResult();
}

/* =========================================================
 * 28. RECOVERY DESCRIPTOR CONTRACT
 * ========================================================= */

export function createKernelErrorRecoveryDescriptor(error) {
  assertValid(validateKernelErrorDescriptor(error));

  return immutableData({
    errorId: error.id,
    errorCode: error.code,
    action: error.recoveryAction,
    status:
      error.recoveryAction === ACTION.NONE
        ? KERNEL_ERROR_RECOVERY_STATUS.NOT_APPLICABLE
        : KERNEL_ERROR_RECOVERY_STATUS.REVIEW_REQUIRED,
    context: error.context,
    reviewOnly: true,
    runtimeRecoverySupported: false,
    recoveryAuthorized: false,
    recoveryExecuted: false,
    automaticRetryEnabled: false,
    workspaceMutationEnabled: false,
    resourceAllocationEnabled: false,
    executionEnabled: false,
    retryPolicy: createKernelErrorRetryPolicy(error),
  });
}

export function validateKernelErrorRecoveryDescriptor(descriptor, error) {
  const errorReport = validateKernelErrorDescriptor(error);

  if (!errorReport.valid) {
    return errorReport;
  }

  const dataReport = validateData(descriptor, LIMITS.maximumDescriptorBytes);

  if (!dataReport.valid) {
    return dataReport;
  }

  const expected = createKernelErrorRecoveryDescriptor(error);

  if (canonicalToken(descriptor) !== canonicalToken(expected)) {
    return invalid(
      CODE.UNAUTHORIZED_ACTIVATION,
      "recovery",
      "Recovery descriptor violates contract restrictions.",
    );
  }

  return createValidationResult();
}

/* =========================================================
 * 29. REPORT-LEVEL RECOVERY REVIEW PLANS
 * ========================================================= */

export function createKernelErrorRecoveryPlan({ report, expectedToken } = {}) {
  assertValid(validateKernelErrorReport(report));

  assertValid(validateKernelErrorRevisionToken(expectedToken, report));

  const grouped = new Map();

  for (const error of report.errors) {
    if (error.recoveryAction === ACTION.NONE) {
      continue;
    }

    const existing = grouped.get(error.recoveryAction) ?? {
      action: error.recoveryAction,
      errorIds: [],
      highestSeverity: error.severity,
    };

    existing.errorIds.push(error.id);

    if (
      KERNEL_ERROR_SEVERITY_PRIORITY[error.severity] >
      KERNEL_ERROR_SEVERITY_PRIORITY[existing.highestSeverity]
    ) {
      existing.highestSeverity = error.severity;
    }

    grouped.set(error.recoveryAction, existing);
  }

  const allActions = [...grouped.values()].sort((first, second) => {
    const priorityDifference =
      KERNEL_ERROR_SEVERITY_PRIORITY[second.highestSeverity] -
      KERNEL_ERROR_SEVERITY_PRIORITY[first.highestSeverity];

    return priorityDifference || compareStrings(first.action, second.action);
  });

  const actions = allActions
    .slice(0, LIMITS.maximumRecoveryActions)
    .map((action, index) => ({
      ...action,
      sequence: index + 1,
      reviewOnly: true,
      executionEnabled: false,
    }));

  return immutableData({
    type: "kernel-error-recovery-review-plan",
    reportId: report.id,
    reportRevision: report.revision,
    actions,
    actionCount: actions.length,
    totalActionCount: allActions.length,
    truncated: allActions.length > actions.length || report.truncated,
    status: KERNEL_ERROR_RECOVERY_STATUS.BLOCKED,
    reviewOnly: true,
    recoveryAuthorized: false,
    recoveryExecuted: false,
    retryEnabled: false,
    executionEnabled: false,
    workspaceMutated: false,
    nativeResourcesAllocated: false,
  });
}

export function validateKernelErrorRecoveryPlan(plan, report, expectedToken) {
  const reportValidation = validateKernelErrorReport(report);

  if (!reportValidation.valid) {
    return reportValidation;
  }

  const tokenValidation = validateKernelErrorRevisionToken(
    expectedToken,
    report,
  );

  if (!tokenValidation.valid) {
    return tokenValidation;
  }

  const dataReport = validateData(plan, LIMITS.maximumReportBytes);

  if (!dataReport.valid) {
    return dataReport;
  }

  const expected = createKernelErrorRecoveryPlan({
    report,
    expectedToken,
  });

  if (canonicalToken(plan) !== canonicalToken(expected)) {
    return invalid(
      CODE.UNAUTHORIZED_ACTIVATION,
      "recoveryPlan",
      "Recovery plan does not match its review-only contract.",
    );
  }

  return createValidationResult();
}

/* =========================================================
 * 30. BLOCKED RECOVERY AND RETRY RESULTS
 * ========================================================= */

export function createBlockedKernelErrorRecoveryResult(error) {
  assertValid(validateKernelErrorDescriptor(error));

  return immutableData({
    errorId: error.id,
    status: "blocked",
    code: CODE.RECOVERY_BLOCKED,
    message: getKernelErrorMessage(CODE.RECOVERY_BLOCKED),
    recoveryExecuted: false,
    retryExecuted: false,
    workspaceMutated: false,
    nativeResourcesAllocated: false,
    executionEnabled: false,
    technicalAcceptanceGranted: false,
  });
}

export function createBlockedKernelErrorRetryResult(error) {
  assertValid(validateKernelErrorDescriptor(error));

  return immutableData({
    errorId: error.id,
    status: "blocked",
    code: CODE.RETRY_BLOCKED,
    message: getKernelErrorMessage(CODE.RETRY_BLOCKED),
    attemptsPerformed: 0,
    retryExecuted: false,
    timerCreated: false,
    dispatchEnabled: false,
    executionEnabled: false,
  });
}

/* =========================================================
 * 31. SAFE ERROR SERIALIZATION
 *
 * Only approved and validated descriptor fields are emitted.
 * ========================================================= */

export function serializeKernelError(error) {
  assertValid(validateKernelErrorDescriptor(error));

  return JSON.stringify(error, null, 2);
}

export function serializeKernelErrorReport(report) {
  assertValid(validateKernelErrorReport(report));

  return JSON.stringify(report, null, 2);
}

/**
 * Normalize first when the supplied value is an arbitrary
 * exception or upstream validation issue.
 */
export function serializeNormalizedKernelError(input, options) {
  return serializeKernelError(normalizeKernelError(input, options));
}

/* =========================================================
 * 32. SAFE FACTORY WRAPPERS
 * ========================================================= */

function tryCreate(factory, input) {
  try {
    return immutableData({
      ok: true,
      value: factory(input),
      issues: [],
      executionEnabled: false,
    });
  } catch (error) {
    const report =
      error instanceof KernelErrorContractError ? error.report : null;

    return immutableData({
      ok: false,
      value: null,
      issues: report?.issues ?? [
        createIssue(
          CODE.INVALID_INPUT,
          "input",
          "Unable to create the error contract.",
        ),
      ],
      executionEnabled: false,
    });
  }
}

export function tryCreateKernelErrorContext(input) {
  return tryCreate(createKernelErrorContext, input);
}

export function tryCreateKernelErrorDescriptor(input) {
  return tryCreate(createKernelErrorDescriptor, input);
}

export function tryCreateKernelErrorReport(input) {
  return tryCreate(createKernelErrorReport, input);
}

export function tryCreateKernelErrorRecoveryPlan(input) {
  return tryCreate(createKernelErrorRecoveryPlan, input);
}

export function tryCreateKernelErrorAppendProposal(input) {
  return tryCreate(createKernelErrorAppendProposal, input);
}

/* =========================================================
 * 33. EXECUTION AND CAPABILITY SELECTORS
 * ========================================================= */

export function isKernelErrorRecoveryEnabled() {
  return false;
}

export function isKernelErrorRetryEnabled() {
  return false;
}

export function isKernelErrorExecutionEnabled() {
  return false;
}

export function isKernelErrorTechnicalAcceptanceGranted() {
  return false;
}

export function getKernelErrorRestrictions() {
  return KERNEL_ERROR_RESTRICTIONS;
}

export function getKernelErrorLimits() {
  return KERNEL_ERROR_LIMITS;
}

export function getKernelErrorExecutionStatus() {
  return immutableData({
    mode: KERNEL_ERROR_MODE,
    errorNormalizationSupported: true,
    structuralValidationSupported: true,
    recoveryPlanningSupported: true,
    recoveryExecutionEnabled: false,
    automaticRetryEnabled: false,
    manualRetryEnabled: false,
    externalReportingEnabled: false,
    persistenceEnabled: false,
    executionEnabled: false,
    runtimeVerified: false,
    technicalAcceptanceGranted: false,
  });
}

/* =========================================================
 * 34. UPSTREAM MODULE INSPECTION
 * ========================================================= */

const UPSTREAM_MODULES = Object.freeze({
  cadKernelConfig: kernelConfig,
  cadKernelConstants: kernelConstants,
  cadKernelUtils: kernelUtils,
  kernelTypes,
  kernelValidation,
  kernelRegistry,
  kernelCapabilities,
  kernelLifecycle,
  kernelSession,
  kernelResources,
});

const REQUIRED_TYPE_EXPORTS = Object.freeze([
  "isKernelRevision",
  "isKernelOperationType",
  "validateKernelSerializableData",
  "validateKernelCoordinates",
]);

export function inspectKernelErrorDependencies() {
  const modules = Object.entries(UPSTREAM_MODULES).map(([name, module]) => ({
    name,
    imported: true,
    exportCount: Object.keys(module).length,
    exports: Object.keys(module).sort(compareStrings),
    semanticCompatibilityVerified: false,
    runtimeVerified: false,
  }));

  const missingRequiredExports = REQUIRED_TYPE_EXPORTS.filter(
    (name) => typeof kernelTypes[name] !== "function",
  );

  return immutableData({
    modules,
    moduleCount: modules.length,
    requiredTypeExports: REQUIRED_TYPE_EXPORTS,
    missingRequiredExports,
    requiredExportsAvailable: missingRequiredExports.length === 0,
    semanticCompatibilityVerified: false,
    integrationVerified: false,
    executionEnabled: false,
  });
}

/* =========================================================
 * 35. UPSTREAM ERROR CODE COVERAGE
 * ========================================================= */

const UPSTREAM_CODE_EXPORTS = Object.freeze([
  {
    source: SOURCE.TYPES,
    exportName: "KERNEL_VALIDATION_CODE",
  },
  {
    source: SOURCE.VALIDATION,
    exportName: "KERNEL_VALIDATION_CODE",
  },
  {
    source: SOURCE.REGISTRY,
    exportName: "KERNEL_REGISTRY_VALIDATION_CODE",
  },
  {
    source: SOURCE.CAPABILITIES,
    exportName: "KERNEL_CAPABILITY_VALIDATION_CODE",
  },
  {
    source: SOURCE.LIFECYCLE,
    exportName: "KERNEL_LIFECYCLE_VALIDATION_CODE",
  },
  {
    source: SOURCE.SESSION,
    exportName: "KERNEL_SESSION_VALIDATION_CODE",
  },
  {
    source: SOURCE.RESOURCES,
    exportName: "KERNEL_RESOURCE_VALIDATION_CODE",
  },
]);

export function inspectKernelErrorCodeCoverage() {
  const modules = [];

  for (const entry of UPSTREAM_CODE_EXPORTS) {
    const module = UPSTREAM_MODULES[entry.source];

    const exportedCodes = readOwnData(module, entry.exportName);

    if (!isPlainObject(exportedCodes)) {
      modules.push({
        source: entry.source,
        exportName: entry.exportName,
        available: false,
        totalCodes: 0,
        mappedCodes: 0,
        unmappedCount: 0,
        unmappedCodes: [],
        coverageVerified: false,
      });

      continue;
    }

    const codes = [
      ...new Set(
        Object.values(exportedCodes).filter(
          (code) => typeof code === "string" && code !== "OK",
        ),
      ),
    ];

    const unmapped = codes.filter(
      (code) =>
        mapKernelErrorCode(code, entry.source) === CODE.UNKNOWN_ERROR &&
        code !== CODE.UNKNOWN_ERROR,
    );

    modules.push({
      source: entry.source,
      exportName: entry.exportName,
      available: true,
      totalCodes: codes.length,
      mappedCodes: codes.length - unmapped.length,
      unmappedCount: unmapped.length,
      unmappedCodes: unmapped
        .filter((code) => /^[A-Z][A-Z0-9_]{0,127}$/.test(code))
        .sort(compareStrings),
      coverageVerified: false,
    });
  }

  return immutableData({
    modules,
    inspectedModuleCount: modules.length,
    availableModuleCount: modules.filter((module) => module.available).length,
    totalUnmappedCodes: modules.reduce(
      (total, module) => total + module.unmappedCount,
      0,
    ),
    structuralCoverageComplete: modules.every(
      (module) => module.available && module.unmappedCount === 0,
    ),
    semanticCoverageVerified: false,
    executionEnabled: false,
  });
}

/* =========================================================
 * 36. ERROR DEFINITION VALIDATION
 * ========================================================= */

export function validateKernelErrorDefinitions() {
  const issues = [];

  const declaredCodes = Object.values(CODE);
  const definitionCodes = Object.keys(KERNEL_ERROR_DEFINITIONS);

  if (new Set(declaredCodes).size !== declaredCodes.length) {
    issues.push(
      createIssue(
        CODE.DUPLICATE_REGISTRATION,
        "codes",
        "Duplicate centralized error codes were detected.",
      ),
    );
  }

  for (const code of declaredCodes) {
    const definition = getKernelErrorDefinition(code);

    if (!definition) {
      issues.push(
        createIssue(
          CODE.INVALID_CONFIGURATION,
          "definitions",
          "An error code is missing its definition.",
        ),
      );

      continue;
    }

    if (
      !isKernelErrorCategory(definition.category) ||
      !isKernelErrorSeverity(definition.severity) ||
      !Object.values(ACTION).includes(definition.recoveryAction) ||
      typeof definition.message !== "string" ||
      definition.message.length === 0 ||
      definition.retryEnabled !== false ||
      definition.recoveryExecutionEnabled !== false
    ) {
      issues.push(
        createIssue(
          CODE.INVALID_CONFIGURATION,
          "definitions",
          "An error definition violates its contract.",
        ),
      );
    }
  }

  if (declaredCodes.length !== definitionCodes.length) {
    issues.push(
      createIssue(
        CODE.INVALID_CONFIGURATION,
        "definitions",
        "Error code and definition counts differ.",
      ),
    );
  }

  const aliasGroups = [
    KERNEL_ERROR_CODE_ALIASES,
    ...Object.values(KERNEL_ERROR_SOURCE_ALIASES),
  ];

  for (const aliases of aliasGroups) {
    for (const target of Object.values(aliases)) {
      if (!isKernelErrorCode(target)) {
        issues.push(
          createIssue(
            CODE.INVALID_CONFIGURATION,
            "aliases",
            "An error alias has an unsupported target.",
          ),
        );
      }
    }
  }

  return createValidationResult(issues, {
    declaredCodeCount: declaredCodes.length,
    definitionCount: definitionCodes.length,
  });
}

/* =========================================================
 * 37. INTEGRATION COMPATIBILITY
 * ========================================================= */

export function validateKernelErrorsCompatibility() {
  const issues = [];

  const dependencies = inspectKernelErrorDependencies();

  const coverage = inspectKernelErrorCodeCoverage();

  const definitions = validateKernelErrorDefinitions();

  if (!definitions.valid) {
    issues.push(...definitions.issues);
  }

  if (!dependencies.requiredExportsAvailable) {
    issues.push(
      createIssue(
        CODE.INTEGRATION_UNVERIFIED,
        "dependencies",
        "Required upstream exports are unavailable.",
      ),
    );
  }

  if (kernelTypes.KERNEL_CONTRACT_VERSION !== KERNEL_ERROR_CONTRACT_VERSION) {
    issues.push(
      createIssue(
        CODE.INVALID_CONTRACT_VERSION,
        "kernelTypes",
        "The upstream kernel contract version differs.",
      ),
    );
  }

  if (
    canonicalToken(kernelTypes.KERNEL_TYPE_COORDINATES ?? null) !==
    canonicalToken(KERNEL_ERROR_COORDINATES)
  ) {
    issues.push(
      createIssue(
        CODE.INVALID_COORDINATES,
        "kernelTypes",
        "Upstream coordinate conventions differ.",
      ),
    );
  }

  if (!coverage.structuralCoverageComplete) {
    issues.push(
      createIssue(
        CODE.INTEGRATION_UNVERIFIED,
        "codeCoverage",
        "Upstream error code mapping is incomplete or unverified.",
      ),
    );
  }

  if (
    Object.values(KERNEL_ERROR_RESTRICTIONS).some(
      (enabled) => enabled !== false,
    )
  ) {
    issues.push(
      createIssue(
        CODE.UNAUTHORIZED_ACTIVATION,
        "restrictions",
        "A restricted kernel capability is enabled.",
      ),
    );
  }

  /*
   * Mandatory acceptance gate.
   * Structural checks never grant runtime authorization.
   */
  issues.push(
    createIssue(
      CODE.INTEGRATION_UNVERIFIED,
      "integration",
      "Repository-level semantic compatibility remains unverified.",
    ),
  );

  return createValidationResult(issues, {
    requiredExportsAvailable: dependencies.requiredExportsAvailable,
    structuralCodeCoverageComplete: coverage.structuralCoverageComplete,
    integrationVerified: false,
    runtimeVerified: false,
    technicalAcceptanceGranted: false,
  });
}

/* =========================================================
 * 38. SELF-CHECK FIXTURES
 * ========================================================= */

function createSelfCheckFixture() {
  const context = createKernelErrorContext({
    scopeSequence: 1,
    requestSequence: 10,
    operationType: "kernel.extrude",
    workspaceRevision: 1,
    registryRevision: 1,
    capabilityRevision: 1,
    lifecycleRevision: 1,
    sessionRevision: 1,
    resourceRevision: 1,
  });

  const first = createKernelErrorDescriptor({
    code: CODE.INVALID_PAYLOAD,
    source: SOURCE.VALIDATION,
    sequence: 1,
    context,
  });

  const second = createKernelErrorDescriptor({
    code: CODE.CAPABILITY_UNAUTHORIZED,
    source: SOURCE.CAPABILITIES,
    sequence: 2,
    context,
  });

  const third = createKernelErrorDescriptor({
    code: CODE.STALE_REVISION,
    source: SOURCE.RESOURCES,
    sequence: 3,
    context,
  });

  const report = createKernelErrorReport({
    reportSequence: 1,
    context,
    errors: [third, first, second],
  });

  return {
    context,
    first,
    second,
    third,
    report,
    token: createKernelErrorRevisionToken(report),
  };
}

/* =========================================================
 * 39. CONTRACT SELF-CHECKS
 * ========================================================= */

export function runKernelErrorsSelfChecks() {
  const checks = [];

  function check(id, description, callback) {
    try {
      const passed = callback() === true;

      checks.push({
        id,
        description,
        passed,
        error: passed ? null : "Assertion failed.",
      });
    } catch {
      checks.push({
        id,
        description,
        passed: false,
        error: "Self-check raised an exception.",
      });
    }
  }

  function rejects(callback) {
    try {
      callback();
      return false;
    } catch (error) {
      return error instanceof KernelErrorContractError;
    }
  }

  let fixture;

  try {
    fixture = createSelfCheckFixture();
  } catch {
    return immutableData({
      totalChecks: 1,
      passedChecks: 0,
      failedChecks: 1,
      passed: false,
      checks: [
        {
          id: "KE-000",
          description: "Create error contract fixture.",
          passed: false,
          error: "Unable to initialize contract fixture.",
        },
      ],
      executionEnabled: false,
      technicalAcceptanceGranted: false,
    });
  }

  const { context, first, third, report, token } = fixture;

  check(
    "KE-001",
    "Valid error definition catalog.",
    () => validateKernelErrorDefinitions().valid,
  );

  check(
    "KE-002",
    "Valid error context.",
    () => validateKernelErrorContext(context).valid,
  );

  check(
    "KE-003",
    "Valid error descriptor.",
    () => validateKernelErrorDescriptor(first).valid,
  );

  check(
    "KE-004",
    "Immutable error descriptor.",
    () =>
      Object.isFrozen(first) &&
      Object.isFrozen(first.context) &&
      Object.isFrozen(first.context.coordinates),
  );

  check(
    "KE-005",
    "Deterministic error identifier.",
    () =>
      createKernelErrorIdentifier({
        scopeSequence: 1,
        sequence: 1,
      }) === first.id,
  );

  check(
    "KE-006",
    "Reject unsupported error codes.",
    () => !isKernelErrorCode("UNSUPPORTED_UNKNOWN_CODE"),
  );

  check(
    "KE-007",
    "Unknown code normalization.",
    () => mapKernelErrorCode("unrecognized") === CODE.UNKNOWN_ERROR,
  );

  check(
    "KE-008",
    "Generic upstream code mapping.",
    () => mapKernelErrorCode("INVALID_RADIUS") === CODE.INVALID_PAYLOAD,
  );

  check(
    "KE-009",
    "Source-specific session mapping.",
    () =>
      mapKernelErrorCode("STALE_REVISION", SOURCE.SESSION) ===
      CODE.SESSION_STALE,
  );

  check(
    "KE-010",
    "Source-specific registry mapping.",
    () =>
      mapKernelErrorCode("INVALID_SNAPSHOT", SOURCE.REGISTRY) ===
      CODE.REGISTRY_INVALID,
  );

  check(
    "KE-011",
    "Resource ownership mapping.",
    () =>
      mapKernelErrorCode("OWNERSHIP_MISMATCH") ===
      CODE.RESOURCE_OWNERSHIP_MISMATCH,
  );

  check(
    "KE-012",
    "Dependency cycle mapping.",
    () => mapKernelErrorCode("CYCLIC_DEPENDENCY") === CODE.DEPENDENCY_CYCLE,
  );

  check("KE-013", "Sensitive exception message excluded.", () => {
    const normalized = normalizeKernelError(
      {
        code: "INVALID_INPUT",
        message: "password=example-secret",
        stack: "private-stack",
        token: "private-token",
      },
      {
        sequence: 4,
        context,
      },
    );

    const serialized = serializeKernelError(normalized);

    return (
      !serialized.includes("example-secret") &&
      !serialized.includes("private-stack") &&
      !serialized.includes("private-token")
    );
  });

  check("KE-014", "Unknown string input is not retained.", () => {
    const normalized = normalizeKernelError("private-connection-string", {
      sequence: 4,
      context,
    });

    return (
      normalized.code === CODE.UNKNOWN_ERROR &&
      !serializeKernelError(normalized).includes("private-connection-string")
    );
  });

  check("KE-015", "Exception message getter not invoked.", () => {
    let accessed = false;

    const input = {
      code: "INVALID_INPUT",
      get message() {
        accessed = true;
        return "private-message";
      },
    };

    normalizeKernelError(input, {
      sequence: 4,
      context,
    });

    return accessed === false;
  });

  check("KE-016", "Error code getter not invoked.", () => {
    let accessed = false;

    const input = {
      get code() {
        accessed = true;
        return "INVALID_INPUT";
      },
    };

    const normalized = normalizeKernelError(input, {
      sequence: 4,
      context,
    });

    return accessed === false && normalized.code === CODE.UNKNOWN_ERROR;
  });

  check(
    "KE-017",
    "Reject custom error messages.",
    () =>
      !validateKernelErrorDescriptor({
        ...first,
        message: "arbitrary-message",
      }).valid,
  );

  check(
    "KE-018",
    "Reject raw stack fields.",
    () =>
      !validateKernelErrorDescriptor({
        ...first,
        stack: "private-stack",
      }).valid,
  );

  check(
    "KE-019",
    "Reject arbitrary context metadata.",
    () =>
      !validateKernelErrorContext({
        ...context,
        metadata: {
          password: "private-password",
        },
      }).valid,
  );

  check(
    "KE-020",
    "Reject invalid coordinate conventions.",
    () =>
      !validateKernelErrorContext({
        ...context,
        coordinates: {
          ...context.coordinates,
          upAxis: "Z",
        },
      }).valid,
  );

  check(
    "KE-021",
    "Reject invalid context revisions.",
    () =>
      !validateKernelErrorContext({
        ...context,
        sessionRevision: -1,
      }).valid,
  );

  check(
    "KE-022",
    "Reject context authorization.",
    () =>
      !validateKernelErrorContext({
        ...context,
        authorizationVerified: true,
      }).valid,
  );

  check(
    "KE-023",
    "Reject error execution activation.",
    () =>
      !validateKernelErrorDescriptor({
        ...first,
        executionEnabled: true,
      }).valid,
  );

  check(
    "KE-024",
    "Reject error retry activation.",
    () =>
      !validateKernelErrorDescriptor({
        ...first,
        retryEnabled: true,
      }).valid,
  );

  check(
    "KE-025",
    "Reject recovery activation.",
    () =>
      !validateKernelErrorDescriptor({
        ...first,
        recoveryEnabled: true,
      }).valid,
  );

  check(
    "KE-026",
    "Reject duplicate error identifiers.",
    () => !validateKernelErrorCollection([first, first]).valid,
  );

  check(
    "KE-027",
    "Reject oversized collections.",
    () =>
      !validateKernelErrorCollection(
        Array(LIMITS.maximumErrors + 1).fill(first),
      ).valid,
  );

  check(
    "KE-028",
    "Valid structured error report.",
    () => validateKernelErrorReport(report).valid,
  );

  check(
    "KE-029",
    "Deterministic error report ordering.",
    () => report.errors.map((error) => error.sequence).join(",") === "1,2,3",
  );

  check(
    "KE-030",
    "Correct severity statistics.",
    () =>
      report.statistics.bySeverity.critical === 1 &&
      report.statistics.bySeverity.error === 1 &&
      report.statistics.bySeverity.warning === 1,
  );

  check(
    "KE-031",
    "Correct highest severity.",
    () => getKernelHighestSeverity(report) === SEVERITY.CRITICAL,
  );

  check(
    "KE-032",
    "Reject altered report statistics.",
    () =>
      !validateKernelErrorReport({
        ...report,
        statistics: {
          ...report.statistics,
          totalErrors: 999,
        },
      }).valid,
  );

  check(
    "KE-033",
    "Valid error report revision token.",
    () => validateKernelErrorRevisionToken(token, report).valid,
  );

  check(
    "KE-034",
    "Reject stale report revision.",
    () =>
      !validateKernelErrorRevisionToken(token, {
        ...report,
        revision: report.revision + 1,
      }).valid,
  );

  check(
    "KE-035",
    "Reject stale declared context.",
    () =>
      !validateKernelErrorContextCompatibility(context, {
        ...context,
        sessionRevision: 2,
      }).valid,
  );

  check(
    "KE-036",
    "Read-only error selectors.",
    () =>
      Object.isFrozen(getKernelErrorById(report, first.id)) &&
      Object.isFrozen(getKernelCriticalErrors(report)),
  );

  check(
    "KE-037",
    "Correct blocking error selection.",
    () => getKernelBlockingErrors(report).length === 2,
  );

  check(
    "KE-038",
    "Correct source selection.",
    () => getKernelErrorsBySource(report, SOURCE.RESOURCES).length === 1,
  );

  check(
    "KE-039",
    "Correct error code selection.",
    () => getKernelErrorsByCode(report, CODE.INVALID_PAYLOAD).length === 1,
  );

  check("KE-040", "Valid retry restriction policy.", () => {
    const policy = createKernelErrorRetryPolicy(first);

    return (
      validateKernelErrorRetryPolicy(policy, first).valid &&
      policy.maximumAttempts === 0 &&
      policy.retryable === false
    );
  });

  check("KE-041", "Reject modified retry policy.", () => {
    const policy = createKernelErrorRetryPolicy(first);

    return !validateKernelErrorRetryPolicy(
      {
        ...policy,
        maximumAttempts: 1,
      },
      first,
    ).valid;
  });

  check("KE-042", "Valid review-only recovery descriptor.", () => {
    const recovery = createKernelErrorRecoveryDescriptor(first);

    return (
      validateKernelErrorRecoveryDescriptor(recovery, first).valid &&
      recovery.reviewOnly === true &&
      recovery.recoveryAuthorized === false
    );
  });

  check("KE-043", "Reject unauthorized recovery.", () => {
    const recovery = createKernelErrorRecoveryDescriptor(first);

    return !validateKernelErrorRecoveryDescriptor(
      {
        ...recovery,
        recoveryAuthorized: true,
      },
      first,
    ).valid;
  });

  check("KE-044", "Recovery review plan prioritization.", () => {
    const plan = createKernelErrorRecoveryPlan({
      report,
      expectedToken: token,
    });

    return (
      plan.actions[0].highestSeverity === SEVERITY.CRITICAL &&
      plan.executionEnabled === false &&
      plan.recoveryExecuted === false
    );
  });

  check("KE-045", "Valid recovery review plan.", () => {
    const plan = createKernelErrorRecoveryPlan({
      report,
      expectedToken: token,
    });

    return validateKernelErrorRecoveryPlan(plan, report, token).valid;
  });

  check("KE-046", "Reject modified recovery plan.", () => {
    const plan = createKernelErrorRecoveryPlan({
      report,
      expectedToken: token,
    });

    return !validateKernelErrorRecoveryPlan(
      {
        ...plan,
        executionEnabled: true,
      },
      report,
      token,
    ).valid;
  });

  check(
    "KE-047",
    "Blocked recovery result.",
    () =>
      createBlockedKernelErrorRecoveryResult(first).recoveryExecuted === false,
  );

  check(
    "KE-048",
    "Blocked retry result.",
    () => createBlockedKernelErrorRetryResult(first).attemptsPerformed === 0,
  );

  check("KE-049", "Normalize upstream validation report.", () => {
    const normalized = normalizeKernelValidationReport(
      {
        valid: false,
        issues: [
          {
            code: "INVALID_RADIUS",
            message: "private-input",
          },
          {
            code: "STALE_REVISION",
          },
        ],
      },
      {
        context,
        startSequence: 4,
      },
    );

    return (
      normalized.errorCount === 2 &&
      normalized.errors[0].code === CODE.INVALID_PAYLOAD &&
      normalized.errors[1].code === CODE.STALE_REVISION
    );
  });

  check(
    "KE-050",
    "Successful report produces no errors.",
    () =>
      normalizeKernelValidationReport({
        valid: true,
        issueCount: 0,
        issues: [],
      }).errorCount === 0,
  );

  check("KE-051", "Preserve upstream truncation information.", () => {
    const normalized = normalizeKernelValidationReport({
      valid: false,
      issueCount: 500,
      issues: [
        {
          code: "INVALID_INPUT",
        },
      ],
      issuesTruncated: true,
    });

    return normalized.truncated === true && normalized.sourceIssueCount === 500;
  });

  check("KE-052", "Create detached append proposal.", () => {
    const error = createKernelErrorDescriptor({
      code: CODE.REQUEST_TIMEOUT,
      sequence: 4,
      context,
    });

    const proposal = createKernelErrorAppendProposal({
      report,
      error,
      expectedToken: token,
    });

    return (
      proposal.proposedReport.errors.length === 4 &&
      report.errors.length === 3 &&
      proposal.committed === false
    );
  });

  check("KE-053", "Reject duplicate append proposal.", () =>
    rejects(() =>
      createKernelErrorAppendProposal({
        report,
        error: third,
        expectedToken: token,
      }),
    ),
  );

  check("KE-054", "Reject stale append token.", () =>
    rejects(() =>
      createKernelErrorAppendProposal({
        report,
        error: createKernelErrorDescriptor({
          code: CODE.REQUEST_TIMEOUT,
          sequence: 4,
          context,
        }),
        expectedToken: {
          ...token,
          revision: 999,
        },
      }),
    ),
  );

  check("KE-055", "Safe structured report serialization.", () => {
    const serialized = serializeKernelErrorReport(report);

    return (
      JSON.parse(serialized).errors.length === 3 &&
      !serialized.includes('"stack":') &&
      !serialized.includes('"password":')
    );
  });

  check(
    "KE-056",
    "Reject report persistence activation.",
    () =>
      !validateKernelErrorReport({
        ...report,
        persistenceEnabled: true,
      }).valid,
  );

  check(
    "KE-057",
    "Reject external reporting activation.",
    () =>
      !validateKernelErrorReport({
        ...report,
        externalReportingEnabled: true,
      }).valid,
  );

  check(
    "KE-058",
    "Safe factory rejection.",
    () =>
      tryCreateKernelErrorDescriptor({
        code: "invalid",
        sequence: 1,
      }).ok === false,
  );

  check("KE-059", "All execution restrictions remain disabled.", () =>
    Object.values(KERNEL_ERROR_RESTRICTIONS).every(
      (enabled) => enabled === false,
    ),
  );

  check(
    "KE-060",
    "Technical acceptance remains blocked.",
    () =>
      !isKernelErrorTechnicalAcceptanceGranted() &&
      !validateKernelErrorsCompatibility().valid,
  );

  const passedChecks = checks.filter((item) => item.passed).length;

  return immutableData({
    totalChecks: checks.length,
    passedChecks,
    failedChecks: checks.length - passedChecks,
    passed: passedChecks === checks.length,
    checks,
    mode: KERNEL_ERROR_MODE,
    executionEnabled: false,
    recoveryExecuted: false,
    retryExecuted: false,
    runtimeVerified: false,
    technicalAcceptanceGranted: false,
  });
}

/* =========================================================
 * 40. INTEGRATION DIAGNOSTICS
 * ========================================================= */

export function createKernelErrorsDiagnostics({
  includeSelfChecks = false,
} = {}) {
  return immutableData({
    module: "kernelErrors",
    version: KERNEL_ERRORS_VERSION,
    phase: KERNEL_ERRORS_PHASE,
    contractVersion: KERNEL_ERROR_CONTRACT_VERSION,
    mode: KERNEL_ERROR_MODE,

    coordinates: KERNEL_ERROR_COORDINATES,

    limits: KERNEL_ERROR_LIMITS,

    errorCodeCount: getKernelErrorCodes().length,

    categories: Object.values(CATEGORY),

    severityLevels: Object.values(SEVERITY),

    sources: Object.values(SOURCE),

    restrictions: KERNEL_ERROR_RESTRICTIONS,

    definitions: validateKernelErrorDefinitions(),

    dependencies: inspectKernelErrorDependencies(),

    codeCoverage: inspectKernelErrorCodeCoverage(),

    compatibility: validateKernelErrorsCompatibility(),

    selfChecks: includeSelfChecks ? runKernelErrorsSelfChecks() : null,

    sensitiveDataProtection: {
      approvedMessageCatalog: true,
      rawExceptionMessagesRetained: false,
      rawExceptionStacksRetained: false,
      rawRequestPayloadsRetained: false,
      arbitraryMetadataRetained: false,
      rawWorkspaceIdentifiersRetained: false,
      rawSessionIdentifiersRetained: false,
      credentialsIntentionallyRetained: false,
      externalReportingEnabled: false,
      persistenceEnabled: false,
      hostileProxyIsolationVerified: false,
      privacyAuditVerified: false,
    },

    previousPhaseGates: {
      phase3DeferredSteps: 5,
      phase3DeferredStepsResolved: false,
      phase4TechnicalAcceptanceGranted: false,
      phase4ExactCadFeasibilityVerified: false,
      phase5IntegrationVerified: false,
      phase5TechnicalAcceptanceGranted: false,
      phase6RuntimeExecutionAuthorized: false,
    },

    implementationStatus: {
      centralizedErrorCatalogImplemented: true,
      errorClassificationImplemented: true,
      errorNormalizationImplemented: true,
      sourceSpecificMappingImplemented: true,
      errorContextImplemented: true,
      immutableErrorDescriptorsImplemented: true,
      boundedCollectionsImplemented: true,
      structuredReportsImplemented: true,
      revisionProtectionImplemented: true,
      recoveryReviewContractsImplemented: true,
      retryRestrictionsImplemented: true,
      safeSerializationImplemented: true,
      runtimeRecoveryImplemented: false,
      automaticRetryImplemented: false,
      externalReportingImplemented: false,
      upstreamIntegrationVerified: false,
    },

    assumptions: [
      "Upstream kernel type validators retain their previously declared contracts.",
      "Upstream error code export names require repository verification.",
      "Source-specific mappings are provisional until semantic review.",
      "Numeric correlation sequences are assigned by the caller.",
      "Error identifiers are unique only within their declared sequence scope.",
      "Revision tokens provide content comparison, not authentication.",
      "Approved messages intentionally omit raw exception details.",
      "Numeric correlation values are not verified runtime identities.",
      "Descriptor validation is not a hostile JavaScript object sandbox.",
      "Static imports require successful repository-level module resolution.",
      "No structural validation result authorizes recovery or execution.",
    ],

    executionEnabled: false,
    recoveryExecuted: false,
    retryExecuted: false,
    workspaceMutated: false,
    nativeResourcesAllocated: false,
    runtimeVerified: false,
    technicalAcceptanceGranted: false,
  });
}

export function getKernelErrorsFailedChecks(
  report = runKernelErrorsSelfChecks(),
) {
  return immutableData(
    (report.checks ?? []).filter((check) => check.passed !== true),
  );
}

/* =========================================================
 * 41. CENTRALIZED ERROR CONFIGURATION
 * ========================================================= */

export const KERNEL_ERRORS = deepFreeze({
  version: KERNEL_ERRORS_VERSION,
  phase: KERNEL_ERRORS_PHASE,
  contractVersion: KERNEL_ERROR_CONTRACT_VERSION,
  mode: KERNEL_ERROR_MODE,
  coordinates: KERNEL_ERROR_COORDINATES,
  limits: KERNEL_ERROR_LIMITS,
  codes: KERNEL_ERROR_CODE,
  categories: KERNEL_ERROR_CATEGORY,
  severities: KERNEL_ERROR_SEVERITY,
  severityPriority: KERNEL_ERROR_SEVERITY_PRIORITY,
  sources: KERNEL_ERROR_SOURCE,
  definitions: KERNEL_ERROR_DEFINITIONS,
  aliases: KERNEL_ERROR_CODE_ALIASES,
  sourceAliases: KERNEL_ERROR_SOURCE_ALIASES,
  recoveryActions: KERNEL_ERROR_RECOVERY_ACTION,
  recoveryStatuses: KERNEL_ERROR_RECOVERY_STATUS,
  restrictions: KERNEL_ERROR_RESTRICTIONS,
});

/* =========================================================
 * 42. CENTRALIZED ERROR SERVICE
 * ========================================================= */

export const kernelErrorsService = Object.freeze({
  version: KERNEL_ERRORS_VERSION,
  phase: KERNEL_ERRORS_PHASE,
  mode: KERNEL_ERROR_MODE,

  createIdentifier: createKernelErrorIdentifier,

  createContext: createKernelErrorContext,
  validateContext: validateKernelErrorContext,
  validateContextCompatibility: validateKernelErrorContextCompatibility,

  createDescriptor: createKernelErrorDescriptor,
  validateDescriptor: validateKernelErrorDescriptor,

  createContractError: createKernelContractError,

  normalizeError: normalizeKernelError,
  normalizeValidationIssue: normalizeKernelValidationIssue,
  normalizeValidationReport: normalizeKernelValidationReport,

  mapErrorCode: mapKernelErrorCode,

  validateCollection: validateKernelErrorCollection,

  createReport: createKernelErrorReport,
  validateReport: validateKernelErrorReport,
  createReportFromValidation: createKernelErrorReportFromValidation,

  createRevisionToken: createKernelErrorRevisionToken,
  validateRevisionToken: validateKernelErrorRevisionToken,

  createAppendProposal: createKernelErrorAppendProposal,

  createRetryPolicy: createKernelErrorRetryPolicy,
  validateRetryPolicy: validateKernelErrorRetryPolicy,

  createRecoveryDescriptor: createKernelErrorRecoveryDescriptor,
  validateRecoveryDescriptor: validateKernelErrorRecoveryDescriptor,

  createRecoveryPlan: createKernelErrorRecoveryPlan,
  validateRecoveryPlan: validateKernelErrorRecoveryPlan,

  createBlockedRecoveryResult: createBlockedKernelErrorRecoveryResult,
  createBlockedRetryResult: createBlockedKernelErrorRetryResult,

  serializeError: serializeKernelError,
  serializeReport: serializeKernelErrorReport,
  serializeNormalizedError: serializeNormalizedKernelError,

  getDefinition: getKernelErrorDefinition,
  getCodes: getKernelErrorCodes,
  getMessage: getKernelErrorMessage,
  getCodesByCategory: getKernelErrorCodesByCategory,
  getCodesBySeverity: getKernelErrorCodesBySeverity,

  getById: getKernelErrorById,
  getByCode: getKernelErrorsByCode,
  getByCategory: getKernelErrorsByCategory,
  getBySeverity: getKernelErrorsBySeverity,
  getBySource: getKernelErrorsBySource,

  getCriticalErrors: getKernelCriticalErrors,
  getBlockingErrors: getKernelBlockingErrors,
  getHighestSeverity: getKernelHighestSeverity,
  getStatistics: getKernelErrorStatistics,

  getLimits: getKernelErrorLimits,
  getRestrictions: getKernelErrorRestrictions,
  getExecutionStatus: getKernelErrorExecutionStatus,

  isRecoveryEnabled: isKernelErrorRecoveryEnabled,
  isRetryEnabled: isKernelErrorRetryEnabled,
  isExecutionEnabled: isKernelErrorExecutionEnabled,

  validateDefinitions: validateKernelErrorDefinitions,
  inspectDependencies: inspectKernelErrorDependencies,
  inspectCodeCoverage: inspectKernelErrorCodeCoverage,
  validateCompatibility: validateKernelErrorsCompatibility,
  createDiagnostics: createKernelErrorsDiagnostics,
  runSelfChecks: runKernelErrorsSelfChecks,
});

export default kernelErrorsService;

import * as cadKernelConfig from "../config/cadKernelConfig.js";
import * as cadKernelConstants from "../constants/cadKernelConstants.js";
import * as cadKernelUtils from "../utils/cadKernelUtils.js";

import * as kernelTypes from "./kernelTypes.js";
import * as kernelValidation from "./kernelValidation.js";
import * as kernelRegistry from "./kernelRegistry.js";
import * as kernelCapabilities from "./kernelCapabilities.js";

/* =========================================================
 * JewelCAD Studio
 * Phase 6 — Step 6.1.8
 * CAD Kernel Lifecycle Management
 *
 * Contract-only implementation.
 *
 * This module must never initialize a CAD runtime, instantiate
 * WASM, create workers, allocate native resources, execute CAD
 * operations or mutate workspace state.
 * ========================================================= */

/* =========================================================
 * Version and implementation metadata
 * ========================================================= */

export const KERNEL_LIFECYCLE_VERSION = "1.0.0";

export const KERNEL_LIFECYCLE_PHASE = "6.1.8";

export const KERNEL_LIFECYCLE_CONTRACT_VERSION = 1;

export const KERNEL_LIFECYCLE_MODE = "contract-only";

export const KERNEL_LIFECYCLE_EXECUTION_ENABLED = false;

export const KERNEL_LIFECYCLE_INITIALIZATION_ENABLED = false;

export const KERNEL_LIFECYCLE_DISPOSAL_ENABLED = false;

export const KERNEL_LIFECYCLE_RUNTIME_VERIFIED = false;

export const KERNEL_LIFECYCLE_TECHNICAL_ACCEPTANCE = false;

/* =========================================================
 * Immutable helpers
 * ========================================================= */

function deepFreeze(value) {
  if (value === null || typeof value !== "object") {
    return value;
  }

  Object.values(value).forEach(deepFreeze);

  return Object.freeze(value);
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

function hasExactKeys(value, keys) {
  if (!isPlainObject(value)) {
    return false;
  }

  const actual = Object.keys(value);

  return (
    actual.length === keys.length && keys.every((key) => hasOwn(value, key))
  );
}

/* =========================================================
 * Coordinate contracts
 * ========================================================= */

export const KERNEL_LIFECYCLE_COORDINATES = deepFreeze({
  handedness: "right",
  upAxis: "Y",
  lengthUnit: "mm",
  angleUnit: "rad",
});

/* =========================================================
 * Lifecycle states
 *
 * Runtime states are declared for future compatibility.
 * They cannot be entered by this implementation.
 * ========================================================= */

export const KERNEL_LIFECYCLE_STATE = deepFreeze({
  UNINITIALIZED: "uninitialized",

  INITIALIZATION_PLANNED: "initialization-planned",

  INITIALIZATION_DECLARED: "initialization-declared",

  STRUCTURALLY_VALIDATED: "structurally-validated",

  INITIALIZING: "initializing",

  INITIALIZED: "initialized",

  READY: "ready",

  SUSPENSION_PLANNED: "suspension-planned",

  SUSPENDED: "suspended",

  RESUMPTION_PLANNED: "resumption-planned",

  CANCELLATION_DECLARED: "cancellation-declared",

  TIMED_OUT: "timed-out",

  FAILED: "failed",

  DISPOSAL_PLANNED: "disposal-planned",

  DISPOSING: "disposing",

  DISPOSED: "disposed",
});

export const KERNEL_LIFECYCLE_CONTRACT_STATES = deepFreeze([
  KERNEL_LIFECYCLE_STATE.UNINITIALIZED,

  KERNEL_LIFECYCLE_STATE.INITIALIZATION_PLANNED,

  KERNEL_LIFECYCLE_STATE.INITIALIZATION_DECLARED,

  KERNEL_LIFECYCLE_STATE.STRUCTURALLY_VALIDATED,

  KERNEL_LIFECYCLE_STATE.SUSPENSION_PLANNED,

  KERNEL_LIFECYCLE_STATE.RESUMPTION_PLANNED,

  KERNEL_LIFECYCLE_STATE.CANCELLATION_DECLARED,

  KERNEL_LIFECYCLE_STATE.TIMED_OUT,

  KERNEL_LIFECYCLE_STATE.FAILED,

  KERNEL_LIFECYCLE_STATE.DISPOSAL_PLANNED,
]);

export const KERNEL_LIFECYCLE_RUNTIME_STATES = deepFreeze([
  KERNEL_LIFECYCLE_STATE.INITIALIZING,

  KERNEL_LIFECYCLE_STATE.INITIALIZED,

  KERNEL_LIFECYCLE_STATE.READY,

  KERNEL_LIFECYCLE_STATE.SUSPENDED,

  KERNEL_LIFECYCLE_STATE.DISPOSING,

  KERNEL_LIFECYCLE_STATE.DISPOSED,
]);

/* =========================================================
 * Readiness levels
 * ========================================================= */

export const KERNEL_LIFECYCLE_READINESS = deepFreeze({
  NOT_DECLARED: "not-declared",

  PLANNED: "planned",

  DECLARED: "declared",

  STRUCTURALLY_VALIDATED: "structurally-validated",

  RUNTIME_INITIALIZED: "runtime-initialized",

  RUNTIME_VERIFIED: "runtime-verified",

  EXECUTION_AUTHORIZED: "execution-authorized",
});

/* =========================================================
 * Lifecycle operations
 * ========================================================= */

export const KERNEL_LIFECYCLE_OPERATION = deepFreeze({
  PLAN_INITIALIZATION: "plan-initialization",

  DECLARE_INITIALIZATION: "declare-initialization",

  VALIDATE_READINESS: "validate-readiness",

  PLAN_SUSPENSION: "plan-suspension",

  PLAN_RESUMPTION: "plan-resumption",

  DECLARE_CANCELLATION: "declare-cancellation",

  DECLARE_TIMEOUT: "declare-timeout",

  DECLARE_FAILURE: "declare-failure",

  PLAN_DISPOSAL: "plan-disposal",

  RESET_CONTRACT: "reset-contract",
});

/* =========================================================
 * Request states
 * ========================================================= */

export const KERNEL_LIFECYCLE_REQUEST_STATUS = deepFreeze({
  PLANNED: "planned",

  DECLARED: "declared",

  VALIDATED: "validated",

  CANCELLED: "cancelled",

  TIMED_OUT: "timed-out",

  FAILED: "failed",

  BLOCKED: "blocked",
});

export const KERNEL_LIFECYCLE_RESULT_STATUS = deepFreeze({
  VALID: "valid",

  INVALID: "invalid",

  BLOCKED: "blocked",

  STALE: "stale",

  CONFLICT: "conflict",

  UNVERIFIED: "unverified",
});

/* =========================================================
 * Validation codes
 * ========================================================= */

export const KERNEL_LIFECYCLE_VALIDATION_CODE = deepFreeze({
  OK: "OK",

  INVALID_DATA: "INVALID_DATA",

  INVALID_IDENTIFIER: "INVALID_IDENTIFIER",

  INVALID_REVISION: "INVALID_REVISION",

  INVALID_STATE: "INVALID_STATE",

  INVALID_OPERATION: "INVALID_OPERATION",

  INVALID_TRANSITION: "INVALID_TRANSITION",

  INVALID_REQUEST: "INVALID_REQUEST",

  INVALID_SNAPSHOT: "INVALID_SNAPSHOT",

  INVALID_RESOURCE: "INVALID_RESOURCE",

  INVALID_TIMEOUT: "INVALID_TIMEOUT",

  INVALID_TIMESTAMP: "INVALID_TIMESTAMP",

  INVALID_DEPENDENCY: "INVALID_DEPENDENCY",

  INVALID_COORDINATES: "INVALID_COORDINATES",

  DUPLICATE_IDENTIFIER: "DUPLICATE_IDENTIFIER",

  DUPLICATE_INITIALIZATION: "DUPLICATE_INITIALIZATION",

  CONCURRENT_REQUEST: "CONCURRENT_REQUEST",

  STALE_REQUEST: "STALE_REQUEST",

  STALE_LIFECYCLE_REVISION: "STALE_LIFECYCLE_REVISION",

  STALE_REGISTRY_REVISION: "STALE_REGISTRY_REVISION",

  STALE_CAPABILITY_REVISION: "STALE_CAPABILITY_REVISION",

  DEPENDENCY_NOT_READY: "DEPENDENCY_NOT_READY",

  CAPABILITY_UNAVAILABLE: "CAPABILITY_UNAVAILABLE",

  UPSTREAM_UNVERIFIED: "UPSTREAM_UNVERIFIED",

  RESOURCE_LIMIT_EXCEEDED: "RESOURCE_LIMIT_EXCEEDED",

  RESOURCE_OWNERSHIP_FORBIDDEN: "RESOURCE_OWNERSHIP_FORBIDDEN",

  REQUEST_CANCELLED: "REQUEST_CANCELLED",

  REQUEST_TIMED_OUT: "REQUEST_TIMED_OUT",

  RUNTIME_STATE_FORBIDDEN: "RUNTIME_STATE_FORBIDDEN",

  EXECUTION_FORBIDDEN: "EXECUTION_FORBIDDEN",

  UNAUTHORIZED_ACTIVATION: "UNAUTHORIZED_ACTIVATION",
});

const CODE = KERNEL_LIFECYCLE_VALIDATION_CODE;

const STATE = KERNEL_LIFECYCLE_STATE;

const OPERATION = KERNEL_LIFECYCLE_OPERATION;

const READINESS = KERNEL_LIFECYCLE_READINESS;

const REQUEST_STATUS = KERNEL_LIFECYCLE_REQUEST_STATUS;

/* =========================================================
 * Resource limits
 *
 * These are local defensive limits. Upstream limit
 * compatibility remains subject to integration verification.
 * ========================================================= */

export const KERNEL_LIFECYCLE_LIMITS = deepFreeze({
  maximumIdentifierLength: 128,

  maximumDependencies: 64,

  maximumCapabilities: 256,

  maximumResourceDescriptors: 64,

  maximumRequestHistory: 100,

  maximumConcurrentInitializationRequests: 1,

  minimumTimeoutMs: 100,

  maximumTimeoutMs: 120000,

  defaultTimeoutMs: 30000,

  maximumDataDepth: 20,

  maximumDataNodes: 50000,

  maximumDataBytes: 1048576,

  maximumStringLength: 16384,

  maximumIssues: 250,
});

/* =========================================================
 * Restricted capabilities
 * ========================================================= */

export const KERNEL_LIFECYCLE_RESTRICTIONS = deepFreeze({
  runtimeInitialization: false,

  runtimeSuspension: false,

  runtimeResumption: false,

  runtimeDisposal: false,

  runtimeVerification: false,

  executionAuthorization: false,

  openCascadeInitialization: false,

  openCascadeExecution: false,

  wasmCompilation: false,

  wasmInstantiation: false,

  geometryWorkerCreation: false,

  geometryWorkerExecution: false,

  nativeHandleAllocation: false,

  nativeResourceOwnership: false,

  cadOperationExecution: false,

  exactCadModeling: false,

  geometryGeneration: false,

  topologyGeneration: false,

  workspaceMutation: false,

  zustandMutation: false,

  manufacturingValidation: false,

  geometryExport: false,

  projectPersistence: false,

  projectIntegration: false,

  backendIntegration: false,
});

export const KERNEL_LIFECYCLE_ACCEPTANCE_GATES = deepFreeze({
  deferredPhaseThreeSteps: 5,

  phaseFourTechnicallyAccepted: false,

  phaseFiveTechnicallyAccepted: false,

  phaseSixTechnicallyAccepted: false,

  exactKernelFeasibilityVerified: false,

  browserRuntimeVerified: false,

  wasmRuntimeVerified: false,

  openCascadeRuntimeVerified: false,

  geometryWorkerRuntimeVerified: false,

  upstreamIntegrationVerified: false,

  executionAuthorized: false,
});

/* =========================================================
 * Resource ownership contracts
 * ========================================================= */

export const KERNEL_LIFECYCLE_RESOURCE_TYPE = deepFreeze({
  WASM_MODULE: "wasm-module",

  WASM_INSTANCE: "wasm-instance",

  OPEN_CASCADE_RUNTIME: "open-cascade-runtime",

  GEOMETRY_WORKER: "geometry-worker",

  NATIVE_HANDLE: "native-handle",

  MEMORY_BUFFER: "memory-buffer",

  MESSAGE_CHANNEL: "message-channel",
});

export const KERNEL_LIFECYCLE_RESOURCE_STATUS = deepFreeze({
  PLANNED: "planned",

  DECLARED: "declared",

  NOT_ALLOCATED: "not-allocated",
});

/* =========================================================
 * Dependency contracts
 *
 * Local dependency identifiers are provisional until
 * reconciled with the actual upstream capability registry.
 * ========================================================= */

export const KERNEL_LIFECYCLE_DEPENDENCY = deepFreeze({
  CONFIGURATION: "configuration",

  CONSTANTS: "constants",

  UTILITIES: "utilities",

  TYPES: "types",

  VALIDATION: "validation",

  REGISTRY: "registry",

  CAPABILITIES: "capabilities",
});

export const KERNEL_LIFECYCLE_DEPENDENCY_STATUS = deepFreeze({
  PLANNED: "planned",

  DECLARED: "declared",

  STRUCTURALLY_VALIDATED: "structurally-validated",

  UNAVAILABLE: "unavailable",

  UNVERIFIED: "unverified",
});

export const KERNEL_LIFECYCLE_REQUIRED_DEPENDENCIES = deepFreeze(
  Object.values(KERNEL_LIFECYCLE_DEPENDENCY),
);

/* =========================================================
 * Lifecycle transition contracts
 * ========================================================= */

export const KERNEL_LIFECYCLE_TRANSITIONS = deepFreeze({
  [STATE.UNINITIALIZED]: {
    [OPERATION.PLAN_INITIALIZATION]: STATE.INITIALIZATION_PLANNED,

    [OPERATION.PLAN_DISPOSAL]: STATE.DISPOSAL_PLANNED,
  },

  [STATE.INITIALIZATION_PLANNED]: {
    [OPERATION.DECLARE_INITIALIZATION]: STATE.INITIALIZATION_DECLARED,

    [OPERATION.DECLARE_CANCELLATION]: STATE.CANCELLATION_DECLARED,

    [OPERATION.DECLARE_TIMEOUT]: STATE.TIMED_OUT,

    [OPERATION.DECLARE_FAILURE]: STATE.FAILED,
  },

  [STATE.INITIALIZATION_DECLARED]: {
    [OPERATION.VALIDATE_READINESS]: STATE.STRUCTURALLY_VALIDATED,

    [OPERATION.DECLARE_CANCELLATION]: STATE.CANCELLATION_DECLARED,

    [OPERATION.DECLARE_TIMEOUT]: STATE.TIMED_OUT,

    [OPERATION.DECLARE_FAILURE]: STATE.FAILED,
  },

  [STATE.STRUCTURALLY_VALIDATED]: {
    [OPERATION.PLAN_SUSPENSION]: STATE.SUSPENSION_PLANNED,

    [OPERATION.PLAN_DISPOSAL]: STATE.DISPOSAL_PLANNED,

    [OPERATION.DECLARE_FAILURE]: STATE.FAILED,
  },

  [STATE.SUSPENSION_PLANNED]: {
    [OPERATION.PLAN_RESUMPTION]: STATE.RESUMPTION_PLANNED,

    [OPERATION.PLAN_DISPOSAL]: STATE.DISPOSAL_PLANNED,
  },

  [STATE.RESUMPTION_PLANNED]: {
    [OPERATION.VALIDATE_READINESS]: STATE.STRUCTURALLY_VALIDATED,

    [OPERATION.PLAN_DISPOSAL]: STATE.DISPOSAL_PLANNED,
  },

  [STATE.CANCELLATION_DECLARED]: {
    [OPERATION.RESET_CONTRACT]: STATE.UNINITIALIZED,

    [OPERATION.PLAN_DISPOSAL]: STATE.DISPOSAL_PLANNED,
  },

  [STATE.TIMED_OUT]: {
    [OPERATION.RESET_CONTRACT]: STATE.UNINITIALIZED,

    [OPERATION.PLAN_DISPOSAL]: STATE.DISPOSAL_PLANNED,
  },

  [STATE.FAILED]: {
    [OPERATION.RESET_CONTRACT]: STATE.UNINITIALIZED,

    [OPERATION.PLAN_DISPOSAL]: STATE.DISPOSAL_PLANNED,
  },

  [STATE.DISPOSAL_PLANNED]: {
    [OPERATION.RESET_CONTRACT]: STATE.UNINITIALIZED,
  },
});

/* =========================================================
 * Validation reports
 * ========================================================= */

export function createKernelLifecycleIssue(code, path, message) {
  return Object.freeze({
    code,
    path,
    message,
    severity: "error",
  });
}

function createReport(issues = [], details = {}) {
  const boundedIssues = issues.slice(0, KERNEL_LIFECYCLE_LIMITS.maximumIssues);

  return deepFreeze({
    ...details,

    version: KERNEL_LIFECYCLE_VERSION,

    contractVersion: KERNEL_LIFECYCLE_CONTRACT_VERSION,

    valid: issues.length === 0,

    code: issues[0]?.code ?? CODE.OK,

    issueCount: issues.length,

    issues: boundedIssues,

    issuesTruncated: issues.length > boundedIssues.length,

    mode: KERNEL_LIFECYCLE_MODE,

    executionEnabled: false,

    initializationEnabled: false,

    runtimeInitialized: false,

    runtimeVerified: false,

    executionAuthorized: false,

    nativeResourcesAllocated: false,

    workspaceMutated: false,

    technicalAcceptancePassed: false,
  });
}

export class KernelLifecycleError extends Error {
  constructor(message, report) {
    super(message);

    this.name = "KernelLifecycleError";

    this.report = report;

    this.issues = report?.issues ?? [];
  }
}

function requireValid(report, message) {
  if (!report.valid) {
    throw new KernelLifecycleError(message, report);
  }
}

function issue(code, path, message) {
  return createKernelLifecycleIssue(code, path, message);
}

function attempt(factory) {
  try {
    return deepFreeze({
      ok: true,
      value: factory(),
      issues: [],
      executionEnabled: false,
    });
  } catch (error) {
    return deepFreeze({
      ok: false,

      value: null,

      issues:
        error instanceof KernelLifecycleError
          ? error.issues
          : [
              issue(
                CODE.INVALID_DATA,
                "input",
                "Lifecycle descriptor creation failed.",
              ),
            ],

      executionEnabled: false,
    });
  }
}

/* =========================================================
 * Identifier and numeric validation
 * ========================================================= */

export function isKernelLifecycleIdentifier(value) {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= KERNEL_LIFECYCLE_LIMITS.maximumIdentifierLength &&
    /^[A-Za-z0-9][A-Za-z0-9._:-]*$/.test(value) &&
    !["__proto__", "prototype", "constructor"].includes(value)
  );
}

export function isKernelLifecycleRevision(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

export function isKernelLifecycleTimestamp(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

export function isKernelLifecycleTimeout(value) {
  return (
    Number.isSafeInteger(value) &&
    value >= KERNEL_LIFECYCLE_LIMITS.minimumTimeoutMs &&
    value <= KERNEL_LIFECYCLE_LIMITS.maximumTimeoutMs
  );
}

export function isKernelLifecycleState(value) {
  return Object.values(STATE).includes(value);
}

export function isKernelLifecycleContractState(value) {
  return KERNEL_LIFECYCLE_CONTRACT_STATES.includes(value);
}

export function isKernelLifecycleRuntimeState(value) {
  return KERNEL_LIFECYCLE_RUNTIME_STATES.includes(value);
}

export function isKernelLifecycleOperation(value) {
  return Object.values(OPERATION).includes(value);
}

function validateIdentifierList(values, maximum, path) {
  const issues = [];

  if (!Array.isArray(values)) {
    return [issue(CODE.INVALID_DATA, path, "Expected an identifier array.")];
  }

  if (values.length > maximum) {
    return [
      issue(
        CODE.RESOURCE_LIMIT_EXCEEDED,
        path,
        "Identifier collection exceeds its limit.",
      ),
    ];
  }

  const identifiers = new Set();

  values.forEach((value, index) => {
    if (!isKernelLifecycleIdentifier(value)) {
      issues.push(
        issue(
          CODE.INVALID_IDENTIFIER,
          `${path}[${index}]`,
          "Invalid identifier.",
        ),
      );
    } else if (identifiers.has(value)) {
      issues.push(
        issue(
          CODE.DUPLICATE_IDENTIFIER,
          `${path}[${index}]`,
          "Duplicate identifier.",
        ),
      );
    }

    identifiers.add(value);
  });

  return issues;
}

/* =========================================================
 * Serializable data validation
 *
 * No functions, getters, native objects, circular references,
 * sparse arrays or non-finite numbers are accepted.
 *
 * This is defensive application validation, not a sandbox
 * for hostile JavaScript proxies.
 * ========================================================= */

export function validateKernelLifecycleData(value) {
  const issues = [];

  const ancestors = new WeakSet();

  let visitedNodes = 0;

  let estimatedBytes = 0;

  let complete = true;

  function reject(path, message, code = CODE.INVALID_DATA) {
    issues.push(issue(code, path, message));
  }

  function accountBytes(bytes, path) {
    estimatedBytes += bytes;

    if (estimatedBytes > KERNEL_LIFECYCLE_LIMITS.maximumDataBytes) {
      complete = false;

      reject(
        path,
        "Serializable data exceeds the byte budget.",
        CODE.RESOURCE_LIMIT_EXCEEDED,
      );

      return false;
    }

    return true;
  }

  function visit(current, path, depth) {
    if (!complete) {
      return;
    }

    visitedNodes += 1;

    if (
      visitedNodes > KERNEL_LIFECYCLE_LIMITS.maximumDataNodes ||
      depth > KERNEL_LIFECYCLE_LIMITS.maximumDataDepth ||
      issues.length >= KERNEL_LIFECYCLE_LIMITS.maximumIssues
    ) {
      complete = false;

      reject(
        path,
        "Serializable data exceeds traversal limits.",
        CODE.RESOURCE_LIMIT_EXCEEDED,
      );

      return;
    }

    if (!accountBytes(16, path)) {
      return;
    }

    if (current === null || typeof current === "boolean") {
      return;
    }

    if (typeof current === "number") {
      if (!Number.isFinite(current)) {
        reject(path, "Non-finite numbers are forbidden.");
      }

      return;
    }

    if (typeof current === "string") {
      if (current.length > KERNEL_LIFECYCLE_LIMITS.maximumStringLength) {
        reject(path, "String exceeds the permitted length.");
      }

      accountBytes(current.length * 6, path);

      return;
    }

    if (typeof current !== "object") {
      reject(path, "Unsupported serializable value.");

      return;
    }

    if (!Array.isArray(current) && !isPlainObject(current)) {
      reject(path, "Native and class instances are forbidden.");

      return;
    }

    if (ancestors.has(current)) {
      reject(path, "Circular references are forbidden.");

      return;
    }

    ancestors.add(current);

    const keys = Reflect.ownKeys(current);

    if (keys.length > KERNEL_LIFECYCLE_LIMITS.maximumDataNodes) {
      complete = false;

      reject(
        path,
        "Object property budget exceeded.",
        CODE.RESOURCE_LIMIT_EXCEEDED,
      );

      ancestors.delete(current);

      return;
    }

    if (
      Array.isArray(current) &&
      current.length > KERNEL_LIFECYCLE_LIMITS.maximumDataNodes
    ) {
      complete = false;

      reject(
        path,
        "Array length exceeds the resource budget.",
        CODE.RESOURCE_LIMIT_EXCEEDED,
      );

      ancestors.delete(current);

      return;
    }

    for (const key of keys) {
      if (!complete) {
        break;
      }

      if (Array.isArray(current) && key === "length") {
        continue;
      }

      if (
        typeof key !== "string" ||
        ["__proto__", "constructor", "prototype"].includes(key)
      ) {
        reject(path, "Unsupported property key.");

        continue;
      }

      if (
        Array.isArray(current) &&
        (!/^(0|[1-9]\d*)$/.test(key) || Number(key) >= current.length)
      ) {
        reject(path, "Unsupported array property.");

        continue;
      }

      if (!accountBytes(key.length * 6, path)) {
        break;
      }

      const descriptor = Object.getOwnPropertyDescriptor(current, key);

      if (
        !descriptor ||
        !descriptor.enumerable ||
        !hasOwn(descriptor, "value")
      ) {
        reject(
          `${path}.${key}`,
          "Accessors and hidden properties are forbidden.",
        );

        continue;
      }

      visit(descriptor.value, `${path}.${key}`, depth + 1);
    }

    if (Array.isArray(current) && complete) {
      for (let index = 0; index < current.length; index += 1) {
        if (!hasOwn(current, index)) {
          reject(`${path}[${index}]`, "Sparse arrays are forbidden.");

          break;
        }
      }
    }

    ancestors.delete(current);
  }

  try {
    visit(value, "value", 0);
  } catch {
    complete = false;

    reject("value", "Serializable data inspection failed.");
  }

  return createReport(issues, {
    complete,

    visitedNodes,

    estimatedBytes,

    maximumBytes: KERNEL_LIFECYCLE_LIMITS.maximumDataBytes,
  });
}

function cloneData(value) {
  requireValid(validateKernelLifecycleData(value), "Invalid lifecycle data.");

  return JSON.parse(JSON.stringify(value));
}

function immutableCopy(value) {
  return deepFreeze(cloneData(value));
}

function canonicalize(value) {
  if (Array.isArray(value)) {
    return value.map(canonicalize);
  }

  if (isPlainObject(value)) {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, canonicalize(value[key])]),
    );
  }

  return value;
}

export function createKernelLifecycleSignature(value) {
  const copy = cloneData(value);

  return JSON.stringify(canonicalize(copy));
}

/* =========================================================
 * Deterministic lifecycle identifiers
 *
 * Non-cryptographic identifiers.
 * Full descriptor comparison is used for stale protection.
 * ========================================================= */

export function createKernelLifecycleIdentifier(
  identity,
  prefix = "kernel-lifecycle",
) {
  if (
    typeof prefix !== "string" ||
    prefix.length > 64 ||
    !isKernelLifecycleIdentifier(prefix)
  ) {
    throw new KernelLifecycleError(
      "Invalid lifecycle identifier prefix.",
      createReport([
        issue(CODE.INVALID_IDENTIFIER, "prefix", "Invalid identifier prefix."),
      ]),
    );
  }

  const signature = createKernelLifecycleSignature(identity);

  let first = 2166136261;

  let second = 2246822519;

  for (let index = 0; index < signature.length; index += 1) {
    const character = signature.charCodeAt(index);

    first = Math.imul(first ^ character, 16777619);

    second = Math.imul(second ^ character, 3266489917);
  }

  const firstHash = (first >>> 0).toString(16).padStart(8, "0");

  const secondHash = (second >>> 0).toString(16).padStart(8, "0");

  return `${prefix}-${firstHash}${secondHash}`;
}

/* =========================================================
 * Coordinate validation
 * ========================================================= */

export function validateKernelLifecycleCoordinates(coordinates) {
  const issues = [];

  if (!hasExactKeys(coordinates, Object.keys(KERNEL_LIFECYCLE_COORDINATES))) {
    issues.push(
      issue(
        CODE.INVALID_COORDINATES,
        "coordinates",
        "Invalid coordinate descriptor.",
      ),
    );
  } else {
    Object.entries(KERNEL_LIFECYCLE_COORDINATES).forEach(([key, expected]) => {
      if (coordinates[key] !== expected) {
        issues.push(
          issue(
            CODE.INVALID_COORDINATES,
            `coordinates.${key}`,
            `Expected ${expected}.`,
          ),
        );
      }
    });
  }

  return createReport(issues);
}

/* =========================================================
 * Dependency descriptors
 * ========================================================= */

const DEPENDENCY_KEYS = [
  "id",
  "revision",
  "required",
  "status",
  "runtimeVerified",
  "executionAuthorized",
];

export function validateKernelLifecycleDependency(dependency) {
  const dataReport = validateKernelLifecycleData(dependency);

  if (!dataReport.valid) {
    return dataReport;
  }

  const issues = [];

  if (!hasExactKeys(dependency, DEPENDENCY_KEYS)) {
    return createReport([
      issue(
        CODE.INVALID_DEPENDENCY,
        "dependency",
        "Invalid dependency descriptor shape.",
      ),
    ]);
  }

  if (!KERNEL_LIFECYCLE_REQUIRED_DEPENDENCIES.includes(dependency.id)) {
    issues.push(
      issue(
        CODE.INVALID_DEPENDENCY,
        "dependency.id",
        "Unsupported lifecycle dependency.",
      ),
    );
  }

  if (!isKernelLifecycleRevision(dependency.revision)) {
    issues.push(
      issue(
        CODE.INVALID_REVISION,
        "dependency.revision",
        "Invalid dependency revision.",
      ),
    );
  }

  if (dependency.required !== true) {
    issues.push(
      issue(
        CODE.INVALID_DEPENDENCY,
        "dependency.required",
        "Lifecycle dependencies cannot be bypassed.",
      ),
    );
  }

  if (
    !Object.values(KERNEL_LIFECYCLE_DEPENDENCY_STATUS).includes(
      dependency.status,
    )
  ) {
    issues.push(
      issue(
        CODE.INVALID_DEPENDENCY,
        "dependency.status",
        "Unsupported dependency status.",
      ),
    );
  }

  if (
    dependency.runtimeVerified !== false ||
    dependency.executionAuthorized !== false
  ) {
    issues.push(
      issue(
        CODE.UNAUTHORIZED_ACTIVATION,
        "dependency",
        "Runtime dependency activation is forbidden.",
      ),
    );
  }

  return createReport(issues);
}

export function createKernelLifecycleDependency({
  id,

  revision = 0,

  status = KERNEL_LIFECYCLE_DEPENDENCY_STATUS.UNVERIFIED,
} = {}) {
  const dependency = {
    id,

    revision,

    required: true,

    status,

    runtimeVerified: false,

    executionAuthorized: false,
  };

  requireValid(
    validateKernelLifecycleDependency(dependency),
    "Invalid lifecycle dependency.",
  );

  return immutableCopy(dependency);
}

export function createDefaultKernelLifecycleDependencies() {
  return deepFreeze(
    KERNEL_LIFECYCLE_REQUIRED_DEPENDENCIES.map((id) =>
      createKernelLifecycleDependency({
        id,
      }),
    ),
  );
}

export function validateKernelLifecycleDependencies(dependencies) {
  const dataReport = validateKernelLifecycleData(dependencies);

  if (!dataReport.valid) {
    return dataReport;
  }

  const issues = [];

  if (
    !Array.isArray(dependencies) ||
    dependencies.length > KERNEL_LIFECYCLE_LIMITS.maximumDependencies
  ) {
    return createReport([
      issue(
        CODE.INVALID_DEPENDENCY,
        "dependencies",
        "Invalid dependency collection.",
      ),
    ]);
  }

  const identifiers = new Set();

  dependencies.forEach((dependency, index) => {
    const report = validateKernelLifecycleDependency(dependency);

    issues.push(...report.issues);

    if (!report.valid) {
      return;
    }

    if (identifiers.has(dependency.id)) {
      issues.push(
        issue(
          CODE.DUPLICATE_IDENTIFIER,
          `dependencies[${index}].id`,
          "Duplicate lifecycle dependency.",
        ),
      );
    }

    identifiers.add(dependency.id);
  });

  KERNEL_LIFECYCLE_REQUIRED_DEPENDENCIES.forEach((id) => {
    if (!identifiers.has(id)) {
      issues.push(
        issue(
          CODE.INVALID_DEPENDENCY,
          `dependencies.${id}`,
          "Required lifecycle dependency is missing.",
        ),
      );
    }
  });

  return createReport(issues);
}

export function inspectKernelLifecycleDependencyReadiness(dependencies) {
  const validation = validateKernelLifecycleDependencies(dependencies);

  if (!validation.valid) {
    return createReport(validation.issues, {
      structurallyReady: false,
      dependencyCount: 0,
      pendingDependencyIds: [],
    });
  }

  const pendingDependencyIds = dependencies
    .filter(
      (dependency) =>
        dependency.status !==
        KERNEL_LIFECYCLE_DEPENDENCY_STATUS.STRUCTURALLY_VALIDATED,
    )
    .map((dependency) => dependency.id);

  const issues = pendingDependencyIds.map((id) =>
    issue(
      CODE.DEPENDENCY_NOT_READY,
      `dependencies.${id}`,
      "Dependency structural readiness is not declared.",
    ),
  );

  return createReport(issues, {
    dependencyCount: dependencies.length,

    pendingDependencyIds,

    structurallyReady: pendingDependencyIds.length === 0,

    upstreamReadinessVerified: false,

    runtimeReady: false,
  });
}

/* =========================================================
 * Resource ownership descriptors
 * ========================================================= */

const RESOURCE_KEYS = [
  "id",
  "type",
  "ownerLifecycleId",
  "status",
  "allocated",
  "owned",
  "nativeHandle",
  "allocationEnabled",
  "disposalEnabled",
];

export function validateKernelLifecycleResource(resource) {
  const dataReport = validateKernelLifecycleData(resource);

  if (!dataReport.valid) {
    return dataReport;
  }

  if (!hasExactKeys(resource, RESOURCE_KEYS)) {
    return createReport([
      issue(
        CODE.INVALID_RESOURCE,
        "resource",
        "Invalid resource descriptor shape.",
      ),
    ]);
  }

  const issues = [];

  if (
    !isKernelLifecycleIdentifier(resource.id) ||
    !isKernelLifecycleIdentifier(resource.ownerLifecycleId)
  ) {
    issues.push(
      issue(
        CODE.INVALID_IDENTIFIER,
        "resource",
        "Invalid resource or lifecycle identifier.",
      ),
    );
  }

  if (!Object.values(KERNEL_LIFECYCLE_RESOURCE_TYPE).includes(resource.type)) {
    issues.push(
      issue(
        CODE.INVALID_RESOURCE,
        "resource.type",
        "Unsupported resource type.",
      ),
    );
  }

  if (
    !Object.values(KERNEL_LIFECYCLE_RESOURCE_STATUS).includes(resource.status)
  ) {
    issues.push(
      issue(
        CODE.INVALID_RESOURCE,
        "resource.status",
        "Unsupported resource status.",
      ),
    );
  }

  if (
    resource.allocated !== false ||
    resource.owned !== false ||
    resource.nativeHandle !== null ||
    resource.allocationEnabled !== false ||
    resource.disposalEnabled !== false
  ) {
    issues.push(
      issue(
        CODE.RESOURCE_OWNERSHIP_FORBIDDEN,
        "resource",
        "Native allocation and ownership are forbidden.",
      ),
    );
  }

  return createReport(issues);
}

export function createKernelLifecycleResource({
  id,

  type,

  ownerLifecycleId,

  status = KERNEL_LIFECYCLE_RESOURCE_STATUS.NOT_ALLOCATED,
} = {}) {
  const resource = {
    id,

    type,

    ownerLifecycleId,

    status,

    allocated: false,

    owned: false,

    nativeHandle: null,

    allocationEnabled: false,

    disposalEnabled: false,
  };

  requireValid(
    validateKernelLifecycleResource(resource),
    "Invalid lifecycle resource.",
  );

  return immutableCopy(resource);
}

export function validateKernelLifecycleResources(resources, lifecycleId) {
  const dataReport = validateKernelLifecycleData(resources);

  if (!dataReport.valid) {
    return dataReport;
  }

  if (
    !Array.isArray(resources) ||
    resources.length > KERNEL_LIFECYCLE_LIMITS.maximumResourceDescriptors
  ) {
    return createReport([
      issue(
        CODE.RESOURCE_LIMIT_EXCEEDED,
        "resources",
        "Invalid resource collection.",
      ),
    ]);
  }

  const issues = [];

  const identifiers = new Set();

  resources.forEach((resource, index) => {
    const report = validateKernelLifecycleResource(resource);

    issues.push(...report.issues);

    if (!report.valid) {
      return;
    }

    if (identifiers.has(resource.id)) {
      issues.push(
        issue(
          CODE.DUPLICATE_IDENTIFIER,
          `resources[${index}].id`,
          "Duplicate resource identifier.",
        ),
      );
    }

    if (resource.ownerLifecycleId !== lifecycleId) {
      issues.push(
        issue(
          CODE.INVALID_RESOURCE,
          `resources[${index}].ownerLifecycleId`,
          "Resource descriptor belongs to another lifecycle.",
        ),
      );
    }

    identifiers.add(resource.id);
  });

  return createReport(issues, {
    resourceCount: resources.length,

    allocatedResourceCount: 0,

    ownedResourceCount: 0,
  });
}

/* =========================================================
 * Registry and capability revision contracts
 *
 * These are normalized local projections, not assumed
 * upstream snapshot schemas.
 * ========================================================= */

const REFERENCE_KEYS = [
  "id",
  "revision",
  "contentToken",
  "contractValidated",
  "runtimeVerified",
  "executionAuthorized",
];

export function validateKernelLifecycleReference(reference) {
  const dataReport = validateKernelLifecycleData(reference);

  if (!dataReport.valid) {
    return dataReport;
  }

  if (!hasExactKeys(reference, REFERENCE_KEYS)) {
    return createReport([
      issue(CODE.INVALID_DATA, "reference", "Invalid revision reference."),
    ]);
  }

  const issues = [];

  if (!isKernelLifecycleIdentifier(reference.id)) {
    issues.push(
      issue(
        CODE.INVALID_IDENTIFIER,
        "reference.id",
        "Invalid reference identifier.",
      ),
    );
  }

  if (!isKernelLifecycleRevision(reference.revision)) {
    issues.push(
      issue(
        CODE.INVALID_REVISION,
        "reference.revision",
        "Invalid reference revision.",
      ),
    );
  }

  if (
    typeof reference.contentToken !== "string" ||
    reference.contentToken.length === 0 ||
    reference.contentToken.length > KERNEL_LIFECYCLE_LIMITS.maximumStringLength
  ) {
    issues.push(
      issue(
        CODE.INVALID_DATA,
        "reference.contentToken",
        "Invalid reference content token.",
      ),
    );
  }

  if (
    typeof reference.contractValidated !== "boolean" ||
    reference.runtimeVerified !== false ||
    reference.executionAuthorized !== false
  ) {
    issues.push(
      issue(
        CODE.UNAUTHORIZED_ACTIVATION,
        "reference",
        "Runtime reference activation is forbidden.",
      ),
    );
  }

  return createReport(issues, {
    upstreamReferenceVerified: false,
  });
}

export function createKernelLifecycleReference({
  id,

  revision = 0,

  contentToken = "unverified",

  contractValidated = false,
} = {}) {
  const reference = {
    id,

    revision,

    contentToken,

    contractValidated,

    runtimeVerified: false,

    executionAuthorized: false,
  };

  requireValid(
    validateKernelLifecycleReference(reference),
    "Invalid lifecycle reference.",
  );

  return immutableCopy(reference);
}

export function validateKernelLifecycleReferenceRevision(
  expected,
  current,
  type = "registry",
) {
  const issues = [];

  if (!["registry", "capabilities"].includes(type)) {
    return createReport([
      issue(CODE.INVALID_DATA, "type", "Unsupported reference type."),
    ]);
  }

  const expectedReport = validateKernelLifecycleReference(expected);

  const currentReport = validateKernelLifecycleReference(current);

  issues.push(...expectedReport.issues, ...currentReport.issues);

  if (issues.length === 0) {
    if (
      createKernelLifecycleSignature(expected) !==
      createKernelLifecycleSignature(current)
    ) {
      issues.push(
        issue(
          type === "registry"
            ? CODE.STALE_REGISTRY_REVISION
            : CODE.STALE_CAPABILITY_REVISION,
          type,
          "Reference identity, revision or content changed.",
        ),
      );
    }
  }

  return createReport(issues, {
    referenceType: type,

    revisionMatched: issues.length === 0,

    liveReferenceVerified: false,
  });
}

/* =========================================================
 * Capability projection
 * ========================================================= */

export const KERNEL_LIFECYCLE_CAPABILITY_STATUS = deepFreeze({
  PLANNED: "planned",

  DECLARED: "declared",

  STRUCTURALLY_VALIDATED: "structurally-validated",

  UNAVAILABLE: "unavailable",

  UNVERIFIED: "unverified",
});

const CAPABILITY_KEYS = [
  "id",
  "status",
  "runtimeVerified",
  "executionAuthorized",
];

export function validateKernelLifecycleCapabilityProjection(capabilities) {
  const dataReport = validateKernelLifecycleData(capabilities);

  if (!dataReport.valid) {
    return dataReport;
  }

  if (
    !Array.isArray(capabilities) ||
    capabilities.length > KERNEL_LIFECYCLE_LIMITS.maximumCapabilities
  ) {
    return createReport([
      issue(
        CODE.RESOURCE_LIMIT_EXCEEDED,
        "capabilities",
        "Invalid capability collection.",
      ),
    ]);
  }

  const issues = [];

  const identifiers = new Set();

  capabilities.forEach((capability, index) => {
    const path = `capabilities[${index}]`;

    if (!hasExactKeys(capability, CAPABILITY_KEYS)) {
      issues.push(
        issue(CODE.INVALID_DATA, path, "Invalid capability projection."),
      );

      return;
    }

    if (!isKernelLifecycleIdentifier(capability.id)) {
      issues.push(
        issue(
          CODE.INVALID_IDENTIFIER,
          `${path}.id`,
          "Invalid capability identifier.",
        ),
      );
    }

    if (identifiers.has(capability.id)) {
      issues.push(
        issue(
          CODE.DUPLICATE_IDENTIFIER,
          `${path}.id`,
          "Duplicate capability identifier.",
        ),
      );
    }

    identifiers.add(capability.id);

    if (
      !Object.values(KERNEL_LIFECYCLE_CAPABILITY_STATUS).includes(
        capability.status,
      )
    ) {
      issues.push(
        issue(
          CODE.CAPABILITY_UNAVAILABLE,
          `${path}.status`,
          "Unsupported capability status.",
        ),
      );
    }

    if (
      capability.runtimeVerified !== false ||
      capability.executionAuthorized !== false
    ) {
      issues.push(
        issue(
          CODE.UNAUTHORIZED_ACTIVATION,
          path,
          "Capability activation is forbidden.",
        ),
      );
    }
  });

  return createReport(issues, {
    capabilityCount: capabilities.length,

    upstreamCapabilityVerified: false,
  });
}

export function createKernelLifecycleCapability({
  id,

  status = KERNEL_LIFECYCLE_CAPABILITY_STATUS.UNVERIFIED,
} = {}) {
  const capability = {
    id,

    status,

    runtimeVerified: false,

    executionAuthorized: false,
  };

  requireValid(
    validateKernelLifecycleCapabilityProjection([capability]),
    "Invalid lifecycle capability.",
  );

  return immutableCopy(capability);
}

export function validateKernelLifecycleCapabilityCompatibility(
  requiredCapabilityIds,
  capabilities,
) {
  const validation = validateKernelLifecycleCapabilityProjection(capabilities);

  const issues = [
    ...validation.issues,

    ...validateIdentifierList(
      requiredCapabilityIds,
      KERNEL_LIFECYCLE_LIMITS.maximumCapabilities,
      "requiredCapabilityIds",
    ),
  ];

  if (issues.length > 0) {
    return createReport(issues, {
      structurallyCompatible: false,
    });
  }

  const capabilityMap = new Map(
    capabilities.map((capability) => [capability.id, capability]),
  );

  requiredCapabilityIds.forEach((id) => {
    const capability = capabilityMap.get(id);

    if (
      !capability ||
      capability.status !==
        KERNEL_LIFECYCLE_CAPABILITY_STATUS.STRUCTURALLY_VALIDATED
    ) {
      issues.push(
        issue(
          CODE.CAPABILITY_UNAVAILABLE,
          `capabilities.${id}`,
          "Required capability is missing or unvalidated.",
        ),
      );
    }
  });

  return createReport(issues, {
    structurallyCompatible: issues.length === 0,

    requiredCapabilityCount: requiredCapabilityIds.length,

    runtimeCompatible: false,

    upstreamCapabilityVerified: false,
  });
}

/* =========================================================
 * Readiness descriptors
 * ========================================================= */

export function getKernelLifecycleReadinessLevel(state) {
  switch (state) {
    case STATE.INITIALIZATION_PLANNED:
      return READINESS.PLANNED;

    case STATE.INITIALIZATION_DECLARED:
      return READINESS.DECLARED;

    case STATE.STRUCTURALLY_VALIDATED:
    case STATE.SUSPENSION_PLANNED:
    case STATE.RESUMPTION_PLANNED:
      return READINESS.STRUCTURALLY_VALIDATED;

    default:
      return READINESS.NOT_DECLARED;
  }
}

export function createKernelLifecycleReadiness(state) {
  if (!isKernelLifecycleContractState(state)) {
    throw new KernelLifecycleError(
      "Unsupported readiness state.",
      createReport([
        issue(
          CODE.RUNTIME_STATE_FORBIDDEN,
          "state",
          "Runtime readiness cannot be created.",
        ),
      ]),
    );
  }

  const level = getKernelLifecycleReadinessLevel(state);

  const structurallyValidated = level === READINESS.STRUCTURALLY_VALIDATED;

  return deepFreeze({
    level,

    initializationPlanned: level !== READINESS.NOT_DECLARED,

    readinessDeclared: level === READINESS.DECLARED || structurallyValidated,

    structurallyValidated,

    runtimeInitializationStarted: false,

    runtimeInitialized: false,

    runtimeReady: false,

    runtimeVerified: false,

    executionAuthorized: false,
  });
}

/* =========================================================
 * Lifecycle snapshots
 * ========================================================= */

const SNAPSHOT_KEYS = [
  "id",
  "kernelId",
  "contractVersion",
  "revision",
  "state",
  "mode",
  "coordinates",
  "registryReference",
  "capabilityReference",
  "dependencies",
  "capabilities",
  "requiredCapabilityIds",
  "resources",
  "activeRequestId",
  "requestHistory",
  "readiness",
  "restrictions",
  "executionEnabled",
  "initializationEnabled",
  "runtimeInitialized",
  "runtimeVerified",
  "executionAuthorized",
  "technicalAcceptancePassed",
];

const ACTIVE_REQUEST_STATES = [
  STATE.INITIALIZATION_PLANNED,

  STATE.INITIALIZATION_DECLARED,
];

const STRUCTURAL_READINESS_STATES = [
  STATE.STRUCTURALLY_VALIDATED,

  STATE.SUSPENSION_PLANNED,

  STATE.RESUMPTION_PLANNED,
];

export function validateKernelLifecycleSnapshot(snapshot) {
  const dataReport = validateKernelLifecycleData(snapshot);

  if (!dataReport.valid) {
    return dataReport;
  }

  if (!hasExactKeys(snapshot, SNAPSHOT_KEYS)) {
    return createReport([
      issue(
        CODE.INVALID_SNAPSHOT,
        "snapshot",
        "Invalid lifecycle snapshot shape.",
      ),
    ]);
  }

  const issues = [];

  if (
    !isKernelLifecycleIdentifier(snapshot.id) ||
    !isKernelLifecycleIdentifier(snapshot.kernelId)
  ) {
    issues.push(
      issue(
        CODE.INVALID_IDENTIFIER,
        "snapshot",
        "Invalid lifecycle or kernel identifier.",
      ),
    );
  } else {
    const expectedId = createKernelLifecycleIdentifier({
      kernelId: snapshot.kernelId,

      contractVersion: KERNEL_LIFECYCLE_CONTRACT_VERSION,
    });

    if (snapshot.id !== expectedId) {
      issues.push(
        issue(
          CODE.INVALID_IDENTIFIER,
          "snapshot.id",
          "Lifecycle identifier does not match its identity.",
        ),
      );
    }
  }

  if (!isKernelLifecycleRevision(snapshot.revision)) {
    issues.push(
      issue(
        CODE.INVALID_REVISION,
        "snapshot.revision",
        "Invalid lifecycle revision.",
      ),
    );
  }

  if (
    snapshot.contractVersion !== KERNEL_LIFECYCLE_CONTRACT_VERSION ||
    snapshot.mode !== KERNEL_LIFECYCLE_MODE
  ) {
    issues.push(
      issue(
        CODE.INVALID_SNAPSHOT,
        "snapshot",
        "Unsupported lifecycle contract version or mode.",
      ),
    );
  }

  if (!isKernelLifecycleContractState(snapshot.state)) {
    issues.push(
      issue(
        CODE.RUNTIME_STATE_FORBIDDEN,
        "snapshot.state",
        "Unsupported or forbidden lifecycle state.",
      ),
    );
  }

  issues.push(
    ...validateKernelLifecycleCoordinates(snapshot.coordinates).issues,

    ...validateKernelLifecycleReference(snapshot.registryReference).issues,

    ...validateKernelLifecycleReference(snapshot.capabilityReference).issues,

    ...validateKernelLifecycleDependencies(snapshot.dependencies).issues,

    ...validateKernelLifecycleCapabilityProjection(snapshot.capabilities)
      .issues,

    ...validateIdentifierList(
      snapshot.requiredCapabilityIds,
      KERNEL_LIFECYCLE_LIMITS.maximumCapabilities,
      "requiredCapabilityIds",
    ),

    ...validateKernelLifecycleResources(snapshot.resources, snapshot.id).issues,

    ...validateIdentifierList(
      snapshot.requestHistory,
      KERNEL_LIFECYCLE_LIMITS.maximumRequestHistory,
      "requestHistory",
    ),
  );

  if (
    snapshot.activeRequestId !== null &&
    !isKernelLifecycleIdentifier(snapshot.activeRequestId)
  ) {
    issues.push(
      issue(
        CODE.INVALID_REQUEST,
        "snapshot.activeRequestId",
        "Invalid active request identifier.",
      ),
    );
  }

  if (
    ACTIVE_REQUEST_STATES.includes(snapshot.state) !==
    (snapshot.activeRequestId !== null)
  ) {
    issues.push(
      issue(
        CODE.INVALID_STATE,
        "snapshot.activeRequestId",
        "Active request does not match lifecycle state.",
      ),
    );
  }

  if (
    Array.isArray(snapshot.requestHistory) &&
    snapshot.requestHistory.includes(snapshot.activeRequestId)
  ) {
    issues.push(
      issue(
        CODE.DUPLICATE_INITIALIZATION,
        "snapshot.activeRequestId",
        "Active request was already consumed.",
      ),
    );
  }

  if (isKernelLifecycleContractState(snapshot.state)) {
    const expectedReadiness = createKernelLifecycleReadiness(snapshot.state);

    if (
      createKernelLifecycleSignature(snapshot.readiness) !==
      createKernelLifecycleSignature(expectedReadiness)
    ) {
      issues.push(
        issue(
          CODE.UNAUTHORIZED_ACTIVATION,
          "snapshot.readiness",
          "Readiness descriptor does not match state.",
        ),
      );
    }
  }

  if (
    createKernelLifecycleSignature(snapshot.restrictions) !==
    createKernelLifecycleSignature(KERNEL_LIFECYCLE_RESTRICTIONS)
  ) {
    issues.push(
      issue(
        CODE.UNAUTHORIZED_ACTIVATION,
        "snapshot.restrictions",
        "Lifecycle restrictions cannot be modified.",
      ),
    );
  }

  [
    "executionEnabled",
    "initializationEnabled",
    "runtimeInitialized",
    "runtimeVerified",
    "executionAuthorized",
    "technicalAcceptancePassed",
  ].forEach((key) => {
    if (snapshot[key] !== false) {
      issues.push(
        issue(
          CODE.UNAUTHORIZED_ACTIVATION,
          `snapshot.${key}`,
          "Restricted capability must remain disabled.",
        ),
      );
    }
  });

  if (
    issues.length === 0 &&
    STRUCTURAL_READINESS_STATES.includes(snapshot.state)
  ) {
    issues.push(
      ...inspectKernelLifecycleDependencyReadiness(snapshot.dependencies)
        .issues,

      ...validateKernelLifecycleCapabilityCompatibility(
        snapshot.requiredCapabilityIds,
        snapshot.capabilities,
      ).issues,
    );

    if (
      !snapshot.registryReference.contractValidated ||
      !snapshot.capabilityReference.contractValidated
    ) {
      issues.push(
        issue(
          CODE.UPSTREAM_UNVERIFIED,
          "snapshot.references",
          "Structural reference declarations are required.",
        ),
      );
    }
  }

  return createReport(issues, {
    snapshotValid: issues.length === 0,

    lifecycleRevision: snapshot.revision,

    liveLifecycleVerified: false,
  });
}

export function createKernelLifecycleSnapshot({
  kernelId,

  revision = 0,

  registryReference = createKernelLifecycleReference({
    id: "kernel-registry",
  }),

  capabilityReference = createKernelLifecycleReference({
    id: "kernel-capabilities",
  }),

  dependencies = createDefaultKernelLifecycleDependencies(),

  capabilities = [],

  requiredCapabilityIds = [],

  resources = [],
} = {}) {
  const id = createKernelLifecycleIdentifier({
    kernelId,

    contractVersion: KERNEL_LIFECYCLE_CONTRACT_VERSION,
  });

  const snapshot = {
    id,

    kernelId,

    contractVersion: KERNEL_LIFECYCLE_CONTRACT_VERSION,

    revision,

    state: STATE.UNINITIALIZED,

    mode: KERNEL_LIFECYCLE_MODE,

    coordinates: KERNEL_LIFECYCLE_COORDINATES,

    registryReference,

    capabilityReference,

    dependencies,

    capabilities,

    requiredCapabilityIds,

    resources,

    activeRequestId: null,

    requestHistory: [],

    readiness: createKernelLifecycleReadiness(STATE.UNINITIALIZED),

    restrictions: KERNEL_LIFECYCLE_RESTRICTIONS,

    executionEnabled: false,

    initializationEnabled: false,

    runtimeInitialized: false,

    runtimeVerified: false,

    executionAuthorized: false,

    technicalAcceptancePassed: false,
  };

  requireValid(
    validateKernelLifecycleSnapshot(snapshot),
    "Invalid lifecycle snapshot.",
  );

  return immutableCopy(snapshot);
}

export function tryCreateKernelLifecycleSnapshot(input) {
  return attempt(() => createKernelLifecycleSnapshot(input));
}

/* =========================================================
 * Lifecycle revision tokens
 * ========================================================= */

export function createKernelLifecycleRevisionToken(snapshot) {
  requireValid(
    validateKernelLifecycleSnapshot(snapshot),
    "Invalid lifecycle snapshot.",
  );

  return deepFreeze({
    lifecycleId: snapshot.id,

    kernelId: snapshot.kernelId,

    revision: snapshot.revision,

    registryRevision: snapshot.registryReference.revision,

    capabilityRevision: snapshot.capabilityReference.revision,

    contentToken: createKernelLifecycleSignature(snapshot),
  });
}

export function validateKernelLifecycleRevisionToken(token, snapshot) {
  const snapshotReport = validateKernelLifecycleSnapshot(snapshot);

  const tokenReport = validateKernelLifecycleData(token);

  const issues = [...snapshotReport.issues, ...tokenReport.issues];

  if (issues.length === 0) {
    const expected = createKernelLifecycleRevisionToken(snapshot);

    if (
      createKernelLifecycleSignature(token) !==
      createKernelLifecycleSignature(expected)
    ) {
      issues.push(
        issue(
          CODE.STALE_LIFECYCLE_REVISION,
          "token",
          "Lifecycle snapshot changed.",
        ),
      );
    }
  }

  return createReport(issues, {
    stale: issues.some((entry) => entry.code === CODE.STALE_LIFECYCLE_REVISION),
  });
}

/* =========================================================
 * Transition validation
 * ========================================================= */

export function getKernelLifecycleAllowedOperations(state) {
  if (!isKernelLifecycleContractState(state)) {
    return Object.freeze([]);
  }

  return Object.freeze(Object.keys(KERNEL_LIFECYCLE_TRANSITIONS[state] ?? {}));
}

export function getKernelLifecycleNextState(state, operation) {
  if (
    !isKernelLifecycleContractState(state) ||
    !isKernelLifecycleOperation(operation)
  ) {
    return null;
  }

  return KERNEL_LIFECYCLE_TRANSITIONS[state]?.[operation] ?? null;
}

export function canTransitionKernelLifecycle(state, operation) {
  return getKernelLifecycleNextState(state, operation) !== null;
}

export function validateKernelLifecycleTransition({
  from,

  operation,

  to,
} = {}) {
  const issues = [];

  if (
    !isKernelLifecycleContractState(from) ||
    !isKernelLifecycleContractState(to)
  ) {
    issues.push(
      issue(
        CODE.RUNTIME_STATE_FORBIDDEN,
        "transition",
        "Runtime lifecycle transitions are forbidden.",
      ),
    );
  }

  if (!isKernelLifecycleOperation(operation)) {
    issues.push(
      issue(
        CODE.INVALID_OPERATION,
        "operation",
        "Unsupported lifecycle operation.",
      ),
    );
  }

  if (getKernelLifecycleNextState(from, operation) !== to) {
    issues.push(
      issue(
        CODE.INVALID_TRANSITION,
        "transition",
        "Lifecycle transition is not permitted.",
      ),
    );
  }

  return createReport(issues, {
    from,

    operation,

    to,

    transitionApplied: false,
  });
}

/* =========================================================
 * Initialization request descriptors
 * ========================================================= */

const REQUEST_KEYS = [
  "id",
  "lifecycleId",
  "kernelId",
  "contractVersion",
  "expectedRevision",
  "registryReference",
  "capabilityReference",
  "snapshotToken",
  "requestedAtMs",
  "timeoutMs",
  "deadlineMs",
  "status",
  "mode",
  "executionEnabled",
  "initializationEnabled",
  "runtimeInitialized",
];

function createInitializationIdentity(request) {
  return {
    lifecycleId: request.lifecycleId,

    kernelId: request.kernelId,

    expectedRevision: request.expectedRevision,

    registryReference: request.registryReference,

    capabilityReference: request.capabilityReference,

    requestedAtMs: request.requestedAtMs,

    timeoutMs: request.timeoutMs,
  };
}

export function validateKernelInitializationRequest(request) {
  const dataReport = validateKernelLifecycleData(request);

  if (!dataReport.valid) {
    return dataReport;
  }

  if (!hasExactKeys(request, REQUEST_KEYS)) {
    return createReport([
      issue(
        CODE.INVALID_REQUEST,
        "request",
        "Invalid initialization request shape.",
      ),
    ]);
  }

  const issues = [];

  ["id", "lifecycleId", "kernelId"].forEach((key) => {
    if (!isKernelLifecycleIdentifier(request[key])) {
      issues.push(
        issue(
          CODE.INVALID_IDENTIFIER,
          `request.${key}`,
          "Invalid request identifier.",
        ),
      );
    }
  });

  if (!isKernelLifecycleRevision(request.expectedRevision)) {
    issues.push(
      issue(
        CODE.INVALID_REVISION,
        "request.expectedRevision",
        "Invalid expected lifecycle revision.",
      ),
    );
  }

  if (!isKernelLifecycleTimestamp(request.requestedAtMs)) {
    issues.push(
      issue(
        CODE.INVALID_TIMESTAMP,
        "request.requestedAtMs",
        "Invalid request timestamp.",
      ),
    );
  }

  if (
    !isKernelLifecycleTimeout(request.timeoutMs) ||
    !isKernelLifecycleTimestamp(request.deadlineMs) ||
    request.deadlineMs !== request.requestedAtMs + request.timeoutMs
  ) {
    issues.push(
      issue(
        CODE.INVALID_TIMEOUT,
        "request.deadlineMs",
        "Invalid initialization timeout contract.",
      ),
    );
  }

  if (
    request.status !== REQUEST_STATUS.PLANNED ||
    request.mode !== KERNEL_LIFECYCLE_MODE ||
    request.contractVersion !== KERNEL_LIFECYCLE_CONTRACT_VERSION
  ) {
    issues.push(
      issue(
        CODE.INVALID_REQUEST,
        "request",
        "Unsupported initialization request contract.",
      ),
    );
  }

  issues.push(
    ...validateKernelLifecycleReference(request.registryReference).issues,

    ...validateKernelLifecycleReference(request.capabilityReference).issues,
  );

  if (
    typeof request.snapshotToken !== "string" ||
    request.snapshotToken.length === 0
  ) {
    issues.push(
      issue(
        CODE.INVALID_REQUEST,
        "request.snapshotToken",
        "Missing lifecycle snapshot token.",
      ),
    );
  }

  if (
    request.executionEnabled !== false ||
    request.initializationEnabled !== false ||
    request.runtimeInitialized !== false
  ) {
    issues.push(
      issue(
        CODE.UNAUTHORIZED_ACTIVATION,
        "request",
        "Runtime initialization is forbidden.",
      ),
    );
  }

  if (issues.length === 0) {
    const expectedId = createKernelLifecycleIdentifier(
      createInitializationIdentity(request),

      "kernel-init",
    );

    if (request.id !== expectedId) {
      issues.push(
        issue(
          CODE.INVALID_IDENTIFIER,
          "request.id",
          "Initialization request identity mismatch.",
        ),
      );
    }
  }

  return createReport(issues);
}

export function createKernelInitializationRequest({
  snapshot,

  requestedAtMs,

  timeoutMs = KERNEL_LIFECYCLE_LIMITS.defaultTimeoutMs,
} = {}) {
  requireValid(
    validateKernelLifecycleSnapshot(snapshot),
    "Invalid initialization snapshot.",
  );

  if (
    snapshot.state !== STATE.UNINITIALIZED ||
    snapshot.activeRequestId !== null
  ) {
    throw new KernelLifecycleError(
      "Initialization request is not permitted.",
      createReport([
        issue(
          CODE.DUPLICATE_INITIALIZATION,
          "snapshot.state",
          "An initialization contract already exists.",
        ),
      ]),
    );
  }

  const request = {
    id: "",

    lifecycleId: snapshot.id,

    kernelId: snapshot.kernelId,

    contractVersion: KERNEL_LIFECYCLE_CONTRACT_VERSION,

    expectedRevision: snapshot.revision,

    registryReference: snapshot.registryReference,

    capabilityReference: snapshot.capabilityReference,

    snapshotToken: createKernelLifecycleSignature(snapshot),

    requestedAtMs,

    timeoutMs,

    deadlineMs: requestedAtMs + timeoutMs,

    status: REQUEST_STATUS.PLANNED,

    mode: KERNEL_LIFECYCLE_MODE,

    executionEnabled: false,

    initializationEnabled: false,

    runtimeInitialized: false,
  };

  request.id = createKernelLifecycleIdentifier(
    createInitializationIdentity(request),

    "kernel-init",
  );

  requireValid(
    validateKernelInitializationRequest(request),
    "Invalid initialization request.",
  );

  if (snapshot.requestHistory.includes(request.id)) {
    throw new KernelLifecycleError(
      "Initialization request was already consumed.",
      createReport([
        issue(
          CODE.DUPLICATE_INITIALIZATION,
          "request.id",
          "Duplicate initialization request.",
        ),
      ]),
    );
  }

  return immutableCopy(request);
}

export function tryCreateKernelInitializationRequest(input) {
  return attempt(() => createKernelInitializationRequest(input));
}

/* =========================================================
 * Timeout and cancellation contracts
 *
 * No timers, AbortController or asynchronous operations
 * are created by this module.
 * ========================================================= */

export function inspectKernelInitializationTimeout(request, nowMs) {
  const validation = validateKernelInitializationRequest(request);

  const issues = [...validation.issues];

  if (!isKernelLifecycleTimestamp(nowMs)) {
    issues.push(
      issue(CODE.INVALID_TIMESTAMP, "nowMs", "Invalid evaluation timestamp."),
    );
  }

  if (issues.length === 0 && nowMs < request.requestedAtMs) {
    issues.push(
      issue(
        CODE.INVALID_TIMESTAMP,
        "nowMs",
        "Evaluation time precedes request creation.",
      ),
    );
  }

  if (issues.length > 0) {
    return createReport(issues, {
      timedOut: false,
      remainingMs: null,
      elapsedMs: null,
      timerCreated: false,
    });
  }

  const timedOut = nowMs >= request.deadlineMs;

  return createReport(
    timedOut
      ? [
          issue(
            CODE.REQUEST_TIMED_OUT,
            "request.deadlineMs",
            "Initialization contract has expired.",
          ),
        ]
      : [],
    {
      timedOut,

      remainingMs: Math.max(0, request.deadlineMs - nowMs),

      elapsedMs: nowMs - request.requestedAtMs,

      timerCreated: false,
    },
  );
}

export function createKernelLifecycleCancellation({
  request,

  reason = "user-requested",

  cancelledAtMs,
} = {}) {
  requireValid(
    validateKernelInitializationRequest(request),
    "Invalid cancellation request.",
  );

  const issues = [];

  if (
    !isKernelLifecycleTimestamp(cancelledAtMs) ||
    cancelledAtMs < request.requestedAtMs
  ) {
    issues.push(
      issue(
        CODE.INVALID_TIMESTAMP,
        "cancelledAtMs",
        "Invalid cancellation timestamp.",
      ),
    );
  }

  if (
    typeof reason !== "string" ||
    reason.trim().length === 0 ||
    reason.length > 256
  ) {
    issues.push(
      issue(CODE.INVALID_DATA, "reason", "Invalid cancellation reason."),
    );
  }

  requireValid(createReport(issues), "Invalid cancellation descriptor.");

  return deepFreeze({
    id: createKernelLifecycleIdentifier(
      {
        requestId: request.id,
        cancelledAtMs,
        reason,
      },

      "kernel-cancel",
    ),

    requestId: request.id,

    lifecycleId: request.lifecycleId,

    cancelledAtMs,

    reason,

    status: REQUEST_STATUS.CANCELLED,

    cancellationDeclared: true,

    runtimeCancellationExecuted: false,

    executionEnabled: false,
  });
}

export function createKernelLifecycleTimeoutDescriptor({
  request,

  nowMs,
} = {}) {
  const report = inspectKernelInitializationTimeout(request, nowMs);

  if (
    !report.timedOut ||
    report.issues.some((entry) => entry.code !== CODE.REQUEST_TIMED_OUT)
  ) {
    throw new KernelLifecycleError(
      "Request timeout cannot be declared.",
      createReport([
        ...report.issues,

        issue(
          CODE.INVALID_TIMEOUT,
          "request",
          "The request has not validly expired.",
        ),
      ]),
    );
  }

  return deepFreeze({
    id: createKernelLifecycleIdentifier(
      {
        requestId: request.id,

        deadlineMs: request.deadlineMs,
      },

      "kernel-timeout",
    ),

    requestId: request.id,

    lifecycleId: request.lifecycleId,

    deadlineMs: request.deadlineMs,

    observedAtMs: nowMs,

    status: REQUEST_STATUS.TIMED_OUT,

    timeoutDeclared: true,

    runtimeCancellationExecuted: false,

    timerCreated: false,

    executionEnabled: false,
  });
}

/* =========================================================
 * Initialization request compatibility
 * ========================================================= */

export function validateKernelInitializationCompatibility({
  request,

  snapshot,

  nowMs,
} = {}) {
  const requestReport = validateKernelInitializationRequest(request);

  const snapshotReport = validateKernelLifecycleSnapshot(snapshot);

  const issues = [...requestReport.issues, ...snapshotReport.issues];

  if (issues.length > 0) {
    return createReport(issues);
  }

  if (
    request.lifecycleId !== snapshot.id ||
    request.kernelId !== snapshot.kernelId
  ) {
    issues.push(
      issue(
        CODE.STALE_REQUEST,
        "request",
        "Request belongs to another lifecycle.",
      ),
    );
  }

  if (
    request.expectedRevision !== snapshot.revision ||
    request.snapshotToken !== createKernelLifecycleSignature(snapshot)
  ) {
    issues.push(
      issue(
        CODE.STALE_LIFECYCLE_REVISION,
        "request.expectedRevision",
        "Initialization snapshot changed.",
      ),
    );
  }

  issues.push(
    ...validateKernelLifecycleReferenceRevision(
      request.registryReference,
      snapshot.registryReference,
      "registry",
    ).issues,

    ...validateKernelLifecycleReferenceRevision(
      request.capabilityReference,
      snapshot.capabilityReference,
      "capabilities",
    ).issues,
  );

  if (snapshot.requestHistory.includes(request.id)) {
    issues.push(
      issue(
        CODE.DUPLICATE_INITIALIZATION,
        "request.id",
        "Initialization request was already consumed.",
      ),
    );
  }

  if (snapshot.activeRequestId !== null) {
    issues.push(
      issue(
        CODE.CONCURRENT_REQUEST,
        "snapshot.activeRequestId",
        "Another initialization contract is active.",
      ),
    );
  }

  if (snapshot.state !== STATE.UNINITIALIZED) {
    issues.push(
      issue(
        CODE.INVALID_STATE,
        "snapshot.state",
        "Initialization requires an uninitialized contract.",
      ),
    );
  }

  issues.push(...inspectKernelInitializationTimeout(request, nowMs).issues);

  return createReport(issues, {
    stale: issues.some((entry) =>
      [
        CODE.STALE_REQUEST,
        CODE.STALE_LIFECYCLE_REVISION,
        CODE.STALE_REGISTRY_REVISION,
        CODE.STALE_CAPABILITY_REVISION,
      ].includes(entry.code),
    ),

    liveConcurrencyVerified: false,

    initializationAuthorized: false,
  });
}

/* =========================================================
 * Active initialization chain validation
 *
 * Reconstructs the original uninitialized snapshot and
 * compares its complete content with the request token.
 * ========================================================= */

function validateActiveInitialization({
  request,

  snapshot,

  nowMs,

  allowExpired = false,
}) {
  const issues = [];

  const requestReport = validateKernelInitializationRequest(request);

  issues.push(...requestReport.issues);

  if (!requestReport.valid) {
    return createReport(issues);
  }

  if (
    !ACTIVE_REQUEST_STATES.includes(snapshot.state) ||
    snapshot.activeRequestId !== request.id ||
    snapshot.id !== request.lifecycleId ||
    snapshot.kernelId !== request.kernelId
  ) {
    issues.push(
      issue(
        CODE.STALE_REQUEST,
        "request",
        "Request does not match the active lifecycle.",
      ),
    );

    return createReport(issues);
  }

  const expectedOffset =
    snapshot.state === STATE.INITIALIZATION_PLANNED ? 1 : 2;

  if (snapshot.revision !== request.expectedRevision + expectedOffset) {
    issues.push(
      issue(
        CODE.STALE_LIFECYCLE_REVISION,
        "snapshot.revision",
        "Active initialization revision is stale.",
      ),
    );
  }

  const reconstructed = {
    ...snapshot,

    revision: request.expectedRevision,

    state: STATE.UNINITIALIZED,

    activeRequestId: null,

    readiness: createKernelLifecycleReadiness(STATE.UNINITIALIZED),
  };

  if (createKernelLifecycleSignature(reconstructed) !== request.snapshotToken) {
    issues.push(
      issue(
        CODE.STALE_REQUEST,
        "request.snapshotToken",
        "Initialization source content changed.",
      ),
    );
  }

  issues.push(
    ...validateKernelLifecycleReferenceRevision(
      request.registryReference,
      snapshot.registryReference,
      "registry",
    ).issues,

    ...validateKernelLifecycleReferenceRevision(
      request.capabilityReference,
      snapshot.capabilityReference,
      "capabilities",
    ).issues,
  );

  const timeoutReport = inspectKernelInitializationTimeout(request, nowMs);

  issues.push(
    ...timeoutReport.issues.filter(
      (entry) => !allowExpired || entry.code !== CODE.REQUEST_TIMED_OUT,
    ),
  );

  return createReport(issues, {
    timedOut: timeoutReport.timedOut,

    activeRequestMatched: issues.length === 0,

    liveRequestVerified: false,
  });
}

/* =========================================================
 * Structural readiness inspection
 * ========================================================= */

export function inspectKernelLifecycleReadiness(snapshot) {
  const validation = validateKernelLifecycleSnapshot(snapshot);

  if (!validation.valid) {
    return createReport(validation.issues, {
      structurallyReady: false,

      runtimeReady: false,
    });
  }

  const issues = [];

  issues.push(
    ...inspectKernelLifecycleDependencyReadiness(snapshot.dependencies).issues,

    ...validateKernelLifecycleCapabilityCompatibility(
      snapshot.requiredCapabilityIds,
      snapshot.capabilities,
    ).issues,
  );

  if (snapshot.registryReference.contractValidated !== true) {
    issues.push(
      issue(
        CODE.UPSTREAM_UNVERIFIED,
        "registryReference",
        "Registry structural validation is not declared.",
      ),
    );
  }

  if (snapshot.capabilityReference.contractValidated !== true) {
    issues.push(
      issue(
        CODE.UPSTREAM_UNVERIFIED,
        "capabilityReference",
        "Capability structural validation is not declared.",
      ),
    );
  }

  return createReport(issues, {
    structurallyReady: issues.length === 0,

    readinessEvidence: "caller-supplied-contract-projections",

    upstreamEvidenceAuthenticated: false,

    runtimeReady: false,

    runtimeInitializationPermitted: false,
  });
}

/* =========================================================
 * Concurrency inspection
 *
 * Only descriptor-level concurrency is checked.
 * No process-wide or browser-wide lock is acquired.
 * ========================================================= */

export function inspectKernelLifecycleConcurrency(snapshot, requestId = null) {
  const validation = validateKernelLifecycleSnapshot(snapshot);

  if (!validation.valid) {
    return createReport(validation.issues, {
      available: false,
      busy: false,
    });
  }

  const issues = [];

  if (requestId !== null && !isKernelLifecycleIdentifier(requestId)) {
    issues.push(
      issue(
        CODE.INVALID_IDENTIFIER,
        "requestId",
        "Invalid request identifier.",
      ),
    );
  }

  const busy = snapshot.activeRequestId !== null;

  if (busy && snapshot.activeRequestId !== requestId) {
    issues.push(
      issue(
        CODE.CONCURRENT_REQUEST,
        "activeRequestId",
        "Another initialization request is active.",
      ),
    );
  }

  if (requestId !== null && snapshot.requestHistory.includes(requestId)) {
    issues.push(
      issue(
        CODE.DUPLICATE_INITIALIZATION,
        "requestId",
        "Initialization request was already consumed.",
      ),
    );
  }

  return createReport(issues, {
    busy,

    available: !busy && issues.length === 0,

    activeRequestId: snapshot.activeRequestId,

    maximumConcurrentRequests: 1,

    lockAcquired: false,

    globalConcurrencyVerified: false,
  });
}

/* =========================================================
 * Lifecycle transition proposals
 *
 * This function creates a new immutable descriptor.
 * It never changes the supplied snapshot.
 *
 * No proposal is automatically committed or applied.
 * ========================================================= */

function createBlockedProposal(issues) {
  return deepFreeze({
    version: KERNEL_LIFECYCLE_VERSION,

    valid: false,

    status: KERNEL_LIFECYCLE_RESULT_STATUS.BLOCKED,

    proposalId: null,

    before: null,

    after: null,

    issues: issues.slice(0, KERNEL_LIFECYCLE_LIMITS.maximumIssues),

    atomic: true,

    applied: false,

    committed: false,

    executionEnabled: false,

    runtimeInitialized: false,

    runtimeVerified: false,

    executionAuthorized: false,

    workspaceMutated: false,
  });
}

export function createKernelLifecycleTransitionProposal({
  snapshot,

  operation,

  expectedToken,

  request = null,

  nowMs = null,
} = {}) {
  const validation = validateKernelLifecycleSnapshot(snapshot);

  if (!validation.valid) {
    return createBlockedProposal(validation.issues);
  }

  const issues = [];

  issues.push(
    ...validateKernelLifecycleRevisionToken(expectedToken, snapshot).issues,
  );

  const nextState = getKernelLifecycleNextState(snapshot.state, operation);

  if (nextState === null) {
    issues.push(
      issue(
        CODE.INVALID_TRANSITION,
        "operation",
        "Unsupported lifecycle transition.",
      ),
    );
  }

  if (snapshot.revision >= Number.MAX_SAFE_INTEGER) {
    issues.push(
      issue(
        CODE.INVALID_REVISION,
        "snapshot.revision",
        "Lifecycle revision cannot be incremented.",
      ),
    );
  }

  if (issues.length > 0) {
    return createBlockedProposal(issues);
  }

  let activeRequestId = snapshot.activeRequestId;

  const requestHistory = [...snapshot.requestHistory];

  const consumesActiveRequest =
    ACTIVE_REQUEST_STATES.includes(snapshot.state) &&
    !ACTIVE_REQUEST_STATES.includes(nextState);

  if (operation === OPERATION.PLAN_INITIALIZATION) {
    const report = validateKernelInitializationCompatibility({
      request,
      snapshot,
      nowMs,
    });

    issues.push(...report.issues);

    if (
      requestHistory.length >= KERNEL_LIFECYCLE_LIMITS.maximumRequestHistory
    ) {
      issues.push(
        issue(
          CODE.RESOURCE_LIMIT_EXCEEDED,
          "requestHistory",
          "Initialization request history is full.",
        ),
      );
    }

    if (report.valid) {
      activeRequestId = request.id;
    }
  } else if (ACTIVE_REQUEST_STATES.includes(snapshot.state)) {
    const report = validateActiveInitialization({
      request,

      snapshot,

      nowMs,

      allowExpired:
        operation === OPERATION.DECLARE_TIMEOUT ||
        operation === OPERATION.DECLARE_CANCELLATION ||
        operation === OPERATION.DECLARE_FAILURE,
    });

    issues.push(...report.issues);

    if (operation === OPERATION.DECLARE_TIMEOUT && !report.timedOut) {
      issues.push(
        issue(
          CODE.INVALID_TIMEOUT,
          "request",
          "Initialization request has not expired.",
        ),
      );
    }
  } else if (request !== null) {
    issues.push(
      issue(
        CODE.INVALID_REQUEST,
        "request",
        "This transition does not accept an initialization request.",
      ),
    );
  }

  if (operation === OPERATION.VALIDATE_READINESS) {
    issues.push(...inspectKernelLifecycleReadiness(snapshot).issues);
  }

  if (
    operation === OPERATION.PLAN_DISPOSAL &&
    snapshot.activeRequestId !== null
  ) {
    issues.push(
      issue(
        CODE.CONCURRENT_REQUEST,
        "activeRequestId",
        "Active initialization must be resolved first.",
      ),
    );
  }

  if (consumesActiveRequest) {
    if (
      requestHistory.length >= KERNEL_LIFECYCLE_LIMITS.maximumRequestHistory
    ) {
      issues.push(
        issue(
          CODE.RESOURCE_LIMIT_EXCEEDED,
          "requestHistory",
          "Request history capacity exceeded.",
        ),
      );
    } else {
      requestHistory.push(snapshot.activeRequestId);

      activeRequestId = null;
    }
  }

  if (issues.length > 0) {
    return createBlockedProposal(issues);
  }

  const after = {
    ...cloneData(snapshot),

    revision: snapshot.revision + 1,

    state: nextState,

    activeRequestId,

    requestHistory,

    readiness: createKernelLifecycleReadiness(nextState),
  };

  const afterReport = validateKernelLifecycleSnapshot(after);

  if (!afterReport.valid) {
    return createBlockedProposal(afterReport.issues);
  }

  return deepFreeze({
    version: KERNEL_LIFECYCLE_VERSION,

    valid: true,

    status: KERNEL_LIFECYCLE_RESULT_STATUS.VALID,

    proposalId: createKernelLifecycleIdentifier(
      {
        lifecycleId: snapshot.id,

        expectedRevision: snapshot.revision,

        operation,

        requestId: request?.id ?? null,
      },

      "kernel-transition",
    ),

    operation,

    lifecycleId: snapshot.id,

    expectedRevision: snapshot.revision,

    proposedRevision: after.revision,

    before: cloneData(snapshot),

    after,

    issues: [],

    atomic: true,

    applied: false,

    committed: false,

    executionEnabled: false,

    runtimeInitialized: false,

    runtimeVerified: false,

    executionAuthorized: false,

    workspaceMutated: false,
  });
}

export function validateKernelLifecycleTransitionProposal(proposal, input) {
  const dataReport = validateKernelLifecycleData(proposal);

  if (!dataReport.valid) {
    return dataReport;
  }

  const expected = createKernelLifecycleTransitionProposal(input);

  if (
    !expected.valid ||
    !proposal?.valid ||
    createKernelLifecycleSignature(proposal) !==
      createKernelLifecycleSignature(expected)
  ) {
    return createReport([
      issue(
        CODE.INVALID_TRANSITION,
        "proposal",
        "Proposal does not match deterministic reconstruction.",
      ),
    ]);
  }

  return createReport([], {
    proposalValidated: true,

    proposalApplied: false,
  });
}

/* =========================================================
 * Specialized lifecycle contracts
 * ========================================================= */

export function createKernelInitializationPlan(input) {
  return createKernelLifecycleTransitionProposal({
    ...input,

    operation: OPERATION.PLAN_INITIALIZATION,
  });
}

export function createKernelInitializationDeclaration(input) {
  return createKernelLifecycleTransitionProposal({
    ...input,

    operation: OPERATION.DECLARE_INITIALIZATION,
  });
}

export function createKernelReadinessContract(input) {
  return createKernelLifecycleTransitionProposal({
    ...input,

    operation: OPERATION.VALIDATE_READINESS,
  });
}

export function createKernelSuspensionContract(input) {
  return createKernelLifecycleTransitionProposal({
    ...input,

    operation: OPERATION.PLAN_SUSPENSION,
  });
}

export function createKernelResumptionContract(input) {
  return createKernelLifecycleTransitionProposal({
    ...input,

    operation: OPERATION.PLAN_RESUMPTION,
  });
}

export function createKernelDisposalContract(input) {
  return createKernelLifecycleTransitionProposal({
    ...input,

    operation: OPERATION.PLAN_DISPOSAL,
  });
}

export function createKernelCancellationContract(input) {
  return createKernelLifecycleTransitionProposal({
    ...input,

    operation: OPERATION.DECLARE_CANCELLATION,
  });
}

export function createKernelTimeoutContract(input) {
  return createKernelLifecycleTransitionProposal({
    ...input,

    operation: OPERATION.DECLARE_TIMEOUT,
  });
}

export function createKernelFailureContract(input) {
  return createKernelLifecycleTransitionProposal({
    ...input,

    operation: OPERATION.DECLARE_FAILURE,
  });
}

export function createKernelLifecycleResetContract(input) {
  return createKernelLifecycleTransitionProposal({
    ...input,

    operation: OPERATION.RESET_CONTRACT,
  });
}

/* =========================================================
 * Read-only selectors
 * ========================================================= */

export function getKernelLifecycleState(snapshot) {
  return validateKernelLifecycleSnapshot(snapshot).valid
    ? snapshot.state
    : null;
}

export function getKernelLifecycleRevision(snapshot) {
  return validateKernelLifecycleSnapshot(snapshot).valid
    ? snapshot.revision
    : null;
}

export function getKernelLifecycleReadiness(snapshot) {
  return validateKernelLifecycleSnapshot(snapshot).valid
    ? immutableCopy(snapshot.readiness)
    : null;
}

export function getKernelLifecycleDependencies(snapshot) {
  return validateKernelLifecycleSnapshot(snapshot).valid
    ? immutableCopy(snapshot.dependencies)
    : Object.freeze([]);
}

export function getKernelLifecycleDependencyById(snapshot, id) {
  return (
    getKernelLifecycleDependencies(snapshot).find(
      (dependency) => dependency.id === id,
    ) ?? null
  );
}

export function getKernelLifecycleCapabilities(snapshot) {
  return validateKernelLifecycleSnapshot(snapshot).valid
    ? immutableCopy(snapshot.capabilities)
    : Object.freeze([]);
}

export function getKernelLifecycleCapabilityById(snapshot, id) {
  return (
    getKernelLifecycleCapabilities(snapshot).find(
      (capability) => capability.id === id,
    ) ?? null
  );
}

export function getKernelLifecycleResources(snapshot) {
  return validateKernelLifecycleSnapshot(snapshot).valid
    ? immutableCopy(snapshot.resources)
    : Object.freeze([]);
}

export function getKernelLifecycleResourceById(snapshot, id) {
  return (
    getKernelLifecycleResources(snapshot).find(
      (resource) => resource.id === id,
    ) ?? null
  );
}

export function getKernelLifecycleActiveRequestId(snapshot) {
  return validateKernelLifecycleSnapshot(snapshot).valid
    ? snapshot.activeRequestId
    : null;
}

export function getKernelLifecycleRequestHistory(snapshot) {
  return validateKernelLifecycleSnapshot(snapshot).valid
    ? immutableCopy(snapshot.requestHistory)
    : Object.freeze([]);
}

export function isKernelLifecycleBusy(snapshot) {
  return (
    validateKernelLifecycleSnapshot(snapshot).valid &&
    snapshot.activeRequestId !== null
  );
}

export function isKernelLifecycleStructurallyValidated(snapshot) {
  return (
    validateKernelLifecycleSnapshot(snapshot).valid &&
    snapshot.readiness.structurallyValidated === true
  );
}

export function isKernelLifecycleRuntimeInitialized() {
  return false;
}

export function isKernelLifecycleRuntimeReady() {
  return false;
}

export function isKernelLifecycleRuntimeVerified() {
  return false;
}

export function isKernelLifecycleExecutionAuthorized() {
  return false;
}

export function isKernelLifecycleExecutionEnabled() {
  return false;
}

export function isKernelLifecycleInitializationEnabled() {
  return false;
}

export function isKernelLifecycleDisposalEnabled() {
  return false;
}

export function getKernelLifecycleStatistics(snapshot) {
  const validation = validateKernelLifecycleSnapshot(snapshot);

  if (!validation.valid) {
    return deepFreeze({
      valid: false,

      state: null,

      revision: null,

      dependencyCount: 0,

      capabilityCount: 0,

      resourceCount: 0,

      activeRequestCount: 0,

      consumedRequestCount: 0,

      runtimeInitialized: false,

      executionAuthorized: false,
    });
  }

  return deepFreeze({
    valid: true,

    state: snapshot.state,

    revision: snapshot.revision,

    dependencyCount: snapshot.dependencies.length,

    structurallyValidatedDependencyCount: snapshot.dependencies.filter(
      (dependency) =>
        dependency.status ===
        KERNEL_LIFECYCLE_DEPENDENCY_STATUS.STRUCTURALLY_VALIDATED,
    ).length,

    capabilityCount: snapshot.capabilities.length,

    requiredCapabilityCount: snapshot.requiredCapabilityIds.length,

    resourceCount: snapshot.resources.length,

    allocatedResourceCount: 0,

    activeRequestCount: snapshot.activeRequestId === null ? 0 : 1,

    consumedRequestCount: snapshot.requestHistory.length,

    remainingRequestHistoryCapacity:
      KERNEL_LIFECYCLE_LIMITS.maximumRequestHistory -
      snapshot.requestHistory.length,

    structurallyValidated: snapshot.readiness.structurallyValidated,

    runtimeInitialized: false,

    runtimeVerified: false,

    executionAuthorized: false,
  });
}

/* =========================================================
 * Explicitly blocked runtime operations
 * ========================================================= */

function createRuntimeBlockedResult(operation) {
  return createReport(
    [
      issue(
        CODE.EXECUTION_FORBIDDEN,
        operation,
        "Runtime operations are disabled in Phase 6.1.8.",
      ),
    ],
    {
      operation,

      status: KERNEL_LIFECYCLE_RESULT_STATUS.BLOCKED,

      executed: false,

      committed: false,

      resourceAllocated: false,
    },
  );
}

export function initializeKernelRuntime() {
  return createRuntimeBlockedResult("initialize-kernel-runtime");
}

export function suspendKernelRuntime() {
  return createRuntimeBlockedResult("suspend-kernel-runtime");
}

export function resumeKernelRuntime() {
  return createRuntimeBlockedResult("resume-kernel-runtime");
}

export function disposeKernelRuntime() {
  return createRuntimeBlockedResult("dispose-kernel-runtime");
}

export function authorizeKernelExecution() {
  return createRuntimeBlockedResult("authorize-kernel-execution");
}

export function applyKernelLifecycleProposal() {
  return createRuntimeBlockedResult("apply-kernel-lifecycle-proposal");
}

/* =========================================================
 * Upstream integration diagnostics
 *
 * Namespace inspection avoids assuming unverified named
 * exports. No upstream initialization functions are called.
 *
 * Import-time behavior of upstream modules still requires
 * source inspection and runtime verification.
 * ========================================================= */

const UPSTREAM_MODULES = Object.freeze([
  Object.freeze({
    id: "configuration",

    path: "../config/cadKernelConfig.js",

    module: cadKernelConfig,
  }),

  Object.freeze({
    id: "constants",

    path: "../constants/cadKernelConstants.js",

    module: cadKernelConstants,
  }),

  Object.freeze({
    id: "utilities",

    path: "../utils/cadKernelUtils.js",

    module: cadKernelUtils,
  }),

  Object.freeze({
    id: "types",

    path: "./kernelTypes.js",

    module: kernelTypes,
  }),

  Object.freeze({
    id: "validation",

    path: "./kernelValidation.js",

    module: kernelValidation,
  }),

  Object.freeze({
    id: "registry",

    path: "./kernelRegistry.js",

    module: kernelRegistry,
  }),

  Object.freeze({
    id: "capabilities",

    path: "./kernelCapabilities.js",

    module: kernelCapabilities,
  }),
]);

export function inspectKernelLifecycleDependencies() {
  const modules = UPSTREAM_MODULES.map((dependency) => {
    const exports = Object.keys(dependency.module).sort();

    return {
      id: dependency.id,

      path: dependency.path,

      namespaceAvailable: true,

      exportCount: exports.length,

      exports: exports.slice(0, 512),

      exportsTruncated: exports.length > 512,

      contractCompatibilityVerified: false,

      importSideEffectsVerified: false,

      runtimeVerified: false,

      status: "unverified",
    };
  });

  return deepFreeze({
    moduleCount: modules.length,

    modules,

    namespaceInspectionComplete: true,

    upstreamContractsVerified: false,

    runtimeVerified: false,

    executionAuthorized: false,
  });
}

/* =========================================================
 * Restriction diagnostics
 * ========================================================= */

export function inspectKernelLifecycleRestrictions() {
  const entries = Object.entries(KERNEL_LIFECYCLE_RESTRICTIONS).map(
    ([id, enabled]) => ({
      id,

      enabled,

      passed: enabled === false,
    }),
  );

  return deepFreeze({
    valid: entries.every((entry) => entry.passed),

    restrictionCount: entries.length,

    entries,

    localRestrictionsVerified: entries.every((entry) => entry.passed),

    upstreamRestrictionsVerified: false,

    runtimeEnforcementVerified: false,
  });
}

export function inspectKernelLifecycleTransitionContracts() {
  const issues = [];

  let transitionCount = 0;

  Object.entries(KERNEL_LIFECYCLE_TRANSITIONS).forEach(([from, operations]) => {
    Object.entries(operations).forEach(([operation, to]) => {
      transitionCount += 1;

      issues.push(
        ...validateKernelLifecycleTransition({
          from,
          operation,
          to,
        }).issues,
      );
    });
  });

  return createReport(issues, {
    transitionCount,

    contractStateCount: KERNEL_LIFECYCLE_CONTRACT_STATES.length,

    runtimeStateCount: KERNEL_LIFECYCLE_RUNTIME_STATES.length,

    runtimeTransitionsEnabled: false,
  });
}

/* =========================================================
 * Upstream compatibility status
 * ========================================================= */

export function validateKernelLifecycleCompatibility() {
  const dependencies = inspectKernelLifecycleDependencies();

  const restrictions = inspectKernelLifecycleRestrictions();

  const transitions = inspectKernelLifecycleTransitionContracts();

  const issues = [...transitions.issues];

  if (!restrictions.valid) {
    issues.push(
      issue(
        CODE.UNAUTHORIZED_ACTIVATION,
        "restrictions",
        "A local lifecycle restriction is enabled.",
      ),
    );
  }

  issues.push(
    issue(
      CODE.UPSTREAM_UNVERIFIED,
      "upstream",
      "Actual registry, capability and validation contracts require reconciliation.",
    ),
  );

  return createReport(issues, {
    status: KERNEL_LIFECYCLE_RESULT_STATUS.UNVERIFIED,

    dependencies,

    restrictions,

    transitions,

    localContractsValid: restrictions.valid && transitions.valid,

    upstreamIntegrationVerified: false,

    integrationReady: false,
  });
}

/* =========================================================
 * Self-check fixtures
 *
 * Fixtures contain only local descriptor declarations.
 * They are not evidence of upstream or runtime readiness.
 * ========================================================= */

function createSelfCheckSnapshot({ declaredReady = false } = {}) {
  const dependencies = KERNEL_LIFECYCLE_REQUIRED_DEPENDENCIES.map((id) =>
    createKernelLifecycleDependency({
      id,

      status: declaredReady
        ? KERNEL_LIFECYCLE_DEPENDENCY_STATUS.STRUCTURALLY_VALIDATED
        : KERNEL_LIFECYCLE_DEPENDENCY_STATUS.UNVERIFIED,
    }),
  );

  return createKernelLifecycleSnapshot({
    kernelId: "kernel-lifecycle-fixture",

    registryReference: createKernelLifecycleReference({
      id: "fixture-registry",

      revision: 1,

      contentToken: "fixture-registry-content",

      contractValidated: declaredReady,
    }),

    capabilityReference: createKernelLifecycleReference({
      id: "fixture-capabilities",

      revision: 1,

      contentToken: "fixture-capability-content",

      contractValidated: declaredReady,
    }),

    dependencies,

    capabilities: [
      createKernelLifecycleCapability({
        id: "fixture-capability",

        status: declaredReady
          ? KERNEL_LIFECYCLE_CAPABILITY_STATUS.STRUCTURALLY_VALIDATED
          : KERNEL_LIFECYCLE_CAPABILITY_STATUS.UNVERIFIED,
      }),
    ],

    requiredCapabilityIds: ["fixture-capability"],
  });
}

function createSelfCheckRequest(snapshot) {
  return createKernelInitializationRequest({
    snapshot,

    requestedAtMs: 1000,

    timeoutMs: 30000,
  });
}

function proposeForSelfCheck(
  snapshot,
  operation,
  request = null,
  nowMs = 1100,
) {
  return createKernelLifecycleTransitionProposal({
    snapshot,

    operation,

    request,

    nowMs,

    expectedToken: createKernelLifecycleRevisionToken(snapshot),
  });
}

function createSelfCheckInitializationChain() {
  const snapshot = createSelfCheckSnapshot({
    declaredReady: true,
  });

  const request = createSelfCheckRequest(snapshot);

  const planned = proposeForSelfCheck(
    snapshot,

    OPERATION.PLAN_INITIALIZATION,

    request,
  );

  if (!planned.valid) {
    throw new Error("Fixture initialization plan failed.");
  }

  const declared = proposeForSelfCheck(
    planned.after,

    OPERATION.DECLARE_INITIALIZATION,

    request,
  );

  if (!declared.valid) {
    throw new Error("Fixture initialization declaration failed.");
  }

  const validated = proposeForSelfCheck(
    declared.after,

    OPERATION.VALIDATE_READINESS,

    request,
  );

  if (!validated.valid) {
    throw new Error("Fixture readiness validation failed.");
  }

  return {
    snapshot,

    request,

    planned,

    declared,

    validated,
  };
}

/* =========================================================
 * Deterministic lifecycle self-checks
 * ========================================================= */

export function runKernelLifecycleSelfChecks() {
  const checks = [];

  function check(id, label, evaluate) {
    try {
      const passed = evaluate() === true;

      checks.push({
        id,

        label,

        passed,

        status: passed ? "passed" : "failed",

        evidence: "local-self-check",
      });
    } catch (error) {
      checks.push({
        id,

        label,

        passed: false,

        status: "failed",

        message:
          error instanceof Error
            ? error.message.slice(0, 512)
            : "Self-check failed.",

        evidence: "local-self-check",
      });
    }
  }

  check(
    "lifecycle-001",

    "Coordinate contract",

    () =>
      validateKernelLifecycleCoordinates(KERNEL_LIFECYCLE_COORDINATES).valid,
  );

  check(
    "lifecycle-002",

    "All local restrictions disabled",

    () => inspectKernelLifecycleRestrictions().valid,
  );

  check(
    "lifecycle-003",

    "Transition table validity",

    () => inspectKernelLifecycleTransitionContracts().valid,
  );

  check(
    "lifecycle-004",

    "Deterministic lifecycle identifiers",

    () =>
      createKernelLifecycleIdentifier({
        a: 1,
        b: 2,
      }) ===
      createKernelLifecycleIdentifier({
        b: 2,
        a: 1,
      }),
  );

  check(
    "lifecycle-005",

    "Invalid identifier rejection",

    () =>
      !isKernelLifecycleIdentifier("__proto__") &&
      !isKernelLifecycleIdentifier("invalid id"),
  );

  check(
    "lifecycle-006",

    "Invalid revision rejection",

    () => !isKernelLifecycleRevision(-1) && !isKernelLifecycleRevision(1.5),
  );

  check(
    "lifecycle-007",

    "Non-finite value rejection",

    () =>
      !validateKernelLifecycleData({
        value: Infinity,
      }).valid,
  );

  check(
    "lifecycle-008",

    "Circular reference rejection",

    () => {
      const value = {};

      value.self = value;

      return !validateKernelLifecycleData(value).valid;
    },
  );

  check(
    "lifecycle-009",

    "Native object rejection",

    () => !validateKernelLifecycleData(new Date(0)).valid,
  );

  check(
    "lifecycle-010",

    "Accessor rejection without invocation",

    () => {
      let invoked = false;

      const value = {};

      Object.defineProperty(value, "unsafe", {
        enumerable: true,

        get() {
          invoked = true;

          return 1;
        },
      });

      return !validateKernelLifecycleData(value).valid && invoked === false;
    },
  );

  check(
    "lifecycle-011",

    "Sparse array rejection",

    () => !validateKernelLifecycleData(new Array(3)).valid,
  );

  check(
    "lifecycle-012",

    "Default snapshot validity",

    () => validateKernelLifecycleSnapshot(createSelfCheckSnapshot()).valid,
  );

  check(
    "lifecycle-013",

    "Snapshot deep immutability",

    () => {
      const snapshot = createSelfCheckSnapshot();

      return (
        Object.isFrozen(snapshot) &&
        Object.isFrozen(snapshot.dependencies) &&
        Object.isFrozen(snapshot.dependencies[0]) &&
        Object.isFrozen(snapshot.readiness)
      );
    },
  );

  check(
    "lifecycle-014",

    "Runtime state rejection",

    () =>
      !validateKernelLifecycleSnapshot({
        ...createSelfCheckSnapshot(),

        state: STATE.READY,
      }).valid,
  );

  check(
    "lifecycle-015",

    "Unauthorized execution rejection",

    () =>
      !validateKernelLifecycleSnapshot({
        ...createSelfCheckSnapshot(),

        executionAuthorized: true,
      }).valid,
  );

  check(
    "lifecycle-016",

    "Missing dependency rejection",

    () => !validateKernelLifecycleDependencies([]).valid,
  );

  check(
    "lifecycle-017",

    "Duplicate dependency rejection",

    () => {
      const dependencies = createDefaultKernelLifecycleDependencies();

      return !validateKernelLifecycleDependencies([
        ...dependencies,

        dependencies[0],
      ]).valid;
    },
  );

  check(
    "lifecycle-018",

    "Unverified dependency readiness blocked",

    () =>
      !inspectKernelLifecycleDependencyReadiness(
        createDefaultKernelLifecycleDependencies(),
      ).valid,
  );

  check(
    "lifecycle-019",

    "Missing capability rejection",

    () =>
      !validateKernelLifecycleCapabilityCompatibility(
        ["missing-capability"],

        [],
      ).valid,
  );

  check(
    "lifecycle-020",

    "Resource allocation rejection",

    () => {
      const snapshot = createSelfCheckSnapshot();

      const resource = createKernelLifecycleResource({
        id: "fixture-resource",

        type: KERNEL_LIFECYCLE_RESOURCE_TYPE.WASM_INSTANCE,

        ownerLifecycleId: snapshot.id,
      });

      return !validateKernelLifecycleResource({
        ...resource,

        allocated: true,
      }).valid;
    },
  );

  check(
    "lifecycle-021",

    "Initialization request validity",

    () =>
      validateKernelInitializationRequest(
        createSelfCheckRequest(createSelfCheckSnapshot()),
      ).valid,
  );

  check(
    "lifecycle-022",

    "Deterministic initialization requests",

    () => {
      const snapshot = createSelfCheckSnapshot();

      return (
        createSelfCheckRequest(snapshot).id ===
        createSelfCheckRequest(snapshot).id
      );
    },
  );

  check(
    "lifecycle-023",

    "Invalid timeout rejection",

    () =>
      !tryCreateKernelInitializationRequest({
        snapshot: createSelfCheckSnapshot(),

        requestedAtMs: 1000,

        timeoutMs: -1,
      }).ok,
  );

  check(
    "lifecycle-024",

    "Timeout boundary detection",

    () => {
      const request = createSelfCheckRequest(createSelfCheckSnapshot());

      return (
        inspectKernelInitializationTimeout(
          request,

          request.deadlineMs - 1,
        ).valid &&
        inspectKernelInitializationTimeout(
          request,

          request.deadlineMs,
        ).timedOut
      );
    },
  );

  check(
    "lifecycle-025",

    "Stale lifecycle revision rejection",

    () => {
      const snapshot = createSelfCheckSnapshot();

      const token = createKernelLifecycleRevisionToken(snapshot);

      return !validateKernelLifecycleRevisionToken(
        token,

        {
          ...snapshot,

          revision: snapshot.revision + 1,
        },
      ).valid;
    },
  );

  check(
    "lifecycle-026",

    "Same-revision content change rejection",

    () => {
      const snapshot = createSelfCheckSnapshot();

      const token = createKernelLifecycleRevisionToken(snapshot);

      const changed = {
        ...snapshot,

        registryReference: createKernelLifecycleReference({
          ...snapshot.registryReference,

          contentToken: "changed-content",
        }),
      };

      return !validateKernelLifecycleRevisionToken(
        token,

        changed,
      ).valid;
    },
  );

  check(
    "lifecycle-027",

    "Stale registry reference rejection",

    () => {
      const reference = createKernelLifecycleReference({
        id: "registry-fixture",
      });

      return !validateKernelLifecycleReferenceRevision(
        reference,

        {
          ...reference,

          revision: 1,
        },

        "registry",
      ).valid;
    },
  );

  check(
    "lifecycle-028",

    "Stale capability reference rejection",

    () => {
      const reference = createKernelLifecycleReference({
        id: "capability-fixture",
      });

      return !validateKernelLifecycleReferenceRevision(
        reference,

        {
          ...reference,

          revision: 1,
        },

        "capabilities",
      ).valid;
    },
  );

  check(
    "lifecycle-029",

    "Unsupported transition rejection",

    () =>
      !canTransitionKernelLifecycle(
        STATE.UNINITIALIZED,

        OPERATION.VALIDATE_READINESS,
      ),
  );

  check(
    "lifecycle-030",

    "Initialization plan remains unapplied",

    () => {
      const snapshot = createSelfCheckSnapshot();

      const proposal = proposeForSelfCheck(
        snapshot,

        OPERATION.PLAN_INITIALIZATION,

        createSelfCheckRequest(snapshot),
      );

      return (
        proposal.valid &&
        proposal.applied === false &&
        proposal.committed === false &&
        snapshot.state === STATE.UNINITIALIZED &&
        proposal.after.state === STATE.INITIALIZATION_PLANNED
      );
    },
  );

  check(
    "lifecycle-031",

    "Duplicate initialization blocked",

    () => {
      const { planned, request } = createSelfCheckInitializationChain();

      return !proposeForSelfCheck(
        planned.after,

        OPERATION.PLAN_INITIALIZATION,

        request,
      ).valid;
    },
  );

  check(
    "lifecycle-032",

    "Concurrent initialization blocked",

    () => {
      const { planned } = createSelfCheckInitializationChain();

      return !inspectKernelLifecycleConcurrency(
        planned.after,

        "another-request",
      ).valid;
    },
  );

  check(
    "lifecycle-033",

    "Structural readiness transition",

    () => {
      const { validated } = createSelfCheckInitializationChain();

      return (
        validated.after.state === STATE.STRUCTURALLY_VALIDATED &&
        validated.after.readiness.structurallyValidated === true
      );
    },
  );

  check(
    "lifecycle-034",

    "Structural readiness never authorizes execution",

    () => {
      const { validated } = createSelfCheckInitializationChain();

      return (
        validated.after.runtimeInitialized === false &&
        validated.after.runtimeVerified === false &&
        validated.after.executionAuthorized === false
      );
    },
  );

  check(
    "lifecycle-035",

    "Consumed initialization request tracking",

    () => {
      const { validated, request } = createSelfCheckInitializationChain();

      return (
        validated.after.activeRequestId === null &&
        validated.after.requestHistory.includes(request.id)
      );
    },
  );

  check(
    "lifecycle-036",

    "Suspension remains a planning contract",

    () => {
      const { validated } = createSelfCheckInitializationChain();

      const proposal = proposeForSelfCheck(
        validated.after,

        OPERATION.PLAN_SUSPENSION,
      );

      return (
        proposal.valid &&
        proposal.after.state === STATE.SUSPENSION_PLANNED &&
        proposal.after.runtimeInitialized === false
      );
    },
  );

  check(
    "lifecycle-037",

    "Resumption remains a planning contract",

    () => {
      const { validated } = createSelfCheckInitializationChain();

      const suspension = proposeForSelfCheck(
        validated.after,

        OPERATION.PLAN_SUSPENSION,
      );

      const resumption = proposeForSelfCheck(
        suspension.after,

        OPERATION.PLAN_RESUMPTION,
      );

      return (
        resumption.valid && resumption.after.state === STATE.RESUMPTION_PLANNED
      );
    },
  );

  check(
    "lifecycle-038",

    "Cancellation descriptor validity",

    () => {
      const request = createSelfCheckRequest(createSelfCheckSnapshot());

      const cancellation = createKernelLifecycleCancellation({
        request,

        cancelledAtMs: 1200,
      });

      return (
        cancellation.cancellationDeclared &&
        !cancellation.runtimeCancellationExecuted
      );
    },
  );

  check(
    "lifecycle-039",

    "Cancellation transition",

    () => {
      const { planned, request } = createSelfCheckInitializationChain();

      const cancellation = proposeForSelfCheck(
        planned.after,

        OPERATION.DECLARE_CANCELLATION,

        request,
      );

      return (
        cancellation.valid &&
        cancellation.after.state === STATE.CANCELLATION_DECLARED &&
        cancellation.after.activeRequestId === null
      );
    },
  );

  check(
    "lifecycle-040",

    "Premature timeout rejected",

    () => {
      const { planned, request } = createSelfCheckInitializationChain();

      return !proposeForSelfCheck(
        planned.after,

        OPERATION.DECLARE_TIMEOUT,

        request,

        1200,
      ).valid;
    },
  );

  check(
    "lifecycle-041",

    "Expired initialization contract",

    () => {
      const { planned, request } = createSelfCheckInitializationChain();

      const timeout = proposeForSelfCheck(
        planned.after,

        OPERATION.DECLARE_TIMEOUT,

        request,

        request.deadlineMs,
      );

      return timeout.valid && timeout.after.state === STATE.TIMED_OUT;
    },
  );

  check(
    "lifecycle-042",

    "Disposal planning contract",

    () => {
      const snapshot = createSelfCheckSnapshot();

      const proposal = proposeForSelfCheck(
        snapshot,

        OPERATION.PLAN_DISPOSAL,
      );

      return (
        proposal.valid &&
        proposal.after.state === STATE.DISPOSAL_PLANNED &&
        proposal.applied === false
      );
    },
  );

  check(
    "lifecycle-043",

    "Runtime initialization blocked",

    () => !initializeKernelRuntime().valid,
  );

  check(
    "lifecycle-044",

    "Runtime disposal blocked",

    () => !disposeKernelRuntime().valid,
  );

  check(
    "lifecycle-045",

    "Execution authorization blocked",

    () => !authorizeKernelExecution().valid,
  );

  check(
    "lifecycle-046",

    "Lifecycle proposal application blocked",

    () => !applyKernelLifecycleProposal().valid,
  );

  check(
    "lifecycle-047",

    "Read-only selector immutability",

    () =>
      Object.isFrozen(
        getKernelLifecycleDependencies(createSelfCheckSnapshot()),
      ),
  );

  check(
    "lifecycle-048",

    "Acceptance gates preserved",

    () =>
      KERNEL_LIFECYCLE_ACCEPTANCE_GATES.deferredPhaseThreeSteps === 5 &&
      !KERNEL_LIFECYCLE_ACCEPTANCE_GATES.phaseFourTechnicallyAccepted &&
      !KERNEL_LIFECYCLE_ACCEPTANCE_GATES.phaseFiveTechnicallyAccepted &&
      !KERNEL_LIFECYCLE_ACCEPTANCE_GATES.phaseSixTechnicallyAccepted,
  );

  check(
    "lifecycle-049",

    "Unverified upstream integration remains blocked",

    () => !validateKernelLifecycleCompatibility().valid,
  );

  check(
    "lifecycle-050",

    "Deterministic proposal reconstruction",

    () => {
      const snapshot = createSelfCheckSnapshot();

      const request = createSelfCheckRequest(snapshot);

      const input = {
        snapshot,

        request,

        operation: OPERATION.PLAN_INITIALIZATION,

        nowMs: 1100,

        expectedToken: createKernelLifecycleRevisionToken(snapshot),
      };

      const proposal = createKernelLifecycleTransitionProposal(input);

      return validateKernelLifecycleTransitionProposal(
        proposal,

        input,
      ).valid;
    },
  );

  const passed = checks.filter((entry) => entry.passed).length;

  const failed = checks.length - passed;

  return deepFreeze({
    version: KERNEL_LIFECYCLE_VERSION,

    phase: KERNEL_LIFECYCLE_PHASE,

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

    localSelfChecksExecuted: true,

    upstreamIntegrationVerified: false,

    runtimeVerified: false,

    technicalAcceptancePassed: false,

    executionAuthorized: false,
  });
}

/* =========================================================
 * Lifecycle integration diagnostics
 * ========================================================= */

export function createKernelLifecycleDiagnostics({
  snapshot = null,

  includeSelfChecks = false,
} = {}) {
  const compatibility = validateKernelLifecycleCompatibility();

  const snapshotValidation =
    snapshot === null ? null : validateKernelLifecycleSnapshot(snapshot);

  const readiness = snapshotValidation?.valid
    ? inspectKernelLifecycleReadiness(snapshot)
    : null;

  const selfChecks = includeSelfChecks ? runKernelLifecycleSelfChecks() : null;

  return deepFreeze({
    version: KERNEL_LIFECYCLE_VERSION,

    phase: KERNEL_LIFECYCLE_PHASE,

    contractVersion: KERNEL_LIFECYCLE_CONTRACT_VERSION,

    mode: KERNEL_LIFECYCLE_MODE,

    status: "unverified",

    coordinates: KERNEL_LIFECYCLE_COORDINATES,

    restrictions: KERNEL_LIFECYCLE_RESTRICTIONS,

    acceptanceGates: KERNEL_LIFECYCLE_ACCEPTANCE_GATES,

    limits: KERNEL_LIFECYCLE_LIMITS,

    compatibility,

    snapshotValidation,

    readiness,

    statistics: snapshotValidation?.valid
      ? getKernelLifecycleStatistics(snapshot)
      : null,

    selfChecks,

    localSelfChecksExecuted: selfChecks !== null,

    upstreamIntegrationVerified: false,

    browserRuntimeVerified: false,

    wasmRuntimeVerified: false,

    openCascadeRuntimeVerified: false,

    geometryWorkerRuntimeVerified: false,

    initializationEnabled: false,

    executionEnabled: false,

    runtimeInitialized: false,

    runtimeVerified: false,

    executionAuthorized: false,

    workspaceMutated: false,

    technicallyAccepted: false,

    deferredPhaseThreeSteps: 5,
  });
}

export function getKernelLifecycleFailedChecks(report) {
  const checks = report?.selfChecks?.checks ?? report?.checks ?? [];

  if (!Array.isArray(checks)) {
    return Object.freeze([]);
  }

  return immutableCopy(checks.filter((entry) => entry?.passed === false));
}

export function serializeKernelLifecycleReport(report, spacing = 2) {
  const safeSpacing = Number.isInteger(spacing)
    ? Math.max(0, Math.min(4, spacing))
    : 2;

  return JSON.stringify(
    cloneData(report),

    null,

    safeSpacing,
  );
}

export function printKernelLifecycleReport(report) {
  return serializeKernelLifecycleReport(report);
}

/* =========================================================
 * Public lifecycle status
 * ========================================================= */

export function getKernelLifecycleStatus() {
  return deepFreeze({
    version: KERNEL_LIFECYCLE_VERSION,

    phase: KERNEL_LIFECYCLE_PHASE,

    mode: KERNEL_LIFECYCLE_MODE,

    contractManagementAvailable: true,

    lifecycleDescriptorAvailable: true,

    initializationContractAvailable: true,

    readinessContractAvailable: true,

    suspensionContractAvailable: true,

    disposalContractAvailable: true,

    runtimeInitializationEnabled: false,

    runtimeInitialized: false,

    runtimeVerified: false,

    executionEnabled: false,

    executionAuthorized: false,

    upstreamIntegrationVerified: false,

    technicalAcceptancePassed: false,

    deferredPhaseThreeSteps: 5,
  });
}

/* =========================================================
 * Default read-only lifecycle service
 * ========================================================= */

const kernelLifecycleService = Object.freeze({
  version: KERNEL_LIFECYCLE_VERSION,

  phase: KERNEL_LIFECYCLE_PHASE,

  mode: KERNEL_LIFECYCLE_MODE,

  states: KERNEL_LIFECYCLE_STATE,

  operations: KERNEL_LIFECYCLE_OPERATION,

  readinessLevels: KERNEL_LIFECYCLE_READINESS,

  restrictions: KERNEL_LIFECYCLE_RESTRICTIONS,

  limits: KERNEL_LIFECYCLE_LIMITS,

  createIdentifier: createKernelLifecycleIdentifier,

  createSignature: createKernelLifecycleSignature,

  validateData: validateKernelLifecycleData,

  createDependency: createKernelLifecycleDependency,

  validateDependency: validateKernelLifecycleDependency,

  validateDependencies: validateKernelLifecycleDependencies,

  inspectDependencyReadiness: inspectKernelLifecycleDependencyReadiness,

  createResource: createKernelLifecycleResource,

  validateResource: validateKernelLifecycleResource,

  validateResources: validateKernelLifecycleResources,

  createReference: createKernelLifecycleReference,

  validateReference: validateKernelLifecycleReference,

  validateReferenceRevision: validateKernelLifecycleReferenceRevision,

  createCapability: createKernelLifecycleCapability,

  validateCapabilityCompatibility:
    validateKernelLifecycleCapabilityCompatibility,

  createSnapshot: createKernelLifecycleSnapshot,

  tryCreateSnapshot: tryCreateKernelLifecycleSnapshot,

  validateSnapshot: validateKernelLifecycleSnapshot,

  createRevisionToken: createKernelLifecycleRevisionToken,

  validateRevisionToken: validateKernelLifecycleRevisionToken,

  getAllowedOperations: getKernelLifecycleAllowedOperations,

  getNextState: getKernelLifecycleNextState,

  canTransition: canTransitionKernelLifecycle,

  validateTransition: validateKernelLifecycleTransition,

  createInitializationRequest: createKernelInitializationRequest,

  tryCreateInitializationRequest: tryCreateKernelInitializationRequest,

  validateInitializationRequest: validateKernelInitializationRequest,

  validateInitializationCompatibility:
    validateKernelInitializationCompatibility,

  inspectTimeout: inspectKernelInitializationTimeout,

  createCancellation: createKernelLifecycleCancellation,

  createTimeoutDescriptor: createKernelLifecycleTimeoutDescriptor,

  inspectReadiness: inspectKernelLifecycleReadiness,

  inspectConcurrency: inspectKernelLifecycleConcurrency,

  createTransitionProposal: createKernelLifecycleTransitionProposal,

  validateTransitionProposal: validateKernelLifecycleTransitionProposal,

  createInitializationPlan: createKernelInitializationPlan,

  createInitializationDeclaration: createKernelInitializationDeclaration,

  createReadinessContract: createKernelReadinessContract,

  createSuspensionContract: createKernelSuspensionContract,

  createResumptionContract: createKernelResumptionContract,

  createDisposalContract: createKernelDisposalContract,

  createCancellationContract: createKernelCancellationContract,

  createTimeoutContract: createKernelTimeoutContract,

  createFailureContract: createKernelFailureContract,

  createResetContract: createKernelLifecycleResetContract,

  getState: getKernelLifecycleState,

  getRevision: getKernelLifecycleRevision,

  getReadiness: getKernelLifecycleReadiness,

  getDependencies: getKernelLifecycleDependencies,

  getCapabilities: getKernelLifecycleCapabilities,

  getResources: getKernelLifecycleResources,

  getActiveRequestId: getKernelLifecycleActiveRequestId,

  getRequestHistory: getKernelLifecycleRequestHistory,

  getStatistics: getKernelLifecycleStatistics,

  isBusy: isKernelLifecycleBusy,

  isStructurallyValidated: isKernelLifecycleStructurallyValidated,

  isRuntimeInitialized: isKernelLifecycleRuntimeInitialized,

  isRuntimeVerified: isKernelLifecycleRuntimeVerified,

  isExecutionAuthorized: isKernelLifecycleExecutionAuthorized,

  isExecutionEnabled: isKernelLifecycleExecutionEnabled,

  initializeRuntime: initializeKernelRuntime,

  suspendRuntime: suspendKernelRuntime,

  resumeRuntime: resumeKernelRuntime,

  disposeRuntime: disposeKernelRuntime,

  authorizeExecution: authorizeKernelExecution,

  applyProposal: applyKernelLifecycleProposal,

  inspectDependencies: inspectKernelLifecycleDependencies,

  inspectRestrictions: inspectKernelLifecycleRestrictions,

  validateCompatibility: validateKernelLifecycleCompatibility,

  runSelfChecks: runKernelLifecycleSelfChecks,

  createDiagnostics: createKernelLifecycleDiagnostics,

  getFailedChecks: getKernelLifecycleFailedChecks,

  serializeReport: serializeKernelLifecycleReport,

  printReport: printKernelLifecycleReport,

  getStatus: getKernelLifecycleStatus,
});

export default kernelLifecycleService;

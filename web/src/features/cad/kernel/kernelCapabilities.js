/**
 * @file kernelCapabilities.js
 * @module JewelCAD/Kernel/Capabilities
 * @phase 6
 * @step 6.1.7
 *
 * Centralized contract-only CAD kernel capability management.
 *
 * Capability declarations and structural validation never
 * authorize runtime execution.
 */

import * as kernelConfig from "../config/cadKernelConfig.js";
import * as kernelConstants from "../constants/cadKernelConstants.js";
import * as kernelUtils from "../utils/cadKernelUtils.js";
import * as kernelTypes from "./kernelTypes.js";
import * as kernelValidation from "./kernelValidation.js";
import * as registry from "./kernelRegistry.js";

/* =========================================================
 * MODULE INFORMATION
 * ======================================================= */

export const KERNEL_CAPABILITIES_VERSION = "1.0.0";
export const KERNEL_CAPABILITIES_PHASE = "6.1.7";
export const KERNEL_CAPABILITIES_CONTRACT_VERSION = 1;
export const KERNEL_CAPABILITIES_MODE = "contract-only";

export const KERNEL_CAPABILITIES_EXECUTION_ENABLED = false;
export const KERNEL_CAPABILITIES_MUTATION_ENABLED = false;
export const KERNEL_CAPABILITIES_RUNTIME_VERIFIED = false;
export const KERNEL_CAPABILITIES_ACCEPTANCE_GRANTED = false;

/* =========================================================
 * INTERNAL UTILITIES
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

function deepFreeze(value) {
  if (value !== null && typeof value === "object") {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }

  return value;
}

function immutableCopy(value) {
  return deepFreeze(JSON.parse(JSON.stringify(value)));
}

function compareIdentifiers(first, second) {
  return first === second ? 0 : first < second ? -1 : 1;
}

function uniqueSorted(values) {
  return [...new Set(values)].sort(compareIdentifiers);
}

function isIdentifier(value) {
  return (
    typeof value === "string" &&
    /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(value) &&
    !["constructor", "prototype", "__proto__"].includes(value)
  );
}

function isRevision(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function isPositiveInteger(value) {
  return Number.isSafeInteger(value) && value > 0;
}

function canonicalize(value) {
  if (Array.isArray(value)) {
    return value.map(canonicalize);
  }

  if (isPlainObject(value)) {
    return Object.fromEntries(
      Object.keys(value)
        .sort(compareIdentifiers)
        .map((key) => [key, canonicalize(value[key])]),
    );
  }

  return value;
}

function canonicalString(value) {
  return JSON.stringify(canonicalize(value));
}

function byteLength(value) {
  return new TextEncoder().encode(value).byteLength;
}

function sameContract(first, second) {
  return canonicalString(first) === canonicalString(second);
}

/* =========================================================
 * COORDINATE CONTRACT
 * ======================================================= */

export const KERNEL_CAPABILITIES_COORDINATES = deepFreeze({
  handedness: "right",
  upAxis: "Y",
  lengthUnit: "mm",
  angleUnit: "rad",
});

/* =========================================================
 * RESOURCE LIMITS
 *
 * Local conservative ceilings.
 * Upstream configuration may impose stricter limits.
 * ======================================================= */

export const KERNEL_CAPABILITIES_LIMITS = deepFreeze({
  maximumCapabilities: 64,
  maximumDependenciesPerCapability: 16,
  maximumDependencyEdges: 512,
  maximumDependencyDepth: 32,

  maximumOperationMappings: 128,
  maximumPrimitiveMappings: 64,
  maximumFeatureMappings: 128,
  maximumGeometryMappings: 64,
  maximumTopologyMappings: 64,

  maximumMappings: 448,
  maximumIdentifierLength: 128,
  maximumLabelLength: 128,

  maximumDescriptorBytes: 32768,
  maximumEnvironmentBytes: 16384,
  maximumSnapshotBytes: 2097152,
  maximumRevisionTokenBytes: 8388608,

  maximumDataDepth: 32,
  maximumDataNodes: 150000,
  maximumIssues: 250,

  maximumWorkers: 1,
  maximumWasmMemoryBytes: 268435456,
  maximumNativeHandles: 0,
  maximumConcurrentOperations: 0,
  maximumQueuedOperations: 0,
});

/* =========================================================
 * CAPABILITY LIFECYCLE
 * ======================================================= */

export const KERNEL_CAPABILITY_STAGE = deepFreeze({
  PLANNED: "planned",
  DECLARED: "declared",
  STRUCTURALLY_VALIDATED: "structurally-validated",
  RUNTIME_VERIFIED: "runtime-verified",
  EXECUTION_AUTHORIZED: "execution-authorized",
});

export const KERNEL_CAPABILITY_STAGES = Object.freeze(
  Object.values(KERNEL_CAPABILITY_STAGE),
);

export const KERNEL_CAPABILITY_AVAILABILITY = deepFreeze({
  UNKNOWN: "unknown",
  UNAVAILABLE: "unavailable",
  DECLARED: "declared",
  POTENTIALLY_AVAILABLE: "potentially-available",
  UNSUPPORTED: "unsupported",
  BLOCKED: "blocked",
});

export const KERNEL_CAPABILITY_STATUS = deepFreeze({
  READY: "ready",
  INVALID: "invalid",
  BLOCKED: "blocked",
  STALE: "stale",
  UNVERIFIED: "unverified",
});

export const KERNEL_CAPABILITY_CATEGORY = deepFreeze({
  ENVIRONMENT: "environment",
  RUNTIME: "runtime",
  KERNEL: "kernel",
  GEOMETRY: "geometry",
  TOPOLOGY: "topology",
  OPERATION: "operation",
  INTEGRATION: "integration",
  MANUFACTURING: "manufacturing",
  PERSISTENCE: "persistence",
  SECURITY: "security",
});

/* =========================================================
 * CAPABILITY IDENTIFIERS
 *
 * Execution identifiers reuse Step 6.1.6 restrictions.
 * Environment identifiers are local contract descriptors.
 * ======================================================= */

export const KERNEL_CAPABILITY_ID = deepFreeze({
  BROWSER_ENVIRONMENT: "browserEnvironment",
  WASM_AVAILABILITY: "wasmAvailability",
  WORKER_AVAILABILITY: "workerAvailability",
  OPENCASCADE_AVAILABILITY: "openCascadeAvailability",
  RESOURCE_COMPATIBILITY: "resourceCompatibility",

  KERNEL_INITIALIZATION: "kernelInitialization",
  KERNEL_EXECUTION: "kernelExecution",

  WASM_INITIALIZATION: "wasmInitialization",
  WASM_EXECUTION: "wasmExecution",

  OPENCASCADE_INITIALIZATION: "openCascadeInitialization",
  OPENCASCADE_EXECUTION: "openCascadeExecution",

  GEOMETRY_WORKER_EXECUTION: "geometryWorkerExecution",
  EXACT_CAD_MODELING: "exactCadModeling",

  GEOMETRY_GENERATION: "geometryGeneration",
  TOPOLOGY_GENERATION: "topologyGeneration",

  PRIMITIVE_EXECUTION: "primitiveExecution",
  FEATURE_EXECUTION: "featureExecution",
  BOOLEAN_EXECUTION: "booleanExecution",
  TESSELLATION_EXECUTION: "tessellationExecution",

  NATIVE_HANDLE_ALLOCATION: "nativeHandleAllocation",
  HANDLER_REGISTRATION: "executableHandlerRegistration",

  REGISTRY_MUTATION: "runtimeRegistryMutation",
  WORKSPACE_MUTATION: "workspaceMutation",
  ZUSTAND_MUTATION: "zustandMutation",

  COMMAND_EXECUTION: "commandExecution",
  TRANSACTION_EXECUTION: "transactionExecution",
  TRANSACTION_COMMIT: "transactionCommit",
  TRANSACTION_ROLLBACK: "transactionRollback",

  HISTORY_RECORDING: "historyRecording",
  UNDO_EXECUTION: "undoExecution",
  REDO_EXECUTION: "redoExecution",

  MANUFACTURING_VALIDATION: "manufacturingValidation",
  GEOMETRY_EXPORT: "geometryExport",

  PROJECT_PERSISTENCE: "projectPersistence",
  PROJECT_INTEGRATION: "projectIntegration",
  BACKEND_INTEGRATION: "backendIntegration",

  TECHNICAL_ACCEPTANCE: "technicalAcceptance",
});

const ID = KERNEL_CAPABILITY_ID;

export const KERNEL_CAPABILITY_IDS = Object.freeze(
  uniqueSorted(Object.values(ID)),
);

/* =========================================================
 * VALIDATION CODES
 * ======================================================= */

export const KERNEL_CAPABILITY_CODE = deepFreeze({
  OK: "OK",
  INVALID_DATA: "INVALID_DATA",
  INVALID_IDENTIFIER: "INVALID_IDENTIFIER",
  INVALID_DESCRIPTOR: "INVALID_DESCRIPTOR",
  INVALID_STAGE: "INVALID_STAGE",
  INVALID_AVAILABILITY: "INVALID_AVAILABILITY",
  INVALID_DEPENDENCY: "INVALID_DEPENDENCY",
  INVALID_ENVIRONMENT: "INVALID_ENVIRONMENT",
  INVALID_RESOURCE_LIMIT: "INVALID_RESOURCE_LIMIT",
  INVALID_MAPPING: "INVALID_MAPPING",
  INVALID_SNAPSHOT: "INVALID_SNAPSHOT",
  INVALID_REVISION: "INVALID_REVISION",
  INVALID_TOKEN: "INVALID_TOKEN",
  INVALID_FILTER: "INVALID_FILTER",

  DUPLICATE_IDENTIFIER: "DUPLICATE_IDENTIFIER",
  DUPLICATE_DEPENDENCY: "DUPLICATE_DEPENDENCY",
  DUPLICATE_MAPPING: "DUPLICATE_MAPPING",

  MISSING_CAPABILITY: "MISSING_CAPABILITY",
  MISSING_DEPENDENCY: "MISSING_DEPENDENCY",
  MISSING_EXPORT: "MISSING_EXPORT",

  DEPENDENCY_CYCLE: "DEPENDENCY_CYCLE",
  DEPENDENCY_DEPTH_EXCEEDED: "DEPENDENCY_DEPTH_EXCEEDED",
  RESOURCE_LIMIT_EXCEEDED: "RESOURCE_LIMIT_EXCEEDED",

  UNSUPPORTED_CAPABILITY: "UNSUPPORTED_CAPABILITY",
  UNSUPPORTED_OPERATION: "UNSUPPORTED_OPERATION",
  UNSUPPORTED_FIELD: "UNSUPPORTED_FIELD",

  CONTRACT_MISMATCH: "CONTRACT_MISMATCH",
  COORDINATE_MISMATCH: "COORDINATE_MISMATCH",
  REGISTRY_MISMATCH: "REGISTRY_MISMATCH",
  STALE_REVISION: "STALE_REVISION",

  EXECUTION_DISABLED: "EXECUTION_DISABLED",
  ACTIVATION_DENIED: "ACTIVATION_DENIED",
  RUNTIME_VERIFICATION_DISABLED: "RUNTIME_VERIFICATION_DISABLED",

  INTEGRATION_UNVERIFIED: "INTEGRATION_UNVERIFIED",
  ACCEPTANCE_PENDING: "ACCEPTANCE_PENDING",
});

const CODE = KERNEL_CAPABILITY_CODE;

/* =========================================================
 * STRUCTURED VALIDATION REPORTS
 * ======================================================= */

export function createKernelCapabilityIssue(code, path, message) {
  return Object.freeze({
    code,
    path,
    message,
    severity: "error",
  });
}

function createCollector() {
  const issues = [];
  let count = 0;

  return {
    add(code, path, message) {
      count += 1;

      if (issues.length < KERNEL_CAPABILITIES_LIMITS.maximumIssues) {
        issues.push(createKernelCapabilityIssue(code, path, message));
      }
    },

    require(condition, code, path, message) {
      if (!condition) {
        this.add(code, path, message);
      }

      return Boolean(condition);
    },

    merge(report, prefix = "") {
      if (report?.valid === true) return;

      const incoming = Array.isArray(report?.issues) ? report.issues : [];

      if (incoming.length === 0) {
        this.add(
          CODE.CONTRACT_MISMATCH,
          prefix || "$",
          "Required contract validation failed.",
        );

        return;
      }

      incoming
        .slice(0, KERNEL_CAPABILITIES_LIMITS.maximumIssues)
        .forEach((issue) => {
          this.add(
            issue.code ?? CODE.CONTRACT_MISMATCH,

            prefix ? `${prefix}.${issue.path ?? "$"}` : (issue.path ?? "$"),

            issue.message ?? "Contract mismatch.",
          );
        });

      const reportedCount = Number.isSafeInteger(report.issueCount)
        ? report.issueCount
        : incoming.length;

      count += Math.max(
        0,
        reportedCount -
          Math.min(incoming.length, KERNEL_CAPABILITIES_LIMITS.maximumIssues),
      );
    },

    get valid() {
      return count === 0;
    },

    get count() {
      return count;
    },

    get issues() {
      return issues.slice();
    },
  };
}

function finalizeReport(collector, details = {}) {
  const issues = collector.issues;

  return deepFreeze({
    ...details,

    version: KERNEL_CAPABILITIES_VERSION,
    phase: KERNEL_CAPABILITIES_PHASE,
    contractVersion: KERNEL_CAPABILITIES_CONTRACT_VERSION,

    mode: KERNEL_CAPABILITIES_MODE,

    valid: collector.valid,

    status: collector.valid
      ? KERNEL_CAPABILITY_STATUS.READY
      : issues.some((issue) => issue.code === CODE.STALE_REVISION)
        ? KERNEL_CAPABILITY_STATUS.STALE
        : KERNEL_CAPABILITY_STATUS.INVALID,

    code: collector.valid ? CODE.OK : (issues[0]?.code ?? CODE.INVALID_DATA),

    issueCount: collector.count,
    issues,

    issuesTruncated: collector.count > issues.length,

    executionEnabled: false,
    executionAuthorized: false,
    runtimeVerified: false,
    mutationEnabled: false,
    workspaceMutated: false,
    geometryGenerated: false,
    technicalAcceptanceGranted: false,
  });
}

export class KernelCapabilityError extends Error {
  constructor(message, report) {
    super(message);

    this.name = "KernelCapabilityError";
    this.report = report;
    this.issues = report?.issues ?? [];
  }
}

export function assertKernelCapabilityValidation(
  report,
  message = "Kernel capability validation failed.",
) {
  if (report?.valid !== true) {
    throw new KernelCapabilityError(message, report);
  }

  return report;
}

/* =========================================================
 * STRICT SERIALIZATION VALIDATION
 *
 * Rejects functions, native instances, accessors, cycles,
 * sparse arrays, symbols and unsafe property names.
 *
 * Not a security sandbox for hostile JavaScript proxies.
 * ======================================================= */

export function validateKernelCapabilityData(
  value,
  { maximumBytes = KERNEL_CAPABILITIES_LIMITS.maximumDescriptorBytes } = {},
) {
  const collector = createCollector();

  const ancestors = new WeakSet();

  let nodes = 0;
  let estimatedBytes = 0;
  let complete = true;

  if (
    !isPositiveInteger(maximumBytes) ||
    maximumBytes > KERNEL_CAPABILITIES_LIMITS.maximumRevisionTokenBytes
  ) {
    collector.add(
      CODE.INVALID_RESOURCE_LIMIT,
      "maximumBytes",
      "Invalid serialization budget.",
    );

    return finalizeReport(collector, {
      complete: false,
    });
  }

  function reject(path, message) {
    collector.add(CODE.INVALID_DATA, path, message);

    complete = false;
  }

  function charge(amount, path) {
    estimatedBytes += amount;

    if (estimatedBytes > maximumBytes) {
      collector.add(
        CODE.RESOURCE_LIMIT_EXCEEDED,
        path,
        "Serialization budget exceeded.",
      );

      complete = false;

      return false;
    }

    return true;
  }

  function visit(current, path, depth) {
    if (!complete) return;

    nodes += 1;

    if (
      nodes > KERNEL_CAPABILITIES_LIMITS.maximumDataNodes ||
      depth > KERNEL_CAPABILITIES_LIMITS.maximumDataDepth
    ) {
      collector.add(
        CODE.RESOURCE_LIMIT_EXCEEDED,
        path,
        "Data traversal budget exceeded.",
      );

      complete = false;
      return;
    }

    if (current === null) {
      charge(4, path);
      return;
    }

    if (typeof current === "string") {
      if (current.length > maximumBytes) {
        reject(path, "String exceeds resource budget.");
        return;
      }

      charge(byteLength(JSON.stringify(current)), path);

      return;
    }

    if (typeof current === "boolean") {
      charge(current ? 4 : 5, path);
      return;
    }

    if (typeof current === "number") {
      if (!Number.isFinite(current)) {
        reject(path, "Non-finite number.");
        return;
      }

      charge(JSON.stringify(current).length, path);

      return;
    }

    if (typeof current !== "object") {
      reject(path, "Non-serializable value.");
      return;
    }

    if (ancestors.has(current)) {
      reject(path, "Circular reference.");
      return;
    }

    const array = Array.isArray(current);

    if (!array && !isPlainObject(current)) {
      reject(path, "Native or non-plain object is unsupported.");

      return;
    }

    if (array && current.length > KERNEL_CAPABILITIES_LIMITS.maximumDataNodes) {
      reject(path, "Array exceeds traversal budget.");
      return;
    }

    ancestors.add(current);

    const keys = Reflect.ownKeys(current);

    if (keys.length > KERNEL_CAPABILITIES_LIMITS.maximumDataNodes) {
      reject(path, "Property count exceeds budget.");
      ancestors.delete(current);
      return;
    }

    if (!charge(2, path)) {
      ancestors.delete(current);
      return;
    }

    if (array) {
      if (keys.length !== current.length + 1) {
        reject(
          path,
          "Sparse arrays or extra array properties are unsupported.",
        );
      }

      for (let index = 0; index < current.length && complete; index += 1) {
        const descriptor = Object.getOwnPropertyDescriptor(
          current,
          String(index),
        );

        if (
          !descriptor ||
          !hasOwn(descriptor, "value") ||
          !descriptor.enumerable
        ) {
          reject(`${path}[${index}]`, "Invalid array element descriptor.");

          break;
        }

        if (index > 0) charge(1, path);

        visit(descriptor.value, `${path}[${index}]`, depth + 1);
      }
    } else {
      let index = 0;

      for (const key of keys) {
        if (!complete) break;

        if (
          typeof key !== "string" ||
          ["__proto__", "constructor", "prototype"].includes(key)
        ) {
          reject(path, "Unsupported property key.");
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
            "Accessor or hidden property is unsupported.",
          );

          break;
        }

        if (
          !charge(
            byteLength(JSON.stringify(key)) + 1 + (index > 0 ? 1 : 0),
            path,
          )
        ) {
          break;
        }

        visit(descriptor.value, `${path}.${key}`, depth + 1);

        index += 1;
      }
    }

    ancestors.delete(current);
  }

  try {
    visit(value, "$", 0);

    if (collector.valid && complete) {
      const serialized = JSON.stringify(value);
      const bytes = byteLength(serialized);

      collector.require(
        bytes <= maximumBytes,
        CODE.RESOURCE_LIMIT_EXCEEDED,
        "$",
        "Serialized data exceeds byte budget.",
      );

      return finalizeReport(collector, {
        complete: collector.valid,
        visitedNodes: nodes,
        byteLength: bytes,
        maximumBytes,
      });
    }
  } catch {
    reject("$", "Data inspection could not complete.");
  }

  return finalizeReport(collector, {
    complete: false,
    visitedNodes: nodes,
    byteLength: null,
    maximumBytes,
  });
}

/* =========================================================
 * EXACT FIELD CONTRACTS
 * ======================================================= */

function validateFields(value, fields, collector, path) {
  if (
    !collector.require(
      isPlainObject(value),
      CODE.INVALID_DATA,
      path,
      "Expected a plain object.",
    )
  ) {
    return false;
  }

  const expected = new Set(fields);

  fields.forEach((field) => {
    collector.require(
      hasOwn(value, field),
      CODE.INVALID_DESCRIPTOR,
      `${path}.${field}`,
      "Required field is missing.",
    );
  });

  Object.keys(value).forEach((field) => {
    collector.require(
      expected.has(field),
      CODE.UNSUPPORTED_FIELD,
      `${path}.${field}`,
      "Unsupported contract field.",
    );
  });

  return true;
}

/* =========================================================
 * CAPABILITY DEPENDENCY POLICIES
 *
 * Declarative dependency graph only.
 * These dependencies do not execute or initialize anything.
 * ======================================================= */

const CATEGORY = KERNEL_CAPABILITY_CATEGORY;

function policy(id, label, category, dependencies = [], restricted = true) {
  return {
    id,
    label,
    category,
    dependencies: uniqueSorted(dependencies),
    restricted,
  };
}

const capabilityPolicies = deepFreeze([
  policy(
    ID.BROWSER_ENVIRONMENT,
    "Browser Environment",
    CATEGORY.ENVIRONMENT,
    [],
    false,
  ),

  policy(
    ID.WASM_AVAILABILITY,
    "WebAssembly Availability",
    CATEGORY.ENVIRONMENT,
    [ID.BROWSER_ENVIRONMENT],
    false,
  ),

  policy(
    ID.WORKER_AVAILABILITY,
    "Web Worker Availability",
    CATEGORY.ENVIRONMENT,
    [ID.BROWSER_ENVIRONMENT],
    false,
  ),

  policy(
    ID.OPENCASCADE_AVAILABILITY,
    "OpenCascade Availability",
    CATEGORY.KERNEL,
    [ID.WASM_AVAILABILITY],
    false,
  ),

  policy(
    ID.RESOURCE_COMPATIBILITY,
    "Resource Compatibility",
    CATEGORY.ENVIRONMENT,
    [],
    false,
  ),

  policy(ID.WASM_INITIALIZATION, "WASM Initialization", CATEGORY.RUNTIME, [
    ID.WASM_AVAILABILITY,
    ID.RESOURCE_COMPATIBILITY,
  ]),

  policy(ID.WASM_EXECUTION, "WASM Execution", CATEGORY.RUNTIME, [
    ID.WASM_INITIALIZATION,
  ]),

  policy(
    ID.OPENCASCADE_INITIALIZATION,
    "OpenCascade Initialization",
    CATEGORY.KERNEL,
    [ID.OPENCASCADE_AVAILABILITY, ID.WASM_EXECUTION],
  ),

  policy(ID.OPENCASCADE_EXECUTION, "OpenCascade Execution", CATEGORY.KERNEL, [
    ID.OPENCASCADE_INITIALIZATION,
  ]),

  policy(
    ID.GEOMETRY_WORKER_EXECUTION,
    "Geometry Worker Execution",
    CATEGORY.RUNTIME,
    [ID.WORKER_AVAILABILITY, ID.RESOURCE_COMPATIBILITY],
  ),

  policy(ID.KERNEL_INITIALIZATION, "Kernel Initialization", CATEGORY.KERNEL, [
    ID.OPENCASCADE_INITIALIZATION,
    ID.GEOMETRY_WORKER_EXECUTION,
  ]),

  policy(ID.KERNEL_EXECUTION, "Kernel Execution", CATEGORY.KERNEL, [
    ID.KERNEL_INITIALIZATION,
    ID.OPENCASCADE_EXECUTION,
  ]),

  policy(
    ID.NATIVE_HANDLE_ALLOCATION,
    "Native Handle Allocation",
    CATEGORY.KERNEL,
    [ID.KERNEL_EXECUTION],
  ),

  policy(ID.EXACT_CAD_MODELING, "Exact CAD Modelling", CATEGORY.GEOMETRY, [
    ID.KERNEL_EXECUTION,
    ID.NATIVE_HANDLE_ALLOCATION,
  ]),

  policy(ID.GEOMETRY_GENERATION, "Geometry Generation", CATEGORY.GEOMETRY, [
    ID.EXACT_CAD_MODELING,
  ]),

  policy(ID.TOPOLOGY_GENERATION, "Topology Generation", CATEGORY.TOPOLOGY, [
    ID.GEOMETRY_GENERATION,
  ]),

  policy(ID.PRIMITIVE_EXECUTION, "Primitive Execution", CATEGORY.OPERATION, [
    ID.GEOMETRY_GENERATION,
  ]),

  policy(ID.FEATURE_EXECUTION, "Feature Execution", CATEGORY.OPERATION, [
    ID.GEOMETRY_GENERATION,
    ID.TOPOLOGY_GENERATION,
  ]),

  policy(ID.BOOLEAN_EXECUTION, "Boolean Execution", CATEGORY.OPERATION, [
    ID.GEOMETRY_GENERATION,
    ID.TOPOLOGY_GENERATION,
  ]),

  policy(
    ID.TESSELLATION_EXECUTION,
    "Tessellation Execution",
    CATEGORY.OPERATION,
    [ID.GEOMETRY_GENERATION],
  ),

  policy(
    ID.HANDLER_REGISTRATION,
    "Executable Handler Registration",
    CATEGORY.SECURITY,
    [ID.KERNEL_EXECUTION],
  ),

  policy(ID.REGISTRY_MUTATION, "Runtime Registry Mutation", CATEGORY.SECURITY, [
    ID.HANDLER_REGISTRATION,
  ]),

  policy(ID.COMMAND_EXECUTION, "Command Execution", CATEGORY.INTEGRATION, [
    ID.KERNEL_EXECUTION,
  ]),

  policy(
    ID.TRANSACTION_EXECUTION,
    "Transaction Execution",
    CATEGORY.INTEGRATION,
    [ID.COMMAND_EXECUTION],
  ),

  policy(ID.TRANSACTION_COMMIT, "Transaction Commit", CATEGORY.INTEGRATION, [
    ID.TRANSACTION_EXECUTION,
  ]),

  policy(
    ID.TRANSACTION_ROLLBACK,
    "Transaction Rollback",
    CATEGORY.INTEGRATION,
    [ID.TRANSACTION_EXECUTION],
  ),

  policy(ID.WORKSPACE_MUTATION, "Workspace Mutation", CATEGORY.INTEGRATION, [
    ID.TRANSACTION_COMMIT,
  ]),

  policy(ID.ZUSTAND_MUTATION, "Zustand Mutation", CATEGORY.INTEGRATION, [
    ID.WORKSPACE_MUTATION,
  ]),

  policy(ID.HISTORY_RECORDING, "History Recording", CATEGORY.INTEGRATION, [
    ID.TRANSACTION_COMMIT,
  ]),

  policy(ID.UNDO_EXECUTION, "Undo Execution", CATEGORY.INTEGRATION, [
    ID.HISTORY_RECORDING,
    ID.TRANSACTION_ROLLBACK,
  ]),

  policy(ID.REDO_EXECUTION, "Redo Execution", CATEGORY.INTEGRATION, [
    ID.HISTORY_RECORDING,
    ID.TRANSACTION_EXECUTION,
  ]),

  policy(
    ID.MANUFACTURING_VALIDATION,
    "Manufacturing Validation",
    CATEGORY.MANUFACTURING,
    [ID.EXACT_CAD_MODELING, ID.TOPOLOGY_GENERATION],
  ),

  policy(ID.GEOMETRY_EXPORT, "Geometry Export", CATEGORY.INTEGRATION, [
    ID.EXACT_CAD_MODELING,
  ]),

  policy(ID.PROJECT_PERSISTENCE, "Project Persistence", CATEGORY.PERSISTENCE, [
    ID.WORKSPACE_MUTATION,
  ]),

  policy(ID.PROJECT_INTEGRATION, "Project Integration", CATEGORY.INTEGRATION, [
    ID.PROJECT_PERSISTENCE,
  ]),

  policy(ID.BACKEND_INTEGRATION, "Backend Integration", CATEGORY.INTEGRATION, [
    ID.PROJECT_INTEGRATION,
  ]),

  policy(
    ID.TECHNICAL_ACCEPTANCE,
    "Technical Acceptance",
    CATEGORY.SECURITY,
    [],
  ),
]);

const policiesById = Object.freeze(
  Object.fromEntries(capabilityPolicies.map((item) => [item.id, item])),
);

export const KERNEL_CAPABILITY_DEPENDENCIES = deepFreeze(
  Object.fromEntries(
    capabilityPolicies.map((item) => [item.id, [...item.dependencies]]),
  ),
);

export const KERNEL_CAPABILITY_RESTRICTIONS = deepFreeze(
  Object.fromEntries(
    capabilityPolicies
      .filter((item) => item.restricted)
      .map((item) => [item.id, false]),
  ),
);

/* =========================================================
 * CAPABILITY IDENTIFIER ACCESSORS
 * ======================================================= */

export function isKernelCapabilityIdentifier(value) {
  return isIdentifier(value) && hasOwn(policiesById, value);
}

export function isKernelCapabilityStage(value) {
  return KERNEL_CAPABILITY_STAGES.includes(value);
}

export function isKernelCapabilityAvailability(value) {
  return Object.values(KERNEL_CAPABILITY_AVAILABILITY).includes(value);
}

export function isRestrictedKernelCapability(id) {
  return hasOwn(KERNEL_CAPABILITY_RESTRICTIONS, id);
}

/* =========================================================
 * CAPABILITY DESCRIPTOR CONTRACT
 * ======================================================= */

const descriptorFields = Object.freeze([
  "id",
  "label",
  "category",
  "contractVersion",
  "stage",
  "availability",
  "dependencies",
  "coordinates",
  "planned",
  "declared",
  "structurallyValidated",
  "runtimeVerified",
  "executionAuthorized",
  "executionEnabled",
  "restricted",
  "contractOnly",
  "mode",
]);

function buildDescriptor(item, stage = KERNEL_CAPABILITY_STAGE.DECLARED) {
  const declared = stage !== KERNEL_CAPABILITY_STAGE.PLANNED;

  return {
    id: item.id,
    label: item.label,
    category: item.category,

    contractVersion: KERNEL_CAPABILITIES_CONTRACT_VERSION,

    stage,

    availability: item.restricted
      ? KERNEL_CAPABILITY_AVAILABILITY.BLOCKED
      : declared
        ? KERNEL_CAPABILITY_AVAILABILITY.DECLARED
        : KERNEL_CAPABILITY_AVAILABILITY.UNKNOWN,

    dependencies: [...item.dependencies],

    coordinates: KERNEL_CAPABILITIES_COORDINATES,

    planned: true,
    declared,

    structurallyValidated:
      stage === KERNEL_CAPABILITY_STAGE.STRUCTURALLY_VALIDATED,

    runtimeVerified: false,
    executionAuthorized: false,
    executionEnabled: false,

    restricted: item.restricted,
    contractOnly: true,

    mode: KERNEL_CAPABILITIES_MODE,
  };
}

export function validateKernelCapabilityDescriptor(descriptor) {
  const collector = createCollector();

  collector.merge(validateKernelCapabilityData(descriptor));

  if (!collector.valid) {
    return finalizeReport(collector);
  }

  if (!validateFields(descriptor, descriptorFields, collector, "descriptor")) {
    return finalizeReport(collector);
  }

  const item = isKernelCapabilityIdentifier(descriptor.id)
    ? policiesById[descriptor.id]
    : null;

  collector.require(
    Boolean(item),
    CODE.UNSUPPORTED_CAPABILITY,
    "descriptor.id",
    "Unknown capability identifier.",
  );

  const permittedStages = [
    KERNEL_CAPABILITY_STAGE.PLANNED,
    KERNEL_CAPABILITY_STAGE.DECLARED,
    KERNEL_CAPABILITY_STAGE.STRUCTURALLY_VALIDATED,
  ];

  collector.require(
    permittedStages.includes(descriptor.stage),
    CODE.INVALID_STAGE,
    "descriptor.stage",
    "Runtime verification and authorization are prohibited.",
  );

  collector.require(
    descriptor.runtimeVerified === false &&
      descriptor.executionAuthorized === false &&
      descriptor.executionEnabled === false,
    CODE.ACTIVATION_DENIED,
    "descriptor",
    "Capability cannot grant execution authorization.",
  );

  if (item && permittedStages.includes(descriptor.stage)) {
    collector.require(
      sameContract(descriptor, buildDescriptor(item, descriptor.stage)),
      CODE.CONTRACT_MISMATCH,
      "descriptor",
      "Descriptor differs from its canonical policy.",
    );
  }

  return finalizeReport(collector, {
    descriptorValidated: collector.valid,
    dependencyGraphValidated: false,
  });
}

export function createKernelCapabilityDescriptor(
  id,
  { stage = KERNEL_CAPABILITY_STAGE.DECLARED } = {},
) {
  const collector = createCollector();

  collector.require(
    isKernelCapabilityIdentifier(id),
    CODE.UNSUPPORTED_CAPABILITY,
    "id",
    "Capability identifier is unsupported.",
  );

  collector.require(
    [
      KERNEL_CAPABILITY_STAGE.PLANNED,
      KERNEL_CAPABILITY_STAGE.DECLARED,
    ].includes(stage),
    CODE.INVALID_STAGE,
    "stage",
    "Only planned or declared descriptors may be created directly.",
  );

  assertKernelCapabilityValidation(finalizeReport(collector));

  const descriptor = buildDescriptor(policiesById[id], stage);

  assertKernelCapabilityValidation(
    validateKernelCapabilityDescriptor(descriptor),
  );

  return immutableCopy(descriptor);
}

export function tryCreateKernelCapabilityDescriptor(id, options = {}) {
  try {
    return deepFreeze({
      ok: true,

      value: createKernelCapabilityDescriptor(id, options),

      issues: [],
      executionAuthorized: false,
    });
  } catch (error) {
    return deepFreeze({
      ok: false,
      value: null,

      issues: error?.report?.issues ?? [
        createKernelCapabilityIssue(
          CODE.INVALID_DESCRIPTOR,
          "descriptor",
          "Capability descriptor creation failed.",
        ),
      ],

      executionAuthorized: false,
    });
  }
}

/* =========================================================
 * DEPENDENCY GRAPH VALIDATION
 *
 * Deterministic DFS with cycle and depth protection.
 * ======================================================= */

export function validateKernelCapabilityDependencyGraph(descriptors) {
  const collector = createCollector();

  collector.merge(
    validateKernelCapabilityData(descriptors, {
      maximumBytes: KERNEL_CAPABILITIES_LIMITS.maximumSnapshotBytes,
    }),
  );

  if (!collector.valid) {
    return finalizeReport(collector);
  }

  if (
    !collector.require(
      Array.isArray(descriptors) &&
        descriptors.length <= KERNEL_CAPABILITIES_LIMITS.maximumCapabilities,
      CODE.RESOURCE_LIMIT_EXCEEDED,
      "descriptors",
      "Invalid capability graph size.",
    )
  ) {
    return finalizeReport(collector);
  }

  const graph = new Map();
  let edgeCount = 0;

  descriptors.forEach((descriptor, index) => {
    const path = `descriptors[${index}]`;

    if (
      !isPlainObject(descriptor) ||
      !isIdentifier(descriptor.id) ||
      !Array.isArray(descriptor.dependencies)
    ) {
      collector.add(
        CODE.INVALID_DEPENDENCY,
        path,
        "Invalid dependency graph node.",
      );

      return;
    }

    if (graph.has(descriptor.id)) {
      collector.add(
        CODE.DUPLICATE_IDENTIFIER,
        `${path}.id`,
        "Duplicate capability identifier.",
      );

      return;
    }

    const dependencies = descriptor.dependencies;

    collector.require(
      dependencies.length <=
        KERNEL_CAPABILITIES_LIMITS.maximumDependenciesPerCapability,
      CODE.RESOURCE_LIMIT_EXCEEDED,
      `${path}.dependencies`,
      "Dependency limit exceeded.",
    );

    collector.require(
      dependencies.every(isIdentifier),
      CODE.INVALID_DEPENDENCY,
      `${path}.dependencies`,
      "Invalid dependency identifier.",
    );

    collector.require(
      new Set(dependencies).size === dependencies.length,
      CODE.DUPLICATE_DEPENDENCY,
      `${path}.dependencies`,
      "Duplicate dependency identifier.",
    );

    collector.require(
      !dependencies.includes(descriptor.id),
      CODE.DEPENDENCY_CYCLE,
      `${path}.dependencies`,
      "Self-dependency is unsupported.",
    );

    edgeCount += dependencies.length;

    graph.set(descriptor.id, [...dependencies]);
  });

  collector.require(
    edgeCount <= KERNEL_CAPABILITIES_LIMITS.maximumDependencyEdges,
    CODE.RESOURCE_LIMIT_EXCEEDED,
    "dependencies",
    "Dependency edge budget exceeded.",
  );

  graph.forEach((dependencies, id) => {
    dependencies.forEach((dependency) => {
      collector.require(
        graph.has(dependency),
        CODE.MISSING_DEPENDENCY,
        `${id}.dependencies`,
        `Missing dependency: ${dependency}.`,
      );
    });
  });

  if (!collector.valid) {
    return finalizeReport(collector, {
      nodeCount: graph.size,
      edgeCount,
      topologicalOrder: [],
    });
  }

  const visiting = new Set();
  const visited = new Set();
  const depths = new Map();
  const order = [];

  function visit(id, recursionDepth = 1) {
    if (visiting.has(id)) {
      collector.add(
        CODE.DEPENDENCY_CYCLE,
        id,
        "Circular capability dependency.",
      );

      return 0;
    }

    if (recursionDepth > KERNEL_CAPABILITIES_LIMITS.maximumDependencyDepth) {
      collector.add(
        CODE.DEPENDENCY_DEPTH_EXCEEDED,
        id,
        "Dependency traversal depth exceeded.",
      );

      return 0;
    }

    if (visited.has(id)) {
      return depths.get(id);
    }

    visiting.add(id);

    let depth = 1;

    uniqueSorted(graph.get(id)).forEach((dependency) => {
      depth = Math.max(depth, visit(dependency, recursionDepth + 1) + 1);
    });

    visiting.delete(id);
    visited.add(id);

    depths.set(id, depth);
    order.push(id);

    collector.require(
      depth <= KERNEL_CAPABILITIES_LIMITS.maximumDependencyDepth,
      CODE.DEPENDENCY_DEPTH_EXCEEDED,
      id,
      "Capability dependency depth exceeded.",
    );

    return depth;
  }

  uniqueSorted([...graph.keys()]).forEach((id) => visit(id));

  return finalizeReport(collector, {
    nodeCount: graph.size,
    edgeCount,

    maximumDepth: depths.size > 0 ? Math.max(...depths.values()) : 0,

    topologicalOrder: collector.valid ? order : [],

    dependenciesExecuted: false,
  });
}

/* =========================================================
 * CAPABILITY COLLECTION VALIDATION
 * ======================================================= */

export function validateKernelCapabilityCollection(
  descriptors,
  { requireCompleteCoverage = true } = {},
) {
  const collector = createCollector();

  const graphReport = validateKernelCapabilityDependencyGraph(descriptors);

  collector.merge(graphReport);

  if (!collector.valid) {
    return finalizeReport(collector);
  }

  descriptors.forEach((descriptor, index) => {
    collector.merge(
      validateKernelCapabilityDescriptor(descriptor),
      `descriptors[${index}]`,
    );
  });

  const ids = new Set(descriptors.map((item) => item.id));

  const missing = KERNEL_CAPABILITY_IDS.filter((id) => !ids.has(id));

  if (requireCompleteCoverage) {
    collector.require(
      missing.length === 0,
      CODE.MISSING_CAPABILITY,
      "descriptors",
      "Required capability declarations are missing.",
    );
  }

  return finalizeReport(collector, {
    capabilityCount: descriptors.length,
    missingCapabilities: missing,
    completeCoverage: missing.length === 0,

    topologicalOrder: collector.valid ? graphReport.topologicalOrder : [],

    dependencyGraphValidated: collector.valid,
  });
}

export function createKernelCapabilityDescriptors() {
  const descriptors = KERNEL_CAPABILITY_IDS.map((id) =>
    createKernelCapabilityDescriptor(id),
  );

  assertKernelCapabilityValidation(
    validateKernelCapabilityCollection(descriptors),
  );

  const validated = descriptors.map((descriptor) =>
    buildDescriptor(
      policiesById[descriptor.id],
      KERNEL_CAPABILITY_STAGE.STRUCTURALLY_VALIDATED,
    ),
  );

  assertKernelCapabilityValidation(
    validateKernelCapabilityCollection(validated),
  );

  return immutableCopy(validated);
}

/* =========================================================
 * CAPABILITY STAGE TRANSITIONS
 *
 * Structural promotion is permitted.
 * Runtime verification and authorization are blocked.
 * ======================================================= */

export const KERNEL_CAPABILITY_STAGE_TRANSITIONS = deepFreeze({
  planned: ["declared"],
  declared: ["structurally-validated"],
  "structurally-validated": [],
  "runtime-verified": [],
  "execution-authorized": [],
});

export function getKernelCapabilityStageTransitions(stage) {
  return hasOwn(KERNEL_CAPABILITY_STAGE_TRANSITIONS, stage)
    ? KERNEL_CAPABILITY_STAGE_TRANSITIONS[stage]
    : Object.freeze([]);
}

export function validateKernelCapabilityStageTransition(
  descriptor,
  nextStage,
  descriptors = null,
) {
  const collector = createCollector();

  collector.merge(validateKernelCapabilityDescriptor(descriptor));

  if (!collector.valid) {
    return finalizeReport(collector);
  }

  collector.require(
    getKernelCapabilityStageTransitions(descriptor.stage).includes(nextStage),
    CODE.INVALID_STAGE,
    "nextStage",
    "Capability stage transition is unsupported.",
  );

  if (nextStage === KERNEL_CAPABILITY_STAGE.STRUCTURALLY_VALIDATED) {
    collector.merge(validateKernelCapabilityCollection(descriptors));

    if (collector.valid) {
      collector.require(
        descriptors.some(
          (item) => item.id === descriptor.id && sameContract(item, descriptor),
        ),
        CODE.CONTRACT_MISMATCH,
        "descriptors",
        "Source descriptor is absent from the validated collection.",
      );
    }
  }

  return finalizeReport(collector, {
    transitionAllowed: collector.valid,
    fromStage: descriptor.stage,
    toStage: nextStage,
    transitionApplied: false,
  });
}

export function createKernelCapabilityStageProposal(
  descriptor,
  nextStage,
  descriptors = null,
) {
  const report = validateKernelCapabilityStageTransition(
    descriptor,
    nextStage,
    descriptors,
  );

  if (!report.valid) {
    return deepFreeze({
      valid: false,
      proposedDescriptor: null,
      issues: report.issues,
      applied: false,
      executionAuthorized: false,
    });
  }

  return deepFreeze({
    valid: true,

    proposedDescriptor: buildDescriptor(policiesById[descriptor.id], nextStage),

    issues: [],
    applied: false,
    executionAuthorized: false,
  });
}

/* =========================================================
 * BROWSER ENVIRONMENT CONTRACT
 *
 * Caller-supplied observations only.
 * No active browser probing or API initialization.
 * ======================================================= */

export const KERNEL_ENVIRONMENT_CONTEXT = deepFreeze({
  UNKNOWN: "unknown",
  BROWSER: "browser",
  WORKER: "worker",
  SERVER: "server",
});

export const KERNEL_ENVIRONMENT_DEFAULTS = deepFreeze({
  context: KERNEL_ENVIRONMENT_CONTEXT.UNKNOWN,

  secureContext: null,
  crossOriginIsolated: null,

  webAssemblyApiDeclared: null,
  webWorkerApiDeclared: null,
  sharedArrayBufferDeclared: null,
  atomicsApiDeclared: null,

  hardwareConcurrency: null,
  deviceMemoryGiB: null,

  openCascadePackageDeclared: null,
  openCascadeVersion: null,

  workerEntryDeclared: null,
  workerProtocolDeclared: null,
});

const environmentInputFields = Object.freeze(
  Object.keys(KERNEL_ENVIRONMENT_DEFAULTS),
);

const environmentBooleanFields = Object.freeze([
  "secureContext",
  "crossOriginIsolated",
  "webAssemblyApiDeclared",
  "webWorkerApiDeclared",
  "sharedArrayBufferDeclared",
  "atomicsApiDeclared",
  "openCascadePackageDeclared",
  "workerEntryDeclared",
  "workerProtocolDeclared",
]);

function validateEnvironmentInput(input) {
  const collector = createCollector();

  collector.merge(
    validateKernelCapabilityData(input, {
      maximumBytes: KERNEL_CAPABILITIES_LIMITS.maximumEnvironmentBytes,
    }),
  );

  if (!collector.valid) {
    return finalizeReport(collector);
  }

  if (
    !validateFields(input, environmentInputFields, collector, "environment")
  ) {
    return finalizeReport(collector);
  }

  collector.require(
    Object.values(KERNEL_ENVIRONMENT_CONTEXT).includes(input.context),
    CODE.INVALID_ENVIRONMENT,
    "environment.context",
    "Unsupported environment context.",
  );

  environmentBooleanFields.forEach((field) => {
    collector.require(
      input[field] === null || typeof input[field] === "boolean",
      CODE.INVALID_ENVIRONMENT,
      `environment.${field}`,
      "Expected a boolean or unknown value.",
    );
  });

  collector.require(
    input.hardwareConcurrency === null ||
      (isPositiveInteger(input.hardwareConcurrency) &&
        input.hardwareConcurrency <= 1024),
    CODE.INVALID_ENVIRONMENT,
    "environment.hardwareConcurrency",
    "Invalid declared hardware concurrency.",
  );

  collector.require(
    input.deviceMemoryGiB === null ||
      (typeof input.deviceMemoryGiB === "number" &&
        Number.isFinite(input.deviceMemoryGiB) &&
        input.deviceMemoryGiB > 0 &&
        input.deviceMemoryGiB <= 4096),
    CODE.INVALID_ENVIRONMENT,
    "environment.deviceMemoryGiB",
    "Invalid declared device memory.",
  );

  collector.require(
    input.openCascadeVersion === null ||
      (typeof input.openCascadeVersion === "string" &&
        /^[A-Za-z0-9][A-Za-z0-9.+_-]{0,63}$/.test(input.openCascadeVersion)),
    CODE.INVALID_ENVIRONMENT,
    "environment.openCascadeVersion",
    "Invalid declared OpenCascade version.",
  );

  collector.require(
    input.openCascadeVersion === null ||
      input.openCascadePackageDeclared === true,
    CODE.INVALID_ENVIRONMENT,
    "environment.openCascadeVersion",
    "Version requires a package declaration.",
  );

  return finalizeReport(collector);
}

export function createKernelEnvironmentDescriptor(input = {}) {
  assertKernelCapabilityValidation(validateKernelCapabilityData(input));

  const collector = createCollector();

  collector.require(
    isPlainObject(input),
    CODE.INVALID_ENVIRONMENT,
    "input",
    "Environment input must be a plain object.",
  );

  if (collector.valid) {
    Object.keys(input).forEach((field) => {
      collector.require(
        environmentInputFields.includes(field),
        CODE.UNSUPPORTED_FIELD,
        `input.${field}`,
        "Unsupported environment observation.",
      );
    });
  }

  assertKernelCapabilityValidation(finalizeReport(collector));

  const observations = {
    ...KERNEL_ENVIRONMENT_DEFAULTS,
    ...input,
  };

  assertKernelCapabilityValidation(validateEnvironmentInput(observations));

  return immutableCopy({
    id: "kernel-environment",
    contractVersion: KERNEL_CAPABILITIES_CONTRACT_VERSION,

    source: "caller-declared",
    observations,

    environmentProbed: false,
    observationsAuthenticated: false,
    runtimeVerified: false,
    executionAuthorized: false,

    mode: KERNEL_CAPABILITIES_MODE,
  });
}

export function validateKernelEnvironmentDescriptor(descriptor) {
  const collector = createCollector();

  collector.merge(
    validateKernelCapabilityData(descriptor, {
      maximumBytes: KERNEL_CAPABILITIES_LIMITS.maximumEnvironmentBytes,
    }),
  );

  if (!collector.valid) {
    return finalizeReport(collector);
  }

  if (
    !validateFields(
      descriptor,
      [
        "id",
        "contractVersion",
        "source",
        "observations",
        "environmentProbed",
        "observationsAuthenticated",
        "runtimeVerified",
        "executionAuthorized",
        "mode",
      ],
      collector,
      "environment",
    )
  ) {
    return finalizeReport(collector);
  }

  collector.merge(validateEnvironmentInput(descriptor.observations));

  if (collector.valid) {
    collector.require(
      sameContract(
        descriptor,
        createKernelEnvironmentDescriptor(descriptor.observations),
      ),
      CODE.CONTRACT_MISMATCH,
      "environment",
      "Environment descriptor differs from canonical contract.",
    );
  }

  return finalizeReport(collector, {
    environmentContractValidated: collector.valid,
    actualEnvironmentVerified: false,
  });
}

/* =========================================================
 * ENVIRONMENT AVAILABILITY HELPERS
 * ======================================================= */

function declaredAvailability(value) {
  if (value === true) {
    return KERNEL_CAPABILITY_AVAILABILITY.POTENTIALLY_AVAILABLE;
  }

  if (value === false) {
    return KERNEL_CAPABILITY_AVAILABILITY.UNAVAILABLE;
  }

  return KERNEL_CAPABILITY_AVAILABILITY.UNKNOWN;
}

function combineAvailability(values) {
  if (values.some((value) => value === false)) {
    return KERNEL_CAPABILITY_AVAILABILITY.UNAVAILABLE;
  }

  if (values.every((value) => value === true)) {
    return KERNEL_CAPABILITY_AVAILABILITY.POTENTIALLY_AVAILABLE;
  }

  return KERNEL_CAPABILITY_AVAILABILITY.UNKNOWN;
}

function requireEnvironment(environment) {
  assertKernelCapabilityValidation(
    validateKernelEnvironmentDescriptor(environment),
  );

  return environment.observations;
}

/* =========================================================
 * BROWSER READINESS DESCRIPTOR
 * ======================================================= */

export function createKernelBrowserReadinessDescriptor(
  environment = createKernelEnvironmentDescriptor(),
) {
  const observations = requireEnvironment(environment);

  const browserDeclared =
    observations.context === "unknown"
      ? null
      : observations.context === "browser";

  return deepFreeze({
    capabilityId: ID.BROWSER_ENVIRONMENT,

    context: observations.context,

    availability: declaredAvailability(browserDeclared),

    browserDeclared,
    secureContextDeclared: observations.secureContext,

    crossOriginIsolationDeclared: observations.crossOriginIsolated,

    environmentProbed: false,
    runtimeVerified: false,
    executionAuthorized: false,
    executionEnabled: false,
  });
}

/* =========================================================
 * WASM FEASIBILITY DESCRIPTOR
 *
 * API presence is not WASM execution feasibility.
 * No compilation, instantiation or memory allocation.
 * ======================================================= */

export function createKernelWasmFeasibilityDescriptor(
  environment = createKernelEnvironmentDescriptor(),
) {
  const observations = requireEnvironment(environment);

  return deepFreeze({
    capabilityId: ID.WASM_AVAILABILITY,

    availability: declaredAvailability(observations.webAssemblyApiDeclared),

    webAssemblyApiDeclared: observations.webAssemblyApiDeclared,

    sharedMemoryAvailability: combineAvailability([
      observations.webAssemblyApiDeclared,
      observations.sharedArrayBufferDeclared,
      observations.atomicsApiDeclared,
      observations.crossOriginIsolated,
    ]),

    maximumPlannedMemoryBytes:
      KERNEL_CAPABILITIES_LIMITS.maximumWasmMemoryBytes,

    moduleLoaded: false,
    moduleCompiled: false,
    moduleInstantiated: false,

    memoryAllocated: false,
    threadsVerified: false,
    simdVerified: false,
    binaryCompatibilityVerified: false,

    feasibilityVerified: false,
    runtimeVerified: false,
    executionAuthorized: false,
    executionEnabled: false,
  });
}

/* =========================================================
 * OPENCASCADE AVAILABILITY DESCRIPTOR
 * ======================================================= */

export function createKernelOpenCascadeAvailabilityDescriptor(
  environment = createKernelEnvironmentDescriptor(),
) {
  const observations = requireEnvironment(environment);

  return deepFreeze({
    capabilityId: ID.OPENCASCADE_AVAILABILITY,

    availability: combineAvailability([
      observations.openCascadePackageDeclared,
      observations.webAssemblyApiDeclared,
    ]),

    packageDeclared: observations.openCascadePackageDeclared,

    declaredVersion: observations.openCascadeVersion,

    packageResolved: false,
    packageImported: false,

    binaryLoaded: false,
    kernelInitialized: false,
    nativeHandlesAllocated: false,

    versionCompatibilityVerified: false,
    apiCompatibilityVerified: false,
    exactGeometryVerified: false,

    runtimeVerified: false,
    executionAuthorized: false,
    executionEnabled: false,
  });
}

/* =========================================================
 * GEOMETRY WORKER READINESS DESCRIPTOR
 * ======================================================= */

export function createKernelWorkerReadinessDescriptor(
  environment = createKernelEnvironmentDescriptor(),
) {
  const observations = requireEnvironment(environment);

  return deepFreeze({
    capabilityId: ID.WORKER_AVAILABILITY,

    availability: combineAvailability([
      observations.webWorkerApiDeclared,
      observations.workerEntryDeclared,
      observations.workerProtocolDeclared,
    ]),

    workerApiDeclared: observations.webWorkerApiDeclared,

    workerEntryDeclared: observations.workerEntryDeclared,

    workerProtocolDeclared: observations.workerProtocolDeclared,

    maximumPlannedWorkers: KERNEL_CAPABILITIES_LIMITS.maximumWorkers,

    activeWorkers: 0,
    workerCreated: false,
    workerStarted: false,

    protocolHandshakeVerified: false,
    messageTransferVerified: false,
    cancellationVerified: false,
    terminationVerified: false,

    runtimeVerified: false,
    executionAuthorized: false,
    executionEnabled: false,
  });
}

/* =========================================================
 * RESOURCE COMPATIBILITY
 *
 * Resource declarations are not allocations.
 * Native handles and active operations must remain zero.
 * ======================================================= */

export const KERNEL_RESOURCE_DEFAULTS = deepFreeze({
  plannedWorkers: 1,
  plannedWasmMemoryBytes: 67108864,

  activeWorkers: 0,
  allocatedWasmMemoryBytes: 0,
  nativeHandles: 0,
  concurrentOperations: 0,
  queuedOperations: 0,
});

export function validateKernelCapabilityResources(resources) {
  const collector = createCollector();

  collector.merge(validateKernelCapabilityData(resources));

  if (!collector.valid) {
    return finalizeReport(collector);
  }

  if (
    !validateFields(
      resources,
      Object.keys(KERNEL_RESOURCE_DEFAULTS),
      collector,
      "resources",
    )
  ) {
    return finalizeReport(collector);
  }

  const limits = {
    plannedWorkers: KERNEL_CAPABILITIES_LIMITS.maximumWorkers,

    plannedWasmMemoryBytes: KERNEL_CAPABILITIES_LIMITS.maximumWasmMemoryBytes,

    activeWorkers: 0,
    allocatedWasmMemoryBytes: 0,
    nativeHandles: 0,
    concurrentOperations: 0,
    queuedOperations: 0,
  };

  Object.entries(limits).forEach(([key, maximum]) => {
    collector.require(
      isRevision(resources[key]) && resources[key] <= maximum,
      CODE.RESOURCE_LIMIT_EXCEEDED,
      `resources.${key}`,
      "Resource declaration exceeds permitted limit.",
    );
  });

  return finalizeReport(collector, {
    declaredResourceBudgetCompatible: collector.valid,

    actualMemoryVerified: false,
    runtimeCapacityVerified: false,
    resourcesAllocated: false,
  });
}

export function createKernelResourceDescriptor(input = {}) {
  assertKernelCapabilityValidation(validateKernelCapabilityData(input));

  const collector = createCollector();

  collector.require(
    isPlainObject(input),
    CODE.INVALID_RESOURCE_LIMIT,
    "resources",
    "Resource input must be a plain object.",
  );

  assertKernelCapabilityValidation(finalizeReport(collector));

  const resources = {
    ...KERNEL_RESOURCE_DEFAULTS,
    ...input,
  };

  assertKernelCapabilityValidation(
    validateKernelCapabilityResources(resources),
  );

  return immutableCopy(resources);
}

export function inspectKernelResourceCompatibility(
  resources,
  environment = createKernelEnvironmentDescriptor(),
) {
  const collector = createCollector();

  collector.merge(validateKernelCapabilityResources(resources));

  collector.merge(validateKernelEnvironmentDescriptor(environment));

  if (!collector.valid) {
    return finalizeReport(collector);
  }

  const observations = environment.observations;

  const declaredMemoryBytes =
    observations.deviceMemoryGiB === null
      ? null
      : Math.floor(observations.deviceMemoryGiB * 1024 ** 3);

  const memoryWithinDeclaredDeviceCapacity =
    declaredMemoryBytes === null
      ? null
      : resources.plannedWasmMemoryBytes <= declaredMemoryBytes;

  const workersWithinDeclaredConcurrency =
    observations.hardwareConcurrency === null
      ? null
      : resources.plannedWorkers <= observations.hardwareConcurrency;

  collector.require(
    memoryWithinDeclaredDeviceCapacity !== false,
    CODE.RESOURCE_LIMIT_EXCEEDED,
    "resources.plannedWasmMemoryBytes",
    "Planned memory exceeds declared device capacity.",
  );

  collector.require(
    workersWithinDeclaredConcurrency !== false,
    CODE.RESOURCE_LIMIT_EXCEEDED,
    "resources.plannedWorkers",
    "Planned worker count exceeds declared concurrency.",
  );

  return finalizeReport(collector, {
    declaredMemoryBytes,
    memoryWithinDeclaredDeviceCapacity,
    workersWithinDeclaredConcurrency,

    localResourceBudgetCompatible: collector.valid,

    upstreamResourceLimitsVerified: false,
    actualAvailableMemoryVerified: false,
    resourcesAllocated: false,
  });
}

/* =========================================================
 * REGISTRY CAPABILITY MAPPINGS
 *
 * Uses actual Step 6.1.6 registration descriptors.
 * No duplicate hardcoded operation identifiers.
 * ======================================================= */

const mappingFields = Object.freeze([
  "registrationId",
  "registrationType",
  "typeId",
  "category",
  "capabilityId",
  "requiredCapabilityIds",
  "registryRevision",
  "contractOnly",
  "executionAuthorized",
  "executionEnabled",
]);

function requireRegistrySnapshot(snapshot) {
  if (typeof registry.validateKernelRegistrySnapshot !== "function") {
    const collector = createCollector();

    collector.add(
      CODE.MISSING_EXPORT,
      "registry.validateKernelRegistrySnapshot",
      "Registry snapshot validator is unavailable.",
    );

    assertKernelCapabilityValidation(finalizeReport(collector));
  }

  assertKernelCapabilityValidation(
    registry.validateKernelRegistrySnapshot(snapshot),
  );

  return snapshot;
}

export function getKernelCapabilityDependencyClosure(capabilityId) {
  if (!isKernelCapabilityIdentifier(capabilityId)) {
    return Object.freeze([]);
  }

  const visited = new Set();

  function visit(id) {
    if (visited.has(id)) return;

    visited.add(id);

    KERNEL_CAPABILITY_DEPENDENCIES[id].forEach(visit);
  }

  visit(capabilityId);

  return Object.freeze(uniqueSorted([...visited]));
}

function buildMapping(registration, registryRevision) {
  return {
    registrationId: registration.id,
    registrationType: registration.registrationType,

    typeId: registration.typeId,
    category: registration.category,

    capabilityId: registration.capability,

    requiredCapabilityIds: getKernelCapabilityDependencyClosure(
      registration.capability,
    ),

    registryRevision,

    contractOnly: true,
    executionAuthorized: false,
    executionEnabled: false,
  };
}

export function validateKernelCapabilityMapping(mapping, registrySnapshot) {
  const collector = createCollector();

  collector.merge(validateKernelCapabilityData(mapping));

  if (!collector.valid) {
    return finalizeReport(collector);
  }

  if (!validateFields(mapping, mappingFields, collector, "mapping")) {
    return finalizeReport(collector);
  }

  try {
    requireRegistrySnapshot(registrySnapshot);

    const registration = registry.getKernelRegistration(
      mapping.registrationId,
      registrySnapshot,
    );

    collector.require(
      Boolean(registration),
      CODE.UNSUPPORTED_OPERATION,
      "mapping.registrationId",
      "Referenced registration is unavailable.",
    );

    collector.require(
      isKernelCapabilityIdentifier(mapping.capabilityId) &&
        isRestrictedKernelCapability(mapping.capabilityId),
      CODE.UNSUPPORTED_CAPABILITY,
      "mapping.capabilityId",
      "Unsupported registry capability.",
    );

    collector.require(
      mapping.registryRevision === registrySnapshot.revision,
      CODE.STALE_REVISION,
      "mapping.registryRevision",
      "Capability mapping references a stale registry.",
    );

    if (registration) {
      collector.require(
        sameContract(
          mapping,
          buildMapping(registration, registrySnapshot.revision),
        ),
        CODE.CONTRACT_MISMATCH,
        "mapping",
        "Capability mapping differs from registry contract.",
      );
    }
  } catch {
    collector.add(
      CODE.REGISTRY_MISMATCH,
      "registrySnapshot",
      "Registry mapping validation could not complete.",
    );
  }

  return finalizeReport(collector, {
    mappingValidated: collector.valid,
    registryExecutionAuthorized: false,
  });
}

export function createKernelCapabilityMappings(registrySnapshot) {
  requireRegistrySnapshot(registrySnapshot);

  const collector = createCollector();

  const registrations = registry.getKernelRegistrations(registrySnapshot);

  collector.require(
    registrations.length <= KERNEL_CAPABILITIES_LIMITS.maximumMappings,
    CODE.RESOURCE_LIMIT_EXCEEDED,
    "registrations",
    "Registry mapping capacity exceeded.",
  );

  const mappings = registrations.map((registration) => {
    collector.require(
      isRestrictedKernelCapability(registration.capability),
      CODE.UNSUPPORTED_CAPABILITY,
      registration.id,
      "Registration capability is unsupported.",
    );

    return buildMapping(registration, registrySnapshot.revision);
  });

  assertKernelCapabilityValidation(finalizeReport(collector));

  const ordered = mappings.sort((first, second) =>
    compareIdentifiers(first.registrationId, second.registrationId),
  );

  assertKernelCapabilityValidation(
    validateKernelCapabilityMappingCollection(ordered, registrySnapshot),
  );

  return immutableCopy(ordered);
}

export function validateKernelCapabilityMappingCollection(
  mappings,
  registrySnapshot,
) {
  const collector = createCollector();

  collector.merge(
    validateKernelCapabilityData(mappings, {
      maximumBytes: KERNEL_CAPABILITIES_LIMITS.maximumSnapshotBytes,
    }),
  );

  if (!collector.valid) {
    return finalizeReport(collector);
  }

  if (
    !collector.require(
      Array.isArray(mappings) &&
        mappings.length <= KERNEL_CAPABILITIES_LIMITS.maximumMappings,
      CODE.RESOURCE_LIMIT_EXCEEDED,
      "mappings",
      "Invalid mapping collection size.",
    )
  ) {
    return finalizeReport(collector);
  }

  try {
    requireRegistrySnapshot(registrySnapshot);

    const seen = new Set();

    const counts = {
      operation: 0,
      primitive: 0,
      feature: 0,
      geometry: 0,
      topology: 0,
    };

    mappings.forEach((mapping, index) => {
      const report = validateKernelCapabilityMapping(mapping, registrySnapshot);

      collector.merge(report, `mappings[${index}]`);

      if (!report.valid) return;

      collector.require(
        !seen.has(mapping.registrationId),
        CODE.DUPLICATE_MAPPING,
        `mappings[${index}]`,
        "Duplicate registration mapping.",
      );

      seen.add(mapping.registrationId);

      counts[mapping.registrationType] += 1;
    });

    const limits = {
      operation: KERNEL_CAPABILITIES_LIMITS.maximumOperationMappings,

      primitive: KERNEL_CAPABILITIES_LIMITS.maximumPrimitiveMappings,

      feature: KERNEL_CAPABILITIES_LIMITS.maximumFeatureMappings,

      geometry: KERNEL_CAPABILITIES_LIMITS.maximumGeometryMappings,

      topology: KERNEL_CAPABILITIES_LIMITS.maximumTopologyMappings,
    };

    Object.entries(counts).forEach(([type, count]) => {
      collector.require(
        count <= limits[type],
        CODE.RESOURCE_LIMIT_EXCEEDED,
        `mappings.${type}`,
        "Mapping type capacity exceeded.",
      );
    });

    const expected = registry
      .getKernelRegistrations(registrySnapshot)
      .map((item) => item.id);

    collector.require(
      sameContract(uniqueSorted([...seen]), uniqueSorted(expected)),
      CODE.MISSING_CAPABILITY,
      "mappings",
      "Registry mapping coverage is incomplete.",
    );

    const ids = mappings.map((item) => item.registrationId);

    collector.require(
      sameContract(ids, uniqueSorted(ids)),
      CODE.INVALID_MAPPING,
      "mappings",
      "Mappings must be unique and deterministically ordered.",
    );

    return finalizeReport(collector, {
      mappingCount: mappings.length,
      counts,
      completeCoverage: collector.valid,
    });
  } catch {
    collector.add(
      CODE.REGISTRY_MISMATCH,
      "registrySnapshot",
      "Mapping collection validation failed.",
    );

    return finalizeReport(collector);
  }
}

/* =========================================================
 * DETERMINISTIC CAPABILITY INDEXES
 * ======================================================= */

function createCapabilityIndexes(descriptors, mappings) {
  const byId = Object.create(null);
  const byCategory = Object.create(null);
  const byStage = Object.create(null);

  const mappingByRegistrationId = Object.create(null);

  const mappingsByCapability = Object.create(null);

  const mappingsByType = Object.create(null);

  Object.values(KERNEL_CAPABILITY_CATEGORY).forEach((category) => {
    byCategory[category] = [];
  });

  KERNEL_CAPABILITY_STAGES.forEach((stage) => {
    byStage[stage] = [];
  });

  descriptors.forEach((descriptor, index) => {
    byId[descriptor.id] = index;

    byCategory[descriptor.category].push(descriptor.id);

    byStage[descriptor.stage].push(descriptor.id);

    mappingsByCapability[descriptor.id] = [];
  });

  ["operation", "primitive", "feature", "geometry", "topology"].forEach(
    (type) => {
      mappingsByType[type] = [];
    },
  );

  mappings.forEach((mapping, index) => {
    mappingByRegistrationId[mapping.registrationId] = index;

    mappingsByCapability[mapping.capabilityId].push(mapping.registrationId);

    mappingsByType[mapping.registrationType].push(mapping.registrationId);
  });

  return {
    byId,
    byCategory,
    byStage,
    mappingByRegistrationId,
    mappingsByCapability,
    mappingsByType,
  };
}

/* =========================================================
 * CAPABILITY STATISTICS
 * ======================================================= */

function createCapabilityStatistics(descriptors, mappings) {
  return {
    totalCapabilities: descriptors.length,

    plannedCapabilities: descriptors.filter((item) => item.planned).length,

    declaredCapabilities: descriptors.filter((item) => item.declared).length,

    structurallyValidatedCapabilities: descriptors.filter(
      (item) => item.structurallyValidated,
    ).length,

    restrictedCapabilities: descriptors.filter((item) => item.restricted)
      .length,

    runtimeVerifiedCapabilities: 0,
    authorizedCapabilities: 0,
    enabledCapabilities: 0,

    totalMappings: mappings.length,

    operationMappings: mappings.filter(
      (item) => item.registrationType === "operation",
    ).length,

    primitiveMappings: mappings.filter(
      (item) => item.registrationType === "primitive",
    ).length,

    featureMappings: mappings.filter(
      (item) => item.registrationType === "feature",
    ).length,

    geometryMappings: mappings.filter(
      (item) => item.registrationType === "geometry",
    ).length,

    topologyMappings: mappings.filter(
      (item) => item.registrationType === "topology",
    ).length,
  };
}

/* =========================================================
 * TECHNICAL ACCEPTANCE GATES
 * ======================================================= */

export function getKernelCapabilityAcceptanceGates() {
  return deepFreeze({
    phaseThreeDeferredSteps: 5,

    phaseFourTechnicalAcceptanceGranted: false,
    phaseFourExactGeometryGateSatisfied: false,

    phaseFiveTechnicalAcceptanceGranted: false,
    phaseFiveSourceAuditCompleted: false,
    phaseFiveWorkspaceIntegrationVerified: false,

    phaseSixContractDevelopmentAuthorized: true,
    phaseSixRuntimeExecutionAuthorized: false,

    upstreamContractsVerified: false,
    browserRuntimeVerified: false,
    wasmFeasibilityVerified: false,
    openCascadeRuntimeVerified: false,
    geometryWorkerRuntimeVerified: false,

    exactGeometryVerified: false,
    manufacturingVerified: false,

    technicalAcceptanceGranted: false,
    executionAuthorized: false,
  });
}

/* =========================================================
 * CAPABILITY SNAPSHOT CONTRACT
 * ======================================================= */

const snapshotFields = Object.freeze([
  "id",
  "revision",
  "version",
  "contractVersion",
  "mode",
  "coordinates",
  "descriptors",
  "mappings",
  "indexes",
  "statistics",
  "registryToken",
  "environment",
  "readiness",
  "resources",
  "restrictions",
  "acceptanceGates",
  "runtimeVerified",
  "executionAuthorized",
  "executionEnabled",
  "mutationEnabled",
  "persistenceEnabled",
]);

function createReadinessDescriptors(environment) {
  return {
    browser: createKernelBrowserReadinessDescriptor(environment),

    wasm: createKernelWasmFeasibilityDescriptor(environment),

    openCascade: createKernelOpenCascadeAvailabilityDescriptor(environment),

    worker: createKernelWorkerReadinessDescriptor(environment),
  };
}

export function validateKernelCapabilitySnapshot(snapshot, registrySnapshot) {
  const collector = createCollector();

  collector.merge(
    validateKernelCapabilityData(snapshot, {
      maximumBytes: KERNEL_CAPABILITIES_LIMITS.maximumSnapshotBytes,
    }),
  );

  if (!collector.valid) {
    return finalizeReport(collector);
  }

  if (!validateFields(snapshot, snapshotFields, collector, "snapshot")) {
    return finalizeReport(collector);
  }

  collector.require(
    isIdentifier(snapshot.id),
    CODE.INVALID_IDENTIFIER,
    "snapshot.id",
    "Invalid capability snapshot identifier.",
  );

  collector.require(
    isRevision(snapshot.revision),
    CODE.INVALID_REVISION,
    "snapshot.revision",
    "Invalid capability snapshot revision.",
  );

  collector.require(
    snapshot.version === KERNEL_CAPABILITIES_VERSION &&
      snapshot.contractVersion === KERNEL_CAPABILITIES_CONTRACT_VERSION &&
      snapshot.mode === KERNEL_CAPABILITIES_MODE,
    CODE.CONTRACT_MISMATCH,
    "snapshot",
    "Capability snapshot version or mode mismatch.",
  );

  collector.require(
    sameContract(snapshot.coordinates, KERNEL_CAPABILITIES_COORDINATES),
    CODE.COORDINATE_MISMATCH,
    "snapshot.coordinates",
    "Coordinate contract mismatch.",
  );

  collector.require(
    snapshot.runtimeVerified === false &&
      snapshot.executionAuthorized === false &&
      snapshot.executionEnabled === false &&
      snapshot.mutationEnabled === false &&
      snapshot.persistenceEnabled === false,
    CODE.ACTIVATION_DENIED,
    "snapshot",
    "Snapshot cannot enable runtime execution.",
  );

  collector.require(
    sameContract(snapshot.restrictions, KERNEL_CAPABILITY_RESTRICTIONS),
    CODE.ACTIVATION_DENIED,
    "snapshot.restrictions",
    "Restricted capabilities cannot be modified.",
  );

  collector.require(
    sameContract(
      snapshot.acceptanceGates,
      getKernelCapabilityAcceptanceGates(),
    ),
    CODE.ACCEPTANCE_PENDING,
    "snapshot.acceptanceGates",
    "Technical acceptance gates cannot be overridden.",
  );

  const descriptorReport = validateKernelCapabilityCollection(
    snapshot.descriptors,
  );

  collector.merge(descriptorReport);

  const environmentReport = validateKernelEnvironmentDescriptor(
    snapshot.environment,
  );

  collector.merge(environmentReport);

  collector.merge(validateKernelCapabilityResources(snapshot.resources));

  if (environmentReport.valid) {
    collector.require(
      sameContract(
        snapshot.readiness,
        createReadinessDescriptors(snapshot.environment),
      ),
      CODE.CONTRACT_MISMATCH,
      "snapshot.readiness",
      "Environment readiness descriptors were modified.",
    );

    collector.merge(
      inspectKernelResourceCompatibility(
        snapshot.resources,
        snapshot.environment,
      ),
    );
  }

  try {
    requireRegistrySnapshot(registrySnapshot);

    collector.merge(
      registry.validateKernelRegistryRevisionToken(
        snapshot.registryToken,
        registrySnapshot,
      ),
      "registryToken",
    );

    collector.merge(
      validateKernelCapabilityMappingCollection(
        snapshot.mappings,
        registrySnapshot,
      ),
    );
  } catch {
    collector.add(
      CODE.REGISTRY_MISMATCH,
      "registrySnapshot",
      "Required registry snapshot is unavailable.",
    );
  }

  if (collector.valid) {
    const ids = snapshot.descriptors.map((item) => item.id);

    collector.require(
      sameContract(ids, uniqueSorted(ids)),
      CODE.INVALID_SNAPSHOT,
      "snapshot.descriptors",
      "Capability descriptors must be deterministically ordered.",
    );

    collector.require(
      sameContract(
        snapshot.indexes,
        createCapabilityIndexes(snapshot.descriptors, snapshot.mappings),
      ),
      CODE.INVALID_SNAPSHOT,
      "snapshot.indexes",
      "Capability indexes are inconsistent.",
    );

    collector.require(
      sameContract(
        snapshot.statistics,
        createCapabilityStatistics(snapshot.descriptors, snapshot.mappings),
      ),
      CODE.INVALID_SNAPSHOT,
      "snapshot.statistics",
      "Capability statistics are inconsistent.",
    );
  }

  return finalizeReport(collector, {
    snapshotValidated: collector.valid,
    registryContractValidated: collector.valid,
    liveRegistryVerified: false,
    liveEnvironmentVerified: false,
  });
}

/* =========================================================
 * SNAPSHOT FACTORY
 *
 * Creates a new immutable value.
 * Does not mutate a runtime capability registry.
 * ======================================================= */

export function createKernelCapabilitySnapshot({
  id = "jewelcad-kernel-capabilities",
  revision = 0,
  registrySnapshot = null,
  environment = createKernelEnvironmentDescriptor(),
  resources = createKernelResourceDescriptor(),
} = {}) {
  const sourceRegistry =
    registrySnapshot ?? registry.getDefaultKernelRegistrySnapshot();

  requireRegistrySnapshot(sourceRegistry);

  assertKernelCapabilityValidation(
    validateKernelEnvironmentDescriptor(environment),
  );

  assertKernelCapabilityValidation(
    inspectKernelResourceCompatibility(resources, environment),
  );

  const descriptors = createKernelCapabilityDescriptors();

  const mappings = createKernelCapabilityMappings(sourceRegistry);

  const snapshot = {
    id,
    revision,

    version: KERNEL_CAPABILITIES_VERSION,
    contractVersion: KERNEL_CAPABILITIES_CONTRACT_VERSION,

    mode: KERNEL_CAPABILITIES_MODE,
    coordinates: KERNEL_CAPABILITIES_COORDINATES,

    descriptors,
    mappings,

    indexes: createCapabilityIndexes(descriptors, mappings),

    statistics: createCapabilityStatistics(descriptors, mappings),

    registryToken: registry.createKernelRegistryRevisionToken(sourceRegistry),

    environment,

    readiness: createReadinessDescriptors(environment),

    resources,

    restrictions: KERNEL_CAPABILITY_RESTRICTIONS,

    acceptanceGates: getKernelCapabilityAcceptanceGates(),

    runtimeVerified: false,
    executionAuthorized: false,
    executionEnabled: false,
    mutationEnabled: false,
    persistenceEnabled: false,
  };

  assertKernelCapabilityValidation(
    validateKernelCapabilitySnapshot(snapshot, sourceRegistry),
  );

  return immutableCopy(snapshot);
}

export function tryCreateKernelCapabilitySnapshot(input = {}) {
  try {
    return deepFreeze({
      ok: true,

      value: createKernelCapabilitySnapshot(input),

      issues: [],
      executionAuthorized: false,
    });
  } catch (error) {
    return deepFreeze({
      ok: false,
      value: null,

      issues: error?.report?.issues ?? [
        createKernelCapabilityIssue(
          CODE.INVALID_SNAPSHOT,
          "snapshot",
          "Capability snapshot creation failed.",
        ),
      ],

      executionAuthorized: false,
    });
  }
}

/* =========================================================
 * LAZY DEFAULT SNAPSHOT
 *
 * No environment probing or kernel initialization
 * occurs during module import.
 * ======================================================= */

let defaultSnapshot = null;

export function getDefaultKernelCapabilitySnapshot() {
  if (defaultSnapshot === null) {
    defaultSnapshot = createKernelCapabilitySnapshot();
  }

  return defaultSnapshot;
}

/* =========================================================
 * SNAPSHOT REVISION VALIDATION
 * ======================================================= */

export function validateKernelCapabilityRevision(
  snapshot,
  expectedRevision,
  registrySnapshot,
) {
  const collector = createCollector();

  collector.merge(validateKernelCapabilitySnapshot(snapshot, registrySnapshot));

  if (!collector.valid) {
    return finalizeReport(collector);
  }

  collector.require(
    isRevision(expectedRevision),
    CODE.INVALID_REVISION,
    "expectedRevision",
    "Expected revision is invalid.",
  );

  collector.require(
    snapshot.revision === expectedRevision,
    CODE.STALE_REVISION,
    "snapshot.revision",
    "Capability snapshot revision is stale.",
  );

  return finalizeReport(collector, {
    revisionVerified: collector.valid,
    contentIdentityVerified: false,
  });
}

/* =========================================================
 * CONTENT-BOUND REVISION TOKENS
 *
 * Exact canonical content comparison.
 * Not cryptographic authentication.
 * ======================================================= */

export function createKernelCapabilityRevisionToken(
  snapshot,
  registrySnapshot,
) {
  assertKernelCapabilityValidation(
    validateKernelCapabilitySnapshot(snapshot, registrySnapshot),
  );

  const token = {
    capabilitySnapshotId: snapshot.id,
    capabilityRevision: snapshot.revision,

    registryId: snapshot.registryToken.registryId,

    registryRevision: snapshot.registryToken.revision,

    contractVersion: KERNEL_CAPABILITIES_CONTRACT_VERSION,

    contentSignature: canonicalString(snapshot),

    executionAuthorized: false,
  };

  assertKernelCapabilityValidation(
    validateKernelCapabilityData(token, {
      maximumBytes: KERNEL_CAPABILITIES_LIMITS.maximumRevisionTokenBytes,
    }),
  );

  return immutableCopy(token);
}

export function validateKernelCapabilityRevisionToken(
  token,
  snapshot,
  registrySnapshot,
) {
  const collector = createCollector();

  collector.merge(validateKernelCapabilitySnapshot(snapshot, registrySnapshot));

  collector.merge(
    validateKernelCapabilityData(token, {
      maximumBytes: KERNEL_CAPABILITIES_LIMITS.maximumRevisionTokenBytes,
    }),
  );

  if (!collector.valid) {
    return finalizeReport(collector);
  }

  if (
    !validateFields(
      token,
      [
        "capabilitySnapshotId",
        "capabilityRevision",
        "registryId",
        "registryRevision",
        "contractVersion",
        "contentSignature",
        "executionAuthorized",
      ],
      collector,
      "token",
    )
  ) {
    return finalizeReport(collector);
  }

  collector.require(
    token.capabilitySnapshotId === snapshot.id,
    CODE.INVALID_TOKEN,
    "token.capabilitySnapshotId",
    "Capability snapshot identity mismatch.",
  );

  collector.require(
    token.capabilityRevision === snapshot.revision,
    CODE.STALE_REVISION,
    "token.capabilityRevision",
    "Capability snapshot revision mismatch.",
  );

  collector.require(
    token.registryId === snapshot.registryToken.registryId &&
      token.registryRevision === snapshot.registryToken.revision,
    CODE.REGISTRY_MISMATCH,
    "token.registryRevision",
    "Registry revision or identity mismatch.",
  );

  collector.require(
    token.contractVersion === KERNEL_CAPABILITIES_CONTRACT_VERSION &&
      token.executionAuthorized === false,
    CODE.INVALID_TOKEN,
    "token",
    "Invalid capability revision token.",
  );

  collector.require(
    token.contentSignature === canonicalString(snapshot),
    CODE.STALE_REVISION,
    "token.contentSignature",
    "Capability snapshot content has changed.",
  );

  return finalizeReport(collector, {
    revisionVerified: collector.valid,
    contentIdentityVerified: collector.valid,
    originAuthenticated: false,
  });
}

/* =========================================================
 * READ-ONLY SNAPSHOT ACCESS
 *
 * Only internally validated immutable copies are cached.
 * External mutable snapshots are revalidated.
 * ======================================================= */

const readableSnapshotCache = new WeakMap();

function resolveReadableSnapshot(snapshot = null, registrySnapshot = null) {
  const sourceRegistry =
    registrySnapshot ?? registry.getDefaultKernelRegistrySnapshot();

  const candidate = snapshot ?? getDefaultKernelCapabilitySnapshot();

  const cached = readableSnapshotCache.get(candidate);

  if (cached && cached.registrySnapshot === sourceRegistry) {
    return cached.snapshot;
  }

  assertKernelCapabilityValidation(
    validateKernelCapabilitySnapshot(candidate, sourceRegistry),
  );

  const readable = immutableCopy(candidate);

  // Cache only owned immutable copies, never external input.
  if (sourceRegistry === registry.getDefaultKernelRegistrySnapshot()) {
    readableSnapshotCache.set(readable, {
      snapshot: readable,
      registrySnapshot: sourceRegistry,
    });

    if (candidate === defaultSnapshot) {
      readableSnapshotCache.set(candidate, {
        snapshot: readable,
        registrySnapshot: sourceRegistry,
      });
    }
  }

  return readable;
}

/* =========================================================
 * CAPABILITY SELECTORS
 * ======================================================= */

export function getKernelCapabilities(
  snapshot = null,
  registrySnapshot = null,
) {
  return resolveReadableSnapshot(snapshot, registrySnapshot).descriptors;
}

export function getKernelCapability(
  id,
  snapshot = null,
  registrySnapshot = null,
) {
  if (!isKernelCapabilityIdentifier(id)) {
    return null;
  }

  const readable = resolveReadableSnapshot(snapshot, registrySnapshot);

  return readable.descriptors[readable.indexes.byId[id]] ?? null;
}

export function hasKernelCapability(
  id,
  snapshot = null,
  registrySnapshot = null,
) {
  return getKernelCapability(id, snapshot, registrySnapshot) !== null;
}

export function getKernelCapabilitiesByCategory(
  category,
  snapshot = null,
  registrySnapshot = null,
) {
  if (!Object.values(KERNEL_CAPABILITY_CATEGORY).includes(category)) {
    return Object.freeze([]);
  }

  const readable = resolveReadableSnapshot(snapshot, registrySnapshot);

  return Object.freeze(
    readable.indexes.byCategory[category].map(
      (id) => readable.descriptors[readable.indexes.byId[id]],
    ),
  );
}

export function getKernelCapabilitiesByStage(
  stage,
  snapshot = null,
  registrySnapshot = null,
) {
  if (!isKernelCapabilityStage(stage)) {
    return Object.freeze([]);
  }

  const readable = resolveReadableSnapshot(snapshot, registrySnapshot);

  return Object.freeze(
    readable.indexes.byStage[stage].map(
      (id) => readable.descriptors[readable.indexes.byId[id]],
    ),
  );
}

export function getPlannedKernelCapabilities(
  snapshot = null,
  registrySnapshot = null,
) {
  return Object.freeze(
    getKernelCapabilities(snapshot, registrySnapshot).filter(
      (item) => item.planned,
    ),
  );
}

export function getDeclaredKernelCapabilities(
  snapshot = null,
  registrySnapshot = null,
) {
  return Object.freeze(
    getKernelCapabilities(snapshot, registrySnapshot).filter(
      (item) => item.declared,
    ),
  );
}

export function getStructurallyValidatedKernelCapabilities(
  snapshot = null,
  registrySnapshot = null,
) {
  return getKernelCapabilitiesByStage(
    KERNEL_CAPABILITY_STAGE.STRUCTURALLY_VALIDATED,
    snapshot,
    registrySnapshot,
  );
}

export function getRuntimeVerifiedKernelCapabilities() {
  return Object.freeze([]);
}

export function getAuthorizedKernelCapabilities() {
  return Object.freeze([]);
}

export function getEnabledKernelCapabilities() {
  return Object.freeze([]);
}

export function getRestrictedKernelCapabilities(
  snapshot = null,
  registrySnapshot = null,
) {
  return Object.freeze(
    getKernelCapabilities(snapshot, registrySnapshot).filter(
      (item) => item.restricted,
    ),
  );
}

export function getKernelCapabilityDependencies(id) {
  return isKernelCapabilityIdentifier(id)
    ? KERNEL_CAPABILITY_DEPENDENCIES[id]
    : Object.freeze([]);
}

export function getKernelCapabilityDependents(id) {
  if (!isKernelCapabilityIdentifier(id)) {
    return Object.freeze([]);
  }

  return Object.freeze(
    uniqueSorted(
      capabilityPolicies
        .filter((item) => item.dependencies.includes(id))
        .map((item) => item.id),
    ),
  );
}

/* =========================================================
 * CAPABILITY FILTERING
 * ======================================================= */

export function filterKernelCapabilities(
  filters = {},
  snapshot = null,
  registrySnapshot = null,
) {
  const collector = createCollector();

  collector.merge(validateKernelCapabilityData(filters));

  const booleanFields = [
    "planned",
    "declared",
    "structurallyValidated",
    "runtimeVerified",
    "executionAuthorized",
    "executionEnabled",
    "restricted",
  ];

  const allowed = ["category", "stage", "availability", ...booleanFields];

  if (collector.valid && isPlainObject(filters)) {
    Object.keys(filters).forEach((key) => {
      collector.require(
        allowed.includes(key),
        CODE.INVALID_FILTER,
        `filters.${key}`,
        "Unsupported capability filter.",
      );
    });

    booleanFields.forEach((key) => {
      if (hasOwn(filters, key)) {
        collector.require(
          typeof filters[key] === "boolean",
          CODE.INVALID_FILTER,
          `filters.${key}`,
          "Expected a boolean filter.",
        );
      }
    });

    if (hasOwn(filters, "stage")) {
      collector.require(
        isKernelCapabilityStage(filters.stage),
        CODE.INVALID_FILTER,
        "filters.stage",
        "Unsupported capability stage.",
      );
    }

    if (hasOwn(filters, "availability")) {
      collector.require(
        isKernelCapabilityAvailability(filters.availability),
        CODE.INVALID_FILTER,
        "filters.availability",
        "Unsupported availability state.",
      );
    }

    if (hasOwn(filters, "category")) {
      collector.require(
        Object.values(KERNEL_CAPABILITY_CATEGORY).includes(filters.category),
        CODE.INVALID_FILTER,
        "filters.category",
        "Unsupported capability category.",
      );
    }
  } else {
    collector.add(
      CODE.INVALID_FILTER,
      "filters",
      "Invalid capability filters.",
    );
  }

  assertKernelCapabilityValidation(finalizeReport(collector));

  return Object.freeze(
    getKernelCapabilities(snapshot, registrySnapshot).filter((item) =>
      Object.entries(filters).every(([key, value]) => item[key] === value),
    ),
  );
}

/* =========================================================
 * REGISTRATION MAPPING SELECTORS
 * ======================================================= */

export function getKernelCapabilityMapping(
  registrationId,
  snapshot = null,
  registrySnapshot = null,
) {
  if (!isIdentifier(registrationId)) {
    return null;
  }

  const readable = resolveReadableSnapshot(snapshot, registrySnapshot);

  if (!hasOwn(readable.indexes.mappingByRegistrationId, registrationId)) {
    return null;
  }

  return readable.mappings[
    readable.indexes.mappingByRegistrationId[registrationId]
  ];
}

function getMappingByType(
  registrationType,
  typeId,
  snapshot,
  registrySnapshot,
) {
  const registrationId = registry.createKernelRegistrationIdentifier(
    registrationType,
    typeId,
  );

  return registrationId === null
    ? null
    : getKernelCapabilityMapping(registrationId, snapshot, registrySnapshot);
}

export function getKernelOperationCapability(
  operationType,
  snapshot = null,
  registrySnapshot = null,
) {
  return getMappingByType(
    "operation",
    operationType,
    snapshot,
    registrySnapshot,
  );
}

export function getKernelPrimitiveCapability(
  primitiveType,
  snapshot = null,
  registrySnapshot = null,
) {
  return getMappingByType(
    "primitive",
    primitiveType,
    snapshot,
    registrySnapshot,
  );
}

export function getKernelFeatureCapability(
  featureType,
  snapshot = null,
  registrySnapshot = null,
) {
  return getMappingByType("feature", featureType, snapshot, registrySnapshot);
}

export function getKernelGeometryCapability(
  geometryType,
  snapshot = null,
  registrySnapshot = null,
) {
  return getMappingByType("geometry", geometryType, snapshot, registrySnapshot);
}

export function getKernelTopologyCapability(
  topologyType,
  snapshot = null,
  registrySnapshot = null,
) {
  return getMappingByType("topology", topologyType, snapshot, registrySnapshot);
}

export function getKernelCapabilityMappingsByType(
  registrationType,
  snapshot = null,
  registrySnapshot = null,
) {
  const readable = resolveReadableSnapshot(snapshot, registrySnapshot);

  const ids = readable.indexes.mappingsByType[registrationType];

  if (!Array.isArray(ids)) {
    return Object.freeze([]);
  }

  return Object.freeze(
    ids.map(
      (id) => readable.mappings[readable.indexes.mappingByRegistrationId[id]],
    ),
  );
}

export function getKernelMappingsByCapability(
  capabilityId,
  snapshot = null,
  registrySnapshot = null,
) {
  if (!isKernelCapabilityIdentifier(capabilityId)) {
    return Object.freeze([]);
  }

  const readable = resolveReadableSnapshot(snapshot, registrySnapshot);

  return Object.freeze(
    readable.indexes.mappingsByCapability[capabilityId].map(
      (id) => readable.mappings[readable.indexes.mappingByRegistrationId[id]],
    ),
  );
}

/* =========================================================
 * DEPENDENCY READINESS INSPECTION
 * ======================================================= */

export function inspectKernelCapabilityDependencyReadiness(
  capabilityId,
  snapshot = null,
  registrySnapshot = null,
) {
  const collector = createCollector();

  try {
    const readable = resolveReadableSnapshot(snapshot, registrySnapshot);

    const descriptor = getKernelCapability(
      capabilityId,
      readable,
      registrySnapshot,
    );

    if (!descriptor) {
      collector.add(
        CODE.UNSUPPORTED_CAPABILITY,
        "capabilityId",
        "Capability is not registered.",
      );

      return finalizeReport(collector);
    }

    const dependencyIds = getKernelCapabilityDependencyClosure(
      capabilityId,
    ).filter((id) => id !== capabilityId);

    const dependencies = dependencyIds.map((id) => {
      const item = readable.descriptors[readable.indexes.byId[id]];

      return {
        id,
        declared: item.declared,

        structurallyValidated: item.structurallyValidated,

        runtimeVerified: false,
        executionAuthorized: false,
        executionEnabled: false,
      };
    });

    return finalizeReport(collector, {
      capabilityId,
      dependencies,

      allDependenciesDeclared: dependencies.every((item) => item.declared),

      allDependenciesStructurallyValidated: dependencies.every(
        (item) => item.structurallyValidated,
      ),

      allDependenciesRuntimeVerified: false,
      allDependenciesAuthorized: false,

      eligibleForExecution: false,
      executionStatus: "blocked",
    });
  } catch {
    collector.add(
      CODE.INVALID_SNAPSHOT,
      "snapshot",
      "Capability dependency inspection failed.",
    );

    return finalizeReport(collector);
  }
}

/* =========================================================
 * OPERATION CAPABILITY COMPATIBILITY
 * ======================================================= */

export function validateKernelOperationCapability(
  operationType,
  { snapshot = null, registrySnapshot = null, expectedToken = null } = {},
) {
  const collector = createCollector();

  try {
    const sourceRegistry =
      registrySnapshot ?? registry.getDefaultKernelRegistrySnapshot();

    const readable = resolveReadableSnapshot(snapshot, sourceRegistry);

    if (expectedToken !== null) {
      collector.merge(
        validateKernelCapabilityRevisionToken(
          expectedToken,
          readable,
          sourceRegistry,
        ),
      );
    }

    const mapping = getKernelOperationCapability(
      operationType,
      readable,
      sourceRegistry,
    );

    if (!mapping) {
      collector.add(
        CODE.UNSUPPORTED_OPERATION,
        "operationType",
        "Operation has no capability mapping.",
      );

      return finalizeReport(collector);
    }

    const descriptor = getKernelCapability(
      mapping.capabilityId,
      readable,
      sourceRegistry,
    );

    collector.require(
      descriptor?.structurallyValidated === true,
      CODE.CONTRACT_MISMATCH,
      "capability",
      "Operation capability is not structurally validated.",
    );

    const dependencyReport = inspectKernelCapabilityDependencyReadiness(
      mapping.capabilityId,
      readable,
      sourceRegistry,
    );

    collector.merge(dependencyReport);

    collector.require(
      dependencyReport.allDependenciesStructurallyValidated === true,
      CODE.INVALID_DEPENDENCY,
      "capability.dependencies",
      "Required dependency contracts are incomplete.",
    );

    return finalizeReport(collector, {
      operationType,
      capabilityId: mapping.capabilityId,

      capabilityContractCompatible: collector.valid,

      registryRevision: sourceRegistry.revision,

      capabilityRevision: readable.revision,

      revisionTokenVerified: expectedToken !== null && collector.valid,

      operationPayloadValidated: false,
      operationReferencesValidated: false,

      eligibleForExecution: false,
      executionStatus: "blocked",
    });
  } catch {
    collector.add(
      CODE.CONTRACT_MISMATCH,
      "operationType",
      "Operation capability validation failed.",
    );

    return finalizeReport(collector);
  }
}

/* =========================================================
 * READINESS AND STATISTICS SELECTORS
 * ======================================================= */

export function getKernelCapabilityStatistics(
  snapshot = null,
  registrySnapshot = null,
) {
  return resolveReadableSnapshot(snapshot, registrySnapshot).statistics;
}

export function getKernelEnvironmentReadiness(
  snapshot = null,
  registrySnapshot = null,
) {
  return resolveReadableSnapshot(snapshot, registrySnapshot).readiness;
}

export function getKernelCapabilityResources(
  snapshot = null,
  registrySnapshot = null,
) {
  return resolveReadableSnapshot(snapshot, registrySnapshot).resources;
}

/* =========================================================
 * UNAUTHORIZED ACTIVATION PROTECTION
 *
 * No caller-provided flag, token, stage or permission
 * can enable runtime execution in this phase.
 * ======================================================= */

function createBlockedCapabilityResult(
  operation,
  capabilityId = null,
  code = CODE.ACTIVATION_DENIED,
) {
  const known =
    capabilityId === null || isKernelCapabilityIdentifier(capabilityId);

  return deepFreeze({
    version: KERNEL_CAPABILITIES_VERSION,
    phase: KERNEL_CAPABILITIES_PHASE,
    mode: KERNEL_CAPABILITIES_MODE,

    operation,

    capabilityId:
      typeof capabilityId === "string" && capabilityId.length <= 128
        ? capabilityId
        : null,

    valid: false,
    status: KERNEL_CAPABILITY_STATUS.BLOCKED,

    code: known ? code : CODE.UNSUPPORTED_CAPABILITY,

    issueCount: 1,

    issues: [
      createKernelCapabilityIssue(
        known ? code : CODE.UNSUPPORTED_CAPABILITY,

        "capability",

        known
          ? "Capability activation is prohibited during contract-only development."
          : "Unsupported capability identifier.",
      ),
    ],

    applied: false,
    committed: false,

    runtimeVerified: false,
    executionAuthorized: false,
    executionEnabled: false,
    mutationEnabled: false,

    kernelInitialized: false,
    wasmInstantiated: false,
    workerCreated: false,
    nativeHandlesAllocated: false,

    geometryGenerated: false,
    workspaceMutated: false,
    persistenceEnabled: false,
    technicalAcceptanceGranted: false,
  });
}

export function requestKernelCapabilityActivation(capabilityId) {
  return createBlockedCapabilityResult("request-activation", capabilityId);
}

export function activateKernelCapability(capabilityId) {
  return createBlockedCapabilityResult("activate-capability", capabilityId);
}

export function authorizeKernelCapabilityExecution(capabilityId) {
  return createBlockedCapabilityResult("authorize-execution", capabilityId);
}

export function verifyKernelCapabilityRuntime(capabilityId) {
  return createBlockedCapabilityResult(
    "verify-runtime",
    capabilityId,
    CODE.RUNTIME_VERIFICATION_DISABLED,
  );
}

export function commitKernelCapabilityProposal() {
  return createBlockedCapabilityResult("commit-capability-proposal");
}

export function replaceKernelCapabilitySnapshot() {
  return createBlockedCapabilityResult("replace-capability-snapshot");
}

export function initializeKernelRuntime() {
  return createBlockedCapabilityResult(
    "initialize-kernel",
    ID.KERNEL_INITIALIZATION,
  );
}

export function initializeKernelOpenCascade() {
  return createBlockedCapabilityResult(
    "initialize-opencascade",
    ID.OPENCASCADE_INITIALIZATION,
  );
}

export function instantiateKernelWasm() {
  return createBlockedCapabilityResult(
    "instantiate-wasm",
    ID.WASM_INITIALIZATION,
  );
}

export function startKernelGeometryWorker() {
  return createBlockedCapabilityResult(
    "start-geometry-worker",
    ID.GEOMETRY_WORKER_EXECUTION,
  );
}

export function isKernelCapabilityEnabled() {
  return false;
}

export function isKernelCapabilityAuthorized() {
  return false;
}

export function isKernelCapabilityRuntimeVerified() {
  return false;
}

export function isKernelOperationCapabilityExecutable() {
  return false;
}

/* =========================================================
 * UPSTREAM DEPENDENCY DIAGNOSTICS
 * ======================================================= */

export function inspectKernelCapabilityDependencies() {
  const modules = [
    {
      path: "../config/cadKernelConfig.js",
      namespace: kernelConfig,
      required: [],
      exactContractVerified: false,
    },

    {
      path: "../constants/cadKernelConstants.js",
      namespace: kernelConstants,
      required: [],
      exactContractVerified: false,
    },

    {
      path: "../utils/cadKernelUtils.js",
      namespace: kernelUtils,
      required: [],
      exactContractVerified: false,
    },

    {
      path: "./kernelTypes.js",
      namespace: kernelTypes,

      required: [
        "validateKernelOperationDescriptor",
        "validateKernelSerializableData",
      ],

      exactContractVerified: false,
    },

    {
      path: "./kernelValidation.js",
      namespace: kernelValidation,

      required: [
        "validateKernelOperationPayload",
        "validateKernelOperationContract",
      ],

      exactContractVerified: false,
    },

    {
      path: "./kernelRegistry.js",
      namespace: registry,

      required: [
        "KERNEL_REGISTRY_COORDINATES",
        "KERNEL_REGISTRY_RESTRICTIONS",
        "KERNEL_REGISTRY_CAPABILITY",
        "KERNEL_REGISTRY_LIMITS",

        "getDefaultKernelRegistrySnapshot",
        "validateKernelRegistrySnapshot",

        "getKernelRegistrations",
        "getKernelRegistration",

        "createKernelRegistrationIdentifier",
        "createKernelRegistryRevisionToken",
        "validateKernelRegistryRevisionToken",
      ],

      exactContractVerified: false,
    },
  ];

  return deepFreeze(
    modules.map((item) => {
      const exports = Object.keys(item.namespace).sort(compareIdentifiers);

      const missingExports = item.required.filter(
        (name) => !hasOwn(item.namespace, name),
      );

      const invalidFunctions = item.required.filter(
        (name) =>
          /^(validate|get|create)/.test(name) &&
          typeof item.namespace[name] !== "function",
      );

      return {
        path: item.path,
        exportCount: exports.length,
        exports,

        missingExports,
        invalidFunctions,

        available: exports.length > 0,

        requiredExportsAvailable:
          missingExports.length === 0 && invalidFunctions.length === 0,

        exactContractVerified: item.exactContractVerified,

        runtimeIntegrationVerified: false,
        status: "unverified",
      };
    }),
  );
}

/* =========================================================
 * COORDINATE COMPATIBILITY
 * ======================================================= */

export function validateKernelCapabilityCoordinates() {
  const collector = createCollector();

  const sources = [
    {
      path: "registry.KERNEL_REGISTRY_COORDINATES",
      value: registry.KERNEL_REGISTRY_COORDINATES,
    },

    {
      path: "kernelTypes.KERNEL_TYPE_COORDINATES",
      value: kernelTypes.KERNEL_TYPE_COORDINATES,
    },

    {
      path: "kernelValidation.KERNEL_VALIDATION_COORDINATES",

      value: kernelValidation.KERNEL_VALIDATION_COORDINATES,
    },
  ];

  sources.forEach(({ path, value }) => {
    collector.require(
      isPlainObject(value),
      CODE.MISSING_EXPORT,
      path,
      "Coordinate contract is unavailable.",
    );

    Object.entries(KERNEL_CAPABILITIES_COORDINATES).forEach(
      ([key, expected]) => {
        collector.require(
          value?.[key] === expected,
          CODE.COORDINATE_MISMATCH,
          `${path}.${key}`,
          "Upstream coordinate contract mismatch.",
        );
      },
    );
  });

  return finalizeReport(collector, {
    coordinates: KERNEL_CAPABILITIES_COORDINATES,

    configurationCoordinatesVerified: false,
  });
}

/* =========================================================
 * REGISTRY RESTRICTION COMPATIBILITY
 * ======================================================= */

export function validateKernelCapabilityRestrictions() {
  const collector = createCollector();

  const upstream = registry.KERNEL_REGISTRY_RESTRICTIONS;

  collector.require(
    isPlainObject(upstream),
    CODE.MISSING_EXPORT,
    "registry.KERNEL_REGISTRY_RESTRICTIONS",
    "Registry restriction contract is unavailable.",
  );

  if (isPlainObject(upstream)) {
    Object.entries(upstream).forEach(([id, enabled]) => {
      collector.require(
        enabled === false && KERNEL_CAPABILITY_RESTRICTIONS[id] === false,
        CODE.ACTIVATION_DENIED,
        `registry.restrictions.${id}`,
        "Registry restriction is incompatible.",
      );
    });

    Object.keys(KERNEL_CAPABILITY_RESTRICTIONS).forEach((id) => {
      collector.require(
        hasOwn(upstream, id) && upstream[id] === false,
        CODE.CONTRACT_MISMATCH,
        `restrictions.${id}`,
        "Required registry restriction is missing.",
      );
    });
  }

  const capabilityMap = registry.KERNEL_REGISTRY_CAPABILITY;

  collector.require(
    isPlainObject(capabilityMap),
    CODE.MISSING_EXPORT,
    "registry.KERNEL_REGISTRY_CAPABILITY",
    "Registry capability mapping is unavailable.",
  );

  if (isPlainObject(capabilityMap)) {
    Object.values(capabilityMap).forEach((id) => {
      collector.require(
        isRestrictedKernelCapability(id),
        CODE.UNSUPPORTED_CAPABILITY,
        "registry.capabilities",
        "Unknown registry capability identifier.",
      );
    });
  }

  return finalizeReport(collector, {
    restrictions: KERNEL_CAPABILITY_RESTRICTIONS,

    applicationWideRestrictionsVerified: false,
  });
}

/* =========================================================
 * UPSTREAM RESOURCE LIMIT INSPECTION
 * ======================================================= */

export function inspectKernelCapabilityResourceLimits() {
  const collector = createCollector();

  const upstream = registry.KERNEL_REGISTRY_LIMITS;

  const pairs = [
    ["maximumOperationMappings", "maximumOperations"],
    ["maximumPrimitiveMappings", "maximumPrimitives"],
    ["maximumFeatureMappings", "maximumFeatures"],
    ["maximumGeometryMappings", "maximumGeometryTypes"],
    ["maximumTopologyMappings", "maximumTopologyTypes"],
    ["maximumMappings", "maximumRegistrations"],
  ];

  const comparisons = pairs.map(([localKey, upstreamKey]) => {
    const local = KERNEL_CAPABILITIES_LIMITS[localKey];

    const remote = upstream?.[upstreamKey];

    const compatible = isPositiveInteger(remote) && local >= remote;

    collector.require(
      compatible,
      CODE.INVALID_RESOURCE_LIMIT,
      `limits.${localKey}`,
      "Capability mapping capacity cannot cover the registry limit.",
    );

    return {
      localKey,
      upstreamKey,
      localMaximum: local,

      upstreamMaximum: isPositiveInteger(remote) ? remote : null,

      compatible,
    };
  });

  return finalizeReport(collector, {
    limits: KERNEL_CAPABILITIES_LIMITS,
    comparisons,

    configurationLimitsReconciled: false,
    nativeMemoryVerified: false,
    runtimeCapacityVerified: false,
  });
}

/* =========================================================
 * INTEGRATION COMPATIBILITY
 * ======================================================= */

export function validateKernelCapabilityCompatibility({
  snapshot = null,
  registrySnapshot = null,
} = {}) {
  const collector = createCollector();

  const dependencies = inspectKernelCapabilityDependencies();

  dependencies.forEach((item) => {
    collector.require(
      item.available && item.requiredExportsAvailable,
      CODE.MISSING_EXPORT,
      item.path,
      "Required upstream dependency is unavailable.",
    );
  });

  const coordinates = validateKernelCapabilityCoordinates();

  const restrictions = validateKernelCapabilityRestrictions();

  const resourceLimits = inspectKernelCapabilityResourceLimits();

  const graph = validateKernelCapabilityDependencyGraph(capabilityPolicies);

  collector.merge(coordinates);
  collector.merge(restrictions);
  collector.merge(resourceLimits);
  collector.merge(graph);

  let snapshotReport = null;
  let registryCompatibility = null;

  try {
    const sourceRegistry =
      registrySnapshot ?? registry.getDefaultKernelRegistrySnapshot();

    const readable = resolveReadableSnapshot(snapshot, sourceRegistry);

    snapshotReport = validateKernelCapabilitySnapshot(readable, sourceRegistry);

    collector.merge(snapshotReport);

    if (typeof registry.validateKernelRegistryCompatibility === "function") {
      registryCompatibility =
        registry.validateKernelRegistryCompatibility(sourceRegistry);
    }
  } catch {
    collector.add(
      CODE.REGISTRY_MISMATCH,
      "registrySnapshot",
      "Registry compatibility could not be established.",
    );
  }

  const localStructuralChecksPassed = collector.valid;

  collector.add(
    CODE.INTEGRATION_UNVERIFIED,
    "upstreamContracts",
    "Actual configuration, constants, utilities and runtime integration require repository verification.",
  );

  return finalizeReport(collector, {
    dependencies,
    coordinates,
    restrictions,
    resourceLimits,
    graph,
    snapshotReport,
    registryCompatibility,

    localStructuralChecksPassed,

    integrationStatus: "unverified",
    semanticCompatibilityVerified: false,
    runtimeIntegrationVerified: false,
  });
}

/* =========================================================
 * SELF-CHECKS
 *
 * Pure in-memory fixtures only.
 * No test files, workers or WASM initialization.
 * ======================================================= */

export function runKernelCapabilitySelfChecks() {
  const checks = [];

  function check(id, label, callback) {
    try {
      const passed = callback() === true;

      checks.push({
        id,
        label,
        passed,
        status: passed ? "passed" : "failed",
        error: null,
      });
    } catch (error) {
      checks.push({
        id,
        label,
        passed: false,
        status: "failed",

        error:
          error instanceof Error ? error.message : "Unknown self-check error.",
      });
    }
  }

  const sourceRegistry = () => registry.getDefaultKernelRegistrySnapshot();

  const snapshot = () => getDefaultKernelCapabilitySnapshot();

  const descriptor = () =>
    createKernelCapabilityDescriptor(ID.KERNEL_EXECUTION);

  const environment = () => createKernelEnvironmentDescriptor();

  const token = () =>
    createKernelCapabilityRevisionToken(snapshot(), sourceRegistry());

  check(
    "KC-001",
    "Unique capability identifiers",
    () => KERNEL_CAPABILITY_IDS.length === Object.values(ID).length,
  );

  check(
    "KC-002",
    "Complete capability policy coverage",
    () => capabilityPolicies.length === KERNEL_CAPABILITY_IDS.length,
  );

  check(
    "KC-003",
    "Valid coordinate contract",
    () => validateKernelCapabilityCoordinates().valid,
  );

  check(
    "KC-004",
    "Registry restrictions compatible",
    () => validateKernelCapabilityRestrictions().valid,
  );

  check(
    "KC-005",
    "Registry mapping limits compatible",
    () => inspectKernelCapabilityResourceLimits().valid,
  );

  check(
    "KC-006",
    "Valid capability dependency graph",
    () => validateKernelCapabilityDependencyGraph(capabilityPolicies).valid,
  );

  check(
    "KC-007",
    "Reject unknown capability",
    () => !tryCreateKernelCapabilityDescriptor("unknown-capability").ok,
  );

  check(
    "KC-008",
    "Create declared capability",
    () => descriptor().stage === "declared",
  );

  check(
    "KC-009",
    "Create planned capability",
    () =>
      createKernelCapabilityDescriptor(ID.KERNEL_EXECUTION, {
        stage: "planned",
      }).declared === false,
  );

  check(
    "KC-010",
    "Reject direct runtime verification",
    () =>
      !tryCreateKernelCapabilityDescriptor(ID.KERNEL_EXECUTION, {
        stage: "runtime-verified",
      }).ok,
  );

  check(
    "KC-011",
    "Reject direct authorization",
    () =>
      !tryCreateKernelCapabilityDescriptor(ID.KERNEL_EXECUTION, {
        stage: "execution-authorized",
      }).ok,
  );

  check(
    "KC-012",
    "Validate canonical descriptor",
    () => validateKernelCapabilityDescriptor(descriptor()).valid,
  );

  check(
    "KC-013",
    "Reject enabled descriptor",
    () =>
      !validateKernelCapabilityDescriptor({
        ...descriptor(),
        executionEnabled: true,
      }).valid,
  );

  check(
    "KC-014",
    "Reject authorized descriptor",
    () =>
      !validateKernelCapabilityDescriptor({
        ...descriptor(),
        executionAuthorized: true,
      }).valid,
  );

  check(
    "KC-015",
    "Reject verified runtime descriptor",
    () =>
      !validateKernelCapabilityDescriptor({
        ...descriptor(),
        runtimeVerified: true,
      }).valid,
  );

  check(
    "KC-016",
    "Reject modified dependency contract",
    () =>
      !validateKernelCapabilityDescriptor({
        ...descriptor(),
        dependencies: [],
      }).valid,
  );

  check(
    "KC-017",
    "Reject duplicate graph nodes",
    () =>
      !validateKernelCapabilityDependencyGraph([
        { id: "a", dependencies: [] },
        { id: "a", dependencies: [] },
      ]).valid,
  );

  check(
    "KC-018",
    "Reject missing dependencies",
    () =>
      !validateKernelCapabilityDependencyGraph([
        { id: "a", dependencies: ["b"] },
      ]).valid,
  );

  check(
    "KC-019",
    "Reject dependency cycles",
    () =>
      !validateKernelCapabilityDependencyGraph([
        { id: "a", dependencies: ["b"] },
        { id: "b", dependencies: ["a"] },
      ]).valid,
  );

  check(
    "KC-020",
    "Reject self-dependency",
    () =>
      !validateKernelCapabilityDependencyGraph([
        { id: "a", dependencies: ["a"] },
      ]).valid,
  );

  check(
    "KC-021",
    "Reject duplicate dependencies",
    () =>
      !validateKernelCapabilityDependencyGraph([
        { id: "a", dependencies: ["b", "b"] },
        { id: "b", dependencies: [] },
      ]).valid,
  );

  check("KC-022", "Deterministic dependency order", () => {
    const first = validateKernelCapabilityDependencyGraph([
      { id: "a", dependencies: ["b"] },
      { id: "b", dependencies: [] },
    ]);

    const second = validateKernelCapabilityDependencyGraph([
      { id: "b", dependencies: [] },
      { id: "a", dependencies: ["b"] },
    ]);

    return (
      first.valid &&
      second.valid &&
      sameContract(first.topologicalOrder, second.topologicalOrder)
    );
  });

  check(
    "KC-023",
    "Complete capability collection",
    () =>
      validateKernelCapabilityCollection(createKernelCapabilityDescriptors())
        .valid,
  );

  check(
    "KC-024",
    "Reject incomplete capability coverage",
    () => !validateKernelCapabilityCollection([]).valid,
  );

  check("KC-025", "Structural promotion remains non-executable", () =>
    createKernelCapabilityDescriptors().every(
      (item) =>
        item.structurallyValidated &&
        !item.runtimeVerified &&
        !item.executionAuthorized &&
        !item.executionEnabled,
    ),
  );

  check(
    "KC-026",
    "Reject runtime stage transition",
    () =>
      !validateKernelCapabilityStageTransition(descriptor(), "runtime-verified")
        .valid,
  );

  check(
    "KC-027",
    "Reject authorization stage transition",
    () =>
      !validateKernelCapabilityStageTransition(
        descriptor(),
        "execution-authorized",
      ).valid,
  );

  check(
    "KC-028",
    "Validate default environment",
    () => validateKernelEnvironmentDescriptor(environment()).valid,
  );

  check(
    "KC-029",
    "Default environment remains unknown",
    () => environment().observations.context === "unknown",
  );

  check("KC-030", "Environment observations are immutable", () =>
    Object.isFrozen(environment().observations),
  );

  check("KC-031", "Reject invalid hardware concurrency", () => {
    try {
      createKernelEnvironmentDescriptor({
        hardwareConcurrency: -1,
      });

      return false;
    } catch {
      return true;
    }
  });

  check("KC-032", "Reject invalid memory declaration", () => {
    try {
      createKernelEnvironmentDescriptor({
        deviceMemoryGiB: Infinity,
      });

      return false;
    } catch {
      return true;
    }
  });

  check(
    "KC-033",
    "Reject forged runtime evidence",
    () =>
      !validateKernelEnvironmentDescriptor({
        ...environment(),
        runtimeVerified: true,
      }).valid,
  );

  check(
    "KC-034",
    "WASM availability remains unknown",
    () => createKernelWasmFeasibilityDescriptor().availability === "unknown",
  );

  check("KC-035", "Declared WASM API is not runtime proof", () => {
    const report = createKernelWasmFeasibilityDescriptor(
      createKernelEnvironmentDescriptor({
        webAssemblyApiDeclared: true,
      }),
    );

    return (
      report.availability === "potentially-available" &&
      report.runtimeVerified === false &&
      report.moduleInstantiated === false
    );
  });

  check(
    "KC-036",
    "Reject shared-memory readiness without isolation",
    () =>
      createKernelWasmFeasibilityDescriptor(
        createKernelEnvironmentDescriptor({
          webAssemblyApiDeclared: true,
          sharedArrayBufferDeclared: true,
          atomicsApiDeclared: true,
          crossOriginIsolated: false,
        }),
      ).sharedMemoryAvailability === "unavailable",
  );

  check("KC-037", "OpenCascade declaration cannot initialize kernel", () => {
    const report = createKernelOpenCascadeAvailabilityDescriptor(
      createKernelEnvironmentDescriptor({
        openCascadePackageDeclared: true,
        webAssemblyApiDeclared: true,
      }),
    );

    return (
      report.availability === "potentially-available" &&
      report.kernelInitialized === false &&
      report.packageImported === false
    );
  });

  check("KC-038", "Worker readiness cannot create workers", () => {
    const report = createKernelWorkerReadinessDescriptor(
      createKernelEnvironmentDescriptor({
        webWorkerApiDeclared: true,
        workerEntryDeclared: true,
        workerProtocolDeclared: true,
      }),
    );

    return (
      report.availability === "potentially-available" &&
      report.activeWorkers === 0 &&
      report.workerCreated === false
    );
  });

  check(
    "KC-039",
    "Validate default resource budget",
    () =>
      validateKernelCapabilityResources(createKernelResourceDescriptor()).valid,
  );

  check(
    "KC-040",
    "Reject excessive worker budget",
    () =>
      !validateKernelCapabilityResources({
        ...KERNEL_RESOURCE_DEFAULTS,
        plannedWorkers: 2,
      }).valid,
  );

  check(
    "KC-041",
    "Reject excessive WASM memory budget",
    () =>
      !validateKernelCapabilityResources({
        ...KERNEL_RESOURCE_DEFAULTS,
        plannedWasmMemoryBytes:
          KERNEL_CAPABILITIES_LIMITS.maximumWasmMemoryBytes + 1,
      }).valid,
  );

  check(
    "KC-042",
    "Reject allocated native handles",
    () =>
      !validateKernelCapabilityResources({
        ...KERNEL_RESOURCE_DEFAULTS,
        nativeHandles: 1,
      }).valid,
  );

  check(
    "KC-043",
    "Reject active geometry workers",
    () =>
      !validateKernelCapabilityResources({
        ...KERNEL_RESOURCE_DEFAULTS,
        activeWorkers: 1,
      }).valid,
  );

  check(
    "KC-044",
    "Reject concurrent operations",
    () =>
      !validateKernelCapabilityResources({
        ...KERNEL_RESOURCE_DEFAULTS,
        concurrentOperations: 1,
      }).valid,
  );

  check(
    "KC-045",
    "Unknown memory is not verified capacity",
    () =>
      inspectKernelResourceCompatibility(
        KERNEL_RESOURCE_DEFAULTS,
        environment(),
      ).actualAvailableMemoryVerified === false,
  );

  check(
    "KC-046",
    "Reject functions in capability data",
    () =>
      !validateKernelCapabilityData({
        handler: () => null,
      }).valid,
  );

  check(
    "KC-047",
    "Reject native objects",
    () =>
      !validateKernelCapabilityData({
        native: new Date(),
      }).valid,
  );

  check("KC-048", "Reject circular data", () => {
    const value = {};

    value.self = value;

    return !validateKernelCapabilityData(value).valid;
  });

  check("KC-049", "Reject accessors without invoking them", () => {
    let invoked = false;

    const value = Object.defineProperty({}, "unsafe", {
      enumerable: true,

      get() {
        invoked = true;
        return true;
      },
    });

    return !validateKernelCapabilityData(value).valid && invoked === false;
  });

  check(
    "KC-050",
    "Reject sparse arrays",
    () => !validateKernelCapabilityData(new Array(3)).valid,
  );

  check(
    "KC-051",
    "Reject oversized capability data",
    () =>
      !validateKernelCapabilityData({
        value: "x".repeat(40000),
      }).valid,
  );

  check("KC-052", "Complete registry capability mappings", () => {
    const mappings = createKernelCapabilityMappings(sourceRegistry());

    return mappings.length === sourceRegistry().registrations.length;
  });

  check("KC-053", "Reject duplicate mappings", () => {
    const mappings = createKernelCapabilityMappings(sourceRegistry());

    return (
      mappings.length > 0 &&
      !validateKernelCapabilityMappingCollection(
        [...mappings, mappings[0]],
        sourceRegistry(),
      ).valid
    );
  });

  check(
    "KC-054",
    "Validate default capability snapshot",
    () => validateKernelCapabilitySnapshot(snapshot(), sourceRegistry()).valid,
  );

  check(
    "KC-055",
    "Immutable capability snapshot",
    () =>
      Object.isFrozen(snapshot()) &&
      Object.isFrozen(snapshot().descriptors) &&
      Object.isFrozen(snapshot().mappings),
  );

  check(
    "KC-056",
    "Reject tampered capability indexes",
    () =>
      !validateKernelCapabilitySnapshot(
        {
          ...snapshot(),
          indexes: {},
        },
        sourceRegistry(),
      ).valid,
  );

  check(
    "KC-057",
    "Reject modified acceptance gates",
    () =>
      !validateKernelCapabilitySnapshot(
        {
          ...snapshot(),

          acceptanceGates: {
            ...snapshot().acceptanceGates,
            technicalAcceptanceGranted: true,
          },
        },
        sourceRegistry(),
      ).valid,
  );

  check(
    "KC-058",
    "Validate snapshot revision",
    () =>
      validateKernelCapabilityRevision(snapshot(), 0, sourceRegistry()).valid,
  );

  check(
    "KC-059",
    "Reject stale snapshot revision",
    () =>
      !validateKernelCapabilityRevision(snapshot(), 1, sourceRegistry()).valid,
  );

  check(
    "KC-060",
    "Validate content-bound revision token",
    () =>
      validateKernelCapabilityRevisionToken(
        token(),
        snapshot(),
        sourceRegistry(),
      ).valid,
  );

  check(
    "KC-061",
    "Reject modified revision token",
    () =>
      !validateKernelCapabilityRevisionToken(
        {
          ...token(),
          contentSignature: "modified",
        },
        snapshot(),
        sourceRegistry(),
      ).valid,
  );

  check("KC-062", "Reject stale registry revision", () => {
    const original = sourceRegistry();

    const changed = registry.createKernelRegistrySnapshot({
      id: original.id,
      revision: original.revision + 1,
      registrations: original.registrations,
    });

    return !validateKernelCapabilitySnapshot(snapshot(), changed).valid;
  });

  check("KC-063", "Capability lookup is read-only", () =>
    Object.isFrozen(getKernelCapability(ID.KERNEL_EXECUTION)),
  );

  check(
    "KC-064",
    "Unknown capability lookup returns null",
    () => getKernelCapability("unknown-capability") === null,
  );

  check("KC-065", "Operation capability mapping lookup", () => {
    const operations = registry.getRegisteredKernelOperations();

    if (operations.length === 0) return false;

    return (
      getKernelOperationCapability(operations[0].typeId)?.capabilityId ===
      operations[0].capability
    );
  });

  check("KC-066", "Primitive capability mapping lookup", () => {
    const primitives = registry.getRegisteredKernelPrimitives();

    if (primitives.length === 0) return false;

    return (
      getKernelPrimitiveCapability(primitives[0].typeId)?.capabilityId ===
      primitives[0].capability
    );
  });

  check("KC-067", "Feature capability mapping lookup", () => {
    const features = registry.getRegisteredKernelFeatures();

    if (features.length === 0) return false;

    return (
      getKernelFeatureCapability(features[0].typeId)?.capabilityId ===
      features[0].capability
    );
  });

  check(
    "KC-068",
    "Unsupported operation rejected",
    () => !validateKernelOperationCapability("unknown-operation").valid,
  );

  check(
    "KC-069",
    "No runtime-verified capabilities",
    () => getRuntimeVerifiedKernelCapabilities().length === 0,
  );

  check(
    "KC-070",
    "No authorized capabilities",
    () => getAuthorizedKernelCapabilities().length === 0,
  );

  check(
    "KC-071",
    "No enabled capabilities",
    () => getEnabledKernelCapabilities().length === 0,
  );

  check(
    "KC-072",
    "Reject capability activation",
    () => activateKernelCapability(ID.KERNEL_EXECUTION).status === "blocked",
  );

  check(
    "KC-073",
    "Reject execution authorization",
    () =>
      authorizeKernelCapabilityExecution(ID.EXACT_CAD_MODELING)
        .executionAuthorized === false,
  );

  check(
    "KC-074",
    "Reject runtime verification request",
    () => verifyKernelCapabilityRuntime(ID.WASM_EXECUTION).status === "blocked",
  );

  check(
    "KC-075",
    "Block OpenCascade initialization",
    () => initializeKernelOpenCascade().kernelInitialized === false,
  );

  check(
    "KC-076",
    "Block WASM instantiation",
    () => instantiateKernelWasm().wasmInstantiated === false,
  );

  check(
    "KC-077",
    "Block worker creation",
    () => startKernelGeometryWorker().workerCreated === false,
  );

  check(
    "KC-078",
    "Preserve five deferred Phase 3 steps",
    () => getKernelCapabilityAcceptanceGates().phaseThreeDeferredSteps === 5,
  );

  check("KC-079", "Preserve Phase 4 and Phase 5 blockers", () => {
    const gates = getKernelCapabilityAcceptanceGates();

    return (
      gates.phaseFourTechnicalAcceptanceGranted === false &&
      gates.phaseFiveTechnicalAcceptanceGranted === false
    );
  });

  check(
    "KC-080",
    "Technical acceptance remains blocked",
    () =>
      getKernelCapabilityAcceptanceGates().technicalAcceptanceGranted === false,
  );

  const passed = checks.filter((item) => item.passed).length;

  const failed = checks.length - passed;

  return deepFreeze({
    version: KERNEL_CAPABILITIES_VERSION,
    phase: KERNEL_CAPABILITIES_PHASE,
    mode: KERNEL_CAPABILITIES_MODE,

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

    runtimeVerified: false,
    executionAuthorized: false,
    executionEnabled: false,

    kernelInitialized: false,
    wasmInstantiated: false,
    workerCreated: false,

    integrationVerified: false,
    technicalAcceptanceGranted: false,
  });
}

/* =========================================================
 * CENTRALIZED DIAGNOSTICS
 * ======================================================= */

export function createKernelCapabilityDiagnostics({
  snapshot = null,
  registrySnapshot = null,
  includeSelfChecks = false,
} = {}) {
  let statistics = null;
  let readiness = null;
  let resources = null;
  let snapshotError = null;

  try {
    const readable = resolveReadableSnapshot(snapshot, registrySnapshot);

    statistics = readable.statistics;
    readiness = readable.readiness;
    resources = readable.resources;
  } catch (error) {
    snapshotError =
      error instanceof Error
        ? error.message
        : "Capability snapshot is unavailable.";
  }

  return deepFreeze({
    version: KERNEL_CAPABILITIES_VERSION,
    phase: KERNEL_CAPABILITIES_PHASE,

    contractVersion: KERNEL_CAPABILITIES_CONTRACT_VERSION,

    mode: KERNEL_CAPABILITIES_MODE,
    status: "contract-only-unverified",

    coordinates: KERNEL_CAPABILITIES_COORDINATES,

    limits: KERNEL_CAPABILITIES_LIMITS,

    restrictions: KERNEL_CAPABILITY_RESTRICTIONS,

    statistics,
    readiness,
    resources,
    snapshotError,

    compatibility: validateKernelCapabilityCompatibility({
      snapshot,
      registrySnapshot,
    }),

    selfChecks: includeSelfChecks ? runKernelCapabilitySelfChecks() : null,

    acceptanceGates: getKernelCapabilityAcceptanceGates(),

    runtimeVerified: false,
    executionAuthorized: false,
    executionEnabled: false,
    mutationEnabled: false,

    kernelInitialized: false,
    wasmInstantiated: false,
    workerCreated: false,
    nativeHandlesAllocated: false,

    workspaceMutated: false,
    geometryGenerated: false,
    persistenceEnabled: false,

    technicalAcceptanceGranted: false,
  });
}

/* =========================================================
 * DIAGNOSTIC ACCESSORS
 * ======================================================= */

export function getKernelCapabilityFailedChecks(report) {
  const checks = Array.isArray(report?.checks)
    ? report.checks
    : report?.selfChecks?.checks;

  if (!Array.isArray(checks)) {
    return Object.freeze([]);
  }

  return immutableCopy(checks.filter((item) => item.passed === false));
}

export function getKernelCapabilityIssuesByCode(report, code) {
  if (!Array.isArray(report?.issues)) {
    return Object.freeze([]);
  }

  return immutableCopy(report.issues.filter((item) => item.code === code));
}

export function serializeKernelCapabilityReport(report) {
  assertKernelCapabilityValidation(
    validateKernelCapabilityData(report, {
      maximumBytes: KERNEL_CAPABILITIES_LIMITS.maximumRevisionTokenBytes,
    }),
  );

  return JSON.stringify(report, null, 2);
}

export function printKernelCapabilityReport(report) {
  return serializeKernelCapabilityReport(report);
}

/* =========================================================
 * EXECUTION STATUS
 * ======================================================= */

export function isKernelCapabilitiesExecutionEnabled() {
  return false;
}

export function isKernelCapabilitiesMutationEnabled() {
  return false;
}

export function isKernelCapabilitiesAcceptanceGranted() {
  return false;
}

export function getKernelCapabilitiesExecutionStatus() {
  return deepFreeze({
    version: KERNEL_CAPABILITIES_VERSION,
    phase: KERNEL_CAPABILITIES_PHASE,
    mode: KERNEL_CAPABILITIES_MODE,

    runtimeVerified: false,
    executionAuthorized: false,
    executionEnabled: false,
    mutationEnabled: false,

    kernelInitialized: false,
    openCascadeInitialized: false,
    wasmInstantiated: false,
    workerCreated: false,
    nativeHandlesAllocated: false,

    geometryGenerated: false,
    topologyGenerated: false,
    workspaceMutated: false,

    manufacturingValidationEnabled: false,
    geometryExportEnabled: false,
    persistenceEnabled: false,
    backendIntegrationEnabled: false,

    technicalAcceptanceGranted: false,

    restrictions: KERNEL_CAPABILITY_RESTRICTIONS,
  });
}

/* =========================================================
 * READ-ONLY CAPABILITY SERVICE
 * ======================================================= */

export const kernelCapabilities = Object.freeze({
  version: KERNEL_CAPABILITIES_VERSION,
  phase: KERNEL_CAPABILITIES_PHASE,
  mode: KERNEL_CAPABILITIES_MODE,

  coordinates: KERNEL_CAPABILITIES_COORDINATES,

  limits: KERNEL_CAPABILITIES_LIMITS,

  restrictions: KERNEL_CAPABILITY_RESTRICTIONS,

  capabilityIds: KERNEL_CAPABILITY_IDS,

  createDescriptor: createKernelCapabilityDescriptor,

  tryCreateDescriptor: tryCreateKernelCapabilityDescriptor,

  validateDescriptor: validateKernelCapabilityDescriptor,

  createDescriptors: createKernelCapabilityDescriptors,

  validateCollection: validateKernelCapabilityCollection,

  validateDependencyGraph: validateKernelCapabilityDependencyGraph,

  getDependencies: getKernelCapabilityDependencies,

  getDependents: getKernelCapabilityDependents,

  getDependencyClosure: getKernelCapabilityDependencyClosure,

  inspectDependencyReadiness: inspectKernelCapabilityDependencyReadiness,

  getStageTransitions: getKernelCapabilityStageTransitions,

  validateStageTransition: validateKernelCapabilityStageTransition,

  createStageProposal: createKernelCapabilityStageProposal,

  createEnvironment: createKernelEnvironmentDescriptor,

  validateEnvironment: validateKernelEnvironmentDescriptor,

  createBrowserReadiness: createKernelBrowserReadinessDescriptor,

  createWasmFeasibility: createKernelWasmFeasibilityDescriptor,

  createOpenCascadeAvailability: createKernelOpenCascadeAvailabilityDescriptor,

  createWorkerReadiness: createKernelWorkerReadinessDescriptor,

  createResources: createKernelResourceDescriptor,

  validateResources: validateKernelCapabilityResources,

  inspectResourceCompatibility: inspectKernelResourceCompatibility,

  createMappings: createKernelCapabilityMappings,

  validateMapping: validateKernelCapabilityMapping,

  validateMappings: validateKernelCapabilityMappingCollection,

  createSnapshot: createKernelCapabilitySnapshot,

  tryCreateSnapshot: tryCreateKernelCapabilitySnapshot,

  getSnapshot: getDefaultKernelCapabilitySnapshot,

  validateSnapshot: validateKernelCapabilitySnapshot,

  validateRevision: validateKernelCapabilityRevision,

  createRevisionToken: createKernelCapabilityRevisionToken,

  validateRevisionToken: validateKernelCapabilityRevisionToken,

  getCapability: getKernelCapability,

  hasCapability: hasKernelCapability,

  getCapabilities: getKernelCapabilities,

  getByCategory: getKernelCapabilitiesByCategory,

  getByStage: getKernelCapabilitiesByStage,

  getPlanned: getPlannedKernelCapabilities,

  getDeclared: getDeclaredKernelCapabilities,

  getStructurallyValidated: getStructurallyValidatedKernelCapabilities,

  getRuntimeVerified: getRuntimeVerifiedKernelCapabilities,

  getAuthorized: getAuthorizedKernelCapabilities,

  getEnabled: getEnabledKernelCapabilities,

  getRestricted: getRestrictedKernelCapabilities,

  filter: filterKernelCapabilities,

  getMapping: getKernelCapabilityMapping,

  getOperationCapability: getKernelOperationCapability,

  getPrimitiveCapability: getKernelPrimitiveCapability,

  getFeatureCapability: getKernelFeatureCapability,

  getGeometryCapability: getKernelGeometryCapability,

  getTopologyCapability: getKernelTopologyCapability,

  getMappingsByType: getKernelCapabilityMappingsByType,

  getMappingsByCapability: getKernelMappingsByCapability,

  validateOperationCapability: validateKernelOperationCapability,

  getStatistics: getKernelCapabilityStatistics,

  getReadiness: getKernelEnvironmentReadiness,

  getResources: getKernelCapabilityResources,

  inspectDependencies: inspectKernelCapabilityDependencies,

  validateCoordinates: validateKernelCapabilityCoordinates,

  validateRestrictions: validateKernelCapabilityRestrictions,

  inspectResourceLimits: inspectKernelCapabilityResourceLimits,

  validateCompatibility: validateKernelCapabilityCompatibility,

  getAcceptanceGates: getKernelCapabilityAcceptanceGates,

  createDiagnostics: createKernelCapabilityDiagnostics,

  runSelfChecks: runKernelCapabilitySelfChecks,

  getFailedChecks: getKernelCapabilityFailedChecks,

  getIssuesByCode: getKernelCapabilityIssuesByCode,

  serializeReport: serializeKernelCapabilityReport,

  isCapabilityEnabled: isKernelCapabilityEnabled,

  isCapabilityAuthorized: isKernelCapabilityAuthorized,

  isExecutionEnabled: isKernelCapabilitiesExecutionEnabled,

  isMutationEnabled: isKernelCapabilitiesMutationEnabled,

  isAcceptanceGranted: isKernelCapabilitiesAcceptanceGranted,

  getExecutionStatus: getKernelCapabilitiesExecutionStatus,
});

export const kernelCapabilitiesService = kernelCapabilities;

export default kernelCapabilities;

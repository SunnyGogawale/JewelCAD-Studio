/**
 * JewelCAD Studio
 * Phase 6 - CAD Kernel Foundation
 * Step 6.1.10 - Kernel Resource Management
 *
 * Contract-only resource management.
 *
 * No native allocation, runtime initialization, worker creation,
 * geometry generation, workspace mutation or resource execution.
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

/* =========================================================
 * 01. VERSION AND EXECUTION CONTRACTS
 * ========================================================= */

export const KERNEL_RESOURCES_VERSION = "1.0.0";

export const KERNEL_RESOURCES_PHASE = "6.1.10";

export const KERNEL_RESOURCE_CONTRACT_VERSION = 1;

export const KERNEL_RESOURCE_MODE = "contract-only";

export const KERNEL_RESOURCE_ALLOCATION_ENABLED = false;

export const KERNEL_RESOURCE_RELEASE_ENABLED = false;

export const KERNEL_RESOURCE_CLEANUP_ENABLED = false;

export const KERNEL_RESOURCE_EXECUTION_ENABLED = false;

export const KERNEL_RESOURCE_TECHNICAL_ACCEPTANCE_GRANTED = false;

export const KERNEL_RESOURCE_COORDINATES = Object.freeze({
  handedness: "right",
  upAxis: "Y",
  lengthUnit: "mm",
  angleUnit: "rad",
});

/* =========================================================
 * 02. INTERNAL IMMUTABILITY HELPERS
 * ========================================================= */

function deepFreeze(value) {
  if (value === null || typeof value !== "object" || Object.isFrozen(value)) {
    return value;
  }

  for (const key of Object.keys(value)) {
    deepFreeze(value[key]);
  }

  return Object.freeze(value);
}

function cloneData(value) {
  return JSON.parse(JSON.stringify(value));
}

function immutableData(value) {
  return deepFreeze(cloneData(value));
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

  const actualKeys = Reflect.ownKeys(value);

  return (
    actualKeys.length === keys.length && keys.every((key) => hasOwn(value, key))
  );
}

function compareIdentifiers(first, second) {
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
        .sort(compareIdentifiers)
        .map((key) => [key, canonicalize(value[key])]),
    );
  }

  return value;
}

function canonicalToken(value) {
  return JSON.stringify(canonicalize(value));
}

/* =========================================================
 * 03. RESOURCE LIMITS
 *
 * Provisional descriptor-level budgets.
 * These are not measured WASM or native memory limits.
 * ========================================================= */

export const KERNEL_RESOURCE_LIMITS = Object.freeze({
  maximumResources: 1000,
  maximumResourcesPerSession: 250,
  maximumResourcesPerOwner: 250,
  maximumDependenciesPerResource: 32,
  maximumIdentifierLength: 128,
  maximumLabelLength: 256,
  maximumMetadataBytes: 16384,
  maximumDescriptorBytes: 65536,
  maximumSnapshotBytes: 1048576,
  maximumEstimatedResourceBytes: 16777216,
  maximumEstimatedSessionBytes: 67108864,
  maximumEstimatedTotalBytes: 268435456,
  maximumCleanupResources: 250,
  maximumIssues: 250,
  maximumTimeoutMs: 300000,
});

/* =========================================================
 * 04. RESTRICTED CAPABILITIES
 * ========================================================= */

export const KERNEL_RESOURCE_RESTRICTIONS = Object.freeze({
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
  geometryExport: false,
  manufacturingValidation: false,
  projectPersistence: false,
  projectIntegration: false,
  backendIntegration: false,
  technicalAcceptance: false,
});

/* =========================================================
 * 05. RESOURCE TYPES
 * ========================================================= */

export const KERNEL_RESOURCE_TYPE = Object.freeze({
  KERNEL_CONTEXT: "kernel-context",
  SESSION_CONTEXT: "session-context",
  GEOMETRY_DESCRIPTOR: "geometry-descriptor",
  TOPOLOGY_DESCRIPTOR: "topology-descriptor",
  FEATURE_DESCRIPTOR: "feature-descriptor",
  OPERATION_DESCRIPTOR: "operation-descriptor",
  MESH_DESCRIPTOR: "mesh-descriptor",
  MEMORY_BUDGET: "memory-budget",
  WASM_MODULE: "wasm-module",
  WASM_MEMORY: "wasm-memory",
  WORKER: "worker",
  NATIVE_HANDLE: "native-handle",
  NATIVE_SHAPE: "native-shape",
  TEMPORARY_RESOURCE: "temporary-resource",
});

export const KERNEL_RESOURCE_CATEGORY = Object.freeze({
  CONTEXT: "context",
  DESCRIPTOR: "descriptor",
  MEMORY: "memory",
  RUNTIME: "runtime",
  TEMPORARY: "temporary",
});

export const KERNEL_RESOURCE_OWNER_TYPE = Object.freeze({
  KERNEL: "kernel",
  SESSION: "session",
  OPERATION: "operation",
  FEATURE: "feature",
});

export const KERNEL_RESOURCE_SCOPE = Object.freeze({
  KERNEL: "kernel",
  SESSION: "session",
  OPERATION: "operation",
});

export const KERNEL_RESOURCE_STATE = Object.freeze({
  PLANNED: "planned",
  DECLARED: "declared",
  VALIDATED: "validated",
  BLOCKED: "blocked",
  CANCELLED: "cancelled",
  EXPIRED: "expired",
  RELEASE_PLANNED: "release-planned",
  CLOSED: "closed",
});

/**
 * These states describe future runtime concepts.
 * They are deliberately excluded from valid resource states.
 */
export const KERNEL_RESOURCE_RUNTIME_STATE = Object.freeze({
  ALLOCATING: "allocating",
  ALLOCATED: "allocated",
  ACTIVE: "active",
  RELEASING: "releasing",
  RELEASED: "released",
  DISPOSED: "disposed",
});

/* =========================================================
 * 06. VALIDATION CODES
 * ========================================================= */

export const KERNEL_RESOURCE_VALIDATION_CODE = Object.freeze({
  OK: "OK",
  INVALID_INPUT: "INVALID_INPUT",
  INVALID_IDENTIFIER: "INVALID_IDENTIFIER",
  INVALID_TYPE: "INVALID_TYPE",
  INVALID_CATEGORY: "INVALID_CATEGORY",
  INVALID_OWNER: "INVALID_OWNER",
  INVALID_SCOPE: "INVALID_SCOPE",
  INVALID_STATE: "INVALID_STATE",
  INVALID_TRANSITION: "INVALID_TRANSITION",
  INVALID_REVISION: "INVALID_REVISION",
  INVALID_CONTEXT: "INVALID_CONTEXT",
  INVALID_COORDINATES: "INVALID_COORDINATES",
  INVALID_METADATA: "INVALID_METADATA",
  INVALID_TIMEOUT: "INVALID_TIMEOUT",
  INVALID_BUDGET: "INVALID_BUDGET",
  INVALID_DEPENDENCY: "INVALID_DEPENDENCY",
  INVALID_SNAPSHOT: "INVALID_SNAPSHOT",
  INVALID_REQUEST: "INVALID_REQUEST",
  INVALID_TOKEN: "INVALID_TOKEN",
  DUPLICATE_IDENTIFIER: "DUPLICATE_IDENTIFIER",
  DUPLICATE_DEPENDENCY: "DUPLICATE_DEPENDENCY",
  RESOURCE_NOT_FOUND: "RESOURCE_NOT_FOUND",
  DEPENDENCY_NOT_FOUND: "DEPENDENCY_NOT_FOUND",
  DEPENDENCY_UNAVAILABLE: "DEPENDENCY_UNAVAILABLE",
  DEPENDENCY_CYCLE: "DEPENDENCY_CYCLE",
  RESOURCE_IN_USE: "RESOURCE_IN_USE",
  RESOURCE_LIMIT_EXCEEDED: "RESOURCE_LIMIT_EXCEEDED",
  CROSS_SESSION_REFERENCE: "CROSS_SESSION_REFERENCE",
  OWNERSHIP_MISMATCH: "OWNERSHIP_MISMATCH",
  STALE_REVISION: "STALE_REVISION",
  STALE_REQUEST: "STALE_REQUEST",
  NON_SERIALIZABLE: "NON_SERIALIZABLE",
  UNSUPPORTED_RESOURCE: "UNSUPPORTED_RESOURCE",
  UNAUTHORIZED_CAPABILITY: "UNAUTHORIZED_CAPABILITY",
  EXECUTION_DISABLED: "EXECUTION_DISABLED",
  INTEGRATION_UNVERIFIED: "INTEGRATION_UNVERIFIED",
});

const CODE = KERNEL_RESOURCE_VALIDATION_CODE;
const STATE = KERNEL_RESOURCE_STATE;
const TYPE = KERNEL_RESOURCE_TYPE;
const CATEGORY = KERNEL_RESOURCE_CATEGORY;
const LIMITS = KERNEL_RESOURCE_LIMITS;

/* =========================================================
 * 07. RESOURCE DEFINITIONS
 * ========================================================= */

function defineResource(category, scopes, runtimeRequired) {
  return {
    category,
    scopes,
    runtimeRequired,
    descriptorSupported: true,
    allocationEnabled: false,
    releaseEnabled: false,
    executionEnabled: false,
  };
}

export const KERNEL_RESOURCE_DEFINITIONS = deepFreeze({
  [TYPE.KERNEL_CONTEXT]: defineResource(CATEGORY.CONTEXT, ["kernel"], true),

  [TYPE.SESSION_CONTEXT]: defineResource(CATEGORY.CONTEXT, ["session"], true),

  [TYPE.GEOMETRY_DESCRIPTOR]: defineResource(
    CATEGORY.DESCRIPTOR,
    ["session", "operation"],
    false,
  ),

  [TYPE.TOPOLOGY_DESCRIPTOR]: defineResource(
    CATEGORY.DESCRIPTOR,
    ["session", "operation"],
    false,
  ),

  [TYPE.FEATURE_DESCRIPTOR]: defineResource(
    CATEGORY.DESCRIPTOR,
    ["session", "operation"],
    false,
  ),

  [TYPE.OPERATION_DESCRIPTOR]: defineResource(
    CATEGORY.DESCRIPTOR,
    ["operation"],
    false,
  ),

  [TYPE.MESH_DESCRIPTOR]: defineResource(
    CATEGORY.DESCRIPTOR,
    ["session", "operation"],
    false,
  ),

  [TYPE.MEMORY_BUDGET]: defineResource(
    CATEGORY.MEMORY,
    ["kernel", "session", "operation"],
    false,
  ),

  [TYPE.WASM_MODULE]: defineResource(CATEGORY.RUNTIME, ["kernel"], true),

  [TYPE.WASM_MEMORY]: defineResource(CATEGORY.MEMORY, ["kernel"], true),

  [TYPE.WORKER]: defineResource(CATEGORY.RUNTIME, ["kernel", "session"], true),

  [TYPE.NATIVE_HANDLE]: defineResource(
    CATEGORY.RUNTIME,
    ["session", "operation"],
    true,
  ),

  [TYPE.NATIVE_SHAPE]: defineResource(
    CATEGORY.RUNTIME,
    ["session", "operation"],
    true,
  ),

  [TYPE.TEMPORARY_RESOURCE]: defineResource(
    CATEGORY.TEMPORARY,
    ["operation"],
    false,
  ),
});

/* =========================================================
 * 08. RESOURCE TRANSITION CONTRACTS
 * ========================================================= */

export const KERNEL_RESOURCE_TRANSITIONS = deepFreeze({
  [STATE.PLANNED]: [
    STATE.DECLARED,
    STATE.CANCELLED,
    STATE.EXPIRED,
    STATE.BLOCKED,
  ],

  [STATE.DECLARED]: [
    STATE.VALIDATED,
    STATE.BLOCKED,
    STATE.CANCELLED,
    STATE.EXPIRED,
    STATE.RELEASE_PLANNED,
  ],

  [STATE.VALIDATED]: [
    STATE.BLOCKED,
    STATE.CANCELLED,
    STATE.EXPIRED,
    STATE.RELEASE_PLANNED,
  ],

  [STATE.BLOCKED]: [STATE.RELEASE_PLANNED],

  [STATE.CANCELLED]: [STATE.RELEASE_PLANNED],

  [STATE.EXPIRED]: [STATE.RELEASE_PLANNED],

  [STATE.RELEASE_PLANNED]: [STATE.CLOSED],

  [STATE.CLOSED]: [],
});

const AVAILABLE_DEPENDENCY_STATES = Object.freeze([
  STATE.DECLARED,
  STATE.VALIDATED,
]);

/* =========================================================
 * 09. VALIDATION REPORT FACTORIES
 * ========================================================= */

export function createKernelResourceIssue(code, path, message) {
  return Object.freeze({
    code,
    path,
    message,
    severity: "error",
  });
}

export function createKernelResourceValidationResult(
  issues = [],
  details = {},
) {
  return immutableData({
    ...details,
    version: KERNEL_RESOURCES_VERSION,
    contractVersion: KERNEL_RESOURCE_CONTRACT_VERSION,
    mode: KERNEL_RESOURCE_MODE,
    valid: issues.length === 0,
    code: issues[0]?.code ?? CODE.OK,
    issueCount: issues.length,
    issues: issues.slice(0, LIMITS.maximumIssues),
    issuesTruncated: issues.length > LIMITS.maximumIssues,
    allocationEnabled: false,
    releaseEnabled: false,
    executionEnabled: false,
    nativeResourcesAllocated: false,
    runtimeVerified: false,
    workspaceMutated: false,
    technicalAcceptanceGranted: false,
  });
}

export class KernelResourceError extends Error {
  constructor(report) {
    super(
      report?.issues?.[0]?.message ??
        "Kernel resource contract validation failed.",
    );

    this.name = "KernelResourceError";
    this.report = report;
    this.code = report?.code ?? CODE.INVALID_INPUT;
  }
}

function assertValid(report) {
  if (!report.valid) {
    throw new KernelResourceError(report);
  }
}

function addIssue(issues, code, path, message) {
  issues.push(createKernelResourceIssue(code, path, message));
}

function appendIssues(issues, report, prefix = "") {
  for (const issue of report.issues ?? []) {
    addIssue(
      issues,
      issue.code,
      prefix ? `${prefix}.${issue.path}` : issue.path,
      issue.message,
    );
  }
}

/* =========================================================
 * 10. BASIC VALIDATORS
 * ========================================================= */

export function isKernelResourceIdentifier(value) {
  return (
    typeof value === "string" &&
    value.length <= LIMITS.maximumIdentifierLength &&
    kernelTypes.isKernelIdentifier(value)
  );
}

export function isKernelResourceRevision(value) {
  return kernelTypes.isKernelRevision(value);
}

export function isKernelResourceType(value) {
  return (
    typeof value === "string" && hasOwn(KERNEL_RESOURCE_DEFINITIONS, value)
  );
}

export function isKernelResourceState(value) {
  return Object.values(STATE).includes(value);
}

export function isKernelResourceScope(value) {
  return Object.values(KERNEL_RESOURCE_SCOPE).includes(value);
}

export function isKernelResourceOwnerType(value) {
  return Object.values(KERNEL_RESOURCE_OWNER_TYPE).includes(value);
}

function isNonNegativeInteger(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function isPositiveInteger(value) {
  return Number.isSafeInteger(value) && value > 0;
}

function isBoundedString(value, maximumLength) {
  return (
    typeof value === "string" &&
    value.trim().length > 0 &&
    value.length <= maximumLength
  );
}

function isNullableIdentifier(value) {
  return value === null || isKernelResourceIdentifier(value);
}

function validateSerializable(value, maximumBytes) {
  const upstreamMaximumBytes =
    kernelTypes.KERNEL_TYPE_LIMITS?.maximumDescriptorBytes ??
    LIMITS.maximumDescriptorBytes;

  return kernelTypes.validateKernelSerializableData(value, {
    maximumBytes: Math.min(maximumBytes, upstreamMaximumBytes),
  });
}

function validateData(value, maximumBytes, path) {
  const report = validateSerializable(value, maximumBytes);

  if (report.valid) {
    return createKernelResourceValidationResult();
  }

  return createKernelResourceValidationResult([
    createKernelResourceIssue(
      CODE.NON_SERIALIZABLE,
      path,
      "Value must satisfy the bounded serializable data contract.",
    ),
  ]);
}

function validateCoordinates(value) {
  return kernelTypes.validateKernelCoordinates(value);
}

function validateMetadata(value) {
  if (!isPlainObject(value)) {
    return createKernelResourceValidationResult([
      createKernelResourceIssue(
        CODE.INVALID_METADATA,
        "metadata",
        "Metadata must be a plain object.",
      ),
    ]);
  }

  return validateData(value, LIMITS.maximumMetadataBytes, "metadata");
}

/* =========================================================
 * 11. RESOURCE IDENTIFIERS
 * ========================================================= */

/**
 * Length-prefixed identifiers prevent delimiter ambiguity.
 *
 * Example:
 * resource:9:session-1:19:geometry-descriptor:1
 *
 * Identifiers are deterministic and contain no timestamps,
 * random values or runtime-generated handles.
 */
export function createKernelResourceIdentifier({ ownerId, type, sequence }) {
  const issues = [];

  if (!isKernelResourceIdentifier(ownerId)) {
    addIssue(
      issues,
      CODE.INVALID_IDENTIFIER,
      "ownerId",
      "A valid owner identifier is required.",
    );
  }

  if (!isKernelResourceType(type)) {
    addIssue(issues, CODE.INVALID_TYPE, "type", "Unsupported resource type.");
  }

  if (!isPositiveInteger(sequence)) {
    addIssue(
      issues,
      CODE.INVALID_IDENTIFIER,
      "sequence",
      "Sequence must be a positive safe integer.",
    );
  }

  assertValid(createKernelResourceValidationResult(issues));

  const identifier = [
    "resource",
    ownerId.length,
    ownerId,
    type.length,
    type,
    sequence,
  ].join(":");

  if (!isKernelResourceIdentifier(identifier)) {
    throw new KernelResourceError(
      createKernelResourceValidationResult([
        createKernelResourceIssue(
          CODE.INVALID_IDENTIFIER,
          "id",
          "Generated resource identifier exceeds supported limits.",
        ),
      ]),
    );
  }

  return identifier;
}

/* =========================================================
 * 12. RESOURCE CONTEXT CONTRACT
 * ========================================================= */

const CONTEXT_KEYS = Object.freeze([
  "kernelId",
  "workspaceId",
  "sessionId",
  "workspaceRevision",
  "lifecycleRevision",
  "registryRevision",
  "capabilityRevision",
  "sessionRevision",
  "coordinates",
  "runtimeVerified",
  "authorizationVerified",
]);

export function validateKernelResourceContext(context) {
  const issues = [];

  const dataReport = validateData(
    context,
    LIMITS.maximumDescriptorBytes,
    "context",
  );

  if (!dataReport.valid) {
    return dataReport;
  }

  if (!hasExactKeys(context, CONTEXT_KEYS)) {
    return createKernelResourceValidationResult([
      createKernelResourceIssue(
        CODE.INVALID_CONTEXT,
        "context",
        "Resource context has missing or unsupported fields.",
      ),
    ]);
  }

  if (!isKernelResourceIdentifier(context.kernelId)) {
    addIssue(
      issues,
      CODE.INVALID_IDENTIFIER,
      "kernelId",
      "Invalid kernel identifier.",
    );
  }

  for (const key of ["workspaceId", "sessionId"]) {
    if (!isNullableIdentifier(context[key])) {
      addIssue(issues, CODE.INVALID_IDENTIFIER, key, `Invalid ${key}.`);
    }
  }

  const revisionKeys = [
    "workspaceRevision",
    "lifecycleRevision",
    "registryRevision",
    "capabilityRevision",
    "sessionRevision",
  ];

  for (const key of revisionKeys) {
    if (!isKernelResourceRevision(context[key])) {
      addIssue(issues, CODE.INVALID_REVISION, key, `Invalid ${key}.`);
    }
  }

  if (context.sessionId !== null && context.workspaceId === null) {
    addIssue(
      issues,
      CODE.INVALID_CONTEXT,
      "workspaceId",
      "Session resources require a workspace association.",
    );
  }

  if (context.sessionId === null && context.sessionRevision !== 0) {
    addIssue(
      issues,
      CODE.INVALID_CONTEXT,
      "sessionRevision",
      "A context without a session must use session revision zero.",
    );
  }

  if (context.workspaceId === null && context.workspaceRevision !== 0) {
    addIssue(
      issues,
      CODE.INVALID_CONTEXT,
      "workspaceRevision",
      "A context without a workspace must use workspace revision zero.",
    );
  }

  if (!validateCoordinates(context.coordinates).valid) {
    addIssue(
      issues,
      CODE.INVALID_COORDINATES,
      "coordinates",
      "Unsupported coordinate convention.",
    );
  }

  if (
    context.runtimeVerified !== false ||
    context.authorizationVerified !== false
  ) {
    addIssue(
      issues,
      CODE.UNAUTHORIZED_CAPABILITY,
      "context",
      "Runtime verification and authorization must remain false.",
    );
  }

  return createKernelResourceValidationResult(issues);
}

export function createKernelResourceContext({
  kernelId,
  workspaceId = null,
  sessionId = null,
  workspaceRevision = 0,
  lifecycleRevision = 0,
  registryRevision = 0,
  capabilityRevision = 0,
  sessionRevision = 0,
} = {}) {
  const context = {
    kernelId,
    workspaceId,
    sessionId,
    workspaceRevision,
    lifecycleRevision,
    registryRevision,
    capabilityRevision,
    sessionRevision,
    coordinates: KERNEL_RESOURCE_COORDINATES,
    runtimeVerified: false,
    authorizationVerified: false,
  };

  assertValid(validateKernelResourceContext(context));

  return immutableData(context);
}

export function validateKernelResourceContextCompatibility(expected, current) {
  const issues = [];

  const expectedReport = validateKernelResourceContext(expected);
  const currentReport = validateKernelResourceContext(current);

  appendIssues(issues, expectedReport, "expected");
  appendIssues(issues, currentReport, "current");

  if (issues.length === 0) {
    for (const key of CONTEXT_KEYS) {
      if (canonicalToken(expected[key]) !== canonicalToken(current[key])) {
        addIssue(
          issues,
          CODE.STALE_REVISION,
          key,
          `Resource context mismatch: ${key}.`,
        );
      }
    }
  }

  return createKernelResourceValidationResult(issues, {
    stale: issues.some((issue) => issue.code === CODE.STALE_REVISION),
    liveContextVerified: false,
  });
}

/* =========================================================
 * 13. RESOURCE OWNERSHIP
 * ========================================================= */

const OWNER_KEYS = Object.freeze([
  "id",
  "type",
  "kernelId",
  "workspaceId",
  "sessionId",
  "operationId",
  "ownershipVerified",
]);

export function validateKernelResourceOwner(owner) {
  const issues = [];

  const dataReport = validateData(
    owner,
    LIMITS.maximumDescriptorBytes,
    "owner",
  );

  if (!dataReport.valid) {
    return dataReport;
  }

  if (!hasExactKeys(owner, OWNER_KEYS)) {
    return createKernelResourceValidationResult([
      createKernelResourceIssue(
        CODE.INVALID_OWNER,
        "owner",
        "Invalid resource ownership descriptor.",
      ),
    ]);
  }

  if (!isKernelResourceOwnerType(owner.type)) {
    addIssue(issues, CODE.INVALID_OWNER, "type", "Unsupported owner type.");
  }

  for (const key of ["id", "kernelId"]) {
    if (!isKernelResourceIdentifier(owner[key])) {
      addIssue(issues, CODE.INVALID_IDENTIFIER, key, `Invalid owner ${key}.`);
    }
  }

  for (const key of ["workspaceId", "sessionId", "operationId"]) {
    if (!isNullableIdentifier(owner[key])) {
      addIssue(issues, CODE.INVALID_IDENTIFIER, key, `Invalid owner ${key}.`);
    }
  }

  switch (owner.type) {
    case KERNEL_RESOURCE_OWNER_TYPE.KERNEL:
      if (
        owner.id !== owner.kernelId ||
        owner.workspaceId !== null ||
        owner.sessionId !== null ||
        owner.operationId !== null
      ) {
        addIssue(
          issues,
          CODE.INVALID_OWNER,
          "owner",
          "Kernel ownership must not contain session associations.",
        );
      }
      break;

    case KERNEL_RESOURCE_OWNER_TYPE.SESSION:
      if (
        owner.id !== owner.sessionId ||
        owner.workspaceId === null ||
        owner.operationId !== null
      ) {
        addIssue(
          issues,
          CODE.INVALID_OWNER,
          "owner",
          "Invalid session ownership association.",
        );
      }
      break;

    case KERNEL_RESOURCE_OWNER_TYPE.OPERATION:
      if (
        owner.id !== owner.operationId ||
        owner.sessionId === null ||
        owner.workspaceId === null
      ) {
        addIssue(
          issues,
          CODE.INVALID_OWNER,
          "owner",
          "Operation ownership requires a session and workspace.",
        );
      }
      break;

    case KERNEL_RESOURCE_OWNER_TYPE.FEATURE:
      if (
        owner.sessionId === null ||
        owner.workspaceId === null ||
        owner.operationId !== null
      ) {
        addIssue(
          issues,
          CODE.INVALID_OWNER,
          "owner",
          "Feature ownership requires a session and workspace.",
        );
      }
      break;

    default:
      break;
  }

  if (owner.ownershipVerified !== false) {
    addIssue(
      issues,
      CODE.UNAUTHORIZED_CAPABILITY,
      "ownershipVerified",
      "Actual runtime ownership is not verified.",
    );
  }

  return createKernelResourceValidationResult(issues);
}

export function createKernelResourceOwner({
  id,
  type,
  kernelId,
  workspaceId = null,
  sessionId = null,
  operationId = null,
} = {}) {
  const owner = {
    id,
    type,
    kernelId,
    workspaceId,
    sessionId,
    operationId,
    ownershipVerified: false,
  };

  assertValid(validateKernelResourceOwner(owner));

  return immutableData(owner);
}

export function validateKernelResourceOwnershipCompatibility(
  owner,
  context,
  scope,
) {
  const issues = [];

  appendIssues(issues, validateKernelResourceOwner(owner), "owner");

  appendIssues(issues, validateKernelResourceContext(context), "context");

  if (!isKernelResourceScope(scope)) {
    addIssue(
      issues,
      CODE.INVALID_SCOPE,
      "scope",
      "Unsupported resource scope.",
    );
  }

  if (issues.length > 0) {
    return createKernelResourceValidationResult(issues);
  }

  for (const key of ["kernelId", "workspaceId", "sessionId"]) {
    if (owner[key] !== context[key]) {
      addIssue(
        issues,
        CODE.OWNERSHIP_MISMATCH,
        key,
        `Resource owner and context disagree on ${key}.`,
      );
    }
  }

  const allowedOwners = {
    kernel: ["kernel"],
    session: ["session", "feature"],
    operation: ["operation"],
  };

  if (!allowedOwners[scope].includes(owner.type)) {
    addIssue(
      issues,
      CODE.INVALID_OWNER,
      "owner.type",
      "Owner type is incompatible with resource scope.",
    );
  }

  return createKernelResourceValidationResult(issues);
}

/* =========================================================
 * 14. RESOURCE BUDGETS
 * ========================================================= */

const BUDGET_KEYS = Object.freeze([
  "estimatedBytes",
  "reservedBytes",
  "allocatedBytes",
  "nativeHandleCount",
  "workerCount",
  "runtimeMeasured",
]);

export function validateKernelResourceBudget(budget) {
  const issues = [];

  const dataReport = validateData(
    budget,
    LIMITS.maximumDescriptorBytes,
    "budget",
  );

  if (!dataReport.valid) {
    return dataReport;
  }

  if (!hasExactKeys(budget, BUDGET_KEYS)) {
    return createKernelResourceValidationResult([
      createKernelResourceIssue(
        CODE.INVALID_BUDGET,
        "budget",
        "Invalid resource budget fields.",
      ),
    ]);
  }

  if (
    !isNonNegativeInteger(budget.estimatedBytes) ||
    budget.estimatedBytes > LIMITS.maximumEstimatedResourceBytes
  ) {
    addIssue(
      issues,
      CODE.INVALID_BUDGET,
      "estimatedBytes",
      "Estimated resource bytes exceed supported limits.",
    );
  }

  for (const key of [
    "reservedBytes",
    "allocatedBytes",
    "nativeHandleCount",
    "workerCount",
  ]) {
    if (budget[key] !== 0) {
      addIssue(
        issues,
        CODE.UNAUTHORIZED_CAPABILITY,
        key,
        "Actual runtime resource allocation is disabled.",
      );
    }
  }

  if (budget.runtimeMeasured !== false) {
    addIssue(
      issues,
      CODE.UNAUTHORIZED_CAPABILITY,
      "runtimeMeasured",
      "Runtime memory measurements are unavailable.",
    );
  }

  return createKernelResourceValidationResult(issues);
}

export function createKernelResourceBudget({ estimatedBytes = 0 } = {}) {
  const budget = {
    estimatedBytes,
    reservedBytes: 0,
    allocatedBytes: 0,
    nativeHandleCount: 0,
    workerCount: 0,
    runtimeMeasured: false,
  };

  assertValid(validateKernelResourceBudget(budget));

  return immutableData(budget);
}

/* =========================================================
 * 15. TIMEOUT CONTRACTS
 * ========================================================= */

const TIMEOUT_KEYS = Object.freeze([
  "timeoutMs",
  "startedAt",
  "deadlineAt",
  "timerCreated",
  "enforcementEnabled",
]);

export function validateKernelResourceTimeout(timeout) {
  const issues = [];

  const dataReport = validateData(
    timeout,
    LIMITS.maximumDescriptorBytes,
    "timeout",
  );

  if (!dataReport.valid) {
    return dataReport;
  }

  if (!hasExactKeys(timeout, TIMEOUT_KEYS)) {
    return createKernelResourceValidationResult([
      createKernelResourceIssue(
        CODE.INVALID_TIMEOUT,
        "timeout",
        "Invalid timeout descriptor.",
      ),
    ]);
  }

  if (
    !isNonNegativeInteger(timeout.timeoutMs) ||
    timeout.timeoutMs > LIMITS.maximumTimeoutMs
  ) {
    addIssue(
      issues,
      CODE.INVALID_TIMEOUT,
      "timeoutMs",
      "Timeout exceeds the supported contract limit.",
    );
  }

  if (
    timeout.startedAt !== null ||
    timeout.deadlineAt !== null ||
    timeout.timerCreated !== false ||
    timeout.enforcementEnabled !== false
  ) {
    addIssue(
      issues,
      CODE.UNAUTHORIZED_CAPABILITY,
      "timeout",
      "Runtime timeout scheduling is disabled.",
    );
  }

  return createKernelResourceValidationResult(issues);
}

export function createKernelResourceTimeout({ timeoutMs = 30000 } = {}) {
  const timeout = {
    timeoutMs,
    startedAt: null,
    deadlineAt: null,
    timerCreated: false,
    enforcementEnabled: false,
  };

  assertValid(validateKernelResourceTimeout(timeout));

  return immutableData(timeout);
}

/* =========================================================
 * 16. RESOURCE DEPENDENCY CONTRACTS
 * ========================================================= */

export function validateKernelResourceDependencies(
  dependencies,
  resourceId = null,
) {
  const issues = [];

  const dataReport = validateData(
    dependencies,
    LIMITS.maximumDescriptorBytes,
    "dependencies",
  );

  if (!dataReport.valid) {
    return dataReport;
  }

  if (!Array.isArray(dependencies)) {
    return createKernelResourceValidationResult([
      createKernelResourceIssue(
        CODE.INVALID_DEPENDENCY,
        "dependencies",
        "Dependencies must be an array.",
      ),
    ]);
  }

  if (dependencies.length > LIMITS.maximumDependenciesPerResource) {
    return createKernelResourceValidationResult([
      createKernelResourceIssue(
        CODE.RESOURCE_LIMIT_EXCEEDED,
        "dependencies",
        "Maximum resource dependency count exceeded.",
      ),
    ]);
  }

  const seen = new Set();

  dependencies.forEach((dependencyId, index) => {
    const path = `dependencies[${index}]`;

    if (!isKernelResourceIdentifier(dependencyId)) {
      addIssue(
        issues,
        CODE.INVALID_DEPENDENCY,
        path,
        "Invalid dependency identifier.",
      );
      return;
    }

    if (dependencyId === resourceId) {
      addIssue(
        issues,
        CODE.DEPENDENCY_CYCLE,
        path,
        "A resource cannot depend on itself.",
      );
    }

    if (seen.has(dependencyId)) {
      addIssue(
        issues,
        CODE.DUPLICATE_DEPENDENCY,
        path,
        "Duplicate resource dependency.",
      );
    }

    seen.add(dependencyId);
  });

  return createKernelResourceValidationResult(issues);
}

/* =========================================================
 * 17. RESOURCE DESCRIPTOR
 * ========================================================= */

const RESOURCE_KEYS = Object.freeze([
  "id",
  "sequence",
  "revision",
  "type",
  "category",
  "scope",
  "label",
  "state",
  "owner",
  "context",
  "dependencies",
  "budget",
  "timeout",
  "metadata",
  "coordinates",
  "contractVersion",
  "mode",
  "allocationEnabled",
  "releaseEnabled",
  "executionEnabled",
  "allocated",
  "nativeHandle",
  "runtimeResourceId",
  "runtimeVerified",
]);

export function validateKernelResourceDescriptor(resource) {
  const issues = [];

  const dataReport = validateData(
    resource,
    LIMITS.maximumDescriptorBytes,
    "resource",
  );

  if (!dataReport.valid) {
    return dataReport;
  }

  if (!hasExactKeys(resource, RESOURCE_KEYS)) {
    return createKernelResourceValidationResult([
      createKernelResourceIssue(
        CODE.INVALID_INPUT,
        "resource",
        "Resource descriptor has missing or unsupported fields.",
      ),
    ]);
  }

  if (!isKernelResourceIdentifier(resource.id)) {
    addIssue(
      issues,
      CODE.INVALID_IDENTIFIER,
      "id",
      "Invalid resource identifier.",
    );
  }

  if (!isPositiveInteger(resource.sequence)) {
    addIssue(
      issues,
      CODE.INVALID_IDENTIFIER,
      "sequence",
      "Invalid resource sequence.",
    );
  }

  if (!isKernelResourceRevision(resource.revision)) {
    addIssue(
      issues,
      CODE.INVALID_REVISION,
      "revision",
      "Invalid resource revision.",
    );
  }

  if (!isKernelResourceType(resource.type)) {
    addIssue(
      issues,
      CODE.UNSUPPORTED_RESOURCE,
      "type",
      "Unsupported resource type.",
    );
  } else {
    const definition = KERNEL_RESOURCE_DEFINITIONS[resource.type];

    if (resource.category !== definition.category) {
      addIssue(
        issues,
        CODE.INVALID_CATEGORY,
        "category",
        "Resource category does not match its definition.",
      );
    }

    if (!definition.scopes.includes(resource.scope)) {
      addIssue(
        issues,
        CODE.INVALID_SCOPE,
        "scope",
        "Resource type does not support the requested scope.",
      );
    }
  }

  if (!isKernelResourceState(resource.state)) {
    addIssue(
      issues,
      CODE.INVALID_STATE,
      "state",
      "Unsupported or runtime-only resource state.",
    );
  }

  if (!isBoundedString(resource.label, LIMITS.maximumLabelLength)) {
    addIssue(issues, CODE.INVALID_INPUT, "label", "Invalid resource label.");
  }

  const ownerReport = validateKernelResourceOwner(resource.owner);

  appendIssues(issues, ownerReport, "owner");

  appendIssues(
    issues,
    validateKernelResourceContext(resource.context),
    "context",
  );

  appendIssues(
    issues,
    validateKernelResourceOwnershipCompatibility(
      resource.owner,
      resource.context,
      resource.scope,
    ),
    "ownership",
  );

  if (
    ownerReport.valid &&
    isKernelResourceType(resource.type) &&
    isPositiveInteger(resource.sequence)
  ) {
    try {
      const expectedId = createKernelResourceIdentifier({
        ownerId: resource.owner.id,
        type: resource.type,
        sequence: resource.sequence,
      });

      if (resource.id !== expectedId) {
        addIssue(
          issues,
          CODE.INVALID_IDENTIFIER,
          "id",
          "Resource identifier does not match its deterministic identity.",
        );
      }
    } catch {
      addIssue(
        issues,
        CODE.INVALID_IDENTIFIER,
        "id",
        "Unable to derive a valid deterministic identifier.",
      );
    }
  }

  appendIssues(
    issues,
    validateKernelResourceDependencies(resource.dependencies, resource.id),
  );

  appendIssues(issues, validateKernelResourceBudget(resource.budget), "budget");

  appendIssues(
    issues,
    validateKernelResourceTimeout(resource.timeout),
    "timeout",
  );

  appendIssues(issues, validateMetadata(resource.metadata));

  if (!validateCoordinates(resource.coordinates).valid) {
    addIssue(
      issues,
      CODE.INVALID_COORDINATES,
      "coordinates",
      "Resource coordinates are incompatible.",
    );
  }

  if (
    resource.contractVersion !== KERNEL_RESOURCE_CONTRACT_VERSION ||
    resource.mode !== KERNEL_RESOURCE_MODE
  ) {
    addIssue(
      issues,
      CODE.INVALID_INPUT,
      "contractVersion",
      "Unsupported resource contract.",
    );
  }

  for (const key of [
    "allocationEnabled",
    "releaseEnabled",
    "executionEnabled",
    "allocated",
    "runtimeVerified",
  ]) {
    if (resource[key] !== false) {
      addIssue(
        issues,
        CODE.UNAUTHORIZED_CAPABILITY,
        key,
        "Runtime resource activation is prohibited.",
      );
    }
  }

  if (resource.nativeHandle !== null || resource.runtimeResourceId !== null) {
    addIssue(
      issues,
      CODE.UNAUTHORIZED_CAPABILITY,
      "nativeHandle",
      "Native handles and runtime resource identifiers are prohibited.",
    );
  }

  return createKernelResourceValidationResult(issues);
}

export function createKernelResourceDescriptor({
  sequence,
  type,
  scope,
  owner,
  context,
  label = "CAD Kernel Resource",
  dependencies = [],
  budget = createKernelResourceBudget(),
  timeout = createKernelResourceTimeout(),
  metadata = {},
} = {}) {
  assertValid(validateKernelResourceOwner(owner));
  assertValid(validateKernelResourceContext(context));

  const id = createKernelResourceIdentifier({
    ownerId: owner.id,
    type,
    sequence,
  });

  const resource = {
    id,
    sequence,
    revision: 0,
    type,
    category: KERNEL_RESOURCE_DEFINITIONS[type].category,
    scope,
    label,
    state: STATE.PLANNED,
    owner,
    context,
    dependencies,
    budget,
    timeout,
    metadata,
    coordinates: KERNEL_RESOURCE_COORDINATES,
    contractVersion: KERNEL_RESOURCE_CONTRACT_VERSION,
    mode: KERNEL_RESOURCE_MODE,
    allocationEnabled: false,
    releaseEnabled: false,
    executionEnabled: false,
    allocated: false,
    nativeHandle: null,
    runtimeResourceId: null,
    runtimeVerified: false,
  };

  assertValid(validateKernelResourceDescriptor(resource));

  return immutableData(resource);
}

/* =========================================================
 * 18. RESOURCE TRANSITION VALIDATION
 * ========================================================= */

export function getKernelResourceTransitions(state) {
  if (!isKernelResourceState(state)) {
    return Object.freeze([]);
  }

  return KERNEL_RESOURCE_TRANSITIONS[state];
}

export function canTransitionKernelResource(currentState, nextState) {
  return getKernelResourceTransitions(currentState).includes(nextState);
}

export function isKernelResourceTerminalState(state) {
  return state === STATE.CLOSED;
}

export function validateKernelResourceTransition(
  resource,
  nextState,
  expectedRevision,
) {
  const issues = [];

  const report = validateKernelResourceDescriptor(resource);

  appendIssues(issues, report);

  if (!report.valid) {
    return createKernelResourceValidationResult(issues);
  }

  if (
    !isKernelResourceRevision(expectedRevision) ||
    resource.revision !== expectedRevision
  ) {
    addIssue(
      issues,
      CODE.STALE_REVISION,
      "expectedRevision",
      "Resource revision no longer matches.",
    );
  }

  if (!canTransitionKernelResource(resource.state, nextState)) {
    addIssue(
      issues,
      CODE.INVALID_TRANSITION,
      "nextState",
      `Unsupported transition: ${resource.state} -> ${nextState}.`,
    );
  }

  if (resource.revision === Number.MAX_SAFE_INTEGER) {
    addIssue(
      issues,
      CODE.RESOURCE_LIMIT_EXCEEDED,
      "revision",
      "Resource revision cannot be incremented safely.",
    );
  }

  return createKernelResourceValidationResult(issues);
}

/**
 * Creates a detached descriptor proposal.
 * Collection-level compatibility must be validated separately.
 */
export function createKernelResourceTransition(
  resource,
  nextState,
  expectedRevision,
) {
  assertValid(
    validateKernelResourceTransition(resource, nextState, expectedRevision),
  );

  const nextResource = {
    ...resource,
    revision: resource.revision + 1,
    state: nextState,
  };

  assertValid(validateKernelResourceDescriptor(nextResource));

  return immutableData(nextResource);
}

/* =========================================================
 * 19. RESOURCE COLLECTION INDEXES
 * ========================================================= */

function buildResourceIndex(resources) {
  return new Map(resources.map((resource) => [resource.id, resource]));
}

function buildDependentIndex(resources) {
  const index = new Map();

  for (const resource of resources) {
    for (const dependencyId of resource.dependencies) {
      if (!index.has(dependencyId)) {
        index.set(dependencyId, []);
      }

      index.get(dependencyId).push(resource.id);
    }
  }

  for (const identifiers of index.values()) {
    identifiers.sort(compareIdentifiers);
  }

  return index;
}

/* =========================================================
 * 20. DEPENDENCY GRAPH VALIDATION
 * ========================================================= */

function inspectDependencyGraph(resources) {
  const issues = [];
  const index = buildResourceIndex(resources);

  for (const resource of resources) {
    for (const dependencyId of resource.dependencies) {
      const dependency = index.get(dependencyId);

      if (!dependency) {
        addIssue(
          issues,
          CODE.DEPENDENCY_NOT_FOUND,
          resource.id,
          `Missing dependency: ${dependencyId}.`,
        );
        continue;
      }

      if (
        resource.context.kernelId !== dependency.context.kernelId ||
        resource.context.workspaceId !== dependency.context.workspaceId ||
        resource.context.sessionId !== dependency.context.sessionId
      ) {
        addIssue(
          issues,
          CODE.CROSS_SESSION_REFERENCE,
          resource.id,
          `Dependency crosses an ownership boundary: ${dependencyId}.`,
        );
      }

      if (
        resource.scope === KERNEL_RESOURCE_SCOPE.SESSION &&
        dependency.scope === KERNEL_RESOURCE_SCOPE.OPERATION
      ) {
        addIssue(
          issues,
          CODE.INVALID_DEPENDENCY,
          resource.id,
          "Session resources cannot depend on operation-scoped resources.",
        );
      }

      if (
        resource.scope === KERNEL_RESOURCE_SCOPE.OPERATION &&
        dependency.scope === KERNEL_RESOURCE_SCOPE.OPERATION &&
        resource.owner.operationId !== dependency.owner.operationId
      ) {
        addIssue(
          issues,
          CODE.OWNERSHIP_MISMATCH,
          resource.id,
          "Cross-operation resource dependencies are prohibited.",
        );
      }

      if (
        AVAILABLE_DEPENDENCY_STATES.includes(resource.state) &&
        !AVAILABLE_DEPENDENCY_STATES.includes(dependency.state)
      ) {
        addIssue(
          issues,
          CODE.DEPENDENCY_UNAVAILABLE,
          resource.id,
          `Dependency is not structurally available: ${dependencyId}.`,
        );
      }
    }
  }

  /**
   * Iterative topological traversal avoids recursive
   * call-stack growth for dependency cycle detection.
   */
  const indegree = new Map();
  const dependents = buildDependentIndex(resources);

  for (const resource of resources) {
    indegree.set(
      resource.id,
      resource.dependencies.filter((id) => index.has(id)).length,
    );
  }

  const queue = [...indegree.entries()]
    .filter(([, count]) => count === 0)
    .map(([id]) => id)
    .sort(compareIdentifiers);

  const orderedIds = [];
  let cursor = 0;

  while (cursor < queue.length) {
    const id = queue[cursor];

    cursor += 1;
    orderedIds.push(id);

    for (const dependentId of dependents.get(id) ?? []) {
      const count = indegree.get(dependentId) - 1;

      indegree.set(dependentId, count);

      if (count === 0) {
        queue.push(dependentId);
      }
    }
  }

  if (orderedIds.length !== resources.length) {
    addIssue(
      issues,
      CODE.DEPENDENCY_CYCLE,
      "resources",
      "A cyclic resource dependency graph was detected.",
    );
  }

  return {
    issues,
    orderedIds,
  };
}

export function validateKernelResourceDependencyGraph(resources) {
  const collectionReport = validateKernelResourceCollection(resources);

  return createKernelResourceValidationResult(collectionReport.issues, {
    dependencyGraphValid: collectionReport.valid,
    validationComplete: !collectionReport.issuesTruncated,
  });
}

/* =========================================================
 * 21. COLLECTION RESOURCE BUDGETS
 * ========================================================= */

function inspectCollectionBudgets(resources) {
  const issues = [];
  const sessionBudgets = new Map();
  const ownerCounts = new Map();

  let estimatedTotalBytes = 0;

  for (const resource of resources) {
    /**
     * Closed descriptors remain in the collection as
     * tombstones, but do not consume planned byte budgets.
     */
    if (resource.state === STATE.CLOSED) {
      continue;
    }

    estimatedTotalBytes += resource.budget.estimatedBytes;

    const ownerKey = canonicalToken({
      kernelId: resource.owner.kernelId,
      workspaceId: resource.owner.workspaceId,
      sessionId: resource.owner.sessionId,
      ownerType: resource.owner.type,
      ownerId: resource.owner.id,
    });

    const ownerCount = (ownerCounts.get(ownerKey) ?? 0) + 1;

    ownerCounts.set(ownerKey, ownerCount);

    if (ownerCount > LIMITS.maximumResourcesPerOwner) {
      addIssue(
        issues,
        CODE.RESOURCE_LIMIT_EXCEEDED,
        resource.id,
        "Maximum resources per owner exceeded.",
      );
    }

    if (resource.context.sessionId !== null) {
      const sessionKey = canonicalToken({
        kernelId: resource.context.kernelId,
        workspaceId: resource.context.workspaceId,
        sessionId: resource.context.sessionId,
      });

      const sessionBudget = sessionBudgets.get(sessionKey) ?? {
        count: 0,
        estimatedBytes: 0,
      };

      sessionBudget.count += 1;
      sessionBudget.estimatedBytes += resource.budget.estimatedBytes;

      sessionBudgets.set(sessionKey, sessionBudget);

      if (sessionBudget.count > LIMITS.maximumResourcesPerSession) {
        addIssue(
          issues,
          CODE.RESOURCE_LIMIT_EXCEEDED,
          resource.id,
          "Maximum resources per session exceeded.",
        );
      }

      if (sessionBudget.estimatedBytes > LIMITS.maximumEstimatedSessionBytes) {
        addIssue(
          issues,
          CODE.RESOURCE_LIMIT_EXCEEDED,
          resource.id,
          "Estimated session byte budget exceeded.",
        );
      }
    }
  }

  if (estimatedTotalBytes > LIMITS.maximumEstimatedTotalBytes) {
    addIssue(
      issues,
      CODE.RESOURCE_LIMIT_EXCEEDED,
      "resources",
      "Estimated total resource byte budget exceeded.",
    );
  }

  return {
    issues,
    estimatedTotalBytes,
    activeOwnerCount: ownerCounts.size,
    activeSessionCount: sessionBudgets.size,
  };
}

/* =========================================================
 * 22. RESOURCE COLLECTION VALIDATION
 * ========================================================= */

export function validateKernelResourceCollection(resources) {
  const issues = [];

  if (!Array.isArray(resources)) {
    return createKernelResourceValidationResult([
      createKernelResourceIssue(
        CODE.INVALID_INPUT,
        "resources",
        "Resources must be an array.",
      ),
    ]);
  }

  if (resources.length > LIMITS.maximumResources) {
    return createKernelResourceValidationResult([
      createKernelResourceIssue(
        CODE.RESOURCE_LIMIT_EXCEEDED,
        "resources",
        "Maximum resource collection size exceeded.",
      ),
    ]);
  }

  const dataReport = validateData(
    resources,
    LIMITS.maximumSnapshotBytes,
    "resources",
  );

  if (!dataReport.valid) {
    return dataReport;
  }

  const identifiers = new Set();

  resources.forEach((resource, index) => {
    const report = validateKernelResourceDescriptor(resource);

    appendIssues(issues, report, `resources[${index}]`);

    if (!report.valid) {
      return;
    }

    if (identifiers.has(resource.id)) {
      addIssue(
        issues,
        CODE.DUPLICATE_IDENTIFIER,
        `resources[${index}].id`,
        "Duplicate resource identifier.",
      );
    }

    identifiers.add(resource.id);
  });

  if (issues.length > 0) {
    return createKernelResourceValidationResult(issues);
  }

  const dependencyReport = inspectDependencyGraph(resources);
  const budgetReport = inspectCollectionBudgets(resources);

  issues.push(...dependencyReport.issues, ...budgetReport.issues);

  return createKernelResourceValidationResult(issues, {
    resourceCount: resources.length,
    estimatedTotalBytes: budgetReport.estimatedTotalBytes,
    activeOwnerCount: budgetReport.activeOwnerCount,
    activeSessionCount: budgetReport.activeSessionCount,
    dependencyOrder: dependencyReport.orderedIds,
  });
}

/* =========================================================
 * 23. RESOURCE SNAPSHOT CONTRACT
 * ========================================================= */

const SNAPSHOT_KEYS = Object.freeze([
  "id",
  "revision",
  "context",
  "resources",
  "coordinates",
  "contractVersion",
  "mode",
  "allocationEnabled",
  "releaseEnabled",
  "executionEnabled",
  "cleanupEnabled",
  "persistenceEnabled",
  "runtimeVerified",
]);

export function validateKernelResourceSnapshot(snapshot) {
  const issues = [];

  const dataReport = validateData(
    snapshot,
    LIMITS.maximumSnapshotBytes,
    "snapshot",
  );

  if (!dataReport.valid) {
    return dataReport;
  }

  if (!hasExactKeys(snapshot, SNAPSHOT_KEYS)) {
    return createKernelResourceValidationResult([
      createKernelResourceIssue(
        CODE.INVALID_SNAPSHOT,
        "snapshot",
        "Resource snapshot contains invalid fields.",
      ),
    ]);
  }

  if (!isKernelResourceIdentifier(snapshot.id)) {
    addIssue(
      issues,
      CODE.INVALID_IDENTIFIER,
      "id",
      "Invalid resource snapshot identifier.",
    );
  }

  if (!isKernelResourceRevision(snapshot.revision)) {
    addIssue(
      issues,
      CODE.INVALID_REVISION,
      "revision",
      "Invalid resource snapshot revision.",
    );
  }

  const contextReport = validateKernelResourceContext(snapshot.context);

  const collectionReport = validateKernelResourceCollection(snapshot.resources);

  appendIssues(issues, contextReport, "context");
  appendIssues(issues, collectionReport);

  if (!validateCoordinates(snapshot.coordinates).valid) {
    addIssue(
      issues,
      CODE.INVALID_COORDINATES,
      "coordinates",
      "Invalid resource snapshot coordinates.",
    );
  }

  if (
    snapshot.contractVersion !== KERNEL_RESOURCE_CONTRACT_VERSION ||
    snapshot.mode !== KERNEL_RESOURCE_MODE
  ) {
    addIssue(
      issues,
      CODE.INVALID_SNAPSHOT,
      "contractVersion",
      "Unsupported resource snapshot contract.",
    );
  }

  for (const key of [
    "allocationEnabled",
    "releaseEnabled",
    "executionEnabled",
    "cleanupEnabled",
    "persistenceEnabled",
    "runtimeVerified",
  ]) {
    if (snapshot[key] !== false) {
      addIssue(
        issues,
        CODE.UNAUTHORIZED_CAPABILITY,
        key,
        "Resource runtime capabilities must remain disabled.",
      );
    }
  }

  if (contextReport.valid && collectionReport.valid) {
    let previousId = null;

    for (const resource of snapshot.resources) {
      const compatibility = validateKernelResourceContextCompatibility(
        snapshot.context,
        resource.context,
      );

      appendIssues(issues, compatibility, `resources.${resource.id}.context`);

      if (
        previousId !== null &&
        compareIdentifiers(previousId, resource.id) >= 0
      ) {
        addIssue(
          issues,
          CODE.INVALID_SNAPSHOT,
          "resources",
          "Resource identifiers must be deterministically ordered.",
        );
      }

      previousId = resource.id;
    }
  }

  return createKernelResourceValidationResult(issues, {
    resourceCount: Array.isArray(snapshot.resources)
      ? snapshot.resources.length
      : 0,
  });
}

export function createKernelResourceSnapshot({
  id,
  revision = 0,
  context,
  resources = [],
} = {}) {
  assertValid(validateKernelResourceContext(context));

  assertValid(validateKernelResourceCollection(resources));

  const snapshot = {
    id,
    revision,
    context,
    resources: [...resources].sort((first, second) =>
      compareIdentifiers(first.id, second.id),
    ),
    coordinates: KERNEL_RESOURCE_COORDINATES,
    contractVersion: KERNEL_RESOURCE_CONTRACT_VERSION,
    mode: KERNEL_RESOURCE_MODE,
    allocationEnabled: false,
    releaseEnabled: false,
    executionEnabled: false,
    cleanupEnabled: false,
    persistenceEnabled: false,
    runtimeVerified: false,
  };

  assertValid(validateKernelResourceSnapshot(snapshot));

  return immutableData(snapshot);
}

/* =========================================================
 * 24. SNAPSHOT REVISION TOKENS
 * ========================================================= */

/**
 * Content identity token, not a cryptographic signature.
 * Tokens do not establish authentication or authorization.
 */
export function createKernelResourceRevisionToken(snapshot) {
  assertValid(validateKernelResourceSnapshot(snapshot));

  return immutableData({
    snapshotId: snapshot.id,
    snapshotRevision: snapshot.revision,
    context: snapshot.context,
    contentToken: canonicalToken(snapshot),
    contractVersion: KERNEL_RESOURCE_CONTRACT_VERSION,
    authenticated: false,
  });
}

export function validateKernelResourceRevisionToken(token, snapshot) {
  const issues = [];

  const snapshotReport = validateKernelResourceSnapshot(snapshot);

  appendIssues(issues, snapshotReport);

  if (!snapshotReport.valid) {
    return createKernelResourceValidationResult(issues);
  }

  const tokenReport = validateData(
    token,
    LIMITS.maximumSnapshotBytes * 3,
    "token",
  );

  if (!tokenReport.valid) {
    return tokenReport;
  }

  const expected = createKernelResourceRevisionToken(snapshot);

  if (!hasExactKeys(token, Object.keys(expected))) {
    addIssue(
      issues,
      CODE.INVALID_TOKEN,
      "token",
      "Invalid resource revision token fields.",
    );
  } else if (canonicalToken(token) !== canonicalToken(expected)) {
    addIssue(
      issues,
      CODE.STALE_REVISION,
      "token",
      "Resource snapshot identity or revision has changed.",
    );
  }

  return createKernelResourceValidationResult(issues, {
    stale: issues.some((issue) => issue.code === CODE.STALE_REVISION),
    authenticated: false,
  });
}

/* =========================================================
 * 25. READ-ONLY RESOURCE SELECTORS
 * ========================================================= */

export function getKernelResourceDefinition(type) {
  return isKernelResourceType(type) ? KERNEL_RESOURCE_DEFINITIONS[type] : null;
}

export function getKernelResourceTypes() {
  return Object.freeze(Object.values(TYPE));
}

export function getKernelResourceById(snapshot, resourceId) {
  if (
    !isKernelResourceIdentifier(resourceId) ||
    !validateKernelResourceSnapshot(snapshot).valid
  ) {
    return null;
  }

  const resource = snapshot.resources.find((item) => item.id === resourceId);

  return resource ? immutableData(resource) : null;
}

export function getKernelResourceIds(snapshot) {
  if (!validateKernelResourceSnapshot(snapshot).valid) {
    return Object.freeze([]);
  }

  return Object.freeze(snapshot.resources.map((resource) => resource.id));
}

export function getKernelResourcesByType(snapshot, type) {
  if (
    !isKernelResourceType(type) ||
    !validateKernelResourceSnapshot(snapshot).valid
  ) {
    return Object.freeze([]);
  }

  return immutableData(
    snapshot.resources.filter((resource) => resource.type === type),
  );
}

export function getKernelResourcesByState(snapshot, state) {
  if (
    !isKernelResourceState(state) ||
    !validateKernelResourceSnapshot(snapshot).valid
  ) {
    return Object.freeze([]);
  }

  return immutableData(
    snapshot.resources.filter((resource) => resource.state === state),
  );
}

export function getKernelResourcesByOwner(snapshot, ownerId, ownerType) {
  if (
    !isKernelResourceIdentifier(ownerId) ||
    !isKernelResourceOwnerType(ownerType) ||
    !validateKernelResourceSnapshot(snapshot).valid
  ) {
    return Object.freeze([]);
  }

  return immutableData(
    snapshot.resources.filter(
      (resource) =>
        resource.owner.id === ownerId && resource.owner.type === ownerType,
    ),
  );
}

export function getKernelResourcesBySession(snapshot, sessionId) {
  if (
    !isKernelResourceIdentifier(sessionId) ||
    !validateKernelResourceSnapshot(snapshot).valid
  ) {
    return Object.freeze([]);
  }

  return immutableData(
    snapshot.resources.filter(
      (resource) => resource.context.sessionId === sessionId,
    ),
  );
}

export function getKernelResourceDependents(snapshot, resourceId) {
  if (
    !isKernelResourceIdentifier(resourceId) ||
    !validateKernelResourceSnapshot(snapshot).valid
  ) {
    return Object.freeze([]);
  }

  return immutableData(
    snapshot.resources.filter((resource) =>
      resource.dependencies.includes(resourceId),
    ),
  );
}

export function getKernelResourceStatistics(snapshot) {
  if (!validateKernelResourceSnapshot(snapshot).valid) {
    return null;
  }

  const byType = Object.fromEntries(
    Object.values(TYPE).map((type) => [type, 0]),
  );

  const byState = Object.fromEntries(
    Object.values(STATE).map((state) => [state, 0]),
  );

  let estimatedBytes = 0;
  let openDescriptors = 0;

  for (const resource of snapshot.resources) {
    byType[resource.type] += 1;
    byState[resource.state] += 1;

    if (resource.state !== STATE.CLOSED) {
      estimatedBytes += resource.budget.estimatedBytes;
      openDescriptors += 1;
    }
  }

  return immutableData({
    totalResources: snapshot.resources.length,
    openDescriptors,
    closedDescriptors: byState[STATE.CLOSED],
    estimatedBytes,
    allocatedBytes: 0,
    reservedBytes: 0,
    nativeHandleCount: 0,
    workerCount: 0,
    runtimeResourceCount: 0,
    byType,
    byState,
    runtimeMeasured: false,
    executionEnabled: false,
  });
}

/* =========================================================
 * 26. RESOURCE REGISTRATION PROPOSALS
 * ========================================================= */

export function createKernelResourceRegistrationProposal({
  snapshot,
  resource,
  expectedToken,
} = {}) {
  assertValid(validateKernelResourceSnapshot(snapshot));

  assertValid(validateKernelResourceRevisionToken(expectedToken, snapshot));

  assertValid(validateKernelResourceDescriptor(resource));

  assertValid(
    validateKernelResourceContextCompatibility(
      snapshot.context,
      resource.context,
    ),
  );

  const issues = [];

  if (snapshot.resources.some((existing) => existing.id === resource.id)) {
    addIssue(
      issues,
      CODE.DUPLICATE_IDENTIFIER,
      "resource.id",
      "Resource identifier is already registered.",
    );
  }

  if (resource.state !== STATE.PLANNED || resource.revision !== 0) {
    addIssue(
      issues,
      CODE.INVALID_STATE,
      "resource",
      "New resources must begin in planned state at revision zero.",
    );
  }

  if (snapshot.revision === Number.MAX_SAFE_INTEGER) {
    addIssue(
      issues,
      CODE.RESOURCE_LIMIT_EXCEEDED,
      "snapshot.revision",
      "Snapshot revision limit exceeded.",
    );
  }

  assertValid(createKernelResourceValidationResult(issues));

  const proposedSnapshot = createKernelResourceSnapshot({
    id: snapshot.id,
    revision: snapshot.revision + 1,
    context: snapshot.context,
    resources: [...snapshot.resources, resource],
  });

  return immutableData({
    type: "resource-registration-proposal",
    resourceId: resource.id,
    expectedToken,
    proposedSnapshot,
    structurallyValid: true,
    committed: false,
    allocationEnabled: false,
    allocated: false,
    executionEnabled: false,
  });
}

/* =========================================================
 * 27. COLLECTION TRANSITION PROPOSALS
 * ========================================================= */

export function createKernelResourceTransitionProposal({
  snapshot,
  resourceId,
  nextState,
  expectedRevision,
  expectedToken,
} = {}) {
  assertValid(validateKernelResourceSnapshot(snapshot));

  assertValid(validateKernelResourceRevisionToken(expectedToken, snapshot));

  const resource = getKernelResourceById(snapshot, resourceId);

  if (!resource) {
    throw new KernelResourceError(
      createKernelResourceValidationResult([
        createKernelResourceIssue(
          CODE.RESOURCE_NOT_FOUND,
          "resourceId",
          "Resource does not exist.",
        ),
      ]),
    );
  }

  if (snapshot.revision === Number.MAX_SAFE_INTEGER) {
    throw new KernelResourceError(
      createKernelResourceValidationResult([
        createKernelResourceIssue(
          CODE.RESOURCE_LIMIT_EXCEEDED,
          "snapshot.revision",
          "Snapshot revision limit exceeded.",
        ),
      ]),
    );
  }

  const nextResource = createKernelResourceTransition(
    resource,
    nextState,
    expectedRevision,
  );

  if (
    [
      STATE.RELEASE_PLANNED,
      STATE.CLOSED,
      STATE.CANCELLED,
      STATE.EXPIRED,
      STATE.BLOCKED,
    ].includes(nextState)
  ) {
    const dependents = getKernelResourceDependents(snapshot, resourceId).filter(
      (item) => item.state !== STATE.CLOSED,
    );

    if (dependents.length > 0) {
      throw new KernelResourceError(
        createKernelResourceValidationResult([
          createKernelResourceIssue(
            CODE.RESOURCE_IN_USE,
            "resourceId",
            "Close dependent resource descriptors first.",
          ),
        ]),
      );
    }
  }

  const proposedSnapshot = createKernelResourceSnapshot({
    id: snapshot.id,
    revision: snapshot.revision + 1,
    context: snapshot.context,
    resources: snapshot.resources.map((item) =>
      item.id === resourceId ? nextResource : item,
    ),
  });

  return immutableData({
    type: "resource-transition-proposal",
    resourceId,
    previousState: resource.state,
    nextState,
    expectedToken,
    proposedSnapshot,
    committed: false,
    executionEnabled: false,
    nativeResourcesChanged: false,
  });
}

/* =========================================================
 * 28. ALLOCATION REQUEST CONTRACTS
 * ========================================================= */

const ALLOCATION_REQUEST_KEYS = Object.freeze([
  "id",
  "resourceId",
  "resourceRevision",
  "snapshotId",
  "snapshotRevision",
  "context",
  "expectedToken",
  "status",
  "contractVersion",
  "mode",
  "dispatchEnabled",
  "allocationEnabled",
  "executionEnabled",
]);

export function validateKernelResourceAllocationRequest(request, snapshot) {
  const issues = [];

  const snapshotReport = validateKernelResourceSnapshot(snapshot);

  appendIssues(issues, snapshotReport);

  if (!snapshotReport.valid) {
    return createKernelResourceValidationResult(issues);
  }

  const dataReport = validateData(
    request,
    LIMITS.maximumSnapshotBytes * 3,
    "request",
  );

  if (!dataReport.valid) {
    return dataReport;
  }

  if (!hasExactKeys(request, ALLOCATION_REQUEST_KEYS)) {
    return createKernelResourceValidationResult([
      createKernelResourceIssue(
        CODE.INVALID_REQUEST,
        "request",
        "Invalid allocation request contract.",
      ),
    ]);
  }

  if (!isKernelResourceIdentifier(request.id)) {
    addIssue(
      issues,
      CODE.INVALID_IDENTIFIER,
      "id",
      "Invalid allocation request identifier.",
    );
  }

  const resource = getKernelResourceById(snapshot, request.resourceId);

  if (!resource) {
    addIssue(
      issues,
      CODE.RESOURCE_NOT_FOUND,
      "resourceId",
      "Allocation resource descriptor does not exist.",
    );
  } else {
    if (resource.revision !== request.resourceRevision) {
      addIssue(
        issues,
        CODE.STALE_REVISION,
        "resourceRevision",
        "Allocation resource revision has changed.",
      );
    }

    if (resource.state !== STATE.VALIDATED) {
      addIssue(
        issues,
        CODE.INVALID_STATE,
        "resource.state",
        "Allocation intent requires a structurally validated descriptor.",
      );
    }
  }

  if (
    request.snapshotId !== snapshot.id ||
    request.snapshotRevision !== snapshot.revision
  ) {
    addIssue(
      issues,
      CODE.STALE_REQUEST,
      "snapshotRevision",
      "Allocation request snapshot is stale.",
    );
  }

  appendIssues(
    issues,
    validateKernelResourceContextCompatibility(
      request.context,
      snapshot.context,
    ),
    "context",
  );

  appendIssues(
    issues,
    validateKernelResourceRevisionToken(request.expectedToken, snapshot),
    "expectedToken",
  );

  if (
    request.status !== "blocked" ||
    request.contractVersion !== KERNEL_RESOURCE_CONTRACT_VERSION ||
    request.mode !== KERNEL_RESOURCE_MODE ||
    request.dispatchEnabled !== false ||
    request.allocationEnabled !== false ||
    request.executionEnabled !== false
  ) {
    addIssue(
      issues,
      CODE.UNAUTHORIZED_CAPABILITY,
      "request",
      "Allocation requests must remain blocked.",
    );
  }

  return createKernelResourceValidationResult(issues);
}

export function createKernelResourceAllocationRequest({
  id,
  resourceId,
  snapshot,
  expectedToken,
} = {}) {
  assertValid(validateKernelResourceSnapshot(snapshot));

  const resource = getKernelResourceById(snapshot, resourceId);

  if (!resource) {
    throw new KernelResourceError(
      createKernelResourceValidationResult([
        createKernelResourceIssue(
          CODE.RESOURCE_NOT_FOUND,
          "resourceId",
          "Allocation resource does not exist.",
        ),
      ]),
    );
  }

  const request = {
    id,
    resourceId,
    resourceRevision: resource.revision,
    snapshotId: snapshot.id,
    snapshotRevision: snapshot.revision,
    context: snapshot.context,
    expectedToken,
    status: "blocked",
    contractVersion: KERNEL_RESOURCE_CONTRACT_VERSION,
    mode: KERNEL_RESOURCE_MODE,
    dispatchEnabled: false,
    allocationEnabled: false,
    executionEnabled: false,
  };

  assertValid(validateKernelResourceAllocationRequest(request, snapshot));

  return immutableData(request);
}

export function createBlockedKernelResourceAllocationResult(request, snapshot) {
  assertValid(validateKernelResourceAllocationRequest(request, snapshot));

  return immutableData({
    requestId: request.id,
    resourceId: request.resourceId,
    resourceRevision: request.resourceRevision,
    snapshotId: snapshot.id,
    snapshotRevision: snapshot.revision,
    status: "blocked",
    code: CODE.EXECUTION_DISABLED,
    message: "Native resource allocation is disabled in contract-only mode.",
    allocatedBytes: 0,
    nativeHandle: null,
    runtimeResourceId: null,
    allocated: false,
    executed: false,
    executionEnabled: false,
    workspaceMutated: false,
    technicalAcceptanceGranted: false,
  });
}

/* =========================================================
 * 29. CANCELLATION CONTRACTS
 * ========================================================= */

export function createKernelResourceCancellationProposal({
  snapshot,
  resourceId,
  expectedRevision,
  expectedToken,
  reason = "Resource descriptor cancelled.",
} = {}) {
  if (!isBoundedString(reason, 512)) {
    throw new KernelResourceError(
      createKernelResourceValidationResult([
        createKernelResourceIssue(
          CODE.INVALID_INPUT,
          "reason",
          "Invalid cancellation reason.",
        ),
      ]),
    );
  }

  const proposal = createKernelResourceTransitionProposal({
    snapshot,
    resourceId,
    nextState: STATE.CANCELLED,
    expectedRevision,
    expectedToken,
  });

  return immutableData({
    ...proposal,
    type: "resource-cancellation-proposal",
    reason,
    runtimeCancellationExecuted: false,
    timerCancelled: false,
  });
}

/* =========================================================
 * 30. EXPIRATION CONTRACTS
 * ========================================================= */

/**
 * Caller-supplied elapsed time is a declaration only.
 * No Date.now(), timers or background scheduling are used.
 */
export function createKernelResourceExpirationProposal({
  snapshot,
  resourceId,
  expectedRevision,
  expectedToken,
  declaredElapsedMs,
} = {}) {
  const resource = getKernelResourceById(snapshot, resourceId);

  if (
    !resource ||
    !isNonNegativeInteger(declaredElapsedMs) ||
    resource.timeout.timeoutMs === 0 ||
    declaredElapsedMs < resource.timeout.timeoutMs
  ) {
    throw new KernelResourceError(
      createKernelResourceValidationResult([
        createKernelResourceIssue(
          CODE.INVALID_TIMEOUT,
          "declaredElapsedMs",
          "Declared timeout conditions are not satisfied.",
        ),
      ]),
    );
  }

  const proposal = createKernelResourceTransitionProposal({
    snapshot,
    resourceId,
    nextState: STATE.EXPIRED,
    expectedRevision,
    expectedToken,
  });

  return immutableData({
    ...proposal,
    type: "resource-expiration-proposal",
    declaredElapsedMs,
    elapsedTimeVerified: false,
    timerCreated: false,
    runtimeTimeoutExecuted: false,
  });
}

/* =========================================================
 * 31. CLEANUP PLAN CONTRACTS
 * ========================================================= */

/**
 * Dependents must be closed before their dependencies.
 *
 * Cleanup plans never execute release handlers.
 */
export function createKernelResourceCleanupPlan({
  snapshot,
  resourceIds,
  expectedToken,
} = {}) {
  assertValid(validateKernelResourceSnapshot(snapshot));

  assertValid(validateKernelResourceRevisionToken(expectedToken, snapshot));

  const issues = [];

  if (
    !Array.isArray(resourceIds) ||
    resourceIds.length === 0 ||
    resourceIds.length > LIMITS.maximumCleanupResources
  ) {
    throw new KernelResourceError(
      createKernelResourceValidationResult([
        createKernelResourceIssue(
          CODE.INVALID_INPUT,
          "resourceIds",
          "Invalid cleanup resource collection.",
        ),
      ]),
    );
  }

  assertValid(
    validateData(resourceIds, LIMITS.maximumDescriptorBytes, "resourceIds"),
  );

  const selectedIds = new Set();
  const index = buildResourceIndex(snapshot.resources);
  const dependents = buildDependentIndex(snapshot.resources);

  for (const resourceId of resourceIds) {
    if (!isKernelResourceIdentifier(resourceId)) {
      addIssue(
        issues,
        CODE.INVALID_IDENTIFIER,
        "resourceIds",
        "Invalid cleanup resource identifier.",
      );
      continue;
    }

    if (selectedIds.has(resourceId)) {
      addIssue(
        issues,
        CODE.DUPLICATE_IDENTIFIER,
        resourceId,
        "Duplicate cleanup resource identifier.",
      );
    }

    selectedIds.add(resourceId);

    const resource = index.get(resourceId);

    if (!resource) {
      addIssue(
        issues,
        CODE.RESOURCE_NOT_FOUND,
        resourceId,
        "Cleanup resource does not exist.",
      );
    } else if (resource.state === STATE.CLOSED) {
      addIssue(
        issues,
        CODE.INVALID_STATE,
        resourceId,
        "Resource descriptor is already closed.",
      );
    }
  }

  for (const resourceId of selectedIds) {
    for (const dependentId of dependents.get(resourceId) ?? []) {
      const dependent = index.get(dependentId);

      if (dependent.state !== STATE.CLOSED && !selectedIds.has(dependentId)) {
        addIssue(
          issues,
          CODE.RESOURCE_IN_USE,
          resourceId,
          `Dependent resource is outside cleanup plan: ${dependentId}.`,
        );
      }
    }
  }

  assertValid(createKernelResourceValidationResult(issues));

  const graph = inspectDependencyGraph(snapshot.resources);

  const orderedIds = [...graph.orderedIds]
    .reverse()
    .filter((resourceId) => selectedIds.has(resourceId));

  const steps = orderedIds.map((resourceId, indexPosition) => {
    const resource = index.get(resourceId);

    const transitions =
      resource.state === STATE.PLANNED
        ? [STATE.CANCELLED, STATE.RELEASE_PLANNED, STATE.CLOSED]
        : resource.state === STATE.RELEASE_PLANNED
          ? [STATE.CLOSED]
          : [STATE.RELEASE_PLANNED, STATE.CLOSED];

    if (resource.revision > Number.MAX_SAFE_INTEGER - transitions.length) {
      throw new KernelResourceError(
        createKernelResourceValidationResult([
          createKernelResourceIssue(
            CODE.RESOURCE_LIMIT_EXCEEDED,
            resourceId,
            "Cleanup would exceed the resource revision limit.",
          ),
        ]),
      );
    }

    return {
      sequence: indexPosition + 1,
      resourceId,
      expectedRevision: resource.revision,
      currentState: resource.state,
      transitions,
      nativeReleaseRequired: false,
      executionEnabled: false,
    };
  });

  const transitionCount = steps.reduce(
    (total, step) => total + step.transitions.length,
    0,
  );

  if (snapshot.revision > Number.MAX_SAFE_INTEGER - transitionCount) {
    throw new KernelResourceError(
      createKernelResourceValidationResult([
        createKernelResourceIssue(
          CODE.RESOURCE_LIMIT_EXCEEDED,
          "snapshot.revision",
          "Cleanup would exceed the snapshot revision limit.",
        ),
      ]),
    );
  }

  return immutableData({
    type: "resource-cleanup-plan",
    snapshotId: snapshot.id,
    snapshotRevision: snapshot.revision,
    expectedToken,
    resourceIds: orderedIds,
    steps,
    transitionCount,
    status: "planned",
    atomicProposal: true,
    executionEnabled: false,
    cleanupEnabled: false,
    nativeResourcesReleased: false,
    workspaceMutated: false,
    committed: false,
  });
}

export function validateKernelResourceCleanupPlan(plan, snapshot) {
  const dataReport = validateData(
    plan,
    LIMITS.maximumSnapshotBytes * 3,
    "plan",
  );

  if (!dataReport.valid) {
    return dataReport;
  }

  try {
    const expected = createKernelResourceCleanupPlan({
      snapshot,
      resourceIds: plan.resourceIds,
      expectedToken: plan.expectedToken,
    });

    if (canonicalToken(plan) !== canonicalToken(expected)) {
      return createKernelResourceValidationResult([
        createKernelResourceIssue(
          CODE.INVALID_REQUEST,
          "plan",
          "Cleanup plan does not match its canonical proposal.",
        ),
      ]);
    }

    return createKernelResourceValidationResult([], {
      cleanupPlanValid: true,
      cleanupExecuted: false,
    });
  } catch (error) {
    if (error instanceof KernelResourceError) {
      return error.report;
    }

    return createKernelResourceValidationResult([
      createKernelResourceIssue(
        CODE.INVALID_REQUEST,
        "plan",
        "Unable to validate cleanup plan.",
      ),
    ]);
  }
}

/* =========================================================
 * 32. DETACHED CLEANUP SNAPSHOT PROPOSALS
 * ========================================================= */

/**
 * Produces a hypothetical snapshot only.
 *
 * No existing snapshot, store, session, worker or
 * native resource is mutated.
 */
export function createKernelResourceCleanupProposal({ snapshot, plan } = {}) {
  assertValid(validateKernelResourceCleanupPlan(plan, snapshot));

  let proposedSnapshot = immutableData(snapshot);

  for (const step of plan.steps) {
    for (const nextState of step.transitions) {
      const resource = getKernelResourceById(proposedSnapshot, step.resourceId);

      const proposal = createKernelResourceTransitionProposal({
        snapshot: proposedSnapshot,
        resourceId: step.resourceId,
        nextState,
        expectedRevision: resource.revision,
        expectedToken: createKernelResourceRevisionToken(proposedSnapshot),
      });

      proposedSnapshot = proposal.proposedSnapshot;
    }
  }

  return immutableData({
    type: "resource-cleanup-proposal",
    expectedToken: plan.expectedToken,
    proposedSnapshot,
    closedDescriptorIds: plan.resourceIds,
    structurallyValid: true,
    committed: false,
    cleanupExecuted: false,
    nativeResourcesReleased: false,
    executionEnabled: false,
  });
}

/* =========================================================
 * 33. CAPABILITY SELECTORS
 * ========================================================= */

export function isKernelResourceTypeSupported(type) {
  return isKernelResourceType(type);
}

export function isKernelResourceAllocationEnabled() {
  return false;
}

export function isKernelResourceReleaseEnabled() {
  return false;
}

export function isKernelResourceCleanupEnabled() {
  return false;
}

export function isKernelResourceExecutionEnabled() {
  return false;
}

export function isKernelResourceAllocatable() {
  return false;
}

export function isKernelResourceReleasable() {
  return false;
}

export function isKernelResourceTechnicalAcceptanceGranted() {
  return false;
}

export function getKernelResourceRestrictions() {
  return KERNEL_RESOURCE_RESTRICTIONS;
}

export function getKernelResourceLimits() {
  return KERNEL_RESOURCE_LIMITS;
}

export function getKernelResourceExecutionStatus() {
  return immutableData({
    mode: KERNEL_RESOURCE_MODE,
    descriptorManagementSupported: true,
    structuralValidationSupported: true,
    allocationEnabled: false,
    releaseEnabled: false,
    cleanupEnabled: false,
    executionEnabled: false,
    runtimeVerified: false,
    technicalAcceptanceGranted: false,
  });
}

/* =========================================================
 * 34. SAFE FACTORY WRAPPERS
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
    const issues =
      error instanceof KernelResourceError
        ? error.report.issues
        : [
            createKernelResourceIssue(
              CODE.INVALID_INPUT,
              "input",
              "Unable to create resource contract.",
            ),
          ];

    return immutableData({
      ok: false,
      value: null,
      issues,
      executionEnabled: false,
    });
  }
}

export function tryCreateKernelResourceContext(input) {
  return tryCreate(createKernelResourceContext, input);
}

export function tryCreateKernelResourceOwner(input) {
  return tryCreate(createKernelResourceOwner, input);
}

export function tryCreateKernelResourceDescriptor(input) {
  return tryCreate(createKernelResourceDescriptor, input);
}

export function tryCreateKernelResourceSnapshot(input) {
  return tryCreate(createKernelResourceSnapshot, input);
}

export function tryCreateKernelResourceRegistrationProposal(input) {
  return tryCreate(createKernelResourceRegistrationProposal, input);
}

export function tryCreateKernelResourceCleanupPlan(input) {
  return tryCreate(createKernelResourceCleanupPlan, input);
}

/* =========================================================
 * 35. UPSTREAM MODULE INSPECTION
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
});

const REQUIRED_KERNEL_TYPE_EXPORTS = Object.freeze([
  "isKernelIdentifier",
  "isKernelRevision",
  "validateKernelSerializableData",
  "validateKernelCoordinates",
]);

export function inspectKernelResourceDependencies() {
  const modules = Object.entries(UPSTREAM_MODULES).map(([name, module]) => ({
    name,
    imported: true,
    exportCount: Object.keys(module).length,
    exports: Object.keys(module).sort(compareIdentifiers),
    semanticCompatibilityVerified: false,
    runtimeVerified: false,
  }));

  const missingRequiredExports = REQUIRED_KERNEL_TYPE_EXPORTS.filter(
    (name) => typeof kernelTypes[name] !== "function",
  );

  return immutableData({
    modules,
    moduleCount: modules.length,
    requiredKernelTypeExports: REQUIRED_KERNEL_TYPE_EXPORTS,
    missingRequiredExports,
    requiredExportsAvailable: missingRequiredExports.length === 0,
    upstreamSemanticCompatibilityVerified: false,
    liveLifecycleVerified: false,
    liveRegistryVerified: false,
    liveCapabilitiesVerified: false,
    liveSessionVerified: false,
    integrationVerified: false,
    executionEnabled: false,
  });
}

export function validateKernelResourcesCompatibility() {
  const issues = [];
  const inspection = inspectKernelResourceDependencies();

  for (const name of inspection.missingRequiredExports) {
    addIssue(
      issues,
      CODE.INTEGRATION_UNVERIFIED,
      `kernelTypes.${name}`,
      "Required upstream function is unavailable.",
    );
  }

  if (
    kernelTypes.KERNEL_CONTRACT_VERSION !== KERNEL_RESOURCE_CONTRACT_VERSION
  ) {
    addIssue(
      issues,
      CODE.INTEGRATION_UNVERIFIED,
      "kernelTypes.KERNEL_CONTRACT_VERSION",
      "Kernel type contract version is incompatible.",
    );
  }

  if (
    canonicalToken(kernelTypes.KERNEL_TYPE_COORDINATES ?? null) !==
    canonicalToken(KERNEL_RESOURCE_COORDINATES)
  ) {
    addIssue(
      issues,
      CODE.INVALID_COORDINATES,
      "kernelTypes.KERNEL_TYPE_COORDINATES",
      "Kernel coordinate conventions are incompatible.",
    );
  }

  for (const [name, enabled] of Object.entries(KERNEL_RESOURCE_RESTRICTIONS)) {
    if (enabled !== false) {
      addIssue(
        issues,
        CODE.UNAUTHORIZED_CAPABILITY,
        `restrictions.${name}`,
        "Restricted resource capability is enabled.",
      );
    }
  }

  /**
   * Mandatory integration gate.
   *
   * Export presence alone does not verify semantic
   * compatibility with lifecycle, session or registry modules.
   */
  addIssue(
    issues,
    CODE.INTEGRATION_UNVERIFIED,
    "integration",
    "Upstream contracts require repository-level integration verification.",
  );

  return createKernelResourceValidationResult(issues, {
    requiredExportsAvailable: inspection.requiredExportsAvailable,
    integrationVerified: false,
    technicalAcceptanceGranted: false,
  });
}

/* =========================================================
 * 36. SELF-CHECK FIXTURES
 * ========================================================= */

function createSelfCheckFixture() {
  const context = createKernelResourceContext({
    kernelId: "kernel-1",
    workspaceId: "workspace-1",
    sessionId: "session-1",
    workspaceRevision: 1,
    lifecycleRevision: 1,
    registryRevision: 1,
    capabilityRevision: 1,
    sessionRevision: 1,
  });

  const owner = createKernelResourceOwner({
    id: "session-1",
    type: KERNEL_RESOURCE_OWNER_TYPE.SESSION,
    kernelId: context.kernelId,
    workspaceId: context.workspaceId,
    sessionId: context.sessionId,
  });

  const first = createKernelResourceDescriptor({
    sequence: 1,
    type: TYPE.GEOMETRY_DESCRIPTOR,
    scope: KERNEL_RESOURCE_SCOPE.SESSION,
    owner,
    context,
    label: "Geometry descriptor",
    budget: createKernelResourceBudget({
      estimatedBytes: 1024,
    }),
  });

  const second = createKernelResourceDescriptor({
    sequence: 2,
    type: TYPE.TOPOLOGY_DESCRIPTOR,
    scope: KERNEL_RESOURCE_SCOPE.SESSION,
    owner,
    context,
    label: "Topology descriptor",
    dependencies: [first.id],
    budget: createKernelResourceBudget({
      estimatedBytes: 2048,
    }),
  });

  const snapshot = createKernelResourceSnapshot({
    id: "resource-snapshot-1",
    context,
    resources: [second, first],
  });

  return {
    context,
    owner,
    first,
    second,
    snapshot,
    token: createKernelResourceRevisionToken(snapshot),
  };
}

/* =========================================================
 * 37. RESOURCE SELF-CHECKS
 * ========================================================= */

export function runKernelResourcesSelfChecks() {
  const checks = [];

  function check(id, description, callback) {
    try {
      const passed = callback() === true;

      checks.push({
        id,
        description,
        passed,
        error: passed ? null : "Assertion returned false.",
      });
    } catch (error) {
      checks.push({
        id,
        description,
        passed: false,
        error: String(error?.message ?? error),
      });
    }
  }

  function rejects(callback) {
    try {
      callback();
      return false;
    } catch (error) {
      return error instanceof KernelResourceError;
    }
  }

  let fixture;

  try {
    fixture = createSelfCheckFixture();
  } catch (error) {
    return immutableData({
      totalChecks: 1,
      passedChecks: 0,
      failedChecks: 1,
      passed: false,
      checks: [
        {
          id: "KR-000",
          description: "Create resource self-check fixture.",
          passed: false,
          error: String(error?.message ?? error),
        },
      ],
      executionEnabled: false,
      technicalAcceptanceGranted: false,
    });
  }

  const { context, owner, first, second, snapshot, token } = fixture;

  check(
    "KR-001",
    "Valid resource context.",
    () => validateKernelResourceContext(context).valid,
  );

  check(
    "KR-002",
    "Valid resource ownership.",
    () => validateKernelResourceOwner(owner).valid,
  );

  check(
    "KR-003",
    "Valid resource descriptor.",
    () => validateKernelResourceDescriptor(first).valid,
  );

  check(
    "KR-004",
    "Resource descriptors are immutable.",
    () =>
      Object.isFrozen(first) &&
      Object.isFrozen(first.owner) &&
      Object.isFrozen(first.dependencies),
  );

  check(
    "KR-005",
    "Deterministic resource identifiers.",
    () =>
      createKernelResourceIdentifier({
        ownerId: owner.id,
        type: first.type,
        sequence: first.sequence,
      }) === first.id,
  );

  check(
    "KR-006",
    "Reject unsupported resource types.",
    () => !isKernelResourceType("unknown-resource"),
  );

  check(
    "KR-007",
    "Reject native allocation activation.",
    () =>
      !validateKernelResourceDescriptor({
        ...first,
        allocated: true,
      }).valid,
  );

  check(
    "KR-008",
    "Reject native handle values.",
    () =>
      !validateKernelResourceDescriptor({
        ...first,
        nativeHandle: 123,
      }).valid,
  );

  check(
    "KR-009",
    "Reject runtime-only states.",
    () =>
      !validateKernelResourceDescriptor({
        ...first,
        state: "allocated",
      }).valid,
  );

  check(
    "KR-010",
    "Reject invalid coordinates.",
    () =>
      !validateKernelResourceDescriptor({
        ...first,
        coordinates: {
          ...KERNEL_RESOURCE_COORDINATES,
          upAxis: "Z",
        },
      }).valid,
  );

  check(
    "KR-011",
    "Reject duplicate identifiers.",
    () => !validateKernelResourceCollection([first, first]).valid,
  );

  check(
    "KR-012",
    "Reject self-dependencies.",
    () => !validateKernelResourceDependencies([first.id], first.id).valid,
  );

  check(
    "KR-013",
    "Reject duplicate dependencies.",
    () => !validateKernelResourceDependencies([first.id, first.id]).valid,
  );

  check(
    "KR-014",
    "Reject missing dependencies.",
    () => !validateKernelResourceCollection([second]).valid,
  );

  check(
    "KR-015",
    "Reject dependency cycles.",
    () =>
      !validateKernelResourceCollection([
        {
          ...first,
          dependencies: [second.id],
        },
        second,
      ]).valid,
  );

  check(
    "KR-016",
    "Valid dependency graph.",
    () => validateKernelResourceDependencyGraph(snapshot.resources).valid,
  );

  check(
    "KR-017",
    "Valid resource snapshot.",
    () => validateKernelResourceSnapshot(snapshot).valid,
  );

  check(
    "KR-018",
    "Deterministic snapshot ordering.",
    () =>
      getKernelResourceIds(snapshot).join(",") ===
      [...getKernelResourceIds(snapshot)].sort(compareIdentifiers).join(","),
  );

  check(
    "KR-019",
    "Valid snapshot revision token.",
    () => validateKernelResourceRevisionToken(token, snapshot).valid,
  );

  check(
    "KR-020",
    "Reject stale snapshot revision.",
    () =>
      !validateKernelResourceRevisionToken(token, {
        ...snapshot,
        revision: snapshot.revision + 1,
      }).valid,
  );

  check(
    "KR-021",
    "Reject stale context revision.",
    () =>
      !validateKernelResourceContextCompatibility(context, {
        ...context,
        sessionRevision: context.sessionRevision + 1,
      }).valid,
  );

  check("KR-022", "Reject cross-session dependencies.", () => {
    const otherContext = createKernelResourceContext({
      ...context,
      sessionId: "session-2",
    });

    const otherOwner = createKernelResourceOwner({
      ...owner,
      id: "session-2",
      sessionId: "session-2",
    });

    const foreign = createKernelResourceDescriptor({
      sequence: 1,
      type: TYPE.TOPOLOGY_DESCRIPTOR,
      scope: KERNEL_RESOURCE_SCOPE.SESSION,
      owner: otherOwner,
      context: otherContext,
      dependencies: [first.id],
    });

    return !validateKernelResourceCollection([first, foreign]).valid;
  });

  check("KR-023", "Reject oversized resource budgets.", () =>
    rejects(() =>
      createKernelResourceBudget({
        estimatedBytes: LIMITS.maximumEstimatedResourceBytes + 1,
      }),
    ),
  );

  check(
    "KR-024",
    "Reject actual allocated bytes.",
    () =>
      !validateKernelResourceBudget({
        ...first.budget,
        allocatedBytes: 1,
      }).valid,
  );

  check(
    "KR-025",
    "Reject unsupported transitions.",
    () => !canTransitionKernelResource(STATE.PLANNED, STATE.CLOSED),
  );

  check("KR-026", "Valid detached state transition.", () => {
    const next = createKernelResourceTransition(
      first,
      STATE.DECLARED,
      first.revision,
    );

    return (
      next.state === STATE.DECLARED &&
      next.revision === first.revision + 1 &&
      first.state === STATE.PLANNED
    );
  });

  check("KR-027", "Reject stale resource revision.", () =>
    rejects(() =>
      createKernelResourceTransition(first, STATE.DECLARED, first.revision + 1),
    ),
  );

  check("KR-028", "Reject duplicate registration.", () =>
    rejects(() =>
      createKernelResourceRegistrationProposal({
        snapshot,
        resource: first,
        expectedToken: token,
      }),
    ),
  );

  check("KR-029", "Create detached registration proposal.", () => {
    const resource = createKernelResourceDescriptor({
      sequence: 3,
      type: TYPE.FEATURE_DESCRIPTOR,
      scope: KERNEL_RESOURCE_SCOPE.SESSION,
      owner,
      context,
    });

    const proposal = createKernelResourceRegistrationProposal({
      snapshot,
      resource,
      expectedToken: token,
    });

    return (
      proposal.proposedSnapshot.resources.length === 3 &&
      snapshot.resources.length === 2 &&
      proposal.committed === false &&
      proposal.allocated === false
    );
  });

  check("KR-030", "Reject cleanup of referenced resource.", () =>
    rejects(() =>
      createKernelResourceCleanupPlan({
        snapshot,
        resourceIds: [first.id],
        expectedToken: token,
      }),
    ),
  );

  check("KR-031", "Cleanup order is dependent-first.", () => {
    const plan = createKernelResourceCleanupPlan({
      snapshot,
      resourceIds: [first.id, second.id],
      expectedToken: token,
    });

    return (
      plan.resourceIds[0] === second.id &&
      plan.resourceIds[1] === first.id &&
      plan.executionEnabled === false
    );
  });

  check("KR-032", "Valid cleanup plan contract.", () => {
    const plan = createKernelResourceCleanupPlan({
      snapshot,
      resourceIds: [first.id, second.id],
      expectedToken: token,
    });

    return validateKernelResourceCleanupPlan(plan, snapshot).valid;
  });

  check("KR-033", "Cleanup proposal does not mutate source.", () => {
    const plan = createKernelResourceCleanupPlan({
      snapshot,
      resourceIds: [first.id, second.id],
      expectedToken: token,
    });

    const proposal = createKernelResourceCleanupProposal({
      snapshot,
      plan,
    });

    return (
      proposal.proposedSnapshot.resources.every(
        (resource) => resource.state === STATE.CLOSED,
      ) &&
      snapshot.resources.every(
        (resource) => resource.state === STATE.PLANNED,
      ) &&
      proposal.nativeResourcesReleased === false &&
      proposal.committed === false
    );
  });

  check("KR-034", "Resource statistics are descriptor-only.", () => {
    const statistics = getKernelResourceStatistics(snapshot);

    return (
      statistics.totalResources === 2 &&
      statistics.estimatedBytes === 3072 &&
      statistics.allocatedBytes === 0 &&
      statistics.runtimeMeasured === false
    );
  });

  check(
    "KR-035",
    "Reject non-serializable metadata.",
    () =>
      !validateKernelResourceDescriptor({
        ...first,
        metadata: {
          callback: () => {},
        },
      }).valid,
  );

  check(
    "KR-036",
    "Reject runtime timeout activation.",
    () =>
      !validateKernelResourceTimeout({
        ...first.timeout,
        timerCreated: true,
      }).valid,
  );

  check("KR-037", "Reject excessive timeout.", () =>
    rejects(() =>
      createKernelResourceTimeout({
        timeoutMs: LIMITS.maximumTimeoutMs + 1,
      }),
    ),
  );

  check(
    "KR-038",
    "Reject unauthorized context activation.",
    () =>
      !validateKernelResourceContext({
        ...context,
        authorizationVerified: true,
      }).valid,
  );

  check("KR-039", "Allocation intent remains blocked.", () => {
    const declared = createKernelResourceTransition(
      first,
      STATE.DECLARED,
      first.revision,
    );

    const validated = createKernelResourceTransition(
      declared,
      STATE.VALIDATED,
      declared.revision,
    );

    const allocationSnapshot = createKernelResourceSnapshot({
      id: "allocation-snapshot-1",
      context,
      resources: [validated],
    });

    const request = createKernelResourceAllocationRequest({
      id: "allocation-request-1",
      resourceId: validated.id,
      snapshot: allocationSnapshot,
      expectedToken: createKernelResourceRevisionToken(allocationSnapshot),
    });

    const result = createBlockedKernelResourceAllocationResult(
      request,
      allocationSnapshot,
    );

    return (
      request.status === "blocked" &&
      result.allocated === false &&
      result.nativeHandle === null &&
      result.executed === false
    );
  });

  check("KR-040", "All restricted capabilities remain disabled.", () =>
    Object.values(KERNEL_RESOURCE_RESTRICTIONS).every(
      (value) => value === false,
    ),
  );

  check(
    "KR-041",
    "Read-only resource selectors.",
    () =>
      Object.isFrozen(getKernelResourceById(snapshot, first.id)) &&
      Object.isFrozen(getKernelResourcesBySession(snapshot, context.sessionId)),
  );

  check(
    "KR-042",
    "Reject resource ownership mismatch.",
    () =>
      !validateKernelResourceOwnershipCompatibility(
        owner,
        {
          ...context,
          sessionId: "session-2",
        },
        KERNEL_RESOURCE_SCOPE.SESSION,
      ).valid,
  );

  check(
    "KR-043",
    "Reject snapshot execution activation.",
    () =>
      !validateKernelResourceSnapshot({
        ...snapshot,
        executionEnabled: true,
      }).valid,
  );

  check(
    "KR-044",
    "Technical acceptance remains blocked.",
    () =>
      !isKernelResourceTechnicalAcceptanceGranted() &&
      !validateKernelResourcesCompatibility().valid,
  );

  const passedChecks = checks.filter((item) => item.passed).length;

  return immutableData({
    totalChecks: checks.length,
    passedChecks,
    failedChecks: checks.length - passedChecks,
    passed: passedChecks === checks.length,
    checks,
    mode: KERNEL_RESOURCE_MODE,
    executionEnabled: false,
    nativeResourcesAllocated: false,
    runtimeVerified: false,
    technicalAcceptanceGranted: false,
  });
}

/* =========================================================
 * 38. INTEGRATION DIAGNOSTICS
 * ========================================================= */

export function createKernelResourcesDiagnostics({
  includeSelfChecks = false,
} = {}) {
  return immutableData({
    module: "kernelResources",
    version: KERNEL_RESOURCES_VERSION,
    phase: KERNEL_RESOURCES_PHASE,
    contractVersion: KERNEL_RESOURCE_CONTRACT_VERSION,
    mode: KERNEL_RESOURCE_MODE,

    coordinates: KERNEL_RESOURCE_COORDINATES,

    limits: KERNEL_RESOURCE_LIMITS,

    resourceTypes: Object.values(TYPE),

    resourceCategories: Object.values(CATEGORY),

    resourceStates: Object.values(STATE),

    runtimeStatesSupported: false,

    restrictions: KERNEL_RESOURCE_RESTRICTIONS,

    dependencies: inspectKernelResourceDependencies(),

    compatibility: validateKernelResourcesCompatibility(),

    selfChecks: includeSelfChecks ? runKernelResourcesSelfChecks() : null,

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
      resourceDescriptorsImplemented: true,
      ownershipContractsImplemented: true,
      resourceBudgetsImplemented: true,
      dependencyGraphImplemented: true,
      revisionProtectionImplemented: true,
      snapshotContractsImplemented: true,
      registrationProposalsImplemented: true,
      cleanupPlanningImplemented: true,
      cancellationContractsImplemented: true,
      timeoutContractsImplemented: true,
      nativeAllocationImplemented: false,
      nativeReleaseImplemented: false,
      runtimeCleanupImplemented: false,
      upstreamIntegrationVerified: false,
    },

    assumptions: [
      "Resource limits are provisional descriptor-level limits.",
      "Lifecycle, registry, capability and session revisions are caller-supplied declarations.",
      "Revision tokens provide content comparison, not authentication.",
      "Snapshots are isolated to one exact resource context.",
      "Closed resource descriptors are retained as tombstones.",
      "Cross-session resource dependencies are prohibited.",
      "Runtime resource ownership and memory usage are unverified.",
      "Static module imports require successful repository-level resolution.",
    ],

    executionEnabled: false,
    nativeResourcesAllocated: false,
    runtimeVerified: false,
    workspaceMutated: false,
    technicalAcceptanceGranted: false,
  });
}

export function getKernelResourcesFailedChecks(
  report = runKernelResourcesSelfChecks(),
) {
  return immutableData(
    (report.checks ?? []).filter((check) => check.passed !== true),
  );
}

export function serializeKernelResourcesReport(report) {
  return JSON.stringify(report, null, 2);
}

export function printKernelResourcesReport(
  report = createKernelResourcesDiagnostics(),
) {
  console.info(serializeKernelResourcesReport(report));

  return report;
}

/* =========================================================
 * 39. CENTRALIZED RESOURCE SERVICE
 * ========================================================= */

export const KERNEL_RESOURCES = deepFreeze({
  version: KERNEL_RESOURCES_VERSION,
  phase: KERNEL_RESOURCES_PHASE,
  contractVersion: KERNEL_RESOURCE_CONTRACT_VERSION,
  mode: KERNEL_RESOURCE_MODE,
  coordinates: KERNEL_RESOURCE_COORDINATES,
  limits: KERNEL_RESOURCE_LIMITS,
  types: KERNEL_RESOURCE_TYPE,
  categories: KERNEL_RESOURCE_CATEGORY,
  ownerTypes: KERNEL_RESOURCE_OWNER_TYPE,
  scopes: KERNEL_RESOURCE_SCOPE,
  states: KERNEL_RESOURCE_STATE,
  runtimeStates: KERNEL_RESOURCE_RUNTIME_STATE,
  definitions: KERNEL_RESOURCE_DEFINITIONS,
  transitions: KERNEL_RESOURCE_TRANSITIONS,
  validationCodes: KERNEL_RESOURCE_VALIDATION_CODE,
  restrictions: KERNEL_RESOURCE_RESTRICTIONS,
});

export const kernelResourcesService = Object.freeze({
  version: KERNEL_RESOURCES_VERSION,
  phase: KERNEL_RESOURCES_PHASE,
  mode: KERNEL_RESOURCE_MODE,

  createIdentifier: createKernelResourceIdentifier,

  createContext: createKernelResourceContext,
  validateContext: validateKernelResourceContext,
  validateContextCompatibility: validateKernelResourceContextCompatibility,

  createOwner: createKernelResourceOwner,
  validateOwner: validateKernelResourceOwner,
  validateOwnership: validateKernelResourceOwnershipCompatibility,

  createBudget: createKernelResourceBudget,
  validateBudget: validateKernelResourceBudget,

  createTimeout: createKernelResourceTimeout,
  validateTimeout: validateKernelResourceTimeout,

  createDescriptor: createKernelResourceDescriptor,
  validateDescriptor: validateKernelResourceDescriptor,

  validateDependencies: validateKernelResourceDependencies,
  validateDependencyGraph: validateKernelResourceDependencyGraph,

  validateCollection: validateKernelResourceCollection,

  createSnapshot: createKernelResourceSnapshot,
  validateSnapshot: validateKernelResourceSnapshot,

  createRevisionToken: createKernelResourceRevisionToken,
  validateRevisionToken: validateKernelResourceRevisionToken,

  createRegistrationProposal: createKernelResourceRegistrationProposal,

  createTransition: createKernelResourceTransition,
  validateTransition: validateKernelResourceTransition,
  createTransitionProposal: createKernelResourceTransitionProposal,

  createAllocationRequest: createKernelResourceAllocationRequest,
  validateAllocationRequest: validateKernelResourceAllocationRequest,
  createBlockedAllocationResult: createBlockedKernelResourceAllocationResult,

  createCancellationProposal: createKernelResourceCancellationProposal,
  createExpirationProposal: createKernelResourceExpirationProposal,

  createCleanupPlan: createKernelResourceCleanupPlan,
  validateCleanupPlan: validateKernelResourceCleanupPlan,
  createCleanupProposal: createKernelResourceCleanupProposal,

  getDefinition: getKernelResourceDefinition,
  getTypes: getKernelResourceTypes,
  getById: getKernelResourceById,
  getIds: getKernelResourceIds,
  getByType: getKernelResourcesByType,
  getByState: getKernelResourcesByState,
  getByOwner: getKernelResourcesByOwner,
  getBySession: getKernelResourcesBySession,
  getDependents: getKernelResourceDependents,
  getStatistics: getKernelResourceStatistics,

  getLimits: getKernelResourceLimits,
  getRestrictions: getKernelResourceRestrictions,
  getExecutionStatus: getKernelResourceExecutionStatus,

  isAllocationEnabled: isKernelResourceAllocationEnabled,
  isReleaseEnabled: isKernelResourceReleaseEnabled,
  isCleanupEnabled: isKernelResourceCleanupEnabled,
  isExecutionEnabled: isKernelResourceExecutionEnabled,

  inspectDependencies: inspectKernelResourceDependencies,
  validateCompatibility: validateKernelResourcesCompatibility,
  createDiagnostics: createKernelResourcesDiagnostics,
  runSelfChecks: runKernelResourcesSelfChecks,
});

export default kernelResourcesService;

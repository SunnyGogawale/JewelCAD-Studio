import * as cadKernelConfig from "../config/cadKernelConfig.js";
import * as cadKernelConstants from "../constants/cadKernelConstants.js";
import * as cadKernelUtils from "../utils/cadKernelUtils.js";

import * as kernelTypes from "./kernelTypes.js";
import * as kernelValidation from "./kernelValidation.js";
import * as kernelRegistry from "./kernelRegistry.js";
import * as kernelCapabilities from "./kernelCapabilities.js";

import {
  KERNEL_LIFECYCLE_STATE,
  KERNEL_LIFECYCLE_COORDINATES,
  KERNEL_LIFECYCLE_RESTRICTIONS,
  KERNEL_LIFECYCLE_ACCEPTANCE_GATES,
  KERNEL_LIFECYCLE_RESOURCE_TYPE,
  createKernelLifecycleIdentifier,
  createKernelLifecycleSignature,
  createKernelLifecycleSnapshot,
  createKernelLifecycleReference,
  createKernelLifecycleRevisionToken,
  validateKernelLifecycleRevisionToken,
  validateKernelLifecycleReferenceRevision,
  validateKernelLifecycleSnapshot,
  validateKernelLifecycleData,
  validateKernelLifecycleCapabilityCompatibility,
  inspectKernelLifecycleReadiness,
  isKernelLifecycleIdentifier,
  isKernelLifecycleRevision,
  isKernelLifecycleTimestamp,
  validateKernelLifecycleCompatibility,
} from "./kernelLifecycle.js";

/* =========================================================
 * JewelCAD Studio
 * Phase 6 — Step 6.1.9
 * CAD Kernel Session Management
 *
 * Contract-only implementation.
 *
 * No runtime sessions.
 * No OpenCascade initialization.
 * No WASM compilation or instantiation.
 * No workers or native handles.
 * No CAD execution or workspace mutation.
 * ========================================================= */

/* =========================================================
 * Version and implementation metadata
 * ========================================================= */

export const KERNEL_SESSION_VERSION = "1.0.0";

export const KERNEL_SESSION_PHASE = "6.1.9";

export const KERNEL_SESSION_CONTRACT_VERSION = 1;

export const KERNEL_SESSION_MODE = "contract-only";

export const KERNEL_SESSION_EXECUTION_ENABLED = false;

export const KERNEL_SESSION_CREATION_ENABLED = false;

export const KERNEL_SESSION_ACTIVATION_ENABLED = false;

export const KERNEL_SESSION_CLOSURE_ENABLED = false;

export const KERNEL_SESSION_PERSISTENCE_ENABLED = false;

export const KERNEL_SESSION_RUNTIME_VERIFIED = false;

export const KERNEL_SESSION_TECHNICAL_ACCEPTANCE = false;

export function createKernelSessionIssue(code, path, message) {
  return Object.freeze({
    code,
    path,
    message,
    severity: "error",
  });
}

const createIssue = createKernelSessionIssue;

export class KernelSessionError extends Error {
  constructor(message, report) {
    super(message);

    this.name = "KernelSessionError";
    this.report = report;
    this.issues = report?.issues ?? [];
  }
}

/* =========================================================
 * Internal immutable utilities
 * ========================================================= */

function deepFreeze(value) {
  if (value === null || typeof value !== "object" || Object.isFrozen(value)) {
    return value;
  }

  Object.values(value).forEach(deepFreeze);

  return Object.freeze(value);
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

function hasExactKeys(value, keys) {
  return (
    isPlainObject(value) &&
    Object.keys(value).length === keys.length &&
    keys.every((key) => hasOwn(value, key))
  );
}

function equalData(first, second) {
  return (
    createKernelLifecycleSignature(first) ===
    createKernelLifecycleSignature(second)
  );
}

function cloneData(value) {
  const report = validateKernelLifecycleData(value);

  if (!report.valid) {
    throw new KernelSessionError("Invalid serializable session data.", report);
  }

  return JSON.parse(JSON.stringify(value));
}

function immutableCopy(value) {
  return deepFreeze(cloneData(value));
}

function incrementRevision(value) {
  if (!isKernelLifecycleRevision(value) || value >= Number.MAX_SAFE_INTEGER) {
    throw new KernelSessionError(
      "Session revision capacity exceeded.",
      createReport([
        createIssue(
          "INVALID_REVISION",
          "revision",
          "Revision cannot be incremented.",
        ),
      ]),
    );
  }

  return value + 1;
}

/* =========================================================
 * Coordinate contracts
 * ========================================================= */

export const KERNEL_SESSION_COORDINATES = immutableCopy(
  KERNEL_LIFECYCLE_COORDINATES,
);

/* =========================================================
 * Session states
 *
 * Runtime-active and execution-authorized states are
 * reserved for future phases and cannot be entered.
 * ========================================================= */

export const KERNEL_SESSION_STATE = deepFreeze({
  PLANNED: "planned",

  DECLARED: "declared",

  STRUCTURALLY_VALIDATED: "structurally-validated",

  SUSPENSION_PLANNED: "suspension-planned",

  RESUMPTION_PLANNED: "resumption-planned",

  CLOSURE_PLANNED: "closure-planned",

  CONTRACT_CLOSED: "contract-closed",

  CANCELLED: "cancelled",

  TIMED_OUT: "timed-out",

  FAILED: "failed",

  RUNTIME_ACTIVE: "runtime-active",

  RUNTIME_SUSPENDED: "runtime-suspended",

  RUNTIME_CLOSED: "runtime-closed",

  EXECUTION_AUTHORIZED: "execution-authorized",
});

const STATE = KERNEL_SESSION_STATE;

export const KERNEL_SESSION_CONTRACT_STATES = deepFreeze([
  STATE.PLANNED,

  STATE.DECLARED,

  STATE.STRUCTURALLY_VALIDATED,

  STATE.SUSPENSION_PLANNED,

  STATE.RESUMPTION_PLANNED,

  STATE.CLOSURE_PLANNED,

  STATE.CONTRACT_CLOSED,

  STATE.CANCELLED,

  STATE.TIMED_OUT,

  STATE.FAILED,
]);

export const KERNEL_SESSION_RUNTIME_STATES = deepFreeze([
  STATE.RUNTIME_ACTIVE,

  STATE.RUNTIME_SUSPENDED,

  STATE.RUNTIME_CLOSED,

  STATE.EXECUTION_AUTHORIZED,
]);

export const KERNEL_SESSION_TERMINAL_STATES = deepFreeze([
  STATE.CONTRACT_CLOSED,

  STATE.CANCELLED,

  STATE.TIMED_OUT,

  STATE.FAILED,
]);

/* =========================================================
 * Session operations
 * ========================================================= */

export const KERNEL_SESSION_OPERATION = deepFreeze({
  DECLARE: "declare",

  VALIDATE: "validate",

  PLAN_SUSPENSION: "plan-suspension",

  PLAN_RESUMPTION: "plan-resumption",

  PLAN_CLOSURE: "plan-closure",

  CLOSE_CONTRACT: "close-contract",

  CANCEL: "cancel",

  TIMEOUT: "timeout",

  FAIL: "fail",
});

const OPERATION = KERNEL_SESSION_OPERATION;

/* =========================================================
 * Session readiness
 * ========================================================= */

export const KERNEL_SESSION_READINESS = deepFreeze({
  PLANNED: "planned",

  DECLARED: "declared",

  STRUCTURALLY_VALIDATED: "structurally-validated",

  INACTIVE: "inactive",

  RUNTIME_ACTIVE: "runtime-active",

  RUNTIME_VERIFIED: "runtime-verified",

  EXECUTION_AUTHORIZED: "execution-authorized",
});

/* =========================================================
 * Session ownership
 * ========================================================= */

export const KERNEL_SESSION_OWNER_TYPE = deepFreeze({
  USER: "user",

  APPLICATION: "application",

  SYSTEM: "system",
});

export const KERNEL_SESSION_ISOLATION_MODE = deepFreeze({
  EXCLUSIVE_WORKSPACE: "exclusive-workspace",
});

export const KERNEL_SESSION_RESOURCE_STATUS = deepFreeze({
  NOT_ALLOCATED: "not-allocated",

  PLANNED: "planned",
});

export const KERNEL_SESSION_RESULT_STATUS = deepFreeze({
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

export const KERNEL_SESSION_VALIDATION_CODE = deepFreeze({
  OK: "OK",

  INVALID_DATA: "INVALID_DATA",

  INVALID_IDENTIFIER: "INVALID_IDENTIFIER",

  INVALID_REVISION: "INVALID_REVISION",

  INVALID_STATE: "INVALID_STATE",

  INVALID_TRANSITION: "INVALID_TRANSITION",

  INVALID_SESSION: "INVALID_SESSION",

  INVALID_COLLECTION: "INVALID_COLLECTION",

  INVALID_OWNER: "INVALID_OWNER",

  INVALID_WORKSPACE: "INVALID_WORKSPACE",

  INVALID_RESOURCE: "INVALID_RESOURCE",

  INVALID_REQUEST: "INVALID_REQUEST",

  INVALID_TIMESTAMP: "INVALID_TIMESTAMP",

  INVALID_TIMEOUT: "INVALID_TIMEOUT",

  INVALID_COORDINATES: "INVALID_COORDINATES",

  INVALID_CAPABILITY: "INVALID_CAPABILITY",

  DUPLICATE_SESSION: "DUPLICATE_SESSION",

  DUPLICATE_REQUEST: "DUPLICATE_REQUEST",

  DUPLICATE_RESOURCE: "DUPLICATE_RESOURCE",

  DUPLICATE_IDENTIFIER: "DUPLICATE_IDENTIFIER",

  SESSION_NOT_FOUND: "SESSION_NOT_FOUND",

  SESSION_CLOSED: "SESSION_CLOSED",

  SESSION_CANCELLED: "SESSION_CANCELLED",

  SESSION_TIMED_OUT: "SESSION_TIMED_OUT",

  STALE_SESSION: "STALE_SESSION",

  STALE_COLLECTION: "STALE_COLLECTION",

  STALE_LIFECYCLE: "STALE_LIFECYCLE",

  STALE_REGISTRY: "STALE_REGISTRY",

  STALE_CAPABILITIES: "STALE_CAPABILITIES",

  STALE_WORKSPACE: "STALE_WORKSPACE",

  OWNER_MISMATCH: "OWNER_MISMATCH",

  WORKSPACE_MISMATCH: "WORKSPACE_MISMATCH",

  CONCURRENT_REQUEST: "CONCURRENT_REQUEST",

  ISOLATION_CONFLICT: "ISOLATION_CONFLICT",

  LIFECYCLE_NOT_READY: "LIFECYCLE_NOT_READY",

  CAPABILITY_UNAVAILABLE: "CAPABILITY_UNAVAILABLE",

  RESOURCE_LIMIT_EXCEEDED: "RESOURCE_LIMIT_EXCEEDED",

  RESOURCE_OWNERSHIP_FORBIDDEN: "RESOURCE_OWNERSHIP_FORBIDDEN",

  RUNTIME_STATE_FORBIDDEN: "RUNTIME_STATE_FORBIDDEN",

  EXECUTION_FORBIDDEN: "EXECUTION_FORBIDDEN",

  UNAUTHORIZED_ACTIVATION: "UNAUTHORIZED_ACTIVATION",

  UPSTREAM_UNVERIFIED: "UPSTREAM_UNVERIFIED",
});

const CODE = KERNEL_SESSION_VALIDATION_CODE;

/* =========================================================
 * Defensive limits
 *
 * Local provisional limits, pending reconciliation
 * with the actual upstream configuration.
 * ========================================================= */

export const KERNEL_SESSION_LIMITS = deepFreeze({
  maximumSessions: 32,

  maximumOpenSessions: 8,

  maximumSessionsPerWorkspace: 1,

  maximumConcurrentRequestsPerSession: 1,

  maximumResourcesPerSession: 16,

  maximumRequiredCapabilities: 64,

  maximumConsumedRequestIds: 100,

  maximumIdentifierLength: 128,

  maximumReasonLength: 256,

  minimumTimeoutMs: 100,

  maximumTimeoutMs: 120000,

  defaultTimeoutMs: 30000,

  maximumIssues: 250,
});

const LIMITS = KERNEL_SESSION_LIMITS;

/* =========================================================
 * Restricted capabilities
 * ========================================================= */

export const KERNEL_SESSION_RESTRICTIONS = deepFreeze({
  ...KERNEL_LIFECYCLE_RESTRICTIONS,

  runtimeSessionCreation: false,

  runtimeSessionActivation: false,

  runtimeSessionSuspension: false,

  runtimeSessionResumption: false,

  runtimeSessionClosure: false,

  runtimeSessionOwnership: false,

  runtimeSessionIsolation: false,

  runtimeSessionCancellation: false,

  sessionPersistence: false,

  sessionCommit: false,

  sessionCollectionMutation: false,

  workspaceAssociationMutation: false,

  workspaceMutation: false,

  exactCadModeling: false,

  geometryGeneration: false,

  topologyGeneration: false,

  manufacturingValidation: false,

  geometryExport: false,

  projectPersistence: false,

  backendIntegration: false,
});

export const KERNEL_SESSION_ACCEPTANCE_GATES = deepFreeze({
  ...KERNEL_LIFECYCLE_ACCEPTANCE_GATES,

  deferredPhaseThreeSteps: 5,

  phaseFourTechnicallyAccepted: false,

  phaseFiveTechnicallyAccepted: false,

  phaseSixTechnicallyAccepted: false,

  sessionIntegrationVerified: false,

  sessionRuntimeVerified: false,

  runtimeIsolationVerified: false,

  executionAuthorized: false,
});

/* =========================================================
 * Allowed transitions
 * ========================================================= */

export const KERNEL_SESSION_TRANSITIONS = deepFreeze({
  [STATE.PLANNED]: {
    [OPERATION.DECLARE]: STATE.DECLARED,

    [OPERATION.CANCEL]: STATE.CANCELLED,

    [OPERATION.TIMEOUT]: STATE.TIMED_OUT,

    [OPERATION.FAIL]: STATE.FAILED,

    [OPERATION.PLAN_CLOSURE]: STATE.CLOSURE_PLANNED,
  },

  [STATE.DECLARED]: {
    [OPERATION.VALIDATE]: STATE.STRUCTURALLY_VALIDATED,

    [OPERATION.CANCEL]: STATE.CANCELLED,

    [OPERATION.TIMEOUT]: STATE.TIMED_OUT,

    [OPERATION.FAIL]: STATE.FAILED,

    [OPERATION.PLAN_CLOSURE]: STATE.CLOSURE_PLANNED,
  },

  [STATE.STRUCTURALLY_VALIDATED]: {
    [OPERATION.PLAN_SUSPENSION]: STATE.SUSPENSION_PLANNED,

    [OPERATION.PLAN_CLOSURE]: STATE.CLOSURE_PLANNED,

    [OPERATION.CANCEL]: STATE.CANCELLED,

    [OPERATION.TIMEOUT]: STATE.TIMED_OUT,

    [OPERATION.FAIL]: STATE.FAILED,
  },

  [STATE.SUSPENSION_PLANNED]: {
    [OPERATION.PLAN_RESUMPTION]: STATE.RESUMPTION_PLANNED,

    [OPERATION.PLAN_CLOSURE]: STATE.CLOSURE_PLANNED,

    [OPERATION.CANCEL]: STATE.CANCELLED,

    [OPERATION.TIMEOUT]: STATE.TIMED_OUT,

    [OPERATION.FAIL]: STATE.FAILED,
  },

  [STATE.RESUMPTION_PLANNED]: {
    [OPERATION.VALIDATE]: STATE.STRUCTURALLY_VALIDATED,

    [OPERATION.PLAN_CLOSURE]: STATE.CLOSURE_PLANNED,

    [OPERATION.CANCEL]: STATE.CANCELLED,

    [OPERATION.TIMEOUT]: STATE.TIMED_OUT,

    [OPERATION.FAIL]: STATE.FAILED,
  },

  [STATE.CLOSURE_PLANNED]: {
    [OPERATION.CLOSE_CONTRACT]: STATE.CONTRACT_CLOSED,

    [OPERATION.CANCEL]: STATE.CANCELLED,

    [OPERATION.TIMEOUT]: STATE.TIMED_OUT,

    [OPERATION.FAIL]: STATE.FAILED,
  },
});

/* =========================================================
 * Validation reports and errors
 * ======================================================= */

function createReport(issues = [], details = {}) {
  return deepFreeze({
    ...details,

    version: KERNEL_SESSION_VERSION,

    contractVersion: KERNEL_SESSION_CONTRACT_VERSION,

    valid: issues.length === 0,

    code: issues[0]?.code ?? CODE.OK,

    issueCount: issues.length,

    issues: issues.slice(0, LIMITS.maximumIssues),

    issuesTruncated: issues.length > LIMITS.maximumIssues,

    mode: KERNEL_SESSION_MODE,

    runtimeSessionCreated: false,

    runtimeSessionActive: false,

    runtimeVerified: false,

    executionAuthorized: false,

    executionEnabled: false,

    workspaceMutated: false,

    collectionMutated: false,

    nativeResourcesAllocated: false,

    persistenceEnabled: false,

    technicalAcceptancePassed: false,
  });
}

function requireValid(report, message) {
  if (!report.valid) {
    throw new KernelSessionError(message, report);
  }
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
        error instanceof KernelSessionError
          ? error.issues
          : [
              createIssue(
                CODE.INVALID_DATA,
                "input",
                "Session contract creation failed.",
              ),
            ],

      executionEnabled: false,
    });
  }
}

/* =========================================================
 * Shared validation helpers
 * ========================================================= */

export function validateKernelSessionData(value) {
  const report = validateKernelLifecycleData(value);

  return createReport(report.issues, {
    complete: report.complete,

    visitedNodes: report.visitedNodes,

    estimatedBytes: report.estimatedBytes,

    maximumBytes: report.maximumBytes,
  });
}

export function isKernelSessionIdentifier(value) {
  return isKernelLifecycleIdentifier(value);
}

export function isKernelSessionRevision(value) {
  return isKernelLifecycleRevision(value);
}

export function isKernelSessionState(value) {
  return Object.values(STATE).includes(value);
}

export function isKernelSessionContractState(value) {
  return KERNEL_SESSION_CONTRACT_STATES.includes(value);
}

export function isKernelSessionTerminalState(value) {
  return KERNEL_SESSION_TERMINAL_STATES.includes(value);
}

export function isKernelSessionRuntimeState(value) {
  return KERNEL_SESSION_RUNTIME_STATES.includes(value);
}

export function isKernelSessionOperation(value) {
  return Object.values(OPERATION).includes(value);
}

export function isKernelSessionTimeout(value) {
  return (
    Number.isSafeInteger(value) &&
    value >= LIMITS.minimumTimeoutMs &&
    value <= LIMITS.maximumTimeoutMs
  );
}

function validateIdentifiers(values, maximum, path) {
  const report = validateKernelSessionData(values);

  if (!report.valid) {
    return report.issues;
  }

  if (!Array.isArray(values) || values.length > maximum) {
    return [
      createIssue(
        CODE.RESOURCE_LIMIT_EXCEEDED,
        path,
        "Invalid identifier collection.",
      ),
    ];
  }

  const issues = [];

  const identifiers = new Set();

  values.forEach((id, index) => {
    if (!isKernelSessionIdentifier(id)) {
      issues.push(
        createIssue(
          CODE.INVALID_IDENTIFIER,
          `${path}[${index}]`,
          "Invalid identifier.",
        ),
      );
    }

    if (identifiers.has(id)) {
      issues.push(
        createIssue(
          CODE.DUPLICATE_IDENTIFIER,
          `${path}[${index}]`,
          "Duplicate identifier.",
        ),
      );
    }

    identifiers.add(id);
  });

  return issues;
}

function validateReason(reason) {
  return (
    typeof reason === "string" &&
    reason.trim().length > 0 &&
    reason.length <= LIMITS.maximumReasonLength
  );
}

/* =========================================================
 * Deterministic session identifiers
 * ========================================================= */

export function createKernelSessionIdentifier(
  identity,
  prefix = "kernel-session",
) {
  return createKernelLifecycleIdentifier(identity, prefix);
}

export function createKernelSessionSignature(value) {
  return createKernelLifecycleSignature(value);
}

/* =========================================================
 * Ownership descriptors
 * ========================================================= */

const OWNER_KEYS = [
  "ownerId",
  "ownerType",
  "ownershipMode",
  "identityAuthenticated",
  "runtimeOwnershipEnabled",
  "executionAuthorized",
];

export function validateKernelSessionOwner(owner) {
  const dataReport = validateKernelSessionData(owner);

  if (!dataReport.valid) {
    return dataReport;
  }

  if (!hasExactKeys(owner, OWNER_KEYS)) {
    return createReport([
      createIssue(CODE.INVALID_OWNER, "owner", "Invalid ownership descriptor."),
    ]);
  }

  const issues = [];

  if (!isKernelSessionIdentifier(owner.ownerId)) {
    issues.push(
      createIssue(
        CODE.INVALID_IDENTIFIER,
        "owner.ownerId",
        "Invalid owner identifier.",
      ),
    );
  }

  if (!Object.values(KERNEL_SESSION_OWNER_TYPE).includes(owner.ownerType)) {
    issues.push(
      createIssue(
        CODE.INVALID_OWNER,
        "owner.ownerType",
        "Unsupported owner type.",
      ),
    );
  }

  if (
    owner.ownershipMode !== "declared" ||
    owner.identityAuthenticated !== false ||
    owner.runtimeOwnershipEnabled !== false ||
    owner.executionAuthorized !== false
  ) {
    issues.push(
      createIssue(
        CODE.UNAUTHORIZED_ACTIVATION,
        "owner",
        "Runtime ownership and authorization are forbidden.",
      ),
    );
  }

  return createReport(issues);
}

export function createKernelSessionOwner({
  ownerId,

  ownerType = KERNEL_SESSION_OWNER_TYPE.USER,
} = {}) {
  const owner = {
    ownerId,

    ownerType,

    ownershipMode: "declared",

    identityAuthenticated: false,

    runtimeOwnershipEnabled: false,

    executionAuthorized: false,
  };

  requireValid(validateKernelSessionOwner(owner), "Invalid session owner.");

  return immutableCopy(owner);
}

export function validateKernelSessionOwnership(session, owner) {
  const sessionReport = validateKernelSessionDescriptor(session);

  const ownerReport = validateKernelSessionOwner(owner);

  const issues = [...sessionReport.issues, ...ownerReport.issues];

  if (issues.length === 0 && !equalData(session.owner, owner)) {
    issues.push(
      createIssue(
        CODE.OWNER_MISMATCH,
        "owner",
        "Declared session owner does not match.",
      ),
    );
  }

  return createReport(issues, {
    ownershipMatched: issues.length === 0,

    identityAuthenticated: false,

    authorizationVerified: false,
  });
}

/* =========================================================
 * Workspace association descriptors
 *
 * No Zustand state or actual workspace is accessed.
 * ========================================================= */

const WORKSPACE_KEYS = [
  "workspaceId",
  "revision",
  "contentToken",
  "coordinates",
  "associationMode",
  "liveWorkspaceVerified",
  "workspaceMutationEnabled",
];

export function validateKernelSessionWorkspace(workspace) {
  const dataReport = validateKernelSessionData(workspace);

  if (!dataReport.valid) {
    return dataReport;
  }

  if (!hasExactKeys(workspace, WORKSPACE_KEYS)) {
    return createReport([
      createIssue(
        CODE.INVALID_WORKSPACE,
        "workspace",
        "Invalid workspace association.",
      ),
    ]);
  }

  const issues = [];

  if (!isKernelSessionIdentifier(workspace.workspaceId)) {
    issues.push(
      createIssue(
        CODE.INVALID_IDENTIFIER,
        "workspace.workspaceId",
        "Invalid workspace identifier.",
      ),
    );
  }

  if (!isKernelSessionRevision(workspace.revision)) {
    issues.push(
      createIssue(
        CODE.INVALID_REVISION,
        "workspace.revision",
        "Invalid workspace revision.",
      ),
    );
  }

  if (
    typeof workspace.contentToken !== "string" ||
    workspace.contentToken.length === 0 ||
    workspace.contentToken.length > 4096
  ) {
    issues.push(
      createIssue(
        CODE.INVALID_WORKSPACE,
        "workspace.contentToken",
        "Invalid workspace content token.",
      ),
    );
  }

  if (!equalData(workspace.coordinates, KERNEL_SESSION_COORDINATES)) {
    issues.push(
      createIssue(
        CODE.INVALID_COORDINATES,
        "workspace.coordinates",
        "Workspace coordinate contract mismatch.",
      ),
    );
  }

  if (
    workspace.associationMode !== "descriptor-only" ||
    workspace.liveWorkspaceVerified !== false ||
    workspace.workspaceMutationEnabled !== false
  ) {
    issues.push(
      createIssue(
        CODE.UNAUTHORIZED_ACTIVATION,
        "workspace",
        "Actual workspace association is disabled.",
      ),
    );
  }

  return createReport(issues);
}

export function createKernelSessionWorkspace({
  workspaceId,

  revision = 0,

  contentToken = "unverified",
} = {}) {
  const workspace = {
    workspaceId,

    revision,

    contentToken,

    coordinates: KERNEL_SESSION_COORDINATES,

    associationMode: "descriptor-only",

    liveWorkspaceVerified: false,

    workspaceMutationEnabled: false,
  };

  requireValid(
    validateKernelSessionWorkspace(workspace),
    "Invalid workspace association.",
  );

  return immutableCopy(workspace);
}

export function validateKernelSessionWorkspaceRevision(expected, current) {
  const issues = [
    ...validateKernelSessionWorkspace(expected).issues,

    ...validateKernelSessionWorkspace(current).issues,
  ];

  if (issues.length === 0 && !equalData(expected, current)) {
    issues.push(
      createIssue(
        expected.workspaceId !== current.workspaceId
          ? CODE.WORKSPACE_MISMATCH
          : CODE.STALE_WORKSPACE,

        "workspace",

        "Workspace identity, revision or content changed.",
      ),
    );
  }

  return createReport(issues, {
    revisionMatched: issues.length === 0,

    liveWorkspaceVerified: false,
  });
}

/* =========================================================
 * Lifecycle association contracts
 *
 * Reuses the Step 6.1.8 lifecycle revision token,
 * registry reference and capability reference.
 * ========================================================= */

const LIFECYCLE_REFERENCE_KEYS = [
  "lifecycleId",
  "kernelId",
  "revision",
  "revisionToken",
  "registryReference",
  "capabilityReference",
  "runtimeInitialized",
  "runtimeVerified",
  "executionAuthorized",
];

export function validateKernelSessionLifecycleReference(reference) {
  const dataReport = validateKernelSessionData(reference);

  if (!dataReport.valid) {
    return dataReport;
  }

  if (!hasExactKeys(reference, LIFECYCLE_REFERENCE_KEYS)) {
    return createReport([
      createIssue(
        CODE.INVALID_DATA,
        "lifecycleReference",
        "Invalid lifecycle reference.",
      ),
    ]);
  }

  const issues = [];

  if (
    !isKernelSessionIdentifier(reference.lifecycleId) ||
    !isKernelSessionIdentifier(reference.kernelId)
  ) {
    issues.push(
      createIssue(
        CODE.INVALID_IDENTIFIER,
        "lifecycleReference",
        "Invalid lifecycle identity.",
      ),
    );
  }

  if (!isKernelSessionRevision(reference.revision)) {
    issues.push(
      createIssue(
        CODE.INVALID_REVISION,
        "lifecycleReference.revision",
        "Invalid lifecycle revision.",
      ),
    );
  }

  /*
   * Reconstruct the embedded lifecycle snapshot.
   * The token is content evidence, not authentication.
   */

  try {
    const token = reference.revisionToken;

    if (!isPlainObject(token) || typeof token.contentToken !== "string") {
      throw new Error("Invalid lifecycle token.");
    }

    const snapshot = JSON.parse(token.contentToken);

    const snapshotReport = validateKernelLifecycleSnapshot(snapshot);

    issues.push(...snapshotReport.issues);

    if (snapshotReport.valid) {
      issues.push(
        ...validateKernelLifecycleRevisionToken(token, snapshot).issues,

        ...validateKernelLifecycleReferenceRevision(
          reference.registryReference,
          snapshot.registryReference,
          "registry",
        ).issues,

        ...validateKernelLifecycleReferenceRevision(
          reference.capabilityReference,
          snapshot.capabilityReference,
          "capabilities",
        ).issues,
      );

      if (
        snapshot.id !== reference.lifecycleId ||
        snapshot.kernelId !== reference.kernelId ||
        snapshot.revision !== reference.revision
      ) {
        issues.push(
          createIssue(
            CODE.STALE_LIFECYCLE,
            "lifecycleReference",
            "Embedded lifecycle identity mismatch.",
          ),
        );
      }
    }
  } catch {
    issues.push(
      createIssue(
        CODE.INVALID_DATA,
        "lifecycleReference.revisionToken",
        "Lifecycle token could not be validated.",
      ),
    );
  }

  if (
    reference.runtimeInitialized !== false ||
    reference.runtimeVerified !== false ||
    reference.executionAuthorized !== false
  ) {
    issues.push(
      createIssue(
        CODE.UNAUTHORIZED_ACTIVATION,
        "lifecycleReference",
        "Runtime activation is forbidden.",
      ),
    );
  }

  return createReport(issues);
}

export function createKernelSessionLifecycleReference(lifecycle) {
  requireValid(
    validateKernelLifecycleSnapshot(lifecycle),
    "Invalid kernel lifecycle.",
  );

  const reference = {
    lifecycleId: lifecycle.id,

    kernelId: lifecycle.kernelId,

    revision: lifecycle.revision,

    revisionToken: createKernelLifecycleRevisionToken(lifecycle),

    registryReference: lifecycle.registryReference,

    capabilityReference: lifecycle.capabilityReference,

    runtimeInitialized: false,

    runtimeVerified: false,

    executionAuthorized: false,
  };

  requireValid(
    validateKernelSessionLifecycleReference(reference),
    "Invalid session lifecycle reference.",
  );

  return immutableCopy(reference);
}

export function validateKernelSessionLifecycleRevision(reference, lifecycle) {
  const issues = [
    ...validateKernelSessionLifecycleReference(reference).issues,

    ...validateKernelLifecycleSnapshot(lifecycle).issues,
  ];

  if (issues.length === 0) {
    if (
      reference.lifecycleId !== lifecycle.id ||
      reference.kernelId !== lifecycle.kernelId ||
      reference.revision !== lifecycle.revision
    ) {
      issues.push(
        createIssue(
          CODE.STALE_LIFECYCLE,
          "lifecycleReference",
          "Lifecycle identity or revision changed.",
        ),
      );
    }

    issues.push(
      ...validateKernelLifecycleRevisionToken(
        reference.revisionToken,
        lifecycle,
      ).issues,

      ...validateKernelLifecycleReferenceRevision(
        reference.registryReference,
        lifecycle.registryReference,
        "registry",
      ).issues,

      ...validateKernelLifecycleReferenceRevision(
        reference.capabilityReference,
        lifecycle.capabilityReference,
        "capabilities",
      ).issues,
    );
  }

  return createReport(issues, {
    revisionMatched: issues.length === 0,

    liveLifecycleVerified: false,
  });
}

/* =========================================================
 * Resource ownership descriptors
 * ========================================================= */

const RESOURCE_KEYS = [
  "id",
  "type",
  "sessionId",
  "lifecycleId",
  "workspaceId",
  "status",
  "allocated",
  "owned",
  "shared",
  "nativeHandle",
  "allocationEnabled",
  "disposalEnabled",
];

export function validateKernelSessionResource(resource) {
  const dataReport = validateKernelSessionData(resource);

  if (!dataReport.valid) {
    return dataReport;
  }

  if (!hasExactKeys(resource, RESOURCE_KEYS)) {
    return createReport([
      createIssue(
        CODE.INVALID_RESOURCE,
        "resource",
        "Invalid session resource descriptor.",
      ),
    ]);
  }

  const issues = [];

  ["id", "sessionId", "lifecycleId", "workspaceId"].forEach((key) => {
    if (!isKernelSessionIdentifier(resource[key])) {
      issues.push(
        createIssue(
          CODE.INVALID_IDENTIFIER,
          `resource.${key}`,
          "Invalid resource identity.",
        ),
      );
    }
  });

  if (!Object.values(KERNEL_LIFECYCLE_RESOURCE_TYPE).includes(resource.type)) {
    issues.push(
      createIssue(
        CODE.INVALID_RESOURCE,
        "resource.type",
        "Unsupported resource type.",
      ),
    );
  }

  if (
    !Object.values(KERNEL_SESSION_RESOURCE_STATUS).includes(resource.status)
  ) {
    issues.push(
      createIssue(
        CODE.INVALID_RESOURCE,
        "resource.status",
        "Unsupported resource status.",
      ),
    );
  }

  if (
    resource.allocated !== false ||
    resource.owned !== false ||
    resource.shared !== false ||
    resource.nativeHandle !== null ||
    resource.allocationEnabled !== false ||
    resource.disposalEnabled !== false
  ) {
    issues.push(
      createIssue(
        CODE.RESOURCE_OWNERSHIP_FORBIDDEN,
        "resource",
        "Allocation, ownership and resource sharing are disabled.",
      ),
    );
  }

  return createReport(issues);
}

export function createKernelSessionResource({
  sessionId,

  lifecycleId,

  workspaceId,

  type,

  index = 0,
} = {}) {
  if (
    !Number.isSafeInteger(index) ||
    index < 0 ||
    index >= LIMITS.maximumResourcesPerSession
  ) {
    throw new KernelSessionError(
      "Invalid resource index.",
      createReport([
        createIssue(
          CODE.INVALID_RESOURCE,
          "index",
          "Resource index is outside its permitted range.",
        ),
      ]),
    );
  }

  const resource = {
    id: createKernelSessionIdentifier(
      {
        sessionId,

        lifecycleId,

        workspaceId,

        type,

        index,
      },

      "session-resource",
    ),

    type,

    sessionId,

    lifecycleId,

    workspaceId,

    status: KERNEL_SESSION_RESOURCE_STATUS.PLANNED,

    allocated: false,

    owned: false,

    shared: false,

    nativeHandle: null,

    allocationEnabled: false,

    disposalEnabled: false,
  };

  requireValid(
    validateKernelSessionResource(resource),
    "Invalid session resource.",
  );

  return immutableCopy(resource);
}

export function validateKernelSessionResources(resources, association) {
  const dataReport = validateKernelSessionData(resources);

  if (!dataReport.valid) {
    return dataReport;
  }

  if (
    !Array.isArray(resources) ||
    resources.length > LIMITS.maximumResourcesPerSession
  ) {
    return createReport([
      createIssue(
        CODE.RESOURCE_LIMIT_EXCEEDED,
        "resources",
        "Invalid resource collection.",
      ),
    ]);
  }

  const issues = [];

  const identifiers = new Set();

  resources.forEach((resource, index) => {
    const report = validateKernelSessionResource(resource);

    issues.push(...report.issues);

    if (!report.valid) {
      return;
    }

    if (identifiers.has(resource.id)) {
      issues.push(
        createIssue(
          CODE.DUPLICATE_RESOURCE,
          `resources[${index}].id`,
          "Duplicate resource identifier.",
        ),
      );
    }

    identifiers.add(resource.id);

    if (
      resource.sessionId !== association?.sessionId ||
      resource.lifecycleId !== association?.lifecycleId ||
      resource.workspaceId !== association?.workspaceId
    ) {
      issues.push(
        createIssue(
          CODE.ISOLATION_CONFLICT,
          `resources[${index}]`,
          "Resource belongs to another session association.",
        ),
      );
    }
  });

  return createReport(issues, {
    resourceCount: resources.length,

    allocatedResourceCount: 0,

    ownedResourceCount: 0,

    sharedResourceCount: 0,
  });
}

/* =========================================================
 * Session readiness descriptors
 * ========================================================= */

export function createKernelSessionReadiness(state) {
  if (!isKernelSessionContractState(state)) {
    throw new KernelSessionError(
      "Forbidden session readiness state.",
      createReport([
        createIssue(
          CODE.RUNTIME_STATE_FORBIDDEN,
          "state",
          "Runtime readiness is disabled.",
        ),
      ]),
    );
  }

  let level = KERNEL_SESSION_READINESS.INACTIVE;

  if (state === STATE.PLANNED) {
    level = KERNEL_SESSION_READINESS.PLANNED;
  }

  if (state === STATE.DECLARED) {
    level = KERNEL_SESSION_READINESS.DECLARED;
  }

  if (state === STATE.STRUCTURALLY_VALIDATED) {
    level = KERNEL_SESSION_READINESS.STRUCTURALLY_VALIDATED;
  }

  return deepFreeze({
    level,

    planned: state === STATE.PLANNED,

    declared: state === STATE.DECLARED,

    structurallyValidated: state === STATE.STRUCTURALLY_VALIDATED,

    runtimeSessionCreated: false,

    runtimeActive: false,

    runtimeVerified: false,

    executionAuthorized: false,
  });
}

/* =========================================================
 * Session identity
 * ========================================================= */

function getSessionIdentity(session) {
  return {
    kernelId: session.lifecycleReference.kernelId,

    lifecycleId: session.lifecycleReference.lifecycleId,

    ownerId: session.owner.ownerId,

    ownerType: session.owner.ownerType,

    workspaceId: session.workspace.workspaceId,

    creationRequestId: session.creationRequestId,

    createdAtMs: session.createdAtMs,
  };
}

/* =========================================================
 * Session descriptor contracts
 * ========================================================= */

const SESSION_KEYS = [
  "id",
  "contractVersion",
  "revision",
  "state",
  "mode",
  "owner",
  "workspace",
  "lifecycleReference",
  "coordinates",
  "isolationMode",
  "requiredCapabilityIds",
  "resources",
  "creationRequestId",
  "createdAtMs",
  "updatedAtMs",
  "timeoutMs",
  "deadlineMs",
  "closedAtMs",
  "terminalReason",
  "readiness",
  "restrictions",
  "runtimeSessionCreated",
  "runtimeActive",
  "runtimeVerified",
  "executionAuthorized",
  "executionEnabled",
  "persistenceEnabled",
];

export function validateKernelSessionDescriptor(session) {
  const dataReport = validateKernelSessionData(session);

  if (!dataReport.valid) {
    return dataReport;
  }

  if (!hasExactKeys(session, SESSION_KEYS)) {
    return createReport([
      createIssue(
        CODE.INVALID_SESSION,
        "session",
        "Invalid session descriptor shape.",
      ),
    ]);
  }

  const issues = [];

  if (
    !isKernelSessionIdentifier(session.id) ||
    !isKernelSessionIdentifier(session.creationRequestId)
  ) {
    issues.push(
      createIssue(
        CODE.INVALID_IDENTIFIER,
        "session",
        "Invalid session identifier.",
      ),
    );
  }

  if (!isKernelSessionRevision(session.revision)) {
    issues.push(
      createIssue(
        CODE.INVALID_REVISION,
        "session.revision",
        "Invalid session revision.",
      ),
    );
  }

  if (
    session.contractVersion !== KERNEL_SESSION_CONTRACT_VERSION ||
    session.mode !== KERNEL_SESSION_MODE
  ) {
    issues.push(
      createIssue(
        CODE.INVALID_SESSION,
        "session",
        "Unsupported session contract version or mode.",
      ),
    );
  }

  if (!isKernelSessionContractState(session.state)) {
    issues.push(
      createIssue(
        CODE.RUNTIME_STATE_FORBIDDEN,
        "session.state",
        "Unsupported or forbidden session state.",
      ),
    );
  }

  issues.push(
    ...validateKernelSessionOwner(session.owner).issues,

    ...validateKernelSessionWorkspace(session.workspace).issues,

    ...validateKernelSessionLifecycleReference(session.lifecycleReference)
      .issues,

    ...validateIdentifiers(
      session.requiredCapabilityIds,
      LIMITS.maximumRequiredCapabilities,
      "requiredCapabilityIds",
    ),

    ...validateKernelSessionResources(session.resources, {
      sessionId: session.id,

      lifecycleId: session.lifecycleReference?.lifecycleId,

      workspaceId: session.workspace?.workspaceId,
    }).issues,
  );

  if (!equalData(session.coordinates, KERNEL_SESSION_COORDINATES)) {
    issues.push(
      createIssue(
        CODE.INVALID_COORDINATES,
        "session.coordinates",
        "Session coordinate contract mismatch.",
      ),
    );
  }

  if (
    session.isolationMode !== KERNEL_SESSION_ISOLATION_MODE.EXCLUSIVE_WORKSPACE
  ) {
    issues.push(
      createIssue(
        CODE.ISOLATION_CONFLICT,
        "session.isolationMode",
        "Only exclusive workspace descriptors are supported.",
      ),
    );
  }

  if (
    !isKernelLifecycleTimestamp(session.createdAtMs) ||
    !isKernelLifecycleTimestamp(session.updatedAtMs) ||
    session.updatedAtMs < session.createdAtMs
  ) {
    issues.push(
      createIssue(
        CODE.INVALID_TIMESTAMP,
        "session.timestamps",
        "Invalid session timestamps.",
      ),
    );
  }

  if (
    !isKernelSessionTimeout(session.timeoutMs) ||
    !isKernelLifecycleTimestamp(session.deadlineMs) ||
    session.deadlineMs !== session.createdAtMs + session.timeoutMs
  ) {
    issues.push(
      createIssue(
        CODE.INVALID_TIMEOUT,
        "session.deadlineMs",
        "Invalid session timeout contract.",
      ),
    );
  }

  const terminal = isKernelSessionTerminalState(session.state);

  if (terminal) {
    if (
      !isKernelLifecycleTimestamp(session.closedAtMs) ||
      session.closedAtMs !== session.updatedAtMs ||
      !validateReason(session.terminalReason)
    ) {
      issues.push(
        createIssue(
          CODE.INVALID_STATE,
          "session",
          "Terminal session requires closure metadata.",
        ),
      );
    }
  } else if (session.closedAtMs !== null || session.terminalReason !== null) {
    issues.push(
      createIssue(
        CODE.INVALID_STATE,
        "session",
        "Open session cannot contain closure metadata.",
      ),
    );
  }

  if (
    session.state === STATE.TIMED_OUT &&
    session.updatedAtMs < session.deadlineMs
  ) {
    issues.push(
      createIssue(
        CODE.INVALID_TIMEOUT,
        "session.updatedAtMs",
        "Timeout cannot precede the deadline.",
      ),
    );
  }

  if (
    isKernelSessionContractState(session.state) &&
    !equalData(session.readiness, createKernelSessionReadiness(session.state))
  ) {
    issues.push(
      createIssue(
        CODE.INVALID_STATE,
        "session.readiness",
        "Readiness does not match session state.",
      ),
    );
  }

  if (!equalData(session.restrictions, KERNEL_SESSION_RESTRICTIONS)) {
    issues.push(
      createIssue(
        CODE.UNAUTHORIZED_ACTIVATION,
        "session.restrictions",
        "Session restrictions cannot be changed.",
      ),
    );
  }

  [
    "runtimeSessionCreated",
    "runtimeActive",
    "runtimeVerified",
    "executionAuthorized",
    "executionEnabled",
    "persistenceEnabled",
  ].forEach((key) => {
    if (session[key] !== false) {
      issues.push(
        createIssue(
          CODE.UNAUTHORIZED_ACTIVATION,
          `session.${key}`,
          "Restricted capability must remain disabled.",
        ),
      );
    }
  });

  if (session.revision === 0 && session.state !== STATE.PLANNED) {
    issues.push(
      createIssue(
        CODE.INVALID_REVISION,
        "session.revision",
        "Initial session must be planned.",
      ),
    );
  }

  if (issues.length === 0) {
    const expectedId = createKernelSessionIdentifier(
      getSessionIdentity(session),
    );

    if (session.id !== expectedId) {
      issues.push(
        createIssue(
          CODE.INVALID_IDENTIFIER,
          "session.id",
          "Session identity does not match its descriptor.",
        ),
      );
    }

    if (session.state === STATE.STRUCTURALLY_VALIDATED) {
      const lifecycle = JSON.parse(
        session.lifecycleReference.revisionToken.contentToken,
      );

      if (lifecycle.state !== KERNEL_LIFECYCLE_STATE.STRUCTURALLY_VALIDATED) {
        issues.push(
          createIssue(
            CODE.LIFECYCLE_NOT_READY,
            "session.lifecycleReference",
            "Lifecycle structural readiness is required.",
          ),
        );
      }

      issues.push(
        ...inspectKernelLifecycleReadiness(lifecycle).issues,

        ...validateKernelLifecycleCapabilityCompatibility(
          session.requiredCapabilityIds,
          lifecycle.capabilities,
        ).issues,
      );
    }
  }

  return createReport(issues, {
    descriptorValid: issues.length === 0,

    terminal,

    runtimeSessionVerified: false,
  });
}

/* =========================================================
 * Session creation factory
 *
 * Creates a planned descriptor only.
 * ========================================================= */

export function createKernelSessionDescriptor({
  owner,

  workspace,

  lifecycle,

  creationRequestId,

  createdAtMs,

  timeoutMs = LIMITS.defaultTimeoutMs,

  requiredCapabilityIds = [],

  resourceTypes = [],
} = {}) {
  requireValid(validateKernelSessionOwner(owner), "Invalid session owner.");

  requireValid(
    validateKernelSessionWorkspace(workspace),
    "Invalid workspace association.",
  );

  requireValid(
    validateKernelLifecycleSnapshot(lifecycle),
    "Invalid lifecycle snapshot.",
  );

  requireValid(
    createReport(
      validateIdentifiers(
        requiredCapabilityIds,
        LIMITS.maximumRequiredCapabilities,
        "requiredCapabilityIds",
      ),
    ),
    "Invalid required capabilities.",
  );

  if (
    !Array.isArray(resourceTypes) ||
    resourceTypes.length > LIMITS.maximumResourcesPerSession ||
    resourceTypes.some(
      (type) => !Object.values(KERNEL_LIFECYCLE_RESOURCE_TYPE).includes(type),
    )
  ) {
    throw new KernelSessionError(
      "Invalid resource types.",
      createReport([
        createIssue(
          CODE.INVALID_RESOURCE,
          "resourceTypes",
          "Unsupported resource type collection.",
        ),
      ]),
    );
  }

  if (
    !isKernelSessionIdentifier(creationRequestId) ||
    !isKernelLifecycleTimestamp(createdAtMs) ||
    !isKernelSessionTimeout(timeoutMs) ||
    !Number.isSafeInteger(createdAtMs + timeoutMs)
  ) {
    throw new KernelSessionError(
      "Invalid session creation parameters.",
      createReport([
        createIssue(
          CODE.INVALID_REQUEST,
          "creation",
          "Invalid request identity or timeout.",
        ),
      ]),
    );
  }

  const lifecycleReference = createKernelSessionLifecycleReference(lifecycle);

  const session = {
    id: "",

    contractVersion: KERNEL_SESSION_CONTRACT_VERSION,

    revision: 0,

    state: STATE.PLANNED,

    mode: KERNEL_SESSION_MODE,

    owner,

    workspace,

    lifecycleReference,

    coordinates: KERNEL_SESSION_COORDINATES,

    isolationMode: KERNEL_SESSION_ISOLATION_MODE.EXCLUSIVE_WORKSPACE,

    requiredCapabilityIds: [...requiredCapabilityIds].sort(),

    resources: [],

    creationRequestId,

    createdAtMs,

    updatedAtMs: createdAtMs,

    timeoutMs,

    deadlineMs: createdAtMs + timeoutMs,

    closedAtMs: null,

    terminalReason: null,

    readiness: createKernelSessionReadiness(STATE.PLANNED),

    restrictions: KERNEL_SESSION_RESTRICTIONS,

    runtimeSessionCreated: false,

    runtimeActive: false,

    runtimeVerified: false,

    executionAuthorized: false,

    executionEnabled: false,

    persistenceEnabled: false,
  };

  session.id = createKernelSessionIdentifier(getSessionIdentity(session));

  session.resources = resourceTypes.map((type, index) =>
    createKernelSessionResource({
      sessionId: session.id,

      lifecycleId: lifecycle.id,

      workspaceId: workspace.workspaceId,

      type,

      index,
    }),
  );

  requireValid(
    validateKernelSessionDescriptor(session),
    "Invalid session descriptor.",
  );

  return immutableCopy(session);
}

export function tryCreateKernelSessionDescriptor(input) {
  return attempt(() => createKernelSessionDescriptor(input));
}

/* =========================================================
 * Session revision tokens
 * ========================================================= */

export function createKernelSessionRevisionToken(session) {
  requireValid(
    validateKernelSessionDescriptor(session),
    "Invalid session descriptor.",
  );

  return deepFreeze({
    sessionId: session.id,

    revision: session.revision,

    lifecycleRevision: session.lifecycleReference.revision,

    registryRevision: session.lifecycleReference.registryReference.revision,

    capabilityRevision: session.lifecycleReference.capabilityReference.revision,

    workspaceRevision: session.workspace.revision,

    contentToken: createKernelSessionSignature(session),
  });
}

export function validateKernelSessionRevisionToken(token, session) {
  const issues = [
    ...validateKernelSessionData(token).issues,

    ...validateKernelSessionDescriptor(session).issues,
  ];

  if (
    issues.length === 0 &&
    !equalData(token, createKernelSessionRevisionToken(session))
  ) {
    issues.push(
      createIssue(
        CODE.STALE_SESSION,
        "token",
        "Session revision or content changed.",
      ),
    );
  }

  return createReport(issues, {
    stale: issues.some((entry) => entry.code === CODE.STALE_SESSION),
  });
}

/* =========================================================
 * Bounded session collections
 * ========================================================= */

const COLLECTION_KEYS = [
  "id",
  "contractVersion",
  "revision",
  "lifecycleId",
  "kernelId",
  "sessions",
  "consumedRequestIds",
  "coordinates",
  "mode",
  "executionEnabled",
  "mutationEnabled",
  "persistenceEnabled",
];

export function validateKernelSessionCollection(collection) {
  const dataReport = validateKernelSessionData(collection);

  if (!dataReport.valid) {
    return dataReport;
  }

  if (!hasExactKeys(collection, COLLECTION_KEYS)) {
    return createReport([
      createIssue(
        CODE.INVALID_COLLECTION,
        "collection",
        "Invalid session collection.",
      ),
    ]);
  }

  const issues = [];

  if (
    !isKernelSessionIdentifier(collection.id) ||
    !isKernelSessionIdentifier(collection.lifecycleId) ||
    !isKernelSessionIdentifier(collection.kernelId)
  ) {
    issues.push(
      createIssue(
        CODE.INVALID_IDENTIFIER,
        "collection",
        "Invalid collection identity.",
      ),
    );
  }

  if (!isKernelSessionRevision(collection.revision)) {
    issues.push(
      createIssue(
        CODE.INVALID_REVISION,
        "collection.revision",
        "Invalid collection revision.",
      ),
    );
  }

  if (
    collection.contractVersion !== KERNEL_SESSION_CONTRACT_VERSION ||
    collection.mode !== KERNEL_SESSION_MODE
  ) {
    issues.push(
      createIssue(
        CODE.INVALID_COLLECTION,
        "collection",
        "Unsupported collection contract.",
      ),
    );
  }

  if (!equalData(collection.coordinates, KERNEL_SESSION_COORDINATES)) {
    issues.push(
      createIssue(
        CODE.INVALID_COORDINATES,
        "collection.coordinates",
        "Collection coordinate mismatch.",
      ),
    );
  }

  if (
    collection.executionEnabled !== false ||
    collection.mutationEnabled !== false ||
    collection.persistenceEnabled !== false
  ) {
    issues.push(
      createIssue(
        CODE.UNAUTHORIZED_ACTIVATION,
        "collection",
        "Collection mutation and persistence are disabled.",
      ),
    );
  }

  issues.push(
    ...validateIdentifiers(
      collection.consumedRequestIds,
      LIMITS.maximumConsumedRequestIds,
      "consumedRequestIds",
    ),
  );

  if (
    !Array.isArray(collection.sessions) ||
    collection.sessions.length > LIMITS.maximumSessions
  ) {
    issues.push(
      createIssue(
        CODE.RESOURCE_LIMIT_EXCEEDED,
        "collection.sessions",
        "Session collection capacity exceeded.",
      ),
    );

    return createReport(issues);
  }

  const sessionIds = new Set();

  const creationRequestIds = new Set();

  const resourceIds = new Set();

  const openWorkspaceIds = new Set();

  let openSessionCount = 0;

  collection.sessions.forEach((session, index) => {
    const report = validateKernelSessionDescriptor(session);

    issues.push(...report.issues);

    if (!report.valid) {
      return;
    }

    if (sessionIds.has(session.id)) {
      issues.push(
        createIssue(
          CODE.DUPLICATE_SESSION,
          `sessions[${index}].id`,
          "Duplicate session identifier.",
        ),
      );
    }

    sessionIds.add(session.id);

    if (creationRequestIds.has(session.creationRequestId)) {
      issues.push(
        createIssue(
          CODE.DUPLICATE_REQUEST,
          `sessions[${index}]`,
          "Duplicate session creation request.",
        ),
      );
    }

    creationRequestIds.add(session.creationRequestId);

    if (
      !Array.isArray(collection.consumedRequestIds) ||
      !collection.consumedRequestIds.includes(session.creationRequestId)
    ) {
      issues.push(
        createIssue(
          CODE.INVALID_COLLECTION,
          `sessions[${index}]`,
          "Session creation request is not recorded.",
        ),
      );
    }

    if (
      session.lifecycleReference.lifecycleId !== collection.lifecycleId ||
      session.lifecycleReference.kernelId !== collection.kernelId
    ) {
      issues.push(
        createIssue(
          CODE.ISOLATION_CONFLICT,
          `sessions[${index}]`,
          "Session belongs to another kernel lifecycle.",
        ),
      );
    }

    if (!isKernelSessionTerminalState(session.state)) {
      openSessionCount += 1;

      if (openWorkspaceIds.has(session.workspace.workspaceId)) {
        issues.push(
          createIssue(
            CODE.ISOLATION_CONFLICT,
            `sessions[${index}].workspace`,
            "Workspace already has an open session.",
          ),
        );
      }

      openWorkspaceIds.add(session.workspace.workspaceId);
    }

    session.resources.forEach((resource) => {
      if (resourceIds.has(resource.id)) {
        issues.push(
          createIssue(
            CODE.DUPLICATE_RESOURCE,
            `sessions[${index}].resources`,
            "Resource identifier is shared across sessions.",
          ),
        );
      }

      resourceIds.add(resource.id);
    });
  });

  if (openSessionCount > LIMITS.maximumOpenSessions) {
    issues.push(
      createIssue(
        CODE.RESOURCE_LIMIT_EXCEEDED,
        "collection.sessions",
        "Open session limit exceeded.",
      ),
    );
  }

  if (
    issues.length === 0 &&
    collection.id !==
      createKernelSessionIdentifier(
        {
          lifecycleId: collection.lifecycleId,

          kernelId: collection.kernelId,
        },

        "session-collection",
      )
  ) {
    issues.push(
      createIssue(
        CODE.INVALID_IDENTIFIER,
        "collection.id",
        "Collection identity mismatch.",
      ),
    );
  }

  return createReport(issues, {
    sessionCount: collection.sessions.length,

    openSessionCount,

    terminalSessionCount: collection.sessions.length - openSessionCount,

    globalIsolationVerified: false,
  });
}

export function createKernelSessionCollection({ lifecycle } = {}) {
  requireValid(
    validateKernelLifecycleSnapshot(lifecycle),
    "Invalid collection lifecycle.",
  );

  const collection = {
    id: createKernelSessionIdentifier(
      {
        lifecycleId: lifecycle.id,

        kernelId: lifecycle.kernelId,
      },

      "session-collection",
    ),

    contractVersion: KERNEL_SESSION_CONTRACT_VERSION,

    revision: 0,

    lifecycleId: lifecycle.id,

    kernelId: lifecycle.kernelId,

    sessions: [],

    consumedRequestIds: [],

    coordinates: KERNEL_SESSION_COORDINATES,

    mode: KERNEL_SESSION_MODE,

    executionEnabled: false,

    mutationEnabled: false,

    persistenceEnabled: false,
  };

  requireValid(
    validateKernelSessionCollection(collection),
    "Invalid session collection.",
  );

  return immutableCopy(collection);
}

/* =========================================================
 * Collection revision tokens
 * ========================================================= */

export function createKernelSessionCollectionToken(collection) {
  requireValid(
    validateKernelSessionCollection(collection),
    "Invalid session collection.",
  );

  return deepFreeze({
    collectionId: collection.id,

    revision: collection.revision,

    contentToken: createKernelSessionSignature(collection),
  });
}

export function validateKernelSessionCollectionToken(token, collection) {
  const issues = [
    ...validateKernelSessionData(token).issues,

    ...validateKernelSessionCollection(collection).issues,
  ];

  if (
    issues.length === 0 &&
    !equalData(token, createKernelSessionCollectionToken(collection))
  ) {
    issues.push(
      createIssue(
        CODE.STALE_COLLECTION,
        "collectionToken",
        "Collection revision or content changed.",
      ),
    );
  }

  return createReport(issues);
}

/* =========================================================
 * Session isolation and concurrency inspection
 *
 * No actual mutex, browser lock or distributed lock.
 * ========================================================= */

export function inspectKernelSessionIsolation({
  collection,

  workspace,

  sessionId = null,
} = {}) {
  const issues = [
    ...validateKernelSessionCollection(collection).issues,

    ...validateKernelSessionWorkspace(workspace).issues,
  ];

  if (sessionId !== null && !isKernelSessionIdentifier(sessionId)) {
    issues.push(
      createIssue(
        CODE.INVALID_IDENTIFIER,
        "sessionId",
        "Invalid session identifier.",
      ),
    );
  }

  if (issues.length > 0) {
    return createReport(issues, {
      isolated: false,

      conflictingSessionIds: [],
    });
  }

  const conflicts = collection.sessions.filter(
    (session) =>
      session.id !== sessionId &&
      session.workspace.workspaceId === workspace.workspaceId &&
      !isKernelSessionTerminalState(session.state),
  );

  conflicts.forEach((session) => {
    issues.push(
      createIssue(
        CODE.ISOLATION_CONFLICT,
        `sessions.${session.id}`,
        "Workspace has another open session.",
      ),
    );
  });

  return createReport(issues, {
    isolated: issues.length === 0,

    conflictingSessionIds: conflicts.map((session) => session.id),

    runtimeIsolationVerified: false,

    globalLockAcquired: false,
  });
}

export function inspectKernelSessionConcurrency({
  collection,

  sessionId = null,

  requestId = null,

  pendingRequests = [],
} = {}) {
  const issues = [
    ...validateKernelSessionCollection(collection).issues,

    ...validateKernelSessionData(pendingRequests).issues,
  ];

  if (sessionId !== null && !isKernelSessionIdentifier(sessionId)) {
    issues.push(
      createIssue(
        CODE.INVALID_IDENTIFIER,
        "sessionId",
        "Invalid session identifier.",
      ),
    );
  }

  if (requestId !== null && !isKernelSessionIdentifier(requestId)) {
    issues.push(
      createIssue(
        CODE.INVALID_IDENTIFIER,
        "requestId",
        "Invalid request identifier.",
      ),
    );
  }

  if (
    !Array.isArray(pendingRequests) ||
    pendingRequests.length > LIMITS.maximumConsumedRequestIds
  ) {
    issues.push(
      createIssue(
        CODE.INVALID_REQUEST,
        "pendingRequests",
        "Invalid pending request collection.",
      ),
    );
  }

  if (issues.length > 0) {
    return createReport(issues, {
      available: false,

      busy: false,
    });
  }

  const seen = new Set();

  const pendingSessionIds = new Set();

  pendingRequests.forEach((request, index) => {
    if (
      !hasExactKeys(request, ["requestId", "sessionId"]) ||
      !isKernelSessionIdentifier(request.requestId) ||
      !isKernelSessionIdentifier(request.sessionId)
    ) {
      issues.push(
        createIssue(
          CODE.INVALID_REQUEST,
          `pendingRequests[${index}]`,
          "Invalid pending request descriptor.",
        ),
      );

      return;
    }

    if (
      seen.has(request.requestId) ||
      collection.consumedRequestIds.includes(request.requestId)
    ) {
      issues.push(
        createIssue(
          CODE.DUPLICATE_REQUEST,
          `pendingRequests[${index}]`,
          "Duplicate or consumed pending request.",
        ),
      );
    }

    if (pendingSessionIds.has(request.sessionId)) {
      issues.push(
        createIssue(
          CODE.CONCURRENT_REQUEST,
          `pendingRequests[${index}]`,
          "Multiple pending requests target one session.",
        ),
      );
    }

    const session = collection.sessions.find(
      (entry) => entry.id === request.sessionId,
    );

    if (!session || isKernelSessionTerminalState(session.state)) {
      issues.push(
        createIssue(
          CODE.INVALID_REQUEST,
          `pendingRequests[${index}]`,
          "Pending request targets an unavailable session.",
        ),
      );
    }

    seen.add(request.requestId);

    pendingSessionIds.add(request.sessionId);
  });

  if (requestId !== null && collection.consumedRequestIds.includes(requestId)) {
    issues.push(
      createIssue(
        CODE.DUPLICATE_REQUEST,
        "requestId",
        "Request was already consumed.",
      ),
    );
  }

  const busy = pendingRequests.some(
    (request) =>
      request?.sessionId === sessionId && request?.requestId !== requestId,
  );

  if (busy) {
    issues.push(
      createIssue(
        CODE.CONCURRENT_REQUEST,
        "sessionId",
        "Another request targets this session.",
      ),
    );
  }

  return createReport(issues, {
    available: issues.length === 0 && !busy,

    busy,

    lockAcquired: false,

    globalConcurrencyVerified: false,
  });
}

/* =========================================================
 * Session readiness validation
 * ========================================================= */

export function inspectKernelSessionReadiness({
  session,

  lifecycle,

  workspace,
} = {}) {
  const issues = [
    ...validateKernelSessionDescriptor(session).issues,

    ...validateKernelLifecycleSnapshot(lifecycle).issues,

    ...validateKernelSessionWorkspace(workspace).issues,
  ];

  if (issues.length > 0) {
    return createReport(issues, {
      structurallyReady: false,
    });
  }

  issues.push(
    ...validateKernelSessionLifecycleRevision(
      session.lifecycleReference,
      lifecycle,
    ).issues,

    ...validateKernelSessionWorkspaceRevision(session.workspace, workspace)
      .issues,
  );

  if (lifecycle.state !== KERNEL_LIFECYCLE_STATE.STRUCTURALLY_VALIDATED) {
    issues.push(
      createIssue(
        CODE.LIFECYCLE_NOT_READY,
        "lifecycle.state",
        "Lifecycle is not structurally validated.",
      ),
    );
  }

  if (
    ![
      STATE.DECLARED,
      STATE.RESUMPTION_PLANNED,
      STATE.STRUCTURALLY_VALIDATED,
    ].includes(session.state)
  ) {
    issues.push(
      createIssue(
        CODE.INVALID_STATE,
        "session.state",
        "Session is not eligible for structural readiness.",
      ),
    );
  }

  issues.push(
    ...inspectKernelLifecycleReadiness(lifecycle).issues,

    ...validateKernelLifecycleCapabilityCompatibility(
      session.requiredCapabilityIds,
      lifecycle.capabilities,
    ).issues,
  );

  return createReport(issues, {
    structurallyReady: issues.length === 0,

    readinessEvidence: "caller-supplied-contract-projections",

    upstreamEvidenceAuthenticated: false,

    liveWorkspaceVerified: false,

    runtimeActivationPermitted: false,
  });
}

/* =========================================================
 * Timeout contracts
 *
 * The deadline applies to the entire descriptor lifetime.
 * No actual timer or clock is created.
 * ========================================================= */

export function inspectKernelSessionTimeout(session, nowMs) {
  const report = validateKernelSessionDescriptor(session);

  const issues = [...report.issues];

  if (!isKernelLifecycleTimestamp(nowMs)) {
    issues.push(
      createIssue(
        CODE.INVALID_TIMESTAMP,
        "nowMs",
        "Invalid evaluation timestamp.",
      ),
    );
  }

  if (issues.length === 0 && nowMs < session.updatedAtMs) {
    issues.push(
      createIssue(
        CODE.INVALID_TIMESTAMP,
        "nowMs",
        "Evaluation time precedes the latest session revision.",
      ),
    );
  }

  if (issues.length > 0) {
    return createReport(issues, {
      timedOut: false,

      remainingMs: null,

      timerCreated: false,
    });
  }

  const terminal = isKernelSessionTerminalState(session.state);

  const timedOut =
    session.state === STATE.TIMED_OUT ||
    (!terminal && nowMs >= session.deadlineMs);

  if (timedOut) {
    issues.push(
      createIssue(
        CODE.SESSION_TIMED_OUT,
        "session.deadlineMs",
        "Session descriptor has expired.",
      ),
    );
  }

  return createReport(issues, {
    timedOut,

    terminal,

    elapsedMs: nowMs - session.createdAtMs,

    remainingMs: terminal ? 0 : Math.max(0, session.deadlineMs - nowMs),

    timerCreated: false,
  });
}

/* =========================================================
 * Lifecycle transition validation
 * ========================================================= */

export function getKernelSessionAllowedOperations(state) {
  if (!isKernelSessionContractState(state)) {
    return Object.freeze([]);
  }

  return Object.freeze(Object.keys(KERNEL_SESSION_TRANSITIONS[state] ?? {}));
}

export function getKernelSessionNextState(state, operation) {
  if (
    !isKernelSessionContractState(state) ||
    !isKernelSessionOperation(operation)
  ) {
    return null;
  }

  return KERNEL_SESSION_TRANSITIONS[state]?.[operation] ?? null;
}

export function canTransitionKernelSession(state, operation) {
  return getKernelSessionNextState(state, operation) !== null;
}

export function validateKernelSessionTransition({
  from,

  operation,

  to,
} = {}) {
  const issues = [];

  if (
    !isKernelSessionContractState(from) ||
    !isKernelSessionContractState(to)
  ) {
    issues.push(
      createIssue(
        CODE.RUNTIME_STATE_FORBIDDEN,
        "transition",
        "Runtime session transitions are forbidden.",
      ),
    );
  }

  if (
    !isKernelSessionOperation(operation) ||
    getKernelSessionNextState(from, operation) !== to
  ) {
    issues.push(
      createIssue(
        CODE.INVALID_TRANSITION,
        "transition",
        "Unsupported session transition.",
      ),
    );
  }

  return createReport(issues, {
    transitionApplied: false,
  });
}

/* =========================================================
 * Creation request descriptors
 * ========================================================= */

const CREATION_REQUEST_KEYS = [
  "id",
  "contractVersion",
  "collectionToken",
  "owner",
  "workspace",
  "lifecycleReference",
  "requestedAtMs",
  "timeoutMs",
  "requiredCapabilityIds",
  "resourceTypes",
  "mode",
  "executionEnabled",
];

function getCreationRequestIdentity(request) {
  return {
    collectionToken: request.collectionToken,

    owner: request.owner,

    workspace: request.workspace,

    lifecycleReference: request.lifecycleReference,

    requestedAtMs: request.requestedAtMs,

    timeoutMs: request.timeoutMs,

    requiredCapabilityIds: request.requiredCapabilityIds,

    resourceTypes: request.resourceTypes,
  };
}

export function validateKernelSessionCreationRequest(request) {
  const dataReport = validateKernelSessionData(request);

  if (!dataReport.valid) {
    return dataReport;
  }

  if (!hasExactKeys(request, CREATION_REQUEST_KEYS)) {
    return createReport([
      createIssue(
        CODE.INVALID_REQUEST,
        "request",
        "Invalid session creation request.",
      ),
    ]);
  }

  const issues = [
    ...validateKernelSessionOwner(request.owner).issues,

    ...validateKernelSessionWorkspace(request.workspace).issues,

    ...validateKernelSessionLifecycleReference(request.lifecycleReference)
      .issues,

    ...validateIdentifiers(
      request.requiredCapabilityIds,
      LIMITS.maximumRequiredCapabilities,
      "requiredCapabilityIds",
    ),
  ];

  if (
    !isKernelSessionIdentifier(request.id) ||
    request.contractVersion !== KERNEL_SESSION_CONTRACT_VERSION ||
    request.mode !== KERNEL_SESSION_MODE ||
    request.executionEnabled !== false
  ) {
    issues.push(
      createIssue(
        CODE.INVALID_REQUEST,
        "request",
        "Unsupported creation request contract.",
      ),
    );
  }

  if (
    !isKernelLifecycleTimestamp(request.requestedAtMs) ||
    !isKernelSessionTimeout(request.timeoutMs) ||
    !Number.isSafeInteger(request.requestedAtMs + request.timeoutMs)
  ) {
    issues.push(
      createIssue(
        CODE.INVALID_TIMEOUT,
        "request",
        "Invalid creation request timing.",
      ),
    );
  }

  if (
    !Array.isArray(request.resourceTypes) ||
    request.resourceTypes.length > LIMITS.maximumResourcesPerSession ||
    request.resourceTypes.some(
      (type) => !Object.values(KERNEL_LIFECYCLE_RESOURCE_TYPE).includes(type),
    )
  ) {
    issues.push(
      createIssue(
        CODE.INVALID_RESOURCE,
        "request.resourceTypes",
        "Invalid resource type collection.",
      ),
    );
  }

  if (
    !hasExactKeys(request.collectionToken, [
      "collectionId",
      "revision",
      "contentToken",
    ]) ||
    !isKernelSessionIdentifier(request.collectionToken?.collectionId) ||
    !isKernelSessionRevision(request.collectionToken?.revision) ||
    typeof request.collectionToken?.contentToken !== "string"
  ) {
    issues.push(
      createIssue(
        CODE.INVALID_REQUEST,
        "request.collectionToken",
        "Invalid collection revision token.",
      ),
    );
  }

  if (
    issues.length === 0 &&
    request.id !==
      createKernelSessionIdentifier(
        getCreationRequestIdentity(request),

        "session-create",
      )
  ) {
    issues.push(
      createIssue(
        CODE.INVALID_IDENTIFIER,
        "request.id",
        "Creation request identity mismatch.",
      ),
    );
  }

  return createReport(issues);
}

export function createKernelSessionCreationRequest({
  collection,

  owner,

  workspace,

  lifecycle,

  requestedAtMs,

  timeoutMs = LIMITS.defaultTimeoutMs,

  requiredCapabilityIds = [],

  resourceTypes = [],
} = {}) {
  requireValid(
    createReport(
      validateIdentifiers(
        requiredCapabilityIds,
        LIMITS.maximumRequiredCapabilities,
        "requiredCapabilityIds",
      ),
    ),
    "Invalid required capabilities.",
  );

  const request = {
    id: "",

    contractVersion: KERNEL_SESSION_CONTRACT_VERSION,

    collectionToken: createKernelSessionCollectionToken(collection),

    owner,

    workspace,

    lifecycleReference: createKernelSessionLifecycleReference(lifecycle),

    requestedAtMs,

    timeoutMs,

    requiredCapabilityIds: [...requiredCapabilityIds].sort(),

    resourceTypes,

    mode: KERNEL_SESSION_MODE,

    executionEnabled: false,
  };

  request.id = createKernelSessionIdentifier(
    getCreationRequestIdentity(request),

    "session-create",
  );

  requireValid(
    validateKernelSessionCreationRequest(request),
    "Invalid session creation request.",
  );

  return immutableCopy(request);
}

export function tryCreateKernelSessionCreationRequest(input) {
  return attempt(() => createKernelSessionCreationRequest(input));
}

/* =========================================================
 * Creation eligibility
 * ========================================================= */

export function validateKernelSessionCreationCompatibility({
  request,

  collection,

  lifecycle,

  workspace,

  owner,

  nowMs,
} = {}) {
  const issues = [
    ...validateKernelSessionCreationRequest(request).issues,

    ...validateKernelSessionCollection(collection).issues,

    ...validateKernelLifecycleSnapshot(lifecycle).issues,

    ...validateKernelSessionWorkspace(workspace).issues,

    ...validateKernelSessionOwner(owner).issues,
  ];

  if (issues.length > 0) {
    return createReport(issues);
  }

  issues.push(
    ...validateKernelSessionCollectionToken(request.collectionToken, collection)
      .issues,

    ...validateKernelSessionLifecycleRevision(
      request.lifecycleReference,
      lifecycle,
    ).issues,

    ...validateKernelSessionWorkspaceRevision(request.workspace, workspace)
      .issues,

    ...inspectKernelSessionIsolation({
      collection,
      workspace,
    }).issues,
  );

  if (!equalData(request.owner, owner)) {
    issues.push(
      createIssue(
        CODE.OWNER_MISMATCH,
        "owner",
        "Creation request owner mismatch.",
      ),
    );
  }

  if (
    collection.lifecycleId !== lifecycle.id ||
    collection.kernelId !== lifecycle.kernelId
  ) {
    issues.push(
      createIssue(
        CODE.STALE_LIFECYCLE,
        "collection",
        "Collection belongs to another lifecycle.",
      ),
    );
  }

  if (
    ![
      KERNEL_LIFECYCLE_STATE.UNINITIALIZED,

      KERNEL_LIFECYCLE_STATE.INITIALIZATION_PLANNED,

      KERNEL_LIFECYCLE_STATE.INITIALIZATION_DECLARED,

      KERNEL_LIFECYCLE_STATE.STRUCTURALLY_VALIDATED,
    ].includes(lifecycle.state)
  ) {
    issues.push(
      createIssue(
        CODE.LIFECYCLE_NOT_READY,
        "lifecycle.state",
        "Lifecycle does not permit session planning.",
      ),
    );
  }

  if (collection.consumedRequestIds.includes(request.id)) {
    issues.push(
      createIssue(
        CODE.DUPLICATE_REQUEST,
        "request.id",
        "Creation request was already consumed.",
      ),
    );
  }

  const openCount = collection.sessions.filter(
    (session) => !isKernelSessionTerminalState(session.state),
  ).length;

  if (
    collection.sessions.length >= LIMITS.maximumSessions ||
    openCount >= LIMITS.maximumOpenSessions ||
    collection.consumedRequestIds.length >= LIMITS.maximumConsumedRequestIds
  ) {
    issues.push(
      createIssue(
        CODE.RESOURCE_LIMIT_EXCEEDED,
        "collection",
        "Session collection capacity exceeded.",
      ),
    );
  }

  if (!isKernelLifecycleTimestamp(nowMs) || nowMs < request.requestedAtMs) {
    issues.push(
      createIssue(
        CODE.INVALID_TIMESTAMP,
        "nowMs",
        "Invalid creation evaluation time.",
      ),
    );
  } else if (nowMs >= request.requestedAtMs + request.timeoutMs) {
    issues.push(
      createIssue(
        CODE.SESSION_TIMED_OUT,
        "request",
        "Session creation request expired.",
      ),
    );
  }

  return createReport(issues, {
    structurallyEligible: issues.length === 0,

    runtimeCreationAuthorized: false,

    identityAuthenticated: false,
  });
}

/* =========================================================
 * Proposal result contracts
 * ========================================================= */

function createBlockedProposal(issues) {
  return deepFreeze({
    version: KERNEL_SESSION_VERSION,

    valid: false,

    status: KERNEL_SESSION_RESULT_STATUS.BLOCKED,

    proposalId: null,

    requestId: null,

    session: null,

    before: null,

    after: null,

    issues: issues.slice(0, LIMITS.maximumIssues),

    atomic: true,

    applied: false,

    committed: false,

    executionEnabled: false,

    runtimeSessionCreated: false,

    runtimeActive: false,

    executionAuthorized: false,

    workspaceMutated: false,

    collectionMutated: false,
  });
}

function createSuccessfulProposal({
  requestId,

  operation,

  session,

  before,

  after,
}) {
  const proposal = {
    version: KERNEL_SESSION_VERSION,

    valid: true,

    status: KERNEL_SESSION_RESULT_STATUS.VALID,

    proposalId: createKernelSessionIdentifier(
      {
        requestId,

        operation,

        collectionId: before.id,

        expectedRevision: before.revision,

        proposedRevision: after.revision,
      },

      "session-proposal",
    ),

    requestId,

    operation,

    session,

    before,

    after,

    issues: [],

    atomic: true,

    applied: false,

    committed: false,

    executionEnabled: false,

    runtimeSessionCreated: false,

    runtimeActive: false,

    executionAuthorized: false,

    workspaceMutated: false,

    collectionMutated: false,
  };

  return immutableCopy(proposal);
}

function safelyCreateProposal(factory) {
  try {
    return factory();
  } catch (error) {
    return createBlockedProposal(
      error instanceof KernelSessionError
        ? error.issues
        : [
            createIssue(
              CODE.INVALID_DATA,
              "proposal",
              "Proposal creation failed or exceeded its resource budget.",
            ),
          ],
    );
  }
}

/* =========================================================
 * Session creation proposals
 *
 * Returns a new proposed collection.
 * The supplied collection remains unchanged.
 * ========================================================= */

export function createKernelSessionCreationProposal(input = {}) {
  return safelyCreateProposal(() => {
    const validation = validateKernelSessionCreationCompatibility(input);

    if (!validation.valid) {
      return createBlockedProposal(validation.issues);
    }

    const {
      request,

      collection,

      lifecycle,

      workspace,

      owner,
    } = input;

    const session = createKernelSessionDescriptor({
      owner,

      workspace,

      lifecycle,

      creationRequestId: request.id,

      createdAtMs: request.requestedAtMs,

      timeoutMs: request.timeoutMs,

      requiredCapabilityIds: request.requiredCapabilityIds,

      resourceTypes: request.resourceTypes,
    });

    if (collection.sessions.some((entry) => entry.id === session.id)) {
      return createBlockedProposal([
        createIssue(
          CODE.DUPLICATE_SESSION,
          "session.id",
          "Session identifier already exists.",
        ),
      ]);
    }

    const after = {
      ...cloneData(collection),

      revision: incrementRevision(collection.revision),

      sessions: [...collection.sessions, session],

      consumedRequestIds: [...collection.consumedRequestIds, request.id],
    };

    const afterReport = validateKernelSessionCollection(after);

    if (!afterReport.valid) {
      return createBlockedProposal(afterReport.issues);
    }

    return createSuccessfulProposal({
      requestId: request.id,

      operation: "create",

      session,

      before: collection,

      after,
    });
  });
}

/* =========================================================
 * Transition request descriptors
 * ========================================================= */

const TRANSITION_REQUEST_KEYS = [
  "id",
  "contractVersion",
  "sessionId",
  "operation",
  "sessionToken",
  "collectionToken",
  "owner",
  "requestedAtMs",
  "reason",
  "mode",
  "executionEnabled",
];

function getTransitionRequestIdentity(request) {
  return {
    sessionId: request.sessionId,

    operation: request.operation,

    sessionToken: request.sessionToken,

    collectionToken: request.collectionToken,

    owner: request.owner,

    requestedAtMs: request.requestedAtMs,

    reason: request.reason,
  };
}

export function validateKernelSessionTransitionRequest(request) {
  const dataReport = validateKernelSessionData(request);

  if (!dataReport.valid) {
    return dataReport;
  }

  if (!hasExactKeys(request, TRANSITION_REQUEST_KEYS)) {
    return createReport([
      createIssue(
        CODE.INVALID_REQUEST,
        "request",
        "Invalid session transition request.",
      ),
    ]);
  }

  const issues = [...validateKernelSessionOwner(request.owner).issues];

  if (
    !isKernelSessionIdentifier(request.id) ||
    !isKernelSessionIdentifier(request.sessionId) ||
    !isKernelSessionOperation(request.operation)
  ) {
    issues.push(
      createIssue(
        CODE.INVALID_REQUEST,
        "request",
        "Invalid transition identity or operation.",
      ),
    );
  }

  if (
    request.contractVersion !== KERNEL_SESSION_CONTRACT_VERSION ||
    request.mode !== KERNEL_SESSION_MODE ||
    request.executionEnabled !== false
  ) {
    issues.push(
      createIssue(
        CODE.UNAUTHORIZED_ACTIVATION,
        "request",
        "Unsupported transition contract.",
      ),
    );
  }

  if (
    !isKernelLifecycleTimestamp(request.requestedAtMs) ||
    !validateReason(request.reason)
  ) {
    issues.push(
      createIssue(
        CODE.INVALID_REQUEST,
        "request",
        "Invalid transition timestamp or reason.",
      ),
    );
  }

  if (
    !isPlainObject(request.sessionToken) ||
    request.sessionToken.sessionId !== request.sessionId ||
    !isPlainObject(request.collectionToken)
  ) {
    issues.push(
      createIssue(
        CODE.INVALID_REQUEST,
        "request.tokens",
        "Missing transition revision tokens.",
      ),
    );
  }

  if (
    issues.length === 0 &&
    request.id !==
      createKernelSessionIdentifier(
        getTransitionRequestIdentity(request),

        "session-transition",
      )
  ) {
    issues.push(
      createIssue(
        CODE.INVALID_IDENTIFIER,
        "request.id",
        "Transition request identity mismatch.",
      ),
    );
  }

  return createReport(issues);
}

export function createKernelSessionTransitionRequest({
  collection,

  sessionId,

  operation,

  owner,

  requestedAtMs,

  reason = "contract-transition",
} = {}) {
  requireValid(
    validateKernelSessionCollection(collection),
    "Invalid session collection.",
  );

  const session = collection.sessions.find((entry) => entry.id === sessionId);

  if (!session) {
    throw new KernelSessionError(
      "Session not found.",
      createReport([
        createIssue(
          CODE.SESSION_NOT_FOUND,
          "sessionId",
          "Session does not exist.",
        ),
      ]),
    );
  }

  requireValid(
    validateKernelSessionOwnership(session, owner),
    "Session owner mismatch.",
  );

  const request = {
    id: "",

    contractVersion: KERNEL_SESSION_CONTRACT_VERSION,

    sessionId,

    operation,

    sessionToken: createKernelSessionRevisionToken(session),

    collectionToken: createKernelSessionCollectionToken(collection),

    owner,

    requestedAtMs,

    reason,

    mode: KERNEL_SESSION_MODE,

    executionEnabled: false,
  };

  request.id = createKernelSessionIdentifier(
    getTransitionRequestIdentity(request),

    "session-transition",
  );

  requireValid(
    validateKernelSessionTransitionRequest(request),
    "Invalid transition request.",
  );

  return immutableCopy(request);
}

export function tryCreateKernelSessionTransitionRequest(input) {
  return attempt(() => createKernelSessionTransitionRequest(input));
}

/* =========================================================
 * Transition request compatibility
 * ========================================================= */

export function validateKernelSessionTransitionCompatibility({
  request,

  collection,

  lifecycle,

  workspace,

  owner,

  nowMs,

  pendingRequests = [],
} = {}) {
  const issues = [
    ...validateKernelSessionTransitionRequest(request).issues,

    ...validateKernelSessionCollection(collection).issues,

    ...validateKernelLifecycleSnapshot(lifecycle).issues,

    ...validateKernelSessionWorkspace(workspace).issues,

    ...validateKernelSessionOwner(owner).issues,
  ];

  if (issues.length > 0) {
    return createReport(issues);
  }

  const session = collection.sessions.find(
    (entry) => entry.id === request.sessionId,
  );

  if (!session) {
    return createReport([
      createIssue(
        CODE.SESSION_NOT_FOUND,
        "sessionId",
        "Session does not exist.",
      ),
    ]);
  }

  issues.push(
    ...validateKernelSessionCollectionToken(request.collectionToken, collection)
      .issues,

    ...validateKernelSessionRevisionToken(request.sessionToken, session).issues,

    ...validateKernelSessionOwnership(session, owner).issues,

    ...inspectKernelSessionConcurrency({
      collection,

      sessionId: session.id,

      requestId: request.id,

      pendingRequests,
    }).issues,

    ...inspectKernelSessionIsolation({
      collection,

      workspace: session.workspace,

      sessionId: session.id,
    }).issues,
  );

  if (!equalData(request.owner, owner)) {
    issues.push(
      createIssue(
        CODE.OWNER_MISMATCH,
        "request.owner",
        "Transition owner mismatch.",
      ),
    );
  }

  const nextState = getKernelSessionNextState(session.state, request.operation);

  if (nextState === null) {
    issues.push(
      createIssue(
        CODE.INVALID_TRANSITION,
        "request.operation",
        "Session transition is not permitted.",
      ),
    );
  }

  /*
   * Cleanup transitions may resolve stale descriptors.
   * They never release actual resources or modify
   * the supplied lifecycle or workspace.
   */

  const cleanupOperation = [
    OPERATION.PLAN_CLOSURE,

    OPERATION.CLOSE_CONTRACT,

    OPERATION.CANCEL,

    OPERATION.TIMEOUT,

    OPERATION.FAIL,
  ].includes(request.operation);

  if (cleanupOperation) {
    if (
      lifecycle.id !== session.lifecycleReference.lifecycleId ||
      lifecycle.kernelId !== session.lifecycleReference.kernelId
    ) {
      issues.push(
        createIssue(
          CODE.STALE_LIFECYCLE,
          "lifecycle",
          "Cleanup requires the same lifecycle identity.",
        ),
      );
    }

    if (workspace.workspaceId !== session.workspace.workspaceId) {
      issues.push(
        createIssue(
          CODE.WORKSPACE_MISMATCH,
          "workspace",
          "Cleanup requires the same workspace identity.",
        ),
      );
    }
  } else {
    issues.push(
      ...validateKernelSessionLifecycleRevision(
        session.lifecycleReference,
        lifecycle,
      ).issues,

      ...validateKernelSessionWorkspaceRevision(session.workspace, workspace)
        .issues,
    );
  }

  if (
    !isKernelLifecycleTimestamp(nowMs) ||
    request.requestedAtMs < session.updatedAtMs ||
    nowMs < request.requestedAtMs
  ) {
    issues.push(
      createIssue(
        CODE.INVALID_TIMESTAMP,
        "nowMs",
        "Invalid transition evaluation time.",
      ),
    );
  }

  const timeoutReport = inspectKernelSessionTimeout(session, nowMs);

  issues.push(
    ...timeoutReport.issues.filter(
      (entry) => !cleanupOperation || entry.code !== CODE.SESSION_TIMED_OUT,
    ),
  );

  if (request.operation === OPERATION.TIMEOUT && !timeoutReport.timedOut) {
    issues.push(
      createIssue(
        CODE.INVALID_TIMEOUT,
        "request.operation",
        "Session has not reached its deadline.",
      ),
    );
  }

  if (request.operation === OPERATION.VALIDATE) {
    issues.push(
      ...inspectKernelSessionReadiness({
        session,

        lifecycle,

        workspace,
      }).issues,
    );
  }

  /*
   * Reserve sufficient request-history capacity
   * for one direct terminal cleanup operation per
   * remaining open session.
   */

  const openCount = collection.sessions.filter(
    (entry) => !isKernelSessionTerminalState(entry.state),
  ).length;

  const remainingOpenCount =
    nextState !== null && isKernelSessionTerminalState(nextState)
      ? Math.max(0, openCount - 1)
      : openCount;

  if (
    collection.consumedRequestIds.length + 1 + remainingOpenCount >
    LIMITS.maximumConsumedRequestIds
  ) {
    issues.push(
      createIssue(
        CODE.RESOURCE_LIMIT_EXCEEDED,
        "consumedRequestIds",
        "Insufficient request-history capacity.",
      ),
    );
  }

  return createReport(issues, {
    nextState,

    cleanupOperation,

    timeoutDetected: timeoutReport.timedOut,

    structurallyEligible: issues.length === 0,

    runtimeTransitionAuthorized: false,
  });
}

/* =========================================================
 * Session transition proposals
 * ========================================================= */

export function createKernelSessionTransitionProposal(input = {}) {
  return safelyCreateProposal(() => {
    const validation = validateKernelSessionTransitionCompatibility(input);

    if (!validation.valid) {
      return createBlockedProposal(validation.issues);
    }

    const {
      request,

      collection,

      nowMs,
    } = input;

    const session = collection.sessions.find(
      (entry) => entry.id === request.sessionId,
    );

    const nextState = validation.nextState;

    const terminal = isKernelSessionTerminalState(nextState);

    const nextSession = {
      ...cloneData(session),

      revision: incrementRevision(session.revision),

      state: nextState,

      updatedAtMs: nowMs,

      closedAtMs: terminal ? nowMs : null,

      terminalReason: terminal ? request.reason : null,

      readiness: createKernelSessionReadiness(nextState),
    };

    const sessionReport = validateKernelSessionDescriptor(nextSession);

    if (!sessionReport.valid) {
      return createBlockedProposal(sessionReport.issues);
    }

    const after = {
      ...cloneData(collection),

      revision: incrementRevision(collection.revision),

      sessions: collection.sessions.map((entry) =>
        entry.id === nextSession.id ? nextSession : entry,
      ),

      consumedRequestIds: [...collection.consumedRequestIds, request.id],
    };

    const afterReport = validateKernelSessionCollection(after);

    if (!afterReport.valid) {
      return createBlockedProposal(afterReport.issues);
    }

    return createSuccessfulProposal({
      requestId: request.id,

      operation: request.operation,

      session: nextSession,

      before: collection,

      after,
    });
  });
}

/* =========================================================
 * Deterministic proposal validation
 * ========================================================= */

export function validateKernelSessionProposal(proposal, input) {
  const report = validateKernelSessionData(proposal);

  if (!report.valid) {
    return report;
  }

  const expected =
    proposal?.operation === "create"
      ? createKernelSessionCreationProposal(input)
      : createKernelSessionTransitionProposal(input);

  if (
    !expected.valid ||
    proposal?.valid !== true ||
    !equalData(proposal, expected)
  ) {
    return createReport([
      createIssue(
        CODE.INVALID_REQUEST,
        "proposal",
        "Proposal does not match deterministic reconstruction.",
      ),
    ]);
  }

  return createReport([], {
    proposalValidated: true,

    proposalApplied: false,

    proposalCommitted: false,
  });
}

/* =========================================================
 * Specialized session contracts
 * ========================================================= */

function createSpecializedContract(input, operation) {
  if (input?.request?.operation !== operation) {
    return createBlockedProposal([
      createIssue(
        CODE.INVALID_REQUEST,
        "request.operation",
        "Request does not match the required operation.",
      ),
    ]);
  }

  return createKernelSessionTransitionProposal(input);
}

export function createKernelSessionDeclaration(input) {
  return createSpecializedContract(input, OPERATION.DECLARE);
}

export function createKernelSessionReadinessContract(input) {
  return createSpecializedContract(input, OPERATION.VALIDATE);
}

export function createKernelSessionSuspensionContract(input) {
  return createSpecializedContract(input, OPERATION.PLAN_SUSPENSION);
}

export function createKernelSessionResumptionContract(input) {
  return createSpecializedContract(input, OPERATION.PLAN_RESUMPTION);
}

export function createKernelSessionClosurePlan(input) {
  return createSpecializedContract(input, OPERATION.PLAN_CLOSURE);
}

export function createKernelSessionClosureContract(input) {
  return createSpecializedContract(input, OPERATION.CLOSE_CONTRACT);
}

export function createKernelSessionCancellationContract(input) {
  return createSpecializedContract(input, OPERATION.CANCEL);
}

export function createKernelSessionTimeoutContract(input) {
  return createSpecializedContract(input, OPERATION.TIMEOUT);
}

export function createKernelSessionFailureContract(input) {
  return createSpecializedContract(input, OPERATION.FAIL);
}

/* =========================================================
 * Cancellation and timeout request factories
 * ========================================================= */

export function createKernelSessionCancellationRequest(input = {}) {
  return createKernelSessionTransitionRequest({
    ...input,

    operation: OPERATION.CANCEL,

    reason: input.reason ?? "cancellation-declared",
  });
}

export function createKernelSessionTimeoutRequest(input = {}) {
  return createKernelSessionTransitionRequest({
    ...input,

    operation: OPERATION.TIMEOUT,

    reason: input.reason ?? "session-deadline-reached",
  });
}

export function createKernelSessionClosureRequest(input = {}) {
  return createKernelSessionTransitionRequest({
    ...input,

    operation: OPERATION.PLAN_CLOSURE,

    reason: input.reason ?? "closure-planned",
  });
}

/* =========================================================
 * Read-only selectors
 * ========================================================= */

export function getKernelSessions(collection) {
  return validateKernelSessionCollection(collection).valid
    ? immutableCopy(collection.sessions)
    : Object.freeze([]);
}

export function getKernelSessionById(collection, sessionId) {
  return (
    getKernelSessions(collection).find((session) => session.id === sessionId) ??
    null
  );
}

export function getKernelSessionsByWorkspace(collection, workspaceId) {
  return deepFreeze(
    getKernelSessions(collection).filter(
      (session) => session.workspace.workspaceId === workspaceId,
    ),
  );
}

export function getKernelSessionsByOwner(collection, ownerId, ownerType) {
  return deepFreeze(
    getKernelSessions(collection).filter(
      (session) =>
        session.owner.ownerId === ownerId &&
        session.owner.ownerType === ownerType,
    ),
  );
}

export function getOpenKernelSessions(collection) {
  return deepFreeze(
    getKernelSessions(collection).filter(
      (session) => !isKernelSessionTerminalState(session.state),
    ),
  );
}

export function getClosedKernelSessions(collection) {
  return deepFreeze(
    getKernelSessions(collection).filter((session) =>
      isKernelSessionTerminalState(session.state),
    ),
  );
}

export function getKernelSessionState(session) {
  return validateKernelSessionDescriptor(session).valid ? session.state : null;
}

export function getKernelSessionRevision(session) {
  return validateKernelSessionDescriptor(session).valid
    ? session.revision
    : null;
}

export function getKernelSessionOwner(session) {
  return validateKernelSessionDescriptor(session).valid
    ? immutableCopy(session.owner)
    : null;
}

export function getKernelSessionWorkspace(session) {
  return validateKernelSessionDescriptor(session).valid
    ? immutableCopy(session.workspace)
    : null;
}

export function getKernelSessionResources(session) {
  return validateKernelSessionDescriptor(session).valid
    ? immutableCopy(session.resources)
    : Object.freeze([]);
}

export function getKernelSessionReadiness(session) {
  return validateKernelSessionDescriptor(session).valid
    ? immutableCopy(session.readiness)
    : null;
}

export function getKernelSessionLifecycleReference(session) {
  return validateKernelSessionDescriptor(session).valid
    ? immutableCopy(session.lifecycleReference)
    : null;
}

export function getKernelSessionRequiredCapabilities(session) {
  return validateKernelSessionDescriptor(session).valid
    ? immutableCopy(session.requiredCapabilityIds)
    : Object.freeze([]);
}

export function isKernelSessionOpen(session) {
  return (
    validateKernelSessionDescriptor(session).valid &&
    !isKernelSessionTerminalState(session.state)
  );
}

export function isKernelSessionStructurallyValidated(session) {
  return (
    validateKernelSessionDescriptor(session).valid &&
    session.state === STATE.STRUCTURALLY_VALIDATED
  );
}

export function isKernelSessionRuntimeActive() {
  return false;
}

export function isKernelSessionRuntimeVerified() {
  return false;
}

export function isKernelSessionExecutionAuthorized() {
  return false;
}

export function isKernelSessionExecutionEnabled() {
  return false;
}

export function isKernelSessionCreationEnabled() {
  return false;
}

export function isKernelSessionPersistenceEnabled() {
  return false;
}

/* =========================================================
 * Session collection statistics
 * ========================================================= */

export function getKernelSessionStatistics(collection) {
  const report = validateKernelSessionCollection(collection);

  const sessions = report.valid ? collection.sessions : [];

  const states = Object.fromEntries(
    KERNEL_SESSION_CONTRACT_STATES.map((state) => [
      state,

      sessions.filter((session) => session.state === state).length,
    ]),
  );

  const openSessionCount = sessions.filter(
    (session) => !isKernelSessionTerminalState(session.state),
  ).length;

  return deepFreeze({
    valid: report.valid,

    totalSessions: sessions.length,

    openSessionCount,

    terminalSessionCount: sessions.length - openSessionCount,

    plannedSessionCount: states[STATE.PLANNED],

    declaredSessionCount: states[STATE.DECLARED],

    structurallyValidatedSessionCount: states[STATE.STRUCTURALLY_VALIDATED],

    cancelledSessionCount: states[STATE.CANCELLED],

    timedOutSessionCount: states[STATE.TIMED_OUT],

    failedSessionCount: states[STATE.FAILED],

    resourceDescriptorCount: sessions.reduce(
      (total, session) => total + session.resources.length,

      0,
    ),

    allocatedResourceCount: 0,

    runtimeActiveSessionCount: 0,

    executionAuthorizedSessionCount: 0,

    consumedRequestCount: report.valid
      ? collection.consumedRequestIds.length
      : 0,

    maximumSessions: LIMITS.maximumSessions,

    remainingSessionCapacity: report.valid
      ? LIMITS.maximumSessions - sessions.length
      : 0,

    states,

    executionEnabled: false,
  });
}

/* =========================================================
 * Explicitly blocked runtime operations
 * ========================================================= */

function createRuntimeBlockedResult(operation) {
  return createReport(
    [
      createIssue(
        CODE.EXECUTION_FORBIDDEN,
        operation,
        "Runtime session operations are disabled.",
      ),
    ],

    {
      operation,

      status: KERNEL_SESSION_RESULT_STATUS.BLOCKED,

      executed: false,

      committed: false,

      applied: false,
    },
  );
}

export function createRuntimeKernelSession() {
  return createRuntimeBlockedResult("create-runtime-session");
}

export function activateRuntimeKernelSession() {
  return createRuntimeBlockedResult("activate-runtime-session");
}

export function suspendRuntimeKernelSession() {
  return createRuntimeBlockedResult("suspend-runtime-session");
}

export function resumeRuntimeKernelSession() {
  return createRuntimeBlockedResult("resume-runtime-session");
}

export function closeRuntimeKernelSession() {
  return createRuntimeBlockedResult("close-runtime-session");
}

export function allocateKernelSessionResource() {
  return createRuntimeBlockedResult("allocate-session-resource");
}

export function releaseKernelSessionResource() {
  return createRuntimeBlockedResult("release-session-resource");
}

export function authorizeKernelSessionExecution() {
  return createRuntimeBlockedResult("authorize-session-execution");
}

export function applyKernelSessionProposal() {
  return createRuntimeBlockedResult("apply-session-proposal");
}

export function persistKernelSessionCollection() {
  return createRuntimeBlockedResult("persist-session-collection");
}

/* =========================================================
 * Upstream integration diagnostics
 * ========================================================= */

const UPSTREAM_MODULES = Object.freeze([
  {
    id: "configuration",

    path: "../config/cadKernelConfig.js",

    module: cadKernelConfig,
  },

  {
    id: "constants",

    path: "../constants/cadKernelConstants.js",

    module: cadKernelConstants,
  },

  {
    id: "utilities",

    path: "../utils/cadKernelUtils.js",

    module: cadKernelUtils,
  },

  {
    id: "types",

    path: "./kernelTypes.js",

    module: kernelTypes,
  },

  {
    id: "validation",

    path: "./kernelValidation.js",

    module: kernelValidation,
  },

  {
    id: "registry",

    path: "./kernelRegistry.js",

    module: kernelRegistry,
  },

  {
    id: "capabilities",

    path: "./kernelCapabilities.js",

    module: kernelCapabilities,
  },
]);

export function inspectKernelSessionDependencies() {
  const modules = UPSTREAM_MODULES.map((dependency) => {
    const exports = Object.keys(dependency.module).sort();

    return {
      id: dependency.id,

      path: dependency.path,

      namespaceAvailable: true,

      exportCount: exports.length,

      exports: exports.slice(0, 512),

      exportsTruncated: exports.length > 512,

      semanticCompatibilityVerified: false,

      importSideEffectsVerified: false,

      status: "unverified",
    };
  });

  const lifecycleFunctions = {
    createKernelLifecycleIdentifier,

    createKernelLifecycleSignature,

    createKernelLifecycleSnapshot,

    createKernelLifecycleRevisionToken,

    validateKernelLifecycleRevisionToken,

    validateKernelLifecycleReferenceRevision,

    validateKernelLifecycleSnapshot,

    validateKernelLifecycleData,

    inspectKernelLifecycleReadiness,

    validateKernelLifecycleCapabilityCompatibility,
  };

  const lifecycleContracts = Object.entries(lifecycleFunctions).map(
    ([name, value]) => ({
      name,

      available: typeof value === "function",
    }),
  );

  return deepFreeze({
    moduleCount: modules.length + 1,

    modules,

    lifecycle: {
      path: "./kernelLifecycle.js",

      contracts: lifecycleContracts,

      requiredExportsAvailable: lifecycleContracts.every(
        (entry) => entry.available,
      ),

      actualRepositoryVerified: false,
    },

    upstreamIntegrationVerified: false,

    runtimeVerified: false,
  });
}

/* =========================================================
 * Restriction diagnostics
 * ========================================================= */

export function inspectKernelSessionRestrictions() {
  const entries = Object.entries(KERNEL_SESSION_RESTRICTIONS).map(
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

    runtimeEnforcementVerified: false,
  });
}

/* =========================================================
 * Transition table diagnostics
 * ========================================================= */

export function inspectKernelSessionTransitions() {
  const issues = [];

  let transitionCount = 0;

  Object.entries(KERNEL_SESSION_TRANSITIONS).forEach(([from, operations]) => {
    Object.entries(operations).forEach(([operation, to]) => {
      transitionCount += 1;

      issues.push(
        ...validateKernelSessionTransition({
          from,

          operation,

          to,
        }).issues,
      );
    });
  });

  KERNEL_SESSION_TERMINAL_STATES.forEach((state) => {
    if (getKernelSessionAllowedOperations(state).length > 0) {
      issues.push(
        createIssue(
          CODE.INVALID_TRANSITION,
          state,
          "Terminal session has outgoing transitions.",
        ),
      );
    }
  });

  return createReport(issues, {
    transitionCount,

    runtimeTransitionsEnabled: false,
  });
}

/* =========================================================
 * Compatibility diagnostics
 * ========================================================= */

export function validateKernelSessionCompatibility() {
  const dependencies = inspectKernelSessionDependencies();

  const restrictions = inspectKernelSessionRestrictions();

  const transitions = inspectKernelSessionTransitions();

  const lifecycle = validateKernelLifecycleCompatibility();

  const issues = [...transitions.issues, ...lifecycle.issues];

  if (!restrictions.valid) {
    issues.push(
      createIssue(
        CODE.UNAUTHORIZED_ACTIVATION,
        "restrictions",
        "Session restriction is enabled.",
      ),
    );
  }

  if (!dependencies.lifecycle.requiredExportsAvailable) {
    issues.push(
      createIssue(
        CODE.UPSTREAM_UNVERIFIED,
        "lifecycle",
        "Required lifecycle exports are unavailable.",
      ),
    );
  }

  issues.push(
    createIssue(
      CODE.UPSTREAM_UNVERIFIED,
      "upstream",
      "Actual upstream session integration requires verification.",
    ),
  );

  return createReport(issues, {
    status: "unverified",

    dependencies,

    restrictions,

    transitions,

    lifecycle,

    integrationReady: false,

    upstreamIntegrationVerified: false,
  });
}

/* =========================================================
 * Deterministic self-check fixtures
 *
 * No runtime or native resources are created.
 * ========================================================= */

function createSessionFixture() {
  const lifecycle = createKernelLifecycleSnapshot({
    kernelId: "session-fixture-kernel",

    registryReference: createKernelLifecycleReference({
      id: "session-fixture-registry",
    }),

    capabilityReference: createKernelLifecycleReference({
      id: "session-fixture-capabilities",
    }),
  });

  const owner = createKernelSessionOwner({
    ownerId: "fixture-owner",
  });

  const workspace = createKernelSessionWorkspace({
    workspaceId: "fixture-workspace",

    revision: 1,

    contentToken: "fixture-workspace-content",
  });

  const collection = createKernelSessionCollection({
    lifecycle,
  });

  return {
    lifecycle,

    owner,

    workspace,

    collection,
  };
}

function createSessionFixtureProposal(fixture = createSessionFixture()) {
  const request = createKernelSessionCreationRequest({
    ...fixture,

    requestedAtMs: 1000,

    timeoutMs: 30000,
  });

  const input = {
    ...fixture,

    request,

    nowMs: 1100,
  };

  const proposal = createKernelSessionCreationProposal(input);

  if (!proposal.valid) {
    throw new KernelSessionError("Fixture creation failed.", proposal);
  }

  return {
    ...fixture,

    request,

    input,

    proposal,

    session: proposal.session,
  };
}

function createFixtureTransition(fixture, operation, nowMs = 1200) {
  const collection = fixture.proposal.after;

  const request = createKernelSessionTransitionRequest({
    collection,

    sessionId: fixture.session.id,

    operation,

    owner: fixture.owner,

    requestedAtMs: nowMs,

    reason: "fixture-transition",
  });

  return createKernelSessionTransitionProposal({
    collection,

    request,

    lifecycle: fixture.lifecycle,

    workspace: fixture.workspace,

    owner: fixture.owner,

    nowMs,
  });
}

/* =========================================================
 * Local self-checks
 * ========================================================= */

export function runKernelSessionSelfChecks() {
  const checks = [];

  function check(id, label, evaluate) {
    try {
      const passed = evaluate() === true;

      checks.push({
        id,

        label,

        passed,

        status: passed ? "passed" : "failed",

        evidence: "local-contract-self-check",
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

        evidence: "local-contract-self-check",
      });
    }
  }

  check("session-001", "Coordinate compatibility", () =>
    equalData(KERNEL_SESSION_COORDINATES, KERNEL_LIFECYCLE_COORDINATES),
  );

  check(
    "session-002",
    "Restrictions remain disabled",
    () => inspectKernelSessionRestrictions().valid,
  );

  check(
    "session-003",
    "Transition table validity",
    () => inspectKernelSessionTransitions().valid,
  );

  check(
    "session-004",
    "Deterministic identifiers",
    () =>
      createKernelSessionIdentifier({
        a: 1,
        b: 2,
      }) ===
      createKernelSessionIdentifier({
        b: 2,
        a: 1,
      }),
  );

  check(
    "session-005",
    "Invalid identifiers rejected",
    () => !isKernelSessionIdentifier("__proto__"),
  );

  check(
    "session-006",
    "Invalid revisions rejected",
    () => !isKernelSessionRevision(-1) && !isKernelSessionRevision(1.5),
  );

  check(
    "session-007",
    "Non-finite data rejected",
    () =>
      !validateKernelSessionData({
        value: Infinity,
      }).valid,
  );

  check("session-008", "Circular data rejected", () => {
    const value = {};

    value.self = value;

    return !validateKernelSessionData(value).valid;
  });

  check(
    "session-009",
    "Owner descriptor validation",
    () => validateKernelSessionOwner(createSessionFixture().owner).valid,
  );

  check(
    "session-010",
    "Authenticated ownership cannot be forged",
    () =>
      !validateKernelSessionOwner({
        ...createSessionFixture().owner,

        identityAuthenticated: true,
      }).valid,
  );

  check(
    "session-011",
    "Workspace descriptor validation",
    () =>
      validateKernelSessionWorkspace(createSessionFixture().workspace).valid,
  );

  check("session-012", "Workspace revision mismatch", () => {
    const { workspace } = createSessionFixture();

    return !validateKernelSessionWorkspaceRevision(
      workspace,

      {
        ...workspace,

        revision: workspace.revision + 1,
      },
    ).valid;
  });

  check("session-013", "Workspace content mismatch", () => {
    const { workspace } = createSessionFixture();

    return !validateKernelSessionWorkspaceRevision(
      workspace,

      {
        ...workspace,

        contentToken: "changed",
      },
    ).valid;
  });

  check("session-014", "Lifecycle reference validation", () => {
    const { lifecycle } = createSessionFixture();

    return validateKernelSessionLifecycleReference(
      createKernelSessionLifecycleReference(lifecycle),
    ).valid;
  });

  check("session-015", "Stale lifecycle revision rejected", () => {
    const { lifecycle } = createSessionFixture();

    return !validateKernelSessionLifecycleRevision(
      createKernelSessionLifecycleReference(lifecycle),

      {
        ...lifecycle,

        revision: lifecycle.revision + 1,
      },
    ).valid;
  });

  check("session-016", "Stale registry reference rejected", () => {
    const { lifecycle } = createSessionFixture();

    return !validateKernelSessionLifecycleRevision(
      createKernelSessionLifecycleReference(lifecycle),

      {
        ...lifecycle,

        registryReference: {
          ...lifecycle.registryReference,

          revision: 1,
        },
      },
    ).valid;
  });

  check("session-017", "Stale capability reference rejected", () => {
    const { lifecycle } = createSessionFixture();

    return !validateKernelSessionLifecycleRevision(
      createKernelSessionLifecycleReference(lifecycle),

      {
        ...lifecycle,

        capabilityReference: {
          ...lifecycle.capabilityReference,

          revision: 1,
        },
      },
    ).valid;
  });

  check(
    "session-018",
    "Empty collection validation",
    () =>
      validateKernelSessionCollection(createSessionFixture().collection).valid,
  );

  check(
    "session-019",
    "Creation request validation",
    () =>
      validateKernelSessionCreationRequest(
        createSessionFixtureProposal().request,
      ).valid,
  );

  check("session-020", "Creation proposal remains unapplied", () => {
    const fixture = createSessionFixtureProposal();

    return (
      fixture.proposal.valid &&
      !fixture.proposal.applied &&
      !fixture.proposal.committed &&
      fixture.collection.sessions.length === 0 &&
      fixture.proposal.after.sessions.length === 1
    );
  });

  check("session-021", "Planned session descriptor", () => {
    const { session } = createSessionFixtureProposal();

    return (
      session.state === STATE.PLANNED &&
      validateKernelSessionDescriptor(session).valid
    );
  });

  check("session-022", "Deep descriptor immutability", () => {
    const { session } = createSessionFixtureProposal();

    return (
      Object.isFrozen(session) &&
      Object.isFrozen(session.owner) &&
      Object.isFrozen(session.workspace) &&
      Object.isFrozen(session.resources)
    );
  });

  check(
    "session-023",
    "Runtime-active state rejected",
    () =>
      !validateKernelSessionDescriptor({
        ...createSessionFixtureProposal().session,

        state: STATE.RUNTIME_ACTIVE,
      }).valid,
  );

  check(
    "session-024",
    "Execution authorization rejected",
    () =>
      !validateKernelSessionDescriptor({
        ...createSessionFixtureProposal().session,

        executionAuthorized: true,
      }).valid,
  );

  check("session-025", "Session revision token validation", () => {
    const { session } = createSessionFixtureProposal();

    return validateKernelSessionRevisionToken(
      createKernelSessionRevisionToken(session),

      session,
    ).valid;
  });

  check("session-026", "Stale session revision rejected", () => {
    const { session } = createSessionFixtureProposal();

    return !validateKernelSessionRevisionToken(
      createKernelSessionRevisionToken(session),

      {
        ...session,

        revision: session.revision + 1,
      },
    ).valid;
  });

  check("session-027", "Stale collection rejected", () => {
    const fixture = createSessionFixtureProposal();

    return !validateKernelSessionCollectionToken(
      createKernelSessionCollectionToken(fixture.collection),

      fixture.proposal.after,
    ).valid;
  });

  check("session-028", "Duplicate creation request rejected", () => {
    const fixture = createSessionFixtureProposal();

    return !createKernelSessionCreationProposal({
      ...fixture.input,

      collection: fixture.proposal.after,
    }).valid;
  });

  check("session-029", "Exclusive workspace isolation", () => {
    const fixture = createSessionFixtureProposal();

    return !inspectKernelSessionIsolation({
      collection: fixture.proposal.after,

      workspace: fixture.workspace,
    }).valid;
  });

  check("session-030", "Declared owner mismatch rejected", () => {
    const fixture = createSessionFixtureProposal();

    return !validateKernelSessionOwnership(
      fixture.session,

      createKernelSessionOwner({
        ownerId: "another-owner",
      }),
    ).valid;
  });

  check("session-031", "Concurrent request rejected", () => {
    const fixture = createSessionFixtureProposal();

    return !inspectKernelSessionConcurrency({
      collection: fixture.proposal.after,

      sessionId: fixture.session.id,

      requestId: "request-a",

      pendingRequests: [
        {
          requestId: "request-b",

          sessionId: fixture.session.id,
        },
      ],
    }).valid;
  });

  check("session-032", "Session declaration proposal", () => {
    const proposal = createFixtureTransition(
      createSessionFixtureProposal(),

      OPERATION.DECLARE,
    );

    return proposal.valid && proposal.session.state === STATE.DECLARED;
  });

  check(
    "session-033",
    "Unsupported direct validation rejected",
    () =>
      !canTransitionKernelSession(
        STATE.PLANNED,

        OPERATION.VALIDATE,
      ),
  );

  check("session-034", "Unready lifecycle blocks readiness", () => {
    const fixture = createSessionFixtureProposal();

    const declared = createFixtureTransition(
      fixture,

      OPERATION.DECLARE,
    );

    if (!declared.valid) {
      return false;
    }

    return !createFixtureTransition(
      {
        ...fixture,

        proposal: declared,

        session: declared.session,
      },

      OPERATION.VALIDATE,

      1300,
    ).valid;
  });

  check("session-035", "Timeout boundary detection", () => {
    const { session } = createSessionFixtureProposal();

    return (
      inspectKernelSessionTimeout(
        session,

        session.deadlineMs - 1,
      ).valid &&
      inspectKernelSessionTimeout(
        session,

        session.deadlineMs,
      ).timedOut
    );
  });

  check(
    "session-036",
    "Premature timeout rejected",
    () =>
      !createFixtureTransition(
        createSessionFixtureProposal(),

        OPERATION.TIMEOUT,

        1200,
      ).valid,
  );

  check("session-037", "Timeout contract", () => {
    const fixture = createSessionFixtureProposal();

    const proposal = createFixtureTransition(
      fixture,

      OPERATION.TIMEOUT,

      fixture.session.deadlineMs,
    );

    return proposal.valid && proposal.session.state === STATE.TIMED_OUT;
  });

  check("session-038", "Cancellation contract", () => {
    const proposal = createFixtureTransition(
      createSessionFixtureProposal(),

      OPERATION.CANCEL,
    );

    return proposal.valid && proposal.session.state === STATE.CANCELLED;
  });

  check("session-039", "Closure planning", () => {
    const proposal = createFixtureTransition(
      createSessionFixtureProposal(),

      OPERATION.PLAN_CLOSURE,
    );

    return proposal.valid && proposal.session.state === STATE.CLOSURE_PLANNED;
  });

  check("session-040", "Contract closure", () => {
    const fixture = createSessionFixtureProposal();

    const planned = createFixtureTransition(
      fixture,

      OPERATION.PLAN_CLOSURE,
    );

    if (!planned.valid) {
      return false;
    }

    const closed = createFixtureTransition(
      {
        ...fixture,

        proposal: planned,

        session: planned.session,
      },

      OPERATION.CLOSE_CONTRACT,

      1300,
    );

    return (
      closed.valid &&
      closed.session.state === STATE.CONTRACT_CLOSED &&
      !closed.runtimeSessionCreated
    );
  });

  check(
    "session-041",
    "Terminal sessions cannot reopen",
    () => getKernelSessionAllowedOperations(STATE.CONTRACT_CLOSED).length === 0,
  );

  check("session-042", "Native resource allocation rejected", () => {
    const { session } = createSessionFixtureProposal();

    const resource = createKernelSessionResource({
      sessionId: session.id,

      lifecycleId: session.lifecycleReference.lifecycleId,

      workspaceId: session.workspace.workspaceId,

      type: KERNEL_LIFECYCLE_RESOURCE_TYPE.NATIVE_HANDLE,
    });

    return !validateKernelSessionResource({
      ...resource,

      allocated: true,
    }).valid;
  });

  check(
    "session-043",
    "Runtime session creation blocked",
    () => !createRuntimeKernelSession().valid,
  );

  check(
    "session-044",
    "Runtime activation blocked",
    () => !activateRuntimeKernelSession().valid,
  );

  check(
    "session-045",
    "Execution authorization blocked",
    () => !authorizeKernelSessionExecution().valid,
  );

  check(
    "session-046",
    "Proposal application blocked",
    () => !applyKernelSessionProposal().valid,
  );

  check(
    "session-047",
    "Session persistence blocked",
    () => !persistKernelSessionCollection().valid,
  );

  check("session-048", "Read-only collection selectors", () =>
    Object.isFrozen(
      getKernelSessions(createSessionFixtureProposal().proposal.after),
    ),
  );

  check("session-049", "Deterministic proposal reconstruction", () => {
    const fixture = createSessionFixtureProposal();

    return validateKernelSessionProposal(
      fixture.proposal,

      fixture.input,
    ).valid;
  });

  check(
    "session-050",
    "Previous acceptance gates preserved",
    () =>
      KERNEL_SESSION_ACCEPTANCE_GATES.deferredPhaseThreeSteps === 5 &&
      !KERNEL_SESSION_ACCEPTANCE_GATES.phaseFourTechnicallyAccepted &&
      !KERNEL_SESSION_ACCEPTANCE_GATES.phaseFiveTechnicallyAccepted &&
      !KERNEL_SESSION_ACCEPTANCE_GATES.phaseSixTechnicallyAccepted,
  );

  check(
    "session-051",
    "Upstream integration remains unverified",
    () => !validateKernelSessionCompatibility().valid,
  );

  check("session-052", "Resource sharing remains disabled", () => {
    const { session } = createSessionFixtureProposal();

    const resource = createKernelSessionResource({
      sessionId: session.id,

      lifecycleId: session.lifecycleReference.lifecycleId,

      workspaceId: session.workspace.workspaceId,

      type: KERNEL_LIFECYCLE_RESOURCE_TYPE.MEMORY_BUFFER,
    });

    return !validateKernelSessionResource({
      ...resource,

      shared: true,
    }).valid;
  });

  const passed = checks.filter((entry) => entry.passed).length;

  const failed = checks.length - passed;

  return deepFreeze({
    version: KERNEL_SESSION_VERSION,

    phase: KERNEL_SESSION_PHASE,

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

    executionAuthorized: false,

    technicalAcceptancePassed: false,
  });
}

/* =========================================================
 * Integration diagnostics
 * ========================================================= */

export function createKernelSessionDiagnostics({
  collection = null,

  includeSelfChecks = false,
} = {}) {
  const compatibility = validateKernelSessionCompatibility();

  const collectionValidation =
    collection === null ? null : validateKernelSessionCollection(collection);

  const selfChecks = includeSelfChecks ? runKernelSessionSelfChecks() : null;

  return deepFreeze({
    version: KERNEL_SESSION_VERSION,

    phase: KERNEL_SESSION_PHASE,

    contractVersion: KERNEL_SESSION_CONTRACT_VERSION,

    mode: KERNEL_SESSION_MODE,

    status: "unverified",

    coordinates: KERNEL_SESSION_COORDINATES,

    restrictions: KERNEL_SESSION_RESTRICTIONS,

    acceptanceGates: KERNEL_SESSION_ACCEPTANCE_GATES,

    limits: KERNEL_SESSION_LIMITS,

    compatibility,

    collectionValidation,

    statistics: collectionValidation?.valid
      ? getKernelSessionStatistics(collection)
      : null,

    selfChecks,

    localSelfChecksExecuted: selfChecks !== null,

    upstreamIntegrationVerified: false,

    liveWorkspaceVerified: false,

    runtimeIsolationVerified: false,

    runtimeConcurrencyVerified: false,

    runtimeSessionCreated: false,

    runtimeActive: false,

    runtimeVerified: false,

    nativeResourcesAllocated: false,

    executionEnabled: false,

    executionAuthorized: false,

    workspaceMutated: false,

    collectionMutated: false,

    persistenceEnabled: false,

    technicallyAccepted: false,

    deferredPhaseThreeSteps: 5,
  });
}

export function getKernelSessionFailedChecks(report) {
  const checks = report?.selfChecks?.checks ?? report?.checks ?? [];

  if (!Array.isArray(checks)) {
    return Object.freeze([]);
  }

  return immutableCopy(checks.filter((entry) => entry?.passed === false));
}

export function serializeKernelSessionReport(report, spacing = 2) {
  const safeSpacing = Number.isInteger(spacing)
    ? Math.max(0, Math.min(4, spacing))
    : 2;

  return JSON.stringify(
    cloneData(report),

    null,

    safeSpacing,
  );
}

export function printKernelSessionReport(report) {
  return serializeKernelSessionReport(report);
}

/* =========================================================
 * Public implementation status
 * ========================================================= */

export function getKernelSessionStatus() {
  return deepFreeze({
    version: KERNEL_SESSION_VERSION,

    phase: KERNEL_SESSION_PHASE,

    mode: KERNEL_SESSION_MODE,

    descriptorManagementAvailable: true,

    ownershipContractsAvailable: true,

    workspaceAssociationAvailable: true,

    lifecycleRevisionValidationAvailable: true,

    sessionRevisionValidationAvailable: true,

    collectionRevisionValidationAvailable: true,

    isolationContractsAvailable: true,

    concurrencyContractsAvailable: true,

    cancellationContractsAvailable: true,

    timeoutContractsAvailable: true,

    closureContractsAvailable: true,

    runtimeSessionCreationEnabled: false,

    runtimeSessionActivationEnabled: false,

    runtimeSessionClosureEnabled: false,

    runtimeVerified: false,

    executionEnabled: false,

    executionAuthorized: false,

    persistenceEnabled: false,

    upstreamIntegrationVerified: false,

    technicalAcceptancePassed: false,

    deferredPhaseThreeSteps: 5,
  });
}

/* =========================================================
 * Default read-only session service
 * ========================================================= */

const kernelSessionService = Object.freeze({
  version: KERNEL_SESSION_VERSION,

  phase: KERNEL_SESSION_PHASE,

  mode: KERNEL_SESSION_MODE,

  states: KERNEL_SESSION_STATE,

  operations: KERNEL_SESSION_OPERATION,

  limits: KERNEL_SESSION_LIMITS,

  restrictions: KERNEL_SESSION_RESTRICTIONS,

  createIdentifier: createKernelSessionIdentifier,

  createSignature: createKernelSessionSignature,

  validateData: validateKernelSessionData,

  createOwner: createKernelSessionOwner,

  validateOwner: validateKernelSessionOwner,

  validateOwnership: validateKernelSessionOwnership,

  createWorkspace: createKernelSessionWorkspace,

  validateWorkspace: validateKernelSessionWorkspace,

  validateWorkspaceRevision: validateKernelSessionWorkspaceRevision,

  createLifecycleReference: createKernelSessionLifecycleReference,

  validateLifecycleReference: validateKernelSessionLifecycleReference,

  validateLifecycleRevision: validateKernelSessionLifecycleRevision,

  createResource: createKernelSessionResource,

  validateResource: validateKernelSessionResource,

  validateResources: validateKernelSessionResources,

  createDescriptor: createKernelSessionDescriptor,

  tryCreateDescriptor: tryCreateKernelSessionDescriptor,

  validateDescriptor: validateKernelSessionDescriptor,

  createRevisionToken: createKernelSessionRevisionToken,

  validateRevisionToken: validateKernelSessionRevisionToken,

  createCollection: createKernelSessionCollection,

  validateCollection: validateKernelSessionCollection,

  createCollectionToken: createKernelSessionCollectionToken,

  validateCollectionToken: validateKernelSessionCollectionToken,

  inspectIsolation: inspectKernelSessionIsolation,

  inspectConcurrency: inspectKernelSessionConcurrency,

  inspectReadiness: inspectKernelSessionReadiness,

  inspectTimeout: inspectKernelSessionTimeout,

  getAllowedOperations: getKernelSessionAllowedOperations,

  getNextState: getKernelSessionNextState,

  canTransition: canTransitionKernelSession,

  validateTransition: validateKernelSessionTransition,

  createCreationRequest: createKernelSessionCreationRequest,

  tryCreateCreationRequest: tryCreateKernelSessionCreationRequest,

  validateCreationRequest: validateKernelSessionCreationRequest,

  validateCreationCompatibility: validateKernelSessionCreationCompatibility,

  createCreationProposal: createKernelSessionCreationProposal,

  createTransitionRequest: createKernelSessionTransitionRequest,

  tryCreateTransitionRequest: tryCreateKernelSessionTransitionRequest,

  validateTransitionRequest: validateKernelSessionTransitionRequest,

  validateTransitionCompatibility: validateKernelSessionTransitionCompatibility,

  createTransitionProposal: createKernelSessionTransitionProposal,

  validateProposal: validateKernelSessionProposal,

  createDeclaration: createKernelSessionDeclaration,

  createReadinessContract: createKernelSessionReadinessContract,

  createSuspensionContract: createKernelSessionSuspensionContract,

  createResumptionContract: createKernelSessionResumptionContract,

  createClosurePlan: createKernelSessionClosurePlan,

  createClosureContract: createKernelSessionClosureContract,

  createCancellationRequest: createKernelSessionCancellationRequest,

  createCancellationContract: createKernelSessionCancellationContract,

  createTimeoutRequest: createKernelSessionTimeoutRequest,

  createTimeoutContract: createKernelSessionTimeoutContract,

  createFailureContract: createKernelSessionFailureContract,

  getSessions: getKernelSessions,

  getSessionById: getKernelSessionById,

  getSessionsByWorkspace: getKernelSessionsByWorkspace,

  getSessionsByOwner: getKernelSessionsByOwner,

  getOpenSessions: getOpenKernelSessions,

  getClosedSessions: getClosedKernelSessions,

  getState: getKernelSessionState,

  getRevision: getKernelSessionRevision,

  getOwner: getKernelSessionOwner,

  getWorkspace: getKernelSessionWorkspace,

  getResources: getKernelSessionResources,

  getReadiness: getKernelSessionReadiness,

  getLifecycleReference: getKernelSessionLifecycleReference,

  getRequiredCapabilities: getKernelSessionRequiredCapabilities,

  getStatistics: getKernelSessionStatistics,

  isOpen: isKernelSessionOpen,

  isStructurallyValidated: isKernelSessionStructurallyValidated,

  isRuntimeActive: isKernelSessionRuntimeActive,

  isRuntimeVerified: isKernelSessionRuntimeVerified,

  isExecutionAuthorized: isKernelSessionExecutionAuthorized,

  isExecutionEnabled: isKernelSessionExecutionEnabled,

  createRuntimeSession: createRuntimeKernelSession,

  activateRuntimeSession: activateRuntimeKernelSession,

  suspendRuntimeSession: suspendRuntimeKernelSession,

  resumeRuntimeSession: resumeRuntimeKernelSession,

  closeRuntimeSession: closeRuntimeKernelSession,

  allocateResource: allocateKernelSessionResource,

  releaseResource: releaseKernelSessionResource,

  authorizeExecution: authorizeKernelSessionExecution,

  applyProposal: applyKernelSessionProposal,

  persistCollection: persistKernelSessionCollection,

  inspectDependencies: inspectKernelSessionDependencies,

  inspectRestrictions: inspectKernelSessionRestrictions,

  inspectTransitions: inspectKernelSessionTransitions,

  validateCompatibility: validateKernelSessionCompatibility,

  runSelfChecks: runKernelSessionSelfChecks,

  createDiagnostics: createKernelSessionDiagnostics,

  getFailedChecks: getKernelSessionFailedChecks,

  serializeReport: serializeKernelSessionReport,

  printReport: printKernelSessionReport,

  getStatus: getKernelSessionStatus,
});

export default kernelSessionService;

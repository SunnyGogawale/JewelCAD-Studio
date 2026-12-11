/**
 * JewelCAD Studio
 * Phase 3 — Step 3.2.3
 *
 * Centralized Project Repository
 *
 * Defines repository contracts, registration, selection,
 * capability checks, authorization gates, source isolation,
 * request cancellation and standardized responses.
 *
 * No concrete repository implementation is registered.
 * No backend or persistence operations are implemented.
 *
 * IMPORTANT:
 * - Step 3.1.3 remains deferred.
 * - Existing callable source contracts remain unverified.
 * - Explicit integration adapters are required.
 * - All unavailable integrations fail closed.
 * - Frontend permissions are not backend authorization.
 */

import * as applicationConfiguration from "../../../config/appConfig.js";

import * as projectConstants from "../constants/projectConstants.js";

import * as projectConfiguration from "../config/projectConfig.js";

import * as projectValidation from "../utils/projectValidation.js";

import * as projectUtils from "../utils/projectUtils.js";

import * as projectPermissions from "../utils/projectPermissions.js";

import * as projectMockData from "../data/projectMockData.js";

import * as projectActivityMockData from "../data/projectActivityMockData.js";

/* =========================================================
 * 1. Module metadata
 * ======================================================= */

export const PROJECT_REPOSITORY_VERSION = "1.0.0";

export const PROJECT_REPOSITORY_CONTRACT_VERSION = 1;

export const PROJECT_REPOSITORY_MODULE_ID = "project-repository";

/* =========================================================
 * 2. Repository contract sources
 *
 * These are repository transport identifiers.
 * Mapping to centralized application constants must
 * be verified by the configuration adapter.
 * ======================================================= */

export const PROJECT_REPOSITORY_SOURCES = Object.freeze({
  MOCK: "mock",

  LOCAL: "local",

  API: "api",

  UNAVAILABLE: "unavailable",
});

const SOURCES = PROJECT_REPOSITORY_SOURCES;

export const PROJECT_REPOSITORY_MODES = Object.freeze({
  READ_ONLY: "read-only",

  READ_WRITE: "read-write",

  DISABLED: "disabled",
});

const MODES = PROJECT_REPOSITORY_MODES;

/* =========================================================
 * 3. Repository operation contracts
 * ======================================================= */

export const PROJECT_REPOSITORY_OPERATIONS = Object.freeze({
  LIST: "listProjects",

  GET: "getProject",

  CREATE: "createProject",

  UPDATE: "updateProject",

  RENAME: "renameProject",

  DUPLICATE: "duplicateProject",

  DELETE: "deleteProject",

  ARCHIVE: "archiveProject",

  RESTORE: "restoreProject",

  STATISTICS: "getProjectStatistics",

  LIST_REVISIONS: "listProjectRevisions",

  GET_REVISION: "getProjectRevision",

  CREATE_REVISION: "createProjectRevision",

  RESTORE_REVISION: "restoreProjectRevision",

  TRANSITION_STATUS: "transitionProjectStatus",

  SUBMIT_REVIEW: "submitProjectReview",

  APPROVE_REVISION: "approveProjectRevision",

  REJECT_REVISION: "rejectProjectRevision",

  LIST_ACTIVITIES: "listProjectActivities",

  GET_ACTIVITY: "getProjectActivity",

  RECENT_ACTIVITIES: "getRecentProjectActivities",

  GET_WORKSPACE: "getProjectWorkspace",

  SAVE_WORKSPACE: "saveProjectWorkspace",

  IMPORT: "importProject",

  EXPORT: "exportProject",

  PRODUCTION_EXPORT: "exportProjectForProduction",

  VALIDATE_MANUFACTURING: "validateProjectManufacturing",
});

const OPERATIONS = PROJECT_REPOSITORY_OPERATIONS;

/* =========================================================
 * 4. Operation classifications
 * ======================================================= */

export const PROJECT_REPOSITORY_OPERATION_TYPES = Object.freeze({
  READ: "read",

  MUTATION: "mutation",

  COMPUTATION: "computation",

  EXCHANGE: "exchange",
});

const TYPES = PROJECT_REPOSITORY_OPERATION_TYPES;

/* =========================================================
 * 5. Operation metadata
 *
 * Permission names, lifecycle rules and application
 * feature identifiers are deliberately not duplicated.
 *
 * Verified adapters must resolve those rules from
 * the existing centralized project modules.
 * ======================================================= */

function operationMetadata(
  type,
  {
    requiresProject = false,

    requiresRevision = false,

    requiresActivity = false,

    requiresVersion = false,

    requiresPayload = false,

    requiresQuery = false,

    modifiesRevision = false,

    requiresLifecycleCheck = false,

    requiresManufacturingCheck = false,

    createsNewRevision = false,

    resultKind = "project",
  } = {},
) {
  return Object.freeze({
    type,

    requiresProject,

    requiresRevision,

    requiresActivity,

    requiresVersion,

    requiresPayload,

    requiresQuery,

    modifiesRevision,

    requiresLifecycleCheck,

    requiresManufacturingCheck,

    createsNewRevision,

    resultKind,

    readOnly: type === TYPES.READ,
  });
}

export const PROJECT_REPOSITORY_OPERATION_METADATA = Object.freeze({
  [OPERATIONS.LIST]: operationMetadata(TYPES.READ, {
    requiresQuery: true,

    resultKind: "project-list",
  }),

  [OPERATIONS.GET]: operationMetadata(TYPES.READ, {
    requiresProject: true,
  }),

  [OPERATIONS.CREATE]: operationMetadata(TYPES.MUTATION, {
    requiresPayload: true,
  }),

  [OPERATIONS.UPDATE]: operationMetadata(TYPES.MUTATION, {
    requiresProject: true,

    requiresVersion: true,

    requiresPayload: true,

    modifiesRevision: true,
  }),

  [OPERATIONS.RENAME]: operationMetadata(TYPES.MUTATION, {
    requiresProject: true,

    requiresVersion: true,

    requiresPayload: true,
  }),

  [OPERATIONS.DUPLICATE]: operationMetadata(TYPES.MUTATION, {
    requiresProject: true,

    requiresVersion: true,

    requiresPayload: true,
  }),

  [OPERATIONS.DELETE]: operationMetadata(TYPES.MUTATION, {
    requiresProject: true,

    requiresVersion: true,

    requiresLifecycleCheck: true,

    resultKind: "mutation-receipt",
  }),

  [OPERATIONS.ARCHIVE]: operationMetadata(TYPES.MUTATION, {
    requiresProject: true,

    requiresVersion: true,

    requiresLifecycleCheck: true,
  }),

  [OPERATIONS.RESTORE]: operationMetadata(TYPES.MUTATION, {
    requiresProject: true,

    requiresVersion: true,

    requiresLifecycleCheck: true,
  }),

  [OPERATIONS.STATISTICS]: operationMetadata(TYPES.READ, {
    requiresQuery: true,

    resultKind: "statistics",
  }),

  [OPERATIONS.LIST_REVISIONS]: operationMetadata(TYPES.READ, {
    requiresProject: true,

    requiresQuery: true,

    resultKind: "revision-list",
  }),

  [OPERATIONS.GET_REVISION]: operationMetadata(TYPES.READ, {
    requiresProject: true,

    requiresRevision: true,

    resultKind: "revision",
  }),

  [OPERATIONS.CREATE_REVISION]: operationMetadata(TYPES.MUTATION, {
    requiresProject: true,

    requiresVersion: true,

    requiresPayload: true,

    requiresLifecycleCheck: true,

    createsNewRevision: true,

    resultKind: "revision",
  }),

  [OPERATIONS.RESTORE_REVISION]: operationMetadata(TYPES.MUTATION, {
    requiresProject: true,

    requiresRevision: true,

    requiresVersion: true,

    requiresLifecycleCheck: true,

    createsNewRevision: true,

    resultKind: "revision",
  }),

  [OPERATIONS.TRANSITION_STATUS]: operationMetadata(TYPES.MUTATION, {
    requiresProject: true,

    requiresVersion: true,

    requiresPayload: true,

    requiresLifecycleCheck: true,
  }),

  [OPERATIONS.SUBMIT_REVIEW]: operationMetadata(TYPES.MUTATION, {
    requiresProject: true,

    requiresRevision: true,

    requiresVersion: true,

    requiresLifecycleCheck: true,

    resultKind: "revision",
  }),

  [OPERATIONS.APPROVE_REVISION]: operationMetadata(TYPES.MUTATION, {
    requiresProject: true,

    requiresRevision: true,

    requiresVersion: true,

    requiresLifecycleCheck: true,

    resultKind: "revision",
  }),

  [OPERATIONS.REJECT_REVISION]: operationMetadata(TYPES.MUTATION, {
    requiresProject: true,

    requiresRevision: true,

    requiresVersion: true,

    requiresPayload: true,

    requiresLifecycleCheck: true,

    resultKind: "revision",
  }),

  [OPERATIONS.LIST_ACTIVITIES]: operationMetadata(TYPES.READ, {
    requiresProject: true,

    requiresQuery: true,

    resultKind: "activity-list",
  }),

  [OPERATIONS.GET_ACTIVITY]: operationMetadata(TYPES.READ, {
    requiresProject: true,

    requiresActivity: true,

    resultKind: "activity",
  }),

  [OPERATIONS.RECENT_ACTIVITIES]: operationMetadata(TYPES.READ, {
    requiresQuery: true,

    resultKind: "activity-list",
  }),

  [OPERATIONS.GET_WORKSPACE]: operationMetadata(TYPES.READ, {
    requiresProject: true,

    requiresRevision: true,

    resultKind: "workspace",
  }),

  [OPERATIONS.SAVE_WORKSPACE]: operationMetadata(TYPES.MUTATION, {
    requiresProject: true,

    requiresRevision: true,

    requiresVersion: true,

    requiresPayload: true,

    modifiesRevision: true,

    resultKind: "workspace",
  }),

  [OPERATIONS.IMPORT]: operationMetadata(TYPES.EXCHANGE, {
    requiresPayload: true,

    resultKind: "import-receipt",
  }),

  [OPERATIONS.EXPORT]: operationMetadata(TYPES.EXCHANGE, {
    requiresProject: true,

    requiresRevision: true,

    requiresPayload: true,

    resultKind: "export-receipt",
  }),

  [OPERATIONS.PRODUCTION_EXPORT]: operationMetadata(TYPES.EXCHANGE, {
    requiresProject: true,

    requiresRevision: true,

    requiresPayload: true,

    requiresManufacturingCheck: true,

    resultKind: "export-receipt",
  }),

  [OPERATIONS.VALIDATE_MANUFACTURING]: operationMetadata(TYPES.COMPUTATION, {
    requiresProject: true,

    requiresRevision: true,

    requiresVersion: true,

    resultKind: "validation-receipt",
  }),
});

/* =========================================================
 * 6. Repository error codes
 * ======================================================= */

export const PROJECT_REPOSITORY_ERROR_CODES = Object.freeze({
  INVALID_INPUT: "PROJECT_REPOSITORY_INVALID_INPUT",

  INVALID_SOURCE: "PROJECT_REPOSITORY_INVALID_SOURCE",

  INVALID_MODE: "PROJECT_REPOSITORY_INVALID_MODE",

  INVALID_CONTRACT: "PROJECT_REPOSITORY_INVALID_CONTRACT",

  INVALID_OPERATION: "PROJECT_REPOSITORY_INVALID_OPERATION",

  INVALID_RESPONSE: "PROJECT_REPOSITORY_INVALID_RESPONSE",

  INVALID_IDENTIFIER: "PROJECT_REPOSITORY_INVALID_IDENTIFIER",

  DUPLICATE_REGISTRATION: "PROJECT_REPOSITORY_DUPLICATE_REGISTRATION",

  NOT_REGISTERED: "PROJECT_REPOSITORY_NOT_REGISTERED",

  UNAVAILABLE: "PROJECT_REPOSITORY_UNAVAILABLE",

  DISABLED: "PROJECT_REPOSITORY_DISABLED",

  READ_ONLY: "PROJECT_REPOSITORY_READ_ONLY",

  UNSUPPORTED_OPERATION: "PROJECT_REPOSITORY_UNSUPPORTED_OPERATION",

  CONTRACT_UNAVAILABLE: "PROJECT_REPOSITORY_CONTRACT_UNAVAILABLE",

  SCHEMA_UNAVAILABLE: "PROJECT_REPOSITORY_SCHEMA_UNAVAILABLE",

  FEATURE_DISABLED: "PROJECT_REPOSITORY_FEATURE_DISABLED",

  CAPABILITY_UNAVAILABLE: "PROJECT_REPOSITORY_CAPABILITY_UNAVAILABLE",

  ACCESS_DENIED: "PROJECT_REPOSITORY_ACCESS_DENIED",

  SOURCE_CONFLICT: "PROJECT_REPOSITORY_SOURCE_CONFLICT",

  VALIDATION_FAILED: "PROJECT_REPOSITORY_VALIDATION_FAILED",

  VERSION_CONFLICT: "PROJECT_REPOSITORY_VERSION_CONFLICT",

  REVISION_IMMUTABLE: "PROJECT_REPOSITORY_REVISION_IMMUTABLE",

  LIFECYCLE_TRANSITION_DENIED: "PROJECT_REPOSITORY_LIFECYCLE_TRANSITION_DENIED",

  MANUFACTURING_UNVERIFIED: "PROJECT_REPOSITORY_MANUFACTURING_UNVERIFIED",

  NOT_FOUND: "PROJECT_REPOSITORY_NOT_FOUND",

  CANCELLED: "PROJECT_REPOSITORY_CANCELLED",

  TIMEOUT: "PROJECT_REPOSITORY_TIMEOUT",

  NETWORK_ERROR: "PROJECT_REPOSITORY_NETWORK_ERROR",

  SERVICE_ERROR: "PROJECT_REPOSITORY_SERVICE_ERROR",

  INTEGRATION_FAILED: "PROJECT_REPOSITORY_INTEGRATION_FAILED",

  UNKNOWN: "PROJECT_REPOSITORY_UNKNOWN",
});

const ERROR_CODES = PROJECT_REPOSITORY_ERROR_CODES;

/* =========================================================
 * 7. Repository error messages
 * ======================================================= */

export const PROJECT_REPOSITORY_ERROR_MESSAGES = Object.freeze({
  [ERROR_CODES.INVALID_INPUT]: "Invalid project repository request.",

  [ERROR_CODES.INVALID_SOURCE]: "Invalid project repository source.",

  [ERROR_CODES.INVALID_MODE]: "Invalid project repository mode.",

  [ERROR_CODES.INVALID_CONTRACT]: "The repository contract is invalid.",

  [ERROR_CODES.INVALID_OPERATION]: "Unknown project repository operation.",

  [ERROR_CODES.INVALID_RESPONSE]:
    "The repository returned an invalid response.",

  [ERROR_CODES.INVALID_IDENTIFIER]: "Invalid project or revision identifier.",

  [ERROR_CODES.DUPLICATE_REGISTRATION]:
    "A repository is already registered for this source.",

  [ERROR_CODES.NOT_REGISTERED]: "The requested repository is not registered.",

  [ERROR_CODES.UNAVAILABLE]: "The requested project repository is unavailable.",

  [ERROR_CODES.DISABLED]: "The requested project repository is disabled.",

  [ERROR_CODES.READ_ONLY]: "The requested repository is read-only.",

  [ERROR_CODES.UNSUPPORTED_OPERATION]:
    "The repository does not support this operation.",

  [ERROR_CODES.CONTRACT_UNAVAILABLE]:
    "A required repository integration is unavailable.",

  [ERROR_CODES.SCHEMA_UNAVAILABLE]:
    "The required project schema is unavailable.",

  [ERROR_CODES.FEATURE_DISABLED]: "The required project feature is disabled.",

  [ERROR_CODES.CAPABILITY_UNAVAILABLE]:
    "The required implementation capability is unavailable.",

  [ERROR_CODES.ACCESS_DENIED]:
    "You do not have permission to perform this operation.",

  [ERROR_CODES.SOURCE_CONFLICT]:
    "Mock and real project data cannot be combined.",

  [ERROR_CODES.VALIDATION_FAILED]: "Project repository validation failed.",

  [ERROR_CODES.VERSION_CONFLICT]:
    "The project version has changed. Refresh and try again.",

  [ERROR_CODES.REVISION_IMMUTABLE]: "The selected revision is immutable.",

  [ERROR_CODES.LIFECYCLE_TRANSITION_DENIED]:
    "The requested lifecycle transition is not permitted.",

  [ERROR_CODES.MANUFACTURING_UNVERIFIED]:
    "Manufacturing requirements have not been verified.",

  [ERROR_CODES.NOT_FOUND]: "The requested project resource was not found.",

  [ERROR_CODES.CANCELLED]: "The repository request was cancelled.",

  [ERROR_CODES.TIMEOUT]: "The repository request timed out.",

  [ERROR_CODES.NETWORK_ERROR]: "Unable to connect to the project repository.",

  [ERROR_CODES.SERVICE_ERROR]:
    "The project repository service encountered an error.",

  [ERROR_CODES.INTEGRATION_FAILED]: "A repository integration failed.",

  [ERROR_CODES.UNKNOWN]: "An unexpected project repository error occurred.",
});

/* =========================================================
 * 8. Internal utility functions
 * ======================================================= */

const UNSAFE_KEYS = new Set(["__proto__", "prototype", "constructor"]);

function hasOwn(object, key) {
  return Object.prototype.hasOwnProperty.call(object, key);
}

function isPlainObject(value) {
  if (value === null || typeof value !== "object") {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function isKnownErrorCode(code) {
  return Object.values(ERROR_CODES).includes(code);
}

function deepFreeze(value, visited = new WeakSet()) {
  if (value === null || typeof value !== "object" || visited.has(value)) {
    return value;
  }

  visited.add(value);

  for (const child of Object.values(value)) {
    deepFreeze(child, visited);
  }

  return Object.freeze(value);
}

/* =========================================================
 * 9. Repository error class
 * ======================================================= */

export class ProjectRepositoryError extends Error {
  constructor(
    code = ERROR_CODES.UNKNOWN,
    {
      operation = null,

      source = null,

      retryable = false,

      outcomeUnknown = false,
    } = {},
  ) {
    const safeCode = isKnownErrorCode(code) ? code : ERROR_CODES.UNKNOWN;

    super(PROJECT_REPOSITORY_ERROR_MESSAGES[safeCode]);

    this.name = "ProjectRepositoryError";

    this.code = safeCode;

    this.operation = operation;

    this.source = source;

    this.retryable = retryable === true;

    this.outcomeUnknown = outcomeUnknown === true;
  }
}

/* =========================================================
 * 10. Immutable repository DTO cloning
 *
 * Only plain JSON-compatible metadata is accepted.
 *
 * CAD files, Blob objects, binary geometry and
 * worker handles require separate verified transport
 * contracts. They are not supported by this module.
 * ======================================================= */

function cloneRepositoryData(value, ancestors = new WeakSet()) {
  if (
    value === null ||
    typeof value === "string" ||
    typeof value === "boolean"
  ) {
    return value;
  }

  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value !== "object" || ancestors.has(value)) {
    throw new ProjectRepositoryError(ERROR_CODES.INVALID_INPUT);
  }

  ancestors.add(value);

  try {
    if (Array.isArray(value)) {
      const result = [];

      for (let index = 0; index < value.length; index += 1) {
        const descriptor = Object.getOwnPropertyDescriptor(
          value,
          String(index),
        );

        if (!descriptor || !hasOwn(descriptor, "value")) {
          throw new ProjectRepositoryError(ERROR_CODES.INVALID_INPUT);
        }

        result.push(cloneRepositoryData(descriptor.value, ancestors));
      }

      return result;
    }

    if (!isPlainObject(value)) {
      throw new ProjectRepositoryError(ERROR_CODES.INVALID_INPUT);
    }

    const result = {};

    for (const key of Object.keys(value)) {
      if (UNSAFE_KEYS.has(key)) {
        throw new ProjectRepositoryError(ERROR_CODES.INVALID_INPUT);
      }

      const descriptor = Object.getOwnPropertyDescriptor(value, key);

      if (!descriptor || !hasOwn(descriptor, "value")) {
        throw new ProjectRepositoryError(ERROR_CODES.INVALID_INPUT);
      }

      result[key] = cloneRepositoryData(descriptor.value, ancestors);
    }

    return result;
  } finally {
    ancestors.delete(value);
  }
}

export function cloneProjectRepositoryData(value) {
  return deepFreeze(cloneRepositoryData(value));
}

/* =========================================================
 * 11. Source and operation validation
 * ======================================================= */

export function isProjectRepositorySource(source) {
  return (
    source === SOURCES.MOCK ||
    source === SOURCES.LOCAL ||
    source === SOURCES.API
  );
}

export function isProjectRepositoryMode(mode) {
  return Object.values(MODES).includes(mode);
}

export function isProjectRepositoryOperation(operation) {
  return (
    typeof operation === "string" &&
    hasOwn(PROJECT_REPOSITORY_OPERATION_METADATA, operation)
  );
}

export function getProjectRepositoryOperationMetadata(operation) {
  if (!isProjectRepositoryOperation(operation)) {
    return null;
  }

  return PROJECT_REPOSITORY_OPERATION_METADATA[operation];
}

export function isProjectRepositoryReadOperation(operation) {
  return getProjectRepositoryOperationMetadata(operation)?.readOnly === true;
}

export function isProjectRepositoryMutationOperation(operation) {
  return (
    getProjectRepositoryOperationMetadata(operation)?.type === TYPES.MUTATION
  );
}

export function getProjectRepositoryReadOperations() {
  return Object.freeze(
    Object.values(OPERATIONS).filter(isProjectRepositoryReadOperation),
  );
}

export function getProjectRepositoryMutationOperations() {
  return Object.freeze(
    Object.values(OPERATIONS).filter(isProjectRepositoryMutationOperation),
  );
}

/* =========================================================
 * 12. Repository policies
 * ======================================================= */

export const PROJECT_REPOSITORY_POLICIES = deepFreeze({
  [SOURCES.MOCK]: {
    source: SOURCES.MOCK,

    readOnly: true,

    persistent: false,

    synthetic: true,

    allowMutations: false,

    allowExchange: false,

    allowManufacturing: false,

    allowRealData: false,

    backendAuthorized: false,
  },

  [SOURCES.LOCAL]: {
    source: SOURCES.LOCAL,

    readOnly: true,

    persistent: false,

    synthetic: false,

    allowMutations: false,

    allowExchange: false,

    allowManufacturing: false,

    allowMockData: false,

    backendAuthorized: false,

    implementationAvailable: false,
  },

  [SOURCES.API]: {
    source: SOURCES.API,

    readOnly: false,

    persistent: true,

    synthetic: false,

    allowMutations: true,

    allowExchange: true,

    allowManufacturing: true,

    allowMockData: false,

    requiresBackendAuthorization: true,

    implementationAvailable: false,
  },
});

/* =========================================================
 * 13. Repository capabilities
 *
 * No operation is enabled implicitly.
 * ======================================================= */

export function createProjectRepositoryCapabilities(overrides = {}) {
  if (!isPlainObject(overrides)) {
    throw new ProjectRepositoryError(ERROR_CODES.INVALID_CONTRACT);
  }

  const capabilities = Object.create(null);

  for (const operation of Object.values(OPERATIONS)) {
    capabilities[operation] = false;
  }

  for (const [operation, enabled] of Object.entries(overrides)) {
    if (
      !isProjectRepositoryOperation(operation) ||
      typeof enabled !== "boolean"
    ) {
      throw new ProjectRepositoryError(ERROR_CODES.INVALID_CONTRACT);
    }

    capabilities[operation] = enabled;
  }

  return Object.freeze(capabilities);
}

export const EMPTY_PROJECT_REPOSITORY_CAPABILITIES =
  createProjectRepositoryCapabilities();

/* =========================================================
 * 14. Standard error normalization
 *
 * Raw server errors, credentials, stack traces,
 * URLs and arbitrary response messages are not
 * included in public repository responses.
 * ======================================================= */

export function normalizeProjectRepositoryError(
  error,
  {
    operation = null,

    source = null,

    outcomeUnknown = false,
  } = {},
) {
  let code = ERROR_CODES.UNKNOWN;

  if (error instanceof ProjectRepositoryError) {
    code = error.code;
  } else if (error?.name === "AbortError") {
    code = ERROR_CODES.CANCELLED;
  } else if (error?.name === "TimeoutError") {
    code = ERROR_CODES.TIMEOUT;
  } else if (isKnownErrorCode(error?.code)) {
    code = error.code;
  } else {
    const status = error?.response?.status ?? error?.status;

    switch (status) {
      case 400:
      case 422:
        code = ERROR_CODES.VALIDATION_FAILED;
        break;

      case 401:
      case 403:
        code = ERROR_CODES.ACCESS_DENIED;
        break;

      case 404:
        code = ERROR_CODES.NOT_FOUND;
        break;

      case 409:
      case 412:
        code = ERROR_CODES.VERSION_CONFLICT;
        break;

      case 408:
      case 504:
        code = ERROR_CODES.TIMEOUT;
        break;

      case 429:
      case 500:
      case 502:
      case 503:
        code = ERROR_CODES.SERVICE_ERROR;
        break;

      default:
        if (error?.code === "ERR_NETWORK" || error?.code === "ECONNREFUSED") {
          code = ERROR_CODES.NETWORK_ERROR;
        }
    }
  }

  const transientError = [
    ERROR_CODES.TIMEOUT,

    ERROR_CODES.NETWORK_ERROR,

    ERROR_CODES.SERVICE_ERROR,
  ].includes(code);

  return Object.freeze({
    code,

    message: PROJECT_REPOSITORY_ERROR_MESSAGES[code],

    operation,

    source,

    retryable: transientError && isProjectRepositoryReadOperation(operation),

    outcomeUnknown: outcomeUnknown === true || error?.outcomeUnknown === true,

    cancelled: code === ERROR_CODES.CANCELLED,
  });
}

/* =========================================================
 * 15. Standard repository response contracts
 * ======================================================= */

export function createProjectRepositorySuccess({
  operation,

  source,

  data,

  requestId = null,

  metadata = {},
}) {
  return deepFreeze({
    success: true,

    operation,

    source,

    requestId,

    data: cloneProjectRepositoryData(data),

    error: null,

    metadata: {
      ...cloneProjectRepositoryData(metadata),

      contractVersion: PROJECT_REPOSITORY_CONTRACT_VERSION,

      frontendOnly: true,

      backendAuthorizationVerified: false,

      manufacturingCertified: false,
    },
  });
}

export function createProjectRepositoryFailure({
  operation = null,

  source = null,

  requestId = null,

  error,

  outcomeUnknown = false,
}) {
  return deepFreeze({
    success: false,

    operation,

    source,

    requestId,

    data: null,

    error: normalizeProjectRepositoryError(error, {
      operation,

      source,

      outcomeUnknown,
    }),

    metadata: {
      contractVersion: PROJECT_REPOSITORY_CONTRACT_VERSION,

      frontendOnly: true,

      backendAuthorizationVerified: false,

      manufacturingCertified: false,
    },
  });
}

/* =========================================================
 * 16. Paginated response contract
 *
 * Zero-based page indexing.
 * Total represents the authorized filtered dataset.
 * ======================================================= */

export function createProjectRepositoryPage({
  records,

  total,

  page,

  pageSize,
}) {
  if (
    !Array.isArray(records) ||
    !Number.isSafeInteger(total) ||
    total < 0 ||
    !Number.isSafeInteger(page) ||
    page < 0 ||
    !Number.isSafeInteger(pageSize) ||
    pageSize < 1 ||
    records.length > pageSize ||
    records.length > total
  ) {
    throw new ProjectRepositoryError(ERROR_CODES.INVALID_RESPONSE);
  }

  const offset = page * pageSize;

  if (
    !Number.isSafeInteger(offset) ||
    records.length > Math.max(0, total - offset)
  ) {
    throw new ProjectRepositoryError(ERROR_CODES.INVALID_RESPONSE);
  }

  const totalPages = Math.ceil(total / pageSize);

  return deepFreeze({
    records: cloneProjectRepositoryData(records),

    total,

    page,

    pageSize,

    totalPages,

    hasPreviousPage: page > 0,

    hasNextPage: page + 1 < totalPages,
  });
}

/* =========================================================
 * 17. AbortSignal validation
 * ======================================================= */

export function isProjectRepositoryAbortSignal(signal) {
  return typeof AbortSignal !== "undefined" && signal instanceof AbortSignal;
}

export function throwIfProjectRepositoryAborted(signal) {
  if (signal?.aborted === true) {
    throw new ProjectRepositoryError(ERROR_CODES.CANCELLED);
  }
}

/* =========================================================
 * 18. Request cancellation
 *
 * Cancellation stops waiting for a response.
 * It cannot guarantee rollback of an operation
 * already dispatched to a future backend.
 * ======================================================= */

export function createProjectRepositoryCancellation({
  signal = null,

  timeoutMs = null,
} = {}) {
  if (signal !== null && !isProjectRepositoryAbortSignal(signal)) {
    throw new ProjectRepositoryError(ERROR_CODES.INVALID_INPUT);
  }

  if (
    timeoutMs !== null &&
    (!Number.isSafeInteger(timeoutMs) ||
      timeoutMs < 1 ||
      timeoutMs > 2147483647)
  ) {
    throw new ProjectRepositoryError(ERROR_CODES.INVALID_INPUT);
  }

  const controller = new AbortController();

  let timeoutId = null;

  let timedOut = false;

  let disposed = false;

  function abort() {
    if (!controller.signal.aborted) {
      controller.abort();
    }
  }

  function handleExternalAbort() {
    abort();
  }

  if (signal?.aborted === true) {
    abort();
  } else {
    signal?.addEventListener("abort", handleExternalAbort, {
      once: true,
    });
  }

  if (timeoutMs !== null && !controller.signal.aborted) {
    timeoutId = setTimeout(() => {
      timedOut = true;

      abort();
    }, timeoutMs);
  }

  function dispose() {
    if (disposed) {
      return;
    }

    disposed = true;

    if (timeoutId !== null) {
      clearTimeout(timeoutId);

      timeoutId = null;
    }

    signal?.removeEventListener("abort", handleExternalAbort);
  }

  return Object.freeze({
    signal: controller.signal,

    abort,

    dispose,

    isTimedOut: () => timedOut,

    isCancelled: () => controller.signal.aborted,
  });
}

/* =========================================================
 * 19. Abort-aware asynchronous execution
 * ======================================================= */

export function executeAbortableProjectRepositoryTask(task, signal) {
  if (typeof task !== "function") {
    return Promise.reject(
      new ProjectRepositoryError(ERROR_CODES.INVALID_INPUT),
    );
  }

  if (!isProjectRepositoryAbortSignal(signal)) {
    return Promise.reject(
      new ProjectRepositoryError(ERROR_CODES.INVALID_INPUT),
    );
  }

  if (signal.aborted) {
    return Promise.reject(new ProjectRepositoryError(ERROR_CODES.CANCELLED));
  }

  return new Promise((resolve, reject) => {
    let settled = false;

    function cleanup() {
      signal.removeEventListener("abort", handleAbort);
    }

    function complete(handler, value) {
      if (settled) {
        return;
      }

      settled = true;

      cleanup();

      handler(value);
    }

    function handleAbort() {
      complete(
        reject,

        new ProjectRepositoryError(ERROR_CODES.CANCELLED),
      );
    }

    signal.addEventListener("abort", handleAbort, {
      once: true,
    });

    Promise.resolve()
      .then(() => {
        throwIfProjectRepositoryAborted(signal);

        return task();
      })
      .then(
        (result) => {
          complete(resolve, result);
        },

        (error) => {
          complete(reject, error);
        },
      );
  });
}

/* =========================================================
 * 20. Centralized source modules
 *
 * Namespace imports prevent this file from assuming
 * unavailable named export signatures.
 * ======================================================= */

export function getProjectRepositorySourceModules() {
  return Object.freeze({
    appConfig: applicationConfiguration.default ?? null,

    constants: projectConstants,

    configuration: projectConfiguration,

    validation: projectValidation,

    utilities: projectUtils,

    permissions: projectPermissions,

    mockData: projectMockData,

    activityMockData: projectActivityMockData,
  });
}

/* =========================================================
 * 21. Explicit repository integration adapters
 *
 * These are new repository-layer contracts.
 * They do not claim to be existing application exports.
 *
 * Trusted application composition must provide
 * implementations that delegate to verified modules.
 * ======================================================= */

export const PROJECT_REPOSITORY_ADAPTER_KEYS = Object.freeze([
  "verifyRepositoryConfiguration",

  "verifyIdentity",

  "verifySchema",

  "evaluateFeature",

  "evaluateCapability",

  "evaluatePermission",

  "validateIdentifiers",

  "validateRequest",

  "resolveProjectAccess",

  "validateVersion",

  "evaluateRevisionMutation",

  "evaluateLifecycleTransition",

  "evaluateManufacturingReadiness",

  "validateSourceIsolation",

  "validateResponse",

  "validateResponseAccess",
]);

export function createProjectRepositoryAdapters(adapters = {}) {
  if (!isPlainObject(adapters)) {
    throw new ProjectRepositoryError(ERROR_CODES.INVALID_CONTRACT);
  }

  const result = Object.create(null);

  for (const [name, handler] of Object.entries(adapters)) {
    if (
      !PROJECT_REPOSITORY_ADAPTER_KEYS.includes(name) ||
      typeof handler !== "function"
    ) {
      throw new ProjectRepositoryError(ERROR_CODES.INVALID_CONTRACT);
    }

    result[name] = handler;
  }

  return Object.freeze(result);
}

export const EMPTY_PROJECT_REPOSITORY_ADAPTERS =
  createProjectRepositoryAdapters();

/* =========================================================
 * 22. Execute verified adapters
 * ======================================================= */

async function executeRepositoryAdapter(
  adapters,

  name,

  context,

  signal,
) {
  const handler = adapters[name];

  if (typeof handler !== "function") {
    throw new ProjectRepositoryError(ERROR_CODES.CONTRACT_UNAVAILABLE);
  }

  throwIfProjectRepositoryAborted(signal);

  const result = await executeAbortableProjectRepositoryTask(
    () =>
      handler(
        Object.freeze({
          ...context,

          signal,
        }),
      ),

    signal,
  );

  throwIfProjectRepositoryAborted(signal);

  if (!isPlainObject(result)) {
    throw new ProjectRepositoryError(ERROR_CODES.INTEGRATION_FAILED);
  }

  return result;
}

/* =========================================================
 * 23. Verified decision contract
 *
 * {
 *   verified: true,
 *   allowed: true
 * }
 *
 * Truthy values and incomplete decisions are denied.
 * ======================================================= */

async function requireRepositoryDecision(
  adapters,

  name,

  context,

  signal,

  errorCode,
) {
  const result = await executeRepositoryAdapter(
    adapters,

    name,

    context,

    signal,
  );

  if (result.verified !== true || result.allowed !== true) {
    throw new ProjectRepositoryError(errorCode);
  }

  return result;
}

/* =========================================================
 * 24. Verified validation contract
 *
 * {
 *   verified: true,
 *   valid: true
 * }
 * ======================================================= */

async function requireRepositoryValidation(
  adapters,

  name,

  context,

  signal,

  errorCode = ERROR_CODES.VALIDATION_FAILED,
) {
  const result = await executeRepositoryAdapter(
    adapters,

    name,

    context,

    signal,
  );

  if (result.verified !== true || result.valid !== true) {
    throw new ProjectRepositoryError(errorCode);
  }

  return result;
}

/* =========================================================
 * 25. Repository contract validation
 *
 * Concrete repositories must provide only explicitly
 * declared and supported operations.
 * ======================================================= */

export function validateProjectRepositoryContract(definition) {
  const issues = [];

  if (!isPlainObject(definition)) {
    return deepFreeze({
      valid: false,

      issues: ["Repository definition must be a plain object."],
    });
  }

  if (!isNonEmptyString(definition.id)) {
    issues.push("Repository identifier is required.");
  }

  if (!isProjectRepositorySource(definition.source)) {
    issues.push("Repository source is invalid.");
  }

  if (!isProjectRepositoryMode(definition.mode)) {
    issues.push("Repository mode is invalid.");
  }

  if (definition.contractVersion !== PROJECT_REPOSITORY_CONTRACT_VERSION) {
    issues.push("Repository contract version is incompatible.");
  }

  if (typeof definition.available !== "boolean") {
    issues.push("Repository availability must be explicit.");
  }

  if (
    definition.source === SOURCES.MOCK &&
    definition.mode !== MODES.READ_ONLY &&
    definition.mode !== MODES.DISABLED
  ) {
    issues.push("Mock repositories must be read-only.");
  }

  if (definition.source === SOURCES.LOCAL && definition.available === true) {
    issues.push("Local persistence is not implemented in this phase.");
  }

  if (definition.source === SOURCES.API && definition.available === true) {
    issues.push(
      "API repository implementation is not available in this phase.",
    );
  }

  if (definition.mode === MODES.DISABLED && definition.available === true) {
    issues.push("A disabled repository cannot be available.");
  }

  if (
    !isPlainObject(definition.capabilities) ||
    !isPlainObject(definition.handlers)
  ) {
    issues.push("Capabilities and handlers are required.");

    return deepFreeze({
      valid: false,

      issues,
    });
  }

  for (const [operation, enabled] of Object.entries(definition.capabilities)) {
    if (
      !isProjectRepositoryOperation(operation) ||
      typeof enabled !== "boolean"
    ) {
      issues.push(`Invalid capability: ${operation}.`);

      continue;
    }

    if (
      enabled === true &&
      typeof definition.handlers[operation] !== "function"
    ) {
      issues.push(`Missing handler: ${operation}.`);
    }

    if (
      enabled === true &&
      definition.mode === MODES.READ_ONLY &&
      !isProjectRepositoryReadOperation(operation)
    ) {
      issues.push(`Read-only operation conflict: ${operation}.`);
    }

    if (enabled === true && definition.mode === MODES.DISABLED) {
      issues.push(`Disabled repository capability: ${operation}.`);
    }
  }

  for (const [operation, handler] of Object.entries(definition.handlers)) {
    if (
      !isProjectRepositoryOperation(operation) ||
      typeof handler !== "function" ||
      definition.capabilities[operation] !== true
    ) {
      issues.push(`Undeclared repository handler: ${operation}.`);
    }
  }

  return deepFreeze({
    valid: issues.length === 0,

    issues,
  });
}

/* =========================================================
 * 26. Repository contract factory
 *
 * No repository handler is invoked here.
 * ======================================================= */

export function defineProjectRepository({
  id,

  source,

  mode = MODES.DISABLED,

  available = false,

  capabilities = {},

  handlers = {},
} = {}) {
  const normalizedCapabilities =
    createProjectRepositoryCapabilities(capabilities);

  if (!isPlainObject(handlers)) {
    throw new ProjectRepositoryError(ERROR_CODES.INVALID_CONTRACT);
  }

  const definition = {
    id,

    source,

    mode,

    available,

    contractVersion: PROJECT_REPOSITORY_CONTRACT_VERSION,

    capabilities: normalizedCapabilities,

    handlers: Object.freeze({
      ...handlers,
    }),
  };

  const validation = validateProjectRepositoryContract(definition);

  if (!validation.valid) {
    throw new ProjectRepositoryError(ERROR_CODES.INVALID_CONTRACT);
  }

  return Object.freeze(definition);
}

/* =========================================================
 * 27. Repository availability metadata
 *
 * Registration alone does not establish verified
 * configuration, schema, identity or permissions.
 * ======================================================= */

export function getProjectRepositoryDescriptor(repository) {
  if (!repository) {
    return null;
  }

  return deepFreeze({
    id: repository.id,

    source: repository.source,

    mode: repository.mode,

    contractVersion: repository.contractVersion,

    declaredAvailable: repository.available === true,

    readOnly: repository.mode === MODES.READ_ONLY,

    disabled: repository.mode === MODES.DISABLED,

    capabilities: cloneProjectRepositoryData(repository.capabilities),

    configurationVerified: false,

    schemaVerified: false,

    permissionVerified: false,

    runtimeVerified: false,

    backendAuthorizationVerified: false,
  });
}

/* =========================================================
 * 28. Request identifier generation
 *
 * Request identifiers are correlation metadata,
 * not authentication tokens or idempotency keys.
 * ======================================================= */

let requestSequence = 0;

function createRequestIdentifier() {
  if (typeof globalThis.crypto?.randomUUID === "function") {
    return globalThis.crypto.randomUUID();
  }

  requestSequence += 1;

  return `project-request-${Date.now()}` + `-${requestSequence}`;
}

/* =========================================================
 * 29. Request envelope
 * ======================================================= */

const REQUEST_FIELDS = Object.freeze([
  "source",

  "identity",

  "projectId",

  "revisionId",

  "activityId",

  "expectedVersion",

  "query",

  "payload",

  "signal",

  "timeoutMs",

  "requestId",
]);

function normalizeOptionalIdentifier(value) {
  if (value === null || value === undefined) {
    return null;
  }

  if (!isNonEmptyString(value) || value !== value.trim()) {
    throw new ProjectRepositoryError(ERROR_CODES.INVALID_IDENTIFIER);
  }

  return value;
}

function normalizeExpectedVersion(value) {
  if (value === null || value === undefined) {
    return null;
  }

  if (Number.isSafeInteger(value) && value >= 0) {
    return value;
  }

  if (isNonEmptyString(value) && value === value.trim()) {
    return value;
  }

  throw new ProjectRepositoryError(ERROR_CODES.INVALID_INPUT);
}

export function createProjectRepositoryRequest(
  operation,

  input = {},
) {
  const metadata = getProjectRepositoryOperationMetadata(operation);

  if (!metadata) {
    throw new ProjectRepositoryError(ERROR_CODES.INVALID_OPERATION);
  }

  if (!isPlainObject(input)) {
    throw new ProjectRepositoryError(ERROR_CODES.INVALID_INPUT);
  }

  for (const key of Object.keys(input)) {
    if (!REQUEST_FIELDS.includes(key)) {
      throw new ProjectRepositoryError(ERROR_CODES.INVALID_INPUT);
    }

    const descriptor = Object.getOwnPropertyDescriptor(input, key);

    if (!descriptor || !hasOwn(descriptor, "value")) {
      throw new ProjectRepositoryError(ERROR_CODES.INVALID_INPUT);
    }
  }

  if (!isProjectRepositorySource(input.source)) {
    throw new ProjectRepositoryError(ERROR_CODES.INVALID_SOURCE);
  }

  const projectId = normalizeOptionalIdentifier(input.projectId);

  const revisionId = normalizeOptionalIdentifier(input.revisionId);

  const activityId = normalizeOptionalIdentifier(input.activityId);

  const expectedVersion = normalizeExpectedVersion(input.expectedVersion);

  if (metadata.requiresProject && projectId === null) {
    throw new ProjectRepositoryError(ERROR_CODES.INVALID_IDENTIFIER);
  }

  if (metadata.requiresRevision && revisionId === null) {
    throw new ProjectRepositoryError(ERROR_CODES.INVALID_IDENTIFIER);
  }

  if (metadata.requiresActivity && activityId === null) {
    throw new ProjectRepositoryError(ERROR_CODES.INVALID_IDENTIFIER);
  }

  if (metadata.requiresVersion && expectedVersion === null) {
    throw new ProjectRepositoryError(ERROR_CODES.VERSION_CONFLICT);
  }

  if (metadata.requiresPayload && !isPlainObject(input.payload)) {
    throw new ProjectRepositoryError(ERROR_CODES.INVALID_INPUT);
  }

  if (input.query !== undefined && !isPlainObject(input.query)) {
    throw new ProjectRepositoryError(ERROR_CODES.INVALID_INPUT);
  }

  if (input.payload !== undefined && !isPlainObject(input.payload)) {
    throw new ProjectRepositoryError(ERROR_CODES.INVALID_INPUT);
  }

  if (
    input.identity === undefined ||
    input.identity === null ||
    !isPlainObject(input.identity)
  ) {
    throw new ProjectRepositoryError(ERROR_CODES.ACCESS_DENIED);
  }

  const requestId =
    normalizeOptionalIdentifier(input.requestId) ?? createRequestIdentifier();

  return Object.freeze({
    requestId,

    operation,

    source: input.source,

    identity: cloneProjectRepositoryData(input.identity),

    projectId,

    revisionId,

    activityId,

    expectedVersion,

    query: cloneProjectRepositoryData(input.query ?? {}),

    payload:
      input.payload === undefined
        ? null
        : cloneProjectRepositoryData(input.payload),

    signal: input.signal ?? null,

    timeoutMs: input.timeoutMs ?? null,

    frontendOnly: true,

    backendAuthorized: false,
  });
}

/* =========================================================
 * 30. Reserved mock identifier isolation
 *
 * Existing mock identifier validators are inspected
 * before use. Their availability is not assumed.
 * ======================================================= */

const MOCK_IDENTIFIER_CHECKS = Object.freeze([
  "isMockProjectIdentifier",

  "isMockRevisionIdentifier",

  "isMockUserIdentifier",

  "isMockMaterialIdentifier",

  "isMockGemstoneIdentifier",
]);

function assertMockIdentifierContracts() {
  for (const name of MOCK_IDENTIFIER_CHECKS) {
    if (typeof projectMockData[name] !== "function") {
      throw new ProjectRepositoryError(ERROR_CODES.CONTRACT_UNAVAILABLE);
    }
  }

  if (typeof projectActivityMockData.isMockActivityIdentifier !== "function") {
    throw new ProjectRepositoryError(ERROR_CODES.CONTRACT_UNAVAILABLE);
  }
}

function isReservedMockIdentifier(value) {
  if (typeof value !== "string") {
    return false;
  }

  /*
   * The demo namespace is reserved for synthetic
   * records and must not enter real repositories.
   */

  if (value.trim().toLowerCase().startsWith("demo-")) {
    return true;
  }

  assertMockIdentifierContracts();

  for (const name of MOCK_IDENTIFIER_CHECKS) {
    if (projectMockData[name](value) === true) {
      return true;
    }
  }

  return projectActivityMockData.isMockActivityIdentifier(value) === true;
}

/* =========================================================
 * 31. Defensive source marker checks
 *
 * This is an additional transport-level guard.
 * Authoritative schema-aware isolation is delegated
 * to the centralized source validation adapter.
 * ======================================================= */

const IDENTIFIER_FIELDS = new Set([
  "id",

  "_id",

  "projectId",

  "revisionId",

  "activityId",

  "ownerId",

  "userId",

  "actorId",

  "materialId",

  "gemstoneId",

  "createdBy",

  "updatedBy",

  "approvedBy",

  "archivedBy",

  "previousRevisionId",

  "currentRevisionId",
]);

function inspectSourceMarkers(
  value,

  expectedSource,

  field = null,
) {
  if (typeof value === "string") {
    if (
      expectedSource !== SOURCES.MOCK &&
      IDENTIFIER_FIELDS.has(field) &&
      isReservedMockIdentifier(value)
    ) {
      throw new ProjectRepositoryError(ERROR_CODES.SOURCE_CONFLICT);
    }

    return;
  }

  if (value === null || typeof value !== "object") {
    return;
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      inspectSourceMarkers(
        item,

        expectedSource,

        field,
      );
    }

    return;
  }

  if (hasOwn(value, "dataSource") && value.dataSource !== expectedSource) {
    throw new ProjectRepositoryError(ERROR_CODES.SOURCE_CONFLICT);
  }

  if (expectedSource === SOURCES.MOCK) {
    if (
      value.isMock === false ||
      value.synthetic === false ||
      value.backendAuthorized === true ||
      value.manufacturingCertified === true ||
      value.authoritativeAuditTrail === true
    ) {
      throw new ProjectRepositoryError(ERROR_CODES.SOURCE_CONFLICT);
    }
  } else if (value.isMock === true || value.synthetic === true) {
    throw new ProjectRepositoryError(ERROR_CODES.SOURCE_CONFLICT);
  }

  for (const [key, child] of Object.entries(value)) {
    inspectSourceMarkers(
      child,

      expectedSource,

      key,
    );
  }
}

export function assertProjectRepositorySourceIsolation(
  data,

  expectedSource,
) {
  if (!isProjectRepositorySource(expectedSource)) {
    throw new ProjectRepositoryError(ERROR_CODES.INVALID_SOURCE);
  }

  const immutableData = cloneProjectRepositoryData(data);

  inspectSourceMarkers(
    immutableData,

    expectedSource,
  );

  return immutableData;
}

/* =========================================================
 * 32. Repository operation availability
 * ======================================================= */

function assertRepositoryOperationAvailable(
  repository,

  operation,
) {
  if (!repository) {
    throw new ProjectRepositoryError(ERROR_CODES.NOT_REGISTERED);
  }

  if (repository.mode === MODES.DISABLED) {
    throw new ProjectRepositoryError(ERROR_CODES.DISABLED);
  }

  if (repository.available !== true) {
    throw new ProjectRepositoryError(ERROR_CODES.UNAVAILABLE);
  }

  if (
    repository.mode === MODES.READ_ONLY &&
    !isProjectRepositoryReadOperation(operation)
  ) {
    throw new ProjectRepositoryError(ERROR_CODES.READ_ONLY);
  }

  if (
    repository.source === SOURCES.MOCK &&
    !isProjectRepositoryReadOperation(operation)
  ) {
    throw new ProjectRepositoryError(ERROR_CODES.READ_ONLY);
  }

  if (
    repository.capabilities[operation] !== true ||
    typeof repository.handlers[operation] !== "function"
  ) {
    throw new ProjectRepositoryError(ERROR_CODES.UNSUPPORTED_OPERATION);
  }

  return true;
}

/* =========================================================
 * 33. Repository integration context
 * ======================================================= */

function createRepositoryIntegrationContext({
  request,

  repository,

  signal,
}) {
  /*
   * Do not expose the concrete repository handlers
   * through permission or validation contexts.
   */

  return Object.freeze({
    request,

    operation: request.operation,

    source: request.source,

    identity: request.identity,

    repository: getProjectRepositoryDescriptor(repository),

    operationMetadata: getProjectRepositoryOperationMetadata(request.operation),

    sourceModules: getProjectRepositorySourceModules(),

    signal,

    frontendOnly: true,

    backendAuthorized: false,
  });
}

/* =========================================================
 * 34. Request authorization pipeline
 * ======================================================= */

async function authorizeRepositoryRequest(
  context,

  adapters,

  signal,
) {
  await requireRepositoryDecision(
    adapters,

    "verifyRepositoryConfiguration",

    context,

    signal,

    ERROR_CODES.CONTRACT_UNAVAILABLE,
  );

  await requireRepositoryDecision(
    adapters,

    "evaluateFeature",

    context,

    signal,

    ERROR_CODES.FEATURE_DISABLED,
  );

  await requireRepositoryDecision(
    adapters,

    "evaluateCapability",

    context,

    signal,

    ERROR_CODES.CAPABILITY_UNAVAILABLE,
  );

  const identityDecision = await requireRepositoryDecision(
    adapters,

    "verifyIdentity",

    context,

    signal,

    ERROR_CODES.ACCESS_DENIED,
  );

  /*
   * The identity adapter must return the normalized
   * trusted frontend identity.
   *
   * Caller-provided roles and authenticated flags
   * are not independently trusted.
   */

  if (!isPlainObject(identityDecision.identity)) {
    throw new ProjectRepositoryError(ERROR_CODES.ACCESS_DENIED);
  }

  const verifiedIdentity = cloneProjectRepositoryData(
    identityDecision.identity,
  );

  const verifiedContext = Object.freeze({
    ...context,

    identity: verifiedIdentity,

    request: Object.freeze({
      ...context.request,

      identity: verifiedIdentity,
    }),
  });

  await requireRepositoryDecision(
    adapters,

    "verifySchema",

    verifiedContext,

    signal,

    ERROR_CODES.SCHEMA_UNAVAILABLE,
  );

  await requireRepositoryValidation(
    adapters,

    "validateIdentifiers",

    verifiedContext,

    signal,

    ERROR_CODES.INVALID_IDENTIFIER,
  );

  await requireRepositoryDecision(
    adapters,

    "evaluatePermission",

    verifiedContext,

    signal,

    ERROR_CODES.ACCESS_DENIED,
  );

  return verifiedContext;
}

/* =========================================================
 * 35. Project access resolution
 *
 * The adapter must resolve the current project and
 * revision from a trusted source.
 *
 * Caller-supplied project snapshots are not accepted.
 * ======================================================= */

async function resolveRepositoryProjectAccess(
  context,

  adapters,

  signal,
) {
  if (!context.operationMetadata.requiresProject) {
    return Object.freeze({
      ...context,

      project: null,

      revision: null,
    });
  }

  const decision = await requireRepositoryDecision(
    adapters,

    "resolveProjectAccess",

    context,

    signal,

    ERROR_CODES.ACCESS_DENIED,
  );

  if (
    !isPlainObject(decision.project) ||
    decision.projectId !== context.request.projectId ||
    decision.source !== context.source
  ) {
    throw new ProjectRepositoryError(ERROR_CODES.ACCESS_DENIED);
  }

  const project = assertProjectRepositorySourceIsolation(
    decision.project,

    context.source,
  );

  let revision = null;

  if (
    context.operationMetadata.requiresRevision ||
    context.operationMetadata.modifiesRevision
  ) {
    if (!isPlainObject(decision.revision)) {
      throw new ProjectRepositoryError(ERROR_CODES.ACCESS_DENIED);
    }

    if (
      context.request.revisionId !== null &&
      decision.revisionId !== context.request.revisionId
    ) {
      throw new ProjectRepositoryError(ERROR_CODES.ACCESS_DENIED);
    }

    revision = assertProjectRepositorySourceIsolation(
      decision.revision,

      context.source,
    );
  }

  return Object.freeze({
    ...context,

    project,

    revision,

    projectAccessVerified: true,

    revisionAccessVerified: revision !== null,
  });
}

/* =========================================================
 * 36. Optimistic concurrency protection
 *
 * This frontend check does not replace atomic
 * backend version preconditions.
 * ======================================================= */

async function validateRepositoryVersion(
  context,

  adapters,

  signal,
) {
  if (!context.operationMetadata.requiresVersion) {
    return;
  }

  await requireRepositoryDecision(
    adapters,

    "validateVersion",

    context,

    signal,

    ERROR_CODES.VERSION_CONFLICT,
  );
}

/* =========================================================
 * 37. Approved revision immutability
 *
 * The centralized revision policy remains authoritative
 * for frontend decisions.
 *
 * Creating or restoring a revision must create a new
 * revision rather than overwrite an approved revision.
 * ======================================================= */

async function validateRepositoryRevisionMutation(
  context,

  adapters,

  signal,
) {
  const metadata = context.operationMetadata;

  if (!metadata.modifiesRevision && !metadata.createsNewRevision) {
    return;
  }

  const decision = await requireRepositoryDecision(
    adapters,

    "evaluateRevisionMutation",

    context,

    signal,

    ERROR_CODES.REVISION_IMMUTABLE,
  );

  if (
    metadata.modifiesRevision &&
    (decision.immutable !== false || decision.approved !== false)
  ) {
    throw new ProjectRepositoryError(ERROR_CODES.REVISION_IMMUTABLE);
  }

  if (
    metadata.createsNewRevision &&
    (decision.createsNewRevision !== true ||
      decision.overwritesExistingRevision !== false)
  ) {
    throw new ProjectRepositoryError(ERROR_CODES.REVISION_IMMUTABLE);
  }
}

/* =========================================================
 * 38. Lifecycle transition authorization
 * ======================================================= */

async function validateRepositoryLifecycleTransition(
  context,

  adapters,

  signal,
) {
  if (!context.operationMetadata.requiresLifecycleCheck) {
    return;
  }

  await requireRepositoryDecision(
    adapters,

    "evaluateLifecycleTransition",

    context,

    signal,

    ERROR_CODES.LIFECYCLE_TRANSITION_DENIED,
  );
}

/* =========================================================
 * 39. Manufacturing readiness authorization
 *
 * This contract cannot certify manufacturing readiness.
 * No manufacturing engine is implemented in this phase.
 * ======================================================= */

async function validateRepositoryManufacturing(
  context,

  adapters,

  signal,
) {
  if (!context.operationMetadata.requiresManufacturingCheck) {
    return;
  }

  await requireRepositoryDecision(
    adapters,

    "evaluateManufacturingReadiness",

    context,

    signal,

    ERROR_CODES.MANUFACTURING_UNVERIFIED,
  );

  /*
   * Production exports remain unavailable until
   * a verified geometry and manufacturing pipeline
   * is implemented in a later phase.
   */

  throw new ProjectRepositoryError(ERROR_CODES.MANUFACTURING_UNVERIFIED);
}

/* =========================================================
 * 40. Request payload and query validation
 *
 * Centralized validators must return normalized
 * query and payload values.
 * ======================================================= */

async function validateRepositoryRequestData(
  context,

  adapters,

  signal,
) {
  const result = await requireRepositoryValidation(
    adapters,

    "validateRequest",

    context,

    signal,
  );

  if (
    !hasOwn(result, "query") ||
    !isPlainObject(result.query) ||
    !hasOwn(result, "payload")
  ) {
    throw new ProjectRepositoryError(ERROR_CODES.VALIDATION_FAILED);
  }

  if (result.payload !== null && !isPlainObject(result.payload)) {
    throw new ProjectRepositoryError(ERROR_CODES.VALIDATION_FAILED);
  }

  if (context.operationMetadata.requiresPayload && result.payload === null) {
    throw new ProjectRepositoryError(ERROR_CODES.VALIDATION_FAILED);
  }

  const query = assertProjectRepositorySourceIsolation(
    result.query,

    context.source,
  );

  const payload = assertProjectRepositorySourceIsolation(
    result.payload,

    context.source,
  );

  return Object.freeze({
    ...context,

    request: Object.freeze({
      ...context.request,

      query,

      payload,
    }),
  });
}

/* =========================================================
 * 41. Centralized source validation
 * ======================================================= */

async function validateRepositorySourceData(
  context,

  adapters,

  signal,

  stage,

  data,
) {
  await requireRepositoryValidation(
    adapters,

    "validateSourceIsolation",

    Object.freeze({
      ...context,

      stage,

      data,
    }),

    signal,

    ERROR_CODES.SOURCE_CONFLICT,
  );
}

/* =========================================================
 * 42. Request preparation
 *
 * All checks complete before the concrete handler
 * is dispatched.
 * ======================================================= */

async function prepareRepositoryExecution(
  context,

  adapters,

  signal,
) {
  let prepared = await authorizeRepositoryRequest(
    context,

    adapters,

    signal,
  );

  prepared = await validateRepositoryRequestData(
    prepared,

    adapters,

    signal,
  );

  prepared = await resolveRepositoryProjectAccess(
    prepared,

    adapters,

    signal,
  );

  /*
   * Evaluate permission again using the normalized
   * request and trusted project/revision snapshots.
   */

  await requireRepositoryDecision(
    adapters,

    "evaluatePermission",

    prepared,

    signal,

    ERROR_CODES.ACCESS_DENIED,
  );

  await validateRepositoryVersion(
    prepared,

    adapters,

    signal,
  );

  await validateRepositoryRevisionMutation(
    prepared,

    adapters,

    signal,
  );

  await validateRepositoryLifecycleTransition(
    prepared,

    adapters,

    signal,
  );

  await validateRepositoryManufacturing(
    prepared,

    adapters,

    signal,
  );

  const sourceData = assertProjectRepositorySourceIsolation(
    {
      projectId: prepared.request.projectId,

      revisionId: prepared.request.revisionId,

      activityId: prepared.request.activityId,

      query: prepared.request.query,

      payload: prepared.request.payload,

      identity: prepared.identity,

      project: prepared.project,

      revision: prepared.revision,
    },

    prepared.source,
  );

  await validateRepositorySourceData(
    prepared,

    adapters,

    signal,

    "request",

    sourceData,
  );

  return prepared;
}

/* =========================================================
 * 43. Concrete repository handler response
 *
 * Required successful handler envelope:
 *
 * {
 *   success: true,
 *   source: 'mock' | 'local' | 'api',
 *   operation: string,
 *   data: JSON-compatible value
 * }
 *
 * Required failure envelope:
 *
 * {
 *   success: false,
 *   source: string,
 *   operation: string,
 *   error: { code: string }
 * }
 * ======================================================= */

function validateRepositoryHandlerEnvelope(
  response,

  context,
) {
  if (
    !isPlainObject(response) ||
    typeof response.success !== "boolean" ||
    response.source !== context.source ||
    response.operation !== context.operation
  ) {
    throw new ProjectRepositoryError(ERROR_CODES.INVALID_RESPONSE);
  }

  if (response.success === false) {
    const error = normalizeProjectRepositoryError(response.error);

    throw new ProjectRepositoryError(
      error.code,

      {
        operation: context.operation,

        source: context.source,

        outcomeUnknown: response.error?.outcomeUnknown === true,
      },
    );
  }

  if (!hasOwn(response, "data")) {
    throw new ProjectRepositoryError(ERROR_CODES.INVALID_RESPONSE);
  }

  return assertProjectRepositorySourceIsolation(
    response.data,

    context.source,
  );
}

/* =========================================================
 * 44. Response shape validation
 * ======================================================= */

function validateRepositoryResultShape(
  data,

  resultKind,
) {
  const paginatedKinds = ["project-list", "revision-list", "activity-list"];

  if (paginatedKinds.includes(resultKind)) {
    if (!isPlainObject(data)) {
      throw new ProjectRepositoryError(ERROR_CODES.INVALID_RESPONSE);
    }

    return createProjectRepositoryPage({
      records: data.records,

      total: data.total,

      page: data.page,

      pageSize: data.pageSize,
    });
  }

  if (!isPlainObject(data)) {
    throw new ProjectRepositoryError(ERROR_CODES.INVALID_RESPONSE);
  }

  return data;
}

/* =========================================================
 * 45. Mock result marker validation
 *
 * All concrete project, revision and activity
 * records must carry explicit mock source markers.
 * ======================================================= */

function assertMockResultRecord(record) {
  if (
    !isPlainObject(record) ||
    record.isMock !== true ||
    record.dataSource !== SOURCES.MOCK ||
    record.readOnly !== true
  ) {
    throw new ProjectRepositoryError(ERROR_CODES.SOURCE_CONFLICT);
  }
}

function validateMockRepositoryResult(
  data,

  resultKind,
) {
  if (
    resultKind === "project-list" ||
    resultKind === "revision-list" ||
    resultKind === "activity-list"
  ) {
    for (const record of data.records) {
      assertMockResultRecord(record);
    }

    return;
  }

  if (
    resultKind === "project" ||
    resultKind === "revision" ||
    resultKind === "activity"
  ) {
    assertMockResultRecord(data);
  }
}

/* =========================================================
 * 46. Response validation pipeline
 *
 * Responses must be validated and access-checked
 * before being exposed to UI components.
 * ======================================================= */

async function validateRepositoryExecutionResponse(
  response,

  context,

  adapters,

  signal,
) {
  let data = validateRepositoryHandlerEnvelope(
    response,

    context,
  );

  data = validateRepositoryResultShape(
    data,

    context.operationMetadata.resultKind,
  );

  if (context.source === SOURCES.MOCK) {
    validateMockRepositoryResult(
      data,

      context.operationMetadata.resultKind,
    );
  }

  await validateRepositorySourceData(
    context,

    adapters,

    signal,

    "response",

    data,
  );

  await requireRepositoryValidation(
    adapters,

    "validateResponse",

    Object.freeze({
      ...context,

      data,
    }),

    signal,

    ERROR_CODES.INVALID_RESPONSE,
  );

  /*
   * List results, individual records, aggregates
   * and revision history must be scoped to the
   * verified identity and project access.
   *
   * This adapter must validate the entire result,
   * including counts and aggregate metadata.
   */

  await requireRepositoryDecision(
    adapters,

    "validateResponseAccess",

    Object.freeze({
      ...context,

      data,
    }),

    signal,

    ERROR_CODES.ACCESS_DENIED,
  );

  return cloneProjectRepositoryData(data);
}

/* =========================================================
 * 47. Repository handler context
 *
 * Only normalized and authorized request metadata
 * is passed to the concrete implementation.
 * ======================================================= */

function createRepositoryHandlerContext(
  context,

  signal,
) {
  return Object.freeze({
    requestId: context.request.requestId,

    operation: context.operation,

    source: context.source,

    identity: context.identity,

    projectId: context.request.projectId,

    revisionId: context.request.revisionId,

    activityId: context.request.activityId,

    expectedVersion: context.request.expectedVersion,

    query: context.request.query,

    payload: context.request.payload,

    project: context.project,

    revision: context.revision,

    signal,

    frontendOnly: true,

    backendAuthorized: false,
  });
}

/* =========================================================
 * 48. Adapter diagnostics
 * ======================================================= */

export function inspectProjectRepositoryAdapters(
  adapters = EMPTY_PROJECT_REPOSITORY_ADAPTERS,
) {
  const entries = PROJECT_REPOSITORY_ADAPTER_KEYS.map((name) => ({
    name,

    configured: typeof adapters[name] === "function",
  }));

  return deepFreeze({
    total: entries.length,

    configured: entries.filter((entry) => entry.configured).length,

    missing: entries
      .filter((entry) => !entry.configured)
      .map((entry) => entry.name),

    entries,

    behaviorVerified: false,
  });
}

/* =========================================================
 * 49. Source contract diagnostics
 *
 * Export presence does not establish compatibility.
 * ======================================================= */

export function inspectProjectRepositorySourceContracts() {
  const modules = getProjectRepositorySourceModules();

  const exports = {};

  for (const [name, source] of Object.entries(modules)) {
    exports[name] =
      source && typeof source === "object" ? Object.keys(source) : [];
  }

  return deepFreeze({
    exports,

    appConfigAvailable: modules.appConfig !== null,

    mockDataServiceAvailable:
      typeof projectMockData.projectMockDataService === "object",

    mockActivityServiceAvailable:
      typeof projectActivityMockData.projectActivityMockDataService ===
      "object",

    exactSignaturesVerified: false,

    centralizedSourceMappingVerified: false,

    centralizedOperationMappingVerified: false,

    centralizedPermissionMappingVerified: false,

    centralizedSchemaVerified: false,

    centralizedQueryVerified: false,

    runtimeVerified: false,
  });
}

/* =========================================================
 * 50. Repository integration blockers
 * ======================================================= */

export const PROJECT_REPOSITORY_INTEGRATION_BLOCKERS = deepFreeze([
  {
    id: "project-schema",

    severity: "blocking",

    path: "web/src/schemas/project.schema.js",

    message:
      "Step 3.1.3 remains deferred. Project, revision, activity and query schemas are unverified.",
  },

  {
    id: "repository-constants",

    severity: "blocking",

    path: "web/src/features/projects/constants/projectConstants.js",

    message:
      "Repository transport identifiers and operations require verified centralized mappings.",
  },

  {
    id: "repository-configuration",

    severity: "blocking",

    path: "web/src/features/projects/config/projectConfig.js",

    message:
      "Repository selection, feature flags and implementation capability adapters remain unconfigured.",
  },

  {
    id: "repository-permissions",

    severity: "blocking",

    path: "web/src/features/projects/utils/projectPermissions.js",

    message:
      "Trusted identity, project ownership, revision access and permission adapters remain unconfigured.",
  },

  {
    id: "repository-validation",

    severity: "blocking",

    path: "web/src/features/projects/utils/projectValidation.js",

    message:
      "Request, response, source isolation and lifecycle validation contracts remain unverified.",
  },

  {
    id: "repository-query",

    severity: "blocking",

    path: "web/src/features/projects/utils/projectUtils.js",

    message:
      "Search, filter, sort, pagination and statistics mappings remain unverified.",
  },

  {
    id: "mock-project-access",

    severity: "blocking",

    path: "web/src/features/projects/data/projectMockData.js",

    message:
      "The default mock project data service remains denied until verified adapters are configured.",
  },

  {
    id: "mock-activity-access",

    severity: "blocking",

    path: "web/src/features/projects/data/projectActivityMockData.js",

    message:
      "Detailed mock activity access and activity query adapters remain unconfigured.",
  },

  {
    id: "mock-repository",

    severity: "pending",

    path: "web/src/features/projects/repositories/mockProjectRepository.js",

    message:
      "Concrete mock repository implementation is scheduled for Step 3.2.4.",
  },

  {
    id: "project-service",

    severity: "pending",

    path: "web/src/features/projects/services/projectService.js",

    message: "Application service integration is scheduled for Step 3.2.5.",
  },

  {
    id: "local-repository",

    severity: "pending",

    path: null,

    message:
      "Local persistence, recovery and concurrency contracts are not implemented.",
  },

  {
    id: "api-repository",

    severity: "pending",

    path: null,

    message:
      "API transport, tenant scoping, server authorization and atomic version checks are not implemented.",
  },

  {
    id: "cad-exchange",

    severity: "pending",

    path: null,

    message:
      "Binary CAD import/export transport and geometry processing are not implemented.",
  },

  {
    id: "manufacturing",

    severity: "pending",

    path: null,

    message:
      "Production export and manufacturing certification remain unavailable.",
  },

  {
    id: "runtime-verification",

    severity: "verification",

    path: null,

    message:
      "Existing source contracts, lint, build and runtime integration have not been fully verified.",
  },
]);

/* =========================================================
 * 51. Repository registry factory
 *
 * Repository registration is explicit.
 * There is no automatic repository fallback.
 *
 * The registry must be configured by trusted
 * application composition, not UI request payloads.
 * ======================================================= */

export function createProjectRepositoryRegistry({
  adapters = {},

  repositories = [],
} = {}) {
  const configuredAdapters = createProjectRepositoryAdapters(adapters);

  const registry = new Map();

  let sealed = false;

  if (!Array.isArray(repositories)) {
    throw new ProjectRepositoryError(ERROR_CODES.INVALID_CONTRACT);
  }

  /* -------------------------------------------------------
   * Register repository
   * ----------------------------------------------------- */

  function registerRepository(definition) {
    if (sealed) {
      throw new ProjectRepositoryError(ERROR_CODES.READ_ONLY);
    }

    const validation = validateProjectRepositoryContract(definition);

    if (!validation.valid) {
      throw new ProjectRepositoryError(ERROR_CODES.INVALID_CONTRACT);
    }

    const repository = defineProjectRepository({
      id: definition.id,

      source: definition.source,

      mode: definition.mode,

      available: definition.available,

      capabilities: definition.capabilities,

      handlers: definition.handlers,
    });

    if (registry.has(repository.source)) {
      throw new ProjectRepositoryError(ERROR_CODES.DUPLICATE_REGISTRATION);
    }

    for (const existing of registry.values()) {
      if (existing.id === repository.id) {
        throw new ProjectRepositoryError(ERROR_CODES.DUPLICATE_REGISTRATION);
      }
    }

    registry.set(
      repository.source,

      repository,
    );

    return getProjectRepositoryDescriptor(repository);
  }

  /* -------------------------------------------------------
   * Unregister repository
   * ----------------------------------------------------- */

  function unregisterRepository(source) {
    if (sealed) {
      throw new ProjectRepositoryError(ERROR_CODES.READ_ONLY);
    }

    if (!isProjectRepositorySource(source)) {
      throw new ProjectRepositoryError(ERROR_CODES.INVALID_SOURCE);
    }

    return registry.delete(source);
  }

  /* -------------------------------------------------------
   * Seal repository registration
   * ----------------------------------------------------- */

  function sealRegistry() {
    sealed = true;

    return true;
  }

  /* -------------------------------------------------------
   * Repository registration status
   * ----------------------------------------------------- */

  function hasRepository(source) {
    return isProjectRepositorySource(source) && registry.has(source);
  }

  /* -------------------------------------------------------
   * Internal repository resolution
   *
   * No fallback to another repository is permitted.
   * ----------------------------------------------------- */

  function resolveRepository(source) {
    if (!isProjectRepositorySource(source)) {
      throw new ProjectRepositoryError(ERROR_CODES.INVALID_SOURCE);
    }

    const repository = registry.get(source);

    if (!repository) {
      throw new ProjectRepositoryError(ERROR_CODES.NOT_REGISTERED);
    }

    return repository;
  }

  /* -------------------------------------------------------
   * Public repository descriptor
   *
   * Concrete handlers remain private to the registry.
   * ----------------------------------------------------- */

  function getRepository(source) {
    if (!isProjectRepositorySource(source)) {
      return null;
    }

    return getProjectRepositoryDescriptor(registry.get(source));
  }

  /* -------------------------------------------------------
   * List registered repositories
   * ----------------------------------------------------- */

  function listRepositories() {
    return Object.freeze(
      Array.from(
        registry.values(),

        getProjectRepositoryDescriptor,
      ),
    );
  }

  /* -------------------------------------------------------
   * Declared repository availability
   *
   * Does not imply operation authorization.
   * ----------------------------------------------------- */

  function getRepositoryAvailability(source) {
    const repository = getRepository(source);

    if (!repository) {
      return deepFreeze({
        source,

        registered: false,

        declaredAvailable: false,

        authorized: false,

        reason: ERROR_CODES.NOT_REGISTERED,
      });
    }

    return deepFreeze({
      source,

      registered: true,

      declaredAvailable: repository.declaredAvailable && !repository.disabled,

      readOnly: repository.readOnly,

      authorized: false,

      configurationVerified: false,

      reason: repository.disabled
        ? ERROR_CODES.DISABLED
        : repository.declaredAvailable
          ? ERROR_CODES.CONTRACT_UNAVAILABLE
          : ERROR_CODES.UNAVAILABLE,
    });
  }

  /* -------------------------------------------------------
   * Inspect operation capability
   *
   * This method checks declared support only.
   * UI authorization requires the permission pipeline.
   * ----------------------------------------------------- */

  function supportsOperation(
    source,

    operation,
  ) {
    try {
      if (!isProjectRepositoryOperation(operation)) {
        return false;
      }

      const repository = resolveRepository(source);

      return assertRepositoryOperationAvailable(
        repository,

        operation,
      );
    } catch {
      return false;
    }
  }

  /* -------------------------------------------------------
   * Get declared supported operations
   * ----------------------------------------------------- */

  function getSupportedOperations(source) {
    return Object.freeze(
      Object.values(OPERATIONS).filter((operation) =>
        supportsOperation(
          source,

          operation,
        ),
      ),
    );
  }

  /* -------------------------------------------------------
   * Execute repository operation
   * ----------------------------------------------------- */

  async function execute(
    operation,

    input = {},
  ) {
    let request = null;

    let cancellation = null;

    let dispatched = false;

    let responseValidated = false;

    try {
      request = createProjectRepositoryRequest(
        operation,

        input,
      );

      cancellation = createProjectRepositoryCancellation({
        signal: request.signal,

        timeoutMs: request.timeoutMs,
      });

      const signal = cancellation.signal;

      throwIfProjectRepositoryAborted(signal);

      const repository = resolveRepository(request.source);

      assertRepositoryOperationAvailable(
        repository,

        operation,
      );

      const context = createRepositoryIntegrationContext({
        request,

        repository,

        signal,
      });

      const prepared = await prepareRepositoryExecution(
        context,

        configuredAdapters,

        signal,
      );

      throwIfProjectRepositoryAborted(signal);

      /*
       * Prevent execution if registration changed
       * while asynchronous validation was running.
       */

      if (registry.get(request.source) !== repository) {
        throw new ProjectRepositoryError(ERROR_CODES.UNAVAILABLE);
      }

      const handlerContext = createRepositoryHandlerContext(
        prepared,

        signal,
      );

      const response = await executeAbortableProjectRepositoryTask(
        () => {
          throwIfProjectRepositoryAborted(signal);

          dispatched = true;

          return repository.handlers[operation](handlerContext);
        },

        signal,
      );

      const data = await validateRepositoryExecutionResponse(
        response,

        prepared,

        configuredAdapters,

        signal,
      );

      throwIfProjectRepositoryAborted(signal);

      responseValidated = true;

      return createProjectRepositorySuccess({
        operation,

        source: request.source,

        requestId: request.requestId,

        data,

        metadata: {
          repositoryId: repository.id,

          repositoryMode: repository.mode,

          readOnly: repository.mode === MODES.READ_ONLY,

          synthetic: repository.source === SOURCES.MOCK,

          sourceIsolationChecked: true,

          frontendPermissionChecked: true,

          responseValidationChecked: true,
        },
      });
    } catch (error) {
      const normalizedError = cancellation?.isTimedOut()
        ? new ProjectRepositoryError(ERROR_CODES.TIMEOUT)
        : error;

      /*
       * Failed or cancelled non-read operations
       * may already have been dispatched.
       *
       * Do not automatically retry them.
       */

      const outcomeUnknown =
        dispatched &&
        !responseValidated &&
        !isProjectRepositoryReadOperation(operation);

      return createProjectRepositoryFailure({
        operation: isProjectRepositoryOperation(operation) ? operation : null,

        source: request?.source ?? null,

        requestId: request?.requestId ?? null,

        error: normalizedError,

        outcomeUnknown,
      });
    } finally {
      cancellation?.dispose();
    }
  }

  /* -------------------------------------------------------
   * Execute operation and throw normalized errors
   * ----------------------------------------------------- */

  async function executeOrThrow(
    operation,

    input = {},
  ) {
    const result = await execute(
      operation,

      input,
    );

    if (!result.success) {
      throw new ProjectRepositoryError(
        result.error.code,

        {
          operation: result.operation,

          source: result.source,

          retryable: result.error.retryable,

          outcomeUnknown: result.error.outcomeUnknown,
        },
      );
    }

    return result;
  }

  /* -------------------------------------------------------
   * Create source-bound repository client
   *
   * Explicit source selection prevents accidental
   * mock/API fallback and source switching.
   * ----------------------------------------------------- */

  function createClient(source) {
    if (!isProjectRepositorySource(source)) {
      throw new ProjectRepositoryError(ERROR_CODES.INVALID_SOURCE);
    }

    function executeForSource(
      operation,

      input = {},
    ) {
      if (!isPlainObject(input)) {
        return Promise.resolve(
          createProjectRepositoryFailure({
            operation,

            source,

            error: new ProjectRepositoryError(ERROR_CODES.INVALID_INPUT),
          }),
        );
      }

      if (hasOwn(input, "source") && input.source !== source) {
        return Promise.resolve(
          createProjectRepositoryFailure({
            operation,

            source,

            error: new ProjectRepositoryError(ERROR_CODES.SOURCE_CONFLICT),
          }),
        );
      }

      return execute(
        operation,

        {
          ...input,

          source,
        },
      );
    }

    const client = {
      source,

      execute: executeForSource,

      getAvailability: () => getRepositoryAvailability(source),

      supportsOperation: (operation) =>
        supportsOperation(
          source,

          operation,
        ),

      getSupportedOperations: () => getSupportedOperations(source),
    };

    for (const operation of Object.values(OPERATIONS)) {
      client[operation] = (input = {}) =>
        executeForSource(
          operation,

          input,
        );
    }

    return Object.freeze(client);
  }

  /* -------------------------------------------------------
   * Registry diagnostics
   * ----------------------------------------------------- */

  function getDiagnostics() {
    const registered = listRepositories();

    return deepFreeze({
      version: PROJECT_REPOSITORY_VERSION,

      contractVersion: PROJECT_REPOSITORY_CONTRACT_VERSION,

      sealed,

      registeredRepositoryCount: registered.length,

      repositories: registered,

      adapters: inspectProjectRepositoryAdapters(configuredAdapters),

      sourceContracts: inspectProjectRepositorySourceContracts(),

      policies: PROJECT_REPOSITORY_POLICIES,

      operations: {
        total: Object.values(OPERATIONS).length,

        read: getProjectRepositoryReadOperations().length,

        mutation: getProjectRepositoryMutationOperations().length,
      },

      verification: {
        repositoryContractIncluded: true,

        explicitSourceSelection: true,

        automaticFallbackEnabled: false,

        denyByDefault: true,

        mockMutationEnabled: false,

        localPersistenceImplemented: false,

        apiRepositoryImplemented: false,

        backendAuthorizationVerified: false,

        schemaVerified: false,

        permissionIntegrationVerified: false,

        queryIntegrationVerified: false,

        manufacturingCertified: false,

        runtimeVerified: false,
      },

      blockers: PROJECT_REPOSITORY_INTEGRATION_BLOCKERS,

      blockingIssueCount: PROJECT_REPOSITORY_INTEGRATION_BLOCKERS.filter(
        (blocker) => blocker.severity === "blocking",
      ).length,

      additionalDependencies: false,

      backendImplemented: false,

      automatedTestsDeferred: true,
    });
  }

  /* -------------------------------------------------------
   * Initial repository registration
   * ----------------------------------------------------- */

  for (const repository of repositories) {
    registerRepository(repository);
  }

  return Object.freeze({
    registerRepository,

    unregisterRepository,

    sealRegistry,

    isSealed: () => sealed,

    hasRepository,

    getRepository,

    listRepositories,

    getRepositoryAvailability,

    supportsOperation,

    getSupportedOperations,

    execute,

    executeOrThrow,

    createClient,

    getDiagnostics,
  });
}

/* =========================================================
 * 52. Default repository registry
 *
 * Intentionally empty and sealed.
 *
 * Step 3.2.4 must create a separately configured
 * registry containing the concrete mock repository.
 *
 * The default registry must not silently enable
 * unverified repository access.
 * ======================================================= */

export const projectRepositoryRegistry = createProjectRepositoryRegistry();

projectRepositoryRegistry.sealRegistry();

/* =========================================================
 * 53. Default repository facade
 * ======================================================= */

export const projectRepository = Object.freeze({
  version: PROJECT_REPOSITORY_VERSION,

  contractVersion: PROJECT_REPOSITORY_CONTRACT_VERSION,

  execute: projectRepositoryRegistry.execute,

  executeOrThrow: projectRepositoryRegistry.executeOrThrow,

  createClient: projectRepositoryRegistry.createClient,

  getRepository: projectRepositoryRegistry.getRepository,

  listRepositories: projectRepositoryRegistry.listRepositories,

  getRepositoryAvailability:
    projectRepositoryRegistry.getRepositoryAvailability,

  supportsOperation: projectRepositoryRegistry.supportsOperation,

  getSupportedOperations: projectRepositoryRegistry.getSupportedOperations,

  getDiagnostics: projectRepositoryRegistry.getDiagnostics,
});

/* =========================================================
 * 54. Public repository helpers
 * ======================================================= */

export function executeProjectRepositoryOperation(
  operation,

  input = {},
) {
  return projectRepository.execute(
    operation,

    input,
  );
}

export function executeProjectRepositoryOperationOrThrow(
  operation,

  input = {},
) {
  return projectRepository.executeOrThrow(
    operation,

    input,
  );
}

export function createProjectRepositoryClient(source) {
  return projectRepository.createClient(source);
}

export function getProjectRepositoryAvailability(source) {
  return projectRepository.getRepositoryAvailability(source);
}

export function getProjectRepositoryDiagnostics() {
  return projectRepository.getDiagnostics();
}

/* =========================================================
 * 55. Default export
 * ======================================================= */

export default projectRepository;

/* =========================================================
 * 56. Implementation decisions and limitations
 *
 * 01. Repository contracts are defined independently
 *     of concrete repository implementations.
 *
 * 02. Existing centralized callable signatures could
 *     not be recovered or verified.
 *
 * 03. Namespace imports and explicit integration
 *     adapters avoid guessing those signatures.
 *
 * 04. Repository operation names are transport
 *     contracts, not application permission names.
 *
 * 05. Mock, local and API sources require explicit
 *     selection. Automatic fallback is prohibited.
 *
 * 06. Mock repositories are strictly read-only.
 *
 * 07. Local and API repository activation is blocked
 *     during this development phase.
 *
 * 08. The default registry is empty and sealed.
 *
 * 09. Concrete mock repository registration is
 *     deferred to Step 3.2.4.
 *
 * 10. Adapter configuration must originate from
 *     trusted application composition.
 *
 * 11. Adapter presence does not prove correctness.
 *
 * 12. Frontend identity and permission checks are
 *     not authoritative backend security controls.
 *
 * 13. Approved revision mutation checks delegate
 *     to the centralized revision policy.
 *
 * 14. Revision restoration must create a new revision.
 *
 * 15. Version preconditions are required for existing
 *     project mutation contracts.
 *
 * 16. Future backend implementations must enforce
 *     atomic version checks and tenant isolation.
 *
 * 17. Search, filtering, sorting and pagination
 *     require verified centralized query adapters.
 *
 * 18. Response authorization includes collection
 *     records, statistics and aggregate metadata.
 *
 * 19. Cancellation does not guarantee rollback of
 *     operations already dispatched.
 *
 * 20. Unknown mutation outcomes are explicitly marked.
 *
 * 21. No automatic request retries are performed.
 *
 * 22. Repository DTOs are JSON-compatible metadata.
 *     Binary CAD transport requires a separate contract.
 *
 * 23. No actual manufacturing certification is claimed.
 *
 * 24. Production export remains unavailable.
 *
 * 25. Step 3.1.3 remains deferred.
 *
 * 26. No backend implementation.
 *
 * 27. No additional npm dependencies.
 *
 * 28. No test or spec files.
 *
 * 29. All previous source files remain unchanged.
 *
 * 30. Local syntax, lint, build and runtime commands
 *     have not been executed.
 * ======================================================= */

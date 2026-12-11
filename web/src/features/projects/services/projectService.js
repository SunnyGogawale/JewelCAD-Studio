/**
 * JewelCAD Studio
 * Phase 3 — Step 3.2.5
 *
 * Centralized Project Service
 *
 * Architecture:
 *
 * Project UI
 *   -> React Query Hooks
 *   -> Project Service
 *   -> Project Repository
 *   -> Mock Project Repository
 *   -> Project and Activity Data Services
 *
 * Integration limitations:
 *
 * - Step 3.1.3 remains deferred.
 * - Repository facade signatures are available.
 * - Activity service method names and signatures are partially available.
 * - Complete validation, permission and fixture adapter contracts
 *   could not be recovered.
 * - No unverified adapters are automatically configured.
 * - The default service remains unavailable until trusted
 *   integration adapters are supplied.
 * - Frontend permissions are not authoritative backend authorization.
 */

import * as applicationConfiguration from "../../../config/appConfig.js";

import * as projectConstants from "../constants/projectConstants.js";

import * as projectConfiguration from "../config/projectConfig.js";

import * as projectValidation from "../utils/projectValidation.js";

import * as projectUtils from "../utils/projectUtils.js";

import * as projectPermissions from "../utils/projectPermissions.js";

import * as projectMockData from "../data/projectMockData.js";

import * as projectActivityMockData from "../data/projectActivityMockData.js";

import * as repositoryContracts from "../repositories/projectRepository.js";

import * as mockRepositoryContracts from "../repositories/mockProjectRepository.js";

/* =========================================================
 * 1. Module metadata
 * ======================================================= */

export const PROJECT_SERVICE_VERSION = "1.0.0";

export const PROJECT_SERVICE_ID = "jewelcad-project-service";

export const PROJECT_SERVICE_SOURCES = Object.freeze({
  MOCK: "mock",

  LOCAL: "local",

  API: "api",

  UNAVAILABLE: "unavailable",
});

/* =========================================================
 * 2. Service policies
 * ======================================================= */

export const PROJECT_SERVICE_POLICY = Object.freeze({
  frontendOnly: true,

  backendAuthorized: false,

  denyByDefault: true,

  readOnlyMock: true,

  allowMockMutations: false,

  allowLocalRepository: false,

  allowApiRepository: false,

  allowAutomaticFallback: false,

  allowRawFixtureFallback: false,

  allowUnverifiedAdapters: false,

  requireExplicitSource: true,

  requireVerifiedIdentity: true,

  requireVerifiedPermissions: true,

  requireVerifiedSchema: true,

  requireVerifiedOwnership: true,

  requireResponseAccessValidation: true,

  requireCacheIdentityIsolation: true,

  allowManufacturing: false,

  allowCadImport: false,

  allowCadExport: false,

  manufacturingCertified: false,

  automatedTestsDeferred: true,
});

/* =========================================================
 * 3. Service error codes
 *
 * Service-level errors supplement repository errors.
 * Repository error codes are preserved when available.
 * ======================================================= */

export const PROJECT_SERVICE_ERROR_CODES = Object.freeze({
  INVALID_REQUEST: "PROJECT_SERVICE_INVALID_REQUEST",

  INVALID_SOURCE: "PROJECT_SERVICE_INVALID_SOURCE",

  SOURCE_CONFLICT: "PROJECT_SERVICE_SOURCE_CONFLICT",

  UNAVAILABLE: "PROJECT_SERVICE_UNAVAILABLE",

  CONTRACT_UNAVAILABLE: "PROJECT_SERVICE_CONTRACT_UNAVAILABLE",

  INVALID_CONTRACT: "PROJECT_SERVICE_INVALID_CONTRACT",

  INVALID_RESPONSE: "PROJECT_SERVICE_INVALID_RESPONSE",

  ACCESS_DENIED: "PROJECT_SERVICE_ACCESS_DENIED",

  READ_ONLY: "PROJECT_SERVICE_READ_ONLY",

  CANCELLED: "PROJECT_SERVICE_CANCELLED",

  INVALID_IDENTIFIER: "PROJECT_SERVICE_INVALID_IDENTIFIER",

  INVALID_QUERY: "PROJECT_SERVICE_INVALID_QUERY",

  INVALID_CACHE_SCOPE: "PROJECT_SERVICE_INVALID_CACHE_SCOPE",

  UNSUPPORTED_OPERATION: "PROJECT_SERVICE_UNSUPPORTED_OPERATION",

  INTERNAL_ERROR: "PROJECT_SERVICE_INTERNAL_ERROR",
});

const ERRORS = PROJECT_SERVICE_ERROR_CODES;

/* =========================================================
 * 4. Service error messages
 * ======================================================= */

export const PROJECT_SERVICE_ERROR_MESSAGES = Object.freeze({
  [ERRORS.INVALID_REQUEST]: "The project service request is invalid.",

  [ERRORS.INVALID_SOURCE]: "Select an explicit supported project data source.",

  [ERRORS.SOURCE_CONFLICT]: "Project data sources cannot be mixed.",

  [ERRORS.UNAVAILABLE]: "The selected project repository is unavailable.",

  [ERRORS.CONTRACT_UNAVAILABLE]:
    "Required project integration contracts are unavailable.",

  [ERRORS.INVALID_CONTRACT]:
    "The project service integration contract is invalid.",

  [ERRORS.INVALID_RESPONSE]:
    "The project repository returned an invalid response.",

  [ERRORS.ACCESS_DENIED]:
    "You do not have permission to access this project data.",

  [ERRORS.READ_ONLY]: "The mock project repository is read-only.",

  [ERRORS.CANCELLED]: "The project request was cancelled.",

  [ERRORS.INVALID_IDENTIFIER]: "The supplied project identifier is invalid.",

  [ERRORS.INVALID_QUERY]: "The supplied project query is invalid.",

  [ERRORS.INVALID_CACHE_SCOPE]:
    "A valid identity-specific cache scope is required.",

  [ERRORS.UNSUPPORTED_OPERATION]:
    "The requested project operation is not supported.",

  [ERRORS.INTERNAL_ERROR]: "An unexpected project service error occurred.",
});

/* =========================================================
 * 5. Service operation mappings
 *
 * Repository operation values are resolved from the
 * existing repository contract.
 *
 * Missing repository operations are never invented.
 * ======================================================= */

const repositoryOperations =
  repositoryContracts.PROJECT_REPOSITORY_OPERATIONS ?? {};

export const PROJECT_SERVICE_OPERATIONS = Object.freeze({
  LIST: repositoryOperations.LIST ?? null,

  GET: repositoryOperations.GET ?? null,

  STATISTICS: repositoryOperations.STATISTICS ?? null,

  LIST_REVISIONS: repositoryOperations.LIST_REVISIONS ?? null,

  GET_REVISION: repositoryOperations.GET_REVISION ?? null,

  LIST_ACTIVITIES: repositoryOperations.LIST_ACTIVITIES ?? null,

  GET_ACTIVITY: repositoryOperations.GET_ACTIVITY ?? null,

  RECENT_ACTIVITIES: repositoryOperations.RECENT_ACTIVITIES ?? null,
});

export const PROJECT_SERVICE_READ_OPERATIONS = Object.freeze(
  Object.values(PROJECT_SERVICE_OPERATIONS).filter(
    (operation) => typeof operation === "string" && operation.length > 0,
  ),
);

export const PROJECT_SERVICE_BLOCKED_OPERATIONS = Object.freeze(
  Object.values(repositoryOperations).filter(
    (operation) => !PROJECT_SERVICE_READ_OPERATIONS.includes(operation),
  ),
);

/* =========================================================
 * 6. Service query defaults
 *
 * Pagination, search and sorting defaults remain owned
 * by projectConfig.js and the repository query pipeline.
 *
 * This service deliberately does not introduce
 * competing business defaults.
 * ======================================================= */

export const PROJECT_SERVICE_DEFAULTS = Object.freeze({
  source: PROJECT_SERVICE_SOURCES.UNAVAILABLE,

  query: Object.freeze({}),

  queryKeyNamespace: "jewelcad-projects",

  queryKeyVersion: 1,

  cacheScopeRequired: true,

  cacheAuthorizationRevisionRequired: true,

  retryCancelledRequests: false,

  retryPermissionErrors: false,

  retryContractErrors: false,
});

/* =========================================================
 * 7. Internal utility functions
 * ======================================================= */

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

function isIdentifier(value) {
  return (
    isNonEmptyString(value) && value === value.trim() && value.length <= 256
  );
}

function isKnownSource(source) {
  return Object.values(PROJECT_SERVICE_SOURCES).includes(source);
}

function isSupportedSource(source) {
  return source === PROJECT_SERVICE_SOURCES.MOCK;
}

function isReadOperation(operation) {
  return (
    typeof operation === "string" &&
    PROJECT_SERVICE_READ_OPERATIONS.includes(operation)
  );
}

function isAbortSignal(signal) {
  if (signal === undefined || signal === null) {
    return true;
  }

  return (
    typeof signal === "object" &&
    typeof signal.aborted === "boolean" &&
    typeof signal.addEventListener === "function" &&
    typeof signal.removeEventListener === "function"
  );
}

/* =========================================================
 * 8. Immutable service data
 *
 * Only JSON-compatible data is accepted.
 *
 * Rejects:
 *
 * - Circular references
 * - Functions
 * - Symbols
 * - Accessor properties
 * - Prototype pollution keys
 * - Non-finite numbers
 * - Sparse arrays
 * - Unsupported object types
 * ======================================================= */

const UNSAFE_KEYS = new Set(["__proto__", "prototype", "constructor"]);

export class ProjectServiceError extends Error {
  constructor(
    code = ERRORS.INTERNAL_ERROR,
    {
      operation = null,
      source = null,
      requestId = null,
      retryable = false,
      cancelled = false,
    } = {},
  ) {
    super(
      PROJECT_SERVICE_ERROR_MESSAGES[code] ??
        "The project operation could not be completed.",
    );

    this.name = "ProjectServiceError";

    this.code = code;

    this.operation = operation;

    this.source = source;

    this.requestId = requestId;

    this.retryable = retryable === true;

    this.cancelled = cancelled === true || code === ERRORS.CANCELLED;

    this.frontendOnly = true;

    this.backendAuthorized = false;
  }
}

function cloneImmutableData(value, ancestors = new WeakSet(), depth = 0) {
  if (depth > 64) {
    throw new ProjectServiceError(ERRORS.INVALID_RESPONSE);
  }

  if (
    value === null ||
    typeof value === "string" ||
    typeof value === "boolean"
  ) {
    return value;
  }

  if (typeof value === "number") {
    if (!Number.isFinite(value)) {
      throw new ProjectServiceError(ERRORS.INVALID_RESPONSE);
    }

    return value;
  }

  if (typeof value !== "object" || ancestors.has(value)) {
    throw new ProjectServiceError(ERRORS.INVALID_RESPONSE);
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
          throw new ProjectServiceError(ERRORS.INVALID_RESPONSE);
        }

        result.push(cloneImmutableData(descriptor.value, ancestors, depth + 1));
      }

      return Object.freeze(result);
    }

    if (!isPlainObject(value)) {
      throw new ProjectServiceError(ERRORS.INVALID_RESPONSE);
    }

    const result = {};

    for (const key of Reflect.ownKeys(value)) {
      if (typeof key !== "string" || UNSAFE_KEYS.has(key)) {
        throw new ProjectServiceError(ERRORS.INVALID_RESPONSE);
      }

      const descriptor = Object.getOwnPropertyDescriptor(value, key);

      if (!descriptor || !hasOwn(descriptor, "value")) {
        throw new ProjectServiceError(ERRORS.INVALID_RESPONSE);
      }

      result[key] = cloneImmutableData(descriptor.value, ancestors, depth + 1);
    }

    return Object.freeze(result);
  } finally {
    ancestors.delete(value);
  }
}

export function cloneProjectServiceData(value) {
  return cloneImmutableData(value);
}

/* =========================================================
 * 10. Request cancellation
 * ======================================================= */

export function throwIfProjectServiceAborted(signal, context = {}) {
  if (!isAbortSignal(signal)) {
    throw new ProjectServiceError(ERRORS.INVALID_REQUEST, context);
  }

  if (signal?.aborted === true) {
    throw new ProjectServiceError(ERRORS.CANCELLED, {
      ...context,
      cancelled: true,
    });
  }
}

async function executeAbortableTask(task, signal, context) {
  throwIfProjectServiceAborted(signal, context);

  if (!signal) {
    return task();
  }

  let abortHandler;

  const cancellation = new Promise((_, reject) => {
    abortHandler = () => {
      reject(
        new ProjectServiceError(ERRORS.CANCELLED, {
          ...context,
          cancelled: true,
        }),
      );
    };

    signal.addEventListener("abort", abortHandler, { once: true });

    if (signal.aborted) {
      abortHandler();
    }
  });

  try {
    return await Promise.race([
      cancellation,

      Promise.resolve().then(() => {
        throwIfProjectServiceAborted(signal, context);

        return task();
      }),
    ]);
  } finally {
    signal.removeEventListener("abort", abortHandler);
  }
}

/* =========================================================
 * 11. Error normalization
 *
 * Do not expose stack traces, raw identity data,
 * internal repository objects or arbitrary error details.
 * ======================================================= */

export function normalizeProjectServiceError(error, context = {}) {
  const repositoryErrorCodes =
    repositoryContracts.PROJECT_REPOSITORY_ERROR_CODES ?? {};

  const knownCodes = new Set([
    ...Object.values(ERRORS),

    ...Object.values(repositoryErrorCodes),
  ]);

  const cancelled =
    error?.name === "AbortError" ||
    error?.cancelled === true ||
    error?.code === ERRORS.CANCELLED ||
    error?.code === repositoryErrorCodes.CANCELLED;

  const code = cancelled
    ? ERRORS.CANCELLED
    : knownCodes.has(error?.code)
      ? error.code
      : ERRORS.INTERNAL_ERROR;

  const retryable =
    !cancelled &&
    error?.retryable === true &&
    (code === repositoryErrorCodes.NETWORK_ERROR ||
      code === repositoryErrorCodes.TIMEOUT ||
      code === repositoryErrorCodes.SERVICE_UNAVAILABLE);

  return Object.freeze({
    code,

    message:
      PROJECT_SERVICE_ERROR_MESSAGES[code] ??
      "The project repository could not complete the request.",

    operation: context.operation ?? null,

    source: context.source ?? null,

    requestId: isIdentifier(context.requestId) ? context.requestId : null,

    retryable,

    cancelled,

    frontendOnly: true,

    backendAuthorized: false,
  });
}

/* =========================================================
 * 12. Standard service response envelopes
 *
 * Compatible with the recovered repository envelope:
 *
 * {
 *   success,
 *   operation,
 *   source,
 *   requestId,
 *   data,
 *   error,
 *   metadata
 * }
 * ======================================================= */

export function createProjectServiceSuccess({
  operation,
  source,
  requestId = null,
  data,
  metadata = {},
}) {
  return cloneProjectServiceData({
    success: true,

    operation,

    source,

    requestId,

    data,

    error: null,

    metadata: {
      ...metadata,

      serviceVersion: PROJECT_SERVICE_VERSION,

      frontendOnly: true,

      backendAuthorized: false,

      synthetic: source === PROJECT_SERVICE_SOURCES.MOCK,

      readOnly: source === PROJECT_SERVICE_SOURCES.MOCK,

      manufacturingCertified: false,
    },
  });
}

export function createProjectServiceFailure({
  operation = null,
  source = null,
  requestId = null,
  error,
}) {
  return cloneProjectServiceData({
    success: false,

    operation,

    source,

    requestId,

    data: null,

    error: normalizeProjectServiceError(error, {
      operation,
      source,
      requestId,
    }),

    metadata: {
      serviceVersion: PROJECT_SERVICE_VERSION,

      frontendOnly: true,

      backendAuthorized: false,

      manufacturingCertified: false,
    },
  });
}

/* =========================================================
 * 13. Repository contract inspection
 * ======================================================= */

const REQUIRED_REPOSITORY_EXPORTS = Object.freeze([
  "PROJECT_REPOSITORY_OPERATIONS",

  "PROJECT_REPOSITORY_ERROR_CODES",

  "PROJECT_REPOSITORY_ADAPTER_KEYS",

  "createProjectRepositoryRegistry",

  "defineProjectRepository",

  "projectRepositoryRegistry",
]);

const REQUIRED_MOCK_REPOSITORY_EXPORTS = Object.freeze([
  "createMockProjectRepository",

  "mockProjectRepository",

  "MOCK_PROJECT_REPOSITORY_READ_OPERATIONS",

  "MOCK_PROJECT_REPOSITORY_REQUIRED_ADAPTERS",

  "MOCK_PROJECT_REPOSITORY_DATA_ADAPTER_KEYS",

  "MOCK_PROJECT_REPOSITORY_RECORD_ADAPTER_KEYS",
]);

function inspectExports(module, names) {
  return names.map((name) => ({
    name,

    available: hasOwn(module, name),

    type: typeof module[name],

    runtimeVerified: false,
  }));
}

export function inspectProjectServiceSourceContracts() {
  return cloneProjectServiceData({
    repository: inspectExports(
      repositoryContracts,
      REQUIRED_REPOSITORY_EXPORTS,
    ),

    mockRepository: inspectExports(
      mockRepositoryContracts,
      REQUIRED_MOCK_REPOSITORY_EXPORTS,
    ),

    projectData: inspectExports(projectMockData, [
      "projectMockDataService",

      "createProjectMockDataService",

      "getMockProjects",

      "getMockProjectById",

      "queryMockProjects",

      "getMockProjectStatistics",
    ]),

    activityData: inspectExports(projectActivityMockData, [
      "projectActivityMockDataService",

      "createProjectActivityMockDataService",

      "getMockProjectActivities",

      "getMockRecentActivities",

      "queryMockActivities",
    ]),

    modules: {
      appConfig: applicationConfiguration.default !== undefined,

      projectConstants: Object.keys(projectConstants).length > 0,

      projectConfig: Object.keys(projectConfiguration).length > 0,

      projectValidation: Object.keys(projectValidation).length > 0,

      projectUtils: Object.keys(projectUtils).length > 0,

      projectPermissions: Object.keys(projectPermissions).length > 0,
    },

    completeCallableSignaturesVerified: false,

    schemaVerified: false,

    permissionBehaviorVerified: false,

    successfulDataRetrievalVerified: false,

    runtimeVerified: false,
  });
}

/* =========================================================
 * 14. Trusted integration adapter contracts
 *
 * Adapter names are obtained from the existing
 * repository modules rather than recreated here.
 *
 * Presence of a function does not establish that
 * its implementation is correct.
 * ======================================================= */

function normalizeAdapterGroup(adapters, allowedKeys) {
  if (!isPlainObject(adapters) || !Array.isArray(allowedKeys)) {
    throw new ProjectServiceError(ERRORS.INVALID_CONTRACT);
  }

  const result = Object.create(null);

  for (const key of Reflect.ownKeys(adapters)) {
    if (typeof key !== "string" || !allowedKeys.includes(key)) {
      throw new ProjectServiceError(ERRORS.INVALID_CONTRACT);
    }

    const descriptor = Object.getOwnPropertyDescriptor(adapters, key);

    if (
      !descriptor ||
      !hasOwn(descriptor, "value") ||
      typeof descriptor.value !== "function"
    ) {
      throw new ProjectServiceError(ERRORS.INVALID_CONTRACT);
    }

    result[key] = descriptor.value;
  }

  return Object.freeze(result);
}

export function createProjectServiceAdapters({
  repositoryAdapters = {},

  dataAdapters = {},

  recordAdapters = {},
} = {}) {
  return Object.freeze({
    repositoryAdapters: normalizeAdapterGroup(
      repositoryAdapters,

      repositoryContracts.PROJECT_REPOSITORY_ADAPTER_KEYS ?? [],
    ),

    dataAdapters: normalizeAdapterGroup(
      dataAdapters,

      mockRepositoryContracts.MOCK_PROJECT_REPOSITORY_DATA_ADAPTER_KEYS ?? [],
    ),

    recordAdapters: normalizeAdapterGroup(
      recordAdapters,

      mockRepositoryContracts.MOCK_PROJECT_REPOSITORY_RECORD_ADAPTER_KEYS ?? [],
    ),
  });
}

export const EMPTY_PROJECT_SERVICE_ADAPTERS = createProjectServiceAdapters();

/* =========================================================
 * 15. Adapter diagnostics
 * ======================================================= */

function inspectAdapterGroup(adapters, requiredKeys) {
  const configured = Object.keys(adapters);

  const missing = requiredKeys.filter(
    (key) => typeof adapters[key] !== "function",
  );

  return {
    configured,

    missing,

    configuredCount: configured.length,

    missingCount: missing.length,

    behaviorVerified: false,
  };
}

export function inspectProjectServiceAdapters(
  adapters = EMPTY_PROJECT_SERVICE_ADAPTERS,
) {
  return cloneProjectServiceData({
    repository: inspectAdapterGroup(
      adapters.repositoryAdapters,

      mockRepositoryContracts.MOCK_PROJECT_REPOSITORY_REQUIRED_ADAPTERS ?? [],
    ),

    data: inspectAdapterGroup(
      adapters.dataAdapters,

      mockRepositoryContracts.MOCK_PROJECT_REPOSITORY_DATA_ADAPTER_KEYS ?? [],
    ),

    records: inspectAdapterGroup(
      adapters.recordAdapters,

      mockRepositoryContracts.MOCK_PROJECT_REPOSITORY_RECORD_ADAPTER_KEYS ?? [],
    ),

    automaticVerification: false,

    automaticPermissionGrant: false,

    runtimeVerified: false,
  });
}

/* =========================================================
 * 16. Repository facade validation
 *
 * Uses the facade delivered in Step 3.2.4.
 *
 * No direct access to private handlers or mutable
 * registry registration methods.
 * ======================================================= */

const REQUIRED_REPOSITORY_METHODS = Object.freeze([
  "execute",

  "supportsOperation",

  "getSupportedOperations",

  "getAvailability",

  "getDescriptor",

  "getDiagnostics",
]);

function assertMockRepositoryFacade(repository) {
  if (
    !isPlainObject(repository) ||
    repository.source !== PROJECT_SERVICE_SOURCES.MOCK ||
    repository.readOnly !== true
  ) {
    throw new ProjectServiceError(ERRORS.INVALID_CONTRACT);
  }

  for (const method of REQUIRED_REPOSITORY_METHODS) {
    if (typeof repository[method] !== "function") {
      throw new ProjectServiceError(ERRORS.CONTRACT_UNAVAILABLE);
    }
  }

  return repository;
}

/* =========================================================
 * 17. Trusted mock repository composition
 *
 * This function is intended for application composition,
 * not for arbitrary UI components.
 *
 * Existing repository verification adapters remain
 * responsible for validating identity, permissions,
 * ownership, schema, features and capabilities.
 *
 * No operations are requested automatically.
 * ======================================================= */

export function composeMockProjectRepository({
  repositoryAdapters = {},

  dataAdapters = {},

  recordAdapters = {},

  requestedOperations = [],
} = {}) {
  const factory = mockRepositoryContracts.createMockProjectRepository;

  if (typeof factory !== "function") {
    throw new ProjectServiceError(ERRORS.CONTRACT_UNAVAILABLE);
  }

  if (!Array.isArray(requestedOperations)) {
    throw new ProjectServiceError(ERRORS.INVALID_CONTRACT);
  }

  for (const operation of requestedOperations) {
    if (!isReadOperation(operation)) {
      throw new ProjectServiceError(ERRORS.READ_ONLY);
    }
  }

  const adapters = createProjectServiceAdapters({
    repositoryAdapters,
    dataAdapters,
    recordAdapters,
  });

  const repository = factory({
    ...adapters,

    requestedOperations: [...new Set(requestedOperations)],
  });

  return assertMockRepositoryFacade(repository);
}

/* =========================================================
 * 18. Query normalization
 *
 * The service validates transport safety only.
 *
 * Business validation and query normalization remain
 * the responsibility of the repository adapters.
 *
 * Search/filter/sort/pagination contracts are preserved.
 * ======================================================= */

export function normalizeProjectServiceQuery(query = {}) {
  if (!isPlainObject(query)) {
    throw new ProjectServiceError(ERRORS.INVALID_QUERY);
  }

  try {
    return cloneProjectServiceData(query);
  } catch {
    throw new ProjectServiceError(ERRORS.INVALID_QUERY);
  }
}

/* =========================================================
 * 19. Query key cache scope
 *
 * New service-level cache scope contract:
 *
 * {
 *   source: 'mock',
 *   principalId: 'opaque-principal-id',
 *   accessScopeId: 'opaque-access-scope-id',
 *   authorizationRevision: 'session-revision'
 * }
 *
 * These values must originate from trusted application
 * identity/session composition.
 *
 * Never use access tokens, refresh tokens, passwords,
 * email addresses or other credentials in query keys.
 *
 * A cache key is not proof of authorization.
 * ======================================================= */

export function createProjectCacheScope({
  source,

  principalId,

  accessScopeId,

  authorizationRevision,
} = {}) {
  if (
    !isSupportedSource(source) ||
    !isIdentifier(principalId) ||
    !isIdentifier(accessScopeId) ||
    !isIdentifier(authorizationRevision)
  ) {
    throw new ProjectServiceError(ERRORS.INVALID_CACHE_SCOPE);
  }

  return Object.freeze({
    source,

    principalId,

    accessScopeId,

    authorizationRevision,
  });
}

/* =========================================================
 * 20. Stable query key values
 *
 * Object property order is normalized.
 * Array order is preserved.
 * ======================================================= */

function canonicalizeQueryValue(value) {
  if (Array.isArray(value)) {
    return Object.freeze(value.map(canonicalizeQueryValue));
  }

  if (isPlainObject(value)) {
    const result = {};

    for (const key of Object.keys(value).sort()) {
      result[key] = canonicalizeQueryValue(value[key]);
    }

    return Object.freeze(result);
  }

  return value;
}

function createQueryRoot(scope) {
  const verifiedScope = createProjectCacheScope(scope);

  return Object.freeze([
    PROJECT_SERVICE_DEFAULTS.queryKeyNamespace,

    PROJECT_SERVICE_DEFAULTS.queryKeyVersion,

    verifiedScope.source,

    verifiedScope.principalId,

    verifiedScope.accessScopeId,

    verifiedScope.authorizationRevision,
  ]);
}

function createQueryKey(scope, segments, query) {
  const normalizedQuery =
    query === undefined
      ? undefined
      : canonicalizeQueryValue(normalizeProjectServiceQuery(query));

  return Object.freeze([
    ...createQueryRoot(scope),

    ...segments,

    ...(normalizedQuery === undefined ? [] : [normalizedQuery]),
  ]);
}

function requireIdentifier(identifier) {
  if (!isIdentifier(identifier)) {
    throw new ProjectServiceError(ERRORS.INVALID_IDENTIFIER);
  }

  return identifier;
}

/* =========================================================
 * 21. TanStack Query key factory
 *
 * No React hooks or QueryClient instance are created.
 *
 * Step 3.2.6 will consume these query keys.
 * ======================================================= */

export const projectQueryKeys = Object.freeze({
  root(scope) {
    return createQueryRoot(scope);
  },

  lists(scope) {
    return createQueryKey(scope, ["list"]);
  },

  list(scope, query = {}) {
    return createQueryKey(scope, ["list"], query);
  },

  details(scope) {
    return createQueryKey(scope, ["detail"]);
  },

  detail(scope, projectId) {
    return createQueryKey(scope, ["detail", requireIdentifier(projectId)]);
  },

  statistics(scope, query = {}) {
    return createQueryKey(scope, ["statistics"], query);
  },

  revisions(scope, projectId, query = {}) {
    return createQueryKey(
      scope,
      ["revisions", requireIdentifier(projectId)],
      query,
    );
  },

  revision(scope, projectId, revisionId) {
    return createQueryKey(scope, [
      "revision",

      requireIdentifier(projectId),

      requireIdentifier(revisionId),
    ]);
  },

  activities(scope, projectId, query = {}) {
    return createQueryKey(
      scope,
      ["activities", requireIdentifier(projectId)],
      query,
    );
  },

  activity(scope, projectId, activityId) {
    return createQueryKey(scope, [
      "activity",

      requireIdentifier(projectId),

      requireIdentifier(activityId),
    ]);
  },

  recentActivities(scope, query = {}) {
    return createQueryKey(scope, ["recent-activities"], query);
  },
});

/* =========================================================
 * 22. Service request contract
 *
 * Only fields supported by the recovered repository
 * request contract are forwarded.
 *
 * Identity is not authenticated by this function.
 * Repository identity verification remains mandatory.
 * ======================================================= */

const REQUEST_FIELDS = Object.freeze([
  "source",

  "identity",

  "projectId",

  "revisionId",

  "activityId",

  "query",

  "requestId",

  "signal",
]);

export function normalizeProjectServiceRequest(operation, input = {}) {
  if (!isPlainObject(input)) {
    throw new ProjectServiceError(ERRORS.INVALID_REQUEST);
  }

  for (const key of Reflect.ownKeys(input)) {
    const descriptor = Object.getOwnPropertyDescriptor(input, key);

    if (
      typeof key !== "string" ||
      !REQUEST_FIELDS.includes(key) ||
      !descriptor ||
      !hasOwn(descriptor, "value")
    ) {
      throw new ProjectServiceError(ERRORS.INVALID_REQUEST);
    }
  }

  const source = input.source;

  const context = {
    operation,

    source,

    requestId: input.requestId ?? null,
  };

  throwIfProjectServiceAborted(input.signal, context);

  if (!isKnownSource(source)) {
    throw new ProjectServiceError(ERRORS.INVALID_SOURCE, context);
  }

  if (!isSupportedSource(source)) {
    throw new ProjectServiceError(ERRORS.UNAVAILABLE, context);
  }

  if (!isReadOperation(operation)) {
    throw new ProjectServiceError(ERRORS.READ_ONLY, context);
  }

  if (!isPlainObject(input.identity)) {
    throw new ProjectServiceError(ERRORS.ACCESS_DENIED, context);
  }

  const request = {
    source,

    identity: cloneProjectServiceData(input.identity),

    query: normalizeProjectServiceQuery(input.query ?? {}),
  };

  for (const field of ["projectId", "revisionId", "activityId", "requestId"]) {
    if (input[field] !== undefined && input[field] !== null) {
      request[field] = requireIdentifier(input[field]);
    }
  }

  if (input.signal) {
    request.signal = input.signal;
  }

  return Object.freeze(request);
}

/* =========================================================
 * 23. Operation identifier requirements
 * ======================================================= */

function assertOperationIdentifiers(operation, request) {
  const operations = PROJECT_SERVICE_OPERATIONS;

  const projectOperations = [
    operations.GET,

    operations.LIST_REVISIONS,

    operations.GET_REVISION,

    operations.LIST_ACTIVITIES,

    operations.GET_ACTIVITY,
  ].filter(Boolean);

  if (projectOperations.includes(operation)) {
    requireIdentifier(request.projectId);
  }

  if (operation === operations.GET_REVISION) {
    requireIdentifier(request.revisionId);
  }

  if (operation === operations.GET_ACTIVITY) {
    requireIdentifier(request.activityId);
  }
}

/* =========================================================
 * 24. Repository response validation
 *
 * Repository business validation and response-access
 * checks must already have completed successfully.
 *
 * This service performs additional envelope and
 * source consistency checks.
 * ======================================================= */

function normalizeRepositoryResponse(response, context) {
  if (
    !isPlainObject(response) ||
    typeof response.success !== "boolean" ||
    response.operation !== context.operation ||
    response.source !== context.source
  ) {
    throw new ProjectServiceError(ERRORS.INVALID_RESPONSE, context);
  }

  if (
    response.requestId !== null &&
    response.requestId !== undefined &&
    !isIdentifier(response.requestId)
  ) {
    throw new ProjectServiceError(ERRORS.INVALID_RESPONSE, context);
  }

  if (context.requestId && response.requestId !== context.requestId) {
    throw new ProjectServiceError(ERRORS.INVALID_RESPONSE, context);
  }

  const requestId = response.requestId ?? context.requestId ?? null;

  if (response.success === false) {
    if (response.data !== null || !isPlainObject(response.error)) {
      throw new ProjectServiceError(ERRORS.INVALID_RESPONSE, context);
    }

    return createProjectServiceFailure({
      operation: context.operation,

      source: context.source,

      requestId,

      error: response.error,
    });
  }

  if (
    !hasOwn(response, "data") ||
    response.data === undefined ||
    response.data === null ||
    response.error !== null
  ) {
    throw new ProjectServiceError(ERRORS.INVALID_RESPONSE, context);
  }

  return createProjectServiceSuccess({
    operation: context.operation,

    source: context.source,

    requestId,

    data: response.data,

    metadata: {
      repositoryResponseAccepted: true,

      repositorySource: context.source,

      runtimeIntegrationVerified: false,
    },
  });
}

/* =========================================================
 * 25. Query error conversion
 *
 * TanStack Query query functions should throw on
 * failure rather than cache failed response envelopes
 * as successful query data.
 * ======================================================= */

export function unwrapProjectServiceResponse(response) {
  if (!isPlainObject(response) || typeof response.success !== "boolean") {
    throw new ProjectServiceError(ERRORS.INVALID_RESPONSE);
  }

  if (response.success === false) {
    throw new ProjectServiceError(
      response.error?.code ?? ERRORS.INTERNAL_ERROR,

      {
        operation: response.operation,

        source: response.source,

        requestId: response.requestId,

        retryable: response.error?.retryable,

        cancelled: response.error?.cancelled,
      },
    );
  }

  if (!hasOwn(response, "data")) {
    throw new ProjectServiceError(ERRORS.INVALID_RESPONSE);
  }

  return response.data;
}

/* =========================================================
 * 26. React Query retry policy
 *
 * No retry for cancellation, permissions, unavailable
 * contracts, invalid data or read-only restrictions.
 * ======================================================= */

export function shouldRetryProjectQuery(failureCount, error) {
  return (
    Number.isInteger(failureCount) &&
    failureCount >= 0 &&
    failureCount < 2 &&
    error?.cancelled !== true &&
    error?.retryable === true
  );
}

/* =========================================================
 * 27. Category query adapter
 *
 * The exact category filter query shape is unverified.
 *
 * A trusted application adapter must translate category
 * into the existing repository filter contract.
 *
 * New adapter signature:
 *
 * buildCategoryQuery({
 *   category,
 *   query
 * }) -> normalized repository query
 *
 * No default filter format is guessed.
 * ======================================================= */

function normalizeCategoryQueryAdapter(adapter) {
  if (adapter !== null && typeof adapter !== "function") {
    throw new ProjectServiceError(ERRORS.INVALID_CONTRACT);
  }

  return adapter;
}

/* =========================================================
 * 28. Integration blockers
 * ======================================================= */

export const PROJECT_SERVICE_INTEGRATION_BLOCKERS = cloneProjectServiceData([
  {
    id: "project-schema",

    severity: "blocking",

    path: "web/src/schemas/project.schema.js",

    message:
      "Step 3.1.3 remains deferred. Existing schema compatibility must be verified.",
  },

  {
    id: "repository-adapters",

    severity: "blocking",

    path: "web/src/features/projects/repositories/projectRepository.js",

    message:
      "The repository response envelope is known, but all verification adapter signatures and behavior remain unverified.",
  },

  {
    id: "mock-project-adapters",

    severity: "blocking",

    path: "web/src/features/projects/data/projectMockData.js",

    message:
      "Exact project fixture service request and response contracts are unavailable.",
  },

  {
    id: "mock-activity-adapters",

    severity: "blocking",

    path: "web/src/features/projects/data/projectActivityMockData.js",

    message:
      "Activity service method signatures are partially known, but authorization options and response contracts remain unverified.",
  },

  {
    id: "record-accessors",

    severity: "blocking",

    path: "web/src/features/projects/data/projectMockData.js",

    message:
      "Project, revision and activity record accessors require verified field mappings.",
  },

  {
    id: "permission-contracts",

    severity: "blocking",

    path: "web/src/features/projects/utils/projectPermissions.js",

    message:
      "Trusted identity, ownership and response-access adapters require verification.",
  },

  {
    id: "validation-contracts",

    severity: "blocking",

    path: "web/src/features/projects/utils/projectValidation.js",

    message:
      "Request, response and schema validation contracts remain unverified.",
  },

  {
    id: "query-contracts",

    severity: "blocking",

    path: "web/src/features/projects/utils/projectUtils.js",

    message:
      "Search, filter, category, sorting and pagination query mappings require verification.",
  },

  {
    id: "feature-capability-contracts",

    severity: "blocking",

    path: "web/src/features/projects/config/projectConfig.js",

    message:
      "Feature and implementation capability adapters must be configured using verified contracts.",
  },

  {
    id: "query-hooks",

    severity: "pending",

    path: "web/src/features/projects/hooks/useProjects.js",

    message:
      "React Query hooks and identity-scoped cache lifecycle integration are scheduled for Step 3.2.6.",
  },

  {
    id: "backend-authorization",

    severity: "pending",

    path: null,

    message:
      "Authoritative server-side authentication and authorization are not implemented.",
  },

  {
    id: "runtime-verification",

    severity: "verification",

    path: null,

    message:
      "Local syntax, lint, module loading, build and authorized fixture retrieval remain unverified.",
  },
]);

/* =========================================================
 * 29. Centralized project service factory
 *
 * The service accepts trusted integration adapters.
 *
 * It never:
 *
 * - Modifies the default repository registry
 * - Unseals a registry
 * - Reads raw fixture arrays
 * - Automatically grants permissions
 * - Automatically selects another data source
 * - Enables mutation or manufacturing operations
 * ======================================================= */

export function createProjectService({
  repositoryAdapters = {},

  dataAdapters = {},

  recordAdapters = {},

  requestedOperations = [],

  buildCategoryQuery = null,
} = {}) {
  const adapters = createProjectServiceAdapters({
    repositoryAdapters,
    dataAdapters,
    recordAdapters,
  });

  const categoryQueryAdapter =
    normalizeCategoryQueryAdapter(buildCategoryQuery);

  let mockRepository = null;

  let compositionError = null;

  try {
    mockRepository = composeMockProjectRepository({
      ...adapters,

      requestedOperations,
    });
  } catch (error) {
    compositionError = normalizeProjectServiceError(error, {
      source: PROJECT_SERVICE_SOURCES.MOCK,
    });
  }

  /* -------------------------------------------------------
   * Repository selection
   *
   * Explicit source only.
   * No fallback between mock, local and API.
   * ----------------------------------------------------- */

  function resolveRepository(source) {
    if (!isKnownSource(source)) {
      throw new ProjectServiceError(ERRORS.INVALID_SOURCE, { source });
    }

    if (source !== PROJECT_SERVICE_SOURCES.MOCK || mockRepository === null) {
      throw new ProjectServiceError(ERRORS.UNAVAILABLE, { source });
    }

    return mockRepository;
  }

  /* -------------------------------------------------------
   * Centralized execution pipeline
   * ----------------------------------------------------- */

  async function execute(operation, input = {}) {
    let context = {
      operation: typeof operation === "string" ? operation : null,

      source: null,

      requestId: null,
    };

    try {
      const request = normalizeProjectServiceRequest(operation, input);

      context = {
        operation,

        source: request.source,

        requestId: request.requestId ?? null,
      };

      assertOperationIdentifiers(operation, request);

      throwIfProjectServiceAborted(request.signal, context);

      const repository = resolveRepository(request.source);

      /*
       * supportsOperation describes implementation
       * capability, not caller authorization.
       */

      if (repository.supportsOperation(operation) !== true) {
        throw new ProjectServiceError(ERRORS.UNAVAILABLE, context);
      }

      /*
       * The existing centralized repository pipeline
       * must validate:
       *
       * - Repository configuration
       * - Identity
       * - Schema
       * - Feature flags
       * - Implementation capabilities
       * - Permissions
       * - Identifiers
       * - Request data
       * - Ownership and project access
       * - Source isolation
       * - Response validity
       * - Response access
       */

      const response = await executeAbortableTask(
        () => repository.execute(operation, request),

        request.signal,

        context,
      );

      throwIfProjectServiceAborted(request.signal, context);

      return normalizeRepositoryResponse(response, context);
    } catch (error) {
      return createProjectServiceFailure({
        ...context,

        error,
      });
    }
  }

  /* -------------------------------------------------------
   * Execute and throw on failure
   *
   * Suitable for TanStack Query integration.
   * ----------------------------------------------------- */

  async function executeOrThrow(operation, input = {}) {
    const response = await execute(operation, input);

    return unwrapProjectServiceResponse(response);
  }

  /* -------------------------------------------------------
   * Project listing
   *
   * Search/filter/sort/pagination are supplied through
   * the existing repository query contract.
   * ----------------------------------------------------- */

  function runListProjects(input = {}) {
    return execute(PROJECT_SERVICE_OPERATIONS.LIST, input);
  }

  /* -------------------------------------------------------
   * Project details
   * ----------------------------------------------------- */

  function runGetProject(input = {}) {
    return execute(PROJECT_SERVICE_OPERATIONS.GET, input);
  }

  /* -------------------------------------------------------
   * Category-wise project listing
   *
   * New service-level convenience method.
   *
   * No category filter contract is guessed.
   * ----------------------------------------------------- */

  async function runListProjectsByCategory(category, input = {}) {
    const operation = PROJECT_SERVICE_OPERATIONS.LIST;

    let context = {
      operation,

      source: null,

      requestId: null,
    };

    try {
      const request = normalizeProjectServiceRequest(operation, input);

      context = {
        operation,

        source: request.source,

        requestId: request.requestId ?? null,
      };

      requireIdentifier(category);

      if (!categoryQueryAdapter) {
        throw new ProjectServiceError(ERRORS.CONTRACT_UNAVAILABLE, context);
      }

      throwIfProjectServiceAborted(request.signal, context);

      const query = await executeAbortableTask(
        () =>
          categoryQueryAdapter({
            category,

            query: request.query,
          }),

        request.signal,

        context,
      );

      return execute(
        operation,

        {
          ...request,

          query: normalizeProjectServiceQuery(query),
        },
      );
    } catch (error) {
      return createProjectServiceFailure({
        ...context,

        error,
      });
    }
  }

  /* -------------------------------------------------------
   * Dashboard statistics
   *
   * Statistics must be derived from authorized records
   * by the existing repository and utility adapters.
   * ----------------------------------------------------- */

  function runGetProjectStatistics(input = {}) {
    return execute(PROJECT_SERVICE_OPERATIONS.STATISTICS, input);
  }

  /* -------------------------------------------------------
   * Revision and version history
   * ----------------------------------------------------- */

  function runListProjectRevisions(input = {}) {
    return execute(PROJECT_SERVICE_OPERATIONS.LIST_REVISIONS, input);
  }

  function runGetProjectRevision(input = {}) {
    return execute(PROJECT_SERVICE_OPERATIONS.GET_REVISION, input);
  }

  /* -------------------------------------------------------
   * Project activity history
   * ----------------------------------------------------- */

  function runListProjectActivities(input = {}) {
    return execute(PROJECT_SERVICE_OPERATIONS.LIST_ACTIVITIES, input);
  }

  function runGetProjectActivity(input = {}) {
    return execute(PROJECT_SERVICE_OPERATIONS.GET_ACTIVITY, input);
  }

  /* -------------------------------------------------------
   * Dashboard recent activities
   * ----------------------------------------------------- */

  function runGetRecentProjectActivities(input = {}) {
    return execute(PROJECT_SERVICE_OPERATIONS.RECENT_ACTIVITIES, input);
  }

  /* -------------------------------------------------------
   * Unsupported operations
   *
   * All mutations, CAD exchange and manufacturing
   * operations remain blocked.
   * ----------------------------------------------------- */

  function rejectUnsupportedOperation(operation) {
    return Promise.resolve(
      createProjectServiceFailure({
        operation,

        error: new ProjectServiceError(ERRORS.READ_ONLY, { operation }),
      }),
    );
  }

  /* -------------------------------------------------------
   * Operation support
   *
   * Does not indicate user authorization.
   * ----------------------------------------------------- */

  function supportsOperation(source, operation) {
    if (
      source !== PROJECT_SERVICE_SOURCES.MOCK ||
      !isReadOperation(operation) ||
      !mockRepository
    ) {
      return false;
    }

    try {
      return mockRepository.supportsOperation(operation) === true;
    } catch {
      return false;
    }
  }

  /* -------------------------------------------------------
   * Supported operations
   * ----------------------------------------------------- */

  function getSupportedOperations(source) {
    if (source !== PROJECT_SERVICE_SOURCES.MOCK || !mockRepository) {
      return Object.freeze([]);
    }

    try {
      const operations = mockRepository.getSupportedOperations();

      if (!Array.isArray(operations)) {
        return Object.freeze([]);
      }

      return Object.freeze(operations.filter(isReadOperation));
    } catch {
      return Object.freeze([]);
    }
  }

  /* -------------------------------------------------------
   * Service availability
   *
   * Declared repository availability is not equivalent
   * to authorization for the current identity.
   * ----------------------------------------------------- */

  function getAvailability(source) {
    const unavailable = {
      source: isKnownSource(source) ? source : null,

      available: false,

      declaredAvailable: false,

      authorized: false,

      authorizationEvaluated: false,

      supportedOperations: [],

      automaticFallback: false,
    };

    if (source !== PROJECT_SERVICE_SOURCES.MOCK || !mockRepository) {
      return cloneProjectServiceData(unavailable);
    }

    try {
      const availability = mockRepository.getAvailability();

      const supportedOperations = getSupportedOperations(source);

      const declaredAvailable = availability?.declaredAvailable === true;

      return cloneProjectServiceData({
        ...unavailable,

        available: declaredAvailable && supportedOperations.length > 0,

        declaredAvailable,

        supportedOperations,

        repositoryRegistered: availability?.registered === true,

        authorized: false,

        authorizationEvaluated: false,
      });
    } catch {
      return cloneProjectServiceData(unavailable);
    }
  }

  /* -------------------------------------------------------
   * Query readiness
   *
   * UI hooks may use this result to avoid unnecessary
   * requests to unavailable repositories.
   *
   * This is not an authorization decision.
   * ----------------------------------------------------- */

  function getQueryReadiness({
    source,

    operation,

    identity,
  } = {}) {
    const identityProvided = isPlainObject(identity);

    const sourceSupported = isSupportedSource(source);

    const operationSupported = supportsOperation(source, operation);

    const availability = getAvailability(source);

    const reasons = [];

    if (!sourceSupported) {
      reasons.push(ERRORS.INVALID_SOURCE);
    }

    if (!identityProvided) {
      reasons.push(ERRORS.ACCESS_DENIED);
    }

    if (!operationSupported || !availability.available) {
      reasons.push(ERRORS.UNAVAILABLE);
    }

    return cloneProjectServiceData({
      ready: reasons.length === 0,

      source: isKnownSource(source) ? source : null,

      operation: typeof operation === "string" ? operation : null,

      identityProvided,

      operationSupported,

      repositoryAvailable: availability.available,

      authorized: false,

      authorizationEvaluated: false,

      requiresRepositoryAuthorization: true,

      reasons,
    });
  }

  /* -------------------------------------------------------
   * Service diagnostics
   * ----------------------------------------------------- */

  function getDiagnostics() {
    let repositoryDiagnostics = null;

    if (mockRepository) {
      try {
        repositoryDiagnostics = cloneProjectServiceData(
          mockRepository.getDiagnostics(),
        );
      } catch {
        repositoryDiagnostics = {
          available: false,

          code: ERRORS.INVALID_RESPONSE,
        };
      }
    }

    return cloneProjectServiceData({
      id: PROJECT_SERVICE_ID,

      version: PROJECT_SERVICE_VERSION,

      policy: PROJECT_SERVICE_POLICY,

      sources: {
        mock: getAvailability(PROJECT_SERVICE_SOURCES.MOCK),

        local: getAvailability(PROJECT_SERVICE_SOURCES.LOCAL),

        api: getAvailability(PROJECT_SERVICE_SOURCES.API),
      },

      composition: {
        repositoryCreated: mockRepository !== null,

        compositionError,

        categoryQueryAdapterConfigured: categoryQueryAdapter !== null,

        defaultRegistryModified: false,

        automaticRepositoryFallback: false,

        automaticAdapterVerification: false,
      },

      adapters: inspectProjectServiceAdapters(adapters),

      contracts: inspectProjectServiceSourceContracts(),

      repository: repositoryDiagnostics,

      operations: {
        read: PROJECT_SERVICE_READ_OPERATIONS,

        blocked: PROJECT_SERVICE_BLOCKED_OPERATIONS,

        enabled: getSupportedOperations(PROJECT_SERVICE_SOURCES.MOCK),
      },

      cache: {
        queryKeyFactoryIncluded: true,

        sourceIsolationIncluded: true,

        principalIsolationIncluded: true,

        accessScopeIsolationIncluded: true,

        authorizationRevisionIncluded: true,

        queryClientCreated: false,

        reactQueryHooksImplemented: false,

        cacheAuthorizationLifecycleVerified: false,
      },

      verification: {
        sourceContractsInspected: true,

        repositoryFacadeContractAvailable: true,

        completeAdapterSignaturesVerified: false,

        projectSchemaVerified: false,

        activitySchemaVerified: false,

        permissionBehaviorVerified: false,

        ownershipBehaviorVerified: false,

        featureCapabilityBehaviorVerified: false,

        actualFixtureRetrievalVerified: false,

        dashboardStatisticsVerified: false,

        queryIntegrationVerified: false,

        runtimeVerified: false,

        backendAuthorizationVerified: false,

        manufacturingCertified: false,
      },

      blockers: PROJECT_SERVICE_INTEGRATION_BLOCKERS,
    });
  }

  /* -------------------------------------------------------
   * Public service facade
   * ----------------------------------------------------- */

  return Object.freeze({
    id: PROJECT_SERVICE_ID,

    version: PROJECT_SERVICE_VERSION,

    frontendOnly: true,

    backendAuthorized: false,

    execute,

    executeOrThrow,

    listProjects: runListProjects,

    getProject: runGetProject,

    listProjectsByCategory: runListProjectsByCategory,

    getProjectStatistics: runGetProjectStatistics,

    listProjectRevisions: runListProjectRevisions,

    getProjectRevision: runGetProjectRevision,

    listProjectActivities: runListProjectActivities,

    getProjectActivity: runGetProjectActivity,

    getRecentProjectActivities: runGetRecentProjectActivities,

    createProject: () => rejectUnsupportedOperation("create-project"),

    updateProject: () => rejectUnsupportedOperation("update-project"),

    renameProject: () => rejectUnsupportedOperation("rename-project"),

    duplicateProject: () => rejectUnsupportedOperation("duplicate-project"),

    deleteProject: () => rejectUnsupportedOperation("delete-project"),

    archiveProject: () => rejectUnsupportedOperation("archive-project"),

    restoreProject: () => rejectUnsupportedOperation("restore-project"),

    createProjectRevision: () =>
      rejectUnsupportedOperation("create-project-revision"),

    restoreProjectRevision: () =>
      rejectUnsupportedOperation("restore-project-revision"),

    transitionProject: () => rejectUnsupportedOperation("transition-project"),

    importProject: () => rejectUnsupportedOperation("import-project"),

    exportProject: () => rejectUnsupportedOperation("export-project"),

    exportProductionProject: () =>
      rejectUnsupportedOperation("export-production-project"),

    validateManufacturing: () =>
      rejectUnsupportedOperation("validate-manufacturing"),

    supportsOperation,

    getSupportedOperations,

    getAvailability,

    getQueryReadiness,

    getDiagnostics,

    queryKeys: projectQueryKeys,
  });
}

/* =========================================================
 * 30. Default centralized project service
 *
 * Intentionally unavailable until trusted application
 * composition supplies verified adapters.
 *
 * No fixture records or permissions are fabricated.
 * ======================================================= */

export const projectService = createProjectService();

/* =========================================================
 * 31. Public project listing
 * ======================================================= */

export function listProjects(input = {}) {
  return projectService.listProjects(input);
}

/* =========================================================
 * 32. Public project details
 * ======================================================= */

export function getProject(input = {}) {
  return projectService.getProject(input);
}

/* =========================================================
 * 33. Public category listing
 * ======================================================= */

export function listProjectsByCategory(category, input = {}) {
  return projectService.listProjectsByCategory(category, input);
}

/* =========================================================
 * 34. Public dashboard statistics
 * ======================================================= */

export function getProjectStatistics(input = {}) {
  return projectService.getProjectStatistics(input);
}

/* =========================================================
 * 35. Public revision history
 * ======================================================= */

export function listProjectRevisions(input = {}) {
  return projectService.listProjectRevisions(input);
}

export function getProjectRevision(input = {}) {
  return projectService.getProjectRevision(input);
}

/* =========================================================
 * 36. Public activity history
 * ======================================================= */

export function listProjectActivities(input = {}) {
  return projectService.listProjectActivities(input);
}

export function getProjectActivity(input = {}) {
  return projectService.getProjectActivity(input);
}

export function getRecentProjectActivities(input = {}) {
  return projectService.getRecentProjectActivities(input);
}

/* =========================================================
 * 37. Public operation execution
 * ======================================================= */

export function executeProjectServiceOperation(operation, input = {}) {
  return projectService.execute(operation, input);
}

export function executeProjectServiceOperationOrThrow(operation, input = {}) {
  return projectService.executeOrThrow(operation, input);
}

/* =========================================================
 * 38. Public availability helpers
 * ======================================================= */

export function getProjectServiceAvailability(source) {
  return projectService.getAvailability(source);
}

export function getProjectServiceQueryReadiness(input = {}) {
  return projectService.getQueryReadiness(input);
}

export function supportsProjectServiceOperation(source, operation) {
  return projectService.supportsOperation(source, operation);
}

/* =========================================================
 * 39. Public diagnostics
 * ======================================================= */

export function getProjectServiceDiagnostics() {
  return projectService.getDiagnostics();
}

/* =========================================================
 * 40. Default export
 * ======================================================= */

export default projectService;

/* =========================================================
 * 41. Implementation decisions and limitations
 *
 * 01. Existing repository response envelope recovered.
 *
 * 02. Step 3.2.4 repository facade reused.
 *
 * 03. Complete project data service signatures were
 *     unavailable during source inspection.
 *
 * 04. Activity service method signatures were partially
 *     recovered, but authorization options and result
 *     contracts remain unverified.
 *
 * 05. Trusted adapter composition is implemented.
 *     Actual project/activity/permission adapters are
 *     not fabricated or automatically enabled.
 *
 * 06. No successful authorized fixture retrieval
 *     is claimed by this implementation.
 *
 * 07. The default project service remains unavailable.
 *
 * 08. Query key factories introduce an explicit
 *     identity-specific cache scope contract.
 *
 * 09. Cache scope values must be derived from trusted
 *     session composition, not arbitrary UI inputs.
 *
 * 10. Step 3.2.6 must clear or isolate cached project
 *     data when identity or authorization changes.
 *
 * 11. Query readiness does not grant authorization.
 *
 * 12. Category query translation requires an explicit
 *     adapter because the existing filter contract
 *     could not be fully verified.
 *
 * 13. Search, sorting, filtering, pagination and
 *     statistics business logic remain delegated.
 *
 * 14. Repository-level source isolation, permission
 *     and ownership checks remain mandatory.
 *
 * 15. Request cancellation suppresses late responses.
 *     Underlying work is cancelled only when the
 *     repository and adapters honor AbortSignal.
 *
 * 16. Strict immutable JSON-compatible service
 *     responses are introduced. Unsupported response
 *     types fail closed.
 *
 * 17. Local and API repositories remain unavailable.
 *
 * 18. Mock mutations and approved revision changes
 *     remain blocked.
 *
 * 19. CAD exchange and manufacturing remain blocked.
 *
 * 20. No authoritative backend authorization exists.
 *
 * 21. No raw mock fixture fallback is implemented.
 *
 * 22. No existing registry is modified or unsealed.
 *
 * 23. Step 3.1.3 remains deferred.
 *
 * 24. No React Query hooks are implemented here.
 *
 * 25. No additional npm dependencies.
 *
 * 26. No backend implementation.
 *
 * 27. No test or spec files.
 *
 * 28. Previous source files remain unchanged.
 *
 * 29. Local verification commands have not been executed.
 *
 * ======================================================= */

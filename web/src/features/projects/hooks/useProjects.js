/**
 * JewelCAD Studio
 * Phase 3 — Step 3.2.6
 *
 * Centralized React Query Project Hooks
 *
 * Architecture:
 *
 * Project UI
 *   -> Project Hooks
 *   -> Project Service
 *   -> Project Repository
 *   -> Authorized Data Adapters
 *
 * Integration restrictions:
 *
 * - Reuses the existing QueryClientProvider.
 * - Does not create another QueryClient.
 * - Does not create another application provider.
 * - Does not directly access mock fixture records.
 * - Does not implement repository business logic.
 * - Does not automatically grant permissions.
 * - Does not implement project mutations.
 * - Does not implement backend authorization.
 *
 * Current blockers:
 *
 * - Step 3.1.3 remains deferred.
 * - Default project service has no enabled operations.
 * - Trusted identity/session integration is unavailable.
 * - Actual repository adapter wiring remains unverified.
 * - Existing queryClient.js and AppProviders.jsx source
 *   could not be retrieved for local verification.
 *
 * The projectService.js contract from Step 3.2.5 is
 * available and is used directly.
 */

import { useCallback, useEffect, useMemo, useState } from "react";

import { useQuery, useQueryClient } from "@tanstack/react-query";

import projectService, {
  PROJECT_SERVICE_VERSION,
  PROJECT_SERVICE_OPERATIONS,
  PROJECT_SERVICE_ERROR_CODES,
  PROJECT_SERVICE_DEFAULTS,
  PROJECT_SERVICE_SOURCES,
  ProjectServiceError,
  createProjectCacheScope,
  normalizeProjectServiceQuery,
  unwrapProjectServiceResponse,
  shouldRetryProjectQuery,
  projectQueryKeys,
} from "../services/projectService.js";

/* =========================================================
 * 1. Module metadata
 * ======================================================= */

export const PROJECT_HOOKS_VERSION = "1.0.0";

export const PROJECT_HOOKS_ID = "jewelcad-project-hooks";

const ERRORS = PROJECT_SERVICE_ERROR_CODES;

const OPERATIONS = PROJECT_SERVICE_OPERATIONS;

const SOURCES = PROJECT_SERVICE_SOURCES;

/* =========================================================
 * 2. Hook policy
 * ======================================================= */

export const PROJECT_HOOKS_POLICY = Object.freeze({
  frontendOnly: true,

  backendAuthorized: false,

  denyByDefault: true,

  readOnly: true,

  allowMockSource: true,

  allowLocalSource: false,

  allowApiSource: false,

  allowAutomaticSourceFallback: false,

  allowRawFixtureFallback: false,

  allowMutations: false,

  allowCadImport: false,

  allowCadExport: false,

  allowManufacturing: false,

  allowPlaceholderData: false,

  allowInitialData: false,

  allowCrossIdentityCache: false,

  requireTrustedSession: true,

  requireRepositoryAuthorization: true,

  requireAuthorizationRevision: true,

  createQueryClient: false,

  createQueryProvider: false,

  manufacturingCertified: false,

  automatedTestsDeferred: true,
});

/* =========================================================
 * 3. Hook defaults
 *
 * These are hook-specific operational defaults.
 *
 * Business pagination, filter and sorting defaults remain
 * owned by projectConfig.js and the repository.
 *
 * Cache freshness is intentionally conservative until
 * trusted session integration is available.
 * ======================================================= */

export const PROJECT_HOOKS_DEFAULTS = Object.freeze({
  debounceMs: 350,

  maximumDebounceMs: 2000,

  staleTime: 0,

  gcTime: 60_000,

  refetchOnMount: "always",

  refetchOnWindowFocus: true,

  refetchOnReconnect: true,

  networkMode: "always",

  maximumRetries: 2,

  query: Object.freeze({}),
});

/* =========================================================
 * 4. Hook states
 * ======================================================= */

export const PROJECT_HOOK_STATES = Object.freeze({
  DISABLED: "disabled",

  ACCESS_REQUIRED: "access-required",

  UNAVAILABLE: "unavailable",

  LOADING: "loading",

  FETCHING: "fetching",

  REFRESHING: "refreshing",

  READY: "ready",

  EMPTY: "empty",

  ERROR: "error",

  CANCELLED: "cancelled",
});

/* =========================================================
 * 5. Query types
 *
 * Hook-level identifiers only.
 *
 * Repository operation values are obtained from
 * projectService.js.
 * ======================================================= */

export const PROJECT_HOOK_QUERY_TYPES = Object.freeze({
  LIST: "list",

  DETAIL: "detail",

  CATEGORY: "category",

  STATISTICS: "statistics",

  REVISIONS: "revisions",

  REVISION: "revision",

  ACTIVITIES: "activities",

  ACTIVITY: "activity",

  RECENT_ACTIVITIES: "recent-activities",
});

const TYPES = PROJECT_HOOK_QUERY_TYPES;

/* =========================================================
 * 6. Query operation mapping
 * ======================================================= */

const QUERY_OPERATIONS = Object.freeze({
  [TYPES.LIST]: OPERATIONS.LIST,

  [TYPES.DETAIL]: OPERATIONS.GET,

  [TYPES.CATEGORY]: OPERATIONS.LIST,

  [TYPES.STATISTICS]: OPERATIONS.STATISTICS,

  [TYPES.REVISIONS]: OPERATIONS.LIST_REVISIONS,

  [TYPES.REVISION]: OPERATIONS.GET_REVISION,

  [TYPES.ACTIVITIES]: OPERATIONS.LIST_ACTIVITIES,

  [TYPES.ACTIVITY]: OPERATIONS.GET_ACTIVITY,

  [TYPES.RECENT_ACTIVITIES]: OPERATIONS.RECENT_ACTIVITIES,
});

/* =========================================================
 * 7. Internal utilities
 * ======================================================= */

function isPlainObject(value) {
  if (value === null || typeof value !== "object") {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function isIdentifier(value) {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= 256 &&
    value.trim() === value
  );
}

function hasOwn(object, key) {
  return Object.prototype.hasOwnProperty.call(object, key);
}

function isKnownQueryType(type) {
  return Object.values(TYPES).includes(type);
}

function normalizeDebounceDelay(value) {
  if (!Number.isFinite(value)) {
    return PROJECT_HOOKS_DEFAULTS.debounceMs;
  }

  return Math.min(
    PROJECT_HOOKS_DEFAULTS.maximumDebounceMs,

    Math.max(0, Math.trunc(value)),
  );
}

/* =========================================================
 * 8. Safe hook errors
 * ======================================================= */

function createHookError(code, context = {}) {
  return new ProjectServiceError(code, context);
}

function normalizeHookError(error) {
  if (!error) {
    return null;
  }

  if (error instanceof ProjectServiceError) {
    return error;
  }

  if (error.name === "AbortError") {
    return createHookError(ERRORS.CANCELLED, {
      cancelled: true,
    });
  }

  return createHookError(ERRORS.INTERNAL_ERROR);
}

/* =========================================================
 * 9. Stable JSON query serialization
 *
 * Used only for comparing query values and effect
 * dependencies.
 *
 * Repository business validation remains delegated.
 * ======================================================= */

function canonicalizeValue(value) {
  if (Array.isArray(value)) {
    return value.map(canonicalizeValue);
  }

  if (isPlainObject(value)) {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, canonicalizeValue(value[key])]),
    );
  }

  return value;
}

function serializeQuery(query) {
  return JSON.stringify(canonicalizeValue(normalizeProjectServiceQuery(query)));
}

/* =========================================================
 * 10. Safe query normalization
 * ======================================================= */

export function normalizeProjectHookQuery(query = {}) {
  try {
    return Object.freeze({
      valid: true,

      query: normalizeProjectServiceQuery(query),

      error: null,
    });
  } catch {
    return Object.freeze({
      valid: false,

      query: null,

      error: createHookError(ERRORS.INVALID_QUERY),
    });
  }
}

/* =========================================================
 * 11. Debounced value hook
 *
 * The timer is cancelled whenever the input changes
 * or the component unmounts.
 * ======================================================= */

export function useDebouncedProjectValue(
  value,
  delay = PROJECT_HOOKS_DEFAULTS.debounceMs,
) {
  const normalizedDelay = normalizeDebounceDelay(delay);

  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setDebouncedValue(value);
    }, normalizedDelay);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [value, normalizedDelay]);

  return normalizedDelay === 0 ? value : debouncedValue;
}

/* =========================================================
 * 12. Debounced project query
 *
 * Search, filtering, sorting and pagination are preserved
 * in the existing repository query format.
 *
 * No filter descriptors or pagination fields are invented.
 *
 * All query changes are debounced together to prevent
 * stale search/page combinations.
 * ======================================================= */

export function useDebouncedProjectQuery(
  query = {},

  { debounceMs = PROJECT_HOOKS_DEFAULTS.debounceMs } = {},
) {
  const normalized = normalizeProjectHookQuery(query);

  const serialized = normalized.valid ? serializeQuery(normalized.query) : null;

  const debouncedSerialized = useDebouncedProjectValue(serialized, debounceMs);

  const debouncedQuery = useMemo(() => {
    if (debouncedSerialized === null) {
      return null;
    }

    return normalizeProjectServiceQuery(JSON.parse(debouncedSerialized));
  }, [debouncedSerialized]);

  return {
    query: normalized.valid ? debouncedQuery : null,

    valid: normalized.valid && debouncedQuery !== null,

    isDebouncing: normalized.valid && serialized !== debouncedSerialized,

    error: normalized.error,
  };
}

/* =========================================================
 * 13. Trusted session adapter contract
 *
 * New hook-level integration contract.
 *
 * The existing authentication/session provider must
 * eventually supply a stable external session adapter:
 *
 * {
 *   getSnapshot: () => sessionSnapshot,
 *   subscribe: (listener) => unsubscribe
 * }
 *
 * Snapshot shape:
 *
 * {
 *   source,
 *   identity,
 *   principalId,
 *   accessScopeId,
 *   authorizationRevision
 * }
 *
 * The adapter must originate from trusted application
 * composition, not editable form values or arbitrary
 * component inputs.
 *
 * No trusted session adapter is automatically installed.
 *
 * Frontend session objects are not server-authenticated
 * security boundaries.
 * ======================================================= */

const trustedSessionAdapters = new WeakSet();

const trustedSessionBindings = new WeakMap();

/* =========================================================
 * 14. Trusted session adapter definition
 *
 * Explicit application composition only.
 *
 * Defining an adapter does not authenticate an identity
 * or grant project access.
 *
 * The repository remains responsible for authorization.
 * ======================================================= */

export function defineProjectSessionAdapter({
  getSnapshot,

  subscribe,
} = {}) {
  if (typeof getSnapshot !== "function" || typeof subscribe !== "function") {
    throw createHookError(ERRORS.INVALID_CONTRACT);
  }

  const adapter = Object.freeze({
    getSnapshot,

    subscribe,
  });

  trustedSessionAdapters.add(adapter);

  return adapter;
}

/* =========================================================
 * 15. Session snapshot normalization
 * ======================================================= */

function normalizeSessionSnapshot(snapshot) {
  if (
    !isPlainObject(snapshot) ||
    snapshot.source !== SOURCES.MOCK ||
    !isPlainObject(snapshot.identity)
  ) {
    return null;
  }

  try {
    const scope = createProjectCacheScope({
      source: snapshot.source,

      principalId: snapshot.principalId,

      accessScopeId: snapshot.accessScopeId,

      authorizationRevision: snapshot.authorizationRevision,
    });

    /*
     * Identity is copied through the existing service
     * JSON-compatible data normalization contract.
     *
     * No role or permission is added here.
     */

    const identity = normalizeProjectServiceQuery(snapshot.identity);

    return Object.freeze({
      source: scope.source,

      identity,

      scope,
    });
  } catch {
    return null;
  }
}

function getSessionScopeToken(session) {
  if (!session) {
    return null;
  }

  return JSON.stringify(projectQueryKeys.root(session.scope));
}

function readSessionAdapter(adapter) {
  if (!adapter || !trustedSessionAdapters.has(adapter)) {
    return null;
  }

  try {
    return normalizeSessionSnapshot(adapter.getSnapshot());
  } catch {
    return null;
  }
}

/* =========================================================
 * 16. Project cache scope matching
 *
 * Cache namespace and scope matching use the existing
 * projectService.js query key contract.
 * ======================================================= */

function matchesQueryKeyPrefix(queryKey, prefix) {
  if (
    !Array.isArray(queryKey) ||
    !Array.isArray(prefix) ||
    queryKey.length < prefix.length
  ) {
    return false;
  }

  return prefix.every((segment, index) => queryKey[index] === segment);
}

function isProjectCacheQuery(query) {
  return (
    Array.isArray(query?.queryKey) &&
    query.queryKey[0] === PROJECT_SERVICE_DEFAULTS.queryKeyNamespace &&
    query.queryKey[1] === PROJECT_SERVICE_DEFAULTS.queryKeyVersion
  );
}

/* =========================================================
 * 17. Identity-scoped cache cancellation
 * ======================================================= */

export async function cancelProjectCacheScope(queryClient, scope) {
  const root = projectQueryKeys.root(scope);

  await queryClient.cancelQueries(
    {
      queryKey: root,

      exact: false,
    },

    {
      silent: true,

      revert: true,
    },
  );
}

/* =========================================================
 * 18. Identity-scoped cache removal
 *
 * Call only from trusted session lifecycle composition.
 * ======================================================= */

export async function clearProjectCacheScope(queryClient, scope) {
  const root = projectQueryKeys.root(scope);

  await cancelProjectCacheScope(queryClient, scope);

  queryClient.removeQueries({
    queryKey: root,

    exact: false,
  });
}

/* =========================================================
 * 19. Clear all project cache data
 *
 * Intended for logout and application-wide session reset.
 *
 * Does not remove unrelated application query data.
 * ======================================================= */

export async function clearAllProjectCaches(queryClient) {
  const filters = {
    predicate: isProjectCacheQuery,
  };

  await queryClient.cancelQueries(
    filters,

    {
      silent: true,

      revert: true,
    },
  );

  queryClient.removeQueries(filters);
}

/* =========================================================
 * 20. Remove obsolete identity cache scopes
 *
 * Cancellation is initiated before removal.
 *
 * The active scope is rechecked after asynchronous
 * cancellation to avoid removing a newly active scope.
 * ======================================================= */

async function clearObsoleteProjectCaches(queryClient, binding) {
  const generation = binding.generation;

  const currentSession = binding.session;

  const activeRoot = currentSession
    ? projectQueryKeys.root(currentSession.scope)
    : null;

  const predicate = (query) => {
    if (!isProjectCacheQuery(query)) {
      return false;
    }

    return (
      activeRoot === null || !matchesQueryKeyPrefix(query.queryKey, activeRoot)
    );
  };

  await queryClient.cancelQueries(
    { predicate },

    {
      silent: true,

      revert: true,
    },
  );

  if (generation !== binding.generation) {
    return;
  }

  queryClient.removeQueries({
    predicate,
  });
}

/* =========================================================
 * 21. Bind trusted session lifecycle to existing cache
 *
 * One binding per existing QueryClient.
 *
 * This function does not create a QueryClient or provider.
 *
 * Intended for future application authentication
 * composition.
 *
 * No automatic binding is created in this file.
 * ======================================================= */

export function bindProjectSessionLifecycle(queryClient, adapter) {
  if (
    !queryClient ||
    typeof queryClient.cancelQueries !== "function" ||
    typeof queryClient.removeQueries !== "function" ||
    !trustedSessionAdapters.has(adapter)
  ) {
    throw createHookError(ERRORS.INVALID_CONTRACT);
  }

  if (trustedSessionBindings.has(queryClient)) {
    throw createHookError(ERRORS.INVALID_CONTRACT);
  }

  const binding = {
    adapter,

    session: null,

    token: null,

    generation: 0,

    active: true,

    listeners: new Set(),
  };

  trustedSessionBindings.set(queryClient, binding);

  function notifyListeners() {
    for (const listener of binding.listeners) {
      listener();
    }
  }

  function synchronizeSession() {
    if (!binding.active) {
      return;
    }

    const nextSession = readSessionAdapter(adapter);

    const nextToken = getSessionScopeToken(nextSession);

    const previousIdentity = binding.session
      ? serializeQuery(binding.session.identity)
      : null;

    const nextIdentity = nextSession
      ? serializeQuery(nextSession.identity)
      : null;

    /*
     * Identity or permission changes must produce a new
     * authorization revision.
     *
     * If identity changes without a corresponding scope
     * revision change, deny access.
     */

    if (
      binding.token !== null &&
      binding.token === nextToken &&
      previousIdentity !== nextIdentity
    ) {
      binding.session = null;

      binding.token = null;

      binding.generation += 1;

      notifyListeners();

      void clearObsoleteProjectCaches(queryClient, binding).catch(() => {});

      return;
    }

    if (binding.token === nextToken && previousIdentity === nextIdentity) {
      return;
    }

    binding.session = nextSession;

    binding.token = nextToken;

    binding.generation += 1;

    notifyListeners();

    void clearObsoleteProjectCaches(queryClient, binding).catch(() => {});
  }

  let unsubscribe;

  try {
    unsubscribe = adapter.subscribe(synchronizeSession);

    if (typeof unsubscribe !== "function") {
      throw createHookError(ERRORS.INVALID_CONTRACT);
    }

    synchronizeSession();

    /*
     * Remove any obsolete persisted or pre-existing
     * project query data when binding is installed.
     */

    void clearObsoleteProjectCaches(queryClient, binding).catch(() => {});
  } catch (error) {
    binding.active = false;

    trustedSessionBindings.delete(queryClient);

    if (typeof unsubscribe === "function") {
      unsubscribe();
    }

    throw normalizeHookError(error);
  }

  return Object.freeze({
    synchronize: synchronizeSession,

    getSnapshot() {
      return binding.session;
    },

    async dispose() {
      if (!binding.active) {
        return;
      }

      binding.active = false;

      binding.session = null;

      binding.token = null;

      binding.generation += 1;

      notifyListeners();

      try {
        unsubscribe();
      } finally {
        binding.listeners.clear();

        try {
          await clearAllProjectCaches(queryClient);
        } finally {
          trustedSessionBindings.delete(queryClient);
        }
      }
    },
  });
}

/* =========================================================
 * 22. Trusted session hook
 *
 * Reuses the QueryClient from AppProviders.jsx.
 *
 * Default behavior:
 *
 * No binding -> no session -> no project data.
 * ======================================================= */

export function useProjectSession() {
  const queryClient = useQueryClient();

  const [sessionState, setSessionState] = useState(() => ({
    client: queryClient,

    session: trustedSessionBindings.get(queryClient)?.session ?? null,
  }));

  useEffect(() => {
    const binding = trustedSessionBindings.get(queryClient);

    function synchronize() {
      setSessionState({
        client: queryClient,

        session: binding?.active ? binding.session : null,
      });
    }

    synchronize();

    if (!binding?.active) {
      return undefined;
    }

    binding.listeners.add(synchronize);

    return () => {
      binding.listeners.delete(synchronize);
    };
  }, [queryClient]);

  const currentBinding = trustedSessionBindings.get(queryClient);

  if (
    sessionState.client !== queryClient ||
    !currentBinding?.active ||
    sessionState.session !== currentBinding.session
  ) {
    return null;
  }

  return sessionState.session;
}

/* =========================================================
 * 23. Current session verification
 *
 * Used immediately before and after asynchronous
 * repository requests.
 *
 * Prevents late responses from a previous session
 * being returned as current project data.
 * ======================================================= */

function assertCurrentProjectSession(queryClient, session) {
  const binding = trustedSessionBindings.get(queryClient);

  if (!session || !binding?.active || binding.session !== session) {
    throw createHookError(ERRORS.ACCESS_DENIED);
  }

  return binding;
}

/* =========================================================
 * 24. Query descriptor
 *
 * Project identifiers and query types are validated
 * without inventing repository field mappings.
 * ======================================================= */

export function createProjectHookDescriptor(
  type,

  {
    projectId = null,

    revisionId = null,

    activityId = null,

    category = null,

    query = {},
  } = {},
) {
  if (!isKnownQueryType(type)) {
    throw createHookError(ERRORS.UNSUPPORTED_OPERATION);
  }

  const projectRequired = [
    TYPES.DETAIL,

    TYPES.REVISIONS,

    TYPES.REVISION,

    TYPES.ACTIVITIES,

    TYPES.ACTIVITY,
  ].includes(type);

  if (projectRequired && !isIdentifier(projectId)) {
    throw createHookError(ERRORS.INVALID_IDENTIFIER);
  }

  if (type === TYPES.REVISION && !isIdentifier(revisionId)) {
    throw createHookError(ERRORS.INVALID_IDENTIFIER);
  }

  if (type === TYPES.ACTIVITY && !isIdentifier(activityId)) {
    throw createHookError(ERRORS.INVALID_IDENTIFIER);
  }

  if (type === TYPES.CATEGORY && !isIdentifier(category)) {
    throw createHookError(ERRORS.INVALID_IDENTIFIER);
  }

  return Object.freeze({
    type,

    operation: QUERY_OPERATIONS[type] ?? null,

    projectId,

    revisionId,

    activityId,

    category,

    query: normalizeProjectServiceQuery(query),
  });
}

/* =========================================================
 * 25. Project query key resolution
 *
 * Existing service key factories are reused.
 *
 * Category queries receive a distinct hook-level key
 * beneath the existing list query namespace.
 * ======================================================= */

export function resolveProjectHookQueryKey(scope, descriptor) {
  const { type, projectId, revisionId, activityId, category, query } =
    descriptor;

  switch (type) {
    case TYPES.LIST:
      return projectQueryKeys.list(scope, query);

    case TYPES.DETAIL:
      return projectQueryKeys.detail(scope, projectId);

    case TYPES.CATEGORY:
      return Object.freeze([
        ...projectQueryKeys.lists(scope),

        "category",

        category,

        ...projectQueryKeys.list(scope, query).slice(-1),
      ]);

    case TYPES.STATISTICS:
      return projectQueryKeys.statistics(scope, query);

    case TYPES.REVISIONS:
      return projectQueryKeys.revisions(scope, projectId, query);

    case TYPES.REVISION:
      return projectQueryKeys.revision(scope, projectId, revisionId);

    case TYPES.ACTIVITIES:
      return projectQueryKeys.activities(scope, projectId, query);

    case TYPES.ACTIVITY:
      return projectQueryKeys.activity(scope, projectId, activityId);

    case TYPES.RECENT_ACTIVITIES:
      return projectQueryKeys.recentActivities(scope, query);

    default:
      throw createHookError(ERRORS.UNSUPPORTED_OPERATION);
  }
}

/* =========================================================
 * 26. Disabled query keys
 *
 * Disabled queries never share an authorized query key.
 * ======================================================= */

function createDisabledQueryKey(type) {
  return Object.freeze([
    PROJECT_SERVICE_DEFAULTS.queryKeyNamespace,

    "disabled",

    PROJECT_HOOKS_VERSION,

    isKnownQueryType(type) ? type : "unknown",
  ]);
}

/* =========================================================
 * 27. Service readiness
 *
 * Readiness is an implementation check only.
 *
 * It does not establish permissions or authorization.
 * ======================================================= */

export function getProjectHookReadiness({
  session,

  descriptor,

  enabled = true,
} = {}) {
  if (enabled !== true) {
    return Object.freeze({
      ready: false,

      authorized: false,

      reason: PROJECT_HOOK_STATES.DISABLED,
    });
  }

  if (!session) {
    return Object.freeze({
      ready: false,

      authorized: false,

      reason: PROJECT_HOOK_STATES.ACCESS_REQUIRED,
    });
  }

  if (!descriptor || !descriptor.operation) {
    return Object.freeze({
      ready: false,

      authorized: false,

      reason: PROJECT_HOOK_STATES.UNAVAILABLE,
    });
  }

  try {
    const readiness = projectService.getQueryReadiness({
      source: session.source,

      operation: descriptor.operation,

      identity: session.identity,
    });

    return Object.freeze({
      ready: readiness.ready === true,

      authorized: false,

      authorizationEvaluated: false,

      repositoryAvailable: readiness.repositoryAvailable === true,

      operationSupported: readiness.operationSupported === true,

      reason: readiness.ready === true ? null : PROJECT_HOOK_STATES.UNAVAILABLE,
    });
  } catch {
    return Object.freeze({
      ready: false,

      authorized: false,

      reason: PROJECT_HOOK_STATES.UNAVAILABLE,
    });
  }
}

/* =========================================================
 * 28. Service request creation
 * ======================================================= */

function createServiceRequest(session, descriptor, signal) {
  const request = {
    source: session.source,

    identity: session.identity,

    query: descriptor.query,
  };

  for (const field of ["projectId", "revisionId", "activityId"]) {
    if (descriptor[field] !== null && descriptor[field] !== undefined) {
      request[field] = descriptor[field];
    }
  }

  if (signal) {
    request.signal = signal;
  }

  return Object.freeze(request);
}

/* =========================================================
 * 29. Execute authorized project query
 *
 * Uses the existing project service facade.
 *
 * No direct repository calls or raw fixture access.
 * ======================================================= */

async function executeProjectHookQuery({
  queryClient,

  session,

  descriptor,

  signal,
}) {
  assertCurrentProjectSession(queryClient, session);

  if (signal?.aborted) {
    throw createHookError(ERRORS.CANCELLED, {
      cancelled: true,
    });
  }

  const readiness = getProjectHookReadiness({
    session,

    descriptor,
  });

  if (!readiness.ready) {
    throw createHookError(ERRORS.UNAVAILABLE);
  }

  const request = createServiceRequest(session, descriptor, signal);

  let response;

  if (descriptor.type === TYPES.CATEGORY) {
    response = await projectService.listProjectsByCategory(
      descriptor.category,
      request,
    );
  } else {
    response = await projectService.execute(descriptor.operation, request);
  }

  if (signal?.aborted) {
    throw createHookError(ERRORS.CANCELLED, {
      cancelled: true,
    });
  }

  assertCurrentProjectSession(queryClient, session);

  /*
   * Service errors must throw rather than enter
   * TanStack Query's successful data cache.
   */

  return unwrapProjectServiceResponse(response);
}

/* =========================================================
 * 30. Retry policy
 * ======================================================= */

export function shouldRetryProjectHookQuery(failureCount, error) {
  return (
    failureCount < PROJECT_HOOKS_DEFAULTS.maximumRetries &&
    shouldRetryProjectQuery(failureCount, error)
  );
}

/* =========================================================
 * 31. Empty data detection
 *
 * Arrays can be safely evaluated without guessing
 * repository response field names.
 *
 * Paginated object envelopes require a verified
 * result adapter supplied by the consumer.
 * ======================================================= */

function getEmptyState(data, isEmptyData) {
  if (data === undefined || data === null) {
    return false;
  }

  if (Array.isArray(data)) {
    return data.length === 0;
  }

  if (typeof isEmptyData === "function") {
    try {
      return isEmptyData(data) === true;
    } catch {
      return false;
    }
  }

  return false;
}

/* =========================================================
 * 32. Resolve hook presentation state
 * ======================================================= */

export function resolveProjectHookState({
  enabled,

  session,

  readiness,

  isDebouncing,

  isPending,

  isFetching,

  isError,

  isEmpty,

  error,

  hasData,
}) {
  const states = PROJECT_HOOK_STATES;

  if (!enabled) {
    return states.DISABLED;
  }

  if (!session) {
    return states.ACCESS_REQUIRED;
  }

  if (error?.cancelled === true) {
    return states.CANCELLED;
  }

  if (isError) {
    return states.ERROR;
  }

  if (!readiness?.ready) {
    return states.UNAVAILABLE;
  }

  if (isDebouncing) {
    return states.FETCHING;
  }

  if (isFetching && hasData) {
    return states.REFRESHING;
  }

  if (isPending || isFetching) {
    return states.LOADING;
  }

  if (isEmpty) {
    return states.EMPTY;
  }

  return states.READY;
}

/* =========================================================
 * 33. Centralized project query hook
 *
 * No arbitrary TanStack Query option spreading.
 *
 * Consumers cannot override:
 *
 * - queryKey
 * - queryFn
 * - enabled authorization prerequisites
 * - placeholderData
 * - initialData
 * - retry policy
 * - source isolation
 * ======================================================= */

export function useProjectQuery(
  type,

  {
    projectId = null,

    revisionId = null,

    activityId = null,

    category = null,

    query = {},

    enabled = true,

    debounceMs = 0,

    isEmptyData = null,
  } = {},
) {
  const queryClient = useQueryClient();

  const session = useProjectSession();

  const debounced = useDebouncedProjectQuery(
    query,

    { debounceMs },
  );

  const serializedQuery = debounced.valid
    ? serializeQuery(debounced.query)
    : null;

  const descriptorResult = useMemo(() => {
    if (serializedQuery === null) {
      return {
        descriptor: null,

        error: createHookError(ERRORS.INVALID_QUERY),
      };
    }

    try {
      return {
        descriptor: createProjectHookDescriptor(
          type,

          {
            projectId,

            revisionId,

            activityId,

            category,

            query: JSON.parse(serializedQuery),
          },
        ),

        error: null,
      };
    } catch (error) {
      return {
        descriptor: null,

        error: normalizeHookError(error),
      };
    }
  }, [type, projectId, revisionId, activityId, category, serializedQuery]);

  const descriptor = descriptorResult.descriptor;

  const readiness = getProjectHookReadiness({
    session,

    descriptor,

    enabled: enabled === true,
  });

  const canExecute =
    enabled === true &&
    session !== null &&
    descriptor !== null &&
    debounced.valid &&
    !debounced.isDebouncing &&
    readiness.ready;

  const queryKey = useMemo(() => {
    if (!session || !descriptor || !canExecute) {
      return createDisabledQueryKey(type);
    }

    return resolveProjectHookQueryKey(session.scope, descriptor);
  }, [session, descriptor, canExecute, type]);

  const queryResult = useQuery({
    queryKey,

    queryFn: ({ signal }) => {
      if (!canExecute || !session || !descriptor) {
        throw createHookError(ERRORS.ACCESS_DENIED);
      }

      return executeProjectHookQuery({
        queryClient,

        session,

        descriptor,

        signal,
      });
    },

    enabled: canExecute,

    staleTime: PROJECT_HOOKS_DEFAULTS.staleTime,

    gcTime: PROJECT_HOOKS_DEFAULTS.gcTime,

    networkMode: PROJECT_HOOKS_DEFAULTS.networkMode,

    refetchOnMount: PROJECT_HOOKS_DEFAULTS.refetchOnMount,

    refetchOnWindowFocus: PROJECT_HOOKS_DEFAULTS.refetchOnWindowFocus,

    refetchOnReconnect: PROJECT_HOOKS_DEFAULTS.refetchOnReconnect,

    retry: shouldRetryProjectHookQuery,

    retryOnMount: false,

    /*
     * Override potentially unsafe application defaults.
     *
     * Never display previous identity data as placeholder
     * data while a new identity is loading.
     */

    placeholderData: () => undefined,

    initialData: undefined,

    structuralSharing: false,

    meta: {
      module: "projects",

      frontendOnly: true,

      readOnly: true,

      persist: false,

      backendAuthorized: false,
    },
  });

  const sessionStillCurrent =
    session !== null &&
    trustedSessionBindings.get(queryClient)?.session === session;

  /*
   * Do not expose cached results while authorization
   * prerequisites are unavailable or a new query is
   * being debounced.
   *
   * Require a successful fetch for this observer before
   * exposing data. This avoids showing an existing cached
   * response before the repository has re-evaluated access.
   */

  const canExposeData =
    canExecute &&
    sessionStillCurrent &&
    queryResult.isSuccess &&
    queryResult.isFetchedAfterMount &&
    !queryResult.isPlaceholderData &&
    !queryResult.isError;

  const data = canExposeData ? queryResult.data : undefined;

  const hasData = data !== undefined && data !== null;

  const error =
    enabled !== true
      ? null
      : (debounced.error ??
        descriptorResult.error ??
        (canExecute ? normalizeHookError(queryResult.error) : null));

  const isEmpty = canExposeData && getEmptyState(data, isEmptyData);

  const isFetching = canExecute && queryResult.isFetching;

  const isLoading =
    canExecute &&
    !hasData &&
    (queryResult.isPending ||
      queryResult.isFetching ||
      !queryResult.isFetchedAfterMount) &&
    !error;

  const isRefreshing = isFetching && hasData;

  const state = resolveProjectHookState({
    enabled: enabled === true,

    session,

    readiness,

    isDebouncing: debounced.isDebouncing,

    isPending: isLoading,

    isFetching,

    isError: error !== null,

    isEmpty,

    error,

    hasData,
  });

  /* -------------------------------------------------------
   * Manual refresh
   *
   * TanStack Query's raw refetch function is not exposed.
   * Disabled or obsolete session queries cannot be
   * manually executed through this wrapper.
   * ----------------------------------------------------- */

  const refetch = queryResult.refetch;

  const refresh = useCallback(async () => {
    if (!canExecute || !session || !descriptor) {
      throw createHookError(ERRORS.UNAVAILABLE);
    }

    assertCurrentProjectSession(queryClient, session);

    const result = await refetch({
      cancelRefetch: true,

      throwOnError: true,
    });

    assertCurrentProjectSession(queryClient, session);

    /*
     * Do not return raw query results or cached data
     * through refresh callbacks.
     */

    return Object.freeze({
      success: result.isSuccess === true,
    });
  }, [canExecute, session, descriptor, queryClient, refetch]);

  /* -------------------------------------------------------
   * Cancel current query
   * ----------------------------------------------------- */

  const cancel = useCallback(async () => {
    if (!canExecute || !session) {
      return false;
    }

    assertCurrentProjectSession(queryClient, session);

    await queryClient.cancelQueries(
      {
        queryKey,

        exact: true,
      },

      {
        silent: true,

        revert: true,
      },
    );

    return true;
  }, [canExecute, session, queryClient, queryKey]);

  /* -------------------------------------------------------
   * Invalidate current query
   * ----------------------------------------------------- */

  const invalidate = useCallback(async () => {
    if (!canExecute || !session) {
      return false;
    }

    assertCurrentProjectSession(queryClient, session);

    await queryClient.invalidateQueries({
      queryKey,

      exact: true,

      refetchType: "active",
    });

    return true;
  }, [canExecute, session, queryClient, queryKey]);

  return {
    data,

    error,

    state,

    enabled: canExecute,

    source: session?.source ?? null,

    isLoading,

    isPending: isLoading,

    isFetching,

    isRefreshing,

    isDebouncing: debounced.isDebouncing,

    isError: error !== null,

    isSuccess: canExposeData,

    isEmpty,

    hasData,

    isUnavailable: state === PROJECT_HOOK_STATES.UNAVAILABLE,

    isAccessRequired: state === PROJECT_HOOK_STATES.ACCESS_REQUIRED,

    isCancelled: state === PROJECT_HOOK_STATES.CANCELLED,

    isReadOnly: true,

    isMock: session?.source === SOURCES.MOCK,

    readiness,

    /*
     * These values do not represent backend authorization.
     */

    frontendOnly: true,

    backendAuthorized: false,

    dataUpdatedAt: canExposeData ? queryResult.dataUpdatedAt : 0,

    failureCount: canExecute ? queryResult.failureCount : 0,

    refresh,

    cancel,

    invalidate,
  };
}

/* =========================================================
 * 34. Project listing hook
 *
 * Existing repository query format is preserved.
 *
 * Search, filters, sorting and pagination are handled
 * by the existing project repository pipeline.
 * ======================================================= */

export function useProjects(
  query = {},

  options = {},
) {
  return useProjectQuery(
    TYPES.LIST,

    {
      query,

      enabled: options.enabled ?? true,

      debounceMs: options.debounceMs ?? PROJECT_HOOKS_DEFAULTS.debounceMs,

      isEmptyData: options.isEmptyData ?? null,
    },
  );
}

/* =========================================================
 * 35. Project details hook
 * ======================================================= */

export function useProject(
  projectId,

  options = {},
) {
  return useProjectQuery(
    TYPES.DETAIL,

    {
      projectId,

      enabled: isIdentifier(projectId) && (options.enabled ?? true),
    },
  );
}

/* =========================================================
 * 36. Category-wise project listing hook
 * ======================================================= */

export function useProjectsByCategory(
  category,

  query = {},

  options = {},
) {
  return useProjectQuery(
    TYPES.CATEGORY,

    {
      category,

      query,

      enabled: isIdentifier(category) && (options.enabled ?? true),

      debounceMs: options.debounceMs ?? PROJECT_HOOKS_DEFAULTS.debounceMs,

      isEmptyData: options.isEmptyData ?? null,
    },
  );
}

/* =========================================================
 * 37. Dashboard project statistics hook
 * ======================================================= */

export function useProjectStatistics(
  query = {},

  options = {},
) {
  return useProjectQuery(
    TYPES.STATISTICS,

    {
      query,

      enabled: options.enabled ?? true,

      debounceMs: options.debounceMs ?? 0,
    },
  );
}

/* =========================================================
 * 38. Project revision history hook
 * ======================================================= */

export function useProjectRevisions(
  projectId,

  query = {},

  options = {},
) {
  return useProjectQuery(
    TYPES.REVISIONS,

    {
      projectId,

      query,

      enabled: isIdentifier(projectId) && (options.enabled ?? true),

      debounceMs: options.debounceMs ?? 0,

      isEmptyData: options.isEmptyData ?? null,
    },
  );
}

/* =========================================================
 * 39. Individual project revision hook
 * ======================================================= */

export function useProjectRevision(
  projectId,

  revisionId,

  options = {},
) {
  return useProjectQuery(
    TYPES.REVISION,

    {
      projectId,

      revisionId,

      enabled:
        isIdentifier(projectId) &&
        isIdentifier(revisionId) &&
        (options.enabled ?? true),
    },
  );
}

/* =========================================================
 * 40. Project activity history hook
 * ======================================================= */

export function useProjectActivities(
  projectId,

  query = {},

  options = {},
) {
  return useProjectQuery(
    TYPES.ACTIVITIES,

    {
      projectId,

      query,

      enabled: isIdentifier(projectId) && (options.enabled ?? true),

      debounceMs: options.debounceMs ?? PROJECT_HOOKS_DEFAULTS.debounceMs,

      isEmptyData: options.isEmptyData ?? null,
    },
  );
}

/* =========================================================
 * 41. Individual project activity hook
 * ======================================================= */

export function useProjectActivity(
  projectId,

  activityId,

  options = {},
) {
  return useProjectQuery(
    TYPES.ACTIVITY,

    {
      projectId,

      activityId,

      enabled:
        isIdentifier(projectId) &&
        isIdentifier(activityId) &&
        (options.enabled ?? true),
    },
  );
}

/* =========================================================
 * 42. Dashboard recent activities hook
 * ======================================================= */

export function useRecentProjectActivities(
  query = {},

  options = {},
) {
  return useProjectQuery(
    TYPES.RECENT_ACTIVITIES,

    {
      query,

      enabled: options.enabled ?? true,

      debounceMs: options.debounceMs ?? 0,

      isEmptyData: options.isEmptyData ?? null,
    },
  );
}

/* =========================================================
 * 43. Project query controller
 *
 * New UI-level query controller contract.
 *
 * Existing repository query field names are not assumed.
 *
 * Consumers provide verified query mapping functions:
 *
 * {
 *   setSearch(query, value),
 *   setFilters(query, value),
 *   setSort(query, value),
 *   setPage(query, value),
 *   setPageSize(query, value)
 * }
 *
 * Search/filter/sort changes must reset pagination
 * inside the verified mapping adapter where appropriate.
 * ======================================================= */

const QUERY_CONTROLLER_ADAPTER_KEYS = Object.freeze([
  "setSearch",

  "setFilters",

  "setSort",

  "setPage",

  "setPageSize",
]);

function normalizeQueryControllerAdapters(adapters) {
  if (!isPlainObject(adapters)) {
    throw createHookError(ERRORS.INVALID_CONTRACT);
  }

  const result = {};

  for (const key of Reflect.ownKeys(adapters)) {
    const descriptor = Object.getOwnPropertyDescriptor(adapters, key);

    if (
      typeof key !== "string" ||
      !QUERY_CONTROLLER_ADAPTER_KEYS.includes(key) ||
      !descriptor ||
      !hasOwn(descriptor, "value") ||
      typeof descriptor.value !== "function"
    ) {
      throw createHookError(ERRORS.INVALID_CONTRACT);
    }

    result[key] = descriptor.value;
  }

  return Object.freeze(result);
}

/* =========================================================
 * 44. Project query state hook
 *
 * UI-only state management.
 *
 * No repository data is modified.
 * ======================================================= */

export function useProjectQueryController({
  initialQuery = {},

  adapters = {},
} = {}) {
  const [query, setQuery] = useState(() =>
    normalizeProjectServiceQuery(initialQuery),
  );

  const [error, setError] = useState(null);

  const normalizedAdapters = normalizeQueryControllerAdapters(adapters);

  const replaceQuery = useCallback((nextQuery) => {
    try {
      const normalized = normalizeProjectServiceQuery(nextQuery);

      setQuery(normalized);

      setError(null);

      return true;
    } catch (nextError) {
      setError(normalizeHookError(nextError));

      return false;
    }
  }, []);

  function applyQueryAdapter(adapterName, value) {
    const adapter = normalizedAdapters[adapterName];

    if (typeof adapter !== "function") {
      setError(createHookError(ERRORS.CONTRACT_UNAVAILABLE));

      return false;
    }

    try {
      const nextQuery = adapter(query, value);

      return replaceQuery(nextQuery);
    } catch (nextError) {
      setError(normalizeHookError(nextError));

      return false;
    }
  }

  return {
    query,

    error,

    setQuery: replaceQuery,

    setSearch(value) {
      return applyQueryAdapter("setSearch", value);
    },

    setFilters(value) {
      return applyQueryAdapter("setFilters", value);
    },

    setSort(value) {
      return applyQueryAdapter("setSort", value);
    },

    setPage(value) {
      return applyQueryAdapter("setPage", value);
    },

    setPageSize(value) {
      return applyQueryAdapter("setPageSize", value);
    },

    reset() {
      return replaceQuery(initialQuery);
    },

    clearError() {
      setError(null);
    },

    configuredAdapters: Object.freeze(Object.keys(normalizedAdapters)),

    missingAdapters: Object.freeze(
      QUERY_CONTROLLER_ADAPTER_KEYS.filter(
        (key) => typeof normalizedAdapters[key] !== "function",
      ),
    ),
  };
}

/* =========================================================
 * 45. Combined project list controller
 *
 * Provides centralized UI query state and server-state
 * retrieval without duplicating repository logic.
 * ======================================================= */

export function useProjectListController({
  initialQuery = {},

  adapters = {},

  enabled = true,

  debounceMs = PROJECT_HOOKS_DEFAULTS.debounceMs,

  isEmptyData = null,
} = {}) {
  const controller = useProjectQueryController({
    initialQuery,

    adapters,
  });

  const projects = useProjects(
    controller.query,

    {
      enabled,

      debounceMs,

      isEmptyData,
    },
  );

  return {
    ...controller,

    projects,

    data: projects.data,

    queryError: projects.error,

    isLoading: projects.isLoading,

    isFetching: projects.isFetching,

    isRefreshing: projects.isRefreshing,

    isEmpty: projects.isEmpty,

    isUnavailable: projects.isUnavailable,

    refresh: projects.refresh,

    cancel: projects.cancel,

    invalidate: projects.invalidate,
  };
}

/* =========================================================
 * 46. Combined dashboard project hooks
 *
 * Independent query states are preserved for statistics
 * and recent activities.
 * ======================================================= */

export function useProjectDashboard({
  statisticsQuery = {},

  recentActivitiesQuery = {},

  enabled = true,
} = {}) {
  const statistics = useProjectStatistics(
    statisticsQuery,

    { enabled },
  );

  const recentActivities = useRecentProjectActivities(
    recentActivitiesQuery,

    { enabled },
  );

  async function refresh() {
    return Promise.allSettled([
      statistics.refresh(),

      recentActivities.refresh(),
    ]);
  }

  return {
    statistics,

    recentActivities,

    isLoading: statistics.isLoading || recentActivities.isLoading,

    isFetching: statistics.isFetching || recentActivities.isFetching,

    isRefreshing: statistics.isRefreshing || recentActivities.isRefreshing,

    isError: statistics.isError || recentActivities.isError,

    isUnavailable: statistics.isUnavailable && recentActivities.isUnavailable,

    refresh,
  };
}

/* =========================================================
 * 47. Identity-scoped cache controls
 *
 * All operations are restricted to the active session
 * scope.
 *
 * No unrelated application cache entries are affected.
 * ======================================================= */

export function useProjectCacheControls() {
  const queryClient = useQueryClient();

  const session = useProjectSession();

  const invalidateAll = useCallback(async () => {
    if (!session) {
      return false;
    }

    assertCurrentProjectSession(queryClient, session);

    await queryClient.invalidateQueries({
      queryKey: projectQueryKeys.root(session.scope),

      exact: false,

      refetchType: "active",
    });

    return true;
  }, [queryClient, session]);

  const invalidateLists = useCallback(async () => {
    if (!session) {
      return false;
    }

    assertCurrentProjectSession(queryClient, session);

    await queryClient.invalidateQueries({
      queryKey: projectQueryKeys.lists(session.scope),

      exact: false,

      refetchType: "active",
    });

    return true;
  }, [queryClient, session]);

  const invalidateProject = useCallback(
    async (projectId) => {
      if (!session || !isIdentifier(projectId)) {
        return false;
      }

      assertCurrentProjectSession(queryClient, session);

      const root = projectQueryKeys.root(session.scope);

      const projectQueryTypes = [
        "detail",

        "revisions",

        "revision",

        "activities",

        "activity",
      ];

      await queryClient.invalidateQueries({
        predicate(query) {
          if (!matchesQueryKeyPrefix(query.queryKey, root)) {
            return false;
          }

          const queryType = query.queryKey[root.length];

          const queryProjectId = query.queryKey[root.length + 1];

          return (
            projectQueryTypes.includes(queryType) &&
            queryProjectId === projectId
          );
        },

        refetchType: "active",
      });

      return true;
    },

    [queryClient, session],
  );

  const cancelAll = useCallback(async () => {
    if (!session) {
      return false;
    }

    assertCurrentProjectSession(queryClient, session);

    await cancelProjectCacheScope(queryClient, session.scope);

    return true;
  }, [queryClient, session]);

  return {
    available: session !== null,

    invalidateAll,

    invalidateLists,

    invalidateProject,

    cancelAll,
  };
}

/* =========================================================
 * 48. Read-only operation restrictions
 *
 * No useMutation hooks are created.
 * ======================================================= */

export const PROJECT_HOOK_BLOCKED_OPERATIONS = Object.freeze([
  "create-project",

  "update-project",

  "rename-project",

  "duplicate-project",

  "delete-project",

  "archive-project",

  "restore-project",

  "create-revision",

  "restore-revision",

  "transition-project",

  "cad-import",

  "cad-export",

  "production-export",

  "manufacturing-validation",
]);

export function useProjectMutationAvailability() {
  return Object.freeze({
    available: false,

    readOnly: true,

    authorized: false,

    backendAuthorized: false,

    reason: ERRORS.READ_ONLY,

    blockedOperations: PROJECT_HOOK_BLOCKED_OPERATIONS,
  });
}

/* =========================================================
 * 49. Integration blockers
 * ======================================================= */

export const PROJECT_HOOKS_INTEGRATION_BLOCKERS = Object.freeze([
  Object.freeze({
    id: "project-schema",

    severity: "blocking",

    path: "web/src/schemas/project.schema.js",

    message: "Step 3.1.3 remains deferred.",
  }),

  Object.freeze({
    id: "trusted-session",

    severity: "blocking",

    path: null,

    message:
      "A trusted application session adapter must be integrated before project hooks can execute.",
  }),

  Object.freeze({
    id: "service-availability",

    severity: "blocking",

    path: "web/src/features/projects/services/projectService.js",

    message:
      "The default project service currently exposes zero enabled operations.",
  }),

  Object.freeze({
    id: "repository-adapters",

    severity: "blocking",

    path: "web/src/features/projects/repositories/mockProjectRepository.js",

    message:
      "Project, activity, record accessor, permission and ownership adapters require verified wiring.",
  }),

  Object.freeze({
    id: "query-mapping",

    severity: "blocking",

    path: "web/src/features/projects/utils/projectUtils.js",

    message:
      "Exact search, filter, sort and pagination field mappings remain unverified.",
  }),

  Object.freeze({
    id: "category-query",

    severity: "blocking",

    path: "web/src/features/projects/services/projectService.js",

    message:
      "Category-wise retrieval requires the verified service category query adapter.",
  }),

  Object.freeze({
    id: "query-client-contract",

    severity: "verification",

    path: "web/src/config/queryClient.js",

    message:
      "Existing QueryClient defaults and cache persistence behavior require local inspection.",
  }),

  Object.freeze({
    id: "application-provider-contract",

    severity: "verification",

    path: "web/src/providers/AppProviders.jsx",

    message:
      "Existing QueryClientProvider ownership and trusted session lifecycle mounting order require verification.",
  }),

  Object.freeze({
    id: "cache-persistence",

    severity: "blocking",

    path: "web/src/config/queryClient.js",

    message:
      "Project queries must be excluded from persistent or dehydrated caches by the application cache configuration. Query metadata alone does not enforce this.",
  }),

  Object.freeze({
    id: "session-revision",

    severity: "blocking",

    path: null,

    message:
      "Identity, ownership and permission changes must rotate the authorization revision and notify the session adapter.",
  }),

  Object.freeze({
    id: "backend-authorization",

    severity: "pending",

    path: null,

    message: "Authoritative server-side authorization is not implemented.",
  }),

  Object.freeze({
    id: "runtime-verification",

    severity: "verification",

    path: null,

    message:
      "Hook mounting, cancellation, cache isolation, ESLint and production build remain unverified.",
  }),
]);

/* =========================================================
 * 50. Static hook diagnostics
 * ======================================================= */

export function getProjectHooksDiagnostics() {
  let serviceDiagnostics = null;

  try {
    serviceDiagnostics = projectService.getDiagnostics();
  } catch {
    serviceDiagnostics = {
      available: false,

      code: ERRORS.CONTRACT_UNAVAILABLE,
    };
  }

  return Object.freeze({
    id: PROJECT_HOOKS_ID,

    version: PROJECT_HOOKS_VERSION,

    serviceVersion: PROJECT_SERVICE_VERSION,

    policy: PROJECT_HOOKS_POLICY,

    defaults: PROJECT_HOOKS_DEFAULTS,

    queryTypes: PROJECT_HOOK_QUERY_TYPES,

    operations: QUERY_OPERATIONS,

    service: serviceDiagnostics,

    cache: Object.freeze({
      existingQueryClientRequired: true,

      queryClientCreated: false,

      queryProviderCreated: false,

      identityScopedKeys: true,

      authorizationRevisionKeys: true,

      placeholderDataDisabled: true,

      initialDataDisabled: true,

      obsoleteScopeCleanupIncluded: true,

      persistenceExclusionVerified: false,

      trustedSessionIntegrationVerified: false,
    }),

    verification: Object.freeze({
      serviceSourceContractAvailable: true,

      queryClientSourceInspected: false,

      applicationProviderSourceInspected: false,

      trustedSessionBoundByDefault: false,

      projectSchemaVerified: false,

      repositoryAdaptersVerified: false,

      successfulAuthorizedRetrievalVerified: false,

      cacheIsolationRuntimeVerified: false,

      requestCancellationRuntimeVerified: false,

      backendAuthorizationVerified: false,

      runtimeVerified: false,

      productionBuildVerified: false,

      manufacturingCertified: false,
    }),

    blockers: PROJECT_HOOKS_INTEGRATION_BLOCKERS,
  });
}

/* =========================================================
 * 51. Runtime hook diagnostics
 *
 * Does not expose raw identity objects, cache contents,
 * access tokens or private project records.
 * ======================================================= */

export function useProjectHooksDiagnostics() {
  const queryClient = useQueryClient();

  const session = useProjectSession();

  const binding = trustedSessionBindings.get(queryClient);

  const projectQueries = queryClient.getQueryCache().findAll({
    predicate: isProjectCacheQuery,
  });

  const activeRoot = session ? projectQueryKeys.root(session.scope) : null;

  const activeScopeCount = activeRoot
    ? projectQueries.filter((query) =>
        matchesQueryKeyPrefix(query.queryKey, activeRoot),
      ).length
    : 0;

  return {
    ...getProjectHooksDiagnostics(),

    runtime: {
      existingQueryClientAvailable: true,

      sessionBindingAvailable: binding?.active === true,

      sessionAvailable: session !== null,

      source: session?.source ?? null,

      totalProjectQueries: projectQueries.length,

      activeScopeQueries: activeScopeCount,

      obsoleteScopeQueries: projectQueries.length - activeScopeCount,

      backendAuthorized: false,
    },
  };
}

/* =========================================================
 * 52. Centralized hook registry
 * ======================================================= */

export const projectHooks = Object.freeze({
  version: PROJECT_HOOKS_VERSION,

  useProjects,

  useProject,

  useProjectsByCategory,

  useProjectStatistics,

  useProjectRevisions,

  useProjectRevision,

  useProjectActivities,

  useProjectActivity,

  useRecentProjectActivities,

  useProjectQuery,

  useProjectSession,

  useProjectQueryController,

  useProjectListController,

  useProjectDashboard,

  useProjectCacheControls,

  useProjectMutationAvailability,

  useProjectHooksDiagnostics,

  getDiagnostics: getProjectHooksDiagnostics,
});

/* =========================================================
 * 53. Default export
 * ======================================================= */

export default useProjects;

/* =========================================================
 * 54. Implementation decisions and known limitations
 *
 * 01. Uses the existing TanStack Query provider.
 *
 * 02. No additional QueryClient is instantiated.
 *
 * 03. The project service contract from Step 3.2.5
 *     is reused without duplicating repository logic.
 *
 * 04. A new explicit session adapter contract is
 *     introduced because the existing trusted session
 *     contract is unavailable.
 *
 * 05. The session adapter must be installed before
 *     project hook consumers mount.
 *
 * 06. Installing a binding after consumers mount
 *     requires those consumers to remount.
 *
 * 07. The session adapter registration mechanism
 *     is an application composition convention,
 *     not an authentication security boundary.
 *
 * 08. All identity and authorization changes must
 *     rotate the authorization revision.
 *
 * 09. Authorization changes without notification
 *     cannot be detected by the hook layer.
 *
 * 10. Cache cleanup is asynchronous. Data exposure
 *     is independently gated by current session checks.
 *
 * 11. Concurrent session changes require integration
 *     testing, including logout and rapid account
 *     switching.
 *
 * 12. Cache persistence must be explicitly disabled
 *     for project queries in the application cache
 *     configuration. The meta.persist flag alone
 *     does not prevent persistence.
 *
 * 13. Query defaults intentionally use staleTime 0
 *     and a short garbage-collection period.
 *
 * 14. Cached project data is withheld until a
 *     successful observer fetch.
 *
 * 15. Previously authorized data may remain visible
 *     during a same-session background refresh until
 *     the repository reports an error or the session
 *     authorization revision changes.
 *
 * 16. No frontend cache can independently guarantee
 *     immediate detection of server-side revocation.
 *
 * 17. Search, filters, sorting and pagination are
 *     delegated to existing repository contracts.
 *
 * 18. Query controller field mappings require explicit
 *     verified adapters.
 *
 * 19. All query changes are debounced together.
 *
 * 20. Query controller updates should be composed into
 *     one replacement query when multiple fields must
 *     change atomically.
 *
 * 21. Empty paginated object responses require a
 *     verified isEmptyData adapter.
 *
 * 22. The default project service remains unavailable.
 *
 * 23. No successful authorized fixture retrieval
 *     is claimed.
 *
 * 24. Step 3.1.3 remains deferred.
 *
 * 25. No backend implementation.
 *
 * 26. No additional npm dependencies.
 *
 * 27. No test or spec files.
 *
 * 28. All previous source files remain unchanged.
 *
 * 29. Verification commands have not been executed.
 *
 * ======================================================= */

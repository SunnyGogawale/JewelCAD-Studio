import {
  QueryClient,
  QueryCache,
  MutationCache,
  queryOptions,
  infiniteQueryOptions,
  keepPreviousData,
  isCancelledError,
} from '@tanstack/react-query';

import appConfig from './appConfig.js';

import { STORE_SERVICE_NAMES, registerStoreService } from '../store/index.js';

import useWorkspaceStore from '../workspaceStore/useWorkspaceStore.js';

/* =========================================================
   QUERY CONSTANTS
========================================================= */

export const QUERY_SCHEMA_VERSION = 1;

export const QUERY_NAMESPACE = 'jewelcad-studio';

export const QUERY_STATUS = Object.freeze({
  PENDING: 'pending',
  SUCCESS: 'success',
  ERROR: 'error',
});

export const FETCH_STATUS = Object.freeze({
  FETCHING: 'fetching',
  PAUSED: 'paused',
  IDLE: 'idle',
});

export const QUERY_SCOPE = Object.freeze({
  PUBLIC: 'public',
  PRIVATE: 'private',
});

export const QUERY_MODULES = Object.freeze({
  APPLICATION: 'application',
  AUTH: 'auth',
  DASHBOARD: 'dashboard',
  PROJECTS: 'projects',
  REVISIONS: 'revisions',
  WORKSPACE: 'workspace',
  MATERIALS: 'materials',
  GEMSTONES: 'gemstones',
  SETTINGS_BUILDER: 'settings-builder',
  COMPONENTS: 'components',
  TEMPLATES: 'templates',
  MANUFACTURING: 'manufacturing',
  VALIDATION: 'validation',
  APPROVALS: 'approvals',
  WEIGHT: 'weight',
  COSTING: 'costing',
  RENDERING: 'rendering',
  IMPORTS: 'imports',
  EXPORTS: 'exports',
  REPORTS: 'reports',
  USERS: 'users',
  ROLES: 'roles',
  NOTIFICATIONS: 'notifications',
  SETTINGS: 'settings',
  ADMINISTRATION: 'administration',
  SYSTEM: 'system',
});

export const QUERY_ERROR_CODES = Object.freeze({
  INVALID_SCOPE: 'QUERY_INVALID_SCOPE',
  INVALID_KEY: 'QUERY_INVALID_KEY',
  INVALID_DATA: 'QUERY_INVALID_DATA',
  INVALID_PAGINATION: 'QUERY_INVALID_PAGINATION',
  SESSION_EXPIRED: 'QUERY_SESSION_EXPIRED',
  SESSION_CHANGED: 'QUERY_SESSION_CHANGED',
  REQUEST_CANCELLED: 'QUERY_REQUEST_CANCELLED',
  NETWORK_ERROR: 'QUERY_NETWORK_ERROR',
  TIMEOUT: 'QUERY_TIMEOUT',
  UNAUTHORIZED: 'QUERY_UNAUTHORIZED',
  FORBIDDEN: 'QUERY_FORBIDDEN',
  NOT_FOUND: 'QUERY_NOT_FOUND',
  CONFLICT: 'QUERY_CONFLICT',
  VALIDATION_ERROR: 'QUERY_VALIDATION_ERROR',
  RATE_LIMITED: 'QUERY_RATE_LIMITED',
  SERVER_ERROR: 'QUERY_SERVER_ERROR',
  UNKNOWN_ERROR: 'QUERY_UNKNOWN_ERROR',
});

export const QUERY_TIME = Object.freeze({
  SECOND: 1000,
  MINUTE: 60 * 1000,
  HOUR: 60 * 60 * 1000,
  DAY: 24 * 60 * 60 * 1000,
});

export const QUERY_LIMITS = Object.freeze({
  MAX_KEY_DEPTH: 12,
  MAX_KEY_NODES: 1000,
  MAX_KEY_BYTES: 16 * 1024,
  MAX_DATA_DEPTH: 32,
  MAX_DATA_NODES: 100000,
  MAX_DATA_BYTES: 4 * 1024 * 1024,
  MAX_SEARCH_LENGTH: 250,
  MAX_IDENTIFIER_LENGTH: 128,
  MAX_RETRY_DELAY_MS: 30000,
  MAX_PAGE_SIZE: appConfig.api.pagination.maxPageSize,
});

export const QUERY_RETRY_STATUS_CODES = Object.freeze([...appConfig.api.retry.statusCodes]);

/* =========================================================
   CACHE PROFILES
========================================================= */

const defaultQueryOptions = appConfig.query.defaultOptions.queries;

const defaultMutationOptions = appConfig.query.defaultOptions.mutations;

function createCacheProfile(staleTime, gcTime) {
  return Object.freeze({
    staleTime,
    gcTime: Math.max(staleTime, gcTime),
  });
}

export const QUERY_CACHE_PROFILES = Object.freeze({
  DEFAULT: createCacheProfile(defaultQueryOptions.staleTime, defaultQueryOptions.gcTime),

  SESSION: createCacheProfile(30 * QUERY_TIME.SECOND, 5 * QUERY_TIME.MINUTE),

  REALTIME: createCacheProfile(5 * QUERY_TIME.SECOND, 2 * QUERY_TIME.MINUTE),

  DASHBOARD: createCacheProfile(QUERY_TIME.MINUTE, 15 * QUERY_TIME.MINUTE),

  PROJECT_LIST: createCacheProfile(2 * QUERY_TIME.MINUTE, 20 * QUERY_TIME.MINUTE),

  PROJECT_DETAILS: createCacheProfile(5 * QUERY_TIME.MINUTE, 30 * QUERY_TIME.MINUTE),

  REVISION: createCacheProfile(5 * QUERY_TIME.MINUTE, 30 * QUERY_TIME.MINUTE),

  APPROVED_REVISION: createCacheProfile(QUERY_TIME.HOUR, 2 * QUERY_TIME.HOUR),

  MASTER_DATA: createCacheProfile(15 * QUERY_TIME.MINUTE, QUERY_TIME.HOUR),

  MATERIAL_PRICES: createCacheProfile(QUERY_TIME.MINUTE, 15 * QUERY_TIME.MINUTE),

  GEMSTONE_PRICES: createCacheProfile(QUERY_TIME.MINUTE, 15 * QUERY_TIME.MINUTE),

  TEMPLATES: createCacheProfile(15 * QUERY_TIME.MINUTE, QUERY_TIME.HOUR),

  MANUFACTURING: createCacheProfile(5 * QUERY_TIME.MINUTE, 30 * QUERY_TIME.MINUTE),

  VALIDATION: createCacheProfile(30 * QUERY_TIME.SECOND, 10 * QUERY_TIME.MINUTE),

  JOB_STATUS: createCacheProfile(0, 5 * QUERY_TIME.MINUTE),

  REPORTS: createCacheProfile(2 * QUERY_TIME.MINUTE, 15 * QUERY_TIME.MINUTE),

  NOTIFICATIONS: createCacheProfile(30 * QUERY_TIME.SECOND, 5 * QUERY_TIME.MINUTE),

  USER_SETTINGS: createCacheProfile(10 * QUERY_TIME.MINUTE, 30 * QUERY_TIME.MINUTE),

  SYSTEM: createCacheProfile(15 * QUERY_TIME.SECOND, 5 * QUERY_TIME.MINUTE),
});

/* =========================================================
   QUERY ERROR CLASS
========================================================= */

export class QueryConfigurationError extends Error {
  constructor(code, message, details = null) {
    super(message);

    this.name = 'QueryConfigurationError';
    this.code = code;
    this.details = details;
  }
}

function assert(condition, code, message) {
  if (!condition) {
    throw new QueryConfigurationError(code, message);
  }
}

/* =========================================================
   GENERAL UTILITIES
========================================================= */

function isPlainObject(value) {
  if (value === null || typeof value !== 'object') {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
}

function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }

  return value;
}

function byteLength(value) {
  return new TextEncoder().encode(JSON.stringify(value)).byteLength;
}

function createSessionId() {
  assert(
    typeof globalThis.crypto?.randomUUID === 'function',
    QUERY_ERROR_CODES.INVALID_SCOPE,
    'Secure session identifier generation is unavailable.',
  );

  return globalThis.crypto.randomUUID();
}

export function isValidQueryIdentifier(value) {
  return (
    typeof value === 'string' &&
    /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/.test(value) &&
    !['__proto__', 'constructor', 'prototype'].includes(value)
  );
}

export function validateQueryIdentifier(value, label = 'Identifier') {
  assert(isValidQueryIdentifier(value), QUERY_ERROR_CODES.INVALID_KEY, `${label} is invalid.`);

  return value;
}

/* =========================================================
   CACHE DATA SECURITY POLICY
========================================================= */

export const FORBIDDEN_QUERY_FIELDS = Object.freeze([
  '__proto__',
  'constructor',
  'prototype',
  'password',
  'passwordHash',
  'accessToken',
  'refreshToken',
  'authToken',
  'authorization',
  'jwt',
  'apiKey',
  'apiSecret',
  'clientSecret',
  'privateKey',
  'sessionToken',
  'kernelHandle',
  'nativeHandle',
  'nativePointer',
  'wasmPointer',
  'wasmMemory',
  'webAssemblyMemory',
  'meshBuffer',
  'vertexBuffer',
  'indexBuffer',
  'normalBuffer',
  'positionBuffer',
  'geometryBuffer',
  'brepData',
  'rawGeometry',
  'meshVertices',
  'meshIndices',
  'meshNormals',
  'triangles',
  'vertices',
]);

function normalizeFieldName(value) {
  return value.toLowerCase().replace(/[-_]/g, '');
}

const forbiddenFieldSet = new Set(FORBIDDEN_QUERY_FIELDS.map(normalizeFieldName));

export function isForbiddenQueryField(field) {
  return typeof field === 'string' && forbiddenFieldSet.has(normalizeFieldName(field));
}

function validateJsonValue(value, { maximumDepth, maximumNodes, maximumBytes, errorCode }) {
  const ancestors = new Set();

  let nodes = 0;

  function visit(current, depth) {
    nodes += 1;

    assert(
      depth <= maximumDepth && nodes <= maximumNodes,
      errorCode,
      'Query value exceeds its structural limits.',
    );

    if (current === null || typeof current === 'boolean' || typeof current === 'string') {
      return;
    }

    if (typeof current === 'number') {
      assert(Number.isFinite(current), errorCode, 'Non-finite numbers are not permitted.');

      return;
    }

    assert(
      Array.isArray(current) || isPlainObject(current),
      errorCode,
      'Only JSON-compatible metadata is permitted.',
    );

    assert(!ancestors.has(current), errorCode, 'Circular query data is not permitted.');

    ancestors.add(current);

    for (const key of Reflect.ownKeys(current)) {
      if (Array.isArray(current) && key === 'length') {
        continue;
      }

      const descriptor = Object.getOwnPropertyDescriptor(current, key);

      assert(
        typeof key === 'string' &&
          !isForbiddenQueryField(key) &&
          descriptor &&
          descriptor.enumerable &&
          'value' in descriptor,
        errorCode,
        'Unsafe or unsupported query field.',
      );

      visit(descriptor.value, depth + 1);
    }

    ancestors.delete(current);
  }

  visit(value, 0);

  assert(byteLength(value) <= maximumBytes, errorCode, 'Query value exceeds its byte limit.');

  return value;
}

export function validateQueryData(data) {
  return validateJsonValue(data, {
    maximumDepth: QUERY_LIMITS.MAX_DATA_DEPTH,
    maximumNodes: QUERY_LIMITS.MAX_DATA_NODES,
    maximumBytes: QUERY_LIMITS.MAX_DATA_BYTES,
    errorCode: QUERY_ERROR_CODES.INVALID_DATA,
  });
}

export function validateQueryKey(queryKey) {
  assert(
    Array.isArray(queryKey) &&
      queryKey.length >= 3 &&
      queryKey[0] === QUERY_NAMESPACE &&
      queryKey[1] === QUERY_SCHEMA_VERSION,
    QUERY_ERROR_CODES.INVALID_KEY,
    'Invalid JewelCAD query key.',
  );

  return validateJsonValue(queryKey, {
    maximumDepth: QUERY_LIMITS.MAX_KEY_DEPTH,
    maximumNodes: QUERY_LIMITS.MAX_KEY_NODES,
    maximumBytes: QUERY_LIMITS.MAX_KEY_BYTES,
    errorCode: QUERY_ERROR_CODES.INVALID_KEY,
  });
}

/* =========================================================
   FILTER NORMALIZATION
========================================================= */

function normalizeFilterValue(value) {
  if (value === undefined) {
    return undefined;
  }

  if (typeof value === 'string') {
    return value.trim();
  }

  if (Array.isArray(value)) {
    return value.map((item) => {
      assert(
        item !== undefined,
        QUERY_ERROR_CODES.INVALID_KEY,
        'Undefined array filter values are unsupported.',
      );

      return normalizeFilterValue(item);
    });
  }

  if (isPlainObject(value)) {
    const entries = Object.keys(value)
      .sort()
      .filter((key) => value[key] !== undefined)
      .map((key) => {
        assert(
          !isForbiddenQueryField(key),
          QUERY_ERROR_CODES.INVALID_KEY,
          'Unsafe query filter field.',
        );

        return [key, normalizeFilterValue(value[key])];
      });

    return Object.fromEntries(entries);
  }

  return value;
}

export function normalizeQueryFilters(filters = {}) {
  assert(
    isPlainObject(filters),
    QUERY_ERROR_CODES.INVALID_KEY,
    'Query filters must be a plain object.',
  );

  // Validate before reading filter properties.
  const definedFilters = {};

  for (const key of Reflect.ownKeys(filters)) {
    const descriptor = Object.getOwnPropertyDescriptor(filters, key);

    assert(
      typeof key === 'string' &&
        !isForbiddenQueryField(key) &&
        descriptor?.enumerable &&
        'value' in descriptor,
      QUERY_ERROR_CODES.INVALID_KEY,
      'Unsafe query filter property.',
    );

    if (descriptor.value !== undefined) {
      definedFilters[key] = descriptor.value;
    }
  }

  validateJsonValue(definedFilters, {
    maximumDepth: QUERY_LIMITS.MAX_KEY_DEPTH,
    maximumNodes: QUERY_LIMITS.MAX_KEY_NODES,
    maximumBytes: QUERY_LIMITS.MAX_KEY_BYTES,
    errorCode: QUERY_ERROR_CODES.INVALID_KEY,
  });

  const normalized = normalizeFilterValue(definedFilters);

  if (typeof normalized.search === 'string') {
    normalized.search = normalized.search.slice(0, QUERY_LIMITS.MAX_SEARCH_LENGTH);
  }

  return deepFreeze(normalized);
}

/* =========================================================
   PAGINATION
========================================================= */

export const DEFAULT_PAGINATION = Object.freeze({
  page: appConfig.api.pagination.defaultPage,
  pageSize: appConfig.api.pagination.defaultPageSize,
  maximumPageSize: appConfig.api.pagination.maxPageSize,
  pageSizeOptions: Object.freeze([...appConfig.api.pagination.pageSizeOptions]),
});

export function normalizePagination({
  page = DEFAULT_PAGINATION.page,
  pageSize = DEFAULT_PAGINATION.pageSize,
} = {}) {
  assert(
    Number.isSafeInteger(page) && page >= 1,
    QUERY_ERROR_CODES.INVALID_PAGINATION,
    'Page must be a positive integer.',
  );

  assert(
    Number.isSafeInteger(pageSize) &&
      pageSize >= 1 &&
      pageSize <= DEFAULT_PAGINATION.maximumPageSize,
    QUERY_ERROR_CODES.INVALID_PAGINATION,
    'Page size is outside the permitted range.',
  );

  return {
    page,
    pageSize,
  };
}

export function normalizeSorting({ sortBy = 'updatedAt', sortOrder = 'desc' } = {}) {
  assert(
    typeof sortBy === 'string' && /^[A-Za-z][A-Za-z0-9._]{0,79}$/.test(sortBy),
    QUERY_ERROR_CODES.INVALID_PAGINATION,
    'Invalid sorting field.',
  );

  assert(
    ['asc', 'desc'].includes(sortOrder),
    QUERY_ERROR_CODES.INVALID_PAGINATION,
    'Invalid sorting direction.',
  );

  return {
    sortBy,
    sortOrder,
  };
}

export function createListParameters({ page, pageSize, sortBy, sortOrder, ...filters } = {}) {
  return normalizeQueryFilters({
    ...filters,

    ...normalizePagination({
      page,
      pageSize,
    }),

    ...normalizeSorting({
      sortBy,
      sortOrder,
    }),
  });
}

export function createPaginatedResult({ items, page, pageSize, totalItems }) {
  assert(
    Array.isArray(items) && Number.isSafeInteger(totalItems) && totalItems >= 0,
    QUERY_ERROR_CODES.INVALID_PAGINATION,
    'Invalid paginated response.',
  );

  const pagination = normalizePagination({
    page,
    pageSize,
  });

  assert(
    items.length <= pagination.pageSize && items.length <= totalItems,
    QUERY_ERROR_CODES.INVALID_PAGINATION,
    'Paginated response contains too many items.',
  );

  const totalPages = Math.ceil(totalItems / pagination.pageSize);

  return validateQueryData({
    items,

    pagination: {
      ...pagination,

      totalItems,

      totalPages,

      hasNextPage: pagination.page < totalPages,

      hasPreviousPage: pagination.page > 1,
    },
  });
}

export function getNextPageParam(lastPage) {
  const pagination = lastPage?.pagination;

  if (pagination?.hasNextPage !== true || !Number.isSafeInteger(pagination.page)) {
    return undefined;
  }

  return pagination.page + 1;
}

export function getPreviousPageParam(firstPage) {
  const pagination = firstPage?.pagination;

  if (
    pagination?.hasPreviousPage !== true ||
    !Number.isSafeInteger(pagination.page) ||
    pagination.page <= 1
  ) {
    return undefined;
  }

  return pagination.page - 1;
}

export function flattenInfiniteQueryPages(data) {
  if (!Array.isArray(data?.pages)) {
    return [];
  }

  return data.pages.flatMap((page) => page.items ?? []);
}

/* =========================================================
   USER AND ORGANIZATION CACHE SCOPE
========================================================= */

export function createQueryScope({ userId, organizationId = null, sessionId = createSessionId() }) {
  validateQueryIdentifier(userId, 'User ID');

  validateQueryIdentifier(sessionId, 'Session ID');

  if (organizationId !== null) {
    validateQueryIdentifier(organizationId, 'Organization ID');
  }

  return Object.freeze({
    userId,
    organizationId,
    sessionId,
  });
}

export function validateQueryScope(scope) {
  assert(
    isPlainObject(scope),
    QUERY_ERROR_CODES.INVALID_SCOPE,
    'An authenticated query scope is required.',
  );

  validateQueryIdentifier(scope.userId, 'User ID');

  validateQueryIdentifier(scope.sessionId, 'Session ID');

  if (scope.organizationId !== null) {
    validateQueryIdentifier(scope.organizationId, 'Organization ID');
  }

  return scope;
}

export function areQueryScopesEqual(first, second) {
  return Boolean(
    first &&
    second &&
    first.userId === second.userId &&
    first.organizationId === second.organizationId &&
    first.sessionId === second.sessionId,
  );
}

export function createQuerySessionManager() {
  let activeScope = null;

  let generation = 0;

  let controller = new AbortController();

  function abortSession() {
    controller.abort();

    controller = new AbortController();

    generation += 1;
  }

  return {
    getScope() {
      return activeScope;
    },

    getGeneration() {
      return generation;
    },

    getSignal() {
      return controller.signal;
    },

    setScope(scope) {
      const validatedScope = createQueryScope(scope);

      if (areQueryScopesEqual(activeScope, validatedScope)) {
        return activeScope;
      }

      abortSession();

      activeScope = validatedScope;

      return activeScope;
    },

    clearScope() {
      abortSession();

      activeScope = null;
    },

    isCurrent(scope, expectedGeneration) {
      return generation === expectedGeneration && areQueryScopesEqual(activeScope, scope);
    },

    assertCurrent(scope, expectedGeneration) {
      assert(
        this.isCurrent(scope, expectedGeneration),
        QUERY_ERROR_CODES.SESSION_CHANGED,
        'The query session is no longer active.',
      );
    },
  };
}

export const querySessionManager = createQuerySessionManager();

/* =========================================================
   QUERY KEY ROOTS
========================================================= */

export const QUERY_ROOT_KEY = Object.freeze([QUERY_NAMESPACE, QUERY_SCHEMA_VERSION]);

export const PUBLIC_QUERY_ROOT_KEY = Object.freeze([...QUERY_ROOT_KEY, QUERY_SCOPE.PUBLIC]);

export const PRIVATE_QUERY_ROOT_KEY = Object.freeze([...QUERY_ROOT_KEY, QUERY_SCOPE.PRIVATE]);

function createKey(...segments) {
  return deepFreeze(validateQueryKey(segments));
}

export function createPublicQueryKey(...segments) {
  return createKey(...PUBLIC_QUERY_ROOT_KEY, ...segments);
}

export function createPrivateQueryKey(scope, ...segments) {
  validateQueryScope(scope);

  return createKey(
    ...PRIVATE_QUERY_ROOT_KEY,

    scope.userId,

    scope.organizationId,

    scope.sessionId,

    ...segments,
  );
}

export function getQueryKeyScope(queryKey) {
  validateQueryKey(queryKey);

  if (queryKey[2] !== QUERY_SCOPE.PRIVATE) {
    return null;
  }

  return validateQueryScope({
    userId: queryKey[3],
    organizationId: queryKey[4],
    sessionId: queryKey[5],
  });
}

export function isPrivateQueryKey(queryKey) {
  return (
    Array.isArray(queryKey) &&
    queryKey[0] === QUERY_NAMESPACE &&
    queryKey[1] === QUERY_SCHEMA_VERSION &&
    queryKey[2] === QUERY_SCOPE.PRIVATE
  );
}

export function isPublicQueryKey(queryKey) {
  return (
    Array.isArray(queryKey) &&
    queryKey[0] === QUERY_NAMESPACE &&
    queryKey[1] === QUERY_SCHEMA_VERSION &&
    queryKey[2] === QUERY_SCOPE.PUBLIC
  );
}

export function belongsToQueryScope(queryKey, scope) {
  if (!isPrivateQueryKey(queryKey)) {
    return false;
  }

  return areQueryScopesEqual(getQueryKeyScope(queryKey), scope);
}

/* =========================================================
   GENERIC MODULE KEY FACTORY
========================================================= */

export function createModuleQueryKeys(moduleName) {
  validateQueryIdentifier(moduleName, 'Query module');

  const all = (scope) => createPrivateQueryKey(scope, moduleName);

  const lists = (scope) => createKey(...all(scope), 'list');

  const details = (scope) => createKey(...all(scope), 'detail');

  const infiniteLists = (scope) => createKey(...all(scope), 'infinite');

  return Object.freeze({
    all,

    lists,

    list(scope, filters = {}) {
      return createKey(...lists(scope), normalizeQueryFilters(filters));
    },

    paginated(scope, parameters = {}) {
      return createKey(...lists(scope), createListParameters(parameters));
    },

    details,

    detail(scope, entityId) {
      return createKey(
        ...details(scope),

        validateQueryIdentifier(entityId, 'Entity ID'),
      );
    },

    infiniteLists,

    infinite(scope, filters = {}) {
      return createKey(...infiniteLists(scope), normalizeQueryFilters(filters));
    },

    statistics(scope, filters = {}) {
      return createKey(...all(scope), 'statistics', normalizeQueryFilters(filters));
    },

    search(scope, filters = {}) {
      return createKey(...all(scope), 'search', normalizeQueryFilters(filters));
    },

    options(scope, filters = {}) {
      return createKey(...all(scope), 'options', normalizeQueryFilters(filters));
    },
  });
}

/* =========================================================
   APPLICATION AND AUTH QUERY KEYS
========================================================= */

export const applicationQueryKeys = Object.freeze({
  all: () => createPublicQueryKey(QUERY_MODULES.APPLICATION),

  version: () => createPublicQueryKey(QUERY_MODULES.APPLICATION, 'version'),

  capabilities: () => createPublicQueryKey(QUERY_MODULES.APPLICATION, 'capabilities'),
});

export const authQueryKeys = Object.freeze({
  all: (scope) => createPrivateQueryKey(scope, QUERY_MODULES.AUTH),

  profile: (scope) => createPrivateQueryKey(scope, QUERY_MODULES.AUTH, 'profile'),

  permissions: (scope) => createPrivateQueryKey(scope, QUERY_MODULES.AUTH, 'permissions'),

  organizations: (scope) => createPrivateQueryKey(scope, QUERY_MODULES.AUTH, 'organizations'),
});

/* =========================================================
   DASHBOARD QUERY KEYS
========================================================= */

export const dashboardQueryKeys = Object.freeze({
  ...createModuleQueryKeys(QUERY_MODULES.DASHBOARD),

  overview(scope, filters = {}) {
    return createPrivateQueryKey(
      scope,
      QUERY_MODULES.DASHBOARD,
      'overview',
      normalizeQueryFilters(filters),
    );
  },

  recentProjects(scope, filters = {}) {
    return createPrivateQueryKey(
      scope,
      QUERY_MODULES.DASHBOARD,
      'recent-projects',
      normalizeQueryFilters(filters),
    );
  },

  activity(scope, filters = {}) {
    return createPrivateQueryKey(
      scope,
      QUERY_MODULES.DASHBOARD,
      'activity',
      normalizeQueryFilters(filters),
    );
  },
});

/* =========================================================
   PROJECT QUERY KEYS
========================================================= */

const projectModuleKeys = createModuleQueryKeys(QUERY_MODULES.PROJECTS);

export const projectQueryKeys = Object.freeze({
  ...projectModuleKeys,

  recent(scope, filters = {}) {
    return createKey(...projectModuleKeys.all(scope), 'recent', normalizeQueryFilters(filters));
  },

  favorites(scope, filters = {}) {
    return createKey(...projectModuleKeys.all(scope), 'favorites', normalizeQueryFilters(filters));
  },

  archived(scope, filters = {}) {
    return createKey(...projectModuleKeys.all(scope), 'archived', normalizeQueryFilters(filters));
  },

  shared(scope, filters = {}) {
    return createKey(...projectModuleKeys.all(scope), 'shared', normalizeQueryFilters(filters));
  },

  collaborators(scope, projectId) {
    return createKey(...projectModuleKeys.detail(scope, projectId), 'collaborators');
  },

  activity(scope, projectId, filters = {}) {
    return createKey(
      ...projectModuleKeys.detail(scope, projectId),
      'activity',
      normalizeQueryFilters(filters),
    );
  },

  settings(scope, projectId) {
    return createKey(...projectModuleKeys.detail(scope, projectId), 'settings');
  },

  thumbnail(scope, projectId) {
    return createKey(...projectModuleKeys.detail(scope, projectId), 'thumbnail-metadata');
  },
});

/* =========================================================
   REVISION QUERY KEYS
========================================================= */

export const revisionQueryKeys = Object.freeze({
  all(scope) {
    return createPrivateQueryKey(scope, QUERY_MODULES.REVISIONS);
  },

  project(scope, projectId) {
    return createPrivateQueryKey(
      scope,
      QUERY_MODULES.REVISIONS,
      validateQueryIdentifier(projectId),
    );
  },

  lists(scope, projectId) {
    return createKey(...this.project(scope, projectId), 'list');
  },

  list(scope, projectId, filters = {}) {
    return createKey(...this.lists(scope, projectId), normalizeQueryFilters(filters));
  },

  details(scope, projectId) {
    return createKey(...this.project(scope, projectId), 'detail');
  },

  detail(scope, projectId, revisionId) {
    return createKey(
      ...this.details(scope, projectId),

      validateQueryIdentifier(revisionId, 'Revision ID'),
    );
  },

  latest(scope, projectId) {
    return createKey(...this.project(scope, projectId), 'latest');
  },

  approved(scope, projectId) {
    return createKey(...this.project(scope, projectId), 'approved');
  },

  comparison(scope, projectId, firstRevisionId, secondRevisionId) {
    return createKey(
      ...this.project(scope, projectId),
      'comparison',

      validateQueryIdentifier(firstRevisionId),

      validateQueryIdentifier(secondRevisionId),
    );
  },

  artifacts(scope, projectId, revisionId) {
    return createKey(...this.detail(scope, projectId, revisionId), 'artifact-metadata');
  },

  review(scope, projectId, revisionId) {
    return createKey(...this.detail(scope, projectId, revisionId), 'review');
  },
});

/* =========================================================
   WORKSPACE QUERY KEYS

   Remote workspace metadata only.
   Editable CAD state belongs to Zustand.
========================================================= */

export const workspaceQueryKeys = Object.freeze({
  all(scope) {
    return createPrivateQueryKey(scope, QUERY_MODULES.WORKSPACE);
  },

  project(scope, projectId) {
    return createKey(...this.all(scope), validateQueryIdentifier(projectId));
  },

  metadata(scope, projectId, revisionId) {
    return createKey(
      ...this.project(scope, projectId),
      'metadata',
      validateQueryIdentifier(revisionId),
    );
  },

  permissions(scope, projectId) {
    return createKey(...this.project(scope, projectId), 'permissions');
  },

  preferences(scope, projectId) {
    return createKey(...this.project(scope, projectId), 'preferences');
  },
});

/* =========================================================
   MATERIAL QUERY KEYS
========================================================= */

const materialModuleKeys = createModuleQueryKeys(QUERY_MODULES.MATERIALS);

export const materialQueryKeys = Object.freeze({
  ...materialModuleKeys,

  metals(scope, filters = {}) {
    return createKey(...materialModuleKeys.all(scope), 'metals', normalizeQueryFilters(filters));
  },

  alloys(scope, filters = {}) {
    return createKey(...materialModuleKeys.all(scope), 'alloys', normalizeQueryFilters(filters));
  },

  densities(scope, filters = {}) {
    return createKey(...materialModuleKeys.all(scope), 'densities', normalizeQueryFilters(filters));
  },

  density(scope, materialId) {
    return createKey(...materialModuleKeys.detail(scope, materialId), 'density');
  },

  prices(scope, filters = {}) {
    return createKey(...materialModuleKeys.all(scope), 'prices', normalizeQueryFilters(filters));
  },

  price(scope, materialId, filters = {}) {
    return createKey(
      ...materialModuleKeys.detail(scope, materialId),
      'price',
      normalizeQueryFilters(filters),
    );
  },

  priceHistory(scope, materialId, filters = {}) {
    return createKey(
      ...materialModuleKeys.detail(scope, materialId),
      'price-history',
      normalizeQueryFilters(filters),
    );
  },
});

/* =========================================================
   GEMSTONE QUERY KEYS
========================================================= */

const gemstoneModuleKeys = createModuleQueryKeys(QUERY_MODULES.GEMSTONES);

export const gemstoneQueryKeys = Object.freeze({
  ...gemstoneModuleKeys,

  shapes(scope) {
    return createKey(...gemstoneModuleKeys.all(scope), 'shapes');
  },

  cuts(scope, filters = {}) {
    return createKey(...gemstoneModuleKeys.all(scope), 'cuts', normalizeQueryFilters(filters));
  },

  colors(scope, filters = {}) {
    return createKey(...gemstoneModuleKeys.all(scope), 'colors', normalizeQueryFilters(filters));
  },

  grades(scope, filters = {}) {
    return createKey(...gemstoneModuleKeys.all(scope), 'grades', normalizeQueryFilters(filters));
  },

  dimensions(scope, gemstoneId) {
    return createKey(...gemstoneModuleKeys.detail(scope, gemstoneId), 'dimensions');
  },

  prices(scope, filters = {}) {
    return createKey(...gemstoneModuleKeys.all(scope), 'prices', normalizeQueryFilters(filters));
  },

  price(scope, gemstoneId, filters = {}) {
    return createKey(
      ...gemstoneModuleKeys.detail(scope, gemstoneId),
      'price',
      normalizeQueryFilters(filters),
    );
  },

  favorites(scope, filters = {}) {
    return createKey(...gemstoneModuleKeys.all(scope), 'favorites', normalizeQueryFilters(filters));
  },
});

/* =========================================================
   MANUFACTURING QUERY KEYS
========================================================= */

export const manufacturingQueryKeys = Object.freeze({
  ...createModuleQueryKeys(QUERY_MODULES.MANUFACTURING),

  profiles(scope, filters = {}) {
    return createPrivateQueryKey(
      scope,
      QUERY_MODULES.MANUFACTURING,
      'profiles',
      normalizeQueryFilters(filters),
    );
  },

  profile(scope, profileId, version) {
    assert(
      Number.isSafeInteger(version) && version >= 1,
      QUERY_ERROR_CODES.INVALID_KEY,
      'Invalid manufacturing profile version.',
    );

    return createPrivateQueryKey(
      scope,
      QUERY_MODULES.MANUFACTURING,
      'profile',
      validateQueryIdentifier(profileId),
      version,
    );
  },

  productionJobs(scope, filters = {}) {
    return createPrivateQueryKey(
      scope,
      QUERY_MODULES.MANUFACTURING,
      'production-jobs',
      normalizeQueryFilters(filters),
    );
  },
});

/* =========================================================
   VALIDATION QUERY KEYS
========================================================= */

export const validationQueryKeys = Object.freeze({
  ...createModuleQueryKeys(QUERY_MODULES.VALIDATION),

  revision(scope, projectId, revisionId) {
    return createPrivateQueryKey(
      scope,
      QUERY_MODULES.VALIDATION,
      'revision',
      validateQueryIdentifier(projectId),
      validateQueryIdentifier(revisionId),
    );
  },

  result(scope, projectId, revisionId, { checksum, profileId, profileVersion, validatorVersion }) {
    assert(
      typeof checksum === 'string' && /^[a-fA-F0-9]{64}$/.test(checksum),
      QUERY_ERROR_CODES.INVALID_KEY,
      'A valid revision checksum is required.',
    );

    assert(
      Number.isSafeInteger(profileVersion) && profileVersion >= 1,
      QUERY_ERROR_CODES.INVALID_KEY,
      'Invalid manufacturing profile version.',
    );

    return createKey(
      ...this.revision(scope, projectId, revisionId),

      'result',

      {
        checksum: checksum.toLowerCase(),

        profileId: validateQueryIdentifier(profileId),

        profileVersion,

        validatorVersion: validateQueryIdentifier(validatorVersion),
      },
    );
  },
});

/* =========================================================
   REMAINING MODULE QUERY KEYS
========================================================= */

export const settingBuilderQueryKeys = createModuleQueryKeys(QUERY_MODULES.SETTINGS_BUILDER);

export const componentQueryKeys = createModuleQueryKeys(QUERY_MODULES.COMPONENTS);

export const templateQueryKeys = createModuleQueryKeys(QUERY_MODULES.TEMPLATES);

export const approvalQueryKeys = createModuleQueryKeys(QUERY_MODULES.APPROVALS);

export const weightQueryKeys = createModuleQueryKeys(QUERY_MODULES.WEIGHT);

export const costingQueryKeys = createModuleQueryKeys(QUERY_MODULES.COSTING);

export const renderingQueryKeys = createModuleQueryKeys(QUERY_MODULES.RENDERING);

export const importQueryKeys = createModuleQueryKeys(QUERY_MODULES.IMPORTS);

export const exportQueryKeys = createModuleQueryKeys(QUERY_MODULES.EXPORTS);

export const reportQueryKeys = createModuleQueryKeys(QUERY_MODULES.REPORTS);

export const userQueryKeys = createModuleQueryKeys(QUERY_MODULES.USERS);

export const roleQueryKeys = createModuleQueryKeys(QUERY_MODULES.ROLES);

export const notificationQueryKeys = createModuleQueryKeys(QUERY_MODULES.NOTIFICATIONS);

export const settingsQueryKeys = createModuleQueryKeys(QUERY_MODULES.SETTINGS);

export const administrationQueryKeys = createModuleQueryKeys(QUERY_MODULES.ADMINISTRATION);

export const systemQueryKeys = createModuleQueryKeys(QUERY_MODULES.SYSTEM);

/* =========================================================
   CENTRALIZED QUERY KEY EXPORT
========================================================= */

export const queryKeys = Object.freeze({
  root: QUERY_ROOT_KEY,

  public: PUBLIC_QUERY_ROOT_KEY,

  private: PRIVATE_QUERY_ROOT_KEY,

  scope: createPrivateQueryKey,

  application: applicationQueryKeys,

  auth: authQueryKeys,

  dashboard: dashboardQueryKeys,

  projects: projectQueryKeys,

  revisions: revisionQueryKeys,

  workspace: workspaceQueryKeys,

  materials: materialQueryKeys,

  gemstones: gemstoneQueryKeys,

  settingBuilder: settingBuilderQueryKeys,

  components: componentQueryKeys,

  templates: templateQueryKeys,

  manufacturing: manufacturingQueryKeys,

  validation: validationQueryKeys,

  approvals: approvalQueryKeys,

  weight: weightQueryKeys,

  costing: costingQueryKeys,

  rendering: renderingQueryKeys,

  imports: importQueryKeys,

  exports: exportQueryKeys,

  reports: reportQueryKeys,

  users: userQueryKeys,

  roles: roleQueryKeys,

  notifications: notificationQueryKeys,

  settings: settingsQueryKeys,

  administration: administrationQueryKeys,

  system: systemQueryKeys,
});

/* =========================================================
   ERROR CLASSIFICATION
========================================================= */

export function getHttpStatus(error) {
  const status = error?.response?.status ?? error?.status ?? error?.statusCode ?? null;

  return Number.isInteger(status) && status >= 100 && status <= 599 ? status : null;
}

export function isQueryCancellation(error) {
  return Boolean(
    isCancelledError(error) ||
    error?.name === 'AbortError' ||
    error?.name === 'CanceledError' ||
    error?.code === 'ERR_CANCELED' ||
    error?.code === QUERY_ERROR_CODES.SESSION_CHANGED ||
    error?.code === QUERY_ERROR_CODES.REQUEST_CANCELLED,
  );
}

export function isQueryTimeout(error) {
  return Boolean(
    error?.name === 'TimeoutError' || error?.code === 'ECONNABORTED' || error?.code === 'ETIMEDOUT',
  );
}

export function isQueryNetworkError(error) {
  return Boolean(
    !getHttpStatus(error) &&
    !isQueryCancellation(error) &&
    (error?.code === 'ERR_NETWORK' ||
      error?.code === 'ECONNRESET' ||
      error?.code === 'ENOTFOUND' ||
      error?.code === 'EAI_AGAIN'),
  );
}

export function normalizeQueryError(error) {
  const status = getHttpStatus(error);

  let code = QUERY_ERROR_CODES.UNKNOWN_ERROR;

  let message = 'An unexpected request error occurred.';

  if (isQueryCancellation(error)) {
    code = QUERY_ERROR_CODES.REQUEST_CANCELLED;
    message = 'The request was cancelled.';
  } else if (isQueryTimeout(error)) {
    code = QUERY_ERROR_CODES.TIMEOUT;
    message = 'The request timed out.';
  } else if (isQueryNetworkError(error)) {
    code = QUERY_ERROR_CODES.NETWORK_ERROR;
    message = 'Unable to connect to the server.';
  } else if (status === 401) {
    code = QUERY_ERROR_CODES.UNAUTHORIZED;
    message = 'Authentication is required.';
  } else if (status === 403) {
    code = QUERY_ERROR_CODES.FORBIDDEN;
    message = 'You do not have permission for this operation.';
  } else if (status === 404) {
    code = QUERY_ERROR_CODES.NOT_FOUND;
    message = 'The requested resource was not found.';
  } else if (status === 409 || status === 412) {
    code = QUERY_ERROR_CODES.CONFLICT;
    message = 'The resource has changed. Refresh and try again.';
  } else if (status === 400 || status === 422) {
    code = QUERY_ERROR_CODES.VALIDATION_ERROR;
    message = 'The submitted information is invalid.';
  } else if (status === 429) {
    code = QUERY_ERROR_CODES.RATE_LIMITED;
    message = 'Too many requests. Please try again later.';
  } else if (status >= 500) {
    code = QUERY_ERROR_CODES.SERVER_ERROR;
    message = 'The server could not complete the request.';
  } else if (error instanceof QueryConfigurationError) {
    code = error.code;
    message = 'The request configuration is invalid.';
  }

  return Object.freeze({
    code,
    message,
    status,

    cancelled: isQueryCancellation(error),

    retryable:
      !isQueryCancellation(error) &&
      (isQueryNetworkError(error) ||
        isQueryTimeout(error) ||
        QUERY_RETRY_STATUS_CODES.includes(status)),

    timestamp: Date.now(),
  });
}

/* =========================================================
   RETRY POLICY
========================================================= */

export function shouldRetryQuery(failureCount, error) {
  const maximumRetries = defaultQueryOptions.retry;

  if (
    !Number.isInteger(failureCount) ||
    failureCount >= maximumRetries ||
    isQueryCancellation(error) ||
    error instanceof QueryConfigurationError
  ) {
    return false;
  }

  const status = getHttpStatus(error);

  if ([400, 401, 403, 404, 409, 412, 422].includes(status)) {
    return false;
  }

  return (
    isQueryNetworkError(error) || isQueryTimeout(error) || QUERY_RETRY_STATUS_CODES.includes(status)
  );
}

export function getRetryAfterMs(error) {
  const headers = error?.response?.headers;

  const value =
    headers?.get?.('retry-after') ?? headers?.['retry-after'] ?? headers?.['Retry-After'] ?? null;

  if (value === null) {
    return null;
  }

  const normalized = String(value).trim();

  if (/^\d+$/.test(normalized)) {
    const milliseconds = Number(normalized) * 1000;

    return Number.isFinite(milliseconds) ? milliseconds : null;
  }

  const timestamp = Date.parse(normalized);

  return Number.isFinite(timestamp) ? Math.max(0, timestamp - Date.now()) : null;
}

export function getQueryRetryDelay(attemptIndex, error) {
  if (appConfig.api.retry.respectRetryAfter) {
    const retryAfter = getRetryAfterMs(error);

    if (retryAfter !== null) {
      return Math.min(retryAfter, 2147483647);
    }
  }

  const baseDelay = defaultQueryOptions.retryDelay;

  return Math.min(
    baseDelay * 2 ** Math.max(0, attemptIndex),

    QUERY_LIMITS.MAX_RETRY_DELAY_MS,
  );
}

export function shouldRetryMutation() {
  // Mutations must not be retried automatically.
  // Future idempotent endpoints may opt in explicitly.

  return false;
}

/* =========================================================
   ABORT SIGNAL COMPOSITION
========================================================= */

export function combineAbortSignals(signals = []) {
  const validSignals = signals.filter(Boolean);

  const controller = new AbortController();

  const listeners = [];

  function dispose() {
    listeners.forEach(({ signal, listener }) => {
      signal.removeEventListener('abort', listener);
    });

    listeners.length = 0;
  }

  function abort(reason) {
    if (!controller.signal.aborted) {
      controller.abort(reason);
    }

    dispose();
  }

  for (const signal of validSignals) {
    if (signal.aborted) {
      abort(signal.reason);
      break;
    }

    const listener = () => abort(signal.reason);

    signal.addEventListener('abort', listener, { once: true });

    listeners.push({
      signal,
      listener,
    });
  }

  return {
    signal: controller.signal,
    dispose,
  };
}

/* =========================================================
   QUERY FUNCTION WRAPPER
========================================================= */

export function createSafeQueryFunction({
  queryFn,
  scope = null,
  sessionManager = querySessionManager,
  validate = validateQueryData,
}) {
  assert(
    typeof queryFn === 'function',
    QUERY_ERROR_CODES.INVALID_KEY,
    'A query function is required.',
  );

  if (scope) {
    validateQueryScope(scope);
  }

  return async function safeQueryFunction(context) {
    const keyScope = getQueryKeyScope(context.queryKey);

    assert(
      scope ? areQueryScopesEqual(keyScope, scope) : isPublicQueryKey(context.queryKey),
      QUERY_ERROR_CODES.INVALID_SCOPE,
      'Query function and query key scopes do not match.',
    );

    const generation = sessionManager.getGeneration();

    if (scope) {
      sessionManager.assertCurrent(scope, generation);
    }

    const combined = combineAbortSignals([
      context.signal,

      scope ? sessionManager.getSignal() : null,
    ]);

    try {
      combined.signal.throwIfAborted();

      const result = await queryFn({
        ...context,

        signal: combined.signal,

        scope,

        sessionGeneration: generation,
      });

      combined.signal.throwIfAborted();

      if (scope) {
        sessionManager.assertCurrent(scope, generation);
      }

      const validatedResult = validate(result);

      return validateQueryData(validatedResult);
    } finally {
      combined.dispose();
    }
  };
}

/* =========================================================
   MUTATION FUNCTION WRAPPER
========================================================= */

export function createSafeMutationFunction({
  mutationFn,
  scope,
  sessionManager = querySessionManager,
  validate = validateQueryData,
}) {
  validateQueryScope(scope);

  assert(
    typeof mutationFn === 'function',
    QUERY_ERROR_CODES.INVALID_DATA,
    'A mutation function is required.',
  );

  return async function safeMutationFunction(variables) {
    const generation = sessionManager.getGeneration();

    sessionManager.assertCurrent(scope, generation);

    const signal = sessionManager.getSignal();

    signal.throwIfAborted();

    const result = await mutationFn(variables, {
      scope,

      signal,

      sessionGeneration: generation,
    });

    signal.throwIfAborted();

    sessionManager.assertCurrent(scope, generation);

    return validateQueryData(validate(result));
  };
}

/* =========================================================
   QUERY ERROR HANDLER
========================================================= */

export function createQueryErrorHandler({
  onError = null,
  onUnauthorized = null,
  sessionManager = querySessionManager,
} = {}) {
  let notifiedSessionId = null;

  function invoke(callback, ...argumentsList) {
    if (typeof callback !== 'function') {
      return;
    }

    try {
      Promise.resolve(callback(...argumentsList)).catch(() => {
        // The application error service owns reporting.
      });
    } catch {
      // Error handlers must not break query processing.
    }
  }

  return function handleError(error, metadata = {}) {
    if (isQueryCancellation(error)) {
      return;
    }

    const normalizedError = normalizeQueryError(error);

    const scope = metadata.scope ?? null;

    if (scope && !areQueryScopesEqual(scope, sessionManager.getScope())) {
      return;
    }

    if (normalizedError.status === 401 && scope && scope.sessionId !== notifiedSessionId) {
      notifiedSessionId = scope.sessionId;

      invoke(onUnauthorized, normalizedError, scope);
    }

    if (metadata.silent !== true) {
      invoke(onError, normalizedError, metadata);
    }
  };
}

/* =========================================================
   QUERY CLIENT DEFAULT OPTIONS
========================================================= */

export const QUERY_DEFAULT_OPTIONS = Object.freeze({
  queries: Object.freeze({
    staleTime: defaultQueryOptions.staleTime,

    gcTime: defaultQueryOptions.gcTime,

    retry: shouldRetryQuery,

    retryDelay: getQueryRetryDelay,

    refetchOnWindowFocus: defaultQueryOptions.refetchOnWindowFocus,

    refetchOnReconnect: defaultQueryOptions.refetchOnReconnect,

    refetchOnMount: defaultQueryOptions.refetchOnMount,

    networkMode: defaultQueryOptions.networkMode,

    structuralSharing: defaultQueryOptions.structuralSharing,

    throwOnError: false,

    refetchInterval: false,

    refetchIntervalInBackground: false,
  }),

  mutations: Object.freeze({
    retry: shouldRetryMutation,

    networkMode: defaultMutationOptions.networkMode,

    throwOnError: false,

    gcTime: 5 * QUERY_TIME.MINUTE,
  }),
});

/* =========================================================
   QUERY CLIENT FACTORY
========================================================= */

export function createQueryClient({
  onError = null,
  onUnauthorized = null,
  sessionManager = querySessionManager,
  defaultOptions = {},
} = {}) {
  const handleError = createQueryErrorHandler({
    onError,
    onUnauthorized,
    sessionManager,
  });

  const queryCache = new QueryCache({
    onError(error, query) {
      const scope = isPrivateQueryKey(query.queryKey) ? getQueryKeyScope(query.queryKey) : null;

      handleError(error, {
        source: 'query',

        scope,

        silent: query.meta?.silent === true,
      });
    },
  });

  const mutationCache = new MutationCache({
    onError(error, _variables, _context, mutation) {
      const mutationKey = mutation.options.mutationKey;

      const scope = isPrivateQueryKey(mutationKey) ? getQueryKeyScope(mutationKey) : null;

      handleError(error, {
        source: 'mutation',

        scope,

        silent: mutation.meta?.silent === true,
      });
    },
  });

  const client = new QueryClient({
    queryCache,

    mutationCache,

    defaultOptions: {
      queries: {
        ...QUERY_DEFAULT_OPTIONS.queries,

        ...defaultOptions.queries,
      },

      mutations: {
        ...QUERY_DEFAULT_OPTIONS.mutations,

        ...defaultOptions.mutations,
      },
    },
  });

  registerDefaultCacheProfiles(client);

  return client;
}

/* =========================================================
   DEFAULT CACHE PROFILE REGISTRATION
========================================================= */

export function registerDefaultCacheProfiles(client) {
  client.setQueryDefaults(
    PUBLIC_QUERY_ROOT_KEY,

    QUERY_CACHE_PROFILES.MASTER_DATA,
  );

  client.setQueryDefaults(
    PRIVATE_QUERY_ROOT_KEY,

    QUERY_CACHE_PROFILES.DEFAULT,
  );

  return client;
}

export function registerScopedCacheProfiles(client, scope) {
  validateQueryScope(scope);

  const profiles = [
    [authQueryKeys.all(scope), QUERY_CACHE_PROFILES.SESSION],

    [dashboardQueryKeys.all(scope), QUERY_CACHE_PROFILES.DASHBOARD],

    [projectQueryKeys.all(scope), QUERY_CACHE_PROFILES.PROJECT_LIST],

    [projectQueryKeys.details(scope), QUERY_CACHE_PROFILES.PROJECT_DETAILS],

    [revisionQueryKeys.all(scope), QUERY_CACHE_PROFILES.REVISION],

    [materialQueryKeys.all(scope), QUERY_CACHE_PROFILES.MASTER_DATA],

    [gemstoneQueryKeys.all(scope), QUERY_CACHE_PROFILES.MASTER_DATA],

    [templateQueryKeys.all(scope), QUERY_CACHE_PROFILES.TEMPLATES],

    [componentQueryKeys.all(scope), QUERY_CACHE_PROFILES.MASTER_DATA],

    [settingBuilderQueryKeys.all(scope), QUERY_CACHE_PROFILES.MASTER_DATA],

    [manufacturingQueryKeys.all(scope), QUERY_CACHE_PROFILES.MANUFACTURING],

    [validationQueryKeys.all(scope), QUERY_CACHE_PROFILES.VALIDATION],

    [reportQueryKeys.all(scope), QUERY_CACHE_PROFILES.REPORTS],

    [notificationQueryKeys.all(scope), QUERY_CACHE_PROFILES.NOTIFICATIONS],

    [settingsQueryKeys.all(scope), QUERY_CACHE_PROFILES.USER_SETTINGS],

    [systemQueryKeys.all(scope), QUERY_CACHE_PROFILES.SYSTEM],
  ];

  profiles.forEach(([key, profile]) => {
    client.setQueryDefaults(key, profile);
  });

  return client;
}

/* =========================================================
   CENTRALIZED QUERY CLIENT
========================================================= */

export const queryClient = createQueryClient();

/* =========================================================
   QUERY OPTIONS FACTORY
========================================================= */

export function createQueryOptions({
  queryKey,
  queryFn,
  scope = null,
  profile = QUERY_CACHE_PROFILES.DEFAULT,
  enabled = true,
  validate = validateQueryData,
  sessionManager = querySessionManager,
  meta = {},
  ...options
}) {
  validateQueryKey(queryKey);

  if (scope) {
    validateQueryScope(scope);

    assert(
      belongsToQueryScope(queryKey, scope),
      QUERY_ERROR_CODES.INVALID_SCOPE,
      'Private query key scope mismatch.',
    );
  } else {
    assert(
      isPublicQueryKey(queryKey),
      QUERY_ERROR_CODES.INVALID_SCOPE,
      'A private query requires an authenticated scope.',
    );
  }

  return queryOptions({
    ...profile,

    ...options,

    queryKey,

    enabled:
      Boolean(enabled) && (scope === null || areQueryScopesEqual(sessionManager.getScope(), scope)),

    queryFn: createSafeQueryFunction({
      queryFn,
      scope,
      sessionManager,
      validate,
    }),

    meta: {
      ...meta,

      private: scope !== null,

      persist: false,

      containsNativeGeometry: false,
    },
  });
}

/* =========================================================
   PAGINATED QUERY OPTIONS
========================================================= */

export function createPaginatedQueryOptions({
  queryKey,
  queryFn,
  scope,
  profile = QUERY_CACHE_PROFILES.DEFAULT,
  ...options
}) {
  return createQueryOptions({
    ...options,

    queryKey,

    queryFn,

    scope,

    profile,

    placeholderData(previousData, previousQuery) {
      // Do not display another session's previous data.

      if (previousQuery && belongsToQueryScope(previousQuery.queryKey, scope)) {
        return keepPreviousData(previousData);
      }

      return undefined;
    },
  });
}

/* =========================================================
   INFINITE QUERY OPTIONS
========================================================= */

export function createInfiniteQueryOptions({
  queryKey,
  queryFn,
  scope,
  initialPageParam = 1,
  maxPages = 10,
  profile = QUERY_CACHE_PROFILES.DEFAULT,
  sessionManager = querySessionManager,
  enabled = true,
  ...options
}) {
  validateQueryScope(scope);

  validateQueryKey(queryKey);

  assert(
    belongsToQueryScope(queryKey, scope),
    QUERY_ERROR_CODES.INVALID_SCOPE,
    'Infinite query scope mismatch.',
  );

  assert(
    Number.isSafeInteger(maxPages) && maxPages >= 1 && maxPages <= 50,
    QUERY_ERROR_CODES.INVALID_PAGINATION,
    'Invalid infinite query page limit.',
  );

  return infiniteQueryOptions({
    ...profile,

    ...options,

    queryKey,

    initialPageParam,

    maxPages,

    enabled: Boolean(enabled) && areQueryScopesEqual(sessionManager.getScope(), scope),

    queryFn: createSafeQueryFunction({
      queryFn,
      scope,
      sessionManager,
    }),

    getNextPageParam,

    getPreviousPageParam,

    meta: {
      private: true,
      persist: false,
      containsNativeGeometry: false,
    },
  });
}

/* =========================================================
   PROJECT QUERY OPTIONS
========================================================= */

export function createProjectListQueryOptions({
  scope,
  parameters = {},
  fetchProjects,
  ...options
}) {
  const filters = createListParameters(parameters);

  return createPaginatedQueryOptions({
    ...options,

    scope,

    queryKey: projectQueryKeys.list(scope, filters),

    profile: QUERY_CACHE_PROFILES.PROJECT_LIST,

    queryFn: ({ signal }) =>
      fetchProjects(filters, {
        signal,
        scope,
      }),
  });
}

export function createProjectDetailQueryOptions({ scope, projectId, fetchProject, ...options }) {
  return createQueryOptions({
    ...options,

    scope,

    queryKey: projectQueryKeys.detail(scope, projectId),

    profile: QUERY_CACHE_PROFILES.PROJECT_DETAILS,

    queryFn: ({ signal }) =>
      fetchProject(projectId, {
        signal,
        scope,
      }),
  });
}

/* =========================================================
   REVISION QUERY OPTIONS
========================================================= */

export function createRevisionListQueryOptions({
  scope,
  projectId,
  parameters = {},
  fetchRevisions,
  ...options
}) {
  const filters = createListParameters(parameters);

  return createPaginatedQueryOptions({
    ...options,

    scope,

    queryKey: revisionQueryKeys.list(scope, projectId, filters),

    profile: QUERY_CACHE_PROFILES.REVISION,

    queryFn: ({ signal }) =>
      fetchRevisions(projectId, filters, {
        signal,
        scope,
      }),
  });
}

export function createRevisionDetailQueryOptions({
  scope,
  projectId,
  revisionId,
  fetchRevision,
  approved = false,
  ...options
}) {
  return createQueryOptions({
    ...options,

    scope,

    queryKey: revisionQueryKeys.detail(scope, projectId, revisionId),

    profile: approved ? QUERY_CACHE_PROFILES.APPROVED_REVISION : QUERY_CACHE_PROFILES.REVISION,

    queryFn: ({ signal }) =>
      fetchRevision(projectId, revisionId, {
        signal,
        scope,
      }),
  });
}

/* =========================================================
   MATERIAL QUERY OPTIONS
========================================================= */

export function createMaterialListQueryOptions({
  scope,
  parameters = {},
  fetchMaterials,
  ...options
}) {
  const filters = createListParameters(parameters);

  return createPaginatedQueryOptions({
    ...options,

    scope,

    queryKey: materialQueryKeys.list(scope, filters),

    profile: QUERY_CACHE_PROFILES.MASTER_DATA,

    queryFn: ({ signal }) =>
      fetchMaterials(filters, {
        signal,
        scope,
      }),
  });
}

export function createMaterialDetailQueryOptions({ scope, materialId, fetchMaterial, ...options }) {
  return createQueryOptions({
    ...options,

    scope,

    queryKey: materialQueryKeys.detail(scope, materialId),

    profile: QUERY_CACHE_PROFILES.MASTER_DATA,

    queryFn: ({ signal }) =>
      fetchMaterial(materialId, {
        signal,
        scope,
      }),
  });
}

export function createMaterialPriceQueryOptions({
  scope,
  materialId,
  filters = {},
  fetchPrice,
  ...options
}) {
  const normalizedFilters = normalizeQueryFilters(filters);

  return createQueryOptions({
    ...options,

    scope,

    queryKey: materialQueryKeys.price(scope, materialId, normalizedFilters),

    profile: QUERY_CACHE_PROFILES.MATERIAL_PRICES,

    queryFn: ({ signal }) =>
      fetchPrice(materialId, normalizedFilters, {
        signal,
        scope,
      }),
  });
}

/* =========================================================
   GEMSTONE QUERY OPTIONS
========================================================= */

export function createGemstoneListQueryOptions({
  scope,
  parameters = {},
  fetchGemstones,
  ...options
}) {
  const filters = createListParameters(parameters);

  return createPaginatedQueryOptions({
    ...options,

    scope,

    queryKey: gemstoneQueryKeys.list(scope, filters),

    profile: QUERY_CACHE_PROFILES.MASTER_DATA,

    queryFn: ({ signal }) =>
      fetchGemstones(filters, {
        signal,
        scope,
      }),
  });
}

export function createGemstoneDetailQueryOptions({ scope, gemstoneId, fetchGemstone, ...options }) {
  return createQueryOptions({
    ...options,

    scope,

    queryKey: gemstoneQueryKeys.detail(scope, gemstoneId),

    profile: QUERY_CACHE_PROFILES.MASTER_DATA,

    queryFn: ({ signal }) =>
      fetchGemstone(gemstoneId, {
        signal,
        scope,
      }),
  });
}

export function createGemstonePriceQueryOptions({
  scope,
  gemstoneId,
  filters = {},
  fetchPrice,
  ...options
}) {
  const normalizedFilters = normalizeQueryFilters(filters);

  return createQueryOptions({
    ...options,

    scope,

    queryKey: gemstoneQueryKeys.price(scope, gemstoneId, normalizedFilters),

    profile: QUERY_CACHE_PROFILES.GEMSTONE_PRICES,

    queryFn: ({ signal }) =>
      fetchPrice(gemstoneId, normalizedFilters, {
        signal,
        scope,
      }),
  });
}

/* =========================================================
   SAFE CACHE READ AND WRITE
========================================================= */

function assertActiveKeyScope(queryKey, sessionManager) {
  validateQueryKey(queryKey);

  if (isPublicQueryKey(queryKey)) {
    return;
  }

  const scope = getQueryKeyScope(queryKey);

  assert(
    scope && areQueryScopesEqual(scope, sessionManager.getScope()),
    QUERY_ERROR_CODES.SESSION_CHANGED,
    'Cache access belongs to an inactive session.',
  );
}

export function getCachedQueryData(
  queryKey,
  { client = queryClient, sessionManager = querySessionManager } = {},
) {
  assertActiveKeyScope(queryKey, sessionManager);

  return client.getQueryData(queryKey);
}

export function setCachedQueryData(
  queryKey,
  updater,
  { client = queryClient, sessionManager = querySessionManager } = {},
) {
  assertActiveKeyScope(queryKey, sessionManager);

  return client.setQueryData(
    queryKey,

    (previousData) => {
      const nextData =
        typeof updater === 'function'
          ? updater(previousData === undefined ? undefined : structuredClone(previousData))
          : updater;

      if (nextData === undefined) {
        return undefined;
      }

      return structuredClone(validateQueryData(nextData));
    },
  );
}

export function removeCachedQuery(
  queryKey,
  { client = queryClient, sessionManager = querySessionManager } = {},
) {
  assertActiveKeyScope(queryKey, sessionManager);

  client.removeQueries({
    queryKey,
    exact: true,
  });
}

/* =========================================================
   REQUEST CANCELLATION
========================================================= */

export async function cancelQuery(
  queryKey,
  { client = queryClient, sessionManager = querySessionManager, exact = true } = {},
) {
  assertActiveKeyScope(queryKey, sessionManager);

  await client.cancelQueries(
    {
      queryKey,
      exact,
    },
    {
      revert: true,
      silent: true,
    },
  );
}

export async function cancelScopedQueries(scope, client = queryClient) {
  validateQueryScope(scope);

  await client.cancelQueries(
    {
      queryKey: createPrivateQueryKey(scope),
    },
    {
      revert: true,
      silent: true,
    },
  );
}

/* =========================================================
   TARGETED CACHE INVALIDATION
========================================================= */

export async function invalidateQueryKeys(
  keys,
  {
    client = queryClient,
    sessionManager = querySessionManager,
    refetchType = 'active',
    exact = false,
  } = {},
) {
  assert(
    ['active', 'inactive', 'all', 'none'].includes(refetchType),
    QUERY_ERROR_CODES.INVALID_KEY,
    'Invalid query refetch type.',
  );

  const uniqueKeys = [...new Map(keys.map((key) => [JSON.stringify(key), key])).values()];

  uniqueKeys.forEach((key) => {
    assertActiveKeyScope(key, sessionManager);
  });

  await Promise.all(
    uniqueKeys.map((queryKey) =>
      client.invalidateQueries(
        {
          queryKey,
          exact,
          refetchType,
        },
        {
          cancelRefetch: true,
        },
      ),
    ),
  );
}

export async function invalidateProjectQueries({
  scope,
  projectId = null,
  client = queryClient,
  sessionManager = querySessionManager,
  refetchType = 'active',
}) {
  const keys = [projectQueryKeys.all(scope), dashboardQueryKeys.all(scope)];

  if (projectId) {
    keys.push(
      revisionQueryKeys.project(scope, projectId),

      workspaceQueryKeys.project(scope, projectId),
    );
  }

  return invalidateQueryKeys(keys, {
    client,
    sessionManager,
    refetchType,
  });
}

export async function invalidateRevisionQueries({
  scope,
  projectId,
  revisionId = null,
  client = queryClient,
  sessionManager = querySessionManager,
  refetchType = 'active',
}) {
  const keys = [
    revisionQueryKeys.project(scope, projectId),

    projectQueryKeys.detail(scope, projectId),

    projectQueryKeys.lists(scope),

    dashboardQueryKeys.all(scope),
  ];

  if (revisionId) {
    keys.push(
      workspaceQueryKeys.metadata(scope, projectId, revisionId),

      validationQueryKeys.revision(scope, projectId, revisionId),
    );
  }

  return invalidateQueryKeys(keys, {
    client,
    sessionManager,
    refetchType,
  });
}

export async function invalidateMaterialQueries({
  scope,
  client = queryClient,
  sessionManager = querySessionManager,
  refetchType = 'active',
}) {
  return invalidateQueryKeys(
    [materialQueryKeys.all(scope), weightQueryKeys.all(scope), costingQueryKeys.all(scope)],
    {
      client,
      sessionManager,
      refetchType,
    },
  );
}

export async function invalidateGemstoneQueries({
  scope,
  client = queryClient,
  sessionManager = querySessionManager,
  refetchType = 'active',
}) {
  return invalidateQueryKeys(
    [gemstoneQueryKeys.all(scope), costingQueryKeys.all(scope), weightQueryKeys.all(scope)],
    {
      client,
      sessionManager,
      refetchType,
    },
  );
}

export async function invalidateManufacturingQueries({
  scope,
  client = queryClient,
  sessionManager = querySessionManager,
  refetchType = 'active',
}) {
  return invalidateQueryKeys(
    [
      manufacturingQueryKeys.all(scope),

      validationQueryKeys.all(scope),

      approvalQueryKeys.all(scope),

      exportQueryKeys.all(scope),
    ],
    {
      client,
      sessionManager,
      refetchType,
    },
  );
}

/* =========================================================
   PAGINATED CACHE UPDATE HELPERS
========================================================= */

export function updateEntityInCollection(data, entityId, updater) {
  if (data === undefined || data === null) {
    return data;
  }

  validateQueryIdentifier(entityId);

  const updateItems = (items) =>
    items.map((item) => (item.id === entityId ? updater(structuredClone(item)) : item));

  if (Array.isArray(data)) {
    return updateItems(data);
  }

  if (Array.isArray(data.pages)) {
    return {
      ...data,

      pages: data.pages.map((page) => updateEntityInCollection(page, entityId, updater)),
    };
  }

  if (Array.isArray(data.items)) {
    return {
      ...data,

      items: updateItems(data.items),
    };
  }

  if (data.id === entityId) {
    return updater(structuredClone(data));
  }

  return data;
}

export function removeEntityFromCollection(data, entityId) {
  if (data === undefined || data === null) {
    return data;
  }

  validateQueryIdentifier(entityId);

  if (Array.isArray(data)) {
    return data.filter((item) => item.id !== entityId);
  }

  if (Array.isArray(data.pages)) {
    const containsEntity = data.pages.some((page) =>
      page.items?.some((item) => item.id === entityId),
    );

    return {
      ...data,

      pages: data.pages.map((page) => {
        const items = (page.items ?? []).filter((item) => item.id !== entityId);

        if (!page.pagination || !containsEntity) {
          return {
            ...page,
            items,
          };
        }

        const totalItems = Math.max(0, page.pagination.totalItems - 1);

        const totalPages = Math.ceil(totalItems / page.pagination.pageSize);

        return {
          ...page,

          items,

          pagination: {
            ...page.pagination,

            totalItems,

            totalPages,

            hasNextPage: page.pagination.page < totalPages,
          },
        };
      }),
    };
  }

  if (Array.isArray(data.items)) {
    const items = data.items.filter((item) => item.id !== entityId);

    const removedCount = data.items.length - items.length;

    if (!data.pagination) {
      return {
        ...data,
        items,
      };
    }

    const totalItems = Math.max(0, data.pagination.totalItems - removedCount);

    const totalPages = Math.ceil(totalItems / data.pagination.pageSize);

    return {
      ...data,

      items,

      pagination: {
        ...data.pagination,

        totalItems,

        totalPages,

        hasNextPage: data.pagination.page < totalPages,
      },
    };
  }

  return data;
}

/* =========================================================
   OPTIMISTIC UPDATE TRANSACTIONS
========================================================= */

const optimisticTransactions = new WeakMap();

function getOptimisticRegistry(client) {
  if (!optimisticTransactions.has(client)) {
    optimisticTransactions.set(client, new Map());
  }

  return optimisticTransactions.get(client);
}

function createOptimisticKey(queryKey) {
  return JSON.stringify(queryKey);
}

function releaseOptimisticTransaction(client, transaction) {
  const registry = getOptimisticRegistry(client);

  transaction.entries.forEach(({ queryKey }) => {
    const key = createOptimisticKey(queryKey);

    if (registry.get(key) === transaction.id) {
      registry.delete(key);
    }
  });
}

export async function beginOptimisticUpdate({
  scope,
  updates,
  client = queryClient,
  sessionManager = querySessionManager,
}) {
  validateQueryScope(scope);

  const generation = sessionManager.getGeneration();

  sessionManager.assertCurrent(scope, generation);

  assert(
    Array.isArray(updates) && updates.length > 0,
    QUERY_ERROR_CODES.INVALID_DATA,
    'At least one optimistic update is required.',
  );

  const registry = getOptimisticRegistry(client);

  const transaction = {
    id: createSessionId(),

    scope,

    generation,

    entries: [],

    completed: false,
  };

  const seenKeys = new Set();

  for (const update of updates) {
    const { queryKey, updater } = update;

    assert(
      belongsToQueryScope(queryKey, scope) && typeof updater === 'function',
      QUERY_ERROR_CODES.INVALID_SCOPE,
      'Invalid optimistic update scope or updater.',
    );

    const key = createOptimisticKey(queryKey);

    assert(
      !seenKeys.has(key) && !registry.has(key),
      QUERY_ERROR_CODES.CONFLICT,
      'An optimistic update is already active for this query.',
    );

    seenKeys.add(key);
  }

  // Reserve every key before awaiting cancellation.

  updates.forEach(({ queryKey }) => {
    registry.set(createOptimisticKey(queryKey), transaction.id);

    transaction.entries.push({
      queryKey,

      previousData: undefined,

      optimisticData: undefined,

      applied: false,
    });
  });

  try {
    await Promise.all(
      updates.map(({ queryKey }) =>
        client.cancelQueries(
          {
            queryKey,
            exact: true,
          },
          {
            revert: true,
            silent: true,
          },
        ),
      ),
    );

    sessionManager.assertCurrent(scope, generation);

    updates.forEach((update, index) => {
      const entry = transaction.entries[index];

      const previousData = client.getQueryData(update.queryKey);

      entry.previousData = previousData;

      const nextData = update.updater(
        previousData === undefined ? undefined : structuredClone(previousData),
      );

      if (nextData === undefined) {
        return;
      }

      entry.optimisticData = client.setQueryData(
        update.queryKey,

        structuredClone(validateQueryData(nextData)),
      );

      entry.applied = true;
    });

    return transaction;
  } catch (error) {
    rollbackOptimisticUpdate({
      transaction,
      client,
      sessionManager,
    });

    throw error;
  }
}

export function rollbackOptimisticUpdate({
  transaction,
  client = queryClient,
  sessionManager = querySessionManager,
}) {
  if (!transaction || transaction.completed) {
    return false;
  }

  try {
    if (!sessionManager.isCurrent(transaction.scope, transaction.generation)) {
      return false;
    }

    transaction.entries
      .slice()
      .reverse()
      .forEach((entry) => {
        if (!entry.applied) {
          return;
        }

        const currentData = client.getQueryData(entry.queryKey);

        // Never overwrite a newer cache result.

        if (currentData !== entry.optimisticData) {
          return;
        }

        if (entry.previousData === undefined) {
          client.removeQueries({
            queryKey: entry.queryKey,
            exact: true,
          });

          return;
        }

        client.setQueryData(entry.queryKey, entry.previousData);
      });

    return true;
  } finally {
    transaction.completed = true;

    releaseOptimisticTransaction(client, transaction);
  }
}

export function commitOptimisticUpdate({ transaction, client = queryClient }) {
  if (!transaction || transaction.completed) {
    return false;
  }

  transaction.completed = true;

  releaseOptimisticTransaction(client, transaction);

  return true;
}

/* =========================================================
   CENTRALIZED MUTATION OPTIONS
========================================================= */

export function createMutationOptions({
  scope,
  mutationKey,
  mutationFn,
  client = queryClient,
  sessionManager = querySessionManager,
  optimisticUpdates = null,
  invalidateKeys = [],
  onSuccess = null,
  onError = null,
  onSettled = null,
  meta = {},
  ...options
}) {
  validateQueryScope(scope);

  assert(
    belongsToQueryScope(mutationKey, scope),
    QUERY_ERROR_CODES.INVALID_SCOPE,
    'Mutation key scope mismatch.',
  );

  return {
    ...options,

    mutationKey,

    retry: false,

    mutationFn: createSafeMutationFunction({
      mutationFn,
      scope,
      sessionManager,
    }),

    meta: {
      ...meta,

      private: true,

      persist: false,
    },

    async onMutate(variables) {
      const generation = sessionManager.getGeneration();

      sessionManager.assertCurrent(scope, generation);

      const updates =
        typeof optimisticUpdates === 'function' ? optimisticUpdates(variables) : optimisticUpdates;

      const transaction =
        Array.isArray(updates) && updates.length > 0
          ? await beginOptimisticUpdate({
              scope,
              updates,
              client,
              sessionManager,
            })
          : null;

      return {
        scope,
        generation,
        transaction,
      };
    },

    async onSuccess(data, variables, context) {
      commitOptimisticUpdate({
        transaction: context?.transaction,

        client,
      });

      if (!context || !sessionManager.isCurrent(scope, context.generation)) {
        return;
      }

      if (typeof onSuccess === 'function') {
        await onSuccess(data, variables, context);
      }
    },

    async onError(error, variables, context) {
      rollbackOptimisticUpdate({
        transaction: context?.transaction,

        client,

        sessionManager,
      });

      if (!context || !sessionManager.isCurrent(scope, context.generation)) {
        return;
      }

      if (!isQueryCancellation(error) && typeof onError === 'function') {
        await onError(normalizeQueryError(error), variables, context);
      }
    },

    async onSettled(data, error, variables, context) {
      if (!context || !sessionManager.isCurrent(scope, context.generation)) {
        return;
      }

      const keys =
        typeof invalidateKeys === 'function'
          ? invalidateKeys(data, error, variables)
          : invalidateKeys;

      if (Array.isArray(keys) && keys.length > 0) {
        await invalidateQueryKeys(keys, {
          client,
          sessionManager,
        });
      }

      if (sessionManager.isCurrent(scope, context.generation) && typeof onSettled === 'function') {
        await onSettled(data, error, variables, context);
      }
    },
  };
}

/* =========================================================
   MUTATION KEY FACTORIES
========================================================= */

export const mutationKeys = Object.freeze({
  projectCreate(scope) {
    return createPrivateQueryKey(scope, 'mutation', QUERY_MODULES.PROJECTS, 'create');
  },

  projectUpdate(scope, projectId) {
    return createPrivateQueryKey(
      scope,
      'mutation',
      QUERY_MODULES.PROJECTS,
      'update',
      validateQueryIdentifier(projectId),
    );
  },

  projectDelete(scope, projectId) {
    return createPrivateQueryKey(
      scope,
      'mutation',
      QUERY_MODULES.PROJECTS,
      'delete',
      validateQueryIdentifier(projectId),
    );
  },

  revisionSave(scope, projectId, revisionId) {
    return createPrivateQueryKey(
      scope,
      'mutation',
      QUERY_MODULES.REVISIONS,
      'save',
      validateQueryIdentifier(projectId),
      validateQueryIdentifier(revisionId),
    );
  },

  materialUpdate(scope, materialId) {
    return createPrivateQueryKey(
      scope,
      'mutation',
      QUERY_MODULES.MATERIALS,
      'update',
      validateQueryIdentifier(materialId),
    );
  },

  gemstoneUpdate(scope, gemstoneId) {
    return createPrivateQueryKey(
      scope,
      'mutation',
      QUERY_MODULES.GEMSTONES,
      'update',
      validateQueryIdentifier(gemstoneId),
    );
  },

  moduleAction(scope, moduleName, action, entityId = null) {
    return createPrivateQueryKey(
      scope,
      'mutation',
      validateQueryIdentifier(moduleName),
      validateQueryIdentifier(action),
      entityId === null ? null : validateQueryIdentifier(entityId),
    );
  },
});

/* =========================================================
   PROJECT OPTIMISTIC UPDATE OPTIONS
========================================================= */

export function createProjectUpdateMutationOptions({
  scope,
  projectId,
  updateProject,
  client = queryClient,
  sessionManager = querySessionManager,
  ...options
}) {
  const detailKey = projectQueryKeys.detail(scope, projectId);

  return createMutationOptions({
    ...options,

    scope,

    client,

    sessionManager,

    mutationKey: mutationKeys.projectUpdate(scope, projectId),

    mutationFn: (variables, context) => updateProject(projectId, variables, context),

    optimisticUpdates(variables) {
      /*
       * Only non-lifecycle metadata is updated
       * optimistically. Approval, permissions,
       * checksums and revision status are server-owned.
       */

      const patch = {};

      if (typeof variables.name === 'string') {
        patch.name = variables.name;
      }

      if (typeof variables.description === 'string') {
        patch.description = variables.description;
      }

      if (Object.keys(patch).length === 0) {
        return [];
      }

      return [
        {
          queryKey: detailKey,

          updater(previousData) {
            if (!previousData) {
              return undefined;
            }

            return {
              ...previousData,
              ...patch,
            };
          },
        },
      ];
    },

    invalidateKeys: [projectQueryKeys.all(scope), dashboardQueryKeys.all(scope)],
  });
}

/* =========================================================
   PREFETCHING
========================================================= */

export async function prefetchQuery(
  options,
  { client = queryClient, sessionManager = querySessionManager } = {},
) {
  assertActiveKeyScope(options.queryKey, sessionManager);

  await client.prefetchQuery(options);
}

export async function prefetchQueries(
  queries,
  { client = queryClient, sessionManager = querySessionManager, concurrency = 4 } = {},
) {
  assert(
    Number.isSafeInteger(concurrency) && concurrency >= 1 && concurrency <= 10,
    QUERY_ERROR_CODES.INVALID_DATA,
    'Invalid prefetch concurrency.',
  );

  for (let index = 0; index < queries.length; index += concurrency) {
    const batch = queries.slice(index, index + concurrency);

    await Promise.all(
      batch.map((options) =>
        prefetchQuery(options, {
          client,
          sessionManager,
        }),
      ),
    );
  }
}

export async function ensureCachedQueryData(
  options,
  { client = queryClient, sessionManager = querySessionManager, revalidateIfStale = true } = {},
) {
  assertActiveKeyScope(options.queryKey, sessionManager);

  const scope = getQueryKeyScope(options.queryKey);

  const generation = sessionManager.getGeneration();

  const data = await client.ensureQueryData({
    ...options,
    revalidateIfStale,
  });

  if (scope) {
    sessionManager.assertCurrent(scope, generation);
  }

  return validateQueryData(data);
}

export async function prefetchNextPage({
  currentPage,
  totalPages,
  createOptions,
  client = queryClient,
  sessionManager = querySessionManager,
}) {
  if (
    !Number.isSafeInteger(currentPage) ||
    !Number.isSafeInteger(totalPages) ||
    currentPage < 1 ||
    currentPage >= totalPages
  ) {
    return false;
  }

  await prefetchQuery(createOptions(currentPage + 1), {
    client,
    sessionManager,
  });

  return true;
}

export async function prefetchProjectWorkspace({
  scope,
  projectId,
  revisionId,
  fetchProject,
  fetchRevision,
  client = queryClient,
  sessionManager = querySessionManager,
}) {
  const queries = [
    createProjectDetailQueryOptions({
      scope,
      projectId,
      fetchProject,
      sessionManager,
    }),
  ];

  if (revisionId && fetchRevision) {
    queries.push(
      createRevisionDetailQueryOptions({
        scope,
        projectId,
        revisionId,
        fetchRevision,
        sessionManager,
      }),
    );
  }

  await prefetchQueries(queries, {
    client,
    sessionManager,
    concurrency: 2,
  });
}

/* =========================================================
   QUERY CACHE CLEANUP
========================================================= */

function removeScopedMutations(client, scope) {
  const mutationCache = client.getMutationCache();

  mutationCache.getAll().forEach((mutation) => {
    const mutationKey = mutation.options.mutationKey;

    if (isPrivateQueryKey(mutationKey) && belongsToQueryScope(mutationKey, scope)) {
      mutationCache.remove(mutation);
    }
  });
}

function clearScopedOptimisticTransactions(client, scope) {
  const registry = getOptimisticRegistry(client);

  for (const key of registry.keys()) {
    const queryKey = JSON.parse(key);

    if (belongsToQueryScope(queryKey, scope)) {
      registry.delete(key);
    }
  }
}

export async function clearScopedQueryCache({ scope, client = queryClient }) {
  validateQueryScope(scope);

  await cancelScopedQueries(scope, client);

  client.removeQueries({
    queryKey: createPrivateQueryKey(scope),
  });

  removeScopedMutations(client, scope);

  clearScopedOptimisticTransactions(client, scope);
}

export async function clearPrivateQueryCache({ client = queryClient } = {}) {
  await client.cancelQueries(
    {
      queryKey: PRIVATE_QUERY_ROOT_KEY,
    },
    {
      revert: true,
      silent: true,
    },
  );

  client.removeQueries({
    queryKey: PRIVATE_QUERY_ROOT_KEY,
  });

  const mutationCache = client.getMutationCache();

  mutationCache.getAll().forEach((mutation) => {
    if (isPrivateQueryKey(mutation.options.mutationKey)) {
      mutationCache.remove(mutation);
    }
  });

  getOptimisticRegistry(client).clear();
}

export async function clearAllQueryCache({
  client = queryClient,
  sessionManager = querySessionManager,
} = {}) {
  sessionManager.clearScope();

  await client.cancelQueries(
    {},
    {
      revert: true,
      silent: true,
    },
  );

  client.clear();

  getOptimisticRegistry(client).clear();
}

/* =========================================================
   SESSION ACTIVATION AND LOGOUT

   Session transitions are serialized to prevent an
   earlier logout from deleting a newer user's cache.
========================================================= */

const sessionTransitionQueues = new WeakMap();

function enqueueSessionTransition(sessionManager, callback) {
  const previous = sessionTransitionQueues.get(sessionManager) ?? Promise.resolve();

  const transition = previous.catch(() => {}).then(callback);

  sessionTransitionQueues.set(sessionManager, transition);

  return transition;
}

export function activateQuerySession({
  userId,
  organizationId = null,
  sessionId = createSessionId(),
  client = queryClient,
  sessionManager = querySessionManager,
  workspaceStore = useWorkspaceStore,
}) {
  const nextScope = createQueryScope({
    userId,
    organizationId,
    sessionId,
  });

  return enqueueSessionTransition(
    sessionManager,

    async () => {
      const previousScope = sessionManager.getScope();

      if (areQueryScopesEqual(previousScope, nextScope)) {
        return previousScope;
      }

      // Revoke the previous session immediately.

      sessionManager.clearScope();

      const workspace = workspaceStore?.getState?.();

      if (workspace?.workspaceId) {
        workspace.resetWorkspace();
      }

      await clearPrivateQueryCache({
        client,
      });

      const scope = sessionManager.setScope(nextScope);

      registerScopedCacheProfiles(client, scope);

      return scope;
    },
  );
}

export function deactivateQuerySession({
  expectedScope = null,
  client = queryClient,
  sessionManager = querySessionManager,
  workspaceStore = useWorkspaceStore,
  clearWorkspace = true,
  clearPublicCache = false,
} = {}) {
  return enqueueSessionTransition(
    sessionManager,

    async () => {
      const activeScope = sessionManager.getScope();

      if (expectedScope && !areQueryScopesEqual(expectedScope, activeScope)) {
        return false;
      }

      sessionManager.clearScope();

      if (clearWorkspace) {
        workspaceStore?.getState?.()?.resetWorkspace?.();
      }

      await clearPrivateQueryCache({
        client,
      });

      if (clearPublicCache) {
        await client.cancelQueries(
          {
            queryKey: PUBLIC_QUERY_ROOT_KEY,
          },
          {
            revert: true,
            silent: true,
          },
        );

        client.removeQueries({
          queryKey: PUBLIC_QUERY_ROOT_KEY,
        });
      }

      return true;
    },
  );
}

/* =========================================================
   WORKSPACE CACHE INTEGRATION
========================================================= */

export function createWorkspaceQueryBridge({
  client = queryClient,
  sessionManager = querySessionManager,
  workspaceStore = useWorkspaceStore,
  onError = null,
} = {}) {
  let disposed = false;

  let pending = Promise.resolve();

  function scheduleInvalidation(scope, projectId, revisionId) {
    const generation = sessionManager.getGeneration();

    pending = pending
      .catch(() => {})
      .then(async () => {
        if (disposed || !sessionManager.isCurrent(scope, generation)) {
          return;
        }

        await invalidateRevisionQueries({
          scope,
          projectId,
          revisionId,
          client,
          sessionManager,
          refetchType: 'active',
        });
      })
      .catch((error) => {
        if (!disposed && typeof onError === 'function') {
          onError(normalizeQueryError(error));
        }
      });
  }

  const unsubscribe = workspaceStore.subscribe(
    (state) => ({
      workspaceId: state.workspaceId,

      generation: state.generation,

      projectId: state.project?.id ?? null,

      revisionId: state.revision?.id ?? null,

      revisionStatus: state.revision?.status ?? null,

      serverVersion: state.revision?.serverVersion ?? null,

      checksum: state.revision?.checksum ?? null,

      userId: state.access?.userId ?? null,

      organizationId: state.access?.organizationId ?? null,
    }),

    (current, previous) => {
      if (
        disposed ||
        !current.projectId ||
        current.workspaceId !== previous.workspaceId ||
        current.generation !== previous.generation
      ) {
        return;
      }

      const scope = sessionManager.getScope();

      if (
        !scope ||
        scope.userId !== current.userId ||
        scope.organizationId !== current.organizationId
      ) {
        return;
      }

      const authoritativeChange =
        current.serverVersion !== previous.serverVersion ||
        current.revisionId !== previous.revisionId ||
        current.revisionStatus !== previous.revisionStatus ||
        current.checksum !== previous.checksum;

      if (authoritativeChange) {
        scheduleInvalidation(scope, current.projectId, current.revisionId);
      }
    },

    {
      equalityFn(first, second) {
        return Object.keys(first).every((key) => first[key] === second[key]);
      },
    },
  );

  return {
    dispose() {
      disposed = true;

      unsubscribe();
    },

    flush() {
      return pending;
    },
  };
}

/* =========================================================
   QUERY CACHE DIAGNOSTICS
========================================================= */

export function getQueryCacheDiagnostics(client = queryClient) {
  const queries = client.getQueryCache().getAll();

  const mutations = client.getMutationCache().getAll();

  const diagnostics = {
    totalQueries: queries.length,

    activeQueries: 0,

    inactiveQueries: 0,

    fetchingQueries: 0,

    pausedQueries: 0,

    staleQueries: 0,

    successfulQueries: 0,

    failedQueries: 0,

    privateQueries: 0,

    publicQueries: 0,

    estimatedDataBytes: 0,

    invalidCacheEntries: 0,

    totalMutations: mutations.length,

    pendingMutations: mutations.filter((mutation) => mutation.state.status === 'pending').length,
  };

  queries.forEach((query) => {
    if (query.isActive()) {
      diagnostics.activeQueries += 1;
    } else {
      diagnostics.inactiveQueries += 1;
    }

    if (query.state.fetchStatus === FETCH_STATUS.FETCHING) {
      diagnostics.fetchingQueries += 1;
    }

    if (query.state.fetchStatus === FETCH_STATUS.PAUSED) {
      diagnostics.pausedQueries += 1;
    }

    if (query.isStale()) {
      diagnostics.staleQueries += 1;
    }

    if (query.state.status === QUERY_STATUS.SUCCESS) {
      diagnostics.successfulQueries += 1;
    }

    if (query.state.status === QUERY_STATUS.ERROR) {
      diagnostics.failedQueries += 1;
    }

    if (isPrivateQueryKey(query.queryKey)) {
      diagnostics.privateQueries += 1;
    }

    if (isPublicQueryKey(query.queryKey)) {
      diagnostics.publicQueries += 1;
    }

    if (query.state.data !== undefined) {
      try {
        validateQueryData(query.state.data);

        diagnostics.estimatedDataBytes += byteLength(query.state.data);
      } catch {
        diagnostics.invalidCacheEntries += 1;
      }
    }
  });

  return Object.freeze(diagnostics);
}

export function getQueryCacheEntryMetadata(
  queryKey,
  { client = queryClient, sessionManager = querySessionManager } = {},
) {
  assertActiveKeyScope(queryKey, sessionManager);

  const query = client.getQueryCache().find({
    queryKey,
    exact: true,
  });

  if (!query) {
    return null;
  }

  return Object.freeze({
    status: query.state.status,

    fetchStatus: query.state.fetchStatus,

    dataUpdatedAt: query.state.dataUpdatedAt,

    errorUpdatedAt: query.state.errorUpdatedAt,

    failureCount: query.state.fetchFailureCount,

    observerCount: query.getObserversCount(),

    invalidated: query.state.isInvalidated,

    active: query.isActive(),

    stale: query.isStale(),
  });
}

/* =========================================================
   REACT QUERY DEVTOOLS CONFIGURATION
========================================================= */

export const QUERY_DEVTOOLS_CONFIG = Object.freeze({
  enabled:
    appConfig.app.runtime.isDevelopment &&
    appConfig.query.devtools.enabled &&
    appConfig.devtools.reactQuery,

  initialIsOpen: appConfig.query.devtools.initialIsOpen,

  buttonPosition: appConfig.query.devtools.buttonPosition,

  position: 'bottom',

  productionEnabled: false,
});

export function getQueryDevtoolsProps() {
  return {
    initialIsOpen: QUERY_DEVTOOLS_CONFIG.initialIsOpen,

    buttonPosition: QUERY_DEVTOOLS_CONFIG.buttonPosition,

    position: QUERY_DEVTOOLS_CONFIG.position,
  };
}

export function shouldRenderQueryDevtools() {
  return QUERY_DEVTOOLS_CONFIG.enabled;
}

/* =========================================================
   REDUX SERVICE REGISTRATION
========================================================= */

export function createQueryClientService({
  client = queryClient,
  sessionManager = querySessionManager,
  workspaceStore = useWorkspaceStore,
} = {}) {
  return {
    async reset(context = {}) {
      context.signal?.throwIfAborted();

      const activeScope = sessionManager.getScope();

      if (context.userId && activeScope && context.userId !== activeScope.userId) {
        return false;
      }

      if (
        context.organizationId &&
        activeScope &&
        context.organizationId !== activeScope.organizationId
      ) {
        return false;
      }

      if (context.sessionId && activeScope && context.sessionId !== activeScope.sessionId) {
        return false;
      }

      return deactivateQuerySession({
        expectedScope: activeScope,

        client,

        sessionManager,

        workspaceStore,

        // Workspace cleanup is independently
        // registered with the Redux service registry.

        clearWorkspace: false,
      });
    },

    async clear(context = {}) {
      return this.reset(context);
    },

    async cancel(context = {}) {
      context.signal?.throwIfAborted();

      const scope = sessionManager.getScope();

      if (!scope) {
        return false;
      }

      if (context.userId && context.userId !== scope.userId) {
        return false;
      }

      if (context.sessionId && context.sessionId !== scope.sessionId) {
        return false;
      }

      await cancelScopedQueries(scope, client);

      return true;
    },

    getDiagnostics() {
      return getQueryCacheDiagnostics(client);
    },

    getClient() {
      return client;
    },
  };
}

export function registerQueryClientService(options = {}) {
  const serviceName =
    STORE_SERVICE_NAMES.QUERY_CLIENT ??
    STORE_SERVICE_NAMES.QUERY_CACHE ??
    STORE_SERVICE_NAMES.REACT_QUERY;

  assert(
    typeof serviceName === 'string' && serviceName.length > 0,
    QUERY_ERROR_CODES.INVALID_KEY,
    'The Redux query service name must be configured.',
  );

  return registerStoreService(
    serviceName,

    createQueryClientService(options),
  );
}

/* =========================================================
   ISOLATED TEST QUERY CLIENT
========================================================= */

export function createTestQueryClient({
  onError = null,
  onUnauthorized = null,
  defaultOptions = {},
} = {}) {
  const sessionManager = createQuerySessionManager();

  const client = createQueryClient({
    onError,

    onUnauthorized,

    sessionManager,

    defaultOptions: {
      queries: {
        ...defaultOptions.queries,

        retry: false,

        gcTime: Infinity,

        staleTime: 0,

        refetchOnWindowFocus: false,

        refetchOnReconnect: false,

        refetchOnMount: false,

        refetchInterval: false,

        networkMode: 'always',
      },

      mutations: {
        ...defaultOptions.mutations,

        retry: false,

        gcTime: Infinity,

        networkMode: 'always',
      },
    },
  });

  // Override prefix defaults registered by the factory.

  client.setQueryDefaults(PUBLIC_QUERY_ROOT_KEY, {
    staleTime: 0,
    gcTime: Infinity,
    retry: false,
  });

  client.setQueryDefaults(PRIVATE_QUERY_ROOT_KEY, {
    staleTime: 0,
    gcTime: Infinity,
    retry: false,
  });

  return {
    client,

    sessionManager,

    activateSession(scope) {
      sessionManager.clearScope();

      client.clear();

      getOptimisticRegistry(client).clear();

      return sessionManager.setScope(scope);
    },

    async dispose() {
      await clearAllQueryCache({
        client,
        sessionManager,
      });
    },
  };
}

/* =========================================================
   CENTRALIZED QUERY CONFIGURATION
========================================================= */

export const queryClientConfig = Object.freeze({
  namespace: QUERY_NAMESPACE,

  schemaVersion: QUERY_SCHEMA_VERSION,

  scope: QUERY_SCOPE,

  modules: QUERY_MODULES,

  limits: QUERY_LIMITS,

  cacheProfiles: QUERY_CACHE_PROFILES,

  defaultOptions: QUERY_DEFAULT_OPTIONS,

  pagination: DEFAULT_PAGINATION,

  retryStatusCodes: QUERY_RETRY_STATUS_CODES,

  devtools: QUERY_DEVTOOLS_CONFIG,

  security: Object.freeze({
    namespaceByUser: true,

    namespaceByOrganization: true,

    namespaceBySession: true,

    clearOnLogout: appConfig.query.clearOnLogout,

    clearOnUserChange: appConfig.query.clearOnUserChange,

    persistSensitiveQueries: false,

    persistQueryCache: false,

    persistAuthenticationTokens: false,

    cacheNativeKernelHandles: false,

    cacheLargeMeshBuffers: false,

    cacheAuthoritativeGeometry: false,

    cacheIsAuthorizationBoundary: false,
  }),
});

/* =========================================================
   DEFAULT EXPORT
========================================================= */

export default queryClient;

/* =========================================================
   IMPLEMENTATION AND INTEGRATION NOTES

   1. Selected cache durations:
      Project lists: 2 minutes.
      Project details: 5 minutes.
      Revisions: 5 minutes.
      Approved revision metadata: 1 hour.
      Material and gemstone master data: 15 minutes.
      Material and gemstone prices: 1 minute.

   2. Cache durations are freshness policies, not
      guarantees of current prices or valid approvals.

   3. All private queries must include user ID,
      organization ID and a unique session ID.

   4. The application authentication service must
      activate and deactivate the query session.

   5. Session transitions must use the serialized
      activation and deactivation functions.

   6. The API service must forward AbortSignal to
      Axios or fetch for actual request cancellation.

   7. Aborting a mutation does not guarantee that
      the server has cancelled or rolled back it.

   8. Mutations are not retried automatically.
      Server-side idempotency and optimistic
      concurrency remain necessary.

   9. Native OpenCascade handles, WebAssembly memory,
      B-rep files and mesh buffers must remain outside
      the React Query cache.

   10. Data guards reject unsupported binary objects
       and known sensitive fields. They cannot detect
       every possible encoded geometry or secret.

   11. API response DTOs must be explicitly validated
       and limited to permitted metadata.

   12. Editable feature graphs and workspace history
       remain in Zustand. Do not duplicate the live
       CAD document in React Query.

   13. Optimistic updates are limited to safe metadata.
       Approval, manufacturing validation, production
       exports and authoritative revision transitions
       require server confirmation.

   14. Optimistic collection removal does not refill
       pagination gaps. Refetch affected lists after
       successful mutations.

   15. Direct QueryClient methods can bypass the safe
       wrappers. Application modules must use the
       centralized query and mutation factories.

   16. Query cache persistence is intentionally absent.

   17. Cache profile registration retains small query
       default definitions for previous session keys
       during the QueryClient lifetime.

   18. Register registerQueryClientService() during
       application provider initialization.

   19. Initialize createWorkspaceQueryBridge() once
       during application startup and dispose it when
       the application provider is unmounted.

   20. Render ReactQueryDevtools conditionally in the
       upcoming AppProviders.jsx implementation.

   21. Redux and React Query session identifiers must
       refer to the same authentication session.
       User ID alone cannot distinguish repeated logins.

   22. The existing Redux service registry's exact
       query service name could not be verified.
       Explicit compatibility checks are included.

   23. No existing files have been modified.
       Local syntax, ESLint and runtime verification
       have not been executed.

   24. The test factory isolates its QueryClient and
       session manager. Tests must inject both into
       query factories and cache helper functions.
========================================================= */

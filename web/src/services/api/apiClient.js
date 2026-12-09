import axios, { AxiosHeaders } from 'axios';

import appConfig from '../../config/appConfig.js';

import { env } from '../../config/env.js';

import { ROLES } from '../../constants/roles.js';

import * as reduxStore from '../../store/index.js';

import {
  queryClient,
  querySessionManager,
  activateQuerySession,
  deactivateQuerySession,
  validateQueryData,
  normalizeQueryError,
  getRetryAfterMs,
  combineAbortSignals,
  createListParameters,
  createPaginatedResult,
  invalidateQueryKeys,
} from '../../config/queryClient.js';

import useWorkspaceStore from '../../workspaceStore/useWorkspaceStore.js';

/* =========================================================
   API CONSTANTS
========================================================= */

export const API_VERSION = 'v1';

export const API_HTTP_METHODS = Object.freeze({
  GET: 'GET',
  POST: 'POST',
  PUT: 'PUT',
  PATCH: 'PATCH',
  DELETE: 'DELETE',
  HEAD: 'HEAD',
  OPTIONS: 'OPTIONS',
});

export const API_HTTP_STATUS = Object.freeze({
  OK: 200,
  CREATED: 201,
  ACCEPTED: 202,
  NO_CONTENT: 204,
  NOT_MODIFIED: 304,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  METHOD_NOT_ALLOWED: 405,
  REQUEST_TIMEOUT: 408,
  CONFLICT: 409,
  PRECONDITION_FAILED: 412,
  PAYLOAD_TOO_LARGE: 413,
  UNSUPPORTED_MEDIA_TYPE: 415,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  BAD_GATEWAY: 502,
  SERVICE_UNAVAILABLE: 503,
  GATEWAY_TIMEOUT: 504,
});

export const API_ERROR_CODES = Object.freeze({
  DISABLED: 'API_DISABLED',
  INVALID_CONFIGURATION: 'API_INVALID_CONFIGURATION',
  INVALID_URL: 'API_INVALID_URL',
  INVALID_METHOD: 'API_INVALID_METHOD',
  INVALID_REQUEST: 'API_INVALID_REQUEST',
  INVALID_RESPONSE: 'API_INVALID_RESPONSE',
  INVALID_IDENTIFIER: 'API_INVALID_IDENTIFIER',
  INVALID_SESSION: 'API_INVALID_SESSION',
  SESSION_CHANGED: 'API_SESSION_CHANGED',
  SESSION_EXPIRED: 'API_SESSION_EXPIRED',
  UNAUTHORIZED: 'API_UNAUTHORIZED',
  FORBIDDEN: 'API_FORBIDDEN',
  NOT_FOUND: 'API_NOT_FOUND',
  CONFLICT: 'API_CONFLICT',
  PRECONDITION_FAILED: 'API_PRECONDITION_FAILED',
  VALIDATION_ERROR: 'API_VALIDATION_ERROR',
  NETWORK_ERROR: 'API_NETWORK_ERROR',
  TIMEOUT: 'API_TIMEOUT',
  CANCELLED: 'API_CANCELLED',
  RATE_LIMITED: 'API_RATE_LIMITED',
  SERVER_ERROR: 'API_SERVER_ERROR',
  CSRF_REQUIRED: 'API_CSRF_REQUIRED',
  INVALID_CSRF_TOKEN: 'API_INVALID_CSRF_TOKEN',
  INVALID_FILE: 'API_INVALID_FILE',
  FILE_TOO_LARGE: 'API_FILE_TOO_LARGE',
  UNSUPPORTED_FILE_FORMAT: 'API_UNSUPPORTED_FILE_FORMAT',
  INVALID_ETAG: 'API_INVALID_ETAG',
  INVALID_IDEMPOTENCY_KEY: 'API_INVALID_IDEMPOTENCY_KEY',
  DOWNLOAD_FAILED: 'API_DOWNLOAD_FAILED',
  UNKNOWN_ERROR: 'API_UNKNOWN_ERROR',
});

export const API_REQUEST_STATUS = Object.freeze({
  PENDING: 'pending',
  RUNNING: 'running',
  RETRYING: 'retrying',
  SUCCESS: 'success',
  FAILED: 'failed',
  CANCELLED: 'cancelled',
});

export const API_RESPONSE_TYPES = Object.freeze({
  JSON: 'json',
  TEXT: 'text',
  BLOB: 'blob',
  ARRAY_BUFFER: 'arraybuffer',
});

export const API_HEADERS = Object.freeze({
  ACCEPT: 'Accept',
  CONTENT_TYPE: 'Content-Type',
  AUTHORIZATION: 'Authorization',
  REQUEST_ID: 'X-Request-ID',
  CSRF_TOKEN: 'X-CSRF-Token',
  IDEMPOTENCY_KEY: 'Idempotency-Key',
  IF_MATCH: 'If-Match',
  IF_NONE_MATCH: 'If-None-Match',
  ETAG: 'ETag',
  RETRY_AFTER: 'Retry-After',
  CONTENT_DISPOSITION: 'Content-Disposition',
  CONTENT_LENGTH: 'Content-Length',
});

export const API_CONTENT_TYPES = Object.freeze({
  JSON: 'application/json',
  FORM_DATA: 'multipart/form-data',
  OCTET_STREAM: 'application/octet-stream',
  TEXT: 'text/plain',
  PDF: 'application/pdf',
});

export const API_SAFE_METHODS = Object.freeze([
  API_HTTP_METHODS.GET,
  API_HTTP_METHODS.HEAD,
  API_HTTP_METHODS.OPTIONS,
]);

export const API_MUTATION_METHODS = Object.freeze([
  API_HTTP_METHODS.POST,
  API_HTTP_METHODS.PUT,
  API_HTTP_METHODS.PATCH,
  API_HTTP_METHODS.DELETE,
]);

export const API_RETRY_STATUS_CODES = Object.freeze([...appConfig.api.retry.statusCodes]);

export const API_LIMITS = Object.freeze({
  MAX_URL_LENGTH: 4096,
  MAX_IDENTIFIER_LENGTH: 128,
  MAX_FILENAME_LENGTH: 180,
  MAX_HEADER_LENGTH: 4096,
  MAX_CSRF_TOKEN_LENGTH: 4096,
  MAX_IDEMPOTENCY_KEY_LENGTH: 128,
  MAX_PENDING_REQUESTS: 100,
  MAX_DEDUPLICATED_REQUESTS: 100,
  MAX_RETRY_COUNT: 3,
  MAX_RETRY_DELAY_MS: 30000,
  MAX_TIMEOUT_MS: 600000,
  MAX_METADATA_BYTES: 4 * 1024 * 1024,
  MAX_UPLOAD_BYTES: appConfig.import.maximumFileSizeBytes,
  MAX_DOWNLOAD_BYTES: appConfig.export.maximumFileSizeBytes,
});

/* =========================================================
   API ENDPOINTS

   Endpoint contracts must be implemented by the backend.
========================================================= */

export const API_ENDPOINTS = Object.freeze({
  HEALTH: '/health',

  AUTH: Object.freeze({
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    SESSION: '/auth/session',
    PROFILE: '/auth/profile',
    CSRF: '/auth/csrf',
    REFRESH: '/auth/refresh',
    REGISTER: '/auth/register',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
    CHANGE_PASSWORD: '/auth/change-password',
  }),

  DASHBOARD: Object.freeze({
    ROOT: '/dashboard',
    OVERVIEW: '/dashboard/overview',
    STATISTICS: '/dashboard/statistics',
    ACTIVITY: '/dashboard/activity',
  }),

  PROJECTS: '/projects',

  REVISIONS: '/revisions',

  MATERIALS: '/materials',

  GEMSTONES: '/gemstones',

  SETTINGS_BUILDER: '/settings-builder',

  COMPONENTS: '/components',

  TEMPLATES: '/templates',

  MANUFACTURING: '/manufacturing',

  VALIDATION: '/validation',

  APPROVALS: '/approvals',

  WEIGHT: '/weight',

  COSTING: '/costing',

  RENDERING: '/rendering',

  IMPORTS: '/imports',

  EXPORTS: '/exports',

  REPORTS: '/reports',

  USERS: '/users',

  ROLES: '/roles',

  NOTIFICATIONS: '/notifications',

  SETTINGS: '/settings',

  ADMINISTRATION: '/administration',

  SYSTEM: '/system',
});

/* =========================================================
   CENTRALIZED API CONFIGURATION
========================================================= */

export const API_CLIENT_CONFIG = Object.freeze({
  enabled: appConfig.api.enabled,

  baseURL: appConfig.api.baseURL,

  timeout: appConfig.api.timeout,

  withCredentials: appConfig.api.withCredentials,

  authenticationEnabled: appConfig.security.authentication.enabled,

  requireHTTPS: appConfig.security.transport.requireHTTPS,

  requireCSRF: appConfig.security.transport.requireCsrfProtectionForCookieAuth,

  csrfEndpoint: API_ENDPOINTS.AUTH.CSRF,

  csrfHeader: API_HEADERS.CSRF_TOKEN,

  retry: Object.freeze({
    count: Math.min(appConfig.api.retry.count, API_LIMITS.MAX_RETRY_COUNT),

    delayMs: appConfig.api.retry.delayMs,

    methods: Object.freeze([...appConfig.api.retry.methods]),

    statusCodes: API_RETRY_STATUS_CODES,

    respectRetryAfter: appConfig.api.retry.respectRetryAfter,
  }),

  pagination: Object.freeze({
    ...appConfig.api.pagination,
  }),

  deduplication: Object.freeze({
    enabled: true,
    methods: Object.freeze(['GET']),
    maximumEntries: API_LIMITS.MAX_DEDUPLICATED_REQUESTS,
  }),

  security: Object.freeze({
    allowAbsoluteRequestURLs: false,
    allowExternalRedirects: false,
    persistAuthenticationTokens: false,
    persistCsrfToken: false,
    exposeRawAxiosErrors: false,
    logRequestBody: false,
    logResponseBody: false,
    logAuthenticationHeaders: false,
    automaticTokenRefresh: false,
    frontendIsAuthorizationBoundary: false,
  }),

  development: env.DEV === true || appConfig.app.runtime.isDevelopment,

  production: env.PROD === true || appConfig.app.runtime.isProduction,
});

/* =========================================================
   API ERROR CLASS
========================================================= */

export class ApiError extends Error {
  constructor(
    code,
    message,
    {
      status = null,
      requestId = null,
      retryable = false,
      cancelled = false,
      retryAfterMs = null,
      fieldErrors = [],
    } = {},
  ) {
    super(message);

    this.name = 'ApiError';

    this.code = code;

    this.status = status;

    this.requestId = requestId;

    this.retryable = retryable;

    this.cancelled = cancelled;

    this.retryAfterMs = retryAfterMs;

    this.fieldErrors = fieldErrors;

    this.timestamp = Date.now();
  }

  toJSON() {
    return {
      name: this.name,
      code: this.code,
      message: this.message,
      status: this.status,
      requestId: this.requestId,
      retryable: this.retryable,
      cancelled: this.cancelled,
      retryAfterMs: this.retryAfterMs,
      fieldErrors: this.fieldErrors,
      timestamp: this.timestamp,
    };
  }
}

function assertApi(condition, code, message) {
  if (!condition) {
    throw new ApiError(code, message);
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

function createRequestId() {
  assertApi(
    typeof globalThis.crypto?.randomUUID === 'function',
    API_ERROR_CODES.INVALID_CONFIGURATION,
    'Secure request ID generation is unavailable.',
  );

  return globalThis.crypto.randomUUID();
}

export function isValidApiIdentifier(value) {
  return (
    typeof value === 'string' &&
    /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/.test(value) &&
    !['__proto__', 'constructor', 'prototype', '.', '..'].includes(value)
  );
}

export function validateApiIdentifier(value, label = 'Identifier') {
  assertApi(
    isValidApiIdentifier(value),
    API_ERROR_CODES.INVALID_IDENTIFIER,
    `${label} is invalid.`,
  );

  return value;
}

export function normalizeHttpMethod(method = 'GET') {
  assertApi(typeof method === 'string', API_ERROR_CODES.INVALID_METHOD, 'Invalid HTTP method.');

  const normalized = method.toUpperCase();

  assertApi(
    Object.values(API_HTTP_METHODS).includes(normalized),
    API_ERROR_CODES.INVALID_METHOD,
    'Unsupported HTTP method.',
  );

  return normalized;
}

export function isSafeHttpMethod(method) {
  return API_SAFE_METHODS.includes(normalizeHttpMethod(method));
}

export function isMutationHttpMethod(method) {
  return API_MUTATION_METHODS.includes(normalizeHttpMethod(method));
}

export function normalizeTimeout(timeout = API_CLIENT_CONFIG.timeout) {
  assertApi(
    Number.isSafeInteger(timeout) && timeout > 0 && timeout <= API_LIMITS.MAX_TIMEOUT_MS,
    API_ERROR_CODES.INVALID_CONFIGURATION,
    'Invalid request timeout.',
  );

  return timeout;
}

function cloneResult(value) {
  return value === undefined ? undefined : structuredClone(value);
}

function getHeader(headers, name) {
  return AxiosHeaders.from(headers ?? {}).get(name) ?? null;
}

/* =========================================================
   BASE URL VALIDATION
========================================================= */

export function validateApiBaseURL(
  baseURL,
  { requireHTTPS = API_CLIENT_CONFIG.requireHTTPS } = {},
) {
  assertApi(
    typeof baseURL === 'string' &&
      baseURL.length > 0 &&
      baseURL.length <= API_LIMITS.MAX_URL_LENGTH,
    API_ERROR_CODES.INVALID_URL,
    'Invalid API base URL.',
  );

  assertApi(
    !/[\s\\?#]/.test(baseURL),
    API_ERROR_CODES.INVALID_URL,
    'API base URL contains unsupported characters.',
  );

  if (baseURL.startsWith('/')) {
    assertApi(
      !baseURL.startsWith('//') &&
        !baseURL.includes('%') &&
        !baseURL.split('/').some((segment) => segment === '.' || segment === '..'),
      API_ERROR_CODES.INVALID_URL,
      'Invalid relative API base URL.',
    );

    return baseURL.replace(/\/+$/, '') || '/';
  }

  let parsed;

  try {
    parsed = new URL(baseURL);
  } catch {
    throw new ApiError(API_ERROR_CODES.INVALID_URL, 'API base URL is malformed.');
  }

  assertApi(
    ['http:', 'https:'].includes(parsed.protocol) &&
      !parsed.username &&
      !parsed.password &&
      !parsed.search &&
      !parsed.hash,
    API_ERROR_CODES.INVALID_URL,
    'API base URL is not permitted.',
  );

  assertApi(
    !requireHTTPS || parsed.protocol === 'https:',
    API_ERROR_CODES.INVALID_URL,
    'HTTPS is required for API requests.',
  );

  return parsed.href.replace(/\/+$/, '');
}

/* =========================================================
   REQUEST PATH VALIDATION
========================================================= */

export function normalizeApiPath(path) {
  assertApi(
    typeof path === 'string' && path.length > 0 && path.length <= API_LIMITS.MAX_URL_LENGTH,
    API_ERROR_CODES.INVALID_URL,
    'Invalid API request path.',
  );

  assertApi(
    !/[\s\\?#%]/.test(path) && !path.startsWith('//') && !/^[A-Za-z][A-Za-z0-9+.-]*:/.test(path),
    API_ERROR_CODES.INVALID_URL,
    'Absolute or unsafe request URLs are not permitted.',
  );

  const segments = path.split('/').filter(Boolean);

  segments.forEach((segment) => {
    validateApiIdentifier(segment, 'URL segment');
  });

  return `/${segments.join('/')}`;
}

export function buildApiPath(...segments) {
  return normalizeApiPath(segments.map((segment) => String(segment)).join('/'));
}

export function buildProjectApiPath(projectId, ...segments) {
  return buildApiPath(
    API_ENDPOINTS.PROJECTS,

    validateApiIdentifier(projectId, 'Project ID'),

    ...segments,
  );
}

export function buildRevisionApiPath(projectId, revisionId, ...segments) {
  return buildProjectApiPath(
    projectId,

    'revisions',

    validateApiIdentifier(revisionId, 'Revision ID'),

    ...segments,
  );
}

/* =========================================================
   REQUEST PARAMETER NORMALIZATION
========================================================= */

export function normalizeApiParams(params = {}) {
  assertApi(
    isPlainObject(params),
    API_ERROR_CODES.INVALID_REQUEST,
    'Request parameters must be a plain object.',
  );

  const normalized = {};

  for (const key of Object.keys(params).sort()) {
    assertApi(
      /^[A-Za-z][A-Za-z0-9._-]{0,79}$/.test(key) &&
        !['constructor', 'prototype', '__proto__'].includes(key),
      API_ERROR_CODES.INVALID_REQUEST,
      'Invalid request parameter name.',
    );

    const descriptor = Object.getOwnPropertyDescriptor(params, key);

    assertApi(
      descriptor && 'value' in descriptor,
      API_ERROR_CODES.INVALID_REQUEST,
      'Accessor parameters are not permitted.',
    );

    const value = descriptor.value;

    if (value === undefined || value === null) {
      continue;
    }

    const values = Array.isArray(value) ? value : [value];

    values.forEach((item) => {
      assertApi(
        typeof item === 'string' ||
          typeof item === 'boolean' ||
          (typeof item === 'number' && Number.isFinite(item)),
        API_ERROR_CODES.INVALID_REQUEST,
        'Unsupported request parameter value.',
      );

      assertApi(
        typeof item !== 'string' || item.length <= 2048,
        API_ERROR_CODES.INVALID_REQUEST,
        'Request parameter is too long.',
      );
    });

    normalized[key] = Array.isArray(value) ? [...values] : value;
  }

  assertApi(
    new TextEncoder().encode(JSON.stringify(normalized)).byteLength <= 16384,
    API_ERROR_CODES.INVALID_REQUEST,
    'Request parameters exceed the allowed size.',
  );

  return normalized;
}

export function serializeApiParams(params) {
  const normalized = normalizeApiParams(params);

  const searchParams = new URLSearchParams();

  Object.entries(normalized).forEach(([key, value]) => {
    const values = Array.isArray(value) ? value : [value];

    values.forEach((item) => {
      searchParams.append(key, String(item));
    });
  });

  return searchParams.toString();
}

/* =========================================================
   HEADER VALIDATION
========================================================= */

const ALLOWED_CUSTOM_HEADERS = new Set([
  'accept',
  'accept-language',
  'content-type',
  'if-match',
  'if-none-match',
  'idempotency-key',
]);

export function normalizeApiHeaders(headers = {}) {
  assertApi(
    isPlainObject(headers) || headers instanceof AxiosHeaders,
    API_ERROR_CODES.INVALID_REQUEST,
    'Invalid request headers.',
  );

  const normalized = new AxiosHeaders();

  Object.entries(AxiosHeaders.from(headers).toJSON()).forEach(([name, value]) => {
    const lowerName = name.toLowerCase();

    assertApi(
      ALLOWED_CUSTOM_HEADERS.has(lowerName),
      API_ERROR_CODES.INVALID_REQUEST,
      'A restricted request header was supplied.',
    );

    assertApi(
      typeof value === 'string' &&
        value.length <= API_LIMITS.MAX_HEADER_LENGTH &&
        !/[\r\n\0]/.test(value),
      API_ERROR_CODES.INVALID_REQUEST,
      'Invalid request header value.',
    );

    normalized.set(name, value);
  });

  return normalized;
}

/* =========================================================
   ETAG AND OPTIMISTIC CONCURRENCY
========================================================= */

export function isValidETag(value, { allowWeak = true } = {}) {
  if (typeof value !== 'string' || value.length > 512) {
    return false;
  }

  const pattern = allowWeak ? /^(?:W\/)?"[\x21\x23-\x7E]*"$/ : /^"[\x21\x23-\x7E]*"$/;

  return pattern.test(value);
}

export function validateETag(value, options = {}) {
  assertApi(isValidETag(value, options), API_ERROR_CODES.INVALID_ETAG, 'A valid ETag is required.');

  return value;
}

export function createConcurrencyHeaders({ etag = null, ifNoneMatch = null } = {}) {
  const headers = {};

  if (etag !== null) {
    headers[API_HEADERS.IF_MATCH] = validateETag(etag, {
      allowWeak: false,
    });
  }

  if (ifNoneMatch !== null) {
    headers[API_HEADERS.IF_NONE_MATCH] = validateETag(ifNoneMatch);
  }

  return headers;
}

/* =========================================================
   IDEMPOTENCY KEYS
========================================================= */

export function createIdempotencyKey() {
  return createRequestId();
}

export function isValidIdempotencyKey(value) {
  return typeof value === 'string' && /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/.test(value);
}

export function validateIdempotencyKey(value) {
  assertApi(
    isValidIdempotencyKey(value),
    API_ERROR_CODES.INVALID_IDEMPOTENCY_KEY,
    'Invalid idempotency key.',
  );

  return value;
}

export function createIdempotencyHeaders(key = createIdempotencyKey()) {
  return {
    [API_HEADERS.IDEMPOTENCY_KEY]: validateIdempotencyKey(key),
  };
}

/* =========================================================
   API ERROR NORMALIZATION
========================================================= */

export function isApiCancellation(error) {
  return Boolean(
    axios.isCancel(error) ||
    error?.name === 'AbortError' ||
    error?.name === 'CanceledError' ||
    error?.code === 'ERR_CANCELED' ||
    error?.code === API_ERROR_CODES.CANCELLED ||
    error?.code === API_ERROR_CODES.SESSION_CHANGED,
  );
}

export function isApiTimeout(error) {
  return Boolean(
    error?.code === 'ECONNABORTED' ||
    error?.code === 'ETIMEDOUT' ||
    error?.name === 'TimeoutError' ||
    error?.code === API_ERROR_CODES.TIMEOUT,
  );
}

export function isApiNetworkError(error) {
  return Boolean(
    !error?.response &&
    !isApiCancellation(error) &&
    ['ERR_NETWORK', 'ECONNRESET', 'ENOTFOUND', 'EAI_AGAIN'].includes(error?.code),
  );
}

const SAFE_ERROR_MESSAGES = Object.freeze({
  400: 'The submitted request is invalid.',
  401: 'Your session is invalid or has expired.',
  403: 'You do not have permission for this operation.',
  404: 'The requested resource was not found.',
  408: 'The server request timed out.',
  409: 'The resource has changed or is in conflict.',
  412: 'The resource version no longer matches.',
  413: 'The submitted file or request is too large.',
  415: 'The submitted file format is unsupported.',
  422: 'The submitted information is invalid.',
  429: 'Too many requests. Please try again later.',
  500: 'The server encountered an unexpected error.',
  502: 'The upstream service is unavailable.',
  503: 'The service is temporarily unavailable.',
  504: 'The upstream service timed out.',
});

const STATUS_ERROR_CODES = Object.freeze({
  400: API_ERROR_CODES.VALIDATION_ERROR,
  401: API_ERROR_CODES.UNAUTHORIZED,
  403: API_ERROR_CODES.FORBIDDEN,
  404: API_ERROR_CODES.NOT_FOUND,
  408: API_ERROR_CODES.TIMEOUT,
  409: API_ERROR_CODES.CONFLICT,
  412: API_ERROR_CODES.PRECONDITION_FAILED,
  413: API_ERROR_CODES.FILE_TOO_LARGE,
  415: API_ERROR_CODES.UNSUPPORTED_FILE_FORMAT,
  422: API_ERROR_CODES.VALIDATION_ERROR,
  429: API_ERROR_CODES.RATE_LIMITED,
  500: API_ERROR_CODES.SERVER_ERROR,
  502: API_ERROR_CODES.SERVER_ERROR,
  503: API_ERROR_CODES.SERVER_ERROR,
  504: API_ERROR_CODES.SERVER_ERROR,
});

export function normalizeApiError(error) {
  if (error instanceof ApiError) {
    return error;
  }

  const normalized = normalizeQueryError(error);

  const status = normalized.status;

  const rawRequestId = getHeader(error?.response?.headers, API_HEADERS.REQUEST_ID);

  const requestId = isValidApiIdentifier(rawRequestId) ? rawRequestId : null;

  let code = STATUS_ERROR_CODES[status] ?? API_ERROR_CODES.UNKNOWN_ERROR;

  let message = SAFE_ERROR_MESSAGES[status] ?? 'An unexpected API error occurred.';

  if (isApiCancellation(error)) {
    code = API_ERROR_CODES.CANCELLED;

    message = 'The request was cancelled.';
  } else if (isApiTimeout(error)) {
    code = API_ERROR_CODES.TIMEOUT;

    message = 'The request timed out.';
  } else if (isApiNetworkError(error)) {
    code = API_ERROR_CODES.NETWORK_ERROR;

    message = 'Unable to connect to the server.';
  } else if (status >= 500) {
    code = API_ERROR_CODES.SERVER_ERROR;

    message = 'The server could not complete the request.';
  }

  return new ApiError(code, message, {
    status,

    requestId,

    cancelled: isApiCancellation(error),

    retryable:
      !isApiCancellation(error) &&
      (isApiNetworkError(error) || isApiTimeout(error) || API_RETRY_STATUS_CODES.includes(status)),

    retryAfterMs: getRetryAfterMs(error),

    // Raw server messages and request bodies are not exposed.
    fieldErrors: [],
  });
}

/* =========================================================
   RESPONSE METADATA
========================================================= */

export function createResponseMetadata(response) {
  const requestId = getHeader(response.headers, API_HEADERS.REQUEST_ID);

  const etag = getHeader(response.headers, API_HEADERS.ETAG);

  return Object.freeze({
    status: response.status,

    requestId: isValidApiIdentifier(requestId) ? requestId : null,

    etag: isValidETag(etag) ? etag : null,

    notModified: response.status === 304,

    receivedAt: Date.now(),
  });
}

/* =========================================================
   STANDARDIZED JSON RESPONSE

   Supported response contract:

   {
     success: true,
     data: {},
     pagination: {}
   }

   Plain JSON responses are also supported.
========================================================= */

export function normalizeApiResponse(response, { validate = validateQueryData } = {}) {
  const metadata = createResponseMetadata(response);

  if (response.status === 204 || response.status === 304) {
    return {
      success: true,
      data: null,
      pagination: null,
      metadata,
    };
  }

  const body = response.data;

  assertApi(
    body !== undefined && typeof body !== 'string',
    API_ERROR_CODES.INVALID_RESPONSE,
    'The server did not return valid JSON.',
  );

  const isEnvelope = isPlainObject(body) && typeof body.success === 'boolean';

  if (isEnvelope && body.success === false) {
    throw new ApiError(
      API_ERROR_CODES.INVALID_RESPONSE,
      'The server reported an unsuccessful operation.',
      {
        status: response.status,

        requestId: metadata.requestId,
      },
    );
  }

  const data = isEnvelope ? body.data : body;

  assertApi(
    data !== undefined,
    API_ERROR_CODES.INVALID_RESPONSE,
    'The API response is missing its data field.',
  );

  const validatedData = validateQueryData(validate(data));

  const pagination = isEnvelope && body.pagination ? validateQueryData(body.pagination) : null;

  return {
    success: true,

    data: validatedData,

    pagination,

    metadata,
  };
}

/* =========================================================
   SESSION SCOPE VALIDATION
========================================================= */

export function validateApiSessionScope(scope) {
  assertApi(
    isPlainObject(scope),
    API_ERROR_CODES.INVALID_SESSION,
    'A valid session scope is required.',
  );

  validateApiIdentifier(scope.userId, 'User ID');

  validateApiIdentifier(scope.sessionId, 'Session ID');

  if (scope.organizationId !== null) {
    validateApiIdentifier(scope.organizationId, 'Organization ID');
  }

  return scope;
}

export function areApiSessionsEqual(first, second) {
  return Boolean(
    first &&
    second &&
    first.userId === second.userId &&
    first.organizationId === second.organizationId &&
    first.sessionId === second.sessionId,
  );
}

export function validateSessionRole(role) {
  assertApi(
    Object.values(ROLES).includes(role),
    API_ERROR_CODES.INVALID_SESSION,
    'Invalid application role.',
  );

  return role;
}

/* =========================================================
   SESSION MANAGER ADAPTER
========================================================= */

export function createApiSessionAdapter(manager = querySessionManager) {
  return {
    getScope() {
      return manager.getScope();
    },

    getGeneration() {
      return manager.getGeneration();
    },

    getSignal() {
      return manager.getSignal();
    },

    capture({ authenticated = true, scope = null } = {}) {
      const activeScope = manager.getScope();

      if (authenticated) {
        validateApiSessionScope(scope ?? activeScope);

        assertApi(
          areApiSessionsEqual(activeScope, scope ?? activeScope),
          API_ERROR_CODES.SESSION_CHANGED,
          'The request belongs to an inactive session.',
        );
      }

      return Object.freeze({
        authenticated,

        scope: authenticated
          ? Object.freeze({
              ...activeScope,
            })
          : null,

        generation: manager.getGeneration(),

        signal: manager.getSignal(),
      });
    },

    assertCurrent(snapshot) {
      assertApi(
        snapshot.generation === manager.getGeneration() && !snapshot.signal.aborted,
        API_ERROR_CODES.SESSION_CHANGED,
        'The authentication session has changed.',
      );

      if (snapshot.authenticated) {
        assertApi(
          areApiSessionsEqual(snapshot.scope, manager.getScope()),
          API_ERROR_CODES.SESSION_CHANGED,
          'The authentication session is no longer active.',
        );
      }
    },
  };
}

/* =========================================================
   CSRF TOKEN VALIDATION
========================================================= */

export function validateCsrfToken(token) {
  assertApi(
    typeof token === 'string' &&
      token.length > 0 &&
      token.length <= API_LIMITS.MAX_CSRF_TOKEN_LENGTH &&
      /^[\x21-\x7E]+$/.test(token),
    API_ERROR_CODES.INVALID_CSRF_TOKEN,
    'Invalid CSRF token.',
  );

  return token;
}

/* =========================================================
   IN-MEMORY CSRF TOKEN MANAGER

   Authentication cookies remain HTTP-only.

   CSRF tokens are held in memory and never persisted.
========================================================= */

export function createCsrfTokenManager({ fetchToken, sessionAdapter }) {
  let tokenRecord = null;

  let pendingRequest = null;

  function clear() {
    tokenRecord = null;

    pendingRequest = null;
  }

  function setToken(token, snapshot) {
    sessionAdapter.assertCurrent(snapshot);

    tokenRecord = {
      token: validateCsrfToken(token),

      generation: snapshot.generation,
    };

    return tokenRecord.token;
  }

  async function getToken(snapshot) {
    sessionAdapter.assertCurrent(snapshot);

    if (tokenRecord?.generation === snapshot.generation) {
      return tokenRecord.token;
    }

    if (pendingRequest?.generation === snapshot.generation) {
      return pendingRequest.promise;
    }

    const record = {
      generation: snapshot.generation,

      promise: null,
    };

    record.promise = Promise.resolve()
      .then(() => fetchToken(snapshot))
      .then((token) => {
        sessionAdapter.assertCurrent(snapshot);

        return setToken(token, snapshot);
      })
      .finally(() => {
        if (pendingRequest === record) {
          pendingRequest = null;
        }
      });

    pendingRequest = record;

    return record.promise;
  }

  return {
    getToken,

    setToken,

    clear,

    hasToken() {
      return tokenRecord?.generation === sessionAdapter.getGeneration();
    },
  };
}

/* =========================================================
   RETRY POLICY
========================================================= */

export function shouldRetryApiRequest({
  method,
  error,
  attempt,
  maximumRetries,
  retryConfig = API_CLIENT_CONFIG.retry,
}) {
  if (
    !Number.isSafeInteger(attempt) ||
    attempt >= maximumRetries ||
    isApiCancellation(error) ||
    !API_SAFE_METHODS.includes(method) ||
    !retryConfig.methods.includes(method)
  ) {
    return false;
  }

  const status = error?.response?.status ?? error?.status ?? null;

  if ([400, 401, 403, 404, 409, 412, 413, 415, 422].includes(status)) {
    return false;
  }

  return (
    isApiNetworkError(error) || isApiTimeout(error) || retryConfig.statusCodes.includes(status)
  );
}

export function calculateApiRetryDelay({ attempt, error, retryConfig = API_CLIENT_CONFIG.retry }) {
  if (retryConfig.respectRetryAfter) {
    const retryAfter = error?.retryAfterMs ?? getRetryAfterMs(error);

    if (retryAfter !== null) {
      // Do not retry sooner than the server permits.
      // Long delays are returned to the caller instead.
      return retryAfter > API_LIMITS.MAX_RETRY_DELAY_MS ? null : retryAfter;
    }
  }

  return Math.min(
    retryConfig.delayMs * 2 ** attempt,

    API_LIMITS.MAX_RETRY_DELAY_MS,
  );
}

export function waitForRetry(delayMs, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(
        new ApiError(API_ERROR_CODES.CANCELLED, 'The request was cancelled.', {
          cancelled: true,
        }),
      );

      return;
    }

    const timer = setTimeout(() => {
      cleanup();

      resolve();
    }, delayMs);

    function cleanup() {
      clearTimeout(timer);

      signal?.removeEventListener('abort', handleAbort);
    }

    function handleAbort() {
      cleanup();

      reject(
        new ApiError(API_ERROR_CODES.CANCELLED, 'The request was cancelled.', {
          cancelled: true,
        }),
      );
    }

    signal?.addEventListener('abort', handleAbort, {
      once: true,
    });
  });
}

/* =========================================================
   REQUEST REGISTRY
========================================================= */

export function createRequestRegistry({ maximumRequests = API_LIMITS.MAX_PENDING_REQUESTS } = {}) {
  const requests = new Map();

  function register({ requestId, method, snapshot, controller }) {
    assertApi(
      requests.size < maximumRequests,
      API_ERROR_CODES.RATE_LIMITED,
      'Too many active API requests.',
    );

    requests.set(requestId, {
      requestId,

      method,

      snapshot,

      controller,

      status: API_REQUEST_STATUS.PENDING,

      attempts: 0,

      startedAt: Date.now(),
    });
  }

  function update(requestId, patch) {
    const request = requests.get(requestId);

    if (request) {
      Object.assign(request, patch);
    }
  }

  function remove(requestId) {
    requests.delete(requestId);
  }

  function cancel(requestId) {
    const request = requests.get(requestId);

    if (!request) {
      return false;
    }

    request.controller.abort();

    request.status = API_REQUEST_STATUS.CANCELLED;

    return true;
  }

  function cancelAll(predicate = () => true) {
    let count = 0;

    for (const request of requests.values()) {
      if (predicate(request)) {
        request.controller.abort();

        request.status = API_REQUEST_STATUS.CANCELLED;

        count += 1;
      }
    }

    return count;
  }

  function getDiagnostics() {
    const records = [...requests.values()];

    return Object.freeze({
      activeRequests: records.length,

      runningRequests: records.filter((request) => request.status === API_REQUEST_STATUS.RUNNING)
        .length,

      retryingRequests: records.filter((request) => request.status === API_REQUEST_STATUS.RETRYING)
        .length,

      cancelledRequests: records.filter(
        (request) => request.status === API_REQUEST_STATUS.CANCELLED,
      ).length,
    });
  }

  return {
    register,

    update,

    remove,

    cancel,

    cancelAll,

    getDiagnostics,
  };
}

/* =========================================================
   SAFE GET REQUEST DEDUPLICATION

   Each consumer owns its cancellation signal.

   Shared requests are cancelled only when all
   consumers have cancelled or the session ends.
========================================================= */

export function createRequestDeduplicator({
  maximumEntries = API_LIMITS.MAX_DEDUPLICATED_REQUESTS,
} = {}) {
  const entries = new Map();

  function subscribe(entry, signal) {
    return new Promise((resolve, reject) => {
      let settled = false;

      entry.consumers += 1;

      function finish() {
        if (settled) {
          return false;
        }

        settled = true;

        signal?.removeEventListener('abort', handleAbort);

        entry.consumers -= 1;

        return true;
      }

      function handleAbort() {
        if (!finish()) {
          return;
        }

        reject(
          new ApiError(API_ERROR_CODES.CANCELLED, 'The request was cancelled.', {
            cancelled: true,
          }),
        );

        if (entry.consumers === 0 && !entry.completed) {
          entry.controller.abort();
        }
      }

      if (signal?.aborted) {
        handleAbort();

        return;
      }

      signal?.addEventListener('abort', handleAbort, {
        once: true,
      });

      entry.promise.then(
        (result) => {
          if (finish()) {
            try {
              resolve(cloneResult(result));
            } catch (error) {
              reject(error);
            }
          }
        },

        (error) => {
          if (finish()) {
            reject(error);
          }
        },
      );
    });
  }

  function execute(key, factory, signal) {
    if (signal?.aborted) {
      return Promise.reject(
        new ApiError(API_ERROR_CODES.CANCELLED, 'The request was cancelled.', {
          cancelled: true,
        }),
      );
    }

    let entry = entries.get(key);

    if (entry?.controller.signal.aborted) {
      entries.delete(key);

      entry = null;
    }

    if (!entry) {
      assertApi(
        entries.size < maximumEntries,
        API_ERROR_CODES.RATE_LIMITED,
        'Too many deduplicated API requests.',
      );

      const controller = new AbortController();

      entry = {
        controller,

        consumers: 0,

        completed: false,

        promise: null,
      };

      const currentEntry = entry;

      entry.promise = Promise.resolve()
        .then(() => factory(controller.signal))
        .finally(() => {
          currentEntry.completed = true;

          if (entries.get(key) === currentEntry) {
            entries.delete(key);
          }
        });

      entries.set(key, entry);
    }

    return subscribe(entry, signal);
  }

  function clear() {
    entries.forEach((entry) => {
      entry.controller.abort();
    });

    entries.clear();
  }

  return {
    execute,

    clear,

    getSize() {
      return entries.size;
    },
  };
}

/* =========================================================
   REQUEST DEDUPLICATION KEY
========================================================= */

function createDeduplicationKey(request, snapshot) {
  const headers = Object.entries(request.headers.toJSON()).sort(([first], [second]) =>
    first.localeCompare(second),
  );

  return JSON.stringify({
    method: request.method,

    path: request.path,

    params: request.params,

    headers,

    timeout: request.timeout,

    retryCount: request.retryCount,

    authenticated: snapshot.authenticated,

    generation: snapshot.generation,

    scope: snapshot.scope,
  });
}

/* =========================================================
   SECURE LOGGING
========================================================= */

export function createApiLogger({
  enabled = API_CLIENT_CONFIG.development && appConfig.logging.consoleEnabled,

  logger = console,
} = {}) {
  function log(level, event, metadata = {}) {
    if (!enabled) {
      return;
    }

    const safeMetadata = {
      requestId: metadata.requestId ?? null,

      method: metadata.method ?? null,

      status: metadata.status ?? null,

      code: metadata.code ?? null,

      attempt: metadata.attempt ?? null,

      durationMs: metadata.durationMs ?? null,
    };

    try {
      const logFunction = logger[level];

      if (typeof logFunction === 'function') {
        logFunction.call(logger, `[JewelCAD API] ${event}`, safeMetadata);
      }
    } catch {
      // Logging must never interrupt API processing.
    }
  }

  return {
    request(metadata) {
      log('info', 'Request started', metadata);
    },

    success(metadata) {
      log('info', 'Request completed', metadata);
    },

    retry(metadata) {
      log('warn', 'Request retry scheduled', metadata);
    },

    error(metadata) {
      log('error', 'Request failed', metadata);
    },
  };
}

/* =========================================================
   FILE NAME AND EXTENSION VALIDATION
========================================================= */

function isAsciiControlCharacter(character, includeDelete = true) {
  const codePoint = character.codePointAt(0);

  return codePoint <= 0x1f || (includeDelete && codePoint === 0x7f);
}

function containsAsciiControlCharacter(value, includeDelete = true) {
  for (const character of value) {
    if (isAsciiControlCharacter(character, includeDelete)) {
      return true;
    }
  }

  return false;
}

function removeAsciiControlCharacters(value) {
  return [...value].filter((character) => !isAsciiControlCharacter(character)).join('');
}

export function sanitizeFilename(filename) {
  assertApi(
    typeof filename === 'string' && filename.length > 0,
    API_ERROR_CODES.INVALID_FILE,
    'A valid filename is required.',
  );

  const normalized = removeAsciiControlCharacters(filename.normalize('NFKC'))
    .replace(/[<>:"/\\|?*]/g, '_')
    .replace(/^\.+/, '')
    .replace(/[. ]+$/, '')
    .trim();

  const extensionIndex = normalized.lastIndexOf('.');

  const extension = extensionIndex > 0 ? normalized.slice(extensionIndex) : '';

  const base = extensionIndex > 0 ? normalized.slice(0, extensionIndex) : normalized;

  const safeBase = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i.test(base) ? `_${base}` : base;

  const safeExtension = extension.slice(0, 20);

  const maximumBaseLength = API_LIMITS.MAX_FILENAME_LENGTH - safeExtension.length;

  return (safeBase.slice(0, maximumBaseLength) || 'jewelcad-file') + safeExtension;
}

export function getFileExtension(filename) {
  if (typeof filename !== 'string') {
    return '';
  }

  const index = filename.lastIndexOf('.');

  return index > 0 ? filename.slice(index + 1).toLowerCase() : '';
}

export function getCanonicalCadFormat(extension) {
  const normalized = String(extension).toLowerCase().replace(/^\./, '');

  return appConfig.import.formatAliases[normalized] ?? normalized;
}

/* =========================================================
   CAD FILE FORMAT DEFINITIONS
========================================================= */

export const CAD_FILE_FORMATS = Object.freeze({
  STEP: 'step',
  STL: 'stl',
  BREP: 'brep',
  OBJ: 'obj',
  GLB: 'glb',
  GLTF: 'gltf',
  IGES: 'iges',
  DXF: 'dxf',
});

export const CAD_FILE_MIME_TYPES = Object.freeze({
  step: Object.freeze(['model/step', 'application/step', 'application/octet-stream', 'text/plain']),

  stl: Object.freeze(['model/stl', 'application/sla', 'application/octet-stream', 'text/plain']),

  brep: Object.freeze(['application/octet-stream', 'text/plain']),

  obj: Object.freeze(['model/obj', 'application/octet-stream', 'text/plain']),

  glb: Object.freeze(['model/gltf-binary', 'application/octet-stream']),

  gltf: Object.freeze([
    'model/gltf+json',
    'application/json',
    'application/octet-stream',
    'text/plain',
  ]),

  iges: Object.freeze(['model/iges', 'application/iges', 'application/octet-stream', 'text/plain']),

  dxf: Object.freeze([
    'image/vnd.dxf',
    'application/dxf',
    'application/octet-stream',
    'text/plain',
  ]),
});

/* =========================================================
   CAD FILE SIGNATURE INSPECTION
========================================================= */

export async function inspectCadFileSignature(file, format) {
  const header = await file.slice(0, 4096).arrayBuffer();

  const bytes = new Uint8Array(header);

  const text = new TextDecoder()
    .decode(bytes)
    .replace(/^\uFEFF/, '')
    .trimStart();

  if (format === CAD_FILE_FORMATS.STEP) {
    return /^ISO-10303-21;/i.test(text);
  }

  if (format === CAD_FILE_FORMATS.GLB) {
    if (bytes.length < 12) {
      return false;
    }

    const view = new DataView(header);

    return (
      view.getUint32(0, true) === 0x46546c67 &&
      view.getUint32(4, true) === 2 &&
      view.getUint32(8, true) === file.size
    );
  }

  if (format === CAD_FILE_FORMATS.STL) {
    let validBinarySize = false;

    if (bytes.length >= 84) {
      const view = new DataView(header);

      const triangleCount = view.getUint32(80, true);

      validBinarySize = triangleCount > 0 && 84 + triangleCount * 50 === file.size;
    }

    const looksLikeAscii = /^solid(?:\s|$)/i.test(text) && /\bfacet\s+normal\b/i.test(text);

    return validBinarySize || looksLikeAscii;
  }

  if (format === CAD_FILE_FORMATS.BREP) {
    return /CASCADE\s+Topology/i.test(text) || /DBRep_DrawableShape/i.test(text);
  }

  if (format === CAD_FILE_FORMATS.OBJ) {
    return /(?:^|\r?\n)\s*(?:v|vn|vt|f|o|g)\s+/m.test(text);
  }

  if (format === CAD_FILE_FORMATS.GLTF) {
    return /^\{/.test(text);
  }

  // No verified signature implementation for
  // additional formats. Fail closed.

  return false;
}

/* =========================================================
   CAD IMPORT FILE VALIDATION
========================================================= */

export async function validateCadImportFile(
  file,
  {
    maximumBytes = API_LIMITS.MAX_UPLOAD_BYTES,

    allowedFormats = appConfig.import.allowedFormats,

    inspectSignature = true,
  } = {},
) {
  assertApi(
    typeof File !== 'undefined' && file instanceof File,
    API_ERROR_CODES.INVALID_FILE,
    'A valid CAD file is required.',
  );

  assertApi(file.size > 0, API_ERROR_CODES.INVALID_FILE, 'Empty files cannot be imported.');

  assertApi(
    Number.isSafeInteger(maximumBytes) &&
      maximumBytes > 0 &&
      maximumBytes <= API_LIMITS.MAX_UPLOAD_BYTES &&
      file.size <= maximumBytes,
    API_ERROR_CODES.FILE_TOO_LARGE,
    'The CAD file exceeds the permitted size.',
  );

  assertApi(
    !/[/\\]/.test(file.name) && !containsAsciiControlCharacter(file.name, false),
    API_ERROR_CODES.INVALID_FILE,
    'The CAD filename is unsafe.',
  );

  const extension = getFileExtension(file.name);

  const format = getCanonicalCadFormat(extension);

  const normalizedFormats = allowedFormats.map(getCanonicalCadFormat);

  const configuredFormats = appConfig.import.allowedFormats.map(getCanonicalCadFormat);

  assertApi(
    normalizedFormats.includes(format) && configuredFormats.includes(format),
    API_ERROR_CODES.UNSUPPORTED_FILE_FORMAT,
    'This CAD file format is unsupported.',
  );

  const allowedMimeTypes = CAD_FILE_MIME_TYPES[format] ?? [];

  if (file.type) {
    assertApi(
      allowedMimeTypes.includes(file.type.toLowerCase()),
      API_ERROR_CODES.UNSUPPORTED_FILE_FORMAT,
      'The CAD file MIME type is unsupported.',
    );
  }

  if (inspectSignature) {
    const validSignature = await inspectCadFileSignature(file, format);

    assertApi(
      validSignature,
      API_ERROR_CODES.INVALID_FILE,
      'The file does not match its declared CAD format.',
    );
  }

  return Object.freeze({
    filename: sanitizeFilename(file.name),

    extension,

    format,

    size: file.size,

    mimeType: file.type || API_CONTENT_TYPES.OCTET_STREAM,

    lastModified: file.lastModified,

    signatureInspected: inspectSignature,

    serverValidationRequired: true,

    manufacturingCertified: false,
  });
}

/* =========================================================
   FILE DOWNLOAD UTILITIES
========================================================= */

export function extractDownloadFilename(contentDisposition, fallback = 'jewelcad-export') {
  if (typeof contentDisposition !== 'string') {
    return sanitizeFilename(fallback);
  }

  const encodedMatch = contentDisposition.match(/filename\*\s*=\s*UTF-8''([^;]+)/i);

  if (encodedMatch) {
    try {
      return sanitizeFilename(decodeURIComponent(encodedMatch[1].trim()));
    } catch {
      return sanitizeFilename(fallback);
    }
  }

  const filenameMatch = contentDisposition.match(/filename\s*=\s*(?:"([^"]+)"|([^;]+))/i);

  return sanitizeFilename(filenameMatch?.[1] ?? filenameMatch?.[2] ?? fallback);
}

export function saveDownloadedFile({ blob, filename }) {
  assertApi(
    typeof document !== 'undefined' &&
      typeof URL.createObjectURL === 'function' &&
      blob instanceof Blob,
    API_ERROR_CODES.DOWNLOAD_FAILED,
    'Browser file downloads are unavailable.',
  );

  const objectURL = URL.createObjectURL(blob);

  const anchor = document.createElement('a');

  try {
    anchor.href = objectURL;

    anchor.download = sanitizeFilename(filename);

    anchor.rel = 'noopener noreferrer';

    anchor.style.display = 'none';

    document.body.appendChild(anchor);

    anchor.click();
  } finally {
    anchor.remove();

    // Allow the browser to consume the object URL.
    setTimeout(() => {
      URL.revokeObjectURL(objectURL);
    }, 1000);
  }
}

/* =========================================================
   REQUEST BODY VALIDATION

   Request bodies may contain credentials or CAD
   feature graphs. They must never be logged or cached.
========================================================= */

function validateRequestBody(data) {
  if (data === undefined || data === null) {
    return data;
  }

  if (typeof FormData !== 'undefined' && data instanceof FormData) {
    return data;
  }

  assertApi(
    isPlainObject(data) || Array.isArray(data),
    API_ERROR_CODES.INVALID_REQUEST,
    'Only JSON request bodies and FormData are supported.',
  );

  const ancestors = new Set();

  let nodes = 0;

  function visit(value, depth) {
    nodes += 1;

    assertApi(
      depth <= 32 && nodes <= 100000,
      API_ERROR_CODES.INVALID_REQUEST,
      'Request body exceeds its structural limits.',
    );

    if (value === null || typeof value === 'string' || typeof value === 'boolean') {
      return;
    }

    if (typeof value === 'number') {
      assertApi(
        Number.isFinite(value),
        API_ERROR_CODES.INVALID_REQUEST,
        'Request contains an invalid number.',
      );

      return;
    }

    assertApi(
      Array.isArray(value) || isPlainObject(value),
      API_ERROR_CODES.INVALID_REQUEST,
      'Request contains unsupported data.',
    );

    assertApi(
      !ancestors.has(value),
      API_ERROR_CODES.INVALID_REQUEST,
      'Circular request data is not permitted.',
    );

    ancestors.add(value);

    for (const key of Reflect.ownKeys(value)) {
      if (Array.isArray(value) && key === 'length') {
        continue;
      }

      const descriptor = Object.getOwnPropertyDescriptor(value, key);

      assertApi(
        typeof key === 'string' &&
          !['__proto__', 'constructor', 'prototype'].includes(key) &&
          descriptor?.enumerable &&
          'value' in descriptor,
        API_ERROR_CODES.INVALID_REQUEST,
        'Request contains an unsafe property.',
      );

      visit(descriptor.value, depth + 1);
    }

    ancestors.delete(value);
  }

  visit(data, 0);

  const bytes = new TextEncoder().encode(JSON.stringify(data)).byteLength;

  assertApi(
    bytes <= API_LIMITS.MAX_METADATA_BYTES,
    API_ERROR_CODES.INVALID_REQUEST,
    'JSON request body exceeds the permitted size.',
  );

  return data;
}

/* =========================================================
   REQUEST CONFIGURATION NORMALIZATION
========================================================= */

function normalizeRequestOptions(options, config) {
  assertApi(
    isPlainObject(options),
    API_ERROR_CODES.INVALID_REQUEST,
    'Request options must be a plain object.',
  );

  const method = normalizeHttpMethod(options.method);

  const path = normalizeApiPath(options.path);

  const responseType = options.responseType ?? API_RESPONSE_TYPES.JSON;

  assertApi(
    Object.values(API_RESPONSE_TYPES).includes(responseType),
    API_ERROR_CODES.INVALID_REQUEST,
    'Unsupported API response type.',
  );

  const retryCount = options.retry === false ? 0 : (options.retryCount ?? config.retry.count);

  assertApi(
    Number.isSafeInteger(retryCount) && retryCount >= 0 && retryCount <= API_LIMITS.MAX_RETRY_COUNT,
    API_ERROR_CODES.INVALID_CONFIGURATION,
    'Invalid request retry count.',
  );

  const headers = normalizeApiHeaders(options.headers);

  if (options.etag !== undefined) {
    headers.set(
      API_HEADERS.IF_MATCH,

      validateETag(options.etag, {
        allowWeak: false,
      }),
    );
  }

  if (options.idempotencyKey !== undefined) {
    headers.set(
      API_HEADERS.IDEMPOTENCY_KEY,

      validateIdempotencyKey(options.idempotencyKey),
    );
  }

  const suppliedETag = headers.get(API_HEADERS.IF_MATCH);

  if (suppliedETag !== undefined) {
    validateETag(suppliedETag, {
      allowWeak: false,
    });
  }

  const suppliedIfNoneMatch = headers.get(API_HEADERS.IF_NONE_MATCH);

  if (suppliedIfNoneMatch !== undefined) {
    validateETag(suppliedIfNoneMatch);
  }

  const suppliedIdempotencyKey = headers.get(API_HEADERS.IDEMPOTENCY_KEY);

  if (suppliedIdempotencyKey !== undefined) {
    validateIdempotencyKey(suppliedIdempotencyKey);
  }

  assertApi(
    !isSafeHttpMethod(method) || options.data === undefined || options.data === null,
    API_ERROR_CODES.INVALID_REQUEST,
    'Safe HTTP methods cannot include a request body.',
  );

  const data = validateRequestBody(options.data);

  if (typeof FormData !== 'undefined' && data instanceof FormData) {
    // Axios/browser generates the multipart boundary.
    headers.delete(API_HEADERS.CONTENT_TYPE);
  }

  return {
    method,

    path,

    data,

    headers,

    params: normalizeApiParams(options.params),

    timeout: normalizeTimeout(options.timeout ?? config.timeout),

    responseType,

    retryCount: isSafeHttpMethod(method) ? retryCount : 0,

    authenticated: options.authenticated !== false,

    scope: options.scope ?? null,

    signal: options.signal ?? null,

    deduplicate: options.deduplicate !== false,

    silent: options.silent === true,

    allowNotModified: options.allowNotModified === true,

    validate: options.validate ?? validateQueryData,

    onUploadProgress: options.onUploadProgress,

    onDownloadProgress: options.onDownloadProgress,

    csrf: options.csrf !== false,
  };
}

/* =========================================================
   PROGRESS EVENT NORMALIZATION
========================================================= */

export function normalizeTransferProgress(event) {
  const loaded = Number.isFinite(event?.loaded) ? Math.max(0, event.loaded) : 0;

  const total = Number.isFinite(event?.total) && event.total > 0 ? event.total : null;

  return Object.freeze({
    loaded,

    total,

    percentage: total === null ? null : Math.min(100, Math.round((loaded / total) * 100)),

    lengthComputable: total !== null,

    bytesPerSecond: Number.isFinite(event?.rate) ? event.rate : null,

    estimatedSeconds: Number.isFinite(event?.estimated) ? event.estimated : null,
  });
}

/* =========================================================
   API CLIENT FACTORY
========================================================= */

// Request helpers intentionally share this factory's adapters, registry and session state.
// eslint-disable-next-line max-lines-per-function
export function createApiClient({
  config: overrides = {},

  sessionManager = querySessionManager,

  cacheClient = queryClient,

  workspaceStore = useWorkspaceStore,

  adapter = undefined,

  onError = null,

  onUnauthorized = null,

  logger = createApiLogger(),
} = {}) {
  const config = Object.freeze({
    ...API_CLIENT_CONFIG,

    ...overrides,

    retry: Object.freeze({
      ...API_CLIENT_CONFIG.retry,

      ...overrides.retry,
    }),
  });

  const baseURL = validateApiBaseURL(config.baseURL, {
    requireHTTPS: config.requireHTTPS,
  });

  const sessionAdapter = createApiSessionAdapter(sessionManager);

  const registry = createRequestRegistry();

  const deduplicator = createRequestDeduplicator();

  let disposed = false;

  let expiredGeneration = null;

  let observedGeneration = sessionAdapter.getGeneration();

  const transport = axios.create({
    baseURL,

    timeout: normalizeTimeout(config.timeout),

    withCredentials: config.withCredentials,

    allowAbsoluteUrls: false,

    maxRedirects: 0,

    headers: {
      Accept: API_CONTENT_TYPES.JSON,
    },

    // CSRF is handled by the in-memory manager.
    xsrfCookieName: null,

    withXSRFToken: false,

    paramsSerializer: {
      serialize: serializeApiParams,
    },

    ...(adapter ? { adapter } : {}),
  });

  /* -------------------------------------------------------
     CSRF bootstrap transport
  ------------------------------------------------------- */

  const csrfManager = createCsrfTokenManager({
    sessionAdapter,

    async fetchToken(snapshot) {
      const response = await transport.request({
        method: 'GET',

        url: normalizeApiPath(config.csrfEndpoint),

        signal: snapshot.signal,

        responseType: 'json',

        headers: {
          Accept: API_CONTENT_TYPES.JSON,
        },

        jewelcadContext: {
          snapshot,

          csrfBootstrap: true,

          requestId: createRequestId(),
        },
      });

      sessionAdapter.assertCurrent(snapshot);

      const body = response.data;

      const token = body?.data?.csrfToken ?? body?.csrfToken;

      return validateCsrfToken(token);
    },
  });

  /* -------------------------------------------------------
     Generation synchronization
  ------------------------------------------------------- */

  function synchronizeSessionGeneration() {
    const generation = sessionAdapter.getGeneration();

    if (generation !== observedGeneration) {
      observedGeneration = generation;

      csrfManager.clear();

      deduplicator.clear();

      registry.cancelAll((record) => record.snapshot.generation !== generation);

      expiredGeneration = null;
    }
  }

  /* -------------------------------------------------------
     Request interceptor
  ------------------------------------------------------- */

  const requestInterceptorId = transport.interceptors.request.use(async (requestConfig) => {
    assertApi(!disposed && config.enabled, API_ERROR_CODES.DISABLED, 'The API client is disabled.');

    const context = requestConfig.jewelcadContext;

    assertApi(
      context?.snapshot,
      API_ERROR_CODES.INVALID_REQUEST,
      'Request session context is missing.',
    );

    sessionAdapter.assertCurrent(context.snapshot);

    requestConfig.signal?.throwIfAborted();

    requestConfig.baseURL = baseURL;

    requestConfig.url = normalizeApiPath(requestConfig.url);

    requestConfig.withCredentials = config.withCredentials;

    requestConfig.allowAbsoluteUrls = false;

    requestConfig.headers = AxiosHeaders.from(requestConfig.headers);

    // Authentication uses HTTP-only cookies.
    requestConfig.headers.delete('Authorization');

    requestConfig.headers.delete('Cookie');

    requestConfig.headers.delete('Proxy-Authorization');

    requestConfig.headers.delete(config.csrfHeader);

    requestConfig.headers.set(API_HEADERS.REQUEST_ID, context.requestId);

    const method = normalizeHttpMethod(requestConfig.method);

    const needsCSRF = config.requireCSRF && isMutationHttpMethod(method) && !context.csrfBootstrap;

    if (needsCSRF) {
      assertApi(
        context.csrf !== false,
        API_ERROR_CODES.CSRF_REQUIRED,
        'CSRF protection cannot be disabled for this request.',
      );

      const token = await csrfManager.getToken(context.snapshot);

      requestConfig.headers.set(config.csrfHeader, token);
    }

    sessionAdapter.assertCurrent(context.snapshot);

    requestConfig.signal?.throwIfAborted();

    return requestConfig;
  });

  /* -------------------------------------------------------
     Response interceptor
  ------------------------------------------------------- */

  const responseInterceptorId = transport.interceptors.response.use(
    (response) => {
      const snapshot = response.config.jewelcadContext?.snapshot;

      if (snapshot) {
        sessionAdapter.assertCurrent(snapshot);
      }

      response.config.signal?.throwIfAborted();

      return response;
    },

    (error) => {
      const snapshot = error?.config?.jewelcadContext?.snapshot;

      if (snapshot) {
        try {
          sessionAdapter.assertCurrent(snapshot);
        } catch (sessionError) {
          return Promise.reject(sessionError);
        }
      }

      return Promise.reject(error);
    },
  );

  /* -------------------------------------------------------
     Safe callback invocation
  ------------------------------------------------------- */

  function notify(callback, ...args) {
    if (typeof callback !== 'function') {
      return;
    }

    try {
      Promise.resolve(callback(...args)).catch(() => {
        // Callback errors are isolated from transport.
      });
    } catch {
      // Callback errors are isolated from transport.
    }
  }

  /* -------------------------------------------------------
     Authentication expiry
  ------------------------------------------------------- */

  function handleAuthenticationExpiry(error, snapshot) {
    if (
      error.status !== 401 ||
      !snapshot.authenticated ||
      snapshot.generation !== sessionAdapter.getGeneration() ||
      expiredGeneration === snapshot.generation
    ) {
      return;
    }

    expiredGeneration = snapshot.generation;

    csrfManager.clear();

    registry.cancelAll((record) => record.snapshot.generation === snapshot.generation);

    deduplicator.clear();

    // The authentication controller must update Redux
    // and revoke the server-side session as appropriate.
    notify(
      onUnauthorized,

      error.toJSON(),

      snapshot.scope,
    );

    // Revoke the matching query session and workspace.
    // Expected scope prevents an old 401 from logging
    // out a newly authenticated user.
    Promise.resolve(
      deactivateQuerySession({
        expectedScope: snapshot.scope,

        client: cacheClient,

        sessionManager,

        workspaceStore,

        clearWorkspace: true,
      }),
    ).catch(() => {
      notify(
        onError,

        {
          code: API_ERROR_CODES.SESSION_EXPIRED,

          message: 'Session cleanup could not be completed.',
        },
      );
    });
  }

  /* -------------------------------------------------------
     Binary response normalization
  ------------------------------------------------------- */

  function normalizeBinaryResponse(response, requestOptions) {
    const data = response.data;

    let size = null;

    if (data instanceof Blob) {
      size = data.size;
    } else if (data instanceof ArrayBuffer) {
      size = data.byteLength;
    } else if (typeof data === 'string') {
      size = new TextEncoder().encode(data).byteLength;
    }

    assertApi(
      size !== null && size <= API_LIMITS.MAX_DOWNLOAD_BYTES,
      API_ERROR_CODES.DOWNLOAD_FAILED,
      'The downloaded file is invalid or too large.',
    );

    const contentType = String(
      getHeader(response.headers, API_HEADERS.CONTENT_TYPE) ?? '',
    ).toLowerCase();

    assertApi(
      !contentType.includes('text/html') &&
        !contentType.includes('application/json') &&
        !contentType.includes('application/problem+json'),
      API_ERROR_CODES.DOWNLOAD_FAILED,
      'The server returned an unexpected download response.',
    );

    return {
      success: true,

      data,

      metadata: createResponseMetadata(response),

      filename: extractDownloadFilename(
        getHeader(response.headers, API_HEADERS.CONTENT_DISPOSITION),

        'jewelcad-export',
      ),

      contentType,

      size,

      responseType: requestOptions.responseType,
    };
  }

  /* -------------------------------------------------------
     Transfer progress handlers
  ------------------------------------------------------- */

  function createProgressHandler(callback, controller, maximumBytes) {
    return (event) => {
      const progress = normalizeTransferProgress(event);

      if (
        maximumBytes !== null &&
        (progress.loaded > maximumBytes ||
          (progress.total !== null && progress.total > maximumBytes))
      ) {
        controller.abort();

        return;
      }

      notify(callback, progress);
    };
  }

  /* -------------------------------------------------------
     Single request execution
  ------------------------------------------------------- */

  async function executeRequest(requestOptions, snapshot, consumerSignal) {
    sessionAdapter.assertCurrent(snapshot);

    const requestId = createRequestId();

    const controller = new AbortController();

    const combined = combineAbortSignals([controller.signal, consumerSignal, snapshot.signal]);

    const startedAt = Date.now();

    let registered = false;

    let attempt = 0;

    try {
      registry.register({
        requestId,

        method: requestOptions.method,

        snapshot,

        controller,
      });

      registered = true;

      logger.request({
        requestId,

        method: requestOptions.method,
      });

      while (true) {
        combined.signal.throwIfAborted();

        sessionAdapter.assertCurrent(snapshot);

        registry.update(requestId, {
          status: API_REQUEST_STATUS.RUNNING,

          attempts: attempt + 1,
        });

        try {
          const response = await transport.request({
            method: requestOptions.method,

            url: requestOptions.path,

            params: requestOptions.params,

            data: requestOptions.data,

            headers: requestOptions.headers,

            timeout: requestOptions.timeout,

            responseType: requestOptions.responseType,

            signal: combined.signal,

            validateStatus(status) {
              return (
                (status >= 200 && status < 300) ||
                (requestOptions.allowNotModified && status === 304)
              );
            },

            onUploadProgress: createProgressHandler(
              requestOptions.onUploadProgress,
              controller,
              null,
            ),

            onDownloadProgress: createProgressHandler(
              requestOptions.onDownloadProgress,

              controller,

              requestOptions.responseType === API_RESPONSE_TYPES.JSON
                ? API_LIMITS.MAX_METADATA_BYTES
                : API_LIMITS.MAX_DOWNLOAD_BYTES,
            ),

            jewelcadContext: {
              requestId,

              snapshot,

              csrf: requestOptions.csrf,
            },
          });

          sessionAdapter.assertCurrent(snapshot);

          combined.signal.throwIfAborted();

          const result =
            requestOptions.responseType === API_RESPONSE_TYPES.JSON || response.status === 304
              ? normalizeApiResponse(
                  response,

                  {
                    validate: requestOptions.validate,
                  },
                )
              : normalizeBinaryResponse(response, requestOptions);

          registry.update(requestId, {
            status: API_REQUEST_STATUS.SUCCESS,
          });

          logger.success({
            requestId,

            method: requestOptions.method,

            status: response.status,

            durationMs: Date.now() - startedAt,
          });

          return result;
        } catch (error) {
          const canRetry =
            !combined.signal.aborted &&
            shouldRetryApiRequest({
              method: requestOptions.method,

              error,

              attempt,

              maximumRetries: requestOptions.retryCount,

              retryConfig: config.retry,
            });

          if (!canRetry) {
            throw error;
          }

          const delay = calculateApiRetryDelay({
            attempt,

            error,

            retryConfig: config.retry,
          });

          if (delay === null) {
            throw error;
          }

          attempt += 1;

          registry.update(requestId, {
            status: API_REQUEST_STATUS.RETRYING,
          });

          logger.retry({
            requestId,

            method: request.method,

            attempt,

            status: error?.response?.status ?? null,
          });

          await waitForRetry(delay, combined.signal);
        }
      }
    } catch (error) {
      const normalized = normalizeApiError(error);

      registry.update(requestId, {
        status: normalized.cancelled ? API_REQUEST_STATUS.CANCELLED : API_REQUEST_STATUS.FAILED,
      });

      if (!normalized.cancelled && snapshot.generation === sessionAdapter.getGeneration()) {
        handleAuthenticationExpiry(normalized, snapshot);

        if (!requestOptions.silent) {
          notify(
            onError,

            normalized.toJSON(),
          );
        }

        logger.error({
          requestId,

          method: requestOptions.method,

          status: normalized.status,

          code: normalized.code,

          durationMs: Date.now() - startedAt,
        });
      }

      throw normalized;
    } finally {
      combined.dispose();

      if (registered) {
        registry.remove(requestId);
      }
    }
  }

  /* -------------------------------------------------------
     Public request interface
  ------------------------------------------------------- */

  async function request(options) {
    assertApi(!disposed && config.enabled, API_ERROR_CODES.DISABLED, 'The API client is disabled.');

    synchronizeSessionGeneration();

    const normalized = normalizeRequestOptions(options, config);

    const snapshot = sessionAdapter.capture({
      authenticated: normalized.authenticated,

      scope: normalized.scope,
    });

    assertApi(
      !snapshot.authenticated || expiredGeneration !== snapshot.generation,
      API_ERROR_CODES.SESSION_EXPIRED,
      'The current session has expired.',
    );

    normalized.signal?.throwIfAborted();

    const canDeduplicate =
      config.deduplication.enabled &&
      normalized.deduplicate &&
      normalized.method === API_HTTP_METHODS.GET &&
      normalized.responseType === API_RESPONSE_TYPES.JSON &&
      normalized.validate === validateQueryData &&
      !normalized.onDownloadProgress &&
      !normalized.allowNotModified &&
      !normalized.silent;

    if (!canDeduplicate) {
      return executeRequest(
        normalized,

        snapshot,

        normalized.signal,
      );
    }

    const key = createDeduplicationKey(normalized, snapshot);

    return deduplicator.execute(
      key,

      (sharedSignal) => executeRequest(normalized, snapshot, sharedSignal),

      normalized.signal,
    );
  }

  /* -------------------------------------------------------
     HTTP method helpers
  ------------------------------------------------------- */

  function get(path, options = {}) {
    return request({
      ...options,

      path,

      method: API_HTTP_METHODS.GET,
    });
  }

  function post(path, data, options = {}) {
    return request({
      ...options,

      path,

      data,

      method: API_HTTP_METHODS.POST,
    });
  }

  function put(path, data, options = {}) {
    return request({
      ...options,

      path,

      data,

      method: API_HTTP_METHODS.PUT,
    });
  }

  function patch(path, data, options = {}) {
    return request({
      ...options,

      path,

      data,

      method: API_HTTP_METHODS.PATCH,
    });
  }

  function remove(path, options = {}) {
    return request({
      ...options,

      path,

      method: API_HTTP_METHODS.DELETE,
    });
  }

  function head(path, options = {}) {
    return request({
      ...options,

      path,

      method: API_HTTP_METHODS.HEAD,

      validate: () => null,
    });
  }

  /* -------------------------------------------------------
     Metadata-only API helper
  ------------------------------------------------------- */

  async function getData(path, options = {}) {
    const response = await get(path, options);

    return response.data;
  }

  /* -------------------------------------------------------
     Paginated API helper
  ------------------------------------------------------- */

  async function getPaginated(path, parameters = {}, options = {}) {
    const params = createListParameters(parameters);

    const response = await get(path, {
      ...options,

      params,
    });

    const items = Array.isArray(response.data) ? response.data : response.data?.items;

    const pagination = response.pagination ?? response.data?.pagination;

    assertApi(
      Array.isArray(items) && isPlainObject(pagination),
      API_ERROR_CODES.INVALID_RESPONSE,
      'Invalid paginated API response.',
    );

    return createPaginatedResult({
      items,

      page: pagination.page,

      pageSize: pagination.pageSize,

      totalItems: pagination.totalItems,
    });
  }

  /* -------------------------------------------------------
     Generic multipart upload
  ------------------------------------------------------- */

  async function uploadFile(
    path,
    file,
    {
      fieldName = 'file',

      metadata = {},

      validateFile = validateCadImportFile,

      ...options
    } = {},
  ) {
    validateApiIdentifier(fieldName, 'Upload field name');

    const snapshot = sessionAdapter.capture({
      authenticated: options.authenticated !== false,

      scope: options.scope ?? null,
    });

    const fileMetadata = await validateFile(file);

    sessionAdapter.assertCurrent(snapshot);

    options.signal?.throwIfAborted();

    validateQueryData(metadata);

    const formData = new FormData();

    formData.append(
      fieldName,

      file,

      sanitizeFilename(fileMetadata.filename),
    );

    formData.append(
      'metadata',

      JSON.stringify({
        ...metadata,

        file: fileMetadata,
      }),
    );

    return post(path, formData, {
      ...options,

      scope: snapshot.scope,

      retry: false,

      deduplicate: false,

      timeout: options.timeout ?? appConfig.worker.timeout.exportMs,
    });
  }

  /* -------------------------------------------------------
     CAD import upload
  ------------------------------------------------------- */

  async function uploadCadFile(
    file,
    {
      projectId = null,

      sourceUnit = null,

      metadata = {},

      ...options
    } = {},
  ) {
    assertApi(
      appConfig.import.enabled || config.allowTestCadTransfer === true,
      API_ERROR_CODES.DISABLED,
      'CAD import is currently disabled.',
    );

    if (projectId !== null) {
      validateApiIdentifier(projectId, 'Project ID');
    }

    const format = getCanonicalCadFormat(getFileExtension(file?.name));

    if (
      appConfig.import.unitHandling.requireExplicitUnitForUnitlessFormats &&
      [CAD_FILE_FORMATS.STL, CAD_FILE_FORMATS.OBJ].includes(format)
    ) {
      assertApi(
        ['mm', 'cm', 'm', 'in', 'ft'].includes(sourceUnit),
        API_ERROR_CODES.INVALID_FILE,
        'The source measurement unit is required.',
      );
    }

    return uploadFile(
      API_ENDPOINTS.IMPORTS,

      file,

      {
        ...options,

        metadata: {
          ...metadata,

          projectId,

          sourceUnit,

          canonicalUnit: 'mm',

          serverValidationRequired: true,
        },
      },
    );
  }

  /* -------------------------------------------------------
     File download
  ------------------------------------------------------- */

  async function downloadFile(
    path,
    {
      filename = null,

      saveToDisk = false,

      ...options
    } = {},
  ) {
    const response = await get(path, {
      ...options,

      responseType: API_RESPONSE_TYPES.BLOB,

      retry: false,

      deduplicate: false,

      timeout: options.timeout ?? appConfig.worker.timeout.exportMs,
    });

    assertApi(
      response.data instanceof Blob,
      API_ERROR_CODES.DOWNLOAD_FAILED,
      'The server did not return a downloadable file.',
    );

    const result = {
      blob: response.data,

      filename: sanitizeFilename(filename ?? response.filename),

      size: response.size,

      contentType: response.contentType,

      metadata: response.metadata,
    };

    if (saveToDisk) {
      saveDownloadedFile(result);
    }

    return result;
  }

  /* -------------------------------------------------------
     CAD export download
  ------------------------------------------------------- */

  async function downloadCadExport(exportId, options = {}) {
    assertApi(
      appConfig.export.enabled || config.allowTestCadTransfer === true,
      API_ERROR_CODES.DISABLED,
      'CAD export is currently disabled.',
    );

    const path = buildApiPath(
      API_ENDPOINTS.EXPORTS,

      validateApiIdentifier(exportId, 'Export ID'),

      'download',
    );

    // The server must independently verify permissions,
    // revision approval, checksum and validation status.

    return downloadFile(path, {
      ...options,

      authenticated: true,
    });
  }

  /* -------------------------------------------------------
     Conditional metadata update
  ------------------------------------------------------- */

  function updateWithETag(path, data, etag, options = {}) {
    return patch(path, data, {
      ...options,

      etag: validateETag(etag, {
        allowWeak: false,
      }),

      retry: false,
    });
  }

  /* -------------------------------------------------------
     Conditional deletion
  ------------------------------------------------------- */

  function deleteWithETag(path, etag, options = {}) {
    return remove(path, {
      ...options,

      etag: validateETag(etag, {
        allowWeak: false,
      }),

      retry: false,
    });
  }

  /* -------------------------------------------------------
     Idempotent operation submission

     The backend must implement idempotency storage.
     The same key must be reused for a manual retry.
  ------------------------------------------------------- */

  function postWithIdempotency(
    path,
    data,
    {
      idempotencyKey = createIdempotencyKey(),

      ...options
    } = {},
  ) {
    const key = validateIdempotencyKey(idempotencyKey);

    return post(path, data, {
      ...options,

      idempotencyKey: key,

      retry: false,
    });
  }

  /* -------------------------------------------------------
     Authentication helpers
  ------------------------------------------------------- */

  async function login(credentials, options = {}) {
    assertApi(
      sessionAdapter.getScope() === null,
      API_ERROR_CODES.INVALID_SESSION,
      'Deactivate the current session before logging in.',
    );

    csrfManager.clear();

    // Login response must contain only public session
    // metadata. Authentication tokens are not accepted.
    return post(
      API_ENDPOINTS.AUTH.LOGIN,

      credentials,

      {
        ...options,

        authenticated: false,

        retry: false,

        deduplicate: false,
      },
    );
  }

  async function establishSession({
    userId,
    organizationId = null,
    sessionId = createRequestId(),
    role = null,
  }) {
    if (role !== null) {
      validateSessionRole(role);
    }

    const scope = validateApiSessionScope({
      userId,

      organizationId,

      sessionId,
    });

    const activatedScope = await activateQuerySession({
      ...scope,

      client: cacheClient,

      sessionManager,

      workspaceStore,
    });

    synchronizeSessionGeneration();

    return activatedScope;
  }

  async function logout({
    signal = null,

    revokeServerSession = true,
  } = {}) {
    const scope = sessionAdapter.getScope();

    if (!scope) {
      csrfManager.clear();

      return {
        localSessionCleared: true,

        serverSessionRevoked: false,
      };
    }

    let serverSessionRevoked = false;

    let logoutError = null;

    try {
      if (revokeServerSession && config.enabled) {
        await post(
          API_ENDPOINTS.AUTH.LOGOUT,

          {},

          {
            scope,

            signal,

            retry: false,

            silent: true,
          },
        );

        serverSessionRevoked = true;
      }
    } catch (error) {
      logoutError = normalizeApiError(error);
    } finally {
      if (areApiSessionsEqual(scope, sessionAdapter.getScope())) {
        registry.cancelAll();

        deduplicator.clear();

        csrfManager.clear();

        await deactivateQuerySession({
          expectedScope: scope,

          client: cacheClient,

          sessionManager,

          workspaceStore,

          clearWorkspace: true,
        });

        synchronizeSessionGeneration();
      }
    }

    return {
      localSessionCleared: !areApiSessionsEqual(scope, sessionAdapter.getScope()),

      serverSessionRevoked,

      error: logoutError?.toJSON() ?? null,
    };
  }

  /* -------------------------------------------------------
     Request cancellation and cleanup
  ------------------------------------------------------- */

  function cancelRequest(requestId) {
    validateApiIdentifier(requestId);

    return registry.cancel(requestId);
  }

  function cancelAllRequests() {
    deduplicator.clear();

    return registry.cancelAll();
  }

  function clearSessionResources(expectedScope = null) {
    const currentScope = sessionAdapter.getScope();

    if (expectedScope && currentScope && !areApiSessionsEqual(expectedScope, currentScope)) {
      return false;
    }

    cancelAllRequests();

    csrfManager.clear();

    return true;
  }

  /* -------------------------------------------------------
     API client diagnostics
  ------------------------------------------------------- */

  function getDiagnostics() {
    return Object.freeze({
      enabled: config.enabled,

      disposed,

      sessionActive: sessionAdapter.getScope() !== null,

      sessionGeneration: sessionAdapter.getGeneration(),

      csrfTokenAvailable: csrfManager.hasToken(),

      deduplicatedRequests: deduplicator.getSize(),

      ...registry.getDiagnostics(),
    });
  }

  /* -------------------------------------------------------
     Client disposal
  ------------------------------------------------------- */

  function dispose() {
    if (disposed) {
      return;
    }

    disposed = true;

    cancelAllRequests();

    csrfManager.clear();

    transport.interceptors.request.eject(requestInterceptorId);

    transport.interceptors.response.eject(responseInterceptorId);
  }

  /* -------------------------------------------------------
     Public client instance
  ------------------------------------------------------- */

  return Object.freeze({
    request,

    get,

    getData,

    post,

    put,

    patch,

    delete: remove,

    head,

    getPaginated,

    uploadFile,

    uploadCadFile,

    downloadFile,

    downloadCadExport,

    updateWithETag,

    deleteWithETag,

    postWithIdempotency,

    login,

    logout,

    establishSession,

    cancelRequest,

    cancelAllRequests,

    clearSessionResources,

    getDiagnostics,

    dispose,
  });
}

/* =========================================================
   CENTRALIZED API CLIENT
========================================================= */

export const apiClient = createApiClient();

/* =========================================================
   PROJECT API HELPERS
========================================================= */

export function createProjectApi(client = apiClient) {
  return Object.freeze({
    list(parameters = {}, options = {}) {
      return client.getPaginated(
        API_ENDPOINTS.PROJECTS,

        parameters,

        options,
      );
    },

    get(projectId, options = {}) {
      return client.get(
        buildProjectApiPath(projectId),

        options,
      );
    },

    getData(projectId, options = {}) {
      return client.getData(
        buildProjectApiPath(projectId),

        options,
      );
    },

    create(data, options = {}) {
      return client.postWithIdempotency(
        API_ENDPOINTS.PROJECTS,

        data,

        options,
      );
    },

    update(projectId, data, etag, options = {}) {
      return client.updateWithETag(
        buildProjectApiPath(projectId),

        data,

        etag,

        options,
      );
    },

    archive(projectId, etag, options = {}) {
      return client.post(
        buildProjectApiPath(projectId, 'archive'),

        {},

        {
          ...options,

          etag,

          retry: false,
        },
      );
    },

    restore(projectId, etag, options = {}) {
      return client.post(
        buildProjectApiPath(projectId, 'restore'),

        {},

        {
          ...options,

          etag,

          retry: false,
        },
      );
    },

    duplicate(projectId, data = {}, options = {}) {
      return client.postWithIdempotency(
        buildProjectApiPath(projectId, 'duplicate'),

        data,

        options,
      );
    },

    remove(projectId, etag, options = {}) {
      return client.deleteWithETag(
        buildProjectApiPath(projectId),

        etag,

        options,
      );
    },
  });
}

/* =========================================================
   REVISION API HELPERS
========================================================= */

export function createRevisionApi(client = apiClient) {
  return Object.freeze({
    list(projectId, parameters = {}, options = {}) {
      return client.getPaginated(
        buildProjectApiPath(projectId, 'revisions'),

        parameters,

        options,
      );
    },

    get(projectId, revisionId, options = {}) {
      return client.get(
        buildRevisionApiPath(projectId, revisionId),

        options,
      );
    },

    getMetadata(projectId, revisionId, options = {}) {
      return client.getData(
        buildRevisionApiPath(projectId, revisionId, 'metadata'),

        options,
      );
    },

    create(projectId, data, options = {}) {
      return client.postWithIdempotency(
        buildProjectApiPath(projectId, 'revisions'),

        data,

        options,
      );
    },

    save(projectId, revisionId, data, etag, options = {}) {
      return client.updateWithETag(
        buildRevisionApiPath(projectId, revisionId),

        data,

        etag,

        options,
      );
    },

    submitForReview(projectId, revisionId, etag, options = {}) {
      return client.post(
        buildRevisionApiPath(projectId, revisionId, 'submit-review'),

        {},

        {
          ...options,

          etag,

          retry: false,
        },
      );
    },

    requestValidation(projectId, revisionId, data, options = {}) {
      return client.postWithIdempotency(
        buildRevisionApiPath(projectId, revisionId, 'validate'),

        data,

        options,
      );
    },
  });
}

/* =========================================================
   GENERIC MASTER DATA API
========================================================= */

export function createMasterDataApi(endpoint, client = apiClient) {
  const root = normalizeApiPath(endpoint);

  return Object.freeze({
    list(parameters = {}, options = {}) {
      return client.getPaginated(
        root,

        parameters,

        options,
      );
    },

    get(entityId, options = {}) {
      return client.getData(
        buildApiPath(root, validateApiIdentifier(entityId)),

        options,
      );
    },

    create(data, options = {}) {
      return client.postWithIdempotency(
        root,

        data,

        options,
      );
    },

    update(entityId, data, etag, options = {}) {
      return client.updateWithETag(
        buildApiPath(root, validateApiIdentifier(entityId)),

        data,

        etag,

        options,
      );
    },

    remove(entityId, etag, options = {}) {
      return client.deleteWithETag(
        buildApiPath(root, validateApiIdentifier(entityId)),

        etag,

        options,
      );
    },
  });
}

/* =========================================================
   MODULE API EXPORTS
========================================================= */

export const projectApi = createProjectApi();

export const revisionApi = createRevisionApi();

export const materialApi = createMasterDataApi(API_ENDPOINTS.MATERIALS);

export const gemstoneApi = createMasterDataApi(API_ENDPOINTS.GEMSTONES);

export const templateApi = createMasterDataApi(API_ENDPOINTS.TEMPLATES);

export const componentApi = createMasterDataApi(API_ENDPOINTS.COMPONENTS);

export const settingBuilderApi = createMasterDataApi(API_ENDPOINTS.SETTINGS_BUILDER);

export const manufacturingApi = createMasterDataApi(API_ENDPOINTS.MANUFACTURING);

/* =========================================================
   TANSTACK QUERY INTEGRATION

   React Query owns retries for query-managed requests.
   Axios retries are disabled to prevent retry multiplication.
========================================================= */

export function createApiQueryFunction({
  path,

  params = {},

  client = apiClient,

  authenticated = true,

  validate = validateQueryData,
}) {
  return async ({
    signal,

    scope,

    pageParam,
  } = {}) => {
    const requestParams = typeof params === 'function' ? params(pageParam) : params;

    return client.getData(path, {
      params: requestParams,

      signal,

      scope,

      authenticated,

      validate,

      retry: false,
    });
  };
}

export function createApiPaginatedQueryFunction({
  path,

  parameters = {},

  client = apiClient,
}) {
  return async ({
    signal,

    scope,

    pageParam,
  } = {}) => {
    const resolvedParameters =
      typeof parameters === 'function' ? parameters(pageParam) : parameters;

    return client.getPaginated(
      path,

      {
        ...resolvedParameters,

        ...(pageParam === undefined ? {} : { page: pageParam }),
      },

      {
        signal,

        scope,

        retry: false,
      },
    );
  };
}

export function createApiMutationFunction({
  path,

  method = API_HTTP_METHODS.POST,

  client = apiClient,

  resolveBody = (variables) => variables,

  resolveETag = null,

  resolveIdempotencyKey = null,
}) {
  const normalizedMethod = normalizeHttpMethod(method);

  assertApi(
    isMutationHttpMethod(normalizedMethod),
    API_ERROR_CODES.INVALID_METHOD,
    'An API mutation requires a mutation HTTP method.',
  );

  return async (
    variables,
    {
      signal,

      scope,
    } = {},
  ) => {
    const requestPath = typeof path === 'function' ? path(variables) : path;

    const response = await client.request({
      path: requestPath,

      method: normalizedMethod,

      data: resolveBody(variables),

      signal,

      scope,

      retry: false,

      ...(typeof resolveETag === 'function'
        ? {
            etag: resolveETag(variables),
          }
        : {}),

      ...(typeof resolveIdempotencyKey === 'function'
        ? {
            idempotencyKey: resolveIdempotencyKey(variables),
          }
        : {}),
    });

    return validateQueryData(response.data);
  };
}

export async function executeApiMutationAndInvalidate({
  execute,

  keys = [],

  client = queryClient,

  sessionManager = querySessionManager,
}) {
  const scope = sessionManager.getScope();

  const generation = sessionManager.getGeneration();

  assertApi(
    scope !== null,
    API_ERROR_CODES.INVALID_SESSION,
    'An authenticated session is required.',
  );

  const result = await execute();

  sessionManager.assertCurrent(scope, generation);

  if (keys.length > 0) {
    await invalidateQueryKeys(keys, {
      client,

      sessionManager,
    });
  }

  sessionManager.assertCurrent(scope, generation);

  return result;
}

/* =========================================================
   REDUX SERVICE REGISTRATION
========================================================= */

export function createApiClientService({
  client = apiClient,

  sessionManager = querySessionManager,
} = {}) {
  function matchesContext(context = {}) {
    const scope = sessionManager.getScope();

    if (!scope) {
      return true;
    }

    if (context.userId && context.userId !== scope.userId) {
      return false;
    }

    if (context.organizationId && context.organizationId !== scope.organizationId) {
      return false;
    }

    if (context.sessionId && context.sessionId !== scope.sessionId) {
      return false;
    }

    return true;
  }

  function reset(context = {}) {
    context.signal?.throwIfAborted();

    if (!matchesContext(context)) {
      return false;
    }

    return client.clearSessionResources(sessionManager.getScope());
  }

  return Object.freeze({
    reset,

    clear: reset,

    cancel: reset,

    getDiagnostics() {
      return client.getDiagnostics();
    },
  });
}

export function registerApiClientService(options = {}) {
  const serviceNames = reduxStore.STORE_SERVICE_NAMES ?? {};

  const serviceName = serviceNames.API_CLIENT ?? serviceNames.API ?? serviceNames.HTTP_CLIENT;

  assertApi(
    typeof serviceName === 'string' && typeof reduxStore.registerStoreService === 'function',
    API_ERROR_CODES.INVALID_CONFIGURATION,
    'The Redux API service registry is not configured.',
  );

  return reduxStore.registerStoreService(
    serviceName,

    createApiClientService(options),
  );
}

/* =========================================================
   ISOLATED TEST SESSION MANAGER
========================================================= */

function createTestSessionManager() {
  let scope = null;

  let generation = 0;

  let controller = new AbortController();

  function rotateGeneration() {
    controller.abort();

    controller = new AbortController();

    generation += 1;
  }

  return {
    getScope() {
      return scope;
    },

    getGeneration() {
      return generation;
    },

    getSignal() {
      return controller.signal;
    },

    setScope(nextScope) {
      rotateGeneration();

      scope = Object.freeze({
        ...validateApiSessionScope(nextScope),
      });

      return scope;
    },

    clearScope() {
      rotateGeneration();

      scope = null;
    },

    isCurrent(expectedScope, expectedGeneration) {
      return generation === expectedGeneration && areApiSessionsEqual(scope, expectedScope);
    },

    assertCurrent(expectedScope, expectedGeneration) {
      assertApi(
        this.isCurrent(expectedScope, expectedGeneration),
        API_ERROR_CODES.SESSION_CHANGED,
        'The test session has changed.',
      );
    },
  };
}

/* =========================================================
   TEST API CLIENT FACTORY
========================================================= */

export function createTestApiClient({
  adapter,

  cacheClient = null,

  config = {},

  onError = null,

  onUnauthorized = null,
} = {}) {
  assertApi(
    typeof adapter === 'function',
    API_ERROR_CODES.INVALID_CONFIGURATION,
    'An isolated Axios test adapter is required.',
  );

  const sessionManager = createTestSessionManager();

  const isolatedCacheClient = cacheClient ?? {
    cancelQueries: async () => {},

    removeQueries: () => {},

    getMutationCache() {
      return {
        getAll: () => [],
        remove: () => {},
      };
    },

    setQueryDefaults: () => {},
  };

  const workspaceStore = {
    getState() {
      return {
        resetWorkspace() {},
      };
    },
  };

  const client = createApiClient({
    adapter,

    sessionManager,

    cacheClient: isolatedCacheClient,

    workspaceStore,

    onError,

    onUnauthorized,

    logger: createApiLogger({
      enabled: false,
    }),

    config: {
      ...config,

      enabled: true,

      baseURL: config.baseURL ?? 'https://api.jewelcad.test/api/v1',

      requireHTTPS: true,

      withCredentials: true,

      allowTestCadTransfer: true,

      retry: {
        ...config.retry,

        count: config.retry?.count ?? 0,
      },
    },
  });

  return {
    client,

    sessionManager,

    activateSession({
      userId = 'test-user',

      organizationId = 'test-organization',

      sessionId = createRequestId(),
    } = {}) {
      client.clearSessionResources();

      return sessionManager.setScope({
        userId,

        organizationId,

        sessionId,
      });
    },

    clearSession() {
      sessionManager.clearScope();

      client.clearSessionResources();
    },

    dispose() {
      sessionManager.clearScope();

      client.dispose();
    },
  };
}

/* =========================================================
   DEFAULT EXPORT
========================================================= */

export default apiClient;

/* =========================================================
   IMPLEMENTATION NOTES AND CURRENT LIMITATIONS

   1. Authentication uses HTTP-only cookies.
      No access tokens or refresh tokens are stored
      in localStorage, sessionStorage or IndexedDB.

   2. Cookie authentication requires the backend to
      implement Secure, HttpOnly and appropriate
      SameSite cookie attributes.

   3. The proposed CSRF endpoint is GET /auth/csrf.
      It must return a session-bound CSRF token.
      The backend must validate X-CSRF-Token.

   4. Endpoint paths and response envelopes are
      proposed frontend contracts. Backend endpoints
      have not been implemented or verified.

   5. Axios automatically retries safe HTTP methods
      only. Mutations are never automatically retried.

   6. TanStack Query-managed requests disable Axios
      retries to prevent duplicate retry layers.

   7. The server must implement ETag, If-Match and
      idempotency-key enforcement.

   8. Request cancellation cannot undo a mutation
      already committed by the backend.

   9. GET deduplication is restricted to JSON metadata
      requests with matching session, parameters,
      headers, timeout and retry configuration.

   10. Browser redirect behavior is controlled by the
       browser. Axios maxRedirects does not prevent
       browser redirects. The backend must not redirect
       authenticated API requests to external origins.

   11. CAD signature checks are preliminary heuristics,
       not geometry parsing or manufacturing validation.
       Some legitimate file variants may require
       additional format-specific inspection.

   12. GLTF external references, OBJ material references,
       malicious CAD content and decompression limits
       require isolated backend validation.

   13. File size limits checked in the browser cannot
       replace server and reverse-proxy limits.
       Browser downloads may allocate memory before
       progress callbacks or final size checks execute.

   14. Binary downloads must not be placed in
       TanStack Query or persisted Redux state.

   15. Metadata validation rejects known sensitive
       fields and unsupported binary objects.
       Explicit response DTO schemas are still required
       to prevent unexpected secrets or encoded geometry.

   16. Session activation must occur only after
       successful server authentication.

   17. Redux authentication state must be synchronized
       by the authentication controller. Register the
       onUnauthorized callback when constructing the
       application API client.

   18. A failed server logout may leave an HTTP-only
       session cookie active. The frontend cannot delete
       that cookie directly. Server logout must be
       retried or the server session revoked.

   19. Register registerApiClientService() during
       AppProviders initialization.

   20. The exact Redux API service registry name has
       not been independently verified. Compatibility
       checks fail explicitly when no supported name
       is available.

   21. Existing configuration and service files have
       been preserved. This source has not been executed
       against the user's local repository.

   22. Backend authorization, session expiry handling,
       CORS, CSRF, file scanning and production export
       validation require subsequent implementation.
========================================================= */

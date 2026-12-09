// web/src/components/common/ErrorBoundary.jsx

/* eslint-disable react-refresh/only-export-components -- This module intentionally exports error-boundary utilities, contexts, hooks, and components. */

import {
  Component,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { useDispatch } from 'react-redux';
import { useLocation } from 'react-router-dom';

import {
  Alert,
  AlertTitle,
  Box,
  Button,
  Chip,
  Collapse,
  Divider,
  Paper,
  Stack,
  Typography,
} from '@mui/material';

import { alpha, useTheme } from '@mui/material/styles';

import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import RefreshIcon from '@mui/icons-material/Refresh';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import CodeIcon from '@mui/icons-material/Code';
import MemoryIcon from '@mui/icons-material/Memory';
import WifiOffIcon from '@mui/icons-material/WifiOff';
import SecurityIcon from '@mui/icons-material/Security';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';

import appConfig from '../../config/appConfig.js';

import { appActions } from '../../store/slices/appSlice.js';

/**
 * JewelCAD Studio — Application Error Boundary
 *
 * Integration decisions:
 *
 * 1. AppProviders remains responsible for root-provider failures.
 * 2. This boundary protects routes, modules and CAD workspaces.
 * 3. Redux reporting uses the existing appActions.reportError action.
 * 4. ThemeContext integration is inherited through Material UI.
 * 5. Asynchronous failures require explicit reporting.
 * 6. CAD recovery must be supplied by the owning workspace.
 * 7. No native CAD recovery is simulated.
 * 8. Recovery never automatically deletes project data.
 * 9. Production diagnostics exclude raw error messages and stacks.
 * 10. Local integration and browser verification remain pending.
 */

export const ERROR_BOUNDARY_VERSION = '1.0.0';

/* =========================================================
 * Environment configuration
 * ======================================================= */

const runtime = appConfig.app?.runtime ?? {};

const IS_PRODUCTION = import.meta.env?.PROD === true || runtime.isProduction === true;

const IS_DEVELOPMENT =
  !IS_PRODUCTION && (import.meta.env?.DEV === true || runtime.isDevelopment === true);

const DEFAULT_HOME_ROUTE = appConfig.routing?.defaultRoute ?? '/dashboard';

/* =========================================================
 * Error constants
 * ======================================================= */

export const ERROR_CODES = Object.freeze({
  UNKNOWN: 'UNKNOWN_ERROR',

  APPLICATION: 'APPLICATION_ERROR',

  RENDER: 'RENDER_ERROR',

  COMPONENT: 'COMPONENT_ERROR',

  ROUTE: 'ROUTE_ERROR',

  MODULE: 'MODULE_ERROR',

  NETWORK: 'NETWORK_ERROR',

  API: 'API_ERROR',

  REQUEST_TIMEOUT: 'REQUEST_TIMEOUT',

  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',

  AUTHENTICATION: 'AUTHENTICATION_ERROR',

  AUTHORIZATION: 'AUTHORIZATION_ERROR',

  VALIDATION: 'VALIDATION_ERROR',

  CONFIGURATION: 'CONFIGURATION_ERROR',

  STORAGE: 'STORAGE_ERROR',

  RECOVERY: 'RECOVERY_ERROR',

  CHUNK_LOAD: 'CHUNK_LOAD_ERROR',

  CAD_KERNEL: 'CAD_KERNEL_ERROR',

  CAD_WORKER: 'CAD_WORKER_ERROR',

  CAD_WORKER_TIMEOUT: 'CAD_WORKER_TIMEOUT',

  CAD_WORKER_CRASH: 'CAD_WORKER_CRASH',

  CAD_PROTOCOL: 'CAD_PROTOCOL_ERROR',

  CAD_GEOMETRY: 'CAD_GEOMETRY_ERROR',

  CAD_MODEL_RESTORE_REQUIRED: 'CAD_MODEL_RESTORE_REQUIRED',

  CAD_MODEL_VERSION_CONFLICT: 'CAD_MODEL_VERSION_CONFLICT',

  CAD_OPERATION_UNSUPPORTED: 'CAD_OPERATION_UNSUPPORTED',

  WASM_INITIALIZATION: 'WASM_INITIALIZATION_ERROR',

  WASM_MEMORY: 'WASM_MEMORY_ERROR',

  WEBGL: 'WEBGL_ERROR',

  WEBGL_CONTEXT_LOST: 'WEBGL_CONTEXT_LOST',

  RESET_FAILED: 'ERROR_BOUNDARY_RESET_FAILED',

  RECOVERY_FAILED: 'ERROR_BOUNDARY_RECOVERY_FAILED',

  RETRY_LIMIT_REACHED: 'ERROR_BOUNDARY_RETRY_LIMIT_REACHED',
});

export const ERROR_CATEGORIES = Object.freeze({
  APPLICATION: 'application',
  COMPONENT: 'component',
  ROUTE: 'route',
  NETWORK: 'network',
  SECURITY: 'security',
  STORAGE: 'storage',
  VALIDATION: 'validation',
  CONFIGURATION: 'configuration',
  CAD: 'cad',
  WORKER: 'worker',
  GRAPHICS: 'graphics',
  UNKNOWN: 'unknown',
});

export const ERROR_SEVERITIES = Object.freeze({
  INFO: 'info',
  WARNING: 'warning',
  ERROR: 'error',
  CRITICAL: 'critical',
});

export const ERROR_BOUNDARY_SCOPES = Object.freeze({
  APPLICATION: 'application',
  PAGE: 'page',
  ROUTE: 'route',
  MODULE: 'module',
  COMPONENT: 'component',
  WORKSPACE: 'workspace',
  VIEWPORT: 'viewport',
  CAD_KERNEL: 'cad-kernel',
  CAD_WORKER: 'cad-worker',
});

export const ERROR_BOUNDARY_STATUS = Object.freeze({
  READY: 'ready',
  FAILED: 'failed',
  RECOVERING: 'recovering',
  RECOVERY_FAILED: 'recovery_failed',
  RETRY_LIMIT_REACHED: 'retry_limit_reached',
});

export const ERROR_RECOVERY_ACTIONS = Object.freeze({
  RETRY: 'retry',
  RESET: 'reset',
  ROUTE_CHANGE: 'route-change',
  RECOVER_WORKER: 'recover-worker',
  RECOVER_WORKSPACE: 'recover-workspace',
  RELOAD: 'reload',
});

export const ERROR_BOUNDARY_VARIANTS = Object.freeze({
  PAGE: 'page',
  PANEL: 'panel',
  INLINE: 'inline',
});

export const ERROR_BOUNDARY_CONFIG = Object.freeze({
  version: ERROR_BOUNDARY_VERSION,

  maximumRetries: 3,

  maximumErrorMessageLength: 500,

  maximumStackLength: 4_000,

  maximumComponentStackLength: 3_000,

  maximumBoundaryNameLength: 100,

  maximumResetKeys: 20,

  recoveryTimeoutMs: 60_000,

  defaultScope: ERROR_BOUNDARY_SCOPES.COMPONENT,

  defaultVariant: ERROR_BOUNDARY_VARIANTS.PANEL,

  developmentDiagnostics: IS_DEVELOPMENT,

  productionSanitization: true,

  reportToRedux: true,

  reportToConsole: IS_DEVELOPMENT && appConfig.logging?.consoleEnabled !== false,

  automaticRetry: false,

  automaticPageReload: false,

  automaticProjectDeletion: false,

  automaticNativeModelRestoration: false,

  includeRawProductionErrors: false,

  includeProductionStackTraces: false,

  defaultHomeRoute: DEFAULT_HOME_ROUTE,
});

/* =========================================================
 * Error definitions
 * ======================================================= */

const DEFAULT_ERROR_DEFINITION = Object.freeze({
  category: ERROR_CATEGORIES.APPLICATION,

  severity: ERROR_SEVERITIES.ERROR,

  title: 'Something went wrong',

  message: 'This part of JewelCAD Studio encountered an unexpected error.',

  recoverable: true,

  requiresRecovery: false,

  allowReload: false,
});

function defineError(overrides = {}) {
  return Object.freeze({
    ...DEFAULT_ERROR_DEFINITION,
    ...overrides,
  });
}

export const ERROR_DEFINITIONS = Object.freeze({
  [ERROR_CODES.UNKNOWN]: DEFAULT_ERROR_DEFINITION,

  [ERROR_CODES.APPLICATION]: defineError({
    title: 'Application error',
  }),

  [ERROR_CODES.RENDER]: defineError({
    category: ERROR_CATEGORIES.COMPONENT,

    title: 'Unable to display this section',

    message: 'The interface encountered an unexpected rendering error.',
  }),

  [ERROR_CODES.COMPONENT]: defineError({
    category: ERROR_CATEGORIES.COMPONENT,

    title: 'Component unavailable',
  }),

  [ERROR_CODES.ROUTE]: defineError({
    category: ERROR_CATEGORIES.ROUTE,

    title: 'Unable to open this page',

    message: 'The requested page could not be displayed.',
  }),

  [ERROR_CODES.MODULE]: defineError({
    title: 'Module unavailable',

    message: 'This module could not be loaded successfully.',
  }),

  [ERROR_CODES.NETWORK]: defineError({
    category: ERROR_CATEGORIES.NETWORK,

    severity: ERROR_SEVERITIES.WARNING,

    title: 'Connection interrupted',

    message: 'Check your internet connection and try again.',
  }),

  [ERROR_CODES.API]: defineError({
    category: ERROR_CATEGORIES.NETWORK,

    title: 'Service request failed',

    message: 'The requested service could not complete the operation.',
  }),

  [ERROR_CODES.REQUEST_TIMEOUT]: defineError({
    category: ERROR_CATEGORIES.NETWORK,

    severity: ERROR_SEVERITIES.WARNING,

    title: 'Request timed out',

    message: 'The service took too long to respond. Please try again.',
  }),

  [ERROR_CODES.SERVICE_UNAVAILABLE]: defineError({
    category: ERROR_CATEGORIES.NETWORK,

    title: 'Service temporarily unavailable',

    message: 'The requested service is currently unavailable.',
  }),

  [ERROR_CODES.AUTHENTICATION]: defineError({
    category: ERROR_CATEGORIES.SECURITY,

    severity: ERROR_SEVERITIES.WARNING,

    title: 'Authentication required',

    message: 'Your session may have expired. Sign in again to continue.',

    recoverable: false,
  }),

  [ERROR_CODES.AUTHORIZATION]: defineError({
    category: ERROR_CATEGORIES.SECURITY,

    title: 'Access restricted',

    message: 'You do not have permission to access this resource.',

    recoverable: false,
  }),

  [ERROR_CODES.VALIDATION]: defineError({
    category: ERROR_CATEGORIES.VALIDATION,

    severity: ERROR_SEVERITIES.WARNING,

    title: 'Validation failed',

    message: 'The supplied data could not be validated.',
  }),

  [ERROR_CODES.CONFIGURATION]: defineError({
    category: ERROR_CATEGORIES.CONFIGURATION,

    severity: ERROR_SEVERITIES.CRITICAL,

    title: 'Configuration error',

    message: 'The application configuration requires attention.',

    recoverable: false,
  }),

  [ERROR_CODES.STORAGE]: defineError({
    category: ERROR_CATEGORIES.STORAGE,

    title: 'Local storage unavailable',

    message:
      'Local application data could not be accessed. Unsaved changes may not be recoverable.',
  }),

  [ERROR_CODES.RECOVERY]: defineError({
    category: ERROR_CATEGORIES.STORAGE,

    title: 'Recovery unavailable',

    message: 'The application could not restore the requested recovery data.',

    requiresRecovery: true,
  }),

  [ERROR_CODES.CHUNK_LOAD]: defineError({
    category: ERROR_CATEGORIES.APPLICATION,

    title: 'Application resources unavailable',

    message:
      'Required application resources could not be loaded. A newer application version may be available.',

    allowReload: true,
  }),

  [ERROR_CODES.CAD_KERNEL]: defineError({
    category: ERROR_CATEGORIES.CAD,

    title: 'CAD kernel unavailable',

    message: 'The native geometry engine could not complete the requested operation.',

    requiresRecovery: true,
  }),

  [ERROR_CODES.CAD_WORKER]: defineError({
    category: ERROR_CATEGORIES.WORKER,

    title: 'Geometry worker interrupted',

    message: 'Communication with the geometry worker was interrupted.',

    requiresRecovery: true,
  }),

  [ERROR_CODES.CAD_WORKER_TIMEOUT]: defineError({
    category: ERROR_CATEGORIES.WORKER,

    title: 'Geometry operation timed out',

    message: 'The geometry worker did not respond within the permitted time.',

    requiresRecovery: true,
  }),

  [ERROR_CODES.CAD_WORKER_CRASH]: defineError({
    category: ERROR_CATEGORIES.WORKER,

    severity: ERROR_SEVERITIES.CRITICAL,

    title: 'Geometry worker stopped',

    message:
      'The geometry worker stopped unexpectedly. The native model must be checked before modelling resumes.',

    requiresRecovery: true,
  }),

  [ERROR_CODES.CAD_PROTOCOL]: defineError({
    category: ERROR_CATEGORIES.WORKER,

    severity: ERROR_SEVERITIES.CRITICAL,

    title: 'CAD protocol incompatibility',

    message:
      'The application and geometry worker could not establish a compatible communication protocol.',

    recoverable: false,
  }),

  [ERROR_CODES.CAD_GEOMETRY]: defineError({
    category: ERROR_CATEGORIES.CAD,

    title: 'Geometry operation failed',

    message:
      'The requested geometry operation could not be completed. The model must be checked before further editing.',

    requiresRecovery: true,
  }),

  [ERROR_CODES.CAD_MODEL_RESTORE_REQUIRED]: defineError({
    category: ERROR_CATEGORIES.CAD,

    severity: ERROR_SEVERITIES.WARNING,

    title: 'Model restoration required',

    message:
      'The native CAD model must be restored from a validated project revision before modelling can continue.',

    requiresRecovery: true,
  }),

  [ERROR_CODES.CAD_MODEL_VERSION_CONFLICT]: defineError({
    category: ERROR_CATEGORIES.CAD,

    severity: ERROR_SEVERITIES.WARNING,

    title: 'Model version conflict',

    message: 'The requested operation does not match the current model version.',

    requiresRecovery: true,
  }),

  [ERROR_CODES.CAD_OPERATION_UNSUPPORTED]: defineError({
    category: ERROR_CATEGORIES.CAD,

    severity: ERROR_SEVERITIES.WARNING,

    title: 'CAD operation unavailable',

    message: 'This operation is not supported by the currently verified native CAD capabilities.',

    recoverable: false,
  }),

  [ERROR_CODES.WASM_INITIALIZATION]: defineError({
    category: ERROR_CATEGORIES.CAD,

    title: 'Geometry engine initialization failed',

    message: 'The WebAssembly geometry engine could not be initialized.',

    requiresRecovery: true,
  }),

  [ERROR_CODES.WASM_MEMORY]: defineError({
    category: ERROR_CATEGORIES.CAD,

    severity: ERROR_SEVERITIES.CRITICAL,

    title: 'Geometry memory limit reached',

    message:
      'The geometry engine could not allocate the required memory. Model restoration may be necessary.',

    requiresRecovery: true,
  }),

  [ERROR_CODES.WEBGL]: defineError({
    category: ERROR_CATEGORIES.GRAPHICS,

    title: '3D graphics unavailable',

    message: 'The graphics renderer could not complete the requested operation.',
  }),

  [ERROR_CODES.WEBGL_CONTEXT_LOST]: defineError({
    category: ERROR_CATEGORIES.GRAPHICS,

    severity: ERROR_SEVERITIES.WARNING,

    title: 'Graphics context interrupted',

    message: 'The 3D graphics context was interrupted. The viewport may need to be recreated.',
  }),

  [ERROR_CODES.RESET_FAILED]: defineError({
    title: 'Unable to reset this section',

    message: 'The requested reset operation could not be completed.',
  }),

  [ERROR_CODES.RECOVERY_FAILED]: defineError({
    title: 'Recovery attempt failed',

    message: 'The recovery operation did not complete successfully.',

    requiresRecovery: true,
  }),

  [ERROR_CODES.RETRY_LIMIT_REACHED]: defineError({
    severity: ERROR_SEVERITIES.WARNING,

    title: 'Retry limit reached',

    message:
      'Repeated recovery attempts were unsuccessful. Further automatic retries have been stopped.',

    recoverable: false,
  }),
});

/* =========================================================
 * Error aliases
 *
 * Unknown worker codes are not treated as verified
 * recoverable native failures.
 * ======================================================= */

const ERROR_CODE_ALIASES = Object.freeze({
  ERR_NETWORK: ERROR_CODES.NETWORK,

  ECONNABORTED: ERROR_CODES.REQUEST_TIMEOUT,

  ETIMEDOUT: ERROR_CODES.REQUEST_TIMEOUT,

  TIMEOUT: ERROR_CODES.REQUEST_TIMEOUT,

  REQUEST_TIMEOUT: ERROR_CODES.REQUEST_TIMEOUT,

  UNAUTHORIZED: ERROR_CODES.AUTHENTICATION,

  FORBIDDEN: ERROR_CODES.AUTHORIZATION,

  WORKER_ERROR: ERROR_CODES.CAD_WORKER,

  WORKER_CRASH: ERROR_CODES.CAD_WORKER_CRASH,

  WORKER_CRASHED: ERROR_CODES.CAD_WORKER_CRASH,

  WORKER_TIMEOUT: ERROR_CODES.CAD_WORKER_TIMEOUT,

  WORKER_TERMINATED: ERROR_CODES.CAD_WORKER_CRASH,

  KERNEL_NOT_READY: ERROR_CODES.CAD_KERNEL,

  KERNEL_INITIALIZATION_FAILED: ERROR_CODES.CAD_KERNEL,

  PROTOCOL_MISMATCH: ERROR_CODES.CAD_PROTOCOL,

  PROTOCOL_VERSION_MISMATCH: ERROR_CODES.CAD_PROTOCOL,

  INVALID_PROTOCOL: ERROR_CODES.CAD_PROTOCOL,

  MODEL_RESTORE_REQUIRED: ERROR_CODES.CAD_MODEL_RESTORE_REQUIRED,

  RESTORE_REQUIRED: ERROR_CODES.CAD_MODEL_RESTORE_REQUIRED,

  STALE_MODEL_VERSION: ERROR_CODES.CAD_MODEL_VERSION_CONFLICT,

  MODEL_VERSION_CONFLICT: ERROR_CODES.CAD_MODEL_VERSION_CONFLICT,

  UNSUPPORTED_COMMAND: ERROR_CODES.CAD_OPERATION_UNSUPPORTED,

  UNSUPPORTED_OPERATION: ERROR_CODES.CAD_OPERATION_UNSUPPORTED,

  NATIVE_OPERATION_FAILED: ERROR_CODES.CAD_GEOMETRY,

  WASM_INIT_FAILED: ERROR_CODES.WASM_INITIALIZATION,

  WASM_INITIALIZATION_FAILED: ERROR_CODES.WASM_INITIALIZATION,

  OUT_OF_MEMORY: ERROR_CODES.WASM_MEMORY,

  WASM_OUT_OF_MEMORY: ERROR_CODES.WASM_MEMORY,

  VIEWPORT_RENDER_ERROR: ERROR_CODES.WEBGL,

  WEBGL_CONTEXT_LOST: ERROR_CODES.WEBGL_CONTEXT_LOST,
});

/* =========================================================
 * Error utilities
 * ======================================================= */

function safeRead(value, key) {
  try {
    return value?.[key];
  } catch {
    return undefined;
  }
}

function safeString(value, fallback = '') {
  if (typeof value !== 'string') {
    return fallback;
  }

  return value;
}

function normalizeCode(value) {
  if (typeof value !== 'string') {
    return null;
  }

  const normalized = value
    .trim()
    .replace(/[\s-]+/g, '_')
    .toUpperCase();

  if (!/^[A-Z0-9_]{1,100}$/.test(normalized)) {
    return null;
  }

  if (Object.hasOwn(ERROR_DEFINITIONS, normalized)) {
    return normalized;
  }

  if (Object.hasOwn(ERROR_CODE_ALIASES, normalized)) {
    return ERROR_CODE_ALIASES[normalized];
  }

  return null;
}

function normalizeScope(scope) {
  return Object.values(ERROR_BOUNDARY_SCOPES).includes(scope)
    ? scope
    : ERROR_BOUNDARY_CONFIG.defaultScope;
}

function normalizeVariant(variant) {
  return Object.values(ERROR_BOUNDARY_VARIANTS).includes(variant)
    ? variant
    : ERROR_BOUNDARY_CONFIG.defaultVariant;
}

function normalizeBoundaryName(name) {
  if (typeof name !== 'string') {
    return 'JewelCAD Error Boundary';
  }

  const normalized = name
    .replace(/[^A-Za-z0-9 ._:-]/g, '')
    .trim()
    .slice(0, ERROR_BOUNDARY_CONFIG.maximumBoundaryNameLength);

  return normalized || 'JewelCAD Error Boundary';
}

function normalizeMaximumRetries(value) {
  if (!Number.isInteger(value)) {
    return ERROR_BOUNDARY_CONFIG.maximumRetries;
  }

  return Math.max(0, Math.min(value, 10));
}

function normalizeRecoveryTimeout(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return ERROR_BOUNDARY_CONFIG.recoveryTimeoutMs;
  }

  return Math.max(1_000, Math.min(value, 300_000));
}

let errorSequence = 0;

export function createErrorIdentifier() {
  try {
    if (typeof globalThis.crypto?.randomUUID === 'function') {
      return globalThis.crypto.randomUUID();
    }
  } catch {
    // Diagnostic identifiers are not security credentials.
  }

  errorSequence += 1;

  return `jc-error-${Date.now().toString(36)}-${errorSequence.toString(36)}`;
}

export function isCadErrorCode(code) {
  const normalized = normalizeCode(code);

  return normalized?.startsWith('CAD_') === true || normalized?.startsWith('WASM_') === true;
}

export function isGraphicsErrorCode(code) {
  return normalizeCode(code)?.startsWith('WEBGL') === true;
}

/* =========================================================
 * Diagnostic sanitization
 *
 * Redaction is defense in depth, not a guarantee that
 * arbitrary diagnostic text contains no sensitive data.
 *
 * Raw messages and stacks are excluded from production
 * reports and are never sent to Redux by this component.
 * ======================================================= */

const SENSITIVE_PATTERNS = Object.freeze([
  {
    pattern: /Bearer\s+[^\s,;]+/gi,
    replacement: 'Bearer [REDACTED]',
  },

  {
    pattern: /\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g,
    replacement: '[REDACTED_TOKEN]',
  },

  {
    pattern: /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g,
    replacement: '[REDACTED_PRIVATE_KEY]',
  },

  {
    pattern:
      /(["']?(?:password|passwordHash|accessToken|refreshToken|authToken|authorization|apiKey|apiSecret|clientSecret|privateKey|sessionToken|cookie|secret)["']?\s*[:=]\s*)(?:"[^"]*"|'[^']*'|[^\s,;}]+)/gi,
    replacement: '$1[REDACTED]',
  },

  {
    pattern: /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi,
    replacement: '[REDACTED_EMAIL]',
  },

  {
    pattern: /\b(?:https?|mongodb(?:\+srv)?|postgres(?:ql)?|redis):\/\/[^\s"'<>]+/gi,
    replacement: '[REDACTED_URL]',
  },

  {
    pattern: /(?:\/Users\/|\/home\/|[A-Z]:\\Users\\)[^\s:]+/gi,
    replacement: '[REDACTED_LOCAL_PATH]',
  },

  {
    pattern: /(?:data|blob):[^\s"'<>]+/gi,
    replacement: '[REDACTED_RESOURCE]',
  },
]);

export function sanitizeDiagnosticText(
  value,
  maximumLength = ERROR_BOUNDARY_CONFIG.maximumErrorMessageLength,
) {
  if (typeof value !== 'string') {
    return '';
  }

  const limit = Number.isInteger(maximumLength)
    ? Math.max(0, Math.min(maximumLength, 20_000))
    : ERROR_BOUNDARY_CONFIG.maximumErrorMessageLength;

  // Bound processing cost before applying regular expressions.
  let sanitized = value.slice(0, 32_000);

  for (const { pattern, replacement } of SENSITIVE_PATTERNS) {
    sanitized = sanitized.replace(pattern, replacement);
  }

  sanitized = stripDiagnosticControlCharacters(sanitized);

  if (sanitized.length > limit) {
    return `${sanitized.slice(0, limit)}…`;
  }

  return sanitized;
}

function stripDiagnosticControlCharacters(value) {
  let result = '';

  for (const character of value) {
    const codePoint = character.codePointAt(0);

    if (
      codePoint <= 0x08 ||
      codePoint === 0x0b ||
      codePoint === 0x0c ||
      (codePoint >= 0x0e && codePoint <= 0x1f) ||
      codePoint === 0x7f
    ) {
      continue;
    }

    result += character;
  }

  return result;
}

/* =========================================================
 * Error classification
 * ======================================================= */

function classifyHttpStatus(status) {
  switch (status) {
    case 401:
      return ERROR_CODES.AUTHENTICATION;

    case 403:
      return ERROR_CODES.AUTHORIZATION;

    case 408:
    case 504:
      return ERROR_CODES.REQUEST_TIMEOUT;

    case 429:
    case 502:
    case 503:
      return ERROR_CODES.SERVICE_UNAVAILABLE;

    case 400:
    case 422:
      return ERROR_CODES.VALIDATION;

    default:
      return null;
  }
}

function classifyErrorName(name, message) {
  if (
    name === 'ChunkLoadError' ||
    /loading chunk .* failed/i.test(message) ||
    /failed to fetch dynamically imported module/i.test(message) ||
    /importing a module script failed/i.test(message)
  ) {
    return ERROR_CODES.CHUNK_LOAD;
  }

  if (
    name === 'NetworkError' ||
    /network request failed/i.test(message) ||
    /failed to fetch/i.test(message)
  ) {
    return ERROR_CODES.NETWORK;
  }

  if (name === 'TimeoutError' || name === 'RequestTimeoutError') {
    return ERROR_CODES.REQUEST_TIMEOUT;
  }

  if (name === 'QuotaExceededError' || name === 'InvalidStateError' || name === 'VersionError') {
    return ERROR_CODES.STORAGE;
  }

  if (name === 'ZodError' || name === 'ValidationError') {
    return ERROR_CODES.VALIDATION;
  }

  if (name === 'EnvironmentValidationError' || name === 'ConfigurationError') {
    return ERROR_CODES.CONFIGURATION;
  }

  return null;
}

export function classifyApplicationError(
  error,
  { scope = ERROR_BOUNDARY_CONFIG.defaultScope, fallbackCode } = {},
) {
  const directCode = normalizeCode(safeRead(error, 'code'));

  if (directCode) {
    return directCode;
  }

  const nestedCode = normalizeCode(safeRead(safeRead(error, 'error'), 'code'));

  if (nestedCode) {
    return nestedCode;
  }

  const status = safeRead(error, 'status') ?? safeRead(safeRead(error, 'response'), 'status');

  const statusCode = classifyHttpStatus(status);

  if (statusCode) {
    return statusCode;
  }

  const name = safeString(safeRead(error, 'name'), 'Error');

  const message =
    typeof error === 'string'
      ? error.slice(0, 2_000)
      : safeString(safeRead(error, 'message')).slice(0, 2_000);

  const classifiedName = classifyErrorName(name, message);

  if (classifiedName) {
    return classifiedName;
  }

  const normalizedFallback = normalizeCode(fallbackCode);

  if (normalizedFallback) {
    return normalizedFallback;
  }

  switch (normalizeScope(scope)) {
    case ERROR_BOUNDARY_SCOPES.ROUTE:
    case ERROR_BOUNDARY_SCOPES.PAGE:
      return ERROR_CODES.ROUTE;

    case ERROR_BOUNDARY_SCOPES.MODULE:
      return ERROR_CODES.MODULE;

    case ERROR_BOUNDARY_SCOPES.CAD_KERNEL:
      return ERROR_CODES.CAD_KERNEL;

    case ERROR_BOUNDARY_SCOPES.CAD_WORKER:
      return ERROR_CODES.CAD_WORKER;

    case ERROR_BOUNDARY_SCOPES.VIEWPORT:
      return ERROR_CODES.WEBGL;

    default:
      return ERROR_CODES.RENDER;
  }
}

/* =========================================================
 * Structured application error
 * ======================================================= */

export class ApplicationBoundaryError extends Error {
  constructor(code = ERROR_CODES.UNKNOWN, message, { cause, recoverable } = {}) {
    const normalizedCode = normalizeCode(code) ?? ERROR_CODES.UNKNOWN;

    const definition = ERROR_DEFINITIONS[normalizedCode] ?? DEFAULT_ERROR_DEFINITION;

    super(safeString(message, definition.message), cause === undefined ? undefined : { cause });

    this.name = 'ApplicationBoundaryError';

    this.code = normalizedCode;

    // A caller may restrict recovery but cannot override
    // an explicitly unrecoverable error definition.
    this.recoverable = definition.recoverable && recoverable !== false;
  }
}

export function createApplicationError(code, message, options) {
  return new ApplicationBoundaryError(code, message, options);
}

/* =========================================================
 * Error normalization
 * ======================================================= */

export function normalizeApplicationError(
  error,
  {
    scope = ERROR_BOUNDARY_CONFIG.defaultScope,
    boundaryName = 'JewelCAD Error Boundary',
    fallbackCode,
    componentStack,
    includeDiagnostics = false,
    errorId,
    occurredAt,
  } = {},
) {
  const normalizedScope = normalizeScope(scope);

  const code = classifyApplicationError(error, {
    scope: normalizedScope,
    fallbackCode,
  });

  const definition = ERROR_DEFINITIONS[code] ?? DEFAULT_ERROR_DEFINITION;

  const recoverable = definition.recoverable && safeRead(error, 'recoverable') !== false;

  const diagnosticsEnabled = IS_DEVELOPMENT && includeDiagnostics === true;

  const result = {
    schemaVersion: 1,

    id: errorId ?? createErrorIdentifier(),

    code,

    category: definition.category,

    severity: definition.severity,

    title: definition.title,

    message: definition.message,

    scope: normalizedScope,

    boundaryName: normalizeBoundaryName(boundaryName),

    recoverable,

    requiresRecovery: definition.requiresRecovery,

    allowReload: definition.allowReload,

    occurredAt: occurredAt ?? new Date().toISOString(),

    diagnostics: null,
  };

  if (diagnosticsEnabled) {
    const rawMessage = typeof error === 'string' ? error : safeRead(error, 'message');

    result.diagnostics = Object.freeze({
      name: sanitizeDiagnosticText(safeRead(error, 'name') ?? 'Error', 100),

      originalCode: sanitizeDiagnosticText(safeRead(error, 'code'), 100),

      message: sanitizeDiagnosticText(rawMessage, ERROR_BOUNDARY_CONFIG.maximumErrorMessageLength),

      stack: sanitizeDiagnosticText(
        safeRead(error, 'stack'),
        ERROR_BOUNDARY_CONFIG.maximumStackLength,
      ),

      componentStack: sanitizeDiagnosticText(
        componentStack,
        ERROR_BOUNDARY_CONFIG.maximumComponentStackLength,
      ),
    });
  }

  return Object.freeze(result);
}

/* =========================================================
 * Public error report
 *
 * Only allowlisted, serializable fields are returned.
 * No project geometry, worker payloads, tokens, causes,
 * request headers or stack traces are included.
 * ======================================================= */

export function createPublicErrorReport(error) {
  const code = normalizeCode(error?.code) ?? ERROR_CODES.UNKNOWN;

  const definition = ERROR_DEFINITIONS[code] ?? DEFAULT_ERROR_DEFINITION;

  return {
    schemaVersion: 1,

    id:
      typeof error?.id === 'string' && /^[A-Za-z0-9_-]{1,100}$/.test(error.id)
        ? error.id
        : createErrorIdentifier(),

    code,

    category: definition.category,

    severity: definition.severity,

    title: definition.title,

    message: definition.message,

    scope: normalizeScope(error?.scope),

    boundaryName: normalizeBoundaryName(error?.boundaryName),

    recoverable: definition.recoverable && error?.recoverable !== false,

    requiresRecovery: definition.requiresRecovery,

    occurredAt:
      typeof error?.occurredAt === 'string' && Number.isFinite(Date.parse(error.occurredAt))
        ? new Date(error.occurredAt).toISOString()
        : new Date().toISOString(),
  };
}

/* =========================================================
 * Redux error reporting
 * ======================================================= */

export function createReduxErrorReporter(dispatch, { enabled = true } = {}) {
  if (typeof dispatch !== 'function') {
    throw new TypeError('A Redux dispatch function is required.');
  }

  return function reportError(normalizedError) {
    if (!enabled) {
      return false;
    }

    if (typeof appActions.reportError !== 'function') {
      return false;
    }

    const report = createPublicErrorReport(normalizedError);

    try {
      // Verify the existing appSlice reportError action
      // contract during local integration.
      dispatch(
        appActions.reportError(
          {
            code: report.code,
            message: report.message,
            severity: report.severity,
          },
          {
            source: 'error-boundary',

            context: {
              errorId: report.id,
              category: report.category,
              scope: report.scope,
              boundaryName: report.boundaryName,
              recoverable: report.recoverable,
            },
          },
        ),
      );

      return true;
    } catch {
      // Reporting failures must not crash the fallback UI.
      return false;
    }
  };
}

export function createCompositeErrorReporter(...reporters) {
  const validReporters = reporters.filter((reporter) => typeof reporter === 'function');

  return function reportError(error, information) {
    for (const reporter of validReporters) {
      try {
        const result = reporter(error, information);

        if (result && typeof result.then === 'function') {
          Promise.resolve(result).catch(() => {
            // Isolate asynchronous reporting failures.
          });
        }
      } catch {
        // One reporter must not prevent another reporter.
      }
    }
  };
}

/* =========================================================
 * Reset key utilities
 * ======================================================= */

export function normalizeResetKeys(keys) {
  if (!Array.isArray(keys)) {
    return [];
  }

  return keys.slice(0, ERROR_BOUNDARY_CONFIG.maximumResetKeys);
}

export function haveResetKeysChanged(previousKeys, nextKeys) {
  const previous = normalizeResetKeys(previousKeys);

  const next = normalizeResetKeys(nextKeys);

  if (previous.length !== next.length) {
    return true;
  }

  return previous.some((value, index) => !Object.is(value, next[index]));
}

/* =========================================================
 * Recovery utilities
 * ======================================================= */

function createAbortError() {
  const error = new Error('Recovery operation cancelled.');

  error.name = 'AbortError';

  return error;
}

export async function executeRecoveryWithTimeout(
  callback,
  { context = {}, signal, timeoutMs = ERROR_BOUNDARY_CONFIG.recoveryTimeoutMs } = {},
) {
  if (typeof callback !== 'function') {
    throw new TypeError('A recovery callback is required.');
  }

  if (signal?.aborted) {
    throw createAbortError();
  }

  const controller = new AbortController();

  const timeout = normalizeRecoveryTimeout(timeoutMs);

  let timer = null;

  let abortListener = null;

  try {
    const cancellation = new Promise((_, reject) => {
      abortListener = () => {
        controller.abort();

        reject(createAbortError());
      };

      signal?.addEventListener('abort', abortListener, { once: true });

      timer = globalThis.setTimeout(() => {
        controller.abort();

        reject(
          createApplicationError(ERROR_CODES.REQUEST_TIMEOUT, 'Recovery operation timed out.'),
        );
      }, timeout);
    });

    const operation = Promise.resolve().then(() => {
      if (controller.signal.aborted) {
        throw createAbortError();
      }

      return callback({
        ...context,
        signal: controller.signal,
      });
    });

    return await Promise.race([operation, cancellation]);
  } finally {
    if (timer !== null) {
      globalThis.clearTimeout(timer);
    }

    if (abortListener) {
      signal?.removeEventListener('abort', abortListener);
    }
  }
}

/* =========================================================
 * Native recovery result contract
 *
 * The workspace owner must validate worker generation,
 * workspace generation, model version and restored
 * native state before returning this result.
 *
 * This UI checks the reported result only. It cannot
 * independently certify native model restoration.
 * ======================================================= */

export function validateNativeRecoveryResult(result) {
  if (!result || typeof result !== 'object') {
    return false;
  }

  return (
    result.success === true &&
    result.nativeReady === true &&
    result.modelRestored === true &&
    result.restoreRequired === false &&
    result.scopeVerified === true
  );
}

export function createCadRecoveryHandler({ recover, verifyScope, verifyNativeState } = {}) {
  if (
    typeof recover !== 'function' ||
    typeof verifyScope !== 'function' ||
    typeof verifyNativeState !== 'function'
  ) {
    throw new TypeError(
      'CAD recovery requires recovery, scope verification and native state verification callbacks.',
    );
  }

  return async function recoverCadWorkspace(context) {
    const { signal } = context;

    if (signal?.aborted) {
      throw createAbortError();
    }

    await recover(context);

    if (signal?.aborted) {
      throw createAbortError();
    }

    const scopeVerified = await verifyScope(context);

    if (scopeVerified !== true || signal?.aborted) {
      throw createApplicationError(ERROR_CODES.CAD_MODEL_VERSION_CONFLICT);
    }

    const nativeState = await verifyNativeState(context);

    if (signal?.aborted) {
      throw createAbortError();
    }

    const result = {
      success: true,

      nativeReady: nativeState?.nativeReady === true,

      modelRestored: nativeState?.modelRestored === true,

      restoreRequired: nativeState?.restoreRequired !== false,

      scopeVerified: true,
    };

    if (!validateNativeRecoveryResult(result)) {
      throw createApplicationError(ERROR_CODES.CAD_MODEL_RESTORE_REQUIRED);
    }

    return result;
  };
}

/* =========================================================
 * Boundary context
 * ======================================================= */

export const ErrorBoundaryContext = createContext(null);

export function useErrorBoundary() {
  const context = useContext(ErrorBoundaryContext);

  if (!context) {
    throw new Error('useErrorBoundary must be used within an ErrorBoundary.');
  }

  return context;
}

export function useOptionalErrorBoundary() {
  return useContext(ErrorBoundaryContext);
}

/* =========================================================
 * Error fallback icon
 * ======================================================= */

function ErrorCategoryIcon({ category, severity, sx }) {
  if (category === ERROR_CATEGORIES.CAD || category === ERROR_CATEGORIES.WORKER) {
    return <MemoryIcon sx={sx} />;
  }

  if (category === ERROR_CATEGORIES.NETWORK) {
    return <WifiOffIcon sx={sx} />;
  }

  if (category === ERROR_CATEGORIES.SECURITY) {
    return <SecurityIcon sx={sx} />;
  }

  if (severity === ERROR_SEVERITIES.WARNING) {
    return <WarningAmberIcon sx={sx} />;
  }

  return <ErrorOutlineIcon sx={sx} />;
}

/* =========================================================
 * Error appearance
 * ======================================================= */

function getSeverityColor(severity) {
  switch (severity) {
    case ERROR_SEVERITIES.INFO:
      return 'info';

    case ERROR_SEVERITIES.WARNING:
      return 'warning';

    case ERROR_SEVERITIES.CRITICAL:
    case ERROR_SEVERITIES.ERROR:
    default:
      return 'error';
  }
}

function getFallbackLayout(variant) {
  switch (variant) {
    case ERROR_BOUNDARY_VARIANTS.PAGE:
      return {
        minHeight: {
          xs: 400,
          sm: 520,
        },

        p: {
          xs: 2,
          sm: 4,
        },

        maxWidth: 640,

        iconSize: 76,
      };

    case ERROR_BOUNDARY_VARIANTS.INLINE:
      return {
        minHeight: 120,
        p: 2,
        maxWidth: 560,
        iconSize: 44,
      };

    case ERROR_BOUNDARY_VARIANTS.PANEL:
    default:
      return {
        minHeight: 280,

        p: {
          xs: 2,
          sm: 3,
        },

        maxWidth: 560,

        iconSize: 60,
      };
  }
}

/* =========================================================
 * Copy-safe diagnostic report
 * ======================================================= */

function CopyErrorReferenceButton({ error }) {
  const [copied, setCopied] = useState(false);

  const [copyFailed, setCopyFailed] = useState(false);

  const mountedRef = useRef(false);

  const timerRef = useRef(null);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;

      if (timerRef.current !== null) {
        globalThis.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = useCallback(async () => {
    if (typeof globalThis.navigator?.clipboard?.writeText !== 'function') {
      setCopyFailed(true);

      return;
    }

    try {
      const report = createPublicErrorReport(error);

      await globalThis.navigator.clipboard.writeText(JSON.stringify(report, null, 2));

      if (!mountedRef.current) {
        return;
      }

      setCopied(true);
      setCopyFailed(false);

      if (timerRef.current !== null) {
        globalThis.clearTimeout(timerRef.current);
      }

      timerRef.current = globalThis.setTimeout(() => {
        if (mountedRef.current) {
          setCopied(false);
        }
      }, 2_000);
    } catch {
      if (mountedRef.current) {
        setCopyFailed(true);
      }
    }
  }, [error]);

  let copyStatusMessage = '';

  if (copyFailed) {
    copyStatusMessage = 'Clipboard unavailable. Copy the displayed reference manually.';
  } else if (copied) {
    copyStatusMessage = 'Safe diagnostic report copied.';
  }

  return (
    <Stack spacing={0.5} alignItems="center">
      <Button
        size="small"
        color="inherit"
        startIcon={copied ? <CheckCircleOutlineIcon /> : <ContentCopyIcon />}
        onClick={handleCopy}
        sx={{
          textTransform: 'none',
        }}
      >
        {copied ? 'Error reference copied' : 'Copy error reference'}
      </Button>

      <Typography
        variant="caption"
        role="status"
        aria-live="polite"
        color={copyFailed ? 'error.main' : 'text.secondary'}
      >
        {copyStatusMessage}
      </Typography>
    </Stack>
  );
}

/* =========================================================
 * Development diagnostics
 * ======================================================= */

function DevelopmentDiagnostics({ error }) {
  const [expanded, setExpanded] = useState(false);

  if (!IS_DEVELOPMENT || !error?.diagnostics) {
    return null;
  }

  const diagnostics = error.diagnostics;

  return (
    <Paper
      variant="outlined"
      sx={{
        width: '100%',
        minWidth: 0,
        overflow: 'hidden',
        textAlign: 'left',
      }}
    >
      <Button
        fullWidth
        color="inherit"
        startIcon={<CodeIcon />}
        endIcon={expanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
        aria-expanded={expanded}
        onClick={() => setExpanded((previous) => !previous)}
        sx={{
          justifyContent: 'space-between',
          px: 1.5,
          py: 1,
          textTransform: 'none',
        }}
      >
        Development diagnostics
      </Button>

      <Collapse in={expanded} unmountOnExit>
        <Divider />

        <Stack
          spacing={1.5}
          sx={{
            p: 1.5,
          }}
        >
          <Alert severity="warning" variant="outlined">
            Development-only diagnostic information. Review it before sharing externally.
          </Alert>

          {[
            ['Error name', diagnostics.name],
            ['Original code', diagnostics.originalCode],
            ['Message', diagnostics.message],
            ['Stack trace', diagnostics.stack],
            ['Component stack', diagnostics.componentStack],
          ].map(([label, value]) => {
            if (!value) {
              return null;
            }

            return (
              <Box
                key={label}
                sx={{
                  minWidth: 0,
                }}
              >
                <Typography variant="caption" color="text.secondary" fontWeight={600}>
                  {label}
                </Typography>

                <Box
                  component="pre"
                  tabIndex={0}
                  aria-label={label}
                  sx={{
                    m: 0,
                    mt: 0.5,
                    p: 1.25,

                    maxHeight: 240,

                    overflow: 'auto',

                    whiteSpace: 'pre-wrap',

                    overflowWrap: 'anywhere',

                    fontFamily: '"SFMono-Regular", Consolas, monospace',

                    fontSize: '0.75rem',

                    lineHeight: 1.6,

                    border: 1,

                    borderColor: 'divider',

                    borderRadius: 1,

                    backgroundColor: 'background.default',
                  }}
                >
                  {value}
                </Box>
              </Box>
            );
          })}
        </Stack>
      </Collapse>
    </Paper>
  );
}

/* =========================================================
 * Default Material UI fallback
 * ======================================================= */

// Keep the accessible error states and recovery actions together in one fallback.
// eslint-disable-next-line max-lines-per-function, complexity
export function ErrorFallback({
  error,

  status = ERROR_BOUNDARY_STATUS.FAILED,

  variant = ERROR_BOUNDARY_VARIANTS.PANEL,

  retryCount = 0,

  maximumRetries = ERROR_BOUNDARY_CONFIG.maximumRetries,

  recoveryError = null,

  canRetry = false,

  canRecover = false,

  canReset = false,

  canReload = false,

  canNavigateHome = false,

  showDiagnostics = false,

  showErrorReference = true,

  onRetry,

  onRecover,

  onReset,

  onReload,

  onNavigateHome,
}) {
  const theme = useTheme();

  const headingRef = useRef(null);

  const layout = getFallbackLayout(normalizeVariant(variant));

  const severityColor = getSeverityColor(error?.severity);

  const accentColor = theme.palette[severityColor]?.main ?? theme.palette.error.main;

  const recovering = status === ERROR_BOUNDARY_STATUS.RECOVERING;

  const retryLimitReached =
    status === ERROR_BOUNDARY_STATUS.RETRY_LIMIT_REACHED || retryCount >= maximumRetries;

  const requiresNativeRecovery = isCadErrorCode(error?.code) && error?.requiresRecovery === true;

  const reducedMotion = theme.jewelcad?.accessibility?.reducedMotion === true;

  useEffect(() => {
    headingRef.current?.focus({
      preventScroll: true,
    });
  }, [error?.id]);

  return (
    <Box
      component="section"
      role="region"
      aria-label="Application error"
      aria-busy={recovering}
      sx={{
        width: '100%',
        minWidth: 0,
        minHeight: layout.minHeight,
        p: layout.p,

        display: 'flex',

        alignItems: 'center',

        justifyContent: 'center',

        backgroundColor: 'background.default',
      }}
    >
      <Paper
        variant="outlined"
        sx={{
          width: '100%',

          maxWidth: layout.maxWidth,

          minWidth: 0,

          p: {
            xs: 2,
            sm: 3,
          },

          borderRadius: 2,

          backgroundColor: 'background.paper',

          textAlign: 'center',
        }}
      >
        <Stack spacing={2} alignItems="center">
          <Box
            aria-hidden="true"
            sx={{
              width: layout.iconSize,

              height: layout.iconSize,

              display: 'grid',

              placeItems: 'center',

              borderRadius: 3,

              color: accentColor,

              backgroundColor: alpha(accentColor, 0.1),

              border: `1px solid ${alpha(accentColor, 0.2)}`,

              '@media (forced-colors: active)': {
                color: 'CanvasText',
                borderColor: 'CanvasText',
              },
            }}
          >
            <ErrorCategoryIcon
              category={error?.category}
              severity={error?.severity}
              sx={{
                fontSize: layout.iconSize * 0.5,
              }}
            />
          </Box>

          <Stack
            spacing={1}
            sx={{
              width: '100%',
              minWidth: 0,
            }}
          >
            <Typography
              ref={headingRef}
              component="h2"
              variant={variant === ERROR_BOUNDARY_VARIANTS.INLINE ? 'subtitle1' : 'h5'}
              tabIndex={-1}
              fontWeight={700}
              sx={{
                overflowWrap: 'anywhere',

                '&:focus-visible': {
                  outline: `2px solid ${theme.palette.primary.main}`,
                  outlineOffset: 4,
                },
              }}
            >
              {error?.title ?? DEFAULT_ERROR_DEFINITION.title}
            </Typography>

            <Typography
              role="alert"
              variant="body2"
              color="text.secondary"
              sx={{
                lineHeight: 1.7,
                overflowWrap: 'anywhere',
              }}
            >
              {error?.message ?? DEFAULT_ERROR_DEFINITION.message}
            </Typography>
          </Stack>

          <Stack direction="row" justifyContent="center" flexWrap="wrap" gap={0.75}>
            <Chip
              size="small"
              variant="outlined"
              color={severityColor}
              label={error?.code ?? ERROR_CODES.UNKNOWN}
              sx={{
                maxWidth: '100%',

                '& .MuiChip-label': {
                  whiteSpace: 'normal',
                  overflowWrap: 'anywhere',
                },
              }}
            />

            <Chip
              size="small"
              variant="outlined"
              label={
                error?.recoverable ? 'Recovery available if supported' : 'Manual attention required'
              }
              sx={{
                height: 'auto',
                maxWidth: '100%',

                '& .MuiChip-label': {
                  py: 0.5,
                  whiteSpace: 'normal',
                },
              }}
            />
          </Stack>

          {requiresNativeRecovery && (
            <Alert
              severity="warning"
              variant="outlined"
              sx={{
                width: '100%',
                textAlign: 'left',
              }}
            >
              <AlertTitle>Native CAD recovery required</AlertTitle>
              Restarting the interface does not restore native B-rep geometry. The workspace must
              verify the restored model and its current revision before modelling resumes.
            </Alert>
          )}

          {recoveryError && (
            <Alert
              severity="error"
              variant="outlined"
              sx={{
                width: '100%',
                textAlign: 'left',
              }}
            >
              <AlertTitle>Recovery unsuccessful</AlertTitle>

              {recoveryError.message}
            </Alert>
          )}

          {retryLimitReached && (
            <Alert
              severity="warning"
              variant="outlined"
              sx={{
                width: '100%',
                textAlign: 'left',
              }}
            >
              The retry limit has been reached. Further recovery attempts are disabled until this
              boundary is safely reset.
            </Alert>
          )}

          {recovering && (
            <Alert
              severity="info"
              role="status"
              aria-live="polite"
              sx={{
                width: '100%',
                textAlign: 'left',
              }}
            >
              Recovery is in progress. Please wait.
            </Alert>
          )}

          <Stack
            direction={{
              xs: 'column',
              sm: 'row',
            }}
            justifyContent="center"
            flexWrap="wrap"
            gap={1}
            sx={{
              width: '100%',
            }}
          >
            {canRecover && (
              <Button
                variant="contained"
                startIcon={<MemoryIcon />}
                disabled={recovering || retryLimitReached}
                onClick={onRecover}
                sx={{
                  textTransform: 'none',
                }}
              >
                {recovering ? 'Recovering...' : 'Recover workspace'}
              </Button>
            )}

            {canRetry && (
              <Button
                variant="contained"
                startIcon={<RefreshIcon />}
                disabled={recovering || retryLimitReached}
                onClick={onRetry}
                sx={{
                  textTransform: 'none',

                  transition: reducedMotion ? 'none' : undefined,
                }}
              >
                {recovering ? 'Retrying...' : 'Try again'}
              </Button>
            )}

            {canReset && (
              <Button
                variant="outlined"
                startIcon={<RestartAltIcon />}
                disabled={recovering || retryLimitReached}
                onClick={onReset}
                sx={{
                  textTransform: 'none',
                }}
              >
                Reset section
              </Button>
            )}

            {canNavigateHome && (
              <Button
                variant="outlined"
                startIcon={<HomeOutlinedIcon />}
                disabled={recovering}
                onClick={onNavigateHome}
                sx={{
                  textTransform: 'none',
                }}
              >
                Back to dashboard
              </Button>
            )}

            {canReload && (
              <Button
                color="inherit"
                variant="outlined"
                startIcon={<RefreshIcon />}
                disabled={recovering}
                onClick={onReload}
                sx={{
                  textTransform: 'none',
                }}
              >
                Reload application
              </Button>
            )}
          </Stack>

          {canReload && (
            <Typography variant="caption" color="text.secondary">
              Reloading may discard unsaved changes.
            </Typography>
          )}

          {maximumRetries > 0 && (
            <Typography variant="caption" color="text.secondary">
              Recovery attempts: {retryCount} / {maximumRetries}
            </Typography>
          )}

          {showErrorReference && (
            <>
              <Divider flexItem />

              <Stack
                spacing={0.5}
                sx={{
                  width: '100%',
                  minWidth: 0,
                }}
              >
                <Typography variant="caption" color="text.secondary">
                  Error reference
                </Typography>

                <Typography
                  variant="caption"
                  component="code"
                  sx={{
                    userSelect: 'text',
                    overflowWrap: 'anywhere',
                    fontFamily: 'monospace',
                  }}
                >
                  {error?.id ?? 'Unavailable'}
                </Typography>

                {error?.id && <CopyErrorReferenceButton error={error} />}
              </Stack>
            </>
          )}

          {showDiagnostics && IS_DEVELOPMENT && <DevelopmentDiagnostics error={error} />}
        </Stack>
      </Paper>
    </Box>
  );
}

/* =========================================================
 * Minimal fallback
 *
 * Used when the custom fallback itself fails.
 * Does not depend on Redux, Material UI or ThemeContext.
 * ======================================================= */

class FallbackSafetyBoundary extends Component {
  constructor(props) {
    super(props);

    this.state = {
      failed: false,
    };
  }

  static getDerivedStateFromError() {
    return {
      failed: true,
    };
  }

  render() {
    if (!this.state.failed) {
      return this.props.children;
    }

    return (
      <div
        role="alert"
        style={{
          padding: '24px',
          color: 'CanvasText',
          background: 'Canvas',
          border: '1px solid currentColor',
          borderRadius: '8px',
          overflowWrap: 'anywhere',
        }}
      >
        <h2>JewelCAD Studio encountered an error</h2>

        <p>This section and its error interface could not be displayed.</p>

        <p>Preserve any available project data before restarting the application.</p>
      </div>
    );
  }
}

/* =========================================================
 * Boundary state
 * ======================================================= */

function createInitialBoundaryState({ retryCount = 0, resetGeneration = 0 } = {}) {
  return {
    hasError: false,

    error: null,

    rawError: null,

    status: ERROR_BOUNDARY_STATUS.READY,

    retryCount,

    resetGeneration,

    recoveryError: null,
  };
}

/* =========================================================
 * Reusable React class error boundary
 *
 * React error boundaries catch descendant rendering
 * and lifecycle failures.
 *
 * They do not automatically catch event handlers,
 * asynchronous callbacks, worker events or server
 * rendering errors.
 * ======================================================= */

export class ErrorBoundary extends Component {
  static defaultProps = {
    name: 'JewelCAD Error Boundary',

    scope: ERROR_BOUNDARY_CONFIG.defaultScope,

    variant: ERROR_BOUNDARY_CONFIG.defaultVariant,

    maximumRetries: ERROR_BOUNDARY_CONFIG.maximumRetries,

    recoveryTimeoutMs: ERROR_BOUNDARY_CONFIG.recoveryTimeoutMs,

    showDiagnostics: ERROR_BOUNDARY_CONFIG.developmentDiagnostics,

    showErrorReference: true,

    allowRetry: true,

    allowReset: false,

    allowReload: false,

    resetOnKeysChange: true,
  };

  constructor(props) {
    super(props);

    this.state = createInitialBoundaryState();

    this.mounted = false;

    this.activeRecovery = null;

    this.recoverySequence = 0;

    this.lastReportedErrorId = null;

    this.pendingResetKeys = null;

    this.recoveryLocked = false;

    this.handleRetry = this.handleRetry.bind(this);

    this.handleReset = this.handleReset.bind(this);

    this.handleRecover = this.handleRecover.bind(this);

    this.handleReload = this.handleReload.bind(this);

    this.handleNavigateHome = this.handleNavigateHome.bind(this);

    this.captureError = this.captureError.bind(this);

    this.getBoundaryState = this.getBoundaryState.bind(this);

    this.cancelRecovery = this.cancelRecovery.bind(this);

    this.boundaryContext = Object.freeze({
      captureError: this.captureError,
      showBoundary: this.captureError,
      resetBoundary: this.handleRetry,
      recoverBoundary: this.handleRecover,
      getBoundaryState: this.getBoundaryState,
    });
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,

      rawError: error,

      error: null,

      status: ERROR_BOUNDARY_STATUS.FAILED,

      recoveryError: null,
    };
  }

  componentDidMount() {
    this.mounted = true;
  }

  componentDidCatch(error, information) {
    this.cancelRecovery();

    const normalizedError = this.normalizeError(error, {
      componentStack: information?.componentStack,
    });

    const maximumRetries = normalizeMaximumRetries(this.props.maximumRetries);

    this.setState((previousState) => ({
      hasError: true,

      rawError: null,

      error: normalizedError,

      status:
        previousState.retryCount >= maximumRetries
          ? ERROR_BOUNDARY_STATUS.RETRY_LIMIT_REACHED
          : ERROR_BOUNDARY_STATUS.FAILED,
    }));

    this.reportError(normalizedError);
  }

  componentDidUpdate(previousProps) {
    const keysChanged = haveResetKeysChanged(previousProps.resetKeys, this.props.resetKeys);

    if (!keysChanged) {
      return;
    }

    this.cancelRecovery();

    if (this.props.resetOnKeysChange === false) {
      return;
    }

    if (!this.state.hasError) {
      if (this.state.retryCount !== 0) {
        this.setState({
          retryCount: 0,
        });
      }

      return;
    }

    const error = this.getCurrentError();

    // A route change must not silently clear a native
    // model recovery requirement in the same workspace.
    if (error.requiresRecovery && isCadErrorCode(error.code)) {
      this.pendingResetKeys = normalizeResetKeys(this.props.resetKeys);

      this.setState({
        status: ERROR_BOUNDARY_STATUS.FAILED,

        retryCount: 0,
      });

      return;
    }

    this.runRecovery(ERROR_RECOVERY_ACTIONS.ROUTE_CHANGE, {
      resetRetryCount: true,
      ignoreRetryLimit: true,
    });
  }

  componentWillUnmount() {
    this.mounted = false;

    this.cancelRecovery();
  }

  normalizeError(error, options = {}) {
    return normalizeApplicationError(error, {
      scope: this.props.scope,

      boundaryName: this.props.name,

      fallbackCode: this.props.fallbackCode,

      includeDiagnostics: this.props.showDiagnostics,

      ...options,
    });
  }

  getCurrentError() {
    if (this.state.error) {
      return this.state.error;
    }

    // React may render a fallback before componentDidCatch.
    // Use a deterministic temporary reference for that render.
    return this.normalizeError(this.state.rawError, {
      includeDiagnostics: false,
      errorId: 'pending-error-reference',
      occurredAt: '1970-01-01T00:00:00.000Z',
    });
  }

  reportError(error) {
    if (this.lastReportedErrorId === error.id) {
      return;
    }

    this.lastReportedErrorId = error.id;

    const publicReport = createPublicErrorReport(error);

    if (ERROR_BOUNDARY_CONFIG.reportToConsole) {
      // Do not log raw Error objects or worker payloads.
      console.error('[JewelCAD ErrorBoundary]', publicReport);
    }

    try {
      const result = this.props.onError?.(publicReport, {
        scope: publicReport.scope,

        boundaryName: publicReport.boundaryName,
      });

      if (result && typeof result.then === 'function') {
        Promise.resolve(result).catch(() => {
          // Error reporting must remain isolated.
        });
      }
    } catch {
      // Error reporting must not crash the fallback.
    }
  }

  captureError(error, options = {}) {
    if (!this.mounted) {
      return false;
    }

    // Preserve the first failure until it is recovered.
    if (this.state.hasError) {
      return false;
    }

    this.cancelRecovery();

    const normalizedError = this.normalizeError(error, options);

    this.setState({
      hasError: true,

      error: normalizedError,

      rawError: null,

      status: ERROR_BOUNDARY_STATUS.FAILED,

      recoveryError: null,
    });

    this.reportError(normalizedError);

    return true;
  }

  getBoundaryState() {
    return {
      hasError: this.state.hasError,

      status: this.state.status,

      retryCount: this.state.retryCount,

      resetGeneration: this.state.resetGeneration,

      error: this.state.hasError ? createPublicErrorReport(this.getCurrentError()) : null,
    };
  }

  cancelRecovery() {
    this.recoverySequence += 1;

    if (this.activeRecovery) {
      this.activeRecovery.abort();

      this.activeRecovery = null;
    }

    this.recoveryLocked = false;
  }

  getRecoveryAvailability(error) {
    const maximumRetries = normalizeMaximumRetries(this.props.maximumRetries);

    const retryLimitReached = this.state.retryCount >= maximumRetries;

    const requiresRecovery = error.requiresRecovery === true;

    const recovering = this.state.status === ERROR_BOUNDARY_STATUS.RECOVERING;

    const recoveryAllowed = error.recoverable && !retryLimitReached && !recovering;

    return {
      maximumRetries,

      retryCount: this.state.retryCount,

      canRetry: recoveryAllowed && !requiresRecovery && this.props.allowRetry !== false,

      canRecover: recoveryAllowed && requiresRecovery && typeof this.props.onRecover === 'function',

      canReset:
        recoveryAllowed &&
        !requiresRecovery &&
        this.props.allowReset === true &&
        typeof this.props.onReset === 'function',

      canReload:
        this.props.allowReload === true &&
        error.allowReload === true &&
        typeof this.props.onReload === 'function',

      canNavigateHome: typeof this.props.onNavigateHome === 'function',
    };
  }

  // This method coordinates guarded recovery and state transitions as one flow.
  // eslint-disable-next-line complexity
  async runRecovery(action, { resetRetryCount = false, ignoreRetryLimit = false } = {}) {
    if (!this.mounted || !this.state.hasError || this.recoveryLocked) {
      return false;
    }

    const error = this.getCurrentError();

    const availability = this.getRecoveryAvailability(error);

    const routeReset = action === ERROR_RECOVERY_ACTIONS.ROUTE_CHANGE;

    if (!ignoreRetryLimit && this.state.retryCount >= availability.maximumRetries) {
      this.setState({
        status: ERROR_BOUNDARY_STATUS.RETRY_LIMIT_REACHED,
      });

      return false;
    }

    if (action === ERROR_RECOVERY_ACTIONS.RETRY && !availability.canRetry) {
      return false;
    }

    if (action === ERROR_RECOVERY_ACTIONS.RESET && !availability.canReset) {
      return false;
    }

    const explicitRecovery =
      action === ERROR_RECOVERY_ACTIONS.RECOVER_WORKER ||
      action === ERROR_RECOVERY_ACTIONS.RECOVER_WORKSPACE;

    if (explicitRecovery && !availability.canRecover) {
      return false;
    }

    if (routeReset && error.requiresRecovery && isCadErrorCode(error.code)) {
      return false;
    }

    this.recoveryLocked = true;

    const recoveryId = ++this.recoverySequence;

    const controller = new AbortController();

    this.activeRecovery = controller;

    const retryCount = resetRetryCount ? 0 : availability.retryCount + 1;

    const resetKeys = normalizeResetKeys(this.props.resetKeys);

    this.setState({
      status: ERROR_BOUNDARY_STATUS.RECOVERING,

      retryCount,

      recoveryError: null,
    });

    const context = {
      action,

      error: createPublicErrorReport(error),

      retryCount,

      resetKeys,

      boundaryName: normalizeBoundaryName(this.props.name),

      scope: normalizeScope(this.props.scope),
    };

    try {
      let callback = null;

      if (explicitRecovery) {
        callback = this.props.onRecover;
      } else if (action === ERROR_RECOVERY_ACTIONS.RESET || routeReset) {
        callback = this.props.onReset;
      } else {
        callback = this.props.onRetry ?? this.props.onReset;
      }

      let result;

      if (typeof callback === 'function') {
        result = await executeRecoveryWithTimeout(callback, {
          context,

          signal: controller.signal,

          timeoutMs: this.props.recoveryTimeoutMs,
        });
      }

      if (
        !this.mounted ||
        controller.signal.aborted ||
        recoveryId !== this.recoverySequence ||
        haveResetKeysChanged(resetKeys, this.props.resetKeys)
      ) {
        return false;
      }

      if (result === false || result?.success === false) {
        throw createApplicationError(ERROR_CODES.RECOVERY_FAILED);
      }

      if (explicitRecovery && isCadErrorCode(error.code) && !validateNativeRecoveryResult(result)) {
        throw createApplicationError(ERROR_CODES.CAD_MODEL_RESTORE_REQUIRED);
      }

      if (explicitRecovery && !isCadErrorCode(error.code) && result?.success !== true) {
        throw createApplicationError(ERROR_CODES.RECOVERY_FAILED);
      }

      this.lastReportedErrorId = null;

      this.pendingResetKeys = null;

      this.setState((previous) =>
        createInitialBoundaryState({
          retryCount,

          resetGeneration: previous.resetGeneration + 1,
        }),
      );

      return true;
    } catch (recoveryError) {
      if (!this.mounted || controller.signal.aborted || recoveryId !== this.recoverySequence) {
        return false;
      }

      const normalizedRecoveryError = this.normalizeError(recoveryError, {
        fallbackCode: ERROR_CODES.RECOVERY_FAILED,
      });

      this.setState({
        status:
          retryCount >= availability.maximumRetries
            ? ERROR_BOUNDARY_STATUS.RETRY_LIMIT_REACHED
            : ERROR_BOUNDARY_STATUS.RECOVERY_FAILED,

        recoveryError: normalizedRecoveryError,
      });

      this.reportError(normalizedRecoveryError);

      return false;
    } finally {
      if (recoveryId === this.recoverySequence) {
        this.activeRecovery = null;

        this.recoveryLocked = false;
      }
    }
  }

  handleRetry() {
    return this.runRecovery(ERROR_RECOVERY_ACTIONS.RETRY);
  }

  handleReset() {
    return this.runRecovery(ERROR_RECOVERY_ACTIONS.RESET);
  }

  handleRecover() {
    const error = this.getCurrentError();

    return this.runRecovery(
      error.category === ERROR_CATEGORIES.WORKER
        ? ERROR_RECOVERY_ACTIONS.RECOVER_WORKER
        : ERROR_RECOVERY_ACTIONS.RECOVER_WORKSPACE,
    );
  }

  async executeNavigation(callback, action) {
    if (typeof callback !== 'function' || this.recoveryLocked || !this.mounted) {
      return false;
    }

    this.recoveryLocked = true;

    try {
      const result = await callback({
        action,

        error: createPublicErrorReport(this.getCurrentError()),
      });

      return result !== false;
    } catch (error) {
      if (this.mounted) {
        const normalizedError = this.normalizeError(error, {
          fallbackCode: ERROR_CODES.RESET_FAILED,
        });

        this.setState({
          recoveryError: normalizedError,
        });

        this.reportError(normalizedError);
      }

      return false;
    } finally {
      this.recoveryLocked = false;
    }
  }

  handleReload() {
    const error = this.getCurrentError();

    if (!this.getRecoveryAvailability(error).canReload) {
      return false;
    }

    // The owning application must handle unsaved-change
    // confirmation before performing a page reload.
    return this.executeNavigation(this.props.onReload, ERROR_RECOVERY_ACTIONS.RELOAD);
  }

  handleNavigateHome() {
    // Navigation is delegated to the owning route.
    // This boundary does not bypass workspace leave guards.
    return this.executeNavigation(this.props.onNavigateHome, 'navigate-home');
  }

  renderFallback() {
    const error = this.getCurrentError();

    const availability = this.getRecoveryAvailability(error);

    const fallbackProps = {
      error,

      status: this.state.status,

      variant: normalizeVariant(this.props.variant),

      retryCount: this.state.retryCount,

      maximumRetries: availability.maximumRetries,

      recoveryError: this.state.recoveryError,

      canRetry: availability.canRetry,

      canRecover: availability.canRecover,

      canReset: availability.canReset,

      canReload: availability.canReload,

      canNavigateHome: availability.canNavigateHome,

      showDiagnostics: IS_DEVELOPMENT && this.props.showDiagnostics === true,

      showErrorReference: this.props.showErrorReference !== false,

      onRetry: this.handleRetry,

      onReset: this.handleReset,

      onRecover: this.handleRecover,

      onReload: this.handleReload,

      onNavigateHome: this.handleNavigateHome,
    };

    const FallbackComponent = this.props.FallbackComponent ?? ErrorFallback;

    return (
      <FallbackSafetyBoundary key={error.id}>
        <FallbackComponent {...fallbackProps} />
      </FallbackSafetyBoundary>
    );
  }

  render() {
    if (this.state.hasError) {
      return this.renderFallback();
    }

    return (
      <ErrorBoundaryContext.Provider
        key={this.state.resetGeneration}
        value={this.boundaryContext}
      >
        {this.props.children}
      </ErrorBoundaryContext.Provider>
    );
  }
}

/* =========================================================
 * Redux-connected boundary
 *
 * Use inside AppProviders, never around AppProviders.
 * ======================================================= */

export function ReduxErrorBoundary({
  children,

  onError,

  reportToRedux = ERROR_BOUNDARY_CONFIG.reportToRedux,

  ...props
}) {
  const dispatch = useDispatch();

  const reporter = useMemo(
    () =>
      createReduxErrorReporter(dispatch, {
        enabled: reportToRedux,
      }),
    [dispatch, reportToRedux],
  );

  const combinedReporter = useMemo(
    () => createCompositeErrorReporter(reporter, onError),
    [reporter, onError],
  );

  return (
    <ErrorBoundary {...props} onError={combinedReporter}>
      {children}
    </ErrorBoundary>
  );
}

/* =========================================================
 * Route-aware boundary
 *
 * Reset keys contain route identity only.
 * Query strings and hashes are not included in reports.
 *
 * Additional reset keys should be stable primitive values.
 * ======================================================= */

export function RouteErrorBoundary({
  children,

  resetKeys = [],

  resetOnSearchChange = false,

  resetOnHashChange = false,

  resetOnNavigationKeyChange = false,

  name = 'Route Error Boundary',

  ...props
}) {
  const location = useLocation();

  const routeResetKeys = [location.pathname];

  if (resetOnSearchChange) {
    routeResetKeys.push(location.search);
  }

  if (resetOnHashChange) {
    routeResetKeys.push(location.hash);
  }

  if (resetOnNavigationKeyChange) {
    routeResetKeys.push(location.key);
  }

  routeResetKeys.push(...normalizeResetKeys(resetKeys));

  return (
    <ReduxErrorBoundary
      {...props}
      name={name}
      scope={ERROR_BOUNDARY_SCOPES.ROUTE}
      variant={ERROR_BOUNDARY_VARIANTS.PAGE}
      resetKeys={routeResetKeys}
    >
      {children}
    </ReduxErrorBoundary>
  );
}

/* =========================================================
 * Module boundary
 * ======================================================= */

export function ModuleErrorBoundary({
  children,

  name = 'Module Error Boundary',

  ...props
}) {
  return (
    <ReduxErrorBoundary
      {...props}
      name={name}
      scope={ERROR_BOUNDARY_SCOPES.MODULE}
      variant={ERROR_BOUNDARY_VARIANTS.PANEL}
    >
      {children}
    </ReduxErrorBoundary>
  );
}

/* =========================================================
 * CAD workspace boundary
 *
 * Generic render failures may be retried.
 * Native CAD failures require explicit verified recovery.
 *
 * A project or revision change must be handled by the
 * workspace owner, including cancellation and disposal
 * of the previous native model.
 * ======================================================= */

export function CadWorkspaceErrorBoundary({
  children,

  projectId = null,

  revisionId = null,

  workspaceId = null,

  workspaceGeneration = 0,

  resetKeys = [],

  onRecover,

  name = 'CAD Workspace Error Boundary',

  ...props
}) {
  return (
    <ReduxErrorBoundary
      {...props}
      name={name}
      scope={ERROR_BOUNDARY_SCOPES.WORKSPACE}
      variant={ERROR_BOUNDARY_VARIANTS.PANEL}
      allowReload={false}
      onRecover={onRecover}
      resetKeys={[
        projectId,
        revisionId,
        workspaceId,
        workspaceGeneration,
        ...normalizeResetKeys(resetKeys),
      ]}
    >
      {children}
    </ReduxErrorBoundary>
  );
}

/* =========================================================
 * CAD worker boundary
 * ======================================================= */

export function CadWorkerErrorBoundary({
  children,

  workerGeneration = 0,

  workspaceGeneration = 0,

  resetKeys = [],

  onRecover,

  name = 'CAD Worker Error Boundary',

  ...props
}) {
  return (
    <ReduxErrorBoundary
      {...props}
      name={name}
      scope={ERROR_BOUNDARY_SCOPES.CAD_WORKER}
      variant={ERROR_BOUNDARY_VARIANTS.PANEL}
      allowReload={false}
      allowReset={false}
      onRecover={onRecover}
      resetKeys={[workerGeneration, workspaceGeneration, ...normalizeResetKeys(resetKeys)]}
    >
      {children}
    </ReduxErrorBoundary>
  );
}

/* =========================================================
 * Viewport boundary
 *
 * ViewportProbe already owns a renderer error boundary.
 * Avoid wrapping that same renderer with duplicate
 * reporting unless the outer boundary protects a
 * separate workspace section.
 * ======================================================= */

export function CadViewportErrorBoundary({
  children,

  name = 'CAD Viewport Error Boundary',

  ...props
}) {
  return (
    <ReduxErrorBoundary
      {...props}
      name={name}
      scope={ERROR_BOUNDARY_SCOPES.VIEWPORT}
      variant={ERROR_BOUNDARY_VARIANTS.PANEL}
      allowReload={false}
    >
      {children}
    </ReduxErrorBoundary>
  );
}

/* =========================================================
 * Asynchronous error bridge
 * ======================================================= */

export function useAsyncErrorHandler({ fallbackCode, shouldCapture } = {}) {
  const boundary = useErrorBoundary();

  const captureError = boundary.captureError;

  return useCallback(
    (error) => {
      if (safeRead(error, 'name') === 'AbortError' || safeRead(error, 'code') === 'ERR_CANCELED') {
        return false;
      }

      if (typeof shouldCapture === 'function' && shouldCapture(error) !== true) {
        return false;
      }

      return captureError(error, {
        fallbackCode,
      });
    },
    [captureError, fallbackCode, shouldCapture],
  );
}

export function useSafeAsyncOperation({ onError, rethrow = false } = {}) {
  const captureError = useAsyncErrorHandler();

  const mountedRef = useRef(false);

  const generationRef = useRef(0);

  const controllersRef = useRef(new Set());

  useEffect(() => {
    mountedRef.current = true;

    generationRef.current += 1;

    const controllers = controllersRef.current;

    return () => {
      mountedRef.current = false;

      generationRef.current += 1;

      for (const controller of controllers) {
        controller.abort();
      }

      controllers.clear();
    };
  }, []);

  const cancelAll = useCallback(() => {
    generationRef.current += 1;

    for (const controller of controllersRef.current) {
      controller.abort();
    }

    controllersRef.current.clear();
  }, []);

  const execute = useCallback(
    async (operation, ...args) => {
      if (typeof operation !== 'function') {
        throw new TypeError('An asynchronous operation function is required.');
      }

      if (!mountedRef.current) {
        return {
          success: false,
          cancelled: true,
        };
      }

      const generation = generationRef.current;

      const controller = new AbortController();

      controllersRef.current.add(controller);

      function isCurrent() {
        return (
          mountedRef.current && generation === generationRef.current && !controller.signal.aborted
        );
      }

      try {
        const data = await operation(
          {
            signal: controller.signal,
          },
          ...args,
        );

        if (!isCurrent()) {
          return {
            success: false,
            cancelled: true,
          };
        }

        return {
          success: true,
          data,
        };
      } catch (error) {
        if (
          !isCurrent() ||
          safeRead(error, 'name') === 'AbortError' ||
          safeRead(error, 'code') === 'ERR_CANCELED'
        ) {
          return {
            success: false,
            cancelled: true,
          };
        }

        const normalizedError = normalizeApplicationError(error);

        try {
          onError?.(createPublicErrorReport(normalizedError));
        } catch {
          // Isolate secondary error callbacks.
        }

        captureError(error);

        if (rethrow) {
          throw error;
        }

        return {
          success: false,

          cancelled: false,

          error: createPublicErrorReport(normalizedError),
        };
      } finally {
        controllersRef.current.delete(controller);
      }
    },
    [captureError, onError, rethrow],
  );

  return {
    execute,
    cancelAll,
  };
}

/* =========================================================
 * CAD worker failure bridge
 *
 * The kernel client owns its worker event listeners.
 * This bridge consumes an explicitly supplied
 * subscription adapter to avoid duplicate listeners.
 *
 * Subscription contract:
 *
 * subscribe(listener) => unsubscribe
 *
 * Failure event contract:
 *
 * {
 *   type: 'worker-failure',
 *   error: { code, message },
 *   workerGeneration: number,
 *   workspaceGeneration: number
 * }
 * ======================================================= */

export const CAD_FAILURE_EVENT_TYPES = Object.freeze({
  WORKER_FAILURE: 'worker-failure',

  KERNEL_FAILURE: 'kernel-failure',

  MODEL_RESTORE_REQUIRED: 'model-restore-required',

  PROTOCOL_FAILURE: 'protocol-failure',
});

export function normalizeCadFailureEvent(event) {
  if (!event || typeof event !== 'object') {
    return null;
  }

  if (!Object.values(CAD_FAILURE_EVENT_TYPES).includes(event.type)) {
    return null;
  }

  if (
    !Number.isSafeInteger(event.workerGeneration) ||
    event.workerGeneration < 0 ||
    !Number.isSafeInteger(event.workspaceGeneration) ||
    event.workspaceGeneration < 0
  ) {
    return null;
  }

  const fallbackCodes = {
    [CAD_FAILURE_EVENT_TYPES.WORKER_FAILURE]: ERROR_CODES.CAD_WORKER,

    [CAD_FAILURE_EVENT_TYPES.KERNEL_FAILURE]: ERROR_CODES.CAD_KERNEL,

    [CAD_FAILURE_EVENT_TYPES.MODEL_RESTORE_REQUIRED]: ERROR_CODES.CAD_MODEL_RESTORE_REQUIRED,

    [CAD_FAILURE_EVENT_TYPES.PROTOCOL_FAILURE]: ERROR_CODES.CAD_PROTOCOL,
  };

  const reportedCode = normalizeCode(safeRead(event.error, 'code'));

  const code = isCadErrorCode(reportedCode) ? reportedCode : fallbackCodes[event.type];

  return {
    type: event.type,

    workerGeneration: event.workerGeneration,

    workspaceGeneration: event.workspaceGeneration,

    error: createApplicationError(code, undefined, {
      recoverable: safeRead(event.error, 'recoverable') !== false,
    }),
  };
}

export function useCadWorkerFailureBridge({
  subscribe,

  workerGeneration,

  workspaceGeneration,

  enabled = true,

  onFailure,
} = {}) {
  const boundary = useErrorBoundary();

  const captureError = boundary.captureError;

  useEffect(() => {
    if (
      !enabled ||
      typeof subscribe !== 'function' ||
      !Number.isSafeInteger(workerGeneration) ||
      !Number.isSafeInteger(workspaceGeneration)
    ) {
      return undefined;
    }

    let active = true;

    function handleEvent(rawEvent) {
      if (!active) {
        return;
      }

      const event = normalizeCadFailureEvent(rawEvent);

      if (!event) {
        return;
      }

      if (
        event.workerGeneration !== workerGeneration ||
        event.workspaceGeneration !== workspaceGeneration
      ) {
        // Ignore stale events from replaced workers
        // and previously closed workspaces.
        return;
      }

      const normalizedError = normalizeApplicationError(event.error, {
        scope: ERROR_BOUNDARY_SCOPES.CAD_WORKER,
      });

      try {
        onFailure?.(createPublicErrorReport(normalizedError));
      } catch {
        // Preserve the original CAD failure.
      }

      captureError(event.error, {
        scope: ERROR_BOUNDARY_SCOPES.CAD_WORKER,
      });
    }

    let unsubscribe;

    try {
      unsubscribe = subscribe(handleEvent);

      if (typeof unsubscribe !== 'function') {
        throw new TypeError('CAD failure subscriptions must return an unsubscribe function.');
      }
    } catch {
      active = false;

      captureError(createApplicationError(ERROR_CODES.CONFIGURATION));
    }

    return () => {
      active = false;

      if (typeof unsubscribe === 'function') {
        try {
          unsubscribe();
        } catch {
          // Subscription cleanup remains adapter-owned.
        }
      }
    };
  }, [enabled, subscribe, workerGeneration, workspaceGeneration, captureError, onFailure]);
}

export function CadWorkerFailureBridge(props) {
  useCadWorkerFailureBridge(props);

  return null;
}

/* =========================================================
 * Higher-order component
 * ======================================================= */

export function withErrorBoundary(WrappedComponent, boundaryOptions = {}) {
  function ErrorProtectedComponent(props) {
    return (
      <ErrorBoundary {...boundaryOptions}>
        <WrappedComponent {...props} />
      </ErrorBoundary>
    );
  }

  ErrorProtectedComponent.displayName = `withErrorBoundary(${
    WrappedComponent.displayName ?? WrappedComponent.name ?? 'Component'
  })`;

  return ErrorProtectedComponent;
}

export function withReduxErrorBoundary(WrappedComponent, boundaryOptions = {}) {
  function ReduxErrorProtectedComponent(props) {
    return (
      <ReduxErrorBoundary {...boundaryOptions}>
        <WrappedComponent {...props} />
      </ReduxErrorBoundary>
    );
  }

  ReduxErrorProtectedComponent.displayName = `withReduxErrorBoundary(${
    WrappedComponent.displayName ?? WrappedComponent.name ?? 'Component'
  })`;

  return ReduxErrorProtectedComponent;
}

/* =========================================================
 * Isolated testing utilities
 *
 * Test doubles must never be used as native CAD
 * capability or model restoration evidence.
 * ======================================================= */

export function ThrowingTestComponent({
  shouldThrow = true,

  code = ERROR_CODES.RENDER,

  message = 'Intentional boundary test failure',
}) {
  if (shouldThrow) {
    throw createApplicationError(code, message);
  }

  return <Typography data-testid="error-boundary-test-content">Test component rendered</Typography>;
}

export function AsyncFailureTestComponent({ code = ERROR_CODES.NETWORK }) {
  const captureError = useAsyncErrorHandler();

  return (
    <Button
      data-testid="trigger-async-error"
      onClick={() => {
        Promise.resolve().then(() => {
          captureError(createApplicationError(code));
        });
      }}
    >
      Trigger test error
    </Button>
  );
}

export function createTestErrorReporter() {
  const reports = [];

  return {
    report(error) {
      reports.push(createPublicErrorReport(error));
    },

    getReports() {
      return reports.map((report) => ({ ...report }));
    },

    getLastReport() {
      const report = reports.at(-1);

      return report ? { ...report } : null;
    },

    getCount() {
      return reports.length;
    },

    clear() {
      reports.length = 0;
    },
  };
}

export function createTestCadFailureSource() {
  const listeners = new Set();

  let disposed = false;

  return {
    subscribe(listener) {
      if (disposed) {
        throw new Error('Test failure source is disposed.');
      }

      if (typeof listener !== 'function') {
        throw new TypeError('A listener function is required.');
      }

      listeners.add(listener);

      return () => {
        listeners.delete(listener);
      };
    },

    emit(event) {
      if (disposed) {
        return;
      }

      for (const listener of [...listeners]) {
        listener(event);
      }
    },

    getListenerCount() {
      return listeners.size;
    },

    dispose() {
      disposed = true;

      listeners.clear();
    },
  };
}

export function createTestRecoveryHandler({
  shouldFail = false,
  delayMs = 0,
  result = { success: true },
} = {}) {
  const calls = [];

  const handler = async (context) => {
    calls.push({
      action: context.action,
      retryCount: context.retryCount,
    });

    if (context.signal?.aborted) {
      throw createAbortError();
    }

    if (delayMs > 0) {
      await new Promise((resolve, reject) => {
        let timer = null;

        function cleanup() {
          if (timer !== null) {
            globalThis.clearTimeout(timer);
          }

          context.signal?.removeEventListener('abort', handleAbort);
        }

        function handleAbort() {
          cleanup();

          reject(createAbortError());
        }

        context.signal?.addEventListener('abort', handleAbort, { once: true });

        timer = globalThis.setTimeout(() => {
          cleanup();

          resolve();
        }, delayMs);

        if (context.signal?.aborted) {
          handleAbort();
        }
      });
    }

    if (shouldFail) {
      throw createApplicationError(ERROR_CODES.RECOVERY_FAILED);
    }

    // Explicit test result only.
    // This does not execute native geometry recovery.
    return result;
  };

  return {
    handler,

    getCalls() {
      return calls.map((call) => ({ ...call }));
    },

    getCallCount() {
      return calls.length;
    },

    clear() {
      calls.length = 0;
    },
  };
}

export function createErrorBoundaryTestFixture() {
  const reporter = createTestErrorReporter();

  const failureSource = createTestCadFailureSource();

  const recovery = createTestRecoveryHandler();

  return {
    reporter,

    failureSource,

    recovery,

    dispose() {
      reporter.clear();

      failureSource.dispose();

      recovery.clear();
    },
  };
}

/* =========================================================
 * Configuration validation
 * ======================================================= */

export function validateErrorBoundaryConfiguration() {
  const errors = [];

  if (
    !Number.isInteger(ERROR_BOUNDARY_CONFIG.maximumRetries) ||
    ERROR_BOUNDARY_CONFIG.maximumRetries < 0
  ) {
    errors.push('Maximum retries must be a non-negative integer.');
  }

  if (ERROR_BOUNDARY_CONFIG.recoveryTimeoutMs <= 0) {
    errors.push('Recovery timeout must be positive.');
  }

  if (ERROR_BOUNDARY_CONFIG.includeRawProductionErrors) {
    errors.push('Raw production errors must remain disabled.');
  }

  if (ERROR_BOUNDARY_CONFIG.includeProductionStackTraces) {
    errors.push('Production stack traces must remain disabled.');
  }

  if (ERROR_BOUNDARY_CONFIG.automaticProjectDeletion) {
    errors.push('Automatic project deletion is prohibited.');
  }

  if (ERROR_BOUNDARY_CONFIG.automaticNativeModelRestoration) {
    errors.push('Native model restoration must be workspace-controlled.');
  }

  if (typeof appActions.reportError !== 'function') {
    errors.push('The existing Redux reportError action is unavailable.');
  }

  return {
    valid: errors.length === 0,

    errors,

    version: ERROR_BOUNDARY_VERSION,

    production: IS_PRODUCTION,

    development: IS_DEVELOPMENT,

    reduxReportingAvailable: typeof appActions.reportError === 'function',

    nativeRecoveryVerified: false,
  };
}

/* =========================================================
 * Public error boundary service
 * ======================================================= */

export const errorBoundaryService = Object.freeze({
  version: ERROR_BOUNDARY_VERSION,

  config: ERROR_BOUNDARY_CONFIG,

  codes: ERROR_CODES,

  categories: ERROR_CATEGORIES,

  severities: ERROR_SEVERITIES,

  scopes: ERROR_BOUNDARY_SCOPES,

  statuses: ERROR_BOUNDARY_STATUS,

  definitions: ERROR_DEFINITIONS,

  createError: createApplicationError,

  createErrorIdentifier,

  classifyError: classifyApplicationError,

  normalizeError: normalizeApplicationError,

  createPublicReport: createPublicErrorReport,

  sanitizeDiagnosticText,

  isCadError: isCadErrorCode,

  isGraphicsError: isGraphicsErrorCode,

  createReduxReporter: createReduxErrorReporter,

  createCompositeReporter: createCompositeErrorReporter,

  haveResetKeysChanged,

  executeRecoveryWithTimeout,

  validateNativeRecoveryResult,

  createCadRecoveryHandler,

  normalizeCadFailureEvent,

  validateConfiguration: validateErrorBoundaryConfiguration,

  createTestFixture: createErrorBoundaryTestFixture,
});

export default ErrorBoundary;

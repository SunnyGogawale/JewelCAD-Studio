/**
 * JewelCAD Studio
 * Phase 2 — Reusable UI Components
 *
 * File: web/src/components/common/ErrorState.jsx
 *
 * Dependencies:
 * - React
 * - Material UI
 * - Material UI Icons
 * - React Router
 * - Centralized JewelCAD theme
 * - Centralized navigation configuration
 *
 * No additional npm dependencies required.
 */

import {
  forwardRef,
  isValidElement,
  memo,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Collapse,
  Divider,
  Paper,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";

import {
  ArrowBackRounded,
  ArrowForwardRounded,
  BugReportOutlined,
  CheckCircleOutlineRounded,
  CloudOffOutlined,
  ContentCopyRounded,
  ErrorOutlineRounded,
  ExpandLessRounded,
  ExpandMoreRounded,
  HelpOutlineRounded,
  HomeOutlined,
  LockOutlined,
  MemoryRounded,
  RefreshRounded,
  ReportProblemOutlined,
  StorageOutlined,
  SyncProblemRounded,
  ViewInArOutlined,
  WarningAmberRounded,
  WifiOffRounded,
} from "@mui/icons-material";

import { alpha, keyframes } from "@mui/material/styles";

import { Link as RouterLink, useInRouterContext } from "react-router-dom";

import {
  DEFAULT_REGISTERED_PATHS,
  normalizeNavigationPath,
  createRegisteredPathSet,
} from "../../config/navigationConfig.js";

/* =========================================================
 * 1. Component constants
 * ======================================================= */

export const ERROR_STATE_VERSION = "1.0.0";

export const ERROR_STATE_VARIANTS = Object.freeze({
  STANDARD: "standard",
  COMPACT: "compact",
  OUTLINED: "outlined",
  ELEVATED: "elevated",
  WORKSPACE: "workspace",
});

export const ERROR_STATE_TYPES = Object.freeze({
  UNKNOWN: "unknown",
  API: "api",
  NETWORK: "network",
  SERVER: "server",
  VALIDATION: "validation",
  PERMISSION: "permission",
  AUTHENTICATION: "authentication",
  NOT_FOUND: "not-found",
  TIMEOUT: "timeout",
  RATE_LIMIT: "rate-limit",
  SERVICE_UNAVAILABLE: "service-unavailable",
  CAD_KERNEL: "cad-kernel",
  GEOMETRY_WORKER: "geometry-worker",
  MODEL_LOADING: "model-loading",
  GEOMETRY_VALIDATION: "geometry-validation",
  IMPORT: "import",
  EXPORT: "export",
  STORAGE: "storage",
  APPLICATION: "application",
  CUSTOM: "custom",
});

export const ERROR_STATE_SEVERITIES = Object.freeze({
  ERROR: "error",
  WARNING: "warning",
  INFO: "info",
});

export const ERROR_STATE_ACTION_TYPES = Object.freeze({
  RETRY: "retry",
  REFRESH: "refresh",
  BACK: "back",
  DASHBOARD: "dashboard",
  HELP: "help",
  CUSTOM: "custom",
});

export const ERROR_STATE_DEFAULTS = Object.freeze({
  type: ERROR_STATE_TYPES.UNKNOWN,

  variant: ERROR_STATE_VARIANTS.STANDARD,

  titleComponent: "h2",

  align: "center",

  fullWidth: true,

  disabled: false,

  loading: false,

  retrying: false,

  animate: true,

  showIcon: true,

  showErrorCode: true,

  showReference: true,

  showActions: true,

  showTechnicalDetails: false,

  defaultDetailsExpanded: false,

  allowCopyReference: false,

  enforceRegisteredRoutes: true,

  dashboardPath: "/dashboard",

  minimumTouchTarget: 44,

  minimumHeight: 280,

  maximumContentWidth: 560,

  iconSize: 42,

  maximumTechnicalFields: 12,

  retryLabel: "Try again",

  retryingLabel: "Retrying...",

  actionErrorMessage: "The action could not be completed. Please try again.",
});

export const ERROR_STATE_TEST_IDS = Object.freeze({
  root: "error-state",

  icon: "error-state-icon",

  title: "error-state-title",

  subtitle: "error-state-subtitle",

  description: "error-state-description",

  code: "error-state-code",

  reference: "error-state-reference",

  actions: "error-state-actions",

  retry: "error-state-retry",

  refresh: "error-state-refresh",

  back: "error-state-back",

  dashboard: "error-state-dashboard",

  detailsToggle: "error-state-details-toggle",

  details: "error-state-details",

  copyReference: "error-state-copy-reference",

  loading: "error-state-loading",

  actionError: "error-state-action-error",

  content: "error-state-content",
});

/* =========================================================
 * 2. Error presets
 *
 * Error descriptions are deliberately generic.
 * Raw server errors and stack traces are never displayed.
 * ======================================================= */

function createPreset(
  title,
  description,
  icon,
  severity = "error",
  retryable = true,
) {
  return Object.freeze({
    title,
    description,
    icon,
    severity,
    retryable,
  });
}

export const ERROR_STATE_PRESETS = Object.freeze({
  [ERROR_STATE_TYPES.UNKNOWN]: createPreset(
    "Something went wrong",
    "An unexpected problem occurred. Please try again.",
    ErrorOutlineRounded,
  ),

  [ERROR_STATE_TYPES.API]: createPreset(
    "Unable to retrieve data",
    "The requested information could not be loaded. Please try again.",
    CloudOffOutlined,
  ),

  [ERROR_STATE_TYPES.NETWORK]: createPreset(
    "Connection unavailable",
    "Check your internet or network connection and try again.",
    WifiOffRounded,
    "warning",
  ),

  [ERROR_STATE_TYPES.SERVER]: createPreset(
    "Server error",
    "The server encountered a problem while processing your request.",
    StorageOutlined,
  ),

  [ERROR_STATE_TYPES.VALIDATION]: createPreset(
    "Validation failed",
    "Review the supplied information and correct any invalid values.",
    ReportProblemOutlined,
    "warning",
    false,
  ),

  [ERROR_STATE_TYPES.PERMISSION]: createPreset(
    "Access denied",
    "You do not have permission to perform this operation.",
    LockOutlined,
    "warning",
    false,
  ),

  [ERROR_STATE_TYPES.AUTHENTICATION]: createPreset(
    "Authentication required",
    "Your session may have expired. Sign in again to continue.",
    LockOutlined,
    "warning",
    false,
  ),

  [ERROR_STATE_TYPES.NOT_FOUND]: createPreset(
    "Resource not found",
    "The requested resource may have been removed or is no longer available.",
    HelpOutlineRounded,
    "info",
    false,
  ),

  [ERROR_STATE_TYPES.TIMEOUT]: createPreset(
    "Request timed out",
    "The operation took longer than expected. Please try again.",
    SyncProblemRounded,
    "warning",
  ),

  [ERROR_STATE_TYPES.RATE_LIMIT]: createPreset(
    "Too many requests",
    "Please wait before attempting this operation again.",
    WarningAmberRounded,
    "warning",
    false,
  ),

  [ERROR_STATE_TYPES.SERVICE_UNAVAILABLE]: createPreset(
    "Service unavailable",
    "The requested service is temporarily unavailable. Please try again later.",
    CloudOffOutlined,
    "warning",
  ),

  [ERROR_STATE_TYPES.CAD_KERNEL]: createPreset(
    "CAD engine error",
    "The CAD engine could not complete the requested geometry operation.",
    MemoryRounded,
  ),

  [ERROR_STATE_TYPES.GEOMETRY_WORKER]: createPreset(
    "Geometry processing error",
    "The geometry worker could not complete the requested operation.",
    MemoryRounded,
  ),

  [ERROR_STATE_TYPES.MODEL_LOADING]: createPreset(
    "Unable to load CAD model",
    "The selected model could not be loaded into the workspace.",
    ViewInArOutlined,
  ),

  [ERROR_STATE_TYPES.GEOMETRY_VALIDATION]: createPreset(
    "Invalid geometry",
    "Review the geometry and resolve the reported validation issues before continuing.",
    ReportProblemOutlined,
    "warning",
    false,
  ),

  [ERROR_STATE_TYPES.IMPORT]: createPreset(
    "Import failed",
    "The selected file could not be imported. Verify its format and integrity.",
    ViewInArOutlined,
    "error",
    false,
  ),

  [ERROR_STATE_TYPES.EXPORT]: createPreset(
    "Export failed",
    "The design could not be exported. Review the export settings and geometry.",
    ViewInArOutlined,
    "error",
    false,
  ),

  [ERROR_STATE_TYPES.STORAGE]: createPreset(
    "Storage operation failed",
    "The requested information could not be saved or retrieved.",
    StorageOutlined,
  ),

  [ERROR_STATE_TYPES.APPLICATION]: createPreset(
    "Application error",
    "An unexpected application error occurred.",
    BugReportOutlined,
  ),

  [ERROR_STATE_TYPES.CUSTOM]: createPreset(
    "Unable to continue",
    "The requested operation could not be completed.",
    ErrorOutlineRounded,
  ),
});

/* =========================================================
 * 3. Action presets
 * ======================================================= */

export const ERROR_STATE_ACTION_PRESETS = Object.freeze({
  [ERROR_STATE_ACTION_TYPES.RETRY]: Object.freeze({
    label: "Try again",
    icon: RefreshRounded,
    variant: "contained",
    color: "primary",
  }),

  [ERROR_STATE_ACTION_TYPES.REFRESH]: Object.freeze({
    label: "Refresh",
    icon: RefreshRounded,
    variant: "outlined",
    color: "primary",
  }),

  [ERROR_STATE_ACTION_TYPES.BACK]: Object.freeze({
    label: "Go back",
    icon: ArrowBackRounded,
    variant: "outlined",
    color: "inherit",
  }),

  [ERROR_STATE_ACTION_TYPES.DASHBOARD]: Object.freeze({
    label: "Return to dashboard",
    icon: HomeOutlined,
    variant: "outlined",
    color: "primary",
  }),

  [ERROR_STATE_ACTION_TYPES.HELP]: Object.freeze({
    label: "Get help",
    icon: HelpOutlineRounded,
    variant: "text",
    color: "inherit",
  }),

  [ERROR_STATE_ACTION_TYPES.CUSTOM]: Object.freeze({
    label: "",
    icon: null,
    variant: "outlined",
    color: "primary",
  }),
});

/* =========================================================
 * 4. General utilities
 * ======================================================= */

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function hasContent(value) {
  return (
    value !== undefined && value !== null && value !== false && value !== ""
  );
}

function normalizeText(value, fallback = "") {
  return typeof value === "string" ? value.trim() : fallback;
}

function clampNumber(value, fallback, minimum, maximum) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return fallback;
  }

  return Math.min(maximum, Math.max(minimum, value));
}

function renderIcon(icon, props = {}) {
  if (isValidElement(icon)) {
    return icon;
  }

  if (typeof icon === "function" || (isRecord(icon) && icon.$$typeof)) {
    const IconComponent = icon;

    return <IconComponent aria-hidden="true" {...props} />;
  }

  return null;
}

export function mergeErrorStateSx(...styles) {
  return styles
    .flat(Infinity)
    .filter((style) => typeof style === "function" || isRecord(style));
}

export function normalizeErrorStateType(type) {
  return Object.values(ERROR_STATE_TYPES).includes(type)
    ? type
    : ERROR_STATE_TYPES.UNKNOWN;
}

export function normalizeErrorStateVariant(variant) {
  return Object.values(ERROR_STATE_VARIANTS).includes(variant)
    ? variant
    : ERROR_STATE_VARIANTS.STANDARD;
}

export function normalizeErrorStateSeverity(severity) {
  return Object.values(ERROR_STATE_SEVERITIES).includes(severity)
    ? severity
    : ERROR_STATE_SEVERITIES.ERROR;
}

export function normalizeErrorStateAlignment(align) {
  return ["start", "center", "end"].includes(align) ? align : "center";
}

export function normalizeErrorStateTitleComponent(component) {
  return ["h1", "h2", "h3", "h4", "h5", "h6", "div", "p"].includes(component)
    ? component
    : "h2";
}

export function getErrorStatePreset(type) {
  return ERROR_STATE_PRESETS[normalizeErrorStateType(type)];
}

/* =========================================================
 * 5. HTTP error classification
 * ======================================================= */

export function normalizeHttpStatus(status) {
  const normalizedStatus =
    typeof status === "string" && /^\d{3}$/.test(status)
      ? Number(status)
      : status;

  return Number.isInteger(normalizedStatus) &&
    normalizedStatus >= 100 &&
    normalizedStatus <= 599
    ? normalizedStatus
    : null;
}

export function classifyHttpError(status) {
  const normalizedStatus = normalizeHttpStatus(status);

  switch (normalizedStatus) {
    case 400:
    case 409:
    case 422:
      return ERROR_STATE_TYPES.VALIDATION;

    case 401:
      return ERROR_STATE_TYPES.AUTHENTICATION;

    case 403:
      return ERROR_STATE_TYPES.PERMISSION;

    case 404:
      return ERROR_STATE_TYPES.NOT_FOUND;

    case 408:
    case 504:
      return ERROR_STATE_TYPES.TIMEOUT;

    case 429:
      return ERROR_STATE_TYPES.RATE_LIMIT;

    case 503:
      return ERROR_STATE_TYPES.SERVICE_UNAVAILABLE;

    default:
      if (normalizedStatus !== null && normalizedStatus >= 500) {
        return ERROR_STATE_TYPES.SERVER;
      }

      return ERROR_STATE_TYPES.API;
  }
}

/* =========================================================
 * 6. Safe error code and reference normalization
 *
 * Only application-defined identifiers should be passed.
 *
 * Format validation does not prove that an identifier
 * contains no sensitive information.
 * ======================================================= */

export function sanitizeErrorCode(value) {
  const normalizedValue =
    typeof value === "number" && Number.isSafeInteger(value)
      ? String(value)
      : value;

  if (typeof normalizedValue !== "string") {
    return null;
  }

  const code = normalizedValue.trim();

  if (!/^[A-Z0-9][A-Z0-9_-]{0,63}$/i.test(code)) {
    return null;
  }

  return code;
}

export function sanitizeErrorReference(value) {
  if (typeof value !== "string") {
    return null;
  }

  const reference = value.trim();

  if (!/^[A-Za-z0-9][A-Za-z0-9_-]{5,95}$/.test(reference)) {
    return null;
  }

  return reference;
}

/* =========================================================
 * 7. Safe technical details
 *
 * Only allowlisted structured fields are displayed.
 *
 * Intentionally excluded:
 * - Raw error.message
 * - Stack traces
 * - Request and response bodies
 * - HTTP headers
 * - Authorization tokens
 * - Cookies
 * - Database connection strings
 * - File system paths
 * - User information
 * - CAD geometry payloads
 *
 * Callers must supply public-safe identifiers.
 * ======================================================= */

export const ERROR_STATE_TECHNICAL_FIELDS = Object.freeze({
  code: "Error code",

  reference: "Error reference",

  status: "HTTP status",

  category: "Error category",

  component: "Component",

  operation: "Operation",

  module: "Module",

  engine: "CAD engine",

  worker: "Worker",

  version: "Version",

  timestamp: "Timestamp",

  retryable: "Retry available",

  attempt: "Attempt",

  durationMs: "Duration",
});

const SAFE_TECHNICAL_IDENTIFIERS = Object.freeze({
  category: Object.values(ERROR_STATE_TYPES),

  component: [
    "application",
    "dashboard",
    "project-management",
    "gemstone-library",
    "material-library",
    "cad-workspace",
    "geometry-worker",
    "cad-kernel",
    "viewport",
    "storage",
    "api",
    "renderer",
    "import-export",
  ],

  operation: [
    "load",
    "fetch",
    "create",
    "update",
    "delete",
    "save",
    "restore",
    "import",
    "export",
    "initialize",
    "validate",
    "tessellate",
    "extrude",
    "revolve",
    "sweep",
    "loft",
    "union",
    "subtract",
    "intersect",
    "fillet",
    "chamfer",
    "render",
    "measure",
    "transform",
    "retry",
  ],

  engine: ["opencascade", "opencascade.js", "three.js", "wasm", "unknown"],

  worker: [
    "geometry",
    "geometry-worker",
    "cad-worker",
    "render-worker",
    "unknown",
  ],
});

function sanitizeTechnicalIdentifier(value, allowedValues) {
  if (typeof value !== "string") {
    return null;
  }

  const normalized = value.trim().toLowerCase();

  return allowedValues.includes(normalized) ? normalized : null;
}

function sanitizeTechnicalTimestamp(value) {
  if (typeof value !== "string" && typeof value !== "number") {
    return null;
  }

  if (
    typeof value === "string" &&
    !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/.test(
      value,
    )
  ) {
    return null;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return date.toISOString();
}

export function sanitizeTechnicalField(key, value) {
  switch (key) {
    case "code":
      return sanitizeErrorCode(value);

    case "reference":
      return sanitizeErrorReference(value);

    case "status": {
      const status = normalizeHttpStatus(value);

      return status === null ? null : String(status);
    }

    case "category":
    case "component":
    case "operation":
    case "engine":
    case "worker":
      return sanitizeTechnicalIdentifier(
        value,
        SAFE_TECHNICAL_IDENTIFIERS[key],
      );

    case "module":
      return sanitizeTechnicalIdentifier(
        value,
        SAFE_TECHNICAL_IDENTIFIERS.component,
      );

    case "version":
      return typeof value === "string" &&
        /^\d{1,5}\.\d{1,5}\.\d{1,5}$/.test(value)
        ? value
        : null;

    case "timestamp":
      return sanitizeTechnicalTimestamp(value);

    case "retryable":
      return typeof value === "boolean" ? (value ? "Yes" : "No") : null;

    case "attempt":
      return Number.isSafeInteger(value) && value >= 0 && value <= 10000
        ? String(value)
        : null;

    case "durationMs":
      return typeof value === "number" &&
        Number.isFinite(value) &&
        value >= 0 &&
        value <= 86400000
        ? `${Math.round(value)} ms`
        : null;

    default:
      return null;
  }
}

export function sanitizeErrorTechnicalDetails(
  details,
  { maximumFields = ERROR_STATE_DEFAULTS.maximumTechnicalFields } = {},
) {
  if (!isRecord(details)) {
    return [];
  }

  const limit = Math.floor(clampNumber(maximumFields, 12, 1, 14));

  const sanitized = [];

  for (const [key, label] of Object.entries(ERROR_STATE_TECHNICAL_FIELDS)) {
    if (!Object.prototype.hasOwnProperty.call(details, key)) {
      continue;
    }

    const value = sanitizeTechnicalField(key, details[key]);

    if (value === null) {
      continue;
    }

    sanitized.push({
      key,
      label,
      value,
    });

    if (sanitized.length >= limit) {
      break;
    }
  }

  return sanitized;
}

/* =========================================================
 * 8. Error normalization
 *
 * Raw errors are used only for classification.
 * Their message, stack, request and response payloads
 * are not rendered or copied.
 * ======================================================= */

export function normalizeErrorStateError(error, options = {}) {
  const source = isRecord(error) ? error : {};

  const status = normalizeHttpStatus(
    options.status ??
      source.status ??
      source.statusCode ??
      source.response?.status,
  );

  const rawCode = typeof source.code === "string" ? source.code : "";

  let inferredType = ERROR_STATE_TYPES.UNKNOWN;

  if (status !== null) {
    inferredType = classifyHttpError(status);
  } else if (
    ["ERR_NETWORK", "ENETUNREACH", "ECONNREFUSED", "NETWORK_ERROR"].includes(
      rawCode,
    )
  ) {
    inferredType = ERROR_STATE_TYPES.NETWORK;
  } else if (
    ["ECONNABORTED", "ETIMEDOUT", "ERR_TIMEOUT", "TIMEOUT"].includes(rawCode)
  ) {
    inferredType = ERROR_STATE_TYPES.TIMEOUT;
  }

  const type = normalizeErrorStateType(options.type ?? inferredType);

  const preset = getErrorStatePreset(type);

  return {
    type,

    status,

    code: sanitizeErrorCode(options.errorCode),

    reference: sanitizeErrorReference(options.errorReference),

    title: options.title ?? preset.title,

    subtitle: options.subtitle ?? "",

    description: options.description ?? preset.description,

    severity: normalizeErrorStateSeverity(options.severity ?? preset.severity),

    icon: options.icon === false ? null : (options.icon ?? preset.icon),

    retryable:
      typeof options.retryable === "boolean"
        ? options.retryable
        : preset.retryable,
  };
}

/* =========================================================
 * 9. Registered route navigation
 * ======================================================= */

export function resolveErrorStateNavigation(
  path,
  {
    registeredPaths = DEFAULT_REGISTERED_PATHS,

    enforceRegisteredRoutes = true,
  } = {},
) {
  if (typeof path !== "string" || !path.trim()) {
    return {
      valid: false,
      allowed: false,
      registered: false,
      path: null,
      reason: "No destination configured.",
    };
  }

  const normalizedPath = normalizeNavigationPath(path);

  if (!normalizedPath) {
    return {
      valid: false,
      allowed: false,
      registered: false,
      path: null,
      reason: "Invalid navigation destination.",
    };
  }

  const registered =
    createRegisteredPathSet(registeredPaths).has(normalizedPath);

  const allowed = !enforceRegisteredRoutes || registered;

  return {
    valid: true,

    allowed,

    registered,

    path: normalizedPath,

    reason: allowed ? null : "This destination is not available yet.",
  };
}

/* =========================================================
 * 10. Action normalization
 * ======================================================= */

const BUTTON_VARIANTS = Object.freeze(["contained", "outlined", "text"]);

const BUTTON_COLORS = Object.freeze([
  "inherit",
  "primary",
  "secondary",
  "success",
  "warning",
  "error",
  "info",
]);

export function normalizeErrorStateAction(action, options = {}) {
  if (!isRecord(action) || action.hidden === true) {
    return null;
  }

  const type = Object.values(ERROR_STATE_ACTION_TYPES).includes(action.type)
    ? action.type
    : ERROR_STATE_ACTION_TYPES.CUSTOM;

  const preset = ERROR_STATE_ACTION_PRESETS[type];

  const label = normalizeText(action.label, preset.label);

  if (!label) {
    return null;
  }

  const onClick = typeof action.onClick === "function" ? action.onClick : null;

  const hasPath = action.path !== undefined && action.path !== null;

  const navigation = hasPath
    ? resolveErrorStateNavigation(action.path, options)
    : null;

  const invalidNavigation = hasPath && !navigation?.allowed;

  const missingHandler = !onClick && !navigation?.allowed;

  return {
    id: normalizeText(action.id) || `${type}-${label}`,

    type,

    label,

    ariaLabel: normalizeText(action.ariaLabel, label),

    loadingLabel: normalizeText(action.loadingLabel, "Processing..."),

    variant: BUTTON_VARIANTS.includes(action.variant)
      ? action.variant
      : options.primary
        ? "contained"
        : preset.variant,

    color: BUTTON_COLORS.includes(action.color) ? action.color : preset.color,

    startIcon:
      action.startIcon === false
        ? null
        : (action.startIcon ?? action.icon ?? preset.icon),

    endIcon: action.endIcon ?? null,

    onClick,

    path: navigation?.allowed ? navigation.path : null,

    disabled: action.disabled === true || invalidNavigation || missingHandler,

    disabledReason:
      normalizeText(action.disabledReason) ||
      (invalidNavigation
        ? navigation.reason
        : missingHandler
          ? "Action is not configured."
          : ""),

    loading: action.loading === true,

    fullWidth: action.fullWidth === true,

    sx: action.sx,
  };
}

export function normalizeErrorStateActions(actions, options = {}) {
  if (!Array.isArray(actions)) {
    return [];
  }

  const seen = new Set();

  return actions
    .map((action) => normalizeErrorStateAction(action, options))
    .filter((action) => {
      if (!action || seen.has(action.id)) {
        return false;
      }

      seen.add(action.id);

      return true;
    });
}

/* =========================================================
 * 11. Contextual recovery actions
 *
 * No automatic retry, page reload or browser-history
 * navigation is performed.
 *
 * Recovery operations belong to the consuming module.
 * ======================================================= */

export function createErrorStateContextualActions(options = {}) {
  const actions = [];

  if (options.retryable !== false && typeof options.onRetry === "function") {
    actions.push({
      id: "retry",

      type: ERROR_STATE_ACTION_TYPES.RETRY,

      label: options.retryLabel ?? ERROR_STATE_DEFAULTS.retryLabel,

      loadingLabel: options.retryingLabel ?? ERROR_STATE_DEFAULTS.retryingLabel,

      onClick: options.onRetry,

      loading: options.retrying === true,
    });
  }

  if (typeof options.onRefresh === "function") {
    actions.push({
      id: "refresh",

      type: ERROR_STATE_ACTION_TYPES.REFRESH,

      onClick: options.onRefresh,
    });
  }

  if (typeof options.onBack === "function" || options.backPath) {
    actions.push({
      id: "back",

      type: ERROR_STATE_ACTION_TYPES.BACK,

      onClick: options.onBack,

      path: options.backPath,
    });
  }

  if (options.showDashboardAction === true) {
    actions.push({
      id: "dashboard",

      type: ERROR_STATE_ACTION_TYPES.DASHBOARD,

      path: options.dashboardPath ?? ERROR_STATE_DEFAULTS.dashboardPath,

      onClick: options.onDashboard,
    });
  }

  if (typeof options.onHelp === "function" || options.helpPath) {
    actions.push({
      id: "help",

      type: ERROR_STATE_ACTION_TYPES.HELP,

      onClick: options.onHelp,

      path: options.helpPath,
    });
  }

  return actions;
}

/* =========================================================
 * 12. Centralized theme integration
 * ======================================================= */

export function resolveErrorStateThemeTokens(theme, options = {}) {
  const jewelcad = theme.jewelcad ?? {};

  const metadata = jewelcad.metadata ?? {};

  const layout = jewelcad.layout ?? {};

  const accessibility = jewelcad.accessibility ?? {};

  const severity = normalizeErrorStateSeverity(options.severity);

  const accent = theme.palette[severity]?.main ?? theme.palette.error.main;

  return {
    mode: theme.palette.mode,

    direction: theme.direction ?? "ltr",

    severity,

    reducedMotion:
      options.reducedMotion === true ||
      jewelcad.reducedMotion === true ||
      metadata.reducedMotion === true ||
      accessibility.reducedMotion === true,

    highContrast:
      jewelcad.highContrast === true || metadata.highContrast === true,

    forcedColors:
      jewelcad.forcedColors === true || metadata.forcedColors === true,

    radius: clampNumber(layout.panelRadius, 8, 0, 32),

    minimumTouchTarget: clampNumber(
      accessibility.minimumTouchTarget ?? accessibility.minTouchTarget,
      44,
      44,
      64,
    ),

    focusRingWidth: clampNumber(accessibility.focusRingWidth, 2, 2, 4),

    focusRingOffset: clampNumber(accessibility.focusRingOffset, 2, 1, 6),

    colors: {
      accent,

      primary: theme.palette.primary.main,

      surface: theme.palette.background.paper,

      background: theme.palette.background.default,

      text: theme.palette.text.primary,

      secondaryText: theme.palette.text.secondary,

      divider: theme.palette.divider,

      error: theme.palette.error.main,

      success: theme.palette.success.main,
    },
  };
}

/* =========================================================
 * 13. Responsive dimensions
 * ======================================================= */

export function resolveErrorStateDimensions(variant, options = {}) {
  const normalizedVariant = normalizeErrorStateVariant(variant);

  const compact = normalizedVariant === ERROR_STATE_VARIANTS.COMPACT;

  const workspace = normalizedVariant === ERROR_STATE_VARIANTS.WORKSPACE;

  return {
    minimumHeight: clampNumber(
      options.minimumHeight,
      compact ? 150 : workspace ? 320 : 280,
      0,
      1200,
    ),

    maximumContentWidth: clampNumber(
      options.maximumContentWidth,
      560,
      160,
      1200,
    ),

    iconSize: clampNumber(
      options.iconSize,
      compact ? 28 : workspace ? 48 : 42,
      16,
      96,
    ),

    iconContainerSize: compact ? 56 : workspace ? 96 : 88,

    minimumTouchTarget: clampNumber(options.minimumTouchTarget, 44, 44, 64),

    padding: compact
      ? {
          xs: 2,
          sm: 2.5,
        }
      : {
          xs: 3,
          sm: 4,
          md: 5,
        },

    gap: compact ? 1 : 1.5,

    titleVariant: compact ? "subtitle1" : "h6",

    descriptionVariant: compact ? "caption" : "body2",
  };
}

/* =========================================================
 * 14. Animation
 * ======================================================= */

const errorStateEntrance = keyframes`
  from {
    opacity: 0;
    transform: translateY(6px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

/* =========================================================
 * 15. Component styles
 * ======================================================= */

export function createErrorStateStyles(theme, options = {}) {
  const variant = normalizeErrorStateVariant(options.variant);

  const align = normalizeErrorStateAlignment(options.align);

  const tokens = resolveErrorStateThemeTokens(theme, options);

  const dimensions = resolveErrorStateDimensions(variant, {
    minimumTouchTarget: tokens.minimumTouchTarget,

    ...options.dimensions,
  });

  const compact = variant === ERROR_STATE_VARIANTS.COMPACT;

  const outlined = variant === ERROR_STATE_VARIANTS.OUTLINED;

  const elevated = variant === ERROR_STATE_VARIANTS.ELEVATED;

  const workspace = variant === ERROR_STATE_VARIANTS.WORKSPACE;

  const darkMode = tokens.mode === "dark";

  const alignment =
    align === "start" ? "flex-start" : align === "end" ? "flex-end" : "center";

  const focusStyles = {
    "&:focus-visible, &.Mui-focusVisible": {
      outline: `${tokens.focusRingWidth}px solid ` + tokens.colors.primary,

      outlineOffset: `${tokens.focusRingOffset}px`,
    },
  };

  return {
    root: {
      position: "relative",

      display: "flex",

      flexDirection: "column",

      alignItems: alignment,

      justifyContent: "center",

      width: options.fullWidth === false ? "auto" : "100%",

      maxWidth: "100%",

      minWidth: 0,

      minHeight: dimensions.minimumHeight,

      boxSizing: "border-box",

      p: dimensions.padding,

      gap: dimensions.gap,

      textAlign: align,

      borderRadius: `${tokens.radius}px`,

      color: tokens.colors.text,

      backgroundColor: elevated
        ? tokens.colors.surface
        : workspace
          ? alpha(tokens.colors.accent, darkMode ? 0.045 : 0.025)
          : "transparent",

      backgroundImage: "none",

      border:
        outlined || workspace
          ? `1px solid ${alpha(tokens.colors.accent, 0.3)}`
          : elevated
            ? `1px solid ${tokens.colors.divider}`
            : "1px solid transparent",

      boxShadow: elevated ? theme.shadows[2] : "none",

      animation:
        options.animate !== false &&
        !tokens.reducedMotion &&
        !tokens.forcedColors
          ? `${errorStateEntrance} 250ms ease-out both`
          : "none",

      "@media (prefers-reduced-motion: reduce)": {
        animation: "none",

        "& *": {
          animation: "none !important",
          transition: "none !important",
        },
      },

      "@media (forced-colors: active)": {
        borderColor: "CanvasText",
        boxShadow: "none",
      },
    },

    icon: {
      display: "flex",

      alignItems: "center",

      justifyContent: "center",

      width: dimensions.iconContainerSize,

      height: dimensions.iconContainerSize,

      flexShrink: 0,

      borderRadius: "50%",

      color: tokens.colors.accent,

      backgroundColor: alpha(tokens.colors.accent, darkMode ? 0.12 : 0.07),

      border: `1px solid ${alpha(tokens.colors.accent, 0.18)}`,

      "& .MuiSvgIcon-root": {
        fontSize: dimensions.iconSize,
      },

      "@media (forced-colors: active)": {
        borderColor: "CanvasText",
      },
    },

    content: {
      display: "flex",

      flexDirection: "column",

      alignItems: alignment,

      width: "100%",

      minWidth: 0,

      maxWidth: dimensions.maximumContentWidth,

      gap: compact ? 0.5 : 0.75,
    },

    title: {
      fontWeight: 700,

      color: tokens.colors.text,

      lineHeight: 1.4,

      overflowWrap: "anywhere",

      maxWidth: "100%",
    },

    subtitle: {
      fontWeight: 500,

      color: tokens.colors.secondaryText,

      overflowWrap: "anywhere",
    },

    description: {
      color: tokens.colors.secondaryText,

      lineHeight: 1.7,

      whiteSpace: "pre-line",

      overflowWrap: "anywhere",

      maxWidth: "100%",
    },

    metadata: {
      display: "flex",

      alignItems: "center",

      justifyContent: alignment,

      flexWrap: "wrap",

      gap: 0.75,

      minWidth: 0,

      maxWidth: "100%",
    },

    code: {
      maxWidth: "100%",

      height: "auto",

      minHeight: 24,

      "& .MuiChip-label": {
        whiteSpace: "normal",

        overflowWrap: "anywhere",

        py: 0.5,

        fontFamily: "monospace",
      },
    },

    reference: {
      color: tokens.colors.secondaryText,

      overflowWrap: "anywhere",

      fontVariantNumeric: "tabular-nums",
    },

    actions: {
      display: "flex",

      flexDirection: {
        xs: "column",
        sm: "row",
      },

      alignItems: {
        xs: "stretch",
        sm: "center",
      },

      justifyContent: alignment,

      flexWrap: "wrap",

      gap: 1,

      width: "100%",

      minWidth: 0,

      maxWidth: dimensions.maximumContentWidth,
    },

    actionButton: {
      minHeight: dimensions.minimumTouchTarget,

      minWidth: 0,

      px: compact ? 1.5 : 2.5,

      borderRadius: `${tokens.radius}px`,

      textTransform: "none",

      fontWeight: 600,

      overflowWrap: "anywhere",

      ...focusStyles,
    },

    details: {
      width: "100%",

      maxWidth: dimensions.maximumContentWidth,

      minWidth: 0,

      border: `1px solid ${tokens.colors.divider}`,

      borderRadius: `${tokens.radius}px`,

      textAlign: "start",

      backgroundColor: tokens.colors.surface,
    },

    detailsToggle: {
      justifyContent: "space-between",

      minHeight: dimensions.minimumTouchTarget,

      px: 2,

      textTransform: "none",

      color: tokens.colors.text,

      ...focusStyles,
    },

    detailsList: {
      display: "grid",

      gridTemplateColumns: {
        xs: "minmax(0, 1fr)",
        sm: "minmax(100px, 0.8fr) minmax(0, 1.2fr)",
      },

      columnGap: 2,

      rowGap: 1,

      m: 0,

      p: 2,
    },

    detailsLabel: {
      m: 0,

      color: tokens.colors.secondaryText,

      fontWeight: 500,

      overflowWrap: "anywhere",
    },

    detailsValue: {
      m: 0,

      color: tokens.colors.text,

      fontFamily: "monospace",

      overflowWrap: "anywhere",

      minWidth: 0,
    },

    copyButton: {
      minHeight: dimensions.minimumTouchTarget,

      textTransform: "none",

      ...focusStyles,
    },

    loading: {
      display: "flex",

      alignItems: "center",

      justifyContent: alignment,

      gap: 1,

      color: tokens.colors.secondaryText,
    },

    customContent: {
      width: "100%",

      maxWidth: dimensions.maximumContentWidth,

      minWidth: 0,

      overflowWrap: "anywhere",
    },

    actionError: {
      width: "100%",

      maxWidth: dimensions.maximumContentWidth,

      textAlign: "start",

      overflowWrap: "anywhere",
    },

    visuallyHidden: {
      position: "absolute",

      width: "1px",

      height: "1px",

      padding: 0,

      margin: "-1px",

      overflow: "hidden",

      clip: "rect(0, 0, 0, 0)",

      clipPath: "inset(50%)",

      whiteSpace: "nowrap",

      border: 0,
    },
  };
}

/* =========================================================
 * 16. Asynchronous recovery action controller
 *
 * One shared execution lock prevents simultaneous
 * recovery operations.
 *
 * AbortSignal is passed to consuming callbacks.
 * Consumers must honor the signal where supported.
 * ======================================================= */

export function useErrorStateActionController({
  disabled = false,

  onNavigate,

  onActionStart,

  onActionComplete,

  onActionError,

  errorMessage = ERROR_STATE_DEFAULTS.actionErrorMessage,
} = {}) {
  const mountedRef = useRef(false);

  const executionRef = useRef(null);

  const [pendingActionId, setPendingActionId] = useState(null);

  const [actionError, setActionError] = useState(null);

  const [attemptCount, setAttemptCount] = useState(0);

  const attemptRef = useRef(0);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;

      executionRef.current?.controller.abort();

      executionRef.current = null;
    };
  }, []);

  const clearError = useCallback(() => {
    setActionError(null);
  }, []);

  const execute = useCallback(
    async (action, event) => {
      if (
        !mountedRef.current ||
        disabled ||
        !action ||
        action.disabled ||
        action.loading ||
        executionRef.current
      ) {
        return false;
      }

      if (
        !action.onClick &&
        !(action.path && typeof onNavigate === "function")
      ) {
        return false;
      }

      const controller = new AbortController();

      const execution = {
        id: action.id,
        controller,
      };

      executionRef.current = execution;

      setPendingActionId(action.id);

      setActionError(null);

      const context = {
        action,

        actionId: action.id,

        type: action.type,

        path: action.path,

        event,

        signal: controller.signal,

        attempt: attemptRef.current,
      };

      const isActive = () =>
        mountedRef.current &&
        !controller.signal.aborted &&
        executionRef.current === execution;

      try {
        const allowed = await onActionStart?.(context);

        if (allowed === false || !isActive()) {
          return false;
        }

        if (action.type === ERROR_STATE_ACTION_TYPES.RETRY) {
          attemptRef.current += 1;

          context.attempt = attemptRef.current;

          setAttemptCount(attemptRef.current);
        }

        let result;

        if (action.onClick) {
          result = await action.onClick(context);

          if (result === false || !isActive()) {
            return false;
          }
        }

        if (action.path && typeof onNavigate === "function") {
          result = await onNavigate(action.path, context);

          if (result === false || !isActive()) {
            return false;
          }
        }

        if (isActive()) {
          try {
            await onActionComplete?.(result, context);
          } catch {
            // Observer failures must not convert
            // successful recovery into a retry failure.
          }
        }

        return true;
      } catch (error) {
        if (!isActive() || error?.name === "AbortError") {
          return false;
        }

        setActionError(errorMessage);

        try {
          await onActionError?.(error, context);
        } catch {
          // Prevent unhandled reporting failures.
        }

        return false;
      } finally {
        if (executionRef.current === execution) {
          executionRef.current = null;

          if (mountedRef.current) {
            setPendingActionId(null);
          }
        }
      }
    },
    [
      disabled,
      onNavigate,
      onActionStart,
      onActionComplete,
      onActionError,
      errorMessage,
    ],
  );

  return {
    pendingActionId,

    pending: pendingActionId !== null,

    attemptCount,

    error: actionError,

    clearError,

    execute,
  };
}

/* =========================================================
 * 17. Clipboard controller
 *
 * Only the explicitly supplied public-safe error
 * reference can be copied.
 *
 * Raw errors and technical details are not copied.
 * ======================================================= */

export function useErrorReferenceClipboard(
  reference,
  {
    onCopy,

    onCopyError,
  } = {},
) {
  const mountedRef = useRef(false);

  const copyingRef = useRef(null);

  const [copying, setCopying] = useState(false);

  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  const releaseCopy = useCallback((requestToken) => {
    if (copyingRef.current !== requestToken) {
      return;
    }

    copyingRef.current = null;

    if (mountedRef.current) {
      setCopying(false);
    }
  }, []);

  const copy = useCallback(async () => {
    const safeReference = sanitizeErrorReference(reference);

    if (!safeReference || copyingRef.current !== null || !mountedRef.current) {
      return false;
    }

    const requestToken = {};

    copyingRef.current = requestToken;

    setCopying(true);

    setFeedback(null);

    try {
      if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
        throw new Error("Clipboard access unavailable.");
      }

      await navigator.clipboard.writeText(safeReference);

      if (mountedRef.current) {
        setFeedback({
          reference: safeReference,
          type: "success",
          message: "Error reference copied.",
        });

        try {
          await onCopy?.(safeReference);
        } catch {
          // Clipboard operation already succeeded.
        }
      }

      return true;
    } catch (error) {
      if (mountedRef.current) {
        setFeedback({
          reference: safeReference,
          type: "error",
          message: "Unable to copy the reference. Select and copy it manually.",
        });

        try {
          await onCopyError?.(error);
        } catch {
          // Prevent unhandled reporting failures.
        }
      }

      return false;
    } finally {
      releaseCopy(requestToken);
    }
  }, [reference, onCopy, onCopyError, releaseCopy]);

  return {
    copying,

    feedback: feedback?.reference === reference ? feedback : null,

    copy,
  };
}

/* =========================================================
 * 18. Loading indicator
 * ======================================================= */

export const ErrorStateLoadingIndicator = memo(
  function ErrorStateLoadingIndicator({
    label = "Processing...",

    reducedMotion = false,

    styles,
  }) {
    return (
      <Box
        role="status"
        data-testid={ERROR_STATE_TEST_IDS.loading}
        sx={styles.loading}
      >
        {reducedMotion ? (
          <Box component="span" aria-hidden="true">
            …
          </Box>
        ) : (
          <CircularProgress size={18} thickness={4} aria-hidden="true" />
        )}

        <Typography component="span" variant="caption">
          {label}
        </Typography>
      </Box>
    );
  },
);

/* =========================================================
 * 19. Error icon
 * ======================================================= */

export const ErrorStateIcon = memo(function ErrorStateIcon({
  icon,

  styles,

  sx,
}) {
  const content = renderIcon(icon);

  if (!content) {
    return null;
  }

  return (
    <Box
      aria-hidden="true"
      data-testid={ERROR_STATE_TEST_IDS.icon}
      sx={mergeErrorStateSx(styles.icon, sx)}
    >
      {content}
    </Box>
  );
});

/* =========================================================
 * 20. Error metadata
 * ======================================================= */

export const ErrorStateMetadata = memo(function ErrorStateMetadata({
  errorCode,

  errorReference,

  status,

  severity = "error",

  showErrorCode = true,

  showReference = true,

  showHttpStatus = false,

  styles,
}) {
  const code = sanitizeErrorCode(errorCode);

  const reference = sanitizeErrorReference(errorReference);

  const httpStatus = normalizeHttpStatus(status);

  if (
    !(showErrorCode && code) &&
    !(showReference && reference) &&
    !(showHttpStatus && httpStatus)
  ) {
    return null;
  }

  return (
    <Box sx={styles.metadata}>
      {showErrorCode && code && (
        <Chip
          size="small"
          variant="outlined"
          color={severity}
          label={`Code: ${code}`}
          data-testid={ERROR_STATE_TEST_IDS.code}
          sx={styles.code}
        />
      )}

      {showHttpStatus && httpStatus && (
        <Chip
          size="small"
          variant="outlined"
          label={`HTTP ${httpStatus}`}
          sx={styles.code}
        />
      )}

      {showReference && reference && (
        <Typography
          component="span"
          variant="caption"
          data-testid={ERROR_STATE_TEST_IDS.reference}
          sx={styles.reference}
        >
          Reference: {reference}
        </Typography>
      )}
    </Box>
  );
});

/* =========================================================
 * 21. Recovery action button
 * ======================================================= */

export const ErrorStateActionButton = memo(function ErrorStateActionButton({
  action,

  controller,

  disabled = false,

  loading = false,

  reducedMotion = false,

  direction = "ltr",

  onNavigate,

  styles,
}) {
  const inRouter = useInRouterContext();

  const pending = action.loading || controller.pendingActionId === action.id;

  const nativeNavigation = Boolean(
    action.path &&
    !action.onClick &&
    typeof onNavigate !== "function" &&
    inRouter,
  );

  const missingRouter = Boolean(
    action.path &&
    !action.onClick &&
    typeof onNavigate !== "function" &&
    !inRouter,
  );

  const blocked =
    disabled ||
    loading ||
    action.disabled ||
    controller.pending ||
    pending ||
    missingRouter;

  const icon =
    action.type === ERROR_STATE_ACTION_TYPES.BACK &&
    action.startIcon === ArrowBackRounded &&
    direction === "rtl"
      ? ArrowForwardRounded
      : action.startIcon;

  const startIcon = pending ? (
    reducedMotion ? (
      <Box component="span" aria-hidden="true">
        …
      </Box>
    ) : (
      <CircularProgress size={16} color="inherit" aria-hidden="true" />
    )
  ) : (
    renderIcon(icon)
  );

  const testIds = {
    retry: ERROR_STATE_TEST_IDS.retry,

    refresh: ERROR_STATE_TEST_IDS.refresh,

    back: ERROR_STATE_TEST_IDS.back,

    dashboard: ERROR_STATE_TEST_IDS.dashboard,
  };

  const navigationProps =
    nativeNavigation && !blocked
      ? {
          component: RouterLink,

          to: action.path,
        }
      : {
          type: "button",

          onClick: (event) => {
            void controller.execute(action, event);
          },
        };

  return (
    <Button
      {...navigationProps}
      variant={action.variant}
      color={action.color}
      disabled={blocked}
      disableElevation
      disableRipple={reducedMotion}
      fullWidth={action.fullWidth}
      startIcon={startIcon}
      endIcon={renderIcon(action.endIcon)}
      aria-label={pending ? action.loadingLabel : action.ariaLabel}
      aria-busy={pending || undefined}
      title={
        missingRouter
          ? "Navigation requires a router."
          : blocked
            ? action.disabledReason || undefined
            : undefined
      }
      data-testid={testIds[action.type] ?? "error-state-action"}
      data-action-id={action.id}
      sx={mergeErrorStateSx(styles.actionButton, action.sx)}
    >
      {pending ? action.loadingLabel : action.label}
    </Button>
  );
});

/* =========================================================
 * 22. Recovery actions container
 * ======================================================= */

export const ErrorStateActions = memo(function ErrorStateActions({
  primaryAction,

  secondaryActions = [],

  actionSlot,

  beforeActions,

  afterActions,

  controller,

  disabled,

  loading,

  reducedMotion,

  direction,

  onNavigate,

  styles,

  sx,
}) {
  const actions = [primaryAction, ...secondaryActions].filter(Boolean);

  if (
    !actions.length &&
    !hasContent(actionSlot) &&
    !hasContent(beforeActions) &&
    !hasContent(afterActions)
  ) {
    return null;
  }

  return (
    <Box
      role="group"
      aria-label="Recovery actions"
      data-testid={ERROR_STATE_TEST_IDS.actions}
      sx={mergeErrorStateSx(styles.actions, sx)}
    >
      {beforeActions}

      {hasContent(actionSlot)
        ? actionSlot
        : actions.map((action) => (
            <ErrorStateActionButton
              key={action.id}
              action={action}
              controller={controller}
              disabled={disabled}
              loading={loading}
              reducedMotion={reducedMotion}
              direction={direction}
              onNavigate={onNavigate}
              styles={styles}
            />
          ))}

      {afterActions}
    </Box>
  );
});

/* =========================================================
 * 23. Technical details expansion controller
 * ======================================================= */

export function useErrorStateDetails({
  expanded,

  defaultExpanded = false,

  onExpandedChange,
} = {}) {
  const controlled = typeof expanded === "boolean";

  const [internalExpanded, setInternalExpanded] = useState(
    Boolean(defaultExpanded),
  );

  const resolvedExpanded = controlled ? expanded : internalExpanded;

  const toggle = useCallback(() => {
    const nextExpanded = !resolvedExpanded;

    const allowed = onExpandedChange?.(nextExpanded);

    if (allowed === false) {
      return;
    }

    if (!controlled) {
      setInternalExpanded(nextExpanded);
    }
  }, [resolvedExpanded, controlled, onExpandedChange]);

  return {
    expanded: resolvedExpanded,

    toggle,
  };
}

/* =========================================================
 * 24. Expandable technical details
 * ======================================================= */

export const ErrorStateTechnicalDetails = memo(
  function ErrorStateTechnicalDetails({
    id,

    details = [],

    expanded,

    defaultExpanded = false,

    onExpandedChange,

    reducedMotion = false,

    title = "Technical details",

    styles,

    sx,
  }) {
    const generatedId = useId();

    const detailsId = id ?? `error-state-details-${generatedId}`;

    const toggleId = `${detailsId}-toggle`;

    const controller = useErrorStateDetails({
      expanded,

      defaultExpanded,

      onExpandedChange,
    });

    if (!details.length) {
      return null;
    }

    return (
      <Box sx={mergeErrorStateSx(styles.details, sx)}>
        <Button
          id={toggleId}
          type="button"
          fullWidth
          color="inherit"
          disableRipple={reducedMotion}
          onClick={controller.toggle}
          aria-expanded={controller.expanded}
          aria-controls={detailsId}
          endIcon={
            controller.expanded ? <ExpandLessRounded /> : <ExpandMoreRounded />
          }
          data-testid={ERROR_STATE_TEST_IDS.detailsToggle}
          sx={styles.detailsToggle}
        >
          {title}
        </Button>

        <Collapse in={controller.expanded} timeout={reducedMotion ? 0 : 180}>
          <Box
            id={detailsId}
            role="region"
            aria-labelledby={toggleId}
            aria-hidden={!controller.expanded}
            data-testid={ERROR_STATE_TEST_IDS.details}
          >
            <Divider />

            <Box component="dl" sx={styles.detailsList}>
              {details.map((field) => (
                <Box
                  key={field.key}
                  sx={{
                    display: "contents",
                  }}
                >
                  <Typography
                    component="dt"
                    variant="caption"
                    sx={styles.detailsLabel}
                  >
                    {field.label}
                  </Typography>

                  <Typography
                    component="dd"
                    variant="caption"
                    sx={styles.detailsValue}
                  >
                    {field.value}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>
        </Collapse>
      </Box>
    );
  },
);

/* =========================================================
 * 25. Copy error reference component
 * ======================================================= */

export const ErrorStateCopyReference = memo(function ErrorStateCopyReference({
  reference,

  disabled = false,

  reducedMotion = false,

  onCopy,

  onCopyError,

  styles,
}) {
  const safeReference = sanitizeErrorReference(reference);

  const clipboard = useErrorReferenceClipboard(safeReference, {
    onCopy,
    onCopyError,
  });

  if (!safeReference) {
    return null;
  }

  const copied = clipboard.feedback?.type === "success";

  return (
    <Stack
      spacing={0.5}
      alignItems="center"
      sx={{
        minWidth: 0,
        maxWidth: "100%",
      }}
    >
      <Button
        type="button"
        size="small"
        variant="text"
        color={copied ? "success" : "inherit"}
        disabled={disabled || clipboard.copying}
        disableRipple={reducedMotion}
        startIcon={
          copied ? <CheckCircleOutlineRounded /> : <ContentCopyRounded />
        }
        onClick={() => {
          void clipboard.copy();
        }}
        data-testid={ERROR_STATE_TEST_IDS.copyReference}
        sx={styles.copyButton}
      >
        {clipboard.copying
          ? "Copying..."
          : copied
            ? "Copy reference again"
            : "Copy error reference"}
      </Button>

      <Typography
        role="status"
        variant="caption"
        color={
          clipboard.feedback?.type === "error" ? "error.main" : "text.secondary"
        }
        sx={{
          overflowWrap: "anywhere",
        }}
      >
        {clipboard.feedback?.message ?? ""}
      </Typography>
    </Stack>
  );
});

/* =========================================================
 * 26. Main ErrorState controller
 * ======================================================= */

export function useErrorStateController(options = {}) {
  const normalizedError = normalizeErrorStateError(options.error, options);

  const variant = normalizeErrorStateVariant(options.variant);

  const contextualActions = createErrorStateContextualActions({
    ...options,

    retryable: normalizedError.retryable,
  });

  const navigationOptions = {
    registeredPaths: options.registeredPaths ?? DEFAULT_REGISTERED_PATHS,

    enforceRegisteredRoutes: options.enforceRegisteredRoutes !== false,
  };

  const primaryAction =
    options.primaryAction === false
      ? null
      : normalizeErrorStateAction(
          options.primaryAction ?? contextualActions[0],
          {
            ...navigationOptions,

            primary: true,
          },
        );

  const hasExplicitSecondaryActions =
    options.secondaryAction !== undefined ||
    options.secondaryActions !== undefined ||
    options.actions !== undefined;

  const rawSecondaryActions = hasExplicitSecondaryActions
    ? [
        options.secondaryAction,

        ...(Array.isArray(options.secondaryActions)
          ? options.secondaryActions
          : []),

        ...(Array.isArray(options.actions) ? options.actions : []),
      ].filter(Boolean)
    : contextualActions;

  const secondaryActions = normalizeErrorStateActions(
    rawSecondaryActions,
    navigationOptions,
  ).filter((action) => action.id !== primaryAction?.id);

  const actionController = useErrorStateActionController({
    disabled:
      options.disabled === true ||
      options.loading === true ||
      options.retrying === true,

    onNavigate: options.onNavigate,

    onActionStart: options.onActionStart,

    onActionComplete: options.onActionComplete,

    onActionError: options.onActionError,

    errorMessage: options.actionErrorMessage,
  });

  const technicalDetails = sanitizeErrorTechnicalDetails(
    {
      ...(isRecord(options.technicalDetails) ? options.technicalDetails : {}),

      code: normalizedError.code,

      reference: normalizedError.reference,

      status: normalizedError.status,

      category: normalizedError.type,

      retryable: normalizedError.retryable,

      attempt: actionController.attemptCount,
    },
    {
      maximumFields: options.maximumTechnicalFields,
    },
  );

  return {
    ...normalizedError,

    variant,

    primaryAction,

    secondaryActions,

    technicalDetails,

    actionController,

    disabled: options.disabled === true,

    loading: options.loading === true,

    retrying: options.retrying === true,

    busy:
      options.loading === true ||
      options.retrying === true ||
      actionController.pending,
  };
}

/* =========================================================
 * 27. Main ErrorState component
 * ======================================================= */

const ErrorState = memo(
  forwardRef(function ErrorState(
    {
      id,

      error,

      type,

      variant = ERROR_STATE_DEFAULTS.variant,

      severity,

      status,

      errorCode,

      errorReference,

      title,

      subtitle,

      description,

      titleComponent = ERROR_STATE_DEFAULTS.titleComponent,

      icon,

      align = ERROR_STATE_DEFAULTS.align,

      retryable,

      onRetry,

      onRefresh,

      onBack,

      onDashboard,

      onHelp,

      onNavigate,

      onActionStart,

      onActionComplete,

      onActionError,

      onCopyReference,

      onCopyReferenceError,

      backPath,

      helpPath,

      dashboardPath = ERROR_STATE_DEFAULTS.dashboardPath,

      showDashboardAction = false,

      registeredPaths = DEFAULT_REGISTERED_PATHS,

      enforceRegisteredRoutes = ERROR_STATE_DEFAULTS.enforceRegisteredRoutes,

      primaryAction,

      secondaryAction,

      secondaryActions,

      actions,

      retryLabel = ERROR_STATE_DEFAULTS.retryLabel,

      retryingLabel = ERROR_STATE_DEFAULTS.retryingLabel,

      actionErrorMessage = ERROR_STATE_DEFAULTS.actionErrorMessage,

      loading = ERROR_STATE_DEFAULTS.loading,

      loadingLabel = "Loading...",

      retrying = ERROR_STATE_DEFAULTS.retrying,

      disabled = ERROR_STATE_DEFAULTS.disabled,

      animate = ERROR_STATE_DEFAULTS.animate,

      fullWidth = ERROR_STATE_DEFAULTS.fullWidth,

      reducedMotion = false,

      showIcon = ERROR_STATE_DEFAULTS.showIcon,

      showErrorCode = ERROR_STATE_DEFAULTS.showErrorCode,

      showReference = ERROR_STATE_DEFAULTS.showReference,

      showHttpStatus = false,

      showActions = ERROR_STATE_DEFAULTS.showActions,

      showTechnicalDetails = ERROR_STATE_DEFAULTS.showTechnicalDetails,

      technicalDetails,

      technicalDetailsTitle = "Technical details",

      maximumTechnicalFields = ERROR_STATE_DEFAULTS.maximumTechnicalFields,

      detailsExpanded,

      defaultDetailsExpanded = ERROR_STATE_DEFAULTS.defaultDetailsExpanded,

      onDetailsExpandedChange,

      allowCopyReference = ERROR_STATE_DEFAULTS.allowCopyReference,

      announce = true,

      announcementMode = "polite",

      ariaLabel,

      minimumHeight,

      maximumContentWidth,

      iconSize,

      dimensions,

      iconSlot,

      titleSlot,

      subtitleSlot,

      descriptionSlot,

      contentSlot,

      actionSlot,

      beforeActions,

      afterActions,

      loadingSlot,

      footerSlot,

      children,

      iconSx,

      titleSx,

      subtitleSx,

      descriptionSx,

      contentSx,

      actionsSx,

      detailsSx,

      sx,
    },
    ref,
  ) {
    const theme = useTheme();

    const generatedId = useId();

    const rootId = id ?? `jewelcad-error-state-${generatedId}`;

    const titleId = `${rootId}-title`;

    const subtitleId = `${rootId}-subtitle`;

    const descriptionId = `${rootId}-description`;

    const systemReducedMotion = useMediaQuery(
      "(prefers-reduced-motion: reduce)",
      {
        noSsr: true,
      },
    );

    const controller = useErrorStateController({
      error,

      type,

      variant,

      severity,

      status,

      errorCode,

      errorReference,

      title,

      subtitle,

      description,

      icon,

      retryable,

      onRetry,

      onRefresh,

      onBack,

      onDashboard,

      onHelp,

      onNavigate,

      onActionStart,

      onActionComplete,

      onActionError,

      backPath,

      helpPath,

      dashboardPath,

      showDashboardAction,

      registeredPaths,

      enforceRegisteredRoutes,

      primaryAction,

      secondaryAction,

      secondaryActions,

      actions,

      retryLabel,

      retryingLabel,

      actionErrorMessage,

      loading,

      retrying,

      disabled,

      technicalDetails,

      maximumTechnicalFields,
    });

    const tokens = resolveErrorStateThemeTokens(theme, {
      severity: controller.severity,

      reducedMotion: reducedMotion || systemReducedMotion,
    });

    const resolvedDimensions = {
      minimumTouchTarget: tokens.minimumTouchTarget,

      ...dimensions,

      ...(minimumHeight !== undefined ? { minimumHeight } : {}),

      ...(maximumContentWidth !== undefined ? { maximumContentWidth } : {}),

      ...(iconSize !== undefined ? { iconSize } : {}),
    };

    const componentDimensions = resolveErrorStateDimensions(
      controller.variant,
      resolvedDimensions,
    );

    const styles = createErrorStateStyles(theme, {
      variant: controller.variant,

      severity: controller.severity,

      align,

      fullWidth,

      animate,

      reducedMotion: tokens.reducedMotion,

      dimensions: resolvedDimensions,
    });

    const resolvedTitle = titleSlot ?? controller.title;

    const resolvedSubtitle = subtitleSlot ?? controller.subtitle;

    const resolvedDescription = descriptionSlot ?? controller.description;

    const hasTitle = hasContent(resolvedTitle);

    const hasSubtitle = hasContent(resolvedSubtitle);

    const hasDescription = hasContent(resolvedDescription);

    const describedBy = [
      hasSubtitle ? subtitleId : null,

      hasDescription ? descriptionId : null,
    ]
      .filter(Boolean)
      .join(" ");

    const elevated = controller.variant === ERROR_STATE_VARIANTS.ELEVATED;

    const RootComponent = elevated ? Paper : Box;

    const rootProps = elevated ? { elevation: 0 } : {};

    const announcement = [
      typeof resolvedTitle === "string" ? resolvedTitle : "",

      typeof resolvedDescription === "string" ? resolvedDescription : "",
    ]
      .filter(Boolean)
      .join(". ");

    const loadingActive = controller.loading || controller.retrying;

    return (
      <RootComponent
        {...rootProps}
        ref={ref}
        id={rootId}
        component="section"
        aria-label={ariaLabel ?? (hasTitle ? undefined : "Error state")}
        aria-labelledby={!ariaLabel && hasTitle ? titleId : undefined}
        aria-describedby={describedBy || undefined}
        aria-busy={controller.busy || undefined}
        data-testid={ERROR_STATE_TEST_IDS.root}
        data-error-type={controller.type}
        data-severity={controller.severity}
        data-variant={controller.variant}
        data-theme={tokens.mode}
        sx={mergeErrorStateSx(styles.root, sx)}
      >
        {showIcon &&
          (iconSlot ?? (
            <ErrorStateIcon
              icon={controller.icon}
              styles={styles}
              sx={iconSx}
            />
          ))}

        <Box
          data-testid={ERROR_STATE_TEST_IDS.content}
          sx={mergeErrorStateSx(styles.content, contentSx)}
        >
          {hasTitle && (
            <Typography
              id={titleId}
              component={normalizeErrorStateTitleComponent(titleComponent)}
              variant={componentDimensions.titleVariant}
              data-testid={ERROR_STATE_TEST_IDS.title}
              sx={mergeErrorStateSx(styles.title, titleSx)}
            >
              {resolvedTitle}
            </Typography>
          )}

          {hasSubtitle && (
            <Typography
              id={subtitleId}
              component="div"
              variant="body2"
              data-testid={ERROR_STATE_TEST_IDS.subtitle}
              sx={mergeErrorStateSx(styles.subtitle, subtitleSx)}
            >
              {resolvedSubtitle}
            </Typography>
          )}

          {hasDescription && (
            <Typography
              id={descriptionId}
              component="div"
              variant={componentDimensions.descriptionVariant}
              data-testid={ERROR_STATE_TEST_IDS.description}
              sx={mergeErrorStateSx(styles.description, descriptionSx)}
            >
              {resolvedDescription}
            </Typography>
          )}

          <ErrorStateMetadata
            errorCode={controller.code}
            errorReference={controller.reference}
            status={controller.status}
            severity={controller.severity}
            showErrorCode={showErrorCode}
            showReference={showReference}
            showHttpStatus={showHttpStatus}
            styles={styles}
          />

          {(hasContent(contentSlot) || hasContent(children)) && (
            <Box sx={styles.customContent}>
              {contentSlot}

              {children}
            </Box>
          )}

          {loadingActive &&
            (loadingSlot ?? (
              <ErrorStateLoadingIndicator
                label={controller.retrying ? retryingLabel : loadingLabel}
                reducedMotion={tokens.reducedMotion}
                styles={styles}
              />
            ))}
        </Box>

        {showActions && (
          <ErrorStateActions
            primaryAction={controller.primaryAction}
            secondaryActions={controller.secondaryActions}
            actionSlot={actionSlot}
            beforeActions={beforeActions}
            afterActions={afterActions}
            controller={controller.actionController}
            disabled={controller.disabled}
            loading={loadingActive}
            reducedMotion={tokens.reducedMotion}
            direction={tokens.direction}
            onNavigate={onNavigate}
            styles={styles}
            sx={actionsSx}
          />
        )}

        {controller.actionController.error && (
          <Alert
            severity="error"
            variant="outlined"
            role="alert"
            data-testid={ERROR_STATE_TEST_IDS.actionError}
            sx={styles.actionError}
          >
            {controller.actionController.error}
          </Alert>
        )}

        {showTechnicalDetails && (
          <ErrorStateTechnicalDetails
            id={`${rootId}-details`}
            details={controller.technicalDetails}
            title={technicalDetailsTitle}
            expanded={detailsExpanded}
            defaultExpanded={defaultDetailsExpanded}
            onExpandedChange={onDetailsExpandedChange}
            reducedMotion={tokens.reducedMotion}
            styles={styles}
            sx={detailsSx}
          />
        )}

        {allowCopyReference && showReference && controller.reference && (
          <ErrorStateCopyReference
            reference={controller.reference}
            disabled={controller.disabled}
            reducedMotion={tokens.reducedMotion}
            onCopy={onCopyReference}
            onCopyError={onCopyReferenceError}
            styles={styles}
          />
        )}

        {hasContent(footerSlot) && (
          <Box sx={styles.customContent}>{footerSlot}</Box>
        )}

        {announce && (
          <Box
            role={announcementMode === "assertive" ? "alert" : "status"}
            aria-live={
              announcementMode === "assertive" ? "assertive" : "polite"
            }
            aria-atomic="true"
            sx={styles.visuallyHidden}
          >
            {announcement}
          </Box>
        )}

        <Box
          role="status"
          aria-live="polite"
          aria-atomic="true"
          sx={styles.visuallyHidden}
        >
          {controller.actionController.pending
            ? "Recovery action in progress."
            : ""}
        </Box>
      </RootComponent>
    );
  }),
);

ErrorState.displayName = "ErrorState";

/* =========================================================
 * 28. Visual variant factory
 * ======================================================= */

function createErrorStateVariant(displayName, variant, defaults = {}) {
  const Component = memo(
    forwardRef(function ErrorStateVariant(props, ref) {
      return (
        <ErrorState {...defaults} {...props} ref={ref} variant={variant} />
      );
    }),
  );

  Component.displayName = displayName;

  return Component;
}

/* =========================================================
 * 29. Visual variants
 * ======================================================= */

export const StandardErrorState = createErrorStateVariant(
  "StandardErrorState",
  ERROR_STATE_VARIANTS.STANDARD,
);

export const CompactErrorState = createErrorStateVariant(
  "CompactErrorState",
  ERROR_STATE_VARIANTS.COMPACT,
  {
    animate: false,
  },
);

export const OutlinedErrorState = createErrorStateVariant(
  "OutlinedErrorState",
  ERROR_STATE_VARIANTS.OUTLINED,
);

export const ElevatedErrorState = createErrorStateVariant(
  "ElevatedErrorState",
  ERROR_STATE_VARIANTS.ELEVATED,
);

export const WorkspaceErrorState = createErrorStateVariant(
  "WorkspaceErrorState",
  ERROR_STATE_VARIANTS.WORKSPACE,
  {
    animate: false,
  },
);

/* =========================================================
 * 30. Contextual preset factory
 * ======================================================= */

function createTypedErrorState(displayName, type, defaults = {}) {
  const Component = memo(
    forwardRef(function TypedErrorState(props, ref) {
      return <ErrorState {...defaults} {...props} ref={ref} type={type} />;
    }),
  );

  Component.displayName = displayName;

  return Component;
}

/* =========================================================
 * 31. Application error presets
 * ======================================================= */

export const ApiErrorState = createTypedErrorState(
  "ApiErrorState",
  ERROR_STATE_TYPES.API,
);

export const NetworkErrorState = createTypedErrorState(
  "NetworkErrorState",
  ERROR_STATE_TYPES.NETWORK,
);

export const ServerErrorState = createTypedErrorState(
  "ServerErrorState",
  ERROR_STATE_TYPES.SERVER,
);

export const ValidationErrorState = createTypedErrorState(
  "ValidationErrorState",
  ERROR_STATE_TYPES.VALIDATION,
  {
    animate: false,
  },
);

export const PermissionErrorState = createTypedErrorState(
  "PermissionErrorState",
  ERROR_STATE_TYPES.PERMISSION,
  {
    animate: false,

    showDashboardAction: true,
  },
);

export const AuthenticationErrorState = createTypedErrorState(
  "AuthenticationErrorState",
  ERROR_STATE_TYPES.AUTHENTICATION,
  {
    animate: false,
  },
);

export const NotFoundErrorState = createTypedErrorState(
  "NotFoundErrorState",
  ERROR_STATE_TYPES.NOT_FOUND,
  {
    showDashboardAction: true,
  },
);

export const TimeoutErrorState = createTypedErrorState(
  "TimeoutErrorState",
  ERROR_STATE_TYPES.TIMEOUT,
);

export const RateLimitErrorState = createTypedErrorState(
  "RateLimitErrorState",
  ERROR_STATE_TYPES.RATE_LIMIT,
  {
    animate: false,
  },
);

export const ServiceUnavailableErrorState = createTypedErrorState(
  "ServiceUnavailableErrorState",
  ERROR_STATE_TYPES.SERVICE_UNAVAILABLE,
);

export const ApplicationErrorState = createTypedErrorState(
  "ApplicationErrorState",
  ERROR_STATE_TYPES.APPLICATION,
  {
    showDashboardAction: true,
  },
);

/* =========================================================
 * 32. CAD-specific error presets
 * ======================================================= */

export const CadKernelErrorState = createTypedErrorState(
  "CadKernelErrorState",
  ERROR_STATE_TYPES.CAD_KERNEL,
  {
    variant: ERROR_STATE_VARIANTS.WORKSPACE,

    animate: false,
  },
);

export const GeometryWorkerErrorState = createTypedErrorState(
  "GeometryWorkerErrorState",
  ERROR_STATE_TYPES.GEOMETRY_WORKER,
  {
    variant: ERROR_STATE_VARIANTS.WORKSPACE,

    animate: false,
  },
);

export const ModelLoadingErrorState = createTypedErrorState(
  "ModelLoadingErrorState",
  ERROR_STATE_TYPES.MODEL_LOADING,
  {
    variant: ERROR_STATE_VARIANTS.WORKSPACE,

    animate: false,
  },
);

export const GeometryValidationErrorState = createTypedErrorState(
  "GeometryValidationErrorState",
  ERROR_STATE_TYPES.GEOMETRY_VALIDATION,
  {
    variant: ERROR_STATE_VARIANTS.WORKSPACE,

    animate: false,
  },
);

export const CadImportErrorState = createTypedErrorState(
  "CadImportErrorState",
  ERROR_STATE_TYPES.IMPORT,
  {
    animate: false,
  },
);

export const CadExportErrorState = createTypedErrorState(
  "CadExportErrorState",
  ERROR_STATE_TYPES.EXPORT,
  {
    animate: false,
  },
);

export const StorageErrorState = createTypedErrorState(
  "StorageErrorState",
  ERROR_STATE_TYPES.STORAGE,
);

/* =========================================================
 * 33. ErrorBoundary-compatible fallback
 *
 * Supports a consuming ErrorBoundary that supplies
 * error, resetErrorBoundary or onReset.
 *
 * The existing ErrorBoundary is not modified.
 * ======================================================= */

export const ErrorBoundaryFallback = memo(
  forwardRef(function ErrorBoundaryFallback(
    {
      error,

      resetErrorBoundary,

      onReset,

      onRetry,

      ...props
    },
    ref,
  ) {
    const retryHandler =
      onRetry ??
      (typeof resetErrorBoundary === "function"
        ? () => resetErrorBoundary()
        : typeof onReset === "function"
          ? () => onReset()
          : undefined);

    return (
      <ApplicationErrorState
        announce
        announcementMode="assertive"
        {...props}
        ref={ref}
        error={error}
        onRetry={retryHandler}
      />
    );
  }),
);

/* =========================================================
 * 34. Dashboard and module-specific error components
 * ======================================================= */

export const DashboardErrorState = memo(
  forwardRef(function DashboardErrorState(props, ref) {
    return (
      <ApiErrorState
        title="Unable to load dashboard"
        description="Dashboard information could not be retrieved. Please try again."
        {...props}
        ref={ref}
      />
    );
  }),
);

export const ProjectManagementErrorState = memo(
  forwardRef(function ProjectManagementErrorState(props, ref) {
    return (
      <ApiErrorState
        title="Unable to load projects"
        description="Your project information could not be retrieved."
        {...props}
        ref={ref}
      />
    );
  }),
);

export const GemstoneLibraryErrorState = memo(
  forwardRef(function GemstoneLibraryErrorState(props, ref) {
    return (
      <ApiErrorState
        title="Unable to load gemstones"
        description="The gemstone library could not be loaded."
        {...props}
        ref={ref}
      />
    );
  }),
);

export const CadWorkspaceErrorState = memo(
  forwardRef(function CadWorkspaceErrorState(props, ref) {
    return (
      <WorkspaceErrorState
        type={ERROR_STATE_TYPES.APPLICATION}
        title="Workspace unavailable"
        description="The CAD workspace encountered a problem. Retry the operation or return to the dashboard."
        showDashboardAction
        {...props}
        ref={ref}
      />
    );
  }),
);

/* =========================================================
 * 35. Configuration validation
 * ======================================================= */

export function validateErrorStateConfiguration(configuration = {}) {
  const errors = [];

  const warnings = [];

  if (!isRecord(configuration)) {
    return {
      valid: false,

      errors: ["ErrorState configuration must be an object."],

      warnings: [],
    };
  }

  const enumRules = [
    {
      key: "type",

      values: Object.values(ERROR_STATE_TYPES),
    },

    {
      key: "variant",

      values: Object.values(ERROR_STATE_VARIANTS),
    },

    {
      key: "severity",

      values: Object.values(ERROR_STATE_SEVERITIES),
    },

    {
      key: "align",

      values: ["start", "center", "end"],
    },

    {
      key: "announcementMode",

      values: ["polite", "assertive"],
    },
  ];

  for (const rule of enumRules) {
    if (
      configuration[rule.key] !== undefined &&
      !rule.values.includes(configuration[rule.key])
    ) {
      errors.push(`Invalid ${rule.key}.`);
    }
  }

  const booleanProperties = [
    "retryable",
    "loading",
    "retrying",
    "disabled",
    "animate",
    "fullWidth",
    "reducedMotion",
    "showIcon",
    "showErrorCode",
    "showReference",
    "showHttpStatus",
    "showActions",
    "showDashboardAction",
    "showTechnicalDetails",
    "detailsExpanded",
    "defaultDetailsExpanded",
    "allowCopyReference",
    "enforceRegisteredRoutes",
    "announce",
  ];

  for (const key of booleanProperties) {
    if (
      configuration[key] !== undefined &&
      typeof configuration[key] !== "boolean"
    ) {
      errors.push(`${key} must be a boolean.`);
    }
  }

  const callbackProperties = [
    "onRetry",
    "onRefresh",
    "onBack",
    "onDashboard",
    "onHelp",
    "onNavigate",
    "onActionStart",
    "onActionComplete",
    "onActionError",
    "onCopyReference",
    "onCopyReferenceError",
    "onDetailsExpandedChange",
  ];

  for (const key of callbackProperties) {
    if (
      configuration[key] !== undefined &&
      configuration[key] !== null &&
      typeof configuration[key] !== "function"
    ) {
      errors.push(`${key} must be a function.`);
    }
  }

  if (
    configuration.errorCode !== undefined &&
    configuration.errorCode !== null &&
    !sanitizeErrorCode(configuration.errorCode)
  ) {
    warnings.push("The supplied error code will not be displayed.");
  }

  if (
    configuration.errorReference !== undefined &&
    configuration.errorReference !== null &&
    !sanitizeErrorReference(configuration.errorReference)
  ) {
    warnings.push("The supplied error reference will not be displayed.");
  }

  if (
    configuration.allowCopyReference &&
    !sanitizeErrorReference(configuration.errorReference)
  ) {
    warnings.push(
      "Copy reference requires a valid public-safe error reference.",
    );
  }

  if (
    configuration.technicalDetails !== undefined &&
    !isRecord(configuration.technicalDetails)
  ) {
    errors.push("technicalDetails must be an object.");
  }

  if (configuration.enforceRegisteredRoutes === false) {
    warnings.push("Registered route enforcement is disabled.");
  }

  if (
    configuration.detailsExpanded !== undefined &&
    typeof configuration.onDetailsExpandedChange !== "function"
  ) {
    warnings.push(
      "Controlled technical details require onDetailsExpandedChange.",
    );
  }

  for (const key of ["secondaryActions", "actions"]) {
    if (
      configuration[key] !== undefined &&
      !Array.isArray(configuration[key])
    ) {
      errors.push(`${key} must be an array.`);
    }
  }

  const configuredActions = [
    configuration.primaryAction,

    configuration.secondaryAction,

    ...(Array.isArray(configuration.secondaryActions)
      ? configuration.secondaryActions
      : []),

    ...(Array.isArray(configuration.actions) ? configuration.actions : []),
  ].filter(Boolean);

  const actionIds = new Set();

  for (const action of configuredActions) {
    const normalized = normalizeErrorStateAction(action, configuration);

    if (!normalized) {
      errors.push("Invalid recovery action configuration.");

      continue;
    }

    if (actionIds.has(normalized.id)) {
      warnings.push(`Duplicate action ID: ${normalized.id}.`);
    }

    actionIds.add(normalized.id);

    if (normalized.disabled && normalized.disabledReason) {
      warnings.push(`${normalized.label}: ${normalized.disabledReason}`);
    }
  }

  if (configuration.actionSlot && configuredActions.length > 0) {
    warnings.push("actionSlot replaces standard recovery actions.");
  }

  return Object.freeze({
    valid: errors.length === 0,

    errors: Object.freeze(errors),

    warnings: Object.freeze(warnings),
  });
}

/* =========================================================
 * 36. Component diagnostics
 * ======================================================= */

export function getErrorStateDiagnostics() {
  return Object.freeze({
    component: "ErrorState",

    version: ERROR_STATE_VERSION,

    framework: "React JSX",

    designSystem: "Material UI",

    variants: Object.freeze(Object.values(ERROR_STATE_VARIANTS)),

    errorTypes: Object.freeze(Object.values(ERROR_STATE_TYPES)),

    severities: Object.freeze(Object.values(ERROR_STATE_SEVERITIES)),

    capabilities: Object.freeze({
      contextualErrorPresets: true,

      httpErrorClassification: true,

      customizableContent: true,

      customIcons: true,

      customErrorCodes: true,

      publicErrorReferences: true,

      asynchronousRetry: true,

      duplicateExecutionProtection: true,

      abortSignalSupport: true,

      retryAttemptTracking: true,

      manualRecoveryActions: true,

      automaticRetry: false,

      automaticPageReload: false,

      registeredRouteNavigation: true,

      nativeRouterLinks: true,

      customNavigationCallbacks: true,

      expandableTechnicalDetails: true,

      structuredTechnicalFieldAllowlist: true,

      rawErrorMessageRendering: false,

      rawStackTraceRendering: false,

      rawResponseRendering: false,

      clipboardReferenceCopy: true,

      centralizedTheme: true,

      lightTheme: true,

      darkTheme: true,

      systemTheme: true,

      rtlSupport: true,

      reducedMotion: true,

      forcedColorsStyles: true,

      keyboardAccessibility: true,

      liveRegionSupport: true,

      forwardedRef: true,

      additionalDependencies: false,
    }),

    verification: Object.freeze({
      sourceCodeDelivered: true,

      localImplementationVerified: false,

      runtimeVerified: false,

      integrationVerified: false,

      securityAudited: false,

      accessibilityCertified: false,

      browserCompatibilityVerified: false,

      automatedTestingDeferred: true,

      nativeCadRecoveryVerified: false,
    }),
  });
}

/* =========================================================
 * 37. Compatibility aliases
 * ======================================================= */

export const ErrorContent = ErrorState;

export const ErrorPanel = CompactErrorState;

export const ErrorCard = ElevatedErrorState;

export const APIErrorState = ApiErrorState;

export const OfflineErrorState = NetworkErrorState;

export const AccessDeniedErrorState = PermissionErrorState;

export const CadEngineErrorState = CadKernelErrorState;

export const GeometryProcessingErrorState = GeometryWorkerErrorState;

export const CadModelErrorState = ModelLoadingErrorState;

export const ImportErrorState = CadImportErrorState;

export const ExportErrorState = CadExportErrorState;

export const ErrorFallback = ErrorBoundaryFallback;

export const validateErrorState = validateErrorStateConfiguration;

/* =========================================================
 * 38. Centralized ErrorState service
 * ======================================================= */

export const errorStateService = Object.freeze({
  version: ERROR_STATE_VERSION,

  types: ERROR_STATE_TYPES,

  variants: ERROR_STATE_VARIANTS,

  severities: ERROR_STATE_SEVERITIES,

  actionTypes: ERROR_STATE_ACTION_TYPES,

  defaults: ERROR_STATE_DEFAULTS,

  presets: ERROR_STATE_PRESETS,

  actionPresets: ERROR_STATE_ACTION_PRESETS,

  technicalFields: ERROR_STATE_TECHNICAL_FIELDS,

  normalizeType: normalizeErrorStateType,

  normalizeVariant: normalizeErrorStateVariant,

  normalizeSeverity: normalizeErrorStateSeverity,

  normalizeAlignment: normalizeErrorStateAlignment,

  normalizeTitleComponent: normalizeErrorStateTitleComponent,

  normalizeHttpStatus,

  classifyHttpError,

  normalizeError: normalizeErrorStateError,

  sanitizeErrorCode,

  sanitizeErrorReference,

  sanitizeTechnicalField,

  sanitizeTechnicalDetails: sanitizeErrorTechnicalDetails,

  getPreset: getErrorStatePreset,

  normalizeAction: normalizeErrorStateAction,

  normalizeActions: normalizeErrorStateActions,

  createContextualActions: createErrorStateContextualActions,

  resolveNavigation: resolveErrorStateNavigation,

  resolveThemeTokens: resolveErrorStateThemeTokens,

  resolveDimensions: resolveErrorStateDimensions,

  createStyles: createErrorStateStyles,

  validateConfiguration: validateErrorStateConfiguration,

  getDiagnostics: getErrorStateDiagnostics,
});

/* =========================================================
 * 39. Default export
 * ======================================================= */

export default ErrorState;

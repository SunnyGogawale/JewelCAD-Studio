/**
 * JewelCAD Studio
 * Phase 2 — Centralized Notification System
 *
 * File: web/src/components/common/NotificationProvider.jsx
 *
 * React JSX + Material UI
 * No additional npm dependencies.
 */

import {
  createContext,
  forwardRef,
  isValidElement,
  memo,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  Alert,
  AlertTitle,
  Box,
  Button,
  CircularProgress,
  Fade,
  IconButton,
  Portal,
  Slide,
  Snackbar,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";

import {
  CheckCircleOutlineRounded,
  CloseRounded,
  ErrorOutlineRounded,
  InfoOutlined,
  WarningAmberRounded,
} from "@mui/icons-material";

import { alpha } from "@mui/material/styles";

/* =========================================================
 * 1. Constants
 * ======================================================= */

export const NOTIFICATION_VERSION = "1.0.0";

export const NOTIFICATION_TYPES = Object.freeze({
  SUCCESS: "success",
  ERROR: "error",
  WARNING: "warning",
  INFO: "info",
  LOADING: "loading",
});

export const NOTIFICATION_VARIANTS = Object.freeze({
  FILLED: "filled",
  OUTLINED: "outlined",
  STANDARD: "standard",
  SOFT: "soft",
});

export const NOTIFICATION_POSITIONS = Object.freeze({
  TOP_LEFT: "top-left",
  TOP_CENTER: "top-center",
  TOP_RIGHT: "top-right",
  BOTTOM_LEFT: "bottom-left",
  BOTTOM_CENTER: "bottom-center",
  BOTTOM_RIGHT: "bottom-right",
  TOP_START: "top-start",
  TOP_END: "top-end",
  BOTTOM_START: "bottom-start",
  BOTTOM_END: "bottom-end",
});

export const NOTIFICATION_CLOSE_REASONS = Object.freeze({
  TIMEOUT: "timeout",
  MANUAL: "manual",
  ESCAPE: "escapeKeyDown",
  CLICKAWAY: "clickaway",
  ACTION: "action",
  PROGRAMMATIC: "programmatic",
  CLEAR: "clear",
});

export const NOTIFICATION_DEFAULTS = Object.freeze({
  type: "info",
  variant: "soft",
  position: "bottom-end",
  mobilePosition: "bottom-center",

  maxVisible: 3,
  maxQueueSize: 100,

  preventDuplicates: true,
  duplicateWindowMs: 1500,

  autoHideDuration: 5000,
  minimumDuration: 1000,
  maximumDuration: 60000,

  closeOnClickaway: false,
  closeOnEscape: true,
  dismissible: true,

  pauseOnHover: true,
  pauseOnFocus: true,
  pauseOnWindowBlur: true,

  showIcon: true,
  showCloseButton: true,

  transitionDuration: 180,

  minimumTouchTarget: 44,
  maximumWidth: 420,
  minimumWidth: 280,

  desktopOffset: 24,
  mobileOffset: 12,
  gap: 12,

  safeErrorMessage: "Something went wrong. Please try again.",
});

export const NOTIFICATION_DURATIONS = Object.freeze({
  success: 4000,
  error: 7000,
  warning: 6000,
  info: 5000,
  loading: null,
});

export const NOTIFICATION_TEST_IDS = Object.freeze({
  viewport: "notification-viewport",
  notification: "notification-item",
  title: "notification-title",
  message: "notification-message",
  close: "notification-close",
  action: "notification-action",
  loading: "notification-loading",
  queue: "notification-queue",
});

export const NOTIFICATION_PRESETS = Object.freeze({
  CREATED: Object.freeze({
    type: "success",
    title: "Created successfully",
    message: "The record has been created.",
  }),

  UPDATED: Object.freeze({
    type: "success",
    title: "Changes saved",
    message: "Your changes have been saved successfully.",
  }),

  DELETED: Object.freeze({
    type: "success",
    title: "Deleted successfully",
    message: "The selected record has been deleted.",
  }),

  ARCHIVED: Object.freeze({
    type: "success",
    title: "Archived successfully",
    message: "The selected record has been archived.",
  }),

  RESTORED: Object.freeze({
    type: "success",
    title: "Restored successfully",
    message: "The selected record has been restored.",
  }),

  COPIED: Object.freeze({
    type: "success",
    message: "Copied to clipboard.",
  }),

  EXPORT_COMPLETED: Object.freeze({
    type: "success",
    title: "Export completed",
    message: "Your export is ready.",
  }),

  IMPORT_COMPLETED: Object.freeze({
    type: "success",
    title: "Import completed",
    message: "The records have been imported.",
  }),

  VALIDATION_FAILED: Object.freeze({
    type: "warning",
    title: "Validation required",
    message: "Review the highlighted fields and try again.",
  }),

  NETWORK_ERROR: Object.freeze({
    type: "error",
    title: "Connection unavailable",
    message: "Check your connection and try again.",
  }),

  SESSION_EXPIRED: Object.freeze({
    type: "warning",
    title: "Session expired",
    message: "Please sign in again to continue.",
  }),

  PERMISSION_DENIED: Object.freeze({
    type: "error",
    title: "Access restricted",
    message: "You do not have permission for this operation.",
  }),

  CAD_KERNEL_ERROR: Object.freeze({
    type: "error",
    title: "CAD operation failed",
    message: "The geometry operation could not be completed.",
  }),

  GEOMETRY_WORKER_ERROR: Object.freeze({
    type: "error",
    title: "Geometry processing failed",
    message: "The geometry worker could not complete the operation.",
  }),

  GEOMETRY_VALIDATION_FAILED: Object.freeze({
    type: "warning",
    title: "Geometry validation required",
    message: "Review the reported geometry issues before continuing.",
  }),

  WORKSPACE_SAVED: Object.freeze({
    type: "success",
    title: "Workspace saved",
    message: "Your workspace changes have been saved.",
  }),

  RECOVERY_SAVED: Object.freeze({
    type: "info",
    message: "A local recovery snapshot has been saved.",
  }),

  OPERATION_FAILED: Object.freeze({
    type: "error",
    title: "Operation failed",
    message: "The operation could not be completed. Please try again.",
  }),
});

/* =========================================================
 * 2. General utilities
 * ======================================================= */

const EMPTY_OBJECT = Object.freeze({});

let notificationSequence = 0;

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function clampInteger(value, fallback, minimum, maximum) {
  if (!Number.isSafeInteger(value)) {
    return fallback;
  }

  return Math.max(minimum, Math.min(maximum, value));
}

function normalizePublicText(value, fallback = "", maxLength = 500) {
  if (typeof value !== "string") {
    return fallback;
  }

  const text = value
    .replaceAll("\u0000", "")
    .trim()
    .slice(0, maxLength);

  return text || fallback;
}

function normalizeContent(value, fallback = "") {
  if (isValidElement(value)) {
    return value;
  }

  return normalizePublicText(value, fallback, 1000);
}

function renderNotificationIcon(icon, props = {}) {
  if (isValidElement(icon)) {
    return icon;
  }

  if (typeof icon === "function" || (isRecord(icon) && icon.$$typeof)) {
    const Icon = icon;

    return <Icon aria-hidden="true" {...props} />;
  }

  return null;
}

function mergeNotificationSx(...styles) {
  return styles
    .flat(Infinity)
    .filter((style) => typeof style === "function" || isRecord(style));
}

export function createNotificationId() {
  notificationSequence += 1;

  if (typeof globalThis.crypto?.randomUUID === "function") {
    return globalThis.crypto.randomUUID();
  }

  return ["jewelcad-notification", Date.now(), notificationSequence].join("-");
}

export function normalizeNotificationId(value) {
  if (typeof value === "string" && value.trim().length > 0) {
    return value.trim().slice(0, 150);
  }

  if (Number.isSafeInteger(value)) {
    return String(value);
  }

  return createNotificationId();
}

/* =========================================================
 * 3. Type and variant normalization
 * ======================================================= */

export function normalizeNotificationType(type) {
  return Object.values(NOTIFICATION_TYPES).includes(type)
    ? type
    : NOTIFICATION_DEFAULTS.type;
}

export function normalizeNotificationVariant(variant) {
  return Object.values(NOTIFICATION_VARIANTS).includes(variant)
    ? variant
    : NOTIFICATION_DEFAULTS.variant;
}

export function normalizeNotificationPosition(position) {
  return Object.values(NOTIFICATION_POSITIONS).includes(position)
    ? position
    : NOTIFICATION_DEFAULTS.position;
}

export function normalizeNotificationDuration(
  duration,
  type = "info",
  persistent = false,
) {
  if (persistent || type === "loading" || duration === null) {
    return null;
  }

  return clampInteger(
    duration,
    NOTIFICATION_DURATIONS[type] ?? NOTIFICATION_DEFAULTS.autoHideDuration,
    NOTIFICATION_DEFAULTS.minimumDuration,
    NOTIFICATION_DEFAULTS.maximumDuration,
  );
}

/* =========================================================
 * 4. Safe error handling
 *
 * Raw Error.message, stack traces, API response bodies,
 * credentials and request headers are not rendered.
 *
 * Explicit public messages supplied by callers must
 * already be suitable for display to end users.
 * ======================================================= */

export function resolveNotificationErrorMessage(
  error,
  fallback = NOTIFICATION_DEFAULTS.safeErrorMessage,
) {
  const safeFallback = normalizePublicText(
    fallback,
    NOTIFICATION_DEFAULTS.safeErrorMessage,
  );

  const status = error?.response?.status ?? error?.status ?? error?.statusCode;

  const code = error?.code;

  if (code === "ERR_NETWORK" || code === "NETWORK_ERROR") {
    return "Unable to connect. Check your connection and try again.";
  }

  if (
    code === "ECONNABORTED" ||
    code === "ETIMEDOUT" ||
    status === 408 ||
    status === 504
  ) {
    return "The request timed out. Please try again.";
  }

  switch (status) {
    case 400:
    case 422:
      return "Review the submitted information and try again.";

    case 401:
      return "Please sign in again to continue.";

    case 403:
      return "You do not have permission for this operation.";

    case 404:
      return "The requested record could not be found.";

    case 409:
      return "The record has changed or conflicts with existing data. Refresh and try again.";

    case 429:
      return "Too many requests. Please try again shortly.";

    case 503:
      return "The service is temporarily unavailable.";

    default:
      return safeFallback;
  }
}

export function isNotificationAbortError(error) {
  return (
    error?.name === "AbortError" ||
    error?.name === "CanceledError" ||
    error?.code === "ERR_CANCELED"
  );
}

/* =========================================================
 * 5. Notification action normalization
 * ======================================================= */

export function normalizeNotificationAction(action) {
  if (!isRecord(action) || typeof action.onClick !== "function") {
    return null;
  }

  return {
    label: normalizePublicText(action.label, "Action", 60),

    ariaLabel: normalizePublicText(
      action.ariaLabel,
      action.label || "Notification action",
      100,
    ),

    onClick: action.onClick,

    icon: action.icon,

    disabled: action.disabled === true,

    closeOnSuccess: action.closeOnSuccess !== false,

    variant: ["text", "outlined", "contained"].includes(action.variant)
      ? action.variant
      : "outlined",

    sx: action.sx,
  };
}

/* =========================================================
 * 6. Notification configuration
 * ======================================================= */

export function normalizeNotification(
  input,
  options = EMPTY_OBJECT,
  defaults = EMPTY_OBJECT,
) {
  const source = {
    ...defaults,

    ...(typeof input === "string"
      ? { message: input }
      : isRecord(input)
        ? input
        : {}),

    ...options,
  };

  const type = normalizeNotificationType(source.type ?? source.severity);

  const persistent = source.persistent === true || type === "loading";

  const title = normalizeContent(source.title);

  const message = normalizeContent(
    source.message,
    type === "loading" ? "Please wait..." : "",
  );

  const duration = normalizeNotificationDuration(
    source.autoHideDuration !== undefined
      ? source.autoHideDuration
      : source.duration,
    type,
    persistent,
  );

  return {
    id: normalizeNotificationId(source.id),

    type,
    severity: type === "loading" ? "info" : type,

    title,
    message,

    variant: normalizeNotificationVariant(source.variant),

    persistent,

    autoHideDuration: duration,

    dismissible: source.dismissible !== false,

    showIcon: source.showIcon !== false,

    showCloseButton: source.showCloseButton !== false,

    closeOnClickaway: source.closeOnClickaway === true,

    closeOnEscape: source.closeOnEscape !== false,

    pauseOnHover: source.pauseOnHover !== false,

    pauseOnFocus: source.pauseOnFocus !== false,

    pauseOnWindowBlur: source.pauseOnWindowBlur !== false,

    preventDuplicates: source.preventDuplicates !== false,

    duplicateKey:
      typeof source.duplicateKey === "string"
        ? source.duplicateKey.slice(0, 250)
        : null,

    icon: source.icon,

    action: normalizeNotificationAction(source.action),

    content: source.content,

    onClose: typeof source.onClose === "function" ? source.onClose : null,

    onActionError:
      typeof source.onActionError === "function" ? source.onActionError : null,

    createdAt: Date.now(),

    revision: 0,

    sx: source.sx,

    alertSx: source.alertSx,
  };
}

/* =========================================================
 * 7. Duplicate prevention
 *
 * Persistent and currently visible matching notifications
 * are deduplicated while they remain in the queue.
 *
 * Recently dismissed matching notifications are suppressed
 * for the configured duplicate window.
 * ======================================================= */

export function createNotificationDuplicateKey(notification) {
  if (notification.duplicateKey) {
    return `custom:${notification.duplicateKey}`;
  }

  if (
    typeof notification.title !== "string" ||
    typeof notification.message !== "string" ||
    notification.action ||
    notification.content
  ) {
    return null;
  }

  return JSON.stringify([
    notification.type,
    notification.title.trim(),
    notification.message.trim(),
  ]);
}

export function findDuplicateNotification(notifications, candidate) {
  if (!candidate.preventDuplicates) {
    return null;
  }

  const key = createNotificationDuplicateKey(candidate);

  if (!key) {
    return null;
  }

  return (
    notifications.find(
      (notification) =>
        notification.preventDuplicates &&
        createNotificationDuplicateKey(notification) === key,
    ) ?? null
  );
}

/* =========================================================
 * 8. Theme integration
 * ======================================================= */

export function resolveNotificationThemeTokens(theme, reducedMotion = false) {
  const jewelcad = theme.jewelcad ?? {};
  const accessibility = jewelcad.accessibility ?? {};
  const layout = jewelcad.layout ?? {};

  const radius = Number.isFinite(layout.panelRadius) ? layout.panelRadius : 8;

  const touchTarget =
    accessibility.minimumTouchTarget ??
    accessibility.minTouchTarget ??
    NOTIFICATION_DEFAULTS.minimumTouchTarget;

  return {
    mode: theme.palette.mode,

    direction: theme.direction ?? "ltr",

    surface: theme.palette.background.paper,

    text: theme.palette.text.primary,

    secondaryText: theme.palette.text.secondary,

    divider: theme.palette.divider,

    radius,

    minimumTouchTarget: Math.max(
      44,
      Number.isFinite(touchTarget) ? touchTarget : 44,
    ),

    focusRingWidth: accessibility.focusRingWidth ?? 2,

    reducedMotion:
      reducedMotion ||
      jewelcad.reducedMotion === true ||
      jewelcad.metadata?.reducedMotion === true,

    highContrast:
      jewelcad.highContrast === true ||
      jewelcad.metadata?.highContrast === true,

    zIndex: theme.zIndex.snackbar ?? 1400,
  };
}

/* =========================================================
 * 9. Position and RTL handling
 * ======================================================= */

export function resolveNotificationPosition(position, direction = "ltr") {
  const normalized = normalizeNotificationPosition(position);

  const [vertical, horizontal] = normalized.split("-");

  let resolvedHorizontal = horizontal;

  if (horizontal === "start") {
    resolvedHorizontal = direction === "rtl" ? "right" : "left";
  }

  if (horizontal === "end") {
    resolvedHorizontal = direction === "rtl" ? "left" : "right";
  }

  return {
    vertical,
    horizontal: resolvedHorizontal,
  };
}

export function createNotificationViewportStyles(
  theme,
  {
    position = NOTIFICATION_DEFAULTS.position,
    mobile = false,
    desktopOffset = NOTIFICATION_DEFAULTS.desktopOffset,
    mobileOffset = NOTIFICATION_DEFAULTS.mobileOffset,
    maximumWidth = NOTIFICATION_DEFAULTS.maximumWidth,
    gap = NOTIFICATION_DEFAULTS.gap,
  } = {},
) {
  const tokens = resolveNotificationThemeTokens(theme);

  const resolvedPosition = resolveNotificationPosition(
    position,
    tokens.direction,
  );

  const offset = mobile ? mobileOffset : desktopOffset;

  const horizontalOffset =
    resolvedPosition.horizontal === "left"
      ? {
          left: `calc(${offset}px + env(safe-area-inset-left, 0px))`,
        }
      : resolvedPosition.horizontal === "right"
        ? {
            right: `calc(${offset}px + env(safe-area-inset-right, 0px))`,
          }
        : {
            left: "50%",
            transform: "translateX(-50%)",
          };

  const verticalOffset =
    resolvedPosition.vertical === "top"
      ? {
          top: `calc(${offset}px + env(safe-area-inset-top, 0px))`,
        }
      : {
          bottom: `calc(${offset}px + env(safe-area-inset-bottom, 0px))`,
        };

  return {
    position: "fixed",

    zIndex: tokens.zIndex,

    ...horizontalOffset,
    ...verticalOffset,

    display: "flex",

    flexDirection: "column",

    gap: `${gap}px`,

    width: `min(${maximumWidth}px, calc(100vw - ${offset * 2}px))`,

    maxWidth: "100%",

    maxHeight: `calc(100dvh - ${offset * 2}px)`,

    overflowY: "auto",

    overscrollBehavior: "contain",

    pointerEvents: "none",

    boxSizing: "border-box",

    direction: tokens.direction,
  };
}

/* =========================================================
 * 10. Notification styles
 * ======================================================= */

export function createNotificationStyles(
  theme,
  notification,
  reducedMotion = false,
) {
  const tokens = resolveNotificationThemeTokens(theme, reducedMotion);

  const severity = notification.severity;

  const palette = theme.palette[severity] ?? theme.palette.info;

  const accent = palette.main;

  const softBackground =
    tokens.mode === "dark" ? alpha(accent, 0.13) : alpha(accent, 0.07);

  const softVariant = notification.variant === "soft";

  return {
    snackbar: {
      position: "relative",

      inset: "auto",

      transform: "none",

      width: "100%",

      minWidth: 0,

      maxWidth: "100%",

      pointerEvents: "auto",

      "&.MuiSnackbar-root": {
        position: "relative",
        top: "auto",
        right: "auto",
        bottom: "auto",
        left: "auto",
        transform: "none",
      },
    },

    alert: {
      width: "100%",

      minWidth: 0,

      boxSizing: "border-box",

      borderRadius: `${tokens.radius}px`,

      alignItems: "flex-start",

      boxShadow: theme.shadows[5],

      px: 1.5,

      py: 1,

      ...(softVariant
        ? {
            color: "text.primary",

            backgroundColor: tokens.surface,

            backgroundImage: `linear-gradient(${softBackground}, ${softBackground})`,

            border: "1px solid",

            borderColor: alpha(accent, 0.35),

            borderInlineStart: `4px solid ${accent}`,

            "& .MuiAlert-icon": {
              color: accent,
            },
          }
        : {}),

      ...(tokens.highContrast
        ? {
            border: `2px solid ${accent}`,
          }
        : {}),

      "& .MuiAlert-message": {
        flex: 1,
        minWidth: 0,
        overflow: "visible",
        paddingBlock: "4px",
      },

      "& .MuiAlert-icon": {
        marginInlineStart: 0,
        marginInlineEnd: "12px",
        paddingBlock: "7px",
      },

      "& .MuiAlert-action": {
        margin: 0,
        padding: 0,
        alignItems: "flex-start",
      },

      "& .MuiButtonBase-root.Mui-focusVisible": {
        outline: `${tokens.focusRingWidth}px solid currentColor`,
        outlineOffset: "2px",
      },

      ...(tokens.reducedMotion
        ? {
            "& *": {
              animation: "none !important",
              transition: "none !important",
            },
          }
        : {}),

      "@media (forced-colors: active)": {
        border: "2px solid CanvasText",
        backgroundImage: "none",
        boxShadow: "none",
      },
    },

    title: {
      fontSize: "0.875rem",

      fontWeight: 700,

      lineHeight: 1.45,

      overflowWrap: "anywhere",

      mb: 0.5,
    },

    message: {
      fontSize: "0.8125rem",

      lineHeight: 1.6,

      overflowWrap: "anywhere",

      whiteSpace: "pre-wrap",
    },

    closeButton: {
      minWidth: `${tokens.minimumTouchTarget}px`,

      minHeight: `${tokens.minimumTouchTarget}px`,

      color: "inherit",

      borderRadius: `${tokens.radius}px`,
    },

    actionButton: {
      minHeight: `${tokens.minimumTouchTarget}px`,

      color: "inherit",

      borderColor: "currentColor",

      alignSelf: "flex-start",

      textTransform: "none",

      fontWeight: 600,
    },

    loading: {
      color: accent,

      flexShrink: 0,
    },

    actionError: {
      mt: 1,

      fontSize: "0.75rem",

      lineHeight: 1.5,

      fontWeight: 500,
    },
  };
}

/* =========================================================
 * 11. Notification context
 * ======================================================= */

export const NotificationContext = createContext(null);

NotificationContext.displayName = "NotificationContext";

/* =========================================================
 * 12. Context hooks
 * ======================================================= */

export function useNotification() {
  const context = useContext(NotificationContext);

  if (!context) {
    throw new Error(
      "useNotification must be used inside NotificationProvider.",
    );
  }

  return context;
}

export function useOptionalNotification() {
  return useContext(NotificationContext);
}

export function useNotifications() {
  return useNotification();
}

export function useSnackbar() {
  return useNotification();
}

/* =========================================================
 * 13. Notification controller
 * ======================================================= */

export function useNotificationController({
  maxVisible = NOTIFICATION_DEFAULTS.maxVisible,

  maxQueueSize = NOTIFICATION_DEFAULTS.maxQueueSize,

  preventDuplicates = true,

  duplicateWindowMs = NOTIFICATION_DEFAULTS.duplicateWindowMs,

  defaultOptions = EMPTY_OBJECT,

  onNotificationOpen,

  onNotificationClose,

  onQueueOverflow,

  onObserverError,
} = {}) {
  const [notifications, setNotifications] = useState([]);

  const notificationsRef = useRef([]);

  const recentlyClosedRef = useRef(new Map());

  const mountedRef = useRef(true);

  const operationsRef = useRef(new Map());

  const observersRef = useRef({
    onNotificationOpen,
    onNotificationClose,
    onQueueOverflow,
    onObserverError,
  });

  const settingsRef = useRef({
    maxVisible,
    maxQueueSize,
    preventDuplicates,
    duplicateWindowMs,
    defaultOptions,
  });

  useEffect(() => {
    observersRef.current = {
      onNotificationOpen,
      onNotificationClose,
      onQueueOverflow,
      onObserverError,
    };
  }, [
    onNotificationOpen,
    onNotificationClose,
    onQueueOverflow,
    onObserverError,
  ]);

  useEffect(() => {
    settingsRef.current = {
      maxVisible,
      maxQueueSize,
      preventDuplicates,
      duplicateWindowMs,
      defaultOptions,
    };
  }, [
    maxVisible,
    maxQueueSize,
    preventDuplicates,
    duplicateWindowMs,
    defaultOptions,
  ]);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;

      operationsRef.current.forEach((operation) => {
        operation.controller.abort();
      });

      operationsRef.current.clear();

      recentlyClosedRef.current.clear();
    };
  }, []);

  const invokeObserver = useCallback((callback, ...args) => {
    if (typeof callback !== "function") {
      return;
    }

    const reportError = (error) => {
      try {
        Promise.resolve(observersRef.current.onObserverError?.(error)).catch(
          () => {},
        );
      } catch {
        // Observer failures must not interrupt notifications.
      }
    };

    try {
      Promise.resolve(callback(...args)).catch(reportError);
    } catch (error) {
      reportError(error);
    }
  }, []);

  const commit = useCallback((next) => {
    if (!mountedRef.current) {
      return false;
    }

    notificationsRef.current = next;

    setNotifications(next);

    return true;
  }, []);

  const rememberClosed = useCallback((notification) => {
    const key = createNotificationDuplicateKey(notification);

    if (!key || !notification.preventDuplicates) {
      return;
    }

    const now = Date.now();

    const duration = clampInteger(
      settingsRef.current.duplicateWindowMs,
      NOTIFICATION_DEFAULTS.duplicateWindowMs,
      0,
      60000,
    );

    const cache = recentlyClosedRef.current;

    for (const [cachedKey, entry] of cache.entries()) {
      if (entry.expiresAt <= now) {
        cache.delete(cachedKey);
      }
    }

    if (duration > 0) {
      cache.set(key, {
        id: notification.id,
        expiresAt: now + duration,
      });
    }

    while (cache.size > 500) {
      const oldest = cache.keys().next().value;

      cache.delete(oldest);
    }
  }, []);

  const notify = useCallback(
    (input, options = EMPTY_OBJECT) => {
      if (!mountedRef.current) {
        return null;
      }

      const settings = settingsRef.current;

      const candidate = normalizeNotification(input, options, {
        preventDuplicates: settings.preventDuplicates,

        ...settings.defaultOptions,
      });

      if (!candidate.title && !candidate.message && !candidate.content) {
        return null;
      }

      const current = notificationsRef.current;

      const existingId = current.find(
        (notification) => notification.id === candidate.id,
      );

      if (existingId) {
        return existingId.id;
      }

      const duplicate = findDuplicateNotification(current, candidate);

      if (duplicate) {
        return duplicate.id;
      }

      const duplicateKey = createNotificationDuplicateKey(candidate);

      if (candidate.preventDuplicates && duplicateKey) {
        const cached = recentlyClosedRef.current.get(duplicateKey);

        if (cached?.expiresAt > Date.now()) {
          return null;
        }

        if (cached) {
          recentlyClosedRef.current.delete(duplicateKey);
        }
      }

      const queueLimit = clampInteger(
        settings.maxQueueSize,
        NOTIFICATION_DEFAULTS.maxQueueSize,
        1,
        1000,
      );

      if (current.length >= queueLimit) {
        invokeObserver(observersRef.current.onQueueOverflow, {
          candidate,
          queueSize: current.length,
          maxQueueSize: queueLimit,
        });

        return null;
      }

      const committed = commit([...current, candidate]);

      if (!committed) {
        return null;
      }

      invokeObserver(observersRef.current.onNotificationOpen, candidate);

      return candidate.id;
    },
    [commit, invokeObserver],
  );

  const dismiss = useCallback(
    (id, reason = NOTIFICATION_CLOSE_REASONS.PROGRAMMATIC) => {
      const current = notificationsRef.current;

      const notification = current.find((item) => item.id === id);

      if (!notification) {
        return false;
      }

      const committed = commit(current.filter((item) => item.id !== id));

      if (!committed) {
        return false;
      }

      rememberClosed(notification);

      invokeObserver(notification.onClose, reason, notification);

      invokeObserver(
        observersRef.current.onNotificationClose,
        notification,
        reason,
      );

      return true;
    },
    [commit, rememberClosed, invokeObserver],
  );

  const dismissAll = useCallback(
    ({
      includePersistent = true,
      type,
      reason = NOTIFICATION_CLOSE_REASONS.CLEAR,
    } = {}) => {
      const current = notificationsRef.current;

      const removed = current.filter(
        (notification) =>
          (includePersistent || !notification.persistent) &&
          (!type || notification.type === type),
      );

      if (!removed.length) {
        return 0;
      }

      const removedIds = new Set(
        removed.map((notification) => notification.id),
      );

      const committed = commit(
        current.filter((notification) => !removedIds.has(notification.id)),
      );

      if (!committed) {
        return 0;
      }

      removed.forEach((notification) => {
        rememberClosed(notification);

        invokeObserver(notification.onClose, reason, notification);

        invokeObserver(
          observersRef.current.onNotificationClose,
          notification,
          reason,
        );
      });

      return removed.length;
    },
    [commit, rememberClosed, invokeObserver],
  );

  const update = useCallback(
    (id, changes = EMPTY_OBJECT) => {
      if (!isRecord(changes)) {
        return false;
      }

      const current = notificationsRef.current;

      const existing = current.find((notification) => notification.id === id);

      if (!existing) {
        return false;
      }

      const nextType = normalizeNotificationType(
        changes.type ?? changes.severity ?? existing.type,
      );

      const typeChanged = nextType !== existing.type;

      const persistent =
        changes.persistent !== undefined
          ? changes.persistent
          : typeChanged
            ? nextType === "loading"
            : existing.persistent;

      const duration =
        changes.autoHideDuration !== undefined
          ? changes.autoHideDuration
          : changes.duration !== undefined
            ? changes.duration
            : typeChanged
              ? NOTIFICATION_DURATIONS[nextType]
              : existing.autoHideDuration;

      const updated = normalizeNotification({
        ...existing,
        ...changes,

        id: existing.id,

        type: nextType,

        persistent,

        autoHideDuration: duration,
      });

      updated.createdAt = existing.createdAt;

      updated.revision = existing.revision + 1;

      return commit(
        current.map((notification) =>
          notification.id === id ? updated : notification,
        ),
      );
    },
    [commit],
  );

  const getNotification = useCallback(
    (id) =>
      notificationsRef.current.find((notification) => notification.id === id) ??
      null,
    [],
  );

  const isActive = useCallback(
    (id) =>
      notificationsRef.current.some((notification) => notification.id === id),
    [],
  );

  const success = useCallback(
    (message, options = EMPTY_OBJECT) =>
      notify(message, {
        ...options,
        type: "success",
      }),
    [notify],
  );

  const error = useCallback(
    (message, options = EMPTY_OBJECT) => {
      const publicMessage =
        typeof message === "string" || isValidElement(message)
          ? message
          : resolveNotificationErrorMessage(message);

      return notify(
        {
          message: publicMessage,
        },
        {
          ...options,
          type: "error",
        },
      );
    },
    [notify],
  );

  const warning = useCallback(
    (message, options = EMPTY_OBJECT) =>
      notify(message, {
        ...options,
        type: "warning",
      }),
    [notify],
  );

  const info = useCallback(
    (message, options = EMPTY_OBJECT) =>
      notify(message, {
        ...options,
        type: "info",
      }),
    [notify],
  );

  const loading = useCallback(
    (message = "Please wait...", options = EMPTY_OBJECT) =>
      notify(message, {
        dismissible: false,

        ...options,

        type: "loading",

        persistent: true,

        autoHideDuration: null,
      }),
    [notify],
  );

  const showPreset = useCallback(
    (preset, options = EMPTY_OBJECT) => {
      const configuration = NOTIFICATION_PRESETS[preset];

      if (!configuration) {
        return null;
      }

      return notify(configuration, options);
    },
    [notify],
  );

  /* =======================================================
   * Asynchronous operations
   *
   * operationKey prevents duplicate operation execution.
   *
   * Cancellation is cooperative. The supplied operation
   * must honor AbortSignal to stop underlying work.
   *
   * Dismissing a notification does not cancel its operation.
   * ===================================================== */

  const runAsync = useCallback(
    (operation, options = EMPTY_OBJECT) => {
      if (typeof operation !== "function") {
        return Promise.reject(
          new TypeError("An operation function is required."),
        );
      }

      if (!mountedRef.current) {
        return Promise.reject(
          new Error("NotificationProvider is unavailable."),
        );
      }

      const operationKey =
        typeof options.operationKey === "string" && options.operationKey.trim()
          ? options.operationKey.trim()
          : createNotificationId();

      const existingOperation = operationsRef.current.get(operationKey);

      if (existingOperation) {
        return existingOperation.promise;
      }

      const controller = new AbortController();

      const notificationId = loading(
        options.loadingMessage ?? "Processing request...",
        {
          ...options.loadingOptions,

          title: options.loadingTitle ?? options.loadingOptions?.title,

          preventDuplicates: false,

          dismissible: options.loadingOptions?.dismissible === true,
        },
      );

      const resolveMessage = (configuration, value, fallback) => {
        try {
          const result =
            typeof configuration === "function"
              ? configuration(value)
              : configuration;

          return normalizeContent(result, fallback);
        } catch {
          return fallback;
        }
      };

      const operationRecord = {
        controller,
        notificationId,
        promise: null,
      };

      const promise = Promise.resolve()
        .then(() => {
          if (controller.signal.aborted) {
            throw new DOMException("Operation aborted.", "AbortError");
          }

          return operation({
            signal: controller.signal,
            notificationId,
            operationKey,
          });
        })
        .then((result) => {
          if (controller.signal.aborted) {
            throw new DOMException("Operation aborted.", "AbortError");
          }

          if (result === false && options.rejectFalse === true) {
            throw new Error("Operation was not completed.");
          }

          if (mountedRef.current && notificationId) {
            if (options.showSuccess === false) {
              dismiss(notificationId);
            } else {
              update(notificationId, {
                title:
                  options.successTitle ?? options.successOptions?.title ?? "",

                message: resolveMessage(
                  options.successMessage,
                  result,
                  "Operation completed successfully.",
                ),

                dismissible: true,

                ...options.successOptions,

                type: "success",

                persistent: options.successOptions?.persistent === true,

                autoHideDuration:
                  options.successOptions?.autoHideDuration !== undefined
                    ? options.successOptions.autoHideDuration
                    : NOTIFICATION_DURATIONS.success,

                action: options.successOptions?.action ?? null,

                icon: options.successOptions?.icon ?? null,
              });
            }
          }

          return result;
        })
        .catch((operationError) => {
          const aborted =
            controller.signal.aborted ||
            isNotificationAbortError(operationError);

          if (mountedRef.current && notificationId) {
            if (aborted) {
              dismiss(notificationId);

              if (options.showCancelled === true) {
                info(options.cancelledMessage ?? "Operation cancelled.");
              }
            } else if (options.showError === false) {
              dismiss(notificationId);
            } else {
              const fallback = resolveNotificationErrorMessage(operationError);

              /*
               * errorMessage callbacks are intentionally
               * not given the raw error. Only the safe
               * classified message is supplied.
               */

              const safeMessage = resolveMessage(
                options.errorMessage,
                fallback,
                fallback,
              );

              update(notificationId, {
                title:
                  options.errorTitle ??
                  options.errorOptions?.title ??
                  "Operation failed",

                message: safeMessage,

                dismissible: true,

                ...options.errorOptions,

                type: "error",

                persistent: options.errorOptions?.persistent === true,

                autoHideDuration:
                  options.errorOptions?.autoHideDuration !== undefined
                    ? options.errorOptions.autoHideDuration
                    : NOTIFICATION_DURATIONS.error,

                action: options.errorOptions?.action ?? null,

                icon: options.errorOptions?.icon ?? null,
              });
            }
          }

          throw operationError;
        })
        .finally(() => {
          if (operationsRef.current.get(operationKey) === operationRecord) {
            operationsRef.current.delete(operationKey);
          }
        });

      operationRecord.promise = promise;

      operationsRef.current.set(operationKey, operationRecord);

      return promise;
    },
    [loading, update, dismiss, info],
  );

  const cancelOperation = useCallback(
    (operationKey) => {
      const operation = operationsRef.current.get(operationKey);

      if (!operation) {
        return false;
      }

      operation.controller.abort();

      if (operation.notificationId) {
        dismiss(operation.notificationId);
      }

      return true;
    },
    [dismiss],
  );

  const cancelAllOperations = useCallback(() => {
    let count = 0;

    operationsRef.current.forEach((operation) => {
      if (!operation.controller.signal.aborted) {
        operation.controller.abort();

        if (operation.notificationId) {
          dismiss(operation.notificationId);
        }

        count += 1;
      }
    });

    return count;
  }, [dismiss]);

  const trackPromise = useCallback(
    (promiseOrFactory, options = EMPTY_OBJECT) => {
      const operation =
        typeof promiseOrFactory === "function"
          ? promiseOrFactory
          : () => promiseOrFactory;

      return runAsync(operation, options);
    },
    [runAsync],
  );

  const enqueueSnackbar = useCallback(
    (message, options = EMPTY_OBJECT) => {
      const { variant, key, persist, ...rest } = options;

      return notify(message, {
        ...rest,

        id: key,

        type: variant === "default" ? "info" : (variant ?? rest.type),

        persistent: persist === true || rest.persistent === true,
      });
    },
    [notify],
  );

  const closeSnackbar = useCallback(
    (id) => {
      if (id === undefined) {
        return dismissAll();
      }

      return dismiss(String(id));
    },
    [dismiss, dismissAll],
  );

  const resolvedMaxVisible = clampInteger(
    maxVisible,
    NOTIFICATION_DEFAULTS.maxVisible,
    1,
    10,
  );

  const visibleNotifications = useMemo(
    () => notifications.slice(0, resolvedMaxVisible),
    [notifications, resolvedMaxVisible],
  );

  const queuedNotifications = useMemo(
    () => notifications.slice(resolvedMaxVisible),
    [notifications, resolvedMaxVisible],
  );

  const api = useMemo(
    () => ({
      notify,

      show: notify,

      success,
      error,
      warning,
      info,
      loading,

      update,

      dismiss,
      dismissAll,

      clear: dismissAll,

      getNotification,
      isActive,

      showPreset,

      runAsync,

      promise: trackPromise,

      trackPromise,

      cancelOperation,
      cancelAllOperations,

      enqueueSnackbar,
      closeSnackbar,
    }),
    [
      notify,
      success,
      error,
      warning,
      info,
      loading,
      update,
      dismiss,
      dismissAll,
      getNotification,
      isActive,
      showPreset,
      runAsync,
      trackPromise,
      cancelOperation,
      cancelAllOperations,
      enqueueSnackbar,
      closeSnackbar,
    ],
  );

  return {
    api,

    notifications,

    visibleNotifications,

    queuedNotifications,

    visibleCount: visibleNotifications.length,

    queuedCount: queuedNotifications.length,

    totalCount: notifications.length,

    maxVisible: resolvedMaxVisible,
  };
}

/* =========================================================
 * 14. Auto-dismiss timer
 *
 * Timers begin when notifications become visible.
 * Queued notifications do not expire before display.
 *
 * Hover, keyboard focus, hidden documents, window blur
 * and pending actions can independently pause the timer.
 * ======================================================= */

export function useNotificationTimer({
  id,
  revision,
  duration,
  paused = false,
  pauseOnWindowBlur = true,
  onTimeout,
}) {
  const remainingRef = useRef(duration);

  const timeoutRef = useRef(onTimeout);

  const [windowPaused, setWindowPaused] = useState(() => {
    if (!pauseOnWindowBlur || typeof document === "undefined") {
      return false;
    }

    return document.hidden || !document.hasFocus();
  });

  useEffect(() => {
    timeoutRef.current = onTimeout;
  }, [onTimeout]);

  useEffect(() => {
    if (
      !pauseOnWindowBlur ||
      typeof window === "undefined" ||
      typeof document === "undefined"
    ) {
      setWindowPaused(false);

      return undefined;
    }

    const synchronize = () => {
      setWindowPaused(document.hidden || !document.hasFocus());
    };

    synchronize();

    window.addEventListener("focus", synchronize);

    window.addEventListener("blur", synchronize);

    document.addEventListener("visibilitychange", synchronize);

    return () => {
      window.removeEventListener("focus", synchronize);

      window.removeEventListener("blur", synchronize);

      document.removeEventListener("visibilitychange", synchronize);
    };
  }, [pauseOnWindowBlur]);

  useEffect(() => {
    remainingRef.current = duration;
  }, [id, revision, duration]);

  useEffect(() => {
    if (duration === null || paused || windowPaused) {
      return undefined;
    }

    const remaining = Math.max(0, remainingRef.current ?? duration);

    const startedAt = performance.now();

    const timer = setTimeout(() => {
      remainingRef.current = 0;

      timeoutRef.current?.(id);
    }, remaining);

    return () => {
      clearTimeout(timer);

      remainingRef.current = Math.max(
        0,
        remaining - (performance.now() - startedAt),
      );
    };
  }, [id, revision, duration, paused, windowPaused]);
}

/* =========================================================
 * 15. Default icons
 * ======================================================= */

export const NOTIFICATION_ICON_REGISTRY = Object.freeze({
  success: CheckCircleOutlineRounded,

  error: ErrorOutlineRounded,

  warning: WarningAmberRounded,

  info: InfoOutlined,
});

export const NotificationIcon = memo(function NotificationIcon({
  notification,
  reducedMotion,
  styles,
}) {
  if (!notification.showIcon) {
    return null;
  }

  if (notification.icon) {
    return renderNotificationIcon(notification.icon, {
      fontSize: "small",
    });
  }

  if (notification.type === "loading") {
    return (
      <CircularProgress
        size={22}
        thickness={4}
        variant={reducedMotion ? "determinate" : "indeterminate"}
        value={reducedMotion ? 75 : undefined}
        aria-hidden="true"
        data-testid={NOTIFICATION_TEST_IDS.loading}
        sx={styles.loading}
      />
    );
  }

  const Icon = NOTIFICATION_ICON_REGISTRY[notification.type] ?? InfoOutlined;

  return <Icon fontSize="small" aria-hidden="true" />;
});

/* =========================================================
 * 16. Notification action controller
 * ======================================================= */

export function useNotificationAction({
  notification,
  onDismiss,
  onActionPendingChange,
}) {
  const mountedRef = useRef(false);

  const operationRef = useRef(null);

  const [pending, setPending] = useState(false);

  const [actionError, setActionError] = useState(null);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;

      operationRef.current?.abort();

      operationRef.current = null;
    };
  }, []);

  useEffect(() => {
    setActionError(null);
  }, [notification.revision]);

  const execute = useCallback(async () => {
    const action = notification.action;

    if (!action || action.disabled || operationRef.current) {
      return false;
    }

    const controller = new AbortController();

    operationRef.current = controller;

    setPending(true);

    setActionError(null);

    onActionPendingChange?.(true);

    try {
      const result = await action.onClick({
        id: notification.id,
        notification,
        signal: controller.signal,
        dismiss: () =>
          onDismiss(notification.id, NOTIFICATION_CLOSE_REASONS.ACTION),
      });

      if (controller.signal.aborted || !mountedRef.current) {
        return false;
      }

      if (result === false) {
        return false;
      }

      if (action.closeOnSuccess) {
        onDismiss(notification.id, NOTIFICATION_CLOSE_REASONS.ACTION);
      }

      return true;
    } catch (error) {
      if (!controller.signal.aborted && mountedRef.current) {
        setActionError(
          resolveNotificationErrorMessage(
            error,
            "Unable to complete this action. Please try again.",
          ),
        );

        try {
          Promise.resolve(
            notification.onActionError?.(error, notification),
          ).catch(() => {});
        } catch {
          // Observer errors do not retain the action lock.
        }
      }

      return false;
    } finally {
      if (operationRef.current === controller) {
        operationRef.current = null;

        if (mountedRef.current) {
          setPending(false);

          onActionPendingChange?.(false);
        }
      }
    }
  }, [notification, onDismiss, onActionPendingChange]);

  return {
    pending,
    actionError,
    execute,
  };
}

/* =========================================================
 * 17. Notification action button
 * ======================================================= */

export const NotificationActionButton = memo(function NotificationActionButton({
  action,
  pending,
  onClick,
  styles,
}) {
  if (!action) {
    return null;
  }

  return (
    <Button
      size="small"
      variant={action.variant}
      disabled={action.disabled || pending}
      aria-label={action.ariaLabel}
      aria-busy={pending}
      onClick={onClick}
      data-testid={NOTIFICATION_TEST_IDS.action}
      startIcon={
        pending ? (
          <CircularProgress size={16} color="inherit" aria-hidden="true" />
        ) : (
          renderNotificationIcon(action.icon, {
            fontSize: "small",
          })
        )
      }
      sx={mergeNotificationSx(styles.actionButton, action.sx)}
    >
      {action.label}
    </Button>
  );
});

/* =========================================================
 * 18. Notification content
 * ======================================================= */

export const NotificationContent = memo(function NotificationContent({
  notification,
  styles,
  actionController,
}) {
  return (
    <Stack spacing={0.75}>
      {notification.title && (
        <AlertTitle
          component="div"
          data-testid={NOTIFICATION_TEST_IDS.title}
          sx={styles.title}
        >
          {notification.title}
        </AlertTitle>
      )}

      {notification.message && (
        <Typography
          component="div"
          data-testid={NOTIFICATION_TEST_IDS.message}
          sx={styles.message}
        >
          {notification.message}
        </Typography>
      )}

      {notification.content}

      {notification.action && (
        <NotificationActionButton
          action={notification.action}
          pending={actionController.pending}
          onClick={actionController.execute}
          styles={styles}
        />
      )}

      {actionController.actionError && (
        <Typography component="div" role="alert" sx={styles.actionError}>
          {actionController.actionError}
        </Typography>
      )}
    </Stack>
  );
});

/* =========================================================
 * 19. Snackbar transition
 * ======================================================= */

const NotificationSlideTransition = forwardRef(
  function NotificationSlideTransition(props, ref) {
    return <Slide {...props} ref={ref} />;
  },
);

NotificationSlideTransition.displayName = "NotificationSlideTransition";

/* =========================================================
 * 20. Individual notification item
 * ======================================================= */

export const NotificationItem = memo(function NotificationItem({
  notification,
  position,
  onDismiss,

  reducedMotion = false,

  transitionDuration = NOTIFICATION_DEFAULTS.transitionDuration,

  itemSx,
  alertSx,
}) {
  const theme = useTheme();

  const [hovered, setHovered] = useState(false);

  const [focused, setFocused] = useState(false);

  const [actionPending, setActionPending] = useState(false);

  const styles = useMemo(
    () => createNotificationStyles(theme, notification, reducedMotion),
    [theme, notification, reducedMotion],
  );

  const actionController = useNotificationAction({
    notification,

    onDismiss,

    onActionPendingChange: setActionPending,
  });

  const timerPaused =
    actionPending ||
    (notification.pauseOnHover && hovered) ||
    (notification.pauseOnFocus && focused);

  const handleTimeout = useCallback(
    (id) => {
      onDismiss(id, NOTIFICATION_CLOSE_REASONS.TIMEOUT);
    },
    [onDismiss],
  );

  useNotificationTimer({
    id: notification.id,

    revision: notification.revision,

    duration: notification.autoHideDuration,

    paused: timerPaused,

    pauseOnWindowBlur: notification.pauseOnWindowBlur,

    onTimeout: handleTimeout,
  });

  const handleClose = (reason) => {
    if (!notification.dismissible || actionPending) {
      return;
    }

    if (
      reason === NOTIFICATION_CLOSE_REASONS.CLICKAWAY &&
      !notification.closeOnClickaway
    ) {
      return;
    }

    if (
      reason === NOTIFICATION_CLOSE_REASONS.ESCAPE &&
      !notification.closeOnEscape
    ) {
      return;
    }

    onDismiss(notification.id, reason);
  };

  const alertVariant =
    notification.variant === "soft" ? "standard" : notification.variant;

  const urgent =
    notification.type === "error" || notification.type === "warning";

  const transitionDirection = position.vertical === "top" ? "down" : "up";

  return (
    <Snackbar
      open
      anchorOrigin={position}
      autoHideDuration={null}
      transitionDuration={reducedMotion ? 0 : transitionDuration}
      onClose={(event, reason) => {
        /*
         * Escape is handled once by NotificationViewport.
         * Individual Snackbar instances must not dismiss
         * the entire stack on the same keyboard event.
         */

        if (reason === NOTIFICATION_CLOSE_REASONS.ESCAPE) {
          return;
        }

        handleClose(reason);
      }}
      slots={{
        transition: reducedMotion ? Fade : NotificationSlideTransition,
      }}
      slotProps={{
        transition: reducedMotion
          ? {}
          : {
              direction: transitionDirection,
            },
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setFocused(false);
        }
      }}
      data-testid={NOTIFICATION_TEST_IDS.notification}
      data-notification-id={notification.id}
      data-notification-type={notification.type}
      data-persistent={notification.persistent}
      data-action-pending={actionPending}
      sx={mergeNotificationSx(styles.snackbar, itemSx, notification.sx)}
    >
      <Alert
        severity={notification.severity}
        variant={alertVariant}
        role={urgent ? "alert" : "status"}
        aria-live={urgent ? "assertive" : "polite"}
        aria-atomic="true"
        icon={
          notification.showIcon ? (
            <NotificationIcon
              notification={notification}
              reducedMotion={reducedMotion}
              styles={styles}
            />
          ) : (
            false
          )
        }
        action={
          notification.dismissible && notification.showCloseButton ? (
            <IconButton
              size="small"
              aria-label="Dismiss notification"
              disabled={actionPending}
              onClick={() => handleClose(NOTIFICATION_CLOSE_REASONS.MANUAL)}
              data-testid={NOTIFICATION_TEST_IDS.close}
              sx={styles.closeButton}
            >
              <CloseRounded fontSize="small" />
            </IconButton>
          ) : null
        }
        sx={mergeNotificationSx(styles.alert, alertSx, notification.alertSx)}
      >
        <NotificationContent
          notification={notification}
          styles={styles}
          actionController={actionController}
        />
      </Alert>
    </Snackbar>
  );
});

/* =========================================================
 * 21. Global notification viewport
 *
 * Notifications are rendered through a Material UI Portal.
 * The viewport does not capture pointer events outside
 * the notification cards.
 *
 * No automatic focus stealing.
 * ======================================================= */

export const NotificationViewport = memo(function NotificationViewport({
  notifications = [],

  queuedCount = 0,

  position = NOTIFICATION_DEFAULTS.position,

  mobilePosition = NOTIFICATION_DEFAULTS.mobilePosition,

  maximumWidth = NOTIFICATION_DEFAULTS.maximumWidth,

  desktopOffset = NOTIFICATION_DEFAULTS.desktopOffset,

  mobileOffset = NOTIFICATION_DEFAULTS.mobileOffset,

  gap = NOTIFICATION_DEFAULTS.gap,

  transitionDuration = NOTIFICATION_DEFAULTS.transitionDuration,

  mobileBreakpoint = "sm",

  reducedMotion = false,

  showQueueCount = false,

  disablePortal = false,

  container,

  onDismiss,

  sx,

  itemSx,

  alertSx,
}) {
  const theme = useTheme();

  const viewportRef = useRef(null);

  const mobile = useMediaQuery(theme.breakpoints.down(mobileBreakpoint), {
    noSsr: true,
  });

  const systemReducedMotion = useMediaQuery(
    "(prefers-reduced-motion: reduce)",
    {
      noSsr: true,
    },
  );

  const tokens = resolveNotificationThemeTokens(
    theme,
    reducedMotion || systemReducedMotion,
  );

  const resolvedPosition = mobile ? mobilePosition : position;

  const anchorOrigin = resolveNotificationPosition(
    resolvedPosition,
    tokens.direction,
  );

  const styles = useMemo(
    () =>
      createNotificationViewportStyles(theme, {
        position: resolvedPosition,

        mobile,

        maximumWidth,

        desktopOffset,

        mobileOffset,

        gap,
      }),
    [
      theme,
      resolvedPosition,
      mobile,
      maximumWidth,
      desktopOffset,
      mobileOffset,
      gap,
    ],
  );

  useEffect(() => {
    if (!notifications.length || typeof document === "undefined") {
      return undefined;
    }

    const handleEscape = (event) => {
      if (event.key !== "Escape" || event.defaultPrevented || event.repeat) {
        return;
      }

      /*
       * Escape dismissal is scoped to keyboard focus
       * within the notification viewport. This avoids
       * interfering with CAD shortcuts and open dialogs.
       */

      if (!viewportRef.current?.contains(document.activeElement)) {
        return;
      }

      const focusedNotification = document.activeElement?.closest(
        "[data-notification-id]",
      );

      const focusedId = focusedNotification?.getAttribute(
        "data-notification-id",
      );

      const candidate = notifications.find(
        (notification) =>
          notification.id === focusedId &&
          notification.dismissible &&
          notification.closeOnEscape,
      );

      if (
        !candidate ||
        focusedNotification?.getAttribute("data-action-pending") === "true"
      ) {
        return;
      }

      event.preventDefault();

      onDismiss(candidate.id, NOTIFICATION_CLOSE_REASONS.ESCAPE);
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [notifications, onDismiss]);

  if (!notifications.length) {
    return null;
  }

  return (
    <Portal disablePortal={disablePortal} container={container}>
      <Box
        ref={viewportRef}
        component="section"
        role="region"
        aria-label="Application notifications"
        dir={tokens.direction}
        data-testid={NOTIFICATION_TEST_IDS.viewport}
        data-position={resolvedPosition}
        data-theme={tokens.mode}
        sx={mergeNotificationSx(styles, sx)}
      >
        {showQueueCount &&
          queuedCount > 0 &&
          anchorOrigin.vertical === "bottom" && (
            <NotificationQueueIndicator count={queuedCount} />
          )}

        {notifications.map((notification) => (
          <NotificationItem
            key={notification.id}
            notification={notification}
            position={anchorOrigin}
            onDismiss={onDismiss}
            reducedMotion={tokens.reducedMotion}
            transitionDuration={transitionDuration}
            itemSx={itemSx}
            alertSx={alertSx}
          />
        ))}

        {showQueueCount &&
          queuedCount > 0 &&
          anchorOrigin.vertical === "top" && (
            <NotificationQueueIndicator count={queuedCount} />
          )}
      </Box>
    </Portal>
  );
});

/* =========================================================
 * 22. Queue indicator
 * ======================================================= */

export const NotificationQueueIndicator = memo(
  function NotificationQueueIndicator({ count }) {
    if (!Number.isSafeInteger(count) || count <= 0) {
      return null;
    }

    return (
      <Box
        data-testid={NOTIFICATION_TEST_IDS.queue}
        sx={{
          alignSelf: "center",

          backgroundColor: "background.paper",

          color: "text.secondary",

          border: "1px solid",

          borderColor: "divider",

          borderRadius: "16px",

          px: 1.5,

          py: 0.5,

          boxShadow: 2,
        }}
      >
        <Typography variant="caption" fontWeight={600}>
          {count} more {count === 1 ? "notification" : "notifications"}
        </Typography>
      </Box>
    );
  },
);

/* =========================================================
 * 23. Main NotificationProvider
 *
 * Mount once inside the centralized Material UI
 * ThemeProvider and above components consuming notifications.
 *
 * Existing AppProviders.jsx is intentionally unchanged.
 * ======================================================= */

export const NotificationProvider = memo(function NotificationProvider({
  children,

  maxVisible = NOTIFICATION_DEFAULTS.maxVisible,

  maxQueueSize = NOTIFICATION_DEFAULTS.maxQueueSize,

  preventDuplicates = NOTIFICATION_DEFAULTS.preventDuplicates,

  duplicateWindowMs = NOTIFICATION_DEFAULTS.duplicateWindowMs,

  defaultOptions = EMPTY_OBJECT,

  position = NOTIFICATION_DEFAULTS.position,

  mobilePosition = NOTIFICATION_DEFAULTS.mobilePosition,

  maximumWidth = NOTIFICATION_DEFAULTS.maximumWidth,

  desktopOffset = NOTIFICATION_DEFAULTS.desktopOffset,

  mobileOffset = NOTIFICATION_DEFAULTS.mobileOffset,

  gap = NOTIFICATION_DEFAULTS.gap,

  transitionDuration = NOTIFICATION_DEFAULTS.transitionDuration,

  mobileBreakpoint = "sm",

  reducedMotion = false,

  showQueueCount = false,

  disablePortal = false,

  container,

  renderViewport = true,

  viewportSlot,

  onNotificationOpen,

  onNotificationClose,

  onQueueOverflow,

  onObserverError,

  viewportSx,

  itemSx,

  alertSx,
}) {
  const controller = useNotificationController({
    maxVisible,

    maxQueueSize,

    preventDuplicates,

    duplicateWindowMs,

    defaultOptions,

    onNotificationOpen,

    onNotificationClose,

    onQueueOverflow,

    onObserverError,
  });

  const viewportProps = {
    notifications: controller.visibleNotifications,

    queuedCount: controller.queuedCount,

    position,

    mobilePosition,

    maximumWidth,

    desktopOffset,

    mobileOffset,

    gap,

    transitionDuration,

    mobileBreakpoint,

    reducedMotion,

    showQueueCount,

    disablePortal,

    container,

    onDismiss: controller.api.dismiss,

    sx: viewportSx,

    itemSx,

    alertSx,
  };

  return (
    <NotificationContext.Provider value={controller.api}>
      {children}

      {renderViewport &&
        (typeof viewportSlot === "function"
          ? viewportSlot({
              ...viewportProps,

              totalCount: controller.totalCount,

              visibleCount: controller.visibleCount,

              api: controller.api,
            })
          : (viewportSlot ?? <NotificationViewport {...viewportProps} />))}
    </NotificationContext.Provider>
  );
});

NotificationProvider.displayName = "NotificationProvider";

/* =========================================================
 * 24. Domain notification hooks
 *
 * These hooks report operation results supplied by the
 * consuming module. They do not execute CAD operations,
 * validate geometry or mutate backend records.
 * ======================================================= */

export function useProjectNotifications() {
  const notification = useNotification();

  return useMemo(
    () => ({
      created: (options) =>
        notification.showPreset("CREATED", {
          title: "Project created",
          message: "The jewellery project has been created.",
          ...options,
        }),

      saved: (options) =>
        notification.showPreset("UPDATED", {
          title: "Project saved",
          message: "The project changes have been saved.",
          ...options,
        }),

      deleted: (options) =>
        notification.showPreset("DELETED", {
          title: "Project deleted",
          message: "The selected project has been deleted.",
          ...options,
        }),

      archived: (options) =>
        notification.showPreset("ARCHIVED", {
          title: "Project archived",
          message: "The selected project has been archived.",
          ...options,
        }),

      restored: (options) =>
        notification.showPreset("RESTORED", {
          title: "Project restored",
          message: "The selected project has been restored.",
          ...options,
        }),

      error: notification.error,

      runAsync: notification.runAsync,
    }),
    [notification],
  );
}

export function useCadNotifications() {
  const notification = useNotification();

  return useMemo(
    () => ({
      operationCompleted: (options) =>
        notification.success("CAD operation completed.", options),

      operationFailed: (options) =>
        notification.showPreset("CAD_KERNEL_ERROR", options),

      workerFailed: (options) =>
        notification.showPreset("GEOMETRY_WORKER_ERROR", options),

      validationFailed: (options) =>
        notification.showPreset("GEOMETRY_VALIDATION_FAILED", options),

      workspaceSaved: (options) =>
        notification.showPreset("WORKSPACE_SAVED", options),

      recoverySaved: (options) =>
        notification.showPreset("RECOVERY_SAVED", options),

      processing: notification.loading,

      runAsync: notification.runAsync,

      update: notification.update,

      dismiss: notification.dismiss,
    }),
    [notification],
  );
}

export function useGemstoneNotifications() {
  const notification = useNotification();

  return useMemo(
    () => ({
      created: (options) =>
        notification.success("Gemstone added to the library.", options),

      updated: (options) =>
        notification.success("Gemstone details updated.", options),

      deleted: (options) =>
        notification.success("Gemstone removed from the library.", options),

      error: notification.error,

      runAsync: notification.runAsync,
    }),
    [notification],
  );
}

export function useMaterialNotifications() {
  const notification = useNotification();

  return useMemo(
    () => ({
      created: (options) =>
        notification.success("Material created successfully.", options),

      updated: (options) =>
        notification.success("Material details updated.", options),

      deleted: (options) =>
        notification.success("Material removed successfully.", options),

      error: notification.error,

      runAsync: notification.runAsync,
    }),
    [notification],
  );
}

export function useExportNotifications() {
  const notification = useNotification();

  return useMemo(
    () => ({
      completed: (options) =>
        notification.showPreset("EXPORT_COMPLETED", options),

      failed: (options) =>
        notification.error("The export could not be completed.", options),

      processing: (options) =>
        notification.loading("Preparing export...", options),

      runAsync: notification.runAsync,

      update: notification.update,

      dismiss: notification.dismiss,
    }),
    [notification],
  );
}

export function useImportNotifications() {
  const notification = useNotification();

  return useMemo(
    () => ({
      completed: (options) =>
        notification.showPreset("IMPORT_COMPLETED", options),

      failed: (options) =>
        notification.error("The import could not be completed.", options),

      processing: (options) =>
        notification.loading("Importing records...", options),

      runAsync: notification.runAsync,

      update: notification.update,

      dismiss: notification.dismiss,
    }),
    [notification],
  );
}

export function useManufacturingNotifications() {
  const notification = useNotification();

  return useMemo(
    () => ({
      validationCompleted: (options) =>
        notification.info(
          "Validation completed. Review the validation report.",
          options,
        ),

      validationFailed: (options) =>
        notification.showPreset("GEOMETRY_VALIDATION_FAILED", options),

      processing: (options) =>
        notification.loading("Running manufacturing validation...", options),

      error: notification.error,

      runAsync: notification.runAsync,
    }),
    [notification],
  );
}

/* =========================================================
 * 25. DataTable integration hook
 *
 * Compatible with DataTable.jsx callback-based actions.
 * No modifications to DataTable.jsx are required.
 *
 * Consuming modules can use wrapAction to create row
 * actions, bulk actions, refresh callbacks and exports.
 * ======================================================= */

export function useDataTableNotifications() {
  const notification = useNotification();

  return useMemo(
    () => ({
      created: (options) => notification.showPreset("CREATED", options),

      updated: (options) => notification.showPreset("UPDATED", options),

      deleted: (options) => notification.showPreset("DELETED", options),

      archived: (options) => notification.showPreset("ARCHIVED", options),

      restored: (options) => notification.showPreset("RESTORED", options),

      refreshed: (options) =>
        notification.success("Records refreshed successfully.", options),

      exported: (options) =>
        notification.success("Export completed successfully.", options),

      onActionError: (error) =>
        notification.error(resolveNotificationErrorMessage(error)),

      onQueryError: (error) =>
        notification.error(
          resolveNotificationErrorMessage(
            error,
            "Unable to load records. Please try again.",
          ),
        ),

      wrapAction: (action, options = EMPTY_OBJECT) => {
        if (typeof action !== "function") {
          throw new TypeError("A DataTable action function is required.");
        }

        return async (context = EMPTY_OBJECT) => {
          const externalSignal = context.signal;

          if (externalSignal?.aborted) {
            throw new DOMException("Operation aborted.", "AbortError");
          }

          return notification.runAsync(
            async ({ signal }) => {
              const controller = new AbortController();

              const abort = () => controller.abort();

              if (signal.aborted || externalSignal?.aborted) {
                controller.abort();
              }

              signal.addEventListener("abort", abort, { once: true });

              externalSignal?.addEventListener("abort", abort, { once: true });

              try {
                if (controller.signal.aborted) {
                  throw new DOMException("Operation aborted.", "AbortError");
                }

                const result = await action({
                  ...context,
                  signal: controller.signal,
                });

                if (controller.signal.aborted) {
                  throw new DOMException("Operation aborted.", "AbortError");
                }

                return result;
              } finally {
                signal.removeEventListener("abort", abort);

                externalSignal?.removeEventListener("abort", abort);
              }
            },
            {
              loadingMessage: "Processing records...",

              successMessage: "Operation completed successfully.",

              errorMessage: "The operation could not be completed.",

              rejectFalse: true,

              ...options,
            },
          );
        };
      },
    }),
    [notification],
  );
}

/* =========================================================
 * 26. Form notification hook
 * ======================================================= */

export function useFormNotifications() {
  const notification = useNotification();

  return useMemo(
    () => ({
      saved: (options) =>
        notification.success("Changes saved successfully.", options),

      validationFailed: (options) =>
        notification.showPreset("VALIDATION_FAILED", options),

      discarded: (options) =>
        notification.info("Unsaved changes discarded.", options),

      submit: (operation, options = EMPTY_OBJECT) =>
        notification.runAsync(operation, {
          loadingMessage: "Saving changes...",

          successMessage: "Changes saved successfully.",

          errorMessage: "Unable to save changes. Please try again.",

          rejectFalse: true,

          ...options,
        }),

      error: notification.error,
    }),
    [notification],
  );
}

/* =========================================================
 * 27. Clipboard notification hook
 * ======================================================= */

export function useClipboardNotifications() {
  const notification = useNotification();

  const copy = useCallback(
    async (
      value,
      {
        successMessage = "Copied to clipboard.",
        errorMessage = "Unable to copy to clipboard.",
        showNotification = true,
      } = {},
    ) => {
      if (typeof value !== "string" || !value.length) {
        return false;
      }

      if (
        typeof navigator === "undefined" ||
        typeof navigator.clipboard?.writeText !== "function"
      ) {
        if (showNotification) {
          notification.error(errorMessage);
        }

        return false;
      }

      try {
        await navigator.clipboard.writeText(value);

        if (showNotification) {
          notification.success(successMessage);
        }

        return true;
      } catch {
        if (showNotification) {
          notification.error(errorMessage);
        }

        return false;
      }
    },
    [notification],
  );

  return {
    copy,
  };
}

/* =========================================================
 * 28. Configuration validation
 * ======================================================= */

export function validateNotificationConfiguration(
  configuration = EMPTY_OBJECT,
) {
  const errors = [];

  const warnings = [];

  if (!isRecord(configuration)) {
    return {
      valid: false,
      errors: ["Configuration must be an object."],
      warnings,
    };
  }

  if (
    configuration.maxVisible !== undefined &&
    (!Number.isSafeInteger(configuration.maxVisible) ||
      configuration.maxVisible < 1 ||
      configuration.maxVisible > 10)
  ) {
    errors.push("maxVisible must be an integer between 1 and 10.");
  }

  if (
    configuration.maxQueueSize !== undefined &&
    (!Number.isSafeInteger(configuration.maxQueueSize) ||
      configuration.maxQueueSize < 1 ||
      configuration.maxQueueSize > 1000)
  ) {
    errors.push("maxQueueSize must be an integer between 1 and 1000.");
  }

  if (
    configuration.maxVisible !== undefined &&
    configuration.maxQueueSize !== undefined &&
    configuration.maxVisible > configuration.maxQueueSize
  ) {
    warnings.push("maxVisible exceeds the total queue capacity.");
  }

  ["position", "mobilePosition"].forEach((key) => {
    if (
      configuration[key] !== undefined &&
      !Object.values(NOTIFICATION_POSITIONS).includes(configuration[key])
    ) {
      errors.push(`${key} is not a supported position.`);
    }
  });

  if (
    configuration.duplicateWindowMs !== undefined &&
    (!Number.isSafeInteger(configuration.duplicateWindowMs) ||
      configuration.duplicateWindowMs < 0 ||
      configuration.duplicateWindowMs > 60000)
  ) {
    errors.push("duplicateWindowMs must be between 0 and 60000.");
  }

  [
    "maximumWidth",
    "desktopOffset",
    "mobileOffset",
    "gap",
    "transitionDuration",
  ].forEach((key) => {
    if (
      configuration[key] !== undefined &&
      (!Number.isFinite(configuration[key]) || configuration[key] < 0)
    ) {
      errors.push(`${key} must be a non-negative finite number.`);
    }
  });

  [
    "onNotificationOpen",
    "onNotificationClose",
    "onQueueOverflow",
    "onObserverError",
  ].forEach((key) => {
    if (
      configuration[key] !== undefined &&
      configuration[key] !== null &&
      typeof configuration[key] !== "function"
    ) {
      errors.push(`${key} must be a function.`);
    }
  });

  return Object.freeze({
    valid: errors.length === 0,

    errors: Object.freeze(errors),

    warnings: Object.freeze(warnings),
  });
}

/* =========================================================
 * 29. Notification diagnostics
 * ======================================================= */

export function getNotificationDiagnostics() {
  return Object.freeze({
    component: "NotificationProvider",

    version: NOTIFICATION_VERSION,

    framework: "React JSX",

    designSystem: "Material UI",

    types: Object.values(NOTIFICATION_TYPES),

    variants: Object.values(NOTIFICATION_VARIANTS),

    positions: Object.values(NOTIFICATION_POSITIONS),

    capabilities: Object.freeze({
      centralizedContext: true,

      reusableHooks: true,

      snackbarNotifications: true,

      alertNotifications: true,

      notificationQueue: true,

      duplicatePrevention: true,

      persistentNotifications: true,

      configurableAutoDismiss: true,

      manualDismissal: true,

      pauseOnHover: true,

      pauseOnFocus: true,

      pauseOnWindowBlur: true,

      notificationUpdates: true,

      asynchronousOperations: true,

      duplicateOperationPrevention: true,

      cooperativeCancellation: true,

      loadingToSuccessTransition: true,

      loadingToErrorTransition: true,

      customActions: true,

      customContent: true,

      safeClassifiedErrorMessages: true,

      responsivePositioning: true,

      centralizedTheme: true,

      lightTheme: true,

      darkTheme: true,

      systemTheme: true,

      rtlAwarePositioning: true,

      reducedMotion: true,

      liveRegionAnnouncements: true,

      keyboardAccessibleActions: true,

      dataTableIntegrationHook: true,

      projectNotifications: true,

      cadNotifications: true,

      gemstoneNotifications: true,

      materialNotifications: true,

      manufacturingNotifications: true,

      importExportNotifications: true,

      additionalDependencies: false,

      automaticBackendMutations: false,

      persistentNotificationHistory: false,

      globalProviderMounted: false,
    }),

    verification: Object.freeze({
      sourceCodeDelivered: true,

      localImplementationVerified: false,

      dependencyResolutionVerified: false,

      runtimeVerified: false,

      integrationVerified: false,

      accessibilityCertified: false,

      automatedTestingDeferred: true,
    }),
  });
}

/* =========================================================
 * 30. Compatibility aliases
 * ======================================================= */

export const AppNotificationProvider = NotificationProvider;

export const GlobalNotificationProvider = NotificationProvider;

export const SnackbarProvider = NotificationProvider;

export const ToastProvider = NotificationProvider;

export const useToast = useNotification;

export const useAppNotification = useNotification;

export const useGlobalNotification = useNotification;

export const useNotificationContext = useNotification;

/* =========================================================
 * 31. Centralized notification utilities
 * ======================================================= */

export const notificationService = Object.freeze({
  version: NOTIFICATION_VERSION,

  defaults: NOTIFICATION_DEFAULTS,

  types: NOTIFICATION_TYPES,

  variants: NOTIFICATION_VARIANTS,

  positions: NOTIFICATION_POSITIONS,

  durations: NOTIFICATION_DURATIONS,

  presets: NOTIFICATION_PRESETS,

  closeReasons: NOTIFICATION_CLOSE_REASONS,

  icons: NOTIFICATION_ICON_REGISTRY,

  createId: createNotificationId,

  normalizeId: normalizeNotificationId,

  normalizeType: normalizeNotificationType,

  normalizeVariant: normalizeNotificationVariant,

  normalizePosition: normalizeNotificationPosition,

  normalizeDuration: normalizeNotificationDuration,

  normalizeAction: normalizeNotificationAction,

  normalizeNotification,

  createDuplicateKey: createNotificationDuplicateKey,

  findDuplicate: findDuplicateNotification,

  resolveErrorMessage: resolveNotificationErrorMessage,

  isAbortError: isNotificationAbortError,

  resolvePosition: resolveNotificationPosition,

  resolveThemeTokens: resolveNotificationThemeTokens,

  createViewportStyles: createNotificationViewportStyles,

  createStyles: createNotificationStyles,

  validateConfiguration: validateNotificationConfiguration,

  getDiagnostics: getNotificationDiagnostics,
});

/* =========================================================
 * 32. Implementation status and decisions
 *
 * Source code delivery: Provided.
 * Local implementation: Unverified.
 * Runtime verification: Pending.
 * Existing source files modified: None.
 * Additional dependencies: None.
 * Automated tests: Deferred.
 *
 * 1. The provider must subsequently be mounted inside
 *    AppProviders.jsx, below the centralized theme provider.
 *    This integration is intentionally not performed here.
 *
 * 2. The queue uses FIFO ordering, with three visible
 *    notifications and 100 total records by default.
 *
 * 3. Queue overflow rejects new notifications rather than
 *    silently deleting existing persistent notifications.
 *
 * 4. Persistent notifications occupy visible slots until
 *    dismissed or updated. They can delay queued messages.
 *
 * 5. Notifications are held in memory only. Refreshing the
 *    application clears notification history.
 *
 * 6. Duplicate notifications return an existing ID while
 *    active, or null when recently dismissed.
 *
 * 7. Duplicate asynchronous operations share the original
 *    promise when an identical operationKey is supplied.
 *
 * 8. AbortController cancellation is cooperative and does
 *    not guarantee cancellation of server-side mutations.
 *
 * 9. runAsync rethrows operation failures. Consumers must
 *    handle rejected promises.
 *
 * 10. Loading notifications are persistent by default.
 *
 * 11. Notification dismissal does not cancel the associated
 *     asynchronous operation.
 *
 * 12. If a notification was dismissed or rejected because
 *     of queue capacity, runAsync does not recreate it when
 *     the operation completes.
 *
 * 13. Explicit custom messages, React content and callback
 *     options must contain only public-safe information.
 *
 * 14. Escape handling is restricted to focused notifications
 *     to avoid interfering with CAD workspace shortcuts.
 *
 * 15. Notifications are removed immediately on dismissal.
 *     Exit animations are not retained after removal.
 *
 * 16. Reduced-motion loading indicators use a static visual
 *     indicator, not a measured completion percentage.
 *
 * 17. DataTable integration is provided through a reusable
 *     hook. Existing DataTable callbacks are unchanged.
 *     Avoid reporting the same failure through both
 *     wrapAction and onActionError.
 *
 * 18. Snackbar compatibility aliases cover the implemented
 *     API only; they are not a full notistack replacement.
 *
 * 19. RTL positioning follows theme.direction. Full RTL
 *     styling depends on the existing application setup.
 *
 * 20. Keyboard focus restoration after notification removal,
 *     screen-reader announcement behavior and interaction
 *     with modal focus traps require browser verification.
 *
 * 21. Queue timers and asynchronous lifecycle behavior have
 *     not been tested in the local application.
 *
 * 22. No backend, CAD kernel, geometry validation or
 *     manufacturing business logic has been modified.
 *
 * 23. Domain notification hooks report caller-supplied
 *     operation outcomes. They do not establish successful
 *     persistence or manufacturing certification themselves.
 * ======================================================= */

export default NotificationProvider;

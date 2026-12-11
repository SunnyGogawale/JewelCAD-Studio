/**
 * JewelCAD Studio
 * Phase 2 — Reusable UI Components
 *
 * File: web/src/components/common/PageHeader.jsx
 *
 * Responsive page header integrated with the existing
 * centralized Material UI theme.
 *
 * No additional dependencies required.
 */

import {
  forwardRef,
  isValidElement,
  memo,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  Box,
  Breadcrumbs,
  Button,
  Chip,
  CircularProgress,
  Divider,
  IconButton,
  Link,
  Paper,
  Skeleton,
  Stack,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";

import {
  ArrowBackRounded,
  ArrowForwardRounded,
  CheckCircleOutlineRounded,
  ChevronLeftRounded,
  ChevronRightRounded,
  ErrorOutlineRounded,
  HomeRounded,
  InfoOutlined,
  RefreshRounded,
  WarningAmberRounded,
} from "@mui/icons-material";

import { Link as RouterLink, useInRouterContext } from "react-router-dom";

import { alpha } from "@mui/material/styles";

import {
  DEFAULT_REGISTERED_PATHS,
  normalizeNavigationPath,
  createRegisteredPathSet,
} from "../../config/navigationConfig";

/* =========================================================
 * 1. Component constants
 * ======================================================= */

export const PAGE_HEADER_VERSION = "1.0.0";

export const PAGE_HEADER_VARIANTS = Object.freeze({
  STANDARD: "standard",
  COMPACT: "compact",
  WORKSPACE: "workspace",
  ELEVATED: "elevated",
});

export const PAGE_HEADER_STATUS = Object.freeze({
  ACTIVE: "active",
  INACTIVE: "inactive",
  SUCCESS: "success",
  WARNING: "warning",
  ERROR: "error",
  INFO: "info",
  DRAFT: "draft",
  PENDING: "pending",
  APPROVED: "approved",
  REJECTED: "rejected",
  ARCHIVED: "archived",
  PROCESSING: "processing",
  READY: "ready",
  UNKNOWN: "unknown",
});

export const PAGE_HEADER_DEFAULTS = Object.freeze({
  title: "",
  subtitle: "",
  description: "",

  variant: PAGE_HEADER_VARIANTS.STANDARD,

  loading: false,
  refreshing: false,
  disabled: false,

  showBreadcrumbs: true,
  showHomeBreadcrumb: false,
  showBackButton: false,
  showRefreshButton: false,
  showDivider: false,

  sticky: false,
  stickyOffset: 0,

  maximumBreadcrumbs: 5,

  minimumTouchTarget: 44,

  iconSize: 26,

  titleComponent: "h1",

  backLabel: "Go back",
  refreshLabel: "Refresh page",
  homeLabel: "Dashboard",

  homePath: "/dashboard",

  enforceRegisteredRoutes: true,
});

export const PAGE_HEADER_TEST_IDS = Object.freeze({
  root: "page-header",
  title: "page-header-title",
  subtitle: "page-header-subtitle",
  description: "page-header-description",
  icon: "page-header-icon",
  breadcrumbs: "page-header-breadcrumbs",
  actions: "page-header-actions",
  primaryAction: "page-header-primary-action",
  secondaryAction: "page-header-secondary-action",
  backButton: "page-header-back-button",
  refreshButton: "page-header-refresh-button",
  status: "page-header-status",
  loading: "page-header-loading",
  divider: "page-header-divider",
  additionalContent: "page-header-additional-content",
  actionError: "page-header-action-error",
});

/* =========================================================
 * 2. Status configuration
 * ======================================================= */

export const PAGE_HEADER_STATUS_CONFIG = Object.freeze({
  active: Object.freeze({
    label: "Active",
    color: "success",
    icon: CheckCircleOutlineRounded,
  }),

  inactive: Object.freeze({
    label: "Inactive",
    color: "default",
    icon: null,
  }),

  success: Object.freeze({
    label: "Success",
    color: "success",
    icon: CheckCircleOutlineRounded,
  }),

  warning: Object.freeze({
    label: "Warning",
    color: "warning",
    icon: WarningAmberRounded,
  }),

  error: Object.freeze({
    label: "Error",
    color: "error",
    icon: ErrorOutlineRounded,
  }),

  info: Object.freeze({
    label: "Information",
    color: "info",
    icon: InfoOutlined,
  }),

  draft: Object.freeze({
    label: "Draft",
    color: "default",
    icon: null,
  }),

  pending: Object.freeze({
    label: "Pending",
    color: "warning",
    icon: null,
  }),

  approved: Object.freeze({
    label: "Approved",
    color: "success",
    icon: CheckCircleOutlineRounded,
  }),

  rejected: Object.freeze({
    label: "Rejected",
    color: "error",
    icon: ErrorOutlineRounded,
  }),

  archived: Object.freeze({
    label: "Archived",
    color: "default",
    icon: null,
  }),

  processing: Object.freeze({
    label: "Processing",
    color: "info",
    icon: null,
  }),

  ready: Object.freeze({
    label: "Ready",
    color: "success",
    icon: CheckCircleOutlineRounded,
  }),

  unknown: Object.freeze({
    label: "Unknown",
    color: "default",
    icon: null,
  }),
});

const ALLOWED_CHIP_COLORS = Object.freeze([
  "default",
  "primary",
  "secondary",
  "success",
  "warning",
  "error",
  "info",
]);

const ALLOWED_BUTTON_COLORS = Object.freeze([
  "inherit",
  "primary",
  "secondary",
  "success",
  "warning",
  "error",
  "info",
]);

const ALLOWED_BUTTON_VARIANTS = Object.freeze([
  "contained",
  "outlined",
  "text",
]);

const ALLOWED_TITLE_COMPONENTS = Object.freeze([
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "div",
  "p",
]);

/* =========================================================
 * 3. General utilities
 * ======================================================= */

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function normalizeText(value, fallback = "") {
  if (typeof value === "string") {
    return value.trim();
  }

  if (typeof value === "number" && Number.isFinite(value)) {
    return String(value);
  }

  return fallback;
}

function normalizeNumber(value, fallback, minimum, maximum) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return fallback;
  }

  return Math.min(maximum, Math.max(minimum, value));
}

function normalizeBoolean(value, fallback) {
  return typeof value === "boolean" ? value : fallback;
}

function hasContent(value) {
  return (
    value !== null && value !== undefined && value !== false && value !== ""
  );
}

function isRenderableIcon(value) {
  return (
    isValidElement(value) ||
    typeof value === "function" ||
    (isRecord(value) && Boolean(value.$$typeof))
  );
}

function normalizeIcon(value) {
  return isRenderableIcon(value) ? value : null;
}

function renderIcon(icon, props = {}) {
  if (isValidElement(icon)) {
    return icon;
  }

  if (isRenderableIcon(icon)) {
    const IconComponent = icon;

    return <IconComponent aria-hidden="true" focusable="false" {...props} />;
  }

  return null;
}

function flattenSx(value) {
  if (!value) {
    return [];
  }

  if (Array.isArray(value)) {
    return value.flatMap(flattenSx);
  }

  return [value];
}

export function mergePageHeaderSx(...values) {
  return values.flatMap(flattenSx);
}

/* =========================================================
 * 4. Variant normalization
 * ======================================================= */

export function normalizePageHeaderVariant(value) {
  const variant = normalizeText(
    value,
    PAGE_HEADER_DEFAULTS.variant,
  ).toLowerCase();

  return Object.values(PAGE_HEADER_VARIANTS).includes(variant)
    ? variant
    : PAGE_HEADER_DEFAULTS.variant;
}

export function normalizePageHeaderTitleComponent(value) {
  return ALLOWED_TITLE_COMPONENTS.includes(value)
    ? value
    : PAGE_HEADER_DEFAULTS.titleComponent;
}

/* =========================================================
 * 5. Status normalization
 * ======================================================= */

export function normalizePageHeaderStatus(value) {
  if (!value) {
    return null;
  }

  const source = isRecord(value) ? value : { value };

  const requestedStatus = normalizeText(
    source.value ?? source.status ?? source.type,
    PAGE_HEADER_STATUS.UNKNOWN,
  ).toLowerCase();

  const status = Object.hasOwn(PAGE_HEADER_STATUS_CONFIG, requestedStatus)
    ? requestedStatus
    : PAGE_HEADER_STATUS.UNKNOWN;

  const configuration = PAGE_HEADER_STATUS_CONFIG[status];

  const label = normalizeText(source.label) || configuration.label;

  const color = ALLOWED_CHIP_COLORS.includes(source.color)
    ? source.color
    : configuration.color;

  const variant = source.variant === "outlined" ? "outlined" : "filled";

  const icon =
    source.showIcon === false
      ? null
      : normalizeIcon(source.icon ?? configuration.icon);

  return Object.freeze({
    value: status,

    label,

    color,

    variant,

    icon,

    hidden: source.hidden === true,

    loading:
      source.loading === true || status === PAGE_HEADER_STATUS.PROCESSING,

    ariaLabel: normalizeText(source.ariaLabel) || `Status: ${label}`,
  });
}

/* =========================================================
 * 6. Registered navigation validation
 * ======================================================= */

export function resolvePageHeaderNavigation(path, options = {}) {
  const normalizedPath = normalizeNavigationPath(path);

  if (
    typeof normalizedPath !== "string" ||
    !normalizedPath.startsWith("/") ||
    normalizedPath.startsWith("//")
  ) {
    return Object.freeze({
      valid: false,
      registered: false,
      allowed: false,
      path: null,
      reason: "Invalid navigation path",
    });
  }

  const {
    registeredPaths = DEFAULT_REGISTERED_PATHS,

    enforceRegisteredRoutes = PAGE_HEADER_DEFAULTS.enforceRegisteredRoutes,
  } = options;

  const registeredPathSet = createRegisteredPathSet(registeredPaths);

  const registered = registeredPathSet.has(normalizedPath);

  const allowed = !enforceRegisteredRoutes || registered;

  return Object.freeze({
    valid: true,

    registered,

    allowed,

    path: normalizedPath,

    reason: allowed ? null : "Route is not currently available",
  });
}

/* =========================================================
 * 7. Breadcrumb normalization
 * ======================================================= */

export function normalizePageHeaderBreadcrumb(value, options = {}) {
  if (typeof value !== "string" && !isRecord(value)) {
    return null;
  }

  const source = isRecord(value) ? value : { label: value };

  const label = normalizeText(source.label ?? source.title ?? source.name);

  if (!label || source.hidden === true) {
    return null;
  }

  const navigation = resolvePageHeaderNavigation(
    source.path ?? source.to,
    options,
  );

  return Object.freeze({
    id: normalizeText(source.id, navigation.path || label),

    label,

    path: navigation.path,

    registered: navigation.registered,

    available: navigation.allowed,

    disabled: source.disabled === true,

    current: source.current === true || source.active === true,

    icon: normalizeIcon(source.icon),

    onClick: typeof source.onClick === "function" ? source.onClick : null,
  });
}

export function normalizePageHeaderBreadcrumbs(breadcrumbs, options = {}) {
  if (!Array.isArray(breadcrumbs)) {
    return [];
  }

  const items = [];

  const identifiers = new Set();

  for (const value of breadcrumbs) {
    const item = normalizePageHeaderBreadcrumb(value, options);

    if (!item || identifiers.has(item.id)) {
      continue;
    }

    identifiers.add(item.id);

    items.push(item);
  }

  return items;
}

export function createPageHeaderBreadcrumbs({
  breadcrumbs = [],
  title = "",
  showHomeBreadcrumb = false,
  homeLabel = PAGE_HEADER_DEFAULTS.homeLabel,
  homePath = PAGE_HEADER_DEFAULTS.homePath,
  appendCurrentPage = true,
  registeredPaths = DEFAULT_REGISTERED_PATHS,
  enforceRegisteredRoutes = true,
} = {}) {
  const options = {
    registeredPaths,
    enforceRegisteredRoutes,
  };

  let items = normalizePageHeaderBreadcrumbs(breadcrumbs, options);

  if (showHomeBreadcrumb) {
    const home = normalizePageHeaderBreadcrumb(
      {
        id: "page-header-home",
        label: homeLabel,
        path: homePath,
        icon: HomeRounded,
      },
      options,
    );

    if (home && !items.some((item) => item.path && item.path === home.path)) {
      items = [home, ...items];
    }
  }

  const pageTitle = normalizeText(title);

  if (appendCurrentPage && pageTitle) {
    const lastItem = items.at(-1);

    if (!lastItem || lastItem.label.toLowerCase() !== pageTitle.toLowerCase()) {
      items.push({
        id: "page-header-current-page",

        label: pageTitle,

        path: null,

        registered: false,

        available: false,

        disabled: false,

        current: true,

        icon: null,

        onClick: null,
      });
    }
  }

  return items.map((item, index) =>
    Object.freeze({
      ...item,

      current: index === items.length - 1,
    }),
  );
}

/* =========================================================
 * 8. Action normalization
 * ======================================================= */

export function normalizePageHeaderAction(value, options = {}) {
  if (!isRecord(value)) {
    return null;
  }

  const {
    defaultVariant = "outlined",
    defaultColor = "primary",
    registeredPaths = DEFAULT_REGISTERED_PATHS,
    enforceRegisteredRoutes = true,
  } = options;

  const label = normalizeText(value.label ?? value.title ?? value.text);

  if (!label || value.hidden === true) {
    return null;
  }

  const requestedPath = value.path ?? value.to;

  const hasPath = requestedPath !== undefined && requestedPath !== null;

  const navigation = resolvePageHeaderNavigation(requestedPath, {
    registeredPaths,
    enforceRegisteredRoutes,
  });

  const onClick = typeof value.onClick === "function" ? value.onClick : null;

  const variant = ALLOWED_BUTTON_VARIANTS.includes(value.variant)
    ? value.variant
    : defaultVariant;

  const color = ALLOWED_BUTTON_COLORS.includes(value.color)
    ? value.color
    : defaultColor;

  const disabled =
    value.disabled === true ||
    (hasPath && !navigation.allowed) ||
    (!onClick && !navigation.allowed);

  return Object.freeze({
    id: normalizeText(value.id, label),

    label,

    ariaLabel: normalizeText(value.ariaLabel) || label,

    tooltip: normalizeText(value.tooltip),

    variant,

    color,

    startIcon: normalizeIcon(value.startIcon ?? value.icon),

    endIcon: normalizeIcon(value.endIcon),

    loading: value.loading === true,

    disabled,

    disabledReason:
      normalizeText(value.disabledReason) ||
      (hasPath && !navigation.allowed ? navigation.reason : null),

    path: navigation.allowed ? navigation.path : null,

    onClick,

    fullWidth: value.fullWidth === true,

    sx: value.sx,
  });
}

export function normalizePageHeaderActions(actions, options = {}) {
  const values = Array.isArray(actions) ? actions : actions ? [actions] : [];

  const items = [];

  const identifiers = new Set();

  for (const value of values) {
    const item = normalizePageHeaderAction(value, options);

    if (!item || identifiers.has(item.id)) {
      continue;
    }

    identifiers.add(item.id);

    items.push(item);
  }

  return items;
}

/* =========================================================
 * 9. Centralized theme integration
 * ======================================================= */

export function resolvePageHeaderThemeTokens(theme, options = {}) {
  const jewelcad = theme.jewelcad ?? {};

  const layout = jewelcad.layout ?? {};

  const accessibility = jewelcad.accessibility ?? {};

  const metadata = jewelcad.metadata ?? {};

  const minimumTouchTarget = normalizeNumber(
    accessibility.minimumTouchTarget ?? accessibility.minTouchTarget,
    PAGE_HEADER_DEFAULTS.minimumTouchTarget,
    44,
    64,
  );

  const panelRadius = normalizeNumber(
    layout.panelRadius ?? theme.shape.borderRadius,
    8,
    0,
    32,
  );

  const transitionDuration = normalizeNumber(
    theme.transitions.duration.short,
    200,
    0,
    1000,
  );

  return Object.freeze({
    mode: theme.palette.mode,

    direction: theme.direction,

    minimumTouchTarget,

    panelRadius,

    transitionDuration,

    reducedMotion:
      options.reducedMotion === true ||
      metadata.reducedMotion === true ||
      accessibility.reducedMotion === true,

    colors: Object.freeze({
      background: theme.palette.background.default,

      surface: theme.palette.background.paper,

      text: theme.palette.text.primary,

      secondaryText: theme.palette.text.secondary,

      primary: theme.palette.primary.main,

      divider: theme.palette.divider,

      disabled: theme.palette.text.disabled,

      focus: theme.palette.primary.main,
    }),
  });
}

/* =========================================================
 * 10. Responsive dimensions
 * ======================================================= */

export function resolvePageHeaderDimensions(variant, options = {}) {
  const normalizedVariant = normalizePageHeaderVariant(variant);

  const compact = normalizedVariant === PAGE_HEADER_VARIANTS.COMPACT;

  const workspace = normalizedVariant === PAGE_HEADER_VARIANTS.WORKSPACE;

  return Object.freeze({
    iconSize: normalizeNumber(
      options.iconSize,
      compact || workspace ? 22 : 26,
      16,
      48,
    ),

    iconContainerSize: compact || workspace ? 44 : 56,

    minimumTouchTarget: normalizeNumber(
      options.minimumTouchTarget,
      PAGE_HEADER_DEFAULTS.minimumTouchTarget,
      44,
      64,
    ),

    contentGap: compact || workspace ? 1.5 : 2,

    actionGap: 1,

    verticalPadding: compact || workspace ? 1.5 : 2.5,

    horizontalPadding: compact || workspace ? 1.5 : 2.5,

    titleVariant: compact || workspace ? "h6" : "h4",
  });
}

/* =========================================================
 * 11. Centralized component styles
 * ======================================================= */

export function createPageHeaderStyles(theme, options = {}) {
  const {
    variant = PAGE_HEADER_DEFAULTS.variant,
    sticky = false,
    stickyOffset = 0,
    reducedMotion = false,
    dimensions = {},
  } = options;

  const tokens = resolvePageHeaderThemeTokens(theme, { reducedMotion });

  const sizes = resolvePageHeaderDimensions(variant, {
    minimumTouchTarget: tokens.minimumTouchTarget,

    ...dimensions,
  });

  const elevated = variant === PAGE_HEADER_VARIANTS.ELEVATED;

  const workspace = variant === PAGE_HEADER_VARIANTS.WORKSPACE;

  const transition = tokens.reducedMotion
    ? "none"
    : theme.transitions.create(
        ["background-color", "border-color", "box-shadow", "color"],
        {
          duration: tokens.transitionDuration,
        },
      );

  const focusStyles = {
    "&:focus-visible, &.Mui-focusVisible": {
      outline: `2px solid ${tokens.colors.focus}`,

      outlineOffset: "3px",
    },
  };

  return {
    root: {
      position: sticky ? "sticky" : "relative",

      top: sticky ? normalizeNumber(stickyOffset, 0, 0, 500) : undefined,

      zIndex: sticky ? theme.zIndex.appBar - 1 : "auto",

      display: "flex",

      flexDirection: "column",

      width: "100%",

      minWidth: 0,

      boxSizing: "border-box",

      gap: sizes.contentGap,

      px:
        elevated || workspace
          ? {
              xs: 1.5,
              sm: sizes.horizontalPadding,
            }
          : 0,

      py: elevated || workspace ? sizes.verticalPadding : 0,

      backgroundColor:
        elevated || workspace || sticky ? tokens.colors.surface : "transparent",

      border:
        elevated || workspace ? `1px solid ${tokens.colors.divider}` : "none",

      borderRadius: elevated || workspace ? `${tokens.panelRadius}px` : 0,

      boxShadow: elevated ? theme.shadows[1] : "none",

      backgroundImage: "none",

      transition,

      "@media (prefers-reduced-motion: reduce)": {
        transition: "none",
      },
    },

    mainRow: {
      display: "flex",

      flexDirection: {
        xs: "column",
        md: "row",
      },

      alignItems: {
        xs: "stretch",
        md: "center",
      },

      justifyContent: "space-between",

      gap: {
        xs: 2,
        md: 3,
      },

      minWidth: 0,
    },

    headingGroup: {
      display: "flex",

      alignItems: "flex-start",

      flex: "1 1 auto",

      gap: {
        xs: 1.25,
        sm: 2,
      },

      minWidth: 0,
    },

    headingContent: {
      display: "flex",

      flexDirection: "column",

      flex: "1 1 auto",

      gap: 0.5,

      minWidth: 0,
    },

    titleRow: {
      display: "flex",

      flexWrap: "wrap",

      alignItems: "center",

      columnGap: 1.25,

      rowGap: 0.75,

      minWidth: 0,
    },

    title: {
      color: tokens.colors.text,

      fontWeight: 700,

      letterSpacing: "-0.025em",

      lineHeight: 1.25,

      overflowWrap: "anywhere",

      minWidth: 0,

      maxWidth: "100%",

      ...(sizes.titleVariant === "h4"
        ? {
            fontSize: {
              xs: "1.375rem",
              sm: "1.625rem",
              md: "1.875rem",
            },
          }
        : {}),
    },

    subtitle: {
      color: tokens.colors.secondaryText,

      fontWeight: 500,

      lineHeight: 1.5,

      overflowWrap: "anywhere",
    },

    description: {
      color: tokens.colors.secondaryText,

      lineHeight: 1.65,

      maxWidth: "80ch",

      overflowWrap: "anywhere",
    },

    iconContainer: {
      display: "inline-flex",

      alignItems: "center",

      justifyContent: "center",

      flexShrink: 0,

      width: {
        xs: Math.min(sizes.iconContainerSize, 44),

        sm: sizes.iconContainerSize,
      },

      height: {
        xs: Math.min(sizes.iconContainerSize, 44),

        sm: sizes.iconContainerSize,
      },

      borderRadius: `${tokens.panelRadius}px`,

      color: tokens.colors.primary,

      backgroundColor: alpha(
        tokens.colors.primary,
        tokens.mode === "dark" ? 0.16 : 0.09,
      ),

      border: `1px solid ${alpha(tokens.colors.primary, 0.18)}`,

      "& .MuiSvgIcon-root": {
        fontSize: sizes.iconSize,
      },
    },

    breadcrumbs: {
      minWidth: 0,

      color: tokens.colors.secondaryText,

      "& .MuiBreadcrumbs-ol": {
        flexWrap: "wrap",

        rowGap: 0.5,
      },

      "& .MuiBreadcrumbs-li": {
        minWidth: 0,

        maxWidth: "100%",
      },

      "& .MuiBreadcrumbs-separator": {
        mx: 0.5,
      },
    },

    breadcrumbLink: {
      display: "inline-flex",

      alignItems: "center",

      gap: 0.5,

      minWidth: 0,

      maxWidth: "100%",

      fontSize: "0.8125rem",

      fontWeight: 500,

      color: tokens.colors.secondaryText,

      overflowWrap: "anywhere",

      textDecoration: "none",

      borderRadius: "4px",

      "&:hover": {
        color: tokens.colors.primary,

        textDecoration: "underline",
      },

      "& .MuiSvgIcon-root": {
        fontSize: 16,
      },

      ...focusStyles,
    },

    breadcrumbCurrent: {
      display: "inline-flex",

      alignItems: "center",

      gap: 0.5,

      fontSize: "0.8125rem",

      fontWeight: 600,

      color: tokens.colors.text,

      overflowWrap: "anywhere",
    },

    breadcrumbDisabled: {
      fontSize: "0.8125rem",

      color: tokens.colors.disabled,

      overflowWrap: "anywhere",
    },

    actions: {
      display: "flex",

      alignItems: "center",

      justifyContent: {
        xs: "flex-start",
        md: "flex-end",
      },

      flexWrap: "wrap",

      flexShrink: 0,

      gap: sizes.actionGap,

      minWidth: 0,

      maxWidth: "100%",
    },

    actionButton: {
      minHeight: sizes.minimumTouchTarget,

      maxWidth: "100%",

      minWidth: 0,

      px: 2,

      py: 1,

      borderRadius: `${tokens.panelRadius}px`,

      fontWeight: 600,

      textTransform: "none",

      whiteSpace: "normal",

      overflowWrap: "anywhere",

      boxShadow: "none",

      transition,

      "&:hover": {
        boxShadow: "none",
      },

      ...focusStyles,
    },

    iconButton: {
      width: sizes.minimumTouchTarget,

      height: sizes.minimumTouchTarget,

      flexShrink: 0,

      borderRadius: `${tokens.panelRadius}px`,

      border: `1px solid ${tokens.colors.divider}`,

      color: tokens.colors.secondaryText,

      transition,

      "&:hover": {
        color: tokens.colors.primary,

        backgroundColor: alpha(tokens.colors.primary, 0.08),
      },

      ...focusStyles,
    },

    status: {
      maxWidth: "100%",

      height: "auto",

      minHeight: 26,

      fontWeight: 600,

      "& .MuiChip-label": {
        display: "block",

        whiteSpace: "normal",

        overflowWrap: "anywhere",

        py: 0.25,
      },
    },

    divider: {
      borderColor: tokens.colors.divider,
    },

    additionalContent: {
      width: "100%",

      minWidth: 0,
    },

    error: {
      color: theme.palette.error.main,

      fontSize: "0.8125rem",

      overflowWrap: "anywhere",
    },

    visuallyHidden: {
      position: "absolute",

      width: 1,

      height: 1,

      padding: 0,

      margin: "-1px",

      overflow: "hidden",

      clip: "rect(0, 0, 0, 0)",

      whiteSpace: "nowrap",

      border: 0,
    },
  };
}

/* =========================================================
 * 12. Async action controller
 *
 * Prevents duplicate execution while an action is pending.
 * Existing application business logic remains in callbacks.
 * ======================================================= */

export function usePageHeaderAction({
  handler,
  disabled = false,
  externalLoading = false,
  onError,
  errorMessage = "Unable to complete this action.",
} = {}) {
  const mountedRef = useRef(false);

  const pendingRef = useRef(false);

  const [pending, setPending] = useState(false);

  const [error, setError] = useState(null);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const execute = useCallback(
    async (event) => {
      if (
        disabled ||
        externalLoading ||
        pendingRef.current ||
        typeof handler !== "function"
      ) {
        return false;
      }

      pendingRef.current = true;

      if (mountedRef.current) {
        setPending(true);

        setError(null);
      }

      try {
        const result = await handler(event);

        return result !== false;
      } catch (caughtError) {
        if (mountedRef.current) {
          setError(errorMessage);
        }

        if (typeof onError === "function") {
          try {
            await onError(caughtError);
          } catch {
            // Error reporting must not create an
            // unhandled action rejection.
          }
        }

        return false;
      } finally {
        // eslint-disable-next-line require-atomic-updates
        pendingRef.current = false;

        if (mountedRef.current) {
          setPending(false);
        }
      }
    },
    [handler, disabled, externalLoading, onError, errorMessage],
  );

  return {
    execute,

    pending: pending || externalLoading,

    error,

    clearError,

    disabled: disabled || pending || externalLoading,
  };
}

/* =========================================================
 * 13. Navigation event helpers
 * ======================================================= */

export function isModifiedPageHeaderNavigation(event) {
  return Boolean(
    event?.metaKey ||
    event?.ctrlKey ||
    event?.shiftKey ||
    event?.altKey ||
    (typeof event?.button === "number" && event.button !== 0),
  );
}

/* =========================================================
 * 14. Accessible icon control
 * ======================================================= */

export const PageHeaderIconControl = memo(function PageHeaderIconControl({
  icon,
  label,
  loading = false,
  disabled = false,
  onClick,
  path,
  testId,
  styles,
  sx,
  reducedMotion = false,
}) {
  const inRouter = useInRouterContext();

  const isDisabled = disabled || loading;

  const linkProps =
    path && !isDisabled
      ? inRouter
        ? {
            component: RouterLink,
            to: path,
          }
        : {
            component: "a",
            href: path,
          }
      : {};

  return (
    <Tooltip title={label} enterDelay={350} disableInteractive>
      <Box
        component="span"
        sx={{
          display: "inline-flex",
          flexShrink: 0,
        }}
      >
        <IconButton
          {...linkProps}
          aria-label={label}
          aria-busy={loading || undefined}
          disabled={isDisabled}
          onClick={onClick}
          data-testid={testId}
          sx={mergePageHeaderSx(styles, sx)}
        >
          {loading ? (
            <CircularProgress
              size={19}
              color="inherit"
              disableShrink={reducedMotion}
              variant={reducedMotion ? "determinate" : "indeterminate"}
              value={reducedMotion ? 50 : undefined}
              aria-hidden="true"
            />
          ) : (
            renderIcon(icon, {
              fontSize: "small",
            })
          )}
        </IconButton>
      </Box>
    </Tooltip>
  );
});

/* =========================================================
 * 15. Breadcrumb component
 * ======================================================= */

export const PageHeaderBreadcrumbs = memo(function PageHeaderBreadcrumbs({
  items = [],
  maximumItems = 5,
  disabled = false,
  onNavigate,
  styles = {},
}) {
  const theme = useTheme();

  const inRouter = useInRouterContext();

  const handleClick = useCallback(
    (event, item) => {
      if (disabled || item.disabled || !item.available || item.current) {
        event.preventDefault();

        return;
      }

      if (isModifiedPageHeaderNavigation(event)) {
        return;
      }

      if (typeof item.onClick === "function") {
        const result = item.onClick(event, item);

        if (result === false) {
          event.preventDefault();

          return;
        }
      }

      if (typeof onNavigate === "function") {
        // The external navigation callback owns
        // navigation when supplied.
        event.preventDefault();

        onNavigate(item.path, {
          event,
          item,
          source: "breadcrumb",
        });
      }
    },
    [disabled, onNavigate],
  );

  if (!items.length) {
    return null;
  }

  const SeparatorIcon =
    theme.direction === "rtl" ? ChevronLeftRounded : ChevronRightRounded;

  return (
    <Breadcrumbs
      aria-label="Page breadcrumbs"
      maxItems={maximumItems}
      itemsBeforeCollapse={1}
      itemsAfterCollapse={2}
      expandText="Show full breadcrumb path"
      separator={
        <SeparatorIcon
          aria-hidden="true"
          sx={{
            fontSize: 16,
          }}
        />
      }
      data-testid={PAGE_HEADER_TEST_IDS.breadcrumbs}
      sx={styles.breadcrumbs}
    >
      {items.map((item) => {
        const icon = renderIcon(item.icon);

        if (item.current) {
          return (
            <Typography
              key={item.id}
              component="span"
              aria-current="page"
              sx={styles.breadcrumbCurrent}
            >
              {icon}
              {item.label}
            </Typography>
          );
        }

        if (disabled || item.disabled || !item.available) {
          return (
            <Typography
              key={item.id}
              component="span"
              aria-disabled="true"
              sx={styles.breadcrumbDisabled}
            >
              {item.label}
            </Typography>
          );
        }

        return (
          <Link
            key={item.id}
            component={inRouter ? RouterLink : "a"}
            {...(inRouter ? { to: item.path } : { href: item.path })}
            onClick={(event) => handleClick(event, item)}
            sx={styles.breadcrumbLink}
          >
            {icon}
            {item.label}
          </Link>
        );
      })}
    </Breadcrumbs>
  );
});

/* =========================================================
 * 16. Status chip
 * ======================================================= */

export const PageHeaderStatusChip = memo(function PageHeaderStatusChip({
  status,
  styles,
  sx,
  reducedMotion = false,
}) {
  const normalizedStatus = useMemo(
    () => normalizePageHeaderStatus(status),
    [status],
  );

  if (!normalizedStatus || normalizedStatus.hidden) {
    return null;
  }

  const icon = normalizedStatus.loading ? (
    <CircularProgress
      size={13}
      color="inherit"
      variant={reducedMotion ? "determinate" : "indeterminate"}
      value={reducedMotion ? 50 : undefined}
      aria-hidden="true"
    />
  ) : (
    renderIcon(normalizedStatus.icon, {
      fontSize: "small",
    })
  );

  return (
    <Chip
      size="small"
      label={normalizedStatus.label}
      color={normalizedStatus.color}
      variant={normalizedStatus.variant}
      icon={icon || undefined}
      role="status"
      aria-label={normalizedStatus.ariaLabel}
      aria-live="polite"
      data-status={normalizedStatus.value}
      data-testid={PAGE_HEADER_TEST_IDS.status}
      sx={mergePageHeaderSx(styles, sx)}
    />
  );
});

/* =========================================================
 * 17. Page action button
 * ======================================================= */

export const PageHeaderActionButton = memo(function PageHeaderActionButton({
  action,
  primary = false,
  disabled = false,
  loading = false,
  onNavigate,
  onActionError,
  styles = {},
  reducedMotion = false,
}) {
  const inRouter = useInRouterContext();

  const handleAction = useCallback(
    async (event) => {
      if (!action) {
        return false;
      }

      if (typeof action.onClick === "function") {
        const result = await action.onClick(event, action);

        if (result === false) {
          return false;
        }
      }

      if (action.path && typeof onNavigate === "function") {
        return onNavigate(action.path, {
          event,
          action,
          source: primary ? "primary-action" : "secondary-action",
        });
      }

      return true;
    },
    [action, onNavigate, primary],
  );

  const controller = usePageHeaderAction({
    handler: handleAction,

    disabled: disabled || Boolean(action?.disabled),

    externalLoading: loading || Boolean(action?.loading),

    onError: onActionError,
  });

  if (!action) {
    return null;
  }

  const hasManagedHandler =
    typeof action.onClick === "function" ||
    (action.path && typeof onNavigate === "function");

  const linkProps =
    action.path && !hasManagedHandler && !controller.disabled
      ? inRouter
        ? {
            component: RouterLink,
            to: action.path,
          }
        : {
            component: "a",
            href: action.path,
          }
      : {};

  const startIcon = controller.pending ? (
    <CircularProgress
      size={17}
      color="inherit"
      variant={reducedMotion ? "determinate" : "indeterminate"}
      value={reducedMotion ? 50 : undefined}
      aria-hidden="true"
    />
  ) : (
    renderIcon(action.startIcon)
  );

  const handleClick = (event) => {
    if (controller.disabled) {
      event.preventDefault();

      return;
    }

    if (!hasManagedHandler) {
      return;
    }

    event.preventDefault();

    void controller.execute(event);
  };

  const button = (
    <Button
      {...linkProps}
      type={Object.keys(linkProps).length ? undefined : "button"}
      variant={action.variant}
      color={action.color}
      startIcon={startIcon || undefined}
      endIcon={
        controller.pending ? undefined : renderIcon(action.endIcon) || undefined
      }
      disabled={controller.disabled}
      fullWidth={action.fullWidth}
      aria-label={action.ariaLabel}
      aria-busy={controller.pending || undefined}
      disableElevation
      onClick={handleClick}
      data-action-id={action.id}
      data-testid={
        primary
          ? PAGE_HEADER_TEST_IDS.primaryAction
          : PAGE_HEADER_TEST_IDS.secondaryAction
      }
      sx={mergePageHeaderSx(styles.actionButton, action.sx)}
    >
      {action.label}
    </Button>
  );

  const tooltip = controller.disabled
    ? action.disabledReason || action.tooltip
    : action.tooltip;

  return (
    <Box
      sx={{
        display: "flex",

        flexDirection: "column",

        minWidth: 0,

        maxWidth: "100%",

        width: action.fullWidth ? "100%" : "auto",
      }}
    >
      {tooltip ? (
        <Tooltip title={tooltip} disableInteractive>
          <Box
            component="span"
            sx={{
              display: "inline-flex",

              maxWidth: "100%",
            }}
          >
            {button}
          </Box>
        </Tooltip>
      ) : (
        button
      )}

      {controller.error && (
        <Typography
          role="alert"
          data-testid={PAGE_HEADER_TEST_IDS.actionError}
          sx={styles.error}
        >
          {controller.error}
        </Typography>
      )}
    </Box>
  );
});

/* =========================================================
 * 18. Back navigation
 * ======================================================= */

export const PageHeaderBackButton = memo(function PageHeaderBackButton({
  label = PAGE_HEADER_DEFAULTS.backLabel,
  path,
  onBack,
  onNavigate,
  onActionError,
  disabled = false,
  styles,
  reducedMotion = false,
}) {
  const theme = useTheme();

  const handler = useCallback(
    async (event) => {
      if (typeof onBack === "function") {
        return onBack(event);
      }

      if (path && typeof onNavigate === "function") {
        return onNavigate(path, {
          event,
          source: "back-button",
        });
      }

      return false;
    },
    [onBack, onNavigate, path],
  );

  const hasManagedHandler =
    typeof onBack === "function" ||
    (Boolean(path) && typeof onNavigate === "function");

  const controller = usePageHeaderAction({
    handler,

    disabled: disabled || (!path && !hasManagedHandler),

    onError: onActionError,

    errorMessage: "Unable to navigate back.",
  });

  const BackIcon =
    theme.direction === "rtl" ? ArrowForwardRounded : ArrowBackRounded;

  return (
    <Box
      sx={{
        display: "flex",

        flexDirection: "column",

        flexShrink: 0,
      }}
    >
      <PageHeaderIconControl
        icon={BackIcon}
        label={label}
        path={hasManagedHandler ? undefined : path}
        loading={controller.pending}
        disabled={controller.disabled}
        onClick={
          hasManagedHandler
            ? (event) => {
                event.preventDefault();

                void controller.execute(event);
              }
            : undefined
        }
        styles={styles.iconButton}
        reducedMotion={reducedMotion}
        testId={PAGE_HEADER_TEST_IDS.backButton}
      />

      {controller.error && (
        <Typography role="alert" sx={styles.error}>
          {controller.error}
        </Typography>
      )}
    </Box>
  );
});

/* =========================================================
 * 19. Refresh control
 * ======================================================= */

export const PageHeaderRefreshButton = memo(function PageHeaderRefreshButton({
  label = PAGE_HEADER_DEFAULTS.refreshLabel,
  onRefresh,
  refreshing = false,
  disabled = false,
  onActionError,
  styles,
  reducedMotion = false,
}) {
  const controller = usePageHeaderAction({
    handler: onRefresh,

    externalLoading: refreshing,

    disabled: disabled || typeof onRefresh !== "function",

    onError: onActionError,

    errorMessage: "Unable to refresh this page.",
  });

  return (
    <Box
      sx={{
        display: "flex",

        flexDirection: "column",

        flexShrink: 0,
      }}
    >
      <PageHeaderIconControl
        icon={RefreshRounded}
        label={controller.pending ? "Refreshing page" : label}
        loading={controller.pending}
        disabled={controller.disabled}
        onClick={(event) => {
          void controller.execute(event);
        }}
        styles={styles.iconButton}
        reducedMotion={reducedMotion}
        testId={PAGE_HEADER_TEST_IDS.refreshButton}
      />

      {controller.error && (
        <Typography role="alert" sx={styles.error}>
          {controller.error}
        </Typography>
      )}
    </Box>
  );
});

/* =========================================================
 * 20. Loading skeleton
 * ======================================================= */

export const PageHeaderSkeleton = memo(function PageHeaderSkeleton({
  showIcon = true,
  showBreadcrumbs = true,
  showSubtitle = true,
  showDescription = true,
  showActions = true,
  reducedMotion = false,
  styles = {},
  dimensions = {},
}) {
  const animation = reducedMotion ? false : "wave";

  return (
    <Box
      role="status"
      aria-live="polite"
      aria-label="Loading page header"
      data-testid={PAGE_HEADER_TEST_IDS.loading}
      sx={{
        display: "flex",

        flexDirection: "column",

        gap: 2,

        width: "100%",

        minWidth: 0,
      }}
    >
      {showBreadcrumbs && (
        <Skeleton
          animation={animation}
          variant="text"
          width="45%"
          height={22}
          aria-hidden="true"
        />
      )}

      <Box sx={styles.mainRow}>
        <Box sx={styles.headingGroup}>
          {showIcon && (
            <Skeleton
              animation={animation}
              variant="rounded"
              width={dimensions.iconContainerSize || 56}
              height={dimensions.iconContainerSize || 56}
              aria-hidden="true"
              sx={{
                flexShrink: 0,
              }}
            />
          )}

          <Box
            sx={{
              flex: 1,

              minWidth: 0,
            }}
          >
            <Skeleton
              animation={animation}
              variant="text"
              width="65%"
              height={38}
              aria-hidden="true"
            />

            {showSubtitle && (
              <Skeleton
                animation={animation}
                variant="text"
                width="50%"
                height={24}
                aria-hidden="true"
              />
            )}

            {showDescription && (
              <Skeleton
                animation={animation}
                variant="text"
                width="85%"
                height={22}
                aria-hidden="true"
              />
            )}
          </Box>
        </Box>

        {showActions && (
          <Stack
            direction="row"
            spacing={1}
            sx={{
              flexShrink: 0,

              maxWidth: "100%",
            }}
          >
            <Skeleton
              animation={animation}
              variant="rounded"
              width={44}
              height={44}
              aria-hidden="true"
            />

            <Skeleton
              animation={animation}
              variant="rounded"
              width={112}
              height={44}
              aria-hidden="true"
            />
          </Stack>
        )}
      </Box>
    </Box>
  );
});

/* =========================================================
 * 21. PageHeader controller
 * ======================================================= */

export function usePageHeaderController(options = {}) {
  const theme = useTheme();

  const systemReducedMotion = useMediaQuery(
    "(prefers-reduced-motion: reduce)",
    {
      noSsr: true,
    },
  );

  const variant = normalizePageHeaderVariant(options.variant);

  const reducedMotion =
    systemReducedMotion ||
    options.reducedMotion === true ||
    theme.jewelcad?.metadata?.reducedMotion === true ||
    theme.jewelcad?.accessibility?.reducedMotion === true;

  const registeredPaths = options.registeredPaths ?? DEFAULT_REGISTERED_PATHS;

  const enforceRegisteredRoutes = normalizeBoolean(
    options.enforceRegisteredRoutes,
    true,
  );

  const navigationOptions = useMemo(
    () => ({
      registeredPaths,
      enforceRegisteredRoutes,
    }),
    [registeredPaths, enforceRegisteredRoutes],
  );

  const title = normalizeText(options.title);

  const subtitle = normalizeText(options.subtitle);

  const description = normalizeText(options.description);

  const breadcrumbs = useMemo(
    () =>
      createPageHeaderBreadcrumbs({
        breadcrumbs: options.breadcrumbs,

        title,

        showHomeBreadcrumb: options.showHomeBreadcrumb,

        homeLabel: options.homeLabel,

        homePath: options.homePath,

        appendCurrentPage: options.appendCurrentPage,

        ...navigationOptions,
      }),
    [
      options.breadcrumbs,
      title,
      options.showHomeBreadcrumb,
      options.homeLabel,
      options.homePath,
      options.appendCurrentPage,
      navigationOptions,
    ],
  );

  const primaryAction = useMemo(
    () =>
      normalizePageHeaderAction(options.primaryAction, {
        ...navigationOptions,

        defaultVariant: "contained",

        defaultColor: "primary",
      }),
    [options.primaryAction, navigationOptions],
  );

  const secondaryActions = useMemo(
    () =>
      normalizePageHeaderActions(
        options.secondaryActions ?? options.secondaryAction,
        {
          ...navigationOptions,

          defaultVariant: "outlined",

          defaultColor: "primary",
        },
      ),
    [options.secondaryActions, options.secondaryAction, navigationOptions],
  );

  const status = useMemo(
    () => normalizePageHeaderStatus(options.status),
    [options.status],
  );

  const backNavigation = useMemo(
    () => resolvePageHeaderNavigation(options.backPath, navigationOptions),
    [options.backPath, navigationOptions],
  );

  const themeTokens = useMemo(
    () => resolvePageHeaderThemeTokens(theme, { reducedMotion }),
    [theme, reducedMotion],
  );

  const dimensions = useMemo(
    () =>
      resolvePageHeaderDimensions(variant, {
        minimumTouchTarget: themeTokens.minimumTouchTarget,

        iconSize: options.iconSize,

        ...options.dimensions,
      }),
    [
      variant,
      themeTokens.minimumTouchTarget,
      options.iconSize,
      options.dimensions,
    ],
  );

  const styles = useMemo(
    () =>
      createPageHeaderStyles(theme, {
        variant,

        reducedMotion,

        sticky: options.sticky,

        stickyOffset: options.stickyOffset,

        dimensions,
      }),
    [
      theme,
      variant,
      reducedMotion,
      options.sticky,
      options.stickyOffset,
      dimensions,
    ],
  );

  return {
    theme,

    themeTokens,

    variant,

    reducedMotion,

    title,

    subtitle,

    description,

    breadcrumbs,

    primaryAction,

    secondaryActions,

    status,

    backNavigation,

    dimensions,

    styles,
  };
}

/* =========================================================
 * 22. Heading content
 * ======================================================= */

export const PageHeaderHeading = memo(function PageHeaderHeading({
  title,
  titleId,
  subtitle,
  subtitleId,
  description,
  descriptionId,
  titleComponent = "h1",
  icon,
  status,
  dimensions,
  styles,
  reducedMotion,
  titleSlot,
  subtitleSlot,
  descriptionSlot,
  statusSlot,
  titleSx,
  subtitleSx,
  descriptionSx,
  iconSx,
  statusSx,
}) {
  return (
    <Box sx={styles.headingGroup}>
      {isRenderableIcon(icon) && (
        <Box
          aria-hidden="true"
          data-testid={PAGE_HEADER_TEST_IDS.icon}
          sx={mergePageHeaderSx(styles.iconContainer, iconSx)}
        >
          {renderIcon(icon)}
        </Box>
      )}

      <Box sx={styles.headingContent}>
        <Box sx={styles.titleRow}>
          {(title || hasContent(titleSlot)) && (
            <Typography
              id={titleId}
              component={normalizePageHeaderTitleComponent(titleComponent)}
              variant={dimensions.titleVariant}
              data-testid={PAGE_HEADER_TEST_IDS.title}
              sx={mergePageHeaderSx(styles.title, titleSx)}
            >
              {titleSlot ?? title}
            </Typography>
          )}

          {statusSlot ?? (
            <PageHeaderStatusChip
              status={status}
              styles={styles.status}
              reducedMotion={reducedMotion}
              sx={statusSx}
            />
          )}
        </Box>

        {(subtitle || hasContent(subtitleSlot)) && (
          <Typography
            id={subtitleId}
            component="div"
            variant="body2"
            data-testid={PAGE_HEADER_TEST_IDS.subtitle}
            sx={mergePageHeaderSx(styles.subtitle, subtitleSx)}
          >
            {subtitleSlot ?? subtitle}
          </Typography>
        )}

        {(description || hasContent(descriptionSlot)) && (
          <Typography
            id={descriptionId}
            component="div"
            variant="body2"
            data-testid={PAGE_HEADER_TEST_IDS.description}
            sx={mergePageHeaderSx(styles.description, descriptionSx)}
          >
            {descriptionSlot ?? description}
          </Typography>
        )}
      </Box>
    </Box>
  );
});

/* =========================================================
 * 23. Page action group
 * ======================================================= */

export const PageHeaderActions = memo(function PageHeaderActions({
  primaryAction,
  secondaryActions = [],
  showRefreshButton = false,
  refreshLabel,
  onRefresh,
  refreshing = false,
  disabled = false,
  loading = false,
  onNavigate,
  onActionError,
  beforeActions,
  afterActions,
  actions,
  actionsSlot,
  styles,
  reducedMotion,
  sx,
}) {
  const hasActions =
    Boolean(primaryAction) ||
    secondaryActions.length > 0 ||
    showRefreshButton ||
    hasContent(beforeActions) ||
    hasContent(afterActions) ||
    hasContent(actions) ||
    hasContent(actionsSlot);

  if (!hasActions) {
    return null;
  }

  return (
    <Box
      role="group"
      aria-label="Page actions"
      data-testid={PAGE_HEADER_TEST_IDS.actions}
      sx={mergePageHeaderSx(styles.actions, sx)}
    >
      {beforeActions}

      {actionsSlot ?? (
        <>
          {showRefreshButton && (
            <PageHeaderRefreshButton
              label={refreshLabel}
              onRefresh={onRefresh}
              refreshing={refreshing}
              disabled={disabled || loading}
              onActionError={onActionError}
              styles={styles}
              reducedMotion={reducedMotion}
            />
          )}

          {secondaryActions.map((action) => (
            <PageHeaderActionButton
              key={action.id}
              action={action}
              disabled={disabled}
              loading={loading}
              onNavigate={onNavigate}
              onActionError={onActionError}
              styles={styles}
              reducedMotion={reducedMotion}
            />
          ))}

          {primaryAction && (
            <PageHeaderActionButton
              action={primaryAction}
              primary
              disabled={disabled}
              loading={loading}
              onNavigate={onNavigate}
              onActionError={onActionError}
              styles={styles}
              reducedMotion={reducedMotion}
            />
          )}

          {actions}
        </>
      )}

      {afterActions}
    </Box>
  );
});

/* =========================================================
 * 24. Main PageHeader component
 * ======================================================= */

const PageHeader = memo(
  forwardRef(function PageHeader(
    {
      id,

      title = PAGE_HEADER_DEFAULTS.title,

      subtitle = PAGE_HEADER_DEFAULTS.subtitle,

      description = PAGE_HEADER_DEFAULTS.description,

      titleComponent = PAGE_HEADER_DEFAULTS.titleComponent,

      icon,

      variant = PAGE_HEADER_DEFAULTS.variant,

      status,

      breadcrumbs = [],

      showBreadcrumbs = PAGE_HEADER_DEFAULTS.showBreadcrumbs,

      showHomeBreadcrumb = PAGE_HEADER_DEFAULTS.showHomeBreadcrumb,

      homeLabel = PAGE_HEADER_DEFAULTS.homeLabel,

      homePath = PAGE_HEADER_DEFAULTS.homePath,

      appendCurrentPage = true,

      maximumBreadcrumbs = PAGE_HEADER_DEFAULTS.maximumBreadcrumbs,

      primaryAction,

      secondaryAction,

      secondaryActions,

      actions,

      beforeActions,

      afterActions,

      showBackButton = PAGE_HEADER_DEFAULTS.showBackButton,

      backLabel = PAGE_HEADER_DEFAULTS.backLabel,

      backPath,

      onBack,

      showRefreshButton = PAGE_HEADER_DEFAULTS.showRefreshButton,

      refreshLabel = PAGE_HEADER_DEFAULTS.refreshLabel,

      onRefresh,

      refreshing = PAGE_HEADER_DEFAULTS.refreshing,

      loading = PAGE_HEADER_DEFAULTS.loading,

      disabled = PAGE_HEADER_DEFAULTS.disabled,

      showDivider = PAGE_HEADER_DEFAULTS.showDivider,

      sticky = PAGE_HEADER_DEFAULTS.sticky,

      stickyOffset = PAGE_HEADER_DEFAULTS.stickyOffset,

      registeredPaths = DEFAULT_REGISTERED_PATHS,

      enforceRegisteredRoutes = PAGE_HEADER_DEFAULTS.enforceRegisteredRoutes,

      onNavigate,

      onActionError,

      reducedMotion = false,

      iconSize,

      dimensions,

      titleSlot,

      subtitleSlot,

      descriptionSlot,

      statusSlot,

      breadcrumbsSlot,

      actionsSlot,

      loadingSlot,

      additionalContent,

      children,

      ariaLabel,

      titleSx,

      subtitleSx,

      descriptionSx,

      iconSx,

      statusSx,

      breadcrumbsSx,

      actionsSx,

      additionalContentSx,

      sx,
    },
    ref,
  ) {
    const generatedId = useId();

    const headerId = normalizeText(id) || `jewelcad-page-header-${generatedId}`;

    const titleId = `${headerId}-title`;

    const subtitleId = `${headerId}-subtitle`;

    const descriptionId = `${headerId}-description`;

    const controller = usePageHeaderController({
      title,

      subtitle,

      description,

      variant,

      status,

      breadcrumbs,

      showHomeBreadcrumb,

      homeLabel,

      homePath,

      appendCurrentPage,

      primaryAction,

      secondaryAction,

      secondaryActions,

      backPath,

      registeredPaths,

      enforceRegisteredRoutes,

      sticky,

      stickyOffset,

      reducedMotion,

      iconSize,

      dimensions,
    });

    const {
      styles,

      dimensions: resolvedDimensions,

      reducedMotion: resolvedReducedMotion,
    } = controller;

    const hasTitle = Boolean(controller.title) || hasContent(titleSlot);

    const hasSubtitle =
      Boolean(controller.subtitle) || hasContent(subtitleSlot);

    const hasDescription =
      Boolean(controller.description) || hasContent(descriptionSlot);

    const describedBy = [
      hasSubtitle ? subtitleId : null,

      hasDescription ? descriptionId : null,
    ]
      .filter(Boolean)
      .join(" ");

    const resolvedMaximumBreadcrumbs = Math.floor(
      normalizeNumber(
        maximumBreadcrumbs,
        PAGE_HEADER_DEFAULTS.maximumBreadcrumbs,
        3,
        20,
      ),
    );

    const hasAdditionalContent =
      hasContent(additionalContent) || hasContent(children);

    const RootComponent =
      controller.variant === PAGE_HEADER_VARIANTS.ELEVATED ||
      controller.variant === PAGE_HEADER_VARIANTS.WORKSPACE
        ? Paper
        : Box;

    return (
      <RootComponent
        ref={ref}
        id={headerId}
        component="section"
        aria-label={
          loading
            ? "Loading page header"
            : normalizeText(ariaLabel) || (hasTitle ? undefined : "Page header")
        }
        aria-labelledby={
          !loading && hasTitle && !ariaLabel ? titleId : undefined
        }
        aria-describedby={!loading && describedBy ? describedBy : undefined}
        aria-busy={loading || refreshing || undefined}
        data-variant={controller.variant}
        data-theme={controller.themeTokens.mode}
        data-testid={PAGE_HEADER_TEST_IDS.root}
        sx={mergePageHeaderSx(styles.root, sx)}
      >
        {loading ? (
          (loadingSlot ?? (
            <PageHeaderSkeleton
              showIcon={isRenderableIcon(icon)}
              showBreadcrumbs={showBreadcrumbs}
              showSubtitle={hasSubtitle}
              showDescription={hasDescription}
              showActions={
                Boolean(controller.primaryAction) ||
                controller.secondaryActions.length > 0 ||
                showRefreshButton ||
                hasContent(actions) ||
                hasContent(actionsSlot)
              }
              reducedMotion={resolvedReducedMotion}
              dimensions={resolvedDimensions}
              styles={styles}
            />
          ))
        ) : (
          <>
            {showBreadcrumbs &&
              (breadcrumbsSlot ?? (
                <PageHeaderBreadcrumbs
                  items={controller.breadcrumbs}
                  maximumItems={resolvedMaximumBreadcrumbs}
                  disabled={disabled}
                  onNavigate={onNavigate}
                  styles={{
                    ...styles,

                    breadcrumbs: mergePageHeaderSx(
                      styles.breadcrumbs,
                      breadcrumbsSx,
                    ),
                  }}
                />
              ))}

            <Box sx={styles.mainRow}>
              <Box
                sx={{
                  display: "flex",

                  alignItems: "flex-start",

                  flex: "1 1 auto",

                  gap: 1.5,

                  minWidth: 0,
                }}
              >
                {showBackButton && (
                  <PageHeaderBackButton
                    label={backLabel}
                    path={
                      controller.backNavigation.allowed
                        ? controller.backNavigation.path
                        : undefined
                    }
                    onBack={onBack}
                    onNavigate={onNavigate}
                    onActionError={onActionError}
                    disabled={disabled}
                    styles={styles}
                    reducedMotion={resolvedReducedMotion}
                  />
                )}

                <PageHeaderHeading
                  title={controller.title}
                  titleId={titleId}
                  subtitle={controller.subtitle}
                  subtitleId={subtitleId}
                  description={controller.description}
                  descriptionId={descriptionId}
                  titleComponent={titleComponent}
                  icon={icon}
                  status={controller.status}
                  dimensions={resolvedDimensions}
                  styles={styles}
                  reducedMotion={resolvedReducedMotion}
                  titleSlot={titleSlot}
                  subtitleSlot={subtitleSlot}
                  descriptionSlot={descriptionSlot}
                  statusSlot={statusSlot}
                  titleSx={titleSx}
                  subtitleSx={subtitleSx}
                  descriptionSx={descriptionSx}
                  iconSx={iconSx}
                  statusSx={statusSx}
                />
              </Box>

              <PageHeaderActions
                primaryAction={controller.primaryAction}
                secondaryActions={controller.secondaryActions}
                showRefreshButton={showRefreshButton}
                refreshLabel={refreshLabel}
                onRefresh={onRefresh}
                refreshing={refreshing}
                disabled={disabled}
                loading={loading}
                onNavigate={onNavigate}
                onActionError={onActionError}
                beforeActions={beforeActions}
                afterActions={afterActions}
                actions={actions}
                actionsSlot={actionsSlot}
                styles={styles}
                reducedMotion={resolvedReducedMotion}
                sx={actionsSx}
              />
            </Box>

            {hasAdditionalContent && (
              <Box
                data-testid={PAGE_HEADER_TEST_IDS.additionalContent}
                sx={mergePageHeaderSx(
                  styles.additionalContent,
                  additionalContentSx,
                )}
              >
                {additionalContent}

                {children}
              </Box>
            )}
          </>
        )}

        {showDivider && (
          <Divider
            data-testid={PAGE_HEADER_TEST_IDS.divider}
            sx={styles.divider}
          />
        )}

        <Box
          role="status"
          aria-live="polite"
          aria-atomic="true"
          sx={styles.visuallyHidden}
        >
          {loading
            ? "Loading page content"
            : refreshing
              ? "Refreshing page content"
              : ""}
        </Box>
      </RootComponent>
    );
  }),
);

PageHeader.displayName = "PageHeader";

/* =========================================================
 * 25. Standard PageHeader
 * ======================================================= */

export const StandardPageHeader = memo(
  forwardRef(function StandardPageHeader(props, ref) {
    return (
      <PageHeader
        {...props}
        ref={ref}
        variant={PAGE_HEADER_VARIANTS.STANDARD}
      />
    );
  }),
);

StandardPageHeader.displayName = "StandardPageHeader";

/* =========================================================
 * 26. Compact PageHeader
 * ======================================================= */

export const CompactPageHeader = memo(
  forwardRef(function CompactPageHeader(props, ref) {
    return (
      <PageHeader
        showBreadcrumbs={false}
        {...props}
        ref={ref}
        variant={PAGE_HEADER_VARIANTS.COMPACT}
      />
    );
  }),
);

CompactPageHeader.displayName = "CompactPageHeader";

/* =========================================================
 * 27. CAD Workspace PageHeader
 * ======================================================= */

export const WorkspacePageHeader = memo(
  forwardRef(function WorkspacePageHeader(props, ref) {
    return (
      <PageHeader
        showBreadcrumbs={false}
        showDivider={false}
        {...props}
        ref={ref}
        variant={PAGE_HEADER_VARIANTS.WORKSPACE}
      />
    );
  }),
);

WorkspacePageHeader.displayName = "WorkspacePageHeader";

/* =========================================================
 * 28. Elevated PageHeader
 * ======================================================= */

export const ElevatedPageHeader = memo(
  forwardRef(function ElevatedPageHeader(props, ref) {
    return (
      <PageHeader
        {...props}
        ref={ref}
        variant={PAGE_HEADER_VARIANTS.ELEVATED}
      />
    );
  }),
);

ElevatedPageHeader.displayName = "ElevatedPageHeader";

/* =========================================================
 * 29. Configuration validation
 * ======================================================= */

export function validatePageHeaderConfiguration(configuration = {}) {
  const errors = [];

  const warnings = [];

  if (!isRecord(configuration)) {
    return {
      valid: false,

      errors: ["PageHeader configuration must be an object."],

      warnings: [],
    };
  }

  if (
    !normalizeText(configuration.title) &&
    !hasContent(configuration.titleSlot) &&
    !configuration.loading
  ) {
    warnings.push("A page title or titleSlot should be provided.");
  }

  if (
    configuration.variant !== undefined &&
    !Object.values(PAGE_HEADER_VARIANTS).includes(configuration.variant)
  ) {
    errors.push("Invalid PageHeader variant.");
  }

  if (
    configuration.breadcrumbs !== undefined &&
    !Array.isArray(configuration.breadcrumbs)
  ) {
    errors.push("Breadcrumbs must be an array.");
  }

  if (
    configuration.titleComponent !== undefined &&
    !ALLOWED_TITLE_COMPONENTS.includes(configuration.titleComponent)
  ) {
    errors.push("Invalid title heading component.");
  }

  const callbackNames = ["onBack", "onRefresh", "onNavigate", "onActionError"];

  for (const name of callbackNames) {
    if (
      configuration[name] !== undefined &&
      configuration[name] !== null &&
      typeof configuration[name] !== "function"
    ) {
      errors.push(`${name} must be a function.`);
    }
  }

  if (
    configuration.showRefreshButton &&
    typeof configuration.onRefresh !== "function"
  ) {
    warnings.push("Refresh control requires an onRefresh callback.");
  }

  if (
    configuration.showBackButton &&
    typeof configuration.onBack !== "function" &&
    !configuration.backPath
  ) {
    warnings.push("Back control requires onBack or a registered backPath.");
  }

  const navigationOptions = {
    registeredPaths: configuration.registeredPaths ?? DEFAULT_REGISTERED_PATHS,

    enforceRegisteredRoutes: configuration.enforceRegisteredRoutes ?? true,
  };

  if (configuration.backPath) {
    const navigation = resolvePageHeaderNavigation(
      configuration.backPath,
      navigationOptions,
    );

    if (!navigation.allowed) {
      errors.push("The configured backPath is invalid or unavailable.");
    }
  }

  if (configuration.primaryAction) {
    const action = normalizePageHeaderAction(
      configuration.primaryAction,
      navigationOptions,
    );

    if (!action) {
      errors.push("Invalid primary action configuration.");
    } else {
      if (action.disabled) {
        warnings.push("The primary action is currently disabled.");
      }

      if (
        action.path &&
        action.onClick &&
        typeof configuration.onNavigate !== "function"
      ) {
        warnings.push(
          "An action with both path and onClick requires an explicit navigation callback, or onClick must perform navigation.",
        );
      }
    }
  }

  if (configuration.enforceRegisteredRoutes === false) {
    warnings.push("Registered route enforcement is disabled.");
  }

  return Object.freeze({
    valid: errors.length === 0,

    errors: Object.freeze(errors),

    warnings: Object.freeze(warnings),
  });
}

/* =========================================================
 * 30. Component diagnostics
 * ======================================================= */

export function getPageHeaderDiagnostics() {
  return Object.freeze({
    component: "PageHeader",

    version: PAGE_HEADER_VERSION,

    framework: "React JSX",

    designSystem: "Material UI",

    variants: Object.values(PAGE_HEADER_VARIANTS),

    supportedStatuses: Object.values(PAGE_HEADER_STATUS),

    capabilities: Object.freeze({
      responsiveLayout: true,

      centralizedTheme: true,

      centralizedNavigation: true,

      registeredRouteValidation: true,

      breadcrumbs: true,

      primaryActions: true,

      secondaryActions: true,

      customActionSlots: true,

      backNavigation: true,

      asynchronousRefresh: true,

      duplicateActionProtection: true,

      loadingSkeleton: true,

      statusIndicators: true,

      lightTheme: true,

      darkTheme: true,

      systemTheme: true,

      rtlSupport: true,

      reducedMotion: true,

      accessibleControls: true,

      forwardedRef: true,
    }),

    verification: Object.freeze({
      runtimeVerified: false,

      integrationVerified: false,

      accessibilityCertified: false,

      automatedTestingDeferred: true,
    }),
  });
}

/* =========================================================
 * 31. Compatibility aliases
 * ======================================================= */

export const ApplicationPageHeader = PageHeader;

export const AppPageHeader = PageHeader;

export const DashboardPageHeader = StandardPageHeader;

export const ModulePageHeader = StandardPageHeader;

export const CadPageHeader = WorkspacePageHeader;

export const PageTitleHeader = CompactPageHeader;

export const validatePageHeader = validatePageHeaderConfiguration;

export const getPageHeaderDimensions = resolvePageHeaderDimensions;

/* =========================================================
 * 32. Centralized PageHeader service
 * ======================================================= */

export const pageHeaderService = Object.freeze({
  version: PAGE_HEADER_VERSION,

  variants: PAGE_HEADER_VARIANTS,

  statuses: PAGE_HEADER_STATUS,

  defaults: PAGE_HEADER_DEFAULTS,

  normalizeVariant: normalizePageHeaderVariant,

  normalizeStatus: normalizePageHeaderStatus,

  normalizeAction: normalizePageHeaderAction,

  normalizeActions: normalizePageHeaderActions,

  normalizeBreadcrumb: normalizePageHeaderBreadcrumb,

  normalizeBreadcrumbs: normalizePageHeaderBreadcrumbs,

  createBreadcrumbs: createPageHeaderBreadcrumbs,

  resolveNavigation: resolvePageHeaderNavigation,

  resolveThemeTokens: resolvePageHeaderThemeTokens,

  resolveDimensions: resolvePageHeaderDimensions,

  createStyles: createPageHeaderStyles,

  validateConfiguration: validatePageHeaderConfiguration,

  getDiagnostics: getPageHeaderDiagnostics,
});

/* =========================================================
 * 33. Default export
 * ======================================================= */

export default PageHeader;

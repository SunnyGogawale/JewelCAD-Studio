/**
 * JewelCAD Studio
 * Phase 2 — Reusable UI Components
 *
 * File: web/src/components/common/EmptyState.jsx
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
  useMemo,
  useRef,
  useState,
} from "react";

import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Paper,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";

import {
  AddRounded,
  ArrowBackRounded,
  ArrowForwardRounded,
  CloudUploadOutlined,
  DiamondOutlined,
  FilterAltOffOutlined,
  FolderOffOutlined,
  FolderOpenOutlined,
  HelpOutlineRounded,
  InboxOutlined,
  Inventory2Outlined,
  LayersOutlined,
  LockOutlined,
  RefreshRounded,
  SearchOffRounded,
  ViewInArOutlined,
  WarningAmberRounded,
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

export const EMPTY_STATE_VERSION = "1.0.0";

export const EMPTY_STATE_VARIANTS = Object.freeze({
  STANDARD: "standard",
  COMPACT: "compact",
  OUTLINED: "outlined",
  ELEVATED: "elevated",
  WORKSPACE: "workspace",
});

export const EMPTY_STATE_TYPES = Object.freeze({
  NO_DATA: "no-data",
  NO_RESULTS: "no-results",
  NO_PROJECTS: "no-projects",
  NO_GEMSTONES: "no-gemstones",
  NO_MATERIALS: "no-materials",
  NO_TEMPLATES: "no-templates",
  NO_LAYERS: "no-layers",
  NO_OBJECTS: "no-objects",
  EMPTY_WORKSPACE: "empty-workspace",
  FILTERED_RESULTS: "filtered-results",
  NO_SELECTION: "no-selection",
  NO_FILES: "no-files",
  ACCESS_RESTRICTED: "access-restricted",
  UNAVAILABLE: "unavailable",
  CUSTOM: "custom",
});

export const EMPTY_STATE_ACTION_TYPES = Object.freeze({
  CREATE: "create",
  IMPORT: "import",
  REFRESH: "refresh",
  CLEAR_FILTERS: "clear-filters",
  CLEAR_SEARCH: "clear-search",
  BACK: "back",
  EXPLORE: "explore",
  HELP: "help",
  CUSTOM: "custom",
});

export const EMPTY_STATE_ANIMATIONS = Object.freeze({
  NONE: "none",
  FADE: "fade",
  FLOAT: "float",
  PULSE: "pulse",
});

export const EMPTY_STATE_ILLUSTRATIONS = Object.freeze({
  ICON: "icon",
  GEOMETRIC: "geometric",
  NONE: "none",
});

export const EMPTY_STATE_DEFAULTS = Object.freeze({
  type: EMPTY_STATE_TYPES.NO_DATA,

  variant: EMPTY_STATE_VARIANTS.STANDARD,

  animation: EMPTY_STATE_ANIMATIONS.FADE,

  illustrationType: EMPTY_STATE_ILLUSTRATIONS.GEOMETRIC,

  titleComponent: "h2",

  align: "center",

  fullWidth: true,

  disabled: false,

  loading: false,

  animate: true,

  showIcon: true,

  showIllustration: true,

  showActions: true,

  showBadge: true,

  showDecorations: true,

  enforceRegisteredRoutes: true,

  minimumTouchTarget: 44,

  maximumContentWidth: 480,

  minimumHeight: 280,

  iconSize: 44,

  illustrationSize: 112,

  animationDuration: 350,

  actionErrorMessage: "Unable to complete this action. Please try again.",
});

export const EMPTY_STATE_TEST_IDS = Object.freeze({
  root: "empty-state",

  illustration: "empty-state-illustration",

  icon: "empty-state-icon",

  title: "empty-state-title",

  subtitle: "empty-state-subtitle",

  description: "empty-state-description",

  badge: "empty-state-badge",

  content: "empty-state-content",

  actions: "empty-state-actions",

  primaryAction: "empty-state-primary-action",

  secondaryAction: "empty-state-secondary-action",

  action: "empty-state-action",

  loading: "empty-state-loading",

  error: "empty-state-action-error",

  footer: "empty-state-footer",
});

/* =========================================================
 * 2. Empty state presets
 * ======================================================= */

export const EMPTY_STATE_PRESETS = Object.freeze({
  [EMPTY_STATE_TYPES.NO_DATA]: Object.freeze({
    title: "No data available",

    subtitle: "",

    description:
      "There is nothing to display here yet. Add new information to get started.",

    icon: InboxOutlined,

    color: "primary",
  }),

  [EMPTY_STATE_TYPES.NO_RESULTS]: Object.freeze({
    title: "No results found",

    subtitle: "",

    description: "Try a different search term or adjust your search criteria.",

    icon: SearchOffRounded,

    color: "primary",
  }),

  [EMPTY_STATE_TYPES.NO_PROJECTS]: Object.freeze({
    title: "Create your first project",

    subtitle: "Your jewellery design journey starts here",

    description:
      "Create a new jewellery design project or import an existing design to begin working.",

    icon: FolderOpenOutlined,

    color: "primary",
  }),

  [EMPTY_STATE_TYPES.NO_GEMSTONES]: Object.freeze({
    title: "No gemstones available",

    subtitle: "Gemstone library",

    description:
      "Add gemstones to your library to use them in jewellery designs and stone settings.",

    icon: DiamondOutlined,

    color: "primary",
  }),

  [EMPTY_STATE_TYPES.NO_MATERIALS]: Object.freeze({
    title: "No materials available",

    subtitle: "Material library",

    description:
      "Add a metal or material to configure its properties for future jewellery designs.",

    icon: Inventory2Outlined,

    color: "primary",
  }),

  [EMPTY_STATE_TYPES.NO_TEMPLATES]: Object.freeze({
    title: "No design templates",

    subtitle: "",

    description:
      "Create or import a jewellery design template to accelerate your design workflow.",

    icon: ViewInArOutlined,

    color: "primary",
  }),

  [EMPTY_STATE_TYPES.NO_LAYERS]: Object.freeze({
    title: "No layers available",

    subtitle: "",

    description:
      "Create a layer to organize objects within your jewellery design.",

    icon: LayersOutlined,

    color: "primary",
  }),

  [EMPTY_STATE_TYPES.NO_OBJECTS]: Object.freeze({
    title: "No objects in this design",

    subtitle: "",

    description:
      "Add a geometry object or import a compatible model to get started.",

    icon: ViewInArOutlined,

    color: "primary",
  }),

  [EMPTY_STATE_TYPES.EMPTY_WORKSPACE]: Object.freeze({
    title: "Your workspace is empty",

    subtitle: "Start designing something new",

    description:
      "Create a new design or import a supported CAD model into the workspace.",

    icon: ViewInArOutlined,

    color: "primary",
  }),

  [EMPTY_STATE_TYPES.FILTERED_RESULTS]: Object.freeze({
    title: "No matching records",

    subtitle: "",

    description:
      "No records match the selected filters. Adjust or clear your filters to see more results.",

    icon: FilterAltOffOutlined,

    color: "primary",
  }),

  [EMPTY_STATE_TYPES.NO_SELECTION]: Object.freeze({
    title: "Nothing selected",

    subtitle: "",

    description:
      "Select an object to view its properties and available actions.",

    icon: LayersOutlined,

    color: "primary",
  }),

  [EMPTY_STATE_TYPES.NO_FILES]: Object.freeze({
    title: "No files available",

    subtitle: "",

    description: "Upload or import a supported file to make it available here.",

    icon: FolderOffOutlined,

    color: "primary",
  }),

  [EMPTY_STATE_TYPES.ACCESS_RESTRICTED]: Object.freeze({
    title: "Access restricted",

    subtitle: "",

    description:
      "You do not have permission to access this content. Contact your administrator if you require access.",

    icon: LockOutlined,

    color: "warning",
  }),

  [EMPTY_STATE_TYPES.UNAVAILABLE]: Object.freeze({
    title: "Currently unavailable",

    subtitle: "",

    description:
      "This content is currently unavailable. Please try again later.",

    icon: WarningAmberRounded,

    color: "warning",
  }),

  [EMPTY_STATE_TYPES.CUSTOM]: Object.freeze({
    title: "",

    subtitle: "",

    description: "",

    icon: InboxOutlined,

    color: "primary",
  }),
});

/* =========================================================
 * 3. Action presets
 * ======================================================= */

export const EMPTY_STATE_ACTION_PRESETS = Object.freeze({
  [EMPTY_STATE_ACTION_TYPES.CREATE]: Object.freeze({
    label: "Create new",

    icon: AddRounded,

    variant: "contained",

    color: "primary",
  }),

  [EMPTY_STATE_ACTION_TYPES.IMPORT]: Object.freeze({
    label: "Import",

    icon: CloudUploadOutlined,

    variant: "outlined",

    color: "primary",
  }),

  [EMPTY_STATE_ACTION_TYPES.REFRESH]: Object.freeze({
    label: "Refresh",

    icon: RefreshRounded,

    variant: "outlined",

    color: "primary",
  }),

  [EMPTY_STATE_ACTION_TYPES.CLEAR_FILTERS]: Object.freeze({
    label: "Clear filters",

    icon: FilterAltOffOutlined,

    variant: "contained",

    color: "primary",
  }),

  [EMPTY_STATE_ACTION_TYPES.CLEAR_SEARCH]: Object.freeze({
    label: "Clear search",

    icon: SearchOffRounded,

    variant: "contained",

    color: "primary",
  }),

  [EMPTY_STATE_ACTION_TYPES.BACK]: Object.freeze({
    label: "Go back",

    icon: ArrowBackRounded,

    variant: "outlined",

    color: "inherit",
  }),

  [EMPTY_STATE_ACTION_TYPES.EXPLORE]: Object.freeze({
    label: "Explore",

    icon: ArrowForwardRounded,

    variant: "outlined",

    color: "primary",
  }),

  [EMPTY_STATE_ACTION_TYPES.HELP]: Object.freeze({
    label: "Get help",

    icon: HelpOutlineRounded,

    variant: "text",

    color: "inherit",
  }),

  [EMPTY_STATE_ACTION_TYPES.CUSTOM]: Object.freeze({
    label: "",

    icon: null,

    variant: "outlined",

    color: "primary",
  }),
});

/* =========================================================
 * 4. Animation definitions
 * ======================================================= */

const fadeAnimation = keyframes`
  from {
    opacity: 0;
    transform: translateY(8px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const floatAnimation = keyframes`
  0%, 100% {
    transform: translateY(0);
  }

  50% {
    transform: translateY(-5px);
  }
`;

const pulseAnimation = keyframes`
  0%, 100% {
    opacity: 1;
  }

  50% {
    opacity: 0.65;
  }
`;

/* =========================================================
 * 5. General utilities
 * ======================================================= */

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function normalizeText(value, fallback = "") {
  if (typeof value === "string") {
    return value;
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

function hasContent(value) {
  return (
    value !== undefined && value !== null && value !== false && value !== ""
  );
}

function renderEmptyStateIcon(icon, props = {}) {
  if (isValidElement(icon)) {
    return icon;
  }

  if (typeof icon === "function" || (isRecord(icon) && icon.$$typeof)) {
    const IconComponent = icon;

    return <IconComponent aria-hidden="true" {...props} />;
  }

  return null;
}

export function mergeEmptyStateSx(...styles) {
  return styles
    .flat(Infinity)
    .filter((style) => typeof style === "function" || isRecord(style));
}

/* =========================================================
 * 6. Configuration normalization
 * ======================================================= */

export function normalizeEmptyStateType(type) {
  return Object.values(EMPTY_STATE_TYPES).includes(type)
    ? type
    : EMPTY_STATE_DEFAULTS.type;
}

export function normalizeEmptyStateVariant(variant) {
  return Object.values(EMPTY_STATE_VARIANTS).includes(variant)
    ? variant
    : EMPTY_STATE_DEFAULTS.variant;
}

export function normalizeEmptyStateAnimation(animation) {
  return Object.values(EMPTY_STATE_ANIMATIONS).includes(animation)
    ? animation
    : EMPTY_STATE_DEFAULTS.animation;
}

export function normalizeEmptyStateIllustrationType(illustrationType) {
  return Object.values(EMPTY_STATE_ILLUSTRATIONS).includes(illustrationType)
    ? illustrationType
    : EMPTY_STATE_DEFAULTS.illustrationType;
}

export function normalizeEmptyStateAlignment(align) {
  return ["start", "center", "end"].includes(align)
    ? align
    : EMPTY_STATE_DEFAULTS.align;
}

export function normalizeEmptyStateTitleComponent(component) {
  return ["h1", "h2", "h3", "h4", "h5", "h6", "p", "div"].includes(component)
    ? component
    : EMPTY_STATE_DEFAULTS.titleComponent;
}

export function getEmptyStatePreset(type) {
  return EMPTY_STATE_PRESETS[normalizeEmptyStateType(type)];
}

export function getEmptyStateActionPreset(type) {
  return EMPTY_STATE_ACTION_PRESETS[type] ?? EMPTY_STATE_ACTION_PRESETS.custom;
}

/* =========================================================
 * 7. Registered route navigation
 *
 * Navigation is limited to routes explicitly registered
 * by the application.
 *
 * Future module routes are not enabled automatically.
 * ======================================================= */

export function resolveEmptyStateNavigation(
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

      reason: "No navigation path provided.",
    };
  }

  const normalizedPath = normalizeNavigationPath(path);

  if (!normalizedPath) {
    return {
      valid: false,

      allowed: false,

      registered: false,

      path: null,

      reason: "Invalid navigation path.",
    };
  }

  const registeredPathSet = createRegisteredPathSet(registeredPaths);

  const registered = registeredPathSet.has(normalizedPath);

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
 * 8. Badge normalization
 * ======================================================= */

const BADGE_COLORS = Object.freeze([
  "default",
  "primary",
  "secondary",
  "success",
  "warning",
  "error",
  "info",
]);

export function normalizeEmptyStateBadge(badge) {
  if (badge === undefined || badge === null || badge === false) {
    return null;
  }

  const source =
    typeof badge === "string" || typeof badge === "number"
      ? {
          label: badge,
        }
      : isRecord(badge)
        ? badge
        : null;

  if (!source || !hasContent(source.label) || source.hidden === true) {
    return null;
  }

  return {
    label: source.label,

    color: BADGE_COLORS.includes(source.color) ? source.color : "default",

    variant: source.variant === "filled" ? "filled" : "outlined",

    icon: source.icon,

    sx: source.sx,
  };
}

/* =========================================================
 * 9. Action normalization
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

export function normalizeEmptyStateAction(action, options = {}) {
  if (!isRecord(action) || action.hidden === true) {
    return null;
  }

  const type = Object.values(EMPTY_STATE_ACTION_TYPES).includes(action.type)
    ? action.type
    : EMPTY_STATE_ACTION_TYPES.CUSTOM;

  const preset = getEmptyStateActionPreset(type);

  const label = normalizeText(action.label, preset.label).trim();

  if (!label) {
    return null;
  }

  const onClick = typeof action.onClick === "function" ? action.onClick : null;

  const hasPath =
    typeof action.path === "string" && Boolean(action.path.trim());

  const navigation = hasPath
    ? resolveEmptyStateNavigation(action.path, options)
    : null;

  const invalidNavigation = hasPath && !navigation?.allowed;

  const missingHandler = !onClick && !navigation?.allowed;

  const disabled =
    action.disabled === true || invalidNavigation || missingHandler;

  return {
    id: normalizeText(action.id).trim() || `${type}-${label}`,

    type,

    label,

    ariaLabel: normalizeText(action.ariaLabel, label),

    variant: BUTTON_VARIANTS.includes(action.variant)
      ? action.variant
      : options.primary === true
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

    registered: navigation?.registered ?? false,

    disabled,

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

export function normalizeEmptyStateActions(actions, options = {}) {
  if (!Array.isArray(actions)) {
    return [];
  }

  const seen = new Set();

  return actions
    .map((action) => normalizeEmptyStateAction(action, options))
    .filter((action) => {
      if (!action || seen.has(action.id)) {
        return false;
      }

      seen.add(action.id);

      return true;
    });
}

/* =========================================================
 * 10. Default contextual actions
 *
 * Actions are only created when the consuming module
 * supplies a callback or valid navigation destination.
 * ======================================================= */

export function createEmptyStateContextualActions(type, options = {}) {
  const normalizedType = normalizeEmptyStateType(type);

  const actions = [];

  const addAction = (actionType, label, callback, path) => {
    if (typeof callback !== "function" && !path) {
      return;
    }

    actions.push({
      id: actionType,

      type: actionType,

      label,

      onClick: callback,

      path,
    });
  };

  switch (normalizedType) {
    case EMPTY_STATE_TYPES.NO_PROJECTS:
      addAction(
        EMPTY_STATE_ACTION_TYPES.CREATE,
        "Create project",
        options.onCreate,
        options.createPath,
      );

      addAction(
        EMPTY_STATE_ACTION_TYPES.IMPORT,
        "Import project",
        options.onImport,
        options.importPath,
      );

      break;

    case EMPTY_STATE_TYPES.NO_GEMSTONES:
      addAction(
        EMPTY_STATE_ACTION_TYPES.CREATE,
        "Add gemstone",
        options.onCreate,
        options.createPath,
      );

      addAction(
        EMPTY_STATE_ACTION_TYPES.IMPORT,
        "Import gemstones",
        options.onImport,
        options.importPath,
      );

      break;

    case EMPTY_STATE_TYPES.NO_MATERIALS:
      addAction(
        EMPTY_STATE_ACTION_TYPES.CREATE,
        "Add material",
        options.onCreate,
        options.createPath,
      );

      break;

    case EMPTY_STATE_TYPES.NO_TEMPLATES:
      addAction(
        EMPTY_STATE_ACTION_TYPES.CREATE,
        "Create template",
        options.onCreate,
        options.createPath,
      );

      addAction(
        EMPTY_STATE_ACTION_TYPES.IMPORT,
        "Import template",
        options.onImport,
        options.importPath,
      );

      break;

    case EMPTY_STATE_TYPES.EMPTY_WORKSPACE:
    case EMPTY_STATE_TYPES.NO_OBJECTS:
      addAction(
        EMPTY_STATE_ACTION_TYPES.CREATE,
        "Create design",
        options.onCreate,
        options.createPath,
      );

      addAction(
        EMPTY_STATE_ACTION_TYPES.IMPORT,
        "Import CAD model",
        options.onImport,
        options.importPath,
      );

      break;

    case EMPTY_STATE_TYPES.NO_LAYERS:
      addAction(
        EMPTY_STATE_ACTION_TYPES.CREATE,
        "Create layer",
        options.onCreate,
        options.createPath,
      );

      break;

    case EMPTY_STATE_TYPES.NO_RESULTS:
      addAction(
        EMPTY_STATE_ACTION_TYPES.CLEAR_SEARCH,
        "Clear search",
        options.onClearSearch,
      );

      addAction(
        EMPTY_STATE_ACTION_TYPES.CLEAR_FILTERS,
        "Clear filters",
        options.onClearFilters,
      );

      break;

    case EMPTY_STATE_TYPES.FILTERED_RESULTS:
      addAction(
        EMPTY_STATE_ACTION_TYPES.CLEAR_FILTERS,
        "Clear filters",
        options.onClearFilters,
      );

      addAction(
        EMPTY_STATE_ACTION_TYPES.CLEAR_SEARCH,
        "Clear search",
        options.onClearSearch,
      );

      break;

    case EMPTY_STATE_TYPES.NO_FILES:
      addAction(
        EMPTY_STATE_ACTION_TYPES.IMPORT,
        "Import file",
        options.onImport,
        options.importPath,
      );

      break;

    case EMPTY_STATE_TYPES.ACCESS_RESTRICTED:
      addAction(
        EMPTY_STATE_ACTION_TYPES.BACK,
        "Go back",
        options.onBack,
        options.backPath,
      );

      addAction(
        EMPTY_STATE_ACTION_TYPES.HELP,
        "Get help",
        options.onHelp,
        options.helpPath,
      );

      break;

    case EMPTY_STATE_TYPES.UNAVAILABLE:
      addAction(
        EMPTY_STATE_ACTION_TYPES.REFRESH,
        "Try again",
        options.onRefresh,
      );

      break;

    case EMPTY_STATE_TYPES.NO_SELECTION:
      break;

    default:
      addAction(
        EMPTY_STATE_ACTION_TYPES.CREATE,
        "Create new",
        options.onCreate,
        options.createPath,
      );

      addAction(
        EMPTY_STATE_ACTION_TYPES.IMPORT,
        "Import",
        options.onImport,
        options.importPath,
      );

      break;
  }

  if (
    typeof options.onRefresh === "function" &&
    !actions.some((action) => action.type === EMPTY_STATE_ACTION_TYPES.REFRESH)
  ) {
    addAction(EMPTY_STATE_ACTION_TYPES.REFRESH, "Refresh", options.onRefresh);
  }

  return actions;
}

/* =========================================================
 * 11. Centralized Material UI theme integration
 * ======================================================= */

export function resolveEmptyStateThemeTokens(theme, options = {}) {
  const jewelcad = theme.jewelcad ?? {};

  const accessibility = jewelcad.accessibility ?? {};

  const layout = jewelcad.layout ?? {};

  const metadata = jewelcad.metadata ?? {};

  const color = [
    "primary",
    "secondary",
    "success",
    "warning",
    "error",
    "info",
  ].includes(options.color)
    ? options.color
    : "primary";

  const accent = theme.palette[color]?.main ?? theme.palette.primary.main;

  return {
    mode: theme.palette.mode,

    direction: theme.direction ?? "ltr",

    reducedMotion:
      options.reducedMotion === true ||
      jewelcad.reducedMotion === true ||
      metadata.reducedMotion === true ||
      accessibility.reducedMotion === true,

    highContrast:
      jewelcad.highContrast === true || metadata.highContrast === true,

    forcedColors:
      jewelcad.forcedColors === true || metadata.forcedColors === true,

    radius: normalizeNumber(layout.panelRadius, 8, 0, 32),

    minimumTouchTarget: normalizeNumber(
      accessibility.minimumTouchTarget ?? accessibility.minTouchTarget,
      44,
      44,
      64,
    ),

    focusRingWidth: normalizeNumber(accessibility.focusRingWidth, 2, 2, 4),

    focusRingOffset: normalizeNumber(accessibility.focusRingOffset, 2, 1, 6),

    colors: {
      accent,

      primary: theme.palette.primary.main,

      background: theme.palette.background.default,

      surface: theme.palette.background.paper,

      text: theme.palette.text.primary,

      secondaryText: theme.palette.text.secondary,

      divider: theme.palette.divider,

      disabled: theme.palette.action.disabled,

      hover: theme.palette.action.hover,

      error: theme.palette.error.main,
    },
  };
}

/* =========================================================
 * 12. Responsive dimensions
 * ======================================================= */

export function resolveEmptyStateDimensions(variant, options = {}) {
  const normalizedVariant = normalizeEmptyStateVariant(variant);

  const compact = normalizedVariant === EMPTY_STATE_VARIANTS.COMPACT;

  const workspace = normalizedVariant === EMPTY_STATE_VARIANTS.WORKSPACE;

  const minimumHeight = compact ? 160 : workspace ? 320 : 280;

  const illustrationSize = compact ? 72 : workspace ? 128 : 112;

  const iconSize = compact ? 30 : workspace ? 52 : 44;

  return {
    minimumHeight: normalizeNumber(
      options.minimumHeight,
      minimumHeight,
      0,
      1200,
    ),

    illustrationSize: normalizeNumber(
      options.illustrationSize,
      illustrationSize,
      32,
      240,
    ),

    iconSize: normalizeNumber(options.iconSize, iconSize, 16, 128),

    maximumContentWidth: normalizeNumber(
      options.maximumContentWidth,
      EMPTY_STATE_DEFAULTS.maximumContentWidth,
      160,
      1200,
    ),

    minimumTouchTarget: normalizeNumber(options.minimumTouchTarget, 44, 44, 64),

    animationDuration: normalizeNumber(
      options.animationDuration,
      EMPTY_STATE_DEFAULTS.animationDuration,
      100,
      2000,
    ),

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
 * 13. Component styles
 * ======================================================= */

export function createEmptyStateStyles(theme, options = {}) {
  const variant = normalizeEmptyStateVariant(options.variant);

  const align = normalizeEmptyStateAlignment(options.align);

  const animation = normalizeEmptyStateAnimation(options.animation);

  const tokens = resolveEmptyStateThemeTokens(theme, options);

  const dimensions = resolveEmptyStateDimensions(variant, {
    minimumTouchTarget: tokens.minimumTouchTarget,

    ...options.dimensions,
  });

  const compact = variant === EMPTY_STATE_VARIANTS.COMPACT;

  const outlined = variant === EMPTY_STATE_VARIANTS.OUTLINED;

  const elevated = variant === EMPTY_STATE_VARIANTS.ELEVATED;

  const workspace = variant === EMPTY_STATE_VARIANTS.WORKSPACE;

  const darkMode = tokens.mode === "dark";

  const animationEnabled =
    options.animate !== false &&
    !tokens.reducedMotion &&
    !tokens.forcedColors &&
    animation !== EMPTY_STATE_ANIMATIONS.NONE;

  const flexAlignment =
    align === "start" ? "flex-start" : align === "end" ? "flex-end" : "center";

  const transition = tokens.reducedMotion
    ? "none"
    : theme.transitions.create(
        ["background-color", "border-color", "box-shadow"],
        {
          duration: 180,
        },
      );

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

      alignItems: flexAlignment,

      justifyContent: "center",

      minWidth: 0,

      minHeight: dimensions.minimumHeight,

      width: options.fullWidth === false ? "auto" : "100%",

      maxWidth: "100%",

      boxSizing: "border-box",

      p: dimensions.padding,

      gap: dimensions.gap,

      textAlign: align,

      color: tokens.colors.text,

      borderRadius: `${tokens.radius}px`,

      backgroundColor: elevated
        ? tokens.colors.surface
        : workspace
          ? alpha(tokens.colors.accent, darkMode ? 0.025 : 0.018)
          : "transparent",

      border: outlined
        ? `1px dashed ${tokens.colors.divider}`
        : elevated
          ? `1px solid ${tokens.colors.divider}`
          : workspace
            ? `1px dashed ${alpha(tokens.colors.accent, 0.25)}`
            : "1px solid transparent",

      boxShadow: elevated ? theme.shadows[2] : "none",

      backgroundImage: "none",

      transition,

      animation:
        animationEnabled && animation === EMPTY_STATE_ANIMATIONS.FADE
          ? `${fadeAnimation} ${dimensions.animationDuration}ms ease-out both`
          : "none",

      "@media (prefers-reduced-motion: reduce)": {
        animation: "none",

        transition: "none",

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

    illustration: {
      position: "relative",

      display: "flex",

      alignItems: "center",

      justifyContent: "center",

      width: dimensions.illustrationSize,

      height: dimensions.illustrationSize,

      maxWidth: "100%",

      flexShrink: 0,

      color: tokens.colors.accent,

      mb: compact ? 0 : 0.5,

      animation:
        animationEnabled && animation === EMPTY_STATE_ANIMATIONS.FLOAT
          ? `${floatAnimation} 2400ms ease-in-out 2`
          : animationEnabled && animation === EMPTY_STATE_ANIMATIONS.PULSE
            ? `${pulseAnimation} 1800ms ease-in-out 2`
            : "none",
    },

    illustrationBackground: {
      position: "absolute",

      inset: "9%",

      borderRadius: "50%",

      backgroundColor: alpha(tokens.colors.accent, darkMode ? 0.09 : 0.07),

      border: `1px solid ${alpha(tokens.colors.accent, 0.12)}`,

      pointerEvents: "none",
    },

    illustrationRing: {
      position: "absolute",

      inset: 0,

      borderRadius: "50%",

      border: `1px dashed ${alpha(tokens.colors.accent, 0.24)}`,

      pointerEvents: "none",
    },

    iconContainer: {
      position: "relative",

      zIndex: 1,

      display: "inline-flex",

      alignItems: "center",

      justifyContent: "center",

      width: "66%",

      height: "66%",

      borderRadius: `${tokens.radius * 2}px`,

      color: tokens.colors.accent,

      backgroundColor: tokens.colors.surface,

      border: `1px solid ${alpha(tokens.colors.accent, 0.16)}`,

      boxShadow: darkMode ? "none" : theme.shadows[1],

      "& .MuiSvgIcon-root": {
        fontSize: dimensions.iconSize,
      },

      "@media (forced-colors: active)": {
        borderColor: "CanvasText",

        boxShadow: "none",
      },
    },

    plainIcon: {
      display: "inline-flex",

      alignItems: "center",

      justifyContent: "center",

      color: tokens.colors.accent,

      "& .MuiSvgIcon-root": {
        fontSize: dimensions.iconSize,
      },
    },

    customIllustration: {
      display: "flex",

      alignItems: "center",

      justifyContent: "center",

      maxWidth: "100%",

      "& img, & svg": {
        maxWidth: "100%",

        height: "auto",
      },
    },

    content: {
      display: "flex",

      flexDirection: "column",

      alignItems: flexAlignment,

      gap: compact ? 0.5 : 0.75,

      minWidth: 0,

      width: "100%",

      maxWidth: dimensions.maximumContentWidth,
    },

    title: {
      color: tokens.colors.text,

      fontWeight: 700,

      lineHeight: 1.35,

      overflowWrap: "anywhere",

      maxWidth: "100%",

      fontSize: compact
        ? "1rem"
        : {
            xs: "1.125rem",
            sm: "1.25rem",
          },
    },

    subtitle: {
      color: tokens.colors.accent,

      fontWeight: 500,

      overflowWrap: "anywhere",

      maxWidth: "100%",
    },

    description: {
      color: tokens.colors.secondaryText,

      lineHeight: 1.7,

      overflowWrap: "anywhere",

      maxWidth: "100%",

      whiteSpace: "pre-line",
    },

    badge: {
      maxWidth: "100%",

      height: "auto",

      minHeight: 24,

      "& .MuiChip-label": {
        whiteSpace: "normal",

        overflowWrap: "anywhere",

        py: 0.5,
      },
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

      justifyContent: flexAlignment,

      flexWrap: "wrap",

      gap: 1,

      mt: 0.75,

      minWidth: 0,

      width: "100%",

      maxWidth: dimensions.maximumContentWidth,
    },

    actionButton: {
      minHeight: dimensions.minimumTouchTarget,

      minWidth: 0,

      px: compact ? 1.5 : 2.5,

      borderRadius: `${tokens.radius}px`,

      textTransform: "none",

      fontWeight: 600,

      lineHeight: 1.5,

      overflowWrap: "anywhere",

      transition,

      ...focusStyles,
    },

    customContent: {
      minWidth: 0,

      maxWidth: "100%",

      width: "100%",

      overflowWrap: "anywhere",
    },

    loading: {
      display: "inline-flex",

      alignItems: "center",

      justifyContent: "center",

      gap: 1,

      color: tokens.colors.secondaryText,

      minHeight: 24,
    },

    error: {
      color: tokens.colors.error,

      maxWidth: dimensions.maximumContentWidth,

      overflowWrap: "anywhere",
    },

    footer: {
      width: "100%",

      maxWidth: dimensions.maximumContentWidth,

      color: tokens.colors.secondaryText,

      mt: 0.5,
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
 * 14. Decorative geometric illustration
 *
 * Original SVG illustration.
 * No external image assets or network requests.
 * ======================================================= */

export const EmptyStateDecoration = memo(function EmptyStateDecoration({
  color = "currentColor",
}) {
  return (
    <Box
      component="svg"
      viewBox="0 0 120 120"
      aria-hidden="true"
      focusable="false"
      sx={{
        position: "absolute",

        inset: 0,

        width: "100%",

        height: "100%",

        overflow: "visible",

        pointerEvents: "none",
      }}
    >
      <circle cx="14" cy="30" r="3" fill={color} opacity="0.45" />

      <circle cx="105" cy="88" r="3" fill={color} opacity="0.35" />

      <circle cx="92" cy="14" r="2" fill={color} opacity="0.55" />

      <circle cx="25" cy="105" r="2" fill={color} opacity="0.4" />

      <path
        d="M103 25 L109 31 L103 37 L97 31 Z"
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        opacity="0.55"
      />

      <path
        d="M15 79 L21 85 L15 91 L9 85 Z"
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        opacity="0.45"
      />

      <path
        d="M55 7 H65 M60 2 V12"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.4"
      />

      <path
        d="M54 113 H62 M58 109 V117"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.35"
      />
    </Box>
  );
});

/* =========================================================
 * 15. Empty state illustration component
 * ======================================================= */

export const EmptyStateIllustration = memo(function EmptyStateIllustration({
  icon,

  illustration,

  illustrationType = EMPTY_STATE_DEFAULTS.illustrationType,

  showIcon = true,

  showIllustration = true,

  showDecorations = true,

  styles,

  tokens,

  sx,
}) {
  const type = normalizeEmptyStateIllustrationType(illustrationType);

  if (!showIllustration || type === EMPTY_STATE_ILLUSTRATIONS.NONE) {
    return null;
  }

  if (hasContent(illustration)) {
    return (
      <Box
        data-testid={EMPTY_STATE_TEST_IDS.illustration}
        sx={mergeEmptyStateSx(styles.customIllustration, sx)}
      >
        {illustration}
      </Box>
    );
  }

  if (!showIcon) {
    return null;
  }

  const iconContent = renderEmptyStateIcon(icon);

  if (!iconContent) {
    return null;
  }

  const geometric = type === EMPTY_STATE_ILLUSTRATIONS.GEOMETRIC;

  return (
    <Box
      aria-hidden="true"
      data-testid={EMPTY_STATE_TEST_IDS.illustration}
      sx={mergeEmptyStateSx(styles.illustration, sx)}
    >
      {geometric && (
        <>
          <Box sx={styles.illustrationBackground} />

          <Box sx={styles.illustrationRing} />

          {showDecorations && (
            <EmptyStateDecoration color={tokens.colors.accent} />
          )}
        </>
      )}

      <Box
        data-testid={EMPTY_STATE_TEST_IDS.icon}
        sx={geometric ? styles.iconContainer : styles.plainIcon}
      >
        {iconContent}
      </Box>
    </Box>
  );
});

/* =========================================================
 * 16. Empty state badge component
 * ======================================================= */

export const EmptyStateBadge = memo(function EmptyStateBadge({
  badge,

  styles,
}) {
  const normalized = normalizeEmptyStateBadge(badge);

  if (!normalized) {
    return null;
  }

  const icon = renderEmptyStateIcon(normalized.icon);

  return (
    <Chip
      size="small"
      label={normalized.label}
      color={normalized.color}
      variant={normalized.variant}
      icon={icon ?? undefined}
      data-testid={EMPTY_STATE_TEST_IDS.badge}
      sx={mergeEmptyStateSx(styles.badge, normalized.sx)}
    />
  );
});

/* =========================================================
 * 17. Action execution controller
 *
 * A shared action lock prevents duplicate submissions
 * and simultaneous conflicting actions.
 *
 * onNavigate owns navigation when supplied.
 *
 * When an action includes both onClick and path,
 * onClick owns execution unless onNavigate is supplied.
 * ======================================================= */

export function useEmptyStateActionController({
  disabled = false,

  onNavigate,

  onActionStart,

  onActionComplete,

  onActionError,

  errorMessage = EMPTY_STATE_DEFAULTS.actionErrorMessage,
} = {}) {
  const mountedRef = useRef(false);

  const pendingRef = useRef(null);

  const controllerRef = useRef(null);

  const [pendingActionId, setPendingActionId] = useState(null);

  const [error, setError] = useState(null);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;

      controllerRef.current?.abort();

      controllerRef.current = null;

      pendingRef.current = null;
    };
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const releaseAction = useCallback((controller) => {
    if (controllerRef.current !== controller) {
      return;
    }

    controllerRef.current = null;
    pendingRef.current = null;

    if (mountedRef.current) {
      setPendingActionId(null);
    }
  }, []);

  const execute = useCallback(
    async (action, event) => {
      if (
        !mountedRef.current ||
        disabled ||
        action.disabled ||
        action.loading ||
        pendingRef.current !== null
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

      controllerRef.current = controller;

      pendingRef.current = action.id;

      setPendingActionId(action.id);

      setError(null);

      const context = {
        action,

        actionId: action.id,

        type: action.type,

        path: action.path,

        signal: controller.signal,

        event,
      };

      try {
        if (typeof onActionStart === "function") {
          const allowed = await onActionStart(context);

          if (allowed === false) {
            return false;
          }
        }

        if (controller.signal.aborted || !mountedRef.current) {
          return false;
        }

        let result;

        if (action.onClick) {
          result = await action.onClick(context);

          if (result === false) {
            return false;
          }
        }

        if (controller.signal.aborted || !mountedRef.current) {
          return false;
        }

        if (action.path && typeof onNavigate === "function") {
          result = await onNavigate(action.path, context);

          if (result === false) {
            return false;
          }
        }

        if (!controller.signal.aborted && mountedRef.current) {
          await onActionComplete?.(result, context);
        }

        return true;
      } catch (actionError) {
        if (
          controller.signal.aborted ||
          actionError?.name === "AbortError" ||
          !mountedRef.current
        ) {
          return false;
        }

        setError(errorMessage);

        try {
          await onActionError?.(actionError, context);
        } catch {
          // Reporting failures must not create
          // unhandled promise rejections.
        }

        return false;
      } finally {
        releaseAction(controller);
      }
    },
    [
      disabled,
      onNavigate,
      onActionStart,
      onActionComplete,
      onActionError,
      errorMessage,
      releaseAction,
    ],
  );

  return {
    pendingActionId,

    pending: pendingActionId !== null,

    error,

    clearError,

    execute,
  };
}

/* =========================================================
 * 18. Empty state loading indicator
 * ======================================================= */

export const EmptyStateLoadingIndicator = memo(
  function EmptyStateLoadingIndicator({
    label = "Loading...",

    reducedMotion = false,

    styles,

    size = 18,
  }) {
    return (
      <Box
        role="status"
        data-testid={EMPTY_STATE_TEST_IDS.loading}
        sx={styles.loading}
      >
        {reducedMotion ? (
          <Typography component="span" aria-hidden="true" fontWeight={700}>
            …
          </Typography>
        ) : (
          <CircularProgress size={size} thickness={4} aria-hidden="true" />
        )}

        <Typography component="span" variant="caption">
          {label}
        </Typography>
      </Box>
    );
  },
);

/* =========================================================
 * 19. Empty state action button
 * ======================================================= */

export const EmptyStateActionButton = memo(function EmptyStateActionButton({
  action,

  controller,

  disabled = false,

  loading = false,

  reducedMotion = false,

  direction = "ltr",

  onNavigate,

  primary = false,

  secondary = false,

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
    pending ||
    controller.pending ||
    missingRouter;

  const actionIcon =
    action.type === EMPTY_STATE_ACTION_TYPES.BACK &&
    action.startIcon === ArrowBackRounded &&
    direction === "rtl"
      ? ArrowForwardRounded
      : action.type === EMPTY_STATE_ACTION_TYPES.EXPLORE &&
          action.startIcon === ArrowForwardRounded &&
          direction === "rtl"
        ? ArrowBackRounded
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
    renderEmptyStateIcon(actionIcon)
  );

  const endIcon = renderEmptyStateIcon(action.endIcon);

  const testId = primary
    ? EMPTY_STATE_TEST_IDS.primaryAction
    : secondary
      ? EMPTY_STATE_TEST_IDS.secondaryAction
      : EMPTY_STATE_TEST_IDS.action;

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

  const disabledReason = missingRouter
    ? "Navigation requires a router."
    : action.disabledReason;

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
      endIcon={endIcon}
      aria-label={
        pending ? `${action.ariaLabel}, processing` : action.ariaLabel
      }
      aria-busy={pending || undefined}
      title={blocked && disabledReason ? disabledReason : undefined}
      data-testid={testId}
      data-action-id={action.id}
      data-action-type={action.type}
      sx={mergeEmptyStateSx(styles.actionButton, action.sx)}
    >
      {action.label}
    </Button>
  );
});

/* =========================================================
 * 20. Empty state actions container
 * ======================================================= */

export const EmptyStateActions = memo(function EmptyStateActions({
  primaryAction,

  secondaryActions = [],

  actionSlot,

  beforeActions,

  afterActions,

  controller,

  disabled = false,

  loading = false,

  reducedMotion = false,

  direction = "ltr",

  onNavigate,

  styles,

  sx,
}) {
  const hasActions = Boolean(
    primaryAction ||
    secondaryActions.length ||
    hasContent(actionSlot) ||
    hasContent(beforeActions) ||
    hasContent(afterActions),
  );

  if (!hasActions) {
    return null;
  }

  return (
    <Box
      role="group"
      aria-label="Available actions"
      data-testid={EMPTY_STATE_TEST_IDS.actions}
      sx={mergeEmptyStateSx(styles.actions, sx)}
    >
      {beforeActions}

      {hasContent(actionSlot) ? (
        actionSlot
      ) : (
        <>
          {primaryAction && (
            <EmptyStateActionButton
              action={primaryAction}
              controller={controller}
              disabled={disabled}
              loading={loading}
              reducedMotion={reducedMotion}
              direction={direction}
              onNavigate={onNavigate}
              styles={styles}
              primary
            />
          )}

          {secondaryActions.map((action, index) => (
            <EmptyStateActionButton
              key={action.id}
              action={action}
              controller={controller}
              disabled={disabled}
              loading={loading}
              reducedMotion={reducedMotion}
              direction={direction}
              onNavigate={onNavigate}
              styles={styles}
              secondary={index === 0}
            />
          ))}
        </>
      )}

      {afterActions}
    </Box>
  );
});

/* =========================================================
 * 21. Main component controller
 * ======================================================= */

export function useEmptyStateController(options = {}) {
  const type = normalizeEmptyStateType(options.type);

  const variant = normalizeEmptyStateVariant(options.variant);

  const preset = getEmptyStatePreset(type);

  const title = options.title ?? preset.title;

  const subtitle = options.subtitle ?? preset.subtitle;

  const description = options.description ?? preset.description;

  const icon = options.icon === false ? null : (options.icon ?? preset.icon);

  const color = options.color ?? preset.color;

  const contextualActions = useMemo(
    () =>
      createEmptyStateContextualActions(type, {
        onCreate: options.onCreate,

        onImport: options.onImport,

        onRefresh: options.onRefresh,

        onClearSearch: options.onClearSearch,

        onClearFilters: options.onClearFilters,

        onBack: options.onBack,

        onHelp: options.onHelp,

        createPath: options.createPath,

        importPath: options.importPath,

        backPath: options.backPath,

        helpPath: options.helpPath,
      }),
    [
      type,
      options.onCreate,
      options.onImport,
      options.onRefresh,
      options.onClearSearch,
      options.onClearFilters,
      options.onBack,
      options.onHelp,
      options.createPath,
      options.importPath,
      options.backPath,
      options.helpPath,
    ],
  );

  const actionConfiguration = useMemo(
    () => ({
      registeredPaths: options.registeredPaths ?? DEFAULT_REGISTERED_PATHS,

      enforceRegisteredRoutes: options.enforceRegisteredRoutes !== false,
    }),
    [options.registeredPaths, options.enforceRegisteredRoutes],
  );

  const primaryAction = useMemo(
    () =>
      options.primaryAction === false
        ? null
        : normalizeEmptyStateAction(
            options.primaryAction ?? contextualActions[0],
            {
              ...actionConfiguration,

              primary: true,
            },
          ),
    [options.primaryAction, contextualActions, actionConfiguration],
  );

  const secondaryActions = useMemo(() => {
    const explicitActions = [
      options.secondaryAction,

      ...(Array.isArray(options.secondaryActions)
        ? options.secondaryActions
        : []),

      ...(Array.isArray(options.actions) ? options.actions : []),
    ].filter(Boolean);

    const useContextualActions =
      options.secondaryAction === undefined &&
      options.secondaryActions === undefined &&
      options.actions === undefined;

    const rawActions = useContextualActions
      ? contextualActions.filter((action) => action.id !== primaryAction?.id)
      : explicitActions;

    return normalizeEmptyStateActions(rawActions, actionConfiguration).filter(
      (action) => action.id !== primaryAction?.id,
    );
  }, [
    options.secondaryAction,
    options.secondaryActions,
    options.actions,
    contextualActions,
    primaryAction,
    actionConfiguration,
  ]);

  const actionController = useEmptyStateActionController({
    disabled: options.disabled === true || options.loading === true,

    onNavigate: options.onNavigate,

    onActionStart: options.onActionStart,

    onActionComplete: options.onActionComplete,

    onActionError: options.onActionError,

    errorMessage: options.actionErrorMessage,
  });

  return {
    type,

    variant,

    title,

    subtitle,

    description,

    icon,

    color,

    primaryAction,

    secondaryActions,

    actionController,

    disabled: options.disabled === true,

    loading: options.loading === true,

    busy: options.loading === true || actionController.pending,
  };
}

/* =========================================================
 * 22. Main EmptyState component
 * ======================================================= */

const EmptyState = memo(
  forwardRef(function EmptyState(
    {
      id,

      type = EMPTY_STATE_DEFAULTS.type,

      variant = EMPTY_STATE_DEFAULTS.variant,

      title,

      subtitle,

      description,

      titleComponent = EMPTY_STATE_DEFAULTS.titleComponent,

      icon,

      illustration,

      illustrationType = EMPTY_STATE_DEFAULTS.illustrationType,

      badge,

      color,

      align = EMPTY_STATE_DEFAULTS.align,

      primaryAction,

      secondaryAction,

      secondaryActions,

      actions,

      onCreate,

      onImport,

      onRefresh,

      onClearSearch,

      onClearFilters,

      onBack,

      onHelp,

      createPath,

      importPath,

      backPath,

      helpPath,

      registeredPaths = DEFAULT_REGISTERED_PATHS,

      enforceRegisteredRoutes = EMPTY_STATE_DEFAULTS.enforceRegisteredRoutes,

      onNavigate,

      onActionStart,

      onActionComplete,

      onActionError,

      actionErrorMessage = EMPTY_STATE_DEFAULTS.actionErrorMessage,

      loading = EMPTY_STATE_DEFAULTS.loading,

      loadingLabel = "Loading...",

      disabled = EMPTY_STATE_DEFAULTS.disabled,

      fullWidth = EMPTY_STATE_DEFAULTS.fullWidth,

      animate = EMPTY_STATE_DEFAULTS.animate,

      animation = EMPTY_STATE_DEFAULTS.animation,

      reducedMotion = false,

      showIcon = EMPTY_STATE_DEFAULTS.showIcon,

      showIllustration = EMPTY_STATE_DEFAULTS.showIllustration,

      showActions = EMPTY_STATE_DEFAULTS.showActions,

      showBadge = EMPTY_STATE_DEFAULTS.showBadge,

      showDecorations = EMPTY_STATE_DEFAULTS.showDecorations,

      announce = false,

      ariaLabel,

      minimumHeight,

      maximumContentWidth,

      illustrationSize,

      iconSize,

      animationDuration,

      dimensions,

      titleSlot,

      subtitleSlot,

      descriptionSlot,

      illustrationSlot,

      badgeSlot,

      contentSlot,

      actionSlot,

      beforeActions,

      afterActions,

      loadingSlot,

      footerSlot,

      children,

      illustrationSx,

      contentSx,

      titleSx,

      subtitleSx,

      descriptionSx,

      actionsSx,

      footerSx,

      sx,
    },
    ref,
  ) {
    const theme = useTheme();

    const generatedId = useId();

    const stateId = id ?? `jewelcad-empty-state-${generatedId}`;

    const titleId = `${stateId}-title`;

    const subtitleId = `${stateId}-subtitle`;

    const descriptionId = `${stateId}-description`;

    const systemReducedMotion = useMediaQuery(
      "(prefers-reduced-motion: reduce)",
      {
        noSsr: true,
      },
    );

    const controller = useEmptyStateController({
      type,

      variant,

      title,

      subtitle,

      description,

      icon,

      color,

      primaryAction,

      secondaryAction,

      secondaryActions,

      actions,

      onCreate,

      onImport,

      onRefresh,

      onClearSearch,

      onClearFilters,

      onBack,

      onHelp,

      createPath,

      importPath,

      backPath,

      helpPath,

      registeredPaths,

      enforceRegisteredRoutes,

      onNavigate,

      onActionStart,

      onActionComplete,

      onActionError,

      actionErrorMessage,

      disabled,

      loading,
    });

    const tokens = resolveEmptyStateThemeTokens(theme, {
      color: controller.color,

      reducedMotion: reducedMotion || systemReducedMotion,
    });

    const resolvedDimensions = useMemo(
      () => ({
        ...dimensions,

        ...(minimumHeight !== undefined
          ? {
              minimumHeight,
            }
          : {}),

        ...(maximumContentWidth !== undefined
          ? {
              maximumContentWidth,
            }
          : {}),

        ...(illustrationSize !== undefined
          ? {
              illustrationSize,
            }
          : {}),

        ...(iconSize !== undefined
          ? {
              iconSize,
            }
          : {}),

        ...(animationDuration !== undefined
          ? {
              animationDuration,
            }
          : {}),
      }),
      [
        dimensions,
        minimumHeight,
        maximumContentWidth,
        illustrationSize,
        iconSize,
        animationDuration,
      ],
    );

    const componentDimensions = resolveEmptyStateDimensions(
      controller.variant,
      resolvedDimensions,
    );

    const styles = useMemo(
      () =>
        createEmptyStateStyles(theme, {
          variant: controller.variant,

          color: controller.color,

          align,

          fullWidth,

          animate,

          animation,

          reducedMotion: tokens.reducedMotion,

          dimensions: resolvedDimensions,
        }),
      [
        theme,
        controller.variant,
        controller.color,
        align,
        fullWidth,
        animate,
        animation,
        tokens.reducedMotion,
        resolvedDimensions,
      ],
    );

    const resolvedTitle = titleSlot ?? controller.title;

    const resolvedSubtitle = subtitleSlot ?? controller.subtitle;

    const resolvedDescription = descriptionSlot ?? controller.description;

    const hasTitle = hasContent(resolvedTitle);

    const hasSubtitle = hasContent(resolvedSubtitle);

    const hasDescription = hasContent(resolvedDescription);

    const descriptionIds = [
      hasSubtitle ? subtitleId : null,

      hasDescription ? descriptionId : null,
    ].filter(Boolean);

    const elevated = controller.variant === EMPTY_STATE_VARIANTS.ELEVATED;

    const RootComponent = elevated ? Paper : Box;

    const rootProps = elevated
      ? {
          elevation: 0,
        }
      : {};

    const announcement = [
      typeof controller.title === "string" ? controller.title : "",

      typeof controller.description === "string" ? controller.description : "",
    ]
      .filter(Boolean)
      .join(". ");

    return (
      <RootComponent
        {...rootProps}
        ref={ref}
        id={stateId}
        component="section"
        aria-label={ariaLabel ?? (hasTitle ? undefined : "Empty state")}
        aria-labelledby={!ariaLabel && hasTitle ? titleId : undefined}
        aria-describedby={
          descriptionIds.length ? descriptionIds.join(" ") : undefined
        }
        aria-busy={controller.busy || undefined}
        data-testid={EMPTY_STATE_TEST_IDS.root}
        data-empty-state-type={controller.type}
        data-variant={controller.variant}
        data-theme={tokens.mode}
        data-loading={String(controller.loading)}
        sx={mergeEmptyStateSx(styles.root, sx)}
      >
        {showIllustration && (
          <EmptyStateIllustration
            icon={controller.icon}
            illustration={illustrationSlot ?? illustration}
            illustrationType={illustrationType}
            showIcon={showIcon}
            showIllustration={showIllustration}
            showDecorations={showDecorations}
            styles={styles}
            tokens={tokens}
            sx={illustrationSx}
          />
        )}

        <Box
          data-testid={EMPTY_STATE_TEST_IDS.content}
          sx={mergeEmptyStateSx(styles.content, contentSx)}
        >
          {showBadge &&
            (badgeSlot ?? <EmptyStateBadge badge={badge} styles={styles} />)}

          {hasTitle && (
            <Typography
              id={titleId}
              component={normalizeEmptyStateTitleComponent(titleComponent)}
              variant={componentDimensions.titleVariant}
              data-testid={EMPTY_STATE_TEST_IDS.title}
              sx={mergeEmptyStateSx(styles.title, titleSx)}
            >
              {resolvedTitle}
            </Typography>
          )}

          {hasSubtitle && (
            <Typography
              id={subtitleId}
              component="div"
              variant="body2"
              data-testid={EMPTY_STATE_TEST_IDS.subtitle}
              sx={mergeEmptyStateSx(styles.subtitle, subtitleSx)}
            >
              {resolvedSubtitle}
            </Typography>
          )}

          {hasDescription && (
            <Typography
              id={descriptionId}
              component="div"
              variant={componentDimensions.descriptionVariant}
              data-testid={EMPTY_STATE_TEST_IDS.description}
              sx={mergeEmptyStateSx(styles.description, descriptionSx)}
            >
              {resolvedDescription}
            </Typography>
          )}

          {(hasContent(contentSlot) || hasContent(children)) && (
            <Box sx={styles.customContent}>
              {contentSlot}

              {children}
            </Box>
          )}

          {controller.loading &&
            (loadingSlot ?? (
              <EmptyStateLoadingIndicator
                label={loadingLabel}
                reducedMotion={tokens.reducedMotion}
                styles={styles}
              />
            ))}
        </Box>

        {showActions && (
          <EmptyStateActions
            primaryAction={controller.primaryAction}
            secondaryActions={controller.secondaryActions}
            actionSlot={actionSlot}
            beforeActions={beforeActions}
            afterActions={afterActions}
            controller={controller.actionController}
            disabled={controller.disabled}
            loading={controller.loading}
            reducedMotion={tokens.reducedMotion}
            direction={tokens.direction}
            onNavigate={onNavigate}
            styles={styles}
            sx={actionsSx}
          />
        )}

        {controller.actionController.error && (
          <Typography
            role="alert"
            variant="caption"
            data-testid={EMPTY_STATE_TEST_IDS.error}
            sx={styles.error}
          >
            {controller.actionController.error}
          </Typography>
        )}

        {hasContent(footerSlot) && (
          <Box
            data-testid={EMPTY_STATE_TEST_IDS.footer}
            sx={mergeEmptyStateSx(styles.footer, footerSx)}
          >
            {footerSlot}
          </Box>
        )}

        {announce && (
          <Box
            role="status"
            aria-live="polite"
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
          {controller.actionController.pending ? "Processing action." : ""}
        </Box>
      </RootComponent>
    );
  }),
);

EmptyState.displayName = "EmptyState";

/* =========================================================
 * 23. Standard variant
 * ======================================================= */

export const StandardEmptyState = memo(
  forwardRef(function StandardEmptyState(props, ref) {
    return (
      <EmptyState
        {...props}
        ref={ref}
        variant={EMPTY_STATE_VARIANTS.STANDARD}
      />
    );
  }),
);

/* =========================================================
 * 24. Compact variant
 * ======================================================= */

export const CompactEmptyState = memo(
  forwardRef(function CompactEmptyState(props, ref) {
    return (
      <EmptyState
        illustrationType={EMPTY_STATE_ILLUSTRATIONS.ICON}
        showDecorations={false}
        {...props}
        ref={ref}
        variant={EMPTY_STATE_VARIANTS.COMPACT}
      />
    );
  }),
);

/* =========================================================
 * 25. Outlined variant
 * ======================================================= */

export const OutlinedEmptyState = memo(
  forwardRef(function OutlinedEmptyState(props, ref) {
    return (
      <EmptyState
        {...props}
        ref={ref}
        variant={EMPTY_STATE_VARIANTS.OUTLINED}
      />
    );
  }),
);

/* =========================================================
 * 26. Elevated variant
 * ======================================================= */

export const ElevatedEmptyState = memo(
  forwardRef(function ElevatedEmptyState(props, ref) {
    return (
      <EmptyState
        {...props}
        ref={ref}
        variant={EMPTY_STATE_VARIANTS.ELEVATED}
      />
    );
  }),
);

/* =========================================================
 * 27. CAD workspace variant
 * ======================================================= */

export const WorkspaceEmptyState = memo(
  forwardRef(function WorkspaceEmptyState(props, ref) {
    return (
      <EmptyState
        type={EMPTY_STATE_TYPES.EMPTY_WORKSPACE}
        animate={false}
        {...props}
        ref={ref}
        variant={EMPTY_STATE_VARIANTS.WORKSPACE}
      />
    );
  }),
);

/* =========================================================
 * 28. No data state
 * ======================================================= */

export const NoDataEmptyState = memo(
  forwardRef(function NoDataEmptyState(props, ref) {
    return <EmptyState {...props} ref={ref} type={EMPTY_STATE_TYPES.NO_DATA} />;
  }),
);

/* =========================================================
 * 29. No search results state
 * ======================================================= */

export const NoResultsEmptyState = memo(
  forwardRef(function NoResultsEmptyState(
    {
      query = "",

      description,

      ...props
    },
    ref,
  ) {
    const normalizedQuery = normalizeText(query).trim().slice(0, 250);

    const resolvedDescription =
      description ??
      (normalizedQuery
        ? `No results match "${normalizedQuery}". Try a different search term or clear your search.`
        : undefined);

    return (
      <EmptyState
        announce
        {...props}
        ref={ref}
        type={EMPTY_STATE_TYPES.NO_RESULTS}
        description={resolvedDescription}
      />
    );
  }),
);

/* =========================================================
 * 30. Project management empty state
 * ======================================================= */

export const ProjectEmptyState = memo(
  forwardRef(function ProjectEmptyState(props, ref) {
    return (
      <EmptyState {...props} ref={ref} type={EMPTY_STATE_TYPES.NO_PROJECTS} />
    );
  }),
);

/* =========================================================
 * 31. Gemstone library empty state
 * ======================================================= */

export const GemstoneEmptyState = memo(
  forwardRef(function GemstoneEmptyState(props, ref) {
    return (
      <EmptyState {...props} ref={ref} type={EMPTY_STATE_TYPES.NO_GEMSTONES} />
    );
  }),
);

/* =========================================================
 * 32. Material library empty state
 * ======================================================= */

export const MaterialEmptyState = memo(
  forwardRef(function MaterialEmptyState(props, ref) {
    return (
      <EmptyState {...props} ref={ref} type={EMPTY_STATE_TYPES.NO_MATERIALS} />
    );
  }),
);

/* =========================================================
 * 33. Template library empty state
 * ======================================================= */

export const TemplateEmptyState = memo(
  forwardRef(function TemplateEmptyState(props, ref) {
    return (
      <EmptyState {...props} ref={ref} type={EMPTY_STATE_TYPES.NO_TEMPLATES} />
    );
  }),
);

/* =========================================================
 * 34. Filtered results empty state
 * ======================================================= */

export const FilteredEmptyState = memo(
  forwardRef(function FilteredEmptyState(
    {
      activeFilterCount = 0,

      badge,

      ...props
    },
    ref,
  ) {
    const count = Math.floor(normalizeNumber(activeFilterCount, 0, 0, 10000));

    const resolvedBadge =
      badge ??
      (count > 0
        ? {
            label: `${count} active ` + (count === 1 ? "filter" : "filters"),

            color: "primary",

            variant: "outlined",
          }
        : null);

    return (
      <EmptyState
        announce
        {...props}
        ref={ref}
        type={EMPTY_STATE_TYPES.FILTERED_RESULTS}
        badge={resolvedBadge}
      />
    );
  }),
);

/* =========================================================
 * 35. CAD layers empty state
 * ======================================================= */

export const LayersEmptyState = memo(
  forwardRef(function LayersEmptyState(props, ref) {
    return (
      <CompactEmptyState
        animate={false}
        {...props}
        ref={ref}
        type={EMPTY_STATE_TYPES.NO_LAYERS}
      />
    );
  }),
);

/* =========================================================
 * 36. CAD objects empty state
 * ======================================================= */

export const ObjectsEmptyState = memo(
  forwardRef(function ObjectsEmptyState(props, ref) {
    return (
      <CompactEmptyState
        animate={false}
        {...props}
        ref={ref}
        type={EMPTY_STATE_TYPES.NO_OBJECTS}
      />
    );
  }),
);

/* =========================================================
 * 37. CAD properties panel empty state
 * ======================================================= */

export const NoSelectionEmptyState = memo(
  forwardRef(function NoSelectionEmptyState(props, ref) {
    return (
      <CompactEmptyState
        animate={false}
        {...props}
        ref={ref}
        type={EMPTY_STATE_TYPES.NO_SELECTION}
      />
    );
  }),
);

/* =========================================================
 * 38. Files empty state
 * ======================================================= */

export const FilesEmptyState = memo(
  forwardRef(function FilesEmptyState(props, ref) {
    return (
      <EmptyState {...props} ref={ref} type={EMPTY_STATE_TYPES.NO_FILES} />
    );
  }),
);

/* =========================================================
 * 39. Access restricted state
 *
 * Presentation only.
 * Does not implement authentication or authorization.
 * ======================================================= */

export const RestrictedEmptyState = memo(
  forwardRef(function RestrictedEmptyState(props, ref) {
    return (
      <EmptyState
        animate={false}
        {...props}
        ref={ref}
        type={EMPTY_STATE_TYPES.ACCESS_RESTRICTED}
      />
    );
  }),
);

/* =========================================================
 * 40. Unavailable content state
 * ======================================================= */

export const UnavailableEmptyState = memo(
  forwardRef(function UnavailableEmptyState(props, ref) {
    return (
      <EmptyState {...props} ref={ref} type={EMPTY_STATE_TYPES.UNAVAILABLE} />
    );
  }),
);

/* =========================================================
 * 41. Empty state configuration validation
 * ======================================================= */

export function validateEmptyStateConfiguration(configuration = {}) {
  const errors = [];

  const warnings = [];

  if (!isRecord(configuration)) {
    return {
      valid: false,

      errors: ["EmptyState configuration must be an object."],

      warnings: [],
    };
  }

  const enumRules = [
    {
      name: "type",

      values: Object.values(EMPTY_STATE_TYPES),
    },

    {
      name: "variant",

      values: Object.values(EMPTY_STATE_VARIANTS),
    },

    {
      name: "animation",

      values: Object.values(EMPTY_STATE_ANIMATIONS),
    },

    {
      name: "illustrationType",

      values: Object.values(EMPTY_STATE_ILLUSTRATIONS),
    },

    {
      name: "align",

      values: ["start", "center", "end"],
    },

    {
      name: "titleComponent",

      values: ["h1", "h2", "h3", "h4", "h5", "h6", "p", "div"],
    },
  ];

  for (const rule of enumRules) {
    if (
      configuration[rule.name] !== undefined &&
      !rule.values.includes(configuration[rule.name])
    ) {
      errors.push(`Invalid ${rule.name}.`);
    }
  }

  const booleanProperties = [
    "loading",
    "disabled",
    "fullWidth",
    "animate",
    "reducedMotion",
    "showIcon",
    "showIllustration",
    "showActions",
    "showBadge",
    "showDecorations",
    "announce",
    "enforceRegisteredRoutes",
  ];

  for (const name of booleanProperties) {
    if (
      configuration[name] !== undefined &&
      typeof configuration[name] !== "boolean"
    ) {
      errors.push(`${name} must be a boolean.`);
    }
  }

  const callbackProperties = [
    "onCreate",
    "onImport",
    "onRefresh",
    "onClearSearch",
    "onClearFilters",
    "onBack",
    "onHelp",
    "onNavigate",
    "onActionStart",
    "onActionComplete",
    "onActionError",
  ];

  for (const name of callbackProperties) {
    if (
      configuration[name] !== undefined &&
      configuration[name] !== null &&
      typeof configuration[name] !== "function"
    ) {
      errors.push(`${name} must be a function.`);
    }
  }

  const numberRules = [
    {
      name: "minimumHeight",

      minimum: 0,

      maximum: 1200,
    },

    {
      name: "maximumContentWidth",

      minimum: 160,

      maximum: 1200,
    },

    {
      name: "illustrationSize",

      minimum: 32,

      maximum: 240,
    },

    {
      name: "iconSize",

      minimum: 16,

      maximum: 128,
    },

    {
      name: "animationDuration",

      minimum: 100,

      maximum: 2000,
    },
  ];

  for (const rule of numberRules) {
    const value = configuration[rule.name];

    if (
      value !== undefined &&
      (typeof value !== "number" ||
        !Number.isFinite(value) ||
        value < rule.minimum ||
        value > rule.maximum)
    ) {
      errors.push(
        `${rule.name} must be between ` +
          `${rule.minimum} and ${rule.maximum}.`,
      );
    }
  }

  if (
    configuration.secondaryActions !== undefined &&
    !Array.isArray(configuration.secondaryActions)
  ) {
    errors.push("secondaryActions must be an array.");
  }

  if (
    configuration.actions !== undefined &&
    !Array.isArray(configuration.actions)
  ) {
    errors.push("actions must be an array.");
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
    const normalized = normalizeEmptyStateAction(action, configuration);

    if (!normalized) {
      errors.push("An action has an invalid configuration or missing label.");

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

  if (configuration.enforceRegisteredRoutes === false) {
    warnings.push("Registered route enforcement is disabled.");
  }

  if (
    configuration.type === EMPTY_STATE_TYPES.CUSTOM &&
    !hasContent(configuration.title) &&
    !hasContent(configuration.titleSlot) &&
    !configuration.ariaLabel
  ) {
    warnings.push(
      "Custom empty states should provide a title or accessible label.",
    );
  }

  if (configuration.actionSlot && configuredActions.length > 0) {
    warnings.push(
      "actionSlot replaces the standard configured action buttons.",
    );
  }

  return Object.freeze({
    valid: errors.length === 0,

    errors: Object.freeze(errors),

    warnings: Object.freeze(warnings),
  });
}

/* =========================================================
 * 42. Component diagnostics
 * ======================================================= */

export function getEmptyStateDiagnostics() {
  return Object.freeze({
    component: "EmptyState",

    version: EMPTY_STATE_VERSION,

    framework: "React JSX",

    designSystem: "Material UI",

    variants: Object.freeze(Object.values(EMPTY_STATE_VARIANTS)),

    stateTypes: Object.freeze(Object.values(EMPTY_STATE_TYPES)),

    actionTypes: Object.freeze(Object.values(EMPTY_STATE_ACTION_TYPES)),

    capabilities: Object.freeze({
      customizableTitle: true,

      customizableSubtitle: true,

      customizableDescription: true,

      contextualPresets: true,

      customIcons: true,

      customIllustrations: true,

      geometricIllustrations: true,

      externalImageDependency: false,

      primaryActions: true,

      secondaryActions: true,

      contextualActions: true,

      asynchronousActions: true,

      duplicateActionProtection: true,

      abortSignalSupport: true,

      actionErrorHandling: true,

      registeredRouteNavigation: true,

      nativeRouterLinks: true,

      customNavigationCallbacks: true,

      customContentSlots: true,

      customActionSlots: true,

      badges: true,

      loadingStates: true,

      responsiveLayout: true,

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

      accessibilityCertified: false,

      browserCompatibilityVerified: false,

      automatedTestingDeferred: true,
    }),
  });
}

/* =========================================================
 * 43. Compatibility aliases
 * ======================================================= */

export const EmptyContent = EmptyState;

export const EmptyDataState = NoDataEmptyState;

export const EmptySearchState = NoResultsEmptyState;

export const EmptyProjectsState = ProjectEmptyState;

export const EmptyGemstoneLibrary = GemstoneEmptyState;

export const EmptyMaterialLibrary = MaterialEmptyState;

export const EmptyTemplateLibrary = TemplateEmptyState;

export const EmptyFilteredResults = FilteredEmptyState;

export const EmptyCadWorkspace = WorkspaceEmptyState;

export const EmptyCadLayers = LayersEmptyState;

export const EmptyCadObjects = ObjectsEmptyState;

export const EmptyPropertiesPanel = NoSelectionEmptyState;

export const DashboardEmptyState = StandardEmptyState;

export const LibraryEmptyState = OutlinedEmptyState;

export const PanelEmptyState = CompactEmptyState;

export const validateEmptyState = validateEmptyStateConfiguration;

/* =========================================================
 * 44. Centralized EmptyState service
 * ======================================================= */

export const emptyStateService = Object.freeze({
  version: EMPTY_STATE_VERSION,

  types: EMPTY_STATE_TYPES,

  variants: EMPTY_STATE_VARIANTS,

  actionTypes: EMPTY_STATE_ACTION_TYPES,

  animations: EMPTY_STATE_ANIMATIONS,

  illustrationTypes: EMPTY_STATE_ILLUSTRATIONS,

  defaults: EMPTY_STATE_DEFAULTS,

  presets: EMPTY_STATE_PRESETS,

  actionPresets: EMPTY_STATE_ACTION_PRESETS,

  normalizeType: normalizeEmptyStateType,

  normalizeVariant: normalizeEmptyStateVariant,

  normalizeAnimation: normalizeEmptyStateAnimation,

  normalizeIllustrationType: normalizeEmptyStateIllustrationType,

  normalizeAlignment: normalizeEmptyStateAlignment,

  normalizeTitleComponent: normalizeEmptyStateTitleComponent,

  getPreset: getEmptyStatePreset,

  getActionPreset: getEmptyStateActionPreset,

  normalizeBadge: normalizeEmptyStateBadge,

  normalizeAction: normalizeEmptyStateAction,

  normalizeActions: normalizeEmptyStateActions,

  createContextualActions: createEmptyStateContextualActions,

  resolveNavigation: resolveEmptyStateNavigation,

  resolveThemeTokens: resolveEmptyStateThemeTokens,

  resolveDimensions: resolveEmptyStateDimensions,

  createStyles: createEmptyStateStyles,

  validateConfiguration: validateEmptyStateConfiguration,

  getDiagnostics: getEmptyStateDiagnostics,
});

/* =========================================================
 * 45. Default export
 * ======================================================= */

export default EmptyState;

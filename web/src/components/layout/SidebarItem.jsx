/**
 * JewelCAD Studio
 *
 * File: web/src/components/layout/SidebarItem.jsx
 * Phase 2 — Centralized Navigation Integration
 *
 * Architecture:
 * - Centralized navigationConfig.js integration.
 * - No imports from Header.jsx or Sidebar.jsx.
 * - Centralized icon registry integration.
 * - Registered route and feature flag validation.
 * - Optional role-based navigation filtering.
 * - Independent theme-based dimensions and styles.
 * - Flattened Material UI sx composition.
 * - Keyboard-accessible unavailable navigation items.
 *
 * Compatibility:
 * - Existing public component and utility names retained.
 * - Existing onClick(event, item) callback convention retained.
 * - Existing onNavigate(path) callback convention retained.
 * - Standard, compact and workspace variants retained.
 *
 * Decisions:
 * - Unavailable items use focusable aria-disabled buttons
 *   instead of native disabled buttons.
 * - All activation attempts on unavailable items are blocked.
 * - Explicit navigation callbacks own navigation.
 * - Modified link clicks retain native browser behavior.
 * - Role filtering does not replace server authorization.
 *
 * Verification:
 * - Exact previous source compatibility requires local comparison.
 * - Runtime and browser verification remain pending.
 */

import { forwardRef, memo, useCallback, useMemo } from "react";

import {
  Chip,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Tooltip,
  Typography,
  useMediaQuery,
} from "@mui/material";

import { alpha, useTheme } from "@mui/material/styles";

import { Link as RouterLink, useLocation } from "react-router-dom";

import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import FolderOutlinedIcon from "@mui/icons-material/FolderOutlined";
import ViewInArOutlinedIcon from "@mui/icons-material/ViewInArOutlined";
import DiamondOutlinedIcon from "@mui/icons-material/DiamondOutlined";
import CategoryOutlinedIcon from "@mui/icons-material/CategoryOutlined";
import StraightenOutlinedIcon from "@mui/icons-material/StraightenOutlined";
import CalculateOutlinedIcon from "@mui/icons-material/CalculateOutlined";
import SwapHorizOutlinedIcon from "@mui/icons-material/SwapHorizOutlined";
import PeopleOutlineIcon from "@mui/icons-material/PeopleOutline";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import CircleOutlinedIcon from "@mui/icons-material/CircleOutlined";
import LayersOutlinedIcon from "@mui/icons-material/LayersOutlined";
import PrecisionManufacturingOutlinedIcon from "@mui/icons-material/PrecisionManufacturingOutlined";
import WidgetsOutlinedIcon from "@mui/icons-material/WidgetsOutlined";

import appConfig from "../../config/appConfig.js";

import * as iconRegistry from "../../theme/iconRegistry.jsx";

import {
  DEFAULT_REGISTERED_PATHS,
  NAVIGATION_STATUS,
  normalizeNavigationPath,
  normalizeLocationPath,
  normalizeNavigationIconKey,
  createRegisteredPathSet,
  isRegisteredNavigationPath,
  isNavigationPathActive,
  resolveNavigationIcon,
  resolveNavigationAvailability,
  getNavigationFeatureFlags,
  normalizeNavigationRoles,
} from "../../config/navigationConfig.js";

/* =========================================================
 * 1. Public constants
 * ======================================================= */

export const SIDEBAR_ITEM_VERSION = "2.0.0";

export const SIDEBAR_ITEM_VARIANTS = Object.freeze({
  STANDARD: "standard",

  COMPACT: "compact",

  WORKSPACE: "workspace",
});

export const SIDEBAR_ITEM_STATES = Object.freeze({
  DEFAULT: "default",

  ACTIVE: "active",

  DISABLED: "disabled",
});

export const SIDEBAR_ITEM_DEFAULTS = Object.freeze({
  variant: SIDEBAR_ITEM_VARIANTS.STANDARD,

  collapsed: false,

  exact: false,

  selected: false,

  showBadge: true,

  showDisabledIndicator: true,

  showUnavailableLabel: false,

  showTooltip: true,

  validateRegisteredRoute: true,

  enforceFeatureFlags: true,

  enforceRoles: false,

  minimumTouchTarget: 44,

  compactHeight: 44,

  standardHeight: 48,

  workspaceHeight: 44,

  maximumBadgeCount: 99,

  tooltipEnterDelay: 350,

  tooltipLeaveDelay: 0,
});

export const SIDEBAR_ITEM_TEST_IDS = Object.freeze({
  root: "sidebar-item-root",

  button: "sidebar-navigation-item",

  icon: "sidebar-item-icon",

  label: "sidebar-item-label",

  badge: "sidebar-item-badge",

  disabledIndicator: "sidebar-item-disabled-indicator",

  unavailableLabel: "sidebar-item-unavailable-label",
});

export const SIDEBAR_ITEM_BADGE_COLORS = Object.freeze([
  "default",
  "primary",
  "secondary",
  "error",
  "info",
  "success",
  "warning",
]);

export const SIDEBAR_ITEM_BADGE_VARIANTS = Object.freeze([
  "filled",
  "outlined",
]);

export const SIDEBAR_ITEM_DEFAULT_REGISTERED_PATHS = DEFAULT_REGISTERED_PATHS;

export const SIDEBAR_ITEM_FALLBACK_ICONS = Object.freeze({
  dashboard: DashboardOutlinedIcon,

  projects: FolderOutlinedIcon,

  workspace: ViewInArOutlinedIcon,

  templates: WidgetsOutlinedIcon,

  "ring-designer": CircleOutlinedIcon,

  gemstones: DiamondOutlinedIcon,

  "settings-builder": CategoryOutlinedIcon,

  "stone-settings": CategoryOutlinedIcon,

  "jewellery-library": WidgetsOutlinedIcon,

  materials: LayersOutlinedIcon,

  measurement: StraightenOutlinedIcon,

  measurements: StraightenOutlinedIcon,

  calculators: CalculateOutlinedIcon,

  manufacturing: PrecisionManufacturingOutlinedIcon,

  exchange: SwapHorizOutlinedIcon,

  "import-export": SwapHorizOutlinedIcon,

  users: PeopleOutlineIcon,

  settings: SettingsOutlinedIcon,

  help: HelpOutlineIcon,

  locked: LockOutlinedIcon,

  default: CircleOutlinedIcon,
});

const EMPTY_ARRAY = Object.freeze([]);

const EMPTY_OBJECT = Object.freeze({});

const HIDDEN_BADGE = Object.freeze({
  visible: false,

  label: "",

  accessibleLabel: "",

  color: "default",

  variant: "filled",
});

/* =========================================================
 * 2. General utilities
 * ======================================================= */

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function normalizeText(value, fallback = "") {
  return typeof value === "string" ? value.trim() || fallback : fallback;
}

function positiveNumber(value, fallback) {
  return typeof value === "number" && Number.isFinite(value) && value > 0
    ? value
    : fallback;
}

function normalizeInteger(
  value,
  fallback,
  minimum = 0,
  maximum = Number.MAX_SAFE_INTEGER,
) {
  if (!Number.isSafeInteger(value)) {
    return fallback;
  }

  return Math.min(maximum, Math.max(minimum, value));
}

/* =========================================================
 * 3. Material UI sx composition
 *
 * Material UI expects a flat sx array.
 * Nested arrays from parent styles are recursively flattened.
 * Theme callbacks are preserved.
 * ======================================================= */

export function flattenSidebarItemSx(...values) {
  return values
    .flat(Infinity)
    .filter((value) => typeof value === "function" || isObject(value));
}

export function mergeSidebarItemSx(...values) {
  return flattenSidebarItemSx(...values);
}

/* =========================================================
 * 4. Variant normalization
 * ======================================================= */

export function normalizeSidebarItemVariant(value) {
  return Object.values(SIDEBAR_ITEM_VARIANTS).includes(value)
    ? value
    : SIDEBAR_ITEM_VARIANTS.STANDARD;
}

/* =========================================================
 * 5. Centralized icon registry integration
 * ======================================================= */

export function resolveSidebarItemIcon(iconKey, explicitIcon) {
  const key = normalizeNavigationIconKey(iconKey);

  const fallback =
    explicitIcon ??
    SIDEBAR_ITEM_FALLBACK_ICONS[key] ??
    SIDEBAR_ITEM_FALLBACK_ICONS.default;

  return (
    resolveNavigationIcon(key, iconRegistry, fallback) ??
    SIDEBAR_ITEM_FALLBACK_ICONS.default
  );
}

/* =========================================================
 * 6. Registered route validation
 * ======================================================= */

export function validateSidebarItemRoute(
  path,

  registeredPaths = DEFAULT_REGISTERED_PATHS,
) {
  const normalized = normalizeNavigationPath(path);

  const registered =
    normalized !== null &&
    isRegisteredNavigationPath(normalized, registeredPaths);

  return Object.freeze({
    valid: normalized !== null,

    registered,

    path: normalized,

    reason:
      normalized === null
        ? "Invalid navigation path"
        : registered
          ? ""
          : "Coming soon",
  });
}

export function isSidebarItemRouteRegistered(
  path,

  registeredPaths = DEFAULT_REGISTERED_PATHS,
) {
  return isRegisteredNavigationPath(path, registeredPaths);
}

/* =========================================================
 * 7. Badge normalization
 * ======================================================= */

export function normalizeSidebarItemBadgeColor(color) {
  return SIDEBAR_ITEM_BADGE_COLORS.includes(color) ? color : "default";
}

export function normalizeSidebarItemBadgeVariant(variant) {
  return SIDEBAR_ITEM_BADGE_VARIANTS.includes(variant) ? variant : "filled";
}

export function normalizeSidebarItemBadge(
  badge,

  maximumCount = SIDEBAR_ITEM_DEFAULTS.maximumBadgeCount,
) {
  if (badge === null || badge === undefined || badge === false) {
    return HIDDEN_BADGE;
  }

  const limit = normalizeInteger(
    maximumCount,

    SIDEBAR_ITEM_DEFAULTS.maximumBadgeCount,

    1,
    9999,
  );

  const source = isObject(badge)
    ? badge
    : {
        value: badge,
      };

  if (source.hidden === true || source.visible === false) {
    return HIDDEN_BADGE;
  }

  const rawValue = source.value ?? source.count ?? source.label;

  let label = "";

  let accessibleLabel = "";

  if (typeof rawValue === "number") {
    if (!Number.isFinite(rawValue) || rawValue < 0) {
      return HIDDEN_BADGE;
    }

    const count = Math.floor(rawValue);

    if (count === 0 && source.showZero !== true) {
      return HIDDEN_BADGE;
    }

    label = count > limit ? `${limit}+` : String(count);

    accessibleLabel = `${count}`;
  } else if (typeof rawValue === "string") {
    label = rawValue.trim();

    accessibleLabel = label;
  }

  if (!label) {
    return HIDDEN_BADGE;
  }

  return Object.freeze({
    visible: true,

    label,

    accessibleLabel: normalizeText(source.accessibleLabel, accessibleLabel),

    color: normalizeSidebarItemBadgeColor(source.color),

    variant: normalizeSidebarItemBadgeVariant(source.variant),
  });
}

/* =========================================================
 * 8. Sidebar item normalization
 *
 * Raw definitions are preferred.
 *
 * Already resolved navigation items are accepted, but their
 * existing disabled state is retained conservatively.
 *
 * When registered paths, roles or feature flags change,
 * resolve the original navigation definitions again.
 * ======================================================= */

export function normalizeSidebarItem(
  item,

  options = EMPTY_OBJECT,
) {
  const source = isObject(item) ? item : EMPTY_OBJECT;

  const id = normalizeText(source.id);

  const label = normalizeText(source.label);

  const path = normalizeNavigationPath(source.path);

  const valid = Boolean(id && label && path);

  /*
   * Explicit registeredPaths are authoritative.
   *
   * Without explicit registeredPaths, preserve an existing
   * registeredRoute/registered flag from a normalized parent.
   */

  const registeredPaths =
    options.registeredPaths ??
    ((source.registeredRoute === true || source.registered === true) && path
      ? [path]
      : DEFAULT_REGISTERED_PATHS);

  const route = validateSidebarItemRoute(path, registeredPaths);

  const featureFlags = getNavigationFeatureFlags(options.featureFlags);

  const allowedRoles = normalizeNavigationRoles(
    source.allowedRoles ?? source.roles,
  );

  const availability = resolveNavigationAvailability(
    {
      ...source,

      path,

      allowedRoles,

      disabled: source.disabled === true || options.disabled === true,

      hidden: source.hidden === true || options.hidden === true,
    },

    {
      registeredPaths,

      featureFlags,

      currentRoles: options.currentRoles,

      enforceRoles: options.enforceRoles === true,

      enforceFeatureFlags: options.enforceFeatureFlags !== false,
    },
  );

  const available =
    valid &&
    route.registered &&
    availability.available &&
    source.registeredRoute !== false &&
    source.registered !== false;

  const hidden =
    source.hidden === true || options.hidden === true || availability.hidden;

  const disabledReason = available
    ? ""
    : normalizeText(
        options.disabledReason,

        normalizeText(
          source.disabledReason,

          valid
            ? availability.disabledReason || route.reason || "Unavailable"
            : "Invalid navigation item",
        ),
      );

  const iconKey = normalizeNavigationIconKey(source.iconKey ?? id);

  const badge = normalizeSidebarItemBadge(
    options.badge ?? source.badge,

    options.maximumBadgeCount ?? SIDEBAR_ITEM_DEFAULTS.maximumBadgeCount,
  );

  return Object.freeze({
    ...source,

    id,

    label,

    path,

    valid,

    iconKey,

    icon: resolveSidebarItemIcon(iconKey, source.icon),

    description: normalizeText(source.description),

    category: normalizeText(source.category),

    exact:
      typeof options.exact === "boolean"
        ? options.exact
        : source.exact === true,

    registered: route.registered,

    registeredRoute: route.registered,

    allowedRoles,

    roleAllowed: availability.roleAllowed,

    featureEnabled: availability.featureEnabled,

    status: available
      ? NAVIGATION_STATUS.AVAILABLE
      : availability.status === NAVIGATION_STATUS.AVAILABLE
        ? NAVIGATION_STATUS.DISABLED
        : availability.status,

    available,

    disabled: !available,

    disabledReason,

    hidden,

    upcoming:
      !available &&
      (source.upcoming === true ||
        availability.upcoming ||
        (valid && !route.registered)),

    badge,
  });
}

/* =========================================================
 * 9. Active navigation state
 * ======================================================= */

export function resolveSidebarItemActiveState({
  item,

  pathname,

  selected,

  exact,
} = {}) {
  if (
    !item ||
    item.available !== true ||
    item.disabled === true ||
    item.hidden === true
  ) {
    return false;
  }

  if (selected === true) {
    return true;
  }

  return isNavigationPathActive(
    item.path,

    normalizeLocationPath(pathname),

    typeof exact === "boolean" ? exact : item.exact === true,
  );
}

export function resolveSidebarItemState(
  item,

  selected = false,
) {
  if (!item || item.disabled === true || item.available !== true) {
    return SIDEBAR_ITEM_STATES.DISABLED;
  }

  return selected ? SIDEBAR_ITEM_STATES.ACTIVE : SIDEBAR_ITEM_STATES.DEFAULT;
}

/* =========================================================
 * 10. Accessibility labels
 * ======================================================= */

export function resolveSidebarItemAccessibleLabel(
  item,

  options = EMPTY_OBJECT,
) {
  if (!item) {
    return "";
  }

  const parts = [normalizeText(item.label)];

  if (item.disabled === true || item.available !== true) {
    parts.push(normalizeText(item.disabledReason, "Unavailable"));
  }

  if (
    options.showBadge !== false &&
    item.badge?.visible === true &&
    item.badge.accessibleLabel
  ) {
    parts.push(item.badge.accessibleLabel);
  }

  return parts.filter(Boolean).join(", ");
}

export function resolveSidebarItemTooltip(
  item,

  options = EMPTY_OBJECT,
) {
  if (!item || options.showTooltip === false) {
    return "";
  }

  if (item.disabled === true || item.available !== true) {
    return [item.label, item.disabledReason || "Unavailable"]
      .filter(Boolean)
      .join(" — ");
  }

  if (options.collapsed === true) {
    return resolveSidebarItemAccessibleLabel(item, options);
  }

  if (options.showDescriptionTooltip === true && item.description) {
    return item.description;
  }

  return "";
}

export function createSidebarItemAccessibleLabel({
  item = EMPTY_OBJECT,
  badge,
  showBadge = true,
} = {}) {
  const parts = [normalizeText(item.label, "Navigation item")];

  if (item.disabled) {
    parts.push(normalizeText(item.disabledReason, "Unavailable"));
  }

  if (showBadge && !item.disabled && badge?.visible) {
    parts.push(badge.accessibleLabel);
  }

  return parts.filter(Boolean).join(", ");
}

export function createSidebarItemTooltip({
  item = EMPTY_OBJECT,
  collapsed = false,
  showTooltip = true,
  showDescription = false,
} = {}) {
  if (!showTooltip) {
    return "";
  }

  if (item.disabled) {
    return `${item.label} — ${item.disabledReason || "Unavailable"}`;
  }

  if (collapsed) {
    return item.label;
  }

  if (showDescription) {
    return item.description || item.label;
  }

  return "";
}

/* =========================================================
 * 11. Theme-based dimensions
 *
 * No dependency on Sidebar.jsx.
 * Shared theme layout values remain authoritative.
 * ======================================================= */

export function resolveSidebarItemDimensions(
  theme,

  options = EMPTY_OBJECT,
) {
  const variant = normalizeSidebarItemVariant(options.variant);

  const layout = theme.jewelcad?.layout ?? EMPTY_OBJECT;

  const accessibility = theme.jewelcad?.accessibility ?? EMPTY_OBJECT;

  const icons = theme.jewelcad?.icons ?? EMPTY_OBJECT;

  const applicationLayout = appConfig.theme?.layout ?? EMPTY_OBJECT;

  const minimumTouchTarget = Math.max(
    SIDEBAR_ITEM_DEFAULTS.minimumTouchTarget,

    positiveNumber(
      accessibility.minimumTouchTarget,

      SIDEBAR_ITEM_DEFAULTS.minimumTouchTarget,
    ),
  );

  const defaultHeight =
    variant === SIDEBAR_ITEM_VARIANTS.COMPACT
      ? SIDEBAR_ITEM_DEFAULTS.compactHeight
      : variant === SIDEBAR_ITEM_VARIANTS.WORKSPACE
        ? SIDEBAR_ITEM_DEFAULTS.workspaceHeight
        : SIDEBAR_ITEM_DEFAULTS.standardHeight;

  return Object.freeze({
    width: positiveNumber(
      layout.sidebarWidth,

      positiveNumber(applicationLayout.sidebarWidth, 260),
    ),

    collapsedWidth: positiveNumber(
      layout.collapsedSidebarWidth,

      positiveNumber(layout.sidebarCollapsedWidth, 72),
    ),

    minimumTouchTarget,

    height: Math.max(
      minimumTouchTarget,

      positiveNumber(options.height, defaultHeight),
    ),

    iconSize: positiveNumber(
      options.iconSize,

      positiveNumber(
        icons.sizes?.medium,

        positiveNumber(icons.sizes?.md, 20),
      ),
    ),

    badgeHeight: variant === SIDEBAR_ITEM_VARIANTS.STANDARD ? 20 : 18,

    borderRadius: positiveNumber(
      layout.panelBorderRadius,

      positiveNumber(theme.shape.borderRadius, 8),
    ),
  });
}

/* =========================================================
 * 12. Centralized item styles
 * ======================================================= */

export function createSidebarItemStyles(
  theme,

  options = EMPTY_OBJECT,
) {
  const collapsed = options.collapsed === true;

  const reducedMotion =
    options.reducedMotion === true ||
    theme.jewelcad?.metadata?.reducedMotion === true;

  const highContrast = theme.jewelcad?.metadata?.highContrast === true;

  const dimensions = resolveSidebarItemDimensions(theme, options);

  const primary = theme.palette.primary.main;

  const focusColor =
    theme.jewelcad?.accessibility?.focus?.color ??
    theme.jewelcad?.accessibility?.focusColor ??
    primary;

  const activeBackground = alpha(
    primary,

    theme.palette.mode === "dark" ? 0.18 : 0.1,
  );

  const hoverBackground = alpha(
    primary,

    theme.palette.mode === "dark" ? 0.12 : 0.06,
  );

  const transition = reducedMotion
    ? "none"
    : theme.transitions.create(
        ["background-color", "color", "border-color"],

        {
          duration: theme.transitions.duration.shorter,
        },
      );

  return {
    root: {
      display: "block",

      width: "100%",

      minWidth: 0,

      px: collapsed ? 0.75 : 1,

      py: 0.25,

      boxSizing: "border-box",
    },

    button: {
      position: "relative",

      display: "flex",

      alignItems: "center",

      justifyContent: collapsed ? "center" : "flex-start",

      gap: collapsed ? 0 : 1,

      width: "100%",

      minWidth: 0,

      minHeight: dimensions.height,

      px: collapsed ? 0.5 : 1.5,

      py: 0.75,

      borderRadius: `${dimensions.borderRadius}px`,

      color: "text.secondary",

      textDecoration: "none",

      textAlign: "start",

      overflow: "visible",

      transition,

      "&:hover": {
        backgroundColor: hoverBackground,

        color: "text.primary",
      },

      "&.Mui-selected": {
        color: "primary.main",

        backgroundColor: activeBackground,

        fontWeight: 650,
      },

      "&.Mui-selected:hover": {
        backgroundColor: alpha(primary, 0.22),
      },

      "&.Mui-selected::before": {
        content: '""',

        position: "absolute",

        insetInlineStart: 0,

        top: "20%",

        bottom: "20%",

        width: 3,

        borderRadius: 4,

        backgroundColor: "primary.main",
      },

      '&[aria-disabled="true"]': {
        color: "text.disabled",

        cursor: "not-allowed",

        backgroundColor: "transparent",
      },

      '&[aria-disabled="true"]:hover': {
        backgroundColor: "action.hover",
      },

      "&:focus-visible, &.Mui-focusVisible": {
        outline: `${highContrast ? 3 : 2}px solid ${focusColor}`,

        outlineOffset: -2,
      },

      "@media (prefers-reduced-motion: reduce)": {
        transition: "none",
      },

      "@media (forced-colors: active)": {
        "&.Mui-selected": {
          color: "HighlightText",

          backgroundColor: "Highlight",
        },

        "&.Mui-selected::before": {
          backgroundColor: "HighlightText",
        },

        '&[aria-disabled="true"]': {
          color: "GrayText",
        },

        "&:focus-visible, &.Mui-focusVisible": {
          outline: "2px solid Highlight",
        },
      },
    },

    icon: {
      position: "relative",

      display: "inline-flex",

      alignItems: "center",

      justifyContent: "center",

      flexShrink: 0,

      minWidth: collapsed ? dimensions.iconSize : 28,

      color: "inherit",

      "& .MuiSvgIcon-root": {
        fontSize: dimensions.iconSize,
      },
    },

    text: {
      flex: "1 1 auto",

      minWidth: 0,

      my: 0,

      color: "inherit",

      "& .MuiListItemText-primary": {
        fontSize: "0.8125rem",

        fontWeight: 500,

        lineHeight: 1.5,

        overflow: "hidden",

        textOverflow: "ellipsis",

        whiteSpace: "nowrap",
      },
    },

    selectedText: {
      "& .MuiListItemText-primary": {
        fontWeight: 650,
      },
    },

    badge: {
      flexShrink: 0,

      maxWidth: 80,

      height: dimensions.badgeHeight,

      fontSize: "0.625rem",

      fontWeight: 650,

      borderRadius: 1,

      "& .MuiChip-label": {
        px: 0.75,

        overflow: "hidden",

        textOverflow: "ellipsis",
      },
    },

    collapsedBadge: {
      position: "absolute",

      top: -7,

      insetInlineEnd: -10,

      zIndex: 1,

      maxWidth: 34,

      height: 16,

      minWidth: 16,

      fontSize: "0.5625rem",

      border: `1px solid ${theme.palette.background.paper}`,

      "& .MuiChip-label": {
        px: 0.5,
      },
    },

    disabledIndicator: {
      flexShrink: 0,

      color: "text.disabled",

      fontSize: 15,
    },

    collapsedDisabledIndicator: {
      position: "absolute",

      bottom: -5,

      insetInlineEnd: -7,

      p: 0.25,

      borderRadius: "50%",

      backgroundColor: "background.paper",

      fontSize: 13,
    },

    unavailableLabel: {
      flexShrink: 0,

      color: "text.secondary",

      fontSize: "0.625rem",

      fontWeight: 500,

      whiteSpace: "nowrap",
    },

    tooltipWrapper: {
      display: "block",

      width: "100%",

      minWidth: 0,
    },
  };
}

/* =========================================================
 * 13. Parent style compatibility
 *
 * Supports the previous Sidebar style slot names without
 * importing Sidebar.jsx.
 * ======================================================= */

export function resolveSidebarItemStyleSlots(
  generatedStyles,

  parentStyles = EMPTY_OBJECT,
) {
  const source = parentStyles ?? EMPTY_OBJECT;

  return {
    root: mergeSidebarItemSx(
      generatedStyles.root,

      source.itemContainer,

      source.root,
    ),

    button: mergeSidebarItemSx(
      generatedStyles.button,

      source.item,

      source.button,
    ),

    icon: mergeSidebarItemSx(
      generatedStyles.icon,

      source.itemIcon,

      source.icon,
    ),

    text: mergeSidebarItemSx(
      generatedStyles.text,

      source.itemText,

      source.text,
    ),

    selectedText: mergeSidebarItemSx(
      generatedStyles.selectedText,

      source.selectedItemText,

      source.selectedText,
    ),

    badge: mergeSidebarItemSx(
      generatedStyles.badge,

      source.itemBadge,

      source.badge,
    ),

    collapsedBadge: mergeSidebarItemSx(
      generatedStyles.collapsedBadge,

      source.collapsedBadge,
    ),

    disabledIndicator: mergeSidebarItemSx(
      generatedStyles.disabledIndicator,

      source.lockedIcon,

      source.disabledIndicator,
    ),

    collapsedDisabledIndicator: mergeSidebarItemSx(
      generatedStyles.collapsedDisabledIndicator,

      source.collapsedDisabledIndicator,
    ),

    unavailableLabel: mergeSidebarItemSx(
      generatedStyles.unavailableLabel,

      source.unavailableLabel,
    ),

    tooltipWrapper: mergeSidebarItemSx(
      generatedStyles.tooltipWrapper,

      source.tooltipWrapper,
    ),
  };
}

/* =========================================================
 * 14. Navigation event utilities
 * ======================================================= */

export function isModifiedSidebarNavigationEvent(event) {
  return Boolean(
    event?.ctrlKey ||
      event?.metaKey ||
      event?.shiftKey ||
      event?.altKey ||
      (typeof event?.button === "number" && event.button !== 0),
  );
}

export function canNavigateSidebarItem(item) {
  return Boolean(
    item?.valid === true &&
      item.registeredRoute === true &&
      item.available === true &&
      item.disabled !== true &&
      item.hidden !== true &&
      normalizeNavigationPath(item.path),
  );
}

function preventNavigation(event) {
  event?.preventDefault?.();

  event?.stopPropagation?.();
}

/* =========================================================
 * 15. Sidebar item controller
 * ======================================================= */

export function useSidebarItemController({
  item,

  pathname,

  selected,

  exact,

  collapsed = false,

  registeredPaths,

  featureFlags,

  currentRoles,

  enforceRoles = false,

  enforceFeatureFlags = true,

  disabled,

  disabledReason,

  hidden,

  badge,

  maximumBadgeCount = SIDEBAR_ITEM_DEFAULTS.maximumBadgeCount,

  reducedMotion,

  onNavigate,

  onClick,
} = {}) {
  const theme = useTheme();

  const location = useLocation();

  const mediaReducedMotion = useMediaQuery(
    "(prefers-reduced-motion: reduce)",

    {
      noSsr: true,
    },
  );

  const resolvedReducedMotion =
    reducedMotion === true ||
    mediaReducedMotion ||
    theme.jewelcad?.metadata?.reducedMotion === true;

  const normalizedItem = useMemo(
    () =>
      normalizeSidebarItem(
        item,

        {
          registeredPaths,

          featureFlags,

          currentRoles,

          enforceRoles,

          enforceFeatureFlags,

          exact,

          disabled,

          disabledReason,

          hidden,

          badge,

          maximumBadgeCount,
        },
      ),

    [
      item,
      registeredPaths,
      featureFlags,
      currentRoles,
      enforceRoles,
      enforceFeatureFlags,
      exact,
      disabled,
      disabledReason,
      hidden,
      badge,
      maximumBadgeCount,
    ],
  );

  const currentPath = normalizeLocationPath(pathname ?? location.pathname);

  const active = resolveSidebarItemActiveState({
    item: normalizedItem,

    pathname: currentPath,

    selected,

    exact,
  });

  const state = resolveSidebarItemState(normalizedItem, active);

  const navigable = canNavigateSidebarItem(normalizedItem);

  const handleClick = useCallback(
    (event) => {
      if (!navigable) {
        preventNavigation(event);

        return;
      }

      const result = onClick?.(event, normalizedItem);

      if (result === false || event.defaultPrevented) {
        event.preventDefault();

        return;
      }

      /*
       * Preserve Ctrl/Cmd-click, Shift-click and other
       * native browser link interactions.
       */

      if (isModifiedSidebarNavigationEvent(event)) {
        return;
      }

      /*
       * Existing callback convention:
       * onNavigate(path) owns navigation.
       */

      if (typeof onNavigate === "function") {
        event.preventDefault();

        onNavigate(normalizedItem.path);
      }

      /*
       * Without a custom callback, RouterLink performs
       * the registered internal route navigation.
       */
    },

    [navigable, normalizedItem, onClick, onNavigate],
  );

  const handleKeyDown = useCallback(
    (event) => {
      if (
        !navigable &&
        (event.key === "Enter" || event.key === " " || event.key === "Spacebar")
      ) {
        preventNavigation(event);
      }
    },

    [navigable],
  );

  const handleAuxClick = useCallback(
    (event) => {
      if (!navigable) {
        preventNavigation(event);
      }
    },

    [navigable],
  );

  return {
    item: normalizedItem,

    pathname: currentPath,

    active,

    selected: active,

    state,

    navigable,

    disabled: !navigable,

    collapsed: collapsed === true,

    hidden: normalizedItem.hidden,

    reducedMotion: resolvedReducedMotion,

    direction: theme.direction,

    handleClick,

    handleKeyDown,

    handleAuxClick,
  };
}

/* =========================================================
 * 16. Sidebar item badge
 * ======================================================= */

export const SidebarItemBadge = memo(function SidebarItemBadge({
  badge,

  collapsed = false,

  styles,

  sx,
}) {
  if (!badge || badge.visible !== true) {
    return null;
  }

  return (
    <Chip
      component="span"
      size="small"
      label={badge.label}
      color={badge.color}
      variant={badge.variant}
      aria-hidden="true"
      data-testid={SIDEBAR_ITEM_TEST_IDS.badge}
      sx={mergeSidebarItemSx(
        styles?.badge,

        collapsed && styles?.collapsedBadge,

        sx,
      )}
    />
  );
});

/* =========================================================
 * 17. Disabled indicator
 * ======================================================= */

export const SidebarItemDisabledIndicator = memo(
  function SidebarItemDisabledIndicator({
    collapsed = false,

    styles,

    sx,
  }) {
    const DisabledIcon = resolveSidebarItemIcon("locked", LockOutlinedIcon);

    return (
      <DisabledIcon
        aria-hidden="true"
        focusable="false"
        data-testid={SIDEBAR_ITEM_TEST_IDS.disabledIndicator}
        sx={mergeSidebarItemSx(
          styles?.disabledIndicator,

          collapsed && styles?.collapsedDisabledIndicator,

          sx,
        )}
      />
    );
  },
);

/* =========================================================
 * 18. Sidebar item icon
 * ======================================================= */

export const SidebarItemIcon = memo(function SidebarItemIcon({
  item,

  collapsed = false,

  showBadge = true,

  showDisabledIndicator = true,

  styles,

  sx,

  badgeSx,
}) {
  const Icon = resolveSidebarItemIcon(item.iconKey, item.icon);

  const showCollapsedBadge =
    collapsed &&
    showBadge &&
    (item.available || item.upcoming) &&
    item.badge?.visible;

  return (
    <ListItemIcon
      aria-hidden="true"
      data-testid={SIDEBAR_ITEM_TEST_IDS.icon}
      sx={mergeSidebarItemSx(styles?.icon, sx)}
    >
      <Icon aria-hidden="true" focusable="false" />

      {showCollapsedBadge && (
        <SidebarItemBadge
          badge={item.badge}
          collapsed
          styles={styles}
          sx={badgeSx}
        />
      )}

      {collapsed && item.disabled && showDisabledIndicator && (
        <SidebarItemDisabledIndicator collapsed styles={styles} />
      )}
    </ListItemIcon>
  );
});

/* =========================================================
 * 19. Sidebar item label
 * ======================================================= */

export const SidebarItemLabel = memo(function SidebarItemLabel({
  label,

  selected = false,

  styles,

  sx,
}) {
  return (
    <ListItemText
      primary={label}
      data-testid={SIDEBAR_ITEM_TEST_IDS.label}
      slotProps={{
        primary: {
          component: "span",

          noWrap: true,
        },
      }}
      sx={mergeSidebarItemSx(
        styles?.text,

        selected && styles?.selectedText,

        sx,
      )}
    />
  );
});

/* =========================================================
 * 20. Tooltip
 *
 * The actual navigation button is the tooltip trigger.
 * aria-disabled buttons remain keyboard focusable.
 * No extra focusable wrapper is introduced.
 * ======================================================= */

export const SidebarItemTooltip = memo(function SidebarItemTooltip({
  title,

  placement = "right",

  reducedMotion = false,

  enterDelay = SIDEBAR_ITEM_DEFAULTS.tooltipEnterDelay,

  leaveDelay = SIDEBAR_ITEM_DEFAULTS.tooltipLeaveDelay,

  children,
}) {
  if (!title) {
    return children;
  }

  return (
    <Tooltip
      title={title}
      placement={placement}
      describeChild
      disableInteractive
      enterDelay={reducedMotion ? 0 : enterDelay}
      leaveDelay={reducedMotion ? 0 : leaveDelay}
      slotProps={{
        transition: {
          timeout: reducedMotion ? 0 : undefined,
        },
      }}
    >
      {children}
    </Tooltip>
  );
});

/* =========================================================
 * 21. Main SidebarItem component
 * ======================================================= */

export const SidebarItem = memo(
  forwardRef(function SidebarItem(
    {
      item,

      pathname,

      selected,

      exact,

      collapsed = SIDEBAR_ITEM_DEFAULTS.collapsed,

      variant = SIDEBAR_ITEM_DEFAULTS.variant,

      registeredPaths,

      featureFlags,

      currentRoles,

      enforceRoles = SIDEBAR_ITEM_DEFAULTS.enforceRoles,

      enforceFeatureFlags = SIDEBAR_ITEM_DEFAULTS.enforceFeatureFlags,

      disabled,

      disabledReason,

      hidden,

      badge,

      maximumBadgeCount = SIDEBAR_ITEM_DEFAULTS.maximumBadgeCount,

      showBadge = SIDEBAR_ITEM_DEFAULTS.showBadge,

      showTooltip = SIDEBAR_ITEM_DEFAULTS.showTooltip,

      showDescriptionTooltip = false,

      showDisabledIndicator = SIDEBAR_ITEM_DEFAULTS.showDisabledIndicator,

      showUnavailableLabel = SIDEBAR_ITEM_DEFAULTS.showUnavailableLabel,

      unavailableLabel,

      reducedMotion,

      tooltipPlacement,

      tooltipEnterDelay = SIDEBAR_ITEM_DEFAULTS.tooltipEnterDelay,

      tooltipLeaveDelay = SIDEBAR_ITEM_DEFAULTS.tooltipLeaveDelay,

      onNavigate,

      onClick,

      height,

      iconSize,

      styles: parentStyles,

      sx,

      buttonSx,

      iconSx,

      labelSx,

      badgeSx,

      testId = SIDEBAR_ITEM_TEST_IDS.button,
    },
    ref,
  ) {
    const theme = useTheme();

    const resolvedVariant = normalizeSidebarItemVariant(variant);

    const controller = useSidebarItemController({
      item,

      pathname,

      selected,

      exact,

      collapsed,

      registeredPaths,

      featureFlags,

      currentRoles,

      enforceRoles,

      enforceFeatureFlags,

      disabled,

      disabledReason,

      hidden,

      badge,

      maximumBadgeCount,

      reducedMotion,

      onNavigate,

      onClick,
    });

    const generatedStyles = useMemo(
      () =>
        createSidebarItemStyles(
          theme,

          {
            variant: resolvedVariant,

            collapsed,

            reducedMotion: controller.reducedMotion,

            height,

            iconSize,
          },
        ),

      [
        theme,
        resolvedVariant,
        collapsed,
        controller.reducedMotion,
        height,
        iconSize,
      ],
    );

    const styles = useMemo(
      () => resolveSidebarItemStyleSlots(generatedStyles, parentStyles),

      [generatedStyles, parentStyles],
    );

    const normalizedItem = controller.item;

    if (controller.hidden || !normalizedItem.valid) {
      return null;
    }

    const accessibleLabel = resolveSidebarItemAccessibleLabel(
      normalizedItem,

      {
        showBadge,
      },
    );

    const tooltip = resolveSidebarItemTooltip(
      normalizedItem,

      {
        collapsed,

        showTooltip,

        showDescriptionTooltip,

        showBadge,
      },
    );

    const placement =
      tooltipPlacement ?? (theme.direction === "rtl" ? "left" : "right");

    const disabledLabel = normalizeText(
      unavailableLabel,

      normalizedItem.upcoming ? "Soon" : "Unavailable",
    );

    const navigationProps = controller.navigable
      ? {
          component: RouterLink,

          to: normalizedItem.path,
        }
      : {
          component: "button",

          type: "button",

          "aria-disabled": true,
        };

    /*
     * Unavailable modules deliberately do not receive
     * an href or a RouterLink destination.
     */

    return (
      <ListItem
        disablePadding
        data-testid={SIDEBAR_ITEM_TEST_IDS.root}
        sx={mergeSidebarItemSx(styles.root, sx)}
      >
        <SidebarItemTooltip
          title={tooltip}
          placement={placement}
          reducedMotion={controller.reducedMotion}
          enterDelay={normalizeInteger(
            tooltipEnterDelay,

            SIDEBAR_ITEM_DEFAULTS.tooltipEnterDelay,
          )}
          leaveDelay={normalizeInteger(
            tooltipLeaveDelay,

            SIDEBAR_ITEM_DEFAULTS.tooltipLeaveDelay,
          )}
        >
          <ListItemButton
            {...navigationProps}
            ref={ref}
            tabIndex={0}
            selected={controller.active}
            disableRipple={controller.reducedMotion || controller.disabled}
            aria-label={accessibleLabel}
            aria-current={controller.active ? "page" : undefined}
            data-testid={testId}
            data-navigation-id={normalizedItem.id}
            data-navigation-path={normalizedItem.path}
            data-available={String(normalizedItem.available)}
            data-selected={String(controller.active)}
            data-collapsed={String(collapsed)}
            data-variant={resolvedVariant}
            data-state={controller.state}
            data-status={normalizedItem.status}
            data-theme={theme.palette.mode}
            data-reduced-motion={String(controller.reducedMotion)}
            data-sidebar-item-version={SIDEBAR_ITEM_VERSION}
            onClick={controller.handleClick}
            onKeyDown={controller.handleKeyDown}
            onAuxClick={controller.handleAuxClick}
            sx={mergeSidebarItemSx(
              styles.button,

              buttonSx,
            )}
          >
            <SidebarItemIcon
              item={normalizedItem}
              collapsed={collapsed}
              showBadge={showBadge}
              showDisabledIndicator={showDisabledIndicator}
              styles={styles}
              sx={iconSx}
              badgeSx={badgeSx}
            />

            {!collapsed && (
              <>
                <SidebarItemLabel
                  label={normalizedItem.label}
                  selected={controller.active}
                  styles={styles}
                  sx={labelSx}
                />

                {showBadge &&
                  (normalizedItem.available || normalizedItem.upcoming) &&
                  normalizedItem.badge.visible && (
                    <SidebarItemBadge
                      badge={normalizedItem.badge}
                      styles={styles}
                      sx={badgeSx}
                    />
                  )}

                {normalizedItem.disabled && showUnavailableLabel && (
                  <Typography
                    component="span"
                    aria-hidden="true"
                    data-testid={SIDEBAR_ITEM_TEST_IDS.unavailableLabel}
                    sx={mergeSidebarItemSx(styles.unavailableLabel)}
                  >
                    {disabledLabel}
                  </Typography>
                )}

                {normalizedItem.disabled && showDisabledIndicator && (
                  <SidebarItemDisabledIndicator styles={styles} />
                )}
              </>
            )}
          </ListItemButton>
        </SidebarItemTooltip>
      </ListItem>
    );
  }),
);

SidebarItem.displayName = "SidebarItem";

/* =========================================================
 * 22. Sidebar item variants
 * ======================================================= */

export const StandardSidebarItem = memo(
  forwardRef(function StandardSidebarItem(props, ref) {
    return (
      <SidebarItem
        {...props}
        ref={ref}
        variant={SIDEBAR_ITEM_VARIANTS.STANDARD}
      />
    );
  }),
);

export const CompactSidebarItem = memo(
  forwardRef(function CompactSidebarItem(props, ref) {
    return (
      <SidebarItem
        {...props}
        ref={ref}
        variant={SIDEBAR_ITEM_VARIANTS.COMPACT}
      />
    );
  }),
);

export const WorkspaceSidebarItem = memo(
  forwardRef(function WorkspaceSidebarItem(props, ref) {
    return (
      <SidebarItem
        {...props}
        ref={ref}
        variant={SIDEBAR_ITEM_VARIANTS.WORKSPACE}
      />
    );
  }),
);

/* =========================================================
 * 23. Configuration validation
 * ======================================================= */

export function validateSidebarItemConfiguration(options = EMPTY_OBJECT) {
  const errors = [];

  const warnings = [];

  if (!isObject(options)) {
    return Object.freeze({
      valid: false,

      errors: Object.freeze(["Sidebar item configuration must be an object."]),

      warnings: EMPTY_ARRAY,
    });
  }

  if (!isObject(options.item)) {
    errors.push("Navigation item must be an object.");
  } else {
    if (!normalizeText(options.item.id)) {
      errors.push("Navigation item ID is required.");
    }

    if (!normalizeText(options.item.label)) {
      errors.push("Navigation item label is required.");
    }

    if (!normalizeNavigationPath(options.item.path)) {
      errors.push("Navigation item path is invalid.");
    }
  }

  if (
    options.variant !== undefined &&
    !Object.values(SIDEBAR_ITEM_VARIANTS).includes(options.variant)
  ) {
    errors.push("Unsupported sidebar item variant.");
  }

  if (
    options.registeredPaths !== undefined &&
    !Array.isArray(options.registeredPaths) &&
    !(options.registeredPaths instanceof Set)
  ) {
    errors.push("Registered paths must be an array or Set.");
  }

  const booleanProperties = [
    "selected",
    "exact",
    "collapsed",
    "disabled",
    "hidden",
    "showBadge",
    "showTooltip",
    "showDescriptionTooltip",
    "showDisabledIndicator",
    "showUnavailableLabel",
    "reducedMotion",
    "enforceRoles",
    "enforceFeatureFlags",
  ];

  for (const property of booleanProperties) {
    if (
      options[property] !== undefined &&
      typeof options[property] !== "boolean"
    ) {
      errors.push(`${property} must be a boolean.`);
    }
  }

  for (const property of ["onNavigate", "onClick"]) {
    if (
      options[property] !== undefined &&
      typeof options[property] !== "function"
    ) {
      errors.push(`${property} must be a function.`);
    }
  }

  if (
    options.maximumBadgeCount !== undefined &&
    (!Number.isSafeInteger(options.maximumBadgeCount) ||
      options.maximumBadgeCount < 1)
  ) {
    errors.push("Maximum badge count must be a positive integer.");
  }

  if (options.enforceRoles === true && !options.currentRoles) {
    warnings.push("Role filtering is enabled without a supplied role list.");
  }

  const normalizedItem = normalizeSidebarItem(options.item, options);

  if (normalizedItem.valid && !normalizedItem.registeredRoute) {
    warnings.push(
      "Navigation route is not registered and will remain unavailable.",
    );
  }

  return Object.freeze({
    valid: errors.length === 0,

    errors: Object.freeze(errors),

    warnings: Object.freeze(warnings),

    item: normalizedItem,
  });
}

/* =========================================================
 * 24. Diagnostics
 * ======================================================= */

export function getSidebarItemDiagnostics() {
  return Object.freeze({
    version: SIDEBAR_ITEM_VERSION,

    variants: SIDEBAR_ITEM_VARIANTS,

    states: SIDEBAR_ITEM_STATES,

    defaults: SIDEBAR_ITEM_DEFAULTS,

    features: Object.freeze({
      centralizedNavigation: true,

      centralizedIconRegistry: true,

      centralizedThemeTokens: true,

      headerDependency: false,

      sidebarDependency: false,

      registeredRouteValidation: true,

      nestedRouteMatching: true,

      featureFlagIntegration: true,

      optionalRoleFiltering: true,

      serverAuthorization: false,

      standardVariant: true,

      compactVariant: true,

      workspaceVariant: true,

      numericBadges: true,

      textBadges: true,

      badgeOverflow: true,

      collapsedBadges: true,

      disabledIndicators: true,

      keyboardFocusableDisabledItems: true,

      disabledActivationProtection: true,

      flattenedSxComposition: true,

      nativeModifiedLinkBehavior: true,

      callbackOwnedNavigation: true,

      reducedMotionSupport: true,

      rtlSupport: true,

      lightDarkThemeSupport: true,

      previousSourceCompatibilityVerified: false,

      runtimeVerified: false,

      browserVerified: false,

      accessibilityCertified: false,
    }),
  });
}

/* =========================================================
 * 25. Self-checks
 * ======================================================= */

export function runSidebarItemSelfChecks() {
  const checks = [];

  const dashboard = {
    id: "dashboard",

    label: "Dashboard",

    path: "/dashboard",

    iconKey: "dashboard",
  };

  const workspace = {
    id: "workspace",

    label: "CAD Workspace",

    path: "/workspace",

    feature: "cadWorkspace",
  };

  function check(name, callback) {
    try {
      checks.push(
        Object.freeze({
          name,

          passed: callback() === true,
        }),
      );
    } catch (error) {
      checks.push(
        Object.freeze({
          name,

          passed: false,

          error: error instanceof Error ? error.message : String(error),
        }),
      );
    }
  }

  check(
    "Dashboard configuration is valid",

    () =>
      validateSidebarItemConfiguration({
        item: dashboard,
      }).valid,
  );

  check(
    "Invalid item configuration is rejected",

    () =>
      !validateSidebarItemConfiguration({
        item: {},
      }).valid,
  );

  check(
    "Dashboard is registered by default",

    () => isSidebarItemRouteRegistered("/dashboard"),
  );

  check(
    "Workspace is unregistered by default",

    () => !isSidebarItemRouteRegistered("/workspace"),
  );

  check(
    "External URLs are rejected",

    () => !validateSidebarItemRoute("https://example.com").valid,
  );

  check(
    "Protocol-relative URLs are rejected",

    () => !validateSidebarItemRoute("//example.com").valid,
  );

  check(
    "Registered dashboard is navigable",

    () => canNavigateSidebarItem(normalizeSidebarItem(dashboard)),
  );

  check(
    "Unregistered workspace is unavailable",

    () => normalizeSidebarItem(workspace).disabled,
  );

  check(
    "Feature flag cannot enable unregistered workspace",

    () =>
      !normalizeSidebarItem(
        workspace,

        {
          featureFlags: {
            cadWorkspace: true,
          },
        },
      ).available,
  );

  check(
    "Registered enabled workspace is available",

    () =>
      normalizeSidebarItem(
        workspace,

        {
          registeredPaths: ["/workspace"],

          featureFlags: {
            cadWorkspace: true,
          },
        },
      ).available,
  );

  check(
    "Registered disabled feature remains unavailable",

    () =>
      !normalizeSidebarItem(
        workspace,

        {
          registeredPaths: ["/workspace"],

          featureFlags: {
            cadWorkspace: false,
          },
        },
      ).available,
  );

  check(
    "Explicitly disabled dashboard cannot navigate",

    () =>
      !canNavigateSidebarItem(
        normalizeSidebarItem(
          dashboard,

          {
            disabled: true,
          },
        ),
      ),
  );

  check(
    "Hidden dashboard cannot navigate",

    () =>
      !canNavigateSidebarItem(
        normalizeSidebarItem(
          dashboard,

          {
            hidden: true,
          },
        ),
      ),
  );

  check(
    "Authorized role can navigate",

    () =>
      normalizeSidebarItem(
        {
          ...dashboard,

          allowedRoles: ["admin"],
        },

        {
          currentRoles: ["admin"],

          enforceRoles: true,
        },
      ).available,
  );

  check(
    "Unauthorized role cannot navigate",

    () =>
      !normalizeSidebarItem(
        {
          ...dashboard,

          allowedRoles: ["admin"],
        },

        {
          currentRoles: ["viewer"],

          enforceRoles: true,
        },
      ).available,
  );

  check(
    "Nested route is highlighted",

    () =>
      resolveSidebarItemActiveState({
        item: normalizeSidebarItem(dashboard),

        pathname: "/dashboard/recent",
      }),
  );

  check(
    "Partial path segment is not highlighted",

    () =>
      !resolveSidebarItemActiveState({
        item: normalizeSidebarItem(dashboard),

        pathname: "/dashboard-old",
      }),
  );

  check(
    "Exact route excludes nested paths",

    () =>
      !resolveSidebarItemActiveState({
        item: normalizeSidebarItem(dashboard),

        pathname: "/dashboard/recent",

        exact: true,
      }),
  );

  check(
    "Unavailable item cannot become selected",

    () =>
      !resolveSidebarItemActiveState({
        item: normalizeSidebarItem(workspace),

        selected: true,
      }),
  );

  check(
    "Explicit selection is preserved",

    () =>
      resolveSidebarItemActiveState({
        item: normalizeSidebarItem(dashboard),

        pathname: "/other",

        selected: true,
      }),
  );

  check(
    "Numeric badge is normalized",

    () => normalizeSidebarItemBadge(10).label === "10",
  );

  check(
    "Badge overflow is capped",

    () => normalizeSidebarItemBadge(150, 99).label === "99+",
  );

  check(
    "Zero badge is hidden by default",

    () => !normalizeSidebarItemBadge(0).visible,
  );

  check(
    "Zero badge can be explicitly displayed",

    () =>
      normalizeSidebarItemBadge({
        value: 0,

        showZero: true,
      }).visible,
  );

  check(
    "Negative badge is hidden",

    () => !normalizeSidebarItemBadge(-1).visible,
  );

  check(
    "Text badge is supported",

    () => normalizeSidebarItemBadge("New").label === "New",
  );

  check(
    "Hidden badge is excluded",

    () =>
      !normalizeSidebarItemBadge({
        value: 10,

        hidden: true,
      }).visible,
  );

  check(
    "Unknown badge color falls back safely",

    () => normalizeSidebarItemBadgeColor("invalid") === "default",
  );

  check(
    "Collapsed item exposes tooltip label",

    () =>
      resolveSidebarItemTooltip(
        normalizeSidebarItem(dashboard),

        {
          collapsed: true,
        },
      ) === "Dashboard",
  );

  check(
    "Unavailable item exposes disabled reason",

    () =>
      resolveSidebarItemAccessibleLabel(
        normalizeSidebarItem(workspace),
      ).includes("Coming soon"),
  );

  check(
    "Nested sx arrays are flattened",

    () => {
      const result = mergeSidebarItemSx(
        {
          color: "primary.main",
        },

        [
          [
            {
              px: 1,
            },
          ],

          false,

          null,
        ],

        {
          py: 2,
        },
      );

      return (
        result.length === 3 && result.every((entry) => !Array.isArray(entry))
      );
    },
  );

  check(
    "Theme callbacks survive sx flattening",

    () => {
      const callback = (theme) => ({
        color: theme.palette.primary.main,
      });

      return mergeSidebarItemSx([[callback]])[0] === callback;
    },
  );

  check(
    "Modified navigation events are detected",

    () =>
      isModifiedSidebarNavigationEvent({
        ctrlKey: true,

        button: 0,
      }),
  );

  check(
    "Ordinary navigation events are detected",

    () =>
      !isModifiedSidebarNavigationEvent({
        button: 0,
      }),
  );

  check(
    "Unknown variant falls back to standard",

    () =>
      normalizeSidebarItemVariant("invalid") === SIDEBAR_ITEM_VARIANTS.STANDARD,
  );

  check(
    "Centralized icon fallback resolves",

    () => Boolean(resolveSidebarItemIcon("unknown-icon")),
  );

  check(
    "Normalized item is immutable",

    () => Object.isFrozen(normalizeSidebarItem(dashboard)),
  );

  const passedCount = checks.filter((result) => result.passed).length;

  return Object.freeze({
    passed: passedCount === checks.length,

    total: checks.length,

    passedCount,

    failedCount: checks.length - passedCount,

    checks: Object.freeze(checks),
  });
}

/* =========================================================
 * 26. Compatibility exports
 * ======================================================= */

export const SidebarNavigationItem = SidebarItem;

export const NavigationItem = SidebarItem;

export const AppSidebarItem = SidebarItem;

export const validateSidebarItem = validateSidebarItemConfiguration;

export const getSidebarItemDimensions = resolveSidebarItemDimensions;

export const getSidebarItemAccessibleLabel = resolveSidebarItemAccessibleLabel;

export const getSidebarItemTooltip = resolveSidebarItemTooltip;

export const normalizeSidebarIconKey = normalizeNavigationIconKey;

export const isSidebarRouteActive = isNavigationPathActive;

export const normalizeHeaderPath = normalizeNavigationPath;

export { createRegisteredPathSet };

/* =========================================================
 * 27. Public SidebarItem service
 * ======================================================= */

export const sidebarItemService = Object.freeze({
  version: SIDEBAR_ITEM_VERSION,

  defaults: SIDEBAR_ITEM_DEFAULTS,

  variants: SIDEBAR_ITEM_VARIANTS,

  states: SIDEBAR_ITEM_STATES,

  testIds: SIDEBAR_ITEM_TEST_IDS,

  badgeColors: SIDEBAR_ITEM_BADGE_COLORS,

  normalizeVariant: normalizeSidebarItemVariant,

  resolveIcon: resolveSidebarItemIcon,

  validateRoute: validateSidebarItemRoute,

  isRouteRegistered: isSidebarItemRouteRegistered,

  normalizeBadgeColor: normalizeSidebarItemBadgeColor,

  normalizeBadgeVariant: normalizeSidebarItemBadgeVariant,

  normalizeBadge: normalizeSidebarItemBadge,

  normalizeItem: normalizeSidebarItem,

  resolveActiveState: resolveSidebarItemActiveState,

  resolveState: resolveSidebarItemState,

  resolveAccessibleLabel: resolveSidebarItemAccessibleLabel,

  resolveTooltip: resolveSidebarItemTooltip,

  resolveDimensions: resolveSidebarItemDimensions,

  createStyles: createSidebarItemStyles,

  resolveStyleSlots: resolveSidebarItemStyleSlots,

  flattenSx: flattenSidebarItemSx,

  mergeSx: mergeSidebarItemSx,

  isModifiedNavigationEvent: isModifiedSidebarNavigationEvent,

  canNavigate: canNavigateSidebarItem,

  validate: validateSidebarItemConfiguration,

  diagnostics: getSidebarItemDiagnostics,

  runSelfChecks: runSidebarItemSelfChecks,
});

export default SidebarItem;

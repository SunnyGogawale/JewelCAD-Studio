/**
 * JewelCAD Studio
 * File: web/src/components/layout/Sidebar.jsx
 *
 * Phase 2 — Reusable Application Sidebar
 *
 * Integration decisions:
 * - Uses the existing Material UI theme provider.
 * - Supports controlled and uncontrolled collapse state.
 * - Accepts navigation configuration from AppLayout.
 * - Uses the centralized icon registry when available.
 * - Unregistered routes remain disabled.
 * - Does not introduce authentication or backend logic.
 * - Does not modify existing AppLayout exports.
 *
 * Pending integration:
 * AppLayout must import this component in a subsequent step.
 * Existing sidebar remains unchanged until that integration.
 *
 * Verification limitation:
 * Exact iconRegistry.jsx exports have not been verified.
 * Material UI fallback icons are provided.
 * Runtime and browser tests have not been executed.
 */

import { memo, useCallback, useEffect, useMemo, useState } from "react";

import {
  Box,
  Chip,
  Divider,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Tooltip,
  Typography,
  useMediaQuery,
} from "@mui/material";

import { alpha, useTheme } from "@mui/material/styles";

import { useLocation, useNavigate } from "react-router-dom";

import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";

import FolderOutlinedIcon from "@mui/icons-material/FolderOutlined";

import ArchitectureOutlinedIcon from "@mui/icons-material/ArchitectureOutlined";

import DiamondOutlinedIcon from "@mui/icons-material/DiamondOutlined";

import AutoAwesomeOutlinedIcon from "@mui/icons-material/AutoAwesomeOutlined";

import CategoryOutlinedIcon from "@mui/icons-material/CategoryOutlined";

import StraightenOutlinedIcon from "@mui/icons-material/StraightenOutlined";

import CalculateOutlinedIcon from "@mui/icons-material/CalculateOutlined";

import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";

import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";

import PeopleOutlineOutlinedIcon from "@mui/icons-material/PeopleOutlineOutlined";

import ChevronLeftOutlinedIcon from "@mui/icons-material/ChevronLeftOutlined";

import ChevronRightOutlinedIcon from "@mui/icons-material/ChevronRightOutlined";

import LockOutlinedIcon from "@mui/icons-material/LockOutlined";

import CloseOutlinedIcon from "@mui/icons-material/CloseOutlined";

import appConfig from "../../config/appConfig.js";

import * as iconRegistry from "../../theme/iconRegistry.jsx";

import {
  normalizeHeaderPath,
  createRegisteredPathSet,
  isRegisteredHeaderPath,
} from "./Header.jsx";

/* =========================================================
 * 1. Sidebar constants
 * ======================================================= */

export const SIDEBAR_VERSION = "2.0.0";

export const SIDEBAR_VARIANTS = Object.freeze({
  DESKTOP: "desktop",

  MOBILE: "mobile",

  EMBEDDED: "embedded",
});

export const SIDEBAR_IDS = Object.freeze({
  root: "jewelcad-layout-navigation",

  mobile: "jewelcad-mobile-navigation",

  brand: "jewelcad-sidebar-brand",

  navigation: "jewelcad-sidebar-menu",

  footer: "jewelcad-sidebar-footer",
});

export const SIDEBAR_TEST_IDS = Object.freeze({
  root: "app-layout-sidebar",

  brand: "sidebar-brand",

  navigation: "sidebar-navigation",

  group: "sidebar-navigation-group",

  item: "sidebar-navigation-item",

  footer: "sidebar-footer",

  collapseToggle: "sidebar-collapse-toggle",

  mobileClose: "sidebar-mobile-close",
});

export const SIDEBAR_DEFAULTS = Object.freeze({
  width: 260,

  collapsedWidth: 72,

  mobileWidth: 280,

  headerHeight: 64,

  mobileHeaderHeight: 56,

  minimumTouchTarget: 44,

  iconSize: 20,

  collapsed: false,

  persistPreference: true,

  showUnavailableModules: true,

  showBrand: true,

  showFooter: true,

  showVersion: true,

  showCollapseButton: true,

  showGroupLabels: true,

  desktopBreakpoint: "md",
});

export const SIDEBAR_STORAGE_KEY = "jewelcad-studio:layout:sidebar-collapsed";

export const SIDEBAR_DEFAULT_REGISTERED_PATHS = Object.freeze(["/dashboard"]);

const EMPTY_ARRAY = Object.freeze([]);

const EMPTY_OBJECT = Object.freeze({});

/* =========================================================
 * 2. Navigation icon fallback registry
 * ======================================================= */

export const SIDEBAR_FALLBACK_ICONS = Object.freeze({
  dashboard: DashboardOutlinedIcon,

  projects: FolderOutlinedIcon,

  workspace: ArchitectureOutlinedIcon,

  "ring-designer": AutoAwesomeOutlinedIcon,

  gemstones: DiamondOutlinedIcon,

  "settings-builder": AutoAwesomeOutlinedIcon,

  "jewellery-library": CategoryOutlinedIcon,

  measurements: StraightenOutlinedIcon,

  calculators: CalculateOutlinedIcon,

  "import-export": FileDownloadOutlinedIcon,

  users: PeopleOutlineOutlinedIcon,

  settings: SettingsOutlinedIcon,

  brand: DiamondOutlinedIcon,

  collapse: ChevronLeftOutlinedIcon,

  expand: ChevronRightOutlinedIcon,

  locked: LockOutlinedIcon,

  close: CloseOutlinedIcon,

  default: CategoryOutlinedIcon,
});

/* =========================================================
 * 3. Default navigation configuration
 * ======================================================= */

function freezeNavigationGroup(group) {
  return Object.freeze({
    ...group,

    items: Object.freeze(
      group.items.map((item) =>
        Object.freeze({
          ...item,

          keywords: Object.freeze(item.keywords ?? []),
        }),
      ),
    ),
  });
}

export const SIDEBAR_NAVIGATION_GROUPS = Object.freeze([
  freezeNavigationGroup({
    id: "overview",

    label: "Overview",

    items: [
      {
        id: "dashboard",

        label: "Dashboard",

        path: "/dashboard",

        iconKey: "dashboard",

        description: "Application overview",

        keywords: ["home", "overview"],
      },

      {
        id: "projects",

        label: "Projects",

        path: "/projects",

        iconKey: "projects",

        description: "Manage jewellery projects",

        keywords: ["design", "files"],
      },
    ],
  }),

  freezeNavigationGroup({
    id: "design-studio",

    label: "Design Studio",

    items: [
      {
        id: "workspace",

        label: "CAD Workspace",

        path: "/workspace",

        iconKey: "workspace",

        description: "3D jewellery modelling",

        keywords: ["cad", "geometry", "3d"],
      },

      {
        id: "ring-designer",

        label: "Ring Designer",

        path: "/ring-designer",

        iconKey: "ring-designer",

        description: "Parametric ring modelling",

        keywords: ["ring", "shank"],
      },

      {
        id: "gemstones",

        label: "Gemstone Library",

        path: "/gemstones",

        iconKey: "gemstones",

        description: "Gemstone catalogue",

        keywords: ["diamond", "stone"],
      },

      {
        id: "settings-builder",

        label: "Stone Settings",

        path: "/stone-settings",

        iconKey: "settings-builder",

        description: "Jewellery stone settings",

        keywords: ["prong", "bezel", "pave"],
      },

      {
        id: "jewellery-library",

        label: "Jewellery Library",

        path: "/jewellery-library",

        iconKey: "jewellery-library",

        description: "Reusable jewellery designs",

        keywords: ["earrings", "pendants", "bracelets"],
      },
    ],
  }),

  freezeNavigationGroup({
    id: "manufacturing",

    label: "Manufacturing",

    items: [
      {
        id: "measurements",

        label: "Measurements",

        path: "/measurements",

        iconKey: "measurements",

        description: "CAD measurements and validation",
      },

      {
        id: "calculators",

        label: "Weight & Cost",

        path: "/calculators",

        iconKey: "calculators",

        description: "Jewellery weight and cost calculations",
      },

      {
        id: "import-export",

        label: "Import / Export",

        path: "/import-export",

        iconKey: "import-export",

        description: "CAD file exchange",
      },
    ],
  }),

  freezeNavigationGroup({
    id: "administration",

    label: "Administration",

    items: [
      {
        id: "users",

        label: "Users",

        path: "/users",

        iconKey: "users",

        description: "Application user management",
      },

      {
        id: "settings",

        label: "Settings",

        path: "/settings",

        iconKey: "settings",

        description: "Application preferences",
      },
    ],
  }),
]);

/* =========================================================
 * 4. Utility functions
 * ======================================================= */

function normalizeText(value, fallback = "") {
  return typeof value === "string" ? value.trim() || fallback : fallback;
}

function asArray(value) {
  return Array.isArray(value) ? value : EMPTY_ARRAY;
}

function positiveNumber(value, fallback) {
  return typeof value === "number" && Number.isFinite(value) && value > 0
    ? value
    : fallback;
}

function normalizeSx(value) {
  if (Array.isArray(value)) {
    return value;
  }

  return value ? [value] : [];
}

function hasOwn(object, key) {
  return Object.prototype.hasOwnProperty.call(object, key);
}

export function normalizeSidebarVariant(variant) {
  return Object.values(SIDEBAR_VARIANTS).includes(variant)
    ? variant
    : SIDEBAR_VARIANTS.DESKTOP;
}

export function normalizeSidebarIconKey(value) {
  return normalizeText(value)
    .replace(/([a-z])([A-Z])/g, "$1-$2")
    .replace(/[\s_]+/g, "-")
    .toLowerCase();
}

/* =========================================================
 * 5. Centralized icon registry integration
 * ======================================================= */

function isIconComponent(value) {
  if (typeof value === "function") {
    return true;
  }

  return Boolean(
    value &&
      typeof value === "object" &&
      (value.$$typeof === Symbol.for("react.forward_ref") ||
        value.$$typeof === Symbol.for("react.memo") ||
        value.$$typeof === Symbol.for("react.lazy")),
  );
}

function extractIconComponent(value) {
  if (isIconComponent(value)) {
    return value;
  }

  if (!value || typeof value !== "object") {
    return null;
  }

  const candidates = [value.component, value.Component, value.icon, value.Icon];

  return candidates.find(isIconComponent) ?? null;
}

function getRegistryMaps() {
  return [
    iconRegistry.NAVIGATION_ICON_MAP,

    iconRegistry.SIDEBAR_ICON_MAP,

    iconRegistry.APPLICATION_ICON_MAP,

    iconRegistry.APP_ICON_MAP,

    iconRegistry.ICON_REGISTRY,

    iconRegistry.ICONS,

    iconRegistry.iconRegistry,

    iconRegistry.default,
  ].filter((registry) => registry && typeof registry === "object");
}

export function resolveSidebarIcon(
  iconKey,

  explicitIcon,
) {
  const key = normalizeSidebarIconKey(iconKey);

  const camelCaseKey = key.replace(/-([a-z])/g, (_, character) =>
    character.toUpperCase(),
  );

  const uppercaseKey = key.replace(/-/g, "_").toUpperCase();

  const keys = [key, camelCaseKey, uppercaseKey];

  for (const registry of getRegistryMaps()) {
    for (const candidate of keys) {
      if (!hasOwn(registry, candidate)) {
        continue;
      }

      const component = extractIconComponent(registry[candidate]);

      if (component) {
        return component;
      }
    }
  }

  const provided = extractIconComponent(explicitIcon);

  if (provided) {
    return provided;
  }

  if (hasOwn(SIDEBAR_FALLBACK_ICONS, key)) {
    return SIDEBAR_FALLBACK_ICONS[key];
  }

  return SIDEBAR_FALLBACK_ICONS.default;
}

export function getSidebarIconRegistryStatus() {
  return Object.freeze({
    centralizedRegistryAvailable: getRegistryMaps().length > 0,

    fallbackIconCount: Object.keys(SIDEBAR_FALLBACK_ICONS).length,

    exactRegistryContractVerified: false,
  });
}

/* =========================================================
 * 6. Route matching
 * ======================================================= */

export function isSidebarRouteActive(
  pathname,

  itemPath,

  exact = false,
) {
  const current = normalizeHeaderPath(pathname);

  const target = normalizeHeaderPath(itemPath);

  if (!current || !target) {
    return false;
  }

  if (exact || target === "/") {
    return current === target;
  }

  return current === target || current.startsWith(`${target}/`);
}

export function getActiveSidebarItem(
  pathname,

  groups,
) {
  const candidates = asArray(groups)
    .flatMap((group) => asArray(group.items))
    .filter(
      (item) =>
        item.available === true &&
        item.disabled !== true &&
        isSidebarRouteActive(pathname, item.path, item.exact === true),
    )
    .sort((first, second) => second.path.length - first.path.length);

  return candidates[0] ?? null;
}

/* =========================================================
 * 7. Navigation normalization
 * ======================================================= */

export function normalizeSidebarNavigation(
  groups = SIDEBAR_NAVIGATION_GROUPS,

  registeredPaths = SIDEBAR_DEFAULT_REGISTERED_PATHS,

  showUnavailableModules = true,
) {
  const registered = createRegisteredPathSet(registeredPaths);

  const groupIds = new Set();

  const itemIds = new Set();

  const itemPaths = new Set();

  const normalizedGroups = asArray(groups).flatMap((group) => {
    if (!group || typeof group !== "object" || group.hidden === true) {
      return [];
    }

    const id = normalizeText(group.id);

    const label = normalizeText(group.label);

    if (!id || !label || groupIds.has(id)) {
      return [];
    }

    groupIds.add(id);

    const items = asArray(group.items).flatMap((item) => {
      if (!item || typeof item !== "object" || item.hidden === true) {
        return [];
      }

      const itemId = normalizeText(item.id);

      const itemLabel = normalizeText(item.label);

      const path = normalizeHeaderPath(item.path);

      if (
        !itemId ||
        !itemLabel ||
        !path ||
        itemIds.has(itemId) ||
        itemPaths.has(path)
      ) {
        return [];
      }

      itemIds.add(itemId);

      itemPaths.add(path);

      const registeredRoute = registered.has(path);

      const available =
        registeredRoute && item.available !== false && item.disabled !== true;

      if (!available && !showUnavailableModules) {
        return [];
      }

      const disabledReason = available
        ? ""
        : normalizeText(
            item.disabledReason,

            registeredRoute ? "Unavailable" : "Coming soon",
          );

      const iconKey = normalizeSidebarIconKey(item.iconKey ?? itemId);

      return [
        Object.freeze({
          ...item,

          id: itemId,

          label: itemLabel,

          path,

          iconKey,

          icon: resolveSidebarIcon(iconKey, item.icon),

          category: label,

          description: normalizeText(item.description),

          registeredRoute,

          available,

          disabled: !available,

          disabledReason,

          exact: item.exact === true,

          keywords: Object.freeze(
            asArray(item.keywords).filter(
              (keyword) => typeof keyword === "string",
            ),
          ),
        }),
      ];
    });

    if (!items.length) {
      return [];
    }

    return [
      Object.freeze({
        ...group,

        id,

        label,

        items: Object.freeze(items),
      }),
    ];
  });

  return Object.freeze(normalizedGroups);
}

export function flattenSidebarNavigation(groups) {
  return asArray(groups).flatMap((group) => asArray(group.items));
}

export function getAvailableSidebarItems(groups) {
  return flattenSidebarNavigation(groups).filter(
    (item) => item.available === true && item.disabled !== true,
  );
}

export function createSidebarSearchItems(groups) {
  return getAvailableSidebarItems(groups).map((item) => ({
    id: item.id,

    label: item.label,

    path: item.path,

    icon: item.icon,

    category: item.category,

    description: item.description,

    keywords: item.keywords,

    available: true,
  }));
}

/* =========================================================
 * 8. Sidebar preference persistence
 * ======================================================= */

export function readSidebarCollapsedPreference(fallback = false) {
  if (typeof window === "undefined") {
    return fallback;
  }

  try {
    const value = window.localStorage.getItem(SIDEBAR_STORAGE_KEY);

    if (value === "true") {
      return true;
    }

    if (value === "false") {
      return false;
    }

    return fallback;
  } catch {
    return fallback;
  }
}

export function writeSidebarCollapsedPreference(collapsed) {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    window.localStorage.setItem(
      SIDEBAR_STORAGE_KEY,
      String(Boolean(collapsed)),
    );

    return true;
  } catch {
    return false;
  }
}

export function clearSidebarCollapsedPreference() {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    window.localStorage.removeItem(SIDEBAR_STORAGE_KEY);

    return true;
  } catch {
    return false;
  }
}

/* =========================================================
 * 9. Centralized theme dimensions
 * ======================================================= */

export function resolveSidebarDimensions(
  theme,

  overrides = EMPTY_OBJECT,
) {
  const layout = theme.jewelcad?.layout ?? EMPTY_OBJECT;

  const configuration = appConfig.theme?.layout ?? EMPTY_OBJECT;

  const accessibility = theme.jewelcad?.accessibility ?? EMPTY_OBJECT;

  const iconSizes = theme.jewelcad?.icons?.sizes ?? EMPTY_OBJECT;

  const width = positiveNumber(
    overrides.width ??
      overrides.sidebarWidth ??
      layout.sidebarWidth ??
      configuration.sidebarWidth,

    SIDEBAR_DEFAULTS.width,
  );

  const minimumTouchTarget = Math.max(
    SIDEBAR_DEFAULTS.minimumTouchTarget,

    positiveNumber(
      accessibility.minimumTouchTarget,

      SIDEBAR_DEFAULTS.minimumTouchTarget,
    ),
  );

  const collapsedWidth = Math.min(
    width,

    Math.max(
      minimumTouchTarget + 16,

      positiveNumber(
        overrides.collapsedWidth ??
          overrides.collapsedSidebarWidth ??
          layout.sidebarCollapsedWidth ??
          layout.collapsedSidebarWidth ??
          configuration.sidebarCollapsedWidth,

        SIDEBAR_DEFAULTS.collapsedWidth,
      ),
    ),
  );

  return Object.freeze({
    width,

    collapsedWidth,

    mobileWidth: positiveNumber(
      overrides.mobileWidth ??
        overrides.mobileDrawerWidth ??
        layout.mobileDrawerWidth,

      SIDEBAR_DEFAULTS.mobileWidth,
    ),

    headerHeight: positiveNumber(
      overrides.headerHeight ??
        layout.headerHeight ??
        configuration.headerHeight,

      SIDEBAR_DEFAULTS.headerHeight,
    ),

    mobileHeaderHeight: positiveNumber(
      overrides.mobileHeaderHeight ??
        layout.mobileHeaderHeight ??
        configuration.mobileHeaderHeight,

      SIDEBAR_DEFAULTS.mobileHeaderHeight,
    ),

    minimumTouchTarget,

    iconSize: positiveNumber(
      iconSizes.medium ?? iconSizes.md,

      SIDEBAR_DEFAULTS.iconSize,
    ),
  });
}

/* =========================================================
 * 10. Sidebar styles
 * ======================================================= */

export function createSidebarStyles(
  theme,

  {
    dimensions = resolveSidebarDimensions(theme),

    collapsed = false,

    variant = SIDEBAR_VARIANTS.DESKTOP,

    reducedMotion = false,

    visible = true,
  } = {},
) {
  const mobile = variant === SIDEBAR_VARIANTS.MOBILE;

  const embedded = variant === SIDEBAR_VARIANTS.EMBEDDED;

  const dark = theme.palette.mode === "dark";

  const highContrast = theme.jewelcad?.metadata?.highContrast === true;

  const width = mobile
    ? dimensions.mobileWidth
    : collapsed
      ? dimensions.collapsedWidth
      : dimensions.width;

  const primary = theme.palette.primary.main;

  const focusColor = theme.jewelcad?.accessibility?.focus?.color ?? primary;

  const focusWidth = highContrast ? 3 : 2;

  const focusStyle = {
    outline: `${focusWidth}px solid ${focusColor}`,

    outlineOffset: "-3px",
  };

  const motionStyles = {
    "@media (prefers-reduced-motion: reduce)": {
      transition: "none",

      animation: "none",
    },
  };

  const forcedColorFocus = {
    "@media (forced-colors: active)": {
      "&:focus-visible, &.Mui-focusVisible": {
        outline: "2px solid Highlight",
      },
    },
  };

  return {
    root: {
      position: mobile || embedded ? "relative" : "sticky",

      top: 0,

      display: visible ? "flex" : "none",

      flexDirection: "column",

      flexShrink: 0,

      width: embedded ? "100%" : width,

      maxWidth: "100%",

      minWidth: 0,

      minHeight: 0,

      height: mobile || embedded ? "100%" : "100dvh",

      overflow: "hidden",

      backgroundColor: "background.paper",

      backgroundImage: "none",

      color: "text.primary",

      borderInlineEnd: mobile || embedded ? 0 : "1px solid",

      borderColor: "divider",

      transition: reducedMotion
        ? "none"
        : theme.transitions.create(["width"], {
            duration: theme.transitions.duration.shorter,

            easing: theme.transitions.easing.easeInOut,
          }),

      ...motionStyles,
    },

    brand: {
      display: "flex",

      alignItems: "center",

      justifyContent: collapsed ? "center" : "space-between",

      flexShrink: 0,

      gap: 1,

      minHeight: mobile
        ? dimensions.mobileHeaderHeight
        : dimensions.headerHeight,

      px: collapsed ? 1 : 2,

      borderBottom: "1px solid",

      borderColor: "divider",
    },

    brandButton: {
      display: "flex",

      alignItems: "center",

      justifyContent: collapsed ? "center" : "flex-start",

      gap: 1.25,

      minWidth: 0,

      minHeight: dimensions.minimumTouchTarget,

      p: 0,

      border: 0,

      borderRadius: 1.5,

      background: "transparent",

      color: "inherit",

      font: "inherit",

      textAlign: "start",

      cursor: "pointer",

      "&:disabled": {
        cursor: "default",
      },

      "&:focus-visible": focusStyle,

      ...forcedColorFocus,
    },

    brandIcon: {
      display: "flex",

      alignItems: "center",

      justifyContent: "center",

      flexShrink: 0,

      width: 40,

      height: 40,

      borderRadius: 2,

      border: "1px solid",

      borderColor: highContrast ? primary : alpha(primary, 0.24),

      backgroundColor: alpha(primary, 0.12),

      color: "primary.main",
    },

    brandName: {
      fontSize: "0.875rem",

      fontWeight: 750,

      letterSpacing: "-0.025em",

      lineHeight: 1.4,
    },

    brandSubtitle: {
      display: "block",

      fontSize: "0.625rem",

      fontWeight: 500,

      letterSpacing: "0.08em",

      textTransform: "uppercase",

      color: "text.secondary",
    },

    navigation: {
      display: "flex",

      flexDirection: "column",

      flex: "1 1 auto",

      minWidth: 0,

      minHeight: 0,

      overflowY: "auto",

      overflowX: "hidden",

      overscrollBehavior: "contain",

      py: 1.5,

      px: collapsed ? 1 : 1.25,

      scrollbarWidth: "thin",

      scrollbarColor: `${theme.palette.divider} transparent`,

      "&::-webkit-scrollbar": {
        width: 5,
      },

      "&::-webkit-scrollbar-thumb": {
        borderRadius: 8,

        backgroundColor: theme.palette.divider,
      },
    },

    group: {
      minWidth: 0,

      mb: 2,

      "&:last-of-type": {
        mb: 0,
      },
    },

    groupLabel: {
      display: "block",

      px: 1.25,

      mb: 0.75,

      color: "text.secondary",

      fontSize: "0.625rem",

      fontWeight: 700,

      letterSpacing: "0.075em",

      lineHeight: 1.5,

      textTransform: "uppercase",
    },

    groupDivider: {
      mx: 0.75,

      mb: 1,
    },

    itemContainer: {
      display: "block",

      width: "100%",

      minWidth: 0,

      mb: 0.5,
    },

    item: {
      position: "relative",

      display: "flex",

      alignItems: "center",

      justifyContent: collapsed ? "center" : "flex-start",

      width: "100%",

      minWidth: 0,

      minHeight: dimensions.minimumTouchTarget,

      gap: collapsed ? 0 : 1,

      px: collapsed ? 0.75 : 1.25,

      py: 0.75,

      borderRadius: 1.5,

      border: "1px solid transparent",

      color: "text.secondary",

      textAlign: "start",

      transition: reducedMotion
        ? "none"
        : theme.transitions.create(
            ["background-color", "color", "border-color"],
            {
              duration: theme.transitions.duration.shortest,
            },
          ),

      "&:hover": {
        color: "text.primary",

        backgroundColor: "action.hover",
      },

      "&.Mui-selected": {
        color: "primary.main",

        backgroundColor: alpha(primary, dark ? 0.16 : 0.09),

        borderColor: highContrast ? primary : alpha(primary, 0.24),

        "&::before": {
          content: '""',

          position: "absolute",

          insetInlineStart: 0,

          top: "20%",

          bottom: "20%",

          width: 3,

          borderRadius: 4,

          backgroundColor: primary,
        },
      },

      "&.Mui-selected:hover": {
        backgroundColor: alpha(primary, 0.2),
      },

      "&.Mui-disabled": {
        opacity: highContrast ? 0.72 : 0.48,

        cursor: "not-allowed",
      },

      "&.Mui-focusVisible, &:focus-visible": focusStyle,

      "@media (forced-colors: active)": {
        "&.Mui-selected": {
          color: "Highlight",

          borderColor: "Highlight",
        },

        "&.Mui-focusVisible, &:focus-visible": {
          outline: "2px solid Highlight",
        },

        "&.Mui-disabled": {
          color: "GrayText",

          opacity: 1,
        },
      },

      ...motionStyles,
    },

    itemIcon: {
      minWidth: collapsed ? 0 : 28,

      flexShrink: 0,

      justifyContent: "center",

      color: "inherit",

      "& .MuiSvgIcon-root": {
        fontSize: dimensions.iconSize,
      },
    },

    itemText: {
      minWidth: 0,

      my: 0,

      "& .MuiListItemText-primary": {
        fontSize: "0.8125rem",

        fontWeight: 500,

        overflow: "hidden",

        textOverflow: "ellipsis",

        whiteSpace: "nowrap",
      },
    },

    selectedItemText: {
      "& .MuiListItemText-primary": {
        fontWeight: 650,
      },
    },

    lockedIcon: {
      flexShrink: 0,

      fontSize: 13,

      color: "inherit",
    },

    itemBadge: {
      flexShrink: 0,

      maxWidth: 64,

      height: 20,

      fontSize: "0.625rem",

      "& .MuiChip-label": {
        px: 0.75,

        overflow: "hidden",

        textOverflow: "ellipsis",
      },
    },

    footer: {
      display: "flex",

      alignItems: "center",

      justifyContent: collapsed ? "center" : "space-between",

      flexShrink: 0,

      gap: 1,

      p: 1.25,

      borderTop: "1px solid",

      borderColor: "divider",

      backgroundColor: "background.paper",
    },

    footerTitle: {
      display: "block",

      fontSize: "0.6875rem",

      fontWeight: 500,

      color: "text.secondary",
    },

    footerVersion: {
      display: "block",

      fontSize: "0.625rem",

      color: "text.secondary",

      fontVariantNumeric: "tabular-nums",
    },

    iconButton: {
      minWidth: dimensions.minimumTouchTarget,

      minHeight: dimensions.minimumTouchTarget,

      borderRadius: 1.5,

      "&.Mui-focusVisible, &:focus-visible": focusStyle,

      ...forcedColorFocus,

      ...motionStyles,
    },

    emptyState: {
      display: "flex",

      alignItems: "center",

      justifyContent: "center",

      flexDirection: "column",

      gap: 1,

      px: 2,

      py: 4,

      color: "text.secondary",

      textAlign: "center",
    },
  };
}

/* =========================================================
 * 11. Sidebar state controller
 * ======================================================= */

export function useSidebarController({
  collapsed: controlledCollapsed,

  defaultCollapsed = SIDEBAR_DEFAULTS.collapsed,

  onCollapsedChange,

  onToggle,

  persistPreference = SIDEBAR_DEFAULTS.persistPreference,

  variant = SIDEBAR_VARIANTS.DESKTOP,

  reducedMotion: explicitReducedMotion,

  registeredPaths = SIDEBAR_DEFAULT_REGISTERED_PATHS,

  onNavigate,

  onClose,
} = {}) {
  const theme = useTheme();

  const location = useLocation();

  const navigate = useNavigate();

  const prefersReducedMotion = useMediaQuery(
    "(prefers-reduced-motion: reduce)",

    {
      noSsr: true,
    },
  );

  const reducedMotion =
    explicitReducedMotion === true ||
    prefersReducedMotion ||
    theme.jewelcad?.metadata?.reducedMotion === true;

  const controlled = typeof controlledCollapsed === "boolean";

  const mobile = variant === SIDEBAR_VARIANTS.MOBILE;

  const [internalCollapsed, setInternalCollapsed] = useState(() =>
    persistPreference && !mobile
      ? readSidebarCollapsedPreference(defaultCollapsed)
      : defaultCollapsed,
  );

  const collapsed = mobile
    ? false
    : controlled
      ? controlledCollapsed
      : internalCollapsed;

  const registered = useMemo(
    () => createRegisteredPathSet(registeredPaths),

    [registeredPaths],
  );

  const setCollapsed = useCallback(
    (value) => {
      if (mobile) {
        return;
      }

      const nextValue =
        typeof value === "function"
          ? Boolean(value(collapsed))
          : Boolean(value);

      if (nextValue === collapsed) {
        return;
      }

      if (!controlled) {
        setInternalCollapsed(nextValue);
      }

      onCollapsedChange?.(nextValue);
    },

    [mobile, collapsed, controlled, onCollapsedChange],
  );

  const toggleCollapsed = useCallback(() => {
    if (mobile) {
      return;
    }

    if (typeof onToggle === "function") {
      onToggle();

      return;
    }

    setCollapsed((previous) => !previous);
  }, [mobile, onToggle, setCollapsed]);

  useEffect(() => {
    if (persistPreference && !controlled && !mobile) {
      writeSidebarCollapsedPreference(collapsed);
    }
  }, [persistPreference, controlled, mobile, collapsed]);

  const navigateTo = useCallback(
    (path, options) => {
      const normalized = normalizeHeaderPath(path);

      if (!normalized || !isRegisteredHeaderPath(normalized, registered)) {
        return false;
      }

      if (typeof onNavigate === "function") {
        const result = onNavigate(normalized, options);

        if (result === false) {
          return false;
        }
      } else {
        navigate(normalized, options);
      }

      if (mobile) {
        onClose?.();
      }

      return true;
    },

    [registered, onNavigate, navigate, mobile, onClose],
  );

  return {
    pathname: location.pathname,

    collapsed,

    controlled,

    mobile,

    reducedMotion,

    registeredPaths: registered,

    setCollapsed,

    toggleCollapsed,

    navigateTo,
  };
}

/* =========================================================
 * 12. Sidebar brand
 * ======================================================= */

export const SidebarBrand = memo(function SidebarBrand({
  collapsed = false,

  mobile = false,

  styles,

  onNavigate,

  onClose,

  dashboardAvailable = true,

  brandName,

  brandSubtitle = "Design Studio",
}) {
  const applicationName = appConfig.app?.name ?? "JewelCAD Studio";

  const displayName = brandName ?? appConfig.app?.shortName ?? "JewelCAD";

  const BrandIcon = resolveSidebarIcon("brand");

  const CloseIcon = resolveSidebarIcon("close");

  return (
    <Box data-testid={SIDEBAR_TEST_IDS.brand} sx={styles.brand}>
      <Tooltip title={collapsed ? applicationName : ""} placement="right">
        <Box
          component="span"
          sx={{
            minWidth: 0,

            display: "inline-flex",
          }}
        >
          <Box
            component="button"
            type="button"
            disabled={!dashboardAvailable || typeof onNavigate !== "function"}
            aria-label={`${applicationName} dashboard`}
            onClick={() => onNavigate?.("/dashboard")}
            sx={styles.brandButton}
          >
            <Box sx={styles.brandIcon}>
              <BrandIcon aria-hidden="true" fontSize="medium" />
            </Box>

            {!collapsed && (
              <Box sx={{ minWidth: 0 }}>
                <Typography component="div" noWrap sx={styles.brandName}>
                  {displayName}
                </Typography>

                <Typography component="div" noWrap sx={styles.brandSubtitle}>
                  {brandSubtitle}
                </Typography>
              </Box>
            )}
          </Box>
        </Box>
      </Tooltip>

      {mobile && typeof onClose === "function" && (
        <Tooltip title="Close navigation">
          <IconButton
            aria-label="Close navigation"
            data-testid={SIDEBAR_TEST_IDS.mobileClose}
            onClick={onClose}
            sx={styles.iconButton}
          >
            <CloseIcon fontSize="small" aria-hidden="true" />
          </IconButton>
        </Tooltip>
      )}
    </Box>
  );
});

/* =========================================================
 * 13. Sidebar navigation item
 *
 * This implementation remains local until SidebarItem.jsx
 * is extracted in the next development step.
 * ======================================================= */

export const SidebarNavigationItem = memo(function SidebarNavigationItem({
  item,

  selected = false,

  collapsed = false,

  onNavigate,

  styles,

  reducedMotion = false,

  tooltipPlacement = "right",
}) {
  const unavailable = item.disabled === true || item.available !== true;

  const ItemIcon = resolveSidebarIcon(
    item.iconKey ?? item.id,

    item.icon,
  );

  const LockedIcon = resolveSidebarIcon("locked");

  const tooltip = unavailable
    ? `${item.label} — ${item.disabledReason ?? "Coming soon"}`
    : collapsed
      ? item.label
      : "";

  const handleClick = () => {
    if (!unavailable) {
      onNavigate?.(item.path);
    }
  };

  const badge = normalizeText(item.badge);

  return (
    <ListItem disablePadding sx={styles.itemContainer}>
      <Tooltip
        title={tooltip}
        placement={tooltipPlacement}
        disableInteractive
        enterDelay={reducedMotion ? 0 : 350}
        leaveDelay={0}
        slotProps={{
          transition: {
            timeout: reducedMotion ? 0 : undefined,
          },
        }}
      >
        <Box
          component="span"
          sx={{
            display: "block",

            width: "100%",
          }}
        >
          <ListItemButton
            component="button"
            type="button"
            disabled={unavailable}
            selected={selected && !unavailable}
            aria-label={
              unavailable
                ? `${item.label}, ${item.disabledReason ?? "unavailable"}`
                : item.label
            }
            aria-current={selected && !unavailable ? "page" : undefined}
            onClick={handleClick}
            data-testid={SIDEBAR_TEST_IDS.item}
            data-navigation-id={item.id}
            data-navigation-path={item.path}
            data-available={String(!unavailable)}
            data-selected={String(selected && !unavailable)}
            sx={styles.item}
          >
            <ListItemIcon sx={styles.itemIcon}>
              <ItemIcon aria-hidden="true" fontSize="small" />
            </ListItemIcon>

            {!collapsed && (
              <>
                <ListItemText
                  primary={item.label}
                  sx={[
                    styles.itemText,

                    selected ? styles.selectedItemText : {},
                  ]}
                />

                {badge && !unavailable && (
                  <Chip
                    label={badge}
                    size="small"
                    color="primary"
                    variant="outlined"
                    sx={styles.itemBadge}
                  />
                )}

                {unavailable && (
                  <LockedIcon aria-hidden="true" sx={styles.lockedIcon} />
                )}
              </>
            )}
          </ListItemButton>
        </Box>
      </Tooltip>
    </ListItem>
  );
});

/* =========================================================
 * 14. Sidebar navigation group
 * ======================================================= */

export const SidebarNavigationGroup = memo(function SidebarNavigationGroup({
  group,

  activeItemId,

  collapsed = false,

  showGroupLabels = true,

  onNavigate,

  styles,

  reducedMotion = false,

  tooltipPlacement = "right",
}) {
  return (
    <Box
      component="section"
      aria-label={group.label}
      data-testid={SIDEBAR_TEST_IDS.group}
      data-group-id={group.id}
      sx={styles.group}
    >
      {collapsed || !showGroupLabels ? (
        <Divider aria-hidden="true" sx={styles.groupDivider} />
      ) : (
        <Typography component="div" variant="overline" sx={styles.groupLabel}>
          {group.label}
        </Typography>
      )}

      <List disablePadding aria-label={group.label}>
        {group.items.map((item) => (
          <SidebarNavigationItem
            key={item.id}
            item={item}
            selected={activeItemId === item.id}
            collapsed={collapsed}
            onNavigate={onNavigate}
            styles={styles}
            reducedMotion={reducedMotion}
            tooltipPlacement={tooltipPlacement}
          />
        ))}
      </List>
    </Box>
  );
});

/* =========================================================
 * 15. Sidebar empty state
 * ======================================================= */

export const SidebarEmptyState = memo(function SidebarEmptyState({
  collapsed = false,

  styles,
}) {
  const EmptyIcon = resolveSidebarIcon("default");

  return (
    <Box
      role="status"
      aria-label="No navigation modules available"
      sx={styles.emptyState}
    >
      <EmptyIcon aria-hidden="true" fontSize="small" />

      {!collapsed && (
        <Typography variant="caption" color="text.secondary">
          No modules available
        </Typography>
      )}
    </Box>
  );
});

/* =========================================================
 * 16. Sidebar navigation container
 * ======================================================= */

export const SidebarNavigation = memo(function SidebarNavigation({
  groups = EMPTY_ARRAY,

  activeItemId,

  collapsed = false,

  mobile = false,

  showGroupLabels = true,

  onNavigate,

  styles,

  reducedMotion = false,

  tooltipPlacement = "right",

  navigationId = SIDEBAR_IDS.navigation,
}) {
  return (
    <Box
      component="nav"
      id={navigationId}
      aria-label={
        mobile ? "Mobile application navigation" : "Application navigation"
      }
      data-testid={SIDEBAR_TEST_IDS.navigation}
      sx={styles.navigation}
    >
      {groups.length ? (
        groups.map((group) => (
          <SidebarNavigationGroup
            key={group.id}
            group={group}
            activeItemId={activeItemId}
            collapsed={collapsed}
            showGroupLabels={showGroupLabels}
            onNavigate={onNavigate}
            styles={styles}
            reducedMotion={reducedMotion}
            tooltipPlacement={tooltipPlacement}
          />
        ))
      ) : (
        <SidebarEmptyState collapsed={collapsed} styles={styles} />
      )}
    </Box>
  );
});

/* =========================================================
 * 17. Sidebar footer
 * ======================================================= */

export const SidebarFooter = memo(function SidebarFooter({
  collapsed = false,

  mobile = false,

  showVersion = true,

  showCollapseButton = true,

  onToggle,

  styles,

  navigationId = SIDEBAR_IDS.navigation,

  direction = "ltr",

  children,
}) {
  const applicationName = appConfig.app?.name ?? "JewelCAD Studio";

  const version = appConfig.app?.version ?? "0.1.0";

  const expandIconKey = direction === "rtl" ? "collapse" : "expand";

  const collapseIconKey = direction === "rtl" ? "expand" : "collapse";

  const ToggleIcon = resolveSidebarIcon(
    collapsed ? expandIconKey : collapseIconKey,
  );

  const toggleLabel = collapsed ? "Expand sidebar" : "Collapse sidebar";

  return (
    <Box data-testid={SIDEBAR_TEST_IDS.footer} sx={styles.footer}>
      {!collapsed && (
        <Stack spacing={0.25} sx={{ minWidth: 0 }}>
          {children ?? (
            <>
              <Typography noWrap variant="caption" sx={styles.footerTitle}>
                {applicationName}
              </Typography>

              {showVersion && (
                <Typography noWrap variant="caption" sx={styles.footerVersion}>
                  Version {version}
                </Typography>
              )}
            </>
          )}
        </Stack>
      )}

      {!mobile && showCollapseButton && typeof onToggle === "function" && (
        <Tooltip title={toggleLabel}>
          <IconButton
            aria-label={toggleLabel}
            aria-expanded={!collapsed}
            aria-controls={navigationId}
            data-testid={SIDEBAR_TEST_IDS.collapseToggle}
            onClick={onToggle}
            sx={styles.iconButton}
          >
            <ToggleIcon aria-hidden="true" fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
    </Box>
  );
});

/* =========================================================
 * 18. Main reusable Sidebar component
 * ======================================================= */

export function Sidebar({
  id,

  variant = SIDEBAR_VARIANTS.DESKTOP,

  navigationGroups,

  groups,

  registeredPaths = SIDEBAR_DEFAULT_REGISTERED_PATHS,

  pathname,

  collapsed,

  defaultCollapsed = SIDEBAR_DEFAULTS.collapsed,

  onCollapsedChange,

  onToggle,

  onNavigate,

  onClose,

  persistPreference = SIDEBAR_DEFAULTS.persistPreference,

  showUnavailableModules = SIDEBAR_DEFAULTS.showUnavailableModules,

  showBrand = SIDEBAR_DEFAULTS.showBrand,

  showFooter = SIDEBAR_DEFAULTS.showFooter,

  showVersion = SIDEBAR_DEFAULTS.showVersion,

  showCollapseButton = SIDEBAR_DEFAULTS.showCollapseButton,

  showGroupLabels = SIDEBAR_DEFAULTS.showGroupLabels,

  desktopBreakpoint = SIDEBAR_DEFAULTS.desktopBreakpoint,

  reducedMotion,

  responsive = true,

  visible = true,

  dimensions: dimensionOverrides,

  brandName,

  brandSubtitle,

  footerContent,

  sx,
}) {
  const theme = useTheme();

  const normalizedVariant = normalizeSidebarVariant(variant);

  const mobile = normalizedVariant === SIDEBAR_VARIANTS.MOBILE;

  const embedded = normalizedVariant === SIDEBAR_VARIANTS.EMBEDDED;

  const validBreakpoint = theme.breakpoints.keys.includes(desktopBreakpoint)
    ? desktopBreakpoint
    : SIDEBAR_DEFAULTS.desktopBreakpoint;

  const isDesktop = useMediaQuery(
    theme.breakpoints.up(validBreakpoint),

    {
      noSsr: true,
    },
  );

  const controller = useSidebarController({
    collapsed,

    defaultCollapsed,

    onCollapsedChange,

    onToggle,

    persistPreference,

    variant: normalizedVariant,

    reducedMotion,

    registeredPaths,

    onNavigate,

    onClose,
  });

  const effectivePathname = pathname ?? controller.pathname;

  const sourceGroups = navigationGroups ?? groups ?? SIDEBAR_NAVIGATION_GROUPS;

  const normalizedGroups = useMemo(
    () =>
      normalizeSidebarNavigation(
        sourceGroups,

        registeredPaths,

        showUnavailableModules,
      ),

    [sourceGroups, registeredPaths, showUnavailableModules],
  );

  const activeItem = useMemo(
    () =>
      getActiveSidebarItem(
        effectivePathname,

        normalizedGroups,
      ),

    [effectivePathname, normalizedGroups],
  );

  const dimensions = useMemo(
    () =>
      resolveSidebarDimensions(
        theme,

        dimensionOverrides,
      ),

    [theme, dimensionOverrides],
  );

  const shouldDisplay =
    visible && (mobile || embedded || !responsive || isDesktop);

  const styles = useMemo(
    () =>
      createSidebarStyles(
        theme,

        {
          dimensions,

          collapsed: controller.collapsed,

          variant: normalizedVariant,

          reducedMotion: controller.reducedMotion,

          visible: shouldDisplay,
        },
      ),

    [
      theme,
      dimensions,
      controller.collapsed,
      normalizedVariant,
      controller.reducedMotion,
      shouldDisplay,
    ],
  );

  const rootId = id ?? (mobile ? SIDEBAR_IDS.mobile : SIDEBAR_IDS.root);

  const navigationId = `${rootId}-menu`;

  const tooltipPlacement = theme.direction === "rtl" ? "left" : "right";

  const dashboardAvailable = controller.registeredPaths.has("/dashboard");

  if (!shouldDisplay) {
    return null;
  }

  return (
    <Box
      component={mobile || embedded ? "div" : "aside"}
      id={rootId}
      aria-label="Application sidebar"
      data-testid={SIDEBAR_TEST_IDS.root}
      data-sidebar-version={SIDEBAR_VERSION}
      data-sidebar-variant={normalizedVariant}
      data-collapsed={String(controller.collapsed)}
      data-theme={theme.palette.mode}
      data-reduced-motion={String(controller.reducedMotion)}
      sx={[styles.root, ...normalizeSx(sx)]}
    >
      {showBrand && (
        <SidebarBrand
          collapsed={controller.collapsed}
          mobile={mobile}
          styles={styles}
          onNavigate={controller.navigateTo}
          onClose={onClose}
          dashboardAvailable={dashboardAvailable}
          brandName={brandName}
          brandSubtitle={brandSubtitle}
        />
      )}

      <SidebarNavigation
        groups={normalizedGroups}
        activeItemId={activeItem?.id}
        collapsed={controller.collapsed}
        mobile={mobile}
        showGroupLabels={showGroupLabels}
        onNavigate={controller.navigateTo}
        styles={styles}
        reducedMotion={controller.reducedMotion}
        tooltipPlacement={tooltipPlacement}
        navigationId={navigationId}
      />

      {showFooter && (
        <SidebarFooter
          collapsed={controller.collapsed}
          mobile={mobile}
          showVersion={showVersion}
          showCollapseButton={showCollapseButton}
          onToggle={controller.toggleCollapsed}
          styles={styles}
          direction={theme.direction}
          navigationId={navigationId}
        >
          {footerContent}
        </SidebarFooter>
      )}
    </Box>
  );
}

/* =========================================================
 * 19. Sidebar variants
 * ======================================================= */

export function DesktopSidebar(props) {
  return <Sidebar {...props} variant={SIDEBAR_VARIANTS.DESKTOP} />;
}

export function MobileSidebar({
  showCollapseButton = false,

  persistPreference = false,

  ...props
}) {
  return (
    <Sidebar
      {...props}
      variant={SIDEBAR_VARIANTS.MOBILE}
      collapsed={false}
      showCollapseButton={showCollapseButton}
      persistPreference={persistPreference}
      responsive={false}
    />
  );
}

export function EmbeddedSidebar({
  responsive = false,

  persistPreference = false,

  ...props
}) {
  return (
    <Sidebar
      {...props}
      variant={SIDEBAR_VARIANTS.EMBEDDED}
      responsive={responsive}
      persistPreference={persistPreference}
    />
  );
}

/* =========================================================
 * 20. Navigation validation
 * ======================================================= */

export function validateSidebarNavigation({
  navigationGroups = SIDEBAR_NAVIGATION_GROUPS,

  registeredPaths = SIDEBAR_DEFAULT_REGISTERED_PATHS,
} = {}) {
  const errors = [];

  const warnings = [];

  const groupIds = new Set();

  const itemIds = new Set();

  const itemPaths = new Set();

  const registered = createRegisteredPathSet(registeredPaths);

  if (!Array.isArray(navigationGroups)) {
    errors.push("Navigation groups must be an array.");
  }

  for (const group of asArray(navigationGroups)) {
    if (!group || typeof group !== "object") {
      errors.push("Invalid navigation group.");

      continue;
    }

    const groupId = normalizeText(group.id);

    if (!groupId || groupIds.has(groupId)) {
      errors.push(`Invalid or duplicate group ID: ${groupId}`);
    }

    groupIds.add(groupId);

    if (!normalizeText(group.label)) {
      errors.push(`Missing group label: ${groupId}`);
    }

    if (!Array.isArray(group.items)) {
      errors.push(`Invalid group items: ${groupId}`);

      continue;
    }

    for (const item of group.items) {
      if (!item || typeof item !== "object") {
        errors.push(`Invalid navigation item: ${groupId}`);

        continue;
      }

      const itemId = normalizeText(item.id);

      const path = normalizeHeaderPath(item.path);

      if (!itemId || itemIds.has(itemId)) {
        errors.push(`Invalid or duplicate item ID: ${itemId}`);
      }

      itemIds.add(itemId);

      if (!normalizeText(item.label)) {
        errors.push(`Missing navigation label: ${itemId}`);
      }

      if (!path) {
        errors.push(`Invalid navigation path: ${String(item.path)}`);

        continue;
      }

      if (itemPaths.has(path)) {
        errors.push(`Duplicate navigation path: ${path}`);
      }

      itemPaths.add(path);

      if (!registered.has(path)) {
        warnings.push(`Unregistered navigation route: ${path}`);
      }
    }
  }

  const normalized = normalizeSidebarNavigation(
    navigationGroups,

    registeredPaths,

    true,
  );

  const items = flattenSidebarNavigation(normalized);

  const available = getAvailableSidebarItems(normalized);

  return Object.freeze({
    valid: errors.length === 0,

    errors: Object.freeze(errors),

    warnings: Object.freeze(warnings),

    groupCount: normalized.length,

    itemCount: items.length,

    availableItemCount: available.length,

    unavailableItemCount: items.length - available.length,

    registeredPathCount: registered.size,
  });
}

/* =========================================================
 * 21. Sidebar configuration validation
 * ======================================================= */

export function validateSidebarConfiguration(options = EMPTY_OBJECT) {
  const navigation = validateSidebarNavigation(options);

  const errors = [...navigation.errors];

  const warnings = [...navigation.warnings];

  if (
    options.variant !== undefined &&
    !Object.values(SIDEBAR_VARIANTS).includes(options.variant)
  ) {
    errors.push(`Unsupported sidebar variant: ${String(options.variant)}`);
  }

  if (
    options.desktopBreakpoint !== undefined &&
    !["xs", "sm", "md", "lg", "xl"].includes(options.desktopBreakpoint)
  ) {
    errors.push("Unsupported desktop breakpoint.");
  }

  if (
    options.collapsed !== undefined &&
    typeof options.collapsed !== "boolean"
  ) {
    errors.push("Collapsed state must be a boolean.");
  }

  const registry = getSidebarIconRegistryStatus();

  if (!registry.centralizedRegistryAvailable) {
    warnings.push(
      "Centralized navigation icon map unavailable; fallback icons will be used.",
    );
  }

  return Object.freeze({
    valid: errors.length === 0,

    errors: Object.freeze(errors),

    warnings: Object.freeze(warnings),

    navigation,

    registry,
  });
}

/* =========================================================
 * 22. Sidebar diagnostics
 * ======================================================= */

export function getSidebarDiagnostics() {
  return Object.freeze({
    version: SIDEBAR_VERSION,

    application: appConfig.app?.name ?? "JewelCAD Studio",

    variants: SIDEBAR_VARIANTS,

    defaults: SIDEBAR_DEFAULTS,

    validation: validateSidebarConfiguration(),

    iconRegistry: getSidebarIconRegistryStatus(),

    features: Object.freeze({
      reusableSidebar: true,

      desktopVariant: true,

      mobileVariant: true,

      embeddedVariant: true,

      responsiveBreakpoints: true,

      collapsibleNavigation: true,

      controlledState: true,

      uncontrolledState: true,

      groupedNavigation: true,

      activeRouteHighlighting: true,

      longestRouteMatching: true,

      registeredRouteValidation: true,

      disabledUpcomingModules: true,

      centralizedTheme: true,

      centralizedIconRegistryAdapter: true,

      fallbackIcons: true,

      lightMode: true,

      darkMode: true,

      highContrastSupport: true,

      forcedColorsSupport: true,

      reducedMotionSupport: true,

      keyboardNavigation: true,

      collapsedTooltips: true,

      localPreferencePersistence: true,

      rtlSupport: true,

      authenticationImplemented: false,

      backendNavigationImplemented: false,

      appLayoutIntegrationVerified: false,

      runtimeVerified: false,

      browserRenderingVerified: false,

      accessibilityCertified: false,
    }),
  });
}

/* =========================================================
 * 23. Sidebar self-checks
 * ======================================================= */

export function runSidebarSelfChecks() {
  const checks = [];

  function check(name, callback) {
    try {
      const passed = callback() === true;

      checks.push(
        Object.freeze({
          name,

          passed,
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

  const groups = normalizeSidebarNavigation();

  const available = getAvailableSidebarItems(groups);

  check(
    "Default navigation configuration is valid",

    () => validateSidebarNavigation().valid,
  );

  check(
    "Dashboard is the only default available module",

    () => available.length === 1 && available[0].path === "/dashboard",
  );

  check(
    "Exact dashboard route is active",

    () =>
      isSidebarRouteActive(
        "/dashboard",

        "/dashboard",
      ),
  );

  check(
    "Nested project route is active",

    () =>
      isSidebarRouteActive(
        "/projects/123",

        "/projects",
      ),
  );

  check(
    "Similar route prefix is not active",

    () =>
      !isSidebarRouteActive(
        "/projects-archive",

        "/projects",
      ),
  );

  check(
    "Exact matching excludes nested routes",

    () =>
      !isSidebarRouteActive(
        "/projects/123",

        "/projects",

        true,
      ),
  );

  check(
    "Unregistered modules are disabled",

    () =>
      flattenSidebarNavigation(groups)
        .filter((item) => item.path !== "/dashboard")
        .every((item) => item.disabled === true),
  );

  check(
    "Search excludes unavailable modules",

    () => createSidebarSearchItems(groups).length === 1,
  );

  check(
    "Unavailable modules can be hidden",

    () =>
      flattenSidebarNavigation(
        normalizeSidebarNavigation(
          SIDEBAR_NAVIGATION_GROUPS,

          ["/dashboard"],

          false,
        ),
      ).length === 1,
  );

  check(
    "Additional registered modules become available",

    () =>
      getAvailableSidebarItems(
        normalizeSidebarNavigation(
          SIDEBAR_NAVIGATION_GROUPS,

          ["/dashboard", "/projects", "/workspace"],
        ),
      ).length === 3,
  );

  check(
    "Default navigation groups are immutable",

    () => Object.isFrozen(SIDEBAR_NAVIGATION_GROUPS),
  );

  check(
    "Normalized navigation groups are immutable",

    () =>
      Object.isFrozen(groups) &&
      groups.every(
        (group) => Object.isFrozen(group) && Object.isFrozen(group.items),
      ),
  );

  check(
    "Unknown icon keys have fallback icons",

    () => isIconComponent(resolveSidebarIcon("unknown-sidebar-icon")),
  );

  check(
    "Invalid sidebar variant uses desktop fallback",

    () => normalizeSidebarVariant("invalid") === SIDEBAR_VARIANTS.DESKTOP,
  );

  const passedCount = checks.filter((result) => result.passed).length;

  return Object.freeze({
    passed: passedCount === checks.length,

    total: checks.length,

    passedCount,

    failedCount: checks.length - passedCount,

    checks: Object.freeze(checks),

    runtimeVerified: false,

    browserRenderingVerified: false,
  });
}

/* =========================================================
 * 24. Public exports
 * ======================================================= */

export const AppSidebar = Sidebar;

export const ApplicationSidebar = Sidebar;

export const SidebarItem = SidebarNavigationItem;

export const SidebarGroup = SidebarNavigationGroup;

export const createNavigationSearchItems = createSidebarSearchItems;

export const getSidebarDimensions = resolveSidebarDimensions;

export const validateSidebar = validateSidebarConfiguration;

export const sidebarService = Object.freeze({
  version: SIDEBAR_VERSION,

  defaults: SIDEBAR_DEFAULTS,

  variants: SIDEBAR_VARIANTS,

  ids: SIDEBAR_IDS,

  testIds: SIDEBAR_TEST_IDS,

  navigationGroups: SIDEBAR_NAVIGATION_GROUPS,

  registeredPaths: SIDEBAR_DEFAULT_REGISTERED_PATHS,

  normalizeVariant: normalizeSidebarVariant,

  normalizeIconKey: normalizeSidebarIconKey,

  resolveIcon: resolveSidebarIcon,

  getIconRegistryStatus: getSidebarIconRegistryStatus,

  normalizeNavigation: normalizeSidebarNavigation,

  flattenNavigation: flattenSidebarNavigation,

  getAvailableItems: getAvailableSidebarItems,

  createSearchItems: createSidebarSearchItems,

  isRouteActive: isSidebarRouteActive,

  getActiveItem: getActiveSidebarItem,

  resolveDimensions: resolveSidebarDimensions,

  createStyles: createSidebarStyles,

  readPreference: readSidebarCollapsedPreference,

  writePreference: writeSidebarCollapsedPreference,

  clearPreference: clearSidebarCollapsedPreference,

  validateNavigation: validateSidebarNavigation,

  validate: validateSidebarConfiguration,

  diagnostics: getSidebarDiagnostics,

  runSelfChecks: runSidebarSelfChecks,
});

export default Sidebar;

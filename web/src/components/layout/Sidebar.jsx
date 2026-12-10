/**
 * JewelCAD Studio
 * File: web/src/components/layout/Sidebar.jsx
 *
 * Phase 2 — Centralized Sidebar Integration
 *
 * Dependencies:
 * - navigationConfig.js
 * - SidebarItem.jsx
 * - appConfig.js
 * - iconRegistry.jsx
 * - Material UI theme
 *
 * No direct dependency on Header.jsx, MobileDrawer.jsx,
 * Footer.jsx or AppLayout.jsx.
 *
 * Mobile navigation ownership:
 * - When onNavigate is supplied, the parent owns navigation
 *   and automatic drawer closing.
 * - Standalone mobile navigation closes after navigation.
 * - The explicit close button always invokes onClose.
 *
 * Compatibility:
 * - Existing known public exports are retained.
 * - Exact previous source compatibility requires local checks.
 * - Runtime verification remains pending.
 */

import { memo, useCallback, useEffect, useMemo, useState } from "react";

import {
  Box,
  Divider,
  IconButton,
  List,
  Stack,
  Tooltip,
  Typography,
  useMediaQuery,
} from "@mui/material";

import { alpha, useTheme } from "@mui/material/styles";

import { useLocation, useNavigate } from "react-router-dom";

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
import ChevronLeftOutlinedIcon from "@mui/icons-material/ChevronLeftOutlined";
import ChevronRightOutlinedIcon from "@mui/icons-material/ChevronRightOutlined";
import CloseOutlinedIcon from "@mui/icons-material/CloseOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import CircleOutlinedIcon from "@mui/icons-material/CircleOutlined";
import LayersOutlinedIcon from "@mui/icons-material/LayersOutlined";
import WidgetsOutlinedIcon from "@mui/icons-material/WidgetsOutlined";
import PrecisionManufacturingOutlinedIcon from "@mui/icons-material/PrecisionManufacturingOutlined";

import appConfig from "../../config/appConfig.js";

import * as iconRegistry from "../../theme/iconRegistry.jsx";

import * as navigationConfig from "../../config/navigationConfig.js";

import SidebarItemComponent, {
  mergeSidebarItemSx,
  normalizeSidebarItem,
  createSidebarItemStyles,
} from "./SidebarItem.jsx";

/* =========================================================
 * 1. Centralized navigation contracts
 * ======================================================= */

const {
  DEFAULT_REGISTERED_PATHS,
  normalizeNavigationPath,
  normalizeLocationPath,
  normalizeNavigationIconKey,
  createRegisteredPathSet,
  isRegisteredNavigationPath,
  isNavigationPathActive,
  resolveNavigationIcon,
  getNavigationFeatureFlags,
  hasNavigationRoleAccess,
  hasNavigationFeatureAccess,
} = navigationConfig;

const EMPTY_ARRAY = Object.freeze([]);

const EMPTY_OBJECT = Object.freeze({});

/* =========================================================
 * 2. Public constants
 * ======================================================= */

export const SIDEBAR_VERSION = "3.0.0";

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

  enforceFeatureFlags: true,

  enforceRoles: false,

  closeOnNavigation: true,

  responsive: true,
});

export const SIDEBAR_STORAGE_KEY = "jewelcad-studio:layout:sidebar-collapsed";

export const SIDEBAR_DEFAULT_REGISTERED_PATHS = DEFAULT_REGISTERED_PATHS;

/*
 * Compatibility adapter for centralized navigation group
 * export names.
 *
 * Do not introduce a second hardcoded navigation catalog.
 * Missing centralized groups are treated as a configuration
 * error instead of silently inventing module routes.
 */

function getCentralizedNavigationGroups() {
  const groups =
    navigationConfig.NAVIGATION_GROUPS ??
    navigationConfig.APP_NAVIGATION_GROUPS ??
    navigationConfig.DEFAULT_NAVIGATION_GROUPS ??
    navigationConfig.NAVIGATION_CONFIG?.groups ??
    navigationConfig.navigationConfig?.groups ??
    navigationConfig.default?.groups;

  if (!Array.isArray(groups)) {
    throw new Error(
      "[JewelCAD Sidebar] Centralized navigation groups are missing.",
    );
  }

  return groups;
}

export const SIDEBAR_NAVIGATION_GROUPS = getCentralizedNavigationGroups();

export const SIDEBAR_FALLBACK_ICONS = Object.freeze({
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

  brand: DiamondOutlinedIcon,

  collapse: ChevronLeftOutlinedIcon,

  expand: ChevronRightOutlinedIcon,

  locked: LockOutlinedIcon,

  close: CloseOutlinedIcon,

  default: CircleOutlinedIcon,
});

/* =========================================================
 * 3. General utilities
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

function getApplicationInfo() {
  const application = appConfig.app ?? appConfig.application ?? EMPTY_OBJECT;

  return {
    name: normalizeText(application.name, "JewelCAD Studio"),

    version: normalizeText(application.version, "0.1.0"),
  };
}

/* =========================================================
 * 4. Compatibility navigation utilities
 * ======================================================= */

export function normalizeSidebarVariant(value) {
  return Object.values(SIDEBAR_VARIANTS).includes(value)
    ? value
    : SIDEBAR_VARIANTS.DESKTOP;
}

export const normalizeSidebarIconKey = normalizeNavigationIconKey;

export const isSidebarRouteActive = isNavigationPathActive;

export const normalizeHeaderPath = normalizeNavigationPath;

export const isRegisteredHeaderPath = isRegisteredNavigationPath;

export { createRegisteredPathSet };

/* =========================================================
 * 5. Centralized icon registry
 * ======================================================= */

export function resolveSidebarIcon(iconKey, explicitIcon) {
  const key = normalizeNavigationIconKey(iconKey);

  const fallback =
    explicitIcon ??
    SIDEBAR_FALLBACK_ICONS[key] ??
    SIDEBAR_FALLBACK_ICONS.default;

  return (
    resolveNavigationIcon(key, iconRegistry, fallback) ??
    SIDEBAR_FALLBACK_ICONS.default
  );
}

export function getSidebarIconRegistryStatus() {
  const registryNames = [
    "NAVIGATION_ICON_MAP",
    "SIDEBAR_ICON_MAP",
    "APPLICATION_ICON_MAP",
    "APP_ICON_MAP",
    "ICON_REGISTRY",
    "ICONS",
    "iconRegistry",
    "default",
  ];

  const availableMaps = registryNames.filter((name) =>
    isObject(iconRegistry[name]),
  );

  return Object.freeze({
    centralizedRegistryAvailable: availableMaps.length > 0,

    availableMaps: Object.freeze(availableMaps),

    registryMapCount: availableMaps.length,

    fallbackIconCount: Object.keys(SIDEBAR_FALLBACK_ICONS).length,

    exactRegistryContractVerified: false,
  });
}

/* =========================================================
 * 6. Navigation configuration
 *
 * SidebarItem normalization delegates route, role and
 * feature availability to navigationConfig.js.
 *
 * Always rebuild from original navigation definitions
 * when registered routes, feature flags or roles change.
 * ======================================================= */

export function normalizeSidebarNavigation(
  groups = SIDEBAR_NAVIGATION_GROUPS,

  registeredPaths = SIDEBAR_DEFAULT_REGISTERED_PATHS,

  showUnavailableModules = true,

  options = EMPTY_OBJECT,
) {
  if (!Array.isArray(groups)) {
    return EMPTY_ARRAY;
  }

  const registered = createRegisteredPathSet(registeredPaths);

  const featureFlags = getNavigationFeatureFlags(options.featureFlags);

  const groupIds = new Set();

  const itemIds = new Set();

  const itemPaths = new Set();

  const result = [];

  for (const group of groups) {
    if (!isObject(group) || group.hidden === true) {
      continue;
    }

    const groupId = normalizeText(group.id);

    const groupLabel = normalizeText(group.label ?? group.title);

    if (!groupId || !groupLabel || groupIds.has(groupId)) {
      continue;
    }

    groupIds.add(groupId);

    const groupRoleAllowed = hasNavigationRoleAccess(
      group.allowedRoles ?? group.roles,
      options.currentRoles,
      options.enforceRoles === true,
    );

    const groupFeatureAllowed = hasNavigationFeatureAccess(
      group,
      featureFlags,
      options.enforceFeatureFlags !== false,
    );

    if (!groupRoleAllowed || !groupFeatureAllowed) {
      continue;
    }

    const items = [];

    const sourceItems = Array.isArray(group.items) ? group.items : EMPTY_ARRAY;

    for (const source of sourceItems) {
      if (!isObject(source)) {
        continue;
      }

      const item = normalizeSidebarItem(
        {
          ...source,

          category: source.category ?? groupLabel,
        },

        {
          registeredPaths: registered,

          featureFlags,

          currentRoles: options.currentRoles,

          enforceRoles: options.enforceRoles === true,

          enforceFeatureFlags: options.enforceFeatureFlags !== false,

          maximumBadgeCount: options.maximumBadgeCount,
        },
      );

      if (
        !item.valid ||
        item.hidden ||
        itemIds.has(item.id) ||
        itemPaths.has(item.path)
      ) {
        continue;
      }

      if (!showUnavailableModules && !item.available) {
        continue;
      }

      itemIds.add(item.id);

      itemPaths.add(item.path);

      items.push(
        Object.freeze({
          ...item,

          keywords: Object.freeze(
            Array.isArray(source.keywords)
              ? source.keywords
                  .filter((keyword) => typeof keyword === "string")
                  .map((keyword) => keyword.trim())
                  .filter(Boolean)
              : [],
          ),
        }),
      );
    }

    if (items.length === 0) {
      continue;
    }

    result.push(
      Object.freeze({
        ...group,

        id: groupId,

        label: groupLabel,

        items: Object.freeze(items),
      }),
    );
  }

  return Object.freeze(result);
}

/* =========================================================
 * 7. Navigation selectors
 * ======================================================= */

export function flattenSidebarNavigation(groups = EMPTY_ARRAY) {
  if (!Array.isArray(groups)) {
    return EMPTY_ARRAY;
  }

  return groups.flatMap((group) =>
    Array.isArray(group?.items) ? group.items : EMPTY_ARRAY,
  );
}

export function getAvailableSidebarItems(groups = EMPTY_ARRAY) {
  return flattenSidebarNavigation(groups).filter(
    (item) =>
      item.available === true && item.disabled !== true && item.hidden !== true,
  );
}

export function getActiveSidebarItem(
  pathname,

  groups = EMPTY_ARRAY,
) {
  const currentPath = normalizeLocationPath(pathname);

  if (!currentPath) {
    return null;
  }

  const matches = getAvailableSidebarItems(groups).filter((item) =>
    isNavigationPathActive(
      item.path,

      currentPath,

      item.exact === true,
    ),
  );

  matches.sort((first, second) => second.path.length - first.path.length);

  return matches[0] ?? null;
}

export function createSidebarSearchItems(groups = EMPTY_ARRAY) {
  return Object.freeze(
    getAvailableSidebarItems(groups).map((item) =>
      Object.freeze({
        id: item.id,

        label: item.label,

        path: item.path,

        icon: item.icon,

        iconKey: item.iconKey,

        category: item.category,

        description: item.description,

        keywords: item.keywords ?? EMPTY_ARRAY,

        available: true,
      }),
    ),
  );
}

/* =========================================================
 * 8. Sidebar preference persistence
 *
 * Preserve the existing storage key.
 * Storage failures must not prevent application rendering.
 * ======================================================= */

export function readSidebarCollapsedPreference(
  fallback = SIDEBAR_DEFAULTS.collapsed,
) {
  if (typeof window === "undefined") {
    return fallback;
  }

  try {
    const stored = window.localStorage.getItem(SIDEBAR_STORAGE_KEY);

    if (stored === "true") {
      return true;
    }

    if (stored === "false") {
      return false;
    }

    return fallback;
  } catch {
    return fallback;
  }
}

export function writeSidebarCollapsedPreference(collapsed) {
  if (typeof window === "undefined" || typeof collapsed !== "boolean") {
    return false;
  }

  try {
    window.localStorage.setItem(
      SIDEBAR_STORAGE_KEY,

      String(collapsed),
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
 * 9. Centralized layout dimensions
 * ======================================================= */

export function resolveSidebarDimensions(
  theme,

  overrides = EMPTY_OBJECT,
) {
  const layout = theme?.jewelcad?.layout ?? EMPTY_OBJECT;

  const accessibility = theme?.jewelcad?.accessibility ?? EMPTY_OBJECT;

  const icons = theme?.jewelcad?.icons ?? EMPTY_OBJECT;

  const applicationLayout = appConfig.theme?.layout ?? EMPTY_OBJECT;

  const minimumTouchTarget = Math.max(
    SIDEBAR_DEFAULTS.minimumTouchTarget,

    positiveNumber(
      overrides.minimumTouchTarget,

      positiveNumber(
        accessibility.minimumTouchTarget,

        SIDEBAR_DEFAULTS.minimumTouchTarget,
      ),
    ),
  );

  const width = Math.max(
    minimumTouchTarget,

    positiveNumber(
      overrides.width ?? overrides.expandedSidebarWidth,

      positiveNumber(
        layout.sidebarWidth ?? layout.expandedSidebarWidth,

        positiveNumber(
          applicationLayout.sidebarWidth,

          SIDEBAR_DEFAULTS.width,
        ),
      ),
    ),
  );

  const collapsedWidth = Math.min(
    width,

    Math.max(
      minimumTouchTarget,

      positiveNumber(
        overrides.collapsedWidth ?? overrides.collapsedSidebarWidth,

        positiveNumber(
          layout.collapsedSidebarWidth ?? layout.sidebarCollapsedWidth,

          positiveNumber(
            applicationLayout.sidebarCollapsedWidth,

            SIDEBAR_DEFAULTS.collapsedWidth,
          ),
        ),
      ),
    ),
  );

  return Object.freeze({
    width,

    collapsedWidth,

    expandedSidebarWidth: width,

    collapsedSidebarWidth: collapsedWidth,

    mobileWidth: positiveNumber(
      overrides.mobileWidth ?? overrides.mobileDrawerWidth,

      positiveNumber(
        layout.mobileDrawerWidth,

        SIDEBAR_DEFAULTS.mobileWidth,
      ),
    ),

    headerHeight: Math.max(
      minimumTouchTarget,

      positiveNumber(
        overrides.headerHeight,

        positiveNumber(
          layout.headerHeight,

          SIDEBAR_DEFAULTS.headerHeight,
        ),
      ),
    ),

    mobileHeaderHeight: Math.max(
      minimumTouchTarget,

      positiveNumber(
        overrides.mobileHeaderHeight,

        positiveNumber(
          layout.mobileHeaderHeight,

          SIDEBAR_DEFAULTS.mobileHeaderHeight,
        ),
      ),
    ),

    minimumTouchTarget,

    iconSize: positiveNumber(
      overrides.iconSize,

      positiveNumber(
        icons.sizes?.medium ?? icons.sizes?.md,

        SIDEBAR_DEFAULTS.iconSize,
      ),
    ),
  });
}

/* =========================================================
 * 10. Sidebar styles
 *
 * Item styles are generated by SidebarItem.jsx.
 * Legacy item style slot names remain available.
 * ======================================================= */

export function createSidebarStyles(
  theme,

  options = EMPTY_OBJECT,
) {
  const variant = normalizeSidebarVariant(options.variant);

  const mobile = variant === SIDEBAR_VARIANTS.MOBILE;

  const embedded = variant === SIDEBAR_VARIANTS.EMBEDDED;

  const collapsed = !mobile && options.collapsed === true;

  const reducedMotion =
    options.reducedMotion === true ||
    theme.jewelcad?.metadata?.reducedMotion === true;

  const dimensions = resolveSidebarDimensions(theme, options.dimensions);

  const width = collapsed ? dimensions.collapsedWidth : dimensions.width;

  const focusColor =
    theme.jewelcad?.accessibility?.focus?.color ??
    theme.jewelcad?.accessibility?.focusColor ??
    theme.palette.primary.main;

  const transition = reducedMotion
    ? "none"
    : theme.transitions.create(
        ["width", "min-width", "background-color"],

        {
          duration: theme.transitions.duration.shorter,
        },
      );

  const itemStyles = createSidebarItemStyles(
    theme,

    {
      collapsed,

      reducedMotion,

      iconSize: dimensions.iconSize,

      variant: options.itemVariant ?? "standard",
    },
  );

  return {
    root: {
      display: options.visible === false ? "none" : "flex",

      flexDirection: "column",

      flexShrink: 0,

      position: mobile || embedded ? "relative" : "sticky",

      top: mobile || embedded ? "auto" : (options.stickyOffset ?? 0),

      alignSelf: "flex-start",

      width: mobile || embedded ? "100%" : width,

      minWidth: mobile || embedded ? 0 : width,

      maxWidth: "100%",

      height:
        mobile || embedded
          ? "100%"
          : `calc(100dvh - ${options.stickyOffset ?? 0}px)`,

      minHeight: 0,

      overflow: "hidden",

      boxSizing: "border-box",

      backgroundColor: "background.paper",

      color: "text.primary",

      borderInlineEnd: mobile ? "none" : `1px solid ${theme.palette.divider}`,

      transition,

      "@media (prefers-reduced-motion: reduce)": {
        transition: "none",
      },

      "@media (forced-colors: active)": {
        borderColor: "CanvasText",
      },
    },

    brand: {
      display: "flex",

      alignItems: "center",

      justifyContent: collapsed ? "center" : "space-between",

      flexShrink: 0,

      minHeight: mobile
        ? dimensions.mobileHeaderHeight
        : dimensions.headerHeight,

      px: collapsed ? 0.5 : 1.5,

      gap: 0.5,

      borderBottom: `1px solid ${theme.palette.divider}`,
    },

    brandButton: {
      display: "flex",

      alignItems: "center",

      justifyContent: collapsed ? "center" : "flex-start",

      gap: 1,

      width: "100%",

      minWidth: 0,

      minHeight: dimensions.minimumTouchTarget,

      p: 0.5,

      border: 0,

      borderRadius: 2,

      backgroundColor: "transparent",

      color: "inherit",

      font: "inherit",

      textAlign: "start",

      cursor: "pointer",

      '&[aria-disabled="true"]': {
        cursor: "default",
      },

      "&:focus-visible": {
        outline: `2px solid ${focusColor}`,

        outlineOffset: -2,
      },
    },

    brandIcon: {
      display: "inline-flex",

      alignItems: "center",

      justifyContent: "center",

      flexShrink: 0,

      width: 38,

      height: 38,

      borderRadius: 2,

      color: "primary.main",

      backgroundColor: alpha(theme.palette.primary.main, 0.12),

      "& .MuiSvgIcon-root": {
        fontSize: 25,
      },
    },

    brandName: {
      fontSize: "0.875rem",

      fontWeight: 700,

      lineHeight: 1.4,

      color: "text.primary",
    },

    brandSubtitle: {
      fontSize: "0.6875rem",

      lineHeight: 1.4,

      color: "text.secondary",
    },

    navigation: {
      flex: "1 1 auto",

      minHeight: 0,

      overflowY: "auto",

      overflowX: "hidden",

      overscrollBehavior: "contain",

      scrollbarWidth: "thin",

      py: 1,

      "&::-webkit-scrollbar": {
        width: 5,
      },

      "&::-webkit-scrollbar-thumb": {
        borderRadius: 4,

        backgroundColor: theme.palette.divider,
      },
    },

    group: {
      mb: 1.5,

      minWidth: 0,
    },

    groupLabel: {
      display: "block",

      px: 2,

      pt: 1,

      pb: 0.5,

      color: "text.secondary",

      fontSize: "0.625rem",

      fontWeight: 700,

      letterSpacing: "0.06em",

      lineHeight: 1.6,
    },

    groupDivider: {
      mx: 1.5,

      my: 1,
    },

    itemContainer: itemStyles.root,

    item: itemStyles.button,

    itemIcon: itemStyles.icon,

    itemText: itemStyles.text,

    selectedItemText: itemStyles.selectedText,

    lockedIcon: itemStyles.disabledIndicator,

    itemBadge: itemStyles.badge,

    footer: {
      display: "flex",

      alignItems: "center",

      justifyContent: collapsed ? "center" : "space-between",

      flexShrink: 0,

      minHeight: dimensions.mobileHeaderHeight,

      px: collapsed ? 0.5 : 1.5,

      py: 0.5,

      gap: 1,

      borderTop: `1px solid ${theme.palette.divider}`,

      backgroundColor: "background.paper",

      paddingBottom: mobile
        ? "max(4px, env(safe-area-inset-bottom))"
        : undefined,
    },

    footerTitle: {
      color: "text.secondary",

      fontSize: "0.6875rem",

      fontWeight: 600,
    },

    footerVersion: {
      color: "text.secondary",

      fontSize: "0.625rem",
    },

    iconButton: {
      width: dimensions.minimumTouchTarget,

      height: dimensions.minimumTouchTarget,

      flexShrink: 0,

      color: "text.secondary",

      borderRadius: 2,

      "&:hover": {
        color: "primary.main",

        backgroundColor: "action.hover",
      },

      "&:focus-visible, &.Mui-focusVisible": {
        outline: `2px solid ${focusColor}`,

        outlineOffset: -2,
      },

      "@media (forced-colors: active)": {
        "&:focus-visible": {
          outline: "2px solid Highlight",
        },
      },
    },

    emptyState: {
      px: 2,

      py: 3,

      color: "text.secondary",

      textAlign: "center",

      fontSize: "0.75rem",
    },
  };
}

/* =========================================================
 * 11. Navigation ownership
 * ======================================================= */

export function resolveSidebarNavigationOwnership({
  variant = SIDEBAR_VARIANTS.DESKTOP,

  onNavigate,

  closeOnNavigation = true,

  navigationOwner = "auto",
} = EMPTY_OBJECT) {
  const mobile = variant === SIDEBAR_VARIANTS.MOBILE;

  const externalNavigation = typeof onNavigate === "function";

  /*
   * A supplied callback owns navigation.
   *
   * For MobileDrawer integration, it also owns automatic
   * drawer closing unless explicitly overridden.
   */

  const parentOwnsClosing =
    navigationOwner === "parent" ||
    (navigationOwner !== "sidebar" && externalNavigation);

  return Object.freeze({
    externalNavigation,

    parentOwnsClosing,

    sidebarOwnsClosing: mobile && closeOnNavigation && !parentOwnsClosing,
  });
}

/* =========================================================
 * 12. Sidebar controller
 * ======================================================= */

export function useSidebarController({
  collapsed,

  defaultCollapsed = SIDEBAR_DEFAULTS.collapsed,

  onCollapsedChange,

  onToggle,

  persistPreference = SIDEBAR_DEFAULTS.persistPreference,

  variant = SIDEBAR_VARIANTS.DESKTOP,

  reducedMotion,

  registeredPaths = SIDEBAR_DEFAULT_REGISTERED_PATHS,

  navigationGroups,

  onNavigate,

  onClose,

  closeOnNavigation = true,

  navigationOwner = "auto",
} = EMPTY_OBJECT) {
  const theme = useTheme();

  const location = useLocation();

  const navigate = useNavigate();

  const mobile = variant === SIDEBAR_VARIANTS.MOBILE;

  const controlled = typeof collapsed === "boolean";

  const mediaReducedMotion = useMediaQuery(
    "(prefers-reduced-motion: reduce)",

    {
      noSsr: true,
    },
  );

  const [internalCollapsed, setInternalCollapsed] = useState(() =>
    persistPreference && !mobile && !controlled
      ? readSidebarCollapsedPreference(defaultCollapsed)
      : defaultCollapsed,
  );

  const resolvedCollapsed = mobile
    ? false
    : controlled
      ? collapsed
      : internalCollapsed;

  const resolvedReducedMotion =
    reducedMotion === true ||
    mediaReducedMotion ||
    theme.jewelcad?.metadata?.reducedMotion === true;

  const registered = useMemo(
    () => createRegisteredPathSet(registeredPaths),

    [registeredPaths],
  );

  const ownership = useMemo(
    () =>
      resolveSidebarNavigationOwnership({
        variant,

        onNavigate,

        closeOnNavigation,

        navigationOwner,
      }),

    [variant, onNavigate, closeOnNavigation, navigationOwner],
  );

  const availablePaths = useMemo(() => {
    if (!Array.isArray(navigationGroups)) {
      return null;
    }

    return new Set(
      getAvailableSidebarItems(navigationGroups).map((item) => item.path),
    );
  }, [navigationGroups]);

  useEffect(() => {
    if (persistPreference && !controlled && !mobile) {
      writeSidebarCollapsedPreference(resolvedCollapsed);
    }
  }, [persistPreference, controlled, mobile, resolvedCollapsed]);

  const setCollapsed = useCallback(
    (nextValue) => {
      if (mobile) {
        return false;
      }

      const next =
        typeof nextValue === "function"
          ? nextValue(resolvedCollapsed)
          : nextValue;

      if (typeof next !== "boolean" || next === resolvedCollapsed) {
        return false;
      }

      if (onCollapsedChange?.(next) === false) {
        return false;
      }

      if (!controlled) {
        setInternalCollapsed(next);
      }

      return true;
    },

    [mobile, resolvedCollapsed, onCollapsedChange, controlled],
  );

  const toggleCollapsed = useCallback(() => {
    if (mobile) {
      return false;
    }

    if (typeof onToggle === "function") {
      return onToggle() !== false;
    }

    return setCollapsed(!resolvedCollapsed);
  }, [mobile, onToggle, setCollapsed, resolvedCollapsed]);

  const closeSidebar = useCallback(() => {
    if (typeof onClose !== "function") {
      return false;
    }

    return onClose() !== false;
  }, [onClose]);

  const navigateTo = useCallback(
    (path, options) => {
      const normalized = normalizeNavigationPath(path);

      if (!normalized || !isRegisteredNavigationPath(normalized, registered)) {
        return false;
      }

      if (availablePaths && !availablePaths.has(normalized)) {
        return false;
      }

      if (typeof onNavigate === "function") {
        const accepted = onNavigate(normalized, options);

        if (accepted === false) {
          return false;
        }
      } else {
        navigate(normalized, options);
      }

      /*
       * Only the designated owner closes the drawer.
       * Avoid calling MobileDrawer's close-button
       * handler after parent-managed navigation.
       */

      if (ownership.sidebarOwnsClosing) {
        closeSidebar();
      }

      return true;
    },

    [registered, availablePaths, onNavigate, navigate, ownership, closeSidebar],
  );

  return {
    pathname: normalizeLocationPath(location.pathname),

    collapsed: resolvedCollapsed,

    controlled,

    mobile,

    reducedMotion: resolvedReducedMotion,

    direction: theme.direction,

    registeredPaths: registered,

    ownership,

    setCollapsed,

    toggleCollapsed,

    navigateTo,

    closeSidebar,
  };
}

/* =========================================================
 * 13. Sidebar brand
 * ======================================================= */

export const SidebarBrand = memo(function SidebarBrand({
  collapsed = false,

  mobile = false,

  styles,

  onNavigate,

  onClose,

  dashboardAvailable = false,

  brandName,

  brandSubtitle = "Design Studio",

  reducedMotion = false,
}) {
  const application = getApplicationInfo();

  const name = normalizeText(brandName, application.name);

  const BrandIcon = resolveSidebarIcon("brand", DiamondOutlinedIcon);

  const CloseIcon = resolveSidebarIcon("close", CloseOutlinedIcon);

  const handleBrandClick = useCallback(
    (event) => {
      if (!dashboardAvailable) {
        event.preventDefault();

        return;
      }

      onNavigate?.("/dashboard");
    },

    [dashboardAvailable, onNavigate],
  );

  const brandContent = (
    <>
      <Box aria-hidden="true" sx={styles.brandIcon}>
        <BrandIcon aria-hidden="true" focusable="false" />
      </Box>

      {!collapsed && (
        <Box
          sx={{
            minWidth: 0,

            flex: "1 1 auto",
          }}
        >
          <Typography
            component="span"
            display="block"
            noWrap
            sx={styles.brandName}
          >
            {name}
          </Typography>

          {brandSubtitle && (
            <Typography
              component="span"
              display="block"
              noWrap
              sx={styles.brandSubtitle}
            >
              {brandSubtitle}
            </Typography>
          )}
        </Box>
      )}
    </>
  );

  return (
    <Box data-testid={SIDEBAR_TEST_IDS.brand} sx={styles.brand}>
      <Tooltip
        title={collapsed ? name : ""}
        enterDelay={reducedMotion ? 0 : 350}
        disableInteractive
      >
        <Box
          component="button"
          type="button"
          aria-label={dashboardAvailable ? `${name}, Dashboard` : name}
          aria-disabled={dashboardAvailable ? undefined : true}
          onClick={handleBrandClick}
          sx={styles.brandButton}
        >
          {brandContent}
        </Box>
      </Tooltip>

      {mobile && (
        <Tooltip title="Close navigation" enterDelay={reducedMotion ? 0 : 350}>
          <IconButton
            type="button"
            aria-label="Close navigation"
            data-testid={SIDEBAR_TEST_IDS.mobileClose}
            onClick={onClose}
            disableRipple={reducedMotion}
            sx={styles.iconButton}
          >
            <CloseIcon />
          </IconButton>
        </Tooltip>
      )}
    </Box>
  );
});

/* =========================================================
 * 14. Reusable SidebarItem compatibility adapter
 *
 * The actual item rendering implementation lives in
 * SidebarItem.jsx.
 * ======================================================= */

export const SidebarNavigationItem = memo(function SidebarNavigationItem({
  item,

  selected = false,

  collapsed = false,

  onNavigate,

  styles,

  reducedMotion = false,

  tooltipPlacement,

  registeredPaths,

  featureFlags,

  currentRoles,

  enforceRoles = false,

  enforceFeatureFlags = true,

  variant = "standard",

  ...itemProps
}) {
  return (
    <SidebarItemComponent
      {...itemProps}
      item={item}
      selected={selected}
      collapsed={collapsed}
      onNavigate={onNavigate}
      reducedMotion={reducedMotion}
      tooltipPlacement={tooltipPlacement}
      registeredPaths={registeredPaths}
      featureFlags={featureFlags}
      currentRoles={currentRoles}
      enforceRoles={enforceRoles}
      enforceFeatureFlags={enforceFeatureFlags}
      variant={variant}
      showUnavailableLabel={itemProps.showUnavailableLabel ?? true}
      styles={{
        itemContainer: styles?.itemContainer,

        item: styles?.item,

        itemIcon: styles?.itemIcon,

        itemText: styles?.itemText,

        selectedItemText: styles?.selectedItemText,

        lockedIcon: styles?.lockedIcon,

        itemBadge: styles?.itemBadge,
      }}
    />
  );
});

/* =========================================================
 * 15. Navigation group
 * ======================================================= */

export const SidebarNavigationGroup = memo(function SidebarNavigationGroup({
  group,

  activeItemId,

  collapsed = false,

  showGroupLabels = true,

  onNavigate,

  styles,

  reducedMotion = false,

  tooltipPlacement,

  registeredPaths,

  featureFlags,

  currentRoles,

  enforceRoles = false,

  enforceFeatureFlags = true,

  itemVariant = "standard",

  showUnavailableLabel = true,
}) {
  if (!group || !Array.isArray(group.items) || group.items.length === 0) {
    return null;
  }

  return (
    <Box
      component="section"
      aria-label={group.label}
      data-testid={SIDEBAR_TEST_IDS.group}
      data-navigation-group={group.id}
      sx={styles.group}
    >
      {collapsed ? (
        <Divider aria-hidden="true" sx={styles.groupDivider} />
      ) : (
        showGroupLabels && (
          <Typography component="h2" variant="overline" sx={styles.groupLabel}>
            {group.label}
          </Typography>
        )
      )}

      <List component="ul" disablePadding aria-label={group.label}>
        {group.items.map((item) => (
          <SidebarNavigationItem
            key={item.id}
            item={item}
            selected={item.id === activeItemId}
            collapsed={collapsed}
            onNavigate={onNavigate}
            styles={styles}
            reducedMotion={reducedMotion}
            tooltipPlacement={tooltipPlacement}
            registeredPaths={registeredPaths}
            featureFlags={featureFlags}
            currentRoles={currentRoles}
            enforceRoles={enforceRoles}
            enforceFeatureFlags={enforceFeatureFlags}
            variant={itemVariant}
            showUnavailableLabel={showUnavailableLabel}
          />
        ))}
      </List>
    </Box>
  );
});

/* =========================================================
 * 16. Empty navigation state
 * ======================================================= */

export const SidebarEmptyState = memo(function SidebarEmptyState({
  collapsed = false,

  styles,
}) {
  return (
    <Box role="status" sx={styles.emptyState}>
      {collapsed ? (
        <Tooltip title="No navigation modules available">
          <Box
            component="span"
            tabIndex={0}
            aria-label="No navigation modules available"
          >
            <CircleOutlinedIcon fontSize="small" aria-hidden="true" />
          </Box>
        </Tooltip>
      ) : (
        "No navigation modules available."
      )}
    </Box>
  );
});

/* =========================================================
 * 17. Sidebar navigation
 * ======================================================= */

export const SidebarNavigation = memo(function SidebarNavigation({
  id = SIDEBAR_IDS.navigation,

  groups = EMPTY_ARRAY,

  activeItemId,

  collapsed = false,

  showGroupLabels = true,

  onNavigate,

  styles,

  reducedMotion = false,

  tooltipPlacement,

  registeredPaths,

  featureFlags,

  currentRoles,

  enforceRoles = false,

  enforceFeatureFlags = true,

  itemVariant = "standard",

  showUnavailableLabel = true,

  ariaLabel = "Application navigation",
}) {
  return (
    <Box
      component="nav"
      id={id}
      aria-label={ariaLabel}
      data-testid={SIDEBAR_TEST_IDS.navigation}
      sx={styles.navigation}
    >
      {groups.length === 0 ? (
        <SidebarEmptyState collapsed={collapsed} styles={styles} />
      ) : (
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
            registeredPaths={registeredPaths}
            featureFlags={featureFlags}
            currentRoles={currentRoles}
            enforceRoles={enforceRoles}
            enforceFeatureFlags={enforceFeatureFlags}
            itemVariant={itemVariant}
            showUnavailableLabel={showUnavailableLabel}
          />
        ))
      )}
    </Box>
  );
});

/* =========================================================
 * 18. Sidebar footer
 *
 * This is the sidebar's internal footer.
 * The application-level Footer.jsx remains independent.
 * ======================================================= */

export const SidebarFooter = memo(function SidebarFooter({
  collapsed = false,

  mobile = false,

  showVersion = true,

  showCollapseButton = true,

  onToggle,

  styles,

  navigationId,

  direction = "ltr",

  reducedMotion = false,

  children,
}) {
  const application = getApplicationInfo();

  const rtl = direction === "rtl";

  const useRightIcon = collapsed !== rtl;

  const ToggleIcon = useRightIcon
    ? resolveSidebarIcon("expand", ChevronRightOutlinedIcon)
    : resolveSidebarIcon("collapse", ChevronLeftOutlinedIcon);

  /*
   * Physical direction must remain correct even when
   * centralized icon keys resolve to fixed arrows.
   */

  const DirectionalToggleIcon = rtl
    ? useRightIcon
      ? ChevronRightOutlinedIcon
      : ChevronLeftOutlinedIcon
    : ToggleIcon;

  const toggleLabel = collapsed ? "Expand sidebar" : "Collapse sidebar";

  const showToggle = !mobile && showCollapseButton;

  if (!showVersion && !showToggle && !children) {
    return null;
  }

  return (
    <Box data-testid={SIDEBAR_TEST_IDS.footer} sx={styles.footer}>
      {!collapsed && (
        <Stack
          spacing={0.25}
          sx={{
            minWidth: 0,

            flex: "1 1 auto",
          }}
        >
          {children}

          {showVersion && (
            <>
              <Typography component="span" noWrap sx={styles.footerTitle}>
                {application.name}
              </Typography>

              <Typography component="span" sx={styles.footerVersion}>
                v{application.version}
              </Typography>
            </>
          )}
        </Stack>
      )}

      {showToggle && (
        <Tooltip
          title={toggleLabel}
          placement={direction === "rtl" ? "left" : "right"}
          enterDelay={reducedMotion ? 0 : 350}
          disableInteractive
        >
          <IconButton
            type="button"
            aria-label={toggleLabel}
            aria-controls={navigationId}
            aria-expanded={!collapsed}
            data-testid={SIDEBAR_TEST_IDS.collapseToggle}
            onClick={onToggle}
            disableRipple={reducedMotion}
            sx={styles.iconButton}
          >
            <DirectionalToggleIcon aria-hidden="true" />
          </IconButton>
        </Tooltip>
      )}
    </Box>
  );
});

/* =========================================================
 * 19. Main Sidebar component
 * ======================================================= */

export const Sidebar = memo(function Sidebar({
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

  featureFlags,

  currentRoles,

  enforceRoles = SIDEBAR_DEFAULTS.enforceRoles,

  enforceFeatureFlags = SIDEBAR_DEFAULTS.enforceFeatureFlags,

  closeOnNavigation = SIDEBAR_DEFAULTS.closeOnNavigation,

  navigationOwner = "auto",

  reducedMotion,

  responsive = true,

  visible = true,

  dimensions,

  stickyOffset = 0,

  brandName,

  brandSubtitle = "Design Studio",

  footerContent,

  itemVariant = "standard",

  showUnavailableLabel = true,

  ariaLabel = "Application navigation",

  sx,

  navigationSx,
}) {
  const theme = useTheme();

  const resolvedVariant = normalizeSidebarVariant(variant);

  const mobile = resolvedVariant === SIDEBAR_VARIANTS.MOBILE;

  const embedded = resolvedVariant === SIDEBAR_VARIANTS.EMBEDDED;

  const breakpoint = theme.breakpoints.keys.includes(desktopBreakpoint)
    ? desktopBreakpoint
    : SIDEBAR_DEFAULTS.desktopBreakpoint;

  const isDesktop = useMediaQuery(
    theme.breakpoints.up(breakpoint),

    {
      noSsr: true,
    },
  );

  const sourceGroups = navigationGroups ?? groups ?? SIDEBAR_NAVIGATION_GROUPS;

  const resolvedFeatureFlags = useMemo(
    () => getNavigationFeatureFlags(featureFlags),

    [featureFlags],
  );

  const normalizedGroups = useMemo(
    () =>
      normalizeSidebarNavigation(
        sourceGroups,

        registeredPaths,

        showUnavailableModules,

        {
          featureFlags: resolvedFeatureFlags,

          currentRoles,

          enforceRoles,

          enforceFeatureFlags,
        },
      ),

    [
      sourceGroups,
      registeredPaths,
      showUnavailableModules,
      resolvedFeatureFlags,
      currentRoles,
      enforceRoles,
      enforceFeatureFlags,
    ],
  );

  const controller = useSidebarController({
    collapsed,

    defaultCollapsed,

    onCollapsedChange,

    onToggle,

    persistPreference,

    variant: resolvedVariant,

    reducedMotion,

    registeredPaths,

    navigationGroups: normalizedGroups,

    onNavigate,

    onClose,

    closeOnNavigation,

    navigationOwner,
  });

  const currentPath = normalizeLocationPath(pathname ?? controller.pathname);

  const activeItem = useMemo(
    () =>
      getActiveSidebarItem(
        currentPath,

        normalizedGroups,
      ),

    [currentPath, normalizedGroups],
  );

  const resolvedDimensions = useMemo(
    () =>
      resolveSidebarDimensions(
        theme,

        dimensions,
      ),

    [theme, dimensions],
  );

  const resolvedStickyOffset =
    typeof stickyOffset === "number" &&
    Number.isFinite(stickyOffset) &&
    stickyOffset >= 0
      ? stickyOffset
      : 0;

  const generatedStyles = useMemo(
    () =>
      createSidebarStyles(
        theme,

        {
          dimensions: resolvedDimensions,

          collapsed: controller.collapsed,

          variant: resolvedVariant,

          reducedMotion: controller.reducedMotion,

          stickyOffset: resolvedStickyOffset,

          itemVariant,

          visible,
        },
      ),

    [
      theme,
      resolvedDimensions,
      controller.collapsed,
      resolvedVariant,
      controller.reducedMotion,
      resolvedStickyOffset,
      itemVariant,
      visible,
    ],
  );

  const styles = useMemo(
    () => ({
      ...generatedStyles,

      navigation: mergeSidebarItemSx(
        generatedStyles.navigation,

        navigationSx,
      ),
    }),

    [generatedStyles, navigationSx],
  );

  const dashboardAvailable = getAvailableSidebarItems(normalizedGroups).some(
    (item) => item.path === "/dashboard",
  );

  const rootId = id ?? (mobile ? SIDEBAR_IDS.mobile : SIDEBAR_IDS.root);

  const navigationId = `${rootId}-menu`;

  const tooltipPlacement = theme.direction === "rtl" ? "left" : "right";

  const shouldRender =
    visible && (mobile || embedded || !responsive || isDesktop);

  if (!shouldRender) {
    return null;
  }

  return (
    <Box
      component={mobile || embedded ? "div" : "aside"}
      id={rootId}
      aria-label={mobile ? undefined : "Application sidebar"}
      data-testid={SIDEBAR_TEST_IDS.root}
      data-sidebar-version={SIDEBAR_VERSION}
      data-variant={resolvedVariant}
      data-collapsed={String(controller.collapsed)}
      data-theme={theme.palette.mode}
      data-reduced-motion={String(controller.reducedMotion)}
      data-navigation-owner={
        controller.ownership.externalNavigation ? "parent" : "sidebar"
      }
      data-close-owner={
        controller.ownership.parentOwnsClosing ? "parent" : "sidebar"
      }
      sx={mergeSidebarItemSx(
        styles.root,

        sx,
      )}
    >
      {showBrand && (
        <SidebarBrand
          collapsed={controller.collapsed}
          mobile={mobile}
          styles={styles}
          onNavigate={controller.navigateTo}
          onClose={controller.closeSidebar}
          dashboardAvailable={dashboardAvailable}
          brandName={brandName}
          brandSubtitle={brandSubtitle}
          reducedMotion={controller.reducedMotion}
        />
      )}

      <SidebarNavigation
        id={navigationId}
        groups={normalizedGroups}
        activeItemId={activeItem?.id}
        collapsed={controller.collapsed}
        showGroupLabels={showGroupLabels}
        onNavigate={controller.navigateTo}
        styles={styles}
        reducedMotion={controller.reducedMotion}
        tooltipPlacement={tooltipPlacement}
        registeredPaths={controller.registeredPaths}
        featureFlags={resolvedFeatureFlags}
        currentRoles={currentRoles}
        enforceRoles={enforceRoles}
        enforceFeatureFlags={enforceFeatureFlags}
        itemVariant={itemVariant}
        showUnavailableLabel={showUnavailableLabel}
        ariaLabel={ariaLabel}
      />

      {showFooter && (
        <SidebarFooter
          collapsed={controller.collapsed}
          mobile={mobile}
          showVersion={showVersion}
          showCollapseButton={showCollapseButton}
          onToggle={controller.toggleCollapsed}
          styles={styles}
          navigationId={navigationId}
          direction={theme.direction}
          reducedMotion={controller.reducedMotion}
        >
          {footerContent}
        </SidebarFooter>
      )}
    </Box>
  );
});

/* =========================================================
 * 20. Public Sidebar variants
 * ======================================================= */

export const DesktopSidebar = memo(function DesktopSidebar(props) {
  return <Sidebar {...props} variant={SIDEBAR_VARIANTS.DESKTOP} />;
});

export const MobileSidebar = memo(function MobileSidebar(props) {
  return (
    <Sidebar
      {...props}
      variant={SIDEBAR_VARIANTS.MOBILE}
      collapsed={false}
      persistPreference={false}
      responsive={false}
      showCollapseButton={false}
    />
  );
});

export const EmbeddedSidebar = memo(function EmbeddedSidebar(props) {
  return (
    <Sidebar
      {...props}
      variant={SIDEBAR_VARIANTS.EMBEDDED}
      responsive={false}
      persistPreference={props.persistPreference ?? false}
    />
  );
});

/* =========================================================
 * 21. Navigation validation
 * ======================================================= */

export function validateSidebarNavigation(
  groups = SIDEBAR_NAVIGATION_GROUPS,

  registeredPaths = SIDEBAR_DEFAULT_REGISTERED_PATHS,
) {
  const errors = [];

  const warnings = [];

  if (!Array.isArray(groups)) {
    return Object.freeze({
      valid: false,

      errors: Object.freeze(["Navigation groups must be an array."]),

      warnings: EMPTY_ARRAY,

      groups: EMPTY_ARRAY,
    });
  }

  const groupIds = new Set();

  const itemIds = new Set();

  const itemPaths = new Set();

  for (const group of groups) {
    if (!isObject(group)) {
      errors.push("Invalid navigation group.");

      continue;
    }

    const groupId = normalizeText(group.id);

    if (!groupId) {
      errors.push("Navigation group ID is required.");
    } else if (groupIds.has(groupId)) {
      errors.push(`Duplicate navigation group: ${groupId}`);
    }

    groupIds.add(groupId);

    if (!normalizeText(group.label ?? group.title)) {
      errors.push(`Navigation group label is required: ${groupId}`);
    }

    if (!Array.isArray(group.items)) {
      errors.push(`Invalid navigation items: ${groupId}`);

      continue;
    }

    for (const item of group.items) {
      if (!isObject(item)) {
        errors.push(`Invalid navigation item: ${groupId}`);

        continue;
      }

      const itemId = normalizeText(item.id);

      const path = normalizeNavigationPath(item.path);

      if (!itemId || !normalizeText(item.label)) {
        errors.push(`Navigation item ID and label are required: ${groupId}`);
      }

      if (itemId && itemIds.has(itemId)) {
        errors.push(`Duplicate navigation item: ${itemId}`);
      }

      itemIds.add(itemId);

      if (!path) {
        errors.push(`Invalid navigation path: ${itemId}`);

        continue;
      }

      if (itemPaths.has(path)) {
        errors.push(`Duplicate navigation path: ${path}`);
      }

      itemPaths.add(path);

      if (
        !isRegisteredNavigationPath(
          path,

          registeredPaths,
        )
      ) {
        warnings.push(`Unregistered navigation route: ${path}`);
      }
    }
  }

  const normalized = normalizeSidebarNavigation(
    groups,

    registeredPaths,

    true,
  );

  return Object.freeze({
    valid: errors.length === 0,

    errors: Object.freeze(errors),

    warnings: Object.freeze(warnings),

    groups: normalized,

    groupCount: normalized.length,

    itemCount: flattenSidebarNavigation(normalized).length,

    availableCount: getAvailableSidebarItems(normalized).length,
  });
}

/* =========================================================
 * 22. Sidebar configuration validation
 * ======================================================= */

export function validateSidebarConfiguration(options = EMPTY_OBJECT) {
  if (!isObject(options)) {
    return Object.freeze({
      valid: false,

      errors: Object.freeze(["Sidebar configuration must be an object."]),

      warnings: EMPTY_ARRAY,
    });
  }

  const errors = [];

  const warnings = [];

  if (
    options.variant !== undefined &&
    !Object.values(SIDEBAR_VARIANTS).includes(options.variant)
  ) {
    errors.push("Unsupported sidebar variant.");
  }

  if (
    options.registeredPaths !== undefined &&
    !Array.isArray(options.registeredPaths) &&
    !(options.registeredPaths instanceof Set)
  ) {
    errors.push("Registered paths must be an array or Set.");
  }

  if (
    options.navigationOwner !== undefined &&
    !["auto", "parent", "sidebar"].includes(options.navigationOwner)
  ) {
    errors.push("Invalid navigation ownership.");
  }

  const booleanProperties = [
    "collapsed",
    "defaultCollapsed",
    "persistPreference",
    "showUnavailableModules",
    "showBrand",
    "showFooter",
    "showVersion",
    "showCollapseButton",
    "showGroupLabels",
    "enforceRoles",
    "enforceFeatureFlags",
    "closeOnNavigation",
    "responsive",
    "visible",
    "reducedMotion",
  ];

  for (const property of booleanProperties) {
    if (
      options[property] !== undefined &&
      typeof options[property] !== "boolean"
    ) {
      errors.push(`${property} must be a boolean.`);
    }
  }

  const callbackProperties = [
    "onNavigate",
    "onClose",
    "onToggle",
    "onCollapsedChange",
  ];

  for (const property of callbackProperties) {
    if (
      options[property] !== undefined &&
      typeof options[property] !== "function"
    ) {
      errors.push(`${property} must be a function.`);
    }
  }

  const navigation = validateSidebarNavigation(
    options.navigationGroups ?? options.groups ?? SIDEBAR_NAVIGATION_GROUPS,

    options.registeredPaths ?? SIDEBAR_DEFAULT_REGISTERED_PATHS,
  );

  errors.push(...navigation.errors);

  warnings.push(...navigation.warnings);

  if (options.enforceRoles === true && !options.currentRoles) {
    warnings.push("Role filtering is enabled without current roles.");
  }

  if (
    options.collapsed !== undefined &&
    !options.onCollapsedChange &&
    !options.onToggle
  ) {
    warnings.push("Controlled sidebar has no collapse callback.");
  }

  if (
    options.variant === SIDEBAR_VARIANTS.MOBILE &&
    options.onNavigate &&
    options.navigationOwner !== "sidebar"
  ) {
    warnings.push("Parent navigation callback owns automatic drawer closing.");
  }

  return Object.freeze({
    valid: errors.length === 0,

    errors: Object.freeze(errors),

    warnings: Object.freeze(warnings),

    navigation,
  });
}

/* =========================================================
 * 23. Diagnostics
 * ======================================================= */

export function getSidebarDiagnostics() {
  const navigation = normalizeSidebarNavigation();

  return Object.freeze({
    version: SIDEBAR_VERSION,

    variants: SIDEBAR_VARIANTS,

    defaults: SIDEBAR_DEFAULTS,

    storageKey: SIDEBAR_STORAGE_KEY,

    navigation: Object.freeze({
      groupCount: navigation.length,

      itemCount: flattenSidebarNavigation(navigation).length,

      availableCount: getAvailableSidebarItems(navigation).length,
    }),

    iconRegistry: getSidebarIconRegistryStatus(),

    features: Object.freeze({
      centralizedNavigation: true,

      reusableSidebarItem: true,

      centralizedIconRegistry: true,

      centralizedThemeTokens: true,

      headerDependency: false,

      mobileDrawerDependency: false,

      applicationFooterDependency: false,

      appLayoutDependency: false,

      registeredRouteValidation: true,

      featureFlagIntegration: true,

      optionalRoleFiltering: true,

      serverAuthorization: false,

      activeRouteMatching: true,

      nestedRouteMatching: true,

      disabledUpcomingModules: true,

      availableOnlySearchItems: true,

      desktopVariant: true,

      mobileVariant: true,

      embeddedVariant: true,

      controlledCollapse: true,

      uncontrolledCollapse: true,

      persistentPreferences: true,

      navigationOwnership: true,

      parentManagedDrawerClosing: true,

      standaloneMobileClosing: true,

      flattenedSxComposition: true,

      responsiveSupport: true,

      lightDarkThemeSupport: true,

      rtlSupport: true,

      reducedMotionSupport: true,

      previousSourceCompatibilityVerified: false,

      runtimeVerified: false,

      browserVerified: false,

      accessibilityCertified: false,

      fullDependencyGraphVerified: false,
    }),
  });
}

/* =========================================================
 * 24. Self-checks
 * ======================================================= */

export function runSidebarSelfChecks() {
  const checks = [];

  const dashboard = {
    id: "dashboard",

    label: "Dashboard",

    path: "/dashboard",
  };

  const workspace = {
    id: "workspace",

    label: "CAD Workspace",

    path: "/workspace",

    feature: "cadWorkspace",
  };

  const sampleGroups = [
    {
      id: "overview",

      label: "Overview",

      items: [dashboard, workspace],
    },
  ];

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
    "Centralized navigation groups exist",

    () => SIDEBAR_NAVIGATION_GROUPS.length > 0,
  );

  check(
    "Default navigation includes dashboard",

    () =>
      getAvailableSidebarItems(normalizeSidebarNavigation()).some(
        (item) => item.path === "/dashboard",
      ),
  );

  check(
    "Unregistered modules remain unavailable",

    () => {
      const items = flattenSidebarNavigation(
        normalizeSidebarNavigation(sampleGroups),
      );

      return items.find((item) => item.id === "workspace")?.available === false;
    },
  );

  check(
    "Unavailable modules can be hidden",

    () =>
      flattenSidebarNavigation(
        normalizeSidebarNavigation(
          sampleGroups,

          ["/dashboard"],

          false,
        ),
      ).length === 1,
  );

  check(
    "Dashboard route is active",

    () =>
      isSidebarRouteActive(
        "/dashboard",

        "/dashboard",
      ),
  );

  check(
    "Nested dashboard route is active",

    () =>
      isSidebarRouteActive(
        "/dashboard",

        "/dashboard/recent",
      ),
  );

  check(
    "Partial route segment is not active",

    () =>
      !isSidebarRouteActive(
        "/dashboard",

        "/dashboard-old",
      ),
  );

  check(
    "Exact matching excludes nested routes",

    () =>
      !isSidebarRouteActive(
        "/dashboard",

        "/dashboard/recent",

        true,
      ),
  );

  check(
    "Unavailable item is never active",

    () =>
      getActiveSidebarItem(
        "/workspace",

        normalizeSidebarNavigation(sampleGroups),
      ) === null,
  );

  check(
    "Search includes available modules only",

    () =>
      createSidebarSearchItems(normalizeSidebarNavigation(sampleGroups)).every(
        (item) => item.path === "/dashboard",
      ),
  );

  check(
    "Feature flag cannot bypass route registration",

    () =>
      !getAvailableSidebarItems(
        normalizeSidebarNavigation(
          sampleGroups,

          ["/dashboard"],

          true,

          {
            featureFlags: {
              cadWorkspace: true,
            },
          },
        ),
      ).some((item) => item.path === "/workspace"),
  );

  check(
    "Registered disabled feature remains unavailable",

    () =>
      !getAvailableSidebarItems(
        normalizeSidebarNavigation(
          sampleGroups,

          ["/dashboard", "/workspace"],

          true,

          {
            featureFlags: {
              cadWorkspace: false,
            },
          },
        ),
      ).some((item) => item.path === "/workspace"),
  );

  check(
    "Registered enabled feature becomes available",

    () =>
      getAvailableSidebarItems(
        normalizeSidebarNavigation(
          sampleGroups,

          ["/dashboard", "/workspace"],

          true,

          {
            featureFlags: {
              cadWorkspace: true,
            },
          },
        ),
      ).some((item) => item.path === "/workspace"),
  );

  check(
    "Duplicate navigation paths are rejected",

    () =>
      !validateSidebarNavigation([
        {
          id: "duplicate",

          label: "Duplicate",

          items: [
            dashboard,

            {
              ...dashboard,

              id: "dashboard-copy",
            },
          ],
        },
      ]).valid,
  );

  check(
    "External navigation URLs are rejected",

    () =>
      !validateSidebarNavigation([
        {
          id: "external",

          label: "External",

          items: [
            {
              id: "external-link",

              label: "External",

              path: "https://example.com",
            },
          ],
        },
      ]).valid,
  );

  check(
    "Unknown variant falls back to desktop",

    () => normalizeSidebarVariant("invalid") === SIDEBAR_VARIANTS.DESKTOP,
  );

  check(
    "Icon fallback resolves",

    () => Boolean(resolveSidebarIcon("unknown-icon")),
  );

  check(
    "Standalone mobile sidebar owns closing",

    () =>
      resolveSidebarNavigationOwnership({
        variant: SIDEBAR_VARIANTS.MOBILE,
      }).sidebarOwnsClosing,
  );

  check(
    "Parent-managed mobile sidebar does not close twice",

    () =>
      !resolveSidebarNavigationOwnership({
        variant: SIDEBAR_VARIANTS.MOBILE,

        onNavigate: () => true,
      }).sidebarOwnsClosing,
  );

  check(
    "Close-on-navigation can be disabled",

    () =>
      !resolveSidebarNavigationOwnership({
        variant: SIDEBAR_VARIANTS.MOBILE,

        closeOnNavigation: false,
      }).sidebarOwnsClosing,
  );

  check(
    "Desktop navigation never closes mobile drawer",

    () =>
      !resolveSidebarNavigationOwnership({
        variant: SIDEBAR_VARIANTS.DESKTOP,
      }).sidebarOwnsClosing,
  );

  check(
    "Explicit sidebar closing ownership is supported",

    () =>
      resolveSidebarNavigationOwnership({
        variant: SIDEBAR_VARIANTS.MOBILE,

        onNavigate: () => true,

        navigationOwner: "sidebar",
      }).sidebarOwnsClosing,
  );

  check(
    "Normalized navigation is immutable",

    () => Object.isFrozen(normalizeSidebarNavigation(sampleGroups)),
  );

  check(
    "Invalid sidebar configuration is rejected",

    () =>
      !validateSidebarConfiguration({
        variant: "invalid",
      }).valid,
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
 * 25. Compatibility exports
 * ======================================================= */

export const AppSidebar = Sidebar;

export const ApplicationSidebar = Sidebar;

export const SidebarItem = SidebarNavigationItem;

export const SidebarGroup = SidebarNavigationGroup;

export const createNavigationSearchItems = createSidebarSearchItems;

export const getSidebarDimensions = resolveSidebarDimensions;

export const validateSidebar = validateSidebarConfiguration;

/* =========================================================
 * 26. Public Sidebar service
 * ======================================================= */

export const sidebarService = Object.freeze({
  version: SIDEBAR_VERSION,

  variants: SIDEBAR_VARIANTS,

  defaults: SIDEBAR_DEFAULTS,

  ids: SIDEBAR_IDS,

  testIds: SIDEBAR_TEST_IDS,

  storageKey: SIDEBAR_STORAGE_KEY,

  navigationGroups: SIDEBAR_NAVIGATION_GROUPS,

  defaultRegisteredPaths: SIDEBAR_DEFAULT_REGISTERED_PATHS,

  normalizeVariant: normalizeSidebarVariant,

  normalizeIconKey: normalizeSidebarIconKey,

  resolveIcon: resolveSidebarIcon,

  getIconRegistryStatus: getSidebarIconRegistryStatus,

  isRouteActive: isSidebarRouteActive,

  normalizeNavigation: normalizeSidebarNavigation,

  flattenNavigation: flattenSidebarNavigation,

  getAvailableItems: getAvailableSidebarItems,

  getActiveItem: getActiveSidebarItem,

  createSearchItems: createSidebarSearchItems,

  readCollapsedPreference: readSidebarCollapsedPreference,

  writeCollapsedPreference: writeSidebarCollapsedPreference,

  clearCollapsedPreference: clearSidebarCollapsedPreference,

  resolveDimensions: resolveSidebarDimensions,

  createStyles: createSidebarStyles,

  resolveNavigationOwnership: resolveSidebarNavigationOwnership,

  validateNavigation: validateSidebarNavigation,

  validateConfiguration: validateSidebarConfiguration,

  diagnostics: getSidebarDiagnostics,

  runSelfChecks: runSidebarSelfChecks,
});

export default Sidebar;

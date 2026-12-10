/**
 * JewelCAD Studio
 * File: web/src/layouts/AppLayout.jsx
 *
 * Phase 2 — Centralized Application Layout Integration
 *
 * Architecture:
 * - AppLayout owns application shell state.
 * - Header owns search, breadcrumbs and theme controls.
 * - Sidebar owns navigation presentation.
 * - SidebarItem owns individual navigation item rendering.
 * - MobileDrawer owns automatic mobile drawer closing.
 * - Footer owns service status presentation and expiration.
 * - navigationConfig.js owns navigation definitions and validation.
 *
 * No new application routes are introduced.
 * No simulated backend or CAD engine health is introduced.
 *
 * Compatibility note:
 * Known previous exports are preserved through adapters.
 * Exact compatibility requires verification against local source files.
 */

import {
  createContext,
  memo,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { Box, useMediaQuery } from "@mui/material";

import { useTheme } from "@mui/material/styles";

import { Outlet, useLocation, useNavigate } from "react-router-dom";

import Header from "../components/layout/Header.jsx";

import Sidebar, {
  SidebarFooter as SidebarFooterComponent,
  SidebarNavigationGroup as SidebarNavigationGroupComponent,
} from "../components/layout/Sidebar.jsx";

import SidebarItem from "../components/layout/SidebarItem.jsx";

import MobileDrawer from "../components/layout/MobileDrawer.jsx";

import Footer from "../components/layout/Footer.jsx";

import { appConfig } from "../config/appConfig.js";

import {
  APP_NAVIGATION_GROUPS,
  DEFAULT_REGISTERED_PATHS,
  normalizeNavigationPath,
  normalizeLocationPath,
  isNavigationPathActive,
  isRegisteredNavigationPath,
  createRegisteredPathSet,
  resolveNavigationGroups,
  resolveNavigationPageTitle,
  createNavigationConfig,
  createNavigationBreadcrumbs,
  createNavigationSearchItems,
  flattenNavigationGroups,
  getActiveNavigationItem,
  getActiveNavigationGroup,
  validateNavigationConfiguration as validateCentralNavigationConfiguration,
} from "../config/navigationConfig.js";

import { useThemeContext } from "../contexts/ThemeContext.jsx";

import * as iconRegistry from "../theme/iconRegistry.jsx";

/* =========================================================
 * 1. Public constants
 * ======================================================= */

export const APP_LAYOUT_VERSION = "3.0.0";

export const APP_LAYOUT_VARIANTS = Object.freeze({
  STANDARD: "standard",
  WORKSPACE: "workspace",
  FULL_WIDTH: "full-width",
});

export const APP_LAYOUT_THEME_MODES = Object.freeze({
  LIGHT: "light",
  DARK: "dark",
  SYSTEM: "system",
});

export const APP_LAYOUT_DEFAULTS = Object.freeze({
  variant: APP_LAYOUT_VARIANTS.STANDARD,

  expandedSidebarWidth: 260,

  collapsedSidebarWidth: 72,

  headerHeight: 64,

  mobileHeaderHeight: 56,

  mobileDrawerWidth: 300,

  minimumTouchTarget: 44,

  transitionDuration: 220,

  desktopBreakpoint: "md",

  defaultSidebarCollapsed: false,

  persistSidebarPreference: true,

  showHeader: true,

  showSidebar: true,

  showFooter: false,

  showThemeSwitcher: true,

  showUnavailableModules: true,

  showRestrictedModules: false,

  showSearch: true,

  showBreadcrumbs: true,

  showNotifications: true,

  showProfile: true,

  enforceFeatureFlags: true,

  enforceRoles: false,

  closeDrawerOnNavigation: true,

  closeDrawerOnRouteChange: true,

  closeDrawerOnDesktop: true,

  contentPadding: Object.freeze({
    xs: 2,
    sm: 3,
    lg: 4,
  }),
});

export const APP_LAYOUT_IDS = Object.freeze({
  root: "jewelcad-app-layout",

  header: "jewelcad-layout-header",

  sidebar: "jewelcad-layout-sidebar",

  mobileSidebar: "jewelcad-mobile-sidebar",

  navigation: "jewelcad-layout-navigation",

  mobileNavigation: "jewelcad-mobile-navigation",

  content: "jewelcad-layout-content",

  footer: "jewelcad-layout-footer",
});

export const APP_LAYOUT_TEST_IDS = Object.freeze({
  root: "app-layout",

  header: "app-layout-header",

  sidebar: "app-layout-sidebar",

  mobileDrawer: "app-layout-mobile-drawer",

  navigation: "app-layout-navigation",

  content: "app-layout-content",

  sidebarToggle: "app-layout-sidebar-toggle",

  mobileMenuToggle: "app-layout-mobile-menu-toggle",

  themeSwitcher: "app-layout-theme-switcher",

  footer: "app-layout-footer",
});

export const APP_LAYOUT_STORAGE_KEYS = Object.freeze({
  sidebarCollapsed: "jewelcad-studio:layout:sidebar-collapsed",
});

export const APP_LAYOUT_DEFAULT_REGISTERED_PATHS = DEFAULT_REGISTERED_PATHS;

export const APP_LAYOUT_NAVIGATION_REASONS = Object.freeze({
  HEADER: "header",

  SIDEBAR: "sidebar",

  MOBILE_DRAWER: "mobile-drawer",

  FOOTER: "footer",

  CONTEXT: "context",

  PROGRAMMATIC: "programmatic",
});

export {
  APP_NAVIGATION_GROUPS,
  DEFAULT_REGISTERED_PATHS,
  normalizeNavigationPath,
  isNavigationPathActive,
  resolveNavigationGroups,
  flattenNavigationGroups,
};

const EMPTY_OBJECT = Object.freeze({});

const EMPTY_ARRAY = Object.freeze([]);

/* =========================================================
 * 2. General utilities
 * ======================================================= */

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function positiveNumber(value, fallback) {
  return typeof value === "number" && Number.isFinite(value) && value > 0
    ? value
    : fallback;
}

function normalizeText(value, fallback = "") {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function mergeSx(...values) {
  return values
    .flat(Infinity)
    .filter(
      (value) => value !== undefined && value !== null && value !== false,
    );
}

function getApplicationName() {
  return normalizeText(
    appConfig.app?.name ?? appConfig.application?.name,
    "JewelCAD Studio",
  );
}

export function normalizeLayoutVariant(value) {
  return Object.values(APP_LAYOUT_VARIANTS).includes(value)
    ? value
    : APP_LAYOUT_DEFAULTS.variant;
}

export function normalizeLayoutThemeMode(
  value,
  fallback = APP_LAYOUT_THEME_MODES.DARK,
) {
  return Object.values(APP_LAYOUT_THEME_MODES).includes(value)
    ? value
    : fallback;
}

export function normalizeLayoutBreakpoint(value, theme) {
  const supported = theme?.breakpoints?.keys ?? ["xs", "sm", "md", "lg", "xl"];

  return supported.includes(value)
    ? value
    : APP_LAYOUT_DEFAULTS.desktopBreakpoint;
}

/* =========================================================
 * 3. Centralized navigation configuration
 * ======================================================= */

export function createAppLayoutNavigation({
  navigationGroups = APP_NAVIGATION_GROUPS,

  registeredPaths = DEFAULT_REGISTERED_PATHS,

  featureFlags,

  currentRoles,

  enforceRoles = APP_LAYOUT_DEFAULTS.enforceRoles,

  enforceFeatureFlags = APP_LAYOUT_DEFAULTS.enforceFeatureFlags,

  showUnavailableModules = APP_LAYOUT_DEFAULTS.showUnavailableModules,

  showRestrictedModules = APP_LAYOUT_DEFAULTS.showRestrictedModules,
} = EMPTY_OBJECT) {
  const registered = createRegisteredPathSet(registeredPaths);

  return createNavigationConfig({
    groups: navigationGroups,

    registeredPaths: registered,

    featureFlags,

    currentRoles,

    enforceRoles,

    enforceFeatureFlags,

    showUnavailableModules,

    showRestrictedModules,

    iconRegistry,
  });
}

export function resolvePageTitle(
  pathname,

  groups = APP_NAVIGATION_GROUPS,

  fallback = getApplicationName(),
) {
  const activeItem = getActiveNavigationItem(pathname, groups);

  return (
    activeItem?.label ??
    resolveNavigationPageTitle(pathname, groups, fallback) ??
    fallback
  );
}

export function resolveAppLayoutNavigationTarget(
  path,

  {
    navigationGroups = APP_NAVIGATION_GROUPS,

    registeredPaths = DEFAULT_REGISTERED_PATHS,

    featureFlags,

    currentRoles,

    enforceRoles = APP_LAYOUT_DEFAULTS.enforceRoles,

    enforceFeatureFlags = APP_LAYOUT_DEFAULTS.enforceFeatureFlags,
  } = EMPTY_OBJECT,
) {
  const normalizedPath = normalizeNavigationPath(path);

  if (!normalizedPath) {
    return Object.freeze({
      valid: false,

      allowed: false,

      registered: false,

      path: null,

      item: null,

      reason: "invalid-path",
    });
  }

  const registered = isRegisteredNavigationPath(
    normalizedPath,
    registeredPaths,
  );

  if (!registered) {
    return Object.freeze({
      valid: false,

      allowed: false,

      registered: false,

      path: normalizedPath,

      item: null,

      reason: "unregistered-route",
    });
  }

  const groups = resolveNavigationGroups({
    groups: navigationGroups,

    registeredPaths,

    featureFlags,

    currentRoles,

    enforceRoles,

    enforceFeatureFlags,

    showUnavailableModules: true,

    showRestrictedModules: true,

    iconRegistry,
  });

  const item =
    flattenNavigationGroups(groups).find(
      (entry) => entry.path === normalizedPath,
    ) ?? null;

  const allowed =
    item !== null &&
    item.available === true &&
    item.disabled !== true &&
    item.hidden !== true;

  return Object.freeze({
    valid: allowed,

    allowed,

    registered: true,

    path: normalizedPath,

    item,

    reason: allowed ? null : (item?.disabledReason ?? "navigation-unavailable"),
  });
}

export const DEFAULT_NAVIGATION_GROUPS = APP_NAVIGATION_GROUPS;

export const isNavigationItemActive = isNavigationPathActive;

export const readSidebarPreference = readLayoutSidebarPreference;

export const writeSidebarPreference = writeLayoutSidebarPreference;

export function normalizeNavigationGroups(
  groups = DEFAULT_NAVIGATION_GROUPS,
  registeredPaths = DEFAULT_REGISTERED_PATHS,
  showUnavailableModules = true,
) {
  return resolveNavigationGroups({
    groups,
    registeredPaths,
    enforceRoles: false,
    enforceFeatureFlags: false,
    showUnavailableModules,
    showRestrictedModules: true,
    iconRegistry,
  });
}

export function createLayoutSearchItems(groups = DEFAULT_NAVIGATION_GROUPS) {
  return createNavigationSearchItems(groups);
}

export function resolveLayoutPageTitle(
  pathname,
  navigationGroups = DEFAULT_NAVIGATION_GROUPS,
  pageTitle,
) {
  const explicitTitle = normalizeText(pageTitle);

  if (explicitTitle) {
    return explicitTitle;
  }

  const matchingItem = flattenNavigationGroups(navigationGroups)
    .filter((item) => isNavigationItemActive(pathname, item.path))
    .sort((first, second) => second.path.length - first.path.length)[0];

  if (matchingItem) {
    return matchingItem.label;
  }

  if (pathname === "/") {
    return "Dashboard";
  }

  const segment = pathname.split("/").filter(Boolean).at(-1);

  return segment
    ? segment
        .replace(/[-_]+/g, " ")
        .replace(/\b\w/g, (character) => character.toUpperCase())
    : getApplicationName();
}

/* =========================================================
 * 4. Persistent sidebar preferences
 * ======================================================= */

export function readLayoutSidebarPreference(
  fallback = APP_LAYOUT_DEFAULTS.defaultSidebarCollapsed,
) {
  if (typeof window === "undefined") {
    return fallback;
  }

  try {
    const value = window.localStorage.getItem(
      APP_LAYOUT_STORAGE_KEYS.sidebarCollapsed,
    );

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

export function writeLayoutSidebarPreference(collapsed) {
  if (typeof window === "undefined" || typeof collapsed !== "boolean") {
    return false;
  }

  try {
    window.localStorage.setItem(
      APP_LAYOUT_STORAGE_KEYS.sidebarCollapsed,
      String(collapsed),
    );

    return true;
  } catch {
    return false;
  }
}

export function clearLayoutSidebarPreference() {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    window.localStorage.removeItem(APP_LAYOUT_STORAGE_KEYS.sidebarCollapsed);

    return true;
  } catch {
    return false;
  }
}

/* =========================================================
 * 5. Controlled and uncontrolled sidebar state
 * ======================================================= */

export function useSidebarState({
  collapsed,

  sidebarCollapsed,

  defaultCollapsed = APP_LAYOUT_DEFAULTS.defaultSidebarCollapsed,

  defaultSidebarCollapsed,

  onCollapsedChange,

  onSidebarCollapsedChange,

  persistPreference = APP_LAYOUT_DEFAULTS.persistSidebarPreference,
} = EMPTY_OBJECT) {
  const controlledValue = sidebarCollapsed ?? collapsed;

  const controlled = typeof controlledValue === "boolean";

  const initialValue = defaultSidebarCollapsed ?? defaultCollapsed;

  const [internalCollapsed, setInternalCollapsed] = useState(() =>
    persistPreference
      ? readLayoutSidebarPreference(initialValue)
      : initialValue,
  );

  const resolvedCollapsed = controlled ? controlledValue : internalCollapsed;

  const collapsedRef = useRef(resolvedCollapsed);

  useEffect(() => {
    collapsedRef.current = resolvedCollapsed;
  }, [resolvedCollapsed]);

  useEffect(() => {
    if (persistPreference && !controlled) {
      writeLayoutSidebarPreference(resolvedCollapsed);
    }
  }, [controlled, persistPreference, resolvedCollapsed]);

  const setCollapsed = useCallback(
    (value) => {
      const previous = collapsedRef.current;

      const next = typeof value === "function" ? value(previous) : value;

      if (typeof next !== "boolean") {
        return false;
      }

      if (next === previous) {
        return true;
      }

      const callback = onSidebarCollapsedChange ?? onCollapsedChange;

      if (typeof callback === "function" && callback(next) === false) {
        return false;
      }

      if (!controlled) {
        collapsedRef.current = next;

        setInternalCollapsed(next);
      }

      return true;
    },
    [controlled, onSidebarCollapsedChange, onCollapsedChange],
  );

  const toggleCollapsed = useCallback(
    () => setCollapsed((previous) => !previous),
    [setCollapsed],
  );

  return {
    collapsed: resolvedCollapsed,

    sidebarCollapsed: resolvedCollapsed,

    controlled,

    setCollapsed,

    setSidebarCollapsed: setCollapsed,

    toggleCollapsed,

    toggleSidebarCollapsed: toggleCollapsed,
  };
}

/* =========================================================
 * 6. Centralized theme preference adapter
 * ======================================================= */

export function useLayoutThemePreference({
  themeMode,

  onThemeModeChange,

  onThemeChange,
} = EMPTY_OBJECT) {
  const theme = useTheme();

  const context = useThemeContext();

  const contextMode =
    context.mode ??
    context.themeMode ??
    context.preferences?.mode ??
    context.preferences?.themeMode ??
    theme.palette.mode;

  const mode = normalizeLayoutThemeMode(
    themeMode ?? contextMode,
    theme.palette.mode,
  );

  const setMode = useCallback(
    (nextMode) => {
      if (!Object.values(APP_LAYOUT_THEME_MODES).includes(nextMode)) {
        return false;
      }

      const callback = onThemeModeChange ?? onThemeChange;

      if (typeof callback === "function") {
        return callback(nextMode) !== false;
      }

      const setter = context.setMode ?? context.setThemeMode;

      if (typeof setter !== "function") {
        return false;
      }

      setter(nextMode);

      return true;
    },
    [context, onThemeModeChange, onThemeChange],
  );

  const toggleTheme = useCallback(
    () =>
      setMode(
        theme.palette.mode === "dark"
          ? APP_LAYOUT_THEME_MODES.LIGHT
          : APP_LAYOUT_THEME_MODES.DARK,
      ),
    [setMode, theme.palette.mode],
  );

  return {
    mode,

    themeMode: mode,

    resolvedMode: theme.palette.mode,

    setMode,

    setThemeMode: setMode,

    toggleTheme,

    direction: theme.direction,
  };
}

/* =========================================================
 * 7. Centralized layout dimensions
 * ======================================================= */

export function resolveLayoutDimensions(
  theme,

  overrides = EMPTY_OBJECT,
) {
  const layout = theme?.jewelcad?.layout ?? EMPTY_OBJECT;

  const accessibility = theme?.jewelcad?.accessibility ?? EMPTY_OBJECT;

  const expandedSidebarWidth = positiveNumber(
    overrides.expandedSidebarWidth ?? overrides.sidebarWidth,

    positiveNumber(
      layout.sidebarWidth,
      APP_LAYOUT_DEFAULTS.expandedSidebarWidth,
    ),
  );

  const collapsedSidebarWidth = Math.min(
    expandedSidebarWidth,

    positiveNumber(
      overrides.collapsedSidebarWidth,

      positiveNumber(
        layout.collapsedSidebarWidth ?? layout.sidebarCollapsedWidth,

        APP_LAYOUT_DEFAULTS.collapsedSidebarWidth,
      ),
    ),
  );

  return Object.freeze({
    expandedSidebarWidth,

    sidebarWidth: expandedSidebarWidth,

    collapsedSidebarWidth,

    headerHeight: positiveNumber(
      overrides.headerHeight,

      positiveNumber(layout.headerHeight, APP_LAYOUT_DEFAULTS.headerHeight),
    ),

    mobileHeaderHeight: positiveNumber(
      overrides.mobileHeaderHeight,

      positiveNumber(
        layout.mobileHeaderHeight,
        APP_LAYOUT_DEFAULTS.mobileHeaderHeight,
      ),
    ),

    mobileDrawerWidth: positiveNumber(
      overrides.mobileDrawerWidth,

      positiveNumber(
        layout.mobileDrawerWidth,
        APP_LAYOUT_DEFAULTS.mobileDrawerWidth,
      ),
    ),

    minimumTouchTarget: Math.max(
      APP_LAYOUT_DEFAULTS.minimumTouchTarget,

      positiveNumber(
        accessibility.minimumTouchTarget ?? accessibility.minTouchTarget,

        APP_LAYOUT_DEFAULTS.minimumTouchTarget,
      ),
    ),

    transitionDuration: positiveNumber(
      overrides.transitionDuration,

      positiveNumber(
        theme?.transitions?.duration?.standard,
        APP_LAYOUT_DEFAULTS.transitionDuration,
      ),
    ),

    maximumContentWidth: positiveNumber(
      overrides.maximumContentWidth,

      positiveNumber(
        layout.maximumContentWidth ?? layout.maxContentWidth,

        1600,
      ),
    ),
  });
}

/* =========================================================
 * 8. Layout visibility
 * ======================================================= */

export function resolveAppLayoutVisibility({
  variant,

  showHeader = APP_LAYOUT_DEFAULTS.showHeader,

  showSidebar = APP_LAYOUT_DEFAULTS.showSidebar,

  showFooter = APP_LAYOUT_DEFAULTS.showFooter,

  isDesktop = false,
} = EMPTY_OBJECT) {
  const normalizedVariant = normalizeLayoutVariant(variant);

  const sidebarVisible =
    showSidebar && normalizedVariant !== APP_LAYOUT_VARIANTS.FULL_WIDTH;

  return Object.freeze({
    header: Boolean(showHeader),

    sidebar: sidebarVisible,

    desktopSidebar: sidebarVisible && isDesktop,

    mobileDrawer: sidebarVisible && !isDesktop,

    footer: Boolean(showFooter),

    workspace: normalizedVariant === APP_LAYOUT_VARIANTS.WORKSPACE,

    fullWidth: normalizedVariant === APP_LAYOUT_VARIANTS.FULL_WIDTH,
  });
}

/* =========================================================
 * 9. Centralized layout styles
 * ======================================================= */

export function createAppLayoutStyles(
  theme,

  {
    variant = APP_LAYOUT_DEFAULTS.variant,

    dimensions = resolveLayoutDimensions(theme),

    sidebarCollapsed = false,

    reducedMotion = false,

    showSidebar = true,

    contentPadding = APP_LAYOUT_DEFAULTS.contentPadding,
  } = EMPTY_OBJECT,
) {
  const normalizedVariant = normalizeLayoutVariant(variant);

  const workspace = normalizedVariant === APP_LAYOUT_VARIANTS.WORKSPACE;

  const fullWidth = normalizedVariant === APP_LAYOUT_VARIANTS.FULL_WIDTH;

  const motionDisabled =
    reducedMotion ||
    theme.jewelcad?.metadata?.reducedMotion === true ||
    theme.jewelcad?.reducedMotion === true;

  const sidebarWidth = sidebarCollapsed
    ? dimensions.collapsedSidebarWidth
    : dimensions.expandedSidebarWidth;

  const transition = motionDisabled
    ? "none"
    : theme.transitions.create(["width", "flex-basis"], {
        duration: dimensions.transitionDuration,

        easing: theme.transitions.easing.easeInOut,
      });

  const focusStyle = {
    "&:focus-visible": {
      outline: `2px solid ${theme.palette.primary.main}`,

      outlineOffset: 2,
    },

    "@media (forced-colors: active)": {
      "&:focus-visible": {
        outlineColor: "Highlight",
      },
    },
  };

  return {
    root: {
      display: "flex",

      flexDirection: "column",

      position: "relative",

      width: "100%",

      minWidth: 0,

      minHeight: "100vh",

      backgroundColor: "background.default",

      color: "text.primary",

      boxSizing: "border-box",

      isolation: "isolate",

      ...(workspace
        ? {
            height: "100vh",

            overflow: "hidden",
          }
        : {}),

      "@supports (height: 100dvh)": {
        minHeight: "100dvh",

        ...(workspace
          ? {
              height: "100dvh",
            }
          : {}),
      },
    },

    header: {
      position: "relative",

      flexShrink: 0,

      width: "100%",

      minWidth: 0,

      zIndex: theme.zIndex.appBar,
    },

    toolbar: {
      minHeight: {
        xs: dimensions.mobileHeaderHeight,

        md: dimensions.headerHeight,
      },
    },

    body: {
      display: "flex",

      flexDirection: "row",

      alignItems: "stretch",

      flex: "1 1 auto",

      minWidth: 0,

      minHeight: 0,

      ...(workspace
        ? {
            overflow: "hidden",
          }
        : {}),
    },

    desktopSidebar: {
      display: showSidebar && !fullWidth ? "flex" : "none",

      flexDirection: "column",

      flex: `0 0 ${sidebarWidth}px`,

      width: sidebarWidth,

      minWidth: 0,

      minHeight: 0,

      backgroundColor: "background.paper",

      borderInlineEnd: `1px solid ${theme.palette.divider}`,

      boxSizing: "border-box",

      overflow: "hidden",

      transition,

      "@media (prefers-reduced-motion: reduce)": {
        transition: "none",
      },

      "@media (forced-colors: active)": {
        borderColor: "CanvasText",
      },
    },

    sidebarInner: {
      display: "flex",

      flexDirection: "column",

      flex: "1 1 auto",

      width: "100%",

      minWidth: 0,

      minHeight: 0,
    },

    navigation: {
      flex: "1 1 auto",

      minHeight: 0,

      overflowY: "auto",

      overflowX: "hidden",

      overscrollBehavior: "contain",
    },

    navigationGroup: {
      minWidth: 0,

      paddingBlock: 0.5,
    },

    navigationGroupLabel: {
      color: "text.secondary",

      fontSize: "0.6875rem",

      fontWeight: 700,
    },

    navigationItem: {
      minHeight: dimensions.minimumTouchTarget,
    },

    iconButton: {
      minWidth: dimensions.minimumTouchTarget,

      minHeight: dimensions.minimumTouchTarget,

      ...focusStyle,
    },

    content: {
      display: "flex",

      flexDirection: "column",

      flex: "1 1 0%",

      minWidth: 0,

      minHeight: 0,

      boxSizing: "border-box",

      backgroundColor: "background.default",

      overflowX: "hidden",

      overflowY: workspace ? "hidden" : "visible",

      "&:focus": {
        outline: "none",
      },
    },

    contentInner: {
      display: "flex",

      flexDirection: "column",

      flex: "1 1 auto",

      width: "100%",

      minWidth: 0,

      minHeight: 0,

      boxSizing: "border-box",

      marginInline: "auto",

      maxWidth:
        workspace || fullWidth ? "none" : dimensions.maximumContentWidth,

      padding: workspace ? 0 : contentPadding,

      ...(workspace
        ? {
            overflow: "hidden",
          }
        : {}),
    },

    footer: {
      width: "100%",

      minWidth: 0,

      flexShrink: 0,
    },

    skipLink: {
      position: "absolute",

      insetInlineStart: 8,

      top: 8,

      transform: "translateY(-200%)",

      zIndex: theme.zIndex.modal + 1,

      display: "inline-flex",

      alignItems: "center",

      minHeight: dimensions.minimumTouchTarget,

      paddingInline: 2,

      borderRadius: 1,

      backgroundColor: "primary.main",

      color: "primary.contrastText",

      fontWeight: 600,

      textDecoration: "none",

      "&:focus": {
        transform: "translateY(0)",

        outline: `2px solid ${theme.palette.text.primary}`,

        outlineOffset: 2,
      },
    },
  };
}

/* =========================================================
 * 10. Application layout context
 * ======================================================= */

export const AppLayoutContext = createContext(null);

AppLayoutContext.displayName = "AppLayoutContext";

export function useAppLayout() {
  const context = useContext(AppLayoutContext);

  if (context === null) {
    throw new Error("useAppLayout must be used inside AppLayout.");
  }

  return context;
}

export function useOptionalAppLayout() {
  return useContext(AppLayoutContext);
}

export function useAppLayoutContext() {
  return useAppLayout();
}

export function useAppLayoutDimensions() {
  return useAppLayout().dimensions;
}

export function useAppLayoutNavigation() {
  const { navigationGroups, registeredPaths, navigateTo, pathname, pageTitle } =
    useAppLayout();

  return {
    navigationGroups,
    registeredPaths,
    navigateTo,
    pathname,
    pageTitle,
  };
}

export function useAppLayoutSidebar() {
  const {
    sidebarCollapsed,
    mobileDrawerOpen,
    isDesktop,
    toggleSidebar,
    setSidebarCollapsed,
    openMobileDrawer,
    closeMobileDrawer,
  } = useAppLayout();

  return {
    sidebarCollapsed,
    mobileDrawerOpen,
    isDesktop,
    toggleSidebar,
    setSidebarCollapsed,
    openMobileDrawer,
    closeMobileDrawer,
  };
}

/* =========================================================
 * 11. Mobile drawer state
 *
 * AppLayout owns the open state.
 * MobileDrawer owns navigation-related close requests.
 * ======================================================= */

export function useAppLayoutDrawerState({
  open,

  defaultOpen = false,

  onOpenChange,

  onOpen,

  onClose,

  enabled = true,
} = EMPTY_OBJECT) {
  const controlled = typeof open === "boolean";

  const [internalOpen, setInternalOpen] = useState(Boolean(defaultOpen));

  const requestedOpen = controlled ? open : internalOpen;

  const resolvedOpen = enabled && requestedOpen;

  const openRef = useRef(requestedOpen);

  useEffect(() => {
    openRef.current = requestedOpen;
  }, [requestedOpen]);

  const setOpen = useCallback(
    (
      nextOpen,

      event,

      reason = "programmatic",
    ) => {
      if (typeof nextOpen !== "boolean") {
        return false;
      }

      if (nextOpen && !enabled) {
        return false;
      }

      if (openRef.current === nextOpen) {
        return true;
      }

      const callback = nextOpen ? onOpen : onClose;

      if (typeof callback === "function" && callback(event, reason) === false) {
        return false;
      }

      if (
        typeof onOpenChange === "function" &&
        onOpenChange(nextOpen, {
          event,
          reason,
        }) === false
      ) {
        return false;
      }

      if (!controlled) {
        openRef.current = nextOpen;

        setInternalOpen(nextOpen);
      }

      return true;
    },
    [controlled, enabled, onOpen, onClose, onOpenChange],
  );

  const openDrawer = useCallback(
    (
      event,

      reason = "programmatic",
    ) => setOpen(true, event, reason),
    [setOpen],
  );

  const closeDrawer = useCallback(
    (
      event,

      reason = "programmatic",
    ) => setOpen(false, event, reason),
    [setOpen],
  );

  const toggleDrawer = useCallback(
    (event) => setOpen(!openRef.current, event, "programmatic"),
    [setOpen],
  );

  useEffect(() => {
    if (!enabled && requestedOpen) {
      closeDrawer(undefined, "layoutChange");
    }
  }, [enabled, requestedOpen, closeDrawer]);

  return {
    open: resolvedOpen,

    requestedOpen,

    controlled,

    setOpen,

    openDrawer,

    closeDrawer,

    toggleDrawer,
  };
}

/* =========================================================
 * 12. Application layout controller
 * ======================================================= */

export function useAppLayoutController(options = EMPTY_OBJECT) {
  const theme = useTheme();

  const location = useLocation();

  const navigate = useNavigate();

  const {
    variant = APP_LAYOUT_DEFAULTS.variant,

    navigationGroups = APP_NAVIGATION_GROUPS,

    registeredPaths = DEFAULT_REGISTERED_PATHS,

    featureFlags,

    currentRoles,

    enforceRoles = APP_LAYOUT_DEFAULTS.enforceRoles,

    enforceFeatureFlags = APP_LAYOUT_DEFAULTS.enforceFeatureFlags,

    showUnavailableModules = APP_LAYOUT_DEFAULTS.showUnavailableModules,

    showRestrictedModules = APP_LAYOUT_DEFAULTS.showRestrictedModules,

    desktopBreakpoint = APP_LAYOUT_DEFAULTS.desktopBreakpoint,

    sidebarCollapsed,

    defaultSidebarCollapsed = APP_LAYOUT_DEFAULTS.defaultSidebarCollapsed,

    onSidebarCollapsedChange,

    persistSidebarPreference = APP_LAYOUT_DEFAULTS.persistSidebarPreference,

    mobileDrawerOpen,

    defaultMobileDrawerOpen = false,

    onMobileDrawerOpenChange,

    onMobileDrawerOpen,

    onMobileDrawerClose,

    showHeader = APP_LAYOUT_DEFAULTS.showHeader,

    showSidebar = APP_LAYOUT_DEFAULTS.showSidebar,

    showFooter = APP_LAYOUT_DEFAULTS.showFooter,

    reducedMotion,

    dimensions: dimensionOverrides,

    contentPadding = APP_LAYOUT_DEFAULTS.contentPadding,

    onNavigate,

    pageTitle,

    themeMode,

    onThemeModeChange,

    onThemeChange,
  } = options;

  const normalizedVariant = normalizeLayoutVariant(variant);

  const breakpoint = normalizeLayoutBreakpoint(desktopBreakpoint, theme);

  const isDesktop = useMediaQuery(theme.breakpoints.up(breakpoint), {
    noSsr: true,
  });

  const mediaReducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)", {
    noSsr: true,
  });

  const resolvedReducedMotion =
    reducedMotion === true ||
    mediaReducedMotion ||
    theme.jewelcad?.metadata?.reducedMotion === true ||
    theme.jewelcad?.reducedMotion === true;

  const pathname = normalizeLocationPath(location.pathname) ?? "/";

  const visibility = useMemo(
    () =>
      resolveAppLayoutVisibility({
        variant: normalizedVariant,

        showHeader,

        showSidebar,

        showFooter,

        isDesktop,
      }),
    [normalizedVariant, showHeader, showSidebar, showFooter, isDesktop],
  );

  const registered = useMemo(
    () => createRegisteredPathSet(registeredPaths),
    [registeredPaths],
  );

  const navigation = useMemo(
    () =>
      createAppLayoutNavigation({
        navigationGroups,

        registeredPaths: registered,

        featureFlags,

        currentRoles,

        enforceRoles,

        enforceFeatureFlags,

        showUnavailableModules,

        showRestrictedModules,
      }),
    [
      navigationGroups,
      registered,
      featureFlags,
      currentRoles,
      enforceRoles,
      enforceFeatureFlags,
      showUnavailableModules,
      showRestrictedModules,
    ],
  );

  const sidebar = useSidebarState({
    sidebarCollapsed,

    defaultSidebarCollapsed,

    onSidebarCollapsedChange,

    persistPreference: persistSidebarPreference,
  });

  /*
   * Desktop breakpoint closing is handled by MobileDrawer.
   * AppLayout only disables drawer state when the sidebar
   * is removed from the layout entirely.
   */

  const drawer = useAppLayoutDrawerState({
    open: mobileDrawerOpen,

    defaultOpen: defaultMobileDrawerOpen,

    onOpenChange: onMobileDrawerOpenChange,

    onOpen: onMobileDrawerOpen,

    onClose: onMobileDrawerClose,

    enabled: visibility.sidebar,
  });

  const themePreference = useLayoutThemePreference({
    themeMode,

    onThemeModeChange,

    onThemeChange,
  });

  const dimensions = useMemo(
    () => resolveLayoutDimensions(theme, dimensionOverrides),
    [theme, dimensionOverrides],
  );

  const styles = useMemo(
    () =>
      createAppLayoutStyles(theme, {
        variant: normalizedVariant,

        dimensions,

        sidebarCollapsed: sidebar.collapsed,

        reducedMotion: resolvedReducedMotion,

        showSidebar: visibility.sidebar,

        contentPadding,
      }),
    [
      theme,
      normalizedVariant,
      dimensions,
      sidebar.collapsed,
      resolvedReducedMotion,
      visibility.sidebar,
      contentPadding,
    ],
  );

  const activeItem = useMemo(
    () => getActiveNavigationItem(pathname, navigation.groups),
    [pathname, navigation.groups],
  );

  const activeGroup = useMemo(
    () => getActiveNavigationGroup(pathname, navigation.groups),
    [pathname, navigation.groups],
  );

  const resolvedPageTitle = normalizeText(
    pageTitle,

    activeItem?.label ?? getApplicationName(),
  );

  const breadcrumbs = useMemo(
    () => createNavigationBreadcrumbs(pathname, navigation.groups),
    [pathname, navigation.groups],
  );

  const searchItems = useMemo(
    () => createNavigationSearchItems(navigation.groups),
    [navigation.groups],
  );

  const navigateTo = useCallback(
    (
      path,

      navigationOptions = EMPTY_OBJECT,
    ) => {
      const target = resolveAppLayoutNavigationTarget(path, {
        navigationGroups,

        registeredPaths: registered,

        featureFlags,

        currentRoles,

        enforceRoles,

        enforceFeatureFlags,
      });

      if (!target.allowed) {
        return false;
      }

      const safeOptions = isObject(navigationOptions)
        ? navigationOptions
        : EMPTY_OBJECT;

      /*
       * External callback retains navigation ownership.
       * Returning false vetoes the request.
       *
       * Callbacks are synchronous by contract.
       */

      if (typeof onNavigate === "function") {
        return onNavigate(target.path, safeOptions) !== false;
      }

      navigate(target.path, {
        replace: safeOptions.replace === true,

        state: safeOptions.state,

        preventScrollReset: safeOptions.preventScrollReset === true,
      });

      return true;
    },
    [
      navigationGroups,
      registered,
      featureFlags,
      currentRoles,
      enforceRoles,
      enforceFeatureFlags,
      onNavigate,
      navigate,
    ],
  );

  const handleHeaderNavigate = useCallback(
    (
      path,

      navigationOptions = EMPTY_OBJECT,
    ) =>
      navigateTo(path, {
        ...navigationOptions,

        source: APP_LAYOUT_NAVIGATION_REASONS.HEADER,
      }),
    [navigateTo],
  );

  const handleSidebarNavigate = useCallback(
    (
      path,

      navigationOptions = EMPTY_OBJECT,
    ) =>
      navigateTo(path, {
        ...navigationOptions,

        source: APP_LAYOUT_NAVIGATION_REASONS.SIDEBAR,
      }),
    [navigateTo],
  );

  const handleMobileNavigate = useCallback(
    (
      path,

      navigationOptions = EMPTY_OBJECT,
    ) =>
      navigateTo(path, {
        ...navigationOptions,

        source: APP_LAYOUT_NAVIGATION_REASONS.MOBILE_DRAWER,
      }),
    [navigateTo],
  );

  /*
   * Footer's callback is a navigation guard rather than
   * a navigation owner.
   *
   * When AppLayout delegates navigation externally,
   * prevent the Footer RouterLink from navigating again.
   */

  const handleFooterNavigate = useCallback(
    (path, event) => {
      if (!isRegisteredNavigationPath(path, registered)) {
        return false;
      }

      if (typeof onNavigate !== "function") {
        return true;
      }

      onNavigate(path, {
        source: APP_LAYOUT_NAVIGATION_REASONS.FOOTER,

        event,
      });

      return false;
    },
    [registered, onNavigate],
  );

  const toggleSidebar = useCallback(
    (event) => {
      if (!visibility.sidebar) {
        return false;
      }

      if (isDesktop) {
        return sidebar.toggleCollapsed();
      }

      return drawer.toggleDrawer(event);
    },
    [
      visibility.sidebar,
      isDesktop,
      sidebar.toggleCollapsed,
      drawer.toggleDrawer,
    ],
  );

  const openMobileDrawer = useCallback(
    (event, reason) => {
      if (isDesktop || !visibility.sidebar) {
        return false;
      }

      return drawer.openDrawer(event, reason);
    },
    [isDesktop, visibility.sidebar, drawer.openDrawer],
  );

  return {
    theme,

    themePreference,

    themeMode: themePreference.mode,

    resolvedThemeMode: themePreference.resolvedMode,

    setThemeMode: themePreference.setMode,

    toggleTheme: themePreference.toggleTheme,

    location,

    pathname,

    variant: normalizedVariant,

    isDesktop,

    isMobile: !isDesktop,

    desktopBreakpoint: breakpoint,

    reducedMotion: resolvedReducedMotion,

    visibility,

    dimensions,

    styles,

    navigation,

    navigationGroups: navigation.groups,

    rawNavigationGroups: navigationGroups,

    registeredPaths: registered,

    featureFlags,

    currentRoles,

    enforceRoles,

    enforceFeatureFlags,

    showUnavailableModules,

    showRestrictedModules,

    activeItem,

    activeGroup,

    pageTitle: resolvedPageTitle,

    breadcrumbs,

    searchItems,

    sidebarCollapsed: sidebar.collapsed,

    setSidebarCollapsed: sidebar.setCollapsed,

    toggleSidebarCollapsed: sidebar.toggleCollapsed,

    mobileDrawerOpen: drawer.open,

    openMobileDrawer,

    closeMobileDrawer: drawer.closeDrawer,

    toggleMobileDrawer: drawer.toggleDrawer,

    setMobileDrawerOpen: drawer.setOpen,

    toggleSidebar,

    navigateTo,

    handleHeaderNavigate,

    handleSidebarNavigate,

    handleMobileNavigate,

    handleFooterNavigate,
  };
}

/* =========================================================
 * 13. Compatibility component adapters
 *
 * Existing public names delegate to centralized components.
 * No duplicate navigation item rendering is introduced.
 * ======================================================= */

export const AppLayoutNavigationItem = SidebarItem;

export const AppLayoutHeader = Header;

export const AppLayoutFooter = Footer;

export const AppLayoutBrand = memo(function AppLayoutBrand({
  applicationName,

  brandName,

  ...props
}) {
  return (
    <Header
      {...props}
      applicationName={applicationName ?? brandName ?? getApplicationName()}
      showBrand
      showSidebarToggle={false}
      showBreadcrumbs={false}
      showSearch={false}
      showThemeSwitcher={false}
      showNotifications={false}
      showProfile={false}
      sticky={false}
    />
  );
});

export const AppLayoutThemeSwitcher = memo(
  function AppLayoutThemeSwitcher(props) {
    return (
      <Header
        {...props}
        showBrand={false}
        showSidebarToggle={false}
        showBreadcrumbs={false}
        showSearch={false}
        showNotifications={false}
        showProfile={false}
        showThemeSwitcher
        sticky={false}
      />
    );
  },
);

export const AppLayoutNavigation = memo(function AppLayoutNavigation(props) {
  return (
    <Sidebar
      {...props}
      variant="embedded"
      responsive={false}
      persistPreference={false}
      showBrand={false}
      showFooter={false}
      showCollapseButton={false}
    />
  );
});

export const AppLayoutSidebarContent = memo(
  function AppLayoutSidebarContent(props) {
    return (
      <Sidebar
        {...props}
        variant={props.variant ?? "embedded"}
        responsive={false}
        persistPreference={false}
      />
    );
  },
);

/* =========================================================
 * 14. Desktop sidebar integration
 * ======================================================= */

export const AppLayoutDesktopSidebar = memo(function AppLayoutDesktopSidebar({
  controller,

  sidebarProps = EMPTY_OBJECT,

  sidebarSx,

  brandName,

  brandSubtitle,

  footerContent,

  ...legacyProps
}) {
  if (!controller) {
    return (
      <Sidebar
        {...legacyProps}
        {...sidebarProps}
        variant="desktop"
        sx={mergeSx(sidebarProps.sx, sidebarSx)}
      />
    );
  }

  if (!controller.visibility.desktopSidebar) {
    return null;
  }

  return (
    <Box
      data-layout-region="desktop-sidebar"
      sx={controller.styles.desktopSidebar}
    >
      <Sidebar
        {...sidebarProps}
        id={APP_LAYOUT_IDS.sidebar}
        variant="desktop"
        navigationGroups={controller.rawNavigationGroups}
        registeredPaths={controller.registeredPaths}
        featureFlags={controller.featureFlags}
        currentRoles={controller.currentRoles}
        enforceRoles={controller.enforceRoles}
        enforceFeatureFlags={controller.enforceFeatureFlags}
        showUnavailableModules={controller.showUnavailableModules}
        showRestrictedModules={controller.showRestrictedModules}
        pathname={controller.pathname}
        collapsed={controller.sidebarCollapsed}
        onCollapsedChange={controller.setSidebarCollapsed}
        onToggle={controller.toggleSidebarCollapsed}
        onNavigate={controller.handleSidebarNavigate}
        navigationOwner="parent"
        closeOnNavigation={false}
        persistPreference={false}
        responsive={false}
        visible
        reducedMotion={controller.reducedMotion}
        desktopBreakpoint={controller.desktopBreakpoint}
        dimensions={{
          width: controller.dimensions.expandedSidebarWidth,

          collapsedWidth: controller.dimensions.collapsedSidebarWidth,

          headerHeight: controller.dimensions.headerHeight,

          mobileHeaderHeight: controller.dimensions.mobileHeaderHeight,
        }}
        brandName={brandName ?? sidebarProps.brandName}
        brandSubtitle={brandSubtitle ?? sidebarProps.brandSubtitle}
        footerContent={footerContent ?? sidebarProps.footerContent}
        sx={mergeSx(
          controller.styles.sidebarInner,

          {
            width: "100%",

            height: "100%",

            borderInlineEnd: 0,
          },

          sidebarProps.sx,

          sidebarSx,
        )}
      />
    </Box>
  );
});

/* =========================================================
 * 15. Mobile drawer integration
 *
 * MobileDrawer receives original navigation definitions.
 * It owns route-change and breakpoint close requests.
 * AppLayout does not independently close on route changes.
 * ======================================================= */

export const AppLayoutMobileDrawer = memo(function AppLayoutMobileDrawer({
  controller,

  drawerProps = EMPTY_OBJECT,

  closeOnNavigation = APP_LAYOUT_DEFAULTS.closeDrawerOnNavigation,

  closeOnRouteChange = APP_LAYOUT_DEFAULTS.closeDrawerOnRouteChange,

  closeOnDesktop = APP_LAYOUT_DEFAULTS.closeDrawerOnDesktop,

  brandName,

  brandSubtitle,

  footerContent,

  ...legacyProps
}) {
  if (!controller) {
    return <MobileDrawer {...legacyProps} {...drawerProps} />;
  }

  /*
   * Keep the drawer controller mounted while the sidebar
   * is enabled, including desktop breakpoint transitions.
   */

  if (!controller.visibility.sidebar) {
    return null;
  }

  return (
    <MobileDrawer
      {...drawerProps}
      id={APP_LAYOUT_IDS.mobileSidebar}
      open={controller.mobileDrawerOpen}
      onOpen={controller.openMobileDrawer}
      onClose={controller.closeMobileDrawer}
      onNavigate={controller.handleMobileNavigate}
      navigationGroups={controller.rawNavigationGroups}
      registeredPaths={controller.registeredPaths}
      featureFlags={controller.featureFlags}
      currentRoles={controller.currentRoles}
      enforceRoles={controller.enforceRoles}
      enforceFeatureFlags={controller.enforceFeatureFlags}
      showUnavailableModules={controller.showUnavailableModules}
      showRestrictedModules={controller.showRestrictedModules}
      desktopBreakpoint={controller.desktopBreakpoint}
      width={controller.dimensions.mobileDrawerWidth}
      closeOnNavigation={closeOnNavigation}
      closeOnRouteChange={closeOnRouteChange}
      closeOnDesktop={closeOnDesktop}
      reducedMotion={controller.reducedMotion}
      brandName={brandName ?? drawerProps.brandName}
      brandSubtitle={brandSubtitle ?? drawerProps.brandSubtitle}
      footerContent={footerContent ?? drawerProps.footerContent}
    />
  );
});

/* =========================================================
 * 16. Application content
 *
 * App.jsx already owns the main landmark.
 * This component intentionally renders a div.
 * ======================================================= */

export const AppLayoutContent = memo(function AppLayoutContent({
  children,

  controller,

  styles,

  contentSx,

  contentInnerSx,

  sx,

  id = APP_LAYOUT_IDS.content,
}) {
  const resolvedStyles = styles ?? controller?.styles ?? EMPTY_OBJECT;

  return (
    <Box
      component="div"
      id={id}
      tabIndex={-1}
      data-testid={APP_LAYOUT_TEST_IDS.content}
      data-layout-region="content"
      sx={mergeSx(resolvedStyles.content, contentSx, sx)}
    >
      <Box sx={mergeSx(resolvedStyles.contentInner, contentInnerSx)}>
        {children === undefined ? <Outlet /> : children}
      </Box>
    </Box>
  );
});

/* =========================================================
 * 17. Skip navigation link
 * ======================================================= */

export const AppLayoutSkipLink = memo(function AppLayoutSkipLink({
  targetId = APP_LAYOUT_IDS.content,

  styles,

  label = "Skip to content",
}) {
  const handleClick = useCallback(
    (event) => {
      if (typeof document === "undefined") {
        return;
      }

      const target = document.getElementById(targetId);

      if (!target) {
        return;
      }

      event.preventDefault();

      target.focus({
        preventScroll: true,
      });

      target.scrollIntoView({
        block: "nearest",

        behavior: "auto",
      });
    },
    [targetId],
  );

  return (
    <Box
      component="a"
      href={`#${targetId}`}
      onClick={handleClick}
      data-testid="app-layout-skip-link"
      sx={styles.skipLink}
    >
      {label}
    </Box>
  );
});

/* =========================================================
 * 18. Layout context value
 * ======================================================= */

export function createAppLayoutContextValue(controller) {
  return {
    variant: controller.variant,

    pathname: controller.pathname,

    location: controller.location,

    pageTitle: controller.pageTitle,

    isDesktop: controller.isDesktop,

    isMobile: controller.isMobile,

    reducedMotion: controller.reducedMotion,

    visibility: controller.visibility,

    dimensions: controller.dimensions,

    sidebarCollapsed: controller.sidebarCollapsed,

    setSidebarCollapsed: controller.setSidebarCollapsed,

    toggleSidebarCollapsed: controller.toggleSidebarCollapsed,

    mobileDrawerOpen: controller.mobileDrawerOpen,

    openMobileDrawer: controller.openMobileDrawer,

    closeMobileDrawer: controller.closeMobileDrawer,

    toggleMobileDrawer: controller.toggleMobileDrawer,

    setMobileDrawerOpen: controller.setMobileDrawerOpen,

    toggleSidebar: controller.toggleSidebar,

    themeMode: controller.themeMode,

    resolvedThemeMode: controller.resolvedThemeMode,

    setThemeMode: controller.setThemeMode,

    toggleTheme: controller.toggleTheme,

    navigation: controller.navigation,

    navigationGroups: controller.navigationGroups,

    registeredPaths: controller.registeredPaths,

    activeItem: controller.activeItem,

    activeGroup: controller.activeGroup,

    breadcrumbs: controller.breadcrumbs,

    searchItems: controller.searchItems,

    navigate: controller.navigateTo,

    navigateTo: controller.navigateTo,
  };
}

/* =========================================================
 * 19. Main AppLayout component
 * ======================================================= */

export const AppLayout = memo(function AppLayout({
  id = APP_LAYOUT_IDS.root,

  children,

  variant = APP_LAYOUT_DEFAULTS.variant,

  applicationName = getApplicationName(),

  navigationGroups = APP_NAVIGATION_GROUPS,

  groups,

  registeredPaths = DEFAULT_REGISTERED_PATHS,

  featureFlags,

  currentRoles,

  enforceRoles = APP_LAYOUT_DEFAULTS.enforceRoles,

  enforceFeatureFlags = APP_LAYOUT_DEFAULTS.enforceFeatureFlags,

  showUnavailableModules = APP_LAYOUT_DEFAULTS.showUnavailableModules,

  showRestrictedModules = APP_LAYOUT_DEFAULTS.showRestrictedModules,

  pageTitle,

  sidebarCollapsed,

  defaultSidebarCollapsed = APP_LAYOUT_DEFAULTS.defaultSidebarCollapsed,

  onSidebarCollapsedChange,

  persistSidebarPreference = APP_LAYOUT_DEFAULTS.persistSidebarPreference,

  mobileDrawerOpen,

  defaultMobileDrawerOpen = false,

  onMobileDrawerOpenChange,

  onMobileDrawerOpen,

  onMobileDrawerClose,

  onNavigate,

  desktopBreakpoint = APP_LAYOUT_DEFAULTS.desktopBreakpoint,

  showHeader = APP_LAYOUT_DEFAULTS.showHeader,

  showSidebar = APP_LAYOUT_DEFAULTS.showSidebar,

  showFooter = APP_LAYOUT_DEFAULTS.showFooter,

  showThemeSwitcher = APP_LAYOUT_DEFAULTS.showThemeSwitcher,

  showSearch = APP_LAYOUT_DEFAULTS.showSearch,

  showBreadcrumbs = APP_LAYOUT_DEFAULTS.showBreadcrumbs,

  showNotifications = APP_LAYOUT_DEFAULTS.showNotifications,

  showProfile = APP_LAYOUT_DEFAULTS.showProfile,

  showSkipLink = true,

  closeDrawerOnNavigation = APP_LAYOUT_DEFAULTS.closeDrawerOnNavigation,

  closeDrawerOnRouteChange = APP_LAYOUT_DEFAULTS.closeDrawerOnRouteChange,

  closeDrawerOnDesktop = APP_LAYOUT_DEFAULTS.closeDrawerOnDesktop,

  themeMode,

  onThemeModeChange,

  onThemeChange,

  user,

  currentUser,

  notifications = EMPTY_ARRAY,

  unreadNotificationCount,

  onNotificationClick,

  onMarkNotificationRead,

  onMarkAllNotificationsRead,

  onProfileClick,

  onSettingsClick,

  onLogout,

  backendStatus,

  cadStatus,

  systemStatus,

  maximumStatusAgeMs,

  version,

  build,

  environment,

  footerLinks = EMPTY_ARRAY,

  showSystemStatus = false,

  showEnvironment = false,

  headerActions,

  footerContent,

  sidebarFooterContent,

  brandName,

  brandSubtitle,

  reducedMotion,

  dimensions,

  contentPadding = APP_LAYOUT_DEFAULTS.contentPadding,

  headerProps = EMPTY_OBJECT,

  sidebarProps = EMPTY_OBJECT,

  mobileDrawerProps = EMPTY_OBJECT,

  footerProps = EMPTY_OBJECT,

  headerSx,

  sidebarSx,

  footerSx,

  contentSx,

  contentInnerSx,

  sx,
}) {
  const rawNavigationGroups = groups ?? navigationGroups;

  const controller = useAppLayoutController({
    variant,

    navigationGroups: rawNavigationGroups,

    registeredPaths,

    featureFlags,

    currentRoles,

    enforceRoles,

    enforceFeatureFlags,

    showUnavailableModules,

    showRestrictedModules,

    pageTitle,

    sidebarCollapsed,

    defaultSidebarCollapsed,

    onSidebarCollapsedChange,

    persistSidebarPreference,

    mobileDrawerOpen,

    defaultMobileDrawerOpen,

    onMobileDrawerOpenChange,

    onMobileDrawerOpen,

    onMobileDrawerClose,

    onNavigate,

    desktopBreakpoint,

    showHeader,

    showSidebar,

    showFooter,

    themeMode,

    onThemeModeChange,

    onThemeChange,

    reducedMotion,

    dimensions,

    contentPadding,
  });

  const { styles, visibility } = controller;

  const contextValue = createAppLayoutContextValue(controller);

  const headerVariant = visibility.workspace ? "workspace" : "standard";

  const footerVariant = visibility.workspace ? "workspace" : "standard";

  return (
    <AppLayoutContext.Provider value={contextValue}>
      <Box
        id={id}
        data-testid={APP_LAYOUT_TEST_IDS.root}
        data-layout-version={APP_LAYOUT_VERSION}
        data-layout-variant={controller.variant}
        data-theme={controller.resolvedThemeMode}
        data-theme-mode={controller.themeMode}
        data-sidebar-collapsed={String(controller.sidebarCollapsed)}
        data-mobile-drawer-open={String(controller.mobileDrawerOpen)}
        data-desktop={String(controller.isDesktop)}
        data-reduced-motion={String(controller.reducedMotion)}
        dir={controller.theme.direction}
        sx={mergeSx(styles.root, sx)}
      >
        {showSkipLink && <AppLayoutSkipLink styles={styles} />}

        {visibility.header && (
          <Header
            {...headerProps}
            id={APP_LAYOUT_IDS.header}
            variant={headerProps.variant ?? headerVariant}
            applicationName={applicationName}
            pageTitle={controller.pageTitle}
            pathname={controller.pathname}
            navigationGroups={rawNavigationGroups}
            registeredPaths={controller.registeredPaths}
            featureFlags={controller.featureFlags}
            currentRoles={controller.currentRoles}
            enforceRoles={controller.enforceRoles}
            enforceFeatureFlags={controller.enforceFeatureFlags}
            showUnavailableModules={controller.showUnavailableModules}
            breadcrumbs={controller.breadcrumbs}
            searchItems={controller.searchItems}
            themeMode={controller.themeMode}
            onThemeModeChange={controller.setThemeMode}
            sidebarCollapsed={controller.sidebarCollapsed}
            mobileDrawerOpen={controller.mobileDrawerOpen}
            isDesktop={controller.isDesktop}
            desktopBreakpoint={controller.desktopBreakpoint}
            onSidebarToggle={controller.toggleSidebarCollapsed}
            onMobileMenuToggle={controller.toggleMobileDrawer}
            onOpenMobileDrawer={controller.openMobileDrawer}
            onNavigate={controller.handleHeaderNavigate}
            navigationId={APP_LAYOUT_IDS.sidebar}
            mobileNavigationId={APP_LAYOUT_IDS.mobileSidebar}
            showSidebarToggle={visibility.sidebar}
            showThemeSwitcher={showThemeSwitcher}
            showSearch={showSearch}
            showBreadcrumbs={showBreadcrumbs}
            showNotifications={showNotifications}
            showProfile={showProfile}
            notifications={notifications}
            unreadNotificationCount={unreadNotificationCount}
            user={currentUser ?? user}
            onNotificationClick={onNotificationClick}
            onMarkNotificationRead={onMarkNotificationRead}
            onMarkAllNotificationsRead={onMarkAllNotificationsRead}
            onProfileClick={onProfileClick}
            onSettingsClick={onSettingsClick}
            onLogout={onLogout}
            reducedMotion={controller.reducedMotion}
            dimensions={{
              headerHeight: controller.dimensions.headerHeight,

              mobileHeaderHeight: controller.dimensions.mobileHeaderHeight,

              minimumTouchTarget: controller.dimensions.minimumTouchTarget,
            }}
            headerActions={headerActions ?? headerProps.headerActions}
            sx={mergeSx(
              styles.header,

              headerProps.sx,

              headerSx,
            )}
          />
        )}

        <Box data-layout-region="body" sx={styles.body}>
          <AppLayoutDesktopSidebar
            controller={controller}
            sidebarProps={sidebarProps}
            sidebarSx={sidebarSx}
            brandName={brandName ?? applicationName}
            brandSubtitle={brandSubtitle}
            footerContent={sidebarFooterContent}
          />

          <AppLayoutContent
            controller={controller}
            contentSx={contentSx}
            contentInnerSx={contentInnerSx}
          >
            {children}
          </AppLayoutContent>
        </Box>

        {visibility.footer && (
          <Footer
            {...footerProps}
            id={APP_LAYOUT_IDS.footer}
            variant={footerProps.variant ?? footerVariant}
            applicationName={applicationName}
            version={version ?? footerProps.version}
            build={build ?? footerProps.build}
            environment={environment ?? footerProps.environment}
            backendStatus={backendStatus ?? footerProps.backendStatus}
            cadStatus={cadStatus ?? footerProps.cadStatus}
            systemStatus={systemStatus ?? footerProps.systemStatus}
            showSystemStatus={showSystemStatus}
            showEnvironment={showEnvironment}
            maximumStatusAgeMs={
              maximumStatusAgeMs ?? footerProps.maximumStatusAgeMs
            }
            registeredPaths={controller.registeredPaths}
            links={footerLinks}
            onNavigate={controller.handleFooterNavigate}
            reducedMotion={controller.reducedMotion}
            additionalContent={footerContent ?? footerProps.additionalContent}
            sx={mergeSx(
              styles.footer,

              footerProps.sx,

              footerSx,
            )}
          />
        )}

        <AppLayoutMobileDrawer
          controller={controller}
          drawerProps={mobileDrawerProps}
          closeOnNavigation={closeDrawerOnNavigation}
          closeOnRouteChange={closeDrawerOnRouteChange}
          closeOnDesktop={closeDrawerOnDesktop}
          brandName={brandName ?? applicationName}
          brandSubtitle={brandSubtitle}
          footerContent={sidebarFooterContent}
        />
      </Box>
    </AppLayoutContext.Provider>
  );
});

/* =========================================================
 * 20. Public layout variants
 * ======================================================= */

export const StandardAppLayout = memo(function StandardAppLayout(props) {
  return <AppLayout {...props} variant={APP_LAYOUT_VARIANTS.STANDARD} />;
});

export const WorkspaceAppLayout = memo(function WorkspaceAppLayout(props) {
  return (
    <AppLayout
      contentPadding={0}
      {...props}
      showFooter={props.showFooter ?? true}
      variant={APP_LAYOUT_VARIANTS.WORKSPACE}
    />
  );
});

export const FullWidthAppLayout = memo(function FullWidthAppLayout(props) {
  return (
    <AppLayout
      {...props}
      variant={APP_LAYOUT_VARIANTS.FULL_WIDTH}
      showSidebar={false}
    />
  );
});

/* =========================================================
 * 21. Configuration validation
 * ======================================================= */

export function validateAppLayoutConfiguration(options = EMPTY_OBJECT) {
  const errors = [];

  const warnings = [];

  if (!isObject(options)) {
    return Object.freeze({
      valid: false,

      errors: Object.freeze(["AppLayout configuration must be an object."]),

      warnings: EMPTY_ARRAY,
    });
  }

  if (
    options.variant !== undefined &&
    !Object.values(APP_LAYOUT_VARIANTS).includes(options.variant)
  ) {
    errors.push("Unsupported application layout variant.");
  }

  if (
    options.navigationGroups !== undefined &&
    !Array.isArray(options.navigationGroups)
  ) {
    errors.push("Navigation groups must be an array.");
  }

  if (
    options.registeredPaths !== undefined &&
    !Array.isArray(options.registeredPaths) &&
    !(options.registeredPaths instanceof Set)
  ) {
    errors.push("Registered paths must be an array or Set.");
  }

  if (options.featureFlags !== undefined && !isObject(options.featureFlags)) {
    errors.push("Feature flags must be an object.");
  }

  if (
    options.currentRoles !== undefined &&
    typeof options.currentRoles !== "string" &&
    !Array.isArray(options.currentRoles) &&
    !(options.currentRoles instanceof Set)
  ) {
    errors.push("Current roles must be a string, array or Set.");
  }

  if (
    options.themeMode !== undefined &&
    !Object.values(APP_LAYOUT_THEME_MODES).includes(options.themeMode)
  ) {
    errors.push("Unsupported theme mode.");
  }

  const booleanProperties = [
    "showHeader",

    "showSidebar",

    "showFooter",

    "showThemeSwitcher",

    "showUnavailableModules",

    "showRestrictedModules",

    "showSearch",

    "showBreadcrumbs",

    "showNotifications",

    "showProfile",

    "showSkipLink",

    "sidebarCollapsed",

    "defaultSidebarCollapsed",

    "persistSidebarPreference",

    "mobileDrawerOpen",

    "defaultMobileDrawerOpen",

    "enforceRoles",

    "enforceFeatureFlags",

    "closeDrawerOnNavigation",

    "closeDrawerOnRouteChange",

    "closeDrawerOnDesktop",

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

    "onSidebarCollapsedChange",

    "onMobileDrawerOpenChange",

    "onMobileDrawerOpen",

    "onMobileDrawerClose",

    "onThemeModeChange",

    "onThemeChange",
  ];

  for (const property of callbackProperties) {
    if (
      options[property] !== undefined &&
      typeof options[property] !== "function"
    ) {
      errors.push(`${property} must be a function.`);
    }
  }

  if (options.enforceRoles === true && !options.currentRoles) {
    warnings.push("Role enforcement is enabled without current roles.");
  }

  if (
    typeof options.sidebarCollapsed === "boolean" &&
    typeof options.onSidebarCollapsedChange !== "function"
  ) {
    warnings.push("Controlled sidebar state has no change callback.");
  }

  if (
    typeof options.mobileDrawerOpen === "boolean" &&
    typeof options.onMobileDrawerOpenChange !== "function" &&
    typeof options.onMobileDrawerClose !== "function"
  ) {
    warnings.push("Controlled mobile drawer state has no close callback.");
  }

  if (
    options.variant === APP_LAYOUT_VARIANTS.FULL_WIDTH &&
    options.showSidebar === true
  ) {
    warnings.push("Full-width layout always hides the sidebar.");
  }

  return Object.freeze({
    valid: errors.length === 0,

    errors: Object.freeze(errors),

    warnings: Object.freeze(warnings),
  });
}

/* =========================================================
 * 22. Diagnostics
 * ======================================================= */

export function getAppLayoutDiagnostics() {
  return Object.freeze({
    version: APP_LAYOUT_VERSION,

    variants: APP_LAYOUT_VARIANTS,

    defaults: APP_LAYOUT_DEFAULTS,

    features: Object.freeze({
      centralizedNavigation: true,

      centralizedRegisteredRoutes: true,

      centralizedNavigationGroups: true,

      featureFlagNavigation: true,

      optionalRoleFiltering: true,

      centralizedIconRegistry: true,

      centralizedTheme: true,

      headerIntegration: true,

      sidebarIntegration: true,

      sidebarItemIntegration: true,

      mobileDrawerIntegration: true,

      footerIntegration: true,

      applicationLayoutContext: true,

      controlledSidebarState: true,

      uncontrolledSidebarState: true,

      persistentSidebarPreference: true,

      controlledMobileDrawerState: true,

      uncontrolledMobileDrawerState: true,

      centralizedNavigationOwnership: true,

      delegatedDrawerClosing: true,

      nestedRouteMatching: true,

      breadcrumbs: true,

      globalSearch: true,

      themeSwitching: true,

      standardLayout: true,

      workspaceLayout: true,

      fullWidthLayout: true,

      verifiedServiceStatusPresentation: true,

      simulatedServiceHealth: false,

      automaticBackendHealthPolling: false,

      automaticCadHealthPolling: false,

      responsiveLayout: true,

      lightDarkMode: true,

      rtlConfiguration: true,

      reducedMotion: true,

      keyboardSkipLink: true,

      duplicateMainLandmark: false,

      routeIntegrationVerified: false,

      previousSourceCompatibilityVerified: false,

      runtimeVerified: false,

      browserVerified: false,

      accessibilityCertified: false,

      fullDependencyGraphVerified: false,
    }),
  });
}

/* =========================================================
 * 23. Deterministic self-checks
 * ======================================================= */

export function runAppLayoutSelfChecks() {
  const checks = [];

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

  const testGroups = [
    {
      id: "overview",

      label: "Overview",

      items: [
        {
          id: "dashboard",

          label: "Dashboard",

          path: "/dashboard",
        },
      ],
    },

    {
      id: "design",

      label: "Design",

      items: [
        {
          id: "workspace",

          label: "CAD Workspace",

          path: "/workspace",

          feature: "cadWorkspace",
        },
      ],
    },

    {
      id: "administration",

      label: "Administration",

      items: [
        {
          id: "users",

          label: "Users",

          path: "/users",

          feature: "authentication",

          allowedRoles: ["owner", "admin"],
        },
      ],
    },
  ];

  check(
    "Standard layout is the default",
    () => normalizeLayoutVariant() === APP_LAYOUT_VARIANTS.STANDARD,
  );

  check(
    "Workspace layout is supported",
    () => normalizeLayoutVariant("workspace") === APP_LAYOUT_VARIANTS.WORKSPACE,
  );

  check(
    "Full-width layout is supported",
    () =>
      normalizeLayoutVariant("full-width") === APP_LAYOUT_VARIANTS.FULL_WIDTH,
  );

  check(
    "Invalid layout variant falls back safely",
    () => normalizeLayoutVariant("invalid") === APP_LAYOUT_VARIANTS.STANDARD,
  );

  check(
    "System theme mode is supported",
    () => normalizeLayoutThemeMode("system") === APP_LAYOUT_THEME_MODES.SYSTEM,
  );

  check(
    "Invalid theme mode falls back safely",
    () => normalizeLayoutThemeMode("invalid") === APP_LAYOUT_THEME_MODES.DARK,
  );

  check(
    "Desktop layout displays desktop sidebar",
    () =>
      resolveAppLayoutVisibility({
        isDesktop: true,
      }).desktopSidebar === true,
  );

  check(
    "Mobile layout hides desktop sidebar",
    () =>
      resolveAppLayoutVisibility({
        isDesktop: false,
      }).desktopSidebar === false,
  );

  check(
    "Mobile layout enables mobile drawer",
    () =>
      resolveAppLayoutVisibility({
        isDesktop: false,
      }).mobileDrawer === true,
  );

  check(
    "Full-width layout hides desktop sidebar",
    () =>
      resolveAppLayoutVisibility({
        variant: "full-width",

        isDesktop: true,
      }).desktopSidebar === false,
  );

  check(
    "Full-width layout hides mobile drawer",
    () =>
      resolveAppLayoutVisibility({
        variant: "full-width",

        isDesktop: false,
      }).mobileDrawer === false,
  );

  check(
    "Footer remains hidden by default",
    () => resolveAppLayoutVisibility().footer === false,
  );

  check(
    "Footer can be enabled",
    () =>
      resolveAppLayoutVisibility({
        showFooter: true,
      }).footer === true,
  );

  check(
    "Registered dashboard navigation is accepted",
    () =>
      resolveAppLayoutNavigationTarget("/dashboard", {
        navigationGroups: testGroups,

        registeredPaths: ["/dashboard"],
      }).allowed === true,
  );

  check(
    "Unregistered workspace navigation is rejected",
    () =>
      resolveAppLayoutNavigationTarget("/workspace", {
        navigationGroups: testGroups,

        registeredPaths: ["/dashboard"],

        featureFlags: {
          cadWorkspace: true,
        },
      }).allowed === false,
  );

  check(
    "Disabled workspace feature is rejected",
    () =>
      resolveAppLayoutNavigationTarget("/workspace", {
        navigationGroups: testGroups,

        registeredPaths: ["/workspace"],

        featureFlags: {
          cadWorkspace: false,
        },
      }).allowed === false,
  );

  check(
    "Enabled registered workspace is accepted",
    () =>
      resolveAppLayoutNavigationTarget("/workspace", {
        navigationGroups: testGroups,

        registeredPaths: ["/workspace"],

        featureFlags: {
          cadWorkspace: true,
        },
      }).allowed === true,
  );

  check(
    "External navigation URL is rejected",
    () =>
      resolveAppLayoutNavigationTarget("https://example.com").allowed === false,
  );

  check(
    "Protocol-relative URL is rejected",
    () => resolveAppLayoutNavigationTarget("//example.com").allowed === false,
  );

  check(
    "Nested navigation matching is supported",
    () => isNavigationPathActive("/workspace", "/workspace/project-1") === true,
  );

  check(
    "Unrelated route prefix is rejected",
    () => isNavigationPathActive("/workspace", "/workspace-other") === false,
  );

  check(
    "Admin role can access registered users module",
    () =>
      resolveAppLayoutNavigationTarget("/users", {
        navigationGroups: testGroups,

        registeredPaths: ["/users"],

        featureFlags: {
          authentication: true,
        },

        currentRoles: ["admin"],

        enforceRoles: true,
      }).allowed === true,
  );

  check(
    "Viewer role cannot access restricted users module",
    () =>
      resolveAppLayoutNavigationTarget("/users", {
        navigationGroups: testGroups,

        registeredPaths: ["/users"],

        featureFlags: {
          authentication: true,
        },

        currentRoles: ["viewer"],

        enforceRoles: true,
      }).allowed === false,
  );

  check(
    "Default configuration is valid",
    () => validateAppLayoutConfiguration().valid === true,
  );

  check(
    "Invalid configuration is rejected",
    () =>
      validateAppLayoutConfiguration({
        variant: "invalid",
      }).valid === false,
  );

  check(
    "Invalid navigation callback is rejected",
    () =>
      validateAppLayoutConfiguration({
        onNavigate: true,
      }).valid === false,
  );

  check(
    "Controlled sidebar without callback produces warning",
    () =>
      validateAppLayoutConfiguration({
        sidebarCollapsed: true,
      }).warnings.length > 0,
  );

  check(
    "Full-width sidebar conflict produces warning",
    () =>
      validateAppLayoutConfiguration({
        variant: "full-width",

        showSidebar: true,
      }).warnings.length > 0,
  );

  check("Layout visibility result is immutable", () =>
    Object.isFrozen(resolveAppLayoutVisibility()),
  );

  check("Navigation target result is immutable", () =>
    Object.isFrozen(resolveAppLayoutNavigationTarget("/dashboard")),
  );

  const passedCount = checks.filter((entry) => entry.passed).length;

  return Object.freeze({
    passed: passedCount === checks.length,

    total: checks.length,

    passedCount,

    failedCount: checks.length - passedCount,

    checks: Object.freeze(checks),
  });
}

/* =========================================================
 * 24. Compatibility exports
 * ======================================================= */

export function validateNavigationConfiguration(options = EMPTY_OBJECT) {
  const {
    navigationGroups = APP_NAVIGATION_GROUPS,
    registeredPaths = DEFAULT_REGISTERED_PATHS,
    ...validationOptions
  } = options;

  return validateCentralNavigationConfiguration({
    ...validationOptions,
    groups: validationOptions.groups ?? navigationGroups,
    registeredPaths,
  });
}

export const AppLayoutNavigationGroup = SidebarNavigationGroupComponent;

export const AppLayoutSidebarFooter = SidebarFooterComponent;

export const AppLayoutSidebar = Sidebar;

export const AppSidebar = Sidebar;

export const AppMobileDrawer = MobileDrawer;

export const AppNavigation = AppLayoutNavigation;

export const AppNavigationItem = AppLayoutNavigationItem;

export const AppNavigationGroup = AppLayoutNavigationGroup;

export const AppContent = AppLayoutContent;

export const AppFooter = AppLayoutFooter;

export const createLayoutStyles = createAppLayoutStyles;

export const getLayoutDiagnostics = getAppLayoutDiagnostics;

export const ApplicationLayout = AppLayout;

export const MainLayout = AppLayout;

export const DashboardLayout = StandardAppLayout;

export const CadWorkspaceLayout = WorkspaceAppLayout;

export const useApplicationLayout = useAppLayout;

export const useOptionalApplicationLayout = useOptionalAppLayout;

export const getLayoutDimensions = resolveLayoutDimensions;

export const validateAppLayout = validateAppLayoutConfiguration;

/* =========================================================
 * 25. Public layout service
 * ======================================================= */

export const appLayoutService = Object.freeze({
  version: APP_LAYOUT_VERSION,

  variants: APP_LAYOUT_VARIANTS,

  defaults: APP_LAYOUT_DEFAULTS,

  ids: APP_LAYOUT_IDS,

  testIds: APP_LAYOUT_TEST_IDS,

  themeModes: APP_LAYOUT_THEME_MODES,

  storageKeys: APP_LAYOUT_STORAGE_KEYS,

  navigationReasons: APP_LAYOUT_NAVIGATION_REASONS,

  navigationGroups: APP_NAVIGATION_GROUPS,

  registeredPaths: DEFAULT_REGISTERED_PATHS,

  normalizeVariant: normalizeLayoutVariant,

  normalizeThemeMode: normalizeLayoutThemeMode,

  normalizeBreakpoint: normalizeLayoutBreakpoint,

  normalizeNavigationPath,

  normalizeNavigationGroups,

  isNavigationPathActive,

  isNavigationItemActive,

  resolveNavigationGroups,

  flattenNavigationGroups,

  resolvePageTitle,

  createSearchItems: createLayoutSearchItems,

  createNavigation: createAppLayoutNavigation,

  resolveNavigationTarget: resolveAppLayoutNavigationTarget,

  resolveDimensions: resolveLayoutDimensions,

  resolveVisibility: resolveAppLayoutVisibility,

  createStyles: createAppLayoutStyles,

  readSidebarPreference: readLayoutSidebarPreference,

  writeSidebarPreference: writeLayoutSidebarPreference,

  clearSidebarPreference: clearLayoutSidebarPreference,

  createContextValue: createAppLayoutContextValue,

  validateConfiguration: validateAppLayoutConfiguration,

  validateNavigation: validateNavigationConfiguration,

  validate: validateAppLayoutConfiguration,

  diagnostics: getAppLayoutDiagnostics,

  runSelfChecks: runAppLayoutSelfChecks,
});

export default AppLayout;

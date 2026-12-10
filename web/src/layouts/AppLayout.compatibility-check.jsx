/**
 * JewelCAD Studio
 * File: web/src/layouts/AppLayout.jsx
 *
 * Phase 2 — Application Layout and Header Integration
 *
 * Integration:
 * - Uses the reusable Header.jsx component.
 * - Removes the duplicate internal header implementation.
 * - Preserves controlled and uncontrolled sidebar behavior.
 * - Preserves React Router Outlet integration.
 * - Uses existing Material UI and ThemeContext providers.
 * - Restricts navigation to registered application routes.
 * - Does not introduce backend or authentication logic.
 *
 * Verification limitation:
 * The previous complete AppLayout.jsx source was unavailable.
 * Known public exports and props are retained, but exact legacy
 * export and behavior compatibility must be verified locally.
 * Verification commands have not been executed.
 */

import {
  createContext,
  memo,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Box,
  Chip,
  Divider,
  Drawer,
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

import { Outlet, useLocation, useNavigate } from "react-router-dom";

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

import CloseOutlinedIcon from "@mui/icons-material/CloseOutlined";

import ChevronLeftOutlinedIcon from "@mui/icons-material/ChevronLeftOutlined";

import ChevronRightOutlinedIcon from "@mui/icons-material/ChevronRightOutlined";

import LockOutlinedIcon from "@mui/icons-material/LockOutlined";

import appConfig from "../config/appConfig.js";

import Header, {
  HEADER_THEME_MODES,
  HeaderThemeSwitcher,
  normalizeHeaderPath,
  createRegisteredPathSet,
  isRegisteredHeaderPath,
} from "../components/layout/Header.jsx";

/* =========================================================
 * 1. Layout constants
 * ======================================================= */

export const APP_LAYOUT_VERSION = "2.1.0";

export const APP_LAYOUT_VARIANTS = Object.freeze({
  DEFAULT: "default",

  WORKSPACE: "workspace",

  FULL_WIDTH: "full-width",
});

export const APP_LAYOUT_IDS = Object.freeze({
  root: "jewelcad-app-layout",

  header: "jewelcad-layout-header",

  sidebar: "jewelcad-layout-navigation",

  mobileDrawer: "jewelcad-mobile-sidebar",

  main: "jewelcad-layout-main",

  content: "jewelcad-layout-content",

  footer: "jewelcad-layout-footer",
});

export const APP_LAYOUT_TEST_IDS = Object.freeze({
  root: "app-layout",

  header: "app-layout-header",

  sidebar: "app-layout-sidebar",

  mobileDrawer: "app-layout-mobile-drawer",

  navigation: "app-layout-navigation",

  main: "app-layout-main",

  content: "app-layout-content",

  footer: "app-layout-footer",

  sidebarToggle: "app-layout-sidebar-toggle",

  mobileMenuToggle: "app-layout-mobile-menu-toggle",

  themeSwitcher: "app-layout-theme-switcher",
});

export const APP_LAYOUT_DEFAULTS = Object.freeze({
  sidebarWidth: 260,

  collapsedSidebarWidth: 72,

  mobileDrawerWidth: 280,

  headerHeight: 64,

  mobileHeaderHeight: 56,

  footerHeight: 32,

  maximumContentWidth: 1600,

  desktopBreakpoint: "md",

  defaultSidebarCollapsed: false,

  showHeader: true,

  showSidebar: true,

  showFooter: true,

  showThemeSwitcher: true,

  showUnavailableModules: true,

  minimumTouchTarget: 44,
});

export const DEFAULT_REGISTERED_PATHS = Object.freeze(["/dashboard"]);

const EMPTY_ARRAY = Object.freeze([]);

const EMPTY_OBJECT = Object.freeze({});

const SIDEBAR_STORAGE_KEY = "jewelcad-studio:layout:sidebar-collapsed";

/* =========================================================
 * 2. Navigation configuration
 * ======================================================= */

function createNavigationGroup(group) {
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

export const DEFAULT_NAVIGATION_GROUPS = Object.freeze([
  createNavigationGroup({
    id: "overview",

    label: "Overview",

    items: [
      {
        id: "dashboard",

        label: "Dashboard",

        path: "/dashboard",

        icon: DashboardOutlinedIcon,

        description: "Application overview",

        keywords: ["home", "overview"],
      },

      {
        id: "projects",

        label: "Projects",

        path: "/projects",

        icon: FolderOutlinedIcon,

        description: "Manage jewellery projects",

        keywords: ["design", "files"],
      },
    ],
  }),

  createNavigationGroup({
    id: "design-studio",

    label: "Design Studio",

    items: [
      {
        id: "workspace",

        label: "CAD Workspace",

        path: "/workspace",

        icon: ArchitectureOutlinedIcon,

        description: "3D jewellery modelling",

        keywords: ["cad", "geometry", "3d"],
      },

      {
        id: "ring-designer",

        label: "Ring Designer",

        path: "/ring-designer",

        icon: AutoAwesomeOutlinedIcon,

        description: "Parametric ring modelling",

        keywords: ["ring", "shank"],
      },

      {
        id: "gemstones",

        label: "Gemstone Library",

        path: "/gemstones",

        icon: DiamondOutlinedIcon,

        description: "Gemstone catalogue",

        keywords: ["diamond", "stone"],
      },

      {
        id: "settings-builder",

        label: "Stone Settings",

        path: "/stone-settings",

        icon: AutoAwesomeOutlinedIcon,

        description: "Jewellery stone settings",

        keywords: ["prong", "bezel", "pave"],
      },

      {
        id: "jewellery-library",

        label: "Jewellery Library",

        path: "/jewellery-library",

        icon: CategoryOutlinedIcon,

        description: "Reusable jewellery designs",

        keywords: ["earrings", "pendants", "bracelets"],
      },
    ],
  }),

  createNavigationGroup({
    id: "manufacturing",

    label: "Manufacturing",

    items: [
      {
        id: "measurements",

        label: "Measurements",

        path: "/measurements",

        icon: StraightenOutlinedIcon,

        description: "CAD measurements and validation",
      },

      {
        id: "calculators",

        label: "Weight & Cost",

        path: "/calculators",

        icon: CalculateOutlinedIcon,

        description: "Jewellery weight and cost calculations",
      },

      {
        id: "import-export",

        label: "Import / Export",

        path: "/import-export",

        icon: FileDownloadOutlinedIcon,

        description: "CAD file exchange",
      },
    ],
  }),

  createNavigationGroup({
    id: "administration",

    label: "Administration",

    items: [
      {
        id: "users",

        label: "Users",

        path: "/users",

        icon: PeopleOutlineOutlinedIcon,

        description: "Application user management",
      },

      {
        id: "settings",

        label: "Settings",

        path: "/settings",

        icon: SettingsOutlinedIcon,

        description: "Application preferences",
      },
    ],
  }),
]);

/* =========================================================
 * 3. Utility functions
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

export function normalizeLayoutVariant(variant) {
  return Object.values(APP_LAYOUT_VARIANTS).includes(variant)
    ? variant
    : APP_LAYOUT_VARIANTS.DEFAULT;
}

export function isNavigationItemActive(pathname, itemPath) {
  const current = normalizeHeaderPath(pathname);

  const target = normalizeHeaderPath(itemPath);

  if (!current || !target) {
    return false;
  }

  if (target === "/") {
    return current === "/";
  }

  return current === target || current.startsWith(`${target}/`);
}

export function readSidebarPreference(fallback = false) {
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

export function writeSidebarPreference(value) {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(Boolean(value)));

    return true;
  } catch {
    return false;
  }
}

/* =========================================================
 * 4. Navigation normalization
 * ======================================================= */

export function normalizeNavigationGroups(
  groups = DEFAULT_NAVIGATION_GROUPS,

  registeredPaths = DEFAULT_REGISTERED_PATHS,

  showUnavailableModules = true,
) {
  const registered = createRegisteredPathSet(registeredPaths);

  const usedGroupIds = new Set();

  const usedItemIds = new Set();

  const usedPaths = new Set();

  return asArray(groups).flatMap((group) => {
    if (!group || typeof group !== "object") {
      return [];
    }

    const groupId = normalizeText(group.id);

    const groupLabel = normalizeText(group.label);

    if (!groupId || !groupLabel || usedGroupIds.has(groupId)) {
      return [];
    }

    usedGroupIds.add(groupId);

    const items = asArray(group.items).flatMap((item) => {
      if (!item || typeof item !== "object" || item.hidden === true) {
        return [];
      }

      const id = normalizeText(item.id);

      const label = normalizeText(item.label);

      const path = normalizeHeaderPath(item.path);

      if (
        !id ||
        !label ||
        !path ||
        usedItemIds.has(id) ||
        usedPaths.has(path)
      ) {
        return [];
      }

      usedItemIds.add(id);

      usedPaths.add(path);

      const available =
        registered.has(path) &&
        item.available !== false &&
        item.disabled !== true;

      if (!available && !showUnavailableModules) {
        return [];
      }

      return [
        Object.freeze({
          ...item,

          id,

          label,

          path,

          available,

          disabled: !available,

          icon: item.icon ?? CategoryOutlinedIcon,

          description: normalizeText(item.description),

          keywords: Object.freeze(
            asArray(item.keywords).filter(
              (keyword) => typeof keyword === "string",
            ),
          ),

          category: groupLabel,
        }),
      ];
    });

    if (!items.length) {
      return [];
    }

    return [
      Object.freeze({
        id: groupId,

        label: groupLabel,

        items: Object.freeze(items),
      }),
    ];
  });
}

export function flattenNavigationGroups(groups) {
  return asArray(groups).flatMap((group) => asArray(group.items));
}

export function createLayoutSearchItems(groups) {
  return flattenNavigationGroups(groups)
    .filter((item) => item.available === true && item.disabled !== true)
    .map((item) => ({
      id: item.id,

      label: item.label,

      path: item.path,

      description: item.description,

      category: item.category,

      keywords: item.keywords,

      icon: item.icon,

      available: true,
    }));
}

export function resolveLayoutPageTitle(pathname, navigationGroups, pageTitle) {
  const explicitTitle = normalizeText(pageTitle);

  if (explicitTitle) {
    return explicitTitle;
  }

  const items = flattenNavigationGroups(navigationGroups);

  const matchingItems = items
    .filter((item) => isNavigationItemActive(pathname, item.path))
    .sort((first, second) => second.path.length - first.path.length);

  if (matchingItems.length) {
    return matchingItems[0].label;
  }

  if (pathname === "/") {
    return "Dashboard";
  }

  const segment = pathname.split("/").filter(Boolean).at(-1);

  return segment
    ? segment
        .replace(/[-_]+/g, " ")
        .replace(/\b\w/g, (character) => character.toUpperCase())
    : "JewelCAD Studio";
}

/* =========================================================
 * 5. Centralized theme dimensions
 * ======================================================= */

export function resolveLayoutDimensions(theme) {
  const layout = theme.jewelcad?.layout ?? EMPTY_OBJECT;

  const config = appConfig.theme?.layout ?? EMPTY_OBJECT;

  const accessibility = theme.jewelcad?.accessibility ?? EMPTY_OBJECT;

  const sidebarWidth = positiveNumber(
    layout.sidebarWidth ?? config.sidebarWidth,

    APP_LAYOUT_DEFAULTS.sidebarWidth,
  );

  const collapsedSidebarWidth = Math.min(
    sidebarWidth,

    positiveNumber(
      layout.sidebarCollapsedWidth ??
        layout.collapsedSidebarWidth ??
        config.sidebarCollapsedWidth,

      APP_LAYOUT_DEFAULTS.collapsedSidebarWidth,
    ),
  );

  return Object.freeze({
    sidebarWidth,

    collapsedSidebarWidth,

    mobileDrawerWidth: positiveNumber(
      layout.mobileDrawerWidth,

      APP_LAYOUT_DEFAULTS.mobileDrawerWidth,
    ),

    headerHeight: positiveNumber(
      layout.headerHeight ?? config.headerHeight,

      APP_LAYOUT_DEFAULTS.headerHeight,
    ),

    mobileHeaderHeight: positiveNumber(
      layout.mobileHeaderHeight ?? config.mobileHeaderHeight,

      APP_LAYOUT_DEFAULTS.mobileHeaderHeight,
    ),

    footerHeight: positiveNumber(
      layout.footerHeight ?? config.footerHeight,

      APP_LAYOUT_DEFAULTS.footerHeight,
    ),

    maximumContentWidth: positiveNumber(
      layout.contentMaxWidth ?? layout.maximumContentWidth,

      APP_LAYOUT_DEFAULTS.maximumContentWidth,
    ),

    minimumTouchTarget: Math.max(
      APP_LAYOUT_DEFAULTS.minimumTouchTarget,

      positiveNumber(
        accessibility.minimumTouchTarget,

        APP_LAYOUT_DEFAULTS.minimumTouchTarget,
      ),
    ),
  });
}

/* =========================================================
 * 6. Responsive application styles
 * ======================================================= */

export function createAppLayoutStyles(
  theme,
  {
    dimensions = resolveLayoutDimensions(theme),

    sidebarCollapsed = false,

    isDesktop = true,

    showSidebar = true,

    reducedMotion = false,

    variant = APP_LAYOUT_VARIANTS.DEFAULT,

    contentPadding,
  } = {},
) {
  const workspace = variant === APP_LAYOUT_VARIANTS.WORKSPACE;

  const fullWidth = variant === APP_LAYOUT_VARIANTS.FULL_WIDTH;

  const highContrast = theme.jewelcad?.metadata?.highContrast === true;

  const sidebarWidth = sidebarCollapsed
    ? dimensions.collapsedSidebarWidth
    : dimensions.sidebarWidth;

  const transition = reducedMotion
    ? "none"
    : theme.transitions.create(["width", "background-color"], {
        duration: theme.transitions.duration.shorter,
      });

  const focusColor =
    theme.jewelcad?.accessibility?.focus?.color ?? theme.palette.primary.main;

  const focusStyle = {
    outline: `2px solid ${focusColor}`,

    outlineOffset: "-3px",
  };

  const motionStyle = {
    "@media (prefers-reduced-motion: reduce)": {
      transition: "none",

      animation: "none",
    },
  };

  return {
    root: {
      display: "flex",

      width: "100%",

      minWidth: 0,

      minHeight: "100dvh",

      height: workspace ? "100dvh" : "auto",

      overflow: workspace ? "hidden" : "clip",

      color: "text.primary",

      backgroundColor: "background.default",

      isolation: "isolate",
    },

    sidebar: {
      position: "sticky",

      top: 0,

      display: isDesktop && showSidebar ? "flex" : "none",

      flexDirection: "column",

      flexShrink: 0,

      width: sidebarWidth,

      height: "100dvh",

      minWidth: 0,

      overflow: "hidden",

      backgroundColor: "background.paper",

      borderRight: "1px solid",

      borderColor: "divider",

      transition,

      ...motionStyle,
    },

    shell: {
      display: "flex",

      flexDirection: "column",

      flex: "1 1 auto",

      minWidth: 0,

      minHeight: 0,

      width: 0,
    },

    header: {
      flexShrink: 0,
    },

    main: {
      display: "flex",

      flexDirection: "column",

      flex: "1 1 auto",

      minWidth: 0,

      minHeight: 0,

      overflow: workspace ? "hidden" : "visible",

      "&:focus": {
        outline: "none",
      },
    },

    content: {
      display: "flex",

      flexDirection: "column",

      flex: "1 1 auto",

      width: "100%",

      minWidth: 0,

      minHeight: 0,

      maxWidth:
        workspace || fullWidth ? "none" : dimensions.maximumContentWidth,

      mx: "auto",

      p:
        contentPadding ??
        (workspace
          ? 0
          : {
              xs: 2,

              sm: 3,

              lg: 4,
            }),

      overflow: workspace ? "hidden" : "visible",
    },

    sidebarBrand: {
      display: "flex",

      alignItems: "center",

      justifyContent: sidebarCollapsed ? "center" : "space-between",

      gap: 1,

      minHeight: dimensions.headerHeight,

      flexShrink: 0,

      px: sidebarCollapsed ? 1 : 2,

      borderBottom: "1px solid",

      borderColor: "divider",
    },

    brandLogo: {
      display: "flex",

      alignItems: "center",

      justifyContent: "center",

      width: 40,

      height: 40,

      flexShrink: 0,

      borderRadius: 2,

      backgroundColor: alpha(theme.palette.primary.main, 0.12),

      color: "primary.main",

      border: "1px solid",

      borderColor: alpha(theme.palette.primary.main, 0.24),
    },

    brandName: {
      fontWeight: 750,

      fontSize: "0.875rem",

      letterSpacing: "-0.025em",

      lineHeight: 1.4,
    },

    navigation: {
      flex: "1 1 auto",

      minHeight: 0,

      overflowY: "auto",

      overflowX: "hidden",

      py: 1.5,

      px: sidebarCollapsed ? 1 : 1.25,

      scrollbarWidth: "thin",

      scrollbarColor: `${theme.palette.divider} transparent`,
    },

    navigationGroup: {
      mb: 2,
    },

    navigationGroupTitle: {
      display: "block",

      px: 1.25,

      mb: 0.75,

      color: "text.secondary",

      fontSize: "0.625rem",

      fontWeight: 700,

      letterSpacing: "0.075em",

      textTransform: "uppercase",
    },

    navigationItem: {
      minHeight: dimensions.minimumTouchTarget,

      minWidth: 0,

      width: "100%",

      mb: 0.5,

      px: sidebarCollapsed ? 0.75 : 1.25,

      py: 0.75,

      justifyContent: sidebarCollapsed ? "center" : "flex-start",

      gap: sidebarCollapsed ? 0 : 1,

      borderRadius: 1.5,

      border: "1px solid transparent",

      color: "text.secondary",

      transition: reducedMotion
        ? "none"
        : theme.transitions.create(["color", "background-color"]),

      "&:hover": {
        color: "text.primary",

        backgroundColor: "action.hover",
      },

      "&.Mui-selected": {
        color: "primary.main",

        backgroundColor: alpha(
          theme.palette.primary.main,
          theme.palette.mode === "dark" ? 0.16 : 0.09,
        ),

        borderColor: alpha(theme.palette.primary.main, 0.24),
      },

      "&.Mui-selected:hover": {
        backgroundColor: alpha(theme.palette.primary.main, 0.2),
      },

      "&.Mui-disabled": {
        opacity: 0.48,
      },

      "&.Mui-focusVisible, &:focus-visible": focusStyle,

      "@media (forced-colors: active)": {
        "&.Mui-selected": {
          borderColor: "Highlight",

          color: "Highlight",
        },
      },

      ...motionStyle,
    },

    navigationIcon: {
      minWidth: sidebarCollapsed ? 0 : 28,

      justifyContent: "center",

      flexShrink: 0,

      color: "inherit",
    },

    navigationLabel: {
      fontSize: "0.8125rem",

      fontWeight: 500,

      overflow: "hidden",

      textOverflow: "ellipsis",

      whiteSpace: "nowrap",
    },

    sidebarFooter: {
      display: "flex",

      alignItems: "center",

      justifyContent: sidebarCollapsed ? "center" : "space-between",

      flexShrink: 0,

      gap: 1,

      p: 1.25,

      borderTop: "1px solid",

      borderColor: "divider",
    },

    iconButton: {
      minWidth: dimensions.minimumTouchTarget,

      minHeight: dimensions.minimumTouchTarget,

      borderRadius: 1.5,

      "&.Mui-focusVisible, &:focus-visible": focusStyle,

      ...motionStyle,
    },

    mobileDrawer: {
      width: dimensions.mobileDrawerWidth,

      maxWidth: "calc(100vw - 24px)",

      height: "100dvh",

      display: "flex",

      flexDirection: "column",

      overflow: "hidden",

      backgroundImage: "none",

      backgroundColor: "background.paper",

      boxShadow: highContrast ? "none" : theme.shadows[16],
    },

    footer: {
      display: "flex",

      alignItems: "center",

      justifyContent: "space-between",

      flexWrap: "wrap",

      flexShrink: 0,

      gap: 1,

      minHeight: dimensions.footerHeight,

      px: {
        xs: 2,

        sm: 3,
      },

      py: 0.75,

      borderTop: "1px solid",

      borderColor: "divider",

      backgroundColor: "background.paper",

      color: "text.secondary",
    },

    skipLink: {
      position: "fixed",

      top: 8,

      left: 8,

      zIndex: theme.zIndex.tooltip + 1,

      px: 2,

      py: 1,

      borderRadius: 1,

      color: "primary.contrastText",

      backgroundColor: "primary.main",

      textDecoration: "none",

      transform: "translateY(-200%)",

      "&:focus": {
        transform: "translateY(0)",

        outline: `2px solid ${focusColor}`,

        outlineOffset: 2,
      },
    },
  };
}

/* =========================================================
 * 7. Application layout context
 * ======================================================= */

export const AppLayoutContext = createContext(null);

export function useAppLayout() {
  const context = useContext(AppLayoutContext);

  if (!context) {
    throw new Error("useAppLayout must be used inside AppLayout.");
  }

  return context;
}

export function useAppLayoutContext() {
  return useAppLayout();
}

export function useOptionalAppLayout() {
  return useContext(AppLayoutContext);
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
 * 8. Layout state controller
 * ======================================================= */

export function useAppLayoutController({
  sidebarCollapsed: controlledSidebarCollapsed,

  defaultSidebarCollapsed = APP_LAYOUT_DEFAULTS.defaultSidebarCollapsed,

  onSidebarCollapsedChange,

  desktopBreakpoint = APP_LAYOUT_DEFAULTS.desktopBreakpoint,

  showSidebar = true,

  registeredPaths = DEFAULT_REGISTERED_PATHS,

  onNavigate,
} = {}) {
  const theme = useTheme();

  const navigate = useNavigate();

  const location = useLocation();

  const validBreakpoint = theme.breakpoints.keys.includes(desktopBreakpoint)
    ? desktopBreakpoint
    : APP_LAYOUT_DEFAULTS.desktopBreakpoint;

  const isDesktop = useMediaQuery(
    theme.breakpoints.up(validBreakpoint),

    {
      noSsr: true,
    },
  );

  const prefersReducedMotion = useMediaQuery(
    "(prefers-reduced-motion: reduce)",

    {
      noSsr: true,
    },
  );

  const reducedMotion =
    prefersReducedMotion || theme.jewelcad?.metadata?.reducedMotion === true;

  const controlled = typeof controlledSidebarCollapsed === "boolean";

  const [internalSidebarCollapsed, setInternalSidebarCollapsed] = useState(() =>
    readSidebarPreference(defaultSidebarCollapsed),
  );

  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const sidebarCollapsed = controlled
    ? controlledSidebarCollapsed
    : internalSidebarCollapsed;

  const registered = useMemo(
    () => createRegisteredPathSet(registeredPaths),

    [registeredPaths],
  );

  const setSidebarCollapsed = useCallback(
    (value) => {
      const nextValue =
        typeof value === "function"
          ? Boolean(value(sidebarCollapsed))
          : Boolean(value);

      if (nextValue === sidebarCollapsed) {
        return;
      }

      if (!controlled) {
        setInternalSidebarCollapsed(nextValue);
      }

      onSidebarCollapsedChange?.(nextValue);
    },

    [controlled, sidebarCollapsed, onSidebarCollapsedChange],
  );

  useEffect(() => {
    if (!controlled) {
      writeSidebarPreference(sidebarCollapsed);
    }
  }, [controlled, sidebarCollapsed]);

  const openMobileDrawer = useCallback(() => {
    if (!isDesktop && showSidebar) {
      setMobileDrawerOpen(true);
    }
  }, [isDesktop, showSidebar]);

  const closeMobileDrawer = useCallback(() => {
    setMobileDrawerOpen(false);
  }, []);

  const toggleSidebar = useCallback(() => {
    if (!showSidebar) {
      return;
    }

    if (isDesktop) {
      setSidebarCollapsed((previous) => !previous);

      return;
    }

    setMobileDrawerOpen((previous) => !previous);
  }, [isDesktop, showSidebar, setSidebarCollapsed]);

  useEffect(() => {
    if (isDesktop || !showSidebar) {
      closeMobileDrawer();
    }
  }, [isDesktop, showSidebar, closeMobileDrawer]);

  useEffect(() => {
    closeMobileDrawer();
  }, [location.key, closeMobileDrawer]);

  const navigateTo = useCallback(
    (path, options) => {
      if (!isRegisteredHeaderPath(path, registered)) {
        return false;
      }

      const normalized = normalizeHeaderPath(path);

      closeMobileDrawer();

      if (typeof onNavigate === "function") {
        onNavigate(normalized, options);

        return true;
      }

      navigate(normalized, options);

      return true;
    },

    [registered, navigate, onNavigate, closeMobileDrawer],
  );

  return {
    pathname: location.pathname,

    location,

    isDesktop,

    reducedMotion,

    sidebarCollapsed,

    mobileDrawerOpen: !isDesktop && showSidebar && mobileDrawerOpen,

    setSidebarCollapsed,

    openMobileDrawer,

    closeMobileDrawer,

    toggleSidebar,

    navigateTo,
  };
}

/* =========================================================
 * 9. Skip navigation link
 * ======================================================= */

export function AppLayoutSkipLink({ styles }) {
  const handleClick = (event) => {
    const target = document.getElementById(APP_LAYOUT_IDS.main);

    if (target) {
      event.preventDefault();

      target.focus();

      target.scrollIntoView({
        block: "start",

        behavior: "auto",
      });
    }
  };

  return (
    <Box
      component="a"
      href={`#${APP_LAYOUT_IDS.main}`}
      onClick={handleClick}
      sx={styles.skipLink}
    >
      Skip to main content
    </Box>
  );
}

/* =========================================================
 * 10. Sidebar branding
 * ======================================================= */

export const AppLayoutBrand = memo(function AppLayoutBrand({
  collapsed = false,

  styles,

  onNavigate,

  mobile = false,

  onClose,
}) {
  const applicationName = appConfig.app?.name ?? "JewelCAD Studio";

  const shortName = appConfig.app?.shortName ?? "JewelCAD";

  return (
    <Box
      sx={[
        styles.sidebarBrand,

        mobile
          ? {
              justifyContent: "space-between",

              px: 2,
            }
          : {},
      ]}
    >
      <Box
        component="button"
        type="button"
        onClick={() => onNavigate?.("/dashboard")}
        aria-label={`${applicationName} dashboard`}
        disabled={typeof onNavigate !== "function"}
        sx={{
          display: "flex",

          alignItems: "center",

          gap: 1.25,

          minWidth: 0,

          p: 0,

          border: 0,

          background: "transparent",

          color: "inherit",

          font: "inherit",

          cursor: typeof onNavigate === "function" ? "pointer" : "default",

          textAlign: "left",

          "&:focus-visible": {
            outline: "2px solid",

            outlineColor: "primary.main",

            outlineOffset: 3,

            borderRadius: 1,
          },
        }}
      >
        <Box sx={styles.brandLogo}>
          <DiamondOutlinedIcon />
        </Box>

        {!collapsed && (
          <Box sx={{ minWidth: 0 }}>
            <Typography component="div" noWrap sx={styles.brandName}>
              {shortName}
            </Typography>

            <Typography
              component="div"
              variant="caption"
              color="text.secondary"
              noWrap
              sx={{
                fontSize: "0.625rem",

                letterSpacing: "0.08em",

                textTransform: "uppercase",
              }}
            >
              Design Studio
            </Typography>
          </Box>
        )}
      </Box>

      {mobile && (
        <Tooltip title="Close navigation">
          <IconButton
            aria-label="Close navigation"
            onClick={onClose}
            sx={styles.iconButton}
          >
            <CloseOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
    </Box>
  );
});

/* =========================================================
 * 11. Navigation item
 * ======================================================= */

export const AppLayoutNavigationItem = memo(function AppLayoutNavigationItem({
  item,

  pathname,

  collapsed = false,

  onNavigate,

  styles,
}) {
  const ItemIcon = item.icon ?? CategoryOutlinedIcon;

  const selected =
    item.available === true && isNavigationItemActive(pathname, item.path);

  const unavailable = item.disabled === true || item.available !== true;

  const tooltip = unavailable
    ? `${item.label} — Coming soon`
    : collapsed
      ? item.label
      : "";

  return (
    <ListItem
      disablePadding
      sx={{
        display: "block",
      }}
    >
      <Tooltip title={tooltip} placement="right" disableInteractive>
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
            selected={selected}
            aria-label={unavailable ? `${item.label}, unavailable` : item.label}
            aria-current={selected ? "page" : undefined}
            onClick={() => {
              if (!unavailable) {
                onNavigate?.(item.path);
              }
            }}
            data-navigation-id={item.id}
            data-navigation-path={item.path}
            data-available={String(!unavailable)}
            sx={styles.navigationItem}
          >
            <ListItemIcon sx={styles.navigationIcon}>
              <ItemIcon fontSize="small" aria-hidden="true" />
            </ListItemIcon>

            {!collapsed && (
              <>
                <ListItemText
                  primary={item.label}
                  sx={{
                    minWidth: 0,

                    my: 0,
                  }}
                  slotProps={{
                    primary: {
                      sx: {
                        ...styles.navigationLabel,

                        fontWeight: selected ? 650 : 500,
                      },
                    },
                  }}
                />

                {unavailable && (
                  <LockOutlinedIcon
                    aria-hidden="true"
                    sx={{
                      fontSize: 13,

                      flexShrink: 0,
                    }}
                  />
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
 * 12. Navigation group
 * ======================================================= */

export const AppLayoutNavigationGroup = memo(function AppLayoutNavigationGroup({
  group,

  pathname,

  collapsed = false,

  onNavigate,

  styles,
}) {
  return (
    <Box
      component="section"
      aria-label={group.label}
      sx={styles.navigationGroup}
    >
      {collapsed ? (
        <Divider
          sx={{
            mx: 0.75,

            mb: 1,
          }}
        />
      ) : (
        <Typography
          component="div"
          variant="overline"
          sx={styles.navigationGroupTitle}
        >
          {group.label}
        </Typography>
      )}

      <List disablePadding>
        {group.items.map((item) => (
          <AppLayoutNavigationItem
            key={item.id}
            item={item}
            pathname={pathname}
            collapsed={collapsed}
            onNavigate={onNavigate}
            styles={styles}
          />
        ))}
      </List>
    </Box>
  );
});

/* =========================================================
 * 13. Shared navigation
 * ======================================================= */

export const AppLayoutNavigation = memo(function AppLayoutNavigation({
  groups = EMPTY_ARRAY,

  pathname,

  collapsed = false,

  onNavigate,

  styles,

  mobile = false,
}) {
  return (
    <Box
      component="nav"
      aria-label={
        mobile ? "Mobile application navigation" : "Application navigation"
      }
      data-testid={APP_LAYOUT_TEST_IDS.navigation}
      sx={styles.navigation}
    >
      {groups.map((group) => (
        <AppLayoutNavigationGroup
          key={group.id}
          group={group}
          pathname={pathname}
          collapsed={collapsed}
          onNavigate={onNavigate}
          styles={styles}
        />
      ))}
    </Box>
  );
});

/* =========================================================
 * 14. Sidebar footer
 * ======================================================= */

export const AppLayoutSidebarFooter = memo(function AppLayoutSidebarFooter({
  collapsed = false,

  onToggle,

  styles,
}) {
  const version = appConfig.app?.version ?? "0.1.0";

  return (
    <Box sx={styles.sidebarFooter}>
      {!collapsed && (
        <Box sx={{ minWidth: 0 }}>
          <Typography
            variant="caption"
            color="text.secondary"
            noWrap
            sx={{
              display: "block",

              fontSize: "0.6875rem",
            }}
          >
            JewelCAD Studio
          </Typography>

          <Typography
            variant="caption"
            color="text.secondary"
            sx={{
              display: "block",

              fontSize: "0.625rem",
            }}
          >
            Version {version}
          </Typography>
        </Box>
      )}

      <Tooltip title={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
        <IconButton
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
          aria-controls={APP_LAYOUT_IDS.sidebar}
          onClick={onToggle}
          sx={styles.iconButton}
        >
          {collapsed ? (
            <ChevronRightOutlinedIcon fontSize="small" />
          ) : (
            <ChevronLeftOutlinedIcon fontSize="small" />
          )}
        </IconButton>
      </Tooltip>
    </Box>
  );
});

/* =========================================================
 * 15. Desktop sidebar
 * ======================================================= */

export const AppLayoutSidebar = memo(function AppLayoutSidebar({
  navigationGroups,

  pathname,

  collapsed = false,

  onNavigate,

  onToggle,

  styles,
}) {
  return (
    <Box
      component="aside"
      id={APP_LAYOUT_IDS.sidebar}
      aria-label="Application sidebar"
      data-testid={APP_LAYOUT_TEST_IDS.sidebar}
      data-collapsed={String(collapsed)}
      sx={styles.sidebar}
    >
      <AppLayoutBrand
        collapsed={collapsed}
        onNavigate={onNavigate}
        styles={styles}
      />

      <AppLayoutNavigation
        groups={navigationGroups}
        pathname={pathname}
        collapsed={collapsed}
        onNavigate={onNavigate}
        styles={styles}
      />

      <AppLayoutSidebarFooter
        collapsed={collapsed}
        onToggle={onToggle}
        styles={styles}
      />
    </Box>
  );
});

/* =========================================================
 * 16. Mobile navigation drawer
 * ======================================================= */

export function AppLayoutMobileDrawer({
  open = false,

  onClose,

  navigationGroups,

  pathname,

  onNavigate,

  reducedMotion = false,

  styles,
}) {
  const theme = useTheme();

  return (
    <Drawer
      anchor={theme.direction === "rtl" ? "right" : "left"}
      variant="temporary"
      open={open}
      onClose={onClose}
      transitionDuration={reducedMotion ? 0 : undefined}
      ModalProps={{
        keepMounted: false,
      }}
      slotProps={{
        paper: {
          id: APP_LAYOUT_IDS.mobileDrawer,

          role: "dialog",

          "aria-modal": true,

          "aria-label": "Application navigation drawer",

          "data-testid": APP_LAYOUT_TEST_IDS.mobileDrawer,

          sx: styles.mobileDrawer,
        },
      }}
    >
      <AppLayoutBrand
        collapsed={false}
        mobile
        onClose={onClose}
        onNavigate={onNavigate}
        styles={styles}
      />

      <AppLayoutNavigation
        groups={navigationGroups}
        pathname={pathname}
        collapsed={false}
        mobile
        onNavigate={onNavigate}
        styles={styles}
      />

      <Divider />

      <Box
        sx={{
          p: 2,

          flexShrink: 0,
        }}
      >
        <Typography variant="caption" color="text.secondary">
          JewelCAD Studio
        </Typography>

        <Typography
          variant="caption"
          color="text.secondary"
          sx={{
            display: "block",
          }}
        >
          Version {appConfig.app?.version ?? "0.1.0"}
        </Typography>
      </Box>
    </Drawer>
  );
}

/* =========================================================
 * 17. Reusable Header integration
 *
 * No internal AppBar or Toolbar implementation.
 * Existing AppLayoutHeader export remains available.
 * ======================================================= */

export const AppLayoutHeader = Header;

/* =========================================================
 * 18. Application content
 * ======================================================= */

export function AppLayoutContent({
  children,

  styles,

  contentSx,

  variant = APP_LAYOUT_VARIANTS.DEFAULT,
}) {
  return (
    <Box
      component="main"
      id={APP_LAYOUT_IDS.main}
      tabIndex={-1}
      data-testid={APP_LAYOUT_TEST_IDS.main}
      data-layout-variant={variant}
      sx={styles.main}
    >
      <Box
        id={APP_LAYOUT_IDS.content}
        data-testid={APP_LAYOUT_TEST_IDS.content}
        sx={[styles.content, ...normalizeSx(contentSx)]}
      >
        {children ?? <Outlet />}
      </Box>
    </Box>
  );
}

/* =========================================================
 * 19. Application footer
 * ======================================================= */

export const AppLayoutFooter = memo(function AppLayoutFooter({
  children,

  styles,
}) {
  const applicationName = appConfig.app?.name ?? "JewelCAD Studio";

  const version = appConfig.app?.version ?? "0.1.0";

  return (
    <Box
      component="footer"
      id={APP_LAYOUT_IDS.footer}
      data-testid={APP_LAYOUT_TEST_IDS.footer}
      sx={styles.footer}
    >
      {children ?? (
        <>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{
              fontSize: "0.6875rem",
            }}
          >
            © {new Date().getFullYear()} {applicationName}
          </Typography>

          <Stack direction="row" alignItems="center" spacing={1}>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{
                fontSize: "0.625rem",
              }}
            >
              v{version}
            </Typography>

            <Chip
              label="Development"
              variant="outlined"
              size="small"
              sx={{
                height: 20,

                fontSize: "0.625rem",
              }}
            />
          </Stack>
        </>
      )}
    </Box>
  );
});

/* =========================================================
 * 20. Main application layout
 * ======================================================= */

export function AppLayout({
  children,

  variant = APP_LAYOUT_VARIANTS.DEFAULT,

  navigationGroups = DEFAULT_NAVIGATION_GROUPS,

  registeredPaths = DEFAULT_REGISTERED_PATHS,

  pageTitle,

  sidebarCollapsed,

  defaultSidebarCollapsed = APP_LAYOUT_DEFAULTS.defaultSidebarCollapsed,

  onSidebarCollapsedChange,

  onNavigate,

  desktopBreakpoint = APP_LAYOUT_DEFAULTS.desktopBreakpoint,

  showHeader = APP_LAYOUT_DEFAULTS.showHeader,

  showSidebar = APP_LAYOUT_DEFAULTS.showSidebar,

  showFooter = APP_LAYOUT_DEFAULTS.showFooter,

  showThemeSwitcher = APP_LAYOUT_DEFAULTS.showThemeSwitcher,

  showUnavailableModules = APP_LAYOUT_DEFAULTS.showUnavailableModules,

  showBreadcrumbs = true,

  showSearch = true,

  showNotifications = true,

  showProfile = true,

  enableSearchShortcut = true,

  breadcrumbs,

  searchItems,

  notifications = EMPTY_ARRAY,

  user,

  themeMode,

  resolvedMode,

  onThemeModeChange,

  onSearchSelect,

  onNotificationClick,

  onMarkNotificationAsRead,

  onMarkAllNotificationsAsRead,

  onViewAllNotifications,

  onProfile,

  onSettings,

  onLogout,

  contentPadding,

  headerActions,

  footerContent,

  contentSx,

  sx,
}) {
  const theme = useTheme();

  const normalizedVariant = normalizeLayoutVariant(variant);

  const controller = useAppLayoutController({
    sidebarCollapsed,

    defaultSidebarCollapsed,

    onSidebarCollapsedChange,

    desktopBreakpoint,

    showSidebar,

    registeredPaths,

    onNavigate,
  });

  const dimensions = useMemo(
    () => resolveLayoutDimensions(theme),

    [theme],
  );

  const normalizedNavigationGroups = useMemo(
    () =>
      normalizeNavigationGroups(
        navigationGroups,

        registeredPaths,

        showUnavailableModules,
      ),

    [navigationGroups, registeredPaths, showUnavailableModules],
  );

  const availableSearchItems = useMemo(
    () => searchItems ?? createLayoutSearchItems(normalizedNavigationGroups),

    [searchItems, normalizedNavigationGroups],
  );

  const currentPageTitle = useMemo(
    () =>
      resolveLayoutPageTitle(
        controller.pathname,

        normalizedNavigationGroups,

        pageTitle,
      ),

    [controller.pathname, normalizedNavigationGroups, pageTitle],
  );

  const styles = useMemo(
    () =>
      createAppLayoutStyles(theme, {
        dimensions,

        sidebarCollapsed: controller.sidebarCollapsed,

        isDesktop: controller.isDesktop,

        showSidebar,

        reducedMotion: controller.reducedMotion,

        variant: normalizedVariant,

        contentPadding,
      }),

    [
      theme,
      dimensions,
      controller.sidebarCollapsed,
      controller.isDesktop,
      controller.reducedMotion,
      showSidebar,
      normalizedVariant,
      contentPadding,
    ],
  );

  const mobileStyles = useMemo(
    () =>
      createAppLayoutStyles(theme, {
        dimensions,

        sidebarCollapsed: false,

        isDesktop: false,

        showSidebar,

        reducedMotion: controller.reducedMotion,

        variant: normalizedVariant,

        contentPadding,
      }),

    [
      theme,
      dimensions,
      showSidebar,
      controller.reducedMotion,
      normalizedVariant,
      contentPadding,
    ],
  );

  const handleSearchSelect = useCallback(
    (item) => {
      if (!item || !isRegisteredHeaderPath(item.path, registeredPaths)) {
        return;
      }

      if (typeof onSearchSelect === "function") {
        onSearchSelect(item);

        return;
      }

      controller.navigateTo(item.path);
    },

    [registeredPaths, onSearchSelect, controller.navigateTo],
  );

  const handleNotificationClick = useCallback(
    (notification) => {
      if (typeof onNotificationClick === "function") {
        onNotificationClick(notification);

        return;
      }

      if (notification?.path) {
        controller.navigateTo(notification.path);
      }
    },

    [onNotificationClick, controller.navigateTo],
  );

  const handleSettings = useCallback(() => {
    if (typeof onSettings === "function") {
      onSettings();

      return;
    }

    controller.navigateTo("/settings");
  }, [onSettings, controller.navigateTo]);

  const settingsAvailable =
    typeof onSettings === "function" ||
    isRegisteredHeaderPath("/settings", registeredPaths);

  const contextValue = useMemo(
    () => ({
      variant: normalizedVariant,

      dimensions,

      styles,

      pathname: controller.pathname,

      location: controller.location,

      pageTitle: currentPageTitle,

      navigationGroups: normalizedNavigationGroups,

      registeredPaths,

      isDesktop: controller.isDesktop,

      reducedMotion: controller.reducedMotion,

      sidebarCollapsed: controller.sidebarCollapsed,

      mobileDrawerOpen: controller.mobileDrawerOpen,

      toggleSidebar: controller.toggleSidebar,

      setSidebarCollapsed: controller.setSidebarCollapsed,

      openMobileDrawer: controller.openMobileDrawer,

      closeMobileDrawer: controller.closeMobileDrawer,

      navigateTo: controller.navigateTo,

      showHeader,

      showSidebar,

      showFooter,
    }),

    [
      normalizedVariant,
      dimensions,
      styles,
      controller.pathname,
      controller.location,
      currentPageTitle,
      normalizedNavigationGroups,
      registeredPaths,
      controller.isDesktop,
      controller.reducedMotion,
      controller.sidebarCollapsed,
      controller.mobileDrawerOpen,
      controller.toggleSidebar,
      controller.setSidebarCollapsed,
      controller.openMobileDrawer,
      controller.closeMobileDrawer,
      controller.navigateTo,
      showHeader,
      showSidebar,
      showFooter,
    ],
  );

  return (
    <AppLayoutContext.Provider value={contextValue}>
      <Box
        id={APP_LAYOUT_IDS.root}
        data-testid={APP_LAYOUT_TEST_IDS.root}
        data-layout-version={APP_LAYOUT_VERSION}
        data-layout-variant={normalizedVariant}
        data-sidebar-collapsed={String(controller.sidebarCollapsed)}
        data-theme={theme.palette.mode}
        data-reduced-motion={String(controller.reducedMotion)}
        sx={[styles.root, ...normalizeSx(sx)]}
      >
        <AppLayoutSkipLink styles={styles} />

        {showSidebar && controller.isDesktop && (
          <AppLayoutSidebar
            navigationGroups={normalizedNavigationGroups}
            pathname={controller.pathname}
            collapsed={controller.sidebarCollapsed}
            onNavigate={controller.navigateTo}
            onToggle={controller.toggleSidebar}
            styles={styles}
          />
        )}

        <Box sx={styles.shell}>
          {/* Single reusable application header. */}

          {showHeader && (
            <AppLayoutHeader
              pageTitle={currentPageTitle}
              breadcrumbs={breadcrumbs}
              registeredPaths={registeredPaths}
              searchItems={availableSearchItems}
              notifications={notifications}
              user={user}
              isDesktop={controller.isDesktop}
              sidebarCollapsed={controller.sidebarCollapsed}
              mobileDrawerOpen={controller.mobileDrawerOpen}
              reducedMotion={controller.reducedMotion}
              showSidebar={showSidebar}
              showBreadcrumbs={showBreadcrumbs}
              showSearch={showSearch}
              showNotifications={showNotifications}
              showProfile={showProfile}
              showThemeSwitcher={showThemeSwitcher}
              enableSearchShortcut={enableSearchShortcut}
              themeMode={themeMode}
              resolvedMode={resolvedMode}
              onToggleSidebar={controller.toggleSidebar}
              onThemeModeChange={onThemeModeChange}
              onSearchSelect={handleSearchSelect}
              onNotificationClick={handleNotificationClick}
              onMarkNotificationAsRead={onMarkNotificationAsRead}
              onMarkAllNotificationsAsRead={onMarkAllNotificationsAsRead}
              onViewAllNotifications={onViewAllNotifications}
              onProfile={onProfile}
              onSettings={settingsAvailable ? handleSettings : undefined}
              onLogout={onLogout}
              headerActions={headerActions}
              sx={styles.header}
            />
          )}

          {!showHeader && showSidebar && !controller.isDesktop && (
            <Box
              sx={{
                display: "flex",

                alignItems: "center",

                px: 1,

                py: 0.5,

                borderBottom: "1px solid",

                borderColor: "divider",

                backgroundColor: "background.paper",
              }}
            >
              <IconButton
                aria-label="Open navigation"
                aria-expanded={controller.mobileDrawerOpen}
                aria-controls={
                  controller.mobileDrawerOpen
                    ? APP_LAYOUT_IDS.mobileDrawer
                    : undefined
                }
                onClick={controller.openMobileDrawer}
                sx={styles.iconButton}
              >
                <ChevronRightOutlinedIcon />
              </IconButton>

              <Typography variant="subtitle2" noWrap>
                {currentPageTitle}
              </Typography>
            </Box>
          )}

          <AppLayoutContent
            styles={styles}
            contentSx={contentSx}
            variant={normalizedVariant}
          >
            {children}
          </AppLayoutContent>

          {showFooter && (
            <AppLayoutFooter styles={styles}>{footerContent}</AppLayoutFooter>
          )}
        </Box>

        {showSidebar && !controller.isDesktop && (
          <AppLayoutMobileDrawer
            open={controller.mobileDrawerOpen}
            onClose={controller.closeMobileDrawer}
            navigationGroups={normalizedNavigationGroups}
            pathname={controller.pathname}
            onNavigate={controller.navigateTo}
            reducedMotion={controller.reducedMotion}
            styles={mobileStyles}
          />
        )}
      </Box>
    </AppLayoutContext.Provider>
  );
}

/* =========================================================
 * 21. Workspace layout variant
 * ======================================================= */

export function WorkspaceAppLayout({
  showFooter = false,

  contentPadding = 0,

  ...props
}) {
  return (
    <AppLayout
      {...props}
      variant={APP_LAYOUT_VARIANTS.WORKSPACE}
      showFooter={showFooter}
      contentPadding={contentPadding}
    />
  );
}

/* =========================================================
 * 22. Full-width layout variant
 * ======================================================= */

export function FullWidthAppLayout(props) {
  return <AppLayout {...props} variant={APP_LAYOUT_VARIANTS.FULL_WIDTH} />;
}

/* =========================================================
 * 23. Configuration validation
 * ======================================================= */

export function validateNavigationConfiguration({
  navigationGroups = DEFAULT_NAVIGATION_GROUPS,

  registeredPaths = DEFAULT_REGISTERED_PATHS,
} = {}) {
  const errors = [];

  const warnings = [];

  const groupIds = new Set();

  const itemIds = new Set();

  const itemPaths = new Set();

  const registered = createRegisteredPathSet(registeredPaths);

  for (const path of asArray(registeredPaths)) {
    if (!normalizeHeaderPath(path)) {
      errors.push(`Invalid registered path: ${String(path)}`);
    }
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
      errors.push(`Invalid navigation items: ${groupId}`);

      continue;
    }

    for (const item of group.items) {
      if (!item || typeof item !== "object") {
        errors.push(`Invalid item in group: ${groupId}`);

        continue;
      }

      const id = normalizeText(item.id);

      const path = normalizeHeaderPath(item.path);

      if (!id || itemIds.has(id)) {
        errors.push(`Invalid or duplicate item ID: ${id}`);
      }

      itemIds.add(id);

      if (!normalizeText(item.label)) {
        errors.push(`Missing navigation label: ${id}`);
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
        warnings.push(`Navigation route not registered: ${path}`);
      }
    }
  }

  const normalized = normalizeNavigationGroups(
    navigationGroups,

    registeredPaths,

    true,
  );

  const items = flattenNavigationGroups(normalized);

  return Object.freeze({
    valid: errors.length === 0,

    errors: Object.freeze(errors),

    warnings: Object.freeze(warnings),

    groupCount: normalized.length,

    itemCount: items.length,

    availableItemCount: items.filter((item) => item.available).length,

    unavailableItemCount: items.filter((item) => !item.available).length,

    registeredPathCount: registered.size,
  });
}

export function validateAppLayoutConfiguration(options = {}) {
  const navigation = validateNavigationConfiguration(options);

  const errors = [...navigation.errors];

  const warnings = [...navigation.warnings];

  if (
    options.variant !== undefined &&
    !Object.values(APP_LAYOUT_VARIANTS).includes(options.variant)
  ) {
    errors.push(`Unsupported layout variant: ${String(options.variant)}`);
  }

  if (
    options.desktopBreakpoint !== undefined &&
    !["xs", "sm", "md", "lg", "xl"].includes(options.desktopBreakpoint)
  ) {
    errors.push("Unsupported desktop breakpoint.");
  }

  return Object.freeze({
    valid: errors.length === 0,

    errors: Object.freeze(errors),

    warnings: Object.freeze(warnings),

    navigation,

    reusableHeader: AppLayoutHeader === Header,

    duplicateInternalHeader: false,
  });
}

/* =========================================================
 * 24. Layout diagnostics
 * ======================================================= */

export function getAppLayoutDiagnostics() {
  return Object.freeze({
    version: APP_LAYOUT_VERSION,

    application: appConfig.app?.name ?? "JewelCAD Studio",

    variants: APP_LAYOUT_VARIANTS,

    defaults: APP_LAYOUT_DEFAULTS,

    validation: validateAppLayoutConfiguration(),

    features: Object.freeze({
      responsiveLayout: true,

      reusableHeader: true,

      desktopSidebar: true,

      collapsibleSidebar: true,

      mobileDrawer: true,

      routerOutlet: true,

      centralizedTheme: true,

      globalModuleSearch: true,

      breadcrumbs: true,

      notificationInterface: true,

      profileInterface: true,

      themeSwitcher: true,

      reducedMotionSupport: true,

      keyboardNavigation: true,

      skipNavigationLink: true,

      controlledSidebar: true,

      uncontrolledSidebar: true,

      localSidebarPreference: true,

      registeredRouteValidation: true,

      authenticationImplemented: false,

      backendSearchImplemented: false,

      notificationBackendImplemented: false,

      previousExportCompatibilityVerified: false,

      runtimeIntegrationVerified: false,

      browserRenderingVerified: false,

      accessibilityCertified: false,
    }),
  });
}

/* =========================================================
 * 25. Public compatibility exports
 * ======================================================= */

export const AppSidebar = AppLayoutSidebar;

export const AppMobileDrawer = AppLayoutMobileDrawer;

export const AppNavigation = AppLayoutNavigation;

export const AppNavigationItem = AppLayoutNavigationItem;

export const AppNavigationGroup = AppLayoutNavigationGroup;

export const AppContent = AppLayoutContent;

export const AppFooter = AppLayoutFooter;

export const createLayoutStyles = createAppLayoutStyles;

export const getLayoutDimensions = resolveLayoutDimensions;

export const validateAppLayout = validateAppLayoutConfiguration;

export const getLayoutDiagnostics = getAppLayoutDiagnostics;

export const APP_LAYOUT_THEME_MODES = HEADER_THEME_MODES;

export const APP_NAVIGATION_GROUPS = DEFAULT_NAVIGATION_GROUPS;

export const normalizeNavigationPath = normalizeHeaderPath;

export const isNavigationPathActive = isNavigationItemActive;

export function resolveNavigationGroups({
  groups = APP_NAVIGATION_GROUPS,
  registeredPaths = DEFAULT_REGISTERED_PATHS,
  showUnavailableModules = true,
} = {}) {
  return normalizeNavigationGroups(
    groups,
    registeredPaths,
    showUnavailableModules,
  );
}

export function resolvePageTitle(pathname, groups = APP_NAVIGATION_GROUPS) {
  const matchingItem = flattenNavigationGroups(groups)
    .filter((item) => isNavigationPathActive(pathname, item.path))
    .sort((first, second) => second.path.length - first.path.length)[0];

  return matchingItem?.label ?? "JewelCAD Studio";
}

export const AppLayoutThemeSwitcher = memo(function AppLayoutThemeSwitcher({
  mode,
  resolvedMode,
  onModeChange,
  disabled = false,
  reducedMotion = false,
  iconButtonSx,
}) {
  return (
    <HeaderThemeSwitcher
      mode={mode}
      resolvedMode={resolvedMode}
      onChange={onModeChange}
      disabled={disabled}
      reducedMotion={reducedMotion}
      styles={{ iconButton: iconButtonSx, menuPaper: {} }}
    />
  );
});

export const AppLayoutSidebarContent = memo(function AppLayoutSidebarContent({
  groups = EMPTY_ARRAY,
  navigationGroups = groups,
  pathname,
  collapsed = false,
  onNavigate,
  onToggleCollapsed,
  onToggle = onToggleCollapsed,
  styles = EMPTY_OBJECT,
}) {
  return (
    <AppLayoutSidebar
      navigationGroups={navigationGroups}
      pathname={pathname}
      collapsed={collapsed}
      onNavigate={onNavigate}
      onToggle={onToggle}
      styles={{
        ...styles,
        sidebar: styles.sidebar ?? styles.sidebarInner ?? styles.desktopSidebar,
      }}
    />
  );
});

export const AppLayoutDesktopSidebar = memo(function AppLayoutDesktopSidebar({
  groups = EMPTY_ARRAY,
  navigationGroups = groups,
  pathname,
  collapsed = false,
  dimensions,
  onNavigate,
  onToggleCollapsed,
  onToggle = onToggleCollapsed,
  styles = EMPTY_OBJECT,
}) {
  const sidebar = styles.sidebar ?? styles.desktopSidebar ?? {};
  const width = collapsed
    ? dimensions?.collapsedSidebarWidth
    : dimensions?.expandedSidebarWidth;

  return (
    <AppLayoutSidebar
      navigationGroups={navigationGroups}
      pathname={pathname}
      collapsed={collapsed}
      onNavigate={onNavigate}
      onToggle={onToggle}
      styles={{
        ...styles,
        sidebar: { ...sidebar, ...(width ? { width } : {}) },
      }}
    />
  );
});

export const appLayoutService = Object.freeze({
  version: APP_LAYOUT_VERSION,

  defaults: APP_LAYOUT_DEFAULTS,

  variants: APP_LAYOUT_VARIANTS,

  ids: APP_LAYOUT_IDS,

  testIds: APP_LAYOUT_TEST_IDS,

  navigationGroups: DEFAULT_NAVIGATION_GROUPS,

  registeredPaths: DEFAULT_REGISTERED_PATHS,

  normalizeVariant: normalizeLayoutVariant,

  normalizeNavigationGroups,

  flattenNavigationGroups,

  createSearchItems: createLayoutSearchItems,

  resolvePageTitle: resolveLayoutPageTitle,

  isNavigationItemActive,

  resolveDimensions: resolveLayoutDimensions,

  createStyles: createAppLayoutStyles,

  readSidebarPreference,

  writeSidebarPreference,

  validateNavigation: validateNavigationConfiguration,

  validate: validateAppLayoutConfiguration,

  diagnostics: getAppLayoutDiagnostics,
});

export default AppLayout;

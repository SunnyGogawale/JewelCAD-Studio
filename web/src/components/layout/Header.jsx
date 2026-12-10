/**
 * JewelCAD Studio
 *
 * File: web/src/components/layout/Header.jsx
 * Phase 2 — Centralized Navigation Integration
 *
 * Architecture:
 * - Navigation utilities imported from navigationConfig.js.
 * - Centralized icon registry with Material UI fallbacks.
 * - No dependencies on Sidebar, SidebarItem, MobileDrawer,
 *   Footer or AppLayout.
 * - Registered route and feature flag validation.
 * - Role-based navigation filtering when explicitly enabled.
 * - No simulated authentication or notification data.
 *
 * Compatibility:
 * - Known existing public component exports preserved.
 * - Shared navigation utility exports preserved.
 * - Existing layout callback support retained.
 *
 * Verification limitations:
 * - Previous Header source is not fully available for comparison.
 * - Compatibility adapters are based on known public contracts.
 * - Exact export and prop compatibility must be checked locally.
 * - Runtime, browser and accessibility tests remain pending.
 */

import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  AppBar,
  Avatar,
  Badge,
  Box,
  Breadcrumbs,
  Button,
  Chip,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  InputAdornment,
  Link,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Stack,
  TextField,
  Toolbar,
  Tooltip,
  Typography,
  useMediaQuery,
} from "@mui/material";

import { alpha, useTheme } from "@mui/material/styles";

import { Link as RouterLink, useLocation, useNavigate } from "react-router-dom";

import MenuIcon from "@mui/icons-material/Menu";
import MenuOpenIcon from "@mui/icons-material/MenuOpen";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import DiamondOutlinedIcon from "@mui/icons-material/DiamondOutlined";
import NotificationsNoneOutlinedIcon from "@mui/icons-material/NotificationsNoneOutlined";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import SettingsBrightnessOutlinedIcon from "@mui/icons-material/SettingsBrightnessOutlined";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import FolderOutlinedIcon from "@mui/icons-material/FolderOutlined";
import ViewInArOutlinedIcon from "@mui/icons-material/ViewInArOutlined";

import appConfig from "../../config/appConfig.js";

import * as iconRegistry from "../../theme/iconRegistry.jsx";

import { useThemeContext } from "../../contexts/ThemeContext.jsx";

import {
  APP_NAVIGATION_GROUPS,
  DEFAULT_REGISTERED_PATHS,
  NAVIGATION_STATUS,
  NAVIGATION_SEARCH_CONFIG,
  normalizeNavigationPath,
  normalizeLocationPath,
  createRegisteredPathSet,
  isRegisteredNavigationPath,
  isNavigationPathActive,
  normalizeNavigationIconKey,
  resolveNavigationIcon,
  createNavigationConfig,
  createNavigationSearchItems,
  normalizeNavigationSearchText,
  scoreNavigationSearchItem,
  searchNavigationItems,
  createNavigationBreadcrumbs,
  resolveNavigationTarget,
  resolveNavigationPageTitle,
  findNavigationItemByPath,
  getActiveNavigationItem,
  getNavigationFeatureFlags,
} from "../../config/navigationConfig.js";

/* =========================================================
 * 1. Public constants
 * ======================================================= */

export const HEADER_VERSION = "3.0.0";

export const HEADER_VARIANTS = Object.freeze({
  STANDARD: "standard",
  COMPACT: "compact",
  WORKSPACE: "workspace",
});

export const HEADER_THEME_MODES = Object.freeze({
  LIGHT: "light",
  DARK: "dark",
  SYSTEM: "system",
});

export const HEADER_NOTIFICATION_TYPES = Object.freeze({
  INFO: "info",
  SUCCESS: "success",
  WARNING: "warning",
  ERROR: "error",
});

export const HEADER_DEFAULT_REGISTERED_PATHS = DEFAULT_REGISTERED_PATHS;

export const HEADER_DEFAULTS = Object.freeze({
  variant: HEADER_VARIANTS.STANDARD,

  desktopHeight: 64,

  mobileHeight: 56,

  minimumTouchTarget: 44,

  desktopBreakpoint: "md",

  searchShortcut: "k",

  maximumSearchResults: 12,

  maximumNotificationCount: 99,

  maximumVisibleNotifications: 20,

  showBrand: true,

  showSidebarToggle: true,

  showSearch: true,

  showBreadcrumbs: true,

  showThemeSwitcher: true,

  showNotifications: true,

  showProfile: true,

  sticky: true,
});

export const HEADER_IDS = Object.freeze({
  root: "jewelcad-layout-header",

  toolbar: "jewelcad-header-toolbar",

  searchDialog: "jewelcad-header-search-dialog",

  searchInput: "jewelcad-header-search-input",

  searchResults: "jewelcad-header-search-results",

  searchTitle: "jewelcad-header-search-title",

  notificationMenu: "jewelcad-header-notifications",

  profileMenu: "jewelcad-header-profile-menu",

  themeMenu: "jewelcad-header-theme-menu",

  breadcrumbs: "jewelcad-header-breadcrumbs",
});

export const HEADER_TEST_IDS = Object.freeze({
  root: "app-layout-header",

  toolbar: "header-toolbar",

  brand: "header-brand",

  title: "header-page-title",

  sidebarToggle: "app-layout-sidebar-toggle",

  mobileMenuToggle: "app-layout-mobile-menu-toggle",

  searchTrigger: "header-search-trigger",

  searchDialog: "header-search-dialog",

  searchInput: "header-search-input",

  searchResults: "header-search-results",

  searchItem: "header-search-item",

  breadcrumbs: "header-breadcrumbs",

  themeSwitcher: "app-layout-theme-switcher",

  notifications: "header-notifications",

  notificationMenu: "header-notification-menu",

  notificationItem: "header-notification-item",

  profile: "header-profile",

  profileMenu: "header-profile-menu",
});

export const HEADER_FALLBACK_ICONS = Object.freeze({
  dashboard: DashboardOutlinedIcon,

  projects: FolderOutlinedIcon,

  workspace: ViewInArOutlinedIcon,

  brand: DiamondOutlinedIcon,

  menu: MenuIcon,

  "menu-open": MenuOpenIcon,

  search: SearchIcon,

  close: CloseIcon,

  notifications: NotificationsNoneOutlinedIcon,

  light: LightModeOutlinedIcon,

  dark: DarkModeOutlinedIcon,

  system: SettingsBrightnessOutlinedIcon,

  profile: PersonOutlineIcon,

  settings: SettingsOutlinedIcon,

  logout: LogoutOutlinedIcon,

  success: CheckCircleOutlineIcon,

  info: InfoOutlinedIcon,

  warning: WarningAmberOutlinedIcon,

  error: ErrorOutlineIcon,

  default: InfoOutlinedIcon,
});

const EMPTY_ARRAY = Object.freeze([]);

const EMPTY_OBJECT = Object.freeze({});

/* =========================================================
 * 2. Shared navigation compatibility exports
 *
 * Preserve existing imports used by AppLayout, Sidebar,
 * SidebarItem, MobileDrawer and other consumers.
 * ======================================================= */

export const normalizeHeaderPath = normalizeNavigationPath;

export const isRegisteredHeaderPath = isRegisteredNavigationPath;

export const isHeaderRouteActive = isNavigationPathActive;

export const normalizeHeaderSearchText = normalizeNavigationSearchText;

export const normalizeHeaderIconKey = normalizeNavigationIconKey;

export { createRegisteredPathSet };

/* =========================================================
 * 3. General utilities
 * ======================================================= */

function normalizeText(value, fallback = "") {
  return typeof value === "string" ? value.trim() || fallback : fallback;
}

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function normalizeSx(value) {
  return Array.isArray(value) ? value : value ? [value] : [];
}

function positiveNumber(value, fallback) {
  return typeof value === "number" && Number.isFinite(value) && value > 0
    ? value
    : fallback;
}

function normalizeStringArray(values) {
  if (!Array.isArray(values)) {
    return [];
  }

  return [
    ...new Set(
      values
        .filter((value) => typeof value === "string")
        .map((value) => value.trim())
        .filter(Boolean),
    ),
  ];
}

/* =========================================================
 * 4. Header variant
 * ======================================================= */

export function normalizeHeaderVariant(value) {
  return Object.values(HEADER_VARIANTS).includes(value)
    ? value
    : HEADER_VARIANTS.STANDARD;
}

/* =========================================================
 * 5. Centralized icon registry adapter
 * ======================================================= */

export function resolveHeaderIcon(iconKey, explicitIcon) {
  const key = normalizeNavigationIconKey(iconKey);

  const fallback =
    explicitIcon ?? HEADER_FALLBACK_ICONS[key] ?? HEADER_FALLBACK_ICONS.default;

  return (
    resolveNavigationIcon(key, iconRegistry, fallback) ??
    HEADER_FALLBACK_ICONS.default
  );
}

/* =========================================================
 * 6. Theme preference normalization
 * ======================================================= */

export function normalizeHeaderThemeMode(value) {
  return Object.values(HEADER_THEME_MODES).includes(value)
    ? value
    : HEADER_THEME_MODES.SYSTEM;
}

export function resolveHeaderThemeIcon(mode) {
  return resolveHeaderIcon(normalizeHeaderThemeMode(mode));
}

export function useHeaderThemePreference({
  themeMode,

  onThemeModeChange,

  onThemeChange,
} = {}) {
  const theme = useTheme();

  const context = useThemeContext();

  const contextMode =
    context?.mode ??
    context?.themeMode ??
    context?.preferences?.mode ??
    context?.preferences?.themeMode ??
    theme.palette.mode;

  const mode = normalizeHeaderThemeMode(themeMode ?? contextMode);

  const contextSetter = context?.setMode ?? context?.setThemeMode;

  const setMode = useCallback(
    (nextMode) => {
      const normalized = normalizeHeaderThemeMode(nextMode);

      if (typeof onThemeModeChange === "function") {
        onThemeModeChange(normalized);

        return;
      }

      if (typeof onThemeChange === "function") {
        onThemeChange(normalized);

        return;
      }

      if (typeof contextSetter === "function") {
        contextSetter(normalized);
      }
    },

    [contextSetter, onThemeModeChange, onThemeChange],
  );

  return {
    mode,

    resolvedMode: theme.palette.mode,

    setMode,

    canChangeTheme:
      typeof onThemeModeChange === "function" ||
      typeof onThemeChange === "function" ||
      typeof contextSetter === "function",
  };
}

/* =========================================================
 * 7. User normalization
 *
 * No default authenticated user is fabricated.
 * ======================================================= */

export function getHeaderUserInitials(value) {
  const name = normalizeText(value);

  if (!name) {
    return "";
  }

  return name
    .split(/\s+/u)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => Array.from(part)[0]?.toUpperCase() ?? "")
    .join("");
}

export function normalizeHeaderUser(user) {
  if (!isObject(user)) {
    return null;
  }

  const name = normalizeText(
    user.name,

    normalizeText(
      user.displayName,

      normalizeText(user.fullName),
    ),
  );

  const email = normalizeText(user.email);

  const role = normalizeText(user.role);

  const avatar = normalizeText(
    user.avatar,

    normalizeText(
      user.avatarUrl,

      normalizeText(user.photoURL),
    ),
  );

  return Object.freeze({
    id: normalizeText(user.id),

    name: name || email || "Account",

    email,

    role,

    avatar,

    initials: getHeaderUserInitials(name || email),

    roles: Object.freeze(
      normalizeStringArray([
        ...(Array.isArray(user.roles) ? user.roles : EMPTY_ARRAY),

        role,
      ]),
    ),
  });
}

/* =========================================================
 * 8. Notification normalization
 * ======================================================= */

export function normalizeHeaderNotificationType(type) {
  return Object.values(HEADER_NOTIFICATION_TYPES).includes(type)
    ? type
    : HEADER_NOTIFICATION_TYPES.INFO;
}

export function normalizeHeaderNotification(notification, index = 0) {
  if (!isObject(notification)) {
    return null;
  }

  const title = normalizeText(notification.title);

  const message = normalizeText(
    notification.message,

    normalizeText(notification.description),
  );

  if (!title && !message) {
    return null;
  }

  const rawId = notification.id ?? notification._id;

  const id =
    typeof rawId === "string" || typeof rawId === "number"
      ? String(rawId)
      : `notification-${index}`;

  const rawTimestamp =
    notification.createdAt ?? notification.timestamp ?? notification.date;

  const timestamp =
    typeof rawTimestamp === "number"
      ? rawTimestamp
      : typeof rawTimestamp === "string"
        ? Date.parse(rawTimestamp)
        : Number.NaN;

  const createdAt =
    Number.isFinite(timestamp) && Number.isFinite(new Date(timestamp).getTime())
      ? timestamp
      : null;

  return Object.freeze({
    id,

    title: title || "Notification",

    message,

    type: normalizeHeaderNotificationType(
      notification.type ?? notification.severity,
    ),

    read: notification.read === true || notification.isRead === true,

    createdAt,

    path: normalizeNavigationPath(notification.path ?? notification.route),
  });
}

export function normalizeHeaderNotifications(notifications = EMPTY_ARRAY) {
  if (!Array.isArray(notifications)) {
    return EMPTY_ARRAY;
  }

  const seen = new Set();

  const result = [];

  notifications.forEach((notification, index) => {
    const normalized = normalizeHeaderNotification(notification, index);

    if (!normalized || seen.has(normalized.id)) {
      return;
    }

    seen.add(normalized.id);

    result.push(normalized);
  });

  return Object.freeze(
    result.sort(
      (first, second) => (second.createdAt ?? 0) - (first.createdAt ?? 0),
    ),
  );
}

export function getUnreadNotificationCount(notifications = EMPTY_ARRAY) {
  return notifications.filter((notification) => notification.read !== true)
    .length;
}

export function formatHeaderNotificationDate(
  timestamp,
  locale = appConfig.app?.locale ?? "en-IN",
) {
  if (!Number.isFinite(timestamp)) {
    return "";
  }

  const date = new Date(timestamp);

  if (!Number.isFinite(date.getTime())) {
    return "";
  }

  try {
    return new Intl.DateTimeFormat(locale, {
      dateStyle: "medium",

      timeStyle: "short",
    }).format(date);
  } catch {
    return date.toISOString();
  }
}

/* =========================================================
 * 9. Navigation configuration adapter
 *
 * Always resolve from original navigation definitions.
 * Previously normalized disabled items must not be reused
 * when feature flags or registered routes change.
 * ======================================================= */

export function createHeaderNavigationConfig({
  navigationGroups = APP_NAVIGATION_GROUPS,

  registeredPaths = DEFAULT_REGISTERED_PATHS,

  featureFlags,

  currentRoles = EMPTY_ARRAY,

  enforceRoles = false,

  enforceFeatureFlags = true,

  showUnavailableModules = true,
} = {}) {
  return createNavigationConfig({
    groups: navigationGroups,

    registeredPaths,

    featureFlags: getNavigationFeatureFlags(featureFlags),

    currentRoles,

    enforceRoles,

    enforceFeatureFlags,

    showUnavailableModules,

    showRestrictedModules: false,

    iconRegistry,

    fallbackIcon: HEADER_FALLBACK_ICONS.default,
  });
}

/* =========================================================
 * 10. Search compatibility adapters
 *
 * Centralized navigation availability is authoritative.
 * External search metadata cannot enable disabled routes.
 * ======================================================= */

export function normalizeHeaderSearchItems(
  items = EMPTY_ARRAY,

  registeredPaths = DEFAULT_REGISTERED_PATHS,

  navigationGroups,
) {
  if (!Array.isArray(items)) {
    return EMPTY_ARRAY;
  }

  const registered = createRegisteredPathSet(registeredPaths);

  const seen = new Set();

  const result = [];

  for (const item of items) {
    if (!isObject(item)) {
      continue;
    }

    const path = normalizeNavigationPath(item.path ?? item.route);

    const label = normalizeText(
      item.label,

      normalizeText(item.title),
    );

    const id = normalizeText(item.id, path ?? "");

    if (
      !id ||
      !label ||
      !path ||
      !registered.has(path) ||
      seen.has(path) ||
      item.disabled === true ||
      item.hidden === true ||
      item.available === false
    ) {
      continue;
    }

    const navigationItem = Array.isArray(navigationGroups)
      ? findNavigationItemByPath(path, navigationGroups)
      : null;

    if (Array.isArray(navigationGroups) && navigationItem?.available !== true) {
      continue;
    }

    seen.add(path);

    const iconKey = normalizeNavigationIconKey(
      item.iconKey ?? navigationItem?.iconKey ?? id,
    );

    result.push(
      Object.freeze({
        id,

        label,

        title: label,

        path,

        iconKey,

        icon: resolveHeaderIcon(
          iconKey,

          item.icon ?? navigationItem?.icon,
        ),

        category: normalizeText(
          item.category,

          navigationItem?.category,
        ),

        description: normalizeText(
          item.description,

          navigationItem?.description,
        ),

        keywords: Object.freeze(
          normalizeStringArray([
            ...(item.keywords ?? EMPTY_ARRAY),

            ...(navigationItem?.keywords ?? EMPTY_ARRAY),
          ]),
        ),

        available: true,

        disabled: false,

        status: NAVIGATION_STATUS.AVAILABLE,
      }),
    );
  }

  return Object.freeze(result);
}

export function createHeaderSearchItems(
  groups = EMPTY_ARRAY,

  options = EMPTY_OBJECT,
) {
  return createNavigationSearchItems(groups, options);
}

export function scoreHeaderSearchItem(item, query) {
  return scoreNavigationSearchItem(item, query);
}

export function searchHeaderItems(
  query,

  items = EMPTY_ARRAY,

  options = EMPTY_OBJECT,
) {
  const searchOptions =
    typeof options === "number" ? { limit: options } : options;

  return searchNavigationItems(
    query,

    items,

    {
      ...searchOptions,

      includeUnavailable: false,
    },
  );
}

export const filterHeaderSearchItems = searchHeaderItems;

/* =========================================================
 * 11. Breadcrumb compatibility adapters
 * ======================================================= */

export function normalizeHeaderBreadcrumbs(
  breadcrumbs = EMPTY_ARRAY,

  registeredPaths = DEFAULT_REGISTERED_PATHS,

  navigationGroups,
) {
  if (!Array.isArray(breadcrumbs)) {
    return EMPTY_ARRAY;
  }

  const registered = createRegisteredPathSet(registeredPaths);

  const normalized = breadcrumbs
    .filter(isObject)
    .map((breadcrumb, index) => {
      const label = normalizeText(
        breadcrumb.label,

        normalizeText(breadcrumb.title),
      );

      const path = normalizeNavigationPath(breadcrumb.path ?? breadcrumb.href);

      const navigationItem =
        path && Array.isArray(navigationGroups)
          ? findNavigationItemByPath(path, navigationGroups)
          : null;

      const available =
        path !== null &&
        registered.has(path) &&
        (!Array.isArray(navigationGroups) ||
          navigationItem?.available === true);

      return {
        id: normalizeText(
          breadcrumb.id,

          `breadcrumb-${index}`,
        ),

        label,

        path: available ? path : null,

        clickable: available && breadcrumb.clickable !== false,
      };
    })
    .filter((breadcrumb) => Boolean(breadcrumb.label));

  return Object.freeze(
    normalized.map((breadcrumb, index) =>
      Object.freeze({
        ...breadcrumb,

        current: index === normalized.length - 1,

        clickable: breadcrumb.clickable && index !== normalized.length - 1,
      }),
    ),
  );
}

export function createHeaderBreadcrumbs(
  pathname,

  groups = EMPTY_ARRAY,

  options = EMPTY_OBJECT,
) {
  return createNavigationBreadcrumbs(pathname, groups, options);
}

export function resolveHeaderPageTitle(
  pathname,

  groups = EMPTY_ARRAY,

  fallback = appConfig.app?.name ?? "JewelCAD Studio",
) {
  return resolveNavigationPageTitle(pathname, groups, fallback);
}

/* =========================================================
 * 12. Keyboard shortcut
 * ======================================================= */

export function isHeaderEditableTarget(target) {
  if (!target || typeof target.closest !== "function") {
    return false;
  }

  return Boolean(
    target.closest(
      [
        "input",
        "textarea",
        "select",
        '[contenteditable="true"]',
        '[role="textbox"]',
      ].join(","),
    ),
  );
}

export function useHeaderSearchShortcut(
  onOpen,

  enabled = true,
) {
  useEffect(() => {
    if (
      !enabled ||
      typeof onOpen !== "function" ||
      typeof window === "undefined"
    ) {
      return undefined;
    }

    function handleKeyDown(event) {
      const matches =
        (event.ctrlKey || event.metaKey) &&
        !event.altKey &&
        !event.shiftKey &&
        !event.repeat &&
        !event.defaultPrevented &&
        !event.isComposing &&
        event.key.toLowerCase() === HEADER_DEFAULTS.searchShortcut;

      if (!matches || isHeaderEditableTarget(event.target)) {
        return;
      }

      event.preventDefault();

      onOpen();
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [enabled, onOpen]);
}

/* =========================================================
 * 13. Centralized theme dimensions
 * ======================================================= */

export function resolveHeaderDimensions(
  theme,

  overrides = EMPTY_OBJECT,
) {
  const layout = theme.jewelcad?.layout ?? EMPTY_OBJECT;

  const accessibility = theme.jewelcad?.accessibility ?? EMPTY_OBJECT;

  return Object.freeze({
    desktopHeight: positiveNumber(
      overrides.desktopHeight,

      positiveNumber(
        overrides.headerHeight,

        positiveNumber(
          layout.headerHeight,

          HEADER_DEFAULTS.desktopHeight,
        ),
      ),
    ),

    mobileHeight: positiveNumber(
      overrides.mobileHeight,

      positiveNumber(
        overrides.mobileHeaderHeight,

        positiveNumber(
          layout.mobileHeaderHeight,

          HEADER_DEFAULTS.mobileHeight,
        ),
      ),
    ),

    minimumTouchTarget: Math.max(
      HEADER_DEFAULTS.minimumTouchTarget,

      positiveNumber(
        accessibility.minimumTouchTarget,

        HEADER_DEFAULTS.minimumTouchTarget,
      ),
    ),

    iconSize: positiveNumber(overrides.iconSize, 21),
  });
}

/* =========================================================
 * 14. Centralized Header styles
 * ======================================================= */

export function createHeaderStyles(
  theme,

  options = EMPTY_OBJECT,
) {
  const dimensions = resolveHeaderDimensions(theme, options.dimensions);

  const reducedMotion =
    options.reducedMotion === true ||
    theme.jewelcad?.metadata?.reducedMotion === true;

  const highContrast = theme.jewelcad?.metadata?.highContrast === true;

  const focusColor =
    theme.jewelcad?.accessibility?.focus?.color ??
    theme.jewelcad?.accessibility?.focusColor ??
    theme.palette.primary.main;

  const centralizedStyles =
    theme.jewelcad?.styles?.application?.header ?? EMPTY_OBJECT;

  const focusStyles = {
    "&:focus-visible, &.Mui-focusVisible": {
      outline: `2px solid ${focusColor}`,

      outlineOffset: 2,
    },

    "@media (forced-colors: active)": {
      "&:focus-visible, &.Mui-focusVisible": {
        outline: "2px solid Highlight",
      },
    },
  };

  return {
    root: {
      ...centralizedStyles,

      flexShrink: 0,

      width: "100%",

      minWidth: 0,

      color: "text.primary",

      backgroundColor: "background.paper",

      backgroundImage: "none",

      borderBottom: "1px solid",

      borderColor: highContrast ? "text.primary" : "divider",

      boxShadow: "none",

      zIndex: theme.zIndex.appBar,

      transition: reducedMotion
        ? "none"
        : theme.transitions.create(["background-color", "border-color"]),

      "@media (prefers-reduced-motion: reduce)": {
        transition: "none",
      },

      "@media (forced-colors: active)": {
        backgroundColor: "Canvas",

        color: "CanvasText",

        borderColor: "CanvasText",
      },
    },

    toolbar: {
      minHeight: {
        xs: `${dimensions.mobileHeight}px !important`,

        md: `${dimensions.desktopHeight}px !important`,
      },

      display: "flex",

      alignItems: "center",

      justifyContent: "space-between",

      gap: {
        xs: 0.5,
        sm: 1,
        md: 2,
      },

      px: {
        xs: 1,
        sm: 2,
        lg: 3,
      },

      minWidth: 0,
    },

    leading: {
      display: "flex",

      alignItems: "center",

      gap: {
        xs: 0.5,
        sm: 1,
        md: 1.5,
      },

      flex: "1 1 auto",

      minWidth: 0,

      overflow: "hidden",
    },

    actions: {
      display: "flex",

      alignItems: "center",

      flexShrink: 0,

      gap: {
        xs: 0,
        sm: 0.5,
        md: 1,
      },
    },

    iconButton: {
      width: dimensions.minimumTouchTarget,

      height: dimensions.minimumTouchTarget,

      flexShrink: 0,

      color: "text.secondary",

      borderRadius: theme.shape.borderRadius,

      "&:hover": {
        color: "primary.main",

        backgroundColor: alpha(theme.palette.primary.main, 0.08),
      },

      "& .MuiSvgIcon-root": {
        fontSize: dimensions.iconSize,
      },

      transition: reducedMotion
        ? "none"
        : theme.transitions.create(["background-color", "color"]),

      ...focusStyles,
    },

    brand: {
      display: {
        xs: "none",
        lg: "inline-flex",
      },

      alignItems: "center",

      gap: 0.75,

      color: "text.primary",

      textDecoration: "none",

      flexShrink: 0,

      minHeight: dimensions.minimumTouchTarget,

      borderRadius: theme.shape.borderRadius,

      ...focusStyles,
    },

    brandIcon: {
      color: "primary.main",

      fontSize: 24,
    },

    brandName: {
      fontSize: "0.875rem",

      fontWeight: 700,

      whiteSpace: "nowrap",
    },

    titleGroup: {
      display: "flex",

      flexDirection: "column",

      minWidth: 0,

      overflow: "hidden",
    },

    title: {
      fontWeight: 650,

      fontSize: {
        xs: "0.875rem",
        sm: "1rem",
      },

      color: "text.primary",

      lineHeight: 1.4,

      overflow: "hidden",

      textOverflow: "ellipsis",

      whiteSpace: "nowrap",
    },

    breadcrumbs: {
      display: {
        xs: "none",
        md: "block",
      },

      minWidth: 0,

      "& .MuiBreadcrumbs-ol": {
        flexWrap: "nowrap",
      },

      "& .MuiBreadcrumbs-li": {
        minWidth: 0,
      },

      "& .MuiBreadcrumbs-separator": {
        mx: 0.25,
      },
    },

    breadcrumbLink: {
      fontSize: "0.6875rem",

      color: "text.secondary",

      whiteSpace: "nowrap",

      "&:hover": {
        color: "primary.main",
      },

      ...focusStyles,
    },

    breadcrumbText: {
      fontSize: "0.6875rem",

      color: "text.secondary",

      overflow: "hidden",

      textOverflow: "ellipsis",

      whiteSpace: "nowrap",
    },

    searchTrigger: {
      display: {
        xs: "none",
        lg: "inline-flex",
      },

      justifyContent: "space-between",

      minHeight: dimensions.minimumTouchTarget,

      minWidth: 180,

      maxWidth: 260,

      gap: 2,

      color: "text.secondary",

      borderColor: "divider",

      textTransform: "none",

      fontWeight: 400,

      backgroundColor: theme.palette.background.default,

      "&:hover": {
        borderColor: "primary.main",
      },

      ...focusStyles,
    },

    mobileSearchTrigger: {
      display: {
        xs: "inline-flex",
        lg: "none",
      },
    },

    shortcut: {
      fontFamily: "monospace",

      fontSize: "0.6875rem",

      px: 0.75,

      py: 0.25,

      border: "1px solid",

      borderColor: "divider",

      borderRadius: 1,

      whiteSpace: "nowrap",
    },

    searchDialog: {
      width: "100%",

      maxWidth: 640,

      m: {
        xs: 1,
        sm: 3,
      },

      backgroundImage: "none",

      border: "1px solid",

      borderColor: "divider",
    },

    searchDialogTitle: {
      display: "flex",

      alignItems: "center",

      justifyContent: "space-between",

      gap: 1,

      px: 2,

      py: 1,
    },

    searchInput: {
      "& .MuiOutlinedInput-root": {
        backgroundColor: theme.palette.background.default,
      },
    },

    searchResults: {
      mt: 1,

      maxHeight: 360,

      overflowY: "auto",

      overscrollBehavior: "contain",
    },

    searchItem: {
      borderRadius: theme.shape.borderRadius,

      minHeight: 52,

      mb: 0.5,

      "&.Mui-selected": {
        backgroundColor: alpha(theme.palette.primary.main, 0.12),
      },

      ...focusStyles,
    },

    emptyState: {
      px: 2,

      py: 4,

      color: "text.secondary",

      textAlign: "center",
    },

    menuPaper: {
      mt: 1,

      minWidth: 180,

      maxWidth: "calc(100vw - 24px)",

      backgroundImage: "none",

      border: "1px solid",

      borderColor: "divider",
    },

    notificationPaper: {
      mt: 1,

      width: 360,

      maxWidth: "calc(100vw - 24px)",

      maxHeight: "min(480px, 80dvh)",

      backgroundImage: "none",

      border: "1px solid",

      borderColor: "divider",
    },

    notificationHeader: {
      display: "flex",

      alignItems: "center",

      justifyContent: "space-between",

      gap: 1,

      px: 2,

      py: 1,
    },

    notificationItem: {
      alignItems: "flex-start",

      whiteSpace: "normal",

      gap: 1,

      px: 2,

      py: 1.25,

      minHeight: 56,

      ...focusStyles,
    },

    notificationUnread: {
      backgroundColor: alpha(theme.palette.primary.main, 0.06),
    },

    profileButton: {
      display: "inline-flex",

      alignItems: "center",

      justifyContent: "center",

      gap: 1,

      minWidth: dimensions.minimumTouchTarget,

      minHeight: dimensions.minimumTouchTarget,

      px: {
        xs: 0.5,
        md: 1,
      },

      color: "text.primary",

      textTransform: "none",

      borderRadius: theme.shape.borderRadius,

      ...focusStyles,
    },

    avatar: {
      width: 32,

      height: 32,

      fontSize: "0.75rem",

      fontWeight: 650,

      backgroundColor: "primary.main",

      color: "primary.contrastText",
    },

    profileText: {
      display: {
        xs: "none",
        xl: "flex",
      },

      flexDirection: "column",

      alignItems: "flex-start",

      minWidth: 0,

      maxWidth: 130,
    },

    profileName: {
      fontSize: "0.75rem",

      fontWeight: 650,

      maxWidth: "100%",

      overflow: "hidden",

      textOverflow: "ellipsis",

      whiteSpace: "nowrap",
    },

    profileRole: {
      fontSize: "0.625rem",

      color: "text.secondary",
    },

    menuItem: {
      minHeight: dimensions.minimumTouchTarget,

      gap: 1,

      ...focusStyles,
    },
  };
}

/* =========================================================
 * 15. Header controller
 * ======================================================= */

export function useHeaderController({
  navigationGroups = APP_NAVIGATION_GROUPS,

  registeredPaths = DEFAULT_REGISTERED_PATHS,

  featureFlags,

  currentRoles,

  enforceRoles = false,

  enforceFeatureFlags = true,

  showUnavailableModules = true,

  searchItems,

  breadcrumbs,

  pageTitle,

  title,

  pathname: explicitPathname,

  user,

  notifications = EMPTY_ARRAY,

  onNavigate,

  onSearchOpen,

  onSearchClose,

  onNotificationClick,

  onMarkNotificationRead,

  onMarkAllNotificationsRead,

  onSidebarToggle,

  onToggleSidebar,

  onMobileMenuToggle,

  onOpenMobileDrawer,

  sidebarCollapsed = false,

  mobileDrawerOpen = false,

  desktopBreakpoint = HEADER_DEFAULTS.desktopBreakpoint,

  isDesktop: explicitIsDesktop,

  reducedMotion: explicitReducedMotion,

  showSearch = true,
} = {}) {
  const theme = useTheme();

  const location = useLocation();

  const navigate = useNavigate();

  const mediaDesktop = useMediaQuery(theme.breakpoints.up(desktopBreakpoint), {
    noSsr: true,
  });

  const mediaReducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)", {
    noSsr: true,
  });

  const isDesktop =
    typeof explicitIsDesktop === "boolean" ? explicitIsDesktop : mediaDesktop;

  const reducedMotion =
    explicitReducedMotion === true ||
    mediaReducedMotion ||
    theme.jewelcad?.metadata?.reducedMotion === true;

  const pathname =
    normalizeLocationPath(explicitPathname ?? location.pathname) ??
    location.pathname;

  const normalizedUser = useMemo(
    () => normalizeHeaderUser(user),

    [user],
  );

  const roles = currentRoles ?? normalizedUser?.roles ?? EMPTY_ARRAY;

  const navigation = useMemo(
    () =>
      createHeaderNavigationConfig({
        navigationGroups,
        registeredPaths,
        featureFlags,
        currentRoles: roles,
        enforceRoles,
        enforceFeatureFlags,
        showUnavailableModules,
      }),

    [
      navigationGroups,
      registeredPaths,
      featureFlags,
      roles,
      enforceRoles,
      enforceFeatureFlags,
      showUnavailableModules,
    ],
  );

  const activeItem = useMemo(
    () =>
      getActiveNavigationItem(
        pathname,

        navigation.groups,
      ),

    [pathname, navigation.groups],
  );

  const resolvedTitle = normalizeText(
    pageTitle,

    normalizeText(
      title,

      resolveHeaderPageTitle(pathname, navigation.groups),
    ),
  );

  const resolvedBreadcrumbs = useMemo(() => {
    if (Array.isArray(breadcrumbs)) {
      return normalizeHeaderBreadcrumbs(
        breadcrumbs,

        navigation.registeredPaths,

        navigation.groups,
      );
    }

    return createHeaderBreadcrumbs(pathname, navigation.groups);
  }, [breadcrumbs, pathname, navigation.groups, navigation.registeredPaths]);

  const resolvedSearchItems = useMemo(() => {
    if (Array.isArray(searchItems)) {
      return normalizeHeaderSearchItems(
        searchItems,

        navigation.registeredPaths,

        navigation.groups,
      );
    }

    return navigation.searchItems;
  }, [
    searchItems,
    navigation.groups,
    navigation.registeredPaths,
    navigation.searchItems,
  ]);

  const normalizedNotifications = useMemo(
    () => normalizeHeaderNotifications(notifications),

    [notifications],
  );

  const unreadCount = getUnreadNotificationCount(normalizedNotifications);

  const [searchOpen, setSearchOpen] = useState(false);

  const searchTriggerRef = useRef(null);

  const openSearch = useCallback(() => {
    if (!showSearch) {
      return;
    }

    setSearchOpen(true);

    onSearchOpen?.();
  }, [showSearch, onSearchOpen]);

  const closeSearch = useCallback(() => {
    setSearchOpen(false);

    onSearchClose?.();
  }, [onSearchClose]);

  useHeaderSearchShortcut(openSearch, showSearch);

  useEffect(() => {
    setSearchOpen(false);
  }, [location.key, pathname]);

  useEffect(() => {
    if (!showSearch) {
      setSearchOpen(false);
    }
  }, [showSearch]);

  const navigateTo = useCallback(
    (path, options = EMPTY_OBJECT) => {
      const target = resolveNavigationTarget(
        path,

        navigation.groups,

        navigation.registeredPaths,
      );

      if (!target.allowed) {
        return false;
      }

      /*
       * Existing callback convention:
       * onNavigate owns navigation when supplied.
       * Returning false rejects the navigation.
       */

      if (typeof onNavigate === "function") {
        const result = onNavigate(target.path, options);

        if (result === false) {
          return false;
        }
      } else {
        navigate(
          target.path,

          {
            replace: options.replace === true,
          },
        );
      }

      setSearchOpen(false);

      return true;
    },

    [navigate, navigation.groups, navigation.registeredPaths, onNavigate],
  );

  const toggleSidebar = useCallback(() => {
    if (isDesktop) {
      const handler = onSidebarToggle ?? onToggleSidebar;

      handler?.();

      return;
    }

    const handler =
      onMobileMenuToggle ??
      onOpenMobileDrawer ??
      onSidebarToggle ??
      onToggleSidebar;

    handler?.();
  }, [
    isDesktop,
    onSidebarToggle,
    onToggleSidebar,
    onMobileMenuToggle,
    onOpenMobileDrawer,
  ]);

  const selectNotification = useCallback(
    (notification) => {
      const result = onNotificationClick?.(notification);

      if (result === false) {
        return false;
      }

      if (!notification.read) {
        onMarkNotificationRead?.(notification.id);
      }

      if (notification.path) {
        navigateTo(
          notification.path,

          {
            source: "notification",
          },
        );
      }

      return true;
    },

    [navigateTo, onNotificationClick, onMarkNotificationRead],
  );

  return {
    pathname,

    isDesktop,

    isMobile: !isDesktop,

    reducedMotion,

    navigation,

    activeItem,

    pageTitle: resolvedTitle,

    breadcrumbs: resolvedBreadcrumbs,

    searchItems: resolvedSearchItems,

    notifications: normalizedNotifications,

    unreadCount,

    user: normalizedUser,

    searchOpen,

    searchTriggerRef,

    openSearch,

    closeSearch,

    navigateTo,

    toggleSidebar,

    selectNotification,

    markAllNotificationsRead: onMarkAllNotificationsRead,

    sidebarCollapsed,

    mobileDrawerOpen,

    themeMode: theme.palette.mode,
  };
}

/* =========================================================
 * 16. Header brand
 * ======================================================= */

export const HeaderBrand = memo(function HeaderBrand({
  name = appConfig.app?.name ?? "JewelCAD Studio",

  dashboardAvailable = false,

  onNavigate,

  styles,
}) {
  const BrandIcon = resolveHeaderIcon("brand");

  const content = (
    <>
      <BrandIcon aria-hidden="true" focusable="false" sx={styles.brandIcon} />

      <Typography component="span" sx={styles.brandName}>
        {name}
      </Typography>
    </>
  );

  if (!dashboardAvailable) {
    return (
      <Box data-testid={HEADER_TEST_IDS.brand} sx={styles.brand}>
        {content}
      </Box>
    );
  }

  return (
    <Link
      component={RouterLink}
      to="/dashboard"
      aria-label={`${name} dashboard`}
      data-testid={HEADER_TEST_IDS.brand}
      onClick={(event) => {
        if (
          event.defaultPrevented ||
          event.ctrlKey ||
          event.metaKey ||
          event.shiftKey ||
          event.altKey ||
          event.button !== 0
        ) {
          return;
        }

        if (typeof onNavigate === "function") {
          event.preventDefault();

          onNavigate(
            "/dashboard",

            {
              source: "brand",
            },
          );
        }
      }}
      sx={styles.brand}
    >
      {content}
    </Link>
  );
});

/* =========================================================
 * 17. Sidebar toggle
 * ======================================================= */

export const HeaderSidebarToggle = memo(function HeaderSidebarToggle({
  isDesktop = true,

  collapsed = false,

  mobileDrawerOpen = false,

  onClick,

  onToggle,

  reducedMotion = false,

  navigationId = "jewelcad-layout-navigation",

  mobileNavigationId = "jewelcad-mobile-navigation",

  styles,
}) {
  const label = isDesktop
    ? collapsed
      ? "Expand sidebar"
      : "Collapse sidebar"
    : mobileDrawerOpen
      ? "Close navigation menu"
      : "Open navigation menu";

  const ToggleIcon = resolveHeaderIcon(
    isDesktop && !collapsed ? "menu-open" : "menu",
  );

  return (
    <Tooltip
      title={label}
      enterDelay={reducedMotion ? 0 : 300}
      slotProps={{
        transition: {
          timeout: reducedMotion ? 0 : undefined,
        },
      }}
    >
      <IconButton
        type="button"
        aria-label={label}
        aria-expanded={isDesktop ? !collapsed : mobileDrawerOpen}
        aria-controls={
          isDesktop
            ? navigationId
            : mobileNavigationId
        }
        data-testid={
          isDesktop
            ? HEADER_TEST_IDS.sidebarToggle
            : HEADER_TEST_IDS.mobileMenuToggle
        }
        onClick={onClick ?? onToggle}
        sx={styles.iconButton}
      >
        <ToggleIcon aria-hidden="true" focusable="false" />
      </IconButton>
    </Tooltip>
  );
});

/* =========================================================
 * 18. Breadcrumbs
 * ======================================================= */

export const HeaderBreadcrumbs = memo(function HeaderBreadcrumbs({
  breadcrumbs = EMPTY_ARRAY,

  onNavigate,

  styles,
}) {
  const theme = useTheme();

  const Separator =
    theme.direction === "rtl" ? ChevronLeftIcon : ChevronRightIcon;

  if (breadcrumbs.length === 0) {
    return null;
  }

  return (
    <Breadcrumbs
      id={HEADER_IDS.breadcrumbs}
      aria-label="Breadcrumb"
      data-testid={HEADER_TEST_IDS.breadcrumbs}
      maxItems={4}
      separator={<Separator aria-hidden="true" fontSize="small" />}
      sx={styles.breadcrumbs}
    >
      {breadcrumbs.map((breadcrumb, index) => {
        const key = `${breadcrumb.id}-${index}`;

        if (breadcrumb.current || !breadcrumb.clickable || !breadcrumb.path) {
          return (
            <Typography
              key={key}
              component="span"
              aria-current={breadcrumb.current ? "page" : undefined}
              sx={styles.breadcrumbText}
            >
              {breadcrumb.label}
            </Typography>
          );
        }

        return (
          <Link
            key={key}
            component={RouterLink}
            to={breadcrumb.path}
            underline="hover"
            onClick={(event) => {
              if (
                event.defaultPrevented ||
                event.ctrlKey ||
                event.metaKey ||
                event.shiftKey ||
                event.altKey ||
                event.button !== 0
              ) {
                return;
              }

              if (typeof onNavigate === "function") {
                event.preventDefault();

                onNavigate(
                  breadcrumb.path,

                  {
                    source: "breadcrumb",
                  },
                );
              }
            }}
            sx={styles.breadcrumbLink}
          >
            {breadcrumb.label}
          </Link>
        );
      })}
    </Breadcrumbs>
  );
});

/* =========================================================
 * 19. Search trigger
 * ======================================================= */

export const HeaderSearchTrigger = memo(function HeaderSearchTrigger({
  onClick,

  onOpen,

  open = false,

  triggerRef,

  reducedMotion = false,

  styles,
}) {
  const Search = resolveHeaderIcon("search");

  const isLargeScreen = useMediaQuery((theme) => theme.breakpoints.up("lg"));

  const handleOpen = onClick ?? onOpen;

  return (
    <>
      <Button
        ref={triggerRef}
        variant="outlined"
        startIcon={<Search />}
        aria-label="Search application"
        aria-hidden={!isLargeScreen}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? HEADER_IDS.searchDialog : undefined}
        data-testid={HEADER_TEST_IDS.searchTrigger}
        onClick={handleOpen}
        tabIndex={isLargeScreen ? 0 : -1}
        sx={styles.searchTrigger}
      >
        <Typography component="span" variant="body2" noWrap>
          Search modules...
        </Typography>

        <Box component="kbd" aria-hidden="true" sx={styles.shortcut}>
          Ctrl / ⌘ K
        </Box>
      </Button>

      <Tooltip title="Search application" enterDelay={reducedMotion ? 0 : 300}>
        <IconButton
          type="button"
          aria-label="Search application"
          aria-hidden={isLargeScreen}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={open ? HEADER_IDS.searchDialog : undefined}
          onClick={handleOpen}
          tabIndex={isLargeScreen ? -1 : 0}
          sx={[styles.iconButton, styles.mobileSearchTrigger]}
        >
          <Search aria-hidden="true" focusable="false" />
        </IconButton>
      </Tooltip>
    </>
  );
});

/* =========================================================
 * 20. Navigation search dialog
 * ======================================================= */

export const HeaderSearchDialog = memo(function HeaderSearchDialog({
  open = false,

  onClose,

  items = EMPTY_ARRAY,

  searchItems,

  onNavigate,

  onSelect,

  maximumResults = NAVIGATION_SEARCH_CONFIG.maximumResults,

  reducedMotion = false,

  styles,
}) {
  const [query, setQuery] = useState("");

  const [selectedIndex, setSelectedIndex] = useState(0);

  const inputRef = useRef(null);

  const resultRefs = useRef([]);

  const source = searchItems ?? items;

  const results = useMemo(
    () =>
      searchHeaderItems(
        query,

        source,

        {
          limit: maximumResults,
        },
      ),

    [query, source, maximumResults],
  );

  const activeIndex =
    results.length === 0 ? -1 : Math.min(selectedIndex, results.length - 1);

  const Search = resolveHeaderIcon("search");

  const Close = resolveHeaderIcon("close");

  useEffect(() => {
    if (!open) {
      setQuery("");

      setSelectedIndex(0);
    }
  }, [open]);

  useEffect(() => {
    if (open && activeIndex >= 0) {
      resultRefs.current[activeIndex]?.scrollIntoView?.({
        block: "nearest",

        behavior: "auto",
      });
    }
  }, [open, activeIndex]);

  const selectItem = useCallback(
    (item) => {
      if (!item || item.available !== true || item.disabled === true) {
        return;
      }

      let result;

      if (typeof onSelect === "function") {
        result = onSelect(item);
      } else if (typeof onNavigate === "function") {
        result = onNavigate(
          item.path,

          {
            source: "header-search",
          },
        );
      } else {
        return;
      }

      if (result !== false) {
        onClose?.();
      }
    },

    [onClose, onNavigate, onSelect],
  );

  function handleKeyDown(event) {
    if (event.nativeEvent?.isComposing) {
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();

      setSelectedIndex((previous) =>
        Math.min(
          previous + 1,

          Math.max(0, results.length - 1),
        ),
      );
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();

      setSelectedIndex((previous) => Math.max(0, previous - 1));
    }

    if (event.key === "Enter" && activeIndex >= 0) {
      event.preventDefault();

      selectItem(results[activeIndex]);
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      scroll="paper"
      aria-labelledby={HEADER_IDS.searchTitle}
      transitionDuration={reducedMotion ? 0 : undefined}
      data-testid={HEADER_TEST_IDS.searchDialog}
      slotProps={{
        paper: {
          id: HEADER_IDS.searchDialog,

          sx: styles.searchDialog,
        },

        transition: {
          onEntered: () => {
            inputRef.current?.focus();
          },
        },
      }}
    >
      <DialogTitle id={HEADER_IDS.searchTitle} sx={styles.searchDialogTitle}>
        <Typography component="span" fontWeight={650}>
          Search JewelCAD Studio
        </Typography>

        <IconButton
          aria-label="Close search"
          onClick={onClose}
          sx={styles.iconButton}
        >
          <Close aria-hidden="true" />
        </IconButton>
      </DialogTitle>

      <DialogContent
        sx={{
          px: 2,

          pb: 2,
        }}
      >
        <TextField
          id={HEADER_IDS.searchInput}
          inputRef={inputRef}
          autoFocus
          fullWidth
          size="small"
          value={query}
          placeholder="Search modules, tools and pages"
          onChange={(event) => {
            setQuery(event.target.value);

            setSelectedIndex(0);
          }}
          onKeyDown={handleKeyDown}
          data-testid={HEADER_TEST_IDS.searchInput}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <Search aria-hidden="true" fontSize="small" />
                </InputAdornment>
              ),
            },

            htmlInput: {
              role: "combobox",

              "aria-label": "Search application modules",

              "aria-autocomplete": "list",

              "aria-expanded": results.length > 0,

              "aria-controls": HEADER_IDS.searchResults,

              "aria-activedescendant":
                activeIndex >= 0
                  ? `jewelcad-search-result-${activeIndex}`
                  : undefined,

              autoComplete: "off",

              maxLength: NAVIGATION_SEARCH_CONFIG.maximumLength,
            },
          }}
          sx={styles.searchInput}
        />

        <Box
          role="status"
          aria-live="polite"
          sx={{
            position: "absolute",

            width: 1,

            height: 1,

            overflow: "hidden",

            clip: "rect(0, 0, 0, 0)",
          }}
        >
          {`${results.length} search results`}
        </Box>

        <List
          id={HEADER_IDS.searchResults}
          role="listbox"
          aria-label="Navigation search results"
          data-testid={HEADER_TEST_IDS.searchResults}
          disablePadding
          sx={styles.searchResults}
        >
          {results.map((item, index) => {
            const ItemIcon = resolveHeaderIcon(item.iconKey, item.icon);

            return (
              <ListItemButton
                key={item.id}
                id={`jewelcad-search-result-${index}`}
                ref={(element) => {
                  resultRefs.current[index] = element;
                }}
                role="option"
                tabIndex={-1}
                aria-selected={index === activeIndex}
                selected={index === activeIndex}
                data-testid={HEADER_TEST_IDS.searchItem}
                onMouseEnter={() => {
                  setSelectedIndex(index);
                }}
                onMouseDown={(event) => {
                  event.preventDefault();
                }}
                onClick={() => {
                  selectItem(item);
                }}
                sx={styles.searchItem}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 38,

                    color: "primary.main",
                  }}
                >
                  <ItemIcon aria-hidden="true" fontSize="small" />
                </ListItemIcon>

                <ListItemText
                  primary={item.label}
                  secondary={item.category || item.description || undefined}
                  slotProps={{
                    primary: {
                      fontWeight: 550,

                      fontSize: "0.875rem",
                    },

                    secondary: {
                      fontSize: "0.75rem",
                    },
                  }}
                />
              </ListItemButton>
            );
          })}
        </List>

        {results.length === 0 && (
          <Box sx={styles.emptyState}>
            <Search
              aria-hidden="true"
              sx={{
                fontSize: 32,

                mb: 1,
              }}
            />

            <Typography variant="body2">
              {query.trim()
                ? "No available modules found."
                : "Start typing to search available modules."}
            </Typography>
          </Box>
        )}

        <Divider sx={{ my: 1.5 }} />

        <Stack
          direction="row"
          spacing={1}
          useFlexGap
          flexWrap="wrap"
          alignItems="center"
        >
          <Chip size="small" variant="outlined" label="↑ ↓ Navigate" />

          <Chip size="small" variant="outlined" label="Enter Select" />

          <Chip size="small" variant="outlined" label="Esc Close" />
        </Stack>
      </DialogContent>
    </Dialog>
  );
});

/* =========================================================
 * 21. Theme switcher
 * ======================================================= */

export const HeaderThemeSwitcher = memo(function HeaderThemeSwitcher({
  mode = HEADER_THEME_MODES.SYSTEM,

  themeMode,

  onChange,

  onThemeModeChange,

  disabled = false,

  reducedMotion = false,

  styles,
}) {
  const theme = useTheme();

  const [anchorEl, setAnchorEl] = useState(null);

  const open = Boolean(anchorEl);

  const selectedMode = normalizeHeaderThemeMode(themeMode ?? mode);

  const ThemeIcon = resolveHeaderThemeIcon(selectedMode);

  const options = [
    {
      id: HEADER_THEME_MODES.LIGHT,

      label: "Light mode",
    },

    {
      id: HEADER_THEME_MODES.DARK,

      label: "Dark mode",
    },

    {
      id: HEADER_THEME_MODES.SYSTEM,

      label: "System preference",
    },
  ];

  function closeMenu() {
    setAnchorEl(null);
  }

  function selectMode(nextMode) {
    const handler = onChange ?? onThemeModeChange;

    handler?.(nextMode);

    closeMenu();
  }

  return (
    <>
      <Tooltip title="Change appearance">
        <Box component="span">
          <IconButton
            type="button"
            disabled={disabled}
            aria-label={`Change theme. Current theme: ${selectedMode}`}
            aria-haspopup="menu"
            aria-expanded={open}
            aria-controls={open ? HEADER_IDS.themeMenu : undefined}
            data-testid={HEADER_TEST_IDS.themeSwitcher}
            onClick={(event) => {
              setAnchorEl(event.currentTarget);
            }}
            sx={styles.iconButton}
          >
            <ThemeIcon aria-hidden="true" />
          </IconButton>
        </Box>
      </Tooltip>

      <Menu
        id={HEADER_IDS.themeMenu}
        anchorEl={anchorEl}
        open={open}
        onClose={closeMenu}
        transitionDuration={reducedMotion ? 0 : undefined}
        anchorOrigin={{
          vertical: "bottom",

          horizontal: theme.direction === "rtl" ? "left" : "right",
        }}
        transformOrigin={{
          vertical: "top",

          horizontal: theme.direction === "rtl" ? "left" : "right",
        }}
        slotProps={{
          paper: {
            sx: styles.menuPaper,
          },

          list: {
            "aria-label": "Appearance settings",
          },
        }}
      >
        {options.map((option) => {
          const OptionIcon = resolveHeaderThemeIcon(option.id);

          return (
            <MenuItem
              key={option.id}
              role="menuitemradio"
              aria-checked={selectedMode === option.id}
              selected={selectedMode === option.id}
              onClick={() => {
                selectMode(option.id);
              }}
              sx={styles.menuItem}
            >
              <ListItemIcon>
                <OptionIcon fontSize="small" aria-hidden="true" />
              </ListItemIcon>

              <ListItemText primary={option.label} />

              {selectedMode === option.id && (
                <CheckCircleOutlineIcon
                  color="primary"
                  fontSize="small"
                  aria-hidden="true"
                />
              )}
            </MenuItem>
          );
        })}
      </Menu>
    </>
  );
});

/* =========================================================
 * 22. Notifications
 * ======================================================= */

export const HeaderNotifications = memo(function HeaderNotifications({
  notifications = EMPTY_ARRAY,

  unreadCount,

  onNotificationClick,

  onMarkAllRead,

  onMarkAllNotificationsRead,

  maximumVisibleNotifications = HEADER_DEFAULTS.maximumVisibleNotifications,

  reducedMotion = false,

  styles,
}) {
  const theme = useTheme();

  const [anchorEl, setAnchorEl] = useState(null);

  const open = Boolean(anchorEl);

  const count =
    Number.isSafeInteger(unreadCount) && unreadCount >= 0
      ? unreadCount
      : getUnreadNotificationCount(notifications);

  const NotificationIcon = resolveHeaderIcon("notifications");

  const markAllRead = onMarkAllRead ?? onMarkAllNotificationsRead;

  const visibleNotifications = notifications.slice(
    0,

    Math.max(1, maximumVisibleNotifications),
  );

  function closeMenu() {
    setAnchorEl(null);
  }

  return (
    <>
      <Tooltip title="Notifications">
        <IconButton
          type="button"
          aria-label={`Notifications, ${count} unread`}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={open ? HEADER_IDS.notificationMenu : undefined}
          data-testid={HEADER_TEST_IDS.notifications}
          onClick={(event) => {
            setAnchorEl(event.currentTarget);
          }}
          sx={styles.iconButton}
        >
          <Badge
            badgeContent={count}
            max={HEADER_DEFAULTS.maximumNotificationCount}
            color="error"
            invisible={count === 0}
          >
            <NotificationIcon aria-hidden="true" />
          </Badge>
        </IconButton>
      </Tooltip>

      <Menu
        id={HEADER_IDS.notificationMenu}
        anchorEl={anchorEl}
        open={open}
        onClose={closeMenu}
        transitionDuration={reducedMotion ? 0 : undefined}
        anchorOrigin={{
          vertical: "bottom",

          horizontal: theme.direction === "rtl" ? "left" : "right",
        }}
        transformOrigin={{
          vertical: "top",

          horizontal: theme.direction === "rtl" ? "left" : "right",
        }}
        data-testid={HEADER_TEST_IDS.notificationMenu}
        slotProps={{
          paper: {
            sx: styles.notificationPaper,
          },

          list: {
            "aria-label": "Application notifications",
          },
        }}
      >
        <MenuItem
          disabled
          sx={{
            ...styles.notificationHeader,

            "&.Mui-disabled": {
              opacity: 1,
            },
          }}
        >
          <Typography fontWeight={650}>Notifications</Typography>

          <Chip size="small" label={`${count} unread`} variant="outlined" />
        </MenuItem>

        {typeof markAllRead === "function" && count > 0 && (
          <MenuItem
            onClick={() => {
              markAllRead();
            }}
            sx={styles.menuItem}
          >
            <ListItemIcon>
              <CheckCircleOutlineIcon fontSize="small" aria-hidden="true" />
            </ListItemIcon>
            Mark all as read
          </MenuItem>
        )}

        <Divider />

        {visibleNotifications.length === 0 && (
          <MenuItem
            disabled
            sx={{
              ...styles.emptyState,

              justifyContent: "center",

              "&.Mui-disabled": {
                opacity: 1,
              },
            }}
          >
            No notifications
          </MenuItem>
        )}

        {visibleNotifications.map((notification) => {
          const TypeIcon = resolveHeaderIcon(notification.type);

          return (
            <MenuItem
              key={notification.id}
              data-testid={HEADER_TEST_IDS.notificationItem}
              aria-label={`${
                notification.read ? "Read" : "Unread"
              } notification: ${notification.title}`}
              disabled={typeof onNotificationClick !== "function"}
              onClick={() => {
                const result = onNotificationClick?.(notification);

                if (result !== false) {
                  closeMenu();
                }
              }}
              sx={[
                styles.notificationItem,

                !notification.read && styles.notificationUnread,
              ]}
            >
              <ListItemIcon
                sx={{
                  minWidth: 28,

                  mt: 0.5,

                  color: `${notification.type}.main`,
                }}
              >
                <TypeIcon aria-hidden="true" fontSize="small" />
              </ListItemIcon>

              <Box
                sx={{
                  flex: 1,

                  minWidth: 0,
                }}
              >
                <Typography
                  variant="body2"
                  fontWeight={notification.read ? 400 : 650}
                  sx={{
                    overflowWrap: "anywhere",
                  }}
                >
                  {notification.title}
                </Typography>

                {notification.message && (
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{
                      display: "block",

                      mt: 0.25,

                      overflowWrap: "anywhere",
                    }}
                  >
                    {notification.message}
                  </Typography>
                )}

                {notification.createdAt !== null && (
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{
                      display: "block",

                      mt: 0.5,
                    }}
                  >
                    {formatHeaderNotificationDate(notification.createdAt)}
                  </Typography>
                )}
              </Box>

              {!notification.read && (
                <Box
                  aria-hidden="true"
                  sx={{
                    width: 7,

                    height: 7,

                    mt: 1,

                    borderRadius: "50%",

                    backgroundColor: "primary.main",

                    flexShrink: 0,
                  }}
                />
              )}
            </MenuItem>
          );
        })}
      </Menu>
    </>
  );
});

/* =========================================================
 * 23. Profile menu
 *
 * Profile and logout actions are supplied by the parent.
 * No authentication state is simulated or modified.
 * ======================================================= */

export const HeaderProfile = memo(function HeaderProfile({
  user,

  onProfileClick,

  onSettingsClick,

  onLogout,

  settingsAvailable = false,

  onNavigate,

  reducedMotion = false,

  styles,
}) {
  const theme = useTheme();

  const [anchorEl, setAnchorEl] = useState(null);

  const open = Boolean(anchorEl);

  const ProfileIcon = resolveHeaderIcon("profile");

  const SettingsIcon = resolveHeaderIcon("settings");

  const LogoutIcon = resolveHeaderIcon("logout");

  const profileAvailable = typeof onProfileClick === "function";

  const logoutAvailable = Boolean(user) && typeof onLogout === "function";

  const canOpenSettings =
    settingsAvailable &&
    (typeof onSettingsClick === "function" || typeof onNavigate === "function");

  function closeMenu() {
    setAnchorEl(null);
  }

  function handleAction(callback) {
    closeMenu();

    callback?.();
  }

  return (
    <>
      <Button
        type="button"
        aria-label={user ? `Account menu for ${user.name}` : "Account menu"}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? HEADER_IDS.profileMenu : undefined}
        data-testid={HEADER_TEST_IDS.profile}
        onClick={(event) => {
          setAnchorEl(event.currentTarget);
        }}
        sx={styles.profileButton}
      >
        <Avatar src={user?.avatar || undefined} alt="" sx={styles.avatar}>
          {user?.initials || (
            <ProfileIcon fontSize="small" aria-hidden="true" />
          )}
        </Avatar>

        {user && (
          <Box sx={styles.profileText}>
            <Typography component="span" sx={styles.profileName}>
              {user.name}
            </Typography>

            {user.role && (
              <Typography component="span" sx={styles.profileRole}>
                {user.role}
              </Typography>
            )}
          </Box>
        )}

        <KeyboardArrowDownIcon
          aria-hidden="true"
          sx={{
            display: {
              xs: "none",
              md: "block",
            },

            fontSize: 16,

            color: "text.secondary",
          }}
        />
      </Button>

      <Menu
        id={HEADER_IDS.profileMenu}
        anchorEl={anchorEl}
        open={open}
        onClose={closeMenu}
        transitionDuration={reducedMotion ? 0 : undefined}
        anchorOrigin={{
          vertical: "bottom",

          horizontal: theme.direction === "rtl" ? "left" : "right",
        }}
        transformOrigin={{
          vertical: "top",

          horizontal: theme.direction === "rtl" ? "left" : "right",
        }}
        data-testid={HEADER_TEST_IDS.profileMenu}
        slotProps={{
          paper: {
            sx: {
              ...styles.menuPaper,

              minWidth: 220,
            },
          },

          list: {
            "aria-label": "Account actions",
          },
        }}
      >
        <MenuItem
          disabled
          sx={{
            alignItems: "flex-start",

            whiteSpace: "normal",

            "&.Mui-disabled": {
              opacity: 1,
            },
          }}
        >
          <Box
            sx={{
              minWidth: 0,

              overflowWrap: "anywhere",
            }}
          >
            <Typography variant="body2" fontWeight={650}>
              {user?.name ?? "Guest"}
            </Typography>

            {user?.email && (
              <Typography variant="caption" color="text.secondary">
                {user.email}
              </Typography>
            )}

            {user?.role && (
              <Typography
                variant="caption"
                color="text.secondary"
                display="block"
              >
                {user.role}
              </Typography>
            )}
          </Box>
        </MenuItem>

        <Divider />

        <MenuItem
          disabled={!profileAvailable}
          onClick={() => {
            handleAction(onProfileClick);
          }}
          sx={styles.menuItem}
        >
          <ListItemIcon>
            <ProfileIcon fontSize="small" aria-hidden="true" />
          </ListItemIcon>
          My profile
        </MenuItem>

        <MenuItem
          disabled={!canOpenSettings}
          onClick={() => {
            handleAction(() => {
              if (typeof onSettingsClick === "function") {
                onSettingsClick();
              } else {
                onNavigate?.(
                  "/settings",

                  {
                    source: "profile-menu",
                  },
                );
              }
            });
          }}
          sx={styles.menuItem}
        >
          <ListItemIcon>
            <SettingsIcon fontSize="small" aria-hidden="true" />
          </ListItemIcon>
          Settings
        </MenuItem>

        {logoutAvailable && (
          <MenuItem
            onClick={() => {
              handleAction(onLogout);
            }}
            sx={[
              styles.menuItem,

              {
                color: "error.main",
              },
            ]}
          >
            <ListItemIcon
              sx={{
                color: "inherit",
              }}
            >
              <LogoutIcon fontSize="small" aria-hidden="true" />
            </ListItemIcon>
            Sign out
          </MenuItem>
        )}
      </Menu>
    </>
  );
});

/* =========================================================
 * 24. Main Header component
 * ======================================================= */

export const Header = memo(function Header({
  id = HEADER_IDS.root,

  variant = HEADER_DEFAULTS.variant,

  applicationName,

  pageTitle,

  title,

  pathname,

  navigationGroups = APP_NAVIGATION_GROUPS,

  groups,

  registeredPaths = DEFAULT_REGISTERED_PATHS,

  featureFlags,

  currentRoles,

  enforceRoles = false,

  enforceFeatureFlags = true,

  showUnavailableModules = true,

  breadcrumbs,

  searchItems,

  notifications = EMPTY_ARRAY,

  unreadNotificationCount,

  user,

  currentUser,

  themeMode,

  onThemeModeChange,

  onThemeChange,

  sidebarCollapsed = false,

  collapsed,

  mobileDrawerOpen = false,

  isDesktop,

  onSidebarToggle,

  onToggleSidebar,

  onMobileMenuToggle,

  onOpenMobileDrawer,

  onNavigate,

  onSearchOpen,

  onSearchClose,

  onNotificationClick,

  onMarkNotificationRead,

  onMarkAllNotificationsRead,

  onProfileClick,

  onSettingsClick,

  onLogout,

  showBrand = HEADER_DEFAULTS.showBrand,

  showSidebarToggle = HEADER_DEFAULTS.showSidebarToggle,

  showSearch = HEADER_DEFAULTS.showSearch,

  showBreadcrumbs = HEADER_DEFAULTS.showBreadcrumbs,

  showThemeSwitcher = HEADER_DEFAULTS.showThemeSwitcher,

  showNotifications = HEADER_DEFAULTS.showNotifications,

  showProfile = HEADER_DEFAULTS.showProfile,

  sticky = HEADER_DEFAULTS.sticky,

  desktopBreakpoint = HEADER_DEFAULTS.desktopBreakpoint,

  reducedMotion,

  dimensions,

  navigationId,

  mobileNavigationId,

  maximumSearchResults = HEADER_DEFAULTS.maximumSearchResults,

  actions,

  headerActions,

  children,

  sx,
}) {
  const theme = useTheme();

  const resolvedVariant = normalizeHeaderVariant(variant);

  const controller = useHeaderController({
    navigationGroups: groups ?? navigationGroups,

    registeredPaths,

    featureFlags,

    currentRoles,

    enforceRoles,

    enforceFeatureFlags,

    showUnavailableModules,

    searchItems,

    breadcrumbs,

    pageTitle,

    title,

    pathname,

    user: user ?? currentUser,

    notifications,

    onNavigate,

    onSearchOpen,

    onSearchClose,

    onNotificationClick,

    onMarkNotificationRead,

    onMarkAllNotificationsRead,

    onSidebarToggle,

    onToggleSidebar,

    onMobileMenuToggle,

    onOpenMobileDrawer,

    sidebarCollapsed: collapsed ?? sidebarCollapsed,

    mobileDrawerOpen,

    desktopBreakpoint,

    isDesktop,

    reducedMotion,

    showSearch,
  });

  const themePreference = useHeaderThemePreference({
    themeMode,

    onThemeModeChange,

    onThemeChange,
  });

  const styles = useMemo(
    () =>
      createHeaderStyles(
        theme,

        {
          dimensions,

          variant: resolvedVariant,

          reducedMotion: controller.reducedMotion,
        },
      ),

    [theme, dimensions, resolvedVariant, controller.reducedMotion],
  );

  const dashboardAvailable =
    findNavigationItemByPath(
      "/dashboard",

      controller.navigation.groups,
    )?.available === true;

  const settingsAvailable =
    findNavigationItemByPath(
      "/settings",

      controller.navigation.groups,
    )?.available === true;

  const customActions = actions ?? headerActions;

  return (
    <>
      <AppBar
        component="header"
        id={id}
        position={sticky ? "sticky" : "static"}
        elevation={0}
        color="inherit"
        data-testid={HEADER_TEST_IDS.root}
        data-header-version={HEADER_VERSION}
        data-variant={resolvedVariant}
        data-theme={controller.themeMode}
        data-device={controller.isDesktop ? "desktop" : "mobile"}
        data-sidebar-collapsed={String(controller.sidebarCollapsed)}
        data-reduced-motion={String(controller.reducedMotion)}
        data-navigation-version={controller.navigation.version}
        sx={[styles.root, ...normalizeSx(sx)]}
      >
        <Toolbar
          id={HEADER_IDS.toolbar}
          disableGutters
          data-testid={HEADER_TEST_IDS.toolbar}
          sx={styles.toolbar}
        >
          <Box sx={styles.leading}>
            {showSidebarToggle && (
              <HeaderSidebarToggle
                isDesktop={controller.isDesktop}
                collapsed={controller.sidebarCollapsed}
                mobileDrawerOpen={controller.mobileDrawerOpen}
                navigationId={navigationId}
                mobileNavigationId={mobileNavigationId}
                onClick={controller.toggleSidebar}
                reducedMotion={controller.reducedMotion}
                styles={styles}
              />
            )}

            {showBrand && (
              <HeaderBrand
                name={applicationName}
                dashboardAvailable={dashboardAvailable}
                onNavigate={controller.navigateTo}
                styles={styles}
              />
            )}

            {showBrand && (
              <Divider
                orientation="vertical"
                flexItem
                aria-hidden="true"
                sx={{
                  display: {
                    xs: "none",
                    lg: "block",
                  },

                  my: 2,
                }}
              />
            )}

            <Box sx={styles.titleGroup}>
              {showBreadcrumbs && (
                <HeaderBreadcrumbs
                  breadcrumbs={controller.breadcrumbs}
                  onNavigate={controller.navigateTo}
                  styles={styles}
                />
              )}

              <Typography
                component="div"
                data-testid={HEADER_TEST_IDS.title}
                sx={styles.title}
              >
                {controller.pageTitle}
              </Typography>
            </Box>
          </Box>

          <Box sx={styles.actions}>
            {showSearch && (
              <HeaderSearchTrigger
                triggerRef={controller.searchTriggerRef}
                open={controller.searchOpen}
                onClick={controller.openSearch}
                reducedMotion={controller.reducedMotion}
                styles={styles}
              />
            )}

            {showThemeSwitcher && (
              <HeaderThemeSwitcher
                mode={themePreference.mode}
                onChange={themePreference.setMode}
                disabled={!themePreference.canChangeTheme}
                reducedMotion={controller.reducedMotion}
                styles={styles}
              />
            )}

            {showNotifications && (
              <HeaderNotifications
                notifications={controller.notifications}
                unreadCount={unreadNotificationCount ?? controller.unreadCount}
                onNotificationClick={controller.selectNotification}
                onMarkAllRead={controller.markAllNotificationsRead}
                reducedMotion={controller.reducedMotion}
                styles={styles}
              />
            )}

            {customActions}

            {showProfile && (
              <HeaderProfile
                user={controller.user}
                onProfileClick={onProfileClick}
                onSettingsClick={onSettingsClick}
                settingsAvailable={settingsAvailable}
                onNavigate={controller.navigateTo}
                onLogout={onLogout}
                reducedMotion={controller.reducedMotion}
                styles={styles}
              />
            )}
          </Box>
        </Toolbar>

        {children}
      </AppBar>

      {showSearch && (
        <HeaderSearchDialog
          open={controller.searchOpen}
          onClose={controller.closeSearch}
          items={controller.searchItems}
          onNavigate={controller.navigateTo}
          maximumResults={maximumSearchResults}
          reducedMotion={controller.reducedMotion}
          styles={styles}
        />
      )}
    </>
  );
});

Header.displayName = "Header";

/* =========================================================
 * 25. Header variants
 * ======================================================= */

export const StandardHeader = memo(function StandardHeader(props) {
  return <Header {...props} variant={HEADER_VARIANTS.STANDARD} />;
});

export const CompactHeader = memo(function CompactHeader({
  showBrand = false,

  showBreadcrumbs = false,

  ...props
}) {
  return (
    <Header
      {...props}
      variant={HEADER_VARIANTS.COMPACT}
      showBrand={showBrand}
      showBreadcrumbs={showBreadcrumbs}
    />
  );
});

export const WorkspaceHeader = memo(function WorkspaceHeader({
  showBrand = false,

  showBreadcrumbs = false,

  showNotifications = false,

  ...props
}) {
  return (
    <Header
      {...props}
      variant={HEADER_VARIANTS.WORKSPACE}
      showBrand={showBrand}
      showBreadcrumbs={showBreadcrumbs}
      showNotifications={showNotifications}
    />
  );
});

/* =========================================================
 * 26. Header configuration validation
 * ======================================================= */

export function validateHeaderConfiguration(options = EMPTY_OBJECT) {
  const errors = [];

  const warnings = [];

  if (!isObject(options)) {
    return Object.freeze({
      valid: false,

      errors: Object.freeze(["Header configuration must be an object."]),

      warnings: Object.freeze([]),
    });
  }

  if (
    options.variant !== undefined &&
    !Object.values(HEADER_VARIANTS).includes(options.variant)
  ) {
    errors.push("Unsupported header variant.");
  }

  if (
    options.registeredPaths !== undefined &&
    !Array.isArray(options.registeredPaths) &&
    !(options.registeredPaths instanceof Set)
  ) {
    errors.push("Registered paths must be an array or Set.");
  }

  const arrayProperties = [
    "navigationGroups",
    "groups",
    "searchItems",
    "breadcrumbs",
    "notifications",
  ];

  for (const property of arrayProperties) {
    if (options[property] !== undefined && !Array.isArray(options[property])) {
      errors.push(`${property} must be an array.`);
    }
  }

  const booleanProperties = [
    "showBrand",
    "showSidebarToggle",
    "showSearch",
    "showBreadcrumbs",
    "showThemeSwitcher",
    "showNotifications",
    "showProfile",
    "showUnavailableModules",
    "enforceRoles",
    "enforceFeatureFlags",
    "sticky",
    "reducedMotion",
    "sidebarCollapsed",
    "mobileDrawerOpen",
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
    "onSidebarToggle",
    "onToggleSidebar",
    "onMobileMenuToggle",
    "onOpenMobileDrawer",
    "onSearchOpen",
    "onSearchClose",
    "onThemeModeChange",
    "onThemeChange",
    "onNotificationClick",
    "onMarkNotificationRead",
    "onMarkAllNotificationsRead",
    "onProfileClick",
    "onSettingsClick",
    "onLogout",
  ];

  for (const property of callbackProperties) {
    if (
      options[property] !== undefined &&
      typeof options[property] !== "function"
    ) {
      errors.push(`${property} must be a function.`);
    }
  }

  if (
    options.maximumSearchResults !== undefined &&
    (!Number.isSafeInteger(options.maximumSearchResults) ||
      options.maximumSearchResults < 1)
  ) {
    errors.push("Maximum search results must be a positive integer.");
  }

  if (
    options.enforceRoles === true &&
    !options.currentRoles &&
    !options.user &&
    !options.currentUser
  ) {
    warnings.push(
      "Role filtering is enabled without a supplied user or role list.",
    );
  }

  const navigation = createHeaderNavigationConfig({
    ...options,

    navigationGroups: options.groups ?? options.navigationGroups,
  });

  if (navigation.availableItems.length === 0) {
    warnings.push("No available registered navigation modules.");
  }

  return Object.freeze({
    valid: errors.length === 0,

    errors: Object.freeze(errors),

    warnings: Object.freeze(warnings),

    navigationStatistics: navigation.statistics,
  });
}

/* =========================================================
 * 27. Header diagnostics
 * ======================================================= */

export function getHeaderDiagnostics(options = EMPTY_OBJECT) {
  const navigation = createHeaderNavigationConfig(options);

  return Object.freeze({
    version: HEADER_VERSION,

    navigationVersion: navigation.version,

    defaults: HEADER_DEFAULTS,

    variants: HEADER_VARIANTS,

    navigationStatistics: navigation.statistics,

    features: Object.freeze({
      centralizedNavigation: true,

      centralizedIconRegistry: true,

      registeredRouteValidation: true,

      nestedRouteMatching: true,

      featureFlagIntegration: true,

      optionalRoleFiltering: true,

      serverAuthorization: false,

      centralizedSearch: true,

      breadcrumbs: true,

      keyboardSearchShortcut: true,

      searchKeyboardNavigation: true,

      themeSwitcher: true,

      controlledNotifications: true,

      controlledProfileActions: true,

      simulatedAuthentication: false,

      simulatedNotifications: false,

      responsiveHeader: true,

      reducedMotionSupport: true,

      rtlSupport: true,

      crossLayoutComponentImports: false,

      compatibilityVerified: false,

      runtimeVerified: false,

      browserVerified: false,

      accessibilityCertified: false,
    }),
  });
}

/* =========================================================
 * 28. Header self-checks
 * ======================================================= */

export function runHeaderSelfChecks() {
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

  const defaultNavigation = createHeaderNavigationConfig();

  check(
    "Default configuration is valid",

    () => validateHeaderConfiguration().valid,
  );

  check(
    "Header uses centralized path normalization",

    () => normalizeHeaderPath === normalizeNavigationPath,
  );

  check(
    "Header uses centralized route validation",

    () => isRegisteredHeaderPath === isRegisteredNavigationPath,
  );

  check(
    "Header uses centralized active route matching",

    () => isHeaderRouteActive === isNavigationPathActive,
  );

  check(
    "Dashboard is available by default",

    () =>
      defaultNavigation.availableItems.length === 1 &&
      defaultNavigation.availableItems[0].path === "/dashboard",
  );

  check(
    "Unregistered workspace cannot be enabled by a feature flag",

    () =>
      createHeaderNavigationConfig({
        featureFlags: {
          cadWorkspace: true,
        },
      }).availableItems.length === 1,
  );

  check(
    "Disabled workspace feature prevents navigation",

    () =>
      !createHeaderNavigationConfig({
        registeredPaths: ["/dashboard", "/workspace"],

        featureFlags: {
          cadWorkspace: false,
        },
      }).availableItems.some((item) => item.path === "/workspace"),
  );

  check(
    "Registered workspace with enabled feature is available",

    () =>
      createHeaderNavigationConfig({
        registeredPaths: ["/dashboard", "/workspace"],

        featureFlags: {
          cadWorkspace: true,
        },
      }).availableItems.some((item) => item.path === "/workspace"),
  );

  check(
    "Default search returns dashboard",

    () =>
      searchHeaderItems(
        "dashboard",

        defaultNavigation.searchItems,
      )[0]?.id === "dashboard",
  );

  check(
    "Unavailable modules are excluded from search",

    () =>
      searchHeaderItems(
        "workspace",

        defaultNavigation.searchItems,
      ).length === 0,
  );

  check(
    "External search metadata cannot enable unavailable routes",

    () =>
      normalizeHeaderSearchItems(
        [
          {
            id: "workspace",

            label: "Workspace",

            path: "/workspace",

            available: true,
          },
        ],

        ["/dashboard", "/workspace"],

        defaultNavigation.groups,
      ).length === 0,
  );

  check(
    "Unregistered search routes are rejected",

    () =>
      normalizeHeaderSearchItems([
        {
          id: "help",

          label: "Help",

          path: "/help",
        },
      ]).length === 0,
  );

  check(
    "External URLs are rejected",

    () => normalizeHeaderPath("https://example.com") === null,
  );

  check(
    "Nested route matching works",

    () => isHeaderRouteActive("/projects", "/projects/123"),
  );

  check(
    "Partial route segments are rejected",

    () => !isHeaderRouteActive("/projects", "/projects-old"),
  );

  check(
    "Invalid theme mode falls back to system",

    () => normalizeHeaderThemeMode("invalid") === "system",
  );

  check(
    "Dark theme is supported",

    () => normalizeHeaderThemeMode("dark") === "dark",
  );

  check(
    "No user is fabricated",

    () => normalizeHeaderUser(null) === null,
  );

  check(
    "User initials are generated",

    () => getHeaderUserInitials("Jewel Designer") === "JD",
  );

  check(
    "Empty notifications remain empty",

    () => normalizeHeaderNotifications().length === 0,
  );

  check(
    "Unread notification count is correct",

    () =>
      getUnreadNotificationCount([
        { read: false },
        { read: true },
        { read: false },
      ]) === 2,
  );

  check(
    "Duplicate notification IDs are removed",

    () =>
      normalizeHeaderNotifications([
        {
          id: "1",

          title: "First",
        },

        {
          id: "1",

          title: "Duplicate",
        },
      ]).length === 1,
  );

  check(
    "Invalid notification dates are rejected",

    () =>
      normalizeHeaderNotification({
        title: "Notification",

        createdAt: "invalid",
      }).createdAt === null,
  );

  check(
    "Unavailable breadcrumb links are disabled",

    () =>
      normalizeHeaderBreadcrumbs(
        [
          {
            label: "Workspace",

            path: "/workspace",
          },

          {
            label: "Current page",
          },
        ],

        DEFAULT_REGISTERED_PATHS,

        defaultNavigation.groups,
      )[0]?.clickable === false,
  );

  check(
    "Dashboard breadcrumb is current",

    () =>
      createHeaderBreadcrumbs(
        "/dashboard",

        defaultNavigation.groups,
      ).at(-1)?.current === true,
  );

  check(
    "Centralized dashboard icon resolves",

    () => Boolean(resolveHeaderIcon("dashboard")),
  );

  check(
    "Unknown icon has a safe fallback",

    () => Boolean(resolveHeaderIcon("unknown-icon")),
  );

  const passedCount = checks.filter((result) => result.passed).length;

  return Object.freeze({
    passed: passedCount === checks.length,

    total: checks.length,

    passedCount,

    failedCount: checks.length - passedCount,

    checks: Object.freeze(checks),

    runtimeVerified: false,

    compatibilityVerified: false,
  });
}

/* =========================================================
 * 29. Public compatibility exports
 * ======================================================= */

export const AppHeader = Header;

export const ApplicationHeader = Header;

export const AppLayoutHeader = Header;

export const LayoutHeader = Header;

export const validateHeader = validateHeaderConfiguration;

export const getHeaderDimensions = resolveHeaderDimensions;

export const getHeaderSearchResults = searchHeaderItems;

export const normalizeHeaderProfile = normalizeHeaderUser;

export const getUserInitials = getHeaderUserInitials;

export const getUnreadCount = getUnreadNotificationCount;

export const headerService = Object.freeze({
  version: HEADER_VERSION,

  defaults: HEADER_DEFAULTS,

  variants: HEADER_VARIANTS,

  ids: HEADER_IDS,

  testIds: HEADER_TEST_IDS,

  themeModes: HEADER_THEME_MODES,

  notificationTypes: HEADER_NOTIFICATION_TYPES,

  normalizePath: normalizeHeaderPath,

  createRegisteredPaths: createRegisteredPathSet,

  isRegisteredPath: isRegisteredHeaderPath,

  isRouteActive: isHeaderRouteActive,

  normalizeVariant: normalizeHeaderVariant,

  normalizeIconKey: normalizeHeaderIconKey,

  resolveIcon: resolveHeaderIcon,

  normalizeThemeMode: normalizeHeaderThemeMode,

  resolveThemeIcon: resolveHeaderThemeIcon,

  normalizeUser: normalizeHeaderUser,

  getUserInitials: getHeaderUserInitials,

  normalizeNotification: normalizeHeaderNotification,

  normalizeNotifications: normalizeHeaderNotifications,

  normalizeNotificationType: normalizeHeaderNotificationType,

  getUnreadCount: getUnreadNotificationCount,

  formatNotificationDate: formatHeaderNotificationDate,

  createNavigationConfig: createHeaderNavigationConfig,

  normalizeSearchText: normalizeHeaderSearchText,

  normalizeSearchItems: normalizeHeaderSearchItems,

  createSearchItems: createHeaderSearchItems,

  scoreSearchItem: scoreHeaderSearchItem,

  searchItems: searchHeaderItems,

  normalizeBreadcrumbs: normalizeHeaderBreadcrumbs,

  createBreadcrumbs: createHeaderBreadcrumbs,

  resolvePageTitle: resolveHeaderPageTitle,

  resolveDimensions: resolveHeaderDimensions,

  createStyles: createHeaderStyles,

  validate: validateHeaderConfiguration,

  diagnostics: getHeaderDiagnostics,

  runSelfChecks: runHeaderSelfChecks,
});

export default Header;
